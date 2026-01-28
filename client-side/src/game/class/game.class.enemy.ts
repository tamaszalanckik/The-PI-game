import * as THREE from "three";

export class Enemy{
    private enemyModel: THREE.Object3D;

    constructor(enemyModel: THREE.Object3D){
        this.enemyModel = enemyModel;
    }

    DataSync(position: THREE.Vector3, rotation: THREE.Euler): void{
        this.enemyModel.position.copy(position);
        this.enemyModel.rotation.copy(rotation);
    }

    get EnemyModel(){
        return this.enemyModel;
    }
}