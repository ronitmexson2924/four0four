import * as THREE from 'three';

const W = 1600;
const H = 1000;
const FONT = 'Inter, ui-sans-serif, system-ui, sans-serif';

/**
 * Placeholder for the laptop display while the step screenshots load:
 * SkillMantle's cream app background with the logo mark and wordmark.
 * Redraws once web fonts are ready.
 */
export function createDashboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  draw(ctx);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      draw(ctx);
      texture.needsUpdate = true;
    });
  }
  return texture;
}

function draw(ctx) {
  ctx.fillStyle = '#F5F3EE';
  ctx.fillRect(0, 0, W, H);

  // Logo mark: yellow rounded square with ink offset shadow and purple dot
  const x = W / 2 - 250;
  const y = H / 2 - 60;
  const s = 110;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, s, s, 16);
  ctx.fill();
  ctx.fillStyle = '#FDF403';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#000000';
  ctx.font = `800 82px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('S', x + 26, y + s / 2 + 4);
  ctx.fillStyle = '#8A54FA';
  ctx.beginPath();
  ctx.arc(x + 86, y + 84, 9, 0, Math.PI * 2);
  ctx.fill();

  // Wordmark
  ctx.fillStyle = '#2B2A33';
  ctx.font = `700 76px ${FONT}`;
  ctx.fillText('SkillMantle', x + 150, y + s / 2 + 2);
}
