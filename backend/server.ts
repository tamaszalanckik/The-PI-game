import express from "express";

import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const port = 3000;

const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:4200",
        credentials: true
    }
});

io.on("connection", (socket) => {
    console.log("user connected");
    socket.on("game", () => {
        console.log("game");
    });
    
    socket.on("disconnect", () => {
        console.log("user disconnected");
    });
});

server.listen(port, () => {
    console.log(`Port nyitva a(z) ${port} porton.`);
});