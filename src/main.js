import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createManualTerrain } from './terrain'
import { createBase } from './base';
import { createAirplane, createWing } from './airlpane';
import { createWaterPlane, ReplacePlanesWithWater, animateWater } from './waterHepler'
import { createBoat, shootCannon, createExplosion } from './boat'
import { VertexNormalsHelper } from 'three/addons/helpers/VertexNormalsHelper.js';
import { getEdgeAlignedCylinder } from './geometry';
import { CameraHelper } from 'three';

export const planeSize = 1000

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb)

const rotateManually = false;

//=========== Renderer ===========
const renderer = new THREE.WebGLRenderer()
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.shadowMap.enabled = true;
// renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild( renderer.domElement );

//=========== Camera ===========
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 500, 700);
camera.lookAt(0, 0, 0);
const boatCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 2000);
boatCamera.position.set(0, 30, 430);
boatCamera.lookAt(0, 0 ,0);
const boatOrbitCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 2000);
boatOrbitCamera.position.set(0, 50, 430);
const airplaneCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 2000);
airplaneCamera.position.set(new THREE.Vector3(190, 90, 110));

let activeCamera = camera;

//=========== Orbit Controls ===========
const cameraControls = new OrbitControls( camera, renderer.domElement );
cameraControls.dampingFactor = 0.25;
const boatOrbitCameraControls = new OrbitControls( boatOrbitCamera, renderer.domElement );
boatOrbitCameraControls.dampingFactor = 0.25;
// controls.update();

//=========== Light ===========
const color = 0xFFFFFF;
const intensity = 1;
const hemisphereLight = new THREE.HemisphereLight(color, intensity);
const directionalLight = new THREE.DirectionalLight(color, 2);
directionalLight.castShadow = true;
directionalLight.position.set(100, 150, 100);
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 2000;
directionalLight.shadow.camera.left = -400;
directionalLight.shadow.camera.right = 400;
directionalLight.shadow.camera.top = 400;
directionalLight.shadow.camera.bottom = -400;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
// scene.add(new THREE.CameraHelper(directionalLight.shadow.camera));
scene.add(hemisphereLight);
scene.add(directionalLight);

// //=========== Terrain ===========
const terrain = createManualTerrain();
scene.add(terrain);
// const helper = new VertexNormalsHelper(terrain, 10, 0xff0000);
// scene.add(helper);
const waterPlane = createWaterPlane();
scene.add(waterPlane);
let waterList;
waterList = await ReplacePlanesWithWater(scene);

// //=========== Base ===========
const base = createBase();
scene.add(base);

//=========== Boat ===========

const boatObject = await createBoat(boatCamera);
const boatRotator = boatObject[0];
const turret = boatObject[1];
const cannon = boatObject[2];
scene.add(boatRotator);
const projectiles = [];
const explosions = [];

//=========== Airplane ===========
const airplane = createAirplane();
// airplane.add(new THREE.AxesHelper(200));
// airplane.rotation.y = -Math.PI/2;
// airplane.translateX(90);
// airplane.translateY(73.2);
// airplane.translateZ(-170);
// airplane.scale.set(0.2, 0.2, 0.2);
scene.add(airplane);
// const wing = createWing();
// wing.translateY(10);
airplane.translateY(10);
// scene.add(wing);
// airplaneCamera.position.addVectors(THREE.Vector3(20, 20, 20))

// manejo de eventos
document.addEventListener('keydown', (event) => {
    // cambio de camara
    if (event.key === '1') {
        activeCamera = camera;
    } else if (event.key === '2') {
        activeCamera = activeCamera; // to-do
    } else if (event.key === '3') {
        activeCamera = airplaneCamera; // to-do
    } else if (event.key === '4') {
        activeCamera = boatCamera;
    } else if (event.key === '5') {
        activeCamera = boatOrbitCamera;
    } else if (event.key === '6') {
        activeCamera = activeCamera; // to-do
    } else if (event.key === '7') {
        activeCamera = activeCamera; // to-do
    } else if (event.key === '8') {
        activeCamera = activeCamera; // to-do
    }
    //rotacion de la torreta
    if (activeCamera === boatCamera) {
        if (event.code === "KeyJ") {
            turret.rotation.y += Math.PI/24;
        }
        if (event.code === "KeyL") {
            turret.rotation.y -= Math.PI/24;
        }
        if (event.code === "KeyI") {
            if (cannon.rotation.z < 12 * Math.PI/48 - Math.PI/2) {
                cannon.rotation.z += Math.PI/48;
            }
        }
        if (event.code === "KeyK") {
            if (cannon.rotation.z > 0 - Math.PI/2) {
                cannon.rotation.z -= Math.PI/48;
            }
        }
        if (event.code === "Space") {
            const p = shootCannon(cannon);
            const projectile = p[0];
            const velocity = p[1];
            projectiles.push({
                mesh: projectile,
                velocity: velocity
            });
            scene.add(projectile);
        }
        if (rotateManually && event.code === "Period") {
            boatRotator.rotation.y += Math.PI/512;
        }
        if (rotateManually && event.code === "Comma") {
            boatRotator.rotation.y -= Math.PI/512;
        }
    }
});

const clock = new THREE.Clock();
function animate() {

    const now = new Date();
    const seconds = now.getSeconds();
    const millis = now.getMilliseconds();
    const boatRotation = 2*Math.PI*(seconds+millis/1000)/60;

    // terrain.geometry.computeVertexNormals(); 
    // no toma los vertices en la posicion en la que realmente estan

    if(rotateManually == false) {
        boatRotator.rotation.y = boatRotation;
    }
    boatCamera.lookAt(0, 0, 0);
    const boat = boatRotator.getObjectByName("boat").getObjectByName("destructor");
    const boatCenter = new THREE.Vector3();
    boat.getWorldPosition(boatCenter);
    // el barco esta en una nueva posicion, y el target del boatOrbitCameraControls sigue siendo la posicion vieja
    const deltaMovement = boatCenter.clone().sub(boatOrbitCameraControls.target);
    boatOrbitCameraControls.target.copy(boatCenter);
    boatOrbitCamera.position.add(deltaMovement);

    airplaneCamera.lookAt(170, 70, 90);

    if(waterList != undefined && waterList.length > 0){
        waterList.forEach(water => {
            animateWater(water);
        })
    }

    // actualizo los proyectiles segun el tiempo que paso entre frame y frame
    const delta = clock.getDelta()
    updateProjectiles(delta*2)
    updateExplosions(delta)

    cameraControls.update();
    boatOrbitCameraControls.update();

    renderer.render(scene, activeCamera);
}

renderer.setAnimationLoop(animate);

const raycaster = new THREE.Raycaster();
const collidableObjects = [terrain, base, airplane];

const gravity = new THREE.Vector3(0, -9.8, 0);
function updateProjectiles(delta) {
    for (let i = projectiles.length - 1; i >= 0; i--) {

        const p = projectiles[i];

        // Guardamos posición anterior
        const previousPosition = p.mesh.position.clone();

        // Física
        p.velocity.add(gravity.clone().multiplyScalar(delta));
        const movement = p.velocity.clone().multiplyScalar(delta);

        // Dirección del raycast
        const direction = movement.clone().normalize();
        const distance = movement.length();

        raycaster.set(previousPosition, direction);
        raycaster.far = distance;

        const intersects = raycaster.intersectObjects(collidableObjects, true);

        if (intersects.length > 0) {
            const explosion = createExplosion(intersects[0].point);
            scene.add(explosion);
            explosions.push({
                mesh: explosion,
                life: 0,          // tiempo transcurrido
                duration: 0.6     // duración total en segundos
            });

            scene.remove(p.mesh);
            projectiles.splice(i, 1);
            continue;
        }

        // Si no impacta, mover normalmente
        p.mesh.position.add(movement);

        // Si cae abajo del agua
        if (p.mesh.position.y < 0) {
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
        }
    }
}
function updateExplosions(delta) {
    for (let i = explosions.length - 1; i >= 0; i--) {

        const e = explosions[i];

        e.life += delta;

        const progress = e.life / e.duration;

        const scale = 1 + progress * 7;
        e.mesh.scale.set(scale, scale, scale);

        // si ya termino lo borro, sino bajo el opacity
        if(progress >= 1) {
            scene.remove(e.mesh);
            e.mesh.geometry.dispose();
            e.mesh.material.dispose();
            explosions.splice(i, 1);
        } else {
            e.mesh.material.opacity = 1 - progress;
        }
    }
}