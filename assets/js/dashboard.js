/**
 * dashboard.js
 * Wires up the whole PT-002 dashboard: view routing (sidebar + hash-based),
 * mobile sidebar, custom form controls (segmented/toggle), and the
 * generate -> stream -> render -> copy/regenerate loop for all four tools.
 */

import { generate } from "./services/aiService.js";
import { typeBlocks } from "./utils/typewriter.js";
import { copyToClipboard } from "./utils/clipboard.js";
import { splitList, countWords } from "./utils/textHelpers.js";
import { iconSvg } from "./data/icons.js";

/* ---------------------------------------------------------------------- */
/* View routing                                                            */
/* ---------------------------------------------------------------------- */

const VIEW_META = {
  overview: { title: "Overview", subtitle: "PT-002 / AI Content Assistant" },
  blog: { title: "Blog Post Generator", subtitle: "PT-002 / Content Tools" },
  caption: { title: "Social Captions", subtitle: "PT-002 / Content Tools" },
  product: { title: "Product Descriptions", subtitle: "PT-002 / Content Tools" },
  email: { title: "Email Assistant", subtitle: "PT-002 / Content Tools" },
};

const navItems = document.querySelectorAll(".nav-item[data-view]");
const views = document.querySelectorAll(".view[data-view]");
const viewTitleEl = document.getElementById("view-title");
const viewSubtitleEl = document.getElementById("view-subtitle");
const sidebar = document.getElementById("sidebar");
const sidebarScrim = document.getElementById("sidebar-scrim");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");

function closeMobileSidebar() {
  sidebar.classList.remove("is-open");
  sidebarScrim.classList.remove("is-visible");
}

function setView(viewId) {
  const resolved = VIEW_META[viewId] ? viewId : "overview";
  navItems.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.view === resolved));
  views.forEach((v) => v.classList.toggle("is-active", v.dataset.view === resolved));
  viewTitleEl.textContent = VIEW_META[resolved].title;
  viewSubtitleEl.textContent = VIEW_META[resolved].subtitle;
  document.title = `${VIEW_META[resolved].title} · ParsaTech PT-002`;
  closeMobileSidebar();
  const hash = resolved === "overview" ? " " : resolved;
  history.replaceState(null, "", `#${hash.trim()}`);
  window.scrollTo({ top: 0 });
}

navItems.forEach((btn) => btn.addEventListener("click", () => setView(btn.dataset.view)));
document.querySelectorAll("[data-goto]").forEach((btn) => btn.addEventListener("click", () => setView(btn.dataset.goto)));
window.addEventListener("hashchange", () => setView(location.hash.replace("#", "")));
mobileMenuBtn?.addEventListener("click", () => {
  sidebar.classList.add("is-open");
  sidebarScrim.classList.add("is-visible");
});
sidebarScrim?.addEventListener("click", closeMobileSidebar);

setView(location.hash.replace("#", "") || "overview");

/* ---------------------------------------------------------------------- */
/* Custom form controls: segmented buttons + toggles                       */
/* ---------------------------------------------------------------------- */

document.querySelectorAll(".segmented").forEach((group) => {
  group.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    group.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
  });
});

document.querySelectorAll(".toggle").forEach((toggle) => {
  toggle.addEventListener("click", () => toggle.classList.toggle("is-on"));
});

function getSegmentedValue(form, field, fallback) {
  const active = form.querySelector(`.segmented[data-field="${field}"] button.is-active`);
  return active ? active.dataset.value : fallback;
}

function getToggleValue(form, field) {
  const toggle = form.querySelector(`.toggle[data-field="${field}"]`);
  return toggle ? toggle.classList.contains("is-on") : false;
}

/* ---------------------------------------------------------------------- */
/* Session stats                                                           */
/* ---------------------------------------------------------------------- */

const stats = { generations: 0, words: 0, totalMs: 0 };
const statGenerationsEl = document.getElementById("stat-generations");
const statWordsEl = document.getElementById("stat-words");
const statTimeEl = document.getElementById("stat-time");
const usageCountEl = document.getElementById("usage-count");
const activityListEl = document.getElementById("activity-list");

const TOOL_LABELS = {
  blog: "Blog post",
  caption: "Social caption",
  product: "Product description",
  email: "Email draft",
};
const TOOL_ICONS = { blog: "file-text", caption: "hash", product: "tag", email: "mail" };

function recordGeneration(toolId, wordCount, elapsedMs, headline) {
  stats.generations += 1;
  stats.words += wordCount;
  stats.totalMs += elapsedMs;

  statGenerationsEl.textContent = String(stats.generations);
  statWordsEl.textContent = stats.words.toLocaleString();
  statTimeEl.textContent = `${(stats.totalMs / stats.generations / 1000).toFixed(1)}s`;
  usageCountEl.textContent = `${stats.generations} / ∞`;

  if (activityListEl.querySelector(".output-empty")) {
    activityListEl.innerHTML = "";
  }
  const row = document.createElement("div");
  row.className = "activity-row";
  row.innerHTML = `
    <div class="activity-row__icon">${iconSvg(TOOL_ICONS[toolId])}</div>
    <div class="activity-row__body">
      <strong>${escapeHtml(headline || TOOL_LABELS[toolId])}</strong>
      <span>${TOOL_LABELS[toolId]} · ${wordCount} words</span>
    </div>
    <div class="activity-row__time">just now</div>
  `;
  activityListEl.prepend(row);
  // Keep the activity feed to the 5 most recent entries.
  [...activityListEl.querySelectorAll(".activity-row")].slice(5).forEach((el) => el.remove());
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------------------------------------------------------------- */
/* Output rendering                                                        */
/* ---------------------------------------------------------------------- */

const lastInputs = {}; // toolId -> last submitted input, used by "Regenerate"
const controllers = {}; // toolId -> in-flight AbortController

function renderEmptyState(panel) {
  const icon = panel.dataset.emptyIcon || "sparkles";
  panel.innerHTML = `
    <div class="output-empty">
      ${iconSvg(icon)}
      <strong>${panel.dataset.emptyTitle || "Nothing generated yet"}</strong>
      <p>${panel.dataset.emptyText || "Fill in the form and generate to see output here."}</p>
    </div>
  `;
}

function renderThinking(panel) {
  panel.innerHTML = `
    <div class="output-empty">
      <div class="thinking">
        <span>PT-002 is generating</span>
        <span class="dots"><span></span><span></span><span></span></span>
      </div>
    </div>
  `;
}

function renderError(panel, message) {
  panel.innerHTML = `
    <div class="output-empty">
      ${iconSvg("x")}
      <strong>Generation failed</strong>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

/** Build the block-level DOM for a result and return elements to stream text into. */
function buildBlocksDom(container, result) {
  const streamQueue = [];

  if (result.title) {
    const h3 = document.createElement("h3");
    container.appendChild(h3);
    streamQueue.push({ el: h3, text: result.title });
  }

  if (result.subject) {
    const subjectBadge = document.createElement("div");
    subjectBadge.className = "badge badge--blue";
    subjectBadge.style.marginBottom = "16px";
    subjectBadge.textContent = "Subject: ";
    const span = document.createElement("span");
    subjectBadge.appendChild(span);
    container.appendChild(subjectBadge);
    streamQueue.push({ el: span, text: result.subject });
  }

  result.blocks.forEach((block) => {
    if (block.type === "heading") {
      const h = document.createElement("h3");
      container.appendChild(h);
      streamQueue.push({ el: h, text: block.text });
    } else if (block.type === "paragraph") {
      const p = document.createElement("p");
      container.appendChild(p);
      streamQueue.push({ el: p, text: block.text });
    } else if (block.type === "list") {
      const ul = document.createElement("ul");
      container.appendChild(ul);
      block.items.forEach((item) => {
        const li = document.createElement("li");
        ul.appendChild(li);
        streamQueue.push({ el: li, text: item });
      });
    }
  });

  if (result.hashtags && result.hashtags.length) {
    const chipRow = document.createElement("div");
    chipRow.className = "chip-row";
    chipRow.style.marginTop = "8px";
    chipRow.innerHTML = result.hashtags.map((h) => `<span class="chip">${escapeHtml(h)}</span>`).join("");
    container.appendChild(chipRow);
  }

  return streamQueue;
}

function resultToPlainText(result) {
  const lines = [];
  if (result.title) lines.push(result.title, "");
  if (result.subject) lines.push(`Subject: ${result.subject}`, "");
  result.blocks.forEach((block) => {
    if (block.type === "list") {
      block.items.forEach((item) => lines.push(`- ${item}`));
    } else {
      lines.push(block.text);
    }
    lines.push("");
  });
  if (result.hashtags && result.hashtags.length) {
    lines.push(result.hashtags.join(" "));
  }
  return lines.join("\n").trim();
}

function resultWordCount(result) {
  return countWords(resultToPlainText(result));
}

async function generateAndRender(toolId, panel, input, headline) {
  // Cancel any in-flight stream for this panel before starting a new one.
  controllers[toolId]?.abort();
  const controller = new AbortController();
  controllers[toolId] = controller;
  lastInputs[toolId] = { input, headline };

  renderThinking(panel);
  const start = performance.now();

  let result;
  try {
    result = await generate(toolId, input, { signal: controller.signal });
  } catch (err) {
    if (err.name === "AbortError") return;
    console.error(err);
    renderError(panel, "Something went wrong while generating. Please try again.");
    return;
  }
  if (controller.signal.aborted) return;
  const elapsedMs = performance.now() - start;

  panel.innerHTML = `
    <div class="output-panel__head">
      <strong style="font-size:14px;">Generated output</strong>
      <div class="output-panel__actions">
        <button class="icon-btn" data-action="regenerate" title="Regenerate">${iconSvg("refresh")}</button>
        <button class="icon-btn" data-action="copy" title="Copy to clipboard">${iconSvg("copy")}</button>
      </div>
    </div>
    <div class="output-body"></div>
    <div class="output-panel__footer">
      <span class="mono text-muted" style="font-size:12px;">Generating…</span>
    </div>
  `;

  const body = panel.querySelector(".output-body");
  const streamQueue = buildBlocksDom(body, result);
  await typeBlocks(streamQueue, { charsPerSecond: 90, signal: controller.signal });
  if (controller.signal.aborted) return;

  const wordCount = resultWordCount(result);
  const footer = panel.querySelector(".output-panel__footer");
  footer.innerHTML = `
    <span class="mono text-muted" style="font-size:12px;">${wordCount} words · ${(elapsedMs / 1000).toFixed(1)}s</span>
    <span class="badge badge--blue">Ready</span>
  `;

  panel.querySelector('[data-action="copy"]').addEventListener("click", async () => {
    await copyToClipboard(resultToPlainText(result), "Copied to clipboard");
  });
  panel.querySelector('[data-action="regenerate"]').addEventListener("click", () => {
    generateAndRender(toolId, panel, input, headline);
  });

  recordGeneration(toolId, wordCount, elapsedMs, headline);
}

/* ---------------------------------------------------------------------- */
/* Form wiring — one block per tool                                        */
/* ---------------------------------------------------------------------- */

const outputPanels = {
  blog: document.getElementById("output-blog"),
  caption: document.getElementById("output-caption"),
  product: document.getElementById("output-product"),
  email: document.getElementById("output-email"),
};
Object.values(outputPanels).forEach((panel) => panel && renderEmptyState(panel));

document.getElementById("form-blog")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const topic = form.topic.value.trim();
  if (!topic) return;
  const input = {
    topic,
    audience: form.audience.value.trim(),
    keywords: splitList(form.keywords.value),
    tone: getSegmentedValue(form, "tone", "professional"),
    length: getSegmentedValue(form, "length", "medium"),
  };
  generateAndRender("blog", outputPanels.blog, input, topic);
});

document.getElementById("form-caption")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const topic = form.topic.value.trim();
  if (!topic) return;
  const input = {
    topic,
    keywords: form.keywords.value,
    platform: getSegmentedValue(form, "platform", "instagram"),
    tone: getSegmentedValue(form, "tone", "casual"),
    includeHashtags: getToggleValue(form, "includeHashtags"),
    includeEmojis: getToggleValue(form, "includeEmojis"),
  };
  generateAndRender("caption", outputPanels.caption, input, topic);
});

document.getElementById("form-product")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  if (!name) return;
  const input = {
    name,
    features: form.features.value,
    audience: form.audience.value.trim(),
    tone: getSegmentedValue(form, "tone", "professional"),
    length: getSegmentedValue(form, "length", "medium"),
  };
  generateAndRender("product", outputPanels.product, input, name);
});

document.getElementById("form-email")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const input = {
    purpose: form.purpose.value,
    recipient: form.recipient.value.trim(),
    context: form.context.value.trim(),
    points: form.points.value,
    tone: getSegmentedValue(form, "tone", "professional"),
  };
  const headline = input.context || `${input.purpose.replace("-", " ")} email`;
  generateAndRender("email", outputPanels.email, input, headline);
});
