import { Player } from "./player";
import { IData, Data } from "./player";

export class Service{
    private players: Map<string, Player>;

    constructor(){
        this.players = new Map<string, Player>();
    }

    savePlayer(id: string): void{
        this.players.set(id, new Player());
    }

    savePlayerData(id: string, data: IData): void{
        const player = this.players.get(id);
        player?.saveData(data);
    }

    checkAttack(id: string): void{
        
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