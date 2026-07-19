/**
 * icons.js
 * A tiny hand-rolled set of stroke icons (24x24, matches the .icon class in
 * components.css). Kept self-contained rather than pulling an icon font or
 * CDN library, so the whole project runs from index.html with zero
 * external runtime dependencies.
 */

export const ICONS = {
  "file-text": `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6M9 9h1"/>`,
  hash: `<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>`,
  tag: `<path d="M20.59 13.41L11 3.83A2 2 0 0 0 9.59 3.24L4 3v5.59a2 2 0 0 0 .59 1.41l9.58 9.58a2 2 0 0 0 2.83 0l3.59-3.58a2 2 0 0 0 0-2.83z"/><circle cx="8" cy="8" r="1.4"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>`,
  grid: `<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>`,
  sparkles: `<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/><circle cx="12" cy="12" r="2.4"/>`,
  copy: `<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>`,
  refresh: `<path d="M21 12a9 9 0 1 1-3.02-6.72M21 3v6h-6"/>`,
  download: `<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 19h14"/>`,
  check: `<path d="M20 6L9 17l-5-5"/>`,
  "chevron-down": `<path d="M6 9l6 6 6-6"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  x: `<path d="M18 6L6 18M6 6l12 12"/>`,
  "arrow-right": `<path d="M5 12h14M13 6l6 6-6 6"/>`,
  zap: `<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>`,
  "trending-up": `<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>`,
  users: `<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`,
  "layers": `<path d="M12 2l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5M3 17l9 5 9-5"/>`,
};

/** Build an inline <svg> markup string for an icon name. Falls back to sparkles. */
export function iconSvg(name, extraClass = "") {
  const inner = ICONS[name] || ICONS.sparkles;
  return `<svg class="icon ${extraClass}" viewBox="0 0 24 24">${inner}</svg>`;
}
