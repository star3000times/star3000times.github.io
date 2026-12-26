/* ==========================================================================
   FIG. 01 · Interactive 3D Dexterous Policy Sandbox (Pure Monochrome B&W)
   Multi-Finger Robotic Hand, In-Hand Orientation Cube, Cursor IK & Perturb
   ========================================================================== */
(function () {
'use strict';
const THREE = window.THREE;
if (!THREE) return;

const viewport = document.getElementById('sandbox-viewport');
const hudContacts = document.getElementById('hud-contacts');
const hudErr = document.getElementById('hud-err');
const btnPerturb = document.getElementById('btn-perturb');
const btnPause = document.getElementById('btn-pause');
const pauseLabel = document.getElementById('pause-label');
const modeButtons = document.querySelectorAll('.mode-btn[data-mode]');

if (viewport) {
  initSandbox();
}

function initSandbox() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  viewport.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 20);

  /* Pure Neutral Monochrome Studio Lighting */
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(1.6, 2.6, 1.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.4;
  keyLight.shadow.camera.far = 7;
  const sc = 0.85;
  keyLight.shadow.camera.left = -sc;
  keyLight.shadow.camera.right = sc;
  keyLight.shadow.camera.top = sc;
  keyLight.shadow.camera.bottom = -sc;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.72);
  rimLight.position.set(-1.8, 1.3, -1.6);
  scene.add(rimLight);

  /* Pure Monochrome Materials (synced dynamically with Light / Dark theme) */
  const matChassis = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.45, metalness: 0.42 });
  const matLink = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.38, metalness: 0.35 });
  const matJoint = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.32, metalness: 0.55 });
  const matPalmPad = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.55, metalness: 0.2 });
  const matCubeBody = new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.35, metalness: 0.06 });
  const matFloor = new THREE.ShadowMaterial({ opacity: 0.14 });

  /* Floor Grid & Shadow Receiver */
  const floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), matFloor);
  floorPlane.rotation.x = -Math.PI / 2;
  floorPlane.position.y = -0.26;
  floorPlane.receiveShadow = true;
  scene.add(floorPlane);

  let gridHelper = new THREE.GridHelper(2.2, 16, 0x888888, 0xd8d8d8);
  gridHelper.position.y = -0.259;
  scene.add(gridHelper);

  /* ========================================================================
     Build Articulated 5-Finger Dexterous Hand Hierarchy
     ======================================================================== */
  const wristRoot = new THREE.Group();
  wristRoot.position.set(0, -0.06, 0);
  scene.add(wristRoot);

  const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.20, 24), matChassis);
  forearm.position.y = -0.11;
  forearm.castShadow = true;
  wristRoot.add(forearm);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.006, 12, 32), matJoint);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.015;
  wristRoot.add(collar);

  const palmGroup = new THREE.Group();
  wristRoot.add(palmGroup);

  const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.052, 24, 18), matJoint);
  palmGroup.add(wristBall);

  const palmPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.046, 0.21), matChassis);
  palmPlate.position.y = 0.036;
  palmPlate.castShadow = true;
  palmPlate.receiveShadow = true;
  palmGroup.add(palmPlate);

  const palmPad = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.012, 28), matPalmPad);
  palmPad.position.y = 0.062;
  palmGroup.add(palmPad);

  const fingerConfigs = [
    { name: 'thumb',  angle: Math.PI * 1.05, radius: 0.122, len1: 0.105, len2: 0.088, phase: 0.0 },
    { name: 'index',  angle: Math.PI * 0.62, radius: 0.118, len1: 0.112, len2: 0.092, phase: 1.25 },
    { name: 'middle', angle: Math.PI * 0.22, radius: 0.120, len1: 0.116, len2: 0.094, phase: 2.50 },
    { name: 'ring',   angle: -Math.PI * 0.18, radius: 0.118, len1: 0.112, len2: 0.090, phase: 3.75 },
    { name: 'little', angle: -Math.PI * 0.58, radius: 0.114, len1: 0.104, len2: 0.084, phase: 5.00 },
  ];

  const fingers = fingerConfigs.map((cfg) => {
    const baseMount = new THREE.Group();
    baseMount.position.set(
      Math.cos(cfg.angle) * cfg.radius,
      0.052,
      Math.sin(cfg.angle) * cfg.radius
    );
    baseMount.rotation.y = -cfg.angle;
    palmGroup.add(baseMount);

    const yawPivot = new THREE.Group();
    baseMount.add(yawPivot);

    const mcpJoint = new THREE.Group();
    yawPivot.add(mcpJoint);

    const mcpSphere = new THREE.Mesh(new THREE.SphereGeometry(0.023, 18, 14), matJoint);
    mcpSphere.castShadow = true;
    mcpJoint.add(mcpSphere);

    const proxGeom = new THREE.CapsuleGeometry(0.017, cfg.len1 - 0.02, 8, 16);
    const proxMesh = new THREE.Mesh(proxGeom, matLink);
    proxMesh.position.y = cfg.len1 * 0.5;
    proxMesh.castShadow = true;
    mcpJoint.add(proxMesh);

    const pipJoint = new THREE.Group();
    pipJoint.position.y = cfg.len1;
    mcpJoint.add(pipJoint);

    const pipSphere = new THREE.Mesh(new THREE.SphereGeometry(0.019, 16, 12), matJoint);
    pipJoint.add(pipSphere);

    const distGeom = new THREE.CapsuleGeometry(0.0145, cfg.len2 - 0.02, 8, 16);
    const distMesh = new THREE.Mesh(distGeom, matLink);
    distMesh.position.y = cfg.len2 * 0.5;
    distMesh.castShadow = true;
    pipJoint.add(distMesh);

    // Monochrome tactile sensorized fingertip + contact halo ring
    const tipMat = new THREE.MeshStandardMaterial({
      color: 0xd8d8d8,
      emissive: 0xffffff,
      emissiveIntensity: 0.12,
      roughness: 0.35,
    });
    const tipSphere = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 16, 14), tipMat);
    tipSphere.position.y = cfg.len2;
    pipJoint.add(tipSphere);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x888888,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const contactRing = new THREE.Mesh(new THREE.RingGeometry(0.021, 0.030, 20), ringMat);
    contactRing.position.y = cfg.len2;
    pipJoint.add(contactRing);

    return { cfg, baseMount, yawPivot, mcpJoint, pipJoint, tipSphere, tipMat, contactRing, ringMat };
  });

  /* ========================================================================
     Monochrome Orientation Cube + Goal Pose Ghost + Trajectory Trail
     ======================================================================== */
  const cubeGroup = new THREE.Group();
  cubeGroup.position.set(0, 0.165, 0);
  scene.add(cubeGroup);

  const cubeSize = 0.132;
  const cubeMesh = new THREE.Mesh(new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize), matCubeBody);
  cubeMesh.castShadow = true;
  cubeMesh.receiveShadow = true;
  cubeGroup.add(cubeMesh);

  const cubeEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(cubeSize + 0.001, cubeSize + 0.001, cubeSize + 0.001)),
    new THREE.LineBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.55 })
  );
  cubeGroup.add(cubeEdges);

  // 6 Distinct Grayscale Architectural Inlays so 3D rotation stays crystal-clear in B&W
  const faceSpecs = [
    { dir: [0, 1, 0],  rot: [-Math.PI / 2, 0, 0], color: 0x111111 }, // +Y pure black
    { dir: [0, -1, 0], rot: [Math.PI / 2, 0, 0],  color: 0x999999 }, // -Y medium silver
    { dir: [1, 0, 0],  rot: [0, Math.PI / 2, 0],  color: 0x2e2e2e }, // +X charcoal
    { dir: [-1, 0, 0], rot: [0, -Math.PI / 2, 0], color: 0x737373 }, // -X slate gray
    { dir: [0, 0, 1],  rot: [0, 0, 0],            color: 0x4d4d4d }, // +Z graphite
    { dir: [0, 0, -1], rot: [0, Math.PI, 0],      color: 0xbcbcbc }, // -Z light ash
  ];
  const inlayGeom = new THREE.PlaneGeometry(cubeSize * 0.62, cubeSize * 0.62);
  faceSpecs.forEach((f) => {
    const m = new THREE.Mesh(
      inlayGeom,
      new THREE.MeshStandardMaterial({ color: f.color, roughness: 0.45 })
    );
    const half = cubeSize * 0.5 + 0.0012;
    m.position.set(f.dir[0] * half, f.dir[1] * half, f.dir[2] * half);
    m.rotation.set(f.rot[0], f.rot[1], f.rot[2]);
    cubeGroup.add(m);
  });

  // Floating Goal Orientation Ghost (top-right reference)
  const goalGroup = new THREE.Group();
  goalGroup.position.set(0.27, 0.29, -0.14);
  scene.add(goalGroup);

  const goalWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.068, 0.068, 0.068)),
    new THREE.LineBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.72 })
  );
  goalGroup.add(goalWire);

  const goalTopMarker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.042, 0.042),
    new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  goalTopMarker.position.y = 0.035;
  goalTopMarker.rotation.x = -Math.PI / 2;
  goalGroup.add(goalTopMarker);

  // Cursor IK Beacon & Perturbation Shockwave Ring (Monochrome)
  const ikBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.9 })
  );
  ikBeacon.visible = false;
  scene.add(ikBeacon);

  const perturbHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.115, 32),
    new THREE.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
  );
  scene.add(perturbHalo);

  // Smooth Monochrome Trajectory Spline Trail
  const TRAIL_LEN = 46;
  const trailPositions = new Float32Array(TRAIL_LEN * 3);
  const trailGeom = new THREE.BufferGeometry();
  trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  const trailMat = new THREE.LineBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.45 });
  const trailLine = new THREE.Line(trailGeom, trailMat);
  scene.add(trailLine);

  /* ========================================================================
     Theme Synchronization (Pure White Light <-> Pure Black Dark)
     ======================================================================== */
  function syncSceneTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    scene.remove(gridHelper);
    gridHelper.geometry.dispose();
    gridHelper.material.dispose();
    gridHelper = new THREE.GridHelper(
      2.2,
      16,
      isDark ? 0x525252 : 0x999999,
      isDark ? 0x242424 : 0xe0e0e0
    );
    gridHelper.position.y = -0.259;
    scene.add(gridHelper);

    matChassis.color.setHex(isDark ? 0x242424 : 0x222222);
    matLink.color.setHex(isDark ? 0x454545 : 0x4a4a4a);
    matJoint.color.setHex(isDark ? 0x787878 : 0x121212);
    matPalmPad.color.setHex(isDark ? 0x333333 : 0x2d2d2d);
    matCubeBody.color.setHex(isDark ? 0xededed : 0xfafafa);
    matFloor.opacity = isDark ? 0.36 : 0.12;

    goalWire.material.color.setHex(isDark ? 0xdadada : 0x1a1a1a);
    goalTopMarker.material.color.setHex(isDark ? 0xaaaaaa : 0x444444);
    ikBeacon.material.color.setHex(isDark ? 0xf5f5f5 : 0x111111);
    perturbHalo.material.color.setHex(isDark ? 0xe5e5e5 : 0x222222);
    trailMat.color.setHex(isDark ? 0xb5b5b5 : 0x444444);

    fingers.forEach((f) => {
      f.tipMat.color.setHex(isDark ? 0xe0e0e0 : 0xcccccc);
      f.tipMat.emissive.setHex(isDark ? 0xffffff : 0x111111);
      f.ringMat.color.setHex(isDark ? 0xeeeeee : 0x222222);
    });
  }
  syncSceneTheme();
  window.addEventListener('xl:theme', syncSceneTheme);

  /* ========================================================================
     Simulation State, Camera Orbit & Pointer IK
     ======================================================================== */
  let mode = 'reorient';
  let paused = false;
  let inView = true;

  let camYaw = 0.62;
  let camPitch = 0.42;
  const camDist = 0.86;
  let isDragging = false;
  let prevPtr = { x: 0, y: 0 };

  const cursorNDC = { x: 0.0, y: 0.15 };

  const cubePos = new THREE.Vector3(0, 0.165, 0);
  const cubeVel = new THREE.Vector3();
  const cubeAngVel = new THREE.Vector3();
  const goalQuat = new THREE.Quaternion();
  let goalTimer = 0;
  let perturbFlash = 0;

  function pickNextGoal() {
    const euler = new THREE.Euler(
      (Math.random() - 0.5) * 2.4,
      (Math.random() - 0.5) * 2.8,
      (Math.random() - 0.5) * 2.4
    );
    goalQuat.setFromEuler(euler);
    goalTimer = 0;
  }
  pickNextGoal();

  function triggerPerturbation() {
    cubeVel.set(
      (Math.random() - 0.5) * 0.65,
      0.22 + Math.random() * 0.18,
      (Math.random() - 0.5) * 0.65
    );
    cubeAngVel.set(
      (Math.random() - 0.5) * 9.5,
      (Math.random() - 0.5) * 9.5,
      (Math.random() - 0.5) * 9.5
    );
    perturbFlash = 1.0;
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-mode') || 'reorient';
      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      cubeGroup.children.forEach((c) => { c.visible = mode !== 'ik'; });
      goalGroup.visible = mode === 'reorient';
      ikBeacon.visible = mode === 'ik';
      if (mode === 'perturb') triggerPerturbation();
    });
  });

  if (btnPerturb) {
    btnPerturb.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mode === 'ik') {
        const stabBtn = document.querySelector('.mode-btn[data-mode="perturb"]');
        if (stabBtn) stabBtn.click();
      } else {
        triggerPerturbation();
      }
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', (e) => {
      e.stopPropagation();
      paused = !paused;
      btnPause.setAttribute('aria-pressed', paused ? 'true' : 'false');
      if (pauseLabel) pauseLabel.textContent = paused ? 'Resume' : 'Pause';
    });
  }

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    prevPtr = { x: e.clientX, y: e.clientY };
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    const rect = viewport.getBoundingClientRect();
    cursorNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    cursorNDC.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

    if (isDragging) {
      const dx = e.clientX - prevPtr.x;
      const dy = e.clientY - prevPtr.y;
      camYaw -= dx * 0.0075;
      camPitch = Math.max(0.08, Math.min(1.18, camPitch + dy * 0.0065));
      prevPtr = { x: e.clientX, y: e.clientY };
    }
  });

  const endDrag = () => { isDragging = false; };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  viewport.addEventListener('dblclick', () => {
    camYaw = 0.62;
    camPitch = 0.42;
  });

  function resize() {
    const w = viewport.clientWidth || 480;
    const h = viewport.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(viewport);
  } else {
    window.addEventListener('resize', resize);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    }).observe(viewport);
  }

  /* ========================================================================
     Closed-Loop Animation Loop
     ======================================================================== */
  const clock = new THREE.Clock();
  const tmpVec = new THREE.Vector3();
  const deltaQuat = new THREE.Quaternion();
  let hudTick = 0;

  for (let i = 0; i < TRAIL_LEN; i++) {
    trailPositions[i * 3] = 0;
    trailPositions[i * 3 + 1] = 0.165;
    trailPositions[i * 3 + 2] = 0;
  }

  function stepSimulation(dt, elapsed) {
    const homePos = new THREE.Vector3(0, 0.165, 0);

    if (mode === 'reorient') {
      goalTimer += dt;
      cubeGroup.quaternion.slerp(goalQuat, 1.0 - Math.exp(-2.6 * dt));
      goalGroup.quaternion.slerp(goalQuat, 1.0 - Math.exp(-8.0 * dt));

      const angleErr = 2 * Math.acos(Math.min(1, Math.abs(cubeGroup.quaternion.dot(goalQuat))));
      if ((angleErr < 0.07 && goalTimer > 1.8) || goalTimer > 4.2) {
        pickNextGoal();
      }
    } else if (mode === 'perturb') {
      goalTimer += dt;
      if (goalTimer > 3.4) {
        triggerPerturbation();
        goalTimer = 0;
      }
      const identityQ = new THREE.Quaternion();
      cubeGroup.quaternion.slerp(identityQ, 1.0 - Math.exp(-4.5 * dt));
    }

    const springF = homePos.clone().sub(cubePos).multiplyScalar(42.0);
    cubeVel.addScaledVector(springF, dt);
    cubeVel.multiplyScalar(Math.exp(-8.5 * dt));
    cubePos.addScaledVector(cubeVel, dt);
    cubePos.y = Math.max(0.11, Math.min(0.28, cubePos.y));

    if (cubeAngVel.lengthSq() > 1e-5) {
      const angSpeed = cubeAngVel.length();
      deltaQuat.setFromAxisAngle(cubeAngVel.clone().normalize(), angSpeed * dt);
      cubeGroup.quaternion.premultiply(deltaQuat).normalize();
      cubeAngVel.multiplyScalar(Math.exp(-6.5 * dt));
    }

    cubeGroup.position.set(
      cubePos.x + 0.004 * Math.sin(elapsed * 2.1),
      cubePos.y + 0.006 * Math.cos(elapsed * 2.5),
      cubePos.z + 0.004 * Math.cos(elapsed * 1.8)
    );

    const ikTarget = new THREE.Vector3(
      cursorNDC.x * 0.16,
      0.16 + cursorNDC.y * 0.10,
      -cursorNDC.y * 0.08
    );
    ikBeacon.position.lerp(ikTarget, 1.0 - Math.exp(-14 * dt));

    const targetPitch = mode === 'ik' ? cursorNDC.y * 0.25 : cubePos.z * 1.5 + 0.06 * Math.sin(elapsed * 1.6);
    const targetRoll = mode === 'ik' ? -cursorNDC.x * 0.28 : -cubePos.x * 1.5 + 0.06 * Math.cos(elapsed * 1.4);
    palmGroup.rotation.x += (targetPitch - palmGroup.rotation.x) * Math.min(1, 8 * dt);
    palmGroup.rotation.z += (targetRoll - palmGroup.rotation.z) * Math.min(1, 8 * dt);

    let activeContacts = 0;
    const focusPoint = mode === 'ik' ? ikBeacon.position : cubeGroup.position;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    fingers.forEach((f, idx) => {
      const gait = Math.sin(elapsed * 3.1 + f.cfg.phase);
      let mcpTarget;
      let pipTarget;
      let yawTarget;

      if (mode === 'ik') {
        f.baseMount.getWorldPosition(tmpVec);
        const dist = tmpVec.distanceTo(focusPoint);
        const curl = THREE.MathUtils.clamp(0.95 - dist * 2.2, 0.18, 0.88);
        mcpTarget = -0.32 - curl * 0.45;
        pipTarget = -0.45 - curl * 0.65;
        yawTarget = cursorNDC.x * 0.18 * (idx % 2 === 0 ? 1 : -1);
      } else {
        const lift = Math.max(0, gait);
        const perturbClamp = perturbFlash * 0.18;
        mcpTarget = -0.20 + lift * 0.22 - perturbClamp;
        pipTarget = -0.68 - (1 - lift) * 0.16 - perturbClamp;
        yawTarget = 0.11 * Math.cos(elapsed * 3.1 + f.cfg.phase);
      }

      const inwardMcp = -mcpTarget;
      const inwardPip = -pipTarget;
      f.mcpJoint.rotation.z += (inwardMcp - f.mcpJoint.rotation.z) * Math.min(1, 12 * dt);
      f.pipJoint.rotation.z += (inwardPip - f.pipJoint.rotation.z) * Math.min(1, 14 * dt);
      f.yawPivot.rotation.y += (yawTarget - f.yawPivot.rotation.y) * Math.min(1, 10 * dt);

      f.tipSphere.getWorldPosition(tmpVec);
      const dCenter = tmpVec.distanceTo(focusPoint);
      const threshold = mode === 'ik' ? 0.085 : 0.112;
      const inContact = dCenter < threshold;
      if (inContact) activeContacts++;

      const targetEmissive = inContact ? (isDark ? 0.65 : 0.45) : 0.06;
      f.tipMat.emissiveIntensity += (targetEmissive - f.tipMat.emissiveIntensity) * Math.min(1, 14 * dt);
      f.ringMat.opacity += ((inContact ? 0.55 : 0.0) - f.ringMat.opacity) * Math.min(1, 14 * dt);
      f.contactRing.lookAt(camera.position);
    });

    if (perturbFlash > 0.005) {
      perturbHalo.position.copy(cubeGroup.position);
      perturbHalo.lookAt(camera.position);
      const s = 1.0 + (1.0 - perturbFlash) * 1.4;
      perturbHalo.scale.set(s, s, s);
      perturbHalo.material.opacity = perturbFlash * 0.72;
      perturbFlash *= Math.exp(-3.8 * dt);
    } else {
      perturbHalo.material.opacity = 0;
    }

    for (let i = 0; i < (TRAIL_LEN - 1) * 3; i++) {
      trailPositions[i] = trailPositions[i + 3];
    }
    const tipRef = mode === 'ik'
      ? ikBeacon.position
      : tmpVec.set(0, 0.072, 0).applyQuaternion(cubeGroup.quaternion).add(cubeGroup.position);
    trailPositions[(TRAIL_LEN - 1) * 3] = tipRef.x;
    trailPositions[(TRAIL_LEN - 1) * 3 + 1] = tipRef.y;
    trailPositions[(TRAIL_LEN - 1) * 3 + 2] = tipRef.z;
    trailGeom.attributes.position.needsUpdate = true;

    hudTick += dt;
    if (hudTick > 0.1) {
      hudTick = 0;
      if (hudContacts) hudContacts.textContent = `${activeContacts}/5`;
      if (hudErr) {
        let errVal;
        if (mode === 'reorient') {
          errVal = 2 * Math.acos(Math.min(1, Math.abs(cubeGroup.quaternion.dot(goalQuat))));
          hudErr.textContent = `${errVal.toFixed(2)} rad`;
        } else if (mode === 'ik') {
          errVal = ikBeacon.position.distanceTo(ikTarget) * 1000;
          hudErr.textContent = `${errVal.toFixed(1)} mm`;
        } else {
          errVal = cubePos.distanceTo(homePos) * 100 + cubeAngVel.length() * 0.04;
          hudErr.textContent = `${errVal.toFixed(2)} rad`;
        }
        hudErr.classList.toggle('warn', perturbFlash > 0.25);
      }
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!inView) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (!isDragging && !paused) {
      camYaw += dt * 0.11;
    }

    if (!paused) {
      stepSimulation(dt, elapsed);
    }

    camera.position.set(
      Math.cos(camPitch) * Math.sin(camYaw) * camDist,
      0.13 + Math.sin(camPitch) * camDist,
      Math.cos(camPitch) * Math.cos(camYaw) * camDist
    );
    camera.lookAt(0, 0.11, 0);

    renderer.render(scene, camera);
  }

  animate();
}
})();
