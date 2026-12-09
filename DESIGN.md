---
name: SkillMantle
description: A cream study desk, inked like the logo, with one roadmap line drawn through it and a yellow laptop waiting at the foot of the page.
colors:
  cream: "#F6F3EC"
  cream-tint: "#F1EDE4"
  cream-deep: "#ECE7DC"
  paper: "#FFFFFF"
  pro-cream: "#FFF6DB"
  ink: "#2B2A33"
  ink-shadow: "#07080B"
  ink-rule: "rgba(43, 42, 51, 0.14)"
  ink-seam: "rgba(43, 42, 51, 0.22)"
  text: "#4B5265"
  muted: "#5E6478"
  slate: "#8A8790"
  violet: "#5A42DC"
  violet-light: "#8F7FF2"
  purple: "#6E5BF0"
  purple-hover: "#5E4AE6"
  purple-pressed: "#4B35C4"
  on-action: "#FFFFFF"
  brand-red: "#B3261E"
  brand-red-hover: "#9A2019"
  brand-yellow: "#FFC83D"
  brand-yellow-hover: "#F5B91F"
  check-green: "#1F8F5A"
  night: "#13141A"
  night-text: "#E6E4EE"
  night-muted: "#A9ADBC"
  logo-yellow: "#FDF403"
  logo-violet: "#8A54FA"
  laptop-citrus: "#F7C22A"
  tint-violet: "#E9E6FF"
  tint-peach: "#FFE8D6"
  tint-butter: "#FEFCE8"
  tint-mint: "#B2ECD6"
  tint-lilac: "#E1D5FF"
  tint-green: "#C6F6D5"
  tint-orange: "#FED7AA"
  tint-yellow: "#FCEB82"
  icon-green: "#047857"
  icon-amber: "#D97706"
  icon-orange: "#C2410C"
  icon-teal: "#0F5E4F"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.2rem, 5.2vw, 4.6rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  headline-lg:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.1rem, 4.4vw, 3.8rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.9rem, 3.4vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.6rem, 2.4vw, 2.3rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.12rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  title-row:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.04rem"
    fontWeight: 500
  brand:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.08rem"
    fontWeight: 600
    letterSpacing: "-0.01em"
  lead-hero:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.02rem, 1.35vw, 1.22rem)"
    fontWeight: 500
    lineHeight: 1.7
  lead:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1.06rem"
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
  nav:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 500
  button:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 600
  chip:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 600
  label-head:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.08em"
  label-cue:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.74rem"
    fontWeight: 600
    letterSpacing: "0.1em"
  step:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
  numeral:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 700
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
rounded:
  image: "8px"
  button: "12px"
  mouse: "13px"
  card: "16px"
  pill: "999px"
  node: "50%"
spacing:
  xs: "10px"
  sm: "14px"
  md: "22px"
  lg: "32px"
  xl: "44px"
  2xl: "64px"
  3xl: "72px"
  section: "144px"
  section-mobile: "96px"
components:
  button-primary:
    backgroundColor: "{colors.purple}"
    textColor: "{colors.on-action}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "11px 22px"
    height: "42px"
  button-primary-hover:
    backgroundColor: "{colors.purple-hover}"
  button-primary-active:
    backgroundColor: "{colors.purple-pressed}"
  button-primary-large:
    padding: "16px 30px"
    height: "54px"
  button-nav:
    backgroundColor: "{colors.brand-red}"
    textColor: "{colors.on-action}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
  button-nav-hover:
    backgroundColor: "{colors.brand-red-hover}"
  button-pro:
    backgroundColor: "{colors.brand-yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
  button-pro-hover:
    backgroundColor: "{colors.brand-yellow-hover}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "11px 20px"
    height: "42px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    padding: "11px 20px"
  button-ghost-hover:
    textColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "32px 30px 34px"
  plan-free:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "52px 44px 48px"
  plan-pro:
    backgroundColor: "{colors.pro-cream}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "52px 44px 48px"
  nav-link:
    textColor: "{colors.text}"
    typography: "{typography.nav}"
    padding: "10px 14px"
  footer:
    backgroundColor: "{colors.night}"
    textColor: "{colors.night-muted}"
    padding: "80px 0 36px"
---

# Design System: SkillMantle

## Overview

**Creative North Star: "The Inked Roadmap"**

The page is a cream study desk drawn in the same hand as the SkillMantle logo: everything that matters is outlined in ink and sits on a small, hard offset shadow, like the logo's yellow tile sitting on its black block. Across that desk runs one roadmap line. On the first screen it drops down the right margin through four labelled stops (the four steps of using SkillMantle, from a red start to a yellow checkpoint), turns in beneath the headline, enters the scroll cue and carries on as a travelling dashed line into a closed yellow laptop peeking up over the bottom edge. Scrolling opens that laptop and plays the learner's journey on it, like a website being read, not a video with a scrubber.

The mood is friendly, confident and studious, matching skillmantle.com. Headlines are bold Inter, tightly tracked, with the key phrase in violet. Body text is plain slate Inter on cream. Density is calm: 144px between bands, one idea per band, white cards that read as paper on the desk. Motion is short and purposeful on an expo-out curve: the line draws itself in, nodes pop in, the laptop floats and rises. Nothing bounces.

The page offers alternate themes on its theme page; this document describes the default. The other themes keep the same content and structure and swap tokens under `[data-theme]` in `src/style.css` (Lilac shares this structure; Black Silk, Linen, Indigo and Espresso use the drawcord structure).

**Key Characteristics:**
- Warm cream ground (#F6F3EC) with soft peach light on the stage, never stark white or grey.
- Ink outlines (2px) with a hard 3px offset shadow on every card, button and panel: the logo's own construction.
- Bold, tightly tracked Inter; violet for the one emphasised phrase.
- One ink roadmap line with a red start node and a yellow checkpoint, leading the eye down to the laptop.
- A matte citrus-yellow laptop with soft, pillowy edges and an even black screen border.
- Brand colours with fixed jobs: purple to act, red in the navbar, yellow for Pro, green for checks.

## Colors

A warm paper palette inked in near-black, with the brand's violet, red and yellow each given one clear job.

### Primary
- **Roadmap Violet** (`violet`): the emphasised headline phrase ("Tailored for You."), focus outlines and the selected state on the theme page. It is the voice of the brand in type.
- **Action Purple** (`purple`): the primary button fill. **Purple Hover** (`purple-hover`) and **Purple Pressed** (`purple-pressed`) are its hover and held states. **Action White** (`on-action`): labels on purple and red.

### Secondary
- **Signal Red** (`brand-red`): the navbar's Start button and the roadmap line's start node. Hover deepens to `brand-red-hover`.
- **Checkpoint Yellow** (`brand-yellow`): the Pro plan's button, the roadmap's checkpoint node and the footer's column headings. Hover deepens to `brand-yellow-hover`.
- **Check Green** (`check-green`): the check marks in plan features and under the closing call to action.

### Tertiary
- **Pro Cream** (`pro-cream`): the Pro plan card, warmer than paper so the recommended plan reads first.
- **Logo Yellow** and **Logo Violet** (`logo-yellow`, `logo-violet`): the "S." mark and its dot, in the logo file only.
- **Citrus** (`laptop-citrus`): the laptop's painted aluminium, lit in 3D (its value lives in the laptop scene, not CSS).
- **Section tints** (`tint-violet`, `tint-peach`, `tint-butter`, `tint-mint`, `tint-lilac`, `tint-green`, `tint-orange`, `tint-yellow`): the pastel fills of the How it adapts tiles, the audience cards and the founder cards, taken from skillmantle.com. Copy on a tinted tile is set in Ink, never grey.
- **Icon colours** (`brand-red`, `violet`, `icon-green`, `icon-amber`, `icon-orange`, `icon-teal`): line icons on the adapt tiles, solid icon tiles on the How it works steps, and the three stat figures (violet, green, orange).

### Neutral
- **Cream** (`cream`): page ground, journey stage, navbar.
- **Cream Tint** (`cream-tint`): alternate bands (How it works, Founders, FAQ).
- **Cream Deep** (`cream-deep`): mounts behind screenshots in the reduced-motion journey.
- **Paper** (`paper`): cards, tiles, the free plan, outline buttons, pills, the scroll cue.
- **Ink** (`ink`): headings, every outline, the roadmap line, section rules, the navbar rule.
- **Ink Shadow** (`ink-shadow`): the hard offset shadow under inked objects.
- **Ink Rule** / **Ink Seam** (`ink-rule`, `ink-seam`): hairline row dividers (FAQ) and quiet seams.
- **Slate Text** (`text`): body copy and the hero lead. **Slate Muted** (`muted`): secondary copy. **Slate** (`slate`): the quietest UI greys, such as scrollbar hover.
- **Night** (`night`): the footer ground, with **Night Text** (`night-text`) for links and the wordmark and **Night Muted** (`night-muted`) for its copy.

### Named Rules
**The One Phrase Rule.** Violet emphasises one phrase per headline at most ("Tailored for You.", "SkillMantle", "actually learn", "founders", "AI superpower"), as on skillmantle.com. It is never a fill.

**The Colour Has A Job Rule.** Purple is the primary action, red is the navbar action and the roadmap's start, yellow is Pro and the checkpoint, green is a check. A brand colour never appears as decoration without its job.

## Typography

**Display Font:** Inter (with ui-sans-serif, system-ui, -apple-system, sans-serif)
**Body Font:** Inter

**Character:** One family, split by weight: bold and tightly tracked for anything you should read first, regular and roomy for instruction. It is the voice of skillmantle.com, direct and encouraging.

### Hierarchy
- **Display** (`display`, 700, fluid to 4.6rem, 1.1, -0.035em): the hero headline only, the second line in violet.
- **Headline** (`headline`, 700, fluid to 3rem, 1.1, -0.025em): section titles. Journey captions use `headline-sm`; the closing call to action uses `headline-lg`.
- **Title** (`title`, 700, 1.12rem, -0.01em): card and plan titles. **Row title** (`title-row`, 500): FAQ questions, in Ink.
- **Brand** (`brand`, 600, -0.01em): the wordmark beside the logo.
- **Lead** (`lead-hero`, 500, fluid, 1.7): the hero description. `lead` sets section intros, held to 62ch.
- **Body** (`body`, 400, 1rem, 1.65): reading text, `text-wrap: pretty`; FAQ answers hold to 64ch. Footer links use `body-sm`.
- **Nav** (`nav`, 500, 0.92rem): navbar section links. **Button** (`button`, 600, 0.92rem, sentence case). **Chip** (`chip`, 600, 0.86rem): founder links and pill buttons.
- **Labels** (600, uppercase): `label-head` (footer column heads, 0.08em), `label-cue` (scroll cue, 0.1em). **Step** (`step`, 600, 0.82rem): the hero stop labels.
- **Numeral** (`numeral`, 700, 3.4rem, -0.03em, tabular): plan prices.

### Named Rules
**The Bold Says First Rule.** Headings are bold and sentence case with negative tracking; uppercase is kept for tiny labels only.

**The Reading Stays Plain Rule.** Paragraphs are never bold, tracked or uppercase.

## Layout

A single centred column of full-bleed bands. Content sits in a 1160px container with 32px side padding (22px at 768px and below). Bands pad 144px top and bottom (96px on phones); each opens with a 2px ink rule drawn inside the content width, not edge to edge.

The first band is a pinned 100vh stage inside a tall scroll track. On the first screen it holds only the brand in the navbar (Log In and the Start button fade in once the journey begins), the centred headline and description, the scroll cue, the roadmap line, and the closed laptop peeking over the bottom edge. As the visitor scrolls, the copy fades, the laptop rises and opens, and captions sit in a 380px column on the right. There is deliberately no progress bar or step counter: the journey reads as a page, not a video.

On phones and any portrait screen (max-width 768px or aspect ratio at most 1/1) captions move under the laptop, the roadmap line runs down the right margin 16px in (its stop labels hidden; nodes only) before turning in beneath the copy, the hero copy narrows to leave it room, and the laptop is framed head-on.

Below the stage the sections follow skillmantle.com: How it adapts (five tiles on a three-column grid, the first spanning two), How it works (four numbered steps, two by two), Who it's for (three stat cards above three audience cards), Meet our founders (three cards that turn over), Pricing (two cards at 5fr / 7fr, 1040px max, centred) and the FAQ (4fr / 7fr), then the footer. Section heads are centred (940px max) except the FAQ's. All grids use a 24px gap (28px for founders). At 900px every grid collapses to one column (founders at 420px, centred) and pricing stacks at 560px. Breakpoints: 1080px (nav links hide), 900px, 768px, portrait, 370px (Log In hides). The stacked-layout query is duplicated in the scripts that route the roadmap line and frame the laptop; change all three together.

## Elevation & Depth

Depth comes from ink, not blur. Inked objects (cards, tiles, buttons, pills, the scroll cue) sit on a hard offset shadow in Ink Shadow, the same construction as the logo tile; the page ground itself stays flat. The 3D laptop is the one soft object: a matte painted body under soft studio light, resting on round feet with a blurred contact shadow, on a stage lit by a faint peach pool and a soft vignette.

### Shadow Vocabulary
- **Ink offset** (`box-shadow: 3px 3px 0 #07080B`): every card, tile, button and plan at rest.
- **Ink lift** (`box-shadow: 4px 4px 0 #07080B` with `translate(-1px, -1px)`): a button on hover.
- **Ink press** (`box-shadow: 1px 1px 0 #07080B` with `translate(2px, 2px)`): a button held down.
- **Ink small** (`box-shadow: 2px 2px 0 #07080B`): the scroll cue's mouse, icon tiles, hero stop labels and small pills.

### Named Rules
**The Inked Object Rule.** If it has an ink outline, it sits on the hard offset; if it has none, it casts nothing. Never a soft or coloured glow on an inked object.

## Shapes

Inked, rounded rectangles. Outlines are 2px Ink. Corners step up with size: 12px on buttons, icon tiles and founder photos, 16px on cards and plans, full pills on small buttons, links and badges. Lines are 2px Ink rules between bands and a 3px Ink roadmap line with round caps; the only circles are the roadmap's 8-9px-radius nodes and the stops' numbered discs.

The laptop follows the reference recording: a slim slab with soft, pillowy edges (a generous bevel) and 0.2-unit plan corners, a thin lid, round feet, and a display set in an even black border with rounded corners, no notch, and a slightly deeper chin.

## Components

### Buttons
- **Shape:** 12px corners, 2px Ink outline, 42px minimum height (54px large), sentence-case 0.92rem 600 labels.
- **Primary:** Action Purple with Action White label on the ink offset. Hover: Purple Hover, lifted 1px with the 4px offset. Held: Purple Pressed, pressed 2px in with a 1px offset.
- **Navbar Start:** the same shape in Signal Red; it appears only after the first screen.
- **Pro:** the same shape in Checkpoint Yellow with an Ink label.
- **Outline:** Paper with Ink label, ink outline and offset; it lifts on hover.
- **Ghost:** label only (Log In), Slate Text rising to Ink.
- **Focus:** a solid violet outline offset from the shape.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Paper or a section tint; the Pro plan Pro Cream with a Checkpoint Yellow "Most complete" pill on its top edge.
- **Shadow Strategy:** the ink offset (see Elevation).
- **Border:** 2px Ink.
- **Internal Padding:** tiles 30px 30px 32px; plans 52px 44px 48px.

### Navigation
- A fixed 68px bar on Cream with a 2px Ink rule along its foot. The brand sits left; section links (0.92rem 500, Slate Text) centre, with a 2px Ink underline drawing in on hover. Log In and the red Start button are hidden on the first screen and fade up once the journey begins. Below 1080px the links hide; below 768px the Start button reads "Start free".

### Tiles (How it adapts, How it works, Who it's for)
- Inked cards (2px Ink, 16px corners, the ink offset) filled with a section tint or Paper, 30px padding. Adapt tiles lead with a 26px line icon in its icon colour; How it works steps lead with a 44px solid icon tile (icon colour, Ink outline, 12px corners, small offset) and carry their number, 01 to 04, in the top right corner. Stat cards centre a bold coloured figure over a muted caption.

### Founder Cards
- A tinted card with the founder's photo (2px Ink outline, 12px corners), their name and a "Meet …" pill button. The button turns the card over (0.8s on the expo-out curve) to a Paper back with role in violet, focus, the founder's own words, LinkedIn, GitHub and Portfolio pills and a "Back to photo" button. The hidden face is inert. Under reduced motion the card swaps without turning. Photos are served from skillmantle.com.

### Lists and FAQ
- Feature and checklist items lead with a Check Green tick drawn as a masked SVG stroke. FAQ rows are divided by Ink Rule hairlines; an Ink plus rotates 45 degrees when open.

### Footer
- Night ground with Night Text links and wordmark, Night Muted copy, Checkpoint Yellow uppercase column heads, and a faint light rule above the base line. A "Change theme" link in the Product column opens the theme page.

### The Roadmap Line (signature)
On the first screen a 3px Ink line draws itself in over 1.8s, down the right margin 56px in from the edge, through four nodes: a red start, two Paper stops and a yellow checkpoint. Beside each node an inked pill label names one step of using SkillMantle (Set your starting point, Get your roadmap, Learn and practise, Adapts as you go), its number in a small disc coloured like the node. The labels arrive one by one as the line draws past, and each is a link that scrolls the journey to that part of the app. Labels appear only where they clear the headline and description; on phones and narrow windows the nodes stand alone.

Below the last stop the line turns in beneath the description and drops vertically into the top of the scroll cue's mouse, a 26 x 40px Paper pill with an Ink outline and small offset whose wheel dot rolls down on a loop. Below the cue it continues as a dashed line whose dashes keep travelling downward, ending behind the peeking laptop. The whole group fades with the hero copy. Under reduced motion it appears fully drawn and still.

### The Laptop
The closed laptop waits low on the first screen with its lid and logo facing the visitor, cut by the bottom edge and floating gently; it rises and opens as the journey begins. Its body is matte Citrus with Ink keys; screens play inside the even black border, and cut-out cards from the screenshots lift off the display at key beats.

## Do's and Don'ts

### Do:
- **Do** outline inked objects in 2px Ink and set them on the 3px hard offset (`3px 3px 0 #07080B`).
- **Do** keep the ground Cream (#F6F3EC) and let cards read as Paper on it.
- **Do** set headings bold with negative tracking, and put at most one phrase per headline in Roadmap Violet.
- **Do** give each brand colour its job: purple to act, red for the navbar Start and the roadmap start, yellow for Pro and the checkpoint, green for checks.
- **Do** lead the first screen down: the roadmap line, its four stops, the travelling dashes and the peeking laptop all point below the fold.
- **Do** animate on the expo-out curve (cubic-bezier(0.16, 1, 0.3, 1)) and keep the reduced-motion path, where the journey becomes a stacked list and every loop stops.

### Don't:
- **Don't** show Log In or the Start button on the first screen; the hero carries only the headline and description.
- **Don't** use soft, blurred or coloured shadows on inked objects, or put the offset on something without an outline.
- **Don't** set headings in uppercase or light weights; uppercase is for tiny labels only.
- **Don't** fill panels or text with violet, or use red, yellow or green without their job.
- **Don't** give the laptop a notch, glossy reflections or bright edge highlights; it stays matte and soft-edged.
- **Don't** add a progress bar, step counter or scrubber to the journey; it should read as a website, not a video.
- **Don't** bounce, overshoot or spring any motion.
