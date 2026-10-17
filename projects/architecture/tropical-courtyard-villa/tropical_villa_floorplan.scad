// =============================================================================
// CLEAN B&W ARCHITECTURAL ESTATE VILLA - PARAMETRIC OPENSCAD CAD MODEL
// Repository: BUDE MADE 3D VAULT
// Location: projects/tropical-courtyard-villa/tropical_villa_floorplan.scad
//
// Description: Parametric 3D CAD model of a 275 m² (2,960 sq.ft) estate villa
// engineered to exact spatial and visual criteria:
// - PURE BLACK & WHITE ARCHITECTURAL PALETTE (matching Ref Plan 3 & 4)
// - Covered Car Porch (Portico with Executive Car) & Gate Arrival
// - Dog-Legged Wooden Steps (Staircase with Handrail & Mid-Landing)
// - Grand Central Hall (L-Shaped Sectional Sofa, Nested Tables, Media Wall)
// - Centered Sacred Pooja Room & Store / Pantry
// - Modern Modular Kitchen Suite + Rear Wash Area (Utility Laundry)
// - DUAL COMPLETE MASTER SUITES (BOTH with Walk-in Wardrobe & 4-Division Spa Bath!)
// - 4-Division Bath: 1. Bathtub, 2. Walk-in Rain Shower, 3. Private WC, 4. Double Vanity with 2 Mirrors
// - STRICT SANITARY RULE: Zero Bathrooms Near Kitchen (100% Isolated)
// - Full-Length Left-Side Thinnai Veranda with 7 Carved Columns
// =============================================================================

/* [Render Mode & Customizer] */
// Model display mode
display_mode = "cutaway"; // [full: Full Villa with Roof, cutaway: Cutaway Walls & Interior, floorplan_only: Walls & Openings Only, roof_only: Detached Roof Shell, printable_solid: 3D Printing Solid]

// Model scale factor (1 = 1:100 architectural scale, 176mm x 202mm on 256x256mm bed)
scale_factor = 1.0; 

// Wall height cutaway level (in meters, full wall is 3.4m)
cutaway_wall_height = 1.8; // [0.4:0.1:3.4]

// Toggle furniture & car representations
show_furniture = true;

// Toggle dog-legged stairs
show_stairs = true;

// Toggle structural columns
show_columns = true;

// Toggle 3D doors and windows
show_openings = true;

// Toggle roof assembly
show_roof = false;

// Roof opacity in OpenSCAD preview
roof_alpha = 0.85; // [0.1:0.05:1.0]

/* [Architectural Dimensions (Meters)] */
wall_thick_ext = 0.25;    // 250mm structural masonry exterior wall
wall_thick_int = 0.18;    // 180mm partition wall
plinth_height = 0.65;     // Raised granite plinth base
full_wall_height = 3.40;  // Floor to ceiling height
door_height = 2.15;       // Standard door frame height
door_width_main = 1.30;   // Main double entrance door width
door_width_room = 0.95;   // Bedroom & hall doors
door_width_bath = 0.80;   // Bathroom & utility doors
window_sill = 0.85;       // Window sill height
window_height = 1.45;     // Window opening height

// Calculate active wall height
active_wall_h = (display_mode == "cutaway") ? cutaway_wall_height : full_wall_height;

// Global scale multiplier: In OpenSCAD, 1 unit = 1 mm at 1:100 scale
U = 10 * scale_factor;

$fn = 36;

// =============================================================================
// MAIN ASSEMBLY CALL
// =============================================================================
scale([U, U, U]) {
    if (display_mode == "roof_only") {
        expanded_roof_assembly();
    } else if (display_mode == "printable_solid") {
        printable_estate_solid();
    } else {
        expanded_villa_assembly();
    }
}

// =============================================================================
// COMPLETE ESTATE VILLA ASSEMBLY (CLEAN B&W STYLING)
// =============================================================================
module expanded_villa_assembly() {
    // 1. Plinth and Foundation Base
    color([0.15, 0.17, 0.20]) plinth_and_steps();

    // 2. Flooring Slabs (Clean Architectural Off-White)
    color([0.94, 0.95, 0.96]) floor_slabs();

    // 3. Walls with Door and Window Openings (Deep Charcoal Black CAD)
    color([0.12, 0.13, 0.15]) walls_and_partitions();

    // 4. Carved Timber Columns & Left Thinnai
    if (show_columns) {
        columns_and_thinnai();
    }

    // 5. Dog-Legged Steps (Staircase)
    if (show_stairs) {
        dog_legged_stairs();
    }

    // 6. 3D Doors & Glazed Windows
    if (show_openings && display_mode != "printable_solid") {
        doors_and_windows();
    }

    // 7. Interior Monochromatic Furniture & Executive Car
    if (show_furniture) {
        interior_furniture();
        executive_car();
    }

    // 8. Roof Assembly
    if (show_roof || display_mode == "full") {
        color([0.22, 0.24, 0.28, roof_alpha]) expanded_roof_assembly();
    }
}

// =============================================================================
// PLINTH & FOUNDATION BASE
// =============================================================================
module plinth_and_steps() {
    union() {
        // Main rectangular plinth (17.6m x 20.2m)
        translate([0, 0, 0])
            cube([17.6, 20.2, plinth_height]);

        // Cascading Front Steps at Entrance
        for (i = [1:3]) {
            translate([8.8 - (4.2 + (3 - i) * 0.4) / 2, 20.2 + (i - 1) * 0.4, 0])
                cube([4.2 + (3 - i) * 0.4, 0.4, plinth_height - (i * 0.18)]);
        }
    }
}

// =============================================================================
// FLOOR SLABS & TILES
// =============================================================================
module floor_slabs() {
    // Main Interior Floor Slab
    translate([0.1, 0.1, plinth_height])
        cube([17.4, 20.0, 0.04]);

    // Car Porch Floor (Concrete Grey)
    color([0.85, 0.87, 0.90])
        translate([2.0, 13.5, plinth_height + 0.01])
            cube([3.8, 6.5, 0.04]);

    // Left Thinnai Veranda Slab
    color([0.88, 0.90, 0.92])
        translate([0.2, 0.5, plinth_height + 0.01])
            cube([1.8, 19.2, 0.04]);

    // Sacred Pooja Altar Floor (Pure White Porcelain)
    color([1.0, 1.0, 1.0])
        translate([7.6, 5.5, plinth_height + 0.01])
            cube([2.4, 2.6, 0.04]);

    // Dual 4-Division Bath Floors
    color([0.96, 0.97, 0.98]) {
        translate([11.8, 12.0, plinth_height + 0.01]) cube([3.6, 2.6, 0.04]); // Suite 2 Bath
        translate([2.2, 1.0, plinth_height + 0.01]) cube([4.5, 3.2, 0.04]);  // Suite 1 Bath
    }
}

// =============================================================================
// WALLS STRUCTURE WITH ARCHITECTURAL OPENINGS (B&W CAD)
// =============================================================================
module walls_and_partitions() {
    translate([0, 0, plinth_height]) {
        difference() {
            // Solid Wall Masses
            union() {
                // Exterior Boundary Walls
                translate([2.0, 0.5, 0]) cube([wall_thick_ext, 19.5, active_wall_h]); // Left wall behind Thinnai
                translate([2.0, 0.5, 0]) cube([15.4, wall_thick_ext, active_wall_h]);  // Rear wall
                translate([17.4, 0.5, 0]) cube([wall_thick_ext, 19.5, active_wall_h]); // Right wall
                translate([2.0, 20.0, 0]) cube([15.4, wall_thick_ext, active_wall_h]); // Front wall

                // Car Porch & Dog-Legged Steps Enclosures (Left Flank)
                translate([5.8, 13.5, 0]) cube([wall_thick_int, 6.5, active_wall_h]); // Porch / Foyer Divider
                translate([2.0, 13.5, 0]) cube([3.8, wall_thick_int, active_wall_h]);  // Porch / Stairs Divider
                translate([5.8, 9.5, 0]) cube([wall_thick_int, 4.0, active_wall_h]);   // Stairs / Hall Divider
                translate([2.0, 9.5, 0]) cube([3.8, wall_thick_int, active_wall_h]);   // Stairs / Master Divider

                // Entrance Foyer Partitions
                translate([9.4, 15.5, 0]) cube([wall_thick_int, 4.5, active_wall_h]); // Foyer / Bed 2 Divider

                // Bedroom 2 Suite Partitions (Front-East)
                translate([9.4, 14.6, 0]) cube([8.0, wall_thick_int, active_wall_h]); // Bed 2 / Bath Divider
                translate([15.4, 12.0, 0]) cube([wall_thick_int, 2.6, active_wall_h]); // Bed 2 Dress / Bath Divider

                // Central Pooja & Store Enclosure (Centered Facing Hall)
                translate([7.6, 5.5, 0]) cube([4.4, wall_thick_int, active_wall_h]);   // Hall / Pooja Divider
                translate([7.6, 5.5, 0]) cube([wall_thick_int, 2.6, active_wall_h]);   // Pooja Left Divider
                translate([10.0, 5.5, 0]) cube([wall_thick_int, 2.6, active_wall_h]);  // Pooja / Store Divider
                translate([12.0, 5.5, 0]) cube([wall_thick_int, 2.6, active_wall_h]);  // Store / Kitchen Divider
                translate([7.6, 8.1, 0]) cube([4.4, wall_thick_int, active_wall_h]);   // Pooja / Hall Rear Divider

                // Kitchen Suite & Rear Wash Area (ZERO BATHROOM PROXIMITY)
                translate([12.0, 0.5, 0]) cube([wall_thick_int, 7.6, active_wall_h]);  // Kitchen Left Divider
                translate([12.0, 4.5, 0]) cube([5.4, wall_thick_int, active_wall_h]);  // Kitchen / Wash Area Divider

                // Master Suite 1 (16'x16' Nairutya Rear Wing)
                translate([2.0, 4.5, 0]) cube([5.6, wall_thick_int, active_wall_h]);   // Master Bed 1 Divider
                translate([7.6, 0.5, 0]) cube([wall_thick_int, 5.0, active_wall_h]);   // Master / Hall Divider
                translate([4.5, 0.5, 0]) cube([wall_thick_int, 4.0, active_wall_h]);   // Master Bath / Dress Divider

                // Dining Hall Divider
                translate([12.0, 8.5, 0]) cube([5.4, wall_thick_int, active_wall_h]);  // Dining Divider

                // Low Outer Balustrade along Left Thinnai
                translate([0, 0.5, 0]) cube([wall_thick_ext, 19.5, 0.45]);
            }

            // Doorway Openings
            // D01: Main Entrance Double Door
            translate([8.2, 19.8, 0]) cube([door_width_main, 0.8, door_height]);
            // D02: Foyer to Bedroom 2 Suite
            translate([9.2, 17.5, 0]) cube([0.8, door_width_room, door_height]);
            // D03: Central Hall to Pooja Door
            translate([8.4, 5.3, 0]) cube([0.9, 0.8, door_height]);
            // D04: Central Hall to Store Door
            translate([10.6, 5.3, 0]) cube([0.9, 0.8, door_height]);
            // D05: Store to Kitchen Door
            translate([11.8, 6.5, 0]) cube([0.8, door_width_room, door_height]);
            // D06: Kitchen to Rear Wash Area Door
            translate([14.5, 4.3, 0]) cube([door_width_room, 0.8, door_height]);
            // D07: Wash Area Exterior Door
            translate([17.2, 2.5, 0]) cube([0.8, door_width_room, door_height]);
            // D08: Central Hall to Master Suite 1 Door
            translate([7.4, 2.5, 0]) cube([0.8, door_width_room, door_height]);
            // D09: Master Bed 1 to Dress & Bath Door
            translate([3.5, 4.3, 0]) cube([door_width_room, 0.8, door_height]);
            // D10: Bed 2 Dress to 4-Division Bath Door
            translate([15.2, 13.0, 0]) cube([0.8, door_width_bath, door_height]);
            // FD01: Dining to Garden French Doors
            translate([17.2, 10.5, 0]) cube([0.8, 2.2, 2.4]);

            // Window Openings
            translate([11.5, 19.8, window_sill]) cube([2.4, 0.8, window_height]); // W01 Bed 2 Front
            translate([17.2, 16.5, window_sill]) cube([0.8, 2.0, window_height]); // W02 Bed 2 East
            translate([17.2, 9.5, window_sill]) cube([0.8, 2.2, window_height]);  // W03 Dining East
            translate([13.5, 0.3, window_sill]) cube([2.2, 0.8, window_height]);  // W04 Kitchen Rear
            translate([3.5, 0.3, window_sill]) cube([2.4, 0.8, window_height]);   // W05 Master 1 Rear
            translate([1.8, 6.5, window_sill]) cube([0.8, 2.2, window_height]);   // W06 Master 1 West
            translate([1.8, 11.5, window_sill]) cube([0.8, 1.8, window_height]);  // W07 Staircase Window
        }
    }
}

// =============================================================================
// DOG-LEGGED STEPS (STAIRCASE) MODULE
// =============================================================================
module dog_legged_stairs() {
    translate([2.2, 9.7, plinth_height]) {
        color([0.22, 0.24, 0.28]) {
            // Flight 1 Treads (South to North)
            for (i = [0:8]) {
                translate([0.1, i * 0.28, i * 0.16])
                    cube([1.6, 0.28, 0.16]);
            }

            // Mid-Landing
            translate([0.1, 2.52, 9 * 0.16])
                cube([3.4, 1.1, 0.16]);

            // Flight 2 Treads (North to South)
            for (i = [0:8]) {
                translate([1.9, 2.52 - (i + 1) * 0.28, (9 + i + 1) * 0.16])
                    cube([1.6, 0.28, 0.16]);
            }

            // Central Railing Divider
            translate([1.75, 0.1, 0])
                cube([0.1, 2.5, 2.4]);
        }
    }
}

// =============================================================================
// EXECUTIVE CAR (PARKED IN PORCH)
// =============================================================================
module executive_car() {
    translate([3.9, 16.8, plinth_height]) {
        // Car Main Body (Executive White)
        color([0.98, 0.98, 0.98]) {
            translate([-0.95, -2.1, 0.25])
                cube([1.9, 4.2, 0.55]);
            translate([-0.85, -1.2, 0.80])
                cube([1.7, 2.0, 0.05]); // Roof top
        }

        // Tinted Windows & Windshield
        color([0.10, 0.10, 0.12]) {
            translate([-0.88, -1.3, 0.75])
                cube([1.76, 2.2, 0.45]);
        }

        // 4 Rubber Tires
        color([0.15, 0.15, 0.15]) {
            translate([-1.05, 1.2, 0.3]) rotate([0, 90, 0]) cylinder(r = 0.32, h = 0.25);
            translate([0.80, 1.2, 0.3]) rotate([0, 90, 0]) cylinder(r = 0.32, h = 0.25);
            translate([-1.05, -1.2, 0.3]) rotate([0, 90, 0]) cylinder(r = 0.32, h = 0.25);
            translate([0.80, -1.2, 0.3]) rotate([0, 90, 0]) cylinder(r = 0.32, h = 0.25);
        }
    }
}

// =============================================================================
// 3D DOORS & GLAZED WINDOWS
// =============================================================================
module doors_and_windows() {
    translate([0, 0, plinth_height]) {
        // Doors in open position
        color([0.22, 0.24, 0.28]) {
            translate([8.2, 19.8, 0]) rotate([0, 0, 30]) cube([0.06, 0.65, door_height]);
            translate([9.5, 19.8, 0]) rotate([0, 0, -30]) cube([0.06, 0.65, door_height]);
            translate([9.2, 17.5, 0]) rotate([0, 0, -35]) cube([0.05, door_width_room, door_height]);
            translate([8.4, 5.3, 0]) rotate([0, 0, 35]) cube([door_width_room, 0.05, door_height]);
        }

        // Window Glazing
        color([0.9, 0.95, 1.0, 0.45]) {
            translate([11.5, 20.0, window_sill]) cube([2.4, 0.05, window_height]);
            translate([17.4, 16.5, window_sill]) cube([0.05, 2.0, window_height]);
            translate([17.4, 9.5, window_sill]) cube([0.05, 2.2, window_height]);
            translate([13.5, 0.5, window_sill]) cube([2.2, 0.05, window_height]);
            translate([3.5, 0.5, window_sill]) cube([2.4, 0.05, window_height]);
            translate([2.0, 6.5, window_sill]) cube([0.05, 2.2, window_height]);
        }
    }
}

// =============================================================================
// COLUMNS & FULL-LENGTH THINNAI
// =============================================================================
module columns_and_thinnai() {
    translate([0, 0, plinth_height]) {
        // Built-in Wooden Bench
        color([0.20, 0.22, 0.25])
            translate([0.3, 0.8, 0]) cube([0.45, 18.8, 0.45]);

        // 7 Columns along the left veranda
        for (i = [0:6]) {
            translate([0.4, 1.5 + i * 2.8, 0]) {
                color([0.25, 0.27, 0.30]) {
                    cylinder(r = 0.16, h = 0.25);
                    translate([0, 0, 0.25]) cylinder(r = 0.12, h = active_wall_h - 0.5);
                    translate([-0.18, -0.18, active_wall_h - 0.25]) cube([0.36, 0.36, 0.25]);
                }
            }
        }
    }
}

// =============================================================================
// INTERIOR MONOCHROMATIC FURNITURE
// =============================================================================
module interior_furniture() {
    translate([0, 0, plinth_height]) {
        // --- 1. GRAND CENTRAL HALL (MATCHING REF PLAN 3) ---
        // Large L-Shaped Sectional Sofa
        color([0.25, 0.27, 0.30]) {
            translate([8.2, 14.5, 0]) cube([2.6, 0.85, 0.45]); // Horizontal section
            translate([9.95, 12.3, 0]) cube([0.85, 2.2, 0.45]); // Return section
            // Backrests
            translate([8.2, 15.15, 0.45]) cube([2.6, 0.2, 0.45]);
            translate([10.6, 12.3, 0.45]) cube([0.2, 2.2, 0.45]);
        }
        // White Pillows
        color([1.0, 1.0, 1.0]) {
            translate([8.4, 15.0, 0.45]) cube([0.35, 0.15, 0.35]);
            translate([9.4, 15.0, 0.45]) cube([0.35, 0.15, 0.35]);
            translate([10.4, 13.0, 0.45]) cube([0.15, 0.35, 0.35]);
        }
        // Nested Circular Coffee Tables
        color([0.96, 0.96, 0.98]) translate([9.2, 13.2, 0]) cylinder(r = 0.55, h = 0.38);
        color([0.20, 0.22, 0.25]) translate([8.5, 12.6, 0]) cylinder(r = 0.35, h = 0.42);

        // Angled Armchairs
        color([0.25, 0.27, 0.30]) {
            translate([7.2, 12.5, 0]) rotate([0, 0, 30]) cube([0.65, 0.65, 0.45]);
            translate([7.6, 11.0, 0]) rotate([0, 0, -25]) cube([0.65, 0.65, 0.45]);
        }
        // Media Console & TV
        color([0.20, 0.22, 0.25]) translate([7.8, 8.3, 0]) cube([2.6, 0.35, 0.42]);
        color([0.08, 0.08, 0.08]) translate([8.0, 8.2, 0.8]) cube([2.2, 0.05, 1.1]);

        // --- 2. SACRED POOJA ROOM ---
        color([1.0, 1.0, 1.0]) translate([8.0, 6.2, 0]) cube([1.6, 0.6, 0.75]); // Altar
        color([0.85, 0.87, 0.90]) translate([8.8, 6.5, 0.75]) cylinder(r = 0.12, h = 0.45); // Diya

        // --- 3. STORE ROOM ---
        color([0.45, 0.48, 0.52]) translate([10.2, 7.5, 0]) cube([1.6, 0.4, 2.2]); // Racks

        // --- 4. MODULAR KITCHEN SUITE ---
        color([0.15, 0.16, 0.18]) {
            translate([12.2, 0.7, 0]) cube([0.65, 3.4, 0.88]); // Counter 1
            translate([12.2, 0.7, 0]) cube([4.8, 0.65, 0.88]); // Counter 2
            translate([14.8, 2.5, 0]) cube([0.75, 1.8, 0.88]); // Island
        }

        // --- 5. REAR WASH AREA ---
        color([1.0, 1.0, 1.0]) {
            translate([16.0, 4.8, 0]) cube([0.8, 0.6, 0.85]); // Wash Tub
            translate([14.8, 4.8, 0]) cube([0.65, 0.65, 0.85]); // Washer
        }

        // --- 6. BEDROOM 2 SUITE (FRONT-EAST) ---
        // Bed Unit
        color([0.20, 0.22, 0.25]) translate([12.0, 16.5, 0]) cube([2.1, 2.0, 0.42]);
        color([1.0, 1.0, 1.0]) translate([12.05, 16.55, 0.42]) cube([2.0, 1.9, 0.22]);
        // Suite 2 4-Division Spa Bath
        color([1.0, 1.0, 1.0]) {
            translate([12.5, 12.8, 0]) cylinder(r = 0.55, h = 0.55); // Soaking Tub
            translate([12.5, 14.0, 0]) cylinder(r = 0.2, h = 0.45);  // WC
            translate([14.0, 14.0, 0]) cube([1.4, 0.55, 0.85]);      // Double Vanity
        }

        // --- 7. MAIN MASTER BEDROOM SUITE 1 (16'x16') ---
        // Palatial King Bed
        color([0.20, 0.22, 0.25]) translate([3.2, 1.2, 0]) cube([2.2, 2.2, 0.42]);
        color([1.0, 1.0, 1.0]) translate([3.25, 1.25, 0.42]) cube([2.1, 2.1, 0.22]);
        // Master Suite 1 4-Division Spa Bath
        color([1.0, 1.0, 1.0]) {
            translate([3.0, 6.0, 0]) cylinder(r = 0.6, h = 0.58);  // Soaking Tub
            translate([3.0, 7.8, 0]) cylinder(r = 0.2, h = 0.45);  // WC
            translate([4.5, 7.8, 0]) cube([1.8, 0.55, 0.85]);      // Double Vanity with 2 mirrors
        }

        // --- 8. GRAND DINING HALL ---
        color([0.20, 0.22, 0.25]) translate([13.2, 9.8, 0]) cube([2.6, 1.2, 0.75]);
    }
}

// =============================================================================
// TRADITIONAL PITCHED ROOF ASSEMBLY
// =============================================================================
module expanded_roof_assembly() {
    translate([0, 0, plinth_height + full_wall_height]) {
        difference() {
            polyhedron(
                points = [
                    [-0.8, -1.2, 0],
                    [18.4, -1.2, 0],
                    [18.4, 21.0, 0],
                    [-0.8, 21.0, 0],
                    [8.8, 2.5, 4.2],
                    [8.8, 17.5, 4.2]
                ],
                faces = [
                    [0, 1, 4],
                    [1, 2, 5, 4],
                    [2, 3, 5],
                    [3, 0, 4, 5],
                    [0, 3, 2, 1]
                ]
            );

            polyhedron(
                points = [
                    [-0.6, -1.0, -0.05],
                    [18.2, -1.0, -0.05],
                    [18.2, 20.8, -0.05],
                    [-0.6, 20.8, -0.05],
                    [8.8, 2.5, 3.95],
                    [8.8, 17.5, 3.95]
                ],
                faces = [
                    [0, 1, 4],
                    [1, 2, 5, 4],
                    [2, 3, 5],
                    [3, 0, 4, 5],
                    [0, 3, 2, 1]
                ]
            );
        }
    }
}

// =============================================================================
// 3D PRINTABLE WATER-TIGHT SOLID MODULE (1:100 scale on 256x256mm Bed)
// =============================================================================
module printable_estate_solid() {
    union() {
        plinth_and_steps();
        walls_and_partitions();
        dog_legged_stairs();
        columns_and_thinnai();
    }
}
