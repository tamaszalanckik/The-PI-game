import { Player } from "./player";

export class Service{
    private players: Map<string, Player>;

    constructor(){
        this.players = new Map<string, Player>();
    }

    savePlayer(id: string): void{
        this.players.set(id, new Player());
    }

    savePlayerData(id: string, data: string): void{
        const player = this.players.get(id);
        player?.saveData(data);
    }

    getSnapshot(currentId: string): string{
        const snapshot = new Array();

        for (const [id, player] of this.players){
            if(currentId != id) snapshot.push({ id, data: player.Data });
        }
        
        const stringified = JSON.stringify(snapshot);

        return stringified;
    }

    deletePlayer(id: string): void{
        this.players.delete(id);
    }
}