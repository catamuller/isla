import * as THREE from 'three';
import { getHollowCylinder } from './geometry';

export function createBase() {
    const boxGeometry = new THREE.BoxGeometry(10, 10, 10);
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0xcccccc,
    });
    const barrelGeometry = new THREE.CylinderGeometry(5, 5, 10, 32);
    const barrelMaterial = new THREE.MeshStandardMaterial({
        color: 0xD1C6B4, //0xfffbeb,
        roughness: 0.1
    });

    const textureLoader = new THREE.TextureLoader();
    const roadTexture = textureLoader.load('src/textures/road.jpg');
    const towerTexture = textureLoader.load('src/textures/tower.jpg')
    roadTexture.center.set(0.5, 0.5);
    roadTexture.rotation = Math.PI / 2;
    const roadMaterial = new THREE.MeshStandardMaterial({
        map: roadTexture
    });
    const towerMaterial = new THREE.MeshStandardMaterial({
        map: towerTexture
    });

    const materials = [
        baseMaterial, // right
        baseMaterial, // left
        roadMaterial,  // top
        baseMaterial, // bottom
        baseMaterial, // front
        baseMaterial  // back
    ];

    const baseGroup = new THREE.Group();
    const baseStuffGroup = new THREE.Group();
    baseStuffGroup.name = "base";
    const base1 = new THREE.Mesh(boxGeometry, materials);
    const base2 = new THREE.Mesh(boxGeometry, baseMaterial);

    base1.scale.set(2, 3, 12);
    base1.translateY(1)
    base2.scale.set(4, 3, 10);
    baseStuffGroup.add(base2);
    baseStuffGroup.translateX(-29);

    //cilinders
    const barrelGroup = new THREE.Group();
    const barrel1 = new THREE.Mesh(barrelGeometry, barrelMaterial);
    const barrel2 = new THREE.Mesh(barrelGeometry, barrelMaterial);
    const barrel3 = new THREE.Mesh(barrelGeometry, barrelMaterial)
    barrel1.translateX(-7.5)
    barrel1.translateY(15);
    barrel1.translateZ(40);
    barrel1.scale.set(1, 1.5, 1);
    barrel1.rotation.set(0, 0, Math.PI/2);
    barrel1.translate
    barrel1.add(barrel2);
    barrel2.translateZ(-11);
    barrel2.add(barrel3);
    barrel3.translateZ(-11);
    barrelGroup.add(barrel1);
    baseStuffGroup.add(barrelGroup);

    //cilindors huecos
    const hollowCylinderGeometry = getHollowCylinder();
    const hollowBarrel = new THREE.Mesh(hollowCylinderGeometry, barrelMaterial);
    const hollowBarrel2 = new THREE.Mesh(hollowCylinderGeometry, barrelMaterial);
    hollowBarrel.add(hollowBarrel2);
    hollowBarrel.scale.set(8, 8, 20);
    hollowBarrel.translateY(15);
    hollowBarrel.translateX(-15);
    hollowBarrel.rotation.y = Math.PI/2
    hollowBarrel2.translateX(11/5);
    baseStuffGroup.add(hollowBarrel);

    // torre
    // https://stackoverflow.com/questions/49481332/how-to-create-3d-trapezoid-in-three-js
    const trapezoidGeometry = new THREE.CylinderGeometry( 1.3 / Math.sqrt( 2 ), 1 / Math.sqrt( 2 ), 1, 4, 1 );
    const towerTopMaterial = new THREE.MeshStandardMaterial({
        color: 0xaaaaaa
    });

    const towerGroup = new THREE.Group()
    towerGroup.name = "tower";
    const towerBase = new THREE.Mesh(boxGeometry, barrelMaterial);
    const towerMiddle = new THREE.Mesh(boxGeometry, towerMaterial);
    const towerTop = new THREE.Mesh(trapezoidGeometry, towerTopMaterial)
    towerGroup.translateX(-10);
    towerGroup.translateY(20);
    towerGroup.translateZ(-40);
    towerMiddle.translateY(10);
    towerMiddle.scale.set(0.7, 2, 0.7);
    towerTop.translateY(20);
    towerTop.rotation.y = Math.PI/4
    towerTop.scale.set(9, 3, 9);
    towerGroup.add(towerBase);
    towerGroup.add(towerMiddle);
    towerGroup.add(towerTop);
    baseStuffGroup.add(towerGroup);

    baseGroup.translateY(52);
    baseGroup.translateX(170);
    baseGroup.translateZ(45)
    baseGroup.add(base1);
    baseGroup.add(baseStuffGroup);

    baseGroup.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    return baseGroup;
}