import * as THREE from "three";
import { Player } from "./player";
import { IData } from "./player";
import { Base } from "./base";

export class Service{
    private players: Map<string, Player>;

    private base: Base;
    
    private readonly DISTANCE = {
        CLOSE: -0.01,
        FAR: -0.9,
        RIGHT: 0.1,
        LEFT: -0.1
    }

    private readonly HEIGHT = 0.4;

    constructor(){
        this.players = new Map<string, Player>();
        this.base = new Base();
    }

    playerAlive(id: string): boolean{
        const player = this.players.get(id);
        if(!player) return true;

        if(player.Respawning) return true;

        if(player.Dead){
            player.Respawning = true;
            return false;
        }

        return true;
    }

    playerReset(id: string): void{
        const player = this.players.get(id);
        if(!player) return;
        player.Respawning = false;

        player.reset();
    }

    playerPosition(id: string): boolean{
        const player = this.players.get(id);
        if(!player) return false;

        if(!player.ServerPosition) return false;
        player.ServerPosition = false;

        return true;
    }

    basePosition(): THREE.Vector3{
        return this.base.random();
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
        if(!currentPlayer || !currentPlayer.TrueAttack) return;

        const rightCloseCorner = currentPlayer.corner(this.DISTANCE.RIGHT, this.DISTANCE.CLOSE);
        const leftCloseCorner = currentPlayer.corner(this.DISTANCE.LEFT, this.DISTANCE.CLOSE);
        const rightFarCorner = currentPlayer.corner(this.DISTANCE.RIGHT, this.DISTANCE.FAR);
        const leftFarCorner = currentPlayer.corner(this.DISTANCE.LEFT, this.DISTANCE.FAR);
        
        for (const [id, player] of this.players) {
            if(id == currentPlayerId) continue;

            if(player.similarHeight(currentPlayer, this.HEIGHT) && player.inside(rightCloseCorner, leftCloseCorner, rightFarCorner, leftFarCorner) && !player.defending(currentPlayer)) player.takeDamage();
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