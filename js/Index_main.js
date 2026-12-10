import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('canvas-container');
const loadingEl = document.getElementById('stageLoading');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Scene / camera / renderer ----------
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1000);
camera.position.set(0, 0, 3.4);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

function resizeRenderer() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false); // CSS controls the displayed size
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
resizeRenderer();
new ResizeObserver(resizeRenderer).observe(container);

// ---------- Lighting (teal key, pink fill) ----------
scene.add(new THREE.AmbientLight(0xffffff, 0.45));

const keyLight = new THREE.DirectionalLight(0x39c5bb, 1.6);
keyLight.position.set(5, 5, 5);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xff7aac, 0.8);
fillLight.position.set(-3, 2, -4);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xffffff, 0.6);
rimLight.position.set(0, 3, -6);
scene.add(rimLight);

// ---------- Model ----------
let model = null;

new GLTFLoader().load(
  'js/models/blub_hatsune_miku_statue0000_obj.glb',
  (glb) => {
    model = glb.scene;

    // Centre and scale to a consistent size
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const scale = 3 / Math.max(size.x, size.y, size.z);
    model.scale.multiplyScalar(scale);
    model.position.copy(center).multiplyScalar(-scale);

    scene.add(model);
    loadingEl?.classList.add('done');
  },
  undefined,
  (error) => {
    console.error('Error loading model:', error);
    if (loadingEl) loadingEl.textContent = 'Could not load the 3D model.';
  }
);

// ---------- Pointer follow ----------
const target = { x: 0, y: 0 };
if (!reduceMotion) {
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    target.y = nx * Math.PI * 0.3;
    target.x = -ny * Math.PI * 0.15;
  });
}

// ---------- Only render while the hero is on screen ----------
let visible = true;
new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0 })
  .observe(container);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  if (!visible) return;

  if (model) {
    // Gentle idle sway so the model feels alive before the cursor moves
    const sway = reduceMotion ? 0 : Math.sin(clock.getElapsedTime() * 0.8) * 0.12;
    model.rotation.y += (target.y + sway - model.rotation.y) * 0.05;
    model.rotation.x += (target.x - model.rotation.x) * 0.05;
  }
  renderer.render(scene, camera);
}
animate();
