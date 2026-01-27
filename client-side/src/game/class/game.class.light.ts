import * as THREE from "three";

export class Light{
    private light: THREE.HemisphereLight;

    constructor(){
        this.light = new THREE.HemisphereLight(0xffffff, 0xffffff, 2);
    }

    get Light(){
        return this.light;
    }
}