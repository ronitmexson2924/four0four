/**
 * Paints the stage behind the 3D laptop as matte black silk: a slow woven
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

  /** Journey progress (0..1) sets how far the channels have gathered. */
  setProgress(progress) {
    this.gatherTarget = Math.min(1, Math.max(0, (progress - 0.02) / 0.2));
  }

  update() {
    const { ctx, width: w, height: h } = this;
    this.time += 1 / 60;
    this.gather += (this.gatherTarget - this.gather) * 0.06;

    // Silk ground
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(0, 0, w, h);

    // Woven sheen: two broad, slow diagonal highlights
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.5);
    ctx.translate(-w / 2, -h / 2);
    [
      { x: 0.22, w: 0.34, a: 0.045, s: 0.7 },
      { x: 0.7, w: 0.22, a: 0.03, s: 0.45 }
    ].forEach((b) => {
      const x = (b.x + Math.sin(this.time * 0.06 * b.s) * 0.03) * w * 1.4 - w * 0.2;
      const bw = b.w * w;
      const g = ctx.createLinearGradient(x, 0, x + bw, 0);
      g.addColorStop(0, 'rgba(210,214,224,0)');
      g.addColorStop(0.5, `rgba(210,214,224,${b.a})`);
      g.addColorStop(1, 'rgba(210,214,224,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, -h, bw, h * 3);
    });
    ctx.restore();

    // Light pool where the laptop rests
    const pool = ctx.createRadialGradient(w * 0.5, h * 0.62, 0, w * 0.5, h * 0.62, Math.max(w, h) * 0.55);
    pool.addColorStop(0, 'rgba(120,112,96,0.16)');
    pool.addColorStop(1, 'rgba(120,112,96,0)');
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
      g.addColorStop(0, 'rgba(110,116,128,0)');
      g.addColorStop(0.18, `rgba(110,116,128,${edge ? 0.16 : 0.26})`);
      g.addColorStop(0.75, 'rgba(110,116,128,0.06)');
      g.addColorStop(1, 'rgba(110,116,128,0)');
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.restore();

    // Vignette keeps the edges quiet
    const v = ctx.createRadialGradient(w / 2, h * 0.55, Math.min(w, h) * 0.3, w / 2, h * 0.55, Math.max(w, h) * 0.85);
    v.addColorStop(0, 'rgba(5,5,6,0)');
    v.addColorStop(1, 'rgba(5,5,6,0.7)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }
}
