/**
 * The onboarding journey told on the laptop: one place for the scroll timeline,
 * the screens each beat shows, and the camera shot for each beat.
 * Captions live in index.html as [data-beat="i"], in the same order.
 *
 * Scroll progress runs 0..1 across the pinned track:
 *   0.00-0.03  hero headline fades away
 *   0.01-0.055 closed laptop rises into view
 *   0.06-0.12  lid opens, screen powers on
 *   0.13-0.95  the nine beats, equal length each
 *   0.95-1.00  final wide shot, then the page moves on
 */

export const HERO_FADE = [0.003, 0.03];
export const RISE = [0.006, 0.055];
export const LID_OPEN = [0.06, 0.12];
export const SCREEN_ON = [0.1, 0.13];
export const BEATS_START = 0.13;
export const BEATS_END = 0.95;

export const BEATS = [
  {
    frames: ['beat-01-signup'],
    alt: 'SkillMantle sign-up screen with Google and GitHub sign-up buttons',
    cam: [-1.3, 1.8, 9.4], look: [0, 1.15, 0]
  },
  {
    frames: ['beat-02a-setup-goal', 'beat-02b-setup-language', 'beat-02c-setup-schedule'],
    alt: 'Setup questions: your goal, your language and how many days a week you can practise',
    cam: [0, 1.75, 8.8], look: [0, 1.15, 0]
  },
  {
    frames: ['beat-03a-assessment', 'beat-03b-assessment'],
    alt: 'Assessment questions about what you do when stuck and when you would like a hint',
    cam: [1.1, 1.6, 8.2], look: [0, 1.2, 0]
  },
  {
    frames: ['beat-04a-building', 'beat-04b-building'],
    alt: 'SkillMantle synthesizing the roadmap from the setup and assessment answers',
    cam: [0, 2.3, 8.8], look: [0, 1.1, 0]
  },
  {
    frames: ['beat-05-dashboard', 'beat-04c-roadmap'],
    still: 'beat-05-dashboard', // the picture used when motion is reduced
    alt: 'The dashboard on arrival with the goal and upcoming milestones, then the 4-week roadmap',
    cam: [0, 1.6, 9.4], look: [0, 1.2, 0]
  },
  {
    frames: ['beat-06-lesson'],
    alt: 'A lesson on array traversal with an interactive visualiser',
    cam: [-1.5, 1.5, 7.9], look: [0, 1.2, 0]
  },
  {
    frames: ['beat-07a-editor-code', 'beat-07b-editor-passed'],
    alt: 'Two Sum in the browser editor, then all test cases passed',
    cam: [0, 1.45, 7.2], look: [0, 1.25, 0]
  },
  {
    frames: ['beat-08a-tutor-empty', 'beat-08b-tutor-hint'],
    alt: 'The AI tutor answering a request for a hint, not the full answer',
    cam: [1.3, 1.5, 7.8], look: [0, 1.25, 0]
  },
  {
    frames: ['beat-09a-roadmap-before', 'beat-09b-roadmap-after'],
    alt: 'The roadmap before and after extra practice tasks are added',
    cam: [3.4, 1.7, 7.4], look: [0, 1.25, 0]
  }
];

export const BEAT_LENGTH = (BEATS_END - BEATS_START) / BEATS.length;

export const screenSrc = (name) => `/screens/${name}.jpg`;

/** [start, end] scroll progress of beat i. */
export function beatRange(i) {
  const start = BEATS_START + i * BEAT_LENGTH;
  return [start, start + BEAT_LENGTH];
}

/** Index of the beat on screen at this progress, or -1 outside the journey. */
export function beatIndexAt(progress) {
  if (progress < BEATS_START || progress >= BEATS_END) return -1;
  return Math.min(BEATS.length - 1, Math.floor((progress - BEATS_START) / BEAT_LENGTH));
}

/**
 * What the cursor clicks on each screen, in order: [x, y] in its 1600x1000
 * screenshot. The last click is what takes the user to the next screen.
 * Screens without clicks (the roadmap being synthesized) play on their own.
 */
export const CLICKS = {
  'beat-01-signup': [[1200, 457]],                         // Sign up with Google
  'beat-02a-setup-goal': [[585, 360], [1305, 956]],         // Landing a first developer job, Next
  'beat-02b-setup-language': [[585, 406], [1305, 956]],     // Python, Next
  'beat-02c-setup-schedule': [[1016, 404], [1305, 956]],    // 3-4 days per week, Next
  'beat-03a-assessment': [[585, 366], [1293, 960]],         // Keep trying on my own, Next Question
  'beat-03b-assessment': [[734, 624], [1293, 960]],         // 15m, Next Question
  'beat-05-dashboard': [[97, 366]],                         // Roadmap in the sidebar
  'beat-04c-roadmap': [[740, 824]],                         // Study topic
  'beat-06-lesson': [[765, 894], [1318, 256]],              // Next Step, Mark as complete
  'beat-07a-editor-code': [[1411, 105]],                    // Run Code
  'beat-07b-editor-passed': [[92, 486]],                    // AI Tutor in the sidebar
  'beat-08a-tutor-empty': [[766, 412]],                     // Give me a hint...
  'beat-08b-tutor-hint': [[97, 366]],                       // Roadmap in the sidebar
  'beat-09a-roadmap-before': [[1252, 487]]                  // Week 1 check
};

/**
 * Every screen in order, with the stretch of scroll progress it owns
 * ([from, to)). A beat's frames share its range equally.
 */
export const SCREENS = BEATS.flatMap((beat, i) => {
  const [start] = beatRange(i);
  const n = beat.frames.length;
  return beat.frames.map((name, k) => ({
    name,
    beat: i,
    src: screenSrc(name),
    from: i === 0 && k === 0 ? 0 : start + (k / n) * BEAT_LENGTH,
    to: start + ((k + 1) / n) * BEAT_LENGTH,
    clicks: CLICKS[name] || []
  }));
});

/**
 * Within one screen's stretch (t = 0..1): a card that pops out rises over
 * POP_UP, holds, and is back in its place by the end of POP_DOWN; the clicks
 * come after it, the last at CLICK_END, so nothing is lifted when the page
 * changes.
 */
export const POP_UP = [0.1, 0.26];
export const POP_DOWN = [0.5, 0.64];
export const CLICK_END = 0.9;

/**
 * UI cards that lift out of the display (the signature moment). Each is cut
 * from its screen's screenshot: rect = [x, y, w, h] in that 1600x1000 image;
 * tilt = slight turn (rad); grow = how much larger it gets when lifted.
 */
export const POP_CARDS = [
  { frame: 'beat-04b-building', rect: [462, 152, 682, 704], tilt: -0.015, grow: 0.22 },
  { frame: 'beat-05-dashboard', rect: [314, 276, 814, 560], tilt: 0.015, grow: 0.1 },
  { frame: 'beat-04c-roadmap', rect: [450, 120, 960, 266], tilt: 0.02, grow: 0.1 },
  { frame: 'beat-07b-editor-passed', rect: [876, 756, 708, 174], tilt: -0.025, grow: 0.1 },
  { frame: 'beat-08b-tutor-hint', rect: [610, 168, 660, 352], tilt: 0.02, grow: 0.1 },
  { frame: 'beat-09b-roadmap-after', rect: [624, 580, 660, 170], tilt: -0.03, grow: 0.1 }
];

/**
 * Camera keyframes. Each beat holds its shot (with a slow dolly in) for the
 * middle of its range and moves to the next shot across the boundary.
 * `side: 1` = a caption is on screen, so the laptop is framed beside or above it.
 */
export const CAMERA_KEYS = [
  { p: 0.0, cam: [0, 3.6, 10.2], look: [0, 0.8, 0] }, // a little above: the closed lid and its mark face you
  { p: RISE[1], cam: [0, 1.3, 10.6], look: [0, 1.15, 0] },
  { p: LID_OPEN[1], cam: [0, 1.9, 10.0], look: [0, 1.2, 0] },
  ...BEATS.flatMap((beat, i) => {
    const [start, end] = beatRange(i);
    const closer = beat.cam.map((x, k) => beat.look[k] + (x - beat.look[k]) * 0.95);
    return [
      { p: start + BEAT_LENGTH * 0.22, cam: beat.cam, look: beat.look, side: 1 },
      { p: end - BEAT_LENGTH * 0.22, cam: closer, look: beat.look, side: 1 }
    ];
  }),
  { p: 0.975, cam: [0, 2.1, 10.4], look: [0, 1.5, 0] },
  { p: 1.0, cam: [0, 2.1, 10.4], look: [0, 1.5, 0] }
];

/**
 * The fastest the journey may play at progress p, in progress per second.
 * Every screen gets at least SCREEN_MIN_TIME on screen however short its
 * stretch of scroll is, so its clicks and pop-up always play; the intro
 * (hero fading, laptop rising, lid opening) and the closing shot move faster.
 */
export const SCREEN_MIN_TIME = 0.9;
const INTRO_SPEED = 0.1;
const OUTRO_SPEED = 0.15;
export function journeySpeedAt(p) {
  if (p < BEATS_START) return INTRO_SPEED;
  if (p >= BEATS_END) return OUTRO_SPEED;
  const sc = SCREENS.find((s) => p >= Math.max(s.from, BEATS_START) && p < s.to) || SCREENS[SCREENS.length - 1];
  return (sc.to - Math.max(sc.from, BEATS_START)) / SCREEN_MIN_TIME;
}
