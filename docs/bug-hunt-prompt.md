# Bug hunt: SkillMantle landing page

You are hunting bugs in the SkillMantle landing page (skillmantle.com's marketing
site). Bug hunting is your only job: find every defect a visitor, a screen reader,
a slow phone or the next developer could hit, prove each one, fix it at the root,
and prove the fix. Do not redesign, rewrite copy or add features. Copy may only
change where it is wrong (a broken link, a false or contradictory statement).

## What the site is

- Vite 5 multi-page build: `index.html` (landing) and `themes.html` (theme
  picker). No framework; ES modules in `src/`.
- `src/main.js` wires everything: Lenis smooth scroll (wheel and touch go through
  `lenis.scrollTo`, which is wrapped to cap speed inside the journey), one GSAP
  ticker loop, a ScrollTrigger on the 1000vh `#journeyTrack`, a journey
  *playhead* (`journey.shown`) that drives the laptop, captions, hero fade and
  background, the navbar (section pill, mobile menu), founder card flips, the
  hero roadmap line and file tags, reveal-on-scroll, and a reduced-motion path
  (`startStaticJourney`).
- `src/journey.js` is the single timeline: beats, screens with `[from, to)`
  ranges, click points per screenshot (1600x1000 image px), pop cards, pop and
  click windows, camera keys, and `journeySpeedAt`.
- `src/components/Laptop3D.js` is the three.js MacBook: geometry, finishes,
  display crop and notch, screenshot loading and sequential crossfades, pop
  cards clipped to the display, the cursor and click ring, camera framing into
  DOM-measured safe areas, frame-rate independent easing.
- `JourneyOverlay.js` (hero fade, captions), `AmbientBackground.js` (canvas
  glow reading CSS tokens), `StudioTextures.js` and `DashboardTexture.js`
  (canvas textures), `theme.js` and `themes-page.js` (themes in localStorage
  `sm-theme-v2`, `html[data-theme][data-family]`, `themechange` event).
- `src/style.css` (~3300 lines) holds tokens per theme, two structural families
  (`studio`, `drawcord`) and many late override blocks appended over time.

## Where bugs are most likely here

1. **Scroll and timeline maths**: off-by-one between beats, screens and captions;
   progress outside 0..1; screens whose `from`/`to` overlap or leave gaps; the
   speed cap or playhead misbehaving on reload mid-page, on resize, on fast
   flicks up and down, on keyboard (Space, PageDown, End), on scrollbar drags and
   on in-page links; `lenis.stop()` from the menu never released; division by
   zero when a range has zero length.
2. **Three.js state**: textures that never load (404) leaving the journey stuck
   waiting; cards or cursor visible on the wrong screen; clipping planes not
   updated; resize not updating renderer, camera aspect or safe areas; WebGL
   unavailable or context lost; per-frame allocations; rendering at full cost
   when the stage is off screen.
3. **DOM/JS wiring**: `getElementById`/`querySelector` targets that do not exist
   on one of the two pages (themes.html loads different scripts); listeners
   added twice; handlers that assume an element (`founder-flip`, `navToggle`);
   `localStorage` throwing (private mode, blocked storage); `matchMedia` listeners.
4. **CSS cascade**: the file grew by appending override blocks, so later rules
   silently beat earlier media queries (e.g. a top-level `.hero` rule after a
   stacked-layout media query); custom properties used but never defined in some
   theme; dead selectors for markup that no longer exists; `!important` fights;
   features needing fallbacks (`dvh`, `text-wrap`, individual `translate`/`scale`,
   `inert`, canvas `roundRect`).
5. **Responsive layout**: 320 to 2560px wide, short landscape phones (≤500px
   tall), portrait tablets, zoom 200%; horizontal overflow; hero copy colliding
   with the roadmap line and file tags; captions over the laptop; the navbar at
   the 1100px breakpoint; the mobile menu taller than the screen.
6. **Accessibility**: keyboard path through navbar, menu (focus moves in, Escape
   returns focus, Tab does not wander behind the open menu), founder cards
   (inert hidden face), FAQ details; visible focus everywhere; landmark and
   heading order; `aria-*` pointing at real IDs; decorative things hidden,
   meaningful things named; reduced motion honoured everywhere (CSS and JS);
   colour contrast in every theme.
7. **Content and links**: every `#anchor` resolves; external URLs and founder
   photos respond; `<title>`/meta/`lang`/favicons present on both pages; no stale
   copy (the 4th language is JavaScript, never TypeScript); facts consistent
   between hero, captions, pricing and FAQ.
8. **Build and delivery**: build warnings, chunk sizes, both pages emitted,
   public assets copied, production bundle behaving like dev
   (`import.meta.env.DEV` code stripped), tracked build output (`dist/`) stale or
   misleading.

## Method

1. **Read every source file in full** (HTML, JS, CSS, config). For each function
   ask: what inputs reach it, what if the element/texture/value is missing,
   zero, negative, NaN, or arrives twice?
2. **Automate the cross-checks a human misses**: duplicate IDs; IDs used in JS,
   `aria-controls`, `for`, `href="#…"` that do not exist on that page; classes in
   CSS never used in HTML/JS (dead) and vice versa (unstyled); CSS custom
   properties used without a definition reachable for each theme; every asset
   path on disk; every screenshot referenced by `journey.js` present and every
   click point inside 1600x1000; overlapping/gapped screen ranges.
3. **Build** (`vite build` into a scratch directory, never touching tracked
   `dist/`), read warnings, then serve that bundle and test it too.
4. **Run the browser matrix**, with the page visible so animation runs at full
   rate: both pages; every theme; widths 320, 375, 768, 1024, 1100/1101, 1280,
   1440, 1920 and a short landscape phone; scroll the whole journey slowly, by
   fast flick up and down, by keyboard, and by every nav link; reload mid-journey;
   resize mid-journey; open and close the menu by every route; flip every founder
   card; open every FAQ. Watch the console, failed network requests, and
   horizontal overflow at each step.
5. **For every finding**: reproduce it, name the root cause with file:line, fix it
   at the source with the smallest correct change, re-run the reproduction, and
   re-check nearby behaviour. Keep a findings table: severity (crash /
   broken / wrong / polish), where, how found, fix, verified how.
6. **Do not** change the design, the copy, the timeline pacing, or anything the
   owner decided, and do not commit. Questions the owner must answer go in the
   report, not into code.
