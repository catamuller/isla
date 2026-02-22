import * as THREE from 'three';
import { planeSize } from './main';
import CustomShaderMaterial from "three-custom-shader-material/vanilla";

const vertexShader = `
  uniform sampler2D bumpTexture;
  uniform float bumpScale;

  varying float vAmount;

  void main() {
    vec4 bumpData = texture2D(bumpTexture, uv);

    vAmount = bumpData.r;

    vec3 newPosition = position + normal * bumpScale * vAmount;

    csm_Position = newPosition;
    //gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

const fragmentShader = `
  varying float vAmount;

  void main() {
    vec3 color;

    if (vAmount < 0.02) {
      color = vec3(0.0, 0.6, 0.7); //vec3(0.07, 0.83, 0.94); 
    } else {
      vec3 sand  = (smoothstep(0.005, 0.02, vAmount) - smoothstep(0.03, 0.15, vAmount)) * vec3(0.6, 0.5, 0.3);
      vec3 grass = (smoothstep(0.00, 0.3, vAmount/0.5) - smoothstep(0.15, 0.5, vAmount)) * vec3(0.09, 0.32, 0.14); //vec3(0.15, 0.71, 0.34);
      vec3 rock  = (smoothstep(0.1, 0.8, vAmount) - smoothstep(0.4, 0.9, vAmount)) * vec3(0.33, 0.25, 0.16);
      vec3 snow  = (smoothstep(0.5, 0.8, vAmount)) * vec3(1.0, 1.0, 1.0);
      color = sand + grass + rock + snow;
    }

    csm_DiffuseColor = vec4(color, 1.0);
    // gl_FragColor = vec4(color, 1.0);
  }
`;

// const waterPlane = new THREE.PlaneGeometry(planeSize, planeSize);
// const waterGeometry = new THREE.BoxGeometry(planeSize, 50, planeSize);
// const waterMaterial = new THREE.MeshBasicMaterial({color: 0x34f7f7});
// const water = new THREE.Mesh(waterGeometry, waterMaterial);
// const objectAxes = new THREE.AxesHelper(200); // axes helper es para mostrar los ejes
// water.add(objectAxes)
// water.translateY(2-25);
// scene.add(water);

export function createTerrain() {

    const displacementScale = 175;

  const geometry = new THREE.PlaneGeometry(
    planeSize,
    planeSize,
    256,
    256
  );

  const material = new THREE.MeshStandardMaterial({
    // color: 0x88aa88,
    wireframe: false,
    vertexColors: true
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const loader = new THREE.TextureLoader();
  loader.setPath("../images/");

  loader.load("heightmap7.png", (texture) => {

    const image = texture.image;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = image.width;
    canvas.height = image.height;

    ctx.drawImage(image, 0, 0);

    const data = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    ).data;

    const position = geometry.attributes.position;

    const widthSegments = 256;
    const heightSegments = 256;

    const imgWidth = image.width;
    const imgHeight = image.height;

    const colors = [];

    for (let i = 0; i < position.count; i++) {

      const x = i % (widthSegments + 1);
      const y = Math.floor(i / (widthSegments + 1));

      // map vertex to image pixel
      const u = x / widthSegments;
      const v = y / heightSegments;

      const imgX = Math.floor(u * (imgWidth - 1));
      const imgY = Math.floor(v * (imgHeight - 1));

      const pixelIndex = (imgY * imgWidth + imgX) * 4;

      const heightValue = data[pixelIndex] / 255;

      position.setZ(i, heightValue * displacementScale);

      //colores
      const color = blendColor(heightValue);
      colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(colors, 3)
    );

    position.needsUpdate = true;

    geometry.computeVertexNormals();
  });

  return mesh;
}

export function createManualTerrain() {
const displacementScale = 175;

  const width = planeSize;
  const height = planeSize;

  const widthSegments = 256;
  const heightSegments = 256;

  const geometry = new THREE.BufferGeometry();

  const vertices = [];
  const indices = [];
  const uvs = [];
  const colors = [];

  // --- Generate vertices ---
  for (let y = 0; y <= heightSegments; y++) {
    for (let x = 0; x <= widthSegments; x++) {

      const u = x / widthSegments;
      const v = y / heightSegments;

      const posX = (u - 0.5) * width;
      const posY = 0;
      const posZ = (v - 0.5) * height;

      vertices.push(posX, posY, posZ);
      uvs.push(u, v);

      // temporary flat color
      colors.push(1, 1, 1);
    }
  }

  // --- Generate indices (triangles) ---
  for (let y = 0; y < heightSegments; y++) {
    for (let x = 0; x < widthSegments; x++) {

      const a = x + (widthSegments + 1) * y;
      const b = x + (widthSegments + 1) * (y + 1);
      const c = (x + 1) + (widthSegments + 1) * (y + 1);
      const d = (x + 1) + (widthSegments + 1) * y;

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colors, 3)
  );

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // --- Apply heightmap ---
  const loader = new THREE.TextureLoader();
  loader.setPath("../images/");

  loader.load("heightmap7.png", (texture) => {

    const image = texture.image;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = image.width;
    canvas.height = image.height;

    ctx.drawImage(image, 0, 0);

    const data = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    ).data;

    const position = geometry.attributes.position;
    const colorAttr = geometry.attributes.color;

    for (let i = 0; i < position.count; i++) {

      const u = uvs[i * 2];
      const v = uvs[i * 2 + 1];

      const imgX = Math.floor(u * (image.width - 1));
      const imgY = Math.floor(v * (image.height - 1));

      const pixelIndex = (imgY * image.width + imgX) * 4;

      const heightValue = data[pixelIndex] / 255;

      position.setY(i, heightValue * displacementScale);

      const color = blendColor(heightValue);
      colorAttr.setXYZ(i, color.r, color.g, color.b);
    }
    colorAttr.needsUpdate = true;

    position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;

    geometry.computeVertexNormals();
  });

  return mesh;
}

function blendColor(h) {

  const dirt = new THREE.Color(0.2, 0.15, 0.05);
  const sand  = new THREE.Color(0.76, 0.70, 0.50);
  const grass = new THREE.Color(0.22, 0.4, 0.18);
  const rock  = new THREE.Color(0.4, 0.4, 0.4);
  const snow  = new THREE.Color(1.0, 1.0, 1.0);

  if (h < 0.08)
    return dirt.clone().lerp(sand, h / 0.05);

  if (h < 0.3)
    return sand.clone().lerp(grass, (h - 0.05) / 0.25);

  if (h < 0.6)
    return grass.clone().lerp(rock, (h - 0.3) / 0.3);

  return rock.clone().lerp(snow, (h - 0.6) / 0.4);
}