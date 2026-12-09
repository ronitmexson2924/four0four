import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createDashboardTexture } from './DashboardTexture.js';
import { createLidMarkTexture, createSheenTexture, createContactShadowTexture, createCardShadowTexture, createCursorTexture, createClickRingTexture, createKeyLegendTexture } from './StudioTextures.js';

import { CAMERA_KEYS, SCREENS, POP_CARDS, POP_UP, POP_DOWN, CLICK_END, RISE, LID_OPEN, SCREEN_ON } from '../journey.js';

const SCREEN_ASPECT = 1600 / 1000;
const MAX_LID_ANGLE = Math.PI * 0.57; // ~103 degrees
// How far below its framed spot the closed laptop waits on the first screen
// (fraction of the viewport height): low enough that only the lid peeks in
const PEEK = -0.3;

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
  const geo = new THREE.ShapeGeometry(shape, 20);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  }
  return geo;
}

/**
 * The MacBook notch: a black tab hanging from the top edge of the display,
 * with rounded lower corners and small concave fillets where it meets the
 * bezel. Top edge at y = 0, hanging down to y = -h.
 */
function notchGeometry(w, h, r, f) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  shape.moveTo(-hw - f, 0.02);
  shape.lineTo(-hw - f, 0);
  shape.absarc(-hw - f, -f, f, Math.PI / 2, 0, true);
  shape.lineTo(-hw, -h + r);
  shape.absarc(-hw + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  shape.lineTo(hw - r, -h);
  shape.absarc(hw - r, -h + r, r, Math.PI * 1.5, Math.PI * 2, false);
  shape.lineTo(hw, -f);
  shape.absarc(hw + f, -f, f, Math.PI, Math.PI / 2, true);
  shape.lineTo(hw + f, 0.02);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 32);
}

/**
 * A flat slab with rounded corners in plan and a small bevel on every edge,
 * lying on the XZ plane from y = 0 to y = thickness (the MacBook body shape).
 */
function slabGeometry(w, d, thickness, radius, bevel) {
  const shape = new THREE.Shape();
  const iw = w - bevel * 2;
  const id = d - bevel * 2;
  const r = radius - bevel;
  const x = -iw / 2;
  const y = -id / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + iw - r, y);
  shape.absarc(x + iw - r, y + r, r, -Math.PI / 2, 0);
  shape.lineTo(x + iw, y + id - r);
  shape.absarc(x + iw - r, y + id - r, r, 0, Math.PI / 2);
  shape.lineTo(x + r, y + id);
  shape.absarc(x + r, y + id - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 8,
    curveSegments: 40
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  return geo;
}

/** The two aluminium finishes, keyed by the theme's --laptop-finish. */
const FINISHES = {
  // SkillMantle yellow, matte painted aluminium like the citrus laptop in the
  // reference video; ink keys
  citrus: { body: 0xf7c22a, hinge: 0xd9a51c, pad: 0xf8cb45, roughness: 0.6, metalness: 0.2, env: 0.45, keys: 0x2b2a33 },
  // MacBook Pro space black: dark anodised aluminium with a soft satin sheen,
  // black keys in a black keyboard well
  black: { body: 0x232428, hinge: 0x121215, pad: 0x131417, padRoughness: 0.55, roughness: 0.44, metalness: 0.55, env: 0.4, keys: 0x050506, keyRoughness: 0.72, polishedMark: true },
  silver: { body: 0xc8cace, hinge: 0x2a2b2e, pad: 0xd0d2d5, roughness: 0.34, polishedMark: true },
  // painted lilac with pastel keys, as in the reference video
  lilac: { body: 0xb9a8e8, hinge: 0x8e7fc4, pad: 0xc4b6ee, roughness: 0.5, metalness: 0.35, pastelKeys: true }
};

/** Pastel keycap colours for the lilac finish (orange, butter, mint, peach). */
const PASTEL_KEYS = [0xe8822f, 0xeec13a, 0x4fb56c, 0xef9a5c, 0x6cc289, 0xe9a93a];

const smooth = (t) => t * t * (3 - 2 * t);
// A per-frame easing factor tuned at 60fps, made frame-rate independent
const ease = (f, dt) => 1 - Math.pow(1 - f, dt * 60);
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
    this.lookTarget = new THREE.Vector3();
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
    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    // 3. Materials: space black anodised aluminium, lit by a studio environment map
    //    so the metal picks up real reflections instead of reading as plastic.
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(this.renderer), 0.04).texture;
    pmrem.dispose();

    this.unibodyMaterial = new THREE.MeshPhysicalMaterial({
      color: FINISHES.black.body,
      metalness: 0.86,
      roughness: FINISHES.black.roughness,
      clearcoat: 0,
      envMapIntensity: 0.8
    });
    // The lid shell: the same aluminium, but matte and with fewer reflections, so
    // its rounded edge around the display doesn't catch the studio light as a
    // bright line along the top
    this.lidMaterial = this.unibodyMaterial.clone();
    this.lidMaterial.envMapIntensity = 0.3;
    this.hingeMaterial = new THREE.MeshStandardMaterial({ color: FINISHES.black.hinge, metalness: 0.6, roughness: 0.5 });
    this.keyMaterial = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, metalness: 0.05, roughness: 0.55 });
    this.pastelKeyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.6 });
    this.trackpadMaterial = new THREE.MeshPhysicalMaterial({
      color: FINISHES.black.pad,
      metalness: 0.7,
      roughness: 0.22,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25
    });
    // Black glass around the display. Kept nearly matte: as a mirror it picked
    // up the studio's ceiling light as a pale band along the top border.
    this.darkBezelMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x030304,
      metalness: 0,
      roughness: 0.35,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
      envMapIntensity: 0.15
    });
    this.portMaterial = new THREE.MeshStandardMaterial({ color: 0x08080a, metalness: 0.3, roughness: 0.8 });

    // 4. Screen: unlit so the app screenshots read bright; starts "off" (dark) and powers on
    //    as the lid opens. A drawn placeholder shows until each screenshot has loaded.
    this.placeholderTexture = createDashboardTexture();
    this.screenTextures = SCREENS.map(() => null);
    this.screenFailed = new Set();
    this.screenRequested = new Set();
    // Load in journey order, one after another, so the first screens arrive
    // first. A screenshot that fails to load is replaced by the drawn
    // placeholder (and its card doesn't pop), so the journey never stalls
    // waiting for it.
    const loader = new THREE.TextureLoader();
    this.loadScreen = (i, then) => {
      if (i >= SCREENS.length) return;
      if (this.screenRequested.has(i)) {
        if (then) then();
        return;
      }
      this.screenRequested.add(i);
      const settle = (tex) => {
        this.screenTextures[i] = tex;
        if (this.shownScreen === i) this.screenMaterial.map = tex;
        if (then) then();
      };
      loader.load(SCREENS[i].src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        this.prepareScreenTexture(tex);
        settle(tex);
      }, undefined, () => {
        this.screenFailed.add(i);
        settle(this.placeholderTexture);
      });
    };
    const loadInOrder = (i) => this.loadScreen(i, () => loadInOrder(i + 1));
    loadInOrder(0);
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
    this.setFinish('black');

    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  initLights() {
    // The environment map does most of the lighting; these add shape and the floor shadow
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x1a1a1e, 0.3);
    this.scene.add(this.hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.6);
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

    // Neutral rims grazing the edges from behind: they draw the outline in
    // clean white light, never a colour cast on the aluminium
    // kept low and soft so they trace the sides only: higher up they lit the
    // lid's top edge as a hard white line
    const rimRight = new THREE.DirectionalLight(0xe8ecf2, 1.1);
    rimRight.position.set(7, 0.4, -3);
    this.scene.add(rimRight);
    const rimLeft = new THREE.DirectionalLight(0xe8ecf2, 0.8);
    rimLeft.position.set(-7, 0.4, -3);
    this.scene.add(rimLeft);
  }

  /** Applies a finish (space black, silver, citrus or lilac) from the theme's --laptop-finish. */
  setFinish(name) {
    const f = FINISHES[name] || FINISHES.black;
    this.finish = name in FINISHES ? name : 'black';
    this.unibodyMaterial.color.setHex(f.body);
    this.unibodyMaterial.roughness = f.roughness;
    this.unibodyMaterial.metalness = f.metalness ?? 0.86;
    // painted finishes take fewer studio reflections, so their colour stays rich
    this.unibodyMaterial.envMapIntensity = f.env ?? 0.8;
    this.lidMaterial.envMapIntensity = Math.min(0.3, f.env ?? 0.3);
    this.lidMaterial.color.setHex(f.body);
    this.lidMaterial.roughness = Math.min(1, f.roughness + 0.2);
    this.lidMaterial.metalness = this.unibodyMaterial.metalness;
    if (this.keys) this.keys.material = f.pastelKeys ? this.pastelKeyMaterial : this.keyMaterial;
    this.keyMaterial.color.setHex(f.keys ?? 0x0a0a0b);
    this.keyMaterial.roughness = f.keyRoughness ?? 0.55;
    this.trackpadMaterial.roughness = f.padRoughness ?? 0.22;
    this.trackpadMaterial.clearcoat = f.padRoughness ? 0.05 : 0.5;
    this.trackpadMaterial.metalness = f.padRoughness ? 0.45 : 0.7;
    this.hingeMaterial.color.setHex(f.hinge);
    this.trackpadMaterial.color.setHex(f.pad);
    // On aluminium the mark is polished, like the Apple logo on a MacBook (it
    // catches the light differently from the satin lid); on painted finishes
    // it is printed matte
    if (this.markMaterial) {
      // (a black dielectric: glossy reflections over black, not a metal tint)
      this.markMaterial.metalness = 0;
      this.markMaterial.roughness = f.polishedMark ? 0.12 : 0.7;
      this.markMaterial.envMapIntensity = f.polishedMark ? 1.4 : 0.15;
    }
    this.hemiLight.groundColor.setHex(this.finish === 'black' ? 0x1a1a1e : 0x8a8780);
  }

  /**
   * Builds a MacBook Pro: a flat slab with crisp, lightly eased edges, round
   * feet, a full Mac keyboard in a black well (the home row spelling the
   * brand), a large trackpad and speaker grilles, and a thin lid whose display
   * sits inside an even black border with the notch.
   */
  buildStructurallyIntactLaptop() {
    const width = 3.8;
    const depth = 2.55;
    const deckTop = 0.118; // top of the base; the lid closes onto it (MacBook Pro proportions)
    const corner = 0.15;   // plan-view corner radius, shared by base and lid

    // Base: one aluminium slab with flat sides and crisp, lightly eased edges
    const baseMesh = new THREE.Mesh(slabGeometry(width, depth, deckTop, corner, 0.014), this.unibodyMaterial);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.laptopGroup.add(baseMesh);

    // Keyboard: a full Mac layout, merged into one mesh. Widths are in key units.
    const u = 0.215;
    const gap = 0.034;
    const rowPitch = 0.2;
    const fnPitch = 0.155;
    const rows = [
      { pitch: fnPitch, keys: [1.6, ...Array(12).fill(1.033), 1.0] },             // esc, F1-F12, Touch ID
      { pitch: rowPitch, keys: [...Array(13).fill(1), 2] },                       // ` 1-0 - = delete
      { pitch: rowPitch, keys: [1.5, ...Array(12).fill(1), 1.5] },                // tab Q-] \
      { pitch: rowPitch, keys: [1.8, ...Array(11).fill(1), 2.2] },                // caps A-' return
      { pitch: rowPitch, keys: [2.35, ...Array(10).fill(1), 2.65] },              // shift Z-/ shift
      { pitch: rowPitch, keys: [1, 1, 1, 1.25, 5.5, 1.25, 1], arrows: true }      // fn ctrl opt cmd space cmd opt, arrows
    ];
    const keyboardW = 15 * u;
    const kbRear = -depth / 2 + 0.17;
    const keyH = 0.018;
    const keyGeos = [];
    // The middle letter row's eleven keys spell the brand, in the logo's colours
    const BRAND = 'SKILLMANTLE';
    const brandRow = 3;
    const brandKeys = [];
    const keyColor = new THREE.Color();
    const addKey = (x, z, w, d, brandIndex = -1) => {
      if (brandIndex >= 0) {
        brandKeys.push({ x, z, w, d, letter: BRAND[brandIndex], dot: brandIndex === 0 });
        return;
      }
      const g = new RoundedBoxGeometry(w, keyH, d, 2, Math.min(0.012, w / 3, d / 3));
      g.translate(x, deckTop + keyH / 2 - 0.004, z);
      // each key carries a pastel colour, used only by the lilac finish
      keyColor.setHex(PASTEL_KEYS[(keyGeos.length * 7 + Math.floor(keyGeos.length / 5)) % PASTEL_KEYS.length]);
      const count = g.attributes.position.count;
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) keyColor.toArray(colors, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      keyGeos.push(g);
    };
    let z = kbRear;
    rows.forEach((row, r) => {
      const zc = z + row.pitch / 2;
      let x = -keyboardW / 2;
      row.keys.forEach((k, i) => {
        const brandIndex = r === brandRow && i >= 1 && i <= BRAND.length ? i - 1 : -1;
        addKey(x + (k * u) / 2, zc, k * u - gap, row.pitch - gap, brandIndex);
        x += k * u;
      });
      if (row.arrows) {
        // inverted T: left, up over down, right
        const d = row.pitch - gap;
        addKey(x + u / 2, zc + d * 0.25, u - gap, d / 2);
        addKey(x + u * 1.5, zc - d * 0.25, u - gap, d / 2 - gap / 2);
        addKey(x + u * 1.5, zc + d * 0.25, u - gap, d / 2 - gap / 2);
        addKey(x + u * 2.5, zc + d * 0.25, u - gap, d / 2);
      }
      z += row.pitch;
    });
    this.keys = new THREE.Mesh(mergeGeometries(keyGeos), this.keyMaterial);
    keyGeos.forEach((g) => g.dispose());
    this.laptopGroup.add(this.keys);

    // SkillMantle across the home row: Logo Yellow caps, each topped like the
    // logo tile (ink border, bold ink letter; the S with the violet dot)
    const brandCapMaterial = new THREE.MeshStandardMaterial({
      color: 0xfdf403,
      emissive: 0xfdf403,
      emissiveIntensity: 0.35,
      metalness: 0,
      roughness: 0.55
    });
    const capGeos = brandKeys.map(({ x, z: kz, w, d }) => {
      const g = new RoundedBoxGeometry(w, keyH, d, 2, Math.min(0.012, w / 3, d / 3));
      g.translate(x, deckTop + keyH / 2 - 0.004, kz);
      return g;
    });
    this.laptopGroup.add(new THREE.Mesh(mergeGeometries(capGeos), brandCapMaterial));
    capGeos.forEach((g) => g.dispose());
    const capTop = deckTop + keyH - 0.004 + 0.0006;
    brandKeys.forEach(({ x, z: kz, w, d, letter, dot }) => {
      const legend = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.006, d - 0.006),
        // printed in the logo's exact colours, untouched by the studio light
        new THREE.MeshBasicMaterial({ map: createKeyLegendTexture(letter, { dot }), transparent: true, toneMapped: false })
      );
      legend.rotation.x = -Math.PI / 2;
      legend.position.set(x, capTop, kz);
      this.laptopGroup.add(legend);
    });

    // The black keyboard well the keys sit in, as on every current MacBook Pro
    const kbDepth = z - kbRear;
    const well = new THREE.Mesh(
      roundedRectGeometry(keyboardW + 0.07, kbDepth + 0.06, 0.045),
      new THREE.MeshStandardMaterial({ color: 0x08080a, metalness: 0.1, roughness: 0.75 })
    );
    well.rotation.x = -Math.PI / 2;
    well.position.set(0, deckTop + 0.0004, kbRear + kbDepth / 2);
    well.receiveShadow = true;
    this.laptopGroup.add(well);

    // Glass trackpad, flush with the deck
    const pad = new THREE.Mesh(new RoundedBoxGeometry(1.63, 0.004, 0.92, 2, 0.002), this.trackpadMaterial);
    pad.position.set(0, deckTop - 0.0012, depth / 2 - 0.14 - 0.46);
    this.laptopGroup.add(pad);

    // Speaker grilles: tall fields of fine perforations either side of the keyboard
    const m = new THREE.Matrix4();
    const dotGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.002, 8);
    const cols = 5;
    const rowsN = 30;
    const dots = new THREE.InstancedMesh(dotGeo, this.portMaterial, 2 * cols * rowsN);
    let n = 0;
    const grilleX = (keyboardW / 2 + (width / 2 - 0.05)) / 2;
    [-grilleX, grilleX].forEach((gx) => {
      for (let i = 0; i < rowsN; i++) {
        for (let j = 0; j < cols; j++) {
          dots.setMatrixAt(n++, m.makeTranslation(gx + (j - (cols - 1) / 2) * 0.026, deckTop + 0.0002, kbRear + 0.02 + i * 0.038));
        }
      }
    });
    this.laptopGroup.add(dots);

    // Ports on both sides: MagSafe and two Thunderbolt on the left; HDMI, Thunderbolt and SD on the right
    [
      { side: -1, h: 0.022, len: 0.17, z: -0.78 },
      { side: -1, h: 0.03, len: 0.095, z: -0.5 },
      { side: -1, h: 0.03, len: 0.095, z: -0.33 },
      { side: 1, h: 0.034, len: 0.15, z: -0.7 },
      { side: 1, h: 0.03, len: 0.095, z: -0.45 },
      { side: 1, h: 0.012, len: 0.24, z: -0.15 }
    ].forEach(({ side, h, len, z: pz }) => {
      const port = new THREE.Mesh(new RoundedBoxGeometry(0.01, h, len, 2, Math.min(0.005, h / 2.5)), this.portMaterial);
      port.position.set(side * (width / 2 + 0.001), deckTop * 0.45, pz);
      this.laptopGroup.add(port);
    });

    // The thumb scoop on the front edge, where the lid is lifted from
    const scoop = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.026), this.portMaterial);
    scoop.position.set(0, deckTop - 0.02, depth / 2 + 0.0008);
    this.laptopGroup.add(scoop);

    // Four round feet under the base, the laptop resting on them
    const footH = 0.018;
    const footGeo = new THREE.CylinderGeometry(0.075, 0.075, footH, 40);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(footGeo, this.hingeMaterial);
      foot.position.set(fx * (width / 2 - 0.3), -footH / 2, fz * (depth / 2 - 0.26));
      this.laptopGroup.add(foot);
    });

    // Hinge spine across the back
    const hingeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, width - 0.9, 32), this.hingeMaterial);
    hingeMesh.rotation.z = Math.PI / 2;
    hingeMesh.position.set(0, deckTop - 0.005, -depth / 2 + 0.035);
    this.laptopGroup.add(hingeMesh);

    // Lid assembly, pivoting at the rear hinge
    this.lidGroup.position.set(0, deckTop, -depth / 2);
    this.laptopGroup.add(this.lidGroup);

    const lidH = depth;
    const lidT = 0.058;

    // Outer shell. Closed: the lid lies flat, extending forward (+Z) from the hinge.
    const lidMesh = new THREE.Mesh(slabGeometry(width, lidH, lidT, corner, 0.01), this.lidMaterial);
    lidMesh.position.set(0, 0, lidH / 2);
    lidMesh.castShadow = true;
    this.lidGroup.add(lidMesh);

    // The SkillMantle mark printed in black ink on the back of the lid (visible
    // as the closed laptop rises); matte, so it stays black under the lights
    this.markMaterial = new THREE.MeshStandardMaterial({
      map: createLidMarkTexture(),
      transparent: true,
      metalness: 0,
      roughness: 0.7,
      envMapIntensity: 0.15
    });
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), this.markMaterial);
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(0, lidT + 0.0015, lidH / 2);
    this.lidGroup.add(mark);

    // Black glass across the inside of the lid, inside a hairline aluminium rim
    const rim = 0.022;
    const glassW = width - rim * 2;
    const glassH = lidH - rim * 2;
    const bezelMesh = new THREE.Mesh(roundedRectGeometry(glassW, glassH, corner - rim), this.darkBezelMaterial);
    bezelMesh.rotation.x = Math.PI / 2;
    bezelMesh.position.set(0, -0.0004, lidH / 2);
    this.lidGroup.add(bezelMesh);

    // Display: an even black border on all four sides, rounded corners
    // concentric with the glass, and a MacBook notch at the top centre. The
    // screenshots are 16:10 and the display a touch squarer, so they fill it
    // edge to edge with a sliver trimmed from each side (see prepareScreenTexture).
    // With only the X rotation, the texture's top edge points at the lid's
    // front lip (+Z), which becomes "up" once the lid swings open.
    const border = 0.055;
    const screenW = glassW - border * 2;
    const screenH = glassH - border * 2;
    const screenTop = lidH - rim - border;
    const screenCenterZ = screenTop - screenH / 2;
    this.screenCrop = Math.min(1, (screenW / screenH) / SCREEN_ASPECT); // share of the image width shown
    this.screenGeometry = { screenW, screenH, screenCenterZ };
    const screenMesh = new THREE.Mesh(roundedRectGeometry(screenW, screenH, corner - rim - border), this.screenMaterial);
    screenMesh.rotation.x = Math.PI / 2;
    screenMesh.position.set(0, -0.0008, screenCenterZ);
    this.lidGroup.add(screenMesh);

    const fadeMesh = new THREE.Mesh(screenMesh.geometry, this.fadeMaterial);
    fadeMesh.rotation.x = Math.PI / 2;
    fadeMesh.position.set(0, -0.0011, screenCenterZ);
    fadeMesh.renderOrder = 1;
    this.lidGroup.add(fadeMesh);

    // The notch, in the bezel's black, with the camera inside it
    const notchW = screenW * 0.12;
    const notchH = screenH * 0.034;
    const notch = new THREE.Mesh(notchGeometry(notchW, notchH, notchH * 0.42, notchH * 0.22), new THREE.MeshBasicMaterial({ color: 0x030304, toneMapped: false }));
    notch.rotation.x = Math.PI / 2;
    notch.position.set(0, -0.0012, screenTop);
    notch.renderOrder = 1;
    this.lidGroup.add(notch);

    const camDot = new THREE.Mesh(new THREE.CircleGeometry(notchH * 0.2, 24), new THREE.MeshBasicMaterial({ color: 0x1b1e26, toneMapped: false }));
    camDot.rotation.x = Math.PI / 2;
    camDot.position.set(0, -0.0013, screenTop - notchH * 0.5);
    camDot.renderOrder = 1;
    this.lidGroup.add(camDot);

    // A faint diagonal sheen on the glass, so the display reads as glass, not a sticker
    this.sheenMaterial = new THREE.MeshBasicMaterial({
      map: createSheenTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    });
    const sheen = new THREE.Mesh(roundedRectGeometry(glassW, glassH, corner - rim), this.sheenMaterial);
    sheen.rotation.x = Math.PI / 2;
    sheen.position.set(0, -0.0014, lidH / 2);
    sheen.renderOrder = 2;
    this.lidGroup.add(sheen);

    this.lidGroup.rotation.x = 0; // closed at scroll = 0

    this.prepareScreenTexture(this.placeholderTexture);
    this.buildPopCards();
    this.buildCursor();

    // Floor: a soft contact shadow right under the laptop, plus the key light's cast shadow
    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 1.5, depth * 1.6),
      new THREE.MeshBasicMaterial({ map: createContactShadowTexture(), transparent: true, depthWrite: false, toneMapped: false })
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = -0.016;
    this.scene.add(contact);

    this.floorShadow = new THREE.ShadowMaterial({ opacity: 0.16 });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), this.floorShadow);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.0185;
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
      const cw = (w / 1600 / this.screenCrop) * screenW;
      const ch = (h / 1000) * screenH;
      const group = new THREE.Group();
      const [cx, cz] = this.screenPoint(x + w / 2, y + h / 2);
      group.position.set(cx, 0, cz);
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
        screenIndex: SCREENS.findIndex((sc) => sc.name === card.frame),
        group, face, faceMat, shadow, shadowMat, lift: 0, textured: false
      };
    });
  }

  /** Crops a loaded screenshot texture down to one card's rectangle. */
  cardTextureFor(card) {
    const source = this.screenTextures[card.screenIndex];
    if (!source || this.screenFailed.has(card.screenIndex)) return null;
    const [x, y, w, h] = card.rect;
    const tex = source.clone();
    tex.repeat.set(w / 1600, h / 1000);
    tex.offset.set(x / 1600, 1 - (y + h) / 1000);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * A pointer that moves across each page to the button or option the user
   * would pick and clicks it (a ring spreads from the tip), before the next
   * page arrives. It rests just above the display, under any lifted card.
   */
  buildCursor() {
    const size = 0.2;
    const tip = 0.08; // the arrow's tip sits this far into the texture from its top-left
    const geo = new THREE.PlaneGeometry(size, size);
    geo.translate(size / 2 - tip * size, -size / 2 + tip * size, 0);
    this.cursorMat = new THREE.MeshBasicMaterial({ map: createCursorTexture(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 });
    this.cursor = new THREE.Mesh(geo, this.cursorMat);
    this.cursor.rotation.x = Math.PI / 2;
    this.cursor.renderOrder = 5;
    this.lidGroup.add(this.cursor);

    this.ringMat = new THREE.MeshBasicMaterial({ map: createClickRingTexture(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 });
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.ringMat);
    this.ring.rotation.x = Math.PI / 2;
    this.ring.renderOrder = 5;
    this.lidGroup.add(this.ring);

    // where the pointer enters each screen: the last thing clicked before it
    let last = [1480, 880];
    this.cursorStart = SCREENS.map((sc) => {
      const start = last;
      if (sc.clicks.length) last = sc.clicks[sc.clicks.length - 1];
      return start;
    });
    // screens with a card start their clicks once the card is home
    const withCard = new Set(POP_CARDS.map((c) => c.frame));
    this.clickTimes = SCREENS.map((sc) => {
      const n = sc.clicks.length;
      const a = withCard.has(sc.name) ? POP_DOWN[1] + 0.04 : 0.12;
      return sc.clicks.map((_, i) => a + (CLICK_END - a) * ((i + 1) / n));
    });
    this.cursorShown = 0;
  }

  /** Places the pointer for the screen on display and plays any click due. */
  stepCursor(progress, brightness, dt = 1 / 60) {
    if (!this.cursor) return;
    const i = this.shownScreen;
    const sc = SCREENS[i];
    const t = this.localT(i, progress);
    const times = this.clickTimes[i];
    const on = sc.clicks.length > 0 && brightness > 0.6 && this.fadingTo === -1 && !this.cardsLifted() && t > -0.05 && t < 1.05;
    this.cursorShown = THREE.MathUtils.lerp(this.cursorShown, on ? 1 : 0, ease(0.2, dt));

    // walk from point to point, arriving just before each click
    let from = this.cursorStart[i];
    let pos = from;
    let press = 0;
    let ringT = -1;
    for (let k = 0; k < sc.clicks.length; k++) {
      const to = sc.clicks[k];
      const leave = k === 0 ? Math.max(0.02, times[0] - 0.3) : times[k - 1] + 0.05;
      const arrive = times[k] - 0.03;
      if (t < leave) { pos = from; break; }
      const m = smooth(clamp01((t - leave) / (arrive - leave)));
      pos = [from[0] + (to[0] - from[0]) * m, from[1] + (to[1] - from[1]) * m];
      const d = t - times[k];
      if (Math.abs(d) < 0.025) press = 1 - Math.abs(d) / 0.025;
      if (d >= 0 && d < 0.09) ringT = d / 0.09;
      if (t < times[k] + 0.05) break;
      from = to;
    }

    const [x, z] = this.screenPoint(pos[0], pos[1]);
    this.cursor.position.set(x, -0.0022, z);
    this.cursor.scale.setScalar(1 - press * 0.16);
    this.cursorMat.opacity = this.cursorShown;
    this.cursorMat.color.setScalar(brightness);
    this.cursor.visible = this.cursorShown > 0.01;

    this.ring.visible = ringT >= 0 && this.cursor.visible;
    if (this.ring.visible) {
      this.ring.position.set(x, -0.0019, z);
      this.ring.scale.setScalar(0.06 + ringT * 0.22);
      this.ringMat.opacity = (1 - ringT) * this.cursorShown;
    }
  }

  /** Where in its own screen's stretch of scroll (0..1) the journey is. */
  localT(screenIndex, progress) {
    const { from, to } = SCREENS[screenIndex];
    return (progress - from) / (to - from);
  }

  /**
   * Each card rises and settles back inside its own screen's stretch of
   * scroll, so it is always home before the page changes, and only while
   * its screen is the one showing.
   */
  stepPopCards(progress, brightness, dt = 1 / 60) {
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
      const t = this.localT(card.screenIndex, progress);
      const up = clamp01((t - POP_UP[0]) / (POP_UP[1] - POP_UP[0]));
      const down = clamp01((t - POP_DOWN[0]) / (POP_DOWN[1] - POP_DOWN[0]));
      const frameShown = this.shownScreen === card.screenIndex && this.fadingTo === -1;
      const target = card.textured && frameShown ? up * (1 - down) : 0;
      // eased a little for smoothness, but quick, so a fast scroll never leaves a card out
      card.lift = THREE.MathUtils.lerp(card.lift, target, ease(0.22, dt));
      if (Math.abs(card.lift - target) < 0.002) card.lift = target;

      const e = smooth(card.lift);
      card.group.visible = card.lift > 0.002;
      card.face.position.y = -0.003 - e * 0.6;           // toward the viewer
      card.face.position.z = e * 0.03;                     // a touch upward
      card.face.scale.setScalar(1 + e * (card.grow ?? 0.1));
      card.face.rotation.z = e * card.tilt;                 // slight in-plane turn
      card.faceMat.color.setScalar(brightness);
      card.shadow.position.z = -e * 0.12;                  // shadow falls below the lifted card
      card.shadow.scale.setScalar(1 + e * ((card.grow ?? 0.1) + 0.02));
      card.shadowMat.opacity = e * 0.7;
    });
  }

  /** True while any card is out of its place on the display. */
  cardsLifted() {
    return this.popCards ? this.popCards.some((c) => c.lift > 0.01) : false;
  }

  /** Lid-space (x, z) of a point [x, y] in a 1600x1000 screenshot, allowing for the trim. */
  screenPoint(x, y) {
    const { screenW, screenH, screenCenterZ } = this.screenGeometry;
    return [((x / 1600 - 0.5) / this.screenCrop) * screenW, screenCenterZ + screenH / 2 - (y / 1000) * screenH];
  }

  /** Fits a screenshot to the display: trims the sides evenly, sharp at an angle. */
  prepareScreenTexture(tex) {
    tex.repeat.set(this.screenCrop, 1);
    tex.offset.set((1 - this.screenCrop) / 2, 0);
    tex.anisotropy = this.maxAnisotropy;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
  }

  /**
   * Starts the journey at a progress without playing what lies before it (a
   * page opened, or restored, partway down). The screen shows once loaded.
   */
  jumpTo(progress) {
    this.scrollProgress = progress;
    this.shownScreen = this.screenIndexFor(progress);
    this.fadingTo = -1;
    this.screenMaterial.map = this.screenTextures[this.shownScreen] || this.placeholderTexture;
    this.loadScreen(this.shownScreen); // this one first, ahead of the queue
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
      // while a page is showing the camera may move in on the display; otherwise it only pulls back
      if (side < 0.5) scale = Math.max(1, scale);
      scale = Math.max(portrait ? 0.7 : 0.5, scale);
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
  stepTowardScrollTarget(progress, dt = 1 / 60) {
    // Lid swings open backwards around the rear hinge
    const lidT = smooth(clamp01((progress - LID_OPEN[0]) / (LID_OPEN[1] - LID_OPEN[0])));
    this.lidGroup.rotation.x = THREE.MathUtils.lerp(this.lidGroup.rotation.x, -lidT * MAX_LID_ANGLE, ease(0.12, dt));

    // Screen powers on once the lid is open
    const on = smooth(clamp01((progress - SCREEN_ON[0]) / (SCREEN_ON[1] - SCREEN_ON[0])));
    const brightness = THREE.MathUtils.lerp(this.screenMaterial.color.r, 0.008 + on * 0.992, ease(0.14, dt));
    this.screenMaterial.color.setScalar(brightness);
    this.fadeMaterial.color.setScalar(brightness);
    this.sheenMaterial.opacity = 0.02 + on * 0.025;

    // Screen changes crossfade: the next screen fades in on the top layer, then
    // becomes the base. Pages change one after another, never skipping one
    // (faster when the playhead is far ahead), and a screen that hasn't loaded
    // yet is waited for.
    const target = this.screenIndexFor(progress);
    const behind = Math.abs(target - this.shownScreen);
    const wanted = behind ? this.shownScreen + Math.sign(target - this.shownScreen) : target;
    const fadeStep = (dt / 0.32) * Math.max(1, behind);
    // a page never changes under a lifted card: the card settles home first
    if (wanted !== this.shownScreen && this.screenTextures[wanted] && (this.fadingTo === wanted || !this.cardsLifted())) {
      if (this.fadingTo !== wanted) {
        this.fadingTo = wanted;
        this.fadeMaterial.map = this.screenTextures[wanted];
        this.fadeMaterial.opacity = 0;
      }
      this.fadeMaterial.opacity = Math.min(1, this.fadeMaterial.opacity + fadeStep);
      if (this.fadeMaterial.opacity >= 1) {
        this.shownScreen = wanted;
        this.screenMaterial.map = this.screenTextures[wanted];
        this.fadeMaterial.opacity = 0;
        this.fadingTo = -1;
      }
    } else if (wanted === this.shownScreen && this.fadingTo !== -1) {
      this.fadeMaterial.opacity = Math.max(0, this.fadeMaterial.opacity - fadeStep);
      if (this.fadeMaterial.opacity === 0) this.fadingTo = -1;
    }

    this.stepPopCards(progress, brightness, dt);
    this.stepCursor(progress, brightness, dt);

    // Camera follows the keyframed path. The lifted cards are left out of the
    // laptop's bounds so a card popping out doesn't make the camera pull back.
    // While a page is showing, the display alone is framed (the keyboard may
    // run off the bottom) so the screens read large and clear.
    const shot = this.cameraTargetsFor(progress);
    this.lidGroup.remove(this.cardsGroup);
    this.lidGroup.remove(this.cursor);
    this.lidGroup.remove(this.ring);
    // (stacked layouts keep the whole laptop above the caption, as before)
    const displayOnly = shot.side > 0.5 && this.camera.aspect > 1;
    this.laptopBox.setFromObject(displayOnly ? this.lidGroup : this.laptopGroup);
    this.lidGroup.add(this.cardsGroup);
    this.lidGroup.add(this.cursor);
    this.lidGroup.add(this.ring);
    const { camPos, look, offset } = this.frameIntoSafeArea(shot);
    const follow = ease(0.08, dt);
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camPos[0], follow);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camPos[1], follow);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, camPos[2], follow);
    this.currentLook.lerp(this.lookTarget.set(...look), follow);
    this.camera.lookAt(this.currentLook);

    this.viewOffset[0] = THREE.MathUtils.lerp(this.viewOffset[0], offset[0], follow);
    this.viewOffset[1] = THREE.MathUtils.lerp(this.viewOffset[1], offset[1], follow);
    const vw = this.container.clientWidth;
    const vh = this.container.clientHeight;

    // Arrival: on the first screen the closed laptop waits low, its lid peeking
    // up over the bottom edge and floating gently, then rises into its spot
    const rise = smooth(clamp01((progress - RISE[0]) / (RISE[1] - RISE[0])));
    const float = Math.sin(performance.now() / 650) * 0.008 * vh;
    this.riseOffset = THREE.MathUtils.lerp(this.riseOffset, (1 - rise) * (PEEK * vh + float), ease(0.1, dt));
    this.camera.setViewOffset(vw, vh, this.viewOffset[0], this.viewOffset[1] + this.riseOffset, vw, vh);
  }

  render(dt = 1 / 60) {
    this.stepTowardScrollTarget(this.scrollProgress, dt);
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
