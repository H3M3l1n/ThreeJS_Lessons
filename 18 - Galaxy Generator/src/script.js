import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { parameter } from 'three/src/nodes/core/ParameterNode';

/**
 * Base
 */
// Debug
const gui = new GUI({ width: 300 });

// Canvas
const canvas = document.querySelector('canvas.webgl');

// Scene
const scene = new THREE.Scene();

/**
 * Galaxy
 */
const galaxyParameters = {};
galaxyParameters.positionsCount = 100000;
galaxyParameters.geometrySize = 3;
galaxyParameters.pointsSize = 0.01;
galaxyParameters.radius = 5;
galaxyParameters.branches = 3;
galaxyParameters.spin = 1;
galaxyParameters.randomFactor = 0.2;
galaxyParameters.randomPower = 3;
galaxyParameters.insideColor = '#0044ff';
galaxyParameters.outsideColor = '#ffee00';

let galaxyGeometry = null;
let galaxyMaterial = null;
let galaxyPoints = null;

const generateGalaxy = () => {
    // DESTROY GALAXY!!!
    if (galaxyPoints !== null) {
        galaxyGeometry.dispose();
        galaxyMaterial.dispose();
        scene.remove(galaxyPoints);
    }

    // Geometry
    galaxyGeometry = new THREE.BufferGeometry();
    const positionsArray = new Float32Array(galaxyParameters.positionsCount * 3);
    const colorsArray = new Float32Array(galaxyParameters.positionsCount * 3);

    const insideColor = new THREE.Color(galaxyParameters.insideColor);
    const outsideColor = new THREE.Color(galaxyParameters.outsideColor);

    // prettier-ignore
    for (let i = 0, i3 = 0; i < galaxyParameters.positionsCount; i++, i3 += 3) {

        // Position
        const radius = Math.random() * galaxyParameters.radius
        const spinAngle = radius * galaxyParameters.spin
        const branchAngle = i % galaxyParameters.branches / galaxyParameters.branches * Math.PI * 2

        const randomX = Math.pow(Math.random(), galaxyParameters.randomPower) * (Math.random() < 0.5 ? 1 : -1)
        const randomY = Math.pow(Math.random(), galaxyParameters.randomPower) * (Math.random() < 0.5 ? 1 : -1)
        const randomZ = Math.pow(Math.random(), galaxyParameters.randomPower) * (Math.random() < 0.5 ? 1 : -1)

        positionsArray[i3    ] = Math.cos(branchAngle + spinAngle) * radius + randomX
        positionsArray[i3 + 1] = randomY
        positionsArray[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ

        // Color
        let mixedColor = insideColor.clone()
        mixedColor.lerp(outsideColor, radius / galaxyParameters.radius)

        colorsArray[i3    ] = mixedColor.r
        colorsArray[i3 + 1] = mixedColor.g
        colorsArray[i3 + 2] = mixedColor.b

    }

    galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(positionsArray, 3));

    galaxyGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    // Material
    galaxyMaterial = new THREE.PointsMaterial({
        size: galaxyParameters.pointsSize,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
    });

    // Points
    galaxyPoints = new THREE.Points(galaxyGeometry, galaxyMaterial);
    scene.add(galaxyPoints);
};

generateGalaxy();

// prettier-ignore
gui.add(galaxyParameters, 'positionsCount').min(1000).max(1000000).step(100).onFinishChange(generateGalaxy);
// prettier-ignore
gui.add(galaxyParameters, 'pointsSize').min(0.001).max(0.1).step(0.001).onFinishChange(generateGalaxy);
gui.add(galaxyParameters, 'geometrySize').min(1).max(100).step(1).onFinishChange(generateGalaxy);
gui.add(galaxyParameters, 'radius').min(0.01).max(20).step(0.01).onFinishChange(generateGalaxy);
gui.add(galaxyParameters, 'branches').min(2).max(23).step(1).onFinishChange(generateGalaxy);
gui.add(galaxyParameters, 'spin').min(-5).max(5).step(0.001).onFinishChange(generateGalaxy);
gui.add(galaxyParameters, 'randomFactor').min(0).max(2).step(0.001).onFinishChange(generateGalaxy);
gui.add(galaxyParameters, 'randomPower').min(1).max(10).step(0.001).onFinishChange(generateGalaxy);
gui.addColor(galaxyParameters, 'insideColor').onFinishChange(generateGalaxy);
gui.addColor(galaxyParameters, 'outsideColor').onFinishChange(generateGalaxy);

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
};

window.addEventListener('resize', () => {
    // Update sizes
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    // Update camera
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    // Update renderer
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.x = 3;
camera.position.y = 3;
camera.position.z = 3;
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

/**
 * Animate
 */
const clock = new THREE.Clock();

const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // Update controls
    controls.update();

    // Render
    renderer.render(scene, camera);

    // Call tick again on the next frame
    window.requestAnimationFrame(tick);
};

tick();
