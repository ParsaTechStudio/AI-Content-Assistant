# Architecture notes

A short internal-facing companion to the README, for anyone extending PT-002.

## Why no framework?

This project is intentionally framework-free. The scope (a landing page and a
5-view dashboard) doesn't need client-side routing or a component runtime to
stay readable, and shipping plain HTML/CSS/JS means the project runs by
opening a file — no `npm install`, no build step, no version drift. If the
tool surface grows significantly (many more views, shared component state
across pages, server-rendered data), that's the point to reach for a
framework — see [`aiService.js`](../assets/js/services/aiService.js) for the
seam where a backend/framework migration would start.

## The one seam: `aiService.js`

Every generator panel calls `generate(tool, input)` and never imports a
template module directly. That's deliberate: it means the entire "model" can
be swapped — local templates today, a real LLM behind a backend proxy
tomorrow — without touching `dashboard.js`, the forms, or the streaming
renderer. See the comment block at the top of `aiService.js` for the exact
swap-in shape.

## Data flow (dashboard)

```
form submit
  → gather input (segmented/toggle helpers read custom controls)
  → generate(tool, input)          [services/aiService.js]
      → runLocalEngine(tool, input) → generators/*.js
      → returns { title?, subject?, blocks, hashtags?, meta }
  → buildBlocksDom(container, result)   [dashboard.js]
  → typeBlocks(streamQueue)             [utils/typewriter.js]
  → recordGeneration(...)               [session stats + activity feed]
```

Every generator returns the same `blocks` shape (`heading` / `paragraph` /
`list` items), so the renderer, the streaming effect, the copy-to-clipboard
plain-text serializer, and the word-count/read-time calculations are all
written once and shared by all four tools.

## CSS layering

```
variables.css   → design tokens only, no selectors beyond :root
base.css        → reset + bare element defaults + a few global utilities
components.css  → reusable pieces used by both index.html and dashboard.html
landing.css     → landing-page-only layout
dashboard.css   → dashboard-only layout
```

Page-specific stylesheets should not redefine component-level classes
(`.btn`, `.card`, `.badge`, …) — extend with a modifier class instead, to
avoid selector-specificity fights between `components.css` and the
page-specific sheets.

## Known simplifications (by design, for a portfolio scope)

- No persistence: session stats and activity reset on reload. Wiring them to
  `localStorage` or a backend is a natural next step but was left out to keep
  this a zero-dependency static site.
- No client-side router library: view switching is a manual `data-view`
  toggle plus `location.hash`, which is enough for five fixed views.
- No test suite: the project was validated with a headless-browser QA pass
  (layout overflow checks across breakpoints, full view-switching and
  generate/copy/regenerate flows, contrast ratio checks) rather than an
  automated test file, since there's no build pipeline to run one in.
