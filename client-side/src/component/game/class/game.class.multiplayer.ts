import { io, Socket } from "socket.io-client";
import { Player } from "./game.class.player";
import { Enemy } from "./game.class.enemy";

export class MultiPlayer {
    private socket: Socket;
    private player: Player;
    private enemy: Enemy; 

    constructor(player: Player){
        this.player = player;
        this.enemy = new Enemy();
        this.socket = io("http://localhost:3001");
    }

    sync(){
        const playerData = {
            positon: this.player.GLTFscene.position,
            rotation: this.player.GLTFscene.rotation
        }

        this.socket.emit("game connection", playerData);
        this.socket.on("broadcast", snapshot => {
            if(snapshot.length == 0) return;
        });
    }
}