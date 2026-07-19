/**
 * blogGenerator.js
 * Produces a structured blog post (title, intro, sectioned body, conclusion)
 * from a topic, tone, audience and optional keyword list.
 *
 * This is a template-composition engine, not a real language model: it mixes
 * hand-written phrase banks with the user's inputs so every run reads a
 * little differently. See assets/js/services/aiService.js for where this
 * would be swapped for a live model call.
 */

import { pick, pickMany, capitalize, joinNatural, countWords, estimateReadTime } from "../utils/textHelpers.js";

const VOICE = {
  professional: {
    openers: [
      (t) => `In today's competitive landscape, ${t} has become a critical focus for teams that want to stay ahead.`,
      (t) => `${capitalize(t)} is no longer a nice-to-have. It is a core part of how forward-thinking organizations operate.`,
      (t) => `Understanding ${t} is essential for any team building a durable, long-term advantage.`,
    ],
    connectors: ["Moreover,", "In addition,", "Building on this,", "It is also worth noting that", "Equally important,"],
    closers: [
      (t) => `Getting ${t} right takes intention, but teams that invest early consistently pull ahead of the pack.`,
      (t) => `As ${t} continues to evolve, the organizations that adapt fastest will define the next chapter of the industry.`,
    ],
  },
  casual: {
    openers: [
      (t) => `Let's talk about ${t} for a second, because honestly, it deserves more attention than it usually gets.`,
      (t) => `Okay, real talk: ${t} sounds simple until you actually try to get it right.`,
      (t) => `If you've been putting off thinking about ${t}, this is your sign to stop.`,
    ],
    connectors: ["Also,", "Oh, and", "Here's the thing though,", "On top of that,", "Quick side note:"],
    closers: [
      (t) => `At the end of the day, ${t} isn't complicated once you break it down like this. Give it a try.`,
      (t) => `That's really all there is to ${t}. Start small, stay consistent, and you'll see the difference.`,
    ],
  },
  persuasive: {
    openers: [
      (t) => `Here's an uncomfortable truth: most people are getting ${t} wrong, and it's costing them.`,
      (t) => `If you're not taking ${t} seriously yet, you're already behind, and the gap is widening.`,
      (t) => `${capitalize(t)} isn't optional anymore. It's the line between teams that grow and teams that stall.`,
    ],
    connectors: ["What's more,", "Consider this:", "The evidence is clear:", "Here's why that matters:", "Don't just take our word for it:"],
    closers: [
      (t) => `The choice is simple: act on ${t} now, or watch competitors who did act pull ahead.`,
      (t) => `${capitalize(t)} rewards the teams that move first. The only question is whether you'll be one of them.`,
    ],
  },
  informative: {
    openers: [
      (t) => `This article breaks down what ${t} actually means, why it matters, and how to approach it in practice.`,
      (t) => `${capitalize(t)} covers more ground than most people realize. Here is a clear, practical overview.`,
      (t) => `Below is a straightforward look at ${t}, including the key ideas worth understanding first.`,
    ],
    connectors: ["Additionally,", "It's also useful to know that", "Next,", "Another key point:", "Worth highlighting:"],
    closers: [
      (t) => `That covers the fundamentals of ${t}. The next step is applying these ideas to your own context.`,
      (t) => `With these basics in place, you should have a solid foundation for working with ${t} going forward.`,
    ],
  },
};

const SECTION_ANGLES = [
  {
    heading: (t) => `Why ${t} matters right now`,
    body: (t, voice) =>
      `${pick(voice.connectors)} the shift toward ${t} is being driven by changing expectations, tighter budgets and a demand for measurable results. Teams that treat this as a side project rather than a priority tend to fall behind quietly, then all at once.`,
  },
  {
    heading: (t) => `Getting started with ${t}`,
    body: (t, voice) =>
      `${pick(voice.connectors)} the best starting point is rarely the most ambitious one. Begin with a small, well-scoped version of ${t}, measure what actually happens, and let real feedback, not assumptions, shape the next iteration.`,
  },
  {
    heading: () => `Common mistakes to avoid`,
    body: (t, voice) =>
      `${pick(voice.connectors)} the most frequent misstep with ${t} is treating it as a one-time project instead of an ongoing practice. Skipping measurement, copying competitors without context, and moving too fast without a feedback loop are close behind.`,
  },
  {
    heading: () => `Best practices worth adopting`,
    body: (t, voice) =>
      `${pick(voice.connectors)} teams that succeed with ${t} tend to document what they learn, revisit their approach on a regular cadence, and stay willing to change course when the data says something different than they expected.`,
  },
  {
    heading: (t) => `Where ${t} is headed`,
    body: (t, voice) =>
      `${pick(voice.connectors)} expectations around ${t} keep rising, and the tools available to act on it keep improving. What counted as a strong effort a year ago is quickly becoming the baseline.`,
  },
];

const LENGTH_TO_SECTIONS = { short: 2, medium: 3, long: 4 };

/**
 * @param {object} input
 * @param {string} input.topic
 * @param {"professional"|"casual"|"persuasive"|"informative"} input.tone
 * @param {string} [input.audience]
 * @param {"short"|"medium"|"long"} input.length
 * @param {string[]} [input.keywords]
 * @returns {{title:string, blocks: Array, meta: object}}
 */
export function generateBlogPost({ topic, tone = "professional", audience = "", length = "medium", keywords = [] }) {
  const t = topic.trim().toLowerCase();
  const voice = VOICE[tone] || VOICE.professional;
  const sectionCount = LENGTH_TO_SECTIONS[length] || 3;
  const chosenAngles = pickMany(SECTION_ANGLES, sectionCount);

  const titleTemplates = [
    `${capitalize(t)}: A Practical Guide${audience ? ` for ${audience}` : ""}`,
    `What ${capitalize(t)} Really Takes in 2026`,
    `The Complete Breakdown of ${capitalize(t)}`,
    `${capitalize(t)}, Explained Simply`,
  ];
  const title = pick(titleTemplates);

  const blocks = [];

  // Intro
  let intro = pick(voice.openers)(t);
  if (audience) {
    intro += ` For ${audience}, the stakes are especially high. The right approach here compounds over time.`;
  }
  if (keywords.length) {
    intro += ` This guide touches on ${joinNatural(keywords.slice(0, 3))} along the way.`;
  }
  blocks.push({ type: "paragraph", text: intro });

  // Body sections
  chosenAngles.forEach((angle) => {
    blocks.push({ type: "heading", text: capitalize(angle.heading(t)) });
    blocks.push({ type: "paragraph", text: angle.body(t, voice) });
  });

  // Conclusion
  blocks.push({ type: "heading", text: "Key takeaways" });
  blocks.push({
    type: "list",
    items: [
      `${capitalize(t)} works best as an ongoing practice, not a one-off project.`,
      `Start small, measure honestly, and let real results guide the next step.`,
      keywords.length
        ? `Keep ${joinNatural(keywords.slice(0, 3))} in view as you build this out.`
        : `Revisit your approach on a regular cadence.`,
    ],
  });
  blocks.push({ type: "paragraph", text: pick(voice.closers)(t) });

  const wordCount = countWords(blocks.map((b) => (b.type === "list" ? b.items.join(" ") : b.text)).join(" "));

  return {
    title,
    blocks,
    meta: {
      wordCount,
      readTime: estimateReadTime(wordCount),
      tone,
      audience: audience || "General audience",
    },
  };
}
