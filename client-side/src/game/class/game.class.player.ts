import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { IKeys, IOption, IEvents } from "./game.class.listener";
import { Asset } from "./game.class.asset";
import { Animation } from "./game.class.animation";

export class Player extends Asset {
    private camera: THREE.PerspectiveCamera;
    private control: PointerLockControls;
    private animation!: Animation;
    private actionBones!: Array<THREE.Object3D>;

    private readonly DIRECTIONCLIPS = {
        forward: "main_walk_forward",
        backward: "main_walk_backward",
        left: "main_walk_left",
        right: "main_walk_right"
    }
    private readonly OPPOSINGPAIRS = [
        ["main_walk_forward", "main_walk_backward"],
        ["main_walk_right", "main_walk_left"]
    ];

    private readonly SENSIVITY = 0.002;
    private readonly BODYLEVEL = -0.1;
    private readonly EYELEVEL = 0.87;
    private readonly SPEED = 0.05;
    private readonly TRUEATTACKTIMER = 240;
    private readonly VERTICALSPEED = 1.3;

    private yaw = 0;
    private pitch = 0;
    private clip = ["main_idle"];
    private trueAttack = false;

    private dead: boolean;

    constructor(canvas: HTMLCanvasElement){
        super("player");

        this.camera = new THREE.PerspectiveCamera(90, window.innerWidth / window.innerHeight, 0.05, 200);
        this.control = new PointerLockControls(this.camera, canvas);

        this.actionBones = new Array();

        this.dead = false;
    }

    override async create(): Promise<void> {
        await super.create();
        this.getBones();
        this.animation = new Animation(this.GLTF, this.GLTFscene, this.actionBones);
        this.setCamera();
    }

    private getBones(): void{
        this.GLTF.scene.traverse(object => {
            if(object.isObject3D && (object.name == "sword" || (object.name.includes("R") && ((object.name.includes("forearm") || object.name.includes("arm") || object.name.includes("hand") || object.name.includes("palm") || object.name.includes("f_")))))){
                this.actionBones.push(object);
            }

            object.frustumCulled = false;
        });
    }

    private setCamera(): void{
        this.GLTF.scene.add(this.control.object);
    }

    rotate(e: MouseEvent): void{
        if(this.dead) return;

        this.yaw -= e.movementX * this.SENSIVITY;
        this.pitch -= e.movementY * this.SENSIVITY;
        this.GLTF.scene.rotation.y = this.yaw;

        this.camera.position.x = this.GLTF.scene.position.x + Math.sin(this.yaw) * this.BODYLEVEL;
        this.camera.position.z = this.GLTF.scene.position.z + Math.cos(this.yaw) * this.BODYLEVEL;
    }

    
    move(vector: THREE.Vector3): void{
        this.GLTF.scene.position.x -= vector.x;
        this.GLTF.scene.position.y -= vector.y;
        this.GLTF.scene.position.z -= vector.z;
        
        this.camera.position.x -= vector.x;
        this.camera.position.y -= vector.y;
        this.camera.position.z -= vector.z;
    }

    getMove(options: IOption): THREE.Vector3{
        const dx = Math.sin(this.yaw + options.side) * this.SPEED * options.direction * options.speed;
        const dz = Math.cos(this.yaw + options.side) * this.SPEED * options.direction * options.speed;

        return new THREE.Vector3(dx, 0, dz);
    }

    getVerticalMove(direction: { value: number }): THREE.Vector3{
        return new THREE.Vector3(0, this.SPEED * direction.value * this.VERTICALSPEED, 0);
    }

    animate(keys: IKeys, events: IEvents, delta: number): void{
        const nextClips = new Array();

        for(const direction in this.DIRECTIONCLIPS){
            const key = direction as keyof typeof this.DIRECTIONCLIPS;
            if(keys[key]) nextClips.push(this.DIRECTIONCLIPS[key]);
        }

        for(const [a, b] of this.OPPOSINGPAIRS){
            if(nextClips.includes(a) && nextClips.includes(b)){
                nextClips.splice(nextClips.indexOf(a), 1);
                nextClips.splice(nextClips.indexOf(b), 1);
            }
        }

        if(nextClips.length == 0){
            nextClips.push("main_idle");
        }

        if(keys.defend && !events.attacking.value){
            nextClips.push("main_defend");
        }

        this.applyClips(nextClips);

        if(keys.attack && !events.attacking.value && !keys.defend){
            this.trueAttack = true;
            setInterval(() => this.trueAttack = false, this.TRUEATTACKTIMER);

            events.attacking.value = true;
            events.attacking.timer = 0;

            this.animation.attackAnimation("main_attack");
        }

        if(events.attacking.value){
            if(events.attacking.timer == undefined) return;

            events.attacking.timer += delta;
            if(events.attacking.timer >= 1){
                events.attacking.value = false;
                events.attacking.timer = undefined;
            }
        }

        if(events.attacking.timer && delta - events.attacking.timer >= 1){
            events.attacking.value = false;
            events.attacking.timer = undefined;
        }
    }

    private sameClip(nextClips: Array<string>): boolean{
        return this.clip.length == nextClips.length && this.clip.every(c => nextClips.includes(c));
    }

    private applyClips(nextClips: Array<string>): void{
        if(this.sameClip(nextClips)) return;

        this.clip = nextClips.slice();
        this.animation.setAnimation(this.clip);
    }

    setBasePosition(position: THREE.Vector3): void{
        this.GLTF.scene.position.copy(position);
        
        this.camera.position.set(position.x, position.y + this.EYELEVEL, position.z + this.BODYLEVEL);

        this.control.pointerSpeed = 1;
        this.dead = false;
    }

    setDead(): void{
        this.dead = true;
        this.control.pointerSpeed = 0;
        this.applyClips(["main_dead"]);
    }

    get Camera(){
        return this.camera;
    }

    get Control(){
        return this.control;
    }

    get Animation(){
        return this.animation;
    }

    get Yaw(){
        return this.yaw;
    }

    get Speed(){
        return this.SPEED;
    }

    get Position(){
        return this.GLTFscene.position;
    }

    get Rotation(){
        return this.GLTFscene.rotation;
    }

    get Clip(){
        return this.clip.slice();
    }

    get Dead(){
        return this.dead;
    }

    get TrueAttack(){
        return this.trueAttack;
    }

    get Pitch(){
        return this.pitch;
    }
}