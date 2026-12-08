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
    frames: ['beat-04a-building', 'beat-04b-building', 'beat-04c-roadmap'],
    alt: 'SkillMantle building the roadmap, then the finished 4-week roadmap',
    cam: [0, 2.3, 8.8], look: [0, 1.1, 0]
  },
  {
    frames: ['beat-05-dashboard'],
    alt: 'Dashboard on arrival: goal, upcoming milestones and learning profile',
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
 * Every screen in order, with the progress where it takes over. A beat with
 * several frames steps through them within its scroll range.
 */
export const SCREENS = BEATS.flatMap((beat, i) => {
  const [start] = beatRange(i);
  return beat.frames.map((name, k) => ({
    src: screenSrc(name),
    // frames step through the first 60% of the beat, leaving the rest for the last frame
    from: i === 0 && k === 0 ? 0 : start + (k / beat.frames.length) * BEAT_LENGTH * 0.6
  }));
});

/**
 * UI cards that lift out of the display (the signature moment). Each is cut
 * from one frame's screenshot: rect = [x, y, w, h] in that 1600x1000 image.
 * liftAt = where in its beat (0..1) the card starts to rise; tilt = slight turn (rad);
 * grow = how much larger it gets when lifted (default 0.1).
 */
export const POP_CARDS = [
  { beat: 3, frame: 'beat-04b-building', rect: [462, 152, 682, 704], liftAt: 0.24, tilt: -0.015, grow: 0.34 },
  { beat: 3, frame: 'beat-04c-roadmap', rect: [450, 120, 960, 266], liftAt: 0.47, tilt: 0.02 },
  { beat: 6, frame: 'beat-07b-editor-passed', rect: [876, 756, 708, 174], liftAt: 0.38, tilt: -0.025 },
  { beat: 7, frame: 'beat-08b-tutor-hint', rect: [610, 168, 660, 352], liftAt: 0.38, tilt: 0.02 },
  { beat: 8, frame: 'beat-09b-roadmap-after', rect: [624, 580, 660, 170], liftAt: 0.38, tilt: -0.03 }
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
