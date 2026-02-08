// Import Three.js modules
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/loaders/GLTFLoader.js';

// Three.js Scene Setup
let scene, camera, renderer, model, mixer;
let mouse = { x: 0, y: 0 };
let mouseWorld = new THREE.Vector3();
let raycaster = new THREE.Raycaster();
let lookAtTarget = new THREE.Vector3();

// Initialize the scene
function init() {
    const canvas = document.getElementById('model-canvas');
    const container = document.getElementById('canvas-container');
    
    // Create scene
    scene = new THREE.Scene();
    scene.background = null; // Transparent background
    
    // Create camera
    camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, 1, 5);
    camera.lookAt(0, 1, 0);
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    const pointLight1 = new THREE.PointLight(0x00d9ff, 0.5);
    pointLight1.position.set(-3, 2, 3);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xff69b4, 0.5);
    pointLight2.position.set(3, 2, 3);
    scene.add(pointLight2);
    
    // Load the model
    loadModel();
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize, false);
    
    // Track mouse movement
    document.addEventListener('mousemove', onMouseMove, false);
    
    // Start animation loop
    animate();
}

// Load the GLB model
function loadModel() {
    const loader = new GLTFLoader();
    
    loader.load('models/blub_hatsune_miku_statue0000_obj.glb', (gltf) => {
        model = gltf.scene;
        
        // Center and scale the model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.5 / maxDim;
        model.scale.multiplyScalar(scale);
        
        model.position.x = -center.x * scale;
        model.position.y = -center.y * scale + 1;
        model.position.z = -center.z * scale;
        
        // Enable shadows
        model.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        
        // Check for animations
        if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            const action = mixer.clipAction(gltf.animations[0]);
            action.play();
        }
        
        scene.add(model);
        console.log('Model loaded successfully!');
    }, 
    (xhr) => {
        const percentComplete = (xhr.loaded / xhr.total) * 100;
        console.log('Model loading: ' + Math.round(percentComplete) + '%');
    },
    (error) => {
        console.error('Error loading model:', error);
    });
}

// Handle mouse movement
function onMouseMove(event) {
    // Normalize mouse coordinates to -1 to 1
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // Update raycaster to get 3D position from mouse
    raycaster.setFromCamera(mouse, camera);
    
    // Create a plane at the model's position to project mouse onto
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const intersectPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, intersectPoint);
    
    if (intersectPoint) {
        // Add some depth based on mouse Y position
        lookAtTarget.x = intersectPoint.x * 2;
        lookAtTarget.y = intersectPoint.y * 2 + 1;
        lookAtTarget.z = 3 + mouse.y * 2;
    }
}

// Handle window resize
function onWindowResize() {
    const container = document.getElementById('canvas-container');
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Make the model look at the cursor position
    if (model) {
        // Get the model's current position
        const modelPosition = new THREE.Vector3();
        model.getWorldPosition(modelPosition);
        
        // Calculate direction to look at target
        const targetPosition = lookAtTarget.clone();
        
        // Smoothly interpolate the model's rotation to look at the target
        const direction = new THREE.Vector3();
        direction.subVectors(targetPosition, modelPosition).normalize();
        
        // Create a quaternion for smooth rotation
        const targetQuaternion = new THREE.Quaternion();
        const lookAtMatrix = new THREE.Matrix4();
        lookAtMatrix.lookAt(modelPosition, targetPosition, new THREE.Vector3(0, 1, 0));
        targetQuaternion.setFromRotationMatrix(lookAtMatrix);
        
        // Smoothly interpolate (slerp) to the target rotation
        model.quaternion.slerp(targetQuaternion, 0.05);
    }
    
    // Update animation mixer if exists
    if (mixer) {
        mixer.update(0.01);
    }
    
    // Render the scene
    renderer.render(scene, camera);
}

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}