import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createDashboardTexture } from './DashboardTexture.js';
import { createLidMarkTexture, createSheenTexture, createContactShadowTexture, createCardShadowTexture } from './StudioTextures.js';

import { CAMERA_KEYS, SCREENS, POP_CARDS, RISE, LID_OPEN, SCREEN_ON, BEAT_LENGTH, beatRange } from '../journey.js';

const SCREEN_ASPECT = 1600 / 1000;
const MAX_LID_ANGLE = Math.PI * 0.57; // ~103 degrees

/**
 * Flat rounded rectangle in the XY plane with 0..1 UVs (ShapeGeometry's own
 * UVs are in shape units, which would stretch any texture).
 */
function roundedRectGeometry(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  }
  return geo;
}

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

export class Laptop3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.container = canvas.parentElement;

    // 1. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      30,
      this.container.clientWidth / this.container.clientHeight,
      1, // near plane at 1 (the camera never gets closer): keeps the thin screen layers from z-fighting
      100
    );
    this.camera.position.set(...CAMERA_KEYS[0].cam);
    this.currentLook = new THREE.Vector3(...CAMERA_KEYS[0].look);
    this.camera.lookAt(this.currentLook);

    // Framing helpers: a scratch camera to measure the laptop's on-screen size,
    // and the eased 2D view offset (px) that places it in the free screen area
    this.measureCamera = this.camera.clone();
    this.laptopBox = new THREE.Box3();
    this.corner = new THREE.Vector3();
    this.viewOffset = [0, 0];
    this.riseOffset = -10000; // starts out of view
    this.safeAreas = null;

    // Latest scroll progress (0..1). Written on scroll, eased toward every frame in render().
    this.scrollProgress = 0;

    // 2. Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    // Render at least 1.5x so the dark edges stay clean on 1x screens (capped at 2x)
    this.renderer.setPixelRatio(Math.min(2, Math.max(window.devicePixelRatio, 1.5)));
    this.renderer.localClippingEnabled = true; // card shadows are clipped to the display
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap; // honours shadow.radius for a soft studio shadow
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // 3. Materials: space black anodised aluminium, lit by a studio environment map
    //    so the metal picks up real reflections instead of reading as plastic.
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(this.renderer), 0.04).texture;
    pmrem.dispose();

    this.unibodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x2c2e33,
      metalness: 0.88,
      roughness: 0.4,
      clearcoat: 0.18,
      clearcoatRoughness: 0.45,
      envMapIntensity: 1.05
    });
    this.deckMaterial = new THREE.MeshStandardMaterial({ color: 0x1b1c20, metalness: 0.5, roughness: 0.7 });
    this.keyMaterial = new THREE.MeshStandardMaterial({ color: 0x121316, metalness: 0.1, roughness: 0.62 });
    this.trackpadMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x36383e,
      metalness: 0.55,
      roughness: 0.26,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2
    });
    this.darkBezelMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x060608,
      metalness: 0.2,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.06
    });
    this.portMaterial = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, metalness: 0.3, roughness: 0.8 });

    // 4. Screen: unlit so the app screenshots read bright; starts "off" (dark) and powers on
    //    as the lid opens. A drawn placeholder shows until each screenshot has loaded.
    this.placeholderTexture = createDashboardTexture();
    this.screenTextures = SCREENS.map(() => null);
    // Load in journey order, one after another, so the first screens arrive first
    const loader = new THREE.TextureLoader();
    const loadFrom = (i) => {
      if (i >= SCREENS.length) return;
      loader.load(SCREENS[i].src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        this.screenTextures[i] = tex;
        if (this.shownScreen === i) this.screenMaterial.map = tex;
        loadFrom(i + 1);
      }, undefined, () => loadFrom(i + 1));
    };
    loadFrom(0);
    this.shownScreen = 0;
    this.screenMaterial = new THREE.MeshBasicMaterial({ map: this.placeholderTexture, toneMapped: false });
    this.screenMaterial.color.setScalar(0.008);
    // A second layer over the display fades the next screen in (crossfade, no hard cuts)
    this.fadeMaterial = new THREE.MeshBasicMaterial({
      map: this.placeholderTexture,
      toneMapped: false,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.fadingTo = -1;

    // 5. Scene groups
    this.laptopGroup = new THREE.Group();
    this.lidGroup = new THREE.Group();
    this.scene.add(this.laptopGroup);

    this.initLights();
    this.buildStructurallyIntactLaptop();

    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  initLights() {
    // The environment map does most of the lighting; these add shape and the floor shadow
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1e, 0.3));

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.6);
    keyLight.position.set(-2, 14, 4); // high and slightly left: a short, soft shadow close to the laptop
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.radius = 14;
    keyLight.shadow.bias = -0.0002;
    this.scene.add(keyLight);

    // Gold rims grazing the edges from behind on both sides: on the black silk
    // stage they draw the space black outline in drawcord gold
    const rimLight = new THREE.DirectionalLight(0xd9a634, 5.5);
    rimLight.position.set(7, 2.2, -4);
    this.scene.add(rimLight);
    const rimLeft = new THREE.DirectionalLight(0xd4a232, 4.2);
    rimLeft.position.set(-7, 2.2, -4);
    this.scene.add(rimLeft);
  }

  /**
   * Builds the laptop: rounded aluminium base with an instanced keyboard,
   * glass trackpad, rear hinge, and a lid that pivots open from the hinge with
   * the display, a glass sheen and the pop-out UI cards on it.
   */
  buildStructurallyIntactLaptop() {
    const width = 3.8;
    const depth = 2.6;
    const deckTop = 0.13; // top of the base; the lid closes onto it

    // Base: one rounded unibody slab
    const baseMesh = new THREE.Mesh(new RoundedBoxGeometry(width, deckTop, depth, 5, 0.05), this.unibodyMaterial);
    baseMesh.position.y = deckTop / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.laptopGroup.add(baseMesh);

    // Keyboard well, recessed and darker than the deck
    const well = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, 0.004, 1.34), this.deckMaterial);
    well.position.set(0, deckTop + 0.001, -0.42);
    this.laptopGroup.add(well);

    // Keys: one instanced mesh of softly rounded caps
    const keyRows = 6;
    const keyCols = 15;
    const keyW = 0.215;
    const keyD = 0.2;
    const startX = -((keyCols * keyW) / 2) + keyW / 2;
    const startZ = -0.98;
    const keyGeo = new RoundedBoxGeometry(keyW - 0.035, 0.024, keyD - 0.04, 2, 0.008);
    const slots = [];
    for (let r = 0; r < keyRows; r++) {
      for (let c = 0; c < keyCols; c++) {
        if (r === keyRows - 1 && c >= 4 && c <= 10) continue; // spacebar slot
        slots.push([startX + c * keyW, startZ + r * keyD]);
      }
    }
    const keys = new THREE.InstancedMesh(keyGeo, this.keyMaterial, slots.length);
    const m = new THREE.Matrix4();
    slots.forEach(([x, z], i) => keys.setMatrixAt(i, m.makeTranslation(x, deckTop + 0.008, z)));
    this.laptopGroup.add(keys);
    const spacebar = new THREE.Mesh(new RoundedBoxGeometry(keyW * 7 - 0.035, 0.024, keyD - 0.04, 2, 0.008), this.keyMaterial);
    spacebar.position.set(startX + 7 * keyW, deckTop + 0.008, startZ + (keyRows - 1) * keyD);
    this.laptopGroup.add(spacebar);

    // Glass trackpad
    const pad = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.006, 0.82, 2, 0.003), this.trackpadMaterial);
    pad.position.set(0, deckTop + 0.001, 0.74);
    this.laptopGroup.add(pad);

    // Right-side I/O (seen when the camera swings round)
    const sideX = width / 2 + 0.002;
    [
      { h: 0.04, len: 0.16, z: -0.7 },
      { h: 0.026, len: 0.09, z: -0.45 },
      { h: 0.026, len: 0.09, z: -0.3 },
      { h: 0.02, len: 0.26, z: 0.0 },
      { h: 0.026, len: 0.06, z: 0.35 }
    ].forEach(({ h, len, z }) => {
      const port = new THREE.Mesh(new RoundedBoxGeometry(0.012, h, len, 2, 0.005), this.portMaterial);
      port.position.set(sideX, deckTop / 2, z);
      this.laptopGroup.add(port);
    });

    // Speaker grilles: instanced perforations either side of the keyboard
    const dotGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.003, 8);
    const dots = new THREE.InstancedMesh(dotGeo, this.portMaterial, 2 * 16 * 3);
    let d = 0;
    [-width / 2 + 0.13, width / 2 - 0.13].forEach((spkX) => {
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 3; j++) {
          dots.setMatrixAt(d++, m.makeTranslation(spkX + (j - 1) * 0.032, deckTop + 0.0005, -1.0 + i * 0.075));
        }
      }
    });
    this.laptopGroup.add(dots);

    // Rear hinge
    const hingeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, width - 0.7, 32), this.unibodyMaterial);
    hingeMesh.rotation.z = Math.PI / 2;
    hingeMesh.position.set(0, deckTop, -depth / 2 + 0.03);
    this.laptopGroup.add(hingeMesh);

    // Lid assembly, pivoting at the rear hinge
    this.lidGroup.position.set(0, deckTop, -depth / 2);
    this.laptopGroup.add(this.lidGroup);

    const lidH = depth;
    const lidT = 0.05;

    // Outer shell. Closed: the lid lies flat, extending forward (+Z) from the hinge.
    const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(width, lidT, lidH, 5, 0.022), this.unibodyMaterial);
    lidMesh.position.set(0, lidT / 2, lidH / 2);
    lidMesh.castShadow = true;
    this.lidGroup.add(lidMesh);

    // Tone-on-tone SkillMantle mark on the back of the lid (visible as the closed laptop rises)
    const mark = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.5),
      new THREE.MeshPhysicalMaterial({
        map: createLidMarkTexture(),
        transparent: true,
        metalness: 0.95,
        roughness: 0.18,
        envMapIntensity: 1.3
      })
    );
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(0, lidT + 0.0035, lidH / 2);
    this.lidGroup.add(mark);

    // Glossy black glass across the inside of the lid
    // Inset from the shell's rounded edge with matching rounded corners, so no black shows past the aluminium
    const glassW = width - 0.07;
    const glassH = lidH - 0.07;
    const bezelMesh = new THREE.Mesh(roundedRectGeometry(glassW, glassH, 0.045), this.darkBezelMaterial);
    bezelMesh.rotation.x = Math.PI / 2;
    bezelMesh.position.set(0, -0.0004, lidH / 2);
    this.lidGroup.add(bezelMesh);

    // Display. With only the X rotation, the texture's top edge points at the lid's
    // front lip (+Z), which becomes "up" once the lid swings open. 16:10 like the
    // screenshots; the spare height goes into the top bezel (with the webcam).
    const screenW = width - 0.26;
    const screenH = screenW / SCREEN_ASPECT;
    const screenCenterZ = lidH / 2 - 0.06;
    this.screenGeometry = { screenW, screenH, screenCenterZ };
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), this.screenMaterial);
    screenMesh.rotation.x = Math.PI / 2;
    screenMesh.position.set(0, -0.0008, screenCenterZ);
    this.lidGroup.add(screenMesh);

    const fadeMesh = new THREE.Mesh(screenMesh.geometry, this.fadeMaterial);
    fadeMesh.rotation.x = Math.PI / 2;
    fadeMesh.position.set(0, -0.0011, screenCenterZ);
    fadeMesh.renderOrder = 1;
    this.lidGroup.add(fadeMesh);

    // A faint diagonal sheen on the glass, so the display reads as glass, not a sticker
    this.sheenMaterial = new THREE.MeshBasicMaterial({
      map: createSheenTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const sheen = new THREE.Mesh(roundedRectGeometry(glassW, glassH, 0.045), this.sheenMaterial);
    sheen.rotation.x = Math.PI / 2;
    sheen.position.set(0, -0.0014, lidH / 2);
    sheen.renderOrder = 2;
    this.lidGroup.add(sheen);

    // Webcam in the top bezel
    const camDot = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), this.portMaterial);
    camDot.rotation.x = Math.PI / 2;
    camDot.position.set(0, -0.0009, screenCenterZ + screenH / 2 + 0.1);
    this.lidGroup.add(camDot);

    this.lidGroup.rotation.x = 0; // closed at scroll = 0

    this.buildPopCards();

    // Floor: a soft contact shadow right under the laptop, plus the key light's cast shadow
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 1.5, depth * 1.6),
      new THREE.MeshBasicMaterial({ map: createContactShadowTexture(), transparent: true, depthWrite: false, toneMapped: false })
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.002;
    this.scene.add(contact);

    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.001;
    shadowMesh.receiveShadow = true;
    this.scene.add(shadowMesh);
  }

  /**
   * The signature moment: at four beats a real UI card, cut from that beat's
   * screenshot, lifts out of the display toward the viewer, casting a soft
   * shadow on the screen below it, then settles back.
   */
  buildPopCards() {
    const { screenW, screenH, screenCenterZ } = this.screenGeometry;
    this.cardsGroup = new THREE.Group();
    this.lidGroup.add(this.cardsGroup);
    const shadowTex = createCardShadowTexture();

    // The display's edges as clipping planes in lid space (normals point inward)
    this.screenClipLocal = [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), screenW / 2),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), screenW / 2),
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -(screenCenterZ - screenH / 2)),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), screenCenterZ + screenH / 2)
    ];
    this.screenClip = this.screenClipLocal.map((p) => p.clone());

    this.popCards = POP_CARDS.map((card) => {
      const [x, y, w, h] = card.rect;
      const cw = (w / 1600) * screenW;
      const ch = (h / 1000) * screenH;
      const group = new THREE.Group();
      group.position.set(((x + w / 2) / 1600 - 0.5) * screenW, 0, screenCenterZ + screenH / 2 - ((y + h / 2) / 1000) * screenH);
      group.visible = false;

      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
        clippingPlanes: this.screenClip
      });
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(cw * 1.18, ch * 1.3), shadowMat);
      shadow.rotation.x = Math.PI / 2;
      shadow.position.y = -0.0017;
      shadow.renderOrder = 3;
      group.add(shadow);

      const faceMat = new THREE.MeshBasicMaterial({ toneMapped: false });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), faceMat);
      face.rotation.x = Math.PI / 2;
      face.renderOrder = 4;
      group.add(face);

      this.cardsGroup.add(group);
      return {
        ...card,
        screenIndex: SCREENS.findIndex((s) => s.src.endsWith(`${card.frame}.jpg`)),
        group, face, faceMat, shadow, shadowMat, lift: 0, textured: false
      };
    });
  }

  /** Crops a loaded screenshot texture down to one card's rectangle. */
  cardTextureFor(card) {
    const source = this.screenTextures[card.screenIndex];
    if (!source) return null;
    const [x, y, w, h] = card.rect;
    const tex = source.clone();
    tex.repeat.set(w / 1600, h / 1000);
    tex.offset.set(x / 1600, 1 - (y + h) / 1000);
    tex.needsUpdate = true;
    return tex;
  }

  /** Lifts each card while its frame is fully on screen inside its window, eased per frame. */
  stepPopCards(progress, brightness) {
    if (!this.popCards) return;
    this.lidGroup.updateMatrixWorld();
    this.screenClipLocal.forEach((p, i) => this.screenClip[i].copy(p).applyMatrix4(this.lidGroup.matrixWorld));
    this.popCards.forEach((card) => {
      if (!card.textured) {
        const tex = this.cardTextureFor(card);
        if (tex) {
          card.faceMat.map = tex;
          card.faceMat.needsUpdate = true;
          card.textured = true;
        }
      }
      const [start, end] = beatRange(card.beat);
      const frameShown = this.shownScreen === card.screenIndex && this.fadingTo === -1;
      const inWindow = progress > start + BEAT_LENGTH * card.liftAt && progress < end - BEAT_LENGTH * 0.12;
      const target = card.textured && frameShown && inWindow ? 1 : 0;
      card.lift = THREE.MathUtils.lerp(card.lift, target, 0.07);
      if (Math.abs(card.lift - target) < 0.001) card.lift = target;

      const t = smooth(card.lift);
      card.group.visible = card.lift > 0.002;
      card.face.position.y = -0.003 - t * 0.6;           // toward the viewer
      card.face.position.z = t * 0.03;                     // a touch upward
      card.face.scale.setScalar(1 + t * (card.grow ?? 0.1));
      card.face.rotation.z = t * card.tilt;                 // slight in-plane turn
      card.faceMat.color.setScalar(brightness);
      card.shadow.position.z = -t * 0.12;                  // shadow falls below the lifted card
      card.shadow.scale.setScalar(1 + t * ((card.grow ?? 0.1) + 0.02));
      card.shadowMat.opacity = t * 0.7;
    });
  }

  /**
   * Records the latest scroll progress (0..1). The actual easing happens in
   * render(), so the lid and camera keep settling after scrolling stops.
   */
  updateScrollProgress(progress) {
    this.scrollProgress = progress;
  }

  /** Index into SCREENS of the journey screen that belongs at this scroll progress. */
  screenIndexFor(progress) {
    let idx = 0;
    SCREENS.forEach(({ from }, i) => {
      if (progress >= from) idx = i;
    });
    return idx;
  }

  /** Camera position and look target for a scroll progress, from CAMERA_KEYS. */
  cameraTargetsFor(progress) {
    let i = 0;
    while (i < CAMERA_KEYS.length - 2 && progress > CAMERA_KEYS[i + 1].p) i++;
    const a = CAMERA_KEYS[i];
    const b = CAMERA_KEYS[i + 1];
    const t = smooth(clamp01((progress - a.p) / (b.p - a.p)));
    const mix = (u, v) => u.map((x, k) => x + (v[k] - x) * t);
    return {
      camPos: mix(a.cam, b.cam),
      look: mix(a.look, b.look),
      side: (a.side || 0) + ((b.side || 0) - (a.side || 0)) * t
    };
  }

  /**
   * Screen-space areas (CSS px) the laptop must stay inside: `idle` when no step
   * text is showing, `step` while one is (beside the laptop on wide screens,
   * below it on phones). Measured from the DOM by main.js on load and resize.
   */
  setSafeAreas(areas) {
    this.safeAreas = areas;
  }

  /** Pixel bounding box of the laptop as seen from a camera at camPos aiming at look. */
  projectedBounds(camPos, look) {
    const cam = this.measureCamera;
    cam.aspect = this.camera.aspect;
    cam.updateProjectionMatrix();
    cam.position.set(...camPos);
    cam.lookAt(look[0], look[1], look[2]);
    cam.updateMatrixWorld();

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const { min, max } = this.laptopBox;
    let l = Infinity, r = -Infinity, top = Infinity, bottom = -Infinity;
    for (let k = 0; k < 8; k++) {
      this.corner.set(k & 1 ? max.x : min.x, k & 2 ? max.y : min.y, k & 4 ? max.z : min.z).project(cam);
      const px = (this.corner.x + 1) / 2 * w;
      const py = (1 - this.corner.y) / 2 * h;
      l = Math.min(l, px); r = Math.max(r, px);
      top = Math.min(top, py); bottom = Math.max(bottom, py);
    }
    return { l, r, top, bottom, w: r - l, h: bottom - top, cx: (l + r) / 2, cy: (top + bottom) / 2 };
  }

  /**
   * Fits the keyframed shot into the free screen area: pulls the camera back
   * along its view line until the laptop fits, then returns the 2D view offset
   * that centres it there (on phones, it may also move in to fill the space).
   */
  frameIntoSafeArea({ camPos: shotPos, look, side }) {
    const vw = this.container.clientWidth;
    const vh = this.container.clientHeight;
    const areas = this.safeAreas || {
      idle: { left: 0, right: vw, top: 0, bottom: vh },
      step: { left: 0, right: vw, top: 0, bottom: vh }
    };
    const lerp = (key) => areas.idle[key] + (areas.step[key] - areas.idle[key]) * side;
    const area = { left: lerp('left'), right: lerp('right'), top: lerp('top'), bottom: lerp('bottom') };
    const areaW = Math.max(1, area.right - area.left);
    const areaH = Math.max(1, area.bottom - area.top);
    const portrait = this.camera.aspect <= 1; // matches the stacked layout in style.css
    // On phones the steps are shot nearly straight on, so when the camera moves
    // in close the crop falls evenly on both sides of the base
    const camPos = portrait ? [shotPos[0] * (1 - side), shotPos[1], shotPos[2]] : shotPos;

    // Distance: projected size scales roughly with 1/distance, so a few passes converge
    let pos = camPos;
    for (let pass = 0; pass < 3; pass++) {
      const box = this.projectedBounds(pos, look);
      // On phones the base may run past the screen edges while a step shows, so
      // the display itself fills the width and its screens stay readable
      const widthAllowance = portrait ? 0.94 + 0.42 * side : 0.94;
      let scale = Math.max(box.w / (areaW * widthAllowance), box.h / (areaH * 0.94));
      if (!portrait || side < 0.5) scale = Math.max(1, scale);  // only phones may move in
      scale = Math.max(0.7, scale);
      if (Math.abs(scale - 1) < 0.005) break;
      pos = look.map((x, k) => x + (pos[k] - x) * scale);
    }

    // Offset: centre in the free area while step text shows, otherwise keep the
    // keyframed composition and only nudge it back inside the area
    const box = this.projectedBounds(pos, look);
    const wantX = vw / 2 + ((area.left + area.right) / 2 - vw / 2) * side;
    const wantY = box.cy + ((area.top + area.bottom) / 2 - box.cy) * (portrait ? side : 0);
    let ox = box.cx - wantX;
    let oy = box.cy - wantY;
    if (box.w <= areaW) ox = Math.min(Math.max(ox, box.r - area.right), box.l - area.left);
    oy = Math.min(Math.max(oy, box.bottom - area.bottom), box.top - area.top);
    return { camPos: pos, look, offset: [ox, oy] };
  }

  /**
   * Scroll-driven animation, one easing step per frame: lid hinge, screen
   * power-on and camera path.
   */
  stepTowardScrollTarget(progress) {
    // Lid swings open backwards around the rear hinge
    const lidT = smooth(clamp01((progress - LID_OPEN[0]) / (LID_OPEN[1] - LID_OPEN[0])));
    this.lidGroup.rotation.x = THREE.MathUtils.lerp(this.lidGroup.rotation.x, -lidT * MAX_LID_ANGLE, 0.12);

    // Screen powers on once the lid is open
    const on = smooth(clamp01((progress - SCREEN_ON[0]) / (SCREEN_ON[1] - SCREEN_ON[0])));
    const brightness = THREE.MathUtils.lerp(this.screenMaterial.color.r, 0.008 + on * 0.992, 0.14);
    this.screenMaterial.color.setScalar(brightness);
    this.fadeMaterial.color.setScalar(brightness);
    this.sheenMaterial.opacity = 0.05 + on * 0.06;

    // Screen changes crossfade: the next screen fades in on the top layer, then
    // becomes the base. A screen that hasn't loaded yet is waited for.
    const wanted = this.screenIndexFor(progress);
    if (wanted !== this.shownScreen && this.screenTextures[wanted]) {
      if (this.fadingTo !== wanted) {
        this.fadingTo = wanted;
        this.fadeMaterial.map = this.screenTextures[wanted];
        this.fadeMaterial.opacity = 0;
      }
      this.fadeMaterial.opacity = Math.min(1, this.fadeMaterial.opacity + 0.06);
      if (this.fadeMaterial.opacity >= 1) {
        this.shownScreen = wanted;
        this.screenMaterial.map = this.screenTextures[wanted];
        this.fadeMaterial.opacity = 0;
        this.fadingTo = -1;
      }
    } else if (wanted === this.shownScreen && this.fadingTo !== -1) {
      this.fadeMaterial.opacity = Math.max(0, this.fadeMaterial.opacity - 0.06);
      if (this.fadeMaterial.opacity === 0) this.fadingTo = -1;
    }

    this.stepPopCards(progress, brightness);

    // Camera follows the keyframed path. The lifted cards are left out of the
    // laptop's bounds so a card popping out doesn't make the camera pull back.
    this.lidGroup.remove(this.cardsGroup);
    this.laptopBox.setFromObject(this.laptopGroup);
    this.lidGroup.add(this.cardsGroup);
    const { camPos, look, offset } = this.frameIntoSafeArea(this.cameraTargetsFor(progress));
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camPos[0], 0.08);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camPos[1], 0.08);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, camPos[2], 0.08);
    this.currentLook.lerp(new THREE.Vector3(...look), 0.08);
    this.camera.lookAt(this.currentLook);

    this.viewOffset[0] = THREE.MathUtils.lerp(this.viewOffset[0], offset[0], 0.08);
    this.viewOffset[1] = THREE.MathUtils.lerp(this.viewOffset[1], offset[1], 0.08);
    const vw = this.container.clientWidth;
    const vh = this.container.clientHeight;

    // Arrival: the laptop starts below the fold and rises into its framed spot
    const rise = smooth(clamp01((progress - RISE[0]) / (RISE[1] - RISE[0])));
    this.riseOffset = THREE.MathUtils.lerp(this.riseOffset, (1 - rise) * -0.62 * vh, 0.1);
    this.camera.setViewOffset(vw, vh, this.viewOffset[0], this.viewOffset[1] + this.riseOffset, vw, vh);
  }

  render() {
    this.stepTowardScrollTarget(this.scrollProgress);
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
