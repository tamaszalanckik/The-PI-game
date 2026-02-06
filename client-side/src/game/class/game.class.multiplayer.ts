import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { io, Socket } from "socket.io-client";
import { EnemyModel } from "./game.class.enemymodel";
import { Enemy } from "./game.class.enemy";
import { GameScene } from "./game.class.scene";
import { Listener } from "./game.class.listener";

export class MultiPlayer {
    private listener: Listener;
    private scene: GameScene;
    private playerId: string;
    private lastSync: number;
    private enemyModel: EnemyModel;
    private enemies: Map<string, Enemy>;
    private socket: Socket;

    private readonly updateTime = 0.1;

    constructor(listener: Listener, scene: GameScene){
        this.listener = listener;
        this.scene = scene;
        this.playerId = "";
        this.lastSync = 0;
        this.enemyModel = new EnemyModel();
        this.enemies = new Map<string, Enemy>();
        this.socket = io("http://localhost:3001");
    }
    
    async create(): Promise<void>{
        await this.enemyModel.create();
    }

    sync(delta: number): void{
        this.lastSync += delta;
        if(this.lastSync >= this.updateTime) {
            this.lastSync = 0;
            return;
        }

        this.socket.emit("server broadcast", this.listener.PlayerData);
        this.socket.on("user broadcast", (snapshot: ISnapshot) => this.receiveData(snapshot));
        this.socket.on("delete broadcast", (id: string) => this.deleteEnemies(id));
    }

    private receiveData(snapshot: ISnapshot): void{
        if(this.playerId == "") this.playerId = snapshot.id;

        const data = snapshot.data;

        this.setEnemies(data);
    }

    private setEnemies(enemies: Array<IEnemy>): void{
        for (const enemy of enemies) {
            const id = enemy.id;
            if(id == this.playerId) continue;
            
            const data = enemy.data;
            const position = data.position;
            const rotation = data.rotation;
            
            if(!this.enemies.get(id)){
                this.enemies.set(id, new Enemy(clone(this.enemyModel.GLTFscene)));
                this.scene.add(this.enemies.get(id)?.EnemyModel);
            }

            this.enemies.get(id)?.dataSync(position, rotation);
        }
    }

    private deleteEnemies(id: string): void{
        const enemy = this.enemies.get(id)?.EnemyModel;
        if(!enemy) return;

        this.scene.remove(enemy);
        this.enemies.delete(id);
    }

    dispose(): void{
        this.socket.disconnect();
    }
}

interface ISnapshot{
    id: string;
    data: Array<IEnemy>;
}

interface IEnemy{
    id: string;
    data: Data;
}

export type Data = { position: THREE.Vector3; rotation: THREE.Euler; }