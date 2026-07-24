import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Laptop3D } from './components/Laptop3D.js';
import { SpecsRuler } from './components/SpecsRuler.js';
import { AmbientBackground } from './components/AmbientBackground.js';

// Register GSAP Plugin
gsap.registerPlugin(ScrollTrigger);

// Initialize Smooth Scroll with Lenis
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  touchMultiplier: 2
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// Initialize Ambient Studio Background
const bgCanvas = document.getElementById('bgGlowCanvas');
const ambientBg = new AmbientBackground(bgCanvas);

// Initialize 3D Laptop Scene & Specs Ruler
const canvas = document.getElementById('laptopCanvas');
const laptopScene = new Laptop3D(canvas);
const specsRuler = new SpecsRuler();

// Object tracking scroll progress (0 to 100)
const scrollState = { progress: 0 };

// GSAP ScrollTrigger Pinned Timeline
ScrollTrigger.create({
  trigger: '#scrollTrack',
  start: 'top top',
  end: 'bottom bottom',
  scrub: 1.0,
  onUpdate: (self) => {
    const progressPercent = self.progress * 100;
    scrollState.progress = progressPercent;
    
    // Update 3D Laptop Animation
    laptopScene.updateScrollProgress(self.progress);
    
    // Update Ruler & Callout Badges UI
    specsRuler.update(progressPercent);
  }
});

// Main Animation & Render Loop
function animate() {
  ambientBg.update();
  laptopScene.render();
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// Navbar Scroll Shadow effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.05)';
  } else {
    navbar.style.boxShadow = 'none';
  }
});

console.log('SkillSpring Structurally Intact 3D Landing Page loaded successfully!');
