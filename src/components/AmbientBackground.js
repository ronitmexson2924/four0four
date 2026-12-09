/**
 * Paints the stage behind the 3D laptop as the theme's cloth: a slow woven
 * sheen, a soft pool of light where the laptop rests, and stitched channels
 * that fan out from one anchor above the stage. As the journey plays the
 * channels gather toward the centre, like cloth drawn up by a cord.
 */
export class AmbientBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.gather = 0; // 0 = flat plane, 1 = fully gathered
    this.gatherTarget = 0;
    this.exit = 0; // 0 = full stage, 1 = plain cloth (the journey has ended)

    this.readTheme();

    // Seam angles (radians from straight down), spread like a half circle of cloth
    this.seams = [-1.25, -0.98, -0.72, -0.47, -0.23, 0, 0.23, 0.47, 0.72, 0.98, 1.25];

    this.resize();
    window.addEventListener('resize', this.resize.bind(this));
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Reads the stage colours from the current theme's CSS tokens. */
  readTheme() {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => css.getPropertyValue(name).trim();
    this.theme = {
      ground: v('--stage-ground') || '#0b0b0d',
      sheen: v('--stage-sheen'), sheenA: parseFloat(v('--stage-sheen-a')) || 0,
      pool: v('--stage-pool'), poolA: parseFloat(v('--stage-pool-a')) || 0,
      seam: v('--stage-seam'), seamA: parseFloat(v('--stage-seam-a')) || 0,
      vignette: v('--stage-vignette'), vignetteA: parseFloat(v('--stage-vignette-a')) || 0
    };
  }

  /**
   * Journey progress (0..1) sets how far the channels have gathered. In the
   * last stretch the stage settles to plain cloth, so when it scrolls away it
   * meets the sections below in exactly the same colour, with no edge.
   */
  setProgress(progress) {
    this.gatherTarget = Math.min(1, Math.max(0, (progress - 0.02) / 0.2));
    this.exit = Math.min(1, Math.max(0, (progress - 0.955) / 0.04));
  }

  update(dt = 1 / 60) {
    const { ctx, width: w, height: h } = this;
    this.time += dt;
    // eased toward its target, frame-rate independent (0.06 per frame at 60fps)
    this.gather += (this.gatherTarget - this.gather) * (1 - Math.pow(0.94, dt * 60));

    const t = this.theme;
    const keep = 1 - this.exit;

    // Ground
    ctx.fillStyle = t.ground;
    ctx.fillRect(0, 0, w, h);
    if (keep <= 0) return;

    // Woven sheen: two broad, slow diagonal highlights
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.5);
    ctx.translate(-w / 2, -h / 2);
    [
      { x: 0.22, w: 0.34, a: t.sheenA * keep, s: 0.7 },
      { x: 0.7, w: 0.22, a: t.sheenA * 0.66 * keep, s: 0.45 }
    ].forEach((b) => {
      const x = (b.x + Math.sin(this.time * 0.06 * b.s) * 0.03) * w * 1.4 - w * 0.2;
      const bw = b.w * w;
      const g = ctx.createLinearGradient(x, 0, x + bw, 0);
      g.addColorStop(0, `rgba(${t.sheen},0)`);
      g.addColorStop(0.5, `rgba(${t.sheen},${b.a})`);
      g.addColorStop(1, `rgba(${t.sheen},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x, -h, bw, h * 3);
    });
    ctx.restore();

    // Light pool where the laptop rests
    const pool = ctx.createRadialGradient(w * 0.5, h * 0.62, 0, w * 0.5, h * 0.62, Math.max(w, h) * 0.55);
    pool.addColorStop(0, `rgba(${t.pool},${t.poolA * keep})`);
    pool.addColorStop(1, `rgba(${t.pool},0)`);
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, w, h);

    // Stitched channels from one anchor above the stage
    const ax = w / 2;
    const ay = -h * 0.08;
    const len = Math.hypot(w, h) * 1.2;
    const squeeze = 1 - this.gather * 0.55;
    ctx.save();
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.lineDashOffset = -this.gather * 22;
    this.seams.forEach((a, i) => {
      const angle = a * squeeze;
      const x2 = ax + Math.sin(angle) * len;
      const y2 = ay + Math.cos(angle) * len;
      const g = ctx.createLinearGradient(ax, ay, x2, y2);
      const edge = i === 0 || i === this.seams.length - 1;
      const alpha = t.seamA * keep;
      g.addColorStop(0, `rgba(${t.seam},0)`);
      g.addColorStop(0.18, `rgba(${t.seam},${edge ? alpha * 0.62 : alpha})`);
      g.addColorStop(0.75, `rgba(${t.seam},${alpha * 0.23})`);
      g.addColorStop(1, `rgba(${t.seam},0)`);
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.restore();

    // Vignette keeps the edges quiet
    const v = ctx.createRadialGradient(w / 2, h * 0.55, Math.min(w, h) * 0.3, w / 2, h * 0.55, Math.max(w, h) * 0.85);
    v.addColorStop(0, `rgba(${t.vignette},0)`);
    v.addColorStop(1, `rgba(${t.vignette},${t.vignetteA * keep})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }
}
