import * as THREE from "three";

export class Player{
    private healthPoint: number;

    private positon!: THREE.Vector3;
    private rotation!: THREE.Euler;

    constructor(){
        this.healthPoint = 10;
    }

    saveData(data: string): void{
        const parsed = JSON.parse(data);
        const position = parsed.position;
        const rotation = parsed.rotation;

        this.positon.copy(position);
        this.rotation.copy(rotation);
    }

    get Data(){
        return JSON.stringify({
            positon: this.positon,
            rotation: this.rotation
        });
    }
}