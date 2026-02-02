import { Player } from "./player";

export class Service{
    private players: Map<string, Player>;
    
    private readonly CLOSE = 0.4;
    private readonly VERTICALCLOSE = 0.27;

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

    checkAttack(currentId: string): void{
        const currentPlayer = this.players.get(currentId);
        if(!currentPlayer || !currentPlayer.Attack) return;

        const ids = [...this.players.keys()];

        const closePlayersIds = ids.filter(id => this.close(currentId, id, currentPlayer));
        if(closePlayersIds.length == 0) return;
    }

    private close(currentId: string, id: string, currentPlayer: Player): boolean{
        if(currentId == id) return false;

        const player = this.players.get(id);
        if(!player) return false;

        return !player.Defend && currentPlayer.distance(player) < this.CLOSE && currentPlayer.verticalDistance(player) < this.VERTICALCLOSE && currentPlayer.direction(player);
    }

    getSnapshot(currentId: string): string{
        const snapshot = new Array();

        for (const [id, player] of this.players){
            if(currentId != id) snapshot.push({ id, data: player.Data });
        }

        return JSON.stringify(snapshot);
    }

    deletePlayer(id: string): void{
        this.players.delete(id);
    }
}