import express from "express";

import { Player } from "./player";

import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const port = 3001;

const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:4200"
    }
});

const players = new Map<string, Player>();

io.on("connection", socket => {
    console.log("user connected " + socket.id);
    players.set(socket.id, new Player());

    socket.on("server broadcast", data => {
        const player = players.get(socket.id);
        player?.saveData(data);

        const snapshot = new Array();

        for (const [id, player] of players){
            if(socket.id != id) snapshot.push({ id, data: player.Data });
        }
        
        const stringified = JSON.stringify(snapshot);
        io.emit("user broadcast", stringified);
    });
    
    socket.on("disconnect", () => {
        console.log("user disconnected " + socket.id);
        io.emit("delete broadcast", socket.id);
        players.delete(socket.id);
    });
});

server.listen(port, () => {
    console.log(`Server listens on port ${port}.`);
});