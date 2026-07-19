<div align="center">

# PT-002 — AI Content Assistant

**ParsaTech** · *Code • AI • Digital Solutions*

A dark-themed, blue-accented SaaS dashboard that demonstrates an AI-powered content
creation assistant — blog posts, social captions, product descriptions and emails,
generated from a clean, responsive UI.

[Live demo notes](#-installation--running-locally) · [Features](#-features) · [Project structure](#-project-structure) · [Customization](#-connecting-a-real-ai-model)

</div>

---

## 📸 Preview

| Landing page | Dashboard |
|---|---|
| ![Landing hero](docs/screenshots/landing-hero.png) | ![Dashboard overview](docs/screenshots/dashboard-overview.png) |

| Blog post generator | Mobile dashboard |
|---|---|
| ![Blog generator result](docs/screenshots/dashboard-blog-generator.png) | ![Mobile dashboard](docs/screenshots/dashboard-mobile.png) |

---

## 🧭 About

**PT-002** is a portfolio build from **ParsaTech Labs** showing what an applied AI
product looks like end-to-end: marketing site, authenticated-feeling dashboard,
and four purpose-built generation tools — not just a single prompt box restyled
four times.

It ships as a **static, zero-backend site**. There's no build step and no API
key required to run it: every tool works out of the box using a local
template-composition engine (see [Connecting a real AI model](#-connecting-a-real-ai-model)
for how to swap in a live LLM).

## ✨ Features

**Landing page**
- Dark, blue-accented SaaS design with a live hero terminal that streams real
  sample generations from the same engine that powers the dashboard
- Scroll-triggered reveals, hover micro-interactions, fully responsive nav
- Feature grid, 3-step process explainer, and a CTA band

**Dashboard**
- Sidebar navigation with hash-based routing (`dashboard.html#blog`, `#caption`, etc.)
- Collapsible mobile sidebar with a scrim overlay
- Session stats (generations, words written, average generation time)
- Recent-activity feed populated as you use the tools

**Content tools**
| Tool | What it does |
|---|---|
| 📝 Blog Post Generator | Topic + tone + audience + keywords → a structured post with headings and a conclusion |
| #️⃣ Social Caption Generator | Platform-aware captions (Instagram / X / LinkedIn / Facebook) with optional hashtags & emoji |
| 🏷️ Product Description Generator | Feature list → persuasive, on-brand product copy with a bullet feature list |
| ✉️ Email Writing Assistant | Purpose (follow-up, cold outreach, thank-you, meeting request, newsletter) → subject line + full draft |

**UX details**
- Token-by-token streaming render (not just a spinner-then-dump) via a
  time-based typewriter effect, with `prefers-reduced-motion` respected
- Copy-to-clipboard and regenerate on every result
- Accessible color system — body text is checked against WCAG AA contrast
- No external JS dependencies: hand-rolled icon set, no icon font/CDN required

## 🛠 Tech stack

Plain **HTML5, CSS3 and vanilla JavaScript (ES modules)** — deliberately no
framework or build tool, so the project runs by opening a file or serving a
static directory, and stays easy to read end-to-end.

- No bundler, no `node_modules` required to run
- CSS is organized as design tokens → base → components → page-specific
- JS is organized as data → utils → services → generators → page controllers

## 📦 Installation & running locally

Clone the repository, then serve it as a static site (opening `index.html`
directly also works for quick viewing, but a local server avoids some browser
restrictions on ES module imports over `file://`):

```bash
git clone https://github.com/your-username/pt-002-ai-content-assistant.git
cd pt-002-ai-content-assistant

# Any static server works. For example, with Node:
npx serve .

# ...or with Python:
python3 -m http.server 5500
```

Then open:
- `http://localhost:<port>/index.html` — landing page
- `http://localhost:<port>/dashboard.html` — dashboard

No environment variables, API keys or build step are required.

## 🗂 Project structure

```
pt-002-ai-content-assistant/
├── index.html                  # Landing page
├── dashboard.html               # Dashboard app shell (all 5 views)
├── assets/
│   ├── css/
│   │   ├── variables.css        # Design tokens (color, type, spacing, motion)
│   │   ├── base.css             # Reset + global element defaults
│   │   ├── components.css       # Shared components (buttons, cards, forms…)
│   │   ├── landing.css          # Landing-page-only layout
│   │   └── dashboard.css        # Dashboard-only layout
│   ├── js/
│   │   ├── landing.js           # Landing page interactivity
│   │   ├── dashboard.js         # Dashboard routing + form handling
│   │   ├── services/
│   │   │   └── aiService.js     # Single seam between UI and "the model"
│   │   ├── generators/
│   │   │   ├── blogGenerator.js
│   │   │   ├── captionGenerator.js
│   │   │   ├── productGenerator.js
│   │   │   └── emailGenerator.js
│   │   ├── data/
│   │   │   ├── toolsData.js     # Shared tool metadata (landing + dashboard)
│   │   │   └── icons.js         # Hand-rolled inline SVG icon set
│   │   └── utils/
│   │       ├── textHelpers.js
│   │       ├── typewriter.js    # Streaming/reveal text effect
│   │       └── clipboard.js     # Copy-to-clipboard + toast
│   └── images/
│       └── favicon.svg
├── docs/
│   ├── screenshots/
│   └── ARCHITECTURE.md
├── LICENSE
├── .gitignore
└── README.md
```

## 🔌 Connecting a real AI model

Everything the UI needs flows through one function:
[`assets/js/services/aiService.js`](assets/js/services/aiService.js).

Right now `generate()` resolves locally using the template modules in
`assets/js/generators/`. To connect a real model:

1. Stand up a small backend proxy (Node/Express, a Vercel/Cloudflare
   function, etc.) that holds your provider's API key **server-side**.
2. In `aiService.js`, replace the body of `generate()` with a `fetch()` call
   to your proxy, returning the same shape the UI already expects:
   `{ title?, subject?, blocks, hashtags?, meta }`.

Never call a paid LLM API directly from client-side code with an embedded
key — it will be visible to anyone who opens devtools. See the comments at
the top of `aiService.js` for a concrete example.

## ♿ Accessibility

- Visible keyboard focus states throughout (`:focus-visible`)
- `prefers-reduced-motion` disables scroll reveals, the typewriter effect and
  the hero terminal loop
- Body text colors are checked against WCAG AA contrast ratios against every
  background they appear on

## 📄 License

Released under the [MIT License](LICENSE) — see the file for details.

---

<div align="center">

**ParsaTech** · Code • AI • Digital Solutions
PT-002 · Build 2026.07 · Portfolio & demonstration project

</div>
