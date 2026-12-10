import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { io, Socket } from "socket.io-client";
import { EnemyModel } from "./game.class.enemymodel";
import { Enemy } from "./game.class.enemy";
import { GameScene } from "./game.class.scene";
import { Listener } from "./game.class.listener";
import { HealthBar } from "./game.class.healtbar";
import { Player } from "./game.class.player";
import { enviroment } from "../../../environment";

export class MultiPlayer {
    private player: Player;
    private listener: Listener;
    private scene: GameScene;
    private mixers: Array<THREE.AnimationMixer>;
    private playerId: string;
    private lastSync: number;
    private enemyModel: EnemyModel;
    private enemies: Map<string, Enemy>;
    private healthBars: Map<string, HealthBar>;
    private playerHealthBar: HealthBar;
    private socket: Socket;

    private countdown = 0;

    private readonly UPDATETIME = 0.001;
    private readonly RESPAWNTIME = 3000;
    private readonly COUNTDOWNMAXVALUE = 3;

    constructor(player: Player, listener: Listener, scene: GameScene, mixers: Array<THREE.AnimationMixer>){
        this.player = player;
        this.listener = listener;
        this.scene = scene;
        this.mixers = mixers;
        this.playerId = "";
        this.lastSync = 0;
        this.enemyModel = new EnemyModel();
        this.enemies = new Map<string, Enemy>();
        this.healthBars = new Map<string, HealthBar>();
        this.playerHealthBar = new HealthBar(null);
        this.socket = io(`http://${enviroment.SERVERIP}:${enviroment.SERVERPORT}`);
    }
    
    async create(): Promise<void>{
        await this.enemyModel.create();

        this.socket.on("user respawning", () => this.setRespawn());
        this.socket.on("user base position", (basePositon: THREE.Vector3) => this.player.setBasePosition(basePositon));

        this.socket.on("user broadcast", (snapshot: ISnapshot) => this.receiveData(snapshot, this.mixers));
        this.socket.on("delete broadcast", (id: string) => this.deleteEnemies(id));
    }

    sync(delta: number): void{
        this.lastSync += delta;

        if(this.lastSync < this.UPDATETIME) return;
        this.lastSync = 0;

        this.socket.emit("server broadcast", this.listener.PlayerData);
    }

    private setRespawn(): void{
        this.player.setDead();
        this.playerHealthBar.update(0);

        this.chooseMethod();

        setTimeout(() => {
            this.socket.emit("respawned");
        }, this.RESPAWNTIME);
    }

    private setCrosshair(value: string){
        const crosshair = document.getElementById("crosshair");

        if(!crosshair) return;
        crosshair.style.display = value;
    }

    private chooseMethod(): void{
        this.setCrosshair("none");
        this.countdown = this.COUNTDOWNMAXVALUE;
        return Math.random() < 0.5 ? this.countdownMethodInterval() : this.countdownMethodThen();
    }

    private countdownMethodInterval(): void{
        const interval = setInterval(() => {
            const countdownDiv = document.getElementById("countdown");
            if(!countdownDiv) return;

            countdownDiv.innerText = String(--this.countdown);
            if(this.countdown == 0) {
                countdownDiv.innerText = "";
                this.setCrosshair("block");
                clearInterval(interval);
            }
        }, this.RESPAWNTIME / this.COUNTDOWNMAXVALUE);
    }

    private countdownMethodThen(): void{
        const delay = (ms: number) => {
            return new Promise<void>((resolve) => {
                setTimeout(resolve, ms);
            });
        };

        const countdownDiv = document.getElementById("countdown");
        if (!countdownDiv) return;

        delay(this.RESPAWNTIME / this.COUNTDOWNMAXVALUE)
        .then(() => {
            countdownDiv.innerText = String(--this.countdown);
            return delay(this.RESPAWNTIME / this.COUNTDOWNMAXVALUE);
        })
        .then(() => {
            countdownDiv.innerText = String(--this.countdown);
            return delay(this.RESPAWNTIME / this.COUNTDOWNMAXVALUE);
        })
        .then(() => {
            countdownDiv.innerText = String(--this.countdown);
            countdownDiv.innerText = "";
            this.setCrosshair("block");
        })
        .catch((err) => {
            console.error("Countdown error:", err);
        });
    }

    private receiveData(snapshot: ISnapshot, mixers: Array<THREE.AnimationMixer>): void{
        if(this.playerId == "") this.playerId = snapshot.id;

        const data = snapshot.data;

        this.setEnemies(data, mixers);
    }

    private setEnemies(enemies: Array<IEnemy>, mixers: Array<THREE.AnimationMixer>): void{
        for (const enemy of enemies){
            const id = enemy.id;
            if(id == this.playerId) {
                const healthPoint = enemy.data.healthPoint;
                if(healthPoint != this.playerHealthBar.HealthPoint) this.playerHealthBar.update(healthPoint);
                continue;
            }
            
            const data = enemy.data;
            const position = data.position;
            const rotation = data.rotation;
            const clip = data.clip;
            const attack = data.attack;
            const healthPoint = data.healthPoint;
            const alive = data.alive;
            const pitch = data.pitch;
            
            if(!this.enemies.get(id)) this.setEnemy(id, mixers, healthPoint);

            this.deadEnemy(id, alive);

            const healtBar = this.healthBars.get(id);
            if(healtBar && healtBar.HealthPoint != healthPoint) healtBar.update(healthPoint);

            this.enemies.get(id)?.dataSync(position, rotation, clip, attack, pitch);
        }
    }

    private deadEnemy(id: string, bool: boolean): void{
        const enemy = this.enemies.get(id);
        if(!enemy) return;
        enemy.Alive = bool;
    }

    private setEnemy(id: string, mixers: Array<THREE.AnimationMixer>, healthPoint: number): void{
        const enemy = new Enemy(this.enemyModel.GLTFObject, clone(this.enemyModel.GLTFscene));
        this.enemies.set(id, enemy);
        enemy.create();

        mixers.push(enemy.Animation.Mixer);
        this.scene.add(enemy.EnemyModel);

        const healtBar = new HealthBar(enemy.EnemyModel);
        this.healthBars.set(id, healtBar);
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

    get Mixers(){
        return this.mixers;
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

export type Data = { position: THREE.Vector3; rotation: THREE.Euler; clip: Array<string>; attack: boolean; healthPoint: number; alive: boolean; pitch: number; }