import { io } from "socket.io-client";

export class Socket{
    private socket: any;

    constructor(){
        this.socket = io("http://localhost:3000");

        this.socket.on("connect", () => {
            this.socket.emit("game");
        });
    }
}