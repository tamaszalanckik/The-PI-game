import * as THREE from "three";
import { GameScene } from "./game.class.scene";
import { IRender } from "./game.class.scene";
import { Listener } from "./game.class.listener";
import { Collider } from "./game.class.collider";
import { Player } from "./game.class.player";
import { MultiPlayer } from "./game.class.multiplayer";

export class Render {
    private canvas: HTMLCanvasElement;
    private clock: THREE.Clock;
    private renderer: THREE.WebGLRenderer;
    private scene: GameScene;
    private render: IRender;
    private mixers: Array<THREE.AnimationMixer>;
    private listener!: Listener;
    private collider!: Collider;
    private socket!: MultiPlayer;

    private resizeEvent = this.resize.bind(this);

    constructor(canvas: HTMLCanvasElement){
        this.canvas = canvas;
        this.clock = new THREE.Clock;

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);

        this.scene = new GameScene(canvas);
        this.render = this.scene.Render;

        this.mixers = new Array();
        
        this.resize();
        window.addEventListener("resize", this.resizeEvent);
    }
    
    async start(): Promise<Player>{
        const object = await this.scene.init();

        this.collider = new Collider(object.player);
        this.collider.setCollision(object.map.GLTFscene);

        this.listener = new Listener(object.player, this.collider, this.canvas);
        this.mixers.push(object.player.Animation.Mixer);

        this.socket = new MultiPlayer(this.listener, this.scene);
        await this.socket.create();

        return object.player;
    }
    
    setAnimate(): void{
        this.renderer.setAnimationLoop(this.animate.bind(this));
    }

    private resize(): void{
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.renderer.setSize(width, height);
        this.render.camera.aspect = width / height;
        this.render.camera.updateProjectionMatrix();
    }

    private animate(): void{
        const delta = this.clock.getDelta();
        this.listener.playerMove(delta);
        this.mixers.forEach(mixer => mixer.update(delta));
        this.socket.sync(delta, this.mixers);

        this.renderer.render(this.render.scene, this.render.camera);
    }

    dispose(): void{
        this.renderer.dispose();
        this.listener.dispose();
        this.socket.dispose();
        window.removeEventListener("resize", this.resizeEvent);
    }
}