import * as THREE from "three";
import { io, Socket } from "socket.io-client";
import { Player } from "./game.class.player";
import { EnemyModel } from "./game.class.enemymodel";
import { Enemy } from "./game.class.enemy";
import { GameScene } from "./game.class.scene";

export class MultiPlayer {
    private socket: Socket;
    private player: Player;
    private enemyModel: EnemyModel;
    private enemies: Map<string, Enemy>;
    private scene: GameScene;

    constructor(player: Player, scene: GameScene){
        this.player = player;
        this.scene = scene;
        this.enemyModel = new EnemyModel();
        this.enemies = new Map<string, Enemy>();
        this.socket = io("http://localhost:3001");
    }
    
    async create(): Promise<void>{
        await this.enemyModel.create();
    }

    sync(): void{
        this.sendData();
        this.receiveData();
    }

    sendData(): void{
        this.socket.emit("server broadcast", this.player.Data);
    }

    receiveData(): void{
        this.socket.on("user broadcast", snapshot => {
            const parsed = JSON.parse(snapshot);
            if(!parsed || parsed.length == 0) return;

            this.setEnemies(parsed);
            
            this.deleteEnemies(parsed);
        });
    }

    setEnemies(enemies: Array<IEnemyData>): void{
        for (const enemy of enemies) {
            const id = enemy.id;
            
            const parsed = JSON.parse(enemy.data);
            const position = parsed.position;
            const rotation = parsed.rotation;

            if(!this.enemies.get(id)){
                this.enemies.set(id, new Enemy(this.enemyModel.GLTFscene));
                this.scene.add(this.enemies.get(id)?.EnemyModel);
            }

            this.enemies.get(id)?.DataSync(position, rotation);
        }
    }

    deleteEnemies(enemies: Array<IEnemyData>): void{
        for (const [id, _] of this.enemies) {
            if(enemies.some(enemy => enemy.id == id)) continue;
            
            this.scene.remove(this.enemies.get(id)?.EnemyModel);
            this.enemies.delete(id);
        }
    }
}

interface IEnemyData{
    id: string;
    data: string;
}