// ESP32 Mini Battle Tank - parametric printable parts
// Original design for bude-made-3d-vault. Not tested on hardware yet.
//
// Units: mm. Set `part` (or pass -D part="hull" on the command line) to
// render one printable part. "assembly" shows everything in place.
//
//   openscad -o ../stl/hull.stl -D 'part="hull"' mini_tank.scad
//   (export.sh renders all parts)
//
// Axes: +X = front of the tank, +Y = left, +Z = up. Rear axle at X = 0.

part = "assembly"; // [assembly, hull, deck, turret, sprocket, idler, road_wheel, link, link_set]

$fn = 48;
eps = 0.01;

// ---------------------------------------------------------------- parts
// Measure your own parts and change these first. Values marked (est)
// are typical for cheap modules and differ between sellers.

// N20 gear motor (seller drawing: d12 body with 10 mm flats, 26 mm long without shaft)
n20_w       = 12;     // gearbox width (lies along X)
n20_h       = 10;     // gearbox height across the flats (vertical)
n20_len     = 26;     // gearbox face to back cap, without the terminals
n20_tabs    = 3;      // room behind the back cap for terminals and wires
n20_shaft_d = 3;      // D shaft
n20_flat    = 2.5;    // across the flat of the D shaft
n20_shaft_l = 10;     // some sellers say 9; 7 mm of it is used
n20_boss_d  = 4.5;    // hole in the wall for the gearbox bearing boss

// ESP32-C3 SuperMini
c3_l = 22.6; c3_w = 18.1; c3_t = 1.2;

// Battery bay: fits a 503035 (5 x 30 x 35) 500 mAh pouch cell or smaller
bat_l = 37; bat_w = 32; bat_t = 7;

// TP4056 USB-C charger board (est 26 x 17.5)
tp_usb_w = 9.5; tp_usb_h = 4.0;

// Slide switch SS12D00 (est body 8.6 x 3.6)
sw_slot_l = 9.0; sw_slot_h = 4.0;

// IR parts
irled_d  = 5.0;   // 5 mm 940 nm IR LED
irled_fl = 5.9;   // LED rim
tsop_w = 5.0; tsop_d = 4.8; tsop_h = 6.95; // TSOP38238 body (Vishay)
lifeled_d = 3.0;  // 3 mm life LEDs

// Fasteners
m3_clear = 3.3;
m2_pilot = 1.8;   // M2 self-tapping screw pilot
m2_clear = 2.3;
pin_hole = 1.9;   // 1.75 mm filament used as track pins

// ---------------------------------------------------------------- track
pitch   = 8;      // link pitch
teeth   = 10;     // sprocket teeth
R       = pitch / (2 * sin(180 / teeth));   // pitch radius, about 12.94
links   = 26;     // links per side
knuck_d = 3.4;    // knuckle (acts as the chain roller)
link_w  = 11;     // track width
plate_t = 1.6;
grouser = 0.8;
side_gap= 0.4;    // clearance between knuckles
outer_k = 3.0;    // width of each outer knuckle
lip_t   = 1.2;    // guide lips that keep the track on the teeth
lip_h   = 2.4;
lip_len = 3.0;
tooth_w = 6;      // sprocket tooth width (fits between the lips)
tip_r   = R + 1.2;           // sprocket tip, below the plate inner face (R+1.7)
seat_d  = knuck_d + 0.5;     // tooth gap for the knuckle

track_out = R + knuck_d/2 + plate_t + grouser;  // pin circle to ground, ~17.0
axle_z    = track_out;                          // rear axle height
wheelbase = (links * pitch - 2 * PI * R) / 2;   // sprocket to idler, ~63.3
tension   = 2;                                  // idler slot travel each way

// Road wheels ride on the knuckles of the lower run
rw_r = 6;
rw_z = knuck_d/2 + plate_t + grouser + knuck_d/2 + rw_r;   // ~11.9
rw_x = [wheelbase/3, 2*wheelbase/3];

// ---------------------------------------------------------------- hull
wall     = 2.0;
in_w     = 2*n20_len + 2*n20_tabs + 0.4;   // motors back to back across the hull
hull_w   = in_w + 2*wall;                   // ~62.4
x_rear   = -16;
x_front  = 76;
z_floor  = 6;        // ground clearance under the hull
floor_t  = 1.6;
z_top    = 36;       // hull top; deck sits here, above the track top run
hub_l    = 2.5;      // sprocket hub between wall and teeth
wall_gap = 1.0;
y_tc     = hull_w/2 + wall_gap + hub_l + tooth_w/2;   // track centre line

deck_t   = 2.0;
deck_x0  = -19; deck_x1 = 82;
deck_w   = 2*(y_tc + link_w/2 + 1.2);

post_d   = 6;
posts    = [[x_rear+wall+post_d/2+0.5,  in_w/2-post_d/2],
            [x_rear+wall+post_d/2+0.5, -in_w/2+post_d/2],
            [x_front-wall-post_d/2-0.5,  in_w/2-post_d/2],
            [x_front-wall-post_d/2-0.5, -in_w/2+post_d/2]];

turret_x = 38;
turret_l = 38; turret_w = 30; turret_h = 16;

echo(str("pitch radius R = ", R));
echo(str("wheelbase = ", wheelbase, "  axle height = ", axle_z));
echo(str("hull width = ", hull_w, "  track centre y = ", y_tc,
         "  overall width = ", 2*(y_tc + link_w/2)));
echo(str("overall length = ", wheelbase + 2*track_out));

// ================================================================ track parts

module sprocket_2d() {
    difference() {
        circle(r = tip_r, $fn = 120);
        for (i = [0:teeth-1]) rotate(i * 360/teeth) {
            translate([R, 0]) circle(d = seat_d);
            // open the gap outward so the knuckle can roll in and out
            hull() {
                translate([R, 0]) circle(d = seat_d);
                translate([R + 4, 0]) circle(d = seat_d + 2.6);
            }
        }
    }
}

// Drive sprocket: D bore for the N20 shaft, hub faces the hull wall (-Z)
module sprocket() {
    difference() {
        union() {
            translate([0, 0, hub_l]) linear_extrude(tooth_w) sprocket_2d();
            cylinder(d = 16, h = hub_l + eps);
        }
        // D bore, press fit: round 3 mm with the flat 2.5 mm from the far side
        intersection() {
            translate([0, 0, -1]) cylinder(d = n20_shaft_d + 0.15, h = 20, $fn = 32);
            translate([-5, -5, -1]) cube([5 + n20_flat - n20_shaft_d/2 + 0.08, 10, 20]);
        }
        // lightening holes
        for (i = [0:4]) rotate(i * 72 + 36)
            translate([5.6, 0, -1]) cylinder(d = 2.6, h = 20);
    }
}

// Front idler: same tooth shape so it guides the track, spins on an M3 screw
module idler() {
    difference() {
        union() {
            translate([0, 0, hub_l]) linear_extrude(tooth_w) sprocket_2d();
            cylinder(d = 16, h = hub_l + eps);
        }
        translate([0, 0, -1]) cylinder(d = m3_clear + 0.2, h = 20);
        for (i = [0:4]) rotate(i * 72 + 36)
            translate([6, 0, -1]) cylinder(d = 3, h = 20);
    }
}

// Road wheel: rolls on the knuckles between the guide lips, spins on an M3 screw
module road_wheel() {
    difference() {
        union() {
            translate([0, 0, hub_l]) cylinder(r = rw_r, h = tooth_w);
            cylinder(d = 7, h = hub_l + eps);
        }
        translate([0, 0, -1]) cylinder(d = m3_clear + 0.2, h = 20);
    }
}

// One track link. Pins at X = 0 and X = pitch, pin axis along Y.
// Z = 0 is the plate's outer face (ground side), knuckles point +Z.
// Print it standing on its side (Y up) so the pin holes are vertical.
module link() {
    kz = plate_t + knuck_d/2;          // pin axis height
    cw = link_w - 2*outer_k - 2*side_gap;
    difference() {
        union() {
            // plate
            translate([0.3, -link_w/2, 0]) cube([pitch - 0.6, link_w, plate_t]);
            // grouser bar
            translate([pitch/2 - 0.9, -link_w/2, -grouser]) cube([1.8, link_w, grouser + eps]);
            // centre knuckle at X = 0
            hull() {
                translate([0, -cw/2, kz]) rotate([-90, 0, 0]) cylinder(d = knuck_d, h = cw);
                translate([0.3, -cw/2, 0]) cube([2.2, cw, plate_t]);
            }
            // outer knuckles at X = pitch
            for (s = [-1, 1])
                hull() {
                    translate([pitch, s > 0 ? link_w/2 - outer_k : -link_w/2, kz])
                        rotate([-90, 0, 0]) cylinder(d = knuck_d, h = outer_k);
                    translate([pitch - 2.5, s > 0 ? link_w/2 - outer_k : -link_w/2, 0])
                        cube([2.2, outer_k, plate_t]);
                }
            // guide lips in the middle of the link
            for (s = [-1, 1])
                translate([pitch/2 - lip_len/2, s > 0 ? link_w/2 - lip_t : -link_w/2, plate_t - eps])
                    cube([lip_len, lip_t, lip_h]);
        }
        // pin holes
        for (x = [0, pitch])
            translate([x, -link_w/2 - 1, kz]) rotate([-90, 0, 0]) cylinder(d = pin_hole, h = link_w + 2, $fn = 24);
    }
}

// 13 links laid out on their sides, ready to print (print 4 sets = 52 links)
module link_set() {
    for (i = [0:12])
        translate([(i % 5) * 13, floor(i / 5) * 9, link_w/2])
            rotate([90, 0, 0]) link();
}

// ================================================================ hull

module hull_outer() {
    // box with chamfered top edges
    hull() {
        translate([x_rear, -hull_w/2, z_floor]) cube([x_front - x_rear, hull_w, z_top - z_floor - 3]);
        translate([x_rear + 3, -hull_w/2 + 0.01, z_floor]) cube([x_front - x_rear - 6, hull_w - 0.02, z_top - z_floor]);
    }
}

module tank_hull() {
    cradle_x = n20_w/2 + 0.2;            // half slot along X
    saddle_z = axle_z - n20_h/2 - 0.1;   // motor rests here
    difference() {
        union() {
            difference() {
                hull_outer();
                // hollow
                translate([x_rear + wall, -in_w/2, z_floor + floor_t])
                    cube([x_front - x_rear - 2*wall, in_w, 100]);
            }
            // motor saddle and cradle ribs, full inner width
            translate([-cradle_x - 1.6, -in_w/2 - eps, z_floor])
                cube([2*cradle_x + 3.2, in_w + 2*eps, saddle_z - z_floor]);
            for (s = [-1, 1])
                translate([s > 0 ? cradle_x : -cradle_x - 1.6, -in_w/2 - eps, z_floor])
                    cube([1.6, in_w + 2*eps, axle_z + n20_h/2 - 1 - z_floor]);
            // centre stop keeps each motor pushed against its wall
            translate([-cradle_x, -0.8, z_floor]) cube([2*cradle_x, 1.6, saddle_z + 2.5 - z_floor]);
            // battery bay rails
            for (s = [-1, 1])
                translate([30, s * (bat_w/2 + 0.8) - 0.8, z_floor]) cube([bat_l, 1.6, floor_t + 3]);
            translate([30 - 1.6, -bat_w/2 - 1.6, z_floor]) cube([1.6, bat_w + 3.2, floor_t + 3]);
            // deck screw posts
            for (p = posts) translate([p[0], p[1], z_floor]) cylinder(d = post_d, h = z_top - z_floor);
            // bosses on the outside of the walls around the axles
            for (s = [-1, 1]) {
                translate([0, s * hull_w/2, axle_z]) rotate([s * -90, 0, 0]) cylinder(d = 8, h = 0.6);
                for (x = rw_x) translate([x, s * hull_w/2, rw_z]) rotate([s * -90, 0, 0]) cylinder(d = 7, h = 0.6);
            }
        }
        // shaft / gearbox boss holes
        for (s = [-1, 1])
            translate([0, s * (hull_w/2 - wall - 1), axle_z]) rotate([s * -90, 0, 0])
                cylinder(d = n20_boss_d, h = wall + 4);
        // idler tension slots
        for (s = [-1, 1])
            hull() for (dx = [-tension, tension])
                translate([wheelbase + dx, s * (hull_w/2 - wall - 1), axle_z]) rotate([s * -90, 0, 0])
                    cylinder(d = m3_clear, h = wall + 4);
        // road wheel axles
        for (s = [-1, 1], x = rw_x)
            translate([x, s * (hull_w/2 - wall - 1), rw_z]) rotate([s * -90, 0, 0])
                cylinder(d = m3_clear, h = wall + 4);
        // charge port (TP4056 USB-C) in the front wall
        translate([x_front - wall - 1, -tp_usb_w/2, z_floor + floor_t + 6]) cube([wall + 2, tp_usb_w, tp_usb_h]);
        // power switch in the rear wall
        translate([x_rear - 1, 8, z_floor + floor_t + 12]) cube([wall + 2, sw_slot_l, sw_slot_h]);
        // wire pass over the motor saddle
        translate([-cradle_x - 2, -4, saddle_z + 2.5]) cube([2*cradle_x + 4, 8, 20]);
        // deck screw pilots
        for (p = posts) translate([p[0], p[1], z_top - 10]) cylinder(d = m2_pilot, h = 11);
        // floor vents / weight saving
        for (x = [12, 20]) translate([x, -18, z_floor - 1]) cube([4, 36, floor_t + 2]);
    }
}

// ================================================================ deck

module deck() {
    rib_len = z_top - (axle_z + n20_h/2) - 0.3;   // presses the motors down
    difference() {
        union() {
            // plate with fenders over the tracks
            hull() {
                translate([deck_x0 + 4, -deck_w/2, 0]) cube([deck_x1 - deck_x0 - 8, deck_w, deck_t]);
                translate([deck_x0, -deck_w/2 + 4, 0]) cube([deck_x1 - deck_x0, deck_w - 8, deck_t]);
            }
            // locating rim inside the hull opening
            difference() {
                translate([x_rear + wall + 0.3, -in_w/2 + 0.3, -2]) cube([x_front - x_rear - 2*wall - 0.6, in_w - 0.6, 2 + eps]);
                translate([x_rear + wall + 1.5, -in_w/2 + 1.5, -3]) cube([x_front - x_rear - 2*wall - 3, in_w - 3, 4]);
            }
            // motor hold-down rib
            translate([-2, -in_w/2 + 2, -rib_len]) cube([4, in_w - 4, rib_len + eps]);
        }
        // corner posts, notched around the rim
        for (p = posts) {
            translate([p[0], p[1], -5]) cylinder(d = m2_clear, h = 20);
            translate([p[0], p[1], deck_t - 1.2]) cylinder(d1 = m2_clear, d2 = 4.4, h = 1.2 + eps);
            translate([p[0], p[1], -3]) cylinder(d = post_d + 0.6, h = 3);
        }
        // wire hole under the turret
        translate([turret_x + 4, -8, -5]) cube([10, 16, 20]);
        // turret screw holes
        for (dx = [-turret_l/2 + 4, turret_l/2 - 4])
            translate([turret_x + dx, 0, -5]) cylinder(d = m2_clear, h = 20);
    }
}

// ================================================================ turret

module turret() {
    bz = 9;   // barrel axis above the deck (ESP32 board sits under the LED legs)
    difference() {
        union() {
            hull() {
                translate([-turret_l/2, -turret_w/2, 0]) cube([turret_l, turret_w, turret_h - 4]);
                translate([-turret_l/2 + 5, -turret_w/2 + 4, 0]) cube([turret_l - 9, turret_w - 8, turret_h]);
            }
            // barrel
            translate([turret_l/2 - 4, 0, bz]) rotate([0, 90, 0]) cylinder(d = 9, h = 24);
            // muzzle ring
            translate([turret_l/2 + 18, 0, bz]) rotate([0, 90, 0]) cylinder(d = 10.5, h = 2);
        }
        // hollow inside, open at the bottom
        translate([-turret_l/2 + 1.6, -turret_w/2 + 1.6, -eps]) cube([turret_l - 3.2, turret_w - 3.2, turret_h - 3.2]);
        // LED bore: the long tube narrows the beam so you have to aim
        translate([turret_l/2 - 6, 0, bz]) rotate([0, 90, 0]) cylinder(d = irled_d + 0.3, h = 40);
        translate([turret_l/2 - 6, 0, bz]) rotate([0, 90, 0]) cylinder(d = irled_fl + 0.4, h = 3);
        // TSOP38238 lies on its back on top, lens facing the sky so hits count from any side
        translate([-tsop_h/2 - 0.2, -tsop_w/2 - 0.2, turret_h - tsop_d + 0.8]) cube([tsop_h + 0.4, tsop_w + 0.4, 10]);
        translate([-tsop_h/2 - 3, -2.5, turret_h - 4]) cube([4, 5, 10]);   // lead slot
        // life LEDs on the back face, above the USB-C opening
        for (dy = [-8, 0, 8])
            translate([-turret_l/2 - 1, dy, 9]) rotate([0, 90, 0]) cylinder(d = lifeled_d + 0.2, h = 5);
        // ESP32-C3 USB-C opening: board lies on the deck (foam tape), port to the back
        translate([-turret_l/2 - 1, -5.5, -eps]) cube([5, 11, 6]);
    }
    // screw bosses (M2 from under the deck)
    for (dx = [-turret_l/2 + 4, turret_l/2 - 4])
        translate([dx, 0, 0])
            difference() {
                cylinder(d = 5.5, h = 6);
                translate([0, 0, -1]) cylinder(d = m2_pilot, h = 8);
            }
}

// ================================================================ assembly

module n20_dummy() {
    color("silver") intersection() {
        rotate([-90, 0, 0]) cylinder(d = n20_w, h = n20_len);
        translate([-n20_w/2, 0, -n20_h/2]) cube([n20_w, n20_len, n20_h]);
    }
    color("gold") rotate([90, 0, 0]) cylinder(d = n20_shaft_d, h = n20_shaft_l);
}

// point on the pin path, s measured from the top of the rear sprocket going forward
function track_pt(s0) = let(seg = PI * R, s = s0 % (links * pitch))
    (s < wheelbase) ? [s, R] :
    (s < wheelbase + seg) ? [wheelbase + R * sin((s - wheelbase) / R * 180 / PI),
                             R * cos((s - wheelbase) / R * 180 / PI)] :
    (s < 2 * wheelbase + seg) ? [wheelbase - (s - wheelbase - seg), -R] :
    [-R * sin((s - 2 * wheelbase - seg) / R * 180 / PI), -R * cos((s - 2 * wheelbase - seg) / R * 180 / PI)];

module track_loop(side) {
    // for looks only: pins on the path, each link pointing at the next pin
    for (i = [0:links-1]) {
        p0 = track_pt(i * pitch);
        p1 = track_pt((i + 1) * pitch);
        a = atan2(-(p1[1] - p0[1]), p1[0] - p0[0]);
        translate([p0[0], side * y_tc, axle_z + p0[1]])
            rotate([0, a, 0]) rotate([180, 0, 0])
                translate([0, 0, -(plate_t + knuck_d/2)]) color("dimgray") link();
    }
}

module assembly() {
    color("darkolivegreen") tank_hull();
    color("olivedrab") translate([0, 0, z_top]) deck();
    color("darkkhaki") translate([turret_x, 0, z_top + deck_t]) turret();
    for (s = [-1, 1]) {
        translate([0, s * in_w/2, axle_z]) mirror([0, s > 0 ? 1 : 0, 0]) n20_dummy();
        translate([0, s * (hull_w/2 + wall_gap), axle_z]) rotate([s * -90, 0, 0]) color("orange") sprocket();
        translate([wheelbase, s * (hull_w/2 + wall_gap), axle_z]) rotate([s * -90, 0, 0]) color("orange") idler();
        for (x = rw_x) translate([x, s * (hull_w/2 + wall_gap), rw_z]) rotate([s * -90, 0, 0]) color("orange") road_wheel();
        track_loop(s);
    }
    // battery
    color("royalblue", 0.6) translate([30, -bat_w/2 + 0.5, z_floor + floor_t]) cube([bat_l - 2, bat_w - 1, 5]);
    // ESP32-C3 inside the turret, USB-C at the back
    color("teal") translate([turret_x - turret_l/2 + 1.8, -c3_w/2, z_top + deck_t + 1]) cube([c3_l, c3_w, c3_t]);
}

// ================================================================ select

if (part == "assembly")   assembly();
if (part == "hull")       tank_hull();
if (part == "deck")       rotate([180, 0, 0]) deck();      // flipped: smooth top face on the bed
if (part == "turret")     turret();
if (part == "sprocket")   sprocket();
if (part == "idler")      idler();
if (part == "road_wheel") road_wheel();
if (part == "link")       link();
if (part == "link_set")   link_set();
