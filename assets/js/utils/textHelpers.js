/**
 * textHelpers.js
 * Small, dependency-free string helpers reused across every generator.
 * Keeping these in one place avoids copy-pasted formatting logic and
 * makes each generator module read almost like plain copywriting.
 */

/** Pick a random element from an array. */
export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Pick `count` distinct random elements from an array (order preserved by pick order). */
export function pickMany(list, count) {
  const pool = [...list];
  const out = [];
  while (out.length < count && pool.length) {
    const i = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

/** Capitalize the first letter of a string. */
export function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Turn "eco friendly water bottles" -> "Eco Friendly Water Bottles" */
export function titleCase(str) {
  return str
    .split(' ')
    .filter(Boolean)
    .map((w) => capitalize(w))
    .join(' ');
}

/** Join a list of strings into natural English: "a, b and c" */
export function joinNatural(list) {
  const items = list.filter(Boolean);
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Parse a comma or newline separated textarea value into a clean array. */
export function splitList(raw) {
  if (!raw) return [];
  return raw
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Rough word count for a block of generated text (paragraphs joined). */
export function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Estimate reading time in minutes from a word count (200 wpm average). */
export function estimateReadTime(words) {
  return Math.max(1, Math.round(words / 200));
}

/** Clamp helper used by length sliders / word-count targets. */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
