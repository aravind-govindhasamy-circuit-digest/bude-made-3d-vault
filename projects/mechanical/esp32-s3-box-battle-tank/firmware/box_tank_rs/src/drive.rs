//! Motors, drive maths and the drive loop.
//!
//! The drive loop owns the motors and never waits on the network: the game's HTTP
//! commands (cmd.rs) run in another task and only leave the latest command in
//! `State`. So the failsafe brakes within FAILSAFE whatever Wi-Fi does. The task
//! watchdog resets the chip if this loop ever stalls.

use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use anyhow::{ensure, Result};
use esp_idf_svc::hal::gpio::{Level, Output, PinDriver};
use esp_idf_svc::hal::ledc::LedcDriver;
use esp_idf_svc::sys;
use log::{info, warn};

use crate::lock;

// ======================= settings you may want to change ===================
/// true = L298N (options B, C, D: 1 kHz, higher start duty, brake with EN high).
/// false = 2 x TB6612FNG (20 kHz).
pub const L298N: bool = true;
/// Brake if the game goes quiet. The Grid rover protocol's own hold time: the game
/// sends a command every 100 ms and expects the rover to stop 0.5 s after the last.
pub const FAILSAFE: Duration = Duration::from_millis(500);
/// The game's speed (m/s) that means full power. 0.35 is the game's hard cap
/// (V_HARD_MAX in teach_repeat/drive.py), so its top speed is this tank's top speed.
/// Not measured: the tank has no wheel encoders.
pub const FULL_SPEED_MPS: f32 = 0.35;
/// The game's turn rate (deg/s, counter-clockwise) that means a full spin; the game's W_CAP.
pub const FULL_TURN_DPS: f32 = 60.0;
const INVERT_LEFT: bool = false; // flip if a side runs backwards
const INVERT_RIGHT: bool = false;
const SWAP_SIDES: bool = false; // flip if left/right are swapped
/// Of 1023: below this the TT motors just hum. A guess; tune it on the bench.
const MIN_DUTY: i32 = if L298N { 450 } else { 350 };
const TURN_GAIN: f32 = 0.7; // how hard sideways stick turns
const RAMP_STEP: i32 = 25; // duty change per tick: 0 -> full in ~0.4 s

pub const MOTOR_HZ: u32 = if L298N { 1_000 } else { 20_000 };
pub const MAXD: i32 = 1023; // 10-bit PWM
const TICK: Duration = Duration::from_millis(10);

/// What the game asks for, and what the motors are doing. Shared between threads.
#[derive(Default, Clone)]
pub struct State {
    pub v: f32, // commanded speed, m/s (forward +)
    pub w: f32, // commanded turn, deg/s (counter-clockwise = left +)
    pub last_cmd: Option<Instant>, // None until the game sends one
    pub x: f32, // estimated pose for the game: metres and degrees (counter-clockwise)
    pub y: f32,
    pub yaw: f32,
    pub l: i32, // current duty, -MAXD..MAXD
    pub r: i32,
    pub failsafe: bool,
}

impl State {
    /// True while the game's last command is under FAILSAFE old.
    pub fn fresh(&self) -> bool {
        self.last_cmd.is_some_and(|t| t.elapsed() < FAILSAFE)
    }
}
pub type Shared = Arc<Mutex<State>>;

pub struct Motor<'d> {
    pub pwm: LedcDriver<'d>,
    pub in1: PinDriver<'d, Output>,
    pub in2: PinDriver<'d, Output>,
}

impl Motor<'_> {
    /// IN1/IN2 set the direction and PWM the speed. Stop = brake (IN1 = IN2 = HIGH);
    /// the L298N only brakes with EN high too (EN low just lets the wheels coast).
    fn set(&mut self, duty: i32) -> Result<()> {
        let d = duty.clamp(-MAXD, MAXD);
        let (a, b, pwm) = match d {
            d if d > 0 => (Level::High, Level::Low, d),
            d if d < 0 => (Level::Low, Level::High, -d),
            _ => (Level::High, Level::High, if L298N { MAXD } else { 0 }),
        };
        self.in1.set_level(a)?;
        self.in2.set_level(b)?;
        self.pwm.set_duty(pwm as u32)?;
        Ok(())
    }
}

pub fn apply(left: &mut Motor, right: &mut Motor, l: i32, r: i32) -> Result<()> {
    let (l, r) = if SWAP_SIDES { (r, l) } else { (l, r) };
    left.set(if INVERT_LEFT { -l } else { l })?;
    right.set(if INVERT_RIGHT { -r } else { r })
}

/// -100..100 -> duty, jumping straight to MIN_DUTY past a small dead band.
fn to_duty(pct: i32) -> i32 {
    if pct.abs() < 3 {
        return 0;
    }
    pct.signum() * (MIN_DUTY + (pct.abs().min(100) - 3) * (MAXD - MIN_DUTY) / 97)
}

fn ramp_to(cur: i32, target: i32) -> i32 {
    if target == 0 || (cur > 0 && target < 0) || (cur < 0 && target > 0) {
        return 0; // stopping is immediate, and a reversal passes through stop
    }
    if cur < target {
        (cur + RAMP_STEP).min(target)
    } else {
        (cur - RAMP_STEP).max(target)
    }
}

/// Joystick (-100..100 each) -> left and right target duty.
fn mix(x: i32, y: i32) -> (i32, i32) {
    let x = if x.abs() < 8 { 0 } else { x } as f32; // stick dead zone
    let y = if y.abs() < 8 { 0 } else { y } as f32;
    let (mut l, mut r) = (y + x * TURN_GAIN, y - x * TURN_GAIN);
    let m = l.abs().max(r.abs());
    if m > 100.0 {
        l = l * 100.0 / m;
        r = r * 100.0 / m;
    }
    (to_duty(l as i32), to_duty(r as i32))
}

/// The game's speed and turn rate -> joystick (x right +, y forward +), -100..100.
/// A counter-clockwise turn (w > 0) is a left turn, so x goes negative.
fn vw_to_stick(v: f32, w: f32) -> (i32, i32) {
    let pct = |a: f32, full: f32| (a / full * 100.0).round().clamp(-100.0, 100.0) as i32;
    (-pct(w, FULL_TURN_DPS), pct(v, FULL_SPEED_MPS))
}

/// Moves the pose estimate on by one step of the commanded speed and turn.
// ponytail: commanded, not measured (no encoders, IMU not read): a stalled or slipping
// tank still "moves" for the game. Use the BOX-3 IMU's gyro for yaw if the drift matters.
fn advance(x: f32, y: f32, yaw: f32, v: f32, w: f32, dt: f32) -> (f32, f32, f32) {
    let yaw = yaw + w * dt;
    let (s, c) = yaw.to_radians().sin_cos();
    let wrapped = (yaw + 180.0).rem_euclid(360.0) - 180.0;
    (x + v * c * dt, y + v * s * dt, wrapped)
}

/// Every 10 ms: latest command -> mix -> ramp -> motors. Never returns.
pub fn run(mut left: Motor, mut right: Motor, shared: Shared) -> ! {
    let wdt = unsafe { sys::esp_task_wdt_add(core::ptr::null_mut()) };
    if wdt != sys::ESP_OK {
        warn!("task watchdog not watching the drive loop (error {wdt})");
    }
    let (mut cur_l, mut cur_r, mut failsafe) = (0, 0, true);
    let mut motor_ok = true; // log a motor error once, not 100 times a second
    let mut next = Instant::now();
    let mut prev = next;
    loop {
        let (fresh, v, w) = {
            let s = lock(&shared);
            (s.fresh(), s.v, s.w)
        };
        if fresh == failsafe {
            failsafe = !fresh;
            info!("{}", if failsafe { "FAILSAFE: no commands from the game, motors braked" } else { "game commands arriving" });
        }
        let (tl, tr) = if fresh {
            let (x, y) = vw_to_stick(v, w);
            mix(x, y)
        } else {
            (0, 0)
        };
        cur_l = ramp_to(cur_l, tl);
        cur_r = ramp_to(cur_r, tr);
        match apply(&mut left, &mut right, cur_l, cur_r) {
            Ok(()) => motor_ok = true,
            Err(e) if motor_ok => {
                warn!("motor: {e}");
                motor_ok = false;
            }
            Err(_) => {}
        }
        let now = Instant::now();
        let dt = (now - prev).as_secs_f32();
        prev = now;
        {
            let mut s = lock(&shared);
            if fresh {
                (s.x, s.y, s.yaw) = advance(s.x, s.y, s.yaw, v, w, dt);
            }
            (s.l, s.r, s.failsafe) = (cur_l, cur_r, failsafe);
        }
        unsafe { sys::esp_task_wdt_reset() };
        next += TICK;
        let now = Instant::now();
        if next > now {
            std::thread::sleep(next - now);
        } else {
            next = now; // fell behind (a long log line?): don't try to catch up in a burst
        }
    }
}

pub fn self_test() -> Result<()> {
    let d = (to_duty(0), to_duty(100), to_duty(-3), to_duty(250));
    ensure!(d == (0, MAXD, -MIN_DUTY, MAXD), "to_duty gave {d:?}");
    let r = (ramp_to(0, 500), ramp_to(100, -100), ramp_to(1010, MAXD));
    ensure!(r == (RAMP_STEP, 0, MAXD), "ramp_to gave {r:?}");
    ensure!(mix(0, 100) == (MAXD, MAXD), "full ahead gave {:?}", mix(0, 100));
    ensure!(mix(5, -5) == (0, 0), "the stick dead zone moved the motors");
    let (l, r) = mix(100, 0); // spin on the spot: equal and opposite
    ensure!(l > 0 && r < 0 && l == -r, "spin on the spot gave {l}, {r}");
    // The game's units and signs: full speed is full ahead, w > 0 turns left, v < 0 reverses.
    ensure!(vw_to_stick(FULL_SPEED_MPS, 0.0) == (0, 100), "full speed gave {:?}", vw_to_stick(FULL_SPEED_MPS, 0.0));
    let (sx, sy) = vw_to_stick(0.0, FULL_TURN_DPS);
    let (l, r) = mix(sx, sy);
    ensure!(l < 0 && r > 0, "a counter-clockwise turn gave L {l}, R {r} (should turn left)");
    let (sx, sy) = vw_to_stick(-FULL_SPEED_MPS, 0.0);
    ensure!(mix(sx, sy) == (-MAXD, -MAXD), "full reverse gave {:?}", mix(sx, sy));
    ensure!(vw_to_stick(9.0, -900.0) == (100, 100), "out-of-range command not clamped");
    let (x, y, yaw) = advance(0.0, 0.0, 170.0, 1.0, 20.0, 1.0); // turns past 180: wraps to -170
    ensure!((yaw + 170.0).abs() < 1e-3 && x < -0.9 && y.abs() < 0.2, "pose step gave {x}, {y}, {yaw}");
    Ok(())
}
