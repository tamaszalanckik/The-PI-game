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

    saveData(data: IData): void{
        const position = data.position;
        const rotation = data.rotation;
        const attack = data.attack;
        const defend = data.defend;

        this.position.copy(position);
        this.rotation.copy(rotation);
        this.attack = attack;
        this.defend = defend;
    }

    get Data(){
        return {
            position: this.position,
            rotation: this.rotation
        }
    }

    get Attack(){
        return this.attack;
    }

    get Defend(){
        return this.defend;
    }
}

export interface IData{
    position: THREE.Vector3;
    rotation: THREE.Euler;
    attack: boolean;
    defend: boolean;
}

export type Data = { position: THREE.Vector3; rotation: THREE.Euler; }