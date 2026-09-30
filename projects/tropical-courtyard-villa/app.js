// =============================================================================
// CLEAN B&W ARCHITECTURAL ESTATE VILLA - 3D WEBGL ENGINE
// Repository: BUDE MADE 3D VAULT
// Tech Stack: Three.js (r160) + ES6 Modules + Procedural CAD Geometry
// Specifications:
// - PURE BLACK & WHITE / ARCHITECTURAL MONOCHROME PALETTE (matching Ref Plan 3 & 4)
// - Covered Car Porch (Portico with Executive Car) & Gate Entrance
// - Dog-Legged Wooden Steps (Staircase with Handrails & Landing)
// - Grand Central Hall (L-Shaped Sectional Sofa, Nested Tables, Armchairs, Media Console)
// - Centered Sacred Pooja Room (Altar & Lamps) & Store / Pantry
// - Modern Chef Kitchen Suite + Rear Wash Area (Utility Laundry)
// - DUAL 4-DIVISION SPA MASTER SUITES (Both with Tub, Rain Shower, WC, 2 Mirrors for Couples)
// - STRICT SANITARY RULE: Zero Bathrooms Near Kitchen (100% Isolated)
// - Clean 3D Cutaway Plan View Preset (Isometric Top-Down matching Ref Plan 3)
// =============================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// =============================================================================
// COMPREHENSIVE ROOM DATABASE (B&W CAD SPECIFICATION)
// =============================================================================
const ROOM_DATA = {
  porch: {
    id: 'porch',
    name: 'Covered Car Porch',
    vernacular: 'Vahana Mandapam (വാഹന മണ്ഡപം)',
    dimsMetric: '3.60m × 5.00m',
    dimsImperial: '11\' - 10" × 16\' - 5"',
    areaMetric: '18.00 m²',
    areaImperial: '193.8 SQ.FT',
    center: [-4.8, 0.4, 7.5],
    features: [
      'FRONT-LEFT CAR PORTICO: Sheltered parking bay for executive car with entrance gate',
      'Granite-paved non-slip floor with directional guide lines',
      'Direct sheltered step access to entrance foyer and left veranda',
      'Structural perimeter pillars supporting architectural canopy'
    ],
    ventilation: 'Open three-sided cross-breeze ventilation'
  },
  stairs: {
    id: 'stairs',
    name: 'Dog-Legged Steps (Staircase)',
    vernacular: 'Aarohana Padavukal (ആരോഹണ പടവുകൾ)',
    dimsMetric: '3.60m × 3.60m',
    dimsImperial: '11\' - 10" × 11\' - 10"',
    areaMetric: '12.96 m²',
    areaImperial: '139.5 SQ.FT',
    center: [-4.8, 0.4, 2.5],
    features: [
      'LOCATED DIRECTLY BEHIND CAR PORCH along the western circulation flank',
      'Teak timber treads with crisp white architectural risers',
      'Central open well with continuous minimalist steel handrail',
      'Mid-flight resting landing with vertical casement window for ambient illumination'
    ],
    ventilation: 'Thermal vertical stack ventilation corridor'
  },
  foyer: {
    id: 'foyer',
    name: 'Grand Entrance Foyer',
    vernacular: 'Pravesana Mandiram (പ്രവേശന മന്ദിരം)',
    dimsMetric: '3.20m × 3.60m',
    dimsImperial: '10\' - 6" × 11\' - 10"',
    areaMetric: '11.52 m²',
    areaImperial: '124.0 SQ.FT',
    center: [0, 0.4, 7.5],
    features: [
      'SHELTERED ARRIVAL: Direct access from car porch and entrance steps',
      'Padippura double teak doors with polished brass hardware',
      'Floating entry console credenza with round backlit mirror',
      'Clean distribution hub connecting to Central Hall, Pooja, and Bedroom 2'
    ],
    ventilation: 'Immediate cross-draft through formal entrance doors'
  },
  hall: {
    id: 'hall',
    name: 'Grand Central Hall (Living & Lounge)',
    vernacular: 'Mahasala (മഹാശാല // പ്രധാന ഹാൾ)',
    dimsMetric: '5.50m × 7.20m',
    dimsImperial: '18\' - 0" × 23\' - 7"',
    areaMetric: '39.60 m²',
    areaImperial: '426.3 SQ.FT',
    center: [0, 0.4, 2.0],
    features: [
      'SPACIOUS CENTRAL CORE: The social and reception heart of the estate',
      'Expansive L-shaped modern sectional sofa with soft cushions (matching Ref Plan 3)',
      'Circular nested coffee tables and angled designer lounge armchairs',
      'Floating media credenza wall with wall-mounted flatscreen display'
    ],
    ventilation: 'Axial multi-directional cross breeze through high clerestory vents'
  },
  pooja: {
    id: 'pooja',
    name: 'Sacred Pooja Room',
    vernacular: 'Thevarapura (തേവാരപ്പുര // വടക്കുകിഴക്ക്)',
    dimsMetric: '2.40m × 2.60m',
    dimsImperial: '7\' - 10" × 8\' - 6"',
    areaMetric: '6.24 m²',
    areaImperial: '67.2 SQ.FT',
    center: [0, 0.4, -3.2],
    features: [
      'CENTERED POSITION FACING THE GRAND HALL in auspicious Ishanya alignment',
      'STRICT SEPARATION: Zero bathrooms or plumbing lines nearby',
      'Pure white Makrana marble Mandir altar and deity pedestal',
      'Traditional hanging brass Nilavilakku lamps and carved double jali doors'
    ],
    ventilation: 'Gentle sacred morning light aperture with brass jali airflow'
  },
  store: {
    id: 'store',
    name: 'Store Room (Chef\'s Pantry)',
    vernacular: 'Kalavara (കലവറ)',
    dimsMetric: '2.00m × 2.60m',
    dimsImperial: '6\' - 7" × 8\' - 6"',
    areaMetric: '5.20 m²',
    areaImperial: '56.0 SQ.FT',
    center: [2.5, 0.4, -3.2],
    features: [
      'DIRECT PANTRY SERVICE TO KITCHEN: Modular floor-to-ceiling storage racks',
      'Dedicated compartments for dry provisions, spices, and cookware',
      'Pest-resistant sealed storage cabinetry',
      'Zero plumbing or wet lines passing through'
    ],
    ventilation: 'Controlled ambient humidity ventilation'
  },
  kitchen: {
    id: 'kitchen',
    name: 'Modern Modular Kitchen',
    vernacular: 'Naveena Adukkala (നവീന അടുക്കള)',
    dimsMetric: '3.60m × 4.20m',
    dimsImperial: '11\' - 10" × 13\' - 9"',
    areaMetric: '15.12 m²',
    areaImperial: '162.8 SQ.FT',
    center: [5.8, 0.4, -3.2],
    features: [
      'L-SHAPED POLISHED BLACK GRANITE COUNTERTOP with undermount double sink',
      '4-burner glass induction cooktop and high-velocity chimney exhaust',
      'Open breakfast island bar with 3 high minimalist stools facing Central Hall',
      'Direct doorway access into Store Room and Rear Wash Area'
    ],
    ventilation: 'Dedicated rear window and high-velocity exhaust canopy'
  },
  wash_area: {
    id: 'wash_area',
    name: 'Rear Wash Area & Utility',
    vernacular: 'Alakkumuri (അലക്കുമുറി // യൂട്ടിലിറ്റി)',
    dimsMetric: '4.60m × 2.00m',
    dimsImperial: '15\' - 1" × 6\' - 7"',
    areaMetric: '9.20 m²',
    areaImperial: '99.0 SQ.FT',
    center: [4.0, 0.4, -6.2],
    features: [
      'ACROSS THE REAR FLANK: Direct internal access from Kitchen Suite',
      'Deep ceramic laundry tub & automated washing machine + dryer base',
      'Direct exterior service door leading to outdoor service drying yard',
      'STRICT SANITARY ISOLATION: Zero connection to any toilet or bathroom'
    ],
    ventilation: 'Direct exterior door and louvered transom window'
  },
  bed2: {
    id: 'bed2',
    name: 'Bedroom 2 (Guest Master Suite)',
    vernacular: 'Vadakkini Master Suite 2 (വടക്കിനി രണ്ടാം പെരുമുറി)',
    dimsMetric: '4.60m × 4.00m',
    dimsImperial: '15\' - 1" × 13\' - 1"',
    areaMetric: '18.40 m²',
    areaImperial: '198.1 SQ.FT',
    center: [5.2, 0.4, 7.5],
    features: [
      'CLEAR ENTRANCE DOORWAY directly accessible from the entrance foyer and gallery',
      'King bed with floating bedside tables and reading sconces',
      'Dedicated Walk-In Wardrobe and matching 4-Division Spa Bathroom',
      'East-facing double glazed window overlooking morning courtyard'
    ],
    ventilation: 'Dual aspect cross-ventilation windows'
  },
  bed2_dress: {
    id: 'bed2_dress',
    name: 'Suite 2 Walk-In Wardrobe',
    vernacular: 'Vastramuri 2 (വസ്ത്രമുറി 2)',
    dimsMetric: '2.20m × 2.60m',
    dimsImperial: '7\' - 3" × 8\' - 6"',
    areaMetric: '5.72 m²',
    areaImperial: '61.6 SQ.FT',
    center: [7.2, 0.4, 4.0],
    features: [
      'Custom floor-to-ceiling dark charcoal wardrobes and drawer chests',
      'Shoe storage racks and accessory organizers',
      'Full-length mirror with vertical LED trim'
    ],
    ventilation: 'Indirect climate-controlled airflow'
  },
  bed2_bath: {
    id: 'bed2_bath',
    name: 'Suite 2 4-Division Spa Bath',
    vernacular: 'Naalu Thalam Bath 2 (നാല് തളം കുളിമുറി 2)',
    dimsMetric: '3.60m × 2.60m',
    dimsImperial: '11\' - 10" × 8\' - 6"',
    areaMetric: '9.36 m²',
    areaImperial: '100.8 SQ.FT',
    center: [4.2, 0.4, 4.0],
    features: [
      'DIVISION 1: Freestanding oval soaking bathtub with floor mixer',
      'DIVISION 2: Wet walk-in frameless glass rain shower cubicle',
      'DIVISION 3: Enclosed private water closet (WC) with concealed cistern',
      'DIVISION 4: Dry double vanity counter with 2 INDIVIDUAL MIRRORS for couples'
    ],
    ventilation: 'High-level transom mechanical exhaust'
  },
  master_bed: {
    id: 'master_bed',
    name: 'Main Master Bedroom 1 (16\' × 16\')',
    vernacular: 'Pradhana Perumuri 1 (പ്രധാന പെരുമുറി // തെക്കുപടിഞ്ഞാറ്)',
    dimsMetric: '4.88m × 4.88m (16\' × 16\')',
    dimsImperial: '16\' - 0" × 16\' - 0"',
    areaMetric: '23.81 m²',
    areaImperial: '256.3 SQ.FT',
    center: [-4.5, 0.4, -4.5],
    features: [
      'SOUTH-WEST (NAIRUTYA) SANCTUARY: Prime master placement for quietude & prosperity',
      'Palatial 16\' × 16\' (4.88m × 4.88m) square plan with Emperor King bed',
      'Floating bedside consoles, lounge armchairs, and media console credenza',
      'Direct private access to Master Walk-In Wardrobe and 4-Division Spa Bath'
    ],
    ventilation: 'Dual casement windows with deep thermal eave shading'
  },
  master_dress: {
    id: 'master_dress',
    name: 'Master Suite 1 Walk-In Wardrobe',
    vernacular: 'Vastramuri 1 (വസ്ത്രമുറി 1)',
    dimsMetric: '2.60m × 3.20m',
    dimsImperial: '8\' - 6" × 10\' - 6"',
    areaMetric: '8.32 m²',
    areaImperial: '89.6 SQ.FT',
    center: [-1.8, 0.4, -7.5],
    features: [
      'Custom floor-to-ceiling his-and-hers dark timber wardrobes',
      'Luggage overhead shelving, tie racks, and soft-close vanity drawers',
      'Full-height dressing mirror with warm neutral glow'
    ],
    ventilation: 'Internal dehumidified air circulation'
  },
  master_bath: {
    id: 'master_bath',
    name: 'Master Suite 1 4-Division Spa Bath',
    vernacular: 'Naalu Thalam Bath 1 (നാല് തളം കുളിമുറി 1)',
    dimsMetric: '4.50m × 3.20m',
    dimsImperial: '14\' - 9" × 10\' - 6"',
    areaMetric: '14.40 m²',
    areaImperial: '155.0 SQ.FT',
    center: [-5.4, 0.4, -7.5],
    features: [
      'DIVISION 1: Freestanding luxury soaking tub with matte black fixtures',
      'DIVISION 2: Wet walk-in frameless glass rain shower cubicle',
      'DIVISION 3: Enclosed private water closet (WC) with concealed cistern',
      'DIVISION 4: Dry double vanity counter with 2 INDIVIDUAL MIRRORS for couples'
    ],
    ventilation: 'Twin louvered transom exhausts keeping dry vanity area pristine'
  },
  dining: {
    id: 'dining',
    name: 'Grand Dining Hall',
    vernacular: 'Oonumuri (ഊണുമുറി // പടിഞ്ഞാറ്)',
    dimsMetric: '4.50m × 4.00m',
    dimsImperial: '14\' - 9" × 13\' - 1"',
    areaMetric: '18.00 m²',
    areaImperial: '193.8 SQ.FT',
    center: [5.2, 0.4, 0.5],
    features: [
      'ADJACENT TO MODERN KITCHEN: Direct service sightline from serving island',
      '8-seater solid timber dining table with minimalist upholstered chairs',
      'Built-in crockery credenza and ambient hanging pendant lighting',
      'French doors opening to exterior garden courtyard'
    ],
    ventilation: 'Wide French doors providing garden cross-ventilation'
  },
  thinnai: {
    id: 'thinnai',
    name: 'Full-Length Left Thinnai Veranda',
    vernacular: 'Charupadi Thinnai (ചാരുപടി തിണ്ണ)',
    dimsMetric: '1.80m × 18.00m',
    dimsImperial: '5\' - 11" × 59\' - 1"',
    areaMetric: '32.40 m²',
    areaImperial: '348.8 SQ.FT',
    center: [-7.8, 0.4, 0.5],
    features: [
      'Continuous built-in ergonomic bench seating (Charupadi) running the full left flank',
      '7 turned timber columns with granite bases supporting 1m roof eaves',
      'Solar thermal buffer shielding western spaces',
      'Direct connection from car porch arrival to garden grounds'
    ],
    ventilation: 'Continuous longitudinal breeze corridor'
  }
};

// =============================================================================
// MAIN 3D ARCHITECTURAL APPLICATION CLASS
// =============================================================================
class ExpandedVillaApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.roomMeshes = new Map();
    this.activeRoomId = null;
    this.wallCutawayHeight = 1.8;
    this.currentViewMode = 'top-cutaway';
    this.currentLighting = 'studio';
    this.roofState = 'none';

    this.initScene();
    this.initLights();
    this.buildArchitecturalModel();
    this.initInteraction();
    this.initUI();
    this.animate();

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e1013);
    this.scene.fog = new THREE.FogExp2(0x0e1013, 0.010);

    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 120);
    // Initial camera position matches the clean high-angle 3D view of Ref Plan 3
    this.camera.position.set(0, 24, 6);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 65;
    this.controls.target.set(0, 0.7, 0.5);

    // Groups
    this.plinthGroup = new THREE.Group();
    this.floorGroup = new THREE.Group();
    this.wallGroup = new THREE.Group();
    this.openingsGroup = new THREE.Group();
    this.columnsGroup = new THREE.Group();
    this.stairsGroup = new THREE.Group();
    this.furnitureGroup = new THREE.Group();
    this.roofGroup = new THREE.Group();
    this.dimGroup = new THREE.Group();

    this.scene.add(this.plinthGroup);
    this.scene.add(this.floorGroup);
    this.scene.add(this.wallGroup);
    this.scene.add(this.openingsGroup);
    this.scene.add(this.columnsGroup);
    this.scene.add(this.stairsGroup);
    this.scene.add(this.furnitureGroup);
    this.scene.add(this.roofGroup);
    this.scene.add(this.dimGroup);
  }

  initLights() {
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x222428, 0.95);
    this.scene.add(this.hemiLight);

    // Clean Studio Lighting with soft shadows (matching Ref Plan 3)
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.8);
    this.sunLight.position.set(12, 28, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 70;
    this.sunLight.shadow.camera.left = -22;
    this.sunLight.shadow.camera.right = 22;
    this.sunLight.shadow.camera.top = 22;
    this.sunLight.shadow.camera.bottom = -22;
    this.sunLight.shadow.bias = -0.0003;
    this.scene.add(this.sunLight);

    // Ambient fill light for crisp architectural visibility
    this.fillLight = new THREE.DirectionalLight(0xffffff, 0.6);
    this.fillLight.position.set(-14, 20, -12);
    this.scene.add(this.fillLight);
  }

  buildArchitecturalModel() {
    this.buildMaterials();
    this.buildPlinthAndSteps();
    this.buildRoomsAndFloors();
    this.buildWalls();
    this.buildOpenings();
    this.buildColumnsAndThinnai();
    this.buildDogLeggedStairs();
    this.buildFurniture();
    this.buildExecutiveCar();
    this.buildRoof();
    this.buildDimensions();
  }

  buildMaterials() {
    // Pure Black & White / Monochromatic Architectural Materials Palette
    this.materials = {
      // Plinth & Floors
      plinth: new THREE.MeshStandardMaterial({ color: 0x1f2328, roughness: 0.85, metalness: 0.1 }),
      porchFloor: new THREE.MeshStandardMaterial({ color: 0xd8dde3, roughness: 0.7, metalness: 0.05 }),
      floorBase: new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.5, metalness: 0.05 }),
      foyerFloor: new THREE.MeshStandardMaterial({ color: 0xe2e6eb, roughness: 0.45, metalness: 0.08 }),
      stairFloor: new THREE.MeshStandardMaterial({ color: 0x363a42, roughness: 0.6, metalness: 0.1 }),
      poojaFloor: new THREE.MeshStandardMaterial({ color: 0xf5f6f8, roughness: 0.3, metalness: 0.15 }),
      washFloor: new THREE.MeshStandardMaterial({ color: 0xdce1e7, roughness: 0.6, metalness: 0.05 }),
      bathDry: new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.3, metalness: 0.1 }),
      bathWet: new THREE.MeshStandardMaterial({ color: 0xd0d5dc, roughness: 0.4, metalness: 0.1 }),
      thinnaiTile: new THREE.MeshStandardMaterial({ color: 0xd2d6dc, roughness: 0.65, metalness: 0.05 }),

      // Solid Walls (Deep Matte Charcoal Black with Clean Cutaway Top)
      wallSolid: new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.7, metalness: 0.05 }),
      wallCap: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.1 }),

      // Furniture & Cabinetry (Monochrome)
      charcoalSofa: new THREE.MeshStandardMaterial({ color: 0x2e3238, roughness: 0.85, metalness: 0.05 }),
      whiteFabric: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.02 }),
      darkWood: new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.5, metalness: 0.1 }),
      lightWood: new THREE.MeshStandardMaterial({ color: 0x686e78, roughness: 0.4, metalness: 0.1 }),
      blackGranite: new THREE.MeshStandardMaterial({ color: 0x121316, roughness: 0.25, metalness: 0.2 }),
      whitePorcelain: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1 }),
      chromeMetal: new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.25, metalness: 0.9 }),
      displayScreen: new THREE.MeshBasicMaterial({ color: 0x111111 }),

      // Executive Car Materials
      carWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.4 }),
      carGlass: new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.1, transmission: 0.6, thickness: 0.3, transparent: true, opacity: 0.85 }),
      carTire: new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.9 }),

      // Doors & Windows
      doorFrame: new THREE.MeshStandardMaterial({ color: 0x25282f, roughness: 0.5, metalness: 0.1 }),
      windowGlass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1, transmission: 0.9, thickness: 0.2, side: THREE.DoubleSide }),
      roofTile: new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.7, metalness: 0.1, side: THREE.DoubleSide }),

      // Interactive Highlighting
      roomHighlight: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3, transparent: true, opacity: 0.4 })
    };
  }

  // 1. Plinth Foundation & Front Steps
  buildPlinthAndSteps() {
    const mainPlinthGeo = new THREE.BoxGeometry(17.6, 0.65, 20.2);
    const mainPlinth = new THREE.Mesh(mainPlinthGeo, this.materials.plinth);
    mainPlinth.position.set(0, 0.325, 0.5);
    mainPlinth.receiveShadow = true;
    this.plinthGroup.add(mainPlinth);

    // Front Cascading Steps (Entrance Arrival)
    for (let i = 1; i <= 3; i++) {
      const w = 4.2 + (3 - i) * 0.4;
      const stepGeo = new THREE.BoxGeometry(w, 0.18, 0.45);
      const stepMesh = new THREE.Mesh(stepGeo, this.materials.plinth);
      stepMesh.position.set(0, 0.65 - (i * 0.18), 10.6 + (i * 0.45));
      stepMesh.receiveShadow = true;
      this.plinthGroup.add(stepMesh);
    }
  }

  // 2. Room Floor Meshes (Interactive)
  buildRoomsAndFloors() {
    const floorConfigs = [
      { id: 'porch', w: 3.6, d: 5.0, x: -4.8, z: 7.5, mat: this.materials.porchFloor },
      { id: 'stairs', w: 3.6, d: 3.6, x: -4.8, z: 2.5, mat: this.materials.stairFloor },
      { id: 'foyer', w: 3.2, d: 3.6, x: 0, z: 7.5, mat: this.materials.foyerFloor },
      { id: 'hall', w: 5.5, d: 7.2, x: 0, z: 2.0, mat: this.materials.floorBase },
      { id: 'pooja', w: 2.4, d: 2.6, x: 0, z: -3.2, mat: this.materials.poojaFloor },
      { id: 'store', w: 2.0, d: 2.6, x: 2.5, z: -3.2, mat: this.materials.floorBase },
      { id: 'kitchen', w: 3.6, d: 4.2, x: 5.8, z: -3.2, mat: this.materials.floorBase },
      { id: 'wash_area', w: 4.6, d: 2.0, x: 4.0, z: -6.2, mat: this.materials.washFloor },
      { id: 'bed2', w: 4.6, d: 4.0, x: 5.2, z: 7.5, mat: this.materials.floorBase },
      { id: 'bed2_dress', w: 2.2, d: 2.6, x: 7.2, z: 4.0, mat: this.materials.floorBase },
      { id: 'bed2_bath', w: 3.6, d: 2.6, x: 4.2, z: 4.0, mat: this.materials.bathDry },
      { id: 'master_bed', w: 4.88, d: 4.88, x: -4.5, z: -4.5, mat: this.materials.floorBase },
      { id: 'master_dress', w: 2.6, d: 3.2, x: -1.8, z: -7.5, mat: this.materials.floorBase },
      { id: 'master_bath', w: 4.5, d: 3.2, x: -5.4, z: -7.5, mat: this.materials.bathDry },
      { id: 'dining', w: 4.5, d: 4.0, x: 5.2, z: 0.5, mat: this.materials.floorBase },
      { id: 'thinnai', w: 1.8, d: 18.0, x: -7.8, z: 0.5, mat: this.materials.thinnaiTile }
    ];

    floorConfigs.forEach(cfg => {
      const geo = new THREE.BoxGeometry(cfg.w, 0.05, cfg.d);
      const mesh = new THREE.Mesh(geo, cfg.mat);
      mesh.position.set(cfg.x, 0.67, cfg.z);
      mesh.receiveShadow = true;
      mesh.userData = { isRoom: true, roomId: cfg.id, originalMat: cfg.mat };
      this.floorGroup.add(mesh);
      this.roomMeshes.set(cfg.id, mesh);
    });
  }

  // 3. Solid Cutaway Walls (Black & White CAD Contours)
  buildWalls() {
    this.wallMeshes = [];
    const segments = [
      // Outer Perimeter Walls
      { w: 0.25, d: 19.5, x: -6.8, z: 0.5 },  // Left outer wall behind Thinnai
      { w: 17.0, d: 0.25, x: 0, z: -9.5 },   // Rear outer wall
      { w: 0.25, d: 19.5, x: 8.5, z: 0.5 },   // Right outer wall
      { w: 6.8, d: 0.25, x: 4.8, z: 9.8 },    // Front Bedroom 2 wall
      { w: 3.4, d: 0.25, x: 0, z: 9.8 },      // Front Foyer entrance wall
      
      // Car Porch Perimeter (Left Front Portico)
      { w: 0.25, d: 5.2, x: -6.8, z: 7.5 },
      { w: 3.8, d: 0.25, x: -4.8, z: 10.0 },

      // Dog-Legged Staircase Enclosure Walls
      { w: 0.18, d: 3.8, x: -2.8, z: 2.5 },   // Divider between Stairs and Central Hall
      { w: 3.8, d: 0.18, x: -4.8, z: 4.4 },   // Divider between Porch and Stairs
      { w: 3.8, d: 0.18, x: -4.8, z: 0.6 },   // Divider between Stairs and Master Wing

      // Foyer & Central Hall Partitions
      { w: 0.18, d: 3.8, x: -1.7, z: 7.5 },  // Foyer Left Divider
      { w: 0.18, d: 3.8, x: 1.7, z: 7.5 },   // Foyer Right Divider (Bed 2 Entry)
      
      // Bedroom 2 & Suite Partitions
      { w: 5.2, d: 0.18, x: 5.8, z: 5.4 },   // Bed 2 / Bath & Dining Divider
      { w: 0.18, d: 2.8, x: 6.0, z: 4.0 },   // Bed 2 Bath / Dress Divider
      
      // Central Pooja & Store Enclosure (Matching Ref Plan 3)
      { w: 4.8, d: 0.18, x: 1.2, z: -1.8 },  // Front Hall / Pooja & Store Divider
      { w: 0.18, d: 2.8, x: -1.3, z: -3.2 }, // Pooja Left Divider
      { w: 0.18, d: 2.8, x: 1.3, z: -3.2 },  // Pooja / Store Divider
      { w: 0.18, d: 2.8, x: 3.6, z: -3.2 },  // Store / Kitchen Divider
      { w: 4.8, d: 0.18, x: 1.2, z: -4.6 },  // Rear Pooja & Store Buffer Divider

      // Kitchen Suite & Rear Wash Area Partitions
      { w: 5.0, d: 0.18, x: 6.0, z: -5.2 },  // Kitchen / Wash Area Divider
      { w: 0.18, d: 2.2, x: 1.6, z: -6.2 },  // Wash Area Left Enclosure Wall

      // 16'x16' Master Suite 1 (Nairutya / Rear-West Wing)
      { w: 5.2, d: 0.18, x: -4.2, z: -2.0 }, // Master Bed 1 Front Divider
      { w: 0.18, d: 5.0, x: -1.8, z: -4.5 }, // Master Bed 1 Right Divider
      { w: 5.2, d: 0.18, x: -4.2, z: -6.0 }, // Master Bed 1 / Dress & Bath Divider
      { w: 0.18, d: 3.4, x: -3.2, z: -7.5 }, // Master Dress / Bath Divider

      // Dining Hall Divider
      { w: 5.0, d: 0.18, x: 6.0, z: -1.2 },  // Dining / Kitchen Divider

      // Left Thinnai Balustrade Base
      { w: 0.22, d: 18.0, x: -8.6, z: 0.5, customH: 0.45 }
    ];

    segments.forEach(seg => {
      const h = seg.customH || this.wallCutawayHeight;
      const geo = new THREE.BoxGeometry(seg.w, h, seg.d);
      const mesh = new THREE.Mesh(geo, this.materials.wallSolid);
      mesh.position.set(seg.x, 0.65 + h / 2, seg.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { isWall: true, baseW: seg.w, baseD: seg.d, fixedHeight: seg.customH };
      this.wallGroup.add(mesh);
      this.wallMeshes.push(mesh);
    });
  }

  // 4. Doors & Glazed Windows
  buildOpenings() {
    // 3D Door Panels in Open Position
    const doorConfigs = [
      { x: -0.4, z: 9.8, w: 0.05, d: 0.6, h: 2.15, rotY: 0.4 },  // Foyer Main Double Left
      { x: 0.4, z: 9.8, w: 0.05, d: 0.6, h: 2.15, rotY: -0.4 }, // Foyer Main Double Right
      { x: 1.7, z: 7.2, w: 0.8, d: 0.05, h: 2.15, rotY: -0.3 }, // Foyer to Bedroom 2 Suite
      { x: 0, z: 5.6, w: 0.9, d: 0.05, h: 2.15, rotY: 0 },       // Foyer to Central Hall Portal
      { x: 0, z: -1.8, w: 0.75, d: 0.05, h: 2.15, rotY: 0.4 },  // Central Hall to Pooja Door
      { x: 2.5, z: -1.8, w: 0.75, d: 0.05, h: 2.15, rotY: 0.4 },// Central Hall to Store Door
      { x: 3.6, z: -3.2, w: 0.05, d: 0.8, h: 2.15, rotY: 0.3 }, // Store to Kitchen Door
      { x: 6.0, z: -5.2, w: 0.8, d: 0.05, h: 2.15, rotY: 0.3 }, // Kitchen to Rear Wash Area Door
      { x: 1.6, z: -6.2, w: 0.05, d: 0.8, h: 2.15, rotY: -0.3 },// Wash Area Exterior Service Door
      { x: -1.8, z: -2.0, w: 0.85, d: 0.05, h: 2.15, rotY: 0.3 },// Hall to Master Suite 1 Door
      { x: -4.2, z: -6.0, w: 0.8, d: 0.05, h: 2.15, rotY: 0.3 }, // Master Bed 1 to Dress/Bath Door
      { x: 6.0, z: 4.0, w: 0.05, d: 0.75, h: 2.15, rotY: 0.3 }  // Bed 2 Dress to Bath Door
    ];

    doorConfigs.forEach(d => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(d.w, d.h, d.d), this.materials.doorFrame);
      panel.position.set(d.x, 0.65 + d.h / 2, d.z);
      panel.rotation.y = d.rotY || 0;
      panel.castShadow = true;
      this.openingsGroup.add(panel);
    });

    // 3D Glazed Windows
    const windowConfigs = [
      { x: 5.2, z: 9.8, w: 2.2, d: 0.06, h: 1.4 },  // W01 Bedroom 2 Front Window
      { x: 8.5, z: 7.5, w: 0.06, d: 2.0, h: 1.4 },  // W02 Bedroom 2 East Window
      { x: 8.5, z: 0.5, w: 0.06, d: 2.2, h: 1.4 },  // W03 Dining East Window
      { x: 5.8, z: -9.5, w: 2.0, d: 0.06, h: 1.4 }, // W04 Kitchen Rear Window
      { x: -4.5, z: -9.5, w: 2.4, d: 0.06, h: 1.4 },// W05 Master Suite 1 Rear Window
      { x: -6.8, z: -4.5, w: 0.06, d: 2.2, h: 1.4 },// W06 Master Suite 1 West Window
      { x: -6.8, z: 2.5, w: 0.06, d: 1.8, h: 1.4 }   // W07 Staircase Window
    ];

    windowConfigs.forEach(w => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(w.w, w.h, w.d), this.materials.windowGlass);
      win.position.set(w.x, 0.65 + 0.85 + w.h / 2, w.z);
      this.openingsGroup.add(win);
    });
  }

  // 5. Dog-Legged Staircase ("Steps") behind Porch
  buildDogLeggedStairs() {
    const flightW = 1.6;
    const treadD = 0.28;
    const riserH = 0.16;
    const numTreads = 9;

    // Flight 1 (Ascending South to North along x = -5.8)
    for (let i = 0; i < numTreads; i++) {
      const treadGeo = new THREE.BoxGeometry(flightW, 0.04, treadD);
      const tread = new THREE.Mesh(treadGeo, this.materials.stairFloor);
      tread.position.set(-5.7, 0.70 + (i + 1) * riserH, 1.0 + (i * treadD));
      tread.castShadow = true;
      this.stairsGroup.add(tread);

      const riserGeo = new THREE.BoxGeometry(flightW, riserH, 0.02);
      const riser = new THREE.Mesh(riserGeo, this.materials.wallCap);
      riser.position.set(-5.7, 0.70 + (i + 0.5) * riserH, 1.0 + (i * treadD) - treadD / 2);
      this.stairsGroup.add(riser);
    }

    // Mid-Landing at North End
    const landingGeo = new THREE.BoxGeometry(3.4, 0.08, 1.1);
    const landing = new THREE.Mesh(landingGeo, this.materials.stairFloor);
    landing.position.set(-4.8, 0.70 + (numTreads + 1) * riserH, 3.8);
    landing.castShadow = true;
    this.stairsGroup.add(landing);

    // Flight 2 (Ascending North to South along x = -3.9)
    for (let i = 0; i < numTreads; i++) {
      const treadGeo = new THREE.BoxGeometry(flightW, 0.04, treadD);
      const tread = new THREE.Mesh(treadGeo, this.materials.stairFloor);
      tread.position.set(-3.9, 0.70 + (numTreads + 1 + i + 1) * riserH, 3.2 - (i * treadD));
      tread.castShadow = true;
      this.stairsGroup.add(tread);

      const riserGeo = new THREE.BoxGeometry(flightW, riserH, 0.02);
      const riser = new THREE.Mesh(riserGeo, this.materials.wallCap);
      riser.position.set(-3.9, 0.70 + (numTreads + 1 + i + 0.5) * riserH, 3.2 - (i * treadD) + treadD / 2);
      this.stairsGroup.add(riser);
    }

    // Central Staircase Well Handrail
    const railGeo = new THREE.BoxGeometry(0.08, 0.9, 3.0);
    const rail = new THREE.Mesh(railGeo, this.materials.chromeMetal);
    rail.position.set(-4.8, 1.8, 2.2);
    this.stairsGroup.add(rail);
  }

  // 6. Executive Car parked in the Porch
  buildExecutiveCar() {
    const carGroup = new THREE.Group();

    // Car Main Body Chassis
    const bodyGeo = new THREE.BoxGeometry(1.9, 0.55, 4.2);
    const body = new THREE.Mesh(bodyGeo, this.materials.carWhite);
    body.position.y = 0.5;
    body.castShadow = true;
    carGroup.add(body);

    // Aerodynamic Cabin & Roof
    const cabinGeo = new THREE.BoxGeometry(1.7, 0.5, 2.4);
    const cabin = new THREE.Mesh(cabinGeo, this.materials.carGlass);
    cabin.position.set(0, 0.95, -0.2);
    cabin.castShadow = true;
    carGroup.add(cabin);

    // Roof Top
    const roofTopGeo = new THREE.BoxGeometry(1.65, 0.04, 2.0);
    const roofTop = new THREE.Mesh(roofTopGeo, this.materials.carWhite);
    roofTop.position.set(0, 1.22, -0.2);
    carGroup.add(roofTop);

    // 4 Wheels
    const wheelPositions = [
      [-0.95, 0.28, 1.3],
      [0.95, 0.28, 1.3],
      [-0.95, 0.28, -1.3],
      [0.95, 0.28, -1.3]
    ];
    wheelPositions.forEach(pos => {
      const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16);
      const wheel = new THREE.Mesh(wheelGeo, this.materials.carTire);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(pos[0], pos[1], pos[2]);
      wheel.castShadow = true;
      carGroup.add(wheel);
    });

    // Headlights (Clean White) & Taillights (Dark Red/Black)
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), this.materials.wallCap);
    hl1.position.set(-0.6, 0.55, 2.12);
    const hl2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), this.materials.wallCap);
    hl2.position.set(0.6, 0.55, 2.12);
    carGroup.add(hl1, hl2);

    carGroup.position.set(-4.8, 0.67, 7.5);
    this.furnitureGroup.add(carGroup);
  }

  // 7. Interior Monochromatic Furniture Setup
  buildFurniture() {
    // --- 1. GRAND CENTRAL HALL (MATCHING REF PLAN 3) ---
    // Large L-Shaped Sectional Sofa
    const sofaMain = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.85), this.materials.charcoalSofa);
    sofaMain.position.set(1.1, 0.9, 3.2);
    sofaMain.castShadow = true;

    const sofaReturn = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 2.2), this.materials.charcoalSofa);
    sofaReturn.position.set(2.0, 0.9, 1.7);
    sofaReturn.castShadow = true;

    // Sofa Backrests
    const back1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.2), this.materials.charcoalSofa);
    back1.position.set(1.1, 1.25, 3.55);
    const back2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 2.2), this.materials.charcoalSofa);
    back2.position.set(2.35, 1.25, 1.7);

    // Crisp White Accent Cushions
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.1), this.materials.whiteFabric);
    c1.position.set(0.2, 1.2, 3.4);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.1), this.materials.whiteFabric);
    c2.position.set(1.2, 1.2, 3.4);
    const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.35), this.materials.whiteFabric);
    c3.position.set(2.2, 1.2, 1.2);

    // Circular Nested Coffee Tables
    const coffeeTable1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 24), this.materials.whitePorcelain);
    coffeeTable1.position.set(0.6, 0.85, 1.8);
    coffeeTable1.castShadow = true;

    const coffeeTable2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.42, 24), this.materials.darkWood);
    coffeeTable2.position.set(-0.1, 0.88, 2.2);
    coffeeTable2.castShadow = true;

    // 2 Angled Modern Armchairs
    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.7), this.materials.charcoalSofa);
    arm1.position.set(-0.6, 0.9, 0.8);
    arm1.rotation.y = 0.5;

    const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.7), this.materials.charcoalSofa);
    arm2.position.set(0.2, 0.9, 0.2);
    arm2.rotation.y = -0.3;

    // Media Entertainment Credenza & Flat TV Screen
    const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.35), this.materials.darkWood);
    tvUnit.position.set(0.5, 0.88, -1.6);
    const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.05), this.materials.displayScreen);
    tvScreen.position.set(0.5, 1.7, -1.75);

    this.furnitureGroup.add(
      sofaMain, sofaReturn, back1, back2, c1, c2, c3,
      coffeeTable1, coffeeTable2, arm1, arm2, tvUnit, tvScreen
    );

    // --- 2. SACRED POOJA ROOM (CENTERED FACING HALL) ---
    const poojaAltar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 0.6), this.materials.whitePorcelain);
    poojaAltar.position.set(0, 1.05, -4.2);
    const diya = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 16), this.materials.chromeMetal);
    diya.position.set(0, 1.5, -4.2);
    this.furnitureGroup.add(poojaAltar, diya);

    // --- 3. STORE ROOM (CHEF'S PANTRY) ---
    const pantryRacks = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.35), this.materials.lightWood);
    pantryRacks.position.set(2.5, 1.67, -4.3);
    this.furnitureGroup.add(pantryRacks);

    // --- 4. MODULAR KITCHEN SUITE ---
    // L-Shaped Countertop with Undermount Sink & Cooktop
    const kCounter1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.88, 3.4), this.materials.blackGranite);
    kCounter1.position.set(7.2, 1.1, -3.2);

    const kCounter2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 0.65), this.materials.blackGranite);
    kCounter2.position.set(5.7, 1.1, -4.6);

    // Breakfast Island Bar
    const kIsland = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.88, 2.0), this.materials.blackGranite);
    kIsland.position.set(4.4, 1.1, -2.4);

    // 3 High Bar Stools
    [-0.6, 0, 0.6].forEach(dz => {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.65, 16), this.materials.darkWood);
      stool.position.set(3.8, 0.98, -2.4 + dz);
      this.furnitureGroup.add(stool);
    });

    this.furnitureGroup.add(kCounter1, kCounter2, kIsland);

    // --- 5. REAR WASH AREA & UTILITY ---
    const washTub = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.6), this.materials.whitePorcelain);
    washTub.position.set(2.4, 1.07, -6.2);
    const washer = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.65), this.materials.whitePorcelain);
    washer.position.set(3.4, 1.1, -6.2);
    this.furnitureGroup.add(washTub, washer);

    // --- 6. BEDROOM 2 SUITE (FRONT-EAST) ---
    this.createBedUnit(5.2, 7.8, 2.0, 2.1, Math.PI);

    // Suite 2: Walk-In Wardrobe
    const bed2Wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 2.2), this.materials.darkWood);
    bed2Wardrobe.position.set(7.9, 1.75, 4.0);
    this.furnitureGroup.add(bed2Wardrobe);

    // Suite 2: 4-DIVISION SPA BATHROOM (MATCHING MASTER 1)
    // 1. Freestanding Soaking Bathtub
    const tub2 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.55, 24), this.materials.whitePorcelain);
    tub2.position.set(3.2, 0.95, 3.4);

    // 2. Wet Walk-In Rain Shower
    const shower2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 1.1), this.materials.bathWet);
    shower2.position.set(4.8, 0.7, 3.4);

    // 3. Enclosed Private WC
    const wc2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 16), this.materials.whitePorcelain);
    wc2.position.set(3.2, 0.9, 4.8);

    // 4. Double Vanity with 2 INDIVIDUAL MIRRORS FOR COUPLES
    const vanity2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.55), this.materials.blackGranite);
    vanity2.position.set(4.8, 1.1, 4.8);

    const m2_1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.03), this.materials.chromeMetal);
    m2_1.position.set(4.4, 1.8, 5.1);
    const m2_2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.03), this.materials.chromeMetal);
    m2_2.position.set(5.2, 1.8, 5.1);

    this.furnitureGroup.add(tub2, shower2, wc2, vanity2, m2_1, m2_2);

    // --- 7. MAIN MASTER BEDROOM SUITE 1 (16' x 16' NAIRUTYA) ---
    this.createBedUnit(-4.5, -4.5, 2.2, 2.2, 0); // Palatial King Bed

    // Master Suite 1: Walk-In Wardrobe
    const masterWardrobe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 0.55), this.materials.darkWood);
    masterWardrobe.position.set(-1.8, 1.75, -8.7);
    this.furnitureGroup.add(masterWardrobe);

    // Master Suite 1: 4-DIVISION SPA BATHROOM
    // 1. Freestanding Soaking Bathtub
    const tub1 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.48, 0.58, 24), this.materials.whitePorcelain);
    tub1.position.set(-6.0, 0.95, -7.0);

    // 2. Wet Walk-In Rain Shower
    const shower1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 1.2), this.materials.bathWet);
    shower1.position.set(-4.2, 0.7, -7.0);

    // 3. Enclosed Private WC
    const wc1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 16), this.materials.whitePorcelain);
    wc1.position.set(-6.0, 0.9, -8.8);

    // 4. Double Vanity with 2 INDIVIDUAL MIRRORS FOR COUPLES
    const vanity1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.55), this.materials.blackGranite);
    vanity1.position.set(-4.2, 1.1, -8.8);

    const m1_1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.03), this.materials.chromeMetal);
    m1_1.position.set(-4.6, 1.8, -9.1);
    const m1_2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.03), this.materials.chromeMetal);
    m1_2.position.set(-3.8, 1.8, -9.1);

    this.furnitureGroup.add(tub1, shower1, wc1, vanity1, m1_1, m1_2);

    // --- 8. GRAND DINING HALL ---
    const dTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 1.2), this.materials.darkWood);
    dTable.position.set(5.2, 1.05, 0.5);
    dTable.castShadow = true;

    // 8 Dining Chairs
    [-0.8, 0, 0.8].forEach(dx => {
      const cA = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.42), this.materials.charcoalSofa);
      cA.position.set(5.2 + dx, 0.9, -0.3);
      const cB = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.42), this.materials.charcoalSofa);
      cB.position.set(5.2 + dx, 0.9, 1.3);
      this.furnitureGroup.add(cA, cB);
    });

    this.furnitureGroup.add(dTable);
  }

  createBedUnit(x, z, w, l, rotY) {
    const bedGroup = new THREE.Group();

    // Bed Frame
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, l), this.materials.darkWood);
    base.position.y = 0.88;
    base.castShadow = true;
    bedGroup.add(base);

    // Mattress with crisp white linen
    const mat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.24, l - 0.08), this.materials.whiteFabric);
    mat.position.y = 1.18;
    bedGroup.add(mat);

    // Headboard
    const head = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, 0.12), this.materials.charcoalSofa);
    head.position.set(0, 1.45, -l / 2 + 0.06);
    bedGroup.add(head);

    // Pillows
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.38, 0.14, 0.45), this.materials.whiteFabric);
    p1.position.set(-w * 0.24, 1.35, -l / 2 + 0.35);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.38, 0.14, 0.45), this.materials.whiteFabric);
    p2.position.set(w * 0.24, 1.35, -l / 2 + 0.35);
    bedGroup.add(p1, p2);

    // Bedside Nightstands
    const stand1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), this.materials.darkWood);
    stand1.position.set(-w / 2 - 0.3, 0.88, -l / 2 + 0.35);
    const stand2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), this.materials.darkWood);
    stand2.position.set(w / 2 + 0.3, 0.88, -l / 2 + 0.35);
    bedGroup.add(stand1, stand2);

    bedGroup.position.set(x, 0, z);
    bedGroup.rotation.y = rotY;
    this.furnitureGroup.add(bedGroup);
  }

  // 8. Columns & Thinnai Veranda
  buildColumnsAndThinnai() {
    // Built-in Wooden Bench (Charupadi)
    const benchGeo = new THREE.BoxGeometry(0.42, 0.45, 17.6);
    const benchMesh = new THREE.Mesh(benchGeo, this.materials.darkWood);
    benchMesh.position.set(-8.4, 0.88, 0.5);
    benchMesh.castShadow = true;
    this.columnsGroup.add(benchMesh);

    // 7 Columns along the left veranda
    const zCols = [8.5, 5.8, 3.1, 0.4, -2.3, -5.0, -7.7];
    zCols.forEach(z => {
      const col = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.36), this.materials.plinth);
      base.position.y = 0.79;
      col.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.6, 16), this.materials.darkWood);
      shaft.position.y = 2.2;
      shaft.castShadow = true;
      col.add(shaft);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.38), this.materials.darkWood);
      cap.position.y = 3.6;
      col.add(cap);

      col.position.set(-8.5, 0, z);
      this.columnsGroup.add(col);
    });
  }

  // 9. Traditional Pitched Roof Assembly
  buildRoof() {
    this.roofGroup.position.set(0, 4.1, 0.5);

    const roofGeo = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      -10.0, 0, 11.0,   10.0, 0, 11.0,   0, 3.8, 4.8,
      10.0, 0, 11.0,    10.0, 0, -11.0,  0, 3.8, -4.8,
      10.0, 0, 11.0,    0, 3.8, -4.8,    0, 3.8, 4.8,
      10.0, 0, -11.0,   -10.0, 0, -11.0, 0, 3.8, -4.8,
      -10.0, 0, -11.0,  -10.0, 0, 11.0,  0, 3.8, 4.8,
      -10.0, 0, -11.0,  0, 3.8, 4.8,     0, 3.8, -4.8
    ]);

    roofGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    roofGeo.computeVertexNormals();

    this.solidRoofMesh = new THREE.Mesh(roofGeo, this.materials.roofTile);
    this.solidRoofMesh.castShadow = true;
    this.glassRoofMesh = new THREE.Mesh(roofGeo, this.materials.windowGlass);

    this.updateRoofMode('none');
  }

  updateRoofMode(mode) {
    this.roofState = mode;
    this.roofGroup.remove(this.solidRoofMesh);
    this.roofGroup.remove(this.glassRoofMesh);

    if (mode === 'solid') {
      this.roofGroup.add(this.solidRoofMesh);
      this.roofGroup.visible = true;
    } else if (mode === 'glass') {
      this.roofGroup.add(this.glassRoofMesh);
      this.roofGroup.visible = true;
    } else {
      this.roofGroup.visible = false;
    }
  }

  updateWallHeight(newH) {
    this.wallCutawayHeight = newH;
    this.wallMeshes.forEach(mesh => {
      if (!mesh.userData.fixedHeight) {
        mesh.geometry.dispose();
        mesh.geometry = new THREE.BoxGeometry(mesh.userData.baseW, newH, mesh.userData.baseD);
        mesh.position.y = 0.65 + newH / 2;
      }
    });
  }

  buildDimensions() {
    const widthLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-8.8, 0.2, 11.2),
      new THREE.Vector3(8.8, 0.2, 11.2)
    ]);
    const widthLine = new THREE.Line(widthLineGeo, new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 }));
    this.dimGroup.add(widthLine);

    const lengthLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-9.8, 0.2, -9.8),
      new THREE.Vector3(-9.8, 0.2, 10.8)
    ]);
    const lengthLine = new THREE.Line(lengthLineGeo, new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 }));
    this.dimGroup.add(lengthLine);
  }

  initInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredRoom = null;
    this.tooltip = document.getElementById('hover-tooltip');

    this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.container.addEventListener('click', (e) => this.onClick(e));
  }

  onMouseMove(e) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.floorGroup.children);

    if (intersects.length > 0 && intersects[0].object.userData.isRoom) {
      const roomMesh = intersects[0].object;
      const roomId = roomMesh.userData.roomId;
      const data = ROOM_DATA[roomId];

      this.container.style.cursor = 'pointer';

      if (this.hoveredRoom !== roomMesh && roomId !== this.activeRoomId) {
        if (this.hoveredRoom && this.hoveredRoom.userData.roomId !== this.activeRoomId) {
          this.hoveredRoom.material = this.hoveredRoom.userData.originalMat;
        }
        this.hoveredRoom = roomMesh;
        roomMesh.material = this.materials.roomHighlight;
      }

      if (this.tooltip && data) {
        this.tooltip.style.display = 'block';
        this.tooltip.style.left = `${e.clientX + 14}px`;
        this.tooltip.style.top = `${e.clientY + 14}px`;
        this.tooltip.innerHTML = `<strong>${data.name}</strong><br><span style="color:#ffffff">${data.areaMetric} (${data.areaImperial})</span>`;
      }
    } else {
      this.container.style.cursor = 'default';
      if (this.hoveredRoom && this.hoveredRoom.userData.roomId !== this.activeRoomId) {
        this.hoveredRoom.material = this.hoveredRoom.userData.originalMat;
        this.hoveredRoom = null;
      }
      if (this.tooltip) {
        this.tooltip.style.display = 'none';
      }
    }
  }

  onClick(e) {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.floorGroup.children);

    if (intersects.length > 0 && intersects[0].object.userData.isRoom) {
      const roomId = intersects[0].object.userData.roomId;
      this.selectRoom(roomId);
    }
  }

  selectRoom(roomId) {
    if (this.activeRoomId && this.roomMeshes.has(this.activeRoomId)) {
      const prevMesh = this.roomMeshes.get(this.activeRoomId);
      prevMesh.material = prevMesh.userData.originalMat;
    }

    this.activeRoomId = roomId;
    if (roomId && this.roomMeshes.has(roomId)) {
      const mesh = this.roomMeshes.get(roomId);
      mesh.material = this.materials.roomHighlight;
      this.openInspector(roomId);
    } else {
      this.closeInspector();
    }
  }

  initUI() {
    const wallSlider = document.getElementById('wall-slider');
    const wallValue = document.getElementById('wall-value');
    if (wallSlider && wallValue) {
      wallSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        wallValue.textContent = `${val.toFixed(1)}m`;
        this.updateWallHeight(val);
      });
    }

    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.setViewPreset(btn.dataset.view);
      });
    });

    const toggles = [
      { id: 'toggle-walls', group: this.wallGroup },
      { id: 'toggle-openings', group: this.openingsGroup },
      { id: 'toggle-furniture', group: this.furnitureGroup },
      { id: 'toggle-stairs', group: this.stairsGroup },
      { id: 'toggle-columns', group: this.columnsGroup },
      { id: 'toggle-dims', group: this.dimGroup }
    ];

    toggles.forEach(t => {
      const el = document.getElementById(t.id);
      if (el) {
        el.addEventListener('change', (e) => {
          t.group.visible = e.target.checked;
        });
      }
    });

    const roofBtn = document.getElementById('roof-cycle-btn');
    const roofLabel = document.getElementById('roof-status-label');
    if (roofBtn && roofLabel) {
      const states = ['none', 'glass', 'solid'];
      const labels = ['Hidden', 'Glass Shell', 'Solid Slate'];
      let idx = 0;
      roofBtn.addEventListener('click', () => {
        idx = (idx + 1) % states.length;
        this.updateRoofMode(states[idx]);
        roofLabel.textContent = labels[idx];
      });
    }

    document.querySelectorAll('.mood-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.setLightingMood(btn.dataset.mood);
      });
    });

    const closeBtn = document.getElementById('close-inspector');
    if (closeBtn) closeBtn.addEventListener('click', () => this.selectRoom(null));

    const focusBtn = document.getElementById('focus-room-btn');
    if (focusBtn) {
      focusBtn.addEventListener('click', () => {
        if (this.activeRoomId && ROOM_DATA[this.activeRoomId]) {
          const c = ROOM_DATA[this.activeRoomId].center;
          this.animateCameraTo(new THREE.Vector3(c[0] + 4, 6, c[2] + 5), new THREE.Vector3(c[0], 0.7, c[2]));
        }
      });
    }

    const refBtn = document.getElementById('open-ref-btn');
    const refModal = document.getElementById('ref-modal');
    const closeRefModal = document.getElementById('close-ref-modal-btn');
    if (refBtn && refModal) refBtn.addEventListener('click', () => refModal.classList.add('active'));
    if (closeRefModal && refModal) closeRefModal.addEventListener('click', () => refModal.classList.remove('active'));

    const blueprintBtn = document.getElementById('open-blueprint-btn');
    const modal = document.getElementById('blueprint-modal');
    const closeModal = document.getElementById('close-modal-btn');
    if (blueprintBtn && modal) blueprintBtn.addEventListener('click', () => modal.classList.add('active'));
    if (closeModal && modal) closeModal.addEventListener('click', () => modal.classList.remove('active'));

    const snapshotBtn = document.getElementById('snapshot-btn');
    if (snapshotBtn) snapshotBtn.addEventListener('click', () => this.takeSnapshot());
  }

  setViewPreset(preset) {
    this.currentViewMode = preset;
    if (preset === 'top-cutaway') {
      // Clean Top-Down 3D View (Exactly matching Ref Plan 3)
      this.animateCameraTo(new THREE.Vector3(0, 24, 6), new THREE.Vector3(0, 0.7, 0.5));
    } else if (preset === 'iso') {
      this.animateCameraTo(new THREE.Vector3(18, 18, 22), new THREE.Vector3(0, 1.2, 0));
    } else if (preset === 'top') {
      this.animateCameraTo(new THREE.Vector3(0.01, 36, 0.01), new THREE.Vector3(0, 0.7, 0.5));
    } else if (preset === 'front') {
      this.animateCameraTo(new THREE.Vector3(-4.8, 3.2, 17), new THREE.Vector3(-4.8, 1.4, 7.5));
    }
  }

  animateCameraTo(targetPos, targetLookAt) {
    const startPos = this.camera.position.clone();
    const startTarget = this.controls.target.clone();
    const duration = 800;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      this.camera.position.lerpVectors(startPos, targetPos, ease);
      this.controls.target.lerpVectors(startTarget, targetLookAt, ease);
      this.controls.update();

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }

  setLightingMood(mood) {
    this.currentLighting = mood;
    if (mood === 'studio') {
      this.scene.background.set(0x0e1013);
      this.hemiLight.color.set(0xffffff);
      this.hemiLight.intensity = 0.95;
      this.sunLight.color.set(0xffffff);
      this.sunLight.intensity = 1.8;
      this.sunLight.position.set(12, 28, 14);
      this.fillLight.intensity = 0.6;
    } else if (mood === 'day') {
      this.scene.background.set(0x12151a);
      this.hemiLight.color.set(0xffffff);
      this.hemiLight.intensity = 1.1;
      this.sunLight.color.set(0xffffff);
      this.sunLight.intensity = 2.4;
      this.sunLight.position.set(18, 32, 18);
      this.fillLight.intensity = 0.4;
    } else if (mood === 'night') {
      this.scene.background.set(0x060709);
      this.hemiLight.color.set(0x444955);
      this.hemiLight.intensity = 0.4;
      this.sunLight.color.set(0x8892a0);
      this.sunLight.intensity = 0.6;
      this.fillLight.intensity = 0.2;
    }
  }

  openInspector(roomId) {
    const data = ROOM_DATA[roomId];
    if (!data) return;

    const card = document.getElementById('inspector-card');
    document.getElementById('room-name').textContent = data.name;
    document.getElementById('room-vernacular').textContent = data.vernacular;
    document.getElementById('metric-area').textContent = data.areaMetric;
    document.getElementById('imperial-area').textContent = data.areaImperial;
    document.getElementById('metric-dims').textContent = data.dimsMetric;
    document.getElementById('imperial-dims').textContent = data.dimsImperial;
    document.getElementById('room-ventilation').textContent = data.ventilation;

    const featureList = document.getElementById('feature-items');
    featureList.innerHTML = data.features.map(f => `
      <div class="feature-item">
        <div class="feature-dot"></div>
        <span>${f}</span>
      </div>
    `).join('');

    card.classList.remove('hidden');
  }

  closeInspector() {
    const card = document.getElementById('inspector-card');
    if (card) card.classList.add('hidden');
  }

  takeSnapshot() {
    this.renderer.render(this.scene, this.camera);
    const dataURL = this.renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `bw-architectural-villa-${this.currentViewMode}.png`;
    link.href = dataURL;
    link.click();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ExpandedVillaApp();
});
