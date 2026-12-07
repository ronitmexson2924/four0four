# Prompt: SkillMantle scroll-journey landing page

Copy everything below the line into the AI tool.

---

You are redesigning the SkillMantle landing page (skillmantle.com). The goal is a professional, Apple-product-page-quality scroll experience. A visitor scrolls, a laptop arrives, and the laptop's screen walks them through the journey a real new user goes through: from signing up to working inside the app. After that journey, the page continues into the normal website sections.

## Product context

SkillMantle is an adaptive coding roadmap. The learner:
- picks Python, Java, C++ or TypeScript;
- takes a short assessment;
- follows a week-by-week plan from programming basics to OOP and data structures & algorithms.

The free plan includes every lesson and the Practice Arena. Pro adds the personalised roadmap and the AI tutor.

Use only copy and claims that appear on skillmantle.com. Do not invent features, numbers, testimonials, logos or user counts. Where real content is missing, leave a clearly marked `TODO:` placeholder and list it in your final report.

## Existing code (keep the stack)

- Stack: Vite + three.js + GSAP ScrollTrigger + Lenis smooth scroll.
- `src/components/Laptop3D.js`:
  - the lavender 3D laptop, with `CAMERA_KEYS` keyframes;
  - `SCREENS`, the textures shown on the laptop display;
  - safe-area framing (`setSafeAreas` / `frameIntoSafeArea`), which keeps the laptop clear of on-screen text. Keep this system.
- `src/components/SpecsRuler.js`: maps scroll progress to the DOM overlays.
- `src/main.js`: wiring, plus `measureSafeAreas()`.
- `index.html`, `src/style.css`: markup and styles.
- Product screens live in `public/screens/`.

## Brand

- Font: Inter.
- Ink: #2B2A33.
- Accent: #5A42DC. Button purple: #6E5BF0.
- Logo yellow #FDF403, with a purple dot #8A54FA.
- Surface: #FBFAF6. Warm grey backdrop: #E4E1DC.
- Buttons: 2px ink border, radius 12px, 3px offset ink shadow. This is the site's existing style; keep it.
- Light theme.

## 1. Remove

- The left vertical ruler / step tracker (sidebar with the + and − caps).
- The decorative white sparkle/star in the bottom right.
- From the hero: the buttons, the "No credit card required…" checks line, and the "How SkillMantle Works" band.
- The `01`–`04` number pills on the step text.
- Anything else that reads as decoration rather than content.

## 2. Hero (first screen)

The hero shows only:
- the headline **"Dynamic Roadmaps, Tailored for You."** ("Tailored for You." in the accent purple);
- the description below it: "Pick Python, Java, C++ or TypeScript, take a short assessment, and follow a week-by-week plan from programming basics to OOP and data structures & algorithms."

Layout and treatment:
- Large, confident type, centred, with generous space.
- No laptop visible yet.
- The navbar (logo, Log In, Start Learning Free) stays at the top.
- Add a quiet scroll hint at the bottom only if it looks refined. No bouncing arrows.

## 3. The journey (pinned scroll section)

As the user starts scrolling:
1. The headline and description move up and fade.
2. The closed laptop rises into view from below.
3. The lid opens and the screen powers on.

From then on, the laptop screen shows the real product in the order a new user experiences it. Each beat:
- has its own screen (or a short video segment);
- has a short caption: a heading plus one or two sentences, placed beside the laptop on wide screens and below it on portrait or phone screens;
- has a camera move that suits the content (move in on the editor, angle toward the roadmap, and so on).

Only one caption is visible at a time, with a clean crossfade and no overlap.

| # | Beat | Screen shown on the laptop | Caption idea (rewrite from the site's copy) |
|---|------|----------------------------|---------------------------------------------|
| 1 | Sign up | Sign-up / welcome screen | Start free: no credit card |
| 2 | Set your goal | Setup: goal, language, deadline, level, schedule | Tell us where you're headed |
| 3 | Assessment | A learning-style / skill question | A short assessment finds your level |
| 4 | Roadmap is built | "Building your roadmap" moment, then the 4-week roadmap | Your plan, built for you |
| 5 | Arriving in the app | Dashboard on first login | Everything in one place |
| 6 | Learn | A bite-size lesson | Study bite-size lessons |
| 7 | Practise | Browser editor: code, then hidden tests pass | Solve problems against hidden tests |
| 8 | Get unstuck | AI tutor giving a hint (Pro) | Ask the AI tutor for a hint |
| 9 | It adapts | Roadmap **before** and **after** "Extra practice" is added | Your roadmap adapts as you go |

Screen assets:
- **Preferred:** one MP4 screen recording of the real flow at 1600×1000, played as a video texture and scrubbed by scroll.
- **Fallback:** 1–3 screenshots per beat at 1600×1000 (16:10), light mode, no browser chrome, realistic account data. Name them `public/screens/beat-01-signup.jpg` and so on.
- Crossfade between screens on the display, with no hard cuts.

Feel:
- One continuous story with no slide-deck jumps.
- Scroll speed should feel even, so every beat gets a similar amount of scroll.
- The laptop must never sit behind the navbar or the captions at any screen size.

## 4. Glimpse ends: website sections

When the journey finishes:
1. The laptop settles into a final wide shot.
2. The pinned section releases.
3. The page scrolls into the regular sections below, in this order, all using the same brand style:

1. **Features**: Adaptive roadmap, Practice Arena (browser editor with hidden tests), AI tutor, 4 languages. Each feature gets a real product crop, not an icon in a box. Avoid a grid of identical cards.
2. **Curriculum**: the path from programming basics → OOP → data structures & algorithms, per language.
3. **Pricing**: Free vs Pro, using the exact plans and prices from skillmantle.com (`TODO:` if unknown).
4. **FAQ**: real questions from the site, as an accessible accordion.
5. **Final call to action**: "Start learning free" with the reassurance line (no credit card required · free plan forever · upgrade anytime).
6. **Footer**: logo, product links, Log In, legal links (Privacy, Terms), and contact.

Testimonials only if real ones exist.

## 5. Quality bar

- **No overlaps:** no text overlapping the laptop or other text at any of these sizes:
  - 375×812 (phone);
  - 768×1024 (tablet);
  - 834×1112 (iPad portrait);
  - 1024×768;
  - 1280×800;
  - 1440×900;
  - 1920×1080.
- **Fit:** every heading fits without awkward wraps or orphans.
- **Reduced motion:** with `prefers-reduced-motion`, replace the 3D scroll with a static, stacked version (each beat's screenshot plus its caption).
- **Accessibility:**
  - all text is real HTML, not baked into images;
  - one `h1`;
  - visible focus states;
  - 4.5:1 contrast for body text;
  - screen images have useful alt text.
- **Performance:**
  - compress screens (WebP/JPEG, about 200 KB each);
  - lazy-load later textures;
  - keep three.js out of the critical path where possible;
  - aim for a smooth 60 fps scroll on a mid-range laptop.
- **No cheap-looking decoration:** no gradient text, glows, sparkles or floating badges.

## 6. How to verify before saying it's done

- Capture each beat (the hero, every journey beat, the end of the journey, and each section below) at every size listed above. Inspect the captures for overlap, clipping and awkward spacing, and fix what you find.
- Check the browser console for errors.
- Run `npm run build` and confirm it passes.

Finish with:
- a short report of what changed;
- the list of `TODO:` content still needed from the SkillMantle team;
- the exact screen recordings/screenshots still to supply.
