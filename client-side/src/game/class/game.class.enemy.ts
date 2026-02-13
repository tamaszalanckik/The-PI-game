import * as THREE from "three";
import { Animation } from "./game.class.animation";
import { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export class Enemy{
    private GLTF: GLTF;
    private enemyModel: THREE.Object3D;
    private headBones!: Array<THREE.Object3D>;
    private actionBones!: Array<THREE.Object3D>;
    private animation!: Animation;

    private attacking: boolean;
    private clip = ["main_idle"];

    private readonly ATTACKDURATION = 1000;

    private alive: boolean;

    constructor(GLTF: GLTF, enemyModel: THREE.Object3D){
        this.GLTF = GLTF;
        this.enemyModel = enemyModel;

        this.headBones = new Array();
        this.actionBones = new Array();

        this.attacking = false;
        this.alive = true;
    }

    create(): void{
        this.getBones();
        this.animation = new Animation(this.GLTF, this.enemyModel, this.actionBones);
    }

    getBones(): void{
        this.enemyModel.traverse(object => {
            if(object.isObject3D && (object.name == "neck" || object.name == "head")){
                this.headBones.push(object);
            }

            if(object.isObject3D && (object.name == "sword" || (object.name.includes("R") && ((object.name.includes("forearm") || object.name.includes("arm") || object.name.includes("hand") || object.name.includes("palm") || object.name.includes("f_")))))){
                this.actionBones.push(object);
            }

            object.frustumCulled = false;
        });
    }

    dataSync(position: THREE.Vector3, rotation: THREE.Euler, clip: Array<string>, attack: boolean, pitch: number): void{
        this.enemyModel.position.copy(position);
        this.enemyModel.rotation.copy(rotation);

        if(clip == undefined) return;
        this.applyClips(clip);
        
        if(attack && !this.attacking && this.alive){
            this.animation.attackAnimation("main_attack");
            this.attacking = true;
            setTimeout(() => this.attacking = false, this.ATTACKDURATION);
        }

        this.headBones.forEach(bone => {
            bone.rotation.x = pitch;
        });
    }

    private sameClip(nextClips: Array<string>): boolean{
        return this.clip.length == nextClips.length && this.clip.every(c => nextClips.includes(c));
    }

    private applyClips(nextClips: Array<string>): void{
        if(!this.alive) nextClips = ["main_dead"];
        if(this.sameClip(nextClips)) return;

        this.clip = nextClips.slice();
        this.animation.setAnimation(this.clip);
    }

    get EnemyModel(){
        return this.enemyModel;
    }

    get Animation(){
        return this.animation;
    }

    set Alive(bool: boolean){
        this.alive = bool;
    }
}