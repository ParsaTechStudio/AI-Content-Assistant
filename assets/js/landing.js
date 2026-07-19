/**
 * landing.js
 * Drives every interactive piece of index.html: the mobile nav toggle,
 * scroll-triggered reveals, the feature grid (rendered from toolsData.js),
 * and the hero terminal, which calls the *real* aiService used by the
 * dashboard so the "live preview" is not a canned fake.
 */

import { TOOLS } from "./data/toolsData.js";
import { iconSvg } from "./data/icons.js";
import { generate } from "./services/aiService.js";
import { typeText } from "./utils/typewriter.js";

/* ---------------------------------------------------------------------- */
/* Mobile nav                                                              */
/* ---------------------------------------------------------------------- */

const navToggle = document.getElementById("nav-toggle");
const mobileNav = document.getElementById("mobile-nav");

navToggle?.addEventListener("click", () => {
  const isOpen = !mobileNav.hidden;
  mobileNav.hidden = isOpen;
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navToggle.innerHTML = isOpen
    ? `<svg class="icon" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`
    : `<svg class="icon" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>`;
});

// Close the mobile panel after tapping any link inside it.
mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
  });
});

/* ---------------------------------------------------------------------- */
/* Feature grid — rendered from the shared TOOLS data source               */
/* ---------------------------------------------------------------------- */

const toolGrid = document.getElementById("tool-grid");
if (toolGrid) {
  toolGrid.innerHTML = TOOLS.map(
    (tool, i) => `
    <article class="tool-card card card--interactive reveal" style="transition-delay:${i * 70}ms">
      <div class="tool-card__icon">${iconSvg(tool.icon)}</div>
      <h3>${tool.name}</h3>
      <p>${tool.description}</p>
      <a class="tool-card__link" href="dashboard.html#${tool.view}">
        Try it in the dashboard
        ${iconSvg("arrow-right")}
      </a>
    </article>
  `
  ).join("");
}

/* ---------------------------------------------------------------------- */
/* Scroll reveal                                                           */
/* ---------------------------------------------------------------------- */

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

// Query fresh after the feature grid has been injected above.
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------------------------------------------------------------------- */
/* Hero terminal — cycles real generations through the aiService           */
/* ---------------------------------------------------------------------- */

const DEMO_RUNS = [
  { tool: "blog", label: "generate blog-post", input: { topic: "remote team culture", tone: "professional", length: "short", keywords: [] } },
  { tool: "caption", label: "generate caption --platform instagram", input: { topic: "our new product launch", tone: "persuasive", platform: "instagram", includeHashtags: true, includeEmojis: true } },
  { tool: "product", label: "generate product-description", input: { name: "Aurora Desk Lamp", features: "adjustable warmth, touch dimmer, USB-C charging", tone: "professional", length: "short" } },
  { tool: "email", label: "generate email --purpose follow-up", input: { purpose: "follow-up", recipient: "Jordan", context: "our proposal", tone: "professional", points: "" } },
];

const termToolLabel = document.getElementById("term-tool-label");
const termTopic = document.getElementById("term-topic");
const termOutput = document.getElementById("term-output");
const termTopicCursor = document.getElementById("term-topic-cursor");

function blocksToPlainText(result) {
  const first = result.blocks.find((b) => b.type === "paragraph");
  return first ? first.text : (result.blocks[0]?.items || []).join(" ");
}

function topicLabelFor(run) {
  return run.input.topic || run.input.name || run.input.context || run.input.recipient || "";
}

async function runTerminalLoop() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for (let i = 0; ; i += 1) {
    const run = DEMO_RUNS[i % DEMO_RUNS.length];
    termToolLabel.textContent = run.label;
    termTopic.textContent = "";
    termOutput.textContent = "";

    // eslint-disable-next-line no-await-in-loop
    await typeText(termTopic, topicLabelFor(run), { charsPerSecond: 26 });
    if (termTopicCursor) termTopicCursor.style.display = "none";

    // eslint-disable-next-line no-await-in-loop
    const result = await generate(run.tool, run.input);
    const outputText = blocksToPlainText(result);

    // eslint-disable-next-line no-await-in-loop
    await typeText(termOutput, outputText, { charsPerSecond: 55 });

    if (reducedMotion) break; // show exactly one example, no infinite motion
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, 2400));
    if (termTopicCursor) termTopicCursor.style.display = "inline-block";
  }
}

runTerminalLoop();
