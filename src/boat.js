import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export async function createBoat(boatCamera) {
    const loader = new GLTFLoader();
    const boatGlb = await loader.loadAsync('/src/models/destructor.glb');
    const textureLoader = new THREE.TextureLoader();
    const boatTexture = textureLoader.load('src/textures/metalTexture.jpg');
    const turretTexture = textureLoader.load('src/textures/metalSurface2.jpg');
    boatTexture.flipY = false;

    const boat = boatGlb.scene;
    let turret;
    let cannon;
    boat.traverse((child) => {
        if (child.isMesh) {
            if (child.name === "destructor") {
                child.material = new THREE.MeshStandardMaterial({
                    map: boatTexture,
                });
            } else if (child.name === "torreta") {
                turret = child;
                child.material = new THREE.MeshStandardMaterial({
                    map: turretTexture,
                });
            } else if (child.name === "canon") {
                cannon = child;
                child.material = new THREE.MeshStandardMaterial({
                    color: 0x777777,
                });
            }
        }
    });

    boat.translateX(55);
    boat.translateZ(-90);
    boat.name = "boat";
    const boatRotator = new THREE.Group();
    // boatRotator.add(new THREE.AxesHelper(1000))
    boatRotator.add(boat);
    boatRotator.add(boatCamera);
    boatRotator.translateY(4.5);
    return [boatRotator, turret, cannon];
}

export function shootCannon(cannon) {
    const geometry = new THREE.SphereGeometry(0.5, 16, 16);
    const material = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const projectile = new THREE.Mesh(geometry, material);

    // Posición inicial = posición global del cañón
    const startPosition = new THREE.Vector3();
    cannon.getWorldPosition(startPosition);
    
    const worldQuaternion = cannon.getWorldQuaternion(new THREE.Quaternion());
    const cannonOffset = new THREE.Vector3(0, 8, 0);
    cannonOffset.applyQuaternion(worldQuaternion);
    startPosition.add(cannonOffset);

    projectile.position.copy(startPosition);
    

    // Dirección hacia adelante del cañón
    const direction = new THREE.Vector3(0, 1, 0); 
    direction.applyQuaternion(worldQuaternion);
    direction.normalize();

    const speed = 40;
    const velocity = direction.multiplyScalar(speed)

    return [projectile, velocity]
}

export function createExplosion(position) {
    const geometry = new THREE.SphereGeometry(1, 24, 24);

    const material = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1
    });

    const explosion = new THREE.Mesh(geometry, material);

    explosion.position.copy(position);

    return explosion;
}
