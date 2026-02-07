import * as THREE from "three";
import { Asset } from "./game.class.asset";

export class Character extends Asset{
    private headBones!: Array<THREE.Object3D>;
    private actionBones!: Array<THREE.Object3D>;
    private animation: Animation;

    constructor(assetName: string, animation: Animation){
        super(assetName);
        this.animation = animation;
    }

    override async create(): Promise<void> {
        await super.create();
        this.getBones();
    }

    private getBones(): void{
        this.GLTF.scene.traverse(object => {
            if(object.isObject3D && (object.name == "neck" || object.name == "head")){
                this.headBones.push(object);
            }

            if(object.isObject3D && (object.name == "sword" || (object.name.includes("R") && ((object.name.includes("forearm") || object.name.includes("arm") || object.name.includes("hand") || object.name.includes("palm") || object.name.includes("f_")))))){
                this.actionBones.push(object);
            }

            object.frustumCulled = false;
        });
    }
}