import { io, Socket } from "socket.io-client";
import { Player } from "./game.class.player";
import { EnemyModel } from "./game.class.enemymodel";

export class MultiPlayer {
    private socket: Socket;
    private player: Player;
    private enemyModel: EnemyModel; 

    constructor(player: Player){
        this.player = player;
        this.enemyModel = new EnemyModel();
        this.socket = io("http://localhost:3001");
    }

    sync(){
        const playerData = {
            positon: this.player.GLTFscene.position,
            rotation: this.player.GLTFscene.rotation
        }

        this.socket.emit("server broadcast", playerData);
        this.socket.on("user broadcast", snapshot => {
            if(snapshot.length == 0) return;
        });
    }
}