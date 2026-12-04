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
        updateQuestProgress("walk", Math.hypot(moveX, moveZ));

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

    player.position.x = THREE.MathUtils.clamp(player.position.x, -570, 570);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -570, 570);
}

// =====================================
// CAMERA FOLLOW
// =====================================

function updateCamera() {
    const target = drivingTruck ? cyberTruck : player;
    const followDistance = drivingTruck ? 21 : 16;
    const followHeight = drivingTruck ? 10 : 9;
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
