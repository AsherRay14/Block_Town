const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve the game files from this folder.
app.use(express.static(__dirname));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Connected players, stored in memory while the server is running.
const players = {};

io.on("connection", (socket) => {
    console.log("Player connected:", socket.id);

    // Give the new player a starting position.
    players[socket.id] = {
        id: socket.id,
        x: 0,
        y: 0,
        z: 20,
        rotation: 0
    };

    // Send the new player the players who are already online.
    socket.emit("currentPlayers", players);

    // Tell everyone else that this player joined.
    socket.broadcast.emit("playerJoined", players[socket.id]);

    // Receive movement from this player.
    socket.on("playerMove", (data) => {
        if (!data || !players[socket.id]) return;

        const x = Number(data.x);
        const y = Number(data.y);
        const z = Number(data.z);
        const rotation = Number(data.rotation);

        // Ignore invalid movement values.
        if (
            !Number.isFinite(x) ||
            !Number.isFinite(y) ||
            !Number.isFinite(z) ||
            !Number.isFinite(rotation)
        ) {
            return;
        }

        // Keep players inside the town boundaries.
        players[socket.id].x = Math.max(-100, Math.min(100, x));
        players[socket.id].y = Math.max(0, Math.min(20, y));
        players[socket.id].z = Math.max(-100, Math.min(100, z));
        players[socket.id].rotation = Math.max(-Math.PI * 2, Math.min(Math.PI * 2, rotation));

        // Broadcast this player's updated position.
        socket.broadcast.emit("playerMoved", players[socket.id]);
    });

    socket.on("disconnect", () => {
        console.log("Player disconnected:", socket.id);

        delete players[socket.id];

        io.emit("playerLeft", socket.id);
    });
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`block_town server running on port ${PORT}`);
});
