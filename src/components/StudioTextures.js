import * as THREE from 'three';

/**
 * Small procedural textures for the studio render, drawn once on canvases:
 * the logo mark on the lid, the glass sheen, and the soft shadows.
 */

function canvasTexture(w, h, draw, { srgb = true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** SkillMantle's "S." mark, tone-on-tone: a light polished inlay on the dark lid. */
export function createLidMarkTexture() {
  return canvasTexture(512, 512, (ctx, w) => {
    ctx.clearRect(0, 0, w, w);
    const s = w * 0.72;
    const o = (w - s) / 2;
    // inked like the logo: black border, S and dot
    ctx.strokeStyle = '#15151B';
    ctx.lineWidth = w * 0.035;
    ctx.beginPath();
    ctx.roundRect(o, o, s, s, w * 0.11);
    ctx.stroke();
    ctx.fillStyle = '#15151B';
    ctx.font = `800 ${w * 0.5}px Inter, ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', w * 0.47, w * 0.53);
    ctx.beginPath();
    ctx.arc(w * 0.7, w * 0.7, w * 0.045, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** A soft diagonal band of light for the display glass (used with additive blending). */
export function createSheenTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0.0, 'rgba(255,255,255,0.0)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.34, 'rgba(255,255,255,0.0)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    g.addColorStop(0.56, 'rgba(255,255,255,0.25)');
    g.addColorStop(0.64, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Dense, soft shadow where the laptop meets the floor. */
export function createContactShadowTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.filter = 'blur(28px)';
    ctx.fillStyle = 'rgba(20, 18, 16, 0.55)';
    ctx.beginPath();
    ctx.roundRect(w * 0.17, h * 0.19, w * 0.66, h * 0.62, 40);
    ctx.fill();
    ctx.filter = 'none';
  });
}

/** Blurred rounded rectangle cast by a lifted card onto the screen below it. */
export function createCardShadowTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.filter = 'blur(14px)';
    ctx.fillStyle = 'rgba(10, 10, 20, 0.85)';
    ctx.beginPath();
    ctx.roundRect(w * 0.12, h * 0.14, w * 0.76, h * 0.72, 18);
    ctx.fill();
    ctx.filter = 'none';
  });
}
