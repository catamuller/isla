import * as THREE from 'three';
import { getEdgeAlignedCylinder } from './geometry';

const back = 1;
const midBack = 6;
const mid = 10;
const midFront = 6;
const front = 2;

const backLen = 25;
const midLen = 40;
const frontLen = 7;
const tipLen = 3;
const wingLen = 50;

const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
});

function createFan() {
    const bladeGeometry = new THREE.CylinderGeometry(5, 3.5, 20, 4);

    const rotatedBlade = new THREE.Mesh(bladeGeometry, whiteMaterial);
    rotatedBlade.rotation.y = Math.PI/4;
    rotatedBlade.translateY(-12);

    const blade = new THREE.Group();
    blade.add(rotatedBlade);
    blade.scale.setZ(0.2);

    const blade1 = new THREE.Group();
    blade.rotation.y = -Math.PI/8;
    blade1.add(blade);

    const blade2 = blade1.clone();
    blade2.rotation.z = Math.PI/2;

    const blade3 = blade1.clone();
    blade3.rotation.z = Math.PI;

    const blade4 = blade1.clone();
    blade4.rotation.z = -Math.PI/2;

    const radius = 2;
    const fanCenterGeometry = new THREE.SphereGeometry(radius, 32, 16, 0, Math.PI); //media esfera, cara delantera
    const fanCenter = new THREE.Mesh(fanCenterGeometry, whiteMaterial);
    const fanRodGeometry = new THREE.CylinderGeometry(radius, radius, 4, 32);
    const fanRod = new THREE.Mesh(fanRodGeometry, whiteMaterial);
    fanRod.rotation.x = Math.PI/2
    fanRod.translateY(-2)
    fanCenter.add(fanRod);

    const fan = new THREE.Group();
    fan.add(blade);
    fan.add(blade2);
    fan.add(blade3);
    fan.add(blade4);
    fan.add(fanCenter);

    return fan;
}

function createMotor() {
    const vec1 = new THREE.Vector3(0,0,0);
    const vec2 = new THREE.Vector3(0,2.6,0);
    const vec3 = new THREE.Vector3(10,5,0);
    const vec4 = new THREE.Vector3(10,0,0);
    const curve = new THREE.CubicBezierCurve3(vec1, vec2, vec3, vec4);
    const points3D = curve.getPoints(30);
    const points = []

    console.log(points3D.length);
    for ( let i = 0; i < points3D.length; i ++ ) {
        points.push(new THREE.Vector2(points3D[i].y, points3D[i].x));
    }

    const geometry = new THREE.LatheGeometry(points, 32);

    const motor = new THREE.Mesh( geometry, whiteMaterial );

    return motor;
}

function createWheels() {
    const wheelGeometry = new THREE.CylinderGeometry(2, 2, 1, 32);
    const wheelMaterial = new THREE.MeshStandardMaterial({color: 0x333333});
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.rotation.z = Math.PI/2
    wheel.translateY(1);
    const wheel2 = wheel.clone();
    wheel2.translateY(-2);

    const wheelPair = new THREE.Group();
    wheelPair.add(wheel);
    wheelPair.add(wheel2);
    const wheelPair2 = wheelPair.clone();
    wheelPair2.translateZ(5);
    const wheelPair3 = wheelPair.clone();
    wheelPair3.translateZ(-5);

    const rodGeometry = new THREE.CylinderGeometry(1, 1, 1, 32);
    const rod = new THREE.Mesh(rodGeometry, whiteMaterial);
    rod.scale.set(0.5, 12, 0.5);
    rod.rotation.x = -Math.PI/2;
    const verticalRod = new THREE.Mesh(rodGeometry, whiteMaterial);
    verticalRod.scale.set(0.5, 8, 0.5);
    verticalRod.translateY(4);

    const wheelLine = new THREE.Group();
    wheelLine.add(wheelPair);
    wheelLine.add(wheelPair2);
    wheelLine.add(wheelPair3);
    wheelLine.add(rod);
    wheelLine.add(verticalRod);

    return wheelLine
}

export function createWing(
    wingReductionScale = 0.5, 
    wingWidth = 15, 
    wingLength = 50, 
    smallRadius = 1, 
    largeRadius = 2
) {
    const shape = new THREE.Shape();

    // Centro del círculo chico
    const bigCenterX = 0;
    const bigCenterY = 0;

    // Centro del círculo grande
    const smallCenterX = wingWidth;
    const smallCenterY = 0;

    // Empezamos arriba del círculo chico
    shape.moveTo(
        bigCenterX,
        bigCenterY + smallRadius
    );

    // Media circunferencia chica (de arriba hacia abajo)
    shape.absarc(
        bigCenterX,
        bigCenterY,
        smallRadius,
        Math.PI / 2,
        Math.PI * 3 / 2,
        false
    );

    // Línea inferior hacia el círculo grande
    shape.lineTo(
        smallCenterX,
        smallCenterY - largeRadius
    );

    // Media circunferencia grande (de abajo hacia arriba)
    shape.absarc(
        smallCenterX,
        smallCenterY,
        largeRadius,
        Math.PI * 3 / 2,
        Math.PI / 2,
        false
    );

    // Línea superior de vuelta al principio
    shape.lineTo(
        bigCenterX,
        bigCenterY + smallRadius
    );

    // Extrusión
    const extrudeSettings = {
        depth: wingLength,
        bevelEnabled: false
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);

    geometry.rotateY(Math.PI / 2);

    const pos = geometry.attributes.position;

    for (let i = 0; i < pos.count; i++) {

        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);

        const t = x / wingLength;

        // voy achicando el ala
        const scale = 1 - t * (1 - wingReductionScale);

        z *= scale;
        y *= scale;

        // if (z < 0) {
        //     x += t * 10; // inclinación hacia atrás
        // }

        pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();

    geometry.rotateZ(Math.PI/2);
    geometry.rotateX(Math.PI/2);

    return geometry;
}

export function createAirplane() {
    const radialSegments = 32;

    const airplane = new THREE.Group();

    const planeBodyMiddleGeometry = getEdgeAlignedCylinder(mid, midBack, backLen, radialSegments);
    const planeBodyTailGeometry = getEdgeAlignedCylinder(midBack, back, backLen, radialSegments);
    const planeBodyFrontGeometry = new THREE.CylinderGeometry(mid, mid, midLen, radialSegments);
    const wingGeometry = createWing(); // getEdgeAlignedCylinder(5, 10, wingLen, 32, true);
    const planeMaterial = new THREE.MeshStandardMaterial({
        color: 0xccccff,
        roughness: 0.2,
        metalness: 0.5
    })
    const planeBodyMiddle = new THREE.Mesh(planeBodyMiddleGeometry, planeMaterial);
    planeBodyMiddle.rotation.z = Math.PI/2;
    planeBodyMiddle.translateX(mid-midBack)

    const planeBodyTail = new THREE.Mesh(planeBodyTailGeometry, planeMaterial);
    planeBodyTail.rotation.z = Math.PI/2;
    planeBodyTail.translateY(-backLen);
    planeBodyTail.translateX(-back+mid); // (midBack-back)+(mid-midBack)
    // const planeTailParts = new THREE.Group();
    // planeTailParts.rotation.z = Math.PI/2;
    // planeTailParts.translateY(-backLen);
    // planeTailParts.translateX(-back+mid);
    // wing
    const tailWing = new THREE.Group();
    const tailWing1 = new THREE.Mesh(wingGeometry, planeMaterial);
    tailWing.translateY(-11);
    tailWing1.scale.set(0.5, 0.5, 0.2);
    tailWing.add(tailWing1);
    // wing 2
    const tailWing2 = tailWing.clone();
    tailWing2.scale.setZ(-1);
    //wing 3
    const verticalTail = tailWing.clone();
    verticalTail.rotation.y = Math.PI/2;
    // verticalTail.translateX(1);
    // add wings
    planeBodyTail.add(tailWing);
    planeBodyTail.add(tailWing2);
    planeBodyTail.add(verticalTail);
    // planeTailParts.add(tailWing);
    // planeTailParts.add(tailWing2);
    // planeTailParts.add(verticalTail);

    const planeBodyFront = new THREE.Mesh(planeBodyFrontGeometry, planeMaterial);
    planeBodyFront.rotation.z = Math.PI/2;
    planeBodyFront.translateY(backLen/2+midLen/2);
    // const planeParts = new THREE.Group();
    // planeParts.rotation.z = Math.PI/2;
    // planeParts.translateY(backLen/2+midLen/2);
    // wing
    const frontWing = new THREE.Mesh(wingGeometry, planeMaterial);
    frontWing.translateY(-3);
    frontWing.translateX(6);
    const fullFrontWing = new THREE.Group();
    fullFrontWing.add(frontWing);
    // fan
    const fan = createFan();
    fan.name = "fan";
    fan.add(new THREE.AxesHelper(100));
    fan.rotation.x = -Math.PI/2;
    // fan.translateY(-wingLen/1.5);
    fan.translateZ(11);
    fan.scale.set(0.3, 0.3, 0.3);
    // motor
    const motor = createMotor();
    const motorAndFan = new THREE.Group();
    motorAndFan.name = "motorAndFan";
    motorAndFan.translateX(2);
    motorAndFan.translateZ(wingLen/1.5);
    motorAndFan.add(fan);
    motorAndFan.add(motor);
    fullFrontWing.add(motorAndFan);
    // wing 2
    const fullFrontWing2 = fullFrontWing.clone();
    const fan2 = fullFrontWing2.getObjectByName("motorAndFan").getObjectByName("fan");
    fullFrontWing2.scale.setZ(-1);
    planeBodyFront.add(fullFrontWing);
    planeBodyFront.add(fullFrontWing2);
    // planeParts.add(fullFrontWing);
    // planeParts.add(fullFrontWing2);

    const wheel1 = createWheels();
    wheel1.rotation.x = Math.PI/2;
    wheel1.rotation.z = -Math.PI/2;
    wheel1.translateY(-14);
    const wheel2 = wheel1.clone();
    wheel1.translateX(5);
    wheel2.translateX(-5);
    planeBodyFront.add(wheel1);
    planeBodyFront.add(wheel2);
    // planeParts.add(wheel1);
    // planeParts.add(wheel2);

    const planeFrontGeometry = new THREE.CylinderGeometry(mid, midFront, frontLen, 32);
    const planeFront = new THREE.Mesh(planeFrontGeometry, planeMaterial);
    planeFront.rotation.z = -Math.PI/2;
    planeFront.translateY(-(backLen/2 + midLen + frontLen/2));
    const planeTipGeometry = new THREE.CylinderGeometry(midFront, front, tipLen, 32);
    const planeTip = new THREE.Mesh(planeTipGeometry, planeMaterial);
    planeTip.rotation.z = -Math.PI/2;
    planeTip.translateY(-(backLen/2 + midLen + frontLen + tipLen/2));

    airplane.add(planeBodyMiddle);
    airplane.add(planeBodyTail);
    airplane.add(planeBodyFront);
    airplane.add(planeFront);
    airplane.add(planeTip);
    // airplane.add(planeParts);
    // airplane.add(planeTailParts);
    return [airplane, fan, fan2];
}

// function createBody() {
//     const totalLength = backLen*2 + midLen + frontLen + tipLen;

//     const curve = new THREE.CatmullRomCurve3([
//         new THREE.Vector3(back, 0, 0),
//         new THREE.Vector3(midBack, backLen*2, 0),
//         new THREE.Vector3(mid, backLen*2 + midLen, 0),
//         new THREE.Vector3(midFront, backLen*2 + midLen + frontLen, 0),
//         new THREE.Vector3(0, totalLength, 0)
//     ]);

//     const points = curve.getSpacedPoints(100)
//         .map(p => new THREE.Vector2(p.x, p.y));

//     const geometry = new THREE.LatheGeometry(points, 64);

//     geometry.translate(0, -totalLength/2 +12, 0);
//     geometry.rotateZ(Math.PI/2);

//     const pos = geometry.attributes.position;
//     let i = 0;
//     console.log("BEFORE FIRST WHILE")
//     while(pos.getY(i) < mid){
//         i += 1;
//     }
//     console.log("LEFT FIRST WHILE")
//     while(i < pos.count) {
//         let x = pos.getX(i);
//         let y = pos.getY(i);
//         let z = pos.getZ(i);
//         let delta = mid - y;
//         y += delta;

//         pos.setXYZ(i, x, y, z);

//         i += 1;
//     }
//     console.log("LEFT SECOND WHILE")
//     pos.needsUpdate = true;
//     geometry.computeVertexNormals();

//     return geometry;

// }