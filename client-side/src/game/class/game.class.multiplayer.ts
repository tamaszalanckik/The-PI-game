import { io, Socket } from "socket.io-client";
import { EnemyModel } from "./game.class.enemymodel";
import { Enemy } from "./game.class.enemy";
import { GameScene } from "./game.class.scene";
import { Listener } from "./game.class.listener";

export class MultiPlayer {
    private socket: Socket;
    private listener: Listener;
    private enemyModel: EnemyModel;
    private enemies: Map<string, Enemy>;
    private scene: GameScene;

    constructor(listener: Listener, scene: GameScene){
        this.listener = listener;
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
        this.deleteEnemies();
    }

    sendData(): void{
        this.socket.emit("server broadcast", this.listener.PlayerData);
    }

    receiveData(): void{
        this.socket.on("user broadcast", snapshot => {
            const parsed = JSON.parse(snapshot);
            if(!parsed || parsed.length == 0) return;

            this.setEnemies(parsed);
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

            this.enemies.get(id)?.dataSync(position, rotation);
        }
    }

    deleteEnemies(): void{
        this.socket.on("delete broadcast", id => {
            this.scene.remove(id);
            this.enemies.delete(id);
        });
    }
}

interface IEnemyData{
    id: string;
    data: string;
}