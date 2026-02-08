import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 3.4;
camera.position.y = 0;

// Renderer
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.outputEncoding = THREE.sRGBEncoding; // Better colors
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// ----------- Proper resize to prevent stretching ----------- //
function resizeRenderer() {
    const width = container.offsetWidth;   // Use offsetWidth for real container size
    const height = container.offsetHeight; // Use offsetHeight
    renderer.setSize(width, height, false); // False prevents automatic style resizing
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
}

// Initial resize
resizeRenderer();

// Resize on window change
window.addEventListener('resize', resizeRenderer);

// Mouse rotation
let mouse = { x: 0, y: 0 };
let targetRotation = { x: 0, y: 0 };
let model = null;

// ----------- Lighting Upgrade ----------- //
const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0x00d9ff, 1.0);
keyLight.position.set(5, 5, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.width = 1024;
keyLight.shadow.mapSize.height = 1024;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xff69b4, 0.6);
fillLight.position.set(-3, 2, -4);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xffffff, 0.4);
rimLight.position.set(0, 3, -6);
scene.add(rimLight);

const floorLight = new THREE.DirectionalLight(0xffffff, 0.05);
floorLight.position.set(0, -3, 0);
scene.add(floorLight);

// ----------- Load Model ----------- //
const loader = new GLTFLoader();
loader.load(
    'js/models/blub_hatsune_miku_statue0000_obj.glb',
    (glb) => {
        model = glb.scene;

        // Center & scale (unchanged)
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 3 / maxDim;
        model.scale.multiplyScalar(scale);
        model.position.x = -center.x * scale;
        model.position.y = -center.y * scale;
        model.position.z = -center.z * scale;

        scene.add(model);
        console.log('Model loaded with pretty lighting!');
    },
    (xhr) => console.log((xhr.loaded / xhr.total) * 100 + '% loaded'),
    (error) => console.error('Error loading model:', error)
);

// Mouse movement
document.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    targetRotation.y = mouse.x * Math.PI * 0.3;
    targetRotation.x = -mouse.y * Math.PI * 0.15;
});

// Animate
function animate() {
    requestAnimationFrame(animate);

    if (model) {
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
