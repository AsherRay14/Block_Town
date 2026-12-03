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
makeBlock(0, -0.5, 0, 220, 1, 220, 0x55b84a);

// =====================================
// ROADS
// =====================================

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

for (let i = -80; i <= 80; i += 20) {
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
    keys[event.key.toLowerCase()] = true;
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

    player.position.x = THREE.MathUtils.clamp(player.position.x, -100, 100);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -100, 100);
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
    updateMultiplayer();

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
