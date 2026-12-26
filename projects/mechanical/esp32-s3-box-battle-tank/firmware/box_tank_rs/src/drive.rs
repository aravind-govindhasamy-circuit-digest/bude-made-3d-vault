//! Motors, drive maths and the drive loop.
//!
//! The drive loop owns the motors and never waits on the network: the WebSocket and
//! HTTP run in other threads and only leave the latest command in `State`. So the
//! failsafe brakes within FAILSAFE whatever Wi-Fi does. The task watchdog resets
//! the chip if this loop ever stalls.

use std::sync::atomic::{AtomicBool, Ordering};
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
pub const FAILSAFE: Duration = Duration::from_millis(300); // brake if the phone goes quiet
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

/// What the phone asks for, and what the motors are doing. Shared between threads.
#[derive(Default)]
pub struct State {
    pub x: i32, // joystick, -100..100
    pub y: i32,
    pub last_cmd: Option<Instant>, // None until the connected phone sends one
    pub phone: bool,
    pub l: i32, // current duty, -MAXD..MAXD
    pub r: i32,
    pub failsafe: bool,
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

/// Every 10 ms: latest command -> mix -> ramp -> motors. Never returns.
pub fn run(mut left: Motor, mut right: Motor, shared: Shared, restart: &AtomicBool) -> ! {
    let wdt = unsafe { sys::esp_task_wdt_add(core::ptr::null_mut()) };
    if wdt != sys::ESP_OK {
        warn!("task watchdog not watching the drive loop (error {wdt})");
    }
    let (mut cur_l, mut cur_r, mut failsafe) = (0, 0, true);
    let mut motor_ok = true; // log a motor error once, not 100 times a second
    let mut next = Instant::now();
    loop {
        let (fresh, x, y) = {
            let s = lock(&shared);
            (s.phone && s.last_cmd.is_some_and(|t| t.elapsed() < FAILSAFE), s.x, s.y)
        };
        if fresh == failsafe {
            failsafe = !fresh;
            info!("{}", if failsafe { "FAILSAFE: no commands, motors braked" } else { "driving" });
        }
        let (tl, tr) = if fresh { mix(x, y) } else { (0, 0) };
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
        {
            let mut s = lock(&shared);
            (s.l, s.r, s.failsafe) = (cur_l, cur_r, failsafe);
        }
        if restart.load(Ordering::SeqCst) {
            apply(&mut left, &mut right, 0, 0).ok();
            std::thread::sleep(Duration::from_millis(300));
            unsafe { sys::esp_restart() };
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
    Ok(())
}
