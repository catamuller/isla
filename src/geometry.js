import * as THREE from 'three';

// https://stackoverflow.com/questions/11826798/how-do-i-construct-a-hollow-cylinder-in-three-js
export function getHollowCylinder() {
    const extrudeSettings = {
        amount : 2,
        steps : 1,
        bevelEnabled: false,
        curveSegments: 64
    };

    const arcShape = new THREE.Shape();
    arcShape.absarc(0, 0, 1, 0, Math.PI * 2, 0, false);

    const holePath = new THREE.Path();
    holePath.absarc(0, 0, 0.8, 0, Math.PI * 2, true);
    arcShape.holes.push(holePath);

    return new THREE.ExtrudeGeometry(arcShape, extrudeSettings);
}

// rotar en z positivo para tener el lado recto arriba
export function getEdgeAlignedCylinder(topRadius, bottomRadius, height, radialSegments = 32, isForWings = false) {
    const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, height, radialSegments);
    
    const pos = geometry.attributes.position;
    
    const offset = bottomRadius - topRadius;

    if (radialSegments == 4) {
        geometry.rotateY(Math.PI/4);
    }

    const zScale = topRadius / bottomRadius;

    for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);

        // top circle -> alinear con el de abajo
        if (Math.abs(y - height/2) < 1e-6) {
            pos.setX(i, pos.getX(i) + offset);
        }
        // bottom circle -> ensanchar si es para las alas
        if ((Math.abs(y + height/2) < 1e-6) && isForWings) {
            const z = pos.getZ(i);
            pos.setZ(i, z * zScale)
        }
    }

    pos.needsUpdate = true;
    geometry.computeVertexNormals();

    return geometry;
}