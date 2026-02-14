import * as THREE from "three";

export class Base{
    private readonly POSITIONS: Array<THREE.Vector3> = [
        new THREE.Vector3(-9.86241, -9.27824, 7.27026),
        new THREE.Vector3(-36.9548, -9.27824, 33.8058),
        new THREE.Vector3(-35.7762, 20.6534, 23.2133),
        new THREE.Vector3(1.21785, 20.6534, -52.5015),
        new THREE.Vector3(20.4048, -20.9182, 0.456075),
        new THREE.Vector3(3.1319, -22.2734, -66.1162),
        new THREE.Vector3(51.073, -11.8613, 4.03749),
        new THREE.Vector3(30.2837, 4.2491, -20.92673),
        new THREE.Vector3(36.4046, 12.8341, 75.56),
        new THREE.Vector3(-10.936, -13.8011, 78.3399),
        new THREE.Vector3(-45.6276, 12.0328, 75.1614),
        new THREE.Vector3(-25.0262, 11.131, 0.894103),
        new THREE.Vector3(-18.4501, 7.5802, -78.977),
        new THREE.Vector3(-32.9413, -8.73988, -21.4183),
        new THREE.Vector3(44.7855, -21.9565, 40.1373),
        new THREE.Vector3(2.76, 20.1758, -18.575),
        new THREE.Vector3(0, 0, 0)
    ]

    private arrayLength: number;

    constructor(){
        this.arrayLength = this.POSITIONS.length;
    }

    random(): THREE.Vector3{
        const randomNumber = Math.floor(Math.random() * this.arrayLength);
        return this.POSITIONS[randomNumber];
    }
}