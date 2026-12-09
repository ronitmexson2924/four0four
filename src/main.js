import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AmbientBackground } from './components/AmbientBackground.js';
import { JourneyOverlay } from './components/JourneyOverlay.js';
import { BEATS, BEATS_START, BEAT_LENGTH, HERO_FADE, beatRange, screenSrc } from './journey.js';

gsap.registerPlugin(ScrollTrigger);

const track = document.getElementById('journeyTrack');
const stage = document.getElementById('journeyStage');
const navbar = document.getElementById('navbar');
const captionList = document.getElementById('journeyCaptions');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Founder cards turn over to show the founder's role, words and links; the
// hidden face is inert so keyboard and screen readers only meet the visible one
document.querySelectorAll('.founder').forEach((card) => {
  const front = card.querySelector('.founder-front');
  const back = card.querySelector('.founder-back');
  const open = card.querySelector('.founder-flip:not(.founder-unflip)');
  const close = card.querySelector('.founder-unflip');
  const turn = (toBack) => {
    card.classList.toggle('flipped', toBack);
    front.inert = toBack;
    back.inert = !toBack;
    open.setAttribute('aria-expanded', String(toBack));
    (toBack ? close : open).focus({ preventScroll: true });
  };
  open.addEventListener('click', () => turn(true));
  close.addEventListener('click', () => turn(false));
});

revealOnScroll();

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
  document.querySelectorAll('a[href^="#"]:not([data-beat])').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { duration: 2, offset: target === anchor ? 0 : -72 });
    });
  });

  const stackedLayout = window.matchMedia('(max-width: 768px), (max-aspect-ratio: 1/1)'); // same as style.css

  // The hero line: drops from the navbar's right end through four stops (the
  // parts of the journey below), turns in beneath the copy and drops into the
  // scroll cue, then carries on off the bottom of the screen into the laptop
  // waiting below. Drawcord themes draw it as the gold cord; the SkillMantle
  // themes draw it as an ink roadmap line with labelled stops.
  const heroCord = document.getElementById('heroCord');
  const heroSteps = document.getElementById('heroSteps');
  const nodes = Array.from(heroCord.querySelectorAll('.road-node'));
  const stepLinks = Array.from(heroSteps.querySelectorAll('li'));
  const layoutHeroCord = () => {
    const s = stage.getBoundingClientRect();
    const cue = document.querySelector('.scroll-cue-cord').getBoundingClientRect();
    const label = document.querySelector('.cue-label').getBoundingClientRect();
    const copy = document.querySelector('.hero-subtitle').getBoundingClientRect();
    const stacked = stackedLayout.matches;
    const x = stacked ? s.width - 16 : s.width - 56; // the drop, in the right margin clear of the edge
    const sy = navbar.getBoundingClientRect().bottom - s.top;
    const ex = cue.left + cue.width / 2 - s.left;
    const ey = cue.top - s.top;
    // the drop ends level with the bottom of the copy, then the line turns in
    // and comes down into the top of the mouse
    const turn = Math.max(sy + 160, Math.min(ey - 70, copy.bottom - s.top));
    const bend = Math.min(90, (ey - turn) * 0.9);
    const d = `M${x} ${sy} L${x} ${turn} C${x} ${turn + bend} ${ex} ${ey - bend} ${ex} ${ey}`;
    // ...and on below the cue, down into the laptop waiting at the foot of the
    // screen (it ends behind the lid, which sits about this far below the cue)
    const tailTop = label.bottom - s.top + 16;
    const tail = `M${ex} ${tailTop} L${ex} ${Math.min(s.height + 4, tailTop + s.height * 0.16)}`;
    heroCord.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
    heroCord.querySelectorAll('.rope-base, .rope-twist, .road-line').forEach((path) => path.setAttribute('d', d));
    heroCord.querySelectorAll('.rope-tail, .road-tail').forEach((path) => path.setAttribute('d', tail));

    // four stops spaced down the drop, each label sitting just left of its node
    const top = sy + 44;
    const gap = (turn - 24 - top) / (nodes.length - 1);
    nodes.forEach((node, i) => {
      const y = top + gap * i;
      node.setAttribute('cx', x);
      node.setAttribute('cy', y);
      stepLinks[i].style.left = `${x - 20}px`;
      stepLinks[i].style.top = `${y}px`;
    });
    // labels only where they clear the copy; otherwise the nodes stand alone
    heroSteps.classList.remove('compact');
    // (measured on the rendered lines of text, not their full-width boxes)
    const lines = ['.hero-title', '.hero-subtitle'].flatMap((sel) => {
      const walker = document.createTreeWalker(document.querySelector(sel), NodeFilter.SHOW_TEXT);
      const rects = [];
      const range = document.createRange();
      while (walker.nextNode()) {
        range.selectNodeContents(walker.currentNode);
        rects.push(...range.getClientRects());
      }
      return rects;
    });
    const clashes = (a) => lines.some((b) => a.left < b.right + 24 && a.right > b.left - 24 && a.top < b.bottom + 12 && a.bottom > b.top - 12);
    const tooTight = stacked || stepLinks.some((li) => clashes(li.getBoundingClientRect()));
    heroSteps.classList.toggle('compact', tooTight);
  };

  // A stop jumps to its part of the journey
  heroSteps.querySelectorAll('a[data-beat]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const [start] = beatRange(Number(link.dataset.beat));
      const p = start + BEAT_LENGTH * 0.35;
      lenis.scrollTo(track.offsetTop + (track.offsetHeight - window.innerHeight) * p, { duration: 2.4 });
    });
  });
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
      : { left: edge, right: list.right - s.left - capW - 48, top, bottom: s.height - gap };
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

/**
 * Sections after the laptop rise into place as they reach the viewport. Each
 * heading comes first, then its cards follow one after another. The classes
 * are added here, so without JavaScript (or with reduced motion) everything
 * is simply visible.
 */
function revealOnScroll() {
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  const groups = [
    ['.journey-track ~ .section .section-head'],
    ['.adapt-grid > *', '.works-grid > *', '.stat-row > *', '.who-grid > *',
      '.founder-grid > *', '.plans > .plan', '.faq-list > *', '.footer-grid > *'],
  ];
  const items = [];
  groups.flat().forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-i', String(Math.min(i, 6)));
      items.push(el);
    });
  });
  // Head parts stagger inside the heading itself
  document.querySelectorAll('.section-head.reveal').forEach((head) => {
    [...head.children].forEach((el, i) => el.style.setProperty('--reveal-i', String(i)));
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}
