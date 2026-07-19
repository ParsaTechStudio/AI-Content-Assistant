/**
 * toolsData.js
 * Central metadata for the four content tools. Both the landing page's
 * feature grid and the dashboard's overview/quick-links read from this
 * so labels and descriptions never drift out of sync between the two.
 */

export const TOOLS = [
  {
    id: "blog",
    name: "Blog Post Generator",
    short: "Blog Posts",
    description: "Turn a topic and a few keywords into a structured, publish-ready blog post with headings and a conclusion.",
    view: "blog",
    icon: "file-text",
  },
  {
    id: "caption",
    name: "Social Caption Generator",
    short: "Captions",
    description: "Platform-aware captions for Instagram, X, LinkedIn and Facebook, with optional hashtags and emoji.",
    view: "caption",
    icon: "hash",
  },
  {
    id: "product",
    name: "Product Description Generator",
    short: "Product Copy",
    description: "Feature lists become persuasive, on-brand product descriptions ready for your storefront.",
    view: "product",
    icon: "tag",
  },
  {
    id: "email",
    name: "Email Writing Assistant",
    short: "Emails",
    description: "Draft follow-ups, cold outreach, thank-you notes and meeting requests with the right tone every time.",
    view: "email",
    icon: "mail",
  },
];
