// ESP32-S3-BOX Battle Tank - parametric printable parts
// Original design for bude-made-3d-vault. NOT printed or test-fitted yet.
//
// Units: mm. Pick a part with -D part="hull" (export.sh renders all of them).
// "assembly" shows everything in place (for looking only, not for printing).
//
// Axes: +X = front, +Y = left, +Z = up, Z = 0 is the ground.
// Rear idler axle at X = 0, front drive sprocket (motor) at X = wheelbase.
//
// Every screw hole has its screw engraved next to it (for example "M3x25").
// Screws used: M3x25 (16, wheel axles, plain nut in a hex trap inside the wall)
//              M3x10 (13, deck x5, turret x4, motor caps x4; self-tap into the printed pilot holes)
// Also: 16 M3 nuts, 16 M3 washers (one under each M3x25 head so the wheel cannot slide off)
//
// MEASURE YOUR PARTS and change the numbers in "parts" first.

part = "assembly"; // [assembly, hull, deck, turret, motor_cap, sprocket, idler, road_wheel, top_roller, sleeve, sleeve_set, link, link_set, wheel_set]

$fn = 48;
eps = 0.01;

// ================================================================ parts (measure yours)

// N20 6V metal gear motor (ElectronicsComp EC-5537: 12 mm body, 26 mm long without shaft,
// 3 mm D shaft 9-10 mm long). Gearbox cross-section 12 x 10.
n20_w   = 12.4;   // gearbox width + clearance (lies along X)
n20_h   = 10.4;   // gearbox height across the flats + clearance (vertical)
n20_len = 26;     // gearbox face to back of the motor can
n20_shaft_d = 3;
n20_flat    = 2.5;  // across the flat of the D shaft

// Power bank (Mi Power Bank 3i 10000 mAh numbers from your rover; measure yours)
bank_l = 148; bank_w = 74; bank_h = 15.3;

// ESP32-S3-BOX-3 standing on its DOCK: bare sizes, no clearance (box_gap is added on every side).
// Not measured. The BOX is 61 x 66 x 16.6 mm on Espressif's own spec sheet (esp-box repo,
// specs_for_box_3.png). Espressif gives no DOCK size, so the DOCK numbers are scaled from the
// BOX's 66 mm width in Espressif's DOCK drawing (esp_box_3_dock_overview.png): about 71 wide,
// 57 deep and 32 tall. Measure yours if you can and type the real numbers here.
box_meas_w = 71;    // widest point across the screen: the DOCK, a little wider than the 66 mm BOX
box_meas_h = 70;    // docked height, table to the top of the BOX (estimate)
box_meas_d = 57;    // front to back at the DOCK's base, its deepest point (estimate)
box_gap    = 2;     // clearance each side, generous because nothing is measured; pad the gap with foam tape
box_w = box_meas_w + 2 * box_gap;
box_h = box_meas_h + 2 * box_gap;
box_d = box_meas_d + 2 * box_gap;
box_tilt = 15;    // screen leans back this much, faces the rear of the tank

// TB6612FNG module (sellers list 30 x 20 mm; most clones have no mounting holes)
tb_l = 30; tb_w = 20;

// ESP32-P4-EYE standing on the turret roof, lens to the front, its screen facing you behind the tank,
// held by a strap or Velcro. 47.6 x 39.6 mm is the size of its camera face as listed online
// (Espressif's pages give no size, so it is not confirmed). The thickness is a guess.
cam_meas_w = 47.6;  // across the tank, left to right (the face's long side)
cam_meas_d = 25;    // front to back: the camera's thickness (GUESS)
cam_meas_h = 39.6;  // height above the roof (the face's short side)
cam_gap    = 2;     // clearance each side, generous because nothing is measured
cam_w = cam_meas_w + 2 * cam_gap;
cam_d = cam_meas_d + 2 * cam_gap;

// IR parts
irled_d = 5.0; irled_rim = 5.9;                 // 5 mm IR LED (IR333C or similar)
tsop_w = 5.0; tsop_d = 4.8; tsop_h = 6.95;      // Vishay TSOP38238 body

// Fasteners
m3_clear = 3.4;     // screw passes through
m3_pilot = 2.6;     // M3 screw cuts its own thread in PLA/PETG
m3_nut_af = 5.5;    // M3 nut across flats
m3_nut_t  = 2.4;    // M3 nut thickness
pin_hole = 1.95;    // 1.75 mm filament used as track pins

// ================================================================ track
pitch   = 10;
teeth   = 10;
R       = pitch / (2 * sin(180 / teeth));   // pitch radius, ~16.18
links   = 40;       // links per side
knuck_d = 4.2;
link_w  = 24;
plate_t = 2.0;
grouser = 1.2;
side_gap= 0.5;
outer_k = 5.0;
lip_t   = 1.4;
lip_h   = 3.0;
lip_len = 4.0;
tooth_w = 8;        // sprocket and wheel width (runs between the lips)
tip_r   = R + 1.5;
seat_d  = knuck_d + 0.6;

track_out = R + knuck_d/2 + plate_t + grouser;   // pin circle to ground, ~21.5
axle_z    = track_out;
wheelbase = (links * pitch - 2 * PI * R) / 2;     // ~149.2

// ================================================================ hull
wall    = 4;
boss_in = 2;              // axle bosses stick 2 mm into the hull (6 mm of plastic for the bolt)
in_w    = 82;             // inside width (bank is 74)
hull_w  = in_w + 2 * wall;
y_out   = hull_w / 2;     // outer face of the side walls
x_rear  = -22;
x_front = wheelbase + 22;
z_floor = 9;              // ground clearance
floor_t = 2.4;
z_bank  = z_floor + floor_t;
z_top   = 45;             // deck sits here, above the top run of the track
pad_z   = 30;             // corner screw pads start above the power bank

// The whole 24 mm track runs outside the wall, so the wheels sit out on spacers.
gap_w   = 0.8;                                   // sprocket hub to wall gap
y_tc    = y_out + 1.2 + link_w / 2;              // track centre line
woff    = y_tc - tooth_w / 2 - y_out;            // wall to wheel face, ~9.2 (sleeve spacer length)

rw_r    = 9;
rw_z    = (plate_t + grouser + knuck_d/2) + knuck_d/2 + rw_r;   // rides on the lower-run knuckles
rw_x    = [for (i = [0:4]) 28 + i * (wheelbase - 56) / 4];
tr_r    = 5;
tr_z    = axle_z + R - knuck_d/2 - tr_r;         // top return rollers under the top run
tr_x    = [wheelbase/3, 2*wheelbase/3];
idler_x = [0, -3];                               // two hole positions: normal and 3 mm tighter

deck_t  = 3;
fender  = y_tc + link_w/2 + 1.5;
corner  = [[x_rear + wall + 5, in_w/2 - 4], [x_rear + wall + 5, -in_w/2 + 4],
           [110, in_w/2 - 4], [110, -in_w/2 + 4]];   // 4 deck screws on side pads above the bank
nose    = [x_front - wall - 5, 0];                   // 5th deck screw on a post at the front wall

// The turret grows with the camera. Along X the roof holds, front to back: 5 mm of front edge, the
// 3 mm camera lip, the camera, a 1 mm gap, then the TSOP mast (11 mm wide, centre 7 mm in from the back).
// Across, the two strap slots sit 3 mm out from the camera and stay on the flat of the roof.
mast_d   = 11;
turret_l = max(56, ceil(8 + cam_d + 1 + 7 + mast_d/2 + 0.5));   // 64 for the P4-EYE (was 56)
turret_w = max(60, ceil(cam_w + 2 * (3 + 1.5 + 4)));              // 67 for the P4-EYE (was 60)
turret_h = 26;
turret_front = wheelbase + 20;            // front face of the turret stays here whatever its length
turret_x = turret_front - turret_l / 2;  // turret centre
mast_h   = max(14, min(cam_meas_h + 8, 30));   // as tall as is sturdy (30 mm); a taller camera still shades the TSOP from the front
turret_holes = [[-turret_l/2 + 5, turret_w/2 - 5], [-turret_l/2 + 5, -turret_w/2 + 5],
                [turret_l/2 - 5, turret_w/2 - 5], [turret_l/2 - 5, -turret_w/2 + 5]];
tb_x = turret_x - 5;         // TB6612 pad under the turret (board turned 90 deg: 20 along X, 30 along Y)
cradle_x = max(24, x_rear + 4 + box_d / 2 + 2);   // BOX-3 cradle centre on the deck (rear)
cradle_lift = (box_d / 2 + 3.5) * sin(box_tilt);  // raises the tilted pocket so its front edge sits on the deck
dock_cable_x = cradle_x + box_d / 2 + 3.5 + box_h * 0.6 * sin(box_tilt) + 3;   // DOCK cable hole, clear of the cradle

echo(str("turret ", turret_l, " x ", turret_w, "  camera space ", cam_w, " x ", cam_d,
         "  BOX pocket ", box_w, " x ", box_d, "  cradle at x ", cradle_x));
echo(str("R = ", R, "  wheelbase = ", wheelbase, "  axle height = ", axle_z));
echo(str("hull ", x_front - x_rear, " x ", hull_w, "  overall width ", 2 * (y_tc + link_w/2),
         "  overall length ", wheelbase + 2 * track_out));

// ================================================================ helpers

// engraved label, readable from outside, on a face looking along `dir`
module label(t, size = 3.2) {
    linear_extrude(0.7) text(t, size = size, halign = "center", valign = "center",
                             font = "Liberation Sans:style=Bold");
}

// ================================================================ track parts

module sprocket_2d() {
    difference() {
        circle(r = tip_r, $fn = 120);
        for (i = [0:teeth-1]) rotate(i * 360/teeth) hull() {
            translate([R, 0]) circle(d = seat_d);
            translate([R + 5, 0]) circle(d = seat_d + 3);
        }
    }
}

// Drive sprocket: a hub pressed onto the N20 shaft reaches out to the toothed ring.
// Wall side is Z = 0. The hub carries the torque; the D bore runs its whole length.
hub_l = woff - gap_w;
module sprocket() {
    difference() {
        union() {
            cylinder(d = 10, h = hub_l + eps);
            translate([0, 0, hub_l]) linear_extrude(tooth_w) sprocket_2d();
        }
        intersection() {   // D bore, press fit
            translate([0, 0, -1]) cylinder(d = n20_shaft_d + 0.15, h = 20, $fn = 32);
            translate([-5, -5, -1]) cube([5 + n20_flat - n20_shaft_d/2 + 0.08, 10, 30]);
        }
        for (i = [0:4]) rotate(i * 72 + 36) translate([9.5, 0, hub_l - 1]) cylinder(d = 4.5, h = 20);
    }
}

// Idler: same teeth so it guides the track, spins on a sleeve + M3x25
module idler() {
    difference() {
        linear_extrude(tooth_w) sprocket_2d();
        translate([0, 0, -1]) cylinder(d = 6.0, h = 20);
        for (i = [0:4]) rotate(i * 72 + 36) translate([9, 0, -1]) cylinder(d = 4.5, h = 20);
    }
}

module road_wheel() {
    difference() {
        cylinder(r = rw_r, h = tooth_w);
        translate([0, 0, -1]) cylinder(d = 6.0, h = 20);
        translate([0, 0, tooth_w - 0.6]) cylinder(d1 = 6.0, d2 = 7.2, h = 0.6 + eps);
    }
}

module top_roller() {
    difference() {
        cylinder(r = tr_r, h = tooth_w);
        translate([0, 0, -1]) cylinder(d = 6.0, h = 20);
    }
}

// Sleeve: the wheel spins on this; the M3x25 clamps it tight to the wall.
// The wide spacer (woff long) holds the wheel out in the middle of the track.
// Total = spacer + wheel 8 + 0.4 play.
module sleeve() {
    difference() {
        union() {
            cylinder(d = 5.6, h = woff + tooth_w + 0.4);
            cylinder(d = 8, h = woff);
        }
        translate([0, 0, -1]) cylinder(d = m3_clear, h = 20);
    }
}
module sleeve_set() { for (i = [0:15]) translate([(i % 4) * 11, floor(i / 4) * 11, 0]) sleeve(); }

// One track link, pins at X = 0 and X = pitch, pin axis along Y.
module link() {
    kz = plate_t + knuck_d/2;
    cw = link_w - 2*outer_k - 2*side_gap;
    difference() {
        union() {
            translate([0.3, -link_w/2, 0]) cube([pitch - 0.6, link_w, plate_t]);
            translate([pitch/2 - 1.1, -link_w/2, -grouser]) cube([2.2, link_w, grouser + eps]);
            hull() {
                translate([0, -cw/2, kz]) rotate([-90, 0, 0]) cylinder(d = knuck_d, h = cw);
                translate([0.3, -cw/2, 0]) cube([2.8, cw, plate_t]);
            }
            for (s = [-1, 1]) hull() {
                translate([pitch, s > 0 ? link_w/2 - outer_k : -link_w/2, kz])
                    rotate([-90, 0, 0]) cylinder(d = knuck_d, h = outer_k);
                translate([pitch - 3.1, s > 0 ? link_w/2 - outer_k : -link_w/2, 0]) cube([2.8, outer_k, plate_t]);
            }
            // guide lips: the sprocket teeth and wheels run between them
            for (s = [-1, 1])
                translate([pitch/2 - lip_len/2, s * (tooth_w/2 + 0.6) + (s > 0 ? 0 : -lip_t), plate_t - eps])
                    cube([lip_len, lip_t, lip_h]);
        }
        for (x = [0, pitch])
            translate([x, -link_w/2 - 1, kz]) rotate([-90, 0, 0]) cylinder(d = pin_hole, h = link_w + 2, $fn = 24);
    }
}

// 20 links standing on their side (pin holes vertical). Print 4 plates = 80 links.
module link_set() {
    for (i = [0:19]) translate([(i % 5) * 15, floor(i / 5) * 9, link_w/2]) rotate([90, 0, 0]) link();
}

// all small round parts for one tank on one plate
module wheel_set() {
    for (i = [0:1]) translate([i * 40, 0, 0]) sprocket();   // print hub down
    for (i = [0:1]) translate([80 + i * 40, 0, 0]) idler();
    for (i = [0:9]) translate([(i % 5) * 21, 30 + floor(i / 5) * 21, 0]) road_wheel();
    for (i = [0:3]) translate([110 + (i % 2) * 13, 30 + floor(i / 2) * 13, 0]) top_roller();
}

// ================================================================ hull

// axle hole: M3 clearance through the wall + boss, hex nut trap on the inside face
module axle_hole(x, z, s) {
    translate([x, s * (y_out + 1), z]) rotate([s * 90, 0, 0]) {
        cylinder(d = m3_clear, h = wall + boss_in + 2);
        translate([0, 0, 1 + wall + boss_in - m3_nut_t - 1.6])
            cylinder(d = m3_nut_af / cos(30) + 0.3, h = 10, $fn = 6);
    }
}

module axle_boss(x, z, s) {
    translate([x, s * (in_w/2 + eps), z]) rotate([s * 90, 0, 0]) cylinder(d = 11, h = boss_in + eps);
}

// label on the outer face of a side wall
module wall_label(t, x, z, s) {
    translate([x, s * (y_out + 0.01), z])
        if (s > 0) rotate([90, 0, 0]) mirror([1, 0, 0]) label(t, 2.6);
        else mirror([0, 1, 0]) rotate([90, 0, 0]) label(t, 2.6);
}

module tank_hull() {
    saddle_top = axle_z - n20_h/2;
    difference() {
        union() {
            difference() {
                hull() {   // outer shell with chamfered bottom edges
                    translate([x_rear, -hull_w/2 + 4, z_floor]) cube([x_front - x_rear, hull_w - 8, z_top - z_floor]);
                    translate([x_rear, -hull_w/2, z_floor + 4]) cube([x_front - x_rear, hull_w, z_top - z_floor - 4]);
                }
                translate([x_rear + wall, -in_w/2, z_bank]) cube([x_front - x_rear - 2*wall, in_w, 100]);
            }
            // axle bosses inside the walls
            for (s = [-1, 1]) {
                for (x = rw_x) axle_boss(x, rw_z, s);
                for (x = tr_x) axle_boss(x, tr_z, s);
                hull() for (x = idler_x) axle_boss(x, axle_z, s);
            }
            // motor saddle across the hull at the front axle
            translate([wheelbase - 16, -in_w/2 - eps, z_floor]) cube([32, in_w + 2*eps, saddle_top - z_floor]);
            // bank front stop
            translate([x_rear + wall + bank_l + 1, -bank_w/2, z_floor]) cube([2, bank_w, floor_t + 5]);
            // corner screw pads above the bank, chamfered underneath so they print
            for (c = corner) translate([c[0], c[1], 0]) {
                translate([-5, -4, pad_z]) cube([10, 8, z_top - pad_z]);
                hull() {
                    translate([-5, -4, pad_z]) cube([10, 8, eps]);
                    translate([-5, c[1] > 0 ? 4 - eps : -4, pad_z - 6]) cube([10, eps, eps]);
                }
            }
            // nose post at the front wall, standing on the motor saddle
            translate([nose[0] - 5, -5, z_floor]) cube([10 + wall, 10, z_top - z_floor]);
        }
        // N20 gearbox pockets through the side walls (gearbox face flush with the outside)
        for (s = [-1, 1])
            translate([wheelbase - n20_w/2, s > 0 ? in_w/2 - 1 : -y_out - 1, axle_z - n20_h/2])
                cube([n20_w, wall + 2, n20_h]);
        // axle holes with nut traps
        for (s = [-1, 1]) {
            for (x = rw_x) axle_hole(x, rw_z, s);
            for (x = tr_x) axle_hole(x, tr_z, s);
            for (x = idler_x) axle_hole(x, axle_z, s);
        }
        // motor cap screw pilots in the saddle (M3x10)
        for (s = [-1, 1], dx = [-11, 11])
            translate([wheelbase + dx, s * 30, saddle_top - 9]) cylinder(d = m3_pilot, h = 10);
        // deck screw pilots (M3x10)
        for (c = concat(corner, [nose])) translate([c[0], c[1], z_top - 12]) cylinder(d = m3_pilot, h = 13);
        // rear window: bank USB ports and charging cable
        translate([x_rear - 1, -30, z_bank + 1.5]) cube([wall + 2, 60, bank_h - 1]);
        // floor holes: lighter, and you can push the bank up from below to take it out
        for (x = [10, 60, 110]) translate([x, -20, z_floor - 1]) cube([30, 40, floor_t + 2]);
        // labels
        for (s = [-1, 1]) {
            for (x = rw_x) wall_label("M3x25", x, rw_z + 8, s);
            for (x = tr_x) wall_label("M3x25", x, tr_z + 8, s);
            wall_label("M3x25", -1.5, axle_z + 9, s);
            wall_label("N20", wheelbase, axle_z + 9, s);
        }
    }
}

// ================================================================ motor cap

// Clamps one N20 onto the saddle. 2x M3x10 into the saddle.
module motor_cap() {
    cap_h = n20_h + 2.5;
    difference() {
        translate([-16, -9, 0]) cube([32, 18, cap_h]);
        translate([-n20_w/2, -10, -eps]) cube([n20_w, 20, n20_h]);
        for (dx = [-11, 11]) translate([dx, 0, -1]) cylinder(d = m3_clear, h = 20);
        for (dx = [-11, 11]) translate([dx, 0, 3]) cylinder(d = 6.5, h = 20);   // head sits 3 mm above the saddle
        for (dx = [-11, 11]) translate([dx, 6.4, cap_h - 0.69]) label("M3x10", 2.0);
    }
}

// ================================================================ deck

module on_cradle() translate([cradle_x, 0, deck_t + cradle_lift]) rotate([0, box_tilt, 0]) children();

module cradle_solid() {
    // pocket frame: back wall 3.5 toward the front, side walls 3, lips at the rear,
    // and a solid wedge under it down to the deck where the tilt lifts the rear
    hull() {
        on_cradle() translate([-box_d/2 - 2, -box_w/2 - 3, 0]) cube([box_d + 5.5, box_w + 6, box_h * 0.6]);
        translate([cradle_x - (box_d/2 + 2) * cos(box_tilt), -box_w/2 - 3, 0])
            cube([(box_d + 5.5) * cos(box_tilt), box_w + 6, deck_t]);
    }
}

module cradle_cut() {
    on_cradle() {
        translate([-box_d/2, -box_w/2, 3]) cube([box_d, box_w, 100]);                 // pocket
        translate([-box_d/2 - 3, -box_w/2 + 5, 12]) cube([5, box_w - 10, 100]);        // screen opening, 9 mm lip
        translate([box_d/2 - 1, -12, 3]) cube([6, 24, 16]);                            // cable notch, back wall
    }
    translate([cradle_x - 8, -12, -1]) cube([16, 24, deck_t + cradle_lift + 8]);      // cable drop into the hull
}

module deck() {
    difference() {
        union() {
            hull() {
                translate([x_rear + 4, -fender, 0]) cube([x_front - x_rear - 8, 2*fender, deck_t]);
                translate([x_rear, -fender + 4, 0]) cube([x_front - x_rear, 2*fender - 8, deck_t]);
            }
            intersection() {   // keep the tilted cradle from poking under the deck
                cradle_solid();
                translate([x_rear, -fender, 0]) cube([200, 2*fender, 100]);
            }
            // TB6612 pad rim
            translate([tb_x, 0, deck_t - eps]) difference() {
                translate([-tb_w/2 - 2, -tb_l/2 - 2, 0]) cube([tb_w + 4, tb_l + 4, 2]);
                translate([-tb_w/2 - 0.5, -tb_l/2 - 0.5, -1]) cube([tb_w + 1, tb_l + 1, 4]);
            }
        }
        cradle_cut();
        // corner screws M3x10 into the hull pads
        for (c = corner) {
            translate([c[0], c[1], -1]) cylinder(d = m3_clear, h = 10);
            translate([c[0] + (c[0] > 0 ? -9 : -6.5), c[1], deck_t - 0.69]) rotate([0, 0, 90]) label("M3x10", 2.6);
        }
        translate([nose[0], 0, -1]) cylinder(d = m3_clear, h = 10);
        translate([nose[0] - 6.5, 0, deck_t - 0.69]) rotate([0, 0, 90]) label("M3x10", 2.2);
        // turret screws M3x10 from under the deck
        for (h = turret_holes) {
            translate([turret_x + h[0], h[1], -1]) cylinder(d = m3_clear, h = 10);
            translate([turret_x + h[0], h[1] + (h[1] > 0 ? 5.5 : -5.5), deck_t - 0.69]) label("M3x10", 2.2);
        }
        // motor wires up from the motors, under the turret
        for (s = [-1, 1]) translate([152, s > 0 ? 10 : -20, -1]) cube([6, 10, 10]);
        // zip-tie slots either side of the TB6612 pad (strap goes over the board)
        for (s = [-1, 1], dx = [-1, 1]) translate([tb_x + dx * (tb_w/2 + 4.5) - 1.5, s * 8 - 2, -1]) cube([3, 4, 10]);
        // wire slot at the back of the turret (TB6612 wires go down into the hull, back to the DOCK)
        translate([turret_x - turret_l/2 + 2.5, -8, -1]) cube([6, 16, 10]);
        // the DOCK's power cable and the motor pigtail come up beside the cradle
        translate([dock_cable_x, 22, -1]) cube([10, 12, 10]);
        // engraved hint
        translate([tb_x, -tb_l/2 - 5.5, deck_t - 0.69]) label("TB6612", 3);
    }
}

// ================================================================ turret

module turret() {
    bz = 13;          // IR LED height above the deck
    th = turret_h;
    mx = -turret_l/2 + 7;   // TSOP mast, at the back of the roof (camera sits in front of it)
    difference() {
        union() {
            hull() {
                translate([-turret_l/2, -turret_w/2, 0]) cube([turret_l, turret_w, th - 5]);
                translate([-turret_l/2 + 5, -turret_w/2 + 4, 0]) cube([turret_l - 10, turret_w - 8, th]);
            }
            // barrel: the long tube aims the IR shot
            translate([turret_l/2 - 4, 0, bz]) rotate([0, 90, 0]) cylinder(d = 10, h = 26);
            translate([turret_l/2 + 20, 0, bz]) rotate([0, 90, 0]) cylinder(d = 12, h = 2);
            // TSOP mast on top
            translate([mx, 0, th - 6]) cylinder(d = mast_d, h = mast_h);
            // camera tray lip at the front of the top
            translate([turret_l/2 - 8, -cam_w/2 - 2, th - eps]) cube([3, cam_w + 4, 4]);
        }
        // hollow, open underneath
        translate([-turret_l/2 + 2.4, -turret_w/2 + 2.4, -eps]) cube([turret_l - 4.8, turret_w - 4.8, th - 2.4]);
        // LED bore + rim seat
        translate([turret_l/2 - 6, 0, bz]) rotate([0, 90, 0]) cylinder(d = irled_d + 0.3, h = 40);
        translate([turret_l/2 - 6, 0, bz]) rotate([0, 90, 0]) cylinder(d = irled_rim + 0.4, h = 3);
        // TSOP lies on its back in the mast, dome to the sky so hits count from any side
        translate([mx - tsop_h/2 - 0.2, -tsop_w/2 - 0.2, th - 6 + mast_h - tsop_d + 0.6])
            cube([tsop_h + 0.4, tsop_w + 0.4, 10]);
        translate([mx - 1.5, -2.5, th - 8]) cube([3, 5, mast_h]);                      // lead hole
        // camera strap slots (Velcro strap or zip tie around the camera)
        for (s = [-1, 1]) translate([turret_l/2 - 8 - cam_d/2 - 2, s * (cam_w/2 + 3) - 1.5, th - 4]) cube([4, 3, 10]);
        // rear opening: wires to the DOCK
        translate([-turret_l/2 - 1, -10, -eps]) cube([5, 20, 8]);
        // notches for the deck's corner screw heads, if the turret reaches them
        for (c = corner) translate([c[0] - turret_x, c[1], -eps]) cylinder(d = 8, h = 4);
    }
    // screw bosses (M3x10 from under the deck)
    for (h = turret_holes) translate([h[0], h[1], 0]) difference() {
        cylinder(d = 7, h = 10);
        translate([0, 0, -1]) cylinder(d = m3_pilot, h = 12);
    }
}

// ================================================================ assembly

module n20_dummy() {   // gearbox face at the origin, body along -Y
    color("silver") translate([-n20_w/2 + 0.2, -n20_len, -n20_h/2 + 0.2]) cube([n20_w - 0.4, n20_len, n20_h - 0.4]);
    color("gold") rotate([-90, 0, 0]) cylinder(d = n20_shaft_d, h = 9.5);
}

function track_pt(s0) = let(seg = PI * R, s = s0 % (links * pitch))
    (s < wheelbase) ? [s, R] :
    (s < wheelbase + seg) ? [wheelbase + R * sin((s - wheelbase) / R * 180 / PI),
                             R * cos((s - wheelbase) / R * 180 / PI)] :
    (s < 2 * wheelbase + seg) ? [wheelbase - (s - wheelbase - seg), -R] :
    [-R * sin((s - 2 * wheelbase - seg) / R * 180 / PI), -R * cos((s - 2 * wheelbase - seg) / R * 180 / PI)];

module track_loop(side) {
    for (i = [0:links-1]) {
        p0 = track_pt(i * pitch);
        p1 = track_pt((i + 1) * pitch);
        a = atan2(-(p1[1] - p0[1]), p1[0] - p0[0]);
        translate([p0[0], side * y_tc, axle_z + p0[1]])
            rotate([0, a, 0]) rotate([180, 0, 0]) translate([0, 0, -(plate_t + knuck_d/2)]) color("dimgray") link();
    }
}

// a wheel on the outside of side s, its inner face woff from the wall
module on_side(x, z, s, off = woff) translate([x, s * (y_out + off), z]) rotate([s * -90, 0, 0]) children();

module assembly() {
    color("darkolivegreen") tank_hull();
    color("olivedrab") translate([0, 0, z_top]) deck();
    color("darkkhaki") translate([turret_x, 0, z_top + deck_t]) turret();
    for (s = [-1, 1]) {
        translate([wheelbase, s * y_out, axle_z]) mirror([0, s > 0 ? 0 : 1, 0]) n20_dummy();
        color("dimgray") translate([wheelbase - 16, s * 30 - 9, axle_z - n20_h/2]) translate([16, 9, 0]) motor_cap();
        color("orange") on_side(wheelbase, axle_z, s, gap_w) sprocket();
        color("orange") on_side(0, axle_z, s) idler();
        for (x = rw_x) color("orange") on_side(x, rw_z, s) road_wheel();
        for (x = tr_x) color("orange") on_side(x, tr_z, s) top_roller();
        track_loop(s);
    }
    color("royalblue", 0.5) translate([x_rear + wall + 0.5, -bank_w/2, z_bank]) cube([bank_l, bank_w, bank_h]);
    color("white", 0.8) translate([0, 0, z_top]) on_cradle() translate([-box_d/2 + 1, -box_w/2 + 1, 3]) cube([box_d - 2, box_w - 2, box_h - 2]);
    color("red") translate([tb_x - tb_w/2, -tb_l/2, z_top + deck_t]) cube([tb_w, tb_l, 1.6]);
    color("black", 0.8) translate([turret_x + turret_l/2 - 8 + cam_gap - cam_d, -cam_meas_w/2, z_top + deck_t + turret_h])
        cube([cam_meas_d, cam_meas_w, cam_meas_h]);
}

// ================================================================ select

if (part == "assembly")   assembly();
if (part == "hull")       translate([0, 0, -z_floor]) tank_hull();   // floor on the bed
if (part == "deck")       deck();
if (part == "turret")     turret();
if (part == "motor_cap")  translate([0, 0, n20_h + 2.5]) rotate([180, 0, 0]) motor_cap();   // flat top on the bed
if (part == "sprocket")   sprocket();
if (part == "idler")      idler();
if (part == "road_wheel") road_wheel();
if (part == "top_roller") top_roller();
if (part == "sleeve")     sleeve();
if (part == "sleeve_set") sleeve_set();
if (part == "link")       link();
if (part == "link_set")   link_set();
if (part == "wheel_set")  wheel_set();
