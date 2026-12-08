import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AmbientBackground } from './components/AmbientBackground.js';
import { JourneyOverlay } from './components/JourneyOverlay.js';
import { BEATS, BEATS_START, HERO_FADE, screenSrc } from './journey.js';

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

  // Navbar: transparent over the hero, frosted once the page has moved on. On
  // the first screen it carries only the brand: Log In and the Start button
  // arrive once the hero has faded and the journey begins.
  const heroEnd = () => (track.offsetHeight - window.innerHeight) * HERO_FADE[1];
  const syncNavbar = (scroll) => {
    navbar.classList.toggle('scrolled', scroll > 40);
    navbar.classList.toggle('at-hero', scroll < heroEnd());
  };
  syncNavbar(window.scrollY);
  lenis.on('scroll', ({ scroll }) => syncNavbar(scroll));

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

  // The hero line: drops from the navbar's right end, sweeps in beneath the
  // copy to the scroll cue, then carries on off the bottom of the screen into
  // the laptop waiting below. Drawcord themes draw it as the gold cord; the
  // SkillMantle themes draw it as an ink roadmap line with its start and
  // checkpoint nodes, as on skillmantle.com.
  const heroCord = document.getElementById('heroCord');
  const roadStart = heroCord.querySelector('.road-start');
  const roadMid = heroCord.querySelector('.road-mid');
  const layoutHeroCord = () => {
    const s = stage.getBoundingClientRect();
    const actions = navbar.querySelector('.nav-actions').getBoundingClientRect();
    const cue = document.querySelector('.scroll-cue-cord').getBoundingClientRect();
    const label = document.querySelector('.cue-label').getBoundingClientRect();
    const sx = actions.right - s.left - 24;
    const sy = navbar.getBoundingClientRect().bottom - s.top;
    const ex = cue.left + cue.width / 2 - s.left;
    const ey = cue.top - s.top;
    const dy = ey - sy;
    let d;
    if (stackedLayout.matches) {
      // phones and portrait: the headline spans the width, so the line runs
      // down the right margin and turns in beneath the copy
      const x = s.width - 16; // clear of the edge, so the nodes show whole
      d = `M${x} ${sy} L${x} ${ey - 70} C${x} ${ey - 10} ${ex + 70} ${ey} ${ex} ${ey}`;
    } else {
      // drops straight down beside the copy, then sweeps in beneath it to the cue
      d = `M${sx} ${sy} C${sx} ${sy + dy * 0.95} ${ex + (sx - ex) * 0.5} ${ey} ${ex} ${ey}`;
    }
    // ...and on below the cue, down into the laptop waiting at the foot of the
    // screen (it ends behind the lid, which sits about this far below the cue)
    const tailTop = label.bottom - s.top + 16;
    const tail = `M${ex} ${tailTop} L${ex} ${Math.min(s.height + 4, tailTop + s.height * 0.16)}`;
    heroCord.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
    heroCord.querySelectorAll('.rope-base, .rope-twist, .road-line').forEach((path) => path.setAttribute('d', d));
    heroCord.querySelectorAll('.rope-tail, .road-tail').forEach((path) => path.setAttribute('d', tail));
    const line = heroCord.querySelector('.road-line');
    const mid = line.getPointAtLength(line.getTotalLength() * 0.58);
    roadStart.setAttribute('cx', sx);
    roadStart.setAttribute('cy', sy + 14);
    if (stackedLayout.matches) roadStart.setAttribute('cx', s.width - 16);
    roadMid.setAttribute('cx', mid.x);
    roadMid.setAttribute('cy', mid.y);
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
