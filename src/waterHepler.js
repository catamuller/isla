import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';

const waterNormalsPath = '/src/textures/waternormals.jpg';
const waterPlaneName = 'WaterPlane';

export const ReplacePlanesWithWater = async (scene) => {
  const waterObjects = [];

  const waterPlanes = findWaterPlane(scene);

  for (const object of waterPlanes) {
    const water = await createWaterFromPlaneGeometry(object, scene);
    waterObjects.push(water);
    object.parent.remove(object);
    scene.add(water);
  }

  return waterObjects;
};

function findWaterPlane(scene) {
  const waterPlanes = [];

  scene.traverse((object) => {
    if (object.isMesh && object.name === waterPlaneName) {
      waterPlanes.push(object);
    }
  });

  return waterPlanes;
}

async function createWaterFromPlaneGeometry(object, scene) {
  return new Promise((resolve) => {
    object.geometry.computeBoundingBox();

    // const boundingBox = object.geometry.boundingBox;

    const width = 2000;
    const length = 2000;

    const waterGeometry = new THREE.PlaneGeometry(width, length);

    new THREE.TextureLoader().load(waterNormalsPath, (texture) => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

    let waterOptions = {
        textureWidth: 512,
        textureHeight: 512,
        waterNormals: texture,
        sunDirection: new THREE.Vector3(),
        sunColor: 0xffffff,
        waterColor: 0x328dcf,
        distortionScale: 3.7,
        fog: scene.fog !== undefined,
    }

    const water = new Water(waterGeometry, waterOptions);

      water.rotation.x = -Math.PI / 2;
      water.position.copy(object.position);

      resolve(water);
    });
  });
}

export const animateWater = (water, directionalLight) => {
  water.material.uniforms[ 'time' ].value += 0.01;
  water.material.uniforms['sunDirection'].value
    .copy(directionalLight.position)
    .normalize();
}

export function createWaterPlane(waterHeight) {
    const waterGeometry = new THREE.PlaneGeometry(1000, 1000);

    const waterMaterial = new THREE.MeshStandardMaterial({
        color: 0x44aaff,
        transparent: true,
        opacity: 0.5
    });

    const waterPlane = new THREE.Mesh(waterGeometry, waterMaterial);
    waterPlane.name = "WaterPlane";
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.y = waterHeight; 
    return waterPlane;
}