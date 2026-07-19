/**
 * emailGenerator.js
 * Generates a subject line plus a full email body (greeting, purpose,
 * key points, sign-off) based on a purpose, recipient context, tone and
 * a freeform list of points to include.
 */

import { pick, splitList, capitalize } from "../utils/textHelpers.js";

const PURPOSE_CONFIG = {
  "follow-up": {
    subjectTemplates: (ctx) => [`Following up: ${ctx || "our last conversation"}`, `Quick follow-up`, `Checking in`],
    openLines: (ctx) => [
      `I wanted to follow up on ${ctx || "where we left things"}.`,
      `Just circling back on ${ctx || "this"}, since I know things get busy.`,
    ],
  },
  "cold-outreach": {
    subjectTemplates: (ctx) => [`Idea for ${ctx || "your team"}`, `Quick question about ${ctx || "your workflow"}`, `Worth a quick look?`],
    openLines: (ctx) => [
      `I'll keep this short. I've been following ${ctx || "your work"} and think there's a natural fit worth exploring.`,
      `Reaching out because ${ctx || "what you're building"} caught my attention, and I think there's an opportunity here.`,
    ],
  },
  "thank-you": {
    subjectTemplates: () => [`Thank you`, `Really appreciate it`, `Thanks again`],
    openLines: (ctx) => [
      `I wanted to take a moment to say thank you for ${ctx || "your time and support"}.`,
      `Just a quick note to say how much I appreciated ${ctx || "your help"}.`,
    ],
  },
  "meeting-request": {
    subjectTemplates: (ctx) => [`Meeting request: ${ctx || "quick sync"}`, `Time to connect?`, `15 minutes this week?`],
    openLines: (ctx) => [
      `I'd like to find time to connect about ${ctx || "a few things"} if you're open to it.`,
      `Would you have 15-20 minutes this week to discuss ${ctx || "this"}?`,
    ],
  },
  newsletter: {
    subjectTemplates: (ctx) => [`This week: ${ctx || "what's new"}`, `Your update is here`, `A few things worth sharing`],
    openLines: (ctx) => [
      `Here's what's been happening with ${ctx || "us"} lately.`,
      `A quick roundup of ${ctx || "updates"} for you this week.`,
    ],
  },
};

const TONE_SIGNOFFS = {
  professional: ["Best regards,", "Kind regards,", "Sincerely,"],
  casual: ["Thanks!", "Cheers,", "Talk soon,"],
  warm: ["Warmly,", "With appreciation,", "All the best,"],
  direct: ["Thanks,", "Regards,", "—"],
};

const TONE_GREETINGS = {
  professional: (recipient) => `Dear ${recipient || "there"},`,
  casual: (recipient) => `Hey ${recipient || "there"},`,
  warm: (recipient) => `Hi ${recipient || "there"},`,
  direct: (recipient) => `${recipient || "Hi"},`,
};

/**
 * @param {object} input
 * @param {"follow-up"|"cold-outreach"|"thank-you"|"meeting-request"|"newsletter"} input.purpose
 * @param {string} [input.recipient] name or role, e.g. "Sarah" or "the hiring team"
 * @param {string} [input.context] short description of what the email is about
 * @param {"professional"|"casual"|"warm"|"direct"} input.tone
 * @param {string} [input.points] raw comma/newline separated key points to include
 * @returns {{subject: string, blocks: Array, meta: object}}
 */
export function generateEmail({ purpose = "follow-up", recipient = "", context = "", tone = "professional", points = "" }) {
  const config = PURPOSE_CONFIG[purpose] || PURPOSE_CONFIG["follow-up"];
  const ctx = context.trim();
  const subject = pick(config.subjectTemplates(ctx));
  const greeting = (TONE_GREETINGS[tone] || TONE_GREETINGS.professional)(recipient.trim());
  const opener = pick(config.openLines(ctx));
  const signoff = pick(TONE_SIGNOFFS[tone] || TONE_SIGNOFFS.professional);

  const pointList = splitList(points);

  const blocks = [];
  blocks.push({ type: "paragraph", text: greeting });
  blocks.push({ type: "paragraph", text: opener });

  if (pointList.length) {
    blocks.push({ type: "paragraph", text: "A few key points:" });
    blocks.push({ type: "list", items: pointList.map((p) => capitalize(p)) });
  }

  const closingLine =
    purpose === "meeting-request"
      ? "Let me know what works best on your end, and I'll send an invite."
      : purpose === "cold-outreach"
      ? "Happy to share more if it sounds relevant, no pressure either way."
      : purpose === "thank-you"
      ? "It really made a difference, and I wanted you to know that."
      : "Let me know if you have any questions in the meantime.";

  blocks.push({ type: "paragraph", text: closingLine });
  blocks.push({ type: "paragraph", text: `${signoff}\n[Your name]` });

  return {
    subject,
    blocks,
    meta: {
      purpose,
      tone,
      recipient: recipient || "Recipient",
    },
  };
}
