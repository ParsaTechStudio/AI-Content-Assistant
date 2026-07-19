/**
 * productGenerator.js
 * Builds an e-commerce style product description: a lead paragraph, a
 * feature list, and a short closing line, tuned by tone and target length.
 */

import { pick, capitalize, splitList, joinNatural } from "../utils/textHelpers.js";

const LEAD_TEMPLATES = {
  professional: [
    (name, audience) =>
      `${name} is engineered for ${audience || "people who expect more from the products they rely on"}. Every detail has been considered, from materials to everyday usability.`,
    (name) => `${name} combines thoughtful design with dependable performance, built for daily use without compromise.`,
  ],
  casual: [
    (name, audience) => `Meet ${name}: the upgrade ${audience || "you didn't know you needed"}, until now.`,
    (name) => `${name} just makes life easier. That's really the whole pitch.`,
  ],
  persuasive: [
    (name, audience) =>
      `${name} isn't just another option, it's the one ${audience || "smart buyers"} choose when good enough isn't good enough.`,
    (name) => `${name} was built to outperform, out-last, and out-value everything else in its category.`,
  ],
  luxury: [
    (name) => `${name} is crafted for those who notice the difference between good and exceptional.`,
    (name) => `Every element of ${name} reflects a commitment to quality that doesn't ask for attention, it earns it.`,
  ],
};

const CLOSERS = {
  professional: (name) => `${name} is available now, backed by our standard quality guarantee.`,
  casual: (name) => `Grab ${name} today and see what the hype is about.`,
  persuasive: (name) => `Don't wait, ${name} is in high demand and stock moves fast.`,
  luxury: (name) => `${name}: considered in every detail, made to be lived with.`,
};

const FEATURE_FRAMES = [
  (f) => `${capitalize(f)}`,
  (f) => `Designed with ${f}`,
  (f) => `Includes ${f}`,
];

const LENGTH_WORDS = { short: 1, medium: 2, long: 3 };

/**
 * @param {object} input
 * @param {string} input.name
 * @param {string} input.features raw comma or newline separated list
 * @param {string} [input.audience]
 * @param {"professional"|"casual"|"persuasive"|"luxury"} input.tone
 * @param {"short"|"medium"|"long"} input.length
 * @returns {{blocks: Array, meta: object}}
 */
export function generateProductDescription({ name, features = "", audience = "", tone = "professional", length = "medium" }) {
  const productName = name.trim();
  const featureList = splitList(features);
  const leadBank = LEAD_TEMPLATES[tone] || LEAD_TEMPLATES.professional;
  const closer = CLOSERS[tone] || CLOSERS.professional;

  const blocks = [];

  const lead = pick(leadBank)(productName, audience);
  blocks.push({ type: "paragraph", text: lead });

  const paragraphCount = LENGTH_WORDS[length] || 2;

  if (featureList.length) {
    if (paragraphCount >= 2) {
      blocks.push({
        type: "paragraph",
        text: `Highlights include ${joinNatural(featureList.slice(0, 3).map((f) => f.toLowerCase()))}, each designed to work together rather than as an afterthought.`,
      });
    }
    blocks.push({ type: "heading", text: "Key features" });
    blocks.push({
      type: "list",
      items: featureList.slice(0, 6).map((f) => pick(FEATURE_FRAMES)(f)),
    });
  }

  if (paragraphCount >= 3 && audience) {
    blocks.push({
      type: "paragraph",
      text: `Built with ${audience} in mind, ${productName} fits naturally into a routine without demanding you change how you already do things.`,
    });
  }

  blocks.push({ type: "paragraph", text: closer(productName) });

  return {
    blocks,
    meta: {
      tone,
      audience: audience || "General audience",
      featureCount: featureList.length,
    },
  };
}
