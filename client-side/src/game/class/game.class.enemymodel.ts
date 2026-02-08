import { Asset } from "./game.class.asset";

export class EnemyModel extends Asset{
    constructor(){
        super("enemy");
    }

    get GLTFObject(){
        return this.GLTF;
    }
}