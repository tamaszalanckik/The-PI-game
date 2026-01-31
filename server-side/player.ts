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

    get Data(){
        return JSON.stringify({
            position: this.position,
            rotation: this.rotation
        });
    }
}