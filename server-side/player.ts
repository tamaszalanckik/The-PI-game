import * as THREE from "three";

export class Player{
    private healthPoint: number;
    private canLoseHp: boolean;
    private dead: boolean;

    private position!: THREE.Vector3;
    private rotation!: THREE.Euler;
    private clip!: Array<string>;
    private attack!: boolean;
    private defend!: boolean;
    private trueAttack!: boolean;

    private serverPosition: boolean;
    private respawning: boolean;

    private PLAYERDMGCOOLDOWN = 2000;

    constructor(){
        this.healthPoint = 10;
        this.canLoseHp = true;
        this.dead = false;
        this.position = new THREE.Vector3();
        this.rotation = new THREE.Euler();
        this.serverPosition = true;
        this.respawning = false;
    }

    reset(): void{
        this.healthPoint = 10;
        this.canLoseHp = true;
        this.serverPosition = true;
        this.dead = false;
    }

    saveData(data: IData): void{
        const position = data.position;
        const rotation = data.rotation;
        const clip = data.clip;
        const attack = data.attack;
        const defend = data.defend;
        const trueAttack = data.trueAttack;

        this.position.copy(position);
        this.rotation.copy(rotation);
        this.clip = clip;
        this.attack = attack;
        this.defend = defend;
        this.trueAttack = trueAttack;
    }

    corner(localX: number, localZ: number): THREE.Vector2{
        const cos = Math.cos(this.rotation.y);
        const sin = Math.sin(this.rotation.y);

        const worldX = this.position.x + localX * cos + localZ * sin;
        const worldZ = this.position.z + localX * sin + localZ * cos;

        return new THREE.Vector2(worldX, worldZ);
    }

    similarHeight(player: Player, HEIGHT: number): boolean{
        return Math.abs(player.position.y - this.position.y) <= HEIGHT;
    }

    inside(c1: THREE.Vector2, c2: THREE.Vector2, c3: THREE.Vector2, c4: THREE.Vector2): boolean{
        const p = new THREE.Vector2(this.position.x, this.position.z);

        const minX = Math.min(c1.x, c2.x, c3.x, c4.x);
        const maxX = Math.max(c1.x, c2.x, c3.x, c4.x);
        const minY = Math.min(c1.y, c2.y, c3.y, c4.y);
        const maxY = Math.max(c1.y, c2.y, c3.y, c4.y);

        return (p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY);
    }

    takeDamage(): void{
        if(!this.canLoseHp || this.dead) return;
        this.healthPoint -= 5;
        
        this.canLoseHp = false;
        if(this.healthPoint <= 0) {
            this.dead = true;
            return;
        }
        setTimeout(() => this.canLoseHp = true, this.PLAYERDMGCOOLDOWN);
    }

    get Data(){
        return {
            position: this.position,
            rotation: this.rotation,
            clip: this.clip,
            attack: this.attack,
            healthPoint: this.healthPoint,
            alive: !this.dead
        }
    }

    set ServerPosition(bool: boolean){
        this.serverPosition = bool;
    }

    get ServerPosition(){
        return this.serverPosition;
    }

    get Attack(){
        return this.attack;
    }

    get Defend(){
        return this.defend;
    }

    get Dead(){
        return this.dead;
    }

    get Respawning(){
        return this.respawning;
    }

    set Respawning(bool: boolean){
        this.respawning = bool;
    }

    get TrueAttack(){
        return this.trueAttack;
    }
}

export interface IData{
    position: THREE.Vector3;
    rotation: THREE.Euler;
    clip: Array<string>;
    attack: boolean;
    defend: boolean;
    trueAttack: boolean;
}