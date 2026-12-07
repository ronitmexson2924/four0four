---
name: SkillMantle
description: One piece of matte black silk, stitched with graphite channels, with one gold cord drawn through it.
colors:
  silk: "#0B0B0D"
  silk-raised: "#111114"
  silk-deep: "#08080A"
  graphite: "#2B2E33"
  seam: "rgba(122, 128, 140, 0.38)"
  seam-soft: "rgba(122, 128, 140, 0.22)"
  slate: "#4A515B"
  gold: "#D4AF37"
  gold-light: "#E9CF7A"
  gold-deep: "#9C7C1E"
  ivory: "#EDE8DC"
  text: "#C4C2BB"
  muted: "#90949C"
  purple: "#6E5BF0"
  purple-hover: "#7F6EF5"
  purple-deep: "#5A42DC"
  logo-yellow: "#FDF403"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.7rem, 4.1vw, 3.9rem)"
    fontWeight: 300
    lineHeight: 1.2
    letterSpacing: "0.18em"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.55rem, 2.7vw, 2.35rem)"
    fontWeight: 300
    lineHeight: 1.16
    letterSpacing: "0.16em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.18em"
  button:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "0.74rem"
    fontWeight: 600
    letterSpacing: "0.16em"
  numeral:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 300
    letterSpacing: "0.01em"
    fontFeature: "tnum"
rounded:
  stitch: "2px"
  barrel: "3px"
  barrel-lg: "4px"
  stop: "50%"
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
    textColor: "#FFFFFF"
    typography: "{typography.button}"
    rounded: "{rounded.stitch}"
    padding: "11px 52px 11px 20px"
    height: "42px"
  button-primary-hover:
    backgroundColor: "{colors.purple-deep}"
  button-primary-large:
    padding: "16px 52px 16px 30px"
    height: "54px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ivory}"
    typography: "{typography.button}"
    rounded: "{rounded.stitch}"
    padding: "11px 20px"
    height: "42px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    padding: "11px 20px"
  button-ghost-hover:
    textColor: "{colors.ivory}"
  chip-language:
    backgroundColor: "transparent"
    textColor: "{colors.ivory}"
    typography: "{typography.label}"
    rounded: "{rounded.stitch}"
    padding: "11px 16px"
  card-stitched:
    backgroundColor: "{colors.silk-raised}"
    textColor: "{colors.text}"
    padding: "34px 36px 40px"
  nav-link:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    padding: "10px 14px"
  nav-link-hover:
    textColor: "{colors.ivory}"
---

# Design System: SkillMantle

## Overview

**Creative North Star: "The Drawcord Cape"**

The page is one continuous piece of matte black silk. Graphite channels are stitched into it as every divider and frame, and a single gold drawcord runs its full length: it hangs from the primary button, drapes down to the scroll cue, tracks the journey down the left edge, strings the audience cards, threads the curriculum, crosses the pricing cloth and drops into the closing call to action. A course is a flat cloth; the cord is what gathers it into the shape of the learner. Every surface is part of the same garment, so nothing floats as a card on a white page.

The mood is tailored, quiet and dark. Display type is light Inter, uppercase, set wide like a label sewn into a collar; body text is plain Inter on silk. Density is low: generous section padding (144px), wide gutters (64-72px), one idea per band. Motion is a slow pull and settle on an expo-out curve; nothing bounces. Depth comes from cloth and light (a faint woven sheen, a soft pool under the laptop, gold rim light on its edges), not from stacked shadows.

Two hues do work outside the cloth. Purple is the action and nothing else. SkillMantle yellow lives only in the logo mark.

**Key Characteristics:**
- Matte black silk ground with a faint diagonal woven sheen, never flat CSS black alone on large bands.
- Dashed graphite seams as every divider and inset frame stitch.
- One gold drawcord: a two-strand braid tile, ending in banded barrel stoppers.
- Light, wide-tracked uppercase Inter for display; regular Inter for reading.
- Purple reserved for the primary action; yellow reserved for the logo.
- Slow expo-out pull-and-settle motion; a full static fallback under reduced motion.

## Colors

A near-black cloth palette with one metal (gold), one action hue (purple), and warm ivory type.

### Primary
- **Drawcord Gold** (`gold`): the cord, its stops and toggles, check and plus marks, focus outlines, text selection, caret, the nav underline, and the one emphasised hero headline line. It is the thread and the hardware of the garment.
- **Cord Shadow Gold** (`gold-deep`): the base strand of the braided cord tile and the hero rope's base stroke; never used as a fill on its own.
- **Polished Gold** (`gold-light`): the rim of the added roadmap stop and footer link hover; the highlight state of gold.

### Secondary
- **Action Purple** (`purple`): primary button fill and the faint wash at the top of the Pro plan. Brand-bound.
- **Pressed Purple** (`purple-deep`): primary hover. **Lifted Purple** (`purple-hover`): the primary button's 1px border.

### Tertiary
- **Mantle Yellow** (`logo-yellow`): the "S." mark in the logo file only. No CSS surface uses it.

### Neutral
- **Silk Black** (`silk`): page ground, journey stage, closing band.
- **Raised Silk** (`silk-raised`): tinted sections, audience cards, pricing cloth.
- **Deep Silk** (`silk-deep`): footer and the mount behind product screenshots.
- **Channel Graphite** (`graphite`): 1px frame edges, chip borders, scrollbar thumb.
- **Seam** / **Soft Seam** (`seam`, `seam-soft`): dashed stitch lines and inset stitches inside frames.
- **Gather Slate** (`slate`): unpassed journey stop rings and scrollbar hover.
- **Ivory** (`ivory`): headings, strong labels, prices, link hover.
- **Linen** (`text`): body copy.
- **Ash** (`muted`): secondary labels, nav links at rest, footer copy, scroll cue.

### Named Rules
**The One Cord Rule.** Gold is the cord and what the cord touches: lines, stops, toggles, marks and focus. It is never a background fill for panels or buttons, and only one headline line per page is set in gold.

**The Purple Means Go Rule.** Purple appears only on the primary action (and the Pro plan's wash, which is that action's home). If it is not something to click to start, it is not purple.

**The Logo Owns Yellow Rule.** Mantle Yellow never leaves the logo mark.

## Typography

**Display Font:** Inter (with ui-sans-serif, system-ui, -apple-system, sans-serif)
**Body Font:** Inter
**Label Font:** Inter, uppercase and tracked

**Character:** One family carries the whole voice, split by weight and tracking: weight 300 with wide uppercase tracking reads as a tailored garment label; weight 400 at 1.65 line-height reads as plain, friendly instruction.

### Hierarchy
- **Display** (300, clamp(1.7rem, 4.1vw, 3.9rem), 1.2, 0.18em, uppercase): the hero headline only. A negative right margin equal to the tracking keeps centred lines optically centred.
- **Headline** (300, clamp(1.55rem, 2.7vw, 2.35rem), 1.16, 0.16em, uppercase): section titles. Journey captions use a smaller step (clamp(1.3rem, 1.8vw, 1.75rem), 0.14em); the closing call to action a larger one (clamp(1.8rem, 3.8vw, 3.3rem)).
- **Title** (500, 0.95rem, 1.4, 0.14em, uppercase): card and plan titles.
- **Body** (400, 1rem, 1.65): reading text, `text-wrap: pretty`. Section leads step up to 1.06rem and hold to 62ch; FAQ answers 64ch.
- **Label** (500, 0.6-0.72rem, 0.18-0.32em, uppercase): nav links, chips, price units, checklist, scroll cue, footer column heads. The smaller the label, the wider the tracking.
- **Button** (600, 0.74rem, 0.16em, uppercase; 0.8rem in the large size).
- **Numeral** (300, 3.4rem, 0.01em, tabular figures): plan prices; the journey step count also uses tabular figures.

### Named Rules
**The Sewn Label Rule.** Every heading is uppercase, light or medium weight, and tracked at least 0.14em. Display never goes bold; emphasis comes from gold, not weight.

**The Reading Stays Plain Rule.** Paragraph text is never uppercase or tracked; tailoring belongs to headings and labels.

## Layout

A single centred column of full-bleed bands. Content sits in a 1160px container with 32px side padding (22px at 768px and below). Sections pad 144px top and bottom (96px on phones) and each opens with a 1px stitched seam across its full width. Section heads hold to 720px and sit 64px above their content.

The first band is a pinned 100vh stage inside a tall scroll track: the 3D laptop and silk canvas fill it, the hero copy is centred over it, journey captions sit in a 380px column on the right, and the progress cord runs down the left edge at 54vh. On phones and any portrait screen (max-width 768px or aspect ratio at most 1/1) the caption moves under the laptop and the cord turns horizontal across the foot of the stage.

Below the stage, grids are asymmetric and few: audience cards in three columns with a 64px gap, hung at staggered drops (0, 56px, 112px) from one horizontal cord; curriculum at 5fr / 6fr; FAQ at 4fr / 7fr; pricing as one two-plan panel at 980px max. At 900px every grid collapses to one column and the audience cord turns vertical down the left, each card tied to it by a short horizontal thread. Breakpoints: 1080px (nav links hide), 900px, 768px, portrait, 370px (ghost login hides).

## Elevation & Depth

The cloth is flat. Frames are told apart by tone (silk, raised silk, deep silk) and by stitched edges, not by shadow. Depth is reserved for physical objects sitting on or hanging from the cloth: the laptop (a soft key-light shadow on the stage, gold rim light from behind), the barrel stoppers, and the mounted product screenshot. Light on the stage comes from a slow woven sheen, a warm pool where the laptop rests, and a vignette.

### Shadow Vocabulary
- **Barrel drop** (`box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5)`): the small stopper on a button's cord.
- **Toggle drop** (`box-shadow: 0 2px 6px rgba(0, 0, 0, 0.6)`): the journey cord's toggle.
- **Mount drop** (`box-shadow: 0 50px 90px -40px rgba(0, 0, 0, 0.95)`): a screenshot mounted on deep silk; long, soft, mostly below.
- **Tab drop** (`box-shadow: 0 12px 24px -14px rgba(0, 0, 0, 0.9)`): the primary button only, which carries the cord toggle and sits on the cloth like a sewn-on tab.

### Named Rules
**The Objects Cast, Cloth Doesn't Rule.** A panel, card, chip or section never carries a shadow. Only hardware (barrels, toggles, the primary button that carries one), the laptop and a mounted screenshot cast one, and always soft and downward; never a hard offset.

## Shapes

Hairline rectangles. Frames are a 1px graphite edge with a dashed seam sewn just inside it (inset 8px on cards and panels, 5-7px on chips, buttons and mounts). Corners are nearly square: 2px on buttons, chips and focus outlines, 0 on cards and panels. The only rounded forms are the hardware: barrel stoppers at 3-4px radius with a dark stitched band near each end, and the journey stops as 7px circles. Lines are either a dashed seam (1px, 6px on / 6px off) or the 3px braided gold cord; there are no solid hairline rules.

## Components

### Buttons
- **Shape:** near-square (2px), 42px minimum height; large size 54px.
- **Primary:** Action Purple fill, white uppercase label, 1px Lifted Purple border, extra right padding (52px) that holds the cord toggle: a 26px braided gold cord ending in a banded barrel. On hover the fill deepens to Pressed Purple and the barrel slides 4px outward on the expo-out curve, as if pulled.
- **Outline:** transparent, ivory label, 1px gold edge at 45% with a dashed gold stitch inset 5px; hover brings the edge to full gold and a 6% gold wash.
- **Ghost:** label only in Linen, rising to Ivory on hover. Used for Log In.
- **Focus:** 1px solid gold outline, offset 4px.

### Chips
- **Style:** language chips are transparent with a graphite edge, a dashed soft seam inset 5px, 2px corners, ivory uppercase label (0.7rem, 0.18em).
- **State:** static; no selected state exists.

### Cards / Containers
- **Corner Style:** square.
- **Background:** Raised Silk; the screenshot mount uses Deep Silk with 14px padding.
- **Shadow Strategy:** none (see Elevation), except the screenshot mount.
- **Border:** 1px graphite with a dashed soft seam inset 8px.
- **Internal Padding:** 34-40px; plans 52px 44px 48px. Every audience card hangs from the cord by a dashed thread and a barrel.

### Navigation
- Fixed 68px bar, transparent over the stage; once scrolled it takes 95% silk and a stitched seam along its foot. Links are 0.7rem uppercase Ash at 0.2em tracking; on hover they turn Ivory and a 1px gold underline draws in from the left. Below 1080px the links hide; below 768px the primary button shortens to "Start free" and its cord to 16px.

### Lists and FAQ
- Feature and checklist items lead with a gold check drawn as a masked SVG stroke. FAQ rows are divided by stitched seams; a gold plus rotates 45 degrees when open.

### The Drawcord (signature)
The braided gold cord (a 3px repeating two-strand tile, horizontal and vertical variants) with banded barrel stoppers. On the journey stage it runs down a dashed channel with one stop per beat: stops are hollow slate rings until passed (then solid gold), the current one ringed in gold, and the toggle rides the scroll position. When the roadmap adapts, an extra gold stop scales in between the last two, labelled "added". Elsewhere the same cord strings content together; it never appears as decoration detached from something it holds.

## Do's and Don'ts

### Do:
- **Do** frame with a 1px graphite edge plus a dashed seam inset 5-8px; that pairing is the stitch.
- **Do** divide bands and rows with the dashed seam (1px, 6px on / 6px off at 42% opacity), never a solid rule.
- **Do** let the gold cord physically connect things (cards, tracks, plans, the call to action) and end it in a barrel stopper.
- **Do** animate with the expo-out curve (cubic-bezier(0.16, 1, 0.3, 1)) at 0.45-0.9s for pulls and reveals, 0.25s for color.
- **Do** keep the reduced-motion path: the journey becomes a stacked list of captions with mounted screenshots, and every pull or cue animation stops.
- **Do** keep Inter for every role and track uppercase headings at 0.14em or wider.

### Don't:
- **Don't** fill panels or buttons with gold, or set more than one headline line in gold.
- **Don't** use purple for anything that is not the primary action.
- **Don't** use Mantle Yellow outside the logo mark.
- **Don't** put shadows on cards, panels, chips or sections; only hardware, the primary button, the laptop and a mounted screenshot cast them, softly and downward.
- **Don't** round frames beyond 2px; softness belongs to the barrels alone.
- **Don't** bounce, overshoot or spring any motion.
- **Don't** set display type bold; weight 300 with wide tracking is the voice.
