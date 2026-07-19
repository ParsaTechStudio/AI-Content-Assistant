/**
 * captionGenerator.js
 * Produces a social media caption tuned to a platform, tone, and topic,
 * with optional hashtags and emoji accents.
 */

import { pick, capitalize, splitList } from "../utils/textHelpers.js";

const PLATFORM_LIMITS = {
  instagram: { label: "Instagram", style: "visual, warm, hashtag-friendly" },
  twitter: { label: "X / Twitter", style: "short, punchy, one clear idea" },
  linkedin: { label: "LinkedIn", style: "professional, insight-led" },
  facebook: { label: "Facebook", style: "conversational, community-oriented" },
};

const HOOKS = {
  professional: [
    (topic) => `A quick insight on ${topic}:`,
    (topic) => `Here's what we've learned about ${topic}.`,
    (topic) => `Worth sharing: a few thoughts on ${topic}.`,
  ],
  casual: [
    (topic) => `Okay we need to talk about ${topic} for a sec.`,
    (topic) => `Not us getting obsessed with ${topic} again...`,
    (topic) => `Real ones already know about ${topic}.`,
  ],
  persuasive: [
    (topic) => `Stop scrolling if you care about ${topic}.`,
    (topic) => `This is your sign to finally get serious about ${topic}.`,
    (topic) => `Everyone's talking about ${topic}. Here's why it actually matters.`,
  ],
  informative: [
    (topic) => `Quick breakdown of ${topic}, in case it's useful:`,
    (topic) => `A few facts about ${topic} worth knowing.`,
    (topic) => `Here's what ${topic} actually means in practice.`,
  ],
};

const BODY_LINES = {
  professional: (topic) =>
    `We've been thinking about how ${topic} shapes the way teams work, and the results speak for themselves.`,
  casual: (topic) => `${capitalize(topic)} has honestly changed how we do things around here, and we're not mad about it.`,
  persuasive: (topic) => `The teams already investing in ${topic} are pulling ahead, and the gap is only getting bigger.`,
  informative: (topic) => `Here's a simple way to think about ${topic}: start small, track results, and adjust as you go.`,
};

const CTA_LINES = {
  instagram: ["Drop a comment if this resonates.", "Save this for later.", "Tag someone who needs to see this."],
  twitter: ["Curious what others think.", "Would love your take.", "RT if you agree."],
  linkedin: ["Would love to hear how your team approaches this.", "Open to discussing this further in the comments.", "Curious to hear different perspectives."],
  facebook: ["Let us know your thoughts below.", "Share this with someone who'd find it useful.", "We'd love to hear your experience."],
};

const EMOJI_SETS = {
  professional: ["📈", "💡", "🔍"],
  casual: ["✨", "🙌", "😄"],
  persuasive: ["🚀", "🔥", "⚡"],
  informative: ["📌", "🧠", "✅"],
};

/**
 * @param {object} input
 * @param {string} input.platform
 * @param {string} input.topic
 * @param {string} input.tone
 * @param {boolean} input.includeHashtags
 * @param {boolean} input.includeEmojis
 * @param {string} [input.keywords] raw comma separated keywords for hashtags
 * @returns {{blocks: Array, hashtags: string[], meta: object}}
 */
export function generateCaption({
  platform = "instagram",
  topic,
  tone = "casual",
  includeHashtags = true,
  includeEmojis = true,
  keywords = "",
}) {
  const t = topic.trim().toLowerCase();
  const platformInfo = PLATFORM_LIMITS[platform] || PLATFORM_LIMITS.instagram;
  const hookBank = HOOKS[tone] || HOOKS.casual;
  const emojiSet = EMOJI_SETS[tone] || EMOJI_SETS.casual;

  const emoji = includeEmojis ? ` ${pick(emojiSet)}` : "";
  const hook = pick(hookBank)(t) + emoji;
  const body = BODY_LINES[tone] ? BODY_LINES[tone](t) : BODY_LINES.casual(t);
  const cta = pick(CTA_LINES[platform] || CTA_LINES.instagram);

  const lines = [hook, body, cta];
  if (platform === "twitter") {
    // Keep it tight for X: hook + one supporting line only.
    lines.length = 2;
  }

  const captionText = lines.join(platform === "twitter" ? " " : "\n\n");

  let hashtags = [];
  if (includeHashtags) {
    const keywordList = splitList(keywords);
    const base = t
      .split(" ")
      .filter((w) => w.length > 2)
      .map((w) => `#${w.replace(/[^a-z0-9]/gi, "")}`);
    const fromKeywords = keywordList.map((k) => `#${k.replace(/\s+/g, "").replace(/[^a-z0-9]/gi, "")}`);
    const brandTags = platform === "linkedin" ? ["#GrowthStrategy", "#Leadership"] : ["#ContentCreator", "#DailyInspo"];
    hashtags = Array.from(new Set([...fromKeywords, ...base, ...brandTags])).slice(0, 8);
  }

  return {
    blocks: [{ type: "paragraph", text: captionText }],
    hashtags,
    meta: {
      platform: platformInfo.label,
      characterCount: captionText.length + (hashtags.length ? hashtags.join(" ").length + 1 : 0),
      tone,
    },
  };
}
