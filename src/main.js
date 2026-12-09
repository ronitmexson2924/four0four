import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AmbientBackground } from './components/AmbientBackground.js';
import { JourneyOverlay } from './components/JourneyOverlay.js';
import { BEATS, BEATS_START, screenSrc, journeySpeedAt } from './journey.js';

gsap.registerPlugin(ScrollTrigger);

const track = document.getElementById('journeyTrack');
const stage = document.getElementById('journeyStage');
const navbar = document.getElementById('navbar');
const captionList = document.getElementById('journeyCaptions');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The playhead may run a little faster than gestures are allowed to, so it
// always keeps up with a capped scroll (see journeySpeedAt in journey.js)
const PLAYHEAD_HEADROOM = 1.3;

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

setupNavMenu();
revealOnScroll();
highlightNavSection();

if (reducedMotion || !webglAvailable()) {
  startStaticJourney();
} else {
  startScrollJourney();
}

/** True when this browser can draw the 3D laptop (WebGL on, not blocked). */
function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext(); // release the test context
    return true;
  } catch {
    return false;
  }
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
    img.src = screenSrc(beat.still || beat.frames[beat.frames.length - 1]);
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
  // Smooth scroll: a damped follow (frame-rate independent), the same feel
  // for wheel, trackpad and touch
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    syncTouch: true,
    syncTouchLerp: 0.07,
    touchInertiaMultiplier: 28,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.3
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  let smooth = true; // false once the page has fallen back to native scrolling

  // Inside the laptop journey the page may only scroll as fast as the journey
  // can play, so a fast flick still shows every page's clicks and pop-ups.
  // Gestures reach Lenis as scrollTo(..., { programmatic: false }); links and
  // code call it normally and are not held back.
  const journeySpan = () => {
    const start = track.offsetTop;
    return [start, start + track.offsetHeight - window.innerHeight];
  };
  const gestureScrollTo = lenis.scrollTo.bind(lenis);
  lenis.scrollTo = (target, options = {}) => {
    if (options.programmatic === false && typeof target === 'number') {
      const [a, b] = journeySpan();
      const from = lenis.animatedScroll;
      const lo = Math.min(from, target);
      const hi = Math.max(from, target);
      if (hi > a && lo < b) {
        // Lenis moves toward its target at about 60 * lerp per second of the
        // gap, so capping the gap caps the speed (set by what is on screen)
        const p = Math.min(1, Math.max(0, (from - a) / (b - a)));
        const lead = (journeySpeedAt(p) * (b - a)) / (60 * 0.085);
        target = Math.min(from + lead, Math.max(from - lead, target));
      }
    }
    return gestureScrollTo(target, options);
  };

  const ambientBg = new AmbientBackground(document.getElementById('bgGlowCanvas'));
  const overlay = new JourneyOverlay();
  overlay.update(0);

  // #journey (the first beat) is a scroll target inside the pinned track
  const anchor = document.getElementById('journey');
  const placeAnchor = () => {
    anchor.style.top = `${(track.offsetHeight - window.innerHeight) * (BEATS_START + 0.02)}px`;
  };
  placeAnchor();
  window.addEventListener('resize', placeAnchor);

  // Navbar: marked once the page has moved on
  const syncNavbar = (scroll) => {
    navbar.classList.toggle('scrolled', scroll > 40);
  };
  syncNavbar(window.scrollY);
  lenis.on('scroll', ({ scroll }) => syncNavbar(scroll));
  // The open menu holds the page still
  document.addEventListener('navmenu', (event) => {
    if (!smooth) return;
    if (event.detail.open) lenis.stop();
    else lenis.start();
  });

  // In-page links scroll smoothly through Lenis
  document.querySelectorAll('a[href^="#"]:not([data-beat])').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!smooth) return; // native anchor jumps after a fallback
      const href = link.getAttribute('href');
      if (href === '#top') {
        event.preventDefault();
        lenis.scrollTo(0, { duration: 2 });
        return;
      }
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { duration: 2, offset: target === anchor ? 0 : -72 });
    });
  });

  const stackedLayout = window.matchMedia('(max-width: 768px), (max-aspect-ratio: 1/1)'); // same as style.css

  // The hero line: drops from the navbar's right end past four code files (one
  // for each language you can learn), turns in beneath the copy and drops into
  // the scroll cue, then carries on off the bottom of the screen into the
  // laptop waiting below. Drawcord themes draw it as the gold cord; the
  // SkillMantle themes draw it as an ink roadmap line.
  const heroCord = document.getElementById('heroCord');
  const heroSteps = document.getElementById('heroSteps');
  const tags = Array.from(heroSteps.querySelectorAll('li'));
  // the rendered lines of the headline and subtitle, which the files must clear
  const copyLines = () => ['.hero-title', '.hero-lead', '.hero-subtitle'].flatMap((sel) => {
    const walker = document.createTreeWalker(document.querySelector(sel), NodeFilter.SHOW_TEXT);
    const rects = [];
    const range = document.createRange();
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      rects.push(...range.getClientRects());
    }
    return rects;
  });
  const hero = document.getElementById('heroHeader');
  const layoutHeroCord = () => {
    // Keep the copy clear of the navbar however short or narrow the screen:
    // measured without the nudge (and without the scroll drift), then nudged
    // Everything is measured relative to the stage, not the window: the stage
    // is only pinned at the top while the journey is on screen, and this also
    // runs on a resize or a reload far down the page
    hero.style.setProperty('--hero-nudge', '0px');
    const s = stage.getBoundingClientRect();
    const navBottom = navbar.getBoundingClientRect().bottom;
    const clearance = navBottom + 12;
    const heroTop = hero.getBoundingClientRect().top - s.top + overlay.heroDrift;
    hero.style.setProperty('--hero-nudge', `${Math.max(0, Math.round(clearance - heroTop))}px`);

    const cue = document.querySelector('.scroll-cue-cord').getBoundingClientRect();
    const label = document.querySelector('.cue-label').getBoundingClientRect();
    const copy = document.querySelector('.hero-subtitle').getBoundingClientRect();
    const stacked = stackedLayout.matches;
    // on narrow phones the line keeps to the edge and carries no files
    const narrow = s.width < 640;
    heroSteps.classList.toggle('short', stacked);
    const x = narrow ? s.width - 16 : stacked ? s.width - 52 : s.width - 76;
    const sy = navBottom;
    const ex = cue.left + cue.width / 2 - s.left;
    const ey = cue.top - s.top;
    // the drop ends level with the bottom of the copy, then the line turns in
    // and comes down into the top of the mouse
    // (just below the copy's last line, so the curve never crosses the text,
    // but always above the mouse, however little room a short screen leaves)
    const turn = Math.min(ey - 12, Math.max(sy + 60, copy.bottom - s.top + 10));
    const bend = Math.min(90, (ey - turn) * 0.9);
    const d = `M${x} ${sy} L${x} ${turn} C${x} ${turn + bend} ${ex} ${ey - bend} ${ex} ${ey}`;
    // ...and on below the cue, down into the laptop waiting at the foot of the
    // screen (it ends behind the lid, which sits about this far below the cue)
    const tailTop = label.bottom - s.top + 16;
    const tail = `M${ex} ${tailTop} L${ex} ${Math.min(s.height + 4, tailTop + s.height * 0.16)}`;
    heroCord.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
    heroCord.querySelectorAll('.rope-base, .rope-twist, .road-line').forEach((path) => path.setAttribute('d', d));
    heroCord.querySelectorAll('.rope-tail, .road-tail').forEach((path) => path.setAttribute('d', tail));

    // four files spaced down the drop, the line running through each
    const top = sy + 48;
    const gap = (turn - 30 - top) / (tags.length - 1);
    tags.forEach((tag, i) => {
      tag.style.left = `${x}px`;
      tag.style.top = `${top + gap * i}px`;
    });
    // shown only where every file clears the copy and they have room to breathe
    heroSteps.classList.remove('hidden');
    const lines = copyLines();
    const clashes = (a) => lines.some((b) => a.left < b.right + 16 && a.right > b.left - 16 && a.top < b.bottom + 10 && a.bottom > b.top - 10);
    const crowded = gap < 36;
    heroSteps.classList.toggle('hidden', narrow || crowded || tags.some((tag) => clashes(tag.getBoundingClientRect())));
  };

  layoutHeroCord();
  window.addEventListener('resize', layoutHeroCord);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutHeroCord);

  // The journey playhead: where the laptop, captions and hero are drawn. It
  // follows the scroll with a short, frame-rate independent ease and never
  // runs faster than the journey can play; if it falls well behind (a
  // scrollbar drag, a key, a link) it speeds up to catch up.
  const journey = { target: 0, shown: -1 };
  const journeyTrigger = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => { journey.target = self.progress; }
  });
  journey.target = journeyTrigger.progress;

  // The stage is only drawn while the journey track is on screen
  let stageInView = true;
  const stageWatch = new IntersectionObserver(([entry]) => { stageInView = entry.isIntersecting; });
  stageWatch.observe(track);

  // One loop for everything, after Lenis has moved the page this frame. It
  // starts before the 3D laptop has loaded, so scrolling never waits on it.
  let laptopScene = null;
  const tick = (time, deltaMs) => {
    lenis.raf(time * 1000);
    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    if (journey.shown < 0) journey.shown = journey.target;
    const lag = journey.target - journey.shown;
    const eased = lag * (1 - Math.exp(-dt * 10));
    const cap = (journeySpeedAt(journey.shown) * PLAYHEAD_HEADROOM + Math.max(0, Math.abs(lag) - 0.02) * 5) * dt;
    journey.shown += Math.sign(eased) * Math.min(Math.abs(eased), cap);
    if (Math.abs(journey.target - journey.shown) < 1e-5) journey.shown = journey.target;

    overlay.update(journey.shown);
    if (!stageInView) return;
    ambientBg.setProgress(journey.shown);
    ambientBg.update(dt);
    if (laptopScene) {
      laptopScene.updateScrollProgress(journey.shown);
      laptopScene.render(dt);
    }
  };
  gsap.ticker.add(tick);

  // three.js loads as its own chunk so the hero text paints first. The brand
  // lettering on the keys and lid is drawn into canvases, so it waits (briefly)
  // for the Inter font. If the laptop cannot start, the journey becomes the
  // plain stacked list the reduced-motion path uses, with native scrolling.
  const fontReady = Promise.race([
    document.fonts ? document.fonts.load('700 64px Inter').catch(() => {}) : null,
    new Promise((resolve) => setTimeout(resolve, 2500))
  ]);
  try {
    const [{ Laptop3D }] = await Promise.all([import('./components/Laptop3D.js'), fontReady]);
    laptopScene = new Laptop3D(document.getElementById('laptopCanvas'));
  } catch (error) {
    console.error('SkillMantle: the 3D laptop could not start; showing the journey as a list.', error);
    smooth = false;
    gsap.ticker.remove(tick);
    stageWatch.disconnect();
    journeyTrigger.kill();
    lenis.destroy();
    ['heroHeader', 'heroCord', 'heroSteps'].forEach((id) => document.getElementById(id)?.removeAttribute('style'));
    captionList.querySelectorAll('.journey-caption').forEach((li) => li.classList.remove('visible'));
    startStaticJourney();
    return;
  }
  laptopScene.jumpTo(journey.target);

  // Themes repaint the stage cloth and swap the laptop's finish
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

  // Dev-only handle for inspecting the scene from the console (stripped from production builds)
  if (import.meta.env.DEV) {
    window.__skillmantle = { laptopScene, overlay, ambientBg, lenis, ScrollTrigger, measureSafeAreas, journey };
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
      '.founder-grid > *', '.plans > .plan', '.faq-list > *', '.footer-grid > *',
      '.next-stop', '.step-cta', '.section-cta .cta-card', '.start-road > li'],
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

/**
 * The navbar pill follows the reader: Home while the hero and laptop are on
 * screen, then whichever section crosses the upper third of the viewport.
 */
function highlightNavSection() {
  const links = [...document.querySelectorAll('.nav-links a, .nav-menu-links a')];
  const hrefs = [...new Set(links.map((link) => link.getAttribute('href')))];
  const targets = hrefs.map((href) => (href === '#top' ? null : document.querySelector(href)));
  let current = null;
  const update = () => {
    const line = window.innerHeight * 0.35;
    let active = hrefs[0];
    targets.forEach((el, i) => {
      if (el && el.getBoundingClientRect().top <= line) active = hrefs[i];
    });
    if (active === current) return;
    current = active;
    links.forEach((link) => {
      if (link.getAttribute('href') === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

/**
 * On narrow screens the three-bar button opens the menu below the bar. It
 * closes on a link, the backdrop, Escape, or when the screen widens again.
 */
function setupNavMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const backdrop = document.getElementById('navBackdrop');
  const root = document.documentElement;
  const wide = window.matchMedia('(min-width: 1101px)'); // same as style.css

  const setOpen = (open, { returnFocus = false } = {}) => {
    if (open === root.classList.contains('nav-open')) return;
    root.classList.toggle('nav-open', open);
    menu.inert = !open;
    // the page behind the open menu can't take focus (Tab stays in the bar and menu)
    document.querySelectorAll('main, footer').forEach((el) => { el.inert = open; });
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.dispatchEvent(new CustomEvent('navmenu', { detail: { open } }));
    if (open) menu.querySelector('a').focus({ preventScroll: true });
    else if (returnFocus) toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener('click', () => setOpen(!root.classList.contains('nav-open')));
  backdrop.addEventListener('click', () => setOpen(false));
  // Registered before the in-page scroll handlers, so the page is free to move
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false, { returnFocus: true });
  });
  wide.addEventListener('change', (event) => { if (event.matches) setOpen(false); });
}
