/**
 * aiService.js
 * ---------------------------------------------------------------------------
 * This is the single seam between the UI and "the model". Every generator
 * panel calls `generate()` below and never touches the template modules
 * directly. That indirection is intentional: it's what makes it possible to
 * swap the underlying engine without touching a single line of UI code.
 *
 * WHAT THIS DEMO DOES
 * Right now, `runLocalEngine()` builds content locally in the browser using
 * the template modules in assets/js/generators/. That keeps this project a
 * static, zero-backend, zero-API-key site that runs entirely from
 * index.html — ideal for a portfolio piece that anyone can clone and open.
 *
 * HOW TO CONNECT A REAL AI MODEL
 * Swap `runLocalEngine()` for a call to a small backend proxy of your own
 * (Node/Express, a Vercel/Cloudflare function, etc.) that holds your model
 * provider's API key server-side and forwards the request. NEVER call a
 * paid LLM API directly from client-side code with an embedded key — it
 * will be visible to anyone who opens devtools. A minimal proxy call would
 * look like:
 *
 *   const res = await fetch('/api/generate', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ tool, input }),
 *   });
 *   const { blocks, title, subject, meta } = await res.json();
 *
 * The rest of the UI (streaming render, copy button, regenerate button)
 * works unchanged either way, since both paths resolve to the same
 * { title?, subject?, blocks, hashtags?, meta } shape.
 * ---------------------------------------------------------------------------
 */

import { generateBlogPost } from "../generators/blogGenerator.js";
import { generateCaption } from "../generators/captionGenerator.js";
import { generateProductDescription } from "../generators/productGenerator.js";
import { generateEmail } from "../generators/emailGenerator.js";

const ENGINES = {
  blog: generateBlogPost,
  caption: generateCaption,
  product: generateProductDescription,
  email: generateEmail,
};

/** Simulated "thinking" latency so generation feels like a real request. */
function simulateLatency() {
  const ms = 650 + Math.random() * 700;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function runLocalEngine(tool, input) {
  const engine = ENGINES[tool];
  if (!engine) {
    throw new Error(`Unknown generation tool: "${tool}"`);
  }
  return engine(input);
}

/**
 * Generate content for a given tool.
 * @param {"blog"|"caption"|"product"|"email"} tool
 * @param {object} input - tool-specific form values
 * @param {object} [opts]
 * @param {AbortSignal} [opts.signal] - allows the caller to cancel mid-flight
 * @returns {Promise<{title?:string, subject?:string, blocks:Array, hashtags?:string[], meta:object}>}
 */
export async function generate(tool, input, { signal } = {}) {
  await simulateLatency();
  if (signal?.aborted) {
    throw new DOMException("Generation cancelled", "AbortError");
  }
  return runLocalEngine(tool, input);
}
