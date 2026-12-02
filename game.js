
import * as THREE from "three";

// =====================================
// BLOCK_TOWN - MAIN GAME
// =====================================

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 80, 220);

// Camera
const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.body.appendChild(renderer.domElement);

// Lighting
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(50, 80, 30);
sunlight.castShadow = true;
scene.add(sunlight);

const ambient = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambient);

// =====================================
// HELPER: CREATE BLOCKS
// =====================================

function makeBlock(x, y, z, sx, sy, sz, color) {
    const geometry = new THREE.BoxGeometry(sx, sy, sz);

    const material = new THREE.MeshStandardMaterial({
        color: color
    });

    const block = new THREE.Mesh(geometry, material);

    block.position.set(x, y, z);
    block.castShadow = true;
    block.receiveShadow = true;

    scene.add(block);

    return block;
}

// =====================================
// GROUND
// =====================================

makeBlock(0, -0.5, 0, 220, 1, 220, 0x55b84a);

// =====================================
// ROADS
// =====================================

// Main roads
makeBlock(0, 0.02, 0, 18, 0.15, 220, 0x333333);
makeBlock(0, 0.03, 0, 220, 0.15, 18, 0x333333);

// Sidewalks
makeBlock(-11, 0.1, 0, 4, 0.3, 220, 0xaaaaaa);
makeBlock(11, 0.1, 0, 4, 0.3, 220, 0xaaaaaa);

makeBlock(0, 0.1, -11, 220, 0.3, 4, 0xaaaaaa);
makeBlock(0, 0.1, 11, 220, 0.3, 4, 0xaaaaaa);

// Road markings
for (let i = -100; i <= 100; i += 12) {
    makeBlock(0, 0.12, i, 0.35, 0.03, 5, 0xffffff);
    makeBlock(i, 0.12, 0, 5, 0.03, 0.35, 0xffffff);
}

// =====================================
// BUILDINGS
// =====================================

function createBuilding(x, z, color, width, height, depth) {

    // Building
    makeBlock(
        x,
        height / 2,
        z,
        width,
        height,
        depth,
        color
    );

    // Roof
    makeBlock(
        x,
        height + 0.25,
        z,
        width + 1,
        0.5,
        depth + 1,
        0x444444
    );

    // Door
    makeBlock(
        x,
        1.5,
        z + depth / 2 + 0.06,
        2,
        3,
        0.15,
        0x663311
    );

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

// Houses around town
createBuilding(-30, -30, 0xff5555, 16, 12, 16);
createBuilding(30, -30, 0xffcc44, 16, 12, 16);
createBuilding(-30, 30, 0x5599ff, 16, 12, 16);
createBuilding(30, 30, 0xbb77ff, 16, 12, 16);

createBuilding(-55, -55, 0xffffff, 18, 15, 18);
createBuilding(55, -55, 0xff8844, 18, 15, 18);
createBuilding(-55, 55, 0x44ddbb, 18, 15, 18);
createBuilding(55, 55, 0xeeee55, 18, 15, 18);

// =====================================
// TREES
// =====================================

function createTree(x, z) {

    // Tree trunk
    makeBlock(x, 2, z, 2, 4, 2, 0x805020);

    // Leaves
    makeBlock(x, 5, z, 6, 4, 6, 0x228b22);
}

for (let i = -80; i <= 80; i += 20) {
    createTree(i, -80);
    createTree(i, 80);
    createTree(-80, i);
    createTree(80, i);
}

// =====================================
// PLAYER CHARACTER
// =====================================

const player = new THREE.Group();

// Body
const body = makePlayerPart(
    0, 2.8, 0,
    2, 2.5, 1,
    0x3366ff
);

// Head
const head = makePlayerPart(
    0, 4.6, 0,
    1.5, 1.5, 1.5,
    0xffcc99
);

// Arms
const leftArm = makePlayerPart(
    -1.3, 2.8, 0,
    0.7, 2.4, 0.7,
    0xffcc99
);

const rightArm = makePlayerPart(
    1.3, 2.8, 0,
    0.7, 2.4, 0.7,
    0xffcc99
);

// Legs
const leftLeg = makePlayerPart(
    -0.5, 0.9, 0,
    0.8, 1.8, 0.8,
    0x222244
);

const rightLeg = makePlayerPart(
    0.5, 0.9, 0,
    0.8, 1.8, 0.8,
    0x222244
);

// Add player parts
player.add(body);
player.add(head);
player.add(leftArm);
player.add(rightArm);
player.add(leftLeg);
player.add(rightLeg);

scene.add(player);

// Position player
player.position.set(0, 0, 20);

function makePlayerPart(x, y, z, sx, sy, sz, color) {

    const geometry = new THREE.BoxGeometry(sx, sy, sz);

    const material = new THREE.MeshStandardMaterial({
        color: color
    });

    const part = new THREE.Mesh(geometry, material);

    part.position.set(x, y, z);
    part.castShadow = true;

    return part;
}

// =====================================
// PLAYER CONTROLS
// =====================================

const keys = {};

window.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

const clock = new THREE.Clock();

function movePlayer(delta) {

    const speed = 12;
    const movement = new THREE.Vector3();

    if (keys["w"]) movement.z -= 1;
    if (keys["s"]) movement.z += 1;
    if (keys["a"]) movement.x -= 1;
    if (keys["d"]) movement.x += 1;

    if (movement.length() > 0) {

        movement.normalize();

        player.position.x += movement.x * speed * delta;
        player.position.z += movement.z * speed * delta;

        player.rotation.y = Math.atan2(
            movement.x,
            movement.z
        );
    }

    // Keep player inside town
    player.position.x = THREE.MathUtils.clamp(
        player.position.x, -100, 100
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z, -100, 100
    );
}

// =====================================
// CAMERA FOLLOW
// =====================================

function updateCamera() {

    const offset = new THREE.Vector3(0, 7, 12);

    offset.applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.rotation.y
    );

    const targetPosition = player.position.clone().add(offset);

    camera.position.lerp(targetPosition, 0.1);

    camera.lookAt(
        player.position.x,
        player.position.y + 3,
        player.position.z
    );
}

// =====================================
// GAME LOOP
// =====================================

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    movePlayer(delta);
    updateCamera();

    renderer.render(scene, camera);
}

camera.position.set(0, 10, 35);
camera.lookAt(player.position);

animate();

// =====================================
// WINDOW RESIZING
// =====================================

window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});

// Game loaded
document.getElementById("loading").style.display = "none";

console.log("block_town successfully loaded!");
