import * as THREE from 'three';
import { createDashboardTexture } from './DashboardTexture.js';

export class Laptop3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.container = canvas.parentElement;

    // 1. Scene & Camera Setup
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      42,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      100
    );

    // Initial Camera Position - Overview of closed laptop
    this.camera.position.set(0, 3.8, 5.8);

    // 2. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // 3. Premium Anodized Aluminum Metallic Materials (Lavender Violet)
    this.unibodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x987AE8,
      metalness: 0.75,
      roughness: 0.28,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
      reflectivity: 0.8
    });

    this.darkBezelMaterial = new THREE.MeshStandardMaterial({
      color: 0x0B0C10,
      metalness: 0.9,
      roughness: 0.15
    });

    this.keyboardDeckMaterial = new THREE.MeshStandardMaterial({
      color: 0xE4DEFA,
      metalness: 0.3,
      roughness: 0.45
    });

    this.chromePortMaterial = new THREE.MeshStandardMaterial({
      color: 0xD0D5DD,
      metalness: 0.95,
      roughness: 0.1
    });

    // 4. Display Screen Texture Setup
    const textureLoader = new THREE.TextureLoader();
    const fallbackCanvasTexture = createDashboardTexture();

    this.screenMaterial = new THREE.MeshStandardMaterial({
      map: fallbackCanvasTexture,
      emissive: 0xffffff,
      emissiveMap: fallbackCanvasTexture,
      emissiveIntensity: 0.7,
      roughness: 0.15,
      metalness: 0.1
    });

    textureLoader.load('/skillspring_dashboard_ui.png', (loadedTex) => {
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.anisotropy = 16;
      this.screenMaterial.map = loadedTex;
      this.screenMaterial.emissiveMap = loadedTex;
      this.screenMaterial.needsUpdate = true;
    });

    // 5. Scene Groups
    this.laptopGroup = new THREE.Group();
    this.lidGroup = new THREE.Group();
    this.scene.add(this.laptopGroup);

    this.initLights();
    this.buildStructurallyIntactLaptop();

    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  initLights() {
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.4);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 2.6);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0001;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7C5CFC, 1.2);
    fillLight.position.set(-6, 5, 4);
    this.scene.add(fillLight);

    const rimLight = new THREE.SpotLight(0xFFFFFF, 3.0);
    rimLight.position.set(0, 10, -4);
    rimLight.angle = Math.PI / 4;
    rimLight.penumbra = 0.8;
    this.scene.add(rimLight);
  }

  /**
   * Constructs the unibody laptop with precise hinge & lid orientation
   */
  buildStructurallyIntactLaptop() {
    const width = 3.8;
    const depth = 2.5;
    const height = 0.16;

    // 1. Base Unibody Bottom Chassis
    const baseGeo = new THREE.BoxGeometry(width, height, depth);
    const baseMesh = new THREE.Mesh(baseGeo, this.unibodyMaterial);
    baseMesh.position.y = height / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.laptopGroup.add(baseMesh);

    // Rubber Feet
    const footGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16);
    const footMat = new THREE.MeshBasicMaterial({ color: 0x111115 });
    [
      [-width / 2 + 0.3, -depth / 2 + 0.3],
      [width / 2 - 0.3, -depth / 2 + 0.3],
      [-width / 2 + 0.3, depth / 2 - 0.3],
      [width / 2 - 0.3, depth / 2 - 0.3]
    ].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, footMat);
      foot.position.set(fx, 0, fz);
      this.laptopGroup.add(foot);
    });

    // Keyboard Deck Inset
    const deckGeo = new THREE.BoxGeometry(width - 0.2, 0.02, depth - 0.3);
    const deckMesh = new THREE.Mesh(deckGeo, this.keyboardDeckMaterial);
    deckMesh.position.set(0, height + 0.006, -0.08);
    this.laptopGroup.add(deckMesh);

    // Trackpad
    const padBorderGeo = new THREE.BoxGeometry(1.24, 0.012, 0.84);
    const padBorderMesh = new THREE.Mesh(padBorderGeo, this.chromePortMaterial);
    padBorderMesh.position.set(0, height + 0.01, 0.72);
    this.laptopGroup.add(padBorderMesh);

    const padGeo = new THREE.BoxGeometry(1.2, 0.014, 0.8);
    const padMesh = new THREE.Mesh(padGeo, this.darkBezelMaterial);
    padMesh.position.set(0, height + 0.012, 0.72);
    this.laptopGroup.add(padMesh);

    // Mechanical Keycaps (Vibrant colors from video)
    const keyColors = [0x4ADE80, 0xA78BFA, 0xFB923C, 0x38BDF8, 0xF43F5E, 0xFACC15];
    const keyRows = 5;
    const keyCols = 14;
    const keyW = 0.21;
    const keyD = 0.21;
    const startX = -((keyCols * keyW) / 2) + keyW / 2;
    const startZ = -0.85;

    for (let r = 0; r < keyRows; r++) {
      for (let c = 0; c < keyCols; c++) {
        if (r === keyRows - 1 && c >= 4 && c <= 9) continue; // Spacebar slot

        const keyGeo = new THREE.BoxGeometry(keyW - 0.025, 0.035, keyD - 0.025);
        const color = keyColors[(r * 3 + c) % keyColors.length];
        const keyMat = new THREE.MeshStandardMaterial({
          color: color,
          roughness: 0.35,
          metalness: 0.1
        });
        const keyMesh = new THREE.Mesh(keyGeo, keyMat);
        keyMesh.position.set(
          startX + c * keyW,
          height + 0.022,
          startZ + r * keyD
        );
        this.laptopGroup.add(keyMesh);
      }
    }

    // Spacebar
    const spacebarGeo = new THREE.BoxGeometry(keyW * 6 - 0.03, 0.035, keyD - 0.025);
    const spacebarMat = new THREE.MeshStandardMaterial({ color: 0xA78BFA, roughness: 0.3 });
    const spacebarMesh = new THREE.Mesh(spacebarGeo, spacebarMat);
    spacebarMesh.position.set(0, height + 0.022, startZ + (keyRows - 1) * keyD);
    this.laptopGroup.add(spacebarMesh);

    // Speaker Grilles
    [-width / 2 + 0.25, width / 2 - 0.25].forEach((spkX) => {
      for (let i = 0; i < 18; i++) {
        const dotGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8);
        const dotMesh = new THREE.Mesh(dotGeo, this.darkBezelMaterial);
        dotMesh.position.set(spkX, height + 0.01, -0.8 + i * 0.08);
        this.laptopGroup.add(dotMesh);
      }
    });

    // Side I/O Ports
    [-width / 2 - 0.005, width / 2 + 0.005].forEach((sideX) => {
      for (let i = 0; i < 2; i++) {
        const portGeo = new THREE.BoxGeometry(0.02, 0.05, 0.14);
        const portMesh = new THREE.Mesh(portGeo, this.chromePortMaterial);
        portMesh.position.set(sideX, height / 2, -0.4 + i * 0.3);
        this.laptopGroup.add(portMesh);
      }
    });

    // 2. Rear Cylindrical Hinge Pivot
    // Pivot at rear of laptop: (0, height, -depth / 2)
    const hingeGeo = new THREE.CylinderGeometry(0.065, 0.065, width - 0.4, 24);
    const hingeMesh = new THREE.Mesh(hingeGeo, this.unibodyMaterial);
    hingeMesh.rotation.z = Math.PI / 2;
    hingeMesh.position.set(0, height, -depth / 2);
    this.laptopGroup.add(hingeMesh);

    // 3. HINGED UPPER DISPLAY ASSEMBLY
    this.lidGroup.position.set(0, height, -depth / 2);
    this.laptopGroup.add(this.lidGroup);

    const lidH = depth;
    const lidT = 0.07;

    // Outer Aluminum Shell of Lid
    // When lid is CLOSED (rotation.x = 0), lid extends forward along +Z from pivot (0, 0, 0) to (0, 0, lidH)
    const lidGeo = new THREE.BoxGeometry(width, lidT, lidH);
    const lidMesh = new THREE.Mesh(lidGeo, this.unibodyMaterial);
    lidMesh.position.set(0, lidT / 2, lidH / 2);
    lidMesh.castShadow = true;
    this.lidGroup.add(lidMesh);

    // Inner Dark Display Bezel (Facing DOWN towards keyboard when closed)
    const bezelGeo = new THREE.PlaneGeometry(width - 0.04, lidH - 0.04);
    const bezelMesh = new THREE.Mesh(bezelGeo, this.darkBezelMaterial);
    bezelMesh.rotation.x = Math.PI / 2; // Facing down towards keyboard
    bezelMesh.position.set(0, -0.001, lidH / 2);
    this.lidGroup.add(bezelMesh);

    // Display Screen (Active SkillSpring UI Dashboard)
    const screenGeo = new THREE.PlaneGeometry(width - 0.28, lidH - 0.28);
    const screenMesh = new THREE.Mesh(screenGeo, this.screenMaterial);
    screenMesh.rotation.x = Math.PI / 2; // Facing down towards keyboard when closed
    screenMesh.rotation.z = Math.PI;    // Upright texture orientation
    screenMesh.position.set(0, -0.003, lidH / 2);
    this.lidGroup.add(screenMesh);

    // Webcam Lens
    const camGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.01, 16);
    const camMat = new THREE.MeshBasicMaterial({ color: 0x059669 });
    const camMesh = new THREE.Mesh(camGeo, camMat);
    camMesh.position.set(0, -0.004, lidH - 0.1);
    this.lidGroup.add(camMesh);

    // INITIAL STATE AT SCROLL = 0: COMPLETELY CLOSED FLAT
    this.lidGroup.rotation.x = 0;

    // Floor Soft Shadow Plane
    const shadowGeo = new THREE.PlaneGeometry(14, 14);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.18 });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.01;
    shadowMesh.receiveShadow = true;
    this.scene.add(shadowMesh);
  }

  /**
   * Scroll-Driven Hinge Animation
   * Front lip of lid lifts UP from trackpad and swings BACKWARDS toward rear hinge
   */
  updateScrollProgress(progress) {
    // 1. Lid Hinge Opening Angle (0.0 -> 0.45 scroll progress)
    // Front edge lifts up and rotates BACKWARDS around rear hinge (-X axis rotation)
    const maxOpenAngle = Math.PI * 0.58; // ~105 degrees open backward
    const targetLidAngle = -Math.min(progress / 0.42, 1.0) * maxOpenAngle;

    // Smooth physics lerp
    this.lidGroup.rotation.x = THREE.MathUtils.lerp(this.lidGroup.rotation.x, targetLidAngle, 0.12);

    // Subtle chassis rotation on scroll
    this.laptopGroup.rotation.y = THREE.MathUtils.lerp(
      this.laptopGroup.rotation.y,
      Math.sin(progress * Math.PI * 2) * 0.04,
      0.05
    );

    // 2. Camera Trajectory Keyframes
    let targetCamX = 0;
    let targetCamY = 3.6;
    let targetCamZ = 5.6;

    let targetLookX = 0;
    let targetLookY = 0.4;
    let targetLookZ = 0;

    if (progress < 0.2) {
      // Stage 1: Closed laptop overview -> front lip lifts
      const t = progress / 0.2;
      targetCamX = 0;
      targetCamY = THREE.MathUtils.lerp(3.6, 2.8, t);
      targetCamZ = THREE.MathUtils.lerp(5.6, 5.2, t);
      targetLookY = THREE.MathUtils.lerp(0.4, 0.7, t);
    } else if (progress < 0.5) {
      // Stage 2: Lid swings open backward, camera lowers to front display view
      const t = (progress - 0.2) / 0.3;
      targetCamX = 0;
      targetCamY = THREE.MathUtils.lerp(2.8, 1.25, t);
      targetCamZ = THREE.MathUtils.lerp(5.2, 4.6, t);
      targetLookY = 1.1;
    } else if (progress < 0.75) {
      // Stage 3: Camera zooms into screen display UI (shifted left for spec callouts)
      const t = (progress - 0.5) / 0.25;
      targetCamX = THREE.MathUtils.lerp(0, -0.65, t);
      targetCamY = THREE.MathUtils.lerp(1.25, 1.2, t);
      targetCamZ = THREE.MathUtils.lerp(4.6, 3.2, t);
      targetLookX = THREE.MathUtils.lerp(0, -0.35, t);
      targetLookY = 1.18;
    } else if (progress < 0.9) {
      // Stage 4: Orbit to side profile (ports, audio grilles view)
      const t = (progress - 0.75) / 0.15;
      targetCamX = THREE.MathUtils.lerp(-0.65, -3.1, t);
      targetCamY = THREE.MathUtils.lerp(1.2, 0.85, t);
      targetCamZ = THREE.MathUtils.lerp(3.2, 2.5, t);
      targetLookX = 0;
      targetLookY = 0.85;
    } else {
      // Stage 5: Exit into features section
      const t = (progress - 0.9) / 0.1;
      targetCamX = THREE.MathUtils.lerp(-3.1, 0, t);
      targetCamY = THREE.MathUtils.lerp(0.85, 3.8, t);
      targetCamZ = THREE.MathUtils.lerp(2.5, 5.8, t);
      targetLookY = 0.4;
    }

    // Camera interpolation
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, 0.08);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, 0.08);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, 0.08);

    const currentLook = new THREE.Vector3(targetLookX, targetLookY, targetLookZ);
    this.camera.lookAt(currentLook);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
