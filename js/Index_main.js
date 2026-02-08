import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene setup
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 3.4;
camera.position.y = 0;

// Renderer setup
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Mouse tracking variables
let mouse = { x: 0, y: 0 };
let targetRotation = { x: 0, y: 0 };
let model = null;

// Lights
const hemisphere = new THREE.HemisphereLight(0x00d9ff, 0xff69b4, 0.6);
const point = new THREE.PointLight(0x00d9ff, 1);
point.position.set(2, 3, 4);

const point2 = new THREE.PointLight(0xff69b4, 0.5);
point2.position.set(-2, 3, 4);

scene.add(hemisphere, point, point2);

// Load model
const loader = new GLTFLoader();

loader.load(
    'js/models/blub_hatsune_miku_statue0000_obj.glb',
    (glb) => {
        model = glb.scene;

        // Center and scale the model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 3 / maxDim;
        model.scale.multiplyScalar(scale);

        // Position model at origin
        model.position.x = -center.x * scale;
        model.position.y = -center.y * scale;
        model.position.z = -center.z * scale;

        scene.add(model);
        console.log('Model loaded successfully!');
    },
    (xhr) => {
        console.log((xhr.loaded / xhr.total) * 100 + '% loaded');
    },
    (error) => {
        console.error('Error loading model:', error);
    }
);

// Mouse move event
document.addEventListener('mousemove', (event) => {
    // Normalize mouse coordinates (-1 to 1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Calculate target rotation
    targetRotation.y = mouse.x * Math.PI * 0.3;
    targetRotation.x = -mouse.y * Math.PI * 0.15; // inverted up/down
});

// Window resize handler
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    if (model) {
        // Smoothly interpolate rotation to follow cursor
        model.rotation.y += (targetRotation.y - model.rotation.y) * 0.05;
        model.rotation.x += (targetRotation.x - model.rotation.x) * 0.05;
    }

    renderer.render(scene, camera);
}

animate();

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        }
    });
});