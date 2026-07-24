/**
 * Generates an ambient glowing particle / gradient field canvas behind the 3D laptop
 * creating an ultra-premium studio atmosphere.
 */
export class AmbientBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.numParticles = 40;

    this.resize();
    this.initParticles();

    window.addEventListener('resize', this.resize.bind(this));
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  initParticles() {
    for (let i = 0; i < this.numParticles; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 180 + 120,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.15 + 0.05,
        color: i % 2 === 0 ? '124, 92, 252' : '255, 159, 67'
      });
    }
  }

  update() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Subtle Radial Background Glow
    const mainGradient = this.ctx.createRadialGradient(
      this.width / 2,
      this.height * 0.4,
      50,
      this.width / 2,
      this.height * 0.4,
      this.width * 0.6
    );
    mainGradient.addColorStop(0, '#FAFAFA');
    mainGradient.addColorStop(0.6, '#F4F3ED');
    mainGradient.addColorStop(1, '#ECEBE3');

    this.ctx.fillStyle = mainGradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Ambient floating glow orbs
    this.particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -p.radius) p.x = this.width + p.radius;
      if (p.x > this.width + p.radius) p.x = -p.radius;
      if (p.y < -p.radius) p.y = this.height + p.radius;
      if (p.y > this.height + p.radius) p.y = -p.radius;

      const orbGradient = this.ctx.createRadialGradient(
        p.x, p.y, 0,
        p.x, p.y, p.radius
      );
      orbGradient.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
      orbGradient.addColorStop(1, `rgba(${p.color}, 0)`);

      this.ctx.fillStyle = orbGradient;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }
}
