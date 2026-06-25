import * as THREE from "three";
import "./style.css";

const canvas = document.querySelector("#scene");
const loadingScreen = document.querySelector(".loading-screen");
const loaderBar = document.querySelector(".loader-track span");
const loaderCount = document.querySelector(".loader-count");
const railProgress = document.querySelector(".rail-progress");
const railLinks = [...document.querySelectorAll(".rail-items a")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLORS = {
  paper: 0xeae7df,
  red: 0xc9342d,
  charcoal: 0x272b28,
  dark: 0x18201d,
  concrete: 0xb9b8b1,
  glass: 0x879a92,
  water: 0x55746f,
  green: 0x82937b,
  white: 0xf4f1ea,
  amber: 0xe4b66f,
};

let renderer;
let scene;
let camera;
let world;
let train;
let ship;
let windTurbines = [];
let scrollProgress = 0;
let smoothProgress = 0;
let pointerX = 0;
let pointerY = 0;
let currentChapter = 0;

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const cylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 14);

function material(color, roughness = 0.75, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

const mats = {
  paper: material(COLORS.paper),
  red: material(COLORS.red, 0.52, 0.2),
  dark: material(COLORS.dark, 0.78, 0.08),
  charcoal: material(COLORS.charcoal, 0.65, 0.14),
  concrete: material(COLORS.concrete),
  glass: material(COLORS.glass, 0.22, 0.55),
  water: material(COLORS.water, 0.28, 0.18),
  green: material(COLORS.green),
  white: material(COLORS.white),
  amber: material(COLORS.amber, 0.5, 0.05),
};

function mesh(geometry, mat, position, scale = [1, 1, 1], parent = world) {
  const item = new THREE.Mesh(geometry, mat);
  item.position.set(...position);
  item.scale.set(...scale);
  item.castShadow = true;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function addGround(z, width = 30, depth = 28, mat = mats.paper) {
  return mesh(boxGeo, mat, [0, -0.45, z], [width, 0.5, depth]);
}

function createWarehouse(z) {
  const group = new THREE.Group();
  group.position.z = z;
  world.add(group);

  mesh(boxGeo, mats.white, [1.8, 1.5, 0], [10, 3.8, 7], group);
  mesh(boxGeo, mats.red, [-3.8, 1.8, 0], [1.5, 4.4, 7.25], group);
  mesh(boxGeo, mats.charcoal, [2.7, 3.25, 0], [8.2, 0.25, 7.3], group);

  for (let i = 0; i < 5; i += 1) {
    mesh(boxGeo, mats.dark, [-1.6 + i * 1.65, 1.18, -3.57], [1.15, 1.65, 0.1], group);
    mesh(boxGeo, mats.red, [-1.6 + i * 1.65, 2.22, -3.64], [1.15, 0.12, 0.12], group);
  }

  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const x = -1.8 + col * 0.65;
      const y = 0.25 + row * 0.52;
      const crateMat = (row + col) % 4 === 0 ? mats.red : mats.amber;
      mesh(boxGeo, crateMat, [x, y, -4.15], [0.47, 0.4, 0.55], group);
    }
  }

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const radius = 7.5 + (i % 3);
    const trunk = mesh(cylinderGeo, mats.charcoal, [Math.cos(angle) * radius, 0.45, Math.sin(angle) * radius], [0.08, 0.9, 0.08], group);
    const crown = mesh(cylinderGeo, mats.green, [trunk.position.x, 1.3, trunk.position.z], [0.38, 1.25, 0.38], group);
    crown.rotation.z = (i % 2 ? 1 : -1) * 0.1;
  }

  createTruck(group, [-7, 0.35, -4.6], 0);
  createTruck(group, [6.8, 0.35, -2.7], Math.PI / 2);
}

function createTruck(parent, position, rotation) {
  const truck = new THREE.Group();
  truck.position.set(...position);
  truck.rotation.y = rotation;
  parent.add(truck);
  mesh(boxGeo, mats.white, [0, 0.55, 0], [2.2, 0.95, 1], truck);
  mesh(boxGeo, mats.red, [-1.45, 0.42, 0], [0.75, 0.72, 0.98], truck);
  mesh(boxGeo, mats.glass, [-1.68, 0.68, 0], [0.12, 0.26, 0.72], truck);
  [-0.9, 0.75].forEach((x) => {
    [-0.54, 0.54].forEach((wheelZ) => {
      const wheel = mesh(cylinderGeo, mats.dark, [x, 0.05, wheelZ], [0.23, 0.14, 0.23], truck);
      wheel.rotation.x = Math.PI / 2;
    });
  });
}

function createRailHub(z) {
  const group = new THREE.Group();
  group.position.z = z;
  world.add(group);

  for (let lane = -2; lane <= 2; lane += 1) {
    const x = lane * 2.2;
    mesh(boxGeo, mats.concrete, [x, -0.04, 0], [1.65, 0.15, 25], group);
    mesh(boxGeo, mats.charcoal, [x - 0.52, 0.08, 0], [0.08, 0.12, 25], group);
    mesh(boxGeo, mats.charcoal, [x + 0.52, 0.08, 0], [0.08, 0.12, 25], group);
    for (let i = -10; i <= 10; i += 1) {
      mesh(boxGeo, mats.dark, [x, 0.04, i * 1.2], [1.25, 0.08, 0.12], group);
    }
  }

  train = new THREE.Group();
  train.position.set(-2.2, 0.36, -5);
  group.add(train);
  for (let i = 0; i < 7; i += 1) {
    const car = mesh(boxGeo, i === 0 ? mats.red : mats.white, [0, 0.55, i * 2.65], [1.15, 1, 2.25], train);
    mesh(boxGeo, mats.red, [0, 0.72, i * 2.65 - 1.14], [1.18, 0.16, 0.08], train);
    if (i === 0) {
      mesh(boxGeo, mats.glass, [0, 0.8, -1.16], [0.75, 0.3, 0.06], train);
    }
    car.castShadow = true;
  }

  for (let i = 0; i < 9; i += 1) {
    const x = -9 + (i % 3) * 2.2;
    const localZ = -8 + Math.floor(i / 3) * 3.2;
    mesh(boxGeo, i % 3 === 0 ? mats.red : mats.amber, [x, 0.4, localZ], [1.7, 0.8, 2.6], group);
  }

  createCrane(group, [6.3, 0, -1], 1.2);
}

function createCrane(parent, position, scale = 1) {
  const crane = new THREE.Group();
  crane.position.set(...position);
  crane.scale.setScalar(scale);
  parent.add(crane);

  mesh(boxGeo, mats.red, [-1.6, 2.5, 0], [0.28, 5, 0.28], crane);
  mesh(boxGeo, mats.red, [1.6, 2.5, 0], [0.28, 5, 0.28], crane);
  mesh(boxGeo, mats.red, [0, 4.85, 0], [4, 0.28, 0.36], crane);
  mesh(boxGeo, mats.red, [1.8, 5.6, 0], [5.7, 0.25, 0.3], crane).rotation.z = 0.08;
  mesh(boxGeo, mats.dark, [0.3, 3.2, 0], [0.08, 2.7, 0.08], crane);
}

function createPort(z) {
  const group = new THREE.Group();
  group.position.z = z;
  world.add(group);

  mesh(boxGeo, mats.water, [4.5, -0.25, 0], [14, 0.4, 29], group);
  mesh(boxGeo, mats.concrete, [-8, -0.05, 0], [11, 0.7, 29], group);
  mesh(boxGeo, mats.charcoal, [-2.25, 0.12, 0], [0.35, 0.15, 29], group);

  for (let i = 0; i < 5; i += 1) {
    createCrane(group, [-5.6, 0.2, -10 + i * 5.2], 0.95);
  }

  for (let i = 0; i < 18; i += 1) {
    const x = -10.8 + (i % 3) * 1.9;
    const localZ = -10 + Math.floor(i / 3) * 3.7;
    const colors = [mats.red, mats.white, mats.amber, mats.dark];
    mesh(boxGeo, colors[i % colors.length], [x, 0.45, localZ], [1.55, 0.85, 3], group);
    if (i % 4 === 0) {
      mesh(boxGeo, mats.white, [x, 1.34, localZ], [1.55, 0.85, 3], group);
    }
  }

  ship = new THREE.Group();
  ship.position.set(5.5, 0, 2);
  group.add(ship);
  const hull = mesh(boxGeo, mats.dark, [0, 0.1, 0], [4.8, 0.8, 13], ship);
  hull.rotation.x = 0.02;
  mesh(boxGeo, mats.red, [0, 0.76, -0.3], [4.4, 0.55, 11.5], ship);
  for (let zStack = -4; zStack <= 4; zStack += 2) {
    for (let xStack = -1.35; xStack <= 1.35; xStack += 1.35) {
      mesh(boxGeo, (zStack + xStack) % 3 ? mats.white : mats.amber, [xStack, 1.4, zStack], [1.15, 0.75, 1.55], ship);
    }
  }
  mesh(boxGeo, mats.white, [0, 1.9, 5], [2.8, 2.2, 1.8], ship);
}

function createCity(z) {
  const group = new THREE.Group();
  group.position.z = z;
  world.add(group);

  const blocks = [
    [-5, 2.5, 1, 4, 5, 4],
    [0, 3.7, -1, 4.5, 7.5, 4.5],
    [5, 2.9, 1.5, 3.8, 5.8, 3.8],
    [-1.2, 1.4, 5, 5.6, 2.8, 3],
  ];

  blocks.forEach(([x, y, localZ, sx, sy, sz], index) => {
    mesh(boxGeo, index === 1 ? mats.red : mats.dark, [x, y, localZ], [sx, sy, sz], group);
    if (index !== 1) {
      for (let floor = 0; floor < Math.floor(sy); floor += 1) {
        mesh(boxGeo, mats.amber, [x, 0.6 + floor * 0.75, localZ - sz / 2 - 0.03], [sx * 0.74, 0.07, 0.04], group);
      }
      for (let col = 0; col < 3; col += 1) {
        mesh(boxGeo, mats.glass, [x - sx * 0.28 + col * sx * 0.28, y, localZ - sz / 2 - 0.05], [0.08, sy * 0.82, 0.05], group);
      }
    }
  });

  for (let i = 0; i < 13; i += 1) {
    const angle = (i / 13) * Math.PI * 2;
    const radius = 8 + (i % 3) * 1.4;
    mesh(cylinderGeo, mats.charcoal, [Math.cos(angle) * radius, 0.45, Math.sin(angle) * radius], [0.07, 0.9, 0.07], group);
    mesh(cylinderGeo, mats.green, [Math.cos(angle) * radius, 1.3, Math.sin(angle) * radius], [0.35, 1.1, 0.35], group);
  }

  for (let i = 0; i < 3; i += 1) {
    const turbine = new THREE.Group();
    turbine.position.set(-10 + i * 10, 0, 8 + i);
    group.add(turbine);
    mesh(cylinderGeo, mats.white, [0, 2.2, 0], [0.12, 4.4, 0.12], turbine);
    const rotor = new THREE.Group();
    rotor.position.set(0, 4.35, -0.16);
    turbine.add(rotor);
    for (let b = 0; b < 3; b += 1) {
      const blade = mesh(boxGeo, mats.white, [0, 1, 0], [0.13, 2, 0.08], rotor);
      blade.rotation.z = (b / 3) * Math.PI * 2;
    }
    windTurbines.push(rotor);
  }
}

function initScene() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.paper);
  scene.fog = new THREE.FogExp2(COLORS.paper, 0.013);

  camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 250);
  camera.position.set(15, 12, 20);

  world = new THREE.Group();
  scene.add(world);

  scene.add(new THREE.HemisphereLight(0xfff8e8, 0x4e5c52, 2.25));
  const sun = new THREE.DirectionalLight(0xfff1d2, 4.5);
  sun.position.set(-12, 22, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -35;
  sun.shadow.camera.right = 35;
  sun.shadow.camera.top = 35;
  sun.shadow.camera.bottom = -35;
  scene.add(sun);

  addGround(0);
  addGround(-32);
  addGround(-64, 30, 29, mats.concrete);
  addGround(-96, 30, 29, mats.dark);
  createWarehouse(0);
  createRailHub(-32);
  createPort(-64);
  createCity(-96);

  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  onScroll();
  simulateLoading();
  animate();
}

function simulateLoading() {
  const start = performance.now();
  const duration = 1100;
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    loaderBar.style.width = `${eased * 100}%`;
    loaderCount.textContent = String(Math.round(eased * 100)).padStart(3, "0");
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => loadingScreen.classList.add("is-done"), 180);
    }
  }
  requestAnimationFrame(tick);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
}

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = max > 0 ? window.scrollY / max : 0;
  railProgress.style.height = `${scrollProgress * 100}%`;
  const chapter = Math.min(3, Math.floor(scrollProgress * 4 + 0.22));
  if (chapter !== currentChapter) {
    currentChapter = chapter;
    railLinks.forEach((link, index) => link.classList.toggle("active", index === chapter));
  }
  document.body.classList.toggle("dark-ui", scrollProgress > 0.54);
}

function onPointerMove(event) {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
}

function updateScene(progress, time) {
  const travel = progress * 96;
  const mobile = window.innerWidth < 800;
  const side = mobile ? 10.5 : 14.5;
  const targetX = (progress < 0.24 || (progress > 0.5 && progress < 0.76)) ? 1.5 : -1.5;

  camera.position.z = 20 - travel;
  camera.position.x += ((side * (mobile ? 0.72 : 1) + targetX + pointerX * 0.55) - camera.position.x) * 0.04;
  camera.position.y += ((mobile ? 9.5 : 11.5) - pointerY * 0.35 - camera.position.y) * 0.04;
  camera.lookAt(0, 1.2, -travel);

  world.rotation.y += ((pointerX * 0.018) - world.rotation.y) * 0.04;
  world.rotation.x += ((pointerY * 0.008) - world.rotation.x) * 0.04;

  if (train) train.position.z = -7 + Math.sin(time * 0.00028) * 7;
  if (ship) ship.position.z = 2 + Math.sin(time * 0.0002) * 3;
  windTurbines.forEach((rotor, index) => {
    rotor.rotation.z += 0.004 + index * 0.0008;
  });

  // Lead the palette transition slightly so text remains legible during fast scrolling.
  const darkMix = THREE.MathUtils.smoothstep(progress, 0.4, 0.58);
  scene.background.set(COLORS.paper).lerp(new THREE.Color(COLORS.charcoal), darkMix);
  scene.fog.color.copy(scene.background);
  scene.fog.density = 0.013 + darkMix * 0.004;
}

function animate(time = 0) {
  smoothProgress += (scrollProgress - smoothProgress) * (reducedMotion ? 1 : 0.055);
  updateScene(smoothProgress, time);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

try {
  initScene();
} catch (error) {
  console.error(error);
  loadingScreen.hidden = true;
  const fallback = document.querySelector(".webgl-error");
  fallback.hidden = false;
  fallback.style.display = "grid";
}
