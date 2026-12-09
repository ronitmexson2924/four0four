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

/**
 * A Mac arrow pointer: white with an ink outline and a soft drop shadow. The
 * tip sits at the texture's top-left corner (with a little padding).
 */
export function createCursorTexture() {
  return canvasTexture(256, 256, (ctx, w) => {
    ctx.clearRect(0, 0, w, w);
    const s = w / 26;
    const pad = w * 0.08;
    const path = new Path2D();
    // arrow outline in a 26-unit box, tip at (0, 0)
    [[0, 0], [0, 19], [4.6, 14.8], [7.6, 21.6], [10.8, 20.2], [7.9, 13.6], [14, 13.4]].forEach(([x, y], i) => {
      const px = pad + x * s;
      const py = pad + y * s;
      if (i === 0) path.moveTo(px, py); else path.lineTo(px, py);
    });
    path.closePath();
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = w * 0.03;
    ctx.shadowOffsetY = w * 0.012;
    ctx.fillStyle = '#FFFFFF';
    ctx.fill(path);
    ctx.restore();
    ctx.lineJoin = 'round';
    ctx.lineWidth = w * 0.022;
    ctx.strokeStyle = '#15151B';
    ctx.stroke(path);
  });
}

/** The ring that spreads out from a click. */
export function createClickRingTexture() {
  return canvasTexture(256, 256, (ctx, w) => {
    ctx.clearRect(0, 0, w, w);
    ctx.fillStyle = 'rgba(90, 66, 220, 0.18)';
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, w * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = w * 0.05;
    ctx.strokeStyle = 'rgba(90, 66, 220, 0.9)';
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, w * 0.44, 0, Math.PI * 2);
    ctx.stroke();
  });
}

/**
 * The top of one SkillMantle keycap, drawn like the logo tile: Logo Yellow
 * with an ink border and a bold ink letter; the S also carries the logo's
 * violet dot. Proportioned to the keycap (a touch wider than deep).
 */
const legendCache = new Map();
export function createKeyLegendTexture(letter, { dot = false } = {}) {
  const key = `${letter}${dot ? '.' : ''}`;
  if (legendCache.has(key)) return legendCache.get(key);
  const tex = canvasTexture(176, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const line = w * 0.05;
    ctx.fillStyle = '#FDF403';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.roundRect(line / 2, line / 2, w - line, h - line, w * 0.12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = `800 ${h * 0.56}px Inter, ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, w * (dot ? 0.42 : 0.5), h * 0.54);
    if (dot) {
      ctx.fillStyle = '#8A54FA';
      ctx.beginPath();
      ctx.arc(w * 0.77, h * 0.72, h * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  tex.anisotropy = 8;
  legendCache.set(key, tex);
  return tex;
}
