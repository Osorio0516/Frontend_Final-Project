import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lighting
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 7);
scene.add(light);

// Load Miku Model
const loader = new GLTFLoader();
loader.load('./miku_model/scene.gltf', (gltf) => {
  const miku = gltf.scene;
  miku.scale.set(1.5, 1.5, 1.5);
  scene.add(miku);

  let targetRotation = 0;
  let currentRotation = 0;

  window.addEventListener('mousemove', (e) => {
    const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetRotation = mouseX * 0.8;
  });

  function animate() {
    requestAnimationFrame(animate);

    currentRotation += (targetRotation - currentRotation) * 0.05;
    miku.rotation.y = currentRotation;

    renderer.render(scene, camera);
  }

  animate();
});

camera.position.set(0, 1.5, 3);

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
