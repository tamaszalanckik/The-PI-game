import express from "express";
import { createServer } from "node:http";
import { Server, Socket } from "socket.io";
import { Service } from "./service";
import { IData } from "./player";

import dotenv from "dotenv";
dotenv.config({ quiet: true });

const app = express();

const port = process.env.PORT;

const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

const service = new Service();

io.on("connection", (socket: Socket) => {
    console.log("user connected " + socket.id);
    service.savePlayer(socket.id);

    socket.on("server broadcast", (data: IData) => {
        if(service.playerPosition(socket.id)) socket.emit("user base position", service.basePosition());

        if(!service.playerAlive(socket.id)) socket.emit("user respawning");
        
        service.savePlayerData(socket.id, data);
        service.checkAttack(socket.id);
        
        const snapshot = service.getSnapshot();
        socket.emit("user broadcast", { id: socket.id, data: snapshot });
    });
    
    socket.on("respawned", () => {
        service.playerReset(socket.id);
    });
    
    socket.on("disconnect", () => {
        console.log("user disconnected " + socket.id);
        io.emit("delete broadcast", socket.id);
        service.deletePlayer(socket.id);
    });
});

server.listen(port, () => {
    console.log(`Server listens on port ${port}.`);
});