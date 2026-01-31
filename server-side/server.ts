import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { Service } from "./service";

const app = express();
const port = 3001;

const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:4200"
    }
});

const service = new Service();

io.on("connection", socket => {
    console.log("user connected " + socket.id);
    service.savePlayer(socket.id);

    socket.on("server broadcast", data => {
        service.savePlayerData(socket.id, data);

        const snapshot = service.getSnapshot(socket.id);
        io.emit("user broadcast", snapshot);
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