import { HERO_FADE, beatIndexAt, beatRange, BEAT_LENGTH } from '../journey.js';

/**
 * Drives the DOM over the pinned stage from scroll progress (0..1): the hero
 * (headline, line and stops) fading away, then one journey caption at a time.
 */
export class JourneyOverlay {
  constructor() {
    this.hero = document.getElementById('heroHeader');
    this.heroCord = document.getElementById('heroCord');
    this.heroSteps = document.getElementById('heroSteps');
    this.captions = Array.from(document.querySelectorAll('.journey-caption[data-beat]'));
    this.heroDrift = 0;
  }

  update(progress) {
    // Hero: fades and drifts up as the laptop starts to rise; unclickable once gone
    const t = Math.min(1, Math.max(0, (progress - HERO_FADE[0]) / (HERO_FADE[1] - HERO_FADE[0])));
    this.hero.style.opacity = (1 - t).toString();
    // (--hero-nudge, set by main.js, keeps the copy clear of the navbar on short screens)
    this.heroDrift = t * 48;
    this.hero.style.transform = `translate(-50%, calc(-50% - ${this.heroDrift}px + var(--hero-nudge, 0px)))`;
    this.hero.style.visibility = t >= 1 ? 'hidden' : 'visible';
    this.heroCord.style.opacity = (1 - t).toString();
    this.heroSteps.style.opacity = (1 - t).toString();
    this.heroSteps.style.visibility = t >= 1 ? 'hidden' : 'visible';

    // Captions: the current beat's, kept clear of the beat edges so two never overlap
    const beat = beatIndexAt(progress);
    let showing = -1;
    if (beat >= 0) {
      const [start, end] = beatRange(beat);
      const margin = BEAT_LENGTH * 0.06;
      if (progress > start + margin && progress < end - margin) showing = beat;
    }
    // (Hidden captions stay in the accessibility tree, so screen readers get all nine in order.)
    this.captions.forEach((el) => {
      el.classList.toggle('visible', Number(el.dataset.beat) === showing);
    });
  }
}
