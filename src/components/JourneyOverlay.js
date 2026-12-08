import { HERO_FADE, BEATS, BEATS_START, BEATS_END, BEAT_LENGTH, beatIndexAt, beatRange } from '../journey.js';

// The last beat is the roadmap re-fitting itself; its "after" screen arrives
// 30% of the way in, and that is when the cord gathers an extra stop.
const ADAPT_BEAT = BEATS.length - 1;
const ADAPT_AT = 0.3;

/**
 * Drives the DOM over the pinned stage from scroll progress (0..1):
 * the hero headline fading away, one journey caption at a time, and the
 * gold drawcord that marks where you are in the journey.
 */
export class JourneyOverlay {
  constructor() {
    this.hero = document.getElementById('heroHeader');
    this.heroCord = document.getElementById('heroCord');
    this.captions = Array.from(document.querySelectorAll('.journey-caption[data-beat]'));

    // The cord: a stitched channel, the gold cord pulled through it, one stop
    // per beat, an extra stop the roadmap adds, and the toggle at "now".
    this.cord = document.getElementById('journeyProgress');
    this.cord.innerHTML = `
      <span class="cord-channel"></span>
      <span class="cord-line"></span>
      ${BEATS.map((_, i) => `<span class="cord-stop" style="--at:${i / (BEATS.length - 1)}"></span>`).join('')}
      <span class="cord-stop cord-stop-added" style="--at:${(ADAPT_BEAT - 0.5) / (BEATS.length - 1)}"></span>
      <span class="cord-toggle"><span class="cord-count"></span></span>`;
    this.stops = Array.from(this.cord.querySelectorAll('.cord-stop:not(.cord-stop-added)'));
    this.added = this.cord.querySelector('.cord-stop-added');
    this.count = this.cord.querySelector('.cord-count');
  }

  update(progress) {
    // Hero: fades and drifts up as the laptop starts to rise; unclickable once gone
    const t = Math.min(1, Math.max(0, (progress - HERO_FADE[0]) / (HERO_FADE[1] - HERO_FADE[0])));
    this.hero.style.opacity = (1 - t).toString();
    this.hero.style.transform = `translate(-50%, calc(-50% - ${t * 48}px))`;
    this.hero.style.visibility = t >= 1 ? 'hidden' : 'visible';
    this.heroCord.style.opacity = (1 - t).toString();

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

    // Cord: shown while the journey plays; the toggle rides from stop to stop
    // (it lets go before the stage scrolls away, so nothing is left hanging over the next section)
    this.cord.classList.toggle('visible', beat >= 0 && progress < 0.96);
    const along = Math.min(1, Math.max(0, (progress - BEATS_START - BEAT_LENGTH / 2) / (BEATS_END - BEATS_START - BEAT_LENGTH)));
    this.cord.style.setProperty('--pull', along.toFixed(4));
    this.stops.forEach((stop, i) => {
      stop.classList.toggle('passed', i < beat);
      stop.classList.toggle('current', i === beat);
    });
    const [adaptStart] = beatRange(ADAPT_BEAT);
    this.added.classList.toggle('shown', progress >= adaptStart + BEAT_LENGTH * ADAPT_AT);
    if (beat >= 0) this.count.textContent = `${String(beat + 1).padStart(2, '0')} / ${String(BEATS.length).padStart(2, '0')}`;
  }
}
