import { GLTFLoader, GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export class Asset{
    protected GLTF!: GLTF;
    private filename: string;

    constructor(filename: string){
        this.filename = filename;
    }

    async create(): Promise<void> {
        const loader = new GLTFLoader();
        this.GLTF = await loader.loadAsync(this.filename + ".glb");
    }

    get GLTFscene(){
        return this.GLTF.scene;
    }
}