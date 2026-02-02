import * as THREE from "three";

export class Player{
    private healthPoint: number;

    private position!: THREE.Vector3;
    private rotation!: THREE.Euler;
    private attack!: boolean;
    private defend!: boolean;

    constructor(){
        this.healthPoint = 10;
        this.position = new THREE.Vector3();
        this.rotation = new THREE.Euler();
    }

    saveData(data: string): void{
        const parsed = JSON.parse(data);
        const position = parsed.position;
        const rotation = parsed.rotation;
        const attack = parsed.attack;
        const defend = parsed.defend;

        this.position.copy(position);
        this.rotation.copy(rotation);
        this.attack = attack;
        this.defend = defend;
    }

    distance(player: Player): number{
        return Math.sqrt(Math.pow(player.position.x - this.position.x, 2) + Math.pow(player.position.z - this.position.z, 2));
    }

    verticalDistance(player: Player): number{
        return Math.abs(player.position.y - this.position.y);
    }

    direction(player: Player): boolean{
        const side = Math.sqrt(this.distance(player) / 2);

        const direction = Math.atan(side) * (180 / Math.PI);

        return direction == this.rotation.y;
    }

    get Data(){
        return JSON.stringify({
            position: this.position,
            rotation: this.rotation
        });
    }

    get Attack(){
        return this.attack;
    }

    get Defend(){
        return this.defend;
    }
}