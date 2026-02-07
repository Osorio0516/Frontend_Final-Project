let scene, camera, renderer;
let miku, headBone;
let mouse = { x: 0, y: 0 };

const container = document.getElementById("three-container");

init();
animate();

function init() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 1.6, 3);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);

  // Load Hatsune Miku model
  const loader = new THREE.GLTFLoader();
  loader.load(
    "models/miku.glb",
    "models/scene.gltf",
    (gltf) => {
      miku = gltf.scene;
      miku.scale.set(1.5, 1.5, 1.5);
      scene.add(miku);

      // Find head bone
      miku.traverse((obj) => {
        if (obj.isBone && /head/i.test(obj.name)) {
          headBone = obj;
        }
      });
    },
    undefined,
    (error) => console.error(error)
  );

  window.addEventListener("resize", onResize);
  window.addEventListener("mousemove", onMouseMove);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function animate() {
  requestAnimationFrame(animate);

  if (headBone) {
    headBone.rotation.y += (mouse.x * 0.5 - headBone.rotation.y) * 0.1;
    headBone.rotation.x += (mouse.y * 0.3 - headBone.rotation.x) * 0.1;
  }

  renderer.render(scene, camera);
}
