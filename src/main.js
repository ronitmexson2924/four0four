import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AmbientBackground } from './components/AmbientBackground.js';
import { JourneyOverlay } from './components/JourneyOverlay.js';
import { BEATS, BEATS_START, screenSrc } from './journey.js';

gsap.registerPlugin(ScrollTrigger);

const track = document.getElementById('journeyTrack');
const stage = document.getElementById('journeyStage');
const navbar = document.getElementById('navbar');
const captionList = document.getElementById('journeyCaptions');
const cord = document.getElementById('journeyProgress');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion) {
  startStaticJourney();
} else {
  startScrollJourney();
}

/**
 * Reduced motion: no pinned 3D scroll. The journey becomes a plain stacked
 * list, each beat's last screen above its caption.
 */
function startStaticJourney() {
  document.documentElement.classList.add('static-journey');
  captionList.querySelectorAll('.journey-caption').forEach((li) => {
    const beat = BEATS[Number(li.dataset.beat)];
    const img = document.createElement('img');
    img.src = screenSrc(beat.frames[beat.frames.length - 1]);
    img.alt = beat.alt;
    img.width = 1600;
    img.height = 1000;
    img.loading = 'lazy';
    img.decoding = 'async';
    li.prepend(img);
  });
  navbar.classList.add('scrolled');
}

async function startScrollJourney() {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 2
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const ambientBg = new AmbientBackground(document.getElementById('bgGlowCanvas'));
  const overlay = new JourneyOverlay();
  overlay.update(0);

  // "How it works" lands at the start of the first beat
  const anchor = document.getElementById('journey');
  const placeAnchor = () => {
    anchor.style.top = `${(track.offsetHeight - window.innerHeight) * (BEATS_START + 0.02)}px`;
  };
  placeAnchor();
  window.addEventListener('resize', placeAnchor);

  // Navbar: transparent over the hero, frosted once the page has moved on
  lenis.on('scroll', ({ scroll }) => navbar.classList.toggle('scrolled', scroll > 40));

  // In-page links scroll smoothly through Lenis
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { duration: 2, offset: target === anchor ? 0 : -72 });
    });
  });

  const stackedLayout = window.matchMedia('(max-width: 768px), (max-aspect-ratio: 1/1)'); // same as style.css

  // The hero cord: hangs from the navbar Start button's toggle and drapes down
  // to the scroll cue
  const heroCord = document.getElementById('heroCord');
  const layoutHeroCord = () => {
    const s = stage.getBoundingClientRect();
    const knob = navbar.querySelector('.btn-primary .pull').getBoundingClientRect();
    const cue = document.querySelector('.scroll-cue-cord').getBoundingClientRect();
    const sx = knob.right - s.left;
    const sy = knob.top + knob.height / 2 - s.top + 6;
    const ex = cue.left + cue.width / 2 - s.left;
    const ey = cue.top - s.top;
    const dy = ey - sy;
    let d;
    if (stackedLayout.matches) {
      // phones and portrait: the headline spans the width, so the cord runs
      // down the right margin and turns in beneath the copy
      const x = s.width - 7;
      d = `M${sx} ${sy} C${x} ${sy} ${x} ${sy + 24} ${x} ${sy + 48} L${x} ${ey - 70} C${x} ${ey - 10} ${ex + 70} ${ey} ${ex} ${ey}`;
    } else {
      // drops straight down beside the copy, then sweeps in beneath it to the cue
      d = `M${sx} ${sy} C${sx} ${sy + dy * 0.95} ${ex + (sx - ex) * 0.5} ${ey} ${ex} ${ey}`;
    }
    heroCord.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
    heroCord.querySelectorAll('.rope-base, .rope-twist').forEach((path) => path.setAttribute('d', d));
  };
  layoutHeroCord();
  window.addEventListener('resize', layoutHeroCord);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutHeroCord);

  // three.js loads as its own chunk so the hero text paints first
  const { Laptop3D } = await import('./components/Laptop3D.js');
  const laptopScene = new Laptop3D(document.getElementById('laptopCanvas'));

  // Themes repaint the stage cloth and swap the laptop between space black and silver
  const finishFromTheme = () => getComputedStyle(document.documentElement).getPropertyValue('--laptop-finish').trim();
  laptopScene.setFinish(finishFromTheme());
  window.addEventListener('themechange', () => {
    ambientBg.readTheme();
    laptopScene.setFinish(finishFromTheme());
  });

  // Free screen area for the laptop: below the navbar, beside or above the caption
  const measureSafeAreas = () => {
    const s = stage.getBoundingClientRect();
    const gap = 20;
    const top = navbar.getBoundingClientRect().bottom + gap;
    const captions = Array.from(captionList.querySelectorAll('.journey-caption'));
    const capW = Math.max(...captions.map((c) => c.offsetWidth));
    const capH = Math.max(...captions.map((c) => c.offsetHeight));
    const list = captionList.getBoundingClientRect();
    const edge = Math.max(gap, s.width * 0.04);

    const idle = { left: edge, right: s.width - edge, top, bottom: s.height - gap };
    const step = stackedLayout.matches
      ? { left: gap, right: s.width - gap, top, bottom: list.bottom - s.top - capH - 28 }
      : { left: Math.max(edge, cord.getBoundingClientRect().right - s.left + 40), right: list.right - s.left - capW - 48, top, bottom: s.height - gap };
    laptopScene.setSafeAreas({ idle, step });
  };
  measureSafeAreas();
  window.addEventListener('resize', measureSafeAreas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureSafeAreas);

  ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.0,
    onUpdate: (self) => {
      laptopScene.updateScrollProgress(self.progress);
      overlay.update(self.progress);
      ambientBg.setProgress(self.progress);
    }
  });

  const loop = () => {
    ambientBg.update();
    laptopScene.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Dev-only handle for inspecting the scene from the console (stripped from production builds)
  if (import.meta.env.DEV) {
    window.__skillmantle = { laptopScene, overlay, ambientBg, lenis, ScrollTrigger, measureSafeAreas };
  }
}
