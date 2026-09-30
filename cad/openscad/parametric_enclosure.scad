// =====================================================================
// Bude Made 3D Vault - Parametric Project Enclosure
// Compatible with OpenSCAD Customizer & 3D FDM Printing
// =====================================================================

/* [Main Dimensions (mm)] */
length = 80;          // [40:1:250] Outer enclosure length
width  = 50;          // [30:1:180] Outer enclosure width
height = 32;          // [15:1:120] Base height
corner_radius = 4;    // [1:0.5:12] Corner fillet radius

/* [Wall & Print Settings (mm)] */
wall_thickness = 2.4; // [1.2:0.4:4.8] Wall thickness (multiples of 0.4 nozzle)
floor_thickness = 2.0;// [1.2:0.4:4.0] Bottom and top floor thickness
lip_height = 3.0;     // [1.5:0.5:6.0] Alignment lip height
lip_clearance = 0.25; // [0.15:0.05:0.4] 3D print clearance tolerance

/* [Mounting Bosses] */
has_mount_bosses = true; // Include internal PCB mounting standoffs
boss_diameter = 6.0;     // Standoff outer diameter
boss_hole_dia = 2.8;     // Tap hole diameter for M3 self-tapping screws
boss_height   = 6.0;     // Height from inner floor

/* [Part to Render] */
part = "assembly"; // [assembly:Both Exploded, base:Base Box Only, lid:Lid Only]

/* [Mesh Resolution] */
$fn = $preview ? 36 : 100;

// --- Helper Modules ---
module rounded_rect(w, l, h, r) {
    linear_extrude(height = h) {
        offset(r = r) {
            square([w - 2*r, l - 2*r], center = true);
        }
    }
}

// --- Base Component ---
module enclosure_base() {
    difference() {
        // Outer Shell
        rounded_rect(width, length, height, corner_radius);
        
        // Inner Cavity
        translate([0, 0, floor_thickness])
            rounded_rect(width - 2*wall_thickness, length - 2*wall_thickness, height, corner_radius - 1);
        
        // Lip Rebate Cut
        translate([0, 0, height - lip_height])
            rounded_rect(width - wall_thickness, length - wall_thickness, lip_height + 1, corner_radius - 0.5);
    }
    
    // Internal Mounting Bosses (Corner Standoffs)
    if (has_mount_bosses) {
        ox = (width / 2) - wall_thickness - boss_diameter/2;
        oy = (length / 2) - wall_thickness - boss_diameter/2;
        
        for (sx = [-1, 1]) {
            for (sy = [-1, 1]) {
                translate([sx * ox, sy * oy, floor_thickness]) {
                    difference() {
                        cylinder(d = boss_diameter, h = boss_height);
                        translate([0, 0, -0.1])
                            cylinder(d = boss_hole_dia, h = boss_height + 1);
                    }
                }
            }
        }
    }
}

// --- Lid Component ---
module enclosure_lid() {
    // Outer Top Plate
    rounded_rect(width, length, floor_thickness, corner_radius);
    
    // Inner Alignment Lip
    translate([0, 0, floor_thickness]) {
        difference() {
            rounded_rect(
                width - wall_thickness - (2 * lip_clearance),
                length - wall_thickness - (2 * lip_clearance),
                lip_height,
                corner_radius - 0.5
            );
            
            // Hollow out lip to save filament
            translate([0, 0, -0.1])
                rounded_rect(
                    width - 2*wall_thickness - (2 * lip_clearance),
                    length - 2*wall_thickness - (2 * lip_clearance),
                    lip_height + 0.2,
                    corner_radius - 1
                );
        }
    }
}

// --- Render Switch ---
if (part == "base") {
    enclosure_base();
} else if (part == "lid") {
    enclosure_lid();
} else {
    // Exploded View for Assembly
    color([0.15, 0.55, 0.95]) enclosure_base();
    translate([0, 0, height + 15]) {
        rotate([180, 0, 0])
            color([0.2, 0.8, 0.6]) enclosure_lid();
    }
}
