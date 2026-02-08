import * as THREE from "three";
import { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export class Animation{
    private GLTF: GLTF;
    private mixer: THREE.AnimationMixer;
    private currentActions!: Array<THREE.AnimationAction>;
    private actionBones: Array<THREE.Object3D>;
    private actionCache: Map<string, THREE.AnimationAction>

    constructor(GLTF: GLTF, model: THREE.Object3D, actionBones: Array<THREE.Object3D>){
        this.GLTF = GLTF;
        this.actionBones = actionBones.slice();
        this.mixer = new THREE.AnimationMixer(model);
        this.actionCache = new Map();

        this.setAnimation(["main_idle"]);
    }

    setAnimation(animationNames: Array<string>): void{
        const nextActions = new Array();
        animationNames.forEach(animationName => {
            const action = this.getUniversalAction(animationName);
            if(action) nextActions.push(action);
        });

        if(nextActions.length == 0 || this.sameContent(nextActions)) return;
        if(this.currentActions) this.removeAnimation(nextActions);

        this.animation(nextActions);

        this.currentActions = nextActions.slice();
    }

    private removeAnimation(nextActions: Array<THREE.AnimationAction>): void{
        this.currentActions.forEach(action => {
            if(!nextActions.includes(action)) action.fadeOut(0.05);
        });
    }

    private animation(nextActions: Array<THREE.AnimationAction>): void{
        nextActions.forEach(action => {
            if(action.isRunning()) return;

            const weight = action.getClip().name == "main_defend" ? 10 : 1;
            
            action
                .reset()
                .setEffectiveWeight(weight)
                .fadeIn(0.05)
                .play();
        });
    }

    private sameContent(nextActions: Array<THREE.AnimationAction>): boolean{
        return this.currentActions && this.currentActions.length == nextActions.length && this.currentActions.every((action, index) => action == nextActions[index]);
    }

    private getClip(animationName: string){
        return this.GLTF.animations.find(a => a.name == animationName)
    }

    private getUniversalAction(animationName: string): THREE.AnimationAction | void{
        if(this.actionCache.has(animationName)){
            return this.actionCache.get(animationName);
        }

        const action = animationName == "main_defend" ? this.getmodifiedAction(animationName) : this.getAction(animationName);

        if(!action) return;

        this.actionCache.set(animationName, action);

        return action;
    }

    private getAction(animationName: string): THREE.AnimationAction | void{
        const clip = this.getClip(animationName);
        if(!clip) return;
        return this.mixer.clipAction(clip);
    }

    private getmodifiedAction(animationName: string): THREE.AnimationAction | void{
        const clip = this.getClip(animationName);

        if(!clip) return;

        const tracks = clip?.tracks.filter(track =>
            this.actionBones.some(bone =>
                track.name.startsWith(bone.name + ".")
            )
        );
        
        const animation = new THREE.AnimationClip(
            clip?.name,
            clip?.duration,
            tracks
        );

        const action = this.mixer.clipAction(animation);

        if(!action) return;

        this.actionCache.set(animationName, action);

        return action;
    }

    attackAnimation(animationName: string): void{
        const action = this.getmodifiedAction(animationName);

        action?.setLoop(THREE.LoopOnce, 1)
            .setEffectiveWeight(10)
            .reset()
            .fadeIn(0.2)
            .play();
    }

    get Mixer(){
        return this.mixer;
    }
}