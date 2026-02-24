import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createManualTerrain } from './terrain'
import { createBase } from './base';
import { createAirplane, createWing } from './airlpane';
import { createWaterPlane, ReplacePlanesWithWater, animateWater } from './waterHepler'
import { createBoat, shootCannon, createExplosion } from './boat'
import { AirplaneController } from './airplaneController';
import { VertexNormalsHelper } from 'three/addons/helpers/VertexNormalsHelper.js';
import { getEdgeAlignedCylinder } from './geometry';
import { CameraHelper } from 'three';

export const planeSize = 1000;

const scene = new THREE.Scene();
scene.add(new THREE.AxesHelper(1000));
scene.background = new THREE.Color(0x87cefa);

const rotateManually = false;
let sunSpeed = 0.0; 

//=========== Renderer ===========
const renderer = new THREE.WebGLRenderer()
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.shadowMap.enabled = true;
// renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild( renderer.domElement );

//=========== Camera ===========
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
camera.position.set(0, 500, 700);
camera.lookAt(0, 0, 0);

const boatCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 4000);
boatCamera.position.set(0, 30, 430);
boatCamera.lookAt(0, 0 ,0);

const boatOrbitCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 5000);
boatOrbitCamera.position.set(0, 50, 430);

const boatCannonCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 4000);
boatCannonCamera.position.set(0, 0, 3);

const airplaneCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 5000);
const airplaneOrbitCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 5000);
const airplaneCabinCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 5000);

const towerOrbitCamera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 5000);

let activeCamera = camera;

//=========== Orbit Controls ===========
const cameraControls = new OrbitControls( camera, renderer.domElement );
cameraControls.dampingFactor = 0.25;
cameraControls.update();
const boatOrbitCameraControls = new OrbitControls( boatOrbitCamera, renderer.domElement );
boatOrbitCameraControls.dampingFactor = 0.25;
const airplaneOrbitCameraControls = new OrbitControls( airplaneOrbitCamera, renderer.domElement );
airplaneOrbitCameraControls.dampingFactor = 0.25;
const towerOrbitCameraControls = new OrbitControls( towerOrbitCamera, renderer.domElement );

cameraControls.enabled = true;
boatOrbitCameraControls.enabled = false;
airplaneOrbitCameraControls.enabled = false;
towerOrbitCameraControls.enabled = false;

//=========== Light ===========
const color = 0xFFFFFF;
const intensity = 1;
const hemisphereLight = new THREE.HemisphereLight(color, intensity);

const sunRadius = 600;     // distancia horizontal al centro
const sunHeight = 400;     // altura máxima
let sunAngle = Math.PI/4;          // ángulo actual
const directionalLight = new THREE.DirectionalLight(color, 2);
directionalLight.castShadow = true;
// directionalLight.position.set(100, 150, 100);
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
// const sunPivot = new THREE.Group();
// scene.add(sunPivot);
// sunPivot.add(directionalLight);
// directionalLight.position.set(sunRadius, sunHeight, 0);
scene.add(directionalLight);
scene.add(directionalLight.target);
// const sunGeometry = new THREE.SphereGeometry(40, 32, 32);
// const sunMaterial = new THREE.MeshBasicMaterial({
//     color: 0xffdd88
// });
// const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
// sunMesh.castShadow = false;
// sunMesh.receiveShadow = false;
// directionalLight.add(sunMesh);
// sunMesh.position.set(0, 0, 0);

// //=========== Terrain ===========
const waterHeight = 5;
const terrain = createManualTerrain();
scene.add(terrain);
// const helper = new VertexNormalsHelper(terrain, 10, 0xff0000);
// scene.add(helper);
const waterPlane = createWaterPlane(waterHeight);
scene.add(waterPlane);
let waterList;
waterList = await ReplacePlanesWithWater(scene);

const loader = new THREE.TextureLoader();
let sky;

loader.load('src/textures/clouds.png', (texture) => {

  const geometry = new THREE.SphereGeometry(2500, 64, 64);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    side: THREE.BackSide
  });

  sky = new THREE.Mesh(geometry, material);
  sky.add(new THREE.AxesHelper(800));
  scene.add(sky);
});

// //=========== Base ===========
const base = createBase();
scene.add(base);
const towerPosition = new THREE.Vector3();
base.getObjectByName("base").getObjectByName("tower").getWorldPosition(towerPosition);

towerOrbitCameraControls.target.copy(towerPosition);
towerOrbitCamera.position.copy(towerPosition.add(new THREE.Vector3(60, 30, 0)));
towerOrbitCameraControls.update();

//=========== Boat ===========

const boatObject = await createBoat();
const boatRotator = boatObject[0];
const turret = boatObject[1];
const cannon = boatObject[2];

const cannonPosition = new THREE.Vector3();
cannon.getWorldPosition(cannonPosition);
const cannonCameraRotator = new THREE.Group();
cannonCameraRotator.add(boatCannonCamera);
cannonCameraRotator.position.copy(cannonPosition);
cannonCameraRotator.rotateY(-Math.PI/2);

boatRotator.add(boatCamera);
boatRotator.add(cannonCameraRotator);
scene.add(boatRotator);
const projectiles = [];
const explosions = [];

const prevBoatPos = new THREE.Vector3();
const boatVelocity = new THREE.Vector3();
boatRotator.getWorldPosition(prevBoatPos);

//=========== Airplane ===========
const airplaneAndFan = createAirplane();
const airplane = airplaneAndFan[0];
const fan = airplaneAndFan[1];
const fan2 = airplaneAndFan[2];
airplane.translateZ(4);
airplane.scale.set(0.2, 0.2, 0.2);
airplane.rotation.y = -Math.PI/2;

const airplaneContainer = new THREE.Group();
airplaneContainer.translateX(170);
airplaneContainer.translateZ(95);
airplaneContainer.translateY(71.3);
airplaneContainer.add(airplane);
scene.add(airplaneContainer);

airplaneContainer.add(airplaneCamera);
airplaneCamera.position.set(0, 30, 40);
const airplaneTarget = new THREE.Vector3(0, 0, 0);
airplaneContainer.localToWorld(airplaneTarget);
airplaneCamera.lookAt(airplaneTarget);

airplaneContainer.add(airplaneCabinCamera);
airplaneCabinCamera.position.set(0, 5, 0);

const airplanePosition = new THREE.Vector3();
airplaneContainer.getWorldPosition(airplanePosition);
const airlpaneX = airplanePosition.x;
const airlpaneY = airplanePosition.y;
const airlpaneZ = airplanePosition.z;

airplaneOrbitCameraControls.target.copy(airplanePosition);
airplaneOrbitCamera.position.copy(airplanePosition.add(new THREE.Vector3(0, 70, 90)));
airplaneOrbitCameraControls.update();

const controller = new AirplaneController(airplaneContainer, {
    maxSpeed: 120,
    accelResponse: 2.2,
    drag: 0.015,

    pitchLimit: THREE.MathUtils.degToRad(45),
    bankLimit:  THREE.MathUtils.degToRad(60),

    pitchCmdRateDeg: 60,
    bankCmdRateDeg:  90,

    pitchResponse: 5.0,
    bankResponse:  6.0,

    pitchCentering: 1.0,
    bankCentering:  1.5,

    turnRateGain: 1.3,
    yawTaxiRate: Math.PI * 1.4,

    stallSpeed: 12,
    ctrlVRange: 25,

    // *** NUEVO: altura mínima (suelo) ***
    minY: airlpaneY
});

// manejo de eventos
document.addEventListener('keydown', (event) => {
    if (event.key === '1') {
        setActiveCamera(camera);
        cameraControls.enabled = true;
    } else if (event.key === '2') {
        setActiveCamera(airplaneCamera, true);
    } else if (event.key === '3') {
        setActiveCamera(airplaneCabinCamera, true);
    } else if (event.key === '4') {
        setActiveCamera(boatCamera);
    } else if (event.key === '5') {
        setActiveCamera(boatOrbitCamera);
        boatOrbitCameraControls.enabled = true;
    } else if (event.key === '6') {
        setActiveCamera(boatCannonCamera);
    } else if (event.key === '7') {
        setActiveCamera(airplaneOrbitCamera);
        airplaneOrbitCameraControls.enabled = true;
    } else if (event.key === '8') {
        setActiveCamera(towerOrbitCamera); 
        towerOrbitCameraControls.enabled = true;
    }
    //rotacion de la torreta
    if (activeCamera === boatCamera || activeCamera === boatCannonCamera) {
        if (event.code === "KeyJ") {
            turret.rotation.y += Math.PI/24;
            cannonCameraRotator.rotation.y += Math.PI/24;
        }
        if (event.code === "KeyL") {
            turret.rotation.y -= Math.PI/24;
            cannonCameraRotator.rotation.y -= Math.PI/24;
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
            velocity.add(boatVelocity);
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
    if (event.code === "KeyR") {
        controller.setTransform({
            position: new THREE.Vector3(airlpaneX, airlpaneY, airlpaneZ),
            euler: new THREE.Euler(0, 0, 0, 'YXZ'), // nivelado, nariz hacia -Z
            throttle: 0
        });
    }
    if (event.code === "KeyP") {
        if (sunSpeed < 0.01) {
            sunSpeed = 0.1;
        } else {
            sunSpeed = 0.0;
        }
    }
});

function setActiveCamera(cam, isAirplaneCam = false){
    activeCamera = cam;
    controller.enabled = isAirplaneCam;

    cameraControls.enabled = false;
    boatOrbitCameraControls.enabled = false;
    airplaneOrbitCameraControls.enabled = false;
    towerOrbitCameraControls.enabled = false;
}

const clock = new THREE.Clock();
function animate() {

    const now = new Date();
    const seconds = now.getSeconds();
    const millis = now.getMilliseconds();
    const boatRotation = 2*Math.PI*(seconds+millis/1000)/60;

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

    if(waterList != undefined && waterList.length > 0){
        waterList.forEach(water => {
            animateWater(water, directionalLight);
        })
    }

    sky.rotation.y += 0.0002;

    const delta = clock.getDelta() // tiempo que paso entre frame y frame

    updateBoatVelocity();
    updateProjectiles(delta*2);
    updateExplosions(delta);
    moveSun(delta);

    let throttle = controller.getEnginePower();
    throttle = THREE.MathUtils.clamp(throttle, 0, 1);
    const maxFanSpeed = 30; // velocidad máxima de giro
    fan.rotation.z += throttle * maxFanSpeed * delta;
    fan2.rotation.z += throttle * maxFanSpeed * delta;

    controller.update(delta);
    boatOrbitCameraControls.update();

    renderer.render(scene, activeCamera);
}

renderer.setAnimationLoop(animate);

const raycaster = new THREE.Raycaster();
const collidableObjects = [terrain, base, airplaneContainer];
const gravity = new THREE.Vector3(0, -9.8, 0);

function updateBoatVelocity() {
    const angularSpeed = Math.PI / 80;
    const cannonWorldPos = new THREE.Vector3();
    cannon.getWorldPosition(cannonWorldPos);
    const r = cannonWorldPos.clone();
    const angularVelocity = new THREE.Vector3(0, angularSpeed, 0);
    boatVelocity
        .crossVectors(angularVelocity, r);
}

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

function moveSun(delta) {
    sunAngle += sunSpeed * delta;
    const x = sunRadius * Math.cos(sunAngle);
    const y = sunHeight;
    const z = sunRadius * Math.sin(sunAngle);
    directionalLight.position.set(x, y, z);
    directionalLight.target.position.set(0, 0, 0);
    directionalLight.target.updateMatrixWorld();
}