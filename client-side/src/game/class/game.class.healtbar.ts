import * as THREE from "three";

export class HealthBar{
    private healthPoint: number;
    private canvas: HTMLCanvasElement;
    private ctx!: CanvasRenderingContext2D;
    private texture!: THREE.CanvasTexture;
    private textured!: boolean;

    private readonly MAXHEALTHPOINT = 10;

    constructor(healthPoint: number, object: THREE.Object3D | null){
        this.healthPoint = healthPoint;
        if(object){
            this.canvas = document.createElement("canvas");
            this.canvas.width = 128;
            this.canvas.height = 16;

            const ctx = this.canvas.getContext("2d");
            if(!ctx) return;
            this.ctx = ctx;

            this.texture = new THREE.CanvasTexture(this.canvas);
    
            const spriteMaterial = new THREE.SpriteMaterial({ map: this.texture });
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.scale.set(1, 0.1, 1);
            sprite.position.set(0, 1.2, 0);
            object.add(sprite);

            this.textured = true;
        }
        else {
            this.canvas = document.getElementById("health-bar") as HTMLCanvasElement;

            const ctx = this.canvas.getContext("2d");
            if(!ctx) return;
            this.ctx = ctx;

            this.textured = false;
        }

        this.update(healthPoint);
    }

    update(healthPoint: number){
        this.healthPoint = healthPoint;
        const percentage = this.HealthPoint / this.MAXHEALTHPOINT;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = "#FF0000";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = "#00FF00";
        this.ctx.fillRect(0, 0, this.canvas.width * percentage, this.canvas.height);

        if(this.textured) this.texture.needsUpdate = true;
    }

    get HealthPoint(){
        return this.healthPoint;
    }
}