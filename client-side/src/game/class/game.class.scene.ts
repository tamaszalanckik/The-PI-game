import * as THREE from "three";
import { Player } from "./game.class.player";
import { Light } from "./game.class.light";
import { Map } from "./game.class.map";

export class GameScene {
    private scene: THREE.Scene;
    private player: Player;
    private map: Map;
    private light: Light;

    constructor(canvas: HTMLCanvasElement){
        this.scene = new THREE.Scene();
        this.player = new Player(canvas);
        this.map = new Map();
        this.light = new Light();
    }
    
    async init(): Promise<{ player: Player, map: Map }>{
        await this.player.create();
        await this.map.create();

        this.setScene();

        return { player: this.player, map: this.map };
    }

    setScene(): void{
        this.scene.add(this.player.GLTFscene);
        this.scene.add(this.player.Control.object);

        this.scene.add(this.light.Light);

        this.scene.add(this.map.GLTFscene);
    }

    add(model: THREE.Object3D | undefined): void{
        console.log(model)
        if(!model) return;
        this.scene.add(model);
    }

    remove(model: THREE.Object3D | undefined): void{
        if(!model) return;
        this.scene.remove(model);
    }

    get Render(){
        return {
            scene: this.scene,
            camera: this.player.Camera
        }
    }
}

export interface IRender{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
}