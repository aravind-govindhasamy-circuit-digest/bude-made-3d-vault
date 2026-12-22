// ESP32-S3-BOX Tiny Bot - printed base (the BOX-3 on its DOCK is the top)
// Original design for bude-made-3d-vault, inspired by The Wrench's "Tiny Desk Robot" short.
// NOT printed or test-fitted yet.
//
// Units: mm. Pick a part with -D part="hull" (export.sh renders all of them).
// "assembly" shows everything in place (for looking only, not for printing).
//
// Axes: +X = front (the BOX screen faces +X), +Y = left, +Z = up, Z = 0 is the ground.
//
// Screws (all M3, self-tapping into 2.6 mm pilot holes unless noted):
//   M3x16  x4  cage bars + lid into the four corner pads
//   M3x8   x4  motor caps into the motor pedestals
//   M3x6 countersunk x2  skids, from inside the hull floor (rear skid: add one washer under the head)
// Also: 2 x NBR O-ring 36 x 3 mm per wheel (or the TPU tyre), 20 mm Velcro strap about 25 cm.
//
// GUESSED SIZES are marked GUESS. Measure your parts and change the numbers here first.

part = "assembly"; // [assembly, hull, lid, motor_cap, wheel, tyre, skid_front, skid_rear, cage_bar, wheel_set]

$fn = 64;
eps = 0.01;

// ================================================================ bought parts (measure yours)

// ESP32-S3-BOX-3 on its plain DOCK. BOX is 61 x 66 x 16.6 (Espressif spec image).
// DOCK footprint is NOT published: 71 wide x 57 deep x 32 tall is scaled from Espressif's
// DOCK drawing (same estimate as the BOX tank). GUESS.
dock_w = 71;     // GUESS, across the screen
dock_d = 57;     // GUESS, front to back
box_h  = 70;     // GUESS, DOCK base to top of the BOX (for the assembly view only)
dock_gap = 2;    // clearance each side; pad with foam tape

// N20 6 V metal gear motor: gearbox 12 x 10, gearbox + can about 26 long, 3 mm D shaft about
// 9.5 mm long from the gearbox face (seller drawings; check yours).
n20_w = 12.4;  n20_h = 10.4;  n20_len = 26;  n20_gb = 9;   // gearbox length (for the cap)
shaft_len = 9.5;   // GUESS from listings
shaft_d = 3.0;  shaft_flat = 2.5;

// 1S LiPo, 103450 class (10 x 34 x 50). Bay leaves 1 mm round it.
bat_t = 10; bat_w = 35; bat_l = 51;

// O-ring tyres: NBR 36 mm ID x 3 mm cross-section, two per wheel.
oring_cs = 3;

// Fasteners
m3_clear = 3.4;  m3_pilot = 2.6;  m3_head = 6.0;

// ================================================================ layout
wall     = 3;
in_w     = dock_w + 2 * dock_gap;        // 75 inside width = DOCK pocket
W        = in_w + 2 * wall;              // 81 outside width
yi       = in_w / 2;                     // inner wall face
yo       = W / 2;                        // outer wall face

z_fl     = 6;          // underside of the floor (ground clearance)
floor_t  = 2;
z_in     = z_fl + floor_t;               // 8, top of the floor

bay_x0   = wall;                         // rear bay (motors, battery, electronics)
bay_x1   = 41;
div_t    = 3;                            // wall between the bay and the DOCK well
well_x0  = bay_x1 + div_t;               // 44
well_len = dock_d + 2 * dock_gap;        // 61
well_x1  = well_x0 + well_len;           // 105
L        = well_x1 + wall;               // 108 overall hull length

bay_top  = 41;          // bay walls and corner pads end here; lid sits on top
lid_t    = 2.5;
well_top = 22;          // well side walls: 14 mm of wall round the DOCK
front_top= 16;          // low front wall so it can't cover the screen

// wheels
rim_d    = 40;
groove_w = 3.2;  groove_dep = 1.6;
groove_z = [3, 7];      // groove centres across the 10 mm rim
rim_w    = 10;
tyre_od  = rim_d - 2 * groove_dep + 2 * oring_cs;   // about 42.8 with O-rings
axle_z   = 21.5;        // tyre_od / 2, a touch squashed
axle_x   = 24;
hub_d    = 9;
wheel_gap= 0.6;         // hub face to hull wall

// motor mount: pedestal under the gearbox, cap over it
ped_top  = axle_z - n20_h / 2;           // 16.3, gearbox sits on this
ped_len  = n20_gb + 2;                   // along Y from the inner wall
cap_ear  = 6.5;                          // ear length either side of the gearbox
cap_x    = [axle_x - n20_w/2 - cap_ear/2 - 0.5, axle_x + n20_w/2 + cap_ear/2 + 0.5];  // screw x
cap_top_extra = 2;

// corner pads for the lid (rear posts from the floor, front pads hang off the divider)
pad      = 7;
lid_hole_x = [6.5, 39];
lid_hole_y = 34;
fpad_x0  = 37;          // front pad x 37..41, starts at z 22 with a 45 degree chamfer
fpad_z0  = 22;

// battery ledges (45 degree, print without support)
ledge_top = 29.5;

// skids
skid_d   = 12;
skid_front_x = 95;
skid_rear_x  = 8;
skid_h_front = z_fl;          // touches the ground
skid_h_rear  = z_fl - 1.5;    // 1.5 mm off the ground: only touches when it tips back

// strap ears for a 20 mm Velcro strap over the DOCK, two pairs (use the pair that clears your DOCK)
ear_x    = [62, 92];
slot_l   = 21;  slot_t = 3;  ear_out = 5.5;

// cage bars (style + handle), across the lid at the two hole rows
cage_h   = 16;  cage_t = 6;  cage_bar = 4;

echo(str("BOX BOT: hull ", L, " x ", W, ", over wheels ", W + 2 * (wheel_gap + 0.5 + rim_w),
         ", axle z ", axle_z, ", tyre OD ", tyre_od, ", top of BOX about ", z_in + box_h));

// ================================================================ helpers
module mirror_y() { children(); mirror([0, 1, 0]) children(); }

module pilot(x, y, ztop, depth) translate([x, y, ztop - depth]) cylinder(d = m3_pilot, h = depth + eps);

module countersink(x, y) translate([x, y, z_fl - eps]) {
    cylinder(d = m3_clear, h = floor_t + 1);
    translate([0, 0, floor_t - 1.4]) cylinder(d1 = m3_clear, d2 = m3_head + 0.4, h = 1.4 + 2 * eps);
}

// ================================================================ hull
module hull_part() {
    difference() {
        union() {
            // floor
            translate([0, -yo, z_fl]) cube([L, W, floor_t]);
            // rear wall
            translate([0, -yo, z_fl]) cube([wall, W, bay_top - z_fl]);
            // bay side walls
            mirror_y() translate([0, yi, z_fl]) cube([well_x0, wall, bay_top - z_fl]);
            // divider
            translate([bay_x1, -yo, z_fl]) cube([div_t, W, bay_top - z_fl]);
            // well side walls
            mirror_y() translate([well_x0, yi, z_fl]) cube([L - well_x0, wall, well_top - z_fl]);
            // front wall
            translate([well_x1, -yo, z_fl]) cube([wall, W, front_top - z_fl]);
            // rear corner posts
            mirror_y() translate([bay_x0, yi - pad, z_in - eps]) cube([pad, pad, bay_top - z_in + eps]);
            // front corner pads on the divider, 45 degree underside
            mirror_y() hull() {
                translate([fpad_x0, yi - pad, fpad_z0 + (bay_x1 - fpad_x0)]) cube([bay_x1 - fpad_x0, pad, bay_top - fpad_z0 - (bay_x1 - fpad_x0)]);
                translate([bay_x1 - eps, yi - pad, fpad_z0]) cube([eps, pad, 1]);
            }
            // motor pedestals under the gearboxes
            mirror_y() translate([cap_x[0] - cap_ear/2, yi - ped_len, z_in - eps])
                cube([cap_x[1] - cap_x[0] + cap_ear, ped_len + eps, ped_top - z_in + eps]);
            // battery ledges, rear wall and divider
            for (s = [0, 1]) hull() {
                x = s == 0 ? bay_x0 : bay_x1;
                d = s == 0 ? 1 : -1;
                translate([s == 0 ? x : x - 3, -bat_l/2, ledge_top - 1]) cube([3, bat_l, 1]);
                translate([s == 0 ? x : x - eps, -bat_l/2, ledge_top - 4]) cube([eps, bat_l, 1]);
            }
            // strap ears on the outside of the well walls
            for (ex = ear_x) mirror_y() translate([ex - slot_l/2 - 3, yo - eps, well_top - 10])
                cube([slot_l + 6, ear_out + eps, 10]);
        }
        // motor shaft holes
        mirror_y() translate([axle_x, yi - 1, axle_z]) rotate([-90, 0, 0]) cylinder(d = 4.6, h = wall + 2);
        // TP4056 USB-C window, rear wall (board lies on the floor, port at the wall)
        translate([-1, -17.5 - 5, z_in + 1]) cube([wall + 2, 10, 5]);
        // slide switch slot, rear wall
        translate([-1, 17 - 3, 16]) cube([wall + 2, 6, 3]);
        // DOCK cables through the divider (Pmod wires and the 5 V USB-C lead)
        translate([bay_x1 - 1, -20, 24]) cube([div_t + 2, 40, bay_top]);
        // lid screw pilots
        for (x = lid_hole_x) mirror_y() pilot(x, lid_hole_y, bay_top, 10);
        // motor cap screw pilots
        mirror_y() for (x = cap_x) pilot(x, yi - ped_len / 2, ped_top, 7);
        // skids
        countersink(skid_front_x, 0);
        countersink(skid_rear_x, 0);
        // strap slots
        for (ex = ear_x) mirror_y() translate([ex - slot_l/2, yo + 1, well_top - 11]) cube([slot_l, slot_t, 12]);
        // a window in the well floor to save plastic and let the DOCK cable drop if its port is underneath
        translate([well_x0 + 12, -18, z_fl - 1]) cube([well_len - 30, 36, floor_t + 2]);
    }
}

// ================================================================ lid
module lid_part() {
    difference() {
        translate([0, -yo, 0]) cube([well_x0, W, lid_t]);
        for (x = lid_hole_x) mirror_y() translate([x, lid_hole_y, -1]) cylinder(d = m3_clear, h = lid_t + 2);
        // finger slot to lift the lid
        translate([well_x0 / 2 - 8, -3, -1]) cube([16, 6, lid_t + 2]);
    }
}

// ================================================================ motor cap (prints as drawn: ears on the bed, the channel bridges)
module motor_cap_part() {
    h = n20_h + cap_top_extra;
    span = cap_x[1] - cap_x[0];
    difference() {
        union() {
            translate([-n20_w/2 - 2, 0, 0]) cube([n20_w + 4, n20_gb, h]);                // over the gearbox
            translate([-span/2 - cap_ear/2, 0, 0]) cube([span + cap_ear, n20_gb, 4]);       // ears
        }
        translate([-n20_w/2, -1, -eps]) cube([n20_w, n20_gb + 2, n20_h]);                  // gearbox channel
        for (s = [-1, 1]) translate([s * span/2, n20_gb/2, -1]) cylinder(d = m3_clear, h = 6);
    }
}

// ================================================================ wheel (outer face down on the bed)
module wheel_part() {
    difference() {
        union() {
            difference() {
                cylinder(d = rim_d, h = rim_w);
                translate([0, 0, -1]) cylinder(d = rim_d - 7, h = rim_w + 2);
            }
            // seven spokes, swept like the reference's rim
            for (i = [0:6]) rotate([0, 0, i * 360/7])
                hull() {
                    translate([hub_d/2 - 1, -1.2, 0]) cube([1, 2.4, 3]);
                    rotate([0, 0, 12]) translate([rim_d/2 - 4, -1.4, 0]) cube([1, 2.8, 3]);
                }
            cylinder(d = hub_d, h = rim_w + wheel_gap);   // hub sticks out 0.6 to space the rim off the hull
        }
        // O-ring grooves
        for (gz = groove_z) translate([0, 0, gz - groove_w/2])
            difference() {
                cylinder(d = rim_d + 1, h = groove_w);
                translate([0, 0, -1]) cylinder(d = rim_d - 2 * groove_dep, h = groove_w + 2);
            }
        // D bore, press fit (a drop of glue if loose)
        translate([0, 0, -1]) intersection() {
            cylinder(d = shaft_d + 0.15, h = rim_w + 3);
            translate([-(shaft_d + 1)/2, -(shaft_d + 1)/2, 0]) cube([shaft_d + 1, shaft_flat + 0.1 + (shaft_d + 1)/2 - (shaft_d + 0.15)/2, rim_w + 3]);
        }
    }
}

// TPU tyre instead of O-rings (only if you print TPU): ribs drop into the grooves.
module tyre_part() {
    difference() {
        union() {
            translate([0, 0, 0.2]) difference() {
                cylinder(d = tyre_od, h = rim_w - 0.4);
                translate([0, 0, -1]) cylinder(d = rim_d - 0.6, h = rim_w + 2);
            }
            for (gz = groove_z) translate([0, 0, gz - (groove_w - 0.4)/2]) difference() {
                cylinder(d = rim_d, h = groove_w - 0.4);
                translate([0, 0, -1]) cylinder(d = rim_d - 2 * groove_dep - 0.4, h = groove_w + 2);
            }
        }
    }
}

// ================================================================ skids (flat face on the bed)
module skid_part(h) {
    difference() {
        intersection() {
            cylinder(d = skid_d, h = h);
            translate([0, 0, h - 9]) sphere(r = 9);
        }
        translate([0, 0, -eps]) cylinder(d = m3_pilot, h = min(4, h - 1));
    }
}

// ================================================================ cage bar (lies flat; stands across the lid)
// print frame: X = across the bot (robot Y), Y = up (robot Z), Z = thickness (robot X)
module cage_bar_part() {
    leg_c = lid_hole_y - 5.5;      // leg centre, inboard of the screw so the head clears
    difference() {
        union() {
            mirror([1, 0, 0]) cage_half(leg_c);
            cage_half(leg_c);
            translate([-leg_c, cage_h - cage_bar, 0]) cube([2 * leg_c, cage_bar, cage_t]);
        }
        for (s = [-1, 1]) translate([s * lid_hole_y, -1, cage_t/2]) rotate([-90, 0, 0]) cylinder(d = m3_clear, h = 6);
    }
}
module cage_half(leg_c) {
    translate([leg_c - cage_bar/2, 0, 0]) cube([cage_bar, cage_h, cage_t]);                 // leg
    translate([leg_c - cage_bar/2, 0, 0]) cube([lid_hole_y - leg_c + 4.5 + cage_bar/2, 4, cage_t]);  // foot
}

// ================================================================ placement
module on_wheel(s) translate([axle_x, s * (yo + wheel_gap), axle_z])
    rotate([s * -90, 0, 0]) translate([0, 0, -(rim_w + wheel_gap)]) children();
// wheel_part's hub inner face is at local z = rim_w + wheel_gap; place it on the wall face.
module wheel_placed(s) {
    if (s > 0) translate([axle_x, yo + wheel_gap, axle_z]) rotate([-90, 0, 0]) mirror([0,0,1]) translate([0,0,-(rim_w + wheel_gap)]) children();
    else       translate([axle_x, -yo - wheel_gap, axle_z]) rotate([90, 0, 0]) mirror([0,0,1]) translate([0,0,-(rim_w + wheel_gap)]) children();
}

module assembly() {
    color("lightgray") hull_part();
    color("dimgray") translate([0, 0, bay_top]) lid_part();
    for (x = lid_hole_x) color("orange") translate([x + cage_t/2, 0, bay_top + lid_t]) rotate([90, 0, 0]) rotate([0, -90, 0]) cage_bar_part();
    for (s = [-1, 1]) {
        color("gray") wheel_placed(s) wheel_part();
        color("black", 0.9) wheel_placed(s) tyre_part();
        // motors
        color("silver") translate([axle_x - n20_w/2, s > 0 ? yi - n20_len : -yi, ped_top]) cube([n20_w, n20_len, n20_h]);
        color("dimgray") translate([axle_x, s > 0 ? yi - n20_gb : -yi, ped_top]) motor_cap_part();
    }
    color("royalblue", 0.6) translate([bay_x0 + 1.5, -bat_l/2, ledge_top]) cube([bat_w, bat_l, bat_t]);
    color("white", 0.85) translate([well_x0 + dock_gap, -dock_w/2, z_in]) cube([dock_d, dock_w, 32]);
    color("white", 0.85) translate([well_x0 + dock_gap + dock_d/2 - 8.3, -33, z_in + 20]) cube([16.6, 66, 61]);
    color("black") translate([well_x0 + dock_gap + dock_d/2 + 8.4, -24, z_in + 32]) cube([0.5, 48, 36]);
    color("tan") translate([skid_front_x, 0, z_fl]) mirror([0,0,1]) skid_part(skid_h_front);
    color("tan") translate([skid_rear_x, 0, z_fl]) mirror([0,0,1]) skid_part(skid_h_rear);
}

module wheel_set() {
    for (i = [0, 1]) translate([i * (rim_d + 6), 0, 0]) wheel_part();
}

if (part == "assembly") assembly();
else if (part == "hull") hull_part();
else if (part == "lid") lid_part();
else if (part == "motor_cap") motor_cap_part();
else if (part == "wheel") wheel_part();
else if (part == "wheel_set") wheel_set();
else if (part == "tyre") tyre_part();
else if (part == "skid_front") skid_part(skid_h_front);
else if (part == "skid_rear") skid_part(skid_h_rear);
else if (part == "cage_bar") cage_bar_part();
