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

// Cursor normalized position
let mouseX = 0;
let mouseY = 0;

window.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

// Load Miku
const loader = new GLTFLoader();
loader.load("models/scene.gltf", (gltf) => {

  const miku = gltf.scene;
  miku.scale.set(1.5, 1.5, 1.5);
  scene.add(miku);

  // Try to automatically find head + eyes
  let headBone = miku.getObjectByName("Head") ||
                 miku.getObjectByName("head") ||
                 miku.getObjectByName("J_Bip_C_Head");

  let leftEye = miku.getObjectByName("Eye_L") ||
                miku.getObjectByName("LeftEye") ||
                miku.getObjectByName("eye_L");

  let rightEye = miku.getObjectByName("Eye_R") ||
                 miku.getObjectByName("RightEye") ||
                 miku.getObjectByName("eye_R");

  if (!headBone) console.warn("⚠️ Head bone not found — tell me the bone names!");
  if (!leftEye || !rightEye) console.warn("⚠️ Eye bones not found — I can map them for you!");

  let targetRotation = 0;
  let currentRotation = 0;

  function animate() {
    requestAnimationFrame(animate);

    // Body rotation (subtle)
    currentRotation += (mouseX * 0.6 - currentRotation) * 0.05;
    miku.rotation.y = currentRotation;

    // Head tracking
    if (headBone) {
      headBone.rotation.y = mouseX * 0.5;
      headBone.rotation.x = mouseY * 0.3;
    }

    // Eye tracking
    if (leftEye && rightEye) {
      const eyeTurnY = mouseX * 0.3;
      const eyeTurnX = mouseY * 0.2;

      leftEye.rotation.y = eyeTurnY;
      rightEye.rotation.y = eyeTurnY;

      leftEye.rotation.x = eyeTurnX;
      rightEye.rotation.x = eyeTurnX;
    }

    renderer.render(scene, camera);
  }

  animate();
});

// Camera position
camera.position.set(0, 1.5, 3);

// Resize handling
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
