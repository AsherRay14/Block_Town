import * as THREE from "three";
import { RoundedBoxGeometry } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/RoundedBoxGeometry.js";

// =====================================
// BLOCK_TOWN - MAIN GAME
// =====================================

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0xb9e6ff, 420, 1450);

// Camera
const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 1;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Lighting
const sunlight = new THREE.DirectionalLight(0xffffff, 2.0);
sunlight.position.set(-80, 140, -60);
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -650;
sunlight.shadow.camera.right = 650;
sunlight.shadow.camera.top = 650;
sunlight.shadow.camera.bottom = -650;
sunlight.shadow.bias = -0.00015;
sunlight.castShadow = true;
scene.add(sunlight);

const ambient = new THREE.HemisphereLight(0xffffff, 0x78945b, 1.65);
scene.add(ambient);

// =====================================
// COLLISION SYSTEM
// =====================================

const solidObstacles = [];

function addObstacle(x, z, width, depth) {
    solidObstacles.push({
        minX: x - width / 2,
        maxX: x + width / 2,
        minZ: z - depth / 2,
        maxZ: z + depth / 2
    });
}

function canMoveTo(x, z) {
    const playerRadius = 1;

    for (const obstacle of solidObstacles) {
        if (
            x + playerRadius > obstacle.minX &&
            x - playerRadius < obstacle.maxX &&
            z + playerRadius > obstacle.minZ &&
            z - playerRadius < obstacle.maxZ
        ) {
            return false;
        }
    }

    return true;
}

// =====================================
// HELPER: CREATE BLOCKS
// =====================================

function makeBlock(x, y, z, sx, sy, sz, color) {
    const smallestSide = Math.min(sx, sy, sz);
    const bevel = Math.max(0.005, Math.min(0.28, smallestSide * 0.18));
    const geometry = new THREE.BoxGeometry(sx, sy, sz);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 });
    const block = new THREE.Mesh(geometry, material);

    block.position.set(x, y, z);
    block.castShadow = true;
    block.receiveShadow = true;

    scene.add(block);
    return block;
}

// Ground
makeBlock(0, -0.5, 0, 1200, 1, 1200, 0x65c94f);

// =====================================
// ROADS
// =====================================

makeBlock(0, 0.02, 0, 18, 0.15, 1200, 0x343b49);
makeBlock(0, 0.03, 0, 1200, 0.15, 18, 0x343b49);

// Sidewalks
makeBlock(-11, 0.1, 0, 4, 0.3, 1200, 0xc7d2df);
makeBlock(11, 0.1, 0, 4, 0.3, 1200, 0xc7d2df);
makeBlock(0, 0.1, -11, 1200, 0.3, 4, 0xc7d2df);
makeBlock(0, 0.1, 11, 1200, 0.3, 4, 0xc7d2df);

// Road markings
for (let i = -580; i <= 580; i += 12) {
    makeBlock(0, 0.12, i, 0.35, 0.03, 5, 0xffffff);
    makeBlock(i, 0.12, 0, 5, 0.03, 0.35, 0xffffff);
}

// =====================================
// BUILDINGS
// =====================================

function createBuilding(x, z, color, width, height, depth) {
    makeBlock(x, height / 2, z, width, height, depth, color);
    addObstacle(x, z, width + 1, depth + 1);

    // Roof
    makeBlock(x, height + 0.25, z, width + 1, 0.5, depth + 1, 0x444444);

    // Door
    makeBlock(x, 1.5, z + depth / 2 + 0.06, 2, 3, 0.15, 0x663311);

    // Windows
    for (let wx = -1; wx <= 1; wx += 2) {
        for (let wy = 3; wy < height - 1; wy += 4) {
            makeBlock(
                x + wx * width / 4,
                wy,
                z + depth / 2 + 0.1,
                2,
                2,
                0.15,
                0x8ee8ff
            );
        }
    }
}

// Houses
createBuilding(-30, -30, 0xff5555, 16, 12, 16);
createBuilding(30, -30, 0xffcc44, 16, 12, 16);
createBuilding(-30, 30, 0x5599ff, 16, 12, 16);
createBuilding(30, 30, 0xbb77ff, 16, 12, 16);

createBuilding(-55, -55, 0xffffff, 18, 15, 18);
createBuilding(55, -55, 0xff8844, 18, 15, 18);
createBuilding(-55, 55, 0x44ddbb, 18, 15, 18);
createBuilding(55, 55, 0xeeee55, 18, 15, 18);

// =====================================
// STOCK_STORE - WALK-IN PLAYER SHOP
// =====================================
const storeCenter = new THREE.Vector3(0, 0, -58);
const storeWidth = 26;
const storeDepth = 22;
const storeWall = 1.2;
const storeWallColor = 0x3f79c9;
// Floor and roof are separate so the player can see and walk around inside.
makeBlock(0, 0.08, storeCenter.z, storeWidth, 0.16, storeDepth, 0xe8edf5);
makeBlock(0, 11, storeCenter.z, storeWidth + 1, 0.8, storeDepth + 1, 0x273a5a);
// Side and back walls.
makeBlock(-storeWidth / 2, 5.5, storeCenter.z, storeWall, 11, storeDepth, storeWallColor);
makeBlock(storeWidth / 2, 5.5, storeCenter.z, storeWall, 11, storeDepth, storeWallColor);
makeBlock(0, 5.5, storeCenter.z - storeDepth / 2, storeWidth, 11, storeWall, storeWallColor);
// Front wall has a wide doorway in the middle.
makeBlock(-8, 5.5, storeCenter.z + storeDepth / 2, 10, 11, storeWall, storeWallColor);
makeBlock(8, 5.5, storeCenter.z + storeDepth / 2, 10, 11, storeWall, storeWallColor);
makeBlock(0, 9.2, storeCenter.z + storeDepth / 2, 6, 3.6, storeWall, storeWallColor);
// Collision follows the actual walls, leaving the entrance open.
addObstacle(-storeWidth / 2, storeCenter.z, storeWall, storeDepth);
addObstacle(storeWidth / 2, storeCenter.z, storeWall, storeDepth);
addObstacle(0, storeCenter.z - storeDepth / 2, storeWidth, storeWall);
addObstacle(-8, storeCenter.z + storeDepth / 2, 10, storeWall);
addObstacle(8, storeCenter.z + storeDepth / 2, 10, storeWall);
// Bright entrance trim, display shelves, counter and sample items.
makeBlock(-3.5, 1.4, storeCenter.z + 10.7, 0.35, 2.8, 0.35, 0xffd34e);
makeBlock(3.5, 1.4, storeCenter.z + 10.7, 0.35, 2.8, 0.35, 0xffd34e);
makeBlock(0, 3.05, storeCenter.z + 10.7, 7.3, 0.3, 0.35, 0xffd34e);
makeBlock(0, 1.5, storeCenter.z - 5.5, 12, 1.1, 2, 0x80502c);
for (const x of [-8, 8]) {
    makeBlock(x, 3.2, storeCenter.z - 2, 2, 5.8, 1.2, 0x9a6339);
    makeBlock(x, 6.2, storeCenter.z - 2, 2.2, 0.25, 1.5, 0xffd34e);
}
for (const [x, color] of [[-8,0xff6b9a],[-4,0x50c8ff],[0,0x8cdd72],[4,0xb18aff],[8,0xffc44d]]) {
    makeBlock(x, 2.3, storeCenter.z - 2, 1.25, 1.2, 1.25, color);
}
// Make a readable sign texture without requiring an external font or image.
const signCanvas = document.createElement('canvas');
signCanvas.width = 1024; signCanvas.height = 256;
const signCtx = signCanvas.getContext('2d');
signCtx.fillStyle = '#fff4c2'; signCtx.fillRect(0, 0, 1024, 256);
signCtx.strokeStyle = '#263b73'; signCtx.lineWidth = 18; signCtx.strokeRect(9, 9, 1006, 238);
signCtx.fillStyle = '#263b73'; signCtx.font = 'bold 112px Arial'; signCtx.textAlign = 'center'; signCtx.textBaseline = 'middle'; signCtx.fillText('Stock_Store', 512, 132);
const signTexture = new THREE.CanvasTexture(signCanvas);
signTexture.colorSpace = THREE.SRGBColorSpace;
const sign = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.25), new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.DoubleSide }));
sign.position.set(0, 8.2, storeCenter.z + 11.35);
scene.add(sign);
// Interior and exterior locator signs.
function addStoreLabel(text, x, y, z, color = '#ffffff') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const ctx = c.getContext('2d'); ctx.fillStyle = 'rgba(25,43,69,.92)'; ctx.fillRect(0,0,512,128);
    ctx.fillStyle = color; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text,256,64);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(8,2), new THREE.MeshBasicMaterial({map:tex, side:THREE.DoubleSide}));
    mesh.position.set(x,y,z); scene.add(mesh);
}
addStoreLabel('ENTER • PRESS E', 0, 5.8, storeCenter.z + 11.42, '#ffe27a');

// =====================================
// HOUSE INTERIOR + FURNITURE PLACEMENT
// =====================================
const houseInteriorCenter = new THREE.Vector3(300, 0, 300);
let insideHouse = false;
let placedFurniture = [];
let furnitureMeshes = [];
const houseEntrances = [
    {x:-30,z:-30,depth:16},{x:30,z:-30,depth:16},{x:-30,z:30,depth:16},{x:30,z:30,depth:16},
    {x:-55,z:-55,depth:18},{x:55,z:-55,depth:18},{x:-55,z:55,depth:18},{x:55,z:55,depth:18}
];
// A furnished-home-sized room in a quiet interior instance area.
makeBlock(houseInteriorCenter.x, 0.08, houseInteriorCenter.z, 34, 0.16, 28, 0xe8dfcf);
makeBlock(houseInteriorCenter.x, 5.5, houseInteriorCenter.z - 14, 34, 11, 0.8, 0xf1c98f);
makeBlock(houseInteriorCenter.x - 17, 5.5, houseInteriorCenter.z, 0.8, 11, 28, 0xf1c98f);
makeBlock(houseInteriorCenter.x + 17, 5.5, houseInteriorCenter.z, 0.8, 11, 28, 0xf1c98f);
// Front wall split around a doorway.
makeBlock(houseInteriorCenter.x - 11, 5.5, houseInteriorCenter.z + 14, 12, 11, 0.8, 0xf1c98f);
makeBlock(houseInteriorCenter.x + 11, 5.5, houseInteriorCenter.z + 14, 12, 11, 0xf1c98f);
makeBlock(houseInteriorCenter.x, 9.4, houseInteriorCenter.z + 14, 10, 3.2, 0.8, 0xf1c98f);
for (const [x,z,w,d] of [[300,286,34,0.8],[283,300,0.8,28],[317,300,0.8,28],[289,314,12,0.8],[311,314,12,0.8]]) addObstacle(x,z,w,d);
addStoreLabel('YOUR HOME • PRESS E TO EXIT', 300, 7.4, 314.55, '#ffe27a');
function saveFurniture() {
    try { localStorage.setItem('blockTownFurniture', JSON.stringify(placedFurniture)); }
    catch (error) { console.warn('Could not save furniture:', error); }
}
try {
    const savedFurniture = JSON.parse(localStorage.getItem('blockTownFurniture') || '[]');
    if (Array.isArray(savedFurniture)) placedFurniture = savedFurniture;
} catch (error) { console.warn('Could not load furniture:', error); }
function createFurnitureMesh(item, x, z) {
    const group = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({color: item === 'table' ? 0x9b6337 : 0x8b5cf6, roughness:0.85});
    const accent = new THREE.MeshStandardMaterial({color: item === 'lamp' ? 0x4de7ff : 0x5b3d8e, emissive:item === 'lamp' ? 0x19bde0 : 0x000000, emissiveIntensity:1.1});
    if (item === 'sofa') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(5,1,2.2),wood); base.position.y=.8; group.add(base);
        const back = new THREE.Mesh(new THREE.BoxGeometry(5,2,0.5),wood); back.position.set(0,1.8,-.85); group.add(back);
        for (const xx of [-1.8,1.8]) { const arm=new THREE.Mesh(new THREE.BoxGeometry(.6,1.5,2.2),accent); arm.position.set(xx,1.3,0); group.add(arm); }
    } else if (item === 'lamp') {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,2.5,10),wood); stem.position.y=1.25; group.add(stem);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(.8,1,12),accent); shade.position.y=2.7; shade.rotation.x=Math.PI; group.add(shade);
    } else {
        const top = new THREE.Mesh(new THREE.BoxGeometry(3.5,.35,2.2),wood); top.position.y=1.7; group.add(top);
        for (const xx of [-1.35,1.35]) for (const zz of [-.75,.75]) { const leg=new THREE.Mesh(new THREE.BoxGeometry(.25,1.6,.25),wood); leg.position.set(xx,.8,zz); group.add(leg); }
    }
    group.position.set(x,0,z); group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}}); scene.add(group); return group;
}
function rebuildFurniture() {
    for (const mesh of furnitureMeshes) scene.remove(mesh);
    furnitureMeshes = placedFurniture.map(item => createFurnitureMesh(item.type, item.x, item.z));
}
rebuildFurniture();
function renderFurnitureControls() {
    const panel = document.getElementById('furniture-panel');
    const list = document.getElementById('furniture-options');
    if (!panel || !list) return;
    panel.classList.toggle('open', insideHouse);
    if (!insideHouse) return;
    const owned = shopCatalog.filter(item => item.category === 'Furniture' && ownedShopItems.includes(item.id));
    list.innerHTML = owned.length ? owned.map(item => `<button type="button" data-place-furniture="${item.id}">Place ${item.name}</button>`).join('') : '<p>Buy furniture at Stock_Store first, then come back here to place it.</p>';
}
function enterHouse() {
    if (drivingTruck || shopOpen) return false;
    const ownedPlots = [];
    if (ownedShopItems.includes('starter_home')) ownedPlots.push({x:-130,z:0,depth:18});
    if (ownedShopItems.includes('modern_home')) ownedPlots.push({x:130,z:0,depth:18});
    if (ownedShopItems.includes('mansion')) ownedPlots.push({x:0,z:130,depth:22});
    const near = [...houseEntrances, ...ownedPlots].find(h => Math.hypot(player.position.x-h.x, player.position.z-(h.z+h.depth/2+2)) < 7);
    if (!near) return false;
    nearbyHouseReturn = {x:near.x, z:near.z+near.depth/2+5};
    insideHouse = true;
    player.position.set(300,0,307);
    renderFurnitureControls();
    return true;
}
function exitHouse() {
    insideHouse = false;
    player.position.set(nearbyHouseReturn.x,0,nearbyHouseReturn.z);
    renderFurnitureControls();
}
let nearbyHouseReturn = {x:0,z:20};
function tryExitHouse() {
    if (!insideHouse) return false;
    nearbyHouseReturn = {x:nearbyHouseReturn.x,z:nearbyHouseReturn.z};
    insideHouse = false;
    player.position.set(nearbyHouseReturn.x,0,nearbyHouseReturn.z);
    renderFurnitureControls();
    return true;
}
function placeFurniture(id) {
    if (!insideHouse || !ownedShopItems.includes(id)) return;
    const type = id === 'sofa' ? 'sofa' : id === 'lamp' ? 'lamp' : id === 'table' ? 'table' : null;
    if (!type) return;
    const index = placedFurniture.length;
    const positions = [[294,296],[306,296],[294,305],[306,305],[300,291],[300,307],[290,300],[310,300]];
    const [x,z] = positions[index % positions.length];
    placedFurniture.push({type,x,z});
    furnitureMeshes.push(createFurnitureMesh(type,x,z));
    saveFurniture();
}
const furnitureOptions = document.getElementById('furniture-options');
if (furnitureOptions) furnitureOptions.addEventListener('click', event => {
    const button = event.target.closest('[data-place-furniture]');
    if (button) placeFurniture(button.dataset.placeFurniture);
});

// =====================================
// TREES
// =====================================

function createTree(x, z) {
    makeBlock(x, 2, z, 2, 4, 2, 0x805020);
    makeBlock(x, 5, z, 6, 4, 6, 0x32b84a);
    makeBlock(x - 2.1, 4.4, z + 0.2, 2.8, 2.8, 2.8, 0x43c957);
    makeBlock(x + 1.9, 4.6, z - 0.2, 2.7, 3, 2.7, 0x279f3d);
    addObstacle(x, z, 4, 4);
}

for (let i = -220; i <= 220; i += 20) {
    createTree(i, -80);
    createTree(i, 80);
    createTree(-80, i);
    createTree(80, i);
}

// Forest belts and little park groves fill the much larger outskirts.
for (let i = -520; i <= 520; i += 40) {
    createTree(i, -520); createTree(i, 520);
    createTree(-520, i); createTree(520, i);
}
for (let i = -360; i <= 360; i += 60) {
    if (Math.abs(i) > 120) { createTree(i, -300); createTree(i, 300); createTree(-300, i); createTree(300, i); }
}

// =====================================
// PLAYER CHARACTER
// =====================================

function makePlayerPart(x, y, z, sx, sy, sz, color) {
    // Softly rounded corners keep the classic block-avatar silhouette.
    const cornerRadius = Math.min(0.16, Math.min(sx, sy, sz) * 0.16);
    const geometry = new RoundedBoxGeometry(sx, sy, sz, 3, cornerRadius);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0 });
    const part = new THREE.Mesh(geometry, material);

    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;

    return part;
}

function addClassicFace(character, skinColor = 0xffcc99) {
    // The avatar faces toward -Z, like a classic block-style Roblox character.
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    const black = new THREE.MeshStandardMaterial({ color: 0x202020, roughness: 1 });
    const smile = new THREE.MeshStandardMaterial({ color: 0x633d2d, roughness: 1 });
    for (const x of [-0.34, 0.34]) {
        const eye = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.28, 0.06, 2, 0.025), white);
        eye.position.set(x, 4.78, -0.79);
        character.add(eye);
        const pupil = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.16, 0.035, 2, 0.012), black);
        pupil.position.set(x, 4.77, -0.835);
        character.add(pupil);
    }
    const mouth = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.07, 0.045, 2, 0.018), smile);
    mouth.position.set(0, 4.32, -0.80);
    character.add(mouth);
}

function createClassicAvatar(shirtColor = 0x3366ff, pantsColor = 0x222244, skinColor = 0xffcc99) {
    const character = new THREE.Group();
    // Square torso, rectangular arms and legs, and a large square head.
    character.add(makePlayerPart(0, 2.8, 0, 2, 2.5, 1, shirtColor));
    character.add(makePlayerPart(0, 4.6, 0, 1.5, 1.5, 1.5, skinColor));
    character.add(makePlayerPart(-1.3, 2.8, 0, 0.7, 2.4, 0.7, skinColor));
    character.add(makePlayerPart(1.3, 2.8, 0, 0.7, 2.4, 0.7, skinColor));
    character.add(makePlayerPart(-0.5, 0.9, 0, 0.8, 1.8, 0.8, pantsColor));
    character.add(makePlayerPart(0.5, 0.9, 0, 0.8, 1.8, 0.8, pantsColor));
    addClassicFace(character, skinColor);
    return character;
}

const player = createClassicAvatar(0x1769ff, 0x263b73, 0xffcc99);

player.position.set(0, 0, 20);
scene.add(player);
// First-person view hides the local avatar body; multiplayer avatars remain visible.
player.visible = false;

// =====================================
// CYBERTRUCK + RACE TRACK
// =====================================

// A wide rectangular circuit around the expanded town.
const trackEdge = 450;
const trackWidth = 22;
const trackColor = 0x24282d;
makeBlock(0, 0.035, -trackEdge, trackEdge * 2 + trackWidth, 0.18, trackWidth, trackColor);
makeBlock(0, 0.035, trackEdge, trackEdge * 2 + trackWidth, 0.18, trackWidth, trackColor);
makeBlock(-trackEdge, 0.035, 0, trackWidth, 0.18, trackEdge * 2 + trackWidth, trackColor);
makeBlock(trackEdge, 0.035, 0, trackWidth, 0.18, trackEdge * 2 + trackWidth, trackColor);
for (let i = -trackEdge + 8; i < trackEdge; i += 14) {
    makeBlock(i, 0.14, -trackEdge, 6, 0.035, 0.35, 0xffffff);
    makeBlock(i, 0.14, trackEdge, 6, 0.035, 0.35, 0xffffff);
    makeBlock(-trackEdge, 0.14, i, 0.35, 0.035, 6, 0xffffff);
    makeBlock(trackEdge, 0.14, i, 0.35, 0.035, 6, 0xffffff);
}

function makeRaceGate(x, z, color, horizontal = true) {
    const gate = new THREE.Group();
    const postGeo = new THREE.BoxGeometry(1.2, 9, 1.2);
    const beamGeo = new THREE.BoxGeometry(horizontal ? 24 : 1.2, 1.2, horizontal ? 1.2 : 24);
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18 });
    const left = new THREE.Mesh(postGeo, mat);
    const right = new THREE.Mesh(postGeo, mat);
    left.position.set(horizontal ? -11 : 0, 4.5, horizontal ? 0 : -11);
    right.position.set(horizontal ? 11 : 0, 4.5, horizontal ? 0 : 11);
    const beam = new THREE.Mesh(beamGeo, mat);
    beam.position.y = 9;
    gate.add(left, right, beam);
    gate.position.set(x, 0, z);
    scene.add(gate);
}

// Start/finish gate and the four visible checkpoints.
makeRaceGate(0, -trackEdge, 0xffd43b, true);
makeRaceGate(trackEdge, 0, 0x35d6ff, false);
makeRaceGate(0, trackEdge, 0x35d6ff, true);
makeRaceGate(-trackEdge, 0, 0x35d6ff, false);

// Futuristic electric pickup: faceted silhouette, rounded edges, neon light bars.
const cyberTruck = new THREE.Group();
const truckBodyMat = new THREE.MeshStandardMaterial({ color: 0xb8c8d2, metalness: 0.35, roughness: 0.48 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x182536, metalness: 0.12, roughness: 0.62 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x164c70, metalness: 0.18, roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.25 });
const neonMat = new THREE.MeshStandardMaterial({ color: 0x6ff6ff, emissive: 0x12cfff, emissiveIntensity: 2.2 });
const violetMat = new THREE.MeshStandardMaterial({ color: 0x9c78ff, emissive: 0x542cff, emissiveIntensity: 1.1 });
const truckPart = (sx, sy, sz, x, y, z, material, radius = 0.18) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(sx, sy, sz, 4, Math.min(radius, Math.min(sx, sy, sz) * 0.22)), material);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; cyberTruck.add(mesh); return mesh;
};
// Low, wide armored body and angular-but-soft cabin.
truckPart(4.8, 1.15, 8.8, 0, 1.55, 0, truckBodyMat, 0.32);
truckPart(4.35, 1.75, 3.9, 0, 2.78, -0.45, truckBodyMat, 0.28);
truckPart(4.08, 1.2, 3.45, 0, 3.03, -0.48, glassMat, 0.22);
truckPart(4.45, 0.2, 2.7, 0, 2.2, 2.85, darkMat, 0.1); // futuristic open bed
truckPart(4.9, 0.22, 0.22, 0, 2.05, -4.48, neonMat, 0.08);
truckPart(4.6, 0.16, 0.22, 0, 1.05, 4.45, violetMat, 0.07);
truckPart(4.55, 0.18, 0.3, 0, 2.45, -4.42, neonMat, 0.08);
// Front bumper, side armor and glowing side strips.
truckPart(4.55, 0.42, 0.35, 0, 1.0, -4.48, darkMat, 0.12);
for (const side of [-1, 1]) {
    truckPart(0.12, 0.18, 5.7, side * 2.43, 1.7, 0.15, neonMat, 0.05);
    truckPart(0.16, 0.42, 3.1, side * 2.2, 3.25, -0.5, darkMat, 0.06);
}
// Floating-looking wheel arches, turbine wheels and luminous hubs.
const truckWheels = [];
for (const x of [-2.35, 2.35]) {
    for (const z of [-2.8, 2.9]) {
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.58, 24), darkMat);
        tire.rotation.z = Math.PI / 2; tire.position.set(x, 0.95, z); tire.castShadow = true; cyberTruck.add(tire); truckWheels.push(tire);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.62, 16), neonMat);
        hub.rotation.z = Math.PI / 2; hub.position.set(x, 0.95, z); cyberTruck.add(hub);
    }
}
// Roof sensor pod and rear light blade.
truckPart(1.0, 0.18, 0.7, 0, 3.95, -0.6, darkMat, 0.08);
truckPart(3.8, 0.16, 0.18, 0, 2.55, 4.35, violetMat, 0.06);

cyberTruck.position.set(0, 0, 30);
scene.add(cyberTruck);

let drivingTruck = false;
let truckSpeed = 0;
const raceCheckpoints = [
    new THREE.Vector3(trackEdge, 0, -trackEdge),
    new THREE.Vector3(trackEdge, 0, trackEdge),
    new THREE.Vector3(-trackEdge, 0, trackEdge),
    new THREE.Vector3(-trackEdge, 0, -trackEdge),
    new THREE.Vector3(0, 0, -trackEdge)
];
let raceActive = false;
let raceCheckpoint = 0;
let raceStartTime = 0;
let raceElapsed = 0;
let raceMessage = "Find the Cybertruck near the town center. Press E to drive.";
const raceStatus = document.getElementById("race-status");

// =====================================
// QUESTS + BOBUCKS
// =====================================

const questDefinitions = [
    { id: "first_steps", title: "First Steps", description: "Walk 100 meters", goal: 100, reward: 50, type: "walk" },
    { id: "town_explorer", title: "Town Explorer", description: "Walk 500 meters", goal: 500, reward: 150, type: "walk" },
    { id: "city_marathon", title: "City Marathon", description: "Walk 2,500 meters", goal: 2500, reward: 600, type: "walk" },
    { id: "truck_driver", title: "Truck Driver", description: "Drive 1,000 meters", goal: 1000, reward: 250, type: "drive" },
    { id: "road_trip", title: "Road Trip", description: "Drive 5,000 meters", goal: 5000, reward: 700, type: "drive" },
    { id: "rookie_racer", title: "Rookie Racer", description: "Finish 1 race", goal: 1, reward: 300, type: "races" },
    { id: "speed_champion", title: "Speed Champion", description: "Finish 3 races", goal: 3, reward: 900, type: "races" }
];

let questProgress = { walk: 0, drive: 0, races: 0 };
let claimedQuests = [];
let boBucks = 0;
try {
    const savedQuestData = JSON.parse(localStorage.getItem("blockTownQuestData") || "null");
    if (savedQuestData) {
        questProgress = { ...questProgress, ...(savedQuestData.progress || {}) };
        claimedQuests = Array.isArray(savedQuestData.claimed) ? savedQuestData.claimed : [];
        boBucks = Number.isFinite(savedQuestData.boBucks) ? savedQuestData.boBucks : 0;
    }
} catch (error) {
    console.warn("Could not load saved quest progress:", error);
}

// Shop inventory is saved alongside quest progress and BoBucks.
const shopCatalog = [
    { id: 'cap', name: 'Cool Cap', category: 'Accessories', price: 100, description: 'A bright blue cap for your avatar.', color: 0x2878dc },
    { id: 'crown', name: 'Golden Crown', category: 'Accessories', price: 450, description: 'A shiny crown fit for a town legend.', color: 0xffd43b },
    { id: 'shades', name: 'Star Shades', category: 'Accessories', price: 250, description: 'Cool sunglasses for sunny days.', color: 0x202b3b },
    { id: 'sofa', name: 'Comfy Sofa', category: 'Furniture', price: 300, description: 'A cozy sofa for your future home.', color: 0x8b5cf6 },
    { id: 'lamp', name: 'Neon Lamp', category: 'Furniture', price: 180, description: 'A glowing lamp to brighten a room.', color: 0x4de7ff },
    { id: 'table', name: 'Wooden Table', category: 'Furniture', price: 220, description: 'A classic table for your house.', color: 0x9b6337 },
    { id: 'starter_home', name: 'Starter House', category: 'Houses', price: 1200, description: 'Your first little home in Block Town.', color: 0x5ca8ff },
    { id: 'modern_home', name: 'Modern House', category: 'Houses', price: 3500, description: 'A sleek home with a bright modern look.', color: 0x9c78ff },
    { id: 'mansion', name: 'Luxury Mansion', category: 'Houses', price: 8000, description: 'The ultimate dream home!', color: 0xf5c542 }
];
let ownedShopItems = [];
let activeShopCategory = 'Accessories';
let shopOpen = false;
try {
    const savedShop = JSON.parse(localStorage.getItem('blockTownShopData') || 'null');
    if (savedShop && Array.isArray(savedShop.owned)) ownedShopItems = savedShop.owned;
} catch (error) { console.warn('Could not load Stock_Store purchases:', error); }
function saveShopData() {
    try { localStorage.setItem('blockTownShopData', JSON.stringify({ owned: ownedShopItems })); }
    catch (error) { console.warn('Could not save Stock_Store purchases:', error); }
}
function isInsideStore() {
    return Math.abs(player.position.x) < 10.5 && player.position.z > storeCenter.z - 9.5 && player.position.z < storeCenter.z + 9.5;
}
function setShopMessage(message) {
    const el = document.getElementById('shop-message'); if (el) el.textContent = message;
}
function renderShop() {
    const list = document.getElementById('shop-items');
    const balance = document.getElementById('shop-balance');
    if (!list || !balance) return;
    balance.textContent = `💰 ${boBucks.toLocaleString()} BoBucks`;
    list.innerHTML = shopCatalog.filter(item => item.category === activeShopCategory).map(item => {
        const owned = ownedShopItems.includes(item.id);
        return `<article class="shop-item"><div class="shop-item-icon" style="background:#${item.color.toString(16).padStart(6,'0')}">${item.category === 'Accessories' ? '🧢' : item.category === 'Furniture' ? '🛋️' : '🏠'}</div><div class="shop-item-info"><strong>${item.name}</strong><p>${item.description}</p><b>🪙 ${item.price.toLocaleString()} BoBucks</b></div><button class="shop-buy" data-shop-item="${item.id}" ${owned ? 'disabled' : ''}>${owned ? 'Owned ✓' : 'Buy'}</button></article>`;
    }).join('');
}
function openShop() {
    if (drivingTruck) return;
    shopOpen = true;
    const panel = document.getElementById('shop-panel');
    if (panel) panel.classList.add('open');
    renderShop();
    setShopMessage('Welcome to Stock_Store! Choose something you like.');
}
function closeShop() {
    shopOpen = false;
    const panel = document.getElementById('shop-panel');
    if (panel) panel.classList.remove('open');
}
const appliedAccessories = new Set();
function applyPurchasedAccessory(id) {
    if (appliedAccessories.has(id)) return;
    if (id === 'cap') {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 1.7), new THREE.MeshStandardMaterial({color:0x2878dc}));
        cap.position.set(0, 5.48, 0); player.add(cap);
        const brim = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.65), new THREE.MeshStandardMaterial({color:0x1554a8}));
        brim.position.set(0, 5.34, -0.65); player.add(brim);
    } else if (id === 'crown') {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 0.65, 8), new THREE.MeshStandardMaterial({color:0xffd43b, metalness:0.55, roughness:0.28}));
        crown.position.set(0, 5.55, 0); player.add(crown);
        for (let i=0;i<5;i++) { const point = new THREE.Mesh(new THREE.ConeGeometry(0.18,0.55,4), crown.material); const a=i/5*Math.PI*2; point.position.set(Math.cos(a)*0.62,5.98,Math.sin(a)*0.62); player.add(point); }
    } else if (id === 'shades') {
        const material = new THREE.MeshStandardMaterial({color:0x182536, metalness:0.4, roughness:0.2});
        for (const x of [-0.34,0.34]) { const lens = new THREE.Mesh(new THREE.BoxGeometry(0.42,0.22,0.1),material); lens.position.set(x,4.78,-0.88); player.add(lens); }
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.3,0.08,0.1),material); bridge.position.set(0,4.78,-0.89); player.add(bridge);
    }
    appliedAccessories.add(id);
}
function spawnPurchasedHouse(id) {
    const plots = { starter_home: [-130, 0], modern_home: [130, 0], mansion: [0, 130] };
    const plot = plots[id]; if (!plot || scene.getObjectByName(`owned-house-${id}`)) return;
    const [x,z] = plot;
    const group = new THREE.Group(); group.name = `owned-house-${id}`;
    const colors = {starter_home:0x5ca8ff,modern_home:0x9c78ff,mansion:0xf5c542};
    const width = id === 'mansion' ? 24 : 18;
    const depth = id === 'mansion' ? 22 : 18;
    const height = id === 'mansion' ? 13 : 10;
    const wallMat = new THREE.MeshStandardMaterial({color:colors[id],roughness:0.85});
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1,height,depth),wallMat); sideWall.position.set(-width/2,height/2,0); group.add(sideWall);
    const sideWall2 = sideWall.clone(); sideWall2.position.x=width/2; group.add(sideWall2);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(width,height,1),wallMat); backWall.position.set(0,height/2,-depth/2); group.add(backWall);
    const frontL = new THREE.Mesh(new THREE.BoxGeometry(width/2-1.2,height,1),wallMat); frontL.position.set(-width/4-0.6,height/2,depth/2); group.add(frontL);
    const frontR = frontL.clone(); frontR.position.x=width/4+0.6; group.add(frontR);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.4,height-4,1),wallMat); lintel.position.set(0,height-(height-4)/2,depth/2); group.add(lintel);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(width,0.3,depth),new THREE.MeshStandardMaterial({color:0xe8dfcf})); floor.position.y=0.05; group.add(floor);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(width*0.78,6,4),new THREE.MeshStandardMaterial({color:0x39445a}));
    roof.rotation.y=Math.PI/4; roof.position.y=height+2.5; group.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.2,3.8,0.15),new THREE.MeshStandardMaterial({color:0x70452b})); door.position.set(0,1.9,depth/2+0.12); group.add(door);
    for (const side of [-1,1]) { const win=new THREE.Mesh(new THREE.BoxGeometry(3,2.5,0.2),new THREE.MeshStandardMaterial({color:0x9deaff,metalness:0.2,roughness:0.2})); win.position.set(side*width*0.28, height*0.62, depth/2+0.13); group.add(win); }
    group.position.set(x,0,z); scene.add(group); addObstacle(x-width/2,z,1,depth); addObstacle(x+width/2,z,1,depth); addObstacle(x,z-depth/2,width,1); addObstacle(x-width/4-0.6,z+depth/2,width/2-1.2,1); addObstacle(x+width/4+0.6,z+depth/2,width/2-1.2,1);
}
function applyOwnedShopItems() {
    for (const id of ownedShopItems) {
        applyPurchasedAccessory(id);
        spawnPurchasedHouse(id);
    }
}

function buyShopItem(id) {
    const item = shopCatalog.find(entry => entry.id === id);
    if (!item || ownedShopItems.includes(id)) return;
    if (boBucks < item.price) { setShopMessage(`You need ${(item.price - boBucks).toLocaleString()} more BoBucks for ${item.name}.`); return; }
    boBucks -= item.price;
    ownedShopItems.push(id);
    applyPurchasedAccessory(id);
    spawnPurchasedHouse(id);
    saveShopData(); saveQuestData(); updateMoneyDisplay(); renderShop();
    setShopMessage(`You bought ${item.name}! Enjoy your new item.`);
}
applyOwnedShopItems();
const shopPanel = document.getElementById('shop-panel');
if (shopPanel) {
    shopPanel.addEventListener('click', event => {
        const categoryButton = event.target.closest('[data-shop-category]');
        if (categoryButton) {
            activeShopCategory = categoryButton.dataset.shopCategory;
            shopPanel.querySelectorAll('[data-shop-category]').forEach(button => button.classList.toggle('active', button === categoryButton));
            renderShop(); return;
        }
        const buyButton = event.target.closest('[data-shop-item]');
        if (buyButton) buyShopItem(buyButton.dataset.shopItem);
        if (event.target.closest('#shop-close')) closeShop();
    });
}

const moneyDisplay = document.getElementById("money");
const questList = document.getElementById("quest-list");

function saveQuestData() {
    try {
        localStorage.setItem("blockTownQuestData", JSON.stringify({ progress: questProgress, claimed: claimedQuests, boBucks }));
    } catch (error) {
        console.warn("Could not save quest progress:", error);
    }
}

function updateMoneyDisplay() {
    if (moneyDisplay) moneyDisplay.textContent = `💰 ${boBucks.toLocaleString()} BoBucks`;
}

function renderQuests() {
    if (!questList) return;
    questList.innerHTML = questDefinitions.map((quest) => {
        const progress = Math.min(questProgress[quest.type] || 0, quest.goal);
        const complete = progress >= quest.goal;
        const claimed = claimedQuests.includes(quest.id);
        const percent = Math.min(100, (progress / quest.goal) * 100);
        const action = claimed
            ? '<span class="quest-claimed">✓ Claimed</span>'
            : complete
                ? `<button class="quest-claim" data-quest="${quest.id}">Claim +${quest.reward} BoBucks</button>`
                : `<span class="quest-progress">${quest.type === "races" ? progress : Math.floor(progress).toLocaleString()} / ${quest.goal.toLocaleString()}</span>`;
        return `<div class="quest-card ${claimed ? "is-claimed" : ""}">
            <div class="quest-top"><strong>${quest.title}</strong><span class="quest-reward">🪙 ${quest.reward}</span></div>
            <div class="quest-description">${quest.description}</div>
            <div class="quest-bar"><span style="width:${percent}%"></span></div>
            <div class="quest-bottom">${action}</div>
        </div>`;
    }).join("");
}

function updateQuestProgress(type, amount) {
    if (!Object.prototype.hasOwnProperty.call(questProgress, type) || amount <= 0) return;
    const previousWholeNumber = Math.floor(questProgress[type]);
    questProgress[type] += amount;
    // Refresh and save only when visible progress changes, not on every animation frame.
    if (Math.floor(questProgress[type]) !== previousWholeNumber) {
        saveQuestData();
        renderQuests();
    }
}

if (questList) {
    questList.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-quest]");
        if (!button) return;
        const quest = questDefinitions.find((item) => item.id === button.dataset.quest);
        if (!quest || claimedQuests.includes(quest.id) || questProgress[quest.type] < quest.goal) return;
        claimedQuests.push(quest.id);
        boBucks += quest.reward;
        saveQuestData();
        updateMoneyDisplay();
        renderQuests();
    });
}

updateMoneyDisplay();
renderQuests();

function updateRaceHud() {
    if (!raceStatus) return;
    if (raceActive) {
        raceStatus.textContent = `🏁 Race: checkpoint ${Math.min(raceCheckpoint + 1, 4)}/4 · ${(raceElapsed / 1000).toFixed(1)}s`;
    } else {
        raceStatus.textContent = raceMessage;
    }
}

function startRace() {
    raceActive = true;
    raceCheckpoint = 0;
    raceStartTime = performance.now();
    raceElapsed = 0;
    raceMessage = "Race started! Follow the glowing gates around town.";
    updateRaceHud();
}

function updateRace() {
    if (!raceActive || !drivingTruck) return;
    raceElapsed = performance.now() - raceStartTime;
    const target = raceCheckpoints[raceCheckpoint];
    const distance = Math.hypot(cyberTruck.position.x - target.x, cyberTruck.position.z - target.z);
    if (distance < 15) {
        if (raceCheckpoint < raceCheckpoints.length - 1) {
            raceCheckpoint++;
            raceMessage = `Checkpoint ${raceCheckpoint}/4 reached!`;
        } else {
            raceActive = false;
            updateQuestProgress("races", 1);
            raceMessage = `🏆 Race complete! Time: ${(raceElapsed / 1000).toFixed(2)} seconds`;
        }
        updateRaceHud();
    }
}

function toggleTruck() {
    if (drivingTruck) {
        drivingTruck = false;
        player.visible = true;
        player.position.set(cyberTruck.position.x + 5, 0, cyberTruck.position.z);
        player.rotation.y = cyberTruck.rotation.y;
        raceMessage = "You got out of the Cybertruck. Press E beside it to drive again.";
        updateRaceHud();
        return;
    }
    const distance = player.position.distanceTo(cyberTruck.position);
    if (distance < 12) {
        drivingTruck = true;
        player.visible = false;
        truckSpeed = 0;
        raceMessage = "Driving Cybertruck! Press R near the start gate to begin a race.";
        updateRaceHud();
    }
}

const mobileEnterButton = document.getElementById("mobile-enter");
const mobileRaceButton = document.getElementById("mobile-race");
if (mobileEnterButton) mobileEnterButton.addEventListener("click", toggleTruck);
if (mobileRaceButton) mobileRaceButton.addEventListener("click", () => {
    if (!drivingTruck) {
        raceMessage = "Get in the Cybertruck first, then drive to the yellow start gate.";
    } else if (Math.hypot(cyberTruck.position.x, cyberTruck.position.z + trackEdge) < 28) {
        startRace();
    } else {
        raceMessage = "Drive to the yellow start/finish gate to begin the race.";
    }
    updateRaceHud();
});

// =====================================
// MULTIPLAYER CONNECTION
// =====================================

const onlineStatus = document.getElementById("online-status");
const socket = typeof window.io === "function" ? window.io() : null;
const otherPlayers = {};

if (socket) {
    socket.on("connect", () => {
        if (onlineStatus) {
            onlineStatus.textContent = "🟢 Connected to block_town!";
        }
    });

    socket.on("disconnect", () => {
        if (onlineStatus) {
            onlineStatus.textContent = "🔴 Disconnected";
        }
    });

    socket.on("connect_error", () => {
        if (onlineStatus) {
            onlineStatus.textContent = "🔴 Connection error";
        }
    });
} else if (onlineStatus) {
    onlineStatus.textContent = "🔴 Multiplayer unavailable";
}

function createOtherPlayer(id) {
    if (otherPlayers[id]) return otherPlayers[id];
    const palette = [0xff4b4b, 0x20b879, 0xffa62b, 0x9b6cff, 0x16a6c9, 0xf05ca8];
    const color = palette[Object.keys(otherPlayers).length % palette.length];
    const character = createClassicAvatar(color, 0x303b55, 0xffcc99);
    scene.add(character);
    otherPlayers[id] = character;
    return character;
}

if (socket) {
    socket.on("currentPlayers", (players) => {
        // Clear stale models if the connection has been re-established.
        for (const id in otherPlayers) {
            scene.remove(otherPlayers[id]);
            delete otherPlayers[id];
        }

        for (const id in players) {
            if (id === socket.id) continue;

            const data = players[id];
            const character = createOtherPlayer(id);

            character.position.set(data.x, data.y, data.z);
            character.rotation.y = data.rotation || 0;
        }
    });

    socket.on("playerJoined", (data) => {
        if (!data || data.id === socket.id) return;

        const character = createOtherPlayer(data.id);
        character.position.set(data.x, data.y, data.z);
        character.rotation.y = data.rotation || 0;
    });

    socket.on("playerMoved", (data) => {
        if (!data || data.id === socket.id) return;

        let character = otherPlayers[data.id];
        if (!character) character = createOtherPlayer(data.id);

        character.position.set(data.x, data.y, data.z);
        character.rotation.y = data.rotation || 0;
    });

    socket.on("playerLeft", (id) => {
        const character = otherPlayers[id];

        if (character) {
            scene.remove(character);
            delete otherPlayers[id];
        }
    });
}

// =====================================
// SEND OUR MOVEMENT TO SERVER
// =====================================

let lastNetworkUpdate = 0;

function updateMultiplayer() {
    if (!socket || !socket.connected) return;

    const now = performance.now();

    if (now - lastNetworkUpdate > 50) {
        socket.emit("playerMove", {
            x: player.position.x,
            y: player.position.y,
            z: player.position.z,
            rotation: player.rotation.y
        });

        lastNetworkUpdate = now;
    }
}

// =====================================
// PLAYER CONTROLS
// =====================================

const keys = {};
cameraYaw = player.rotation.y;

window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    keys[key] = true;
    if (["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"," "].includes(key)) event.preventDefault();
    if (key === "e" && !event.repeat) {
        if (shopOpen) closeShop();
        else if (insideHouse) tryExitHouse();
        else if (!drivingTruck && isInsideStore()) openShop();
        else if (!drivingTruck && enterHouse()) { /* entered a house */ }
        else toggleTruck();
    }
    if (key === "escape" && shopOpen) closeShop();
    if (key === "r" && !event.repeat && drivingTruck) {
        const nearStart = Math.hypot(cyberTruck.position.x, cyberTruck.position.z + trackEdge) < 28;
        if (nearStart) startRace();
        else raceMessage = "Drive to the yellow start/finish gate to begin the race.";
        updateRaceHud();
    }
});

window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

// Click the game to capture the mouse and look around in first person.
let cameraYaw = 0;
let cameraPitch = 0;
renderer.domElement.addEventListener("click", () => {
    if (!shopOpen && document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();
});
document.addEventListener("mousemove", event => {
    if (document.pointerLockElement !== renderer.domElement || drivingTruck) return;
    cameraYaw -= event.movementX * 0.0025;
    cameraPitch -= event.movementY * 0.002;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -1.15, 1.15);
    player.rotation.y = cameraYaw;
});

window.addEventListener("blur", () => {
    for (const key in keys) {
        keys[key] = false;
    }
});


// =====================================
// MOBILE MOVEMENT JOYSTICK
// =====================================

const joystick = document.getElementById("mobile-joystick");
const joystickBase = document.getElementById("joystick-base");
const joystickStick = document.getElementById("joystick-stick");

const joystickInput = {
    x: 0,
    y: 0
};

let joystickPointerId = null;

function updateJoystick(clientX, clientY) {
    if (!joystickBase || !joystickStick) return;

    const rect = joystickBase.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxDistance = rect.width * 0.32;

    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {
        const scale = maxDistance / distance;
        dx *= scale;
        dy *= scale;
    }

    joystickInput.x = dx / maxDistance;
    joystickInput.y = dy / maxDistance;
    joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;
}

function resetJoystick() {
    joystickPointerId = null;
    joystickInput.x = 0;
    joystickInput.y = 0;

    if (joystickStick) {
        joystickStick.style.transform = "translate(0, 0)";
    }
}

if (joystick && joystickBase && joystickStick) {
    joystickBase.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        if (joystickPointerId !== null) return;

        joystickPointerId = event.pointerId;
        joystickBase.setPointerCapture(event.pointerId);
        updateJoystick(event.clientX, event.clientY);
    });

    joystickBase.addEventListener("pointermove", (event) => {
        if (event.pointerId !== joystickPointerId) return;
        event.preventDefault();
        updateJoystick(event.clientX, event.clientY);
    });

    joystickBase.addEventListener("pointerup", (event) => {
        if (event.pointerId === joystickPointerId) resetJoystick();
    });

    joystickBase.addEventListener("pointercancel", (event) => {
        if (event.pointerId === joystickPointerId) resetJoystick();
    });

    joystickBase.addEventListener("lostpointercapture", resetJoystick);
}

const clock = new THREE.Clock();

function movePlayer(delta) {
    if (shopOpen) return;
    if (drivingTruck) {
        const accelerating = keys["w"] || keys["arrowup"] || joystickInput.y < -0.2;
        const braking = keys["s"] || keys["arrowdown"] || joystickInput.y > 0.35;
        if (accelerating) truckSpeed = Math.min(truckSpeed + 28 * delta, 42);
        else if (braking) truckSpeed = Math.max(truckSpeed - 42 * delta, -12);
        else truckSpeed *= Math.pow(0.94, delta * 60);
        const steering = (keys["a"] || keys["arrowleft"] ? 1 : 0) - (keys["d"] || keys["arrowright"] ? 1 : 0) - joystickInput.x;
        if (Math.abs(truckSpeed) > 0.5) cyberTruck.rotation.y += steering * 1.65 * delta * Math.sign(truckSpeed);
        const forward = new THREE.Vector3(Math.sin(cyberTruck.rotation.y), 0, Math.cos(cyberTruck.rotation.y));
        const driveDistance = Math.abs(truckSpeed * delta);
        cyberTruck.position.addScaledVector(forward, truckSpeed * delta);
        if (driveDistance > 0) updateQuestProgress("drive", driveDistance);
        cyberTruck.position.x = THREE.MathUtils.clamp(cyberTruck.position.x, -570, 570);
        cyberTruck.position.z = THREE.MathUtils.clamp(cyberTruck.position.z, -570, 570);
        for (const wheel of truckWheels) wheel.rotation.x += truckSpeed * delta / 0.92;
        updateRace();
        return;
    }

    const speed = 12;
    const movement = new THREE.Vector3();

    if (keys["w"] || keys["arrowup"]) movement.z -= 1;
    if (keys["s"] || keys["arrowdown"]) movement.z += 1;
    if (keys["a"] || keys["arrowleft"]) movement.x -= 1;
    if (keys["d"] || keys["arrowright"]) movement.x += 1;

    // Move relative to the direction the first-person camera is facing.
    movement.x += joystickInput.x;
    movement.z += joystickInput.y;

    if (movement.length() > 0) {
        movement.normalize();

        const forwardX = Math.sin(cameraYaw), forwardZ = -Math.cos(cameraYaw);
        const rightX = Math.cos(cameraYaw), rightZ = Math.sin(cameraYaw);
        const moveX = (rightX * movement.x + forwardX * -movement.z) * speed * delta;
        const moveZ = (rightZ * movement.x + forwardZ * -movement.z) * speed * delta;
        updateQuestProgress("walk", Math.hypot(moveX, moveZ));

        const nextX = player.position.x + moveX;
        if (canMoveTo(nextX, player.position.z)) {
            player.position.x = nextX;
        }

        const nextZ = player.position.z + moveZ;
        if (canMoveTo(player.position.x, nextZ)) {
            player.position.z = nextZ;
        }

        // Keep avatar facing the first-person view direction.
        player.rotation.y = cameraYaw;
    }

    player.position.x = THREE.MathUtils.clamp(player.position.x, -570, 570);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -570, 570);
}

// =====================================
// CAMERA FOLLOW
// =====================================

function updateCamera() {
    if (drivingTruck) {
        const target = cyberTruck;
        const offset = new THREE.Vector3(0, 10, 21).applyAxisAngle(new THREE.Vector3(0,1,0), target.rotation.y);
        camera.position.lerp(target.position.clone().add(offset), 0.12);
        camera.lookAt(target.position.x, target.position.y + 2.5, target.position.z);
        return;
    }
    // First-person eye position and view direction.
    const eye = player.position.clone().add(new THREE.Vector3(0, 5.15, 0));
    camera.position.copy(eye);
    const direction = new THREE.Vector3(
        Math.sin(cameraYaw) * Math.cos(cameraPitch),
        Math.sin(cameraPitch),
        -Math.cos(cameraYaw) * Math.cos(cameraPitch)
    );
    camera.lookAt(eye.clone().add(direction));
}

// =====================================
// GAME LOOP
// =====================================

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    movePlayer(delta);
    updateCamera();
    updateMultiplayer();
    updateRaceHud();

    renderer.render(scene, camera);
}

camera.position.set(0, 5.15, 20);
camera.lookAt(0, 5.15, 19);
animate();

// =====================================
// WINDOW RESIZING
// =====================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Game loaded
const loading = document.getElementById("loading");
if (loading) loading.style.display = "none";

console.log("block_town successfully loaded!");
