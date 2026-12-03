import * as THREE from "three";

// =====================================
// BLOCK_TOWN - MAIN GAME
// =====================================

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 120, 430);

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
    const geometry = new THREE.BoxGeometry(sx, sy, sz);
    const material = new THREE.MeshStandardMaterial({ color });
    const block = new THREE.Mesh(geometry, material);

    block.position.set(x, y, z);
    block.castShadow = true;
    block.receiveShadow = true;

    scene.add(block);
    return block;
}

// Ground
makeBlock(0, -0.5, 0, 520, 1, 520, 0x55b84a);

// =====================================
// ROADS
// =====================================

makeBlock(0, 0.02, 0, 18, 0.15, 520, 0x333333);
makeBlock(0, 0.03, 0, 520, 0.15, 18, 0x333333);

// Sidewalks
makeBlock(-11, 0.1, 0, 4, 0.3, 520, 0xaaaaaa);
makeBlock(11, 0.1, 0, 4, 0.3, 520, 0xaaaaaa);
makeBlock(0, 0.1, -11, 520, 0.3, 4, 0xaaaaaa);
makeBlock(0, 0.1, 11, 520, 0.3, 4, 0xaaaaaa);

// Road markings
for (let i = -240; i <= 240; i += 12) {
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
// TREES
// =====================================

function createTree(x, z) {
    makeBlock(x, 2, z, 2, 4, 2, 0x805020);
    makeBlock(x, 5, z, 6, 4, 6, 0x228b22);
    addObstacle(x, z, 4, 4);
}

for (let i = -220; i <= 220; i += 20) {
    createTree(i, -80);
    createTree(i, 80);
    createTree(-80, i);
    createTree(80, i);
}

// =====================================
// PLAYER CHARACTER
// =====================================

function makePlayerPart(x, y, z, sx, sy, sz, color) {
    const geometry = new THREE.BoxGeometry(sx, sy, sz);
    const material = new THREE.MeshStandardMaterial({ color });
    const part = new THREE.Mesh(geometry, material);

    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;

    return part;
}

const player = new THREE.Group();

player.add(makePlayerPart(0, 2.8, 0, 2, 2.5, 1, 0x3366ff));
player.add(makePlayerPart(0, 4.6, 0, 1.5, 1.5, 1.5, 0xffcc99));
player.add(makePlayerPart(-1.3, 2.8, 0, 0.7, 2.4, 0.7, 0xffcc99));
player.add(makePlayerPart(1.3, 2.8, 0, 0.7, 2.4, 0.7, 0xffcc99));
player.add(makePlayerPart(-0.5, 0.9, 0, 0.8, 1.8, 0.8, 0x222244));
player.add(makePlayerPart(0.5, 0.9, 0, 0.8, 1.8, 0.8, 0x222244));

player.position.set(0, 0, 20);
scene.add(player);

// =====================================
// CYBERTRUCK + RACE TRACK
// =====================================

// A wide rectangular circuit around the expanded town.
const trackEdge = 190;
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

// Build a stylized stainless-steel electric pickup truck.
const cyberTruck = new THREE.Group();
const truckBodyMat = new THREE.MeshStandardMaterial({ color: 0x9ca6ad, metalness: 0.88, roughness: 0.28 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x171d22, metalness: 0.35, roughness: 0.65 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x173b4d, metalness: 0.65, roughness: 0.18 });
const lightMat = new THREE.MeshStandardMaterial({ color: 0xeafaff, emissive: 0xbbeeff, emissiveIntensity: 1.1 });
const truckPart = (sx, sy, sz, x, y, z, material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    cyberTruck.add(mesh);
    return mesh;
};
truckPart(4.4, 1.25, 8, 0, 1.65, 0, truckBodyMat);
truckPart(4.05, 1.65, 3.6, 0, 2.85, -0.45, truckBodyMat);
truckPart(3.85, 1.15, 3.1, 0, 3.05, -0.5, glassMat);
truckPart(4.15, 0.22, 2.1, 0, 2.45, 2.75, darkMat); // open truck bed
truckPart(4.35, 0.18, 0.25, 0, 2.2, -4.05, lightMat);
truckPart(0.25, 0.25, 0.25, -2.1, 1.8, -4.08, lightMat);
truckPart(0.25, 0.25, 0.25, 2.1, 1.8, -4.08, lightMat);
const truckWheels = [];
for (const x of [-2.15, 2.15]) {
    for (const z of [-2.55, 2.65]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.55, 12), darkMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.95, z);
        wheel.castShadow = true;
        cyberTruck.add(wheel);
        truckWheels.push(wheel);
    }
}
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

    const character = new THREE.Group();

    function part(x, y, z, sx, sy, sz, color) {
        const geometry = new THREE.BoxGeometry(sx, sy, sz);
        const material = new THREE.MeshStandardMaterial({ color });
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(x, y, z);
        character.add(mesh);
    }

    part(0, 2.8, 0, 2, 2.5, 1, 0xff4444);
    part(0, 4.6, 0, 1.5, 1.5, 1.5, 0xffcc99);
    part(-1.3, 2.8, 0, 0.7, 2.4, 0.7, 0xffcc99);
    part(1.3, 2.8, 0, 0.7, 2.4, 0.7, 0xffcc99);
    part(-0.5, 0.9, 0, 0.8, 1.8, 0.8, 0x222244);
    part(0.5, 0.9, 0, 0.8, 1.8, 0.8, 0x222244);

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

window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    keys[key] = true;
    if (key === "e" && !event.repeat) toggleTruck();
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
    if (drivingTruck) {
        const accelerating = keys["w"] || keys["arrowup"] || joystickInput.y < -0.2;
        const braking = keys["s"] || keys["arrowdown"] || joystickInput.y > 0.35;
        if (accelerating) truckSpeed = Math.min(truckSpeed + 28 * delta, 42);
        else if (braking) truckSpeed = Math.max(truckSpeed - 42 * delta, -12);
        else truckSpeed *= Math.pow(0.94, delta * 60);
        const steering = (keys["a"] || keys["arrowleft"] ? 1 : 0) - (keys["d"] || keys["arrowright"] ? 1 : 0) - joystickInput.x;
        if (Math.abs(truckSpeed) > 0.5) cyberTruck.rotation.y += steering * 1.65 * delta * Math.sign(truckSpeed);
        const forward = new THREE.Vector3(Math.sin(cyberTruck.rotation.y), 0, Math.cos(cyberTruck.rotation.y));
        cyberTruck.position.addScaledVector(forward, truckSpeed * delta);
        cyberTruck.position.x = THREE.MathUtils.clamp(cyberTruck.position.x, -245, 245);
        cyberTruck.position.z = THREE.MathUtils.clamp(cyberTruck.position.z, -245, 245);
        for (const wheel of truckWheels) wheel.rotation.x += truckSpeed * delta / 0.92;
        updateRace();
        return;
    }

    const speed = 12;
    const movement = new THREE.Vector3();

    if (keys["w"]) movement.z -= 1;
    if (keys["s"]) movement.z += 1;
    if (keys["a"]) movement.x -= 1;
    if (keys["d"]) movement.x += 1;

    // Add mobile joystick movement to keyboard movement.
    movement.x += joystickInput.x;
    movement.z += joystickInput.y;

    if (movement.length() > 0) {
        movement.normalize();

        const moveX = movement.x * speed * delta;
        const moveZ = movement.z * speed * delta;

        const nextX = player.position.x + moveX;
        if (canMoveTo(nextX, player.position.z)) {
            player.position.x = nextX;
        }

        const nextZ = player.position.z + moveZ;
        if (canMoveTo(player.position.x, nextZ)) {
            player.position.z = nextZ;
        }

        player.rotation.y = Math.atan2(movement.x, movement.z);
    }

    player.position.x = THREE.MathUtils.clamp(player.position.x, -245, 245);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -245, 245);
}

// =====================================
// CAMERA FOLLOW
// =====================================

function updateCamera() {
    const target = drivingTruck ? cyberTruck : player;
    const followDistance = drivingTruck ? 18 : 14;
    const followHeight = drivingTruck ? 9 : 8;
    const offset = new THREE.Vector3(0, followHeight, followDistance);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), target.rotation.y);
    const targetPosition = target.position.clone().add(offset);
    camera.position.lerp(targetPosition, 0.12);
    camera.lookAt(target.position.x, target.position.y + (drivingTruck ? 2.5 : 3), target.position.z);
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

camera.position.set(0, 10, 35);
camera.lookAt(player.position);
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
