import * as THREE from "three";
import { Player } from "./player";
import { IData } from "./player";

export class Service{
    private players: Map<string, Player>;
    
    private readonly DISTANCE = {
        CLOSE: -0.01,
        FAR: -0.9,
        RIGHT: 0.1,
        LEFT: -0.1
    }

    private readonly HEIGHT = 0.4;

    constructor(){
        this.players = new Map<string, Player>();
    }

    playerPosition(id: string): boolean{
        const player = this.players.get(id);
        if(!player) return false;

        if(!player.ServerPosition) return false;
        player.ServerPosition = false;

        return true;
    }

    basePosition(): THREE.Vector3{
        const x = -10;
        const y = 20;
        const z = -40;
        return new THREE.Vector3(x, y, z);
    }

    savePlayer(id: string): void{
        this.players.set(id, new Player());
    }

    savePlayerData(id: string, data: IData): void{
        const player = this.players.get(id);
        player?.saveData(data);
    }

    checkAttack(currentPlayerId: string): void{
        const currentPlayer = this.players.get(currentPlayerId);
        if(!currentPlayer || !currentPlayer.Attack) return;

        const rightCloseCorner = currentPlayer.corner(this.DISTANCE.RIGHT, this.DISTANCE.CLOSE);
        const leftCloseCorner = currentPlayer.corner(this.DISTANCE.LEFT, this.DISTANCE.CLOSE);
        const rightFarCorner = currentPlayer.corner(this.DISTANCE.RIGHT, this.DISTANCE.FAR);
        const leftFarCorner = currentPlayer.corner(this.DISTANCE.LEFT, this.DISTANCE.FAR);
        
        for (const [id, player] of this.players) {
            if(id == currentPlayerId) continue;

            if(!player.Defend && player.similarHeight(currentPlayer, this.HEIGHT) && player.inside(rightCloseCorner, leftCloseCorner, rightFarCorner, leftFarCorner)) player.takeDamage();
        }
    }

    getSnapshot(): Array<ISnapshot>{
        const snapshot = new Array();

        for (const [id, player] of this.players){
            snapshot.push({ id, data: player.Data });
        }

        return snapshot;
    }

    deletePlayer(id: string): void{
        this.players.delete(id);
    }
}

interface ISnapshot{
    id: string;
    data: Data;
}

type Data = { position: THREE.Vector3; rotation: THREE.Euler; }