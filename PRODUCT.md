# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: college students and fresh graduates in India learning to code and preparing for placements and technical interviews. They arrive unsure where to start or what to do next, often juggling college, and price-sensitive (plans are in ₹).

Secondary (served by the same product, not the lead audience): career switchers, interview preppers, and self-taught learners.

## Product Purpose

SkillMantle builds each learner a personalised, week-by-week coding roadmap in one language (Python, Java, C++ or JavaScript) and keeps adjusting it as they learn. Success: a learner always knows what to do next and keeps moving through basics → OOP → data structures & algorithms until they are interview-ready.

## Positioning

The roadmap is dynamic: a short assessment places the learner, and when they rate a task as hard, fail its tests, or open hints, the roadmap inserts a short task on the idea underneath before they move on. A fixed course or problem list cannot truthfully claim this.

## Operating Context

Flow a visitor will meet: sign up → set goal, language and weekly schedule → short placement assessment → roadmap is built → weekly dashboard → lessons (many with interactive visualisers) → practice in an in-browser editor against hidden tests → AI tutor (Pro) → roadmap adapts. Community forum with upvotes and comments.

## Capabilities and Constraints

- Languages: Python, Java, C++, JavaScript. (skillmantle.com still says "TypeScript"; that is outdated. Never use it.)
- Tracks: Programming basics, Object-oriented programming, Data structures & algorithms.
- 400+ practice problems; quizzes; interactive visualisers in many lessons.
- Plans: Free ₹0 and Pro ₹149 (Pro adds the AI tutor). Copy and pricing on the current page are confirmed and kept.
- Landing page is a Vite + three.js + GSAP ScrollTrigger + Lenis static site.

## Brand Commitments

- Name SkillMantle; yellow "S." logo mark; purple accent (#5A42DC, buttons #6E5BF0); Inter typeface. (User-confirmed binding, 2026-12-08.)
- The scroll-driven 3D laptop that opens and walks through onboarding is kept.
- Use only real skillmantle.com copy; do not invent product claims.

## Evidence on Hand

- Real app screenshots of every onboarding/learning step: `public/screens/beat-*.jpg`, `public/screens/step-*.jpg`. They may be restaged (cropped, framed, lit) but the app UI itself is not redesigned.
- Logo: `public/logo.svg`.
- No testimonials, user counts, logos of colleges/companies, or outcome statistics exist. Do not fabricate any.

## Product Principles

1. Always show the next step: clarity of "what to do now" beats breadth of content.
2. Prove adaptation by showing it happen, not by saying "AI-powered".
3. Respect the learner's budget and time; nothing feels premium-gated or intimidating.
4. Honest about scope: four languages, three tracks, one roadmap.

## Accessibility & Inclusion

Many visitors are on mid-range Android phones and patchy connections: the page must work on small screens, respect reduced motion (static fallback exists), and keep the 3D as a progressive enhancement.
