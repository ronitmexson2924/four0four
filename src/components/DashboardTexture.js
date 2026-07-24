import * as THREE from 'three';

/**
 * Generates an offscreen CanvasTexture representing the SkillSpring Dashboard app UI
 * matching the laptop display screen shown in the video demonstration.
 */
export function createDashboardTexture() {
  const width = 1920;
  const height = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background - Dark sleek app interface
  ctx.fillStyle = '#0F172A'; // Slate dark theme
  ctx.fillRect(0, 0, width, height);

  // Top App Navbar
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, width, 80);

  // App Logo
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(60, 40, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SkillSpring', 95, 48);

  // Nav menu tabs inside dashboard
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('Dashboard', 280, 48);
  ctx.fillText('Roadmaps', 410, 48);
  ctx.fillText('Revlets', 540, 48);
  ctx.fillText('Community', 660, 48);

  // User Profile Icon
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(width - 60, 40, 20, 0, Math.PI * 2);
  ctx.fill();

  // Sidebar Panel
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(40, 120, 320, height - 160);

  // Sidebar links
  const links = ['Overview', 'Skill Map', 'Peer Reviews', 'Audio Sessions', 'Settings'];
  links.forEach((link, idx) => {
    if (idx === 1) {
      // Active item highlight
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.roundRect(60, 160 + idx * 60, 280, 48, 12);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.fillStyle = '#94A3B8';
    }
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(link, 90, 192 + idx * 60);
  });

  // Main Dashboard Header Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Skill Mapping & Growth Tracker System', 400, 170);

  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('Your personalized learning trajectory & active peer feedback loop', 400, 210);

  // Main Video / Lecture Player Mock (Left Main Panel)
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.roundRect(400, 250, 920, 520, 20);
  ctx.fill();

  // Video Thumbnail graphic
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(420, 270, 880, 420, 16);
  ctx.fill();

  // Video Play Button
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(860, 480, 45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(850, 460);
  ctx.lineTo(880, 480);
  ctx.lineTo(850, 500);
  ctx.closePath();
  ctx.fill();

  // Video Title Bar below thumbnail
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Interactive System Architecture & Real-Time Peer Sync', 420, 735);

  // Right Analytics Panel 1 - Progress Chart
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(1350, 250, 530, 410, 20);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Growth Score', 1380, 300);

  ctx.font = 'bold 54px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#10B981';
  ctx.fillText('94.8%', 1380, 370);

  // Bar chart bars
  const bars = [60, 90, 75, 120, 160, 200, 230];
  bars.forEach((bHeight, i) => {
    ctx.fillStyle = i === 6 ? '#10B981' : '#334155';
    ctx.beginPath();
    ctx.roundRect(1380 + i * 70, 610 - bHeight, 44, bHeight, 8);
    ctx.fill();
  });

  // Right Panel 2 - Peer Reviews Summary Card
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(1350, 680, 530, 460, 20);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Recent Peer Reviews', 1380, 730);

  // Review item 1
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(1380, 760, 470, 90, 14);
  ctx.fill();

  ctx.fillStyle = '#10B981';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('★ 5.0 · Approved', 1400, 800);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Refactored async state handling in community controller', 1400, 830);

  // Review item 2
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(1380, 870, 470, 90, 14);
  ctx.fill();

  ctx.fillStyle = '#38BDF8';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('★ 4.9 · Approved', 1400, 910);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Added unit test coverage for user authentication flow', 1400, 940);

  // Bottom Stats Bar
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(400, 800, 920, 340, 20);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Active Mastery Roadmap', 430, 850);

  const steps = [
    { title: 'Foundations', status: 'Completed', color: '#10B981' },
    { title: 'System Design', status: 'In Progress', color: '#38BDF8' },
    { title: 'Distributed Systems', status: 'Upcoming', color: '#64748B' }
  ];

  steps.forEach((step, idx) => {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(430 + idx * 290, 880, 270, 220, 16);
    ctx.fill();

    ctx.fillStyle = step.color;
    ctx.beginPath();
    ctx.arc(460, 920, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(step.title, 485, 926);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(step.status, 460, 970);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
