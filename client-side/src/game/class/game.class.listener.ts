import { Collider } from "./game.class.collider";
import { Player } from "./game.class.player";

export class Listener{
    private player: Player;
    private collider: Collider;
    private canvas: HTMLCanvasElement;

    private keys = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        run: false,
        jump: false,
        attack: false,
        defend: false
    }

    private readonly onClickEvent = this.onClick.bind(this);
    private readonly onMouseMoveEvent = this.onMouseMove.bind(this);
    private readonly onMouseUpEvent = this.onMouseUp.bind(this);
    private readonly onMouseDownEvent = this.onMouseDown.bind(this);
    private readonly onKeyUpEvent = this.onKeyUp.bind(this);
    private readonly onKeyDownEvent = this.onKeyDown.bind(this);

    private events = { jumping: { timer: undefined, value: false}, attacking: { timer: undefined, value: false} };

    constructor(player: Player, collider: Collider, canvas: HTMLCanvasElement){
        this.player = player;
        this.collider = collider;
        this.canvas = canvas;
        
        window.addEventListener("click", this.onClickEvent);
        this.canvas.addEventListener("mousemove", this.onMouseMoveEvent);
        this.canvas.addEventListener("mouseup", this.onMouseUpEvent);
        this.canvas.addEventListener("mousedown", this.onMouseDownEvent);
        window.addEventListener("keyup", this.onKeyUpEvent);
        window.addEventListener("keydown", this.onKeyDownEvent);
    }

    private onClick(e: MouseEvent){
        if(!(e.target instanceof HTMLCanvasElement) && !((e.target as HTMLElement).classList.contains("play"))) return;

        if(this.player.Control.isLocked) return;

        this.player.Control.lock();
    }

    private onMouseMove(e: MouseEvent): void{
        if(!this.player.Control.isLocked) return;

        this.player.rotate(e);
    }
    
    private onMouseUp(e: MouseEvent): void{
        if(!this.player.Control.isLocked) return;

        if(e.button == 0) this.keys.attack = false;
        if(e.button == 2) this.keys.defend = false;
    }

    private onMouseDown(e: MouseEvent): void{
        if(!this.player.Control.isLocked) return;
        
        if(e.button == 0) this.keys.attack = true;
        if(e.button == 2) this.keys.defend = true;
    }

    private onKeyUp(e: KeyboardEvent): void{
        if(!this.player.Control.isLocked) return;

        if(e.code == "KeyW") this.keys.forward = false;
        if(e.code == "KeyS") this.keys.backward = false;
        if(e.code == "KeyA") this.keys.left = false;
        if(e.code == "KeyD") this.keys.right = false;
        if(e.code == "ShiftLeft") this.keys.run = false;
        if(e.code == "Space") this.keys.jump = false;
    }
    
    private onKeyDown(e: KeyboardEvent): void{
        if(!this.player.Control.isLocked) return;
        
        if(e.code == "KeyW") this.keys.forward = true;
        if(e.code == "KeyS") this.keys.backward = true;
        if(e.code == "KeyA") this.keys.left = true;
        if(e.code == "KeyD") this.keys.right = true;
        if(e.code == "ShiftLeft") this.keys.run = true;
        if(e.code == "Space") this.keys.jump = true;
    }

    playerMove(delta: number): void{
        if(this.player.Dead) return;
        
        this.collider.setMove(this.keys, this.events, delta);
        
        this.player.animate(this.keys, this.events, delta);
    }

    dispose(): void{
        window.removeEventListener("click", this.onClickEvent);
        this.canvas.removeEventListener("mousemove", this.onMouseMoveEvent);
        this.canvas.removeEventListener("mouseup", this.onMouseUpEvent);
        this.canvas.removeEventListener("mousedown", this.onMouseDownEvent);
        window.removeEventListener("keyup", this.onKeyUpEvent);
        window.removeEventListener("keydown", this.onKeyDownEvent);
    }

    get PlayerData(){
        return {
            position: this.player.Position,
            rotation: this.player.Rotation,
            clip: this.player.Clip,
            attack: this.events.attacking.value,
            defend: this.keys.defend,
            trueAttack: this.player.TrueAttack,
            pitch: this.player.Pitch
        }
    }
}

export interface IOption{
    side: number;
    direction: number;
    speed: number;
}

export interface IKeys{
    forward: boolean;
    backward: boolean;
    left: boolean;
    right: boolean;
    run: boolean;
    jump: boolean;
    attack: boolean;
    defend: boolean;
}

export interface IEvents{
    jumping: Event;
    attacking: Event;
}

type Event = { timer?: number | undefined, value: boolean}