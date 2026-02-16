import * as THREE from "three";
import { Player } from "./game.class.player";
import { IOption } from "./game.class.listener";
import { IKeys, IEvents } from "./game.class.listener";

export class Collider{
    private player: Player;
    private raycaster: THREE.Raycaster;
    private collisionMeshes: Array<THREE.Mesh>;

    constructor(player: Player){
        this.player = player;
        this.raycaster = new THREE.Raycaster();
        this.collisionMeshes = new Array();
    }

    setMove(keys: IKeys, events: IEvents, delta: number): void{
        const vector = new THREE.Vector3();

        this.nonVertical(keys, vector);

        this.vertical(keys, events, delta, vector);

        this.player.move(vector);
    }
    
    private vertical(keys: IKeys, events: IEvents, delta: number, vector: THREE.Vector3){
        if(this.canMoveVertical({ value: -1 }) && !events.jumping.value){
            const tempVector = this.player.getVerticalMove({ value: -1});
            vector.sub(tempVector);
        }
        else if(keys.jump && !events.jumping.value){
            events.jumping.value = true;
            events.jumping.timer = 0;
        }

        if(events.jumping.value){
            if(events.jumping.timer == undefined) return;

            events.jumping.timer += delta;
            if(events.jumping.timer >= 2.5){
                events.jumping.value = false;
                events.jumping.timer = undefined;
            }
        }

        if(events.jumping.value && this.canMoveVertical({ value: 1 })){
            const tempVector = this.player.getVerticalMove({ value: 1});
            vector.sub(tempVector);
        }
        else if(events.jumping.value){
            events.jumping.value = false;
            events.jumping.timer = undefined;
        }
    }

    private nonVertical(keys: IKeys, vector: THREE.Vector3){
        if(keys.forward && keys.run && !keys.backward && this.canMove({side: 0, direction: 1, speed: 3.14})){
            const tempVector = this.player.getMove({side: 0, direction: 1, speed: 3.14});
            vector.add(tempVector);
        }
        else if(keys.forward && !keys.backward && this.canMove({side: 0, direction: 1, speed: 1})){
            const tempVector = this.player.getMove({side: 0, direction: 1, speed: 1});
            vector.add(tempVector);
        }

        if(keys.backward && !keys.forward && this.canMove({side: 0, direction: -1, speed: 1})){
            const tempVector = this.player.getMove({side: 0, direction: -1, speed: 1});
            vector.add(tempVector);
        }
        if(keys.left && !keys.right && this.canMove({side: Math.PI / 2, direction: 1, speed: 1})){
            const tempVector = this.player.getMove({side: Math.PI / 2, direction: 1, speed: 1});
            vector.add(tempVector);
        }
        if(keys.right && !keys.left && this.canMove({side: Math.PI / 2, direction: -1, speed: 1})){
            const tempVector = this.player.getMove({side: Math.PI / 2, direction: -1, speed: 1});
            vector.add(tempVector);
        }
    }

    setCollision(scene: THREE.Object3D): void{
        scene.traverse(object => {
            if ((object as THREE.Mesh).isMesh) {
                const mesh = object as THREE.Mesh;

                mesh.geometry.computeBoundingBox();
                mesh.geometry.computeBoundingSphere();

                mesh.updateMatrixWorld(true);

                this.collisionMeshes.push(mesh);
            }
        });

        scene.updateMatrixWorld(true);
    }

    private canMove(options: IOption): boolean{
        const origin = new THREE.Vector3();
        this.player.GLTFscene.getWorldPosition(origin);

        this.raycaster.far = this.player.Speed * options.speed * 5;

        const directionOffsets = [-Math.PI / 2, 0, Math.PI / 2];

        const HEIGHT_START = 0.05;
        const HEIGHT_END = 1.0;
        const HEIGHT_STEP = 0.15;

        for(let y = HEIGHT_START; y <= HEIGHT_END; y += HEIGHT_STEP){
            const rayOrigin = origin.clone();
            rayOrigin.y += y;

            for(const offset of directionOffsets){
                const direction = new THREE.Vector3(
                    -Math.sin((this.player.Yaw + options.side + offset) * options.direction),
                    0,
                    -Math.cos((this.player.Yaw + options.side + offset) * options.direction)
                ).normalize();

                this.raycaster.set(rayOrigin, direction);

                const hits = this.raycaster.intersectObjects(this.collisionMeshes, false);
                if(hits.length > 0) return false;
            }
        }

        return true;
    }

    private canMoveVertical(direction: { value: number }): boolean{
        const origin = new THREE.Vector3();
        this.player.GLTFscene.getWorldPosition(origin);

        origin.y += 0.2;

        this.raycaster.set(origin, new THREE.Vector3(0, direction.value, 0));
        this.raycaster.far = 0.8;

        const hits = this.raycaster.intersectObjects(this.collisionMeshes, false);

        return hits.length == 0;
    }
}