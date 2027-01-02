/* Us — couple website. Vanilla JS, no build step. */
(() => {
"use strict";

// ───────── helpers ─────────
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const DAY = 864e5;
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const parseD = s => { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const keyD = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysBetween = (a, b) => Math.round((b - a) / DAY);
const fmtD = s => { const d = typeof s === "string" ? parseD(s) : s; return d ? d.toLocaleDateString(LOC(), { day: "numeric", month: "short", year: "numeric" }) : ""; };
const nextYearly = s => { const o = parseD(s); if (!o) return null; const t = today0(); let n = new Date(t.getFullYear(), o.getMonth(), o.getDate()); if (n < t) n = new Date(t.getFullYear() + 1, o.getMonth(), o.getDate()); return n; };
const inDays = n => n === 0 ? "Today" : n === 1 ? "Tomorrow" : n > 0 ? `in ${n} days` : `${-n} days ago`;
const haptic = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} };
const sha = async t => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("us-love::" + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); };
const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };

const ICONS = { camera: '<path d="M14.5 4h-5L7.5 6.5H4.5a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V8.5a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>', gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>', bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  home:'<path d="M4 11.2 12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V15a2.5 2.5 0 0 1 5 0v5.5"/>',
  users:'<circle cx="8.5" cy="8.5" r="3.5"/><path d="M2 20a6.5 6.5 0 0 1 13 0"/><path d="M15.2 5.3a3.5 3.5 0 0 1 0 6.4M17.5 14.2A6.5 6.5 0 0 1 22 20"/>',
  love:'<circle cx="10" cy="8" r="4"/><path d="M3 21a7.5 7.5 0 0 1 8-7.4"/><path d="M17.5 21s-4-2.5-4-5.3a2.1 2.1 0 0 1 4-1 2.1 2.1 0 0 1 4 1c0 2.8-4 5.3-4 5.3z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', send:'<path d="M5 12h14M13 6l6 6-6 6"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>', play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', cal:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.100-.2-4 2-6 .5 2.500 2 4.900 4 6.500s3 3.500 3 5.500a7 7 0 1 1-14 0c0-1.200.4-2.300 1-3a2.500 2.500 0 0 0 2.500 2.500z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  note:'<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>'
};
// path-only shapes (also drawn on canvas for the demo photos)
const DP = {
  film: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4",
  sunset: "M3 18h18M6 18a6 6 0 0 1 12 0M12 6v3M5 9.5l2 2M19 9.5l-2 2M7 21h10",
  bowl: "M3 11h18a9 9 0 0 1-18 0zM8 3v5M12 3v5M16 3v5",
  leaf: "M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7",
  wheel: "M5 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 3v14M5 10h14M7 5l10 10M17 5 7 15M8 21l4-4 4 4",
  coffee: "M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3",
  beach: "M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 0 4 0",
  tree: "M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4"
};
Object.keys(DP).forEach(k => { ICONS[k] = `<path d="${DP[k]}"/>`; });
const FACE0 = '<circle cx="12" cy="12" r="9"/>';
Object.assign(ICONS, {
  playf:'<path d="M8 5.6v12.8a1 1 0 0 0 1.5.85l10.4-6.4a1 1 0 0 0 0-1.7L9.5 4.75A1 1 0 0 0 8 5.6z" fill="currentColor"/>',
  pausef:'<rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor"/><rect x="13.700" y="5" width="3.8" height="14" rx="1.2" fill="currentColor"/>',
  replay:'<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500L4.500 8.700"/><path d="M4.500 4.300v4.400h4.400"/>',
  heartf:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>',
  hearts:'<path d="M9 20s-6-3.8-6-8.5A3.4 3.4 0 0 1 9 9.3a3.4 3.4 0 0 1 6 2.2c0 4.7-6 8.5-6 8.5z"/><path d="M14.5 6a2.8 2.8 0 0 1 6 1.3c0 2.4-2 4.3-3.3 5.3"/>',
  heartbreak:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="m12 7.4-1.5 3.6 3 2-1.5 3"/>',
  party:'<path d="M4 20l4-11 7 7z"/><path d="M14 3v2M19 8h2M17.5 5.5 19 4M12 9a4 4 0 0 1 3-3M15 12a4 4 0 0 1 3-1"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  contrast:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  ring:'<circle cx="12" cy="15" r="6"/><path d="M9 5l1.5-2h3L15 5l-3 4z"/>',
  cake:'<path d="M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M2 21h20M4 16c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 11V7M12 3.5v.01"/>',
  repeat:'<path d="m17 2 3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/>',
  medal:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
  star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
  check:'<path d="M5 12.5 9.5 17 19 7"/>',
  lock:'<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  book:'<path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5v14"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  save:'<path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  hourglass:'<path d="M6 3h12M6 21h12M7 3v2a5 5 0 0 0 10 0V3M7 21v-2a5 5 0 0 1 10 0v2"/>',
  question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/>',
  music:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  chart:'<path d="M3 3v18h18M7 15l4-4 3 3 6-6"/>',
  bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0"/>',
  link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  key:'<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8 20 3M16.5 6.5 19 9M14 9l2 2"/>',
  hand:'<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4.3a1.5 1.5 0 0 1 2.6-1.5L8 15"/>',
  bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5"/>',
  doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  alert:'<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>',
  cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18z"/>',
  phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flower:'<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5a3 3 0 1 1 0-6 3 3 0 1 1 0 6zM12 14.5a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM9.5 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0zM14.5 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0z"/>',
  ban:'<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  ruler:'<path d="M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2"/>',
  weather:'<path d="M12 4v1.5M5.6 6.6l1 1M4 13h1.5M8.5 13a4 4 0 0 1 7.4-2"/><path d="M9 20a3.5 3.5 0 0 1 0-7 5 5 0 0 1 9.6 1.4A3 3 0 0 1 18 20z"/>',
  like:'<path d="M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 2.5 2.5L12.5 9H18a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7"/>',
  // faces (moods, reactions, stickers)
  f_blank:'<circle cx="12" cy="12" r="9" stroke-dasharray="2 3"/>',
  f_love:FACE0 + '<path d="M8 8.6c-.6-.9-2-.5-2 .5 0 .9 2 2 2 2s2-1.1 2-2c0-1-1.4-1.4-2-.5zM16 8.6c-.6-.9-2-.5-2 .5 0 .9 2 2 2 2s2-1.1 2-2c0-1-1.4-1.4-2-.5zM8.5 14.5a4 4 0 0 0 7 0"/>',
  f_adore:FACE0 + '<path d="M7.5 10a1.5 1.5 0 0 1 3 0M13.5 10a1.5 1.5 0 0 1 3 0M8.5 14a4 4 0 0 0 7 0"/>',
  f_happy:FACE0 + '<path d="M9 9.5h.01M15 9.5h.01M8.5 14a4 4 0 0 0 7 0"/>',
  f_calm:FACE0 + '<path d="M7.5 10h3M13.5 10h3M9.5 15a3 3 0 0 0 5 0"/>',
  f_sleepy:FACE0 + '<path d="M7.5 10a1.5 1.5 0 0 0 3 0M13.5 10a1.5 1.5 0 0 0 3 0M10.5 15.5h3"/>',
  f_sick:FACE0 + '<path d="M9 9.5h.01M15 9.5h.01M8 15.5c1-1 2-1 3 0s2 1 3 0 2-1 2-1"/>',
  f_sad:FACE0 + '<path d="M9 9.5h.01M15 9.5h.01M8.5 16a4 4 0 0 1 7 0"/>',
  f_angry:FACE0 + '<path d="m7.5 8 3 1.5M16.5 8l-3 1.5M9 11.5h.01M15 11.5h.01M9 16a3.5 3.5 0 0 1 6 0"/>',
  f_plead:FACE0 + '<circle cx="9" cy="10.5" r="1.6"/><circle cx="15" cy="10.5" r="1.6"/><path d="M10 16a2.5 2.5 0 0 1 4 0"/>',
  f_excited:FACE0 + '<path d="M9 8v3M7.5 9.5h3M15 8v3M13.5 9.5h3M8 13.5h8a4 4 0 0 1-8 0z"/>',
  f_laugh:FACE0 + '<path d="M7.5 10a1.5 1.5 0 0 1 3 0M13.5 10a1.5 1.5 0 0 1 3 0M8 13.5h8a4 4 0 0 1-8 0z"/>',
  f_wow:FACE0 + '<path d="M9 9.5h.01M15 9.5h.01"/><circle cx="12" cy="15.5" r="1.8"/>',
  f_yum:FACE0 + '<path d="M9 9.5h.01M15 9.5h.01M8.5 14a4 4 0 0 0 7 0M13 15.5v1.2a1.2 1.2 0 0 0 2.4 0v-1.9"/>'
});
const ic = n => ICONS[n] ? `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>` : "";
// moods, reactions and stickers are stored as short keys; older data may still hold emoji, mapped here
const FACE = { love: "f_love", adore: "f_adore", happy: "f_happy", calm: "f_calm", sleepy: "f_sleepy", sick: "f_sick", sad: "f_sad", angry: "f_angry", plead: "f_plead", excited: "f_excited",
  heart: "heartf", laugh: "f_laugh", wow: "f_wow", like: "like", party: "party", yum: "f_yum", sparkle: "sparkle", flower: "flower", star: "star" };
const FACE_L = { love: "In love", adore: "Loved", happy: "Happy", calm: "Calm", sleepy: "Sleepy", sick: "Unwell", sad: "Sad", angry: "Annoyed", plead: "Need a hug", excited: "Excited",
  heart: "Love", laugh: "Haha", wow: "Wow", like: "Like", party: "Party", yum: "Yum", sparkle: "Sparkle", flower: "Flower", star: "Star" };
const LEGACY = { "\u{1F60D}": "love", "\u{1F970}": "adore", "\u{1F60A}": "happy", "\u{1F60C}": "calm", "\u{1F634}": "sleepy", "\u{1F912}": "sick", "\u{1F622}": "sad", "\u{1F624}": "angry",
  "\u{1F97A}": "plead", "\u{1F929}": "excited", "\u{2764}": "heart", "\u{1F602}": "laugh", "\u{1F62E}": "wow", "\u{1F44D}": "like", "\u{1F973}": "party", "\u{1F60B}": "yum",
  "\u{1F979}": "plead", "\u{2728}": "sparkle", "\u{1F338}": "flower", "\u{1F389}": "party" };
const fk = v => { if (!v) return ""; const s = [...String(v)].filter(c => { const n = c.charCodeAt(0); return n !== 0xFE0E && n !== 0xFE0F; }).join(""); return FACE[s] ? s : (LEGACY[s] || ""); };
// colourful art from icons.js, falls back to the line icon
// hearts (moods, stickers, reactions) are drawn in colour; every other object is a one-colour line icon
const TINT = { flame: "#ff9500", cake: "#ff9500", bowl: "#ff9500", bulb: "#ff9500", hourglass: "#ff9500", ring: "#ff2d55", book: "#ff2d55", mail: "#ff2d55", cal: "#ff3b30", ban: "#ff3b30", medal: "#af52de", sparkle: "#af52de", gift: "#af52de", question: "#af52de", music: "#ff2d55",
  photo: "#34c759", repeat: "#34c759", chart: "#007aff", weather: "#007aff", user: "#007aff", doc: "#007aff", save: "#007aff", bot: "#5856d6", moon: "#5856d6", link: "#007aff", key: "#ff9500", hand: "#ff9500", smile: "#ff9500" };
const art = n => /^m_|^hearts?f?$/.test(n) && window.artSvg ? artSvg(n) || ic(n) : ICONS[n] ? `<svg class="i tic" style="--t:${TINT[n] || "#8e8e93"}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>` : "";
const fi = v => art("m_" + (v ? fk(v) || "happy" : "blank"));
const lang = () => ls.get("us_lang", "en");
const LOC = () => lang() === "zh" ? "zh-CN" : undefined;
const QS = () => lang() === "zh" ? window.QUESTIONS_ZH : window.QUESTIONS;
const LQ = () => lang() === "zh" ? window.LOVE_QUIZ_ZH : window.LOVE_QUIZ;
const LN = () => lang() === "zh" ? window.LOVE_NAMES_ZH : window.LOVE_NAMES;
function tr(s) { if (lang() !== "zh" || !s) return s; const k = s.trim(); if (!k) return s;
  if (window.ZH[k]) return s.replace(k, window.ZH[k]);
  for (const [rx, to] of window.ZH_RX) if (rx.test(k)) return s.replace(k, () => k.replace(rx, to).replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, "$1"));
  return s; }
function translateTree(root) { if (lang() !== "zh" || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  if (root.querySelectorAll) { root.querySelectorAll("[placeholder]").forEach(e => { const v = tr(e.placeholder); if (v !== e.placeholder) e.placeholder = v; }); [root, ...root.querySelectorAll("[aria-label]")].forEach(e => { const l = e.getAttribute("aria-label"); if (!l) return; const v = tr(l); if (v !== l) e.setAttribute("aria-label", v); }); } }
const mo = new MutationObserver(ms => { if (lang() !== "zh") return; for (const m of ms) { if (m.type === "characterData") { const v = tr(m.target.nodeValue); if (v !== m.target.nodeValue) m.target.nodeValue = v; } else m.addedNodes.forEach(x => x.nodeType === 3 ? (x.nodeValue = tr(x.nodeValue)) : translateTree(x)); } });
mo.observe(document.body, { childList: true, subtree: true, characterData: true });
function toast(msg) { msg = tr(msg); const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }

function compressImage(file, max = 1100, q = 0.78) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => {
      // one saved item may hold 1 MB, so a very detailed photo gets a little smaller until it fits
      let s = Math.min(1, max / Math.max(img.width, img.height)), out = "";
      for (let t = 0; t < 8; t++) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", q); if (out.length < 900000) break; s *= .85; q = Math.max(.6, q - .05); }
      res(out);
    }; img.onerror = rej; img.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}

// ───────── store (local or Firebase) ─────────
const DEFAULT = () => ({ profile: null, bucket: [], ideas: window.DATE_IDEAS.map((t, i) => ({ id: "idea" + i, t, done: false })), events: [], notes: [], moods: {}, answers: {}, letters: [], reasons: [], quiz: [], timeline: [], lovelang: {}, song: "", places: [], wish: {} });
const mine = x => !x || x.by == null || x.by === me();
const clean = o => JSON.parse(JSON.stringify(o));
const same = (a, b) => { if (a === b) return true; if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => x in b && same(a[x], b[x])); };
// Send only what changed, so two people adding or editing at the same moment never wipe each other's work.
function delta(a, b) { const FV = firebase.firestore.FieldValue, obj = x => x && typeof x === "object" && !Array.isArray(x);
  if (Array.isArray(a) && Array.isArray(b) && a.every(obj) && b.every(obj)) { const A = a.map(x => JSON.stringify(x)), B = b.map(x => JSON.stringify(x));
    if (B.length > A.length && A.every((x, i) => x === B[i])) return FV.arrayUnion(...b.slice(a.length));
    if (B.length < A.length) { const keep = new Set(B), gone = a.filter((x, i) => !keep.has(A[i])); if (gone.length === A.length - B.length) return FV.arrayRemove(...gone); } return b; }
  if (obj(a) && obj(b)) { const o = {}; for (const k in b) if (!same(a[k], b[k])) o[k] = k in a ? delta(a[k], b[k]) : b[k]; for (const k in a) if (!(k in b)) o[k] = FV.delete(); return o; }
  return b; }

const Store = {
  mode: "local", state: null, photos: [], ready: false, user: null,
  async init() {
    if (sessionStorage.getItem("us_demo")) { this.mode = "demo"; this.state = demoTr(demoState()); this.photos = demoTr(demoPhotos()); this.msgs = demoTr(demoMsgs()); this.priv = demoTr({ opening: { title: "", body: DEMO_LETTER, sign: "" }, her: [{ id: "h1", cat: "food", t: "Bubble tea, 25% sugar, no pearls", date: keyD(new Date(Date.now() - 20 * DAY)) }, { id: "h2", cat: "dislike", t: "Hates when I reply late without saying why", date: keyD(new Date(Date.now() - 9 * DAY)) }, { id: "h3", cat: "mood", t: "Stressed before exams, happier after a walk", date: keyD(new Date(Date.now() - 3 * DAY)) }], gifts: [{ id: "g1", t: "That ceramic mug from the night market", done: false }], diary: [{ id: "y1", date: keyD(new Date(Date.now() - 2 * DAY)), t: "Long day, but our call at night made it better." }] }); return; }
    const cfg = window.FIREBASE_CONFIG;
    if (cfg && cfg.apiKey) { this.mode = "cloud"; await this.initCloud(cfg); }
    else { this.state = Object.assign(DEFAULT(), ls.get("us_state", {})); this.photos = ls.get("us_photos", []); this.msgs = ls.get("us_msgs", []); this.priv = ls.get("us_priv_" + ls.get("us_me", 1), { gifts: [], diary: [] }); }
  },
  async initCloud(cfg) {
    const v = "10.12.2", base = `https://www.gstatic.com/firebasejs/${v}/`;
    for (const f of ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"]) await loadScript(base + f);
    firebase.initializeApp(cfg);
    this.auth = firebase.auth(); this.fs = firebase.firestore();
    this.state = DEFAULT();
    await new Promise(r => { const t = setTimeout(r, 8000); const un = this.auth.onAuthStateChanged(u => { clearTimeout(t); this.user = u; un(); r(); }); });
    // if another tab signs in/out with a different account, reload instead of showing a permission error
    let first = true; this.auth.onAuthStateChanged(u => { if (first) { first = false; return; } const was = this.user && this.user.uid, now = u && u.uid; if (Store.ready && was && was !== now) location.reload(); });
  },
  async myLink() { this.user = this.user || this.auth.currentUser; const u = await this.fs.collection("users").doc(this.user.uid).get(); return u.exists ? u.data() : null; },
  async createCouple() { this.user = this.user || this.auth.currentUser;
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (let t = 0; t < 5; t++) {
      const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), x => A[x % A.length]).join("");
      const ref = this.fs.collection("couples").doc(code);
      try { await ref.set({ members: [this.user.uid], created: Date.now() }); }
      catch (e) { if (e.code === "permission-denied") continue; throw e; }
      await this.fs.collection("users").doc(this.user.uid).set({ couple: code, slot: 1 }, { merge: true });
      return code;
    }
    throw new Error("Couldn't make a code, try again");
  },
  async joinCouple(code) { this.user = this.user || this.auth.currentUser;
    code = code.trim().toUpperCase();
    const ref = this.fs.collection("couples").doc(code);
    const s = await ref.get().catch(() => null);
    if (!s || !s.exists) throw new Error("No page with that code — check the letters");
    const m = s.data().members || [];
    if (m.includes(this.user.uid)) { await this.fs.collection("users").doc(this.user.uid).set({ couple: code, slot: m.indexOf(this.user.uid) + 1 }, { merge: true }); return; }
    if (m.length >= 2) throw new Error("That page already has two people");
    const slot = s.data().free || 2;
    await ref.update({ members: m.concat([this.user.uid]), free: firebase.firestore.FieldValue.delete() });
    await this.fs.collection("users").doc(this.user.uid).set({ couple: code, slot }, { merge: true });
  },
  async attachCloud(code) {
    this.code = code;
    const base = this.fs.collection("couples").doc(code); this.base = base;
    try { const u = await this.fs.collection("users").doc(this.user.uid).get(); this.priv = Object.assign({ gifts: [], diary: [] }, (u.data() || {}).priv || {}); } catch (e) {}
    let firstMsgs = true;
    base.collection("messages").orderBy("ts", "desc").limit(300).onSnapshot(s => { const was = (this.msgs[this.msgs.length - 1] || {}).ts || 0; this.msgs = s.docs.map(d => d.data()).reverse();
      if (!firstMsgs) { const last = this.msgs[this.msgs.length - 1]; if (last && last.by !== me() && last.ts > was && tab !== "chat") { const say = last.t || tr("Sent a photo"); notify(nm(last.by), say.slice(0, 80)); toast(nm(last.by) + ": " + say.slice(0, 40)); } }
      firstMsgs = false; refresh(); }, () => {});
    this.doc = base.collection("data").doc("main");
    this.live = base.collection("data").doc("live");
    this.live.onSnapshot(s => { const o = this.liveData; this.liveData = s.data() || {}; if (tab === "chat") { const t = $("#typing"); if (t) t.outerHTML = typingV(); const sn = JSON.stringify((o || {}).seen), nn = JSON.stringify(this.liveData.seen); if (sn !== nn) refresh(); } }, () => {});
    this.pcol = base.collection("photos");
    await new Promise(resolve => {
      let first = true;
      this.doc.onSnapshot(s => {
        const data = s.exists ? s.data() : {}, next = Object.assign(DEFAULT(), data); this.remote = data;
        if (s.metadata.hasPendingWrites && !first && same(clean(next), clean(this.state))) return; // our own change, already on screen
        this.state = next;
        partnerAlerts();
        if (first) { first = false; resolve(); } else refresh();
      }, e => { showErr("Sync error: " + e.code + (e.code === "permission-denied" ? " — database rules blocked this account" : "")); resolve(); });
    });
    base.onSnapshot(s => { this.members = (s.data() || {}).members || []; refresh(); }, () => {});
    this.pcol.orderBy("ts", "desc").onSnapshot(s => { this.photos = s.docs.map(d => d.data()); refresh(); if (!this._mig) { this._mig = 1; setTimeout(() => migratePhotos(), 4000); } });
  },
  update(fn) {
    const before = {}; for (const k in this.state) before[k] = JSON.stringify(this.state[k]);
    try { fn(this.state); } catch (e) { if (!(e instanceof TypeError)) throw e; console.warn("[Us]", e); toast("This was just changed on the other phone"); refresh(true); return; } // the item is gone
    if (this.mode === "demo") {}
    else if (this.mode === "local") { if (!ls.set("us_state", this.state)) toast("Storage full"); }
    else { const ch = {}; for (const k in this.state) { const v = JSON.stringify(this.state[k]); if (v !== before[k]) ch[k] = v === undefined ? null : before[k] && this.remote && k in this.remote ? delta(JSON.parse(before[k]), JSON.parse(v)) : JSON.parse(v); }
      if (Object.keys(ch).length) this.doc.set(ch, { merge: true }).catch(e => showErr("Save failed: " + e.code)); }
    refresh(true);
  },
  async addPhoto(dataUrl, caption = "", date = keyD(), kind = "", album = "") {
    const p = { id: uid(), data: dataUrl, caption, date, ts: Date.now(), kind, album, by: me(), sz: dataUrl.length };
    if (!kind) try { p.thumb = await shrink(dataUrl, 360, .7); } catch (e) {}
    if (this.mode === "cloud" && !kind && p.thumb) { FULL[p.id] = dataUrl; delete p.data; p.split = 1;
      return this.bg(Promise.all([this.base.collection("pfull").doc(p.id).set({ d: dataUrl }), this.pcol.doc(p.id).set(p)]), p.id); }
    if (this.mode === "demo") { this.photos.unshift(p); refresh(); }
    else if (this.mode === "local") { this.photos.unshift(p); if (!ls.set("us_photos", this.photos)) { this.photos.shift(); toast("Phone storage full — turn on sync for more photos"); return null; } refresh(); }
    else await this.pcol.doc(p.id).set(p);
    return p.id;
  },
  // uploads keep going after the window closes; the photo shows right away (Firestore shows local writes instantly)
  pending: 0,
  bg(promise, id) { this.pending++; upBar();
    promise.then(() => { this.pending--; upBar(); if (!this.pending) toast(tr("Photos uploaded")); })
      .catch(e => { this.pending--; upBar(); showErr("Photo upload failed: " + (e.code || e.message)); });
    return id; },
  async unpair() { const uid = this.user.uid, code = this.code;
    await this.fs.collection("couples").doc(code).update({ members: firebase.firestore.FieldValue.arrayRemove(uid), free: me() });
    await this.fs.collection("users").doc(uid).set({ couple: firebase.firestore.FieldValue.delete(), slot: firebase.firestore.FieldValue.delete() }, { merge: true }); },
  async delPhoto(id) {
    freeVideo(id); const vp = this.photo(id); if (vp && vp.type === "video" && this.mode === "cloud") { for (let i = 0; i < (vp.chunks || 0); i++) this.base.collection("vchunks").doc(id + "_" + i).delete().catch(() => {}); }
    if (this.mode !== "cloud") { this.photos = this.photos.filter(p => p.id !== id); if (this.mode === "local") ls.set("us_photos", this.photos); refresh(); }
    else { await this.pcol.doc(id).delete(); this.base.collection("pfull").doc(id).delete().catch(() => {}); }
  },
  photo(id) { return this.photos.find(p => p.id === id); },
  msgs: [], priv: { gifts: [], diary: [] }, liveData: {},
  setLive(k, v) { this.liveData = { ...this.liveData, [k]: { ...(this.liveData[k] || {}), [me()]: v } }; if (this.mode === "cloud") this.live.set({ [k]: { [me()]: v } }, { merge: true }).catch(() => {}); },
  async patchMsg(id, ch) { if (this.mode === "cloud") await this.base.collection("messages").doc(id).set(ch, { merge: true }); else { const m = this.msgs.find(x => x.id === id); if (m) Object.assign(m, ch); if (this.mode === "local") ls.set("us_msgs", this.msgs.slice(-500)); refresh(true); } },
  async sendMsg(t, extra) { const m = { id: uid(), t, by: me(), ts: Date.now(), ...(extra || {}) };
    if (this.mode === "cloud") await this.base.collection("messages").doc(m.id).set(m);
    else { this.msgs.push(m); if (this.mode === "local") ls.set("us_msgs", this.msgs.slice(-500)); refresh(true); } },
  async delMsg(id) { if (this.mode === "cloud") await this.base.collection("messages").doc(id).delete(); else { this.msgs = this.msgs.filter(m => m.id !== id); if (this.mode === "local") ls.set("us_msgs", this.msgs); refresh(true); } },
  savePriv() { if (this.mode === "cloud") this.fs.collection("users").doc(this.user.uid).set({ priv: clean(this.priv) }, { merge: true }).catch(e => showErr("Save failed: " + e.code));
    else if (this.mode === "local") ls.set("us_priv_" + me(), this.priv); refresh(true); },
  async addVideo(file) {
    if (this.mode === "local") { toast("Videos need sync turned on"); return null; }
    if (file.size > 25 * 1024 * 1024) { toast("Video too big — max 25 MB (about 30 seconds)"); return null; }
    const poster = await videoPoster(file), id = uid(), date = keyD(new Date(file.lastModified || Date.now()));
    const meta = { id, data: poster, thumb: poster, caption: "", date, ts: Date.now(), kind: "", album: sub.album || "", type: "video", by: me(), mime: file.type || "video/mp4" };
    if (this.mode === "demo") { meta.src = VSRC[id] = URL.createObjectURL(file); this.photos.unshift(meta); refresh(true); return id; }
    const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(",")[1]); r.onerror = rej; r.readAsDataURL(file); });
    const N = 900000, parts = Math.ceil(b64.length / N); meta.chunks = parts;
    for (let i = 0; i < parts; i++) { await this.base.collection("vchunks").doc(id + "_" + i).set({ vid: id, i, d: b64.slice(i * N, (i + 1) * N) }); toast(tr("Uploading video…") + " " + Math.round((i + 1) / parts * 100) + "%"); }
    await this.pcol.doc(id).set(meta); return id;
  },
  async videoSrc(p) { if (VSRC[p.id]) return VSRC[p.id]; if (this.mode !== "cloud") return "";
    const s = await this.base.collection("vchunks").where("vid", "==", p.id).get(); const ch = s.docs.map(d => d.data()).sort((a, b) => a.i - b.i);
    const bin = atob(ch.map(c => c.d).join("")), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    freeVideo(p.id); return VSRC[p.id] = URL.createObjectURL(new Blob([u8], { type: /^video\/[\w.+-]+$/.test(p.mime || "") ? p.mime : "video/mp4" })); },
  get album() { const pr = this.state.profile || {}, skip = new Set([pr.av1, pr.av2, pr.wall, pr.cover]), told = new Set((this.state.timeline || []).flatMap(c => c.photos && c.photos.length ? c.photos : c.photo ? [c.photo] : [])); return this.photos.filter(p => !p.kind && (told.has(p.id) || !skip.has(p.id))); } // a cover that is also in our story still counts as a photo
};
function videoPoster(file) { return new Promise(res => { const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = URL.createObjectURL(file);
  let done = false; const ok = d => { if (!done) { done = true; res(d); const u = v.src; v.onerror = null; v.removeAttribute("src"); v.load(); freeUrl(u); } }, fail = () => ok(demoPhoto("#333", "#666", "film"));
  v.onloadeddata = () => { v.currentTime = Math.min(.5, (v.duration || 1) / 2); };
  v.onseeked = () => { try { const s = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); const c = document.createElement("canvas"); c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", .75)); } catch (e) { fail(); } };
  v.onerror = fail; setTimeout(fail, 8000); }); }
function shrink(src, max, q) { return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q)); }; img.onerror = rej; img.src = src; }); }
async function updatePhoto(p, fields) { Object.assign(p, fields); if (Store.mode === "demo") { refresh(true); return; } if (Store.mode === "local") { ls.set("us_photos", Store.photos); refresh(true); } else await Store.pcol.doc(p.id).update(fields); }
// temporary file links: free the memory once they're no longer needed
const VSRC = {}, freeUrl = u => { if (/^blob:/.test(u || "")) URL.revokeObjectURL(u); };
const freeVideo = id => { if (VSRC[id]) { freeUrl(VSRC[id]); delete VSRC[id]; } };
function saveFile(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => freeUrl(u), 60000); }
// security: only allow real image/video data or https links into src/url()/href
const safeSrc = u => { u = String(u || ""); return /^(data:(image\/(png|jpeg|jpg|webp|gif|avif)|video\/(mp4|webm|quicktime));base64,[A-Za-z0-9+/=\s]+|blob:https?:\/\/[^"'()\s]+|https:\/\/[^"'()<>\s]+)$/i.test(u) ? u : ""; };
const safeHref = u => { u = String(u || "").trim(); if (/^www\./i.test(u)) u = "https://" + u; return /^https?:\/\//i.test(u) ? u : ""; };
const th = p => safeSrc(p.thumb || p.data);
const chPhotos = c => (c.photos && c.photos.length ? c.photos : (c.photo ? [c.photo] : [])).filter(id => Store.photo(id));
// full-size photo: inline (old/local/demo) or loaded once from pfull and cached; shows the thumb meanwhile
const FULL = {}, FULL_WAIT = {};
function big(p) { if (!p) return ""; if (p.data) return safeSrc(p.data); if (FULL[p.id]) return safeSrc(FULL[p.id]); loadFull(p); return safeSrc(p.thumb); }
function loadFull(p) { if (FULL_WAIT[p.id] || Store.mode !== "cloud") return FULL_WAIT[p.id];
  return FULL_WAIT[p.id] = Store.base.collection("pfull").doc(p.id).get().then(d => { const v = d.exists && d.data().d; if (v) { FULL[p.id] = v; refresh(); } return v || p.thumb; }).catch(() => p.thumb); }
// one-off: move big inline photos into pfull so the album loads fast (a few per visit)
async function migratePhotos() { if (Store.mode !== "cloud") return; let n = 0;
  for (const p of Store.photos) { if (n >= 8) break; if (p.kind || p.split || !p.data || !p.thumb || p.type === "video" || p.data.length < 150000) continue;
    try { await Store.base.collection("pfull").doc(p.id).set({ d: p.data }); FULL[p.id] = p.data; await Store.pcol.doc(p.id).update({ data: firebase.firestore.FieldValue.delete(), split: 1 }); n++; } catch (e) { break; } } }
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

function demoPhoto(c1, c2, icon) { const c = document.createElement("canvas"); c.width = 900; c.height = 600; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 900, 600); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 900, 600);
  try { x.save(); x.translate(330, 190); x.scale(10, 10); x.strokeStyle = "rgba(255,255,255,.92)"; x.lineWidth = 1.5; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(new Path2D(DP[icon] || DP.film)); x.restore(); } catch (e) {}
  return c.toDataURL("image/jpeg", .8); }
let _demoPh = null;
function demoPhotos() { if (_demoPh) return _demoPh; const t = new Date();
  const mk = (id, c1, c2, e, cap, daysAgo, album) => { const d = keyD(new Date(t - daysAgo * DAY)), data = demoPhoto(c1, c2, e); return { id, data, thumb: data, caption: cap, date: d, ts: Date.now() - daysAgo * DAY, kind: "", album }; };
  return _demoPh = [mk("d1", "#d9a08a", "#b8685f", "sunset", "Sunset at Batu Ferringhi", 20, "Penang"), mk("d2", "#8a7a8c", "#c9a9a6", "bowl", "Midnight noodles", 45, ""),
    mk("d3", "#9db08c", "#6f8c7c", "leaf", "Botanic garden walk", 80, ""), mk("d4", "#d8b07a", "#a9695c", "wheel", "Funfair night", 130, "Dates"),
    mk("d5", "#d9bd8b", "#b58a63", "coffee", "Our café", 200, "Dates"), mk("d6", "#9fb9bd", "#5f8291", "beach", "First beach trip", 300, "Penang"),
    Object.assign(mk("d7", "#7d8f74", "#4f6656", "tree", "Christmas market", 0, ""), { date: keyD(new Date(t.getFullYear() - 1, t.getMonth(), t.getDate())), by: 2 })]; }
function demoMsgs() { const n = Date.now(); return [{ id: "m1", t: "Good morning, did you sleep well?", by: 2, ts: n - 5 * 36e5 }, { id: "m2", t: "Yes! Dreamt about the beach trip", by: 1, ts: n - 4.9 * 36e5 }, { id: "m3", t: "Dinner tonight? I'll pick the place", by: 2, ts: n - 3600e3 }]; }
const DEMO_LETTER = "I wanted one quiet place that is only ours.\n\nEvery photo here is a day I would live again. The pages after that are empty on purpose, because I want to fill them with you.\n\nThank you for choosing me, on the easy days and the hard ones.";
function demoState() { const t = new Date(), k = n => keyD(new Date(t - n * DAY)), s = DEFAULT();
  s.profile = { n1: "You", n2: "Partner", met: k(820), start: k(700), b1: keyD(new Date(t.getFullYear() - 21, t.getMonth(), t.getDate() + 12)), b2: keyD(new Date(t.getFullYear() - 21, t.getMonth() + 2, 3)), cover: "d1" };
  s.timeline = [{ id: "t1", date: k(300), title: "Our first trip", text: "Penang — cendol by the sea and getting lost in George Town.", photo: "d6", loc: { lat: 5.4141, lng: 100.3288, name: "George Town, Penang" } }, { id: "t2", date: k(130), title: "Funfair night", text: "You won me the ugliest teddy bear. I love it.", photo: "d4", loc: { lat: 3.1478, lng: 101.7106, name: "Kuala Lumpur" }, by: 2 }, { id: "t3", date: k(20), title: "Sunset dinner", text: "", photo: "d1", loc: { lat: 4.4718, lng: 101.3762, name: "Cameron Highlands" } }];
  s.bucket = [{ id: "b1", t: "Watch sunrise at Cameron Highlands", done: true, doneAt: k(60) }, { id: "b2", t: "Visit Japan together", done: false }, { id: "b3", t: "Learn to cook nasi lemak", done: false }, { id: "b4", t: "Stargazing night", done: true, doneAt: k(10) }];
  s.notes = [{ id: "n1", t: "Good luck for your exam today! You got this", by: 2, d: k(1), c: 1 }, { id: "n2", t: "Thank you for the coffee this morning", by: 1, d: k(3), c: 0 }];
  s.events = [{ id: "e1", title: "Concert date", date: keyD(new Date(t.getTime() + 9 * DAY)), yearly: false, by: 2 }];
  s.moods[keyD()] = { 2: "adore" }; s.answers[k(1)] = { 1: "Your laugh when you're tired.", 2: "When you hold my hand without saying anything." };
  s.answers[keyD()] = { 2: "A small café by the beach, every weekend." };
  s.reasons = [{ id: "r1", t: "You always remember the little things.", by: 1 }, { id: "r2", t: "You make ordinary days feel special.", by: 2 }];
  s.letters = [{ id: "l1", title: "Open on our 2nd anniversary", t: "secret", open: keyD(new Date(t.getTime() + 30 * DAY)), by: 2 }];
  s.quiz = [{ id: "q1", q: "What's my favourite food?", a: "Sushi", by: 2 }];
  s.opening = { 2: { id: "o1", title: "", body: DEMO_LETTER, sign: "", at: Date.now(), opened: 0 } };
  s.places = [];
  s.wish = { 1: [{ id: "w1", t: "Polaroid camera", link: "" }], 2: [{ id: "w2", t: "Concert tickets", link: "" }, { id: "w3", t: "Matching rings", link: "", got: false }] };
  s.timeline.push({ id: "t0", date: keyD(new Date(t.getFullYear() - 1, t.getMonth(), t.getDate())), title: "Our first Christmas market", text: "Hot chocolate and too many fairy lights.", photo: "d7", by: 2 }); s.song = ""; s.nudges = { [keyD()]: { 2: 3 } };
  return s; }
const S = () => Store.state;
const me = () => ls.get("us_me", 1);
const other = () => (me() === 1 ? 2 : 1);
const nm = i => (S().profile ? (i === 1 ? S().profile.n1 : S().profile.n2) : "") || (i === 1 ? "Me" : "You");
const bdayT = i => { const n = String(nm(i)).trim(); return i === 1 && /^(you|me|你|我)$/i.test(n) ? "Your birthday" : `${n}'s birthday`; };

// demo content only: swap whole strings for their Chinese version
function demoTr(o) { if (lang() !== "zh") return o; const M = window.ZH_DEMO || {};
  if (typeof o === "string") return M[o] || o; if (Array.isArray(o)) return o.map(demoTr);
  if (o && typeof o === "object") Object.keys(o).forEach(k => { o[k] = demoTr(o[k]); }); return o; }

// ───────── navigation ─────────
let tab = "home";
const sub = { memories: "timeline", together: "bucket" };
const views = {};
const ORDER = ["home", "memories", "plans", "chat", "me", "her", "us"];
const US_PAGES = ["fun"]; let usPage = null;
// pages and sub-pages pass each other sideways: 14px and a fade, in the direction of the tab
const calmNow = () => matchMedia("(prefers-reduced-motion: reduce)").matches, SLIDE = { duration: 220, easing: "cubic-bezier(.32,.72,0,1)" };
function slideIn(els, back) { els.forEach(e => e.animate && e.animate([{ opacity: 0, translate: `${back ? -14 : 14}px 0` }, { opacity: 1, translate: "0 0" }], SLIDE)); }
// the page being left is kept for a moment, behind the new one and out of reach
function slideOut(nodes, host, seen, height, back) { $$(".page-out").forEach(x => x.remove()); const o = document.createElement("div"); o.className = "page-out"; o.inert = true; o.setAttribute("aria-hidden", "true"); o.style.top = "0px"; o.style.height = Math.max(0, height) + "px"; o.append(...nodes); host.appendChild(o); o.style.top = seen - nodes[0].getBoundingClientRect().top + "px"; // exactly where it was on screen
  const done = () => o.remove(); o.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: `${back ? 14 : -14}px 0` }], { ...SLIDE, duration: 150, fill: "forwards" }).finished.then(done, done); }
function transition(fn, back) { const el = $("#screen"), old = el.firstElementChild; if (!old || !old.animate || calmNow()) return fn();
  const seen = old.getBoundingClientRect().top, w = old.offsetWidth; old.remove(); fn(); const nw = el.firstElementChild; if (!nw) return;
  slideOut([old], el, seen, innerHeight - seen + 20, back); $(".page-out").style.width = w + "px"; slideIn([nw], back); }
// every page opens at its top; the second pass beats a phone swipe that is still gliding
function toTop() { const z = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" }); z(); requestAnimationFrame(z); }
function go(t) { if (t === "together") t = "plans"; if (US_PAGES.includes(t)) { const same = tab === "us" && usPage === t; usPage = t; if (tab === "us") { if (!same) transition(() => { toTop(); render(true); toTop(); }); return; } t = "us"; }
  else if (t === "us" && tab === "us" && usPage) { usPage = null; transition(() => { toTop(); render(true); toTop(); }, true); return; }
  if (t === tab) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  const back = ORDER.indexOf(t) < ORDER.indexOf(tab); tab = t;
  $$("#tabbar [data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === t)); placeInd(true); haptic();
  transition(() => { toTop(); render(true); toTop(); }, back); }
// keep tab / sub-tab / scroll / unread state across the reload a language switch needs
function saveResume() { try { const seen = ls.get("us_seen", 0), unread = Store.msgs.filter(m => m.by !== me() && m.ts > seen).length;
  sessionStorage.setItem("us_resume", JSON.stringify({ tab, usPage, sub, y: window.scrollY, unread, at: Date.now() })); } catch (e) {} }
function applyResume() { let r = null; try { r = JSON.parse(sessionStorage.getItem("us_resume") || "null"); sessionStorage.removeItem("us_resume"); } catch (e) {}
  if (!r || Date.now() - r.at > 60000) return false;
  if (ORDER.includes(r.tab)) tab = r.tab; usPage = US_PAGES.includes(r.usPage) ? r.usPage : null;
  if (r.sub && typeof r.sub === "object") Object.keys(r.sub).forEach(k => { if (typeof r.sub[k] === "string") sub[k] = r.sub[k]; });
  $$("#tabbar [data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  if (!r.unread) { const l = Store.msgs[Store.msgs.length - 1]; if (l) ls.set("us_seen", l.ts); }
  requestAnimationFrame(() => window.scrollTo({ top: r.y || 0 })); return true; }
function countUp() { const n = $(".phero .n"); if (!n || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const end = +n.textContent.replace(/\D/g, ""); const t0 = performance.now(), D = 1400;
  const step = t => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 4); n.textContent = Math.round(end * e).toLocaleString(); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
// tilt + spotlight + cursor glow + ripple
const glow = document.createElement("div"); glow.id = "glow"; glow.style.display = "none";
let gx = 0, gy = 0, tx = 0, ty = 0;
addEventListener("pointermove", e => { tx = e.clientX - 260; ty = e.clientY - 260;
  const c = e.target.closest && e.target.closest(".tilt"); $$(".tilt.hov").forEach(o => { if (o !== c) { o.classList.remove("hov"); o.style.transform = ""; } });
  if (!c || e.pointerType !== "mouse") return; const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  c.classList.add("hov"); c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
  const k = Math.min(1, 260 / r.width) * 7; c.style.transform = `perspective(900px) rotateX(${(.5 - py) * k}deg) rotateY(${(px - .5) * k}deg) translateY(-4px)`; }, { passive: true });
document.addEventListener("pointerleave", () => $$(".tilt.hov").forEach(o => { o.classList.remove("hov"); o.style.transform = ""; }));

let lastClick = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener("pointerdown", e => { lastClick = { x: e.clientX, y: e.clientY };
  const c = null; if (!c) return; const r = c.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
  const rp = document.createElement("span"); rp.className = "ripple"; rp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  if (getComputedStyle(c).position === "static") c.style.position = "relative"; c.style.overflow = "hidden"; c.appendChild(rp); setTimeout(() => rp.remove(), 700); }, { passive: true });
// menu highlight: glides on a tap, jumps on load / resize. Its target is worked out, not measured mid-animation
let indKey = "";
function placeInd(glide) { const bar = $("#tabbar"), i = $("#tabInd"), b = $("button.active", bar); if (!b || !i) return; let x, y, w, h;
  if (innerWidth < 900) { // phone: the open tab is GROW times as wide; aim for where it will be, not where it is mid-slide
    const bs = $$("[data-tab]", bar), c = getComputedStyle(bar), pl = parseFloat(c.paddingLeft), G = parseFloat(c.getPropertyValue("--grow")) || 1, u = (bar.clientWidth - pl - parseFloat(c.paddingRight)) / (bs.length - 1 + G); x = pl + bs.indexOf(b) * u; w = u * G; y = b.offsetTop; h = b.offsetHeight; }
  else { x = b.offsetLeft; y = b.offsetTop; w = b.offsetWidth; h = b.offsetHeight; }
  if (!w) return; const k = [x, y, w, h].map(v => Math.round(v * 10)).join(); if (k === indKey) return;
  const go = glide === true && indKey; indKey = k; if (!go) bar.classList.add("snap"); else droplet(i, innerWidth >= 900);
  i.style.translate = `${x}px ${y}px`; i.style.width = w + "px"; i.style.height = h + "px";
  if (!go) { i.offsetWidth; bar.classList.remove("snap"); } }
const ACCENTS = ["#ff2d55", "#ff3b30", "#af52de", "#007aff", "#34c759", "#ff9500"];
// colours saved by older versions keep their place, in the system palette
const OLD_ACCENT = { "#ff2d6f": 0, "#e11d48": 1, "#a855f7": 2, "#3b82f6": 3, "#10b981": 4, "#f97316": 5, "#d64560": 0, "#a8433b": 1, "#80608f": 2, "#4f6f8f": 3, "#5a7a58": 4, "#b0622e": 5 };
const accentOf = c => !c ? ACCENTS[0] : c in OLD_ACCENT ? ACCENTS[OLD_ACCENT[c]] : c;
const WALLS = { rose: "Warm", ocean: "Sky", sunset: "Peach", mint: "Mint", lavender: "Lavender", night: "Graphite" };
function applyTheme() { const t = ls.get("us_theme", {}); document.documentElement.style.setProperty("--accent", accentOf(t.accent)); document.body.dataset.wall = t.wall || "rose"; if (window.setMode) setMode(t.mode); }
function applyWall() { const p = S().profile, ph = p && p.wall && Store.photo(p.wall), w = $("#wall"); w.classList.toggle("has-photo", !!ph); if (ph) $("#wallPhoto").style.backgroundImage = `url("${safeSrc(ph.data)}")`; }
function morph(from, to) {
  if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) { from.replaceWith(to.cloneNode(true)); return; }
  if (from.nodeType === 3) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
  if (from.nodeType !== 1) return;
  if (from.dataset && from.dataset.keep && to.dataset && to.dataset.keep === from.dataset.keep) return;
  for (const at of [...from.attributes]) if (!to.hasAttribute(at.name) && at.name !== "style") from.removeAttribute(at.name);
  for (const at of [...to.attributes]) { const v = at.name === "placeholder" || at.name === "aria-label" ? tr(at.value) : at.value; if (from.getAttribute(at.name) !== v) from.setAttribute(at.name, v); }
  if ((from.tagName === "INPUT" || from.tagName === "TEXTAREA") && from === document.activeElement) return;
  // blank text between tags is skipped, otherwise neighbours get paired with each other
  const real = n => n.nodeType !== 3 || n.nodeValue.trim(), fc = [...from.childNodes].filter(real), tc = [...to.childNodes].filter(real);
  tc.forEach((t, i) => { if (fc[i]) morph(fc[i], t); else from.appendChild(t.cloneNode(true)); });
  for (let i = tc.length; i < fc.length; i++) fc[i].remove();
}
// smooth list changes (FLIP): items glide to their new spot
function flipSnap(el) { const m = new Map(); $$("[data-id]", el).forEach(e => { if (e.offsetParent) m.set(e.dataset.id + "|" + (e.dataset.act || e.className), e.getBoundingClientRect()); }); return m; }
function flipPlay(el, before) { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  $$("[data-id]", el).forEach(e => { const k = e.dataset.id + "|" + (e.dataset.act || e.className), r0 = before.get(k);
    if (!r0) { if (e.offsetParent && e.closest(".list,.tl,.notes,.gallery,.tiles")) e.animate([{ opacity: 0, transform: "scale(.96) translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" }); return; }
    const r1 = e.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.32,.72,0,1)" }); }); }
function render(anim) {
  const el = $("#screen");
  fabSync();
  if (S() && !S().profile) { el.innerHTML = `<div class="still"><div class="card empty">Setting up your page…</div></div>`;
    if (!render._setup) { render._setup = 1; Gate.setup().then(() => { render._setup = 0; render(true); }); } return; }
  let inner; try { inner = views[tab](); } catch (e) { showErr("Render " + tab + ": " + e.message); console.error(e); inner = `<div class="card empty">Something went wrong showing this page.<br><small>${esc(e.message)}</small></div>`; }
  const html = `<div class="${anim ? "view" : "still"}">${inner}</div>`;
  if (anim || !el.firstElementChild) { el.innerHTML = html; }
  else { const before = flipSnap(el); const t = document.createElement("div"); t.innerHTML = html; morph(el.firstElementChild, t.firstElementChild); flipPlay(el, before); }
  $$(".widgets>*,.tiles>*,.gallery>*,.tl>*", el).forEach((c, i) => { c.style.setProperty("--i", i); if (!anim) c.style.animation = "none"; });

  if (tab === "us" && !usPage) bindSettings(el);
  { const hl = $('#tabbar [data-tab="her"] span:last-child'); if (hl) hl.textContent = tr("Partner"); }
  if (anim && !render._counted && $(".phero .n")) { render._counted = 1; countUp(); }
  bind(el);
  placePills(); placeInd(); applyWall(); afterRender();
}
function afterRender() { if (tab === "memories" && sub.memories === "places") initMap(); if (tab === "chat") { const l = $("#chatList"); if (l) l.scrollTop = l.scrollHeight; markChatSeen(); } if (tab === "plans" && sub.together === "dates") spinUI(); updateBadges(); }
let refreshQueued = false;
function refresh(force) {
  if (document.querySelector(".tilt.hov") && !force) { clearTimeout(refresh._t); refresh._t = setTimeout(() => refresh(force), 400); return; }
  if (!Store.ready || refreshQueued) return;
  const a = document.activeElement;
  if (!force && a && /INPUT|TEXTAREA/.test(a.tagName) && $("#screen").contains(a)) return; // don't wipe what you're typing
  refreshQueued = true; requestAnimationFrame(() => { refreshQueued = false; render(false); });
}
$$("#tabbar [data-tab]").forEach(b => b.addEventListener("click", () => go(b.dataset.tab)));
$("#fab").addEventListener("click", () => { haptic(); actions.fab(); });

function seg(name, items) {
  const cur = sub[name];
  return `<div class="seg" data-seg="${name}"><span class="pill"></span>${items.map(([k, l]) => `<button data-segk="${k}" class="${k === cur ? "on" : ""}">${l}</button>`).join("")}</div>`;
}
function fabSync() { const f = $("#fab"); if (!f) return; f.hidden = ["chat", "us", "her"].includes(tab) || (tab === "plans" && sub.together === "notes") || (tab === "me" && sub.me === "diary"); }
function swapBelowSeg() {
  fabSync();
  const el = $("#screen"), oldSeg = $(".seg", el), calm = calmNow();
  const tmp = document.createElement("div"); tmp.innerHTML = `<div class="still">${views[tab]()}</div>`;
  const newSeg = $(".seg", tmp);
  if (!oldSeg || !newSeg || oldSeg.dataset.seg !== newSeg.dataset.seg || oldSeg.parentNode.children.length === 0) {
    el.innerHTML = tmp.innerHTML; bind(el); placePills(); placeInd(); afterRender();
    const s = $(".seg", el); let n = s && s.nextElementSibling; while (n) { n = n.nextElementSibling; } return;
  }
  // keep title + segmented bar; only replace what is below it
  const segs = $$("button[data-segk]", oldSeg), was = segs.findIndex(b => b.classList.contains("on")), now = segs.findIndex(b => b.dataset.segk === sub[oldSeg.dataset.seg]), moves = !calm && was >= 0 && was !== now, box = oldSeg.parentNode, left = [];
  const first = oldSeg.nextElementSibling, seen = first ? first.getBoundingClientRect().top : 0;
  let n = first; while (n) { const x = n.nextElementSibling; n.remove(); if (!n.classList.contains("page-out") && n.type !== "file") left.push(n); n = x; }
  const add = []; let m = newSeg.nextElementSibling; while (m) { add.push(m); m = m.nextElementSibling; }
  add.forEach(f => { oldSeg.parentNode.appendChild(f); });
  // anything before the bar that changed (e.g. header buttons) is swapped quietly
  const oldTop = [...oldSeg.parentNode.children].filter(c => c !== oldSeg && !add.includes(c));
  const newTop = [...newSeg.parentNode.children].filter(c => c !== newSeg && !add.includes(c) && c.parentNode === newSeg.parentNode);
  const patch = (o, nw) => { if (!nw || o.outerHTML === nw.outerHTML) return;
    if (o.tagName === nw.tagName && o.className === nw.className && o.children.length && o.children.length === nw.children.length) { [...o.children].forEach((c, i) => patch(c, nw.children[i])); return; }
    nw.style.animation = "none"; o.replaceWith(nw); };
  oldTop.forEach((o, i) => patch(o, newTop[i]));
  $$("button[data-segk]", oldSeg).forEach(b => b.classList.toggle("on", sub[oldSeg.dataset.seg] === b.dataset.segk));
  bind(el); placePills(); afterRender();
  if (moves && left.length) { slideOut(left, box, seen, innerHeight - seen + 20, now < was); slideIn(add.filter(x => x.isConnected), now < was); }
}
// segments are equal-width, so the pill is one segment wide and moves by whole steps of itself.
// It remembers where it was: if a render replaced it, it starts at the old step and glides to the new one.
const pillAt = {};
// a drop of liquid: it stretches along the way it travels, then settles
let letGo = 0;
function droplet(el, tall) { if (!el.animate || calmNow() || performance.now() < letGo) return; const s = (along, across) => tall ? `${across} ${along}` : `${along} ${across}`;
  el.animate([{ scale: "1 1" }, { scale: s(1.16, .88), offset: .3, easing: "ease-in-out" }, { scale: s(.965, 1.035), offset: .72, easing: "ease-in-out" }, { scale: "1 1" }], { duration: 460, easing: "ease-out" }); }
function placePills() { $$(".seg,.choice[data-ch]").forEach(s => { const p = $(".pill", s), bs = $$("button", s), i = bs.findIndex(b => b.classList.contains("on")); if (!p) return;
  p.style.display = i < 0 ? "none" : ""; if (i < 0) return; const key = s.dataset.seg || s.dataset.ch, at = n => { p.style.translate = `${n * 100}% 0`; };
  p.style.width = `calc((100% - 6px) / ${bs.length})`;
  if (!p._on) { p._on = 1; const was = pillAt[key]; p.style.transition = "none"; at(was === undefined || was >= bs.length ? i : was); p.offsetWidth; p.style.transition = ""; }
  if (pillAt[key] !== undefined && pillAt[key] !== i) droplet(p); at(i); pillAt[key] = i; }); }
window.addEventListener("resize", () => { placePills(); placeInd(); });
// after a drag the highlight glides from where it was let go (glass.js)
addEventListener("glass:settle", e => { letGo = performance.now() + 120; indKey = "let go"; if (e.detail === "back") { placeInd(true); placePills(); } });
// phone bar: smaller while you scroll down, back as soon as you scroll up or reach the top
{ let last = 0, queued = false, small = false; const set = v => { if (v !== small) { small = v; document.body.classList.toggle("bar-small", v); } };
  addEventListener("scroll", () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; const y = window.scrollY, end = document.documentElement.scrollHeight - innerHeight;
    if (innerWidth >= 900 || calmNow() || y <= 80) { last = Math.max(0, y); return set(false); }
    if (y > end - 2) { last = end; return; } // ignore the bounce at the very bottom
    if (y > last + 6) { set(true); last = y; } else if (y < last - 3) { set(false); last = y; } }); }, { passive: true }); }
// lets iPhone Safari show the pressed state
document.addEventListener("touchstart", () => {}, { passive: true });
// menu highlight: follow real size changes, and jump (not slide) when the menu swaps between side bar and bottom bar
if (window.ResizeObserver) { const ro = new ResizeObserver(() => placeInd()); [$("#tabbar"), ...$$("#tabbar button")].forEach(e => e && ro.observe(e)); }
matchMedia("(min-width:900px)").addEventListener("change", () => { const t = $("#tabbar"); t.classList.add("snap"); placePills(); placeInd(); setTimeout(() => { placeInd(); requestAnimationFrame(() => t.classList.remove("snap")); }, 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { placePills(); placeInd(); });

// generic click delegation by data-act
const actions = {};
function bind(root) {
  $$("[data-segk]", root).forEach(b => b.onclick = () => { const k = b.closest(".seg").dataset.seg; if (sub[k] === b.dataset.segk) return; sub[k] = b.dataset.segk; haptic(); swapBelowSeg(); });
  $$("[data-act]", root).forEach(b => { if (b._bound) return; b._bound = true;
    const ev = b.tagName === "FORM" ? "submit" : b.type === "file" ? "change" : "click";
    b.addEventListener(ev, e => { if (ev === "submit") e.preventDefault(); const f = actions[b.dataset.act]; if (f) f(b, e); });
  });
}

// ───────── sheets ─────────
function sheet(title, html, mount, opts = {}) {
  const root = $("#sheet-root");
  const bd = document.createElement("div"); bd.className = "backdrop";
  const sh = document.createElement("div"); sh.className = "sheet" + (opts.cls ? " " + opts.cls : "");
  sh.innerHTML = `<div class="grab"></div><div class="sh"><span style="width:34px"></span><h3>${esc(title)}</h3><button data-x aria-label="Close">${ic("x")}</button></div><div class="sb">${html}</div>`;
  sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", title); sh.tabIndex = -1;
  const from = document.activeElement;
  sh.addEventListener("keydown", e => { if (e.key !== "Tab") return; const f = $$("button,input,select,textarea,a[href],summary", sh).filter(x => !x.disabled && x.offsetParent); if (!f.length) return;
    const first = f[0], last = f[f.length - 1], at = document.activeElement; if (e.shiftKey && (at === first || at === sh)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); } });
  root.append(bd, sh); sh.focus({ preventScroll: true });
  const vw = innerWidth, vh = innerHeight; sh.style.setProperty("--ox", (lastClick.x - (vw - Math.min(620, vw)) / 2) + "px"); sh.style.setProperty("--oy", (lastClick.y - vh * .08) + "px");
  sh.getBoundingClientRect(); requestAnimationFrame(() => { bd.classList.add("show"); sh.classList.add("show"); });
  const esc_ = e => { if (e.key === "Escape" && sh === [...document.querySelectorAll(".sheet.show")].pop()) close(); }; document.addEventListener("keydown", esc_);
  const close = () => { document.removeEventListener("keydown", esc_); if (from && from.isConnected && from !== document.body && sh.contains(document.activeElement)) from.focus({ preventScroll: true }); bd.classList.remove("show"); sh.classList.add("closing"); sh.classList.remove("show"); setTimeout(() => { bd.remove(); sh.remove(); sh.dispatchEvent(new Event("closed")); }, 380); };
  bd.onclick = close; $("[data-x]", sh).onclick = close;
  // swipe down to close
  let y0 = null; const grab = $(".grab", sh), head = $(".sh", sh);
  [grab, head].forEach(g => {
    g.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; sh.classList.add("drag"); }, { passive: true });
    g.addEventListener("touchmove", e => { if (y0 == null) return; const dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translate(-50%,${dy}px)`; }, { passive: true });
    g.addEventListener("touchend", e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; sh.classList.remove("drag"); sh.style.transform = ""; y0 = null; if (dy > 110) close(); });
  });
  bind(sh);
  mount && mount(sh, close);
  return close;
}

// ═════════════ HOME ═════════════
const WIDGETS = [["mood", "smile", "Mood"], ["love", "heart", "Thinking of you"], ["next", "cal", "Next date / anniversary"], ["q", "flame", "Daily question"]];
function widgetOrder() { const all = WIDGETS.map(w => w[0]); let o = ls.get("us_widgets"); if (!Array.isArray(o)) o = ["mood", "love", "next", "q"]; return o.filter(k => all.includes(k)); }
actions.editWidgets = () => { let o = widgetOrder();
  const draw = sh => { $("#wl", sh).innerHTML = [...o, ...WIDGETS.map(w => w[0]).filter(k => !o.includes(k))].map(k => { const w = WIDGETS.find(x => x[0] === k), on = o.includes(k), i = o.indexOf(k);
      return `<div class="row wrow${on ? "" : " off"}"><span class="w-ic">${art(w[1])}</span><div class="grow t">${tr(w[2])}</div>${on ? `<button class="icon-btn sm" data-up="${k}" aria-label="${tr("Move up")}: ${tr(w[2])}" ${i === 0 ? "disabled" : ""}>↑</button><button class="icon-btn sm" data-dn="${k}" aria-label="${tr("Move down")}: ${tr(w[2])}" ${i === o.length - 1 ? "disabled" : ""}>↓</button>` : ""}<label class="sw"><input type="checkbox" data-on="${k}" ${on ? "checked" : ""}><i></i></label></div>`; }).join("");
    $$("[data-up]", sh).forEach(b => b.onclick = () => { const i = o.indexOf(b.dataset.up); [o[i - 1], o[i]] = [o[i], o[i - 1]]; save(sh); });
    $$("[data-dn]", sh).forEach(b => b.onclick = () => { const i = o.indexOf(b.dataset.dn); [o[i + 1], o[i]] = [o[i], o[i + 1]]; save(sh); });
    $$("[data-on]", sh).forEach(c => c.onchange = () => { const k = c.dataset.on; o = c.checked ? [...o, k] : o.filter(x => x !== k); save(sh); }); };
  const save = sh => { ls.set("us_widgets", o); draw(sh); render(false); };
  sheet(tr("What's on this page"), `<p class="cap" style="margin:0 0 12px">${tr("Choose what you see here, and in what order.")}</p><div class="list" id="wl"></div>`, sh => draw(sh)); };
views.home = () => {
  const alb = Store.album;
  const p = S().profile, start = parseD(p.start || keyD()), now = new Date();
  const d = Math.max(0, daysBetween(start, today0()));
  const tk = keyD(), mood = S().moods[tk] || {}, ans = S().answers[tk] || {};
  const av = i => { const ph = p["av" + i] && Store.photo(p["av" + i]); return `<div class="avatar" style="${ph ? `background-image:url(&quot;${safeSrc(ph.data)}&quot;)` : ""}">${ph ? "" : esc((nm(i)[0] || "?").toUpperCase())}</div>`; };
  const up = upcoming();
  const nx = up[0];
  const ann = up.find(u => u.e === "ring") || nx;
  const annPct = ann ? Math.max(.03, 1 - ann.n / 365) : 0;
  const rnd = alb.length ? alb[Math.floor(Date.now() / 36e5) % alb.length] : null;
  const nud = (S().nudges || {})[tk] || {};
  const bk = S().bucket, bdone = bk.filter(x => x.done).length, bpct = bk.length ? bdone / bk.length : 0;
  const lastNote = S().notes[S().notes.length - 1];
  const ring = (pct, label) => { const C = 2 * Math.PI * 38; return `<div class="ring"><svg viewBox="0 0 86 86"><circle class="bg" cx="43" cy="43" r="38"/><circle class="fg" cx="43" cy="43" r="38" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg><div class="c">${label}</div></div>`; };
  const WG = {
    mood: () => `<button class="w w-s" data-act="moodSheet"><div class="wl">${ic("smile")} Mood</div>
      <div class="mood-pair"><div><div class="e">${fi(mood[1])}</div><div class="who">${esc(nm(1))}</div></div><div><div class="e">${fi(mood[2])}</div><div class="who">${esc(nm(2))}</div></div></div></button>`,
    love: () => `<div class="w w-s"><div class="wl">${ic("heart")} Thinking of you</div>
      <div class="wb" style="justify-content:center"><button class="nudge-btn" data-act="nudge" aria-label="Send love">${ic("heartf")}</button>
      <div class="cap" style="text-align:center;margin-top:8px">${nud[other()] ? `${esc(nm(other()))} sent ${nud[other()]} ${nud[other()] === 1 ? "heart" : "hearts"} today` : `Send a little love`}</div></div></div>`,
    next: () => `<button class="w w-s" data-act="goCal"><div class="wl">${ic("cal")} ${ann ? (ann.e === "ring" ? "Anniversary" : esc(ann.t)) : "Next"}</div>${ann ? ring(annPct, ann.n) : ""}<div class="cap" style="text-align:center">${ann ? (ann.n === 0 ? "Today!" : "days to go") : ""}</div></button>`,
    q: () => `<button class="w w-s" data-act="qSheet"><div class="wl">${ic("flame")} Daily question</div>
      <div class="wb"><div class="big">${streak()}<span style="font-size:22px">${art("flame")}</span></div><div class="cap">${ans[me()] ? (ans[other()] ? "Both answered — tap to read" : `Waiting for ${esc(nm(other()))}`) : "Answer today's question"}</div></div></button>`
  };
  const order = widgetOrder();
  return `
  <div class="top"><div><div class="date-sub">${now.toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" })}</div><h1 class="large">Hi, ${esc(nm(me()))}</h1></div>
  <div class="top-btns"><button class="icon-btn" data-act="search" aria-label="Search">${ic("search")}</button></div></div>
  ${Store.mode === "cloud" && Store.members && Store.members.length < 2 ? `<div class="invite"><span class="inv-t">${ic("users")} <span>${tr("Invite partner")}</span></span><b>${esc(Store.code)}</b><button class="btn small sec" data-act="copyCode" aria-label="${tr("Copy code")}">${tr("Copy")}</button></div>` : ""}
  ${(() => { const s = up.filter(u => u.n <= 1); return s.length ? `<div class="banner">${s.map(u => `<span>${art(u.e)} <b>${esc(u.t)}</b> · ${inDays(u.n)}</span>`).join("")}</div>` : ""; })()}
  ${(() => { const cv = (Store.mode === "demo" && p.cover === "d1") ? null : (p.cover && Store.photo(p.cover)) || alb[0]; return `<section class="phero${cv ? " has" : ""}" style="${cv ? `--img:url(&quot;${big(cv)}&quot;)` : ""}">
    <div class="phero-in">
      <div class="couple"><div class="avs">${av(1)}${av(2)}</div><div class="names">${esc(nm(1))} &amp; ${esc(nm(2))}</div></div>
      ${p.start ? `${lang() === "zh" ? `<div class="l l-pre">在一起</div>` : ""}<div class="n">${d.toLocaleString()}</div><div class="l">${lang() === "zh" ? `天 · 从 ${fmtD(p.start)} 开始` : `days together · since ${fmtD(p.start)}`}</div>` : ""}
      ${p.met && parseD(p.met) <= today0() ? `<div class="known">${daysBetween(parseD(p.met), today0()).toLocaleString()} days since we met</div>` : ""}
      ${p.start ? `<div class="ticker" id="ticker">${tickerChips()}</div>` : ""}
    </div>
    ${cv ? "" : `<button class="phero-add" data-act="settings">＋ Choose our cover photo</button>`}
  </section>`; })()}
  <div class="widgets">${order.map(k => WG[k] ? WG[k]() : "").join("")}</div>
  <button class="edit-w" data-act="editWidgets">${ic("edit")} ${tr("Rearrange this page")}</button>
  ${onThisDayV()}`;
};
function onThisDay() { const t = new Date(), md = keyD(t).slice(5), y = t.getFullYear(), out = [];
  Store.album.forEach(p => { if (p.date && p.date.slice(5) === md && +p.date.slice(0, 4) < y) out.push({ y: +p.date.slice(0, 4), ph: p, t: p.caption }); });
  S().timeline.forEach(c => { if (c.date && c.date.slice(5) === md && +c.date.slice(0, 4) < y && !out.some(o => o.ph && o.ph.id === c.photo)) out.push({ y: +c.date.slice(0, 4), ph: c.photo && Store.photo(c.photo), t: c.title }); });
  return out.sort((a, b) => b.y - a.y); }
function onThisDayV() { const o = onThisDay(); if (!o.length) return "";
  const y = new Date().getFullYear();
  return `<div class="section-h" style="margin-top:4px">On this day</div><div class="otd">${o.map(x => `<button class="otd-card" ${x.ph ? `data-act="openPhoto" data-id="${x.ph.id}"` : `data-act="goStory"`}>
    ${x.ph ? `<img src="${th(x.ph)}" alt="" loading="lazy">` : `<div class="otd-ph">${ic("book")}</div>`}<div class="otd-in"><b>${y - x.y} ${y - x.y > 1 ? "years" : "year"} ago</b><span>${esc(x.t || "")}</span></div></button>`).join("")}</div>`; }
actions.goStory = () => { sub.memories = "timeline"; go("memories"); };
function tickerChips() { const t = tickerText().split(" · "); return t.map(x => `<span class="chip">${x}</span>`).join(""); }
function streak() { let n = 0, d = today0(); const A = S().answers; const both = k => A[k] && A[k][1] && A[k][2];
  if (!both(keyD(d))) d = new Date(d - DAY); while (both(keyD(d))) { n++; d = new Date(d - DAY); } return n; }
function tickerText() {
  const p = S().profile; if (!p || !p.start) return ""; const st = parseD(p.start), n = new Date();
  let y = n.getFullYear() - st.getFullYear(), m = n.getMonth() - st.getMonth(), dd = n.getDate() - st.getDate();
  if (dd < 0) { m--; dd += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; }
  const secs = Math.floor((n - st) / 1000);
  const hh = String(n.getHours()).padStart(2, "0"), mm = String(n.getMinutes()).padStart(2, "0"), ss = String(n.getSeconds()).padStart(2, "0");
  return `${y ? y + "y " : ""}${m}m ${dd}d · ${secs.toLocaleString()} sec · ${hh}:${mm}:${ss}`;
}
setInterval(() => { const t = $("#ticker"); if (t) t.innerHTML = tickerChips(); const c = $("#lockClock"); if (c) c.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }, 1000);

function upcoming() {
  const p = S().profile, t = today0(), out = [];
  const add = (t2, d, e, c) => d && out.push({ t: t2, d, n: daysBetween(t, d), e, c });
  const st = parseD(p.start);
  const an = st && nextYearly(p.start); if (an) { const yrs = an.getFullYear() - st.getFullYear(); if (yrs > 0) add(`${yrs} year anniversary`, an, "ring", "#ff2d55"); }
  const dd = st ? daysBetween(st, t) : 999, next100 = (Math.floor(dd / 100) + 1) * 100;
  if (st) add(`${next100.toLocaleString()} days together`, new Date(st.getTime() + next100 * DAY), "medal", "#bf5af2");
  // monthly "monthsary" for the first year
  if (st && dd < 365) { const md = (y, mo) => new Date(y, mo, Math.min(st.getDate(), new Date(y, mo + 1, 0).getDate())); let m = md(t.getFullYear(), t.getMonth()); if (m < t) m = md(t.getFullYear(), t.getMonth() + 1); add("Monthsary", m, "moon", "#5e5ce6"); }
  if (p.met) { const mn = nextYearly(p.met), y = mn && mn.getFullYear() - parseD(p.met).getFullYear(); if (y > 0) add(`${y} year${y > 1 ? "s" : ""} since we met`, mn, "sparkle", "#f59e0b"); }
  if (p.b1) add(bdayT(1), nextYearly(p.b1), "cake", "#ff9500");
  if (p.b2) add(bdayT(2), nextYearly(p.b2), "cake", "#ff9500");
  S().events.forEach(ev => { const d = ev.yearly ? nextYearly(ev.date) : parseD(ev.date); if (d && d >= t) add(ev.title, d, ev.yearly ? "repeat" : "cal", "#007aff"); });
  return out.sort((a, b) => a.n - b.n);
}

actions.moodSheet = () => sheet("How's your heart today?", `<div class="pair" id="mp"></div><div class="moods" style="margin-top:16px">${window.MOODS.map(m => `<button data-m="${m}" aria-label="${esc(tr(FACE_L[m] || m))}" title="${esc(tr(FACE_L[m] || m))}">${fi(m)}<small class="mood-l">${esc(tr(FACE_L[m] || m))}</small></button>`).join("")}</div>`, (sh, close) => {
  const draw = () => { const md = S().moods[keyD()] || {}; $("#mp", sh).innerHTML = [1, 2].map(i => `<div><div class="who">${esc(nm(i))}</div><div class="big">${fi(md[i])}</div></div>`).join(""); $$("[data-m]", sh).forEach(b => b.classList.toggle("sel", fk(md[me()]) === b.dataset.m)); };
  draw(); $$("[data-m]", sh).forEach(b => b.onclick = () => { actions.mood(b); draw(); setTimeout(close, 450); });
});
actions.qSheet = () => { const tk = keyD(), q = QS()[Math.floor(today0() / DAY) % QS().length];
  sheet("Question of the day", `<div class="q">${esc(q)}</div><div id="qa"></div><button class="link" id="pq" style="margin-top:10px">Past answers →</button>`, (sh, close) => {
    const draw = () => { const a = S().answers[tk] || {}, mine = a[me()], th = a[other()];
      $("#qa", sh).innerHTML = (mine ? `<div class="ans"><b>${esc(nm(me()))} (you)</b>${esc(mine)}</div>` : `<form id="af"><textarea class="field" name="a" placeholder="Your answer…" required style="min-height:90px"></textarea><button class="btn">Answer</button></form>`)
      + (th ? `<div class="ans"><b>${esc(nm(other()))}</b><span class="${mine ? "" : "blur"}">${esc(mine ? th : "Answer first to unlock their reply")}</span></div>` : `<div class="cap" style="color:var(--sub);font-size:14px;margin-top:8px">Waiting for ${esc(nm(other()))}…</div>`);
      const f = $("#af", sh); if (f) f.onsubmit = e => { e.preventDefault(); actions.answer(f); draw(); }; };
    draw(); $("#pq", sh).onclick = () => { close(); setTimeout(actions.pastQ, 300); };
  }); };
actions.nudge = b => { Store.update(s => { s.nudges = s.nudges || {}; const k = keyD(); s.nudges[k] = s.nudges[k] || {}; s.nudges[k][me()] = (s.nudges[k][me()] || 0) + 1; });
  const r = b.getBoundingClientRect(); for (let i = 0; i < 10; i++) { const h = document.createElement("div"); h.className = "burst"; h.innerHTML = art(["heartf", "heartf", "hearts", "sparkle"][i % 4]);
    h.style.left = r.left + r.width / 2 - 12 + "px"; h.style.top = r.top + "px"; h.style.setProperty("--x", (Math.random() * 200 - 100) + "px"); h.style.setProperty("--y", (-80 - Math.random() * 160) + "px"); h.style.setProperty("--r", (Math.random() * 90 - 45) + "deg");
    document.body.appendChild(h); setTimeout(() => h.remove(), 1200); } haptic(); toast(`Sent love to ${nm(other())}`);
  setTimeout(() => { const w = $(".nudge-btn"); if (!w) return; w.classList.remove("pulse"); void w.offsetWidth; w.classList.add("pulse"); const box = w.closest(".w"); let st = box && $(".sent-st", box);
    if (box && !st) { st = document.createElement("div"); st.className = "sent-st"; box.appendChild(st); }
    if (st) { st.textContent = tr("Sent just now"); st.classList.remove("on"); void st.offsetWidth; st.classList.add("on"); clearTimeout(actions.nudge._t); actions.nudge._t = setTimeout(() => st.classList.remove("on"), 3200); } }, 60); };
actions.heroLove = (b, e) => { for (let i = 0; i < 14; i++) { const h = document.createElement("div"); h.className = "burst"; h.innerHTML = art(["heartf", "heartf", "hearts", "sparkle", "heartf"][i % 5]);
  h.style.left = e.clientX - 12 + "px"; h.style.top = e.clientY - 12 + "px"; const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 140;
  h.style.setProperty("--x", Math.cos(ang) * dist + "px"); h.style.setProperty("--y", Math.sin(ang) * dist - 60 + "px"); h.style.setProperty("--r", (Math.random() * 120 - 60) + "deg");
  document.body.appendChild(h); setTimeout(() => h.remove(), 1200); } };
function notify(title, body) { if (ls.get("us_notif") !== 1 || !("Notification" in window) || Notification.permission !== "granted") return;
  title = tr(title); body = tr(body);
  navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().then(r => r ? r.showNotification(title, { body, icon: "icon-512.png", badge: "icon-512.png" }) : new Notification(title, { body, icon: "icon-512.png" })).catch(() => {}) : new Notification(title, { body }); }
function checkReminders() { if (!S() || !S().profile) return; const sent = ls.get("us_notified", {}), today = keyD();
  upcoming().filter(u => u.n <= 1).forEach(u => { const k = today + u.t; if (sent[k]) return; sent[k] = 1; notify(u.n === 0 ? "Today: " + u.t : "Tomorrow: " + u.t, u.n === 0 ? "Don't forget to celebrate" : "Get ready"); });
  ls.set("us_notified", sent); }
setInterval(checkReminders, 36e5);
let prevSeen = null;
function partnerAlerts() { const s = S(); if (!s || !s.profile) return; const k = keyD(), o = other();
  const now = { nud: ((s.nudges || {})[k] || {})[o] || 0, notes: s.notes.filter(n => n.by === o).length, ans: !!((s.answers[k] || {})[o]) };
  if (prevSeen) { if (now.nud > prevSeen.nud) { notify(nm(o) + " is thinking of you", "Tap to send love back"); toast(nm(o) + " sent you love"); }
    if (now.notes > prevSeen.notes) notify("New love note from " + nm(o), "Open Together → Notes");
    if (now.ans && !prevSeen.ans) notify(nm(o) + " answered today's question", "Answer yours to see it"); }
  prevSeen = now; }
function icsExport() { const p = S().profile, L = []; const d8 = s => s.replace(/-/g, "");
  const ev = (title, date, yearly, id) => L.push("BEGIN:VEVENT", "UID:" + id + "@us-love", "DTSTAMP:" + d8(keyD()) + "T000000Z", "DTSTART;VALUE=DATE:" + d8(date), "SUMMARY:" + title.replace(/[,;]/g, " "), yearly ? "RRULE:FREQ=YEARLY" : "", "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + title.replace(/[,;]/g, " "), "END:VALARM", "END:VEVENT");
  if (p.start) ev(nm(1) + " & " + nm(2) + " anniversary", p.start, 1, "anniv");
  if (p.met) ev("The day we met", p.met, 1, "met");
  if (p.b1) ev(tr(bdayT(1)), p.b1, 1, "b1"); if (p.b2) ev(tr(bdayT(2)), p.b2, 1, "b2");
  S().events.forEach(e => ev(e.title, e.date, e.yearly, e.id));
  const st = parseD(p.start); if (st) [100, 200, 300, 500, 1000, 1500, 2000, 3000].forEach(n => { const d = new Date(st.getTime() + n * DAY); if (d >= today0()) ev(n + " days together", keyD(d), 0, "d" + n); });
  const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Us//EN", ...L.filter(Boolean), "END:VCALENDAR"].join("\r\n");
  saveFile(new Blob([txt], { type: "text/calendar" }), "our-dates.ics"); toast("Open the file to add to your calendar"); }
actions.copyCode = () => { const t = Store.code; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copied — send it to your partner"), () => toast(Store.code)); };
actions.goBucket = () => { sub.together = "bucket"; go("together"); };
actions.goNotes = () => { sub.together = "notes"; go("together"); };
actions.addPhotosHome = () => { sub.memories = "gallery"; go("memories"); setTimeout(() => $("#photoIn") && $("#photoIn").click(), 100); };
actions.mood = b => { Store.update(s => { const k = keyD(); s.moods[k] = s.moods[k] || {}; s.moods[k][me()] = b.dataset.m; }); haptic(); };
actions.answer = f => { const a = f.a.value.trim(); if (!a) return; Store.update(s => { const k = keyD(); s.answers[k] = s.answers[k] || {}; s.answers[k][me()] = a; }); toast("Answer saved"); };
actions.goCal = () => { sub.together = "calendar"; go("together"); };
actions.pastQ = () => {
  const keys = Object.keys(S().answers).sort().reverse();
  const html = keys.length ? keys.map(k => { const qd = parseD(k), q = QS()[Math.floor(qd / DAY) % QS().length], a = S().answers[k];
    const show = a[me()]; return `<div class="card"><div class="s" style="color:var(--sub);font-size:13px">${fmtD(k)}</div><div class="q" style="font-size:17px">${esc(q)}</div>
    ${[1, 2].map(i => a[i] ? `<div class="ans"><b>${esc(nm(i))}</b><span class="${show || i === me() ? "" : "blur"}">${esc(a[i])}</span></div>` : "").join("")}</div>`; }).join("") : `<div class="empty">No answers yet</div>`;
  sheet("Past answers", html);
};

// ═════════════ MEMORIES ═════════════
views.memories = () => `
  <div class="top"><h1 class="large">Memories</h1><div class="top-btns"><button class="icon-btn" data-act="search" aria-label="Search">${ic("search")}</button></div></div>
  ${seg("memories", [["timeline", "Our Story"], ["places", "Places"], ["gallery", "Photos"]])}
  ${sub.memories === "places" ? "" : filmRow()}
  ${({ timeline: timelineV, gallery: galleryV, places: placesV })[sub.memories]()}
  <input type="file" id="photoIn" accept="image/*,video/*" multiple hidden data-act="photosChosen">`;

function timelineV() {
  const p = S().profile;
  const items = [...S().timeline, ...(p.start ? [{ id: "_start", date: p.start, title: "Where it all began", text: `${nm(1)} & ${nm(2)}`, fixed: true }] : [])].sort((a, b) => b.date.localeCompare(a.date));
  let lastY = "";
  return `<div class="story">${items.map(it => { const ph = it.photo && Store.photo(it.photo), y = it.date.slice(0, 4), d = parseD(it.date);
    const yr = y !== lastY ? `<div class="story-year">${y}</div>` : ""; lastY = y;
    return yr + `<article class="chapter${ph ? " with-photo" : ""}${it.fixed ? " first" : ""}" data-chid="${it.id}">
      ${(() => { const ids = chPhotos(it); if (!ids.length) return "";
        const shown = ids.slice(0, 3), more = ids.length - shown.length;
        return `<div class="ch-scrap n${shown.length}"><img class="scrap-bg" src="${th(Store.photo(shown[0]))}" alt="" aria-hidden="true">${shown.map((id, k) => `<button class="pola p${k}" aria-label="${tr("Open photo")} ${k + 1}" data-act="openPhoto" data-id="${id}"><img src="${k ? th(Store.photo(id)) : big(Store.photo(id))}" loading="lazy" decoding="async" alt="">${k === shown.length - 1 && more > 0 ? `<span class="more">+${more}</span>` : ""}</button>`).join("")}</div>`; })()}
      <div class="ch-body">${ph && !it.fixed ? `<span class="ch-sticker">${fi(it.mood || "heart")}</span>` : ""}<div class="ch-date">${d ? d.toLocaleDateString(LOC(), { day: "numeric", month: "long" }) : ""}</div>
      <h3>${esc(it.title)}${it.fixed ? " " + ic("heartf") : ""}</h3>${it.loc ? `<button class="loc-tag" data-act="showOnMap" data-id="${it.id}">${ic("pin")} ${esc(it.loc.name || tr("On the map"))}</button>` : ""}${it.text ? `<p class="ch-text">${esc(it.text)}</p>` : ""}${it.fixed ? "" : chBadges(it)}${it.loc && isFinite(it.loc.lat) ? miniMap(it) : ""}
      ${it.fixed ? "" : !mine(it) ? `<div class="ch-by">Added by ${esc(nm(it.by))}</div>` : `<div class="ch-actions"><button class="ch-del" data-act="editMoment" data-id="${it.id}">Edit</button><button class="ch-del" data-act="delMoment" data-id="${it.id}">Delete</button></div>`}</div></article>`; }).join("")}
    <button class="chapter add" data-act="addMoment"><span>＋</span> Write the next chapter</button></div>`;
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-stk]"); if (!b) return; const f = b.closest("form"); if (!f || !f.mood) return; f.mood.value = b.dataset.stk; $$("[data-stk]", f).forEach(x => x.classList.toggle("on", x === b)); });
function miniMap(it) { const z = 14, n = 2 ** z, lat = it.loc.lat * Math.PI / 180;
  const fx = (it.loc.lng + 180) / 360 * n, fy = (1 - Math.log(Math.tan(lat) + 1 / Math.cos(lat)) / Math.PI) / 2 * n;
  const tx = Math.floor(fx), ty = Math.floor(fy), ox = (fx - tx) * 256, oy = (fy - ty) * 256; let t = "";
  for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) t += `<img src="https://tile.openstreetmap.org/${z}/${(tx + dx + n) % n}/${ty + dy}.png" alt="" loading="lazy" onerror="this.style.visibility='hidden'" style="left:${(dx + 2) * 256}px;top:${(dy + 1) * 256}px">`;
  return `<button class="ch-map" data-act="showOnMap" data-id="${it.id}" aria-label="${esc(tr("Show on map") + (it.loc.name ? ": " + it.loc.name : ""))}"><div class="tiles" aria-hidden="true" style="transform:translate(-${512 + ox}px,-${256 + oy}px)">${t}</div><span class="pin" aria-hidden="true">${ic("pin")}</span></button>`; }
function chBadges(it) { const n = chPhotos(it).length, d = parseD(it.date), b = [];
  if (n) b.push(`${ic("camera")} ${n}`);
  if (d) { const ago = daysBetween(d, today0()); b.push(`${ic("clock")} ${ago <= 0 ? tr("Today") : ago === 1 ? tr("Yesterday") : ago < 30 ? ago + " " + tr("days ago") : ago < 365 ? Math.round(ago / 30) + " " + tr("mo ago") : Math.floor(ago / 365) + " " + tr("yr ago")}`);
    const st = S().profile.start && parseD(S().profile.start); if (st && d >= st) { const n = (daysBetween(st, d) + 1).toLocaleString(); b.push(`${ic("hearts")} ${lang() === "zh" ? `第 ${n} 天` : `Day ${n}`}`); }; }
  return b.length ? `<div class="ch-badges">${b.map(x => `<span>${x}</span>`).join("")}</div>` : ""; }
function galleryV() {
  const all = Store.album, albums = [...new Set(all.map(p => p.album).filter(Boolean))].sort();
  const cur = sub.album && albums.includes(sub.album) ? sub.album : "";
  const list = cur ? all.filter(p => p.album === cur) : all;
  const chips = `<div class="chips">${["", ...albums].map(x => `<button class="chip${x === cur ? " on" : ""}" data-act="album" data-a="${esc(x)}">${x ? esc(x) : "All"}</button>`).join("")}<button class="chip" data-act="newAlbum">＋ New album</button></div>`;
  if (!list.length) return chips + `<div class="card empty">No photos here yet. Start with one you love.<br><br><button class="btn small" data-act="pickPhotos">Add photos</button></div>`;
  const groups = {}; list.forEach(p => { const k = (p.date || "").slice(0, 7); (groups[k] = groups[k] || []).push(p); });
  let i = 0;
  const mon = k => parseD(k + "-01") ? parseD(k + "-01").toLocaleDateString(LOC(), { month: "short", year: "numeric" }) : "";
  return chips + `<div class="gallery">${Object.keys(groups).sort().reverse().map(k => groups[k].map((p, j) => `<button class="ph" data-act="openPhoto" data-id="${p.id}" style="--i:${Math.min(i++, 12)}" aria-label="${esc(tr(p.type === "video" ? "Open video" : "Open photo") + (p.date ? " · " + fmtD(p.date) : ""))}"><img src="${th(p)}" loading="lazy" decoding="async" alt="">${j === 0 && mon(k) ? `<span class="mon">${mon(k)}</span>` : ""}${p.type === "video" ? `<span class="vbadge">${ic("play")}</span>` : ""}</button>`).join("")).join("")}</div>`
    + `<p style="color:var(--sub);font-size:13px;text-align:center;margin-top:12px">${list.length} photos</p>`;
}
function mapItems() { return [...S().timeline.filter(c => c.loc).map(c => ({ kind: "ch", id: c.id, lat: c.loc.lat, lng: c.loc.lng, name: c.loc.name, title: c.title, date: c.date, ph: c.photo && Store.photo(c.photo), by: c.by })),
  ...S().places.map(p => ({ kind: "pl", id: p.id, lat: p.lat, lng: p.lng, name: p.name, title: p.name, date: p.date, note: p.note, by: p.by }))].sort((a, b) => (b.date || "").localeCompare(a.date || "")); }
function placesV() { const it = mapItems();
  return `<div class="mapwrap card" style="padding:0"><div id="map" data-keep="map"></div>
    <form class="map-search" id="mapSearch"><input class="field" name="q" placeholder="Search a place…" autocomplete="off"><button class="btn small">Search</button></form></div>
    <p class="hint">Tip: tap the map to start a new chapter right there.</p>
    <div class="list">${it.length ? it.map(p => `<div class="row plain">${p.ph ? `<img class="row-ph" src="${th(p.ph)}" alt="">` : `<div class="dot pin-dot">${ic("pin")}</div>`}
      <div class="grow" data-act="flyTo" data-id="${p.id}" style="cursor:pointer"><div class="t">${esc(p.title)}</div><div class="s">${ic("pin")} ${esc(p.name || "")}${p.date ? " · " + fmtD(p.date) : ""}</div></div>
      ${p.kind === "ch" ? `<button class="del" aria-label="${tr("Open story")}" data-act="openCh" data-id="${p.id}" title="${tr("Open story")}">›</button>` : mine(p) ? `<button class="del" aria-label="${tr("Delete place")}" data-act="delPlace" data-id="${p.id}">${ic("x")}</button>` : ""}</div>`).join("")
      : `<div class="empty">No places yet. Add a chapter with a place, or a photo with location — it shows up here automatically</div>`}</div>`; }
// ── memory film: every photo full screen, oldest first ──
function filmList() { const seen = new Set(), out = [];
  S().timeline.forEach(c => chPhotos(c).forEach(id => { if (!seen.has(id)) { seen.add(id); out.push({ p: Store.photo(id), t: c.title, d: c.date }); } }));
  Store.album.forEach(p => { if (!seen.has(p.id)) { seen.add(p.id); out.push({ p, t: p.caption || p.album || "", d: p.date }); } });
  return out.filter(x => th(x.p)).sort((a, b) => (a.d || "9999").localeCompare(b.d || "9999") || (a.p.ts || 0) - (b.p.ts || 0)); }
function filmRow() { const l = filmList(), n = l.length, c = n && l[0].p;
  return `<button class="film-row" data-act="playStory">${c ? `<img src="${th(c)}" alt="" decoding="async">` : `<span class="film-no">${ic("photo")}</span>`}<span class="grow"><b>Play our story</b><small>${n ? `${n} photo${n > 1 ? "s" : ""}` : "No photos yet"}</small></span><span class="film-go">${ic("playf")}</span></button>`; }
// four ways to play it: [name, ms per photo, picture of the style]
const FILM = { classic: ["Classic", 5000, '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M6.5 15.5h6"/>'],
  polaroid: ["Polaroid", 5600, '<g transform="rotate(-6 12 12)"><rect x="4.5" y="3" width="15" height="18" rx="1.8"/><rect x="7.3" y="5.800" width="9.400" height="9" rx=".6"/></g>'],
  cinema: ["Cinema", 7000, '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.500h18M3 15.500h18"/>'],
  scrap: ["Scrapbook", 3400, '<rect x="8" y="3.500" width="12" height="11" rx="1.5" transform="rotate(8 14 9)"/><path d="M6.200 8.200 4.300 8.700a1.500 1.500 0 0 0-1 1.800l2 8a1.500 1.500 0 0 0 1.800 1.100l8.600-2.200a1.500 1.500 0 0 0 1-.9"/>'] };
const filmIc = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${FILM[k][2]}</svg>`;
actions.playStory = b => { const list = filmList(); if ($(".film")) return;
  if (!list.length) return sheet("Play our story", `<div class="empty film-empty">${ic("photo")}<p>Add a few photos and they will play here, from the first day to today.</p></div><button class="btn" id="filmAdd">Add photos</button>`, (sh, close) => { $("#filmAdd", sh).onclick = () => { close(); setTimeout(actions.addPhotosHome, 260); }; });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, many = list.length > 30, back = document.activeElement, el = document.createElement("div");
  el.className = "film"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", tr("Play our story"));
  el.innerHTML = `<div class="film-stage"></div><div class="film-shade"></div><div class="film-lb" aria-hidden="true"><i></i><i></i></div><div class="film-cap" aria-live="polite"><small></small><b></b></div>
    <button class="film-tap prev" tabindex="-1" aria-label="${tr("Previous")}"></button><button class="film-tap mid" aria-label="${tr("Pause")}"><span class="film-st"></span></button><button class="film-tap next" tabindex="-1" aria-label="${tr("Next")}"></button>
    <div class="film-bars" aria-hidden="true">${(many ? [0] : list).map(() => "<i><u></u></i>").join("")}</div>
    <div class="film-menu" role="menu" aria-label="${tr("Style")}">${Object.keys(FILM).map(k => `<button role="menuitemradio" data-k="${k}">${filmIc(k)}<span>${tr(FILM[k][0])}</span>${ic("check")}</button>`).join("")}</div>
    <button class="film-pill" aria-haspopup="menu" aria-expanded="false"></button><button class="film-x" aria-label="${tr("Close")}">${ic("x")}</button>`;
  const seed = !calm && b && b.querySelector && b.querySelector("img"), seedAt = seed && seed.naturalWidth ? seed.getBoundingClientRect() : null; let hero = !!(seedAt && seedAt.width);
  const quiet = [...document.body.children].filter(x => x !== el && x.id !== "gate" && x.id !== "toast" && !x.inert); quiet.forEach(x => x.inert = true);
  document.documentElement.classList.add("has-film"); document.body.appendChild(el); if (hero) el.classList.add("hero", "on"); else requestAnimationFrame(() => el.classList.add("on"));
  const stage = $(".film-stage", el), cap = $(".film-cap", el), mid = $(".mid", el), st = $(".film-st", el), fills = $$(".film-bars u", el);
  let at = -1, paused = false, asleep = false, ended = false, gone = false, bar = null, zoom = null, turn = 0, look = FILM[ls.get("us_film", "")] ? ls.get("us_film") : "classic";
  const pill = $(".film-pill", el), menu = $(".film-menu", el), picks = $$("button", menu);
  const wear = () => { el.dataset.look = look; pill.innerHTML = `${filmIc(look)}<span>${tr(FILM[look][0])}</span>`; pill.setAttribute("aria-label", `${tr("Style")}: ${tr(FILM[look][0])}`); picks.forEach(b => b.setAttribute("aria-checked", b.dataset.k === look)); };
  const openMenu = on => { el.classList.toggle("menu", on); pill.setAttribute("aria-expanded", on); menu.inert = !on; if (!on && menu.contains(document.activeElement)) pill.focus({ preventScroll: true }); }; wear(); menu.inert = true;
  const run = () => { const go = !paused && !asleep && !ended; [bar, zoom].forEach(x => { if (x && x.playState !== "finished") go ? x.play() : x.pause(); });
    el.classList.toggle("paused", paused || ended); st.innerHTML = ic(ended ? "replay" : paused ? "playf" : "pausef"); mid.setAttribute("aria-label", tr(ended ? "Play again" : paused ? "Play" : "Pause")); };
  // fill the screen when the shape is close, otherwise show the whole photo over a soft copy of itself
  const fit = (f, im) => { const r = (im.naturalWidth / im.naturalHeight) / (innerWidth / innerHeight); f.classList.toggle("whole", r > 1.45 || r < .69); };
  const ready = src => new Promise(r => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => r(i)); i.onerror = () => r(null); i.src = src; });
  const full = p => p.type === "video" ? "" : p.data ? safeSrc(p.data) : FULL[p.id] ? safeSrc(FULL[p.id]) : "";
  // opening: the small photo in the row grows into the first picture, whatever the style
  const expand = (f, pic, card, im) => requestAnimationFrame(() => { if (gone || !f.isConnected) return; const t = card ? $(".film-ph", f) : f, q = t.getBoundingClientRect(); let w = card ? t.offsetWidth : q.width, h = card ? t.offsetHeight : q.height;
    if (!card && f.classList.contains("whole") && im) { const r = im.naturalWidth / im.naturalHeight; if (r > w / h) h = w / r; else w = h * r; }
    const g = document.createElement("img"), box = (x, y, w, h, rad, tilt) => ({ left: x + "px", top: y + "px", width: w + "px", height: h + "px", borderRadius: rad, rotate: tilt }); g.className = "film-seed"; g.alt = ""; g.src = pic.src; stage.after(g); seed.style.visibility = "hidden";
    const o = { duration: 460, easing: "cubic-bezier(.32,.72,0,1)", fill: "both" }, back_ = () => { g.remove(); seed.style.visibility = ""; el.classList.remove("hero"); };
    el.animate([{ backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: "rgba(0,0,0,.96)" }], { duration: 320 }); stage.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 460 });
    [".film-shade", ".film-lb", ".film-bars", ".film-pill", ".film-x", ".film-cap"].forEach(s => $(s, el).animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], { duration: 560 }));
    g.animate([box(seedAt.left, seedAt.top, seedAt.width, seedAt.height, "10px", "0deg"), box(q.left + q.width / 2 - w / 2, q.top + q.height / 2 - h / 2, w, h, "0px", card ? f.style.getPropertyValue("--tilt") : "0deg")], o).finished.then(() => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished).then(back_, back_); });
  const show = async (i, hand) => { const my = ++turn, x = list[i]; at = i; ended = false; if (bar) bar.cancel(); bar = null;
    fills.forEach((u, j) => { u.style.transform = `scaleX(${many ? i / list.length : j < i ? 1 : 0})`; });
    const im = await ready(full(x.p) || th(x.p)); if (gone || my !== turn) return;
    const old = [...stage.children], f = document.createElement("div"), MS = FILM[look][1], day = x.d && parseD(x.d), k = i % 4, EASE = "cubic-bezier(.32,.72,0,1)"; f.className = `film-f is-${look}`;
    const long = day ? day.toLocaleDateString(LOC(), { day: "numeric", month: "long", year: "numeric" }) : "", card = look === "polaroid" || look === "scrap";
    f.innerHTML = `<img class="film-bg" alt="" aria-hidden="true">${card ? `<div class="film-card"><div class="film-in"><div class="film-ph"><img class="pic" alt=""></div><p><b></b><small></small></p>${look === "scrap" ? `<i class="film-tape"></i>${day ? `<time>${lang() === "zh" ? x.d.replace(/-/g, ".") : day.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</time>` : ""}` : ""}</div></div>` : `<img class="pic" alt="">`}`;
    const pic = $(".pic", f); $(".film-bg", f).src = th(x.p); if (im) { pic.src = im.src; fit(f, im); f.style.setProperty("--ar", Math.min(2.1, Math.max(.62, im.naturalWidth / im.naturalHeight)).toFixed(3)); } pic.alt = x.t || "";
    if (card) { $("p b", f).textContent = x.t || ""; $("p small", f).textContent = long; f.style.setProperty("--tilt", (look === "scrap" ? [-5, 4, -2.5, 6] : [-3, 2.4, -1.8, 3.2])[k] + "deg"); }
    stage.appendChild(f); const grow = hero; hero = false; if (grow) expand(f, pic, card, im);
    const gone_ = n => old.slice(0, n ? -n : undefined).forEach(o => o.remove());
    const fade = (ms, keep = 0) => { if (ms && old.length) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: "ease-in-out" }).finished.then(() => gone_(keep), () => {}); else gone_(keep); };
    const drift = (t, a, b) => zoom = calm ? null : t.animate([{ transform: a }, { transform: b }], { duration: MS + 1400, easing: "linear", fill: "both" });
    zoom = null;
    if (look === "scrap") { gone_(2); // the last two cards stay underneath, like a pile
      if (!calm && !grow) $(".film-card", f).animate([{ opacity: 0, transform: `translate(${k % 2 ? 34 : -34}%,16%) scale(1.16) rotate(${k % 2 ? 15 : -15}deg)` }, { opacity: 1, offset: .35 }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,1.25,.5,1)" }); }
    else if (look === "polaroid") { const c = $(".film-card", f); fade(calm ? 0 : hand ? 300 : 800);
      if (!calm) { if (!grow) c.animate([{ transform: `translate(${hand === -1 ? -26 : 26}%,3%) rotate(${k % 2 ? 7 : -7}deg)` }, { transform: "none" }], { duration: hand ? 620 : 1100, easing: EASE }); drift($(".film-in", f), "scale(.985)", "scale(1.03)"); } }
    else if (look === "cinema") { fade(calm ? 0 : hand ? 320 : 1500);
      const W = f.clientWidth, H = f.clientHeight, r = im ? im.naturalWidth / im.naturalHeight : W / H, s = W / H;
      if (r / s < 1.35 && s / r < 1.7) { f.classList.remove("whole"); // wider than it is tall: glide over the part the bars hide
        const w = Math.max(W, H * r) * 1.05, h = w / r, dx = (w - W) / 2, dy = (h - H) / 2, side = dx > dy, m = side ? dx * .8 : Math.min(dy * .7, H * .12), d = k % 2 ? 1 : -1, mid0 = side ? 0 : Math.min(dy * .3, H * .1);
        Object.assign(pic.style, { width: w + "px", height: h + "px", left: -dx + "px", top: -dy + mid0 + "px", right: "auto", bottom: "auto" }); drift(pic, side ? `translateX(${d * m}px)` : `translateY(${d * Math.min(m, dy - mid0)}px)`, side ? `translateX(${-d * m}px)` : `translateY(${-d * Math.min(m, dy - mid0)}px)`); }
      else { f.classList.add("whole"); drift(pic, "scale(1)", "scale(1.05)"); } }
    else { fade(calm ? 0 : hand ? 260 : 900); const far = `scale(1.1) translate(${[1.6, -1.6, 1.2, -1.2][k]}%,${[-1.2, 1.2, 1.4, -1.4][k]}%)`; k % 2 ? drift(pic, far, "scale(1.01)") : drift(pic, "scale(1.01)", far); }
    $("small", cap).textContent = long; $("b", cap).textContent = x.t || "";
    if (!calm) cap.animate([{ opacity: 0, transform: look === "cinema" ? "none" : "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: hand ? 240 : look === "cinema" ? 1200 : 620, easing: EASE });
    const u = fills[many ? 0 : i], n = list.length; bar = u.animate(many ? [{ transform: `scaleX(${i / n})` }, { transform: `scaleX(${(i + 1) / n})` }] : [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: MS, fill: "both" });
    bar.onfinish = () => { if (i < n - 1) show(i + 1); else { ended = true; run(); } }; run();
    // the sharp copy replaces the small one as soon as it arrives; the next photo is fetched early
    if (!full(x.p) && x.p.type !== "video" && Store.mode === "cloud") Promise.resolve(loadFull(x.p)).then(v => v && ready(safeSrc(v))).then(b => { if (b && !gone && pic.isConnected) { pic.src = b.src; if (look === "classic") fit(f, b); } });
    const nx = list[i + 1]; if (nx && !full(nx.p) && nx.p.type !== "video" && Store.mode === "cloud") loadFull(nx.p); };
  const step = d => { const j = at + d; if (j < 0) return show(0, 1); if (j >= list.length) return ended ? null : close(); haptic(); show(j, d); };
  const pick = k => { if (k !== look) { look = k; ls.set("us_film", k); haptic(); wear(); stage.textContent = ""; show(at, 1); } };
  const tap = f => () => el.classList.contains("menu") ? openMenu(false) : f();
  const toggle = () => { if (ended) { paused = false; return show(0, 1); } paused = !paused; run(); };
  const sleepy = () => { asleep = document.hidden; setTimeout(() => { if (gone) return; if (document.body.classList.contains("gated")) paused = true; run(); }); };
  const key = e => { if (document.body.classList.contains("gated") || $(".envl")) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); el.classList.contains("menu") ? openMenu(false) : close(); }
    else if (el.classList.contains("menu") && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); el.classList.add("kb"); const n = picks.indexOf(document.activeElement); picks[(n + (e.key === "ArrowDown" ? 1 : n < 0 ? 4 : 3)) % 4].focus(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === " " && (document.activeElement === mid || !el.contains(document.activeElement))) { e.preventDefault(); if (!e.repeat) toggle(); }
    else if (e.key === "Tab") { e.preventDefault(); el.classList.add("kb"); const all = [mid, pill, ...(el.classList.contains("menu") ? picks : []), $(".film-x", el)]; all[(all.indexOf(document.activeElement) + (e.shiftKey ? all.length - 1 : 1)) % all.length].focus(); } };
  function close() { if (gone) return; gone = true; if (bar) { bar.onfinish = null; bar.pause(); } document.removeEventListener("keydown", key, true); document.removeEventListener("visibilitychange", sleepy); removeEventListener("resize", resized); clearTimeout(rt);
    quiet.forEach(x => x.inert = false); document.documentElement.classList.remove("has-film"); el.classList.remove("on"); setTimeout(() => el.remove(), calm ? 0 : 380);
    const b = back && back.isConnected ? back : $(".film-row"); if (b && b !== document.body) b.focus({ preventScroll: true }); }
  document.addEventListener("keydown", key, true); document.addEventListener("visibilitychange", sleepy);
  $(".prev", el).onclick = tap(() => step(-1)); $(".next", el).onclick = tap(() => step(1)); mid.onclick = tap(toggle); pill.onclick = () => openMenu(!el.classList.contains("menu")); picks.forEach(b => { b.onclick = () => pick(b.dataset.k); });
  let wide = innerWidth, rt; const resized = () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(rt); rt = setTimeout(() => { if (!gone && !ended) { stage.textContent = ""; show(at, 1); } }, 200); }; addEventListener("resize", resized); $(".film-x", el).onclick = close;
  mid.focus({ preventScroll: true }); show(0); };

let MAP = null, mapLayer = null, pendingFly = null;
async function loadLeaflet() { if (window.L) return; const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"; document.head.appendChild(css);
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"); }
async function initMap() { const el = $("#map"); if (!el) return;
  if (!window.L) { try { await loadLeaflet(); } catch (e) { el.innerHTML = `<div class="empty">${tr("Map couldn't load — check your internet")}</div>`; return; } }
  if (!el.isConnected) return;
  if (!MAP || MAP.getContainer() !== el) { if (MAP) try { MAP.remove(); } catch (e) {}
    MAP = L.map(el, { zoomControl: true }).setView([3.14, 101.69], 6);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(MAP);
    MAP.on("click", e => chapterSheet(null, { loc: { lat: e.latlng.lat, lng: e.latlng.lng, name: "" } }));
    MAP.on("popupopen", e => { const b = e.popup.getElement().querySelector("[data-open]"); if (b) b.onclick = () => openChapter(b.dataset.open); });
    mapLayer = null; }
  const fs = $("#mapSearch"); if (fs) fs.onsubmit = async ev => { ev.preventDefault(); const q = fs.q.value.trim(); if (!q) return;
    const r = await placeSearch(q); if (!r) return toast("Search failed"); if (!r.length) return toast("Place not found");
    MAP.flyTo([r[0].lat, r[0].lng], 15, { duration: 1.2 });
    setTimeout(async () => { if (await choose(r[0].name, "Add a chapter at this place?", [{ label: "New chapter here", value: 1 }])) chapterSheet(null, { loc: { lat: r[0].lat, lng: r[0].lng, name: r[0].name } }); }, 1300); };
  drawPins(); }
function drawPins(fit = true) { if (!MAP || !window.L) return; if (mapLayer) mapLayer.remove(); mapLayer = L.layerGroup().addTo(MAP);
  const icon = L.divIcon({ className: "pin-ic", html: `<span>${ic("heartf")}</span>`, iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30] });
  const pts = mapItems().map(p => { L.marker([p.lat, p.lng], { icon }).addTo(mapLayer).bindPopup(`<div class="pop">${p.ph ? `<img src="${th(p.ph)}">` : ""}<b>${esc(p.title)}</b><small>${ic("pin")} ${esc(p.name || "")}${p.date ? " · " + fmtD(p.date) : ""}</small>${p.note ? `<small>${esc(p.note)}</small>` : ""}${p.kind === "ch" ? `<button data-open="${p.id}">${tr("Open story")} ›</button>` : ""}</div>`, { maxWidth: 240, autoPanPaddingTopLeft: [12, 76], autoPanPaddingBottomRight: [12, 12] }); return [p.lat, p.lng]; });
  setTimeout(() => { if (!MAP) return; MAP.invalidateSize();
    if (pendingFly) { MAP.setView([pendingFly.lat, pendingFly.lng], 14); pendingFly = null; MAP._fitted = true; }
    else if (fit && pts.length && !MAP._fitted) { MAP.fitBounds(pts, { paddingTopLeft: [44, 112], paddingBottomRight: [44, 36], maxZoom: 12, animate: false }) /* the search box lies over the top */; MAP._fitted = true; } }, 300); }
function openChapter(id) { if (MAP) MAP.closePopup(); sub.memories = "timeline"; tab === "memories" ? swapBelowSeg() : go("memories");
  setTimeout(() => { const el = document.querySelector(`[data-chid="${id}"]`); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1800); } }, 450); }
actions.openCh = b => openChapter(b.dataset.id);
actions.showOnMap = b => { const c = S().timeline.find(x => x.id === b.dataset.id); if (!c || !c.loc) return; pendingFly = c.loc; sub.memories = "places"; swapBelowSeg(); placePills(); };
actions.addPlace = () => chapterSheet(null);
actions.flyTo = b => { const p = mapItems().find(x => x.id === b.dataset.id); if (p && MAP) { MAP.flyTo([p.lat, p.lng], 15, { duration: 1 }); window.scrollTo({ top: 0, behavior: "smooth" }); } };
actions.delPlace = async b => { const p = S().places.find(x => x.id === b.dataset.id); if (!p || !mine(p)) return;
  if (await choose("Delete this place?", "This can't be undone.", [{ label: "Delete place", value: 1, danger: true }])) { Store.update(s => s.places = s.places.filter(x => x.id !== p.id)); drawPins(false); } };
actions.album = b => { sub.album = b.dataset.a; render(false); };
actions.newAlbum = () => sheet("New album", `<form id="naf"><input class="field" name="n" placeholder="Album name" required><button class="btn">Add photos</button></form>`, (sh, close) => {
  $("#naf", sh).onsubmit = e => { e.preventDefault(); sub.album = e.target.n.value.trim(); sub.newAlbum = sub.album; close(); setTimeout(() => $("#photoIn").click(), 350); };
});
actions.pickPhotos = () => $("#photoIn").click();
actions.photosChosen = async inp => {
  const files = [...inp.files]; if (!files.length) return; toast(`Adding ${files.length} photo${files.length > 1 ? "s" : ""}…`);
  const alb = sub.album || ""; let added = 0;
  await Promise.all(files.map(async f => { try { if ((f.type || "").startsWith("video")) { if (await Store.addVideo(f)) added++; return; }
    const d = new Date(f.lastModified || Date.now()); if (await Store.addPhoto(await compressImage(f), "", keyD(d), "", alb)) added++; } catch (e) { toast("Couldn't read a file"); } }));
  if (added) toast("Added"); inp.value = ""; render(false);
};
actions.openPhoto = b => {
  const p = Store.photo(b.dataset.id); if (!p) return;
  const lb = document.createElement("div"); lb.className = "lightbox" + (b.nodeType === 1 && !b.slide && b.querySelector && b.querySelector("img") ? " morph" : "");
  const own = mine(p);
  lb.innerHTML = `<div class="bar"><button data-c>Done</button>${own ? `<button data-d>Delete</button>` : `<span style="color:rgba(255,255,255,.6);font-size:13px;align-self:center">Added by ${esc(nm(p.by))}</span>`}</div>${p.type === "video" ? `<video controls playsinline autoplay poster="${big(p)}" style="max-width:94%;max-height:70vh;border-radius:20px;background:#000"></video><img src="${big(p)}" style="display:none">` : `<img src="${big(p)}">`}<div class="cap"><input class="field" ${own ? "" : "disabled"} style="background:rgba(255,255,255,.12);color:#fff;text-align:center" placeholder="Add a caption" value="${esc(p.caption)}">
  ${p.kind ? "" : `<input class="field" list="albList" style="background:rgba(255,255,255,.12);color:#fff;text-align:center" placeholder="Album name" value="${esc(p.album || "")}"><datalist id="albList">${[...new Set(Store.album.map(x => x.album).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join("")}</datalist>`}<div style="opacity:.6;font-size:13px">${fmtD(p.date)}</div></div>`;
  document.body.appendChild(lb);
  { const bar = $(".bar", lb); bar.children[0].insertAdjacentHTML("afterend", `<div class="lb-mid"><b></b><small class="lb-sub">${fmtD(p.date)}</small></div>`);
    const capIn = $(".cap input", lb), mid = $(".lb-mid b", lb);
    if (capIn && own) { capIn.classList.add("lb-title"); capIn.placeholder = tr("Add a title"); mid.replaceWith(capIn); } else { mid.textContent = p.caption || ""; if (capIn) capIn.remove(); }
    const im = $("img", lb); if (im && p.type !== "video") { const st = document.createElement("div"); st.className = "lb-stage"; im.before(st); st.appendChild(im); }
    const del = $("[data-d]", lb); if (del) { del.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>`; del.setAttribute("aria-label", "Delete"); } }
  // ── browse: previous / next photo (chapter photos, or the photos shown in the gallery) ──
  const list = b.list || (b.closest && b.closest("article.chapter") ? chPhotos(S().timeline.find(x => x.id === b.closest("article.chapter").dataset.chid) || {})
    : b.closest && b.closest(".gallery") ? $$("#screen .gallery [data-act=openPhoto]").map(x => x.dataset.id) : [p.id]);
  const at = list.indexOf(p.id);
  if (list.length > 1 && at >= 0) {
    ($(".lb-stage", lb) || lb).insertAdjacentHTML("beforeend", `<button class="lb-nav prev" aria-label="Previous"${at === 0 ? " disabled" : ""}>‹</button><button class="lb-nav next" aria-label="Next"${at === list.length - 1 ? " disabled" : ""}>›</button>`);
    lb.insertAdjacentHTML("beforeend", `<div class="lb-strip">${list.map((id, j) => { const q = Store.photo(id); return q ? `<button data-j="${j}"${j === at ? ' class="on"' : ""}><img src="${th(q)}" alt=""></button>` : ""; }).join("")}</div>`);
    { const s = $(".lb-sub", lb); s.textContent = (s.textContent ? s.textContent + " · " : "") + `${at + 1} ${tr("of")} ${list.length}`; const on = $(".lb-strip .on", lb); if (on) on.scrollIntoView({ inline: "center", block: "nearest" }); }
    const goTo = async d => { const j = at + d; if (j < 0 || j >= list.length) return;
      const ins = $$("input", lb); if (ins[0] && own) { const c = ins[0].value.trim(), al = ins[1] ? ins[1].value.trim() : (p.album || ""); if (c !== (p.caption || "") || al !== (p.album || "")) updatePhoto(p, { caption: c, album: al }); }
      document.removeEventListener("keydown", key);
      const old = lb; old.classList.add("leaving", d > 0 ? "to-l" : "to-r"); setTimeout(() => { old.remove(); const nw = document.querySelector(".lightbox:not(.leaving)"); if (nw) nw.classList.add("solid"); }, 320);
      const r = innerWidth / 2, t = innerHeight / 2; actions.openPhoto({ dataset: { id: list[j] }, list, slide: d, getBoundingClientRect: () => ({ left: r, top: t, width: 1, height: 1 }) }); };
    $(".lb-nav.prev", lb).onclick = e => { e.stopPropagation(); goTo(-1); };
    $(".lb-nav.next", lb).onclick = e => { e.stopPropagation(); goTo(1); };
    $$(".lb-strip [data-j]", lb).forEach(t => t.onclick = e => { e.stopPropagation(); goTo(+t.dataset.j - at); });
    var key = e => { if (document.activeElement && document.activeElement.tagName === "INPUT") return; if (e.key === "ArrowLeft") goTo(-1); else if (e.key === "ArrowRight") goTo(1); };
    document.addEventListener("keydown", key);
    let sx = null; lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) goTo(dx < 0 ? 1 : -1); });
    new MutationObserver((m, ob) => { if (!lb.isConnected) { document.removeEventListener("keydown", key); ob.disconnect(); } }).observe(document.body, { childList: true });
  }
  if (b.slide) lb.classList.add(b.slide > 0 ? "from-r" : "from-l");
  if (p.type === "video") { const v = $("video", lb); lb.classList.add("on"); Store.videoSrc(p).then(s => { if (s) v.src = s; else toast("Couldn't load video"); }).catch(() => toast("Couldn't load video")); }
  const img = $("img", lb); let src = b.getBoundingClientRect(); const srcEl = b.nodeType === 1 ? (b.querySelector("img") || b) : null;
  if (srcEl && !b.slide) { src = srcEl.getBoundingClientRect(); srcEl.style.visibility = "hidden"; }
  const flip = () => { if (b.slide) return null; const r = img.getBoundingClientRect(); if (!r.width) return null; return `translate(${src.left + src.width / 2 - (r.left + r.width / 2)}px,${src.top + src.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(src.width / r.width, src.height / r.height)})`; };
  const EASE = "cubic-bezier(.32,.72,0,1)", srcImg = srcEl && srcEl.tagName === "IMG" ? srcEl : null;
  const ghost = (from, to, rFrom, rTo, dur) => { const g = document.createElement("img"); g.src = (srcImg && srcImg.currentSrc) || img.src; g.className = "lb-ghost"; document.body.appendChild(g);
    const box = (r, rad) => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: rad });
    return g.animate([box(from, rFrom), box(to, rTo)], { duration: dur, easing: EASE, fill: "forwards" }).finished.then(() => g, () => g); };
  let opened = false;
  if (srcImg && srcImg.naturalWidth && !b.slide) { const ar = srcImg.naturalWidth / srcImg.naturalHeight, mw = innerWidth * .94, mh = innerHeight * .66;
    let w = mw, h = w / ar; if (h > mh) { h = mh; w = h * ar; } img.width = Math.round(w); img.height = Math.round(h); img.style.width = w + "px"; img.style.height = h + "px"; }
  const show = () => { if (opened) return; opened = true;
    const r = img.getBoundingClientRect();
    if (b.slide || !srcImg || !r.width) { lb.classList.remove("morph"); lb.classList.add("on"); return; }
    requestAnimationFrame(() => lb.classList.add("on"));
    ghost(src, r, "4px", "18px", 520).then(g => { img.style.transition = "none"; lb.classList.remove("morph"); img.getBoundingClientRect(); setTimeout(() => { img.style.transition = ""; }, 50); requestAnimationFrame(() => requestAnimationFrame(() => g.remove())); }); };
  const fixSize = () => { if (!img.naturalWidth || !img.hasAttribute("width")) return; const ar = img.naturalWidth / img.naturalHeight, cur = img.width / img.height;
    if (Math.abs(ar - cur) / cur < .03) return; const mw = innerWidth * .94, mh = innerHeight * .66; let w = mw, h = w / ar; if (h > mh) { h = mh; w = h * ar; }
    img.width = Math.round(w); img.height = Math.round(h); img.style.width = w + "px"; img.style.height = h + "px"; };
  img.addEventListener("load", fixSize);
  img.onload = () => { fixSize(); if (!opened) requestAnimationFrame(show); };
  if (srcImg && srcImg.naturalWidth && !b.slide) requestAnimationFrame(show);
  if (img.complete && img.naturalWidth) img.onload();
  img.onerror = show; setTimeout(show, b.slide ? 60 : 500); // never leave an invisible viewer on screen
  if (!p.data && !FULL[p.id] && p.type !== "video") Promise.resolve(loadFull(p)).then(s => { if (!s || !img.isConnected) return; const pre = new Image(); pre.onload = () => { if (img.isConnected) img.src = s; }; pre.src = s; });
  const shut = () => { lb.classList.remove("on"); lb.classList.add("closing");
    const r = img.getBoundingClientRect(), t = srcEl && srcEl.isConnected && !b.slide ? srcEl.getBoundingClientRect() : null;
    const vis = t && t.width && t.bottom > 0 && t.top < innerHeight;
    if (srcImg && vis && r.width) { img.style.transition = "none"; img.style.opacity = "0";
      ghost(r, t, "18px", "4px", 420).then(g => { srcEl.style.visibility = ""; requestAnimationFrame(() => g.remove()); lb.remove(); }); setTimeout(() => lb.remove(), 520); return; }
    img.style.transition = "transform .35s " + EASE + ",opacity .3s"; img.style.transform = "scale(.88)"; img.style.opacity = "0";
    setTimeout(() => { if (srcEl) srcEl.style.visibility = ""; lb.remove(); }, 360); };
  const close = async () => { const ins = $$("input", lb), c = ins[0].value.trim(), al = ins[1] ? ins[1].value.trim() : (p.album || "");
    shut(); if (c !== (p.caption || "") || al !== (p.album || "")) await updatePhoto(p, { caption: c, album: al }); };
  lb.onclick = e => { if (e.target === lb) close(); };
  $("[data-c]", lb).onclick = close;
  if (!own) { $("[data-c]", lb).onclick = () => shut(); return; }
  $("[data-d]", lb).onclick = async () => {
    const chs = S().timeline.filter(x => chPhotos(x).includes(p.id)); lb.remove();
    const v = chs.length ? await choose("Delete this photo?", `This photo is used in your story ("${chs.map(c => c.title).join('", "')}"). What should happen to the chapter?`,
        [{ label: "Delete photo and chapter", value: "both", danger: true }, { label: "Delete photo, keep chapter", value: "photo" }])
      : await choose("Delete this photo?", "This can't be undone.", [{ label: "Delete photo", value: "photo", danger: true }]);
    if (!v) return;
    Store.update(s => s.timeline = v === "both" ? s.timeline.filter(x => !chPhotos(x).includes(p.id)) : s.timeline.map(x => { if (!chPhotos(x).includes(p.id)) return x; const ps = chPhotos(x).filter(i => i !== p.id); return Object.assign(x, { photos: ps, photo: ps[0] || null }); }));
    await Store.delPhoto(p.id); toast(v === "both" ? "Photo and chapter deleted" : "Photo deleted");
  };
};
// ── smart chapter editor: photo → auto date + place; place search; one form for story + map
function readExif(file) { return new Promise(res => { if (!/jpe?g/i.test(file.type || file.name)) return res({});
  const r = new FileReader(); r.onerror = () => res({}); r.onload = () => { try { res(parseExif(new DataView(r.result))); } catch (e) { res({}); } }; r.readAsArrayBuffer(file.slice(0, 256 * 1024)); }); }
function parseExif(v) { if (v.getUint16(0) !== 0xFFD8) return {}; let o = 2;
  while (o < v.byteLength - 4) { const m = v.getUint16(o), len = v.getUint16(o + 2);
    if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) { const t = o + 10, le = v.getUint16(t) === 0x4949, u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
      const ifd = p => { const n = u16(p), out = {}; for (let i = 0; i < n; i++) { const e = p + 2 + i * 12; out[u16(e)] = { type: u16(e + 2), count: u32(e + 4), off: e + 8 }; } return out; };
      const val = en => { const p = en.count * ({ 2: 1, 3: 2, 4: 4, 5: 8, 10: 8 }[en.type] || 1) > 4 ? t + u32(en.off) : en.off;
        if (en.type === 2) { let s = ""; for (let i = 0; i < en.count - 1; i++) s += String.fromCharCode(v.getUint8(p + i)); return s; }
        if (en.type === 5) { const a = []; for (let i = 0; i < en.count; i++) a.push(u32(p + i * 8) / (u32(p + i * 8 + 4) || 1)); return a; }
        if (en.type === 3) return u16(p); return u32(p); };
      const i0 = ifd(t + u32(t + 4)), out = {};
      if (i0[0x8769]) { const ex = ifd(t + val(i0[0x8769])); const d = ex[0x9003] || ex[0x9004]; if (d) { const s = val(d); const mm = s.match(/^(\d{4}):(\d{2}):(\d{2})/); if (mm) out.date = `${mm[1]}-${mm[2]}-${mm[3]}`; } }
      if (!out.date && i0[0x0132]) { const mm = val(i0[0x0132]).match(/^(\d{4}):(\d{2}):(\d{2})/); if (mm) out.date = `${mm[1]}-${mm[2]}-${mm[3]}`; }
      if (i0[0x8825]) { const g = ifd(t + val(i0[0x8825]));
        if (g[2] && g[4]) { const dm = a => a[0] + a[1] / 60 + a[2] / 3600; let lat = dm(val(g[2])), lng = dm(val(g[4]));
          if (g[1] && val(g[1]) === "S") lat = -lat; if (g[3] && val(g[3]) === "W") lng = -lng; if (lat || lng) out.gps = { lat, lng }; } }
      return out; }
    if ((m & 0xFF00) !== 0xFF00) break; o += 2 + len; }
  return {}; }
async function placeName(lat, lng) { try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=16&lat=${lat}&lon=${lng}&accept-language=${lang() === "zh" ? "zh" : "en"}`).then(r => r.json());
  const a = r.address || {}; return r.name || a.attraction || a.amenity || a.leisure || a.tourism || a.suburb || a.neighbourhood || a.town || a.city || (r.display_name || "").split(",").slice(0, 2).join(",") || ""; } catch (e) { return ""; } }
async function placeSearch(q) { try { return (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=${lang() === "zh" ? "zh" : "en"}&q=${encodeURIComponent(q)}`).then(r => r.json()))
  .map(x => ({ lat: +x.lat, lng: +x.lon, name: (x.name || x.display_name.split(",")[0]), full: x.display_name })); } catch (e) { return null; } }

function chapterSheet(m, preset = {}) { const ed = !!(m && m.id); let loc = (m && m.loc) || preset.loc || null, exifDone = false;
  let pics = (m ? chPhotos(m) : []).map(id => ({ id, src: th(Store.photo(id)) }));
  sheet(ed ? "Edit chapter" : "New chapter", `<form id="chf">
    <div id="chPics"></div>
    <input type="file" name="photo" accept="image/*" multiple hidden>
    <p class="hint" id="chAuto" style="display:none"></p>
    <label class="lbl">Title</label><input class="field" name="title" value="${esc((m && m.title) || "")}" placeholder="Our first trip to Penang" required><label class="lbl">${tr("Sticker")}</label><input type="hidden" name="mood" value="${esc(fk(m && m.mood) || "heart")}"><div class="stk-pick">${["heart", "adore", "love", "party", "yum", "plead", "laugh", "sparkle", "flower", "star"].map(e => `<button type="button" data-stk="${e}" aria-label="${esc(tr(FACE_L[e]))}" class="${(fk(m && m.mood) || "heart") === e ? "on" : ""}">${fi(e)}</button>`).join("")}</div>
    <label class="lbl">Date</label><input class="field" type="date" name="date" value="${esc((m && m.date) || preset.date || keyD())}" required>
    <label class="lbl">Where?</label>
    <div id="chLoc"></div>
    <div class="loc-search"><input class="field" name="q" placeholder="Search a place (optional)" autocomplete="off"><button type="button" class="btn small sec" id="chFind">${tr("Find")}</button></div>
    <div id="chRes" class="loc-res"></div>
    <label class="lbl">Story</label><textarea class="field" name="text" placeholder="What happened…">${esc((m && m.text) || "")}</textarea>
    <button class="btn" id="chSave">${ed ? "Save changes" : "Save chapter"}</button></form>`, (sh, close) => {
    const f = $("#chf", sh), auto = $("#chAuto", sh);
    const drawLoc = () => { $("#chLoc", sh).innerHTML = loc ? `<div class="loc-chip">${ic("pin")} <span>${esc(loc.name || tr("Pinned location"))}</span><button type="button" id="chLocX" aria-label="${tr("Remove")}">${ic("x")}</button></div>` : "";
      const x = $("#chLocX", sh); if (x) x.onclick = () => { loc = null; drawLoc(); }; };
    drawLoc();
    if (loc && !loc.name) placeName(loc.lat, loc.lng).then(n => { if (loc && !loc.name) { loc.name = n; drawLoc(); } });
    const say = t => { auto.style.display = ""; auto.textContent = t; };
    const drawPics = () => { const box = $("#chPics", sh);
      box.innerHTML = !pics.length ? `<button type="button" class="ch-drop" data-add><span class="ch-prev"><span class="ch-ic">${ic("photo")}</span><b>${tr("Add photos")}</b><small>${tr("Pick one or many — date and place fill in automatically")}</small></span></button>`
        : `<div class="pic-grid">${pics.map((p, i) => `<div class="pic${i === 0 ? " cover" : ""}"><img src="${safeSrc(p.src)}" alt="">${i === 0 ? `<span class="pic-tag">${tr("Cover")}</span>` : `<button type="button" class="pic-set" data-cover="${i}">${ic("star")} ${tr("Set as cover")}</button>`}<button type="button" class="pic-x" data-x="${i}" aria-label="Remove">${ic("x")}</button></div>`).join("")}<button type="button" class="pic add" data-add><span>＋</span><small>${tr("Add more")}</small></button></div>
          <p class="hint">${pics.length} ${tr(pics.length > 1 ? "photos" : "photo")} · ${tr("tap a photo to make it the cover")}</p>`;
      $$("[data-add]", box).forEach(b => b.onclick = () => f.photo.click());
      $$("[data-x]", box).forEach(b => b.onclick = () => { const p = pics.splice(+b.dataset.x, 1)[0]; if (p && p.file) URL.revokeObjectURL(p.src); drawPics(); });
      const setCover = i => { if (i > 0) { pics.unshift(pics.splice(i, 1)[0]); drawPics(); toast(tr("Cover changed")); } };
      $$("[data-cover]", box).forEach(b => b.onclick = e => { e.stopPropagation(); setCover(+b.dataset.cover); });
      $$(".pic:not(.add)", box).forEach((el, i) => el.onclick = e => { if (!e.target.closest("[data-x]")) setCover(i); }); };
    sh.addEventListener("closed", () => pics.forEach(p => p.file && freeUrl(p.src)));
    drawPics();
    f.photo.onchange = async () => { const files = [...f.photo.files]; f.photo.value = ""; if (!files.length) return;
      files.forEach(file => pics.push({ file, src: URL.createObjectURL(file) })); drawPics();
      if (exifDone) return; let ex = {}; for (const file of files) { ex = await readExif(file); if (ex.date || ex.gps) break; } exifDone = true; const bits = [];
      if (ex.date) { f.date.value = ex.date; bits.push(tr("date")); }
      if (ex.gps) { loc = { lat: ex.gps.lat, lng: ex.gps.lng, name: "" }; drawLoc(); bits.push(tr("place")); placeName(ex.gps.lat, ex.gps.lng).then(n => { if (loc) { loc.name = n; drawLoc(); } }); }
      say(bits.length ? tr("Filled in from your photo:") + " " + bits.join(" + ") : tr("This photo has no date/location saved — add them below.")); };
    const find = async () => { const q = f.q.value.trim(); if (!q) return; $("#chRes", sh).innerHTML = `<div class="hint">${tr("Searching…")}</div>`;
      const r = await placeSearch(q); if (!r) { $("#chRes", sh).innerHTML = `<div class="hint">${tr("Search failed")}</div>`; return; }
      $("#chRes", sh).innerHTML = r.length ? r.map((x, i) => `<button type="button" data-r="${i}"><b>${esc(x.name)}</b><small>${esc(x.full)}</small></button>`).join("") : `<div class="hint">${tr("Place not found")}</div>`;
      $$("[data-r]", sh).forEach(b => b.onclick = () => { loc = r[+b.dataset.r]; delete loc.full; f.q.value = ""; $("#chRes", sh).innerHTML = ""; drawLoc(); }); };
    $("#chFind", sh).onclick = find; f.q.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); find(); } };
    f.onsubmit = async e => { e.preventDefault(); const btn = $("#chSave", f); btn.disabled = true; btn.style.opacity = .6;
      btn.textContent = tr("Saving…");
      const ids = (await Promise.all(pics.map(async p => p.id || await Store.addPhoto(await compressImage(p.file), f.title.value.trim(), f.date.value).catch(() => null)))).filter(Boolean);
      const v = { mood: (f.mood && f.mood.value) || "heart", date: f.date.value, title: f.title.value.trim(), text: f.text.value.trim(), photo: ids[0] || null, photos: ids, loc: loc ? { lat: loc.lat, lng: loc.lng, name: loc.name || "" } : null };
      Store.update(s => { if (ed) Object.assign(s.timeline.find(y => y.id === m.id), v); else s.timeline.push(Object.assign({ id: uid(), by: me() }, v)); });
      close(); toast(ed ? "Saved" : "Chapter saved"); if (MAP) { MAP._fitted = false; drawPins(); } };
  }); }
actions.addMoment = () => chapterSheet(null);
actions.editMoment = b => { const m = S().timeline.find(x => x.id === b.dataset.id); if (m && mine(m)) chapterSheet(m); };
function choose(title, msg, opts) { return new Promise(res => {
  let done = false; const fin = v => { if (done) return; done = true; res(v); };
  const close = sheet(title, `<p style="color:var(--sub);margin:0 4px 16px;line-height:1.45">${esc(tr(msg))}</p>
    ${opts.map((o, i) => `<button class="btn${o.danger ? " danger" : " sec"}" data-ch="${i}" style="margin-bottom:10px">${esc(tr(o.label))}</button>`).join("")}
    <button class="btn sec" data-ch="-1" style="background:transparent!important;border:0!important">${tr("Cancel")}</button>`, sh => {
    $$("[data-ch]", sh).forEach(b => b.onclick = () => { const v = +b.dataset.ch; fin(v < 0 ? null : opts[v].value); close(); });
  });
  const iv = setInterval(() => { if (!document.querySelector(".sheet.show")) { clearInterval(iv); fin(null); } }, 300);
}); }
actions.delMoment = async b => {
  const m = S().timeline.find(x => x.id === b.dataset.id); if (!m) return;
  const ph = chPhotos(m).length;
  const v = ph ? await choose("Delete this chapter?", ph > 1 ? "This chapter has photos. Do you also want to remove them from Photos?" : "This chapter has a photo. Do you also want to remove the photo from Photos?",
      [{ label: "Delete chapter and photo", value: "both", danger: true }, { label: "Delete chapter, keep photo", value: "chapter" }])
    : await choose("Delete this chapter?", "This can't be undone.", [{ label: "Delete chapter", value: "chapter", danger: true }]);
  if (!v) return;
  Store.update(s => s.timeline = s.timeline.filter(x => x.id !== m.id));
  if (v === "both") for (const id of chPhotos(m)) { if (!S().timeline.some(x => chPhotos(x).includes(id))) await Store.delPhoto(id); }
  toast(v === "both" ? "Chapter and photo deleted" : "Chapter deleted");
};

// ═════════════ CHAT ═════════════
function typingV() { const t = ((Store.liveData || {}).typing || {})[other()] || 0; return `<div id="typing" class="typing${Date.now() - t < 6000 ? " on" : ""}"><i></i><i></i><i></i><span>${esc(nm(other()))} ${tr("is typing…")}</span></div>`; }
setInterval(() => { if (tab === "chat") { const t = $("#typing"); if (t) { const on = Date.now() - (((Store.liveData || {}).typing || {})[other()] || 0) < 6000; t.classList.toggle("on", on); } } }, 2000);
const REACTS = ["heart", "laugh", "wow", "sad", "like", "adore"];
function chatHead() { const p = S().profile || {}, ini = i => esc((nm(i)[0] || "?").toUpperCase());
  const d = p.start ? Math.max(0, daysBetween(parseD(p.start), today0())) : 0;
  return `<div class="chat-head"><div class="ch-av"><span>${ini(1)}</span><i>${ic("heartf")}</i><span>${ini(2)}</span></div><b>${tr("Your private space")}</b>${p.start ? `<small>${lang() === "zh" ? `在一起 ${d.toLocaleString()} 天` : `${d.toLocaleString()} ${tr("days together")}`}</small>` : ""}</div>`; }
views.chat = () => { const ms = Store.msgs; let lastD = "";
  const seenTs = (((Store.liveData || {}).seen) || {})[other()] || 0;
  const lastMine = [...ms].reverse().find(m => m.by === me());
  return `<div class="top"><h1 class="large">Chat</h1><div class="top-btns"><button class="icon-btn" data-act="search" aria-label="Search">${ic("search")}</button></div></div>
  <div class="chat card" style="padding:0"><div class="chat-list" id="chatList">${chatHead()}${ms.length ? ms.map(m => { const d = keyD(new Date(m.ts)), mm = m.by === me();
    const sep = d !== lastD ? `<div class="chat-day">${fmtD(d)}</div>` : ""; lastD = d;
    const rx = Object.values(m.r || {}).filter(Boolean);
    const img = m.img && safeSrc(m.img);
    const tick = mm ? (m === lastMine ? `<span class="tick${seenTs >= m.ts ? " seen" : ""}">${seenTs >= m.ts ? ic("check") + " " + tr("Seen") : ic("check")}</span>` : "") : "";
    return sep + `<div class="bub ${mm ? "me" : "them"}${m.kind === "safe" ? " safe" : ""}${img ? " pic" : ""}" data-act="msgMenu" data-id="${m.id}">${img ? `<img src="${img}" alt="" loading="lazy" data-act="chatImg" data-id="${m.id}">` : ""}${m.t ? `<div>${esc(m.t)}</div>` : ""}<small>${new Date(m.ts).toLocaleTimeString(LOC() || [], { hour: "2-digit", minute: "2-digit" })}${tick}</small>${rx.length ? `<span class="rx">${rx.map(fi).join("")}</span>` : ""}</div>`; }).join("")
    : `<div class="empty" style="padding:60px 20px">Say something sweet to ${esc(nm(other()))}</div>`}${typingV()}</div>
  ${ms.length <= 3 ? `<div class="chat-starters" role="group" aria-label="${tr("Quick messages")}">${["Miss you", "What's for dinner?", "Goodnight"].map(t => `<button type="button" class="chat-start" data-act="chatStart" data-t="${esc(t)}">${esc(tr(t))}</button>`).join("")}</div>` : ""}
  <form class="chat-bar" data-act="sendMsg"><label class="icon-btn attach" aria-label="Send a photo">${ic("camera")}<input type="file" accept="image/*" id="chatPic" hidden></label><input class="field" name="t" placeholder="Message ${esc(nm(other()))}…" autocomplete="off" maxlength="2000"><button class="send" aria-label="${tr("Send")}">${ic("send")}</button></form></div>`; };
actions.sendMsg = async f => { const t = f.t.value.trim(); if (!t) return; f.t.value = ""; Store.setLive("typing", 0); try { await Store.sendMsg(t); } catch (e) { showErr("Send failed: " + (e.code || e.message)); }
  setTimeout(() => { const i = $("#chatList"); if (i) i.scrollTop = i.scrollHeight; const inp = $(".chat-bar input"); if (inp) inp.focus(); }, 60); };
actions.chatStart = async b => { const t = tr(b.dataset.t); try { await Store.sendMsg(t); } catch (e) { showErr("Send failed: " + (e.code || e.message)); return; }
  setTimeout(() => { const i = $("#chatList"); if (i) i.scrollTop = i.scrollHeight; }, 60); };
actions.msgMenu =(b, e) => { if (e && e.target && e.target.dataset && e.target.dataset.act === "chatImg") return; const m = Store.msgs.find(x => x.id === b.dataset.id); if (!m) return; const mine = m.by === me();
  sheet(tr("React"), `<div class="rx-pick">${REACTS.map(r => `<button data-r="${r}" aria-label="${esc(tr(FACE_L[r]))}" class="${fk((m.r || {})[me()]) === r ? "on" : ""}">${fi(r)}</button>`).join("")}</div>${mine ? `<button class="btn sec danger" id="mdel" style="width:100%;margin-top:14px">${tr("Delete message")}</button>` : ""}`, (sh, close) => {
    $$("[data-r]", sh).forEach(x => x.onclick = () => { const cur = fk((m.r || {})[me()]); Store.patchMsg(m.id, { r: { [me()]: cur === x.dataset.r ? "" : x.dataset.r } }); close(); });
    const d = $("#mdel", sh); if (d) d.onclick = async () => { close(); if (await choose("Delete this message?", "It will be removed for both of you.", [{ label: "Delete message", value: 1, danger: true }])) Store.delMsg(m.id); }; }); };
actions.chatImg = b => { const m = Store.msgs.find(x => x.id === b.dataset.id); if (!m || !safeSrc(m.img)) return; sheet("", `<img src="${safeSrc(m.img)}" alt="" style="width:100%;border-radius:18px;display:block">`); };
// chat: typing + photo + seen
document.addEventListener("input", e => { if (tab === "chat" && e.target.closest && e.target.closest(".chat-bar")) { const n = Date.now(); if (!actions._tp || n - actions._tp > 3000) { actions._tp = n; Store.setLive("typing", n); } } });
document.addEventListener("change", async e => { if (e.target.id !== "chatPic") return; const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { toast(tr("Sending photo…")); const img = await compressImage(f, 1080, .78);
    await Store.sendMsg("", { img }); setTimeout(() => { const i = $("#chatList"); if (i) i.scrollTop = i.scrollHeight; }, 80); } catch (er) { showErr("Photo failed"); } });
function markChatSeen() { const l = Store.msgs[Store.msgs.length - 1]; if (l) { ls.set("us_seen", l.ts); if (document.visibilityState === "visible" && l.by !== me() && ((((Store.liveData || {}).seen) || {})[me()] || 0) < l.ts) Store.setLive("seen", l.ts); } }
function updateBadges() { const seen = ls.get("us_seen", 0), n = tab === "chat" ? 0 : Store.msgs.filter(m => m.by !== me() && m.ts > seen).length;
  const btn = $('#tabbar [data-tab="chat"]'); if (!btn) return; let bd = $(".tbadge", btn); if (!bd) { bd = document.createElement("i"); bd.className = "tbadge"; $(".ti", btn).appendChild(bd); }
  bd.textContent = n > 9 ? "9+" : n; bd.style.display = n ? "" : "none"; }

// ═════════════ ME (personal page) ═════════════
sub.me = "wish";
const myWish = s => { s.wish = s.wish || {}; return s.wish[me()] = s.wish[me()] || []; };
views.me = () => { const w = (S().wish || {})[me()] || [], pw = (S().wish || {})[other()] || [], P = Store.priv;
  let body;
  if (sub.me === "gifts") body = `<p class="hint">${ic("lock")} Only you can see this.</p>
      <form class="inline-add" data-act="addGift"><input class="field" name="t" placeholder="Gift idea for ${esc(nm(other()))}…" required><button class="btn">Add</button></form>
      <div class="list">${P.gifts.length ? P.gifts.map(g => `<div class="row plain ${g.done ? "done" : ""}"><button class="check ${g.done ? "on" : ""}" aria-pressed="${!!g.done}" aria-label="${esc(g.t)}" data-act="togGift" data-id="${g.id}">${g.done ? ic("check") : ""}</button><div class="grow" data-act="editGift" data-id="${g.id}" style="cursor:text"><div class="t">${esc(g.t)}</div></div><button class="del" aria-label="${tr("Delete")}" data-act="delGift" data-id="${g.id}">${ic("x")}</button></div>`).join("") : `<div class="empty">No ideas yet. Listen for hints.</div>`}</div>
      ${pw.length ? `<div class="section-h">${esc(nm(other()))}'s wishlist</div><div class="list">${pw.map(x => `<div class="row plain"><div class="grow"><div class="t">${esc(x.t)}</div>${x.link ? `<a class="link-chip" href="${esc(safeHref(x.link))}" target="_blank" rel="noopener">${ic("link")} ${tr("Open link")}</a>` : ""}</div>
        <button class="btn small ${x.got ? "" : "sec"}" data-act="gotWish" data-id="${x.id}">${x.got ? ic("gift") + " " + (lang() === "zh" ? "已准备" : "Got it") : "I'll get this"}</button></div>`).join("")}</div><p class="hint">${esc(nm(other()))} can't see what you mark.</p>` : ""}`;
  else if (sub.me === "diary") body = `<p class="hint">${ic("lock")} Private diary — only you can read it.</p>
      <form data-act="addDiary" class="card"><textarea class="field" name="t" placeholder="What do you want to remember about today?" required style="min-height:100px"></textarea><button class="btn">Keep this day</button></form>
      ${[...P.diary].sort((a, b) => b.date.localeCompare(a.date)).map(d => `<div class="card"><div class="ch-date">${fmtD(d.date)}</div><p style="white-space:pre-wrap;margin:8px 0 0;line-height:1.5">${esc(d.t)}</p>
        <div class="ch-actions"><button class="ch-del" data-act="editDiary" data-id="${d.id}">Edit</button><button class="ch-del" data-act="delDiary" data-id="${d.id}">Delete</button></div></div>`).join("") || `<div class="card empty">Nothing written yet</div>`}`;
  else body = `<p class="hint">${ic("gift")} ${esc(nm(other()))} can see your wishlist, so they know what you'd love.</p>
      <form class="card" data-act="addWish"><input class="field" name="t" placeholder="Something you'd love…" required><input class="field" name="link" placeholder="Link (optional)" type="url"><button class="btn">Put it on my list</button></form>
      <div class="list">${w.length ? w.map(x => `<div class="row plain"><div class="grow" data-act="editWish" data-id="${x.id}" style="cursor:text"><div class="t">${esc(x.t)}</div>${x.link ? `<a class="link-chip" href="${esc(safeHref(x.link))}" target="_blank" rel="noopener" onclick="event.stopPropagation()"><span>${esc(x.link.replace(/^https?:\/\/(www\.)?/, "").split(/[/?#]/)[0].slice(0, 32))}</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>` : ""}</div><button class="del" aria-label="${tr("Delete")}" data-act="delWish" data-id="${x.id}">${ic("x")}</button></div>`).join("") : `<div class="empty">Nothing on your list yet</div>`}</div>`;
  return `<div class="top"><div><div class="date-sub">${esc(nm(me()))} · ${tr("Just for you")}</div><h1 class="large">${tr("Me")}</h1></div><div class="top-btns"><button class="icon-btn" data-act="search" aria-label="Search">${ic("search")}</button></div></div>
  ${seg("me", [["wish", "My wishlist"], ["gifts", "Gift ideas"], ["diary", "Diary"]])}${body}`; };
actions.addWish = f => { const t = f.t.value.trim(), link = f.link.value.trim(); if (!t) return; f.reset(); Store.update(s => myWish(s).push({ id: uid(), t, link: /^https?:\/\//.test(link) ? link : "" })); toast("Added"); };
actions.editWish = b => { const x = myWish(S()).find(y => y.id === b.dataset.id); if (x) editText("Edit", x.t, v => Store.update(s => { myWish(s).find(y => y.id === x.id).t = v; })); };
actions.delWish = b => Store.update(s => { s.wish[me()] = myWish(s).filter(y => y.id !== b.dataset.id); });
actions.gotWish = b => Store.update(s => { const x = ((s.wish || {})[other()] || []).find(y => y.id === b.dataset.id); if (x) x.got = !x.got; });
actions.addGift = f => { const t = f.t.value.trim(); if (!t) return; f.reset(); Store.priv.gifts.push({ id: uid(), t, done: false }); Store.savePriv(); };
actions.editGift = b => { const g = Store.priv.gifts.find(x => x.id === b.dataset.id); if (g) editText("Edit", g.t, v => { g.t = v; Store.savePriv(); }); };
actions.togGift = b => { const g = Store.priv.gifts.find(x => x.id === b.dataset.id); if (g) { g.done = !g.done; Store.savePriv(); } };
actions.delGift = b => { Store.priv.gifts = Store.priv.gifts.filter(x => x.id !== b.dataset.id); Store.savePriv(); };
actions.addDiary = f => { const t = f.t.value.trim(); if (!t) return; f.reset(); Store.priv.diary.push({ id: uid(), date: keyD(), t }); Store.savePriv(); toast("Saved"); };
actions.editDiary = b => { const d = Store.priv.diary.find(x => x.id === b.dataset.id); if (d) editText("Edit entry", d.t, v => { d.t = v; Store.savePriv(); }, true); };
actions.delDiary = async b => { if (await choose("Delete this entry?", "This can't be undone.", [{ label: "Delete entry", value: 1, danger: true }])) { Store.priv.diary = Store.priv.diary.filter(x => x.id !== b.dataset.id); Store.savePriv(); } };

// ═════════════ TOGETHER ═════════════

views.us = () => { if (usPage && views[usPage]) return `<button class="back-btn" data-act="usBack">‹ ${tr("Us")}</button>` + views[usPage]();
  const row = (act, e, t, s) => `<button class="hub-row" data-act="${act}"><span class="hub-ic">${e}</span><span class="grow"><b>${tr(t)}</b><small>${tr(s)}</small></span><span class="chev">›</span></button>`;
  const P = S().profile || {};
  return `<div class="top"><h1 class="large">Us</h1></div>
  <div class="hub-head card"><div class="hub-pair" aria-hidden="true">${[1, 2].map(i => { const ph = P["av" + i] && Store.photo(P["av" + i]); return `<span class="hub-pola">${ph ? `<img src="${th(ph)}" alt="">` : `<i>${esc((nm(i)[0] || "?").toUpperCase())}</i>`}</span>`; }).join("")}</div>
    <div class="hub-txt"><div class="hub-names">${esc(nm(1))} &amp; ${esc(nm(2))}</div>${P.start ? `<small>${Math.max(0, daysBetween(parseD(P.start), today0()))} days together</small><small>${fmtD(P.start)}</small>` : ""}</div></div>
  ${installCard()}
  ${openingV()}
  ${settingsHTML()}`; };
actions.usBack = () => go("us");
actions.usPlans = () => go("together"); actions.usFun = () => go("fun"); actions.usMe = () => go("me");
// one big + button
const FAB_ITEMS = [["ch", "book", "New chapter"], ["ph", "photo", "Add photos"], ["dt", "cal", "Plan a date"], ["nt", "mail", "Love note"], ["bk", "sparkle", "Bucket list"], ["hr", "bulb", ""]];
// a small menu that grows out of the round +, which turns into the close button
let addClose = null;
actions.fab = () => { if (addClose) return addClose(); const btn = $("#fab"), el = document.createElement("div"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.className = "addm"; el.innerHTML = `<div class="addm-bg"></div><div class="addm-list" role="menu" aria-label="${tr("Add")}">${FAB_ITEMS.map(([k, e, t]) => `<button role="menuitem" data-k="${k}">${art(e)}<span>${t ? tr(t) : lang() === "zh" ? `关于${esc(nm(other()))}` : `About ${esc(nm(other()))}`}</span></button>`).join("")}</div>`;
  const quiet = [...document.body.children].filter(x => x !== btn && x.id !== "gate" && x.id !== "toast" && !x.inert); quiet.forEach(x => x.inert = true);
  document.body.appendChild(el); const menu = $(".addm-list", el), items = $$("button", menu);
  const place = () => { const seen = btn.offsetWidth, w = el.clientWidth; menu.style.right = Math.max(10, w - btn.offsetLeft - btn.offsetWidth) + "px"; menu.style.bottom = (seen ? innerHeight - btn.offsetTop + 12 : 110) + "px"; }; // resting place, not the pressed (smaller) one
  place(); addEventListener("resize", place); document.documentElement.classList.add("has-add"); btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-label", tr("Close"));
  el.getBoundingClientRect(); el.classList.add("on");
  const key = e => { if (document.body.classList.contains("gated")) return; const at = items.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); addClose(true); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); el.classList.add("kb"); items[e.key === "ArrowDown" ? (at + 1) % items.length : (at < 1 ? items.length : at) - 1].focus(); }
    else if (e.key === "Tab") { e.preventDefault(); el.classList.add("kb"); const all = [...items, btn], k = all.indexOf(document.activeElement); all[(k + (e.shiftKey ? all.length - 1 : 1)) % all.length].focus(); } };
  document.addEventListener("keydown", key, true);
  addClose = focus => { addClose = null; document.removeEventListener("keydown", key, true); removeEventListener("resize", place); quiet.forEach(x => x.inert = false); document.documentElement.classList.remove("has-add"); btn.removeAttribute("aria-expanded"); btn.setAttribute("aria-label", tr("Add"));
    el.classList.remove("on"); setTimeout(() => el.remove(), calm ? 0 : 240); if (focus === true) btn.focus({ preventScroll: true }); };
  $(".addm-bg", el).onclick = () => addClose(); items.forEach(b => { b.onclick = () => { haptic(); addClose(); setTimeout(() => fabGo(b.dataset.k), calm ? 0 : 130); }; }); };
function fabGo(v) {
  if (v === "ch") actions.addMoment();
  else if (v === "ph") { sub.memories = "gallery"; if (tab === "memories") swapBelowSeg(); else go("memories"); setTimeout(() => { const i = $("#photoIn"); if (i) i.click(); }, 500); }
  else if (v === "dt") actions.addEvent();
  else if (v === "hr") actions.herAdd();
  else { sub.together = v === "nt" ? "notes" : "bucket"; if (tab === "plans") { swapBelowSeg(); placePills(); } else go("plans"); setTimeout(() => { const f = $(".inline-add .field, #screen textarea.field"); if (f) f.focus(); }, 500); } }
views.plans = () => views.together();
views.together = () => `
  <div class="top"><h1 class="large">Plans</h1><div class="top-btns"><button class="icon-btn" data-act="search" aria-label="Search">${ic("search")}</button></div></div>
  ${seg("together", [["bucket", "Bucket"], ["dates", "Dates"], ["calendar", "Calendar"], ["notes", "Notes"]])}
  ${({ bucket: bucketV, dates: datesV, calendar: calV, notes: notesV })[sub.together]()}`;

function checklist(key, items, ph) {
  const done = items.filter(i => i.done).length, pct = items.length ? Math.round(done / items.length * 100) : 0;
  return `<form class="inline-add" data-act="addItem" data-k="${key}"><input class="field" name="t" placeholder="${ph}" required><button class="btn">Add</button></form>
  ${items.length ? `<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--sub);margin:0 4px"><span>${done} of ${items.length} done</span><span>${pct}%</span></div><div class="progress"><i style="width:${pct}%"></i></div>` : ""}
  <div class="list">${items.length ? [...items].sort((a, b) => a.done - b.done).map(i => `<div class="row plain ${i.done ? "done" : ""}"><button class="check ${i.done ? "on" : ""}" aria-pressed="${!!i.done}" aria-label="${esc(i.t)}" data-act="toggle" data-k="${key}" data-id="${i.id}">${i.done ? ic("check") : ""}</button><div class="grow" ${mine(i) ? `data-act="editItem" data-k="${key}" data-id="${i.id}" style="cursor:text"` : ""}><div class="t">${esc(i.t)}</div>${i.doneAt || (i.by && !mine(i)) ? `<div class="s">${i.doneAt ? "Done " + fmtD(i.doneAt) : ""}${i.by && !mine(i) ? `${i.doneAt ? " · " : ""}by ${esc(nm(i.by))}` : ""}</div>` : ""}</div>${mine(i) ? `<button class="del" aria-label="${tr("Delete")}" data-act="delItem" data-k="${key}" data-id="${i.id}">${ic("x")}</button>` : ""}</div>`).join("") : `<div class="empty">Nothing here yet</div>`}</div>`;
}
const bucketV = () => checklist("bucket", S().bucket, "Something to do together…");
const openIdeas = () => S().ideas.filter(i => !i.done);
const datesV = () => `<section class="card spinner" data-keep="spinner" id="spinner">
    <h2 class="sp-title">What shall we do tonight?</h2>
    <button class="sp-win" data-act="spin" aria-label="${tr("Spin the wheel")}"><span class="sp-band" aria-hidden="true"></span><span class="sp-ptr" id="spPtr" aria-hidden="true">${ic("heartf")}</span><span class="sp-reel" id="spReel" aria-hidden="true">${"<span class=\"sp-row\"><span></span></span>".repeat(7)}</span></button>
    <p class="sp-say" id="spSay" role="status"></p>
    <div class="sp-acts"><button class="btn" id="spPlan" data-act="spinPlan" hidden>${ic("cal")} <span>${tr("Plan this date")}</span></button><button class="btn" id="spGo" data-act="spin">${ic("repeat")} <span>${tr("Spin")}</span></button></div>
  </section>${checklist("ideas", S().ideas, "New date idea…")}`;
actions.addItem = f => { const t = f.t.value.trim(); if (!t) return; f.reset(); Store.update(s => s[f.dataset.k].push({ id: uid(), t, done: false, by: me() })); haptic(); };
actions.toggle = b => { Store.update(s => { const i = s[b.dataset.k].find(x => x.id === b.dataset.id); i.done = !i.done; i.doneAt = i.done ? keyD() : null; }); haptic(); };
function editText(title, val, cb, multi) { sheet(title, `<form id="etf">${multi ? `<textarea class="field" name="t" required>${esc(val)}</textarea>` : `<input class="field" name="t" value="${esc(val)}" required>`}<button class="btn">Save</button></form>`, (sh, close) => {
  const f = $("#etf", sh); setTimeout(() => f.t.focus(), 350); f.onsubmit = e => { e.preventDefault(); const v = f.t.value.trim(); if (v) cb(v); close(); }; }); }
actions.editItem = b => { const k = b.dataset.k, it = S()[k].find(x => x.id === b.dataset.id); if (!it || !mine(it)) return;
  editText("Edit", it.t, v => Store.update(s => { s[k].find(x => x.id === it.id).t = v; })); };
actions.delItem = b => Store.update(s => s[b.dataset.k] = s[b.dataset.k].filter(x => x.id !== b.dataset.id));
// Date Night Spinner. SPIN.p is the wheel position in rows; seven row elements are reused for any number of ideas.
const SPIN = { p: 0, busy: 0, win: null, raf: 0 };
const spinName = i => tr(i.t);
function spinDraw() { const reel = $("#spReel"); if (!reel) return false; const L = SPIN.list || openIdeas(), n = L.length, H = reel.firstElementChild.offsetHeight || 52, base = Math.round(SPIN.p);
  [...reel.children].forEach((row, k) => { const i = base + k - 3, d = i - SPIN.p, a = Math.max(-88, Math.min(88, d * 27)), t = n ? spinName(L[((i % n) + n) % n]) : "", s = row.firstElementChild;
    if (n < 3 && !SPIN.busy && k !== 3) row.style.visibility = "hidden"; else row.style.visibility = "";
    if (s.textContent !== t) s.textContent = t;
    row.style.transform = `translate3d(0,${(Math.sin(a * Math.PI / 180) * H * 2.12).toFixed(2)}px,0) rotateX(${(-a).toFixed(2)}deg)`;
    row.style.opacity = Math.max(0, 1 - Math.abs(d) * .36).toFixed(3); row.classList.toggle("mid", k === 3); });
  return true; }
function spinUI() { const box = $("#spinner"); if (!box) return; const L = openIdeas(), none = !L.length;
  if (SPIN.win && !L.some(i => i.id === SPIN.win.id)) SPIN.win = null; // ticked off or deleted meanwhile
  const w = SPIN.busy ? null : SPIN.win; if (!SPIN.busy) { SPIN.list = null; if (w) SPIN.p = L.findIndex(i => i.id === w.id); }
  box.classList.toggle("won", !!w); box.classList.toggle("none", none); box.classList.toggle("busy", !!SPIN.busy);
  $("#spPlan").hidden = !w; const go = $("#spGo"); go.disabled = none || !!SPIN.busy; go.classList.toggle("sec", !!w); $("span", go).textContent = tr(w ? "Spin again" : "Spin");
  const say = none ? tr("Add some date ideas!") : w ? `${tr("Tonight")}: ${spinName(w)}` : ""; if ($("#spSay").textContent !== say) $("#spSay").textContent = say;
  $("#spPtr").style.transform = ""; spinDraw(); }
function spinBurst() { const b = $(".sp-band"); if (!b) return; const r = b.getBoundingClientRect();
  for (let i = 0; i < 9; i++) { const h = document.createElement("div"), side = i % 2 ? 1 : -1; h.className = "burst"; h.innerHTML = art(i % 3 ? "heartf" : "hearts"); h.style.fontSize = 13 + Math.random() * 11 + "px";
    h.style.left = r.left + r.width / 2 + side * r.width * (.12 + Math.random() * .3) + "px"; h.style.top = r.top + r.height / 2 - 10 + "px"; h.style.setProperty("--x", side * (12 + Math.random() * 60) + "px"); h.style.setProperty("--y", -(50 + Math.random() * 90) + "px"); h.style.setProperty("--r", side * Math.random() * 40 + "deg");
    h.style.animationDelay = i * 28 + "ms"; document.body.appendChild(h); setTimeout(() => h.remove(), 1500); } }
actions.spin = () => { if (SPIN.busy) return; const L = openIdeas(), n = L.length; if (!n) { const f = $(".inline-add .field"); if (f) f.focus(); return; }
  const from = SPIN.p, last = SPIN.win && SPIN.win.id; let k; do k = Math.floor(Math.random() * n); while (n > 1 && L[k].id === last);
  const done = () => { SPIN.busy = 0; SPIN.win = L[k]; spinUI(); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { SPIN.p = k; return done(); }
  SPIN.busy = 1; SPIN.list = L; SPIN.win = null; spinUI(); haptic();
  const min = Math.ceil(from) + 30, end = min + ((k - min) % n + n) % n, OVER = .34, T1 = 2900 + Math.min(500, (end - min) * 14), T2 = 620, t0 = performance.now(); let tick = Math.round(from);
  // long glide that slows to a stop just past the idea, then a soft spring back into the slot
  const at = t => t < T1 ? from + (end + OVER - from) * (1 - Math.pow(1 - t / T1, 4)) : end + OVER * Math.exp(-7 * (t - T1) / T2) * (Math.cos(6.6 * (t - T1) / T2) + 7 / 6.6 * Math.sin(6.6 * (t - T1) / T2));
  const step = now => { const t = now - t0, p0 = SPIN.p; if (t >= T1 + T2) { SPIN.p = k; done(); if ($("#spinner")) { spinBurst(); haptic(); } return; }
    SPIN.p = at(Math.max(0, t)); const c = Math.round(SPIN.p), v = SPIN.p - p0; if (c !== tick) { tick = c; if (v < .22) haptic(); }
    if (!spinDraw()) { SPIN.p = k; return done(); } // left the page: keep the result
    const ptr = $("#spPtr"), f = SPIN.p + .5 - Math.floor(SPIN.p + .5); ptr.style.transform = `rotate(${(v > .004 ? -26 * Math.max(0, 1 - f * (v > .3 ? 1.2 : 2.6)) : 0).toFixed(1)}deg)`;
    requestAnimationFrame(step); };
  requestAnimationFrame(step); };
actions.spinPlan = () => { if (SPIN.win) actions.addEvent({ title: spinName(SPIN.win), date: keyD(), then: () => { sub.together = "calendar"; if (tab === "plans") swapBelowSeg(); } }); };

const calV = () => {
  const up = upcoming(), t = today0();
  const past = S().events.filter(e => !e.yearly && parseD(e.date) < t).sort((a, b) => b.date.localeCompare(a.date));
  return `<button class="btn" data-act="addEvent" style="margin-bottom:16px">＋ Add a day to look forward to</button>
  <div class="list">${up.map(u => `<div class="row"><div class="dot" style="--c:${u.c}">${art(u.e)}</div><div class="grow"><div class="t">${esc(u.t)}</div><div class="s">${u.d.toLocaleDateString(LOC(), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</div></div><div class="badge">${inDays(u.n)}</div></div>`).join("")}</div>
  ${S().events.length ? `<div class="section-h">Your plans</div><div class="list">${S().events.map(e => `<div class="row plain"><div class="grow"><div class="t">${esc(e.title)}</div><div class="s">${fmtD(e.date)}${e.yearly ? " · every year" : ""}</div></div>${mine(e) ? `<button class="del" aria-label="${tr("Edit")}" data-act="editEvent" data-id="${e.id}">${ic("edit")}</button><button class="del" aria-label="${tr("Delete")}" data-act="delEvent" data-id="${e.id}">${ic("x")}</button>` : `<span class="badge">${esc(nm(e.by))}</span>`}</div>`).join("")}</div>` : ""}
  ${past.length ? `<p style="color:var(--sub);font-size:13px;margin:4px">${past.length} past plan(s)</p>` : ""}`;
};
actions.addEvent = (pre = {}) => sheet("New date", `<form id="ef"><label class="lbl">What</label><input class="field" name="title" value="${esc(pre.title || "")}" placeholder="Concert, trip, dinner…" required>
  <label class="lbl">When</label><input class="field" type="date" name="date" value="${esc(pre.date || "")}" required>
  <label style="display:flex;align-items:center;gap:10px;margin:6px 4px 16px"><input class="ck" type="checkbox" name="yearly"> Repeat every year</label>
  <button class="btn">Save</button></form>`, (sh, close) => {
  $("#ef", sh).onsubmit = e => { e.preventDefault(); const f = e.target; Store.update(s => s.events.push({ id: uid(), title: f.title.value.trim(), date: f.date.value, yearly: f.yearly.checked, by: me() })); close(); toast(pre.then ? "On our calendar" : "Saved"); if (pre.then) pre.then(); };
});
actions.editEvent = b => { const ev = S().events.find(x => x.id === b.dataset.id); if (!ev || !mine(ev)) return;
  sheet("Edit plan", `<form id="eef"><label class="lbl">What</label><input class="field" name="title" value="${esc(ev.title)}" required><label class="lbl">When</label><input class="field" type="date" name="date" value="${esc(ev.date)}" required>
  <label style="display:flex;align-items:center;gap:10px;margin:6px 4px 16px"><input class="ck" type="checkbox" name="yearly" ${ev.yearly ? "checked" : ""}> Repeat every year</label><button class="btn">Save changes</button></form>`, (sh, close) => {
    $("#eef", sh).onsubmit = e => { e.preventDefault(); const f = e.target; Store.update(s => Object.assign(s.events.find(x => x.id === ev.id), { title: f.title.value.trim(), date: f.date.value, yearly: f.yearly.checked })); close(); toast("Saved"); }; }); };
actions.delEvent = b => Store.update(s => s.events = s.events.filter(x => x.id !== b.dataset.id));

const NOTE_COLORS = ["#ffe58f", "#ffc9de", "#c9f2d4", "#cfe3ff", "#e5d4ff", "#ffd8b0"];
// two real columns: Safari leaves the second CSS column empty when there are few notes
function twoCols(list) { const c = ["", ""], h = [0, 0]; for (const [tall, html] of list) { const k = h[1] < h[0] ? 1 : 0; c[k] += html; h[k] += tall; } return c.map(x => `<div class="ncol">${x}</div>`).join(""); }
const notesV = () => `<div class="notes-wrap"><div class="notes-side"><form class="note-box" data-act="addNote"><textarea class="field" name="t" placeholder="Leave a little note for ${esc(nm(other()))}…" required></textarea><div class="note-bar"><button type="button" class="note-dd" data-act="doodle">${ic("pen")}<span>Draw a doodle</span></button><button class="btn small">Stick it</button></div></form></div><div class="notes-board">
  ${S().notes.length ? `<div class="notes stk">${twoCols([...S().notes].reverse().map((n, i) => [(noteImg(n) ? 170 : 0) + String(n.t || "").length * 2.4 + 90, `<div class="note" style="background:${NOTE_COLORS[n.c % NOTE_COLORS.length]};animation-delay:${i * 30}ms;transform:rotate(${((n.c * 7) % 5) - 2}deg)">${noteImg(n) ? `<img src="${noteImg(n)}">` : ""}${n.t ? `<p>${esc(n.t)}</p>` : ""}<small><span>— ${esc(nm(n.by))}, ${fmtD(n.d)}</span>${n.by === me() ? `<span>${n.t ? `<button aria-label="${tr("Edit")}" data-act="editNote" data-id="${n.id}" style="opacity:.6;margin-right:8px">${ic("edit")}</button>` : ""}<button aria-label="${tr("Delete")}" data-act="delNote" data-id="${n.id}" style="opacity:.6">${ic("x")}</button></span>` : ""}</small></div>`]))}</div>` : `<div class="card empty">No notes yet</div>`}</div></div>`;
actions.addNote = f => { const t = f.t.value.trim(); if (!t) return; f.reset(); Store.update(s => s.notes.push({ id: uid(), t, by: me(), d: keyD(), c: Math.floor(Math.random() * 6) })); toast("Note stuck"); };
actions.doodle = () => sheet("Doodle", `<canvas class="doodle" id="cv" width="700" height="700"></canvas>
  <div class="colors">${["#1c1c1e", "#ff2d55", "#af52de", "#007aff", "#34c759", "#ff9500"].map((c, i) => `<button data-c="${c}" class="${i ? "" : "on"}" style="background:${c}"></button>`).join("")}<button id="clr" style="width:auto;padding:0 12px;border-radius:16px;background:var(--fill);font-size:14px;font-weight:600">Clear</button></div>
  <button class="btn" id="sendD">Stick on the wall</button>`, (sh, close) => {
  const cv = $("#cv", sh), x = cv.getContext("2d"); let col = "#1c1c1e", drawing = false, last = null, used = false;
  x.lineCap = x.lineJoin = "round"; x.lineWidth = 9;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.onpointerdown = e => { drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drawing) return; const p = pt(e); x.strokeStyle = col; x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); last = p; used = true; };
  cv.onpointerup = cv.onpointercancel = () => drawing = false;
  $$("[data-c]", sh).forEach(b => b.onclick = () => { col = b.dataset.c; $$("[data-c]", sh).forEach(o => o.classList.toggle("on", o === b)); });
  $("#clr", sh).onclick = () => { x.clearRect(0, 0, cv.width, cv.height); used = false; };
  $("#sendD", sh).onclick = async () => { if (!used) return toast("Draw something first");
    const c2 = document.createElement("canvas"); c2.width = c2.height = 500; const y = c2.getContext("2d"); y.fillStyle = "#fff"; y.fillRect(0, 0, 500, 500); y.drawImage(cv, 0, 0, 500, 500);
    const pid = await Store.addPhoto(c2.toDataURL("image/jpeg", .8), "Doodle", keyD(), "doodle"); if (!pid) return; Store.update(s => s.notes.push({ id: uid(), t: "", pid, by: me(), d: keyD(), c: Math.floor(Math.random() * 6) })); close(); toast("Doodle stuck"); };
});
actions.editNote = b => { const n = S().notes.find(x => x.id === b.dataset.id); if (!n || n.by !== me()) return; editText("Edit note", n.t, v => Store.update(s => { s.notes.find(x => x.id === n.id).t = v; }), true); };
actions.delNote = b => { const n = S().notes.find(x => x.id === b.dataset.id); if (n && n.pid) Store.delPhoto(n.pid); Store.update(s => s.notes = s.notes.filter(x => x.id !== b.dataset.id)); };
function noteImg(n) { if (n.img) return safeSrc(n.img); const p = n.pid && Store.photo(n.pid); return p ? big(p) : ""; }

// ═════════════ FUN ═════════════
views.fun = () => {
  const lockedN = S().letters.filter(l => parseD(l.open) > today0()).length;
  return `<div class="top"><h1 class="large">Fun</h1></div>
  <div class="tiles">
    <button class="tile" data-act="reasons"><div class="e" style="--c:#ff6b9d">${art("mail")}</div><div><div class="h">Reasons I love you</div><div class="p">${S().reasons.length} cards</div></div></button>
    <button class="tile" data-act="capsule"><div class="e" style="--c:#fbbf24">${art("hourglass")}</div><div><div class="h">Time capsule</div><div class="p">${lockedN} letter(s) locked</div></div></button>
    <button class="tile" data-act="quiz"><div class="e" style="--c:#a78bfa">${art("question")}</div><div><div class="h">How well do you know me?</div><div class="p">${S().quiz.length} questions</div></div></button>
    <button class="tile" data-act="lovelang"><div class="e" style="--c:#f472b6">${art("hearts")}</div><div><div class="h">Love languages</div><div class="p">Take the quiz</div></div></button>
    <button class="tile" data-act="song"><div class="e" style="--c:#34d399">${art("music")}</div><div><div class="h">Our song</div><div class="p">${S().song ? "Play it" : "Add one"}</div></div></button>
    <button class="tile" data-act="moodHistory"><div class="e" style="--c:#60a5fa">${art("chart")}</div><div><div class="h">Mood history</div><div class="p">Last 14 days</div></div></button>
  </div>`;
};

actions.reasons = () => {
  const close = sheet("Reasons I love you", `<div class="deck"><div class="flip" id="flip"><div class="face front">${art("heartf")}<div style="position:absolute;bottom:22px;font-size:14px;font-weight:500;opacity:.9">tap to open</div></div><div class="face back" id="rb"></div></div></div>
  <button class="btn sec" id="nextR" style="margin-bottom:18px">Another one</button>
  <form id="rf"><textarea class="field" name="t" placeholder="I love you because…" style="min-height:70px" required></textarea><button class="btn">Add reason</button></form>`, sh => {
    const flip = $("#flip", sh), rb = $("#rb", sh);
    const pick = () => { const r = S().reasons; if (!r.length) { rb.innerHTML = "No reasons yet — add the first one below"; return; } const x = r[Math.floor(Math.random() * r.length)]; rb.innerHTML = `<div>${esc(x.t)}<div style="font-size:13px;color:var(--sub);margin-top:12px;font-weight:500">— ${esc(nm(x.by))}</div></div>`; };
    pick(); flip.onclick = () => { flip.classList.toggle("on"); haptic(); };
    $("#nextR", sh).onclick = () => { flip.classList.remove("on"); setTimeout(() => { pick(); flip.classList.add("on"); }, 350); };
    $("#rf", sh).onsubmit = e => { e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return; Store.update(s => s.reasons.push({ id: uid(), t, by: me() })); e.target.reset(); toast("Added"); };
  });
};

actions.capsule = () => {
  const list = () => [...S().letters].sort((a, b) => a.open.localeCompare(b.open)).map(l => { const locked = parseD(l.open) > today0(), mine = l.by === me();
    return `<div class="card capsule ${locked ? "locked" : ""}"><div style="display:flex;justify-content:space-between;align-items:center"><div><div class="t" style="font-weight:600">${art(locked ? "lock" : "mail")} ${esc(l.title)}</div><div style="font-size:13px;color:var(--sub)">From ${esc(nm(l.by))} · opens ${fmtD(l.open)} ${locked ? `(${inDays(daysBetween(today0(), parseD(l.open)))})` : ""}</div></div></div>
    ${locked ? (mine ? `<p style="font-size:13px;color:var(--sub)">Sealed. Even you can't peek</p>` : "") : `<p style="white-space:pre-wrap;margin:10px 0 0">${esc(l.t)}</p>`}</div>`; }).join("") || `<div class="empty">No letters yet</div>`;
  sheet("Time capsule", `<div id="cl">${list()}</div><div class="section-h">Write a letter to the future</div>
  <form id="lf"><input class="field" name="title" placeholder="Title (e.g. Open on our 2nd anniversary)" required><textarea class="field" name="t" placeholder="Dear future us…" required></textarea>
  <label class="lbl">Can be opened on</label><input class="field" type="date" name="open" min="${keyD(new Date(Date.now() + DAY))}" required><button class="btn">${ic("lock")} Seal letter</button></form>`, sh => {
    $("#lf", sh).onsubmit = e => { e.preventDefault(); const f = e.target; Store.update(s => s.letters.push({ id: uid(), title: f.title.value.trim(), t: f.t.value.trim(), open: f.open.value, by: me() })); f.reset(); $("#cl", sh).innerHTML = list(); toast("Sealed until " + fmtD(f.open.value || "")); };
  });
};

actions.quiz = () => {
  const draw = () => { const mineQ = S().quiz.filter(q => q.by === me()), theirQ = S().quiz.filter(q => q.by === other());
    return `<div class="section-h" style="margin-top:4px">Guess ${esc(nm(other()))}'s answers</div>
    ${theirQ.length ? theirQ.map(q => `<div class="card"><div class="t" style="font-weight:600;margin-bottom:8px">${esc(q.q)}</div><details><summary style="color:var(--accent);cursor:pointer">Think of your guess, then reveal</summary><div class="ans" style="margin-top:8px">${esc(q.a)}</div></details></div>`).join("") : `<div class="card empty">${esc(nm(other()))} hasn't written questions yet</div>`}
    <div class="section-h">Your questions about you (${mineQ.length})</div>
    <div class="list">${mineQ.map(q => `<div class="row plain"><div class="grow"><div class="t">${esc(q.q)}</div><div class="s">Answer: ${esc(q.a)}</div></div><button class="del" aria-label="${tr("Delete")}" data-delq="${q.id}">${ic("x")}</button></div>`).join("") || `<div class="empty">Write questions about yourself for ${esc(nm(other()))} to guess</div>`}</div>`; };
  sheet("How well do you know me?", `<div id="qz">${draw()}</div><form id="qf"><input class="field" name="q" placeholder="Question (e.g. My dream job?)" required><input class="field" name="a" placeholder="The right answer" required><button class="btn">Add question</button></form>`, sh => {
    const hook = () => $$("[data-delq]", sh).forEach(b => b.onclick = () => { Store.update(s => s.quiz = s.quiz.filter(x => x.id !== b.dataset.delq)); $("#qz", sh).innerHTML = draw(); hook(); });
    hook();
    $("#qf", sh).onsubmit = e => { e.preventDefault(); const f = e.target; Store.update(s => s.quiz.push({ id: uid(), q: f.q.value.trim(), a: f.a.value.trim(), by: me() })); f.reset(); $("#qz", sh).innerHTML = draw(); hook(); };
  });
};

actions.lovelang = () => {
  const result = i => { const r = S().lovelang[i]; if (!r) return `<div class="empty" style="padding:10px">${esc(nm(i))} hasn't taken it yet</div>`;
    const tot = Object.values(r).reduce((a, b) => a + b, 0) || 1;
    return `<div class="bars">${Object.entries(LN()).sort((a, b) => (r[b[0]] || 0) - (r[a[0]] || 0)).map(([k, n]) => `<div class="bar"><span>${n}</span><div class="progress"><i style="width:${Math.round((r[k] || 0) / tot * 100)}%"></i></div></div>`).join("")}</div>`; };
  const showRes = () => `${[1, 2].map(i => `<div class="card"><div class="t" style="font-weight:700;margin-bottom:6px">${esc(nm(i))}</div>${result(i)}</div>`).join("")}<button class="btn" id="llstart">${S().lovelang[me()] ? "Retake" : "Take"} the quiz</button>`;
  sheet("Love languages", `<div id="ll">${showRes()}</div>`, sh => {
    const box = $("#ll", sh);
    const start = () => { let i = 0; const sc = { W: 0, A: 0, G: 0, Q: 0, T: 0 };
      const step = () => { if (i >= LQ().length) { Store.update(s => s.lovelang[me()] = sc); box.innerHTML = showRes(); $("#llstart", sh).onclick = start; toast("Done"); return; }
        const [a, b] = LQ()[i];
        box.innerHTML = `<div style="color:var(--sub);font-size:13px;margin:4px">Question ${i + 1} of ${LQ().length} · which feels more loving?</div><div class="progress"><i style="width:${i / LQ().length * 100}%"></i></div>
        ${[a, b].map(o => `<button class="card pressable" data-l="${o[1]}" style="width:100%;text-align:left;font-size:17px;padding:20px">${esc(o[0])}</button>`).join("")}`;
        $$("[data-l]", box).forEach(x => x.onclick = () => { sc[x.dataset.l]++; i++; haptic(); step(); }); };
      step(); };
    $("#llstart", sh).onclick = start;
  });
};

actions.song = () => {
  const embed = url => { if (!url || !/^https?:\/\//i.test(url)) return url ? `<div class="cap" style="color:var(--sub)">Use a link starting with https://</div>` : "";
    let m = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/); if (m) return `<iframe class="embed" style="aspect-ratio:16/9" src="https://www.youtube-nocookie.com/embed/${m[1]}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    m = url.match(/open\.spotify\.com\/(track|album|playlist)\/(\w+)/); if (m) return `<iframe class="embed" height="152" src="https://open.spotify.com/embed/${m[1]}/${m[2]}" allow="autoplay; clipboard-write; encrypted-media"></iframe>`;
    return `<a href="${esc(safeHref(url))}" target="_blank" rel="noopener" class="btn sec" style="display:block;text-align:center;text-decoration:none;margin-top:10px">${ic("music")} Open song</a>`; };
  sheet("Our song", `<div id="se">${embed(S().song)}</div><form id="sf" style="margin-top:16px"><label class="lbl">YouTube or Spotify link</label><input class="field" name="u" value="${esc(S().song)}" placeholder="https://…"><button class="btn">Save</button></form>`, sh => {
    $("#sf", sh).onsubmit = e => { e.preventDefault(); const u = e.target.u.value.trim(); Store.update(s => s.song = u); $("#se", sh).innerHTML = embed(u); toast("Saved"); };
  });
};

actions.moodHistory = () => {
  const rows = []; for (let i = 0; i < 14; i++) { const d = new Date(today0() - i * DAY), k = keyD(d), m = S().moods[k] || {};
    rows.push(`<div class="row plain"><div class="grow"><div class="t">${d.toLocaleDateString(LOC(), { weekday: "short", day: "numeric", month: "short" })}</div></div><div style="font-size:24px;width:44px;text-align:center">${m[1] ? fi(m[1]) : "·"}</div><div style="font-size:24px;width:44px;text-align:center">${m[2] ? fi(m[2]) : "·"}</div></div>`); }
  sheet("Mood history", `<div class="row plain" style="font-size:12px;color:var(--sub)"><div class="grow"></div><div style="width:44px;text-align:center">${esc(nm(1))}</div><div style="width:44px;text-align:center">${esc(nm(2))}</div></div><div class="list">${rows.join("")}</div>`);
};

// ═════════════ SETTINGS ═════════════
const SOPEN = new Set();
const settingsHTML = () => { const p = S().profile; return `${Store.mode === "cloud" ? `<div class="section-h">${tr("Partner")}</div><div class="us-sec">
  <div class="list pair-box">
    <div class="row plain"><div class="grow"><div class="t">${(Store.members || []).length > 1 ? ic("hearts") + " " + tr("Paired with") + " " + esc(nm(other())) : ic("hourglass") + " " + tr("Waiting for your partner")}</div>
      <div class="s">${(Store.members || []).length > 1 ? tr("You both see and edit the same page") : tr("Send them this code — they tap “Join with code”")}</div></div>
      <button class="badge pair-code" data-act="copyCode" title="${tr("Copy")}" aria-label="${tr("Copy")} ${esc(Store.code || "")}">${esc(Store.code || "")}</button></div>
    <button class="row plain" id="unpair" style="width:100%;text-align:left;color:#ff3b30"><div class="grow t">${(Store.members || []).length > 1 ? tr("Unpair") : tr("Leave this page")}</div><span class="badge">${ic("heartbreak")}</span></button>
  </div></div>` : ""}<div class="section-h">${tr("Theme")}</div><div class="us-sec">
  <div class="card">
    <label class="lbl">${tr("Appearance")}</label><div class="choice modes" data-ch="mode"><span class="pill"></span>${[["light", "sun", "Light"], ["dark", "moon", "Dark"], ["auto", "contrast", "Auto"]].map(([k, e, t]) => { const on = (ls.get("us_theme", {}).mode || "auto") === k; return `<button data-setmode="${k}" class="${on ? "on" : ""}" aria-pressed="${on}"><span aria-hidden="true">${ic(e)}</span> ${tr(t)}</button>`; }).join("")}</div>
    <label class="lbl">Accent colour</label><div class="colors">${ACCENTS.map(c => `<button data-accent="${c}" aria-label="${tr("Accent colour")} ${c}" class="${accentOf(ls.get("us_theme", {}).accent) === c ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
    <label class="lbl">Background</label><div class="walls">${Object.entries(WALLS).map(([k, n]) => `<button data-wallk="${k}" class="wsw ws-${k}${(ls.get("us_theme", {}).wall || "rose") === k ? " on" : ""}"><span>${n}</span></button>`).join("")}</div>
  </div></div><div class="section-h">${tr("Language")}</div><div class="us-sec">
  <div class="choice" data-ch="lang"><span class="pill"></span><button data-lang="en" class="${lang() === "en" ? "on" : ""}">English</button><button data-lang="zh" class="${lang() === "zh" ? "on" : ""}">中文</button></div></div><div class="section-h">${tr("Reminders")}</div><div class="us-sec">
  <div class="list">
    <button class="row plain" id="notifBtn"><div class="grow"><div class="t">Get alerts on this device</div><div class="s" id="notifS">${ls.get("us_notif") === 1 && "Notification" in window && Notification.permission === "granted" ? "On — anniversaries, birthdays, love from your partner" : "Off"}</div></div><span class="badge">${ic("bell")}</span></button>
    <button class="row plain" id="icsBtn"><div class="grow"><div class="t">Add dates to my phone calendar</div><div class="s">Reminders 1 day before, even when the site is closed</div></div><span class="badge">${ic("cal")}</span></button>
  </div></div><div class="section-h">${tr("Account and security")}</div><div class="us-sec">
  ${Store.mode === "cloud" ? "" : `<label class="lbl">I am</label>`}<div class="choice" data-ch="me" style="${Store.mode === "cloud" ? "display:none" : ""}"><span class="pill"></span><button data-me="1" class="${me() === 1 ? "on" : ""}">${esc(p.n1)}</button><button data-me="2" class="${me() === 2 ? "on" : ""}">${esc(p.n2)}</button></div>
  <div class="list">
    ${Store.mode === "cloud" ? `<button class="row plain" id="chmail" style="width:100%;text-align:left"><div class="grow"><div class="t">${tr("Email")}</div><div class="s">${esc(Store.user ? Store.user.email : "")}</div></div><span class="badge">›</span></button><button class="row plain" id="chpw" style="width:100%;text-align:left"><div class="grow"><div class="t">${tr("Password")}</div><div class="s">${tr("For signing in on a new device")}</div></div><span class="badge">›</span></button>` : ""}
    <button class="row plain" id="chpin" style="width:100%;text-align:left"><div class="grow"><div class="t">${tr("Passcode")}</div><div class="s">${tr("The 4 numbers that open the page")}</div></div><span class="badge">›</span></button>
    <button class="row plain" id="lockNow" style="width:100%;text-align:left"><div class="grow t">Lock now</div><span class="badge">${ic("lock")}</span></button>
  </div></div><div class="section-h">${tr("More")}</div><div class="sbars"><details class="sbar" data-k="prof"${SOPEN.has("prof") ? " open" : ""}><summary><span class="hub-ic">${art("user")}</span><span class="grow"><b>${tr("Profile")}</b><small>${tr("Names, dates, photos")}</small></span><span class="chev">›</span></summary><div class="sbody">
  <form id="pf">
    <div class="pcards"><div class="pcard"><label class="ppick av" style="${(() => { const ph = p.av1 && Store.photo(p.av1); return ph ? `background-image:url(&quot;${th(ph)}&quot;)` : ""; })()}"><input type="file" name="av1" accept="image/*" hidden><span class="pp-ini">${esc((p.n1 || "?")[0].toUpperCase())}</span><span class="pp-cam">${ic("camera")}</span></label><input class="field" name="n1" value="${esc(p.n1)}" required placeholder="${tr("Name")}"><label class="lbl">${art("cake")} ${tr("Birthday")}</label><input class="field" type="date" aria-label="Birthday" name="b1" value="${esc(p.b1 || "")}"></div><div class="pcard"><label class="ppick av" style="${(() => { const ph = p.av2 && Store.photo(p.av2); return ph ? `background-image:url(&quot;${th(ph)}&quot;)` : ""; })()}"><input type="file" name="av2" accept="image/*" hidden><span class="pp-ini">${esc((p.n2 || "?")[0].toUpperCase())}</span><span class="pp-cam">${ic("camera")}</span></label><input class="field" name="n2" value="${esc(p.n2)}" required placeholder="${tr("Name")}"><label class="lbl">${art("cake")} ${tr("Birthday")}</label><input class="field" type="date" aria-label="Birthday" name="b2" value="${esc(p.b2 || "")}"></div></div>
    <div class="section-sub">${ic("hearts")} ${tr("Our dates")}</div><div class="pgrid"><div><label class="lbl">${tr("We met on")}</label><input class="field" type="date" aria-label="Day you met" name="met" value="${esc(p.met || "")}" max="${keyD()}"></div><div><label class="lbl">${tr("Together since")}</label><input class="field" type="date" aria-label="Together since" name="start" value="${esc(p.start || "")}"></div></div>
    <div class="section-sub">${ic("photo")} ${tr("Photos")}</div><div class="pgrid"><label class="ppick wide" style="${(() => { const ph = p.cover && Store.photo(p.cover); return ph ? `background-image:url(&quot;${th(ph)}&quot;)` : ""; })()}"><input type="file" name="cover" accept="image/*" hidden><span class="pp-lbl">${ic("camera")} ${tr("Cover photo")}</span></label><label class="ppick wide" style="${(() => { const ph = p.wall && Store.photo(p.wall); return ph ? `background-image:url(&quot;${th(ph)}&quot;)` : ""; })()}"><input type="file" name="wall" accept="image/*" hidden><span class="pp-lbl">${ic("camera")} ${tr("Wallpaper")}</span></label></div>
    ${p.wall ? `<label style="display:flex;gap:10px;align-items:center;margin:0 6px 14px;font-size:15px"><input class="ck" type="checkbox" name="nowall"> Remove wallpaper photo</label>` : ""}
    <button class="btn">${tr("Save")}</button>
  </form></div></details><details class="sbar" data-k="data"${SOPEN.has("data") ? " open" : ""}><summary><span class="hub-ic">${art("save")}</span><span class="grow"><b>${tr("Data and backup")}</b><small>${tr("Sync, backup, sign out")}</small></span><span class="chev">›</span></summary><div class="sbody">
  <div class="list">
    <div class="row plain"><div class="grow"><div class="t">Sync</div><div class="s">${Store.mode === "cloud" ? tr("On — both phones share everything") : tr("Off — saved only on this device. Turn on sync to share with your partner.")}</div></div><span class="badge">${ic(Store.mode === "cloud" ? "cloud" : "phone")}</span></div>
    <div class="row plain space-row"><div class="grow"><div class="t">${tr("Space used")}</div><div class="space-bar"><i id="spBar"></i></div><small class="cap" id="spTxt">…</small></div></div><button class="row plain" id="exp" style="width:100%;text-align:left"><div class="grow t">Export backup</div><span class="badge">${ic("download")}</span></button>
    <label class="row plain" style="cursor:pointer"><div class="grow t">Import backup</div><span class="badge">${ic("upload")}</span><input type="file" id="imp" accept=".json" hidden></label>
    ${Store.mode === "cloud" ? `<button class="row plain" id="so" style="width:100%;text-align:left;color:var(--accent)"><div class="grow t">Sign out</div></button>` : ""}
  </div></div></details></div>`; };
function fmtMB(b) { return b > 1024 * 1024 * 100 ? (b / 1073741824).toFixed(2) + " GB" : (b / 1048576).toFixed(1) + " MB"; }
function spaceUsed() { let n = JSON.stringify(Store.state || {}).length + JSON.stringify(Store.msgs || []).length;
  (Store.photos || []).forEach(p => { if (p.type === "video") n += (p.chunks || 1) * 900000; else n += (p.thumb || "").length + (p.data || "").length + (p.split ? (p.sz || (p.thumb || "").length * 9) : 0); }); return n; }
async function doBackup(auto) { try { if (!auto) toast(tr("Preparing backup…"));
    const photos = []; for (const p of Store.photos || []) { const q = { ...p }; if (p.split && !p.data && Store.mode === "cloud") { try { q.data = FULL[p.id] || (await Store.base.collection("pfull").doc(p.id).get()).data().d; } catch (e) {} } photos.push(q); }
    let msgs = Store.msgs; if (Store.mode === "cloud") try { msgs = (await Store.base.collection("messages").orderBy("ts").get()).docs.map(d => d.data()); } catch (e) {} // all of it, not only the newest on screen
    const blob = new Blob([JSON.stringify({ v: 2, at: Date.now(), state: Store.state, photos, msgs })], { type: "application/json" });
    saveFile(blob, `our-page-backup-${keyD()}.json`);
    ls.set("us_lastbk", Date.now()); toast(auto ? tr("Monthly backup saved to your Downloads") : tr("Backup downloaded")); } catch (e) { if (!auto) showErr("Backup failed"); } }
// ── email and password, changed from inside the page. Firebase wants the current password first. ──
const weakPw = p => p.length < 8 || !/\d/.test(p) || !/\p{L}/u.test(p);
const ACC_ERR = { "auth/invalid-credential": "That current password isn't right", "auth/wrong-password": "That current password isn't right", "auth/invalid-login-credentials": "That current password isn't right",
  "auth/weak-password": "Choose a stronger password", "auth/password-does-not-meet-requirements": "Choose a stronger password", "auth/email-already-in-use": "That email already has an account", "auth/invalid-email": "That email doesn't look right",
  "auth/too-many-requests": "Too many tries — wait a few minutes and try again", "auth/network-request-failed": "No internet — try again when you're online" };
const reauth = pw => Store.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(Store.user.email, pw));
function accForm(sh, run) { const f = $("form", sh), er = $(".acc-err", sh), b = $("form .btn", sh), ck = $(".acc-show input", sh);
  ck.onchange = () => $$("input[data-pw]", sh).forEach(i => i.type = ck.checked ? "text" : "password");
  f.onsubmit = async e => { e.preventDefault(); if (b.disabled) return; er.textContent = ""; er.classList.remove("ok"); b.disabled = true;
    try { const bad = await run(f); if (bad) er.textContent = tr(bad); } catch (x) { er.textContent = tr(ACC_ERR[x.code] || "That didn't work. Try again.") + (ACC_ERR[x.code] ? "" : ` (${x.code || x.message})`); }
    b.disabled = false; }; }
const pwBox = (n, l, ac) => `<label class="lbl" for="acc-${n}">${tr(l)}</label><input class="field" id="acc-${n}" data-pw type="password" name="${n}" autocomplete="${ac}" required>`;
const accEnd = btn => `<label class="acc-show"><input class="ck" type="checkbox"> ${tr("Show password")}</label><p class="acc-err" role="alert"></p><button class="btn">${tr(btn)}</button>`;
function changePassword() { sheet(tr("Change password"), `<form><input type="email" autocomplete="username" value="${esc(Store.user.email)}" hidden>${pwBox("old", "Current password", "current-password")}${pwBox("p", "New password", "new-password")}<p class="cap acc-tip">${tr("At least 8 characters, with letters and numbers")}</p>${pwBox("p2", "New password again", "new-password")}${accEnd("Change password")}</form><button class="link acc-forgot">${tr("Forgot current password?")}</button>`, (sh, close) => {
  accForm(sh, async f => { const p = f.p.value;
    if (weakPw(p)) return "At least 8 characters, with letters and numbers";
    if (p !== f.p2.value) return "Passwords don't match";
    if (p === f.old.value) return "That's the same as the current one";
    await reauth(f.old.value); await Store.user.updatePassword(p); close(); toast(tr("Password changed")); });
  $(".acc-forgot", sh).onclick = async () => { const er = $(".acc-err", sh), fb = $(".acc-forgot", sh); if (fb.disabled) return; fb.disabled = true; try { er.classList.remove("ok"); await Store.auth.sendPasswordResetEmail(Store.user.email); er.classList.add("ok"); er.textContent = tr("Reset link sent — check your email"); } catch (x) { er.textContent = tr(ACC_ERR[x.code] || "That didn't work. Try again."); fb.disabled = false; } }; }); }
function changeEmail() { sheet(tr("Change email"), `<form><p class="cap acc-tip">${tr("Now:")} ${esc(Store.user.email)}</p><label class="lbl" for="acc-e">${tr("New email")}</label><input class="field" id="acc-e" type="email" name="e" autocomplete="email" required>${pwBox("old", "Current password", "current-password")}${accEnd("Send link")}</form>`, (sh, close) => {
  accForm(sh, async f => { const em = f.e.value.trim(); if (em.toLowerCase() === Store.user.email.toLowerCase()) return "That's the same as the current one";
    await reauth(f.old.value); await Store.user.verifyBeforeUpdateEmail(em);
    f.outerHTML = `<div class="acc-done">${ic("mail")}<b>${tr("Check your new email")}</b><p>${tr("Tap the link we sent to")} ${esc(em)}. ${tr("Your email changes after that, and you sign in again with the new one.")}</p></div>`; }); }); }
// only a real backup gets in: known parts, each of the right kind
function cleanBackup(d) { const kind = v => Array.isArray(v) ? "list" : v === null ? "null" : typeof v; if (kind(d) !== "object" || kind(d.state) !== "object") return null;
  const base = DEFAULT(), state = {}; for (const k in base) { if (!(k in d.state)) continue; const v = d.state[k], ok = k === "profile" ? kind(v) === "object" : kind(v) === kind(base[k]); if (!ok) { if (v === null) continue; return null; } state[k] = v; }
  for (const k in d.state) if (!(k in base)) state[k] = d.state[k];
  if (!state.profile || (d.photos != null && !Array.isArray(d.photos))) return null; const photos = d.photos || []; if (photos.some(p => kind(p) !== "object" || typeof p.id !== "string" || !p.id || p.id.includes("/"))) return null;
  const msgs = Array.isArray(d.msgs) ? d.msgs.filter(m => kind(m) === "object" && typeof m.id === "string" && m.id && !m.id.includes("/") && typeof m.ts === "number").map(m => ({ ...m, t: String(m.t || "") })) : []; return { state, photos, msgs }; }
function bindSettings(sh) { const close = () => {}; if (!$("#pf", sh)) return;
  $$(".ppick input[type=file]", sh).forEach(inp => inp.onchange = () => { const f = inp.files[0], l = inp.closest(".ppick"); if (!f) return; const u = URL.createObjectURL(f), pre = new Image(); pre.onload = pre.onerror = () => { freeUrl(l._u); l._u = u; l.style.backgroundImage = `url("${u}")`; l.classList.add("picked"); }; pre.src = u; });
  $$("details.sbar", sh).forEach(d => d.ontoggle = () => { d.open ? SOPEN.add(d.dataset.k) : SOPEN.delete(d.dataset.k); if (d.open) setTimeout(() => d.scrollIntoView({ behavior: "smooth", block: "start" }), 60); });

    $("#pf", sh).onsubmit = async e => { e.preventDefault(); const f = e.target;
      const freePicks = () => $$(".ppick", sh).forEach(l => { freeUrl(l._u); l._u = ""; });
      const av = {}; for (const i of [1, 2]) if (f["av" + i].files[0]) av["av" + i] = await Store.addPhoto(await compressImage(f["av" + i].files[0], 400), nm(i), keyD(), "avatar");
      if (f.cover.files[0]) av.cover = await Store.addPhoto(await compressImage(f.cover.files[0], 1800, .82), "Cover", keyD(), "cover");
      if (f.wall.files[0]) av.wall = await Store.addPhoto(await compressImage(f.wall.files[0], 1400, .8), "Wallpaper", keyD(), "wall");
      else if (f.nowall && f.nowall.checked) av.wall = null;
      Store.update(s => Object.assign(s.profile, { n1: f.n1.value.trim(), n2: f.n2.value.trim(), met: f.met.value, start: f.start.value, b1: f.b1.value, b2: f.b2.value }, av)); setTimeout(freePicks, 1500); toast("Saved"); };
    $$("[data-me]", sh).forEach(b => b.onclick = () => { ls.set("us_me", +b.dataset.me); $$("[data-me]", sh).forEach(x => x.classList.toggle("on", x === b)); placePills(); refresh(); });
    $$("[data-setmode]", sh).forEach(b => b.onclick = () => { const t = ls.get("us_theme", {}); t.mode = b.dataset.setmode; ls.set("us_theme", t); applyTheme(); $$("[data-setmode]", sh).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); placePills(); });
    $$("[data-accent]", sh).forEach(b => b.onclick = () => { const t = ls.get("us_theme", {}); t.accent = b.dataset.accent; ls.set("us_theme", t); applyTheme(); $$("[data-accent]", sh).forEach(x => x.classList.toggle("on", x === b)); });
    $$("[data-wallk]", sh).forEach(b => b.onclick = () => { const t = ls.get("us_theme", {}); t.wall = b.dataset.wallk; ls.set("us_theme", t); applyTheme(); $$("[data-wallk]", sh).forEach(x => x.classList.toggle("on", x === b)); });
    $$("[data-lang]", sh).forEach(b => b.onclick = () => { if (b.dataset.lang === lang()) return; ls.set("us_lang", b.dataset.lang); $$("[data-lang]", sh).forEach(x => x.classList.toggle("on", x === b)); placePills(); saveResume(); setTimeout(() => location.reload(), 380); });
    $("#notifBtn", sh).onclick = async () => { if (!("Notification" in window)) return toast("This browser can't show notifications");
      if (ls.get("us_notif") === 1 && Notification.permission === "granted") { ls.set("us_notif", 0); $("#notifS", sh).textContent = tr("Off"); return; }
      const r = await Notification.requestPermission(); if (r === "granted") { ls.set("us_notif", 1); $("#notifS", sh).textContent = tr("On"); notify("Notifications on", "We'll remind you of your special days"); checkReminders(); } else toast("Notifications blocked in browser settings"); };
    $("#icsBtn", sh).onclick = icsExport;
    $("#chpin", sh).onclick = () => {
      if (!ls.get("us_pin")) return Gate.newPin(() => toast("Passcode changed"), true);
      Gate.keypad("Enter current passcode", async (c, bad) => {
        const L = ls.get("us_pinlock", { n: 0, until: 0 });
        if (Date.now() < L.until) { bad(); toast(`Too many tries — wait ${Math.ceil((L.until - Date.now()) / 1000)}s`); return; }
        if (await sha(c) === ls.get("us_pin")) { ls.set("us_pinlock", { n: 0, until: 0 }); Gate.newPin(() => toast("Passcode changed"), true); }
        else { L.n++; if (L.n >= 5) L.until = Date.now() + 30000 * Math.pow(2, Math.min(5, L.n - 5)); ls.set("us_pinlock", L); bad(); }
      }, true);
    };
    const cm = $("#chmail", sh), cw = $("#chpw", sh); if (cm) cm.onclick = changeEmail; if (cw) cw.onclick = changePassword;
    $("#lockNow", sh).onclick = () => { Gate.lock(); };
    $("#exp", sh).onclick = () => doBackup(false);
    (() => { const u = spaceUsed(), pct = Math.min(100, u / (1024 * 1024 * 1024) * 100); const b = $("#spBar", sh), t = $("#spTxt", sh); if (b) { b.style.width = Math.max(1, pct) + "%"; b.classList.toggle("warn", pct >= 80); } if (t) t.textContent = `≈ ${fmtMB(u)} ${tr("of")} 1 GB ${tr("free space")} (${pct < 1 ? "<1" : Math.round(pct)}%)` + (pct >= 80 ? " — " + tr("almost full") : ""); })();
    $("#imp", sh).onchange = async e => { const f = e.target.files[0]; if (!f) return; e.target.value = "";
      let d; try { d = cleanBackup(JSON.parse(await f.text())); } catch (er) {} if (!d) return toast("Invalid backup file");
      if (!confirm(tr("Replace current data with this backup?"))) return;
      try { Store.update(s => Object.assign(s, d.state)); for (const p of d.photos) { if (Store.mode !== "cloud") { Store.photos = Store.photos.filter(x => x.id !== p.id); Store.photos.push(p); } else { const q = { ...p }; if (q.split) { delete q.data; if (p.data) await Store.base.collection("pfull").doc(p.id).set({ d: p.data }); } await Store.pcol.doc(p.id).set(q); } }
        const have = new Set(Store.msgs.map(m => m.id)), add = d.msgs.filter(m => !have.has(m.id));
        if (Store.mode === "cloud") for (const m of add) await Store.base.collection("messages").doc(m.id).set(m); else if (add.length) { Store.msgs = Store.msgs.concat(add).sort((a, b) => a.ts - b.ts); if (Store.mode === "local") ls.set("us_msgs", Store.msgs.slice(-500)); } if (Store.mode === "local") ls.set("us_photos", Store.photos);toast("Imported"); refresh(); } catch (er) { toast("Import stopped — check your internet and try again"); } };
    const so = $("#so", sh); if (so) so.onclick = () => Store.auth.signOut().then(() => location.reload());
    const up = $("#unpair", sh); if (up) up.onclick = async () => {
      const paired = (Store.members || []).length > 1;
      const v = await choose(paired ? tr("Unpair from") + " " + nm(other()) + "?" : tr("Leave this page?"),
        paired ? tr("You'll stop seeing this page. Everything stays saved for your partner, and you can pair again later with the same code.") : tr("You can start a new page or join your partner's page with their code."),
        [{ label: paired ? tr("Unpair") : tr("Leave"), value: 1, danger: true }]);
      if (!v) return; loading(true, tr("Unpairing…"));
      try { await Store.unpair(); location.reload(); } catch (e) { Gate.hide(); showErr(tr("Couldn't unpair: ") + (e.code || e.message)); } };
  }
actions.settings = () => go("us");

const SINCE = (() => { try { const q = new URLSearchParams(location.search).get("since"); if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) sessionStorage.setItem("us_since", q); return sessionStorage.getItem("us_since") || ""; } catch (e) { return ""; } })();
const JOIN = (() => { try { const q = new URLSearchParams(location.search).get("join"); if (q) { sessionStorage.setItem("us_join", q.trim().toUpperCase()); history.replaceState(null, "", location.pathname); } return sessionStorage.getItem("us_join") || ""; } catch (e) { return ""; } })();
// ═════════════ OPENING LETTER ═════════════
// The draft lives in Store.priv (only the writer can read it). "Seal" copies it to the shared S().opening[slot],
// which opens by itself once, the next time the other person comes in: { id, by, title, body, sign, at, opened }
const WAX = `<svg viewBox="0 0 72 72" aria-hidden="true"><defs><radialGradient id="wax" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#f0587a"/><stop offset=".55" stop-color="#c92450"/><stop offset="1" stop-color="#8f1236"/></radialGradient></defs>
  <path d="M36 3c6-1 9 3 14 5s10 2 13 7 1 9 3 14 4 8 2 14-6 7-9 12-4 10-10 12-9 0-14 1-9 3-14 0-6-7-11-10-7-6-8-12 2-8 2-13-1-10 3-14 8-4 12-8 10-7 17-8z" fill="url(#wax)"/><circle cx="36" cy="36" r="22.500" fill="#b81c46"/><circle cx="36" cy="36" r="22.500" fill="none" stroke="#7d0e2e" stroke-opacity=".55" stroke-width="1.600"/><path d="M15.500 45a22.500 22.500 0 0 0 40 2.500" fill="none" stroke="#ff8fa8" stroke-opacity=".5" stroke-width="1.500" stroke-linecap="round"/>
  <path d="M36 49s-12.500-7.600-12.500-17a7 7 0 0 1 12.500-4.400A7 7 0 0 1 48.500 32c0 9.400-12.500 17-12.500 17z" fill="#d9315c"/><path d="M26.500 31.500a4.300 4.300 0 0 1 5-3.800" fill="none" stroke="#ffb3c4" stroke-opacity=".75" stroke-width="1.700" stroke-linecap="round"/></svg>`;
const forName = n => lang() === "zh" ? `给${n}` : `For ${n}`, fromName = n => lang() === "zh" ? `${n}写给你的信` : `A letter from ${n}`;
const letterDraft = () => Object.assign({ title: "", body: "", sign: "" }, (Store.priv || {}).opening || letterBy(me()) || {});
// one slot each, so writing back never replaces the letter you received
const letterBy = i => (S().opening || {})[i] || null, myLetter = () => letterBy(me()), theirLetter = () => letterBy(other()), putLetter = (i, v) => Store.update(s => { s.opening = { ...(s.opening || {}), [i]: v }; });
// mode: "first" (counts as opened), "replay", "preview"
function openLetter(L, { mode = "first", to, from, done } = {}) { if ($(".envl")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, G = "cubic-bezier(.32,.72,0,1)", el = document.createElement("div"), back = document.activeElement;
  el.className = "envl"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", fromName(from));
  el.innerHTML = `${mode === "first" ? "" : `<button class="icon-btn env-x" aria-label="${tr("Close")}">${ic("x")}</button>`}
    <div class="env-scene"><p class="env-to"></p>
      <button class="env" aria-label="${tr("Open the letter")}"><span class="env-in"></span><span class="env-card"><b></b><i></i><i></i><i></i></span>
        <svg class="env-front" viewBox="0 0 340 226" preserveAspectRatio="none" aria-hidden="true"><path class="l" d="M0 8 150 122Q170 136 190 122L340 8V206a20 20 0 0 1-20 20H20A20 20 0 0 1 0 206z"/><path class="e" d="M7 220 143 116M333 220 197 116"/></svg>
        <span class="env-flap"><svg class="out" viewBox="0 0 340 150" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0H334A6 6 0 0 1 340 6V12Q340 20 333 25L190 140Q170 154 150 140L7 25Q0 20 0 12V6A6 6 0 0 1 6 0z"/></svg><svg class="in" viewBox="0 0 340 150" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0H334A6 6 0 0 1 340 6V12Q340 20 333 25L190 140Q170 154 150 140L7 25Q0 20 0 12V6A6 6 0 0 1 6 0z"/></svg></span>
        <span class="env-seal">${WAX}</span></button>
      <p class="env-tap">${tr("Tap the seal to open")}</p></div>
    <div class="env-read" hidden><article class="env-paper" tabindex="0"><h2></h2><div class="env-body"></div><p class="env-sign"></p></article><button class="btn env-enter">${tr(mode === "replay" ? "Done" : "Enter our page")}</button></div>`;
  $(".env-to", el).textContent = forName(to); $(".env-card b", el).textContent = $("h2", el).textContent = L.title || forName(to); $(".env-body", el).textContent = L.body || ""; $(".env-sign", el).textContent = L.sign || from;
  const quiet = [...document.body.children].filter(x => x !== el && x.id !== "gate" && x.id !== "toast" && !x.inert); quiet.forEach(x => x.inert = true);
  document.documentElement.classList.add("has-letter"); document.body.appendChild(el);
  const env = $(".env", el), read = $(".env-read", el), paper = $(".env-paper", el); let busy = 0, open = 0;
  const shut = enter => { if (el._gone) return; el._gone = 1; document.removeEventListener("keydown", key, true); quiet.forEach(x => x.inert = false); document.documentElement.classList.remove("has-letter");
    if (enter && mode === "first" && tab !== "home") go("home"); if (done) done(enter);
    el.classList.add("leaving"); setTimeout(() => el.remove(), calm ? 0 : 460); if (back && back.isConnected && back !== document.body) back.focus({ preventScroll: true }); };
  const key = e => { if (e.key === "Escape") { e.stopImmediatePropagation(); if (!busy && (open || mode !== "first")) shut(open); } else if (e.key === "Tab") { el.classList.add("kb"); const f = $$("button,[tabindex='0']", el).filter(x => x.offsetParent && !x.disabled), i = f.indexOf(document.activeElement); if (!f.length) return; if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
  document.addEventListener("keydown", key, true);
  const show = () => { open = 1; busy = 0; el.classList.add("opened"); $(".env-scene", el).hidden = true; paper.focus({ preventScroll: true }); };
  const play = (n, f, o) => { const x = n.animate(f, { fill: "both", easing: G, ...o }); return x.finished.catch(() => {}); };
  env.onclick = async () => { if (busy || open) return; busy = 1; haptic();
    if (mode === "first") putLetter(other(), { ...L, opened: Date.now() });
    if (calm || !env.animate) { read.hidden = false; return show(); }
    el.classList.add("opening"); const flap = $(".env-flap", el), seal = $(".env-seal", el), card = $(".env-card", el);
    // the seal gives way, the flap swings up, the letter rises, then it becomes the page you read
    await play(seal, [{ transform: "scale(1)" }, { transform: "scale(.9)", offset: .35 }, { transform: "scale(1.1) rotate(-5deg)" }], { duration: 300, easing: "ease-out" }); haptic();
    play(seal, [{ transform: "scale(1.1) rotate(-5deg)", opacity: 1 }, { transform: "translateY(46px) scale(.86) rotate(-16deg)", opacity: 0 }], { duration: 420 });
    setTimeout(() => flap.classList.add("behind"), 285);
    await play(flap, [{ transform: "perspective(900px) rotateX(0deg)" }, { transform: "perspective(900px) rotateX(186deg)", offset: .8 }, { transform: "perspective(900px) rotateX(180deg)" }], { duration: 760 });
    await play(card, [{ transform: "translateY(0)" }, { transform: "translateY(-64%)" }], { duration: 620 }); if (el._gone) return;
    const c = card.getBoundingClientRect(); read.hidden = false; const p = paper.getBoundingClientRect(); card.style.visibility = "hidden";
    play(env, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(150px) scale(.94)", opacity: 0 }], { duration: 460 });
    [...paper.children].forEach((x, i) => play(x, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: 380 + i * 130 }));
    play($(".env-enter", el), [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: 900 }).then(() => $$(".env-read *", el).forEach(x => x.getAnimations().forEach(y => y.cancel())));
    await play(paper, [{ transform: `translate(${c.left + c.width / 2 - p.left - p.width / 2}px,${c.top + c.height / 2 - p.top - p.height / 2}px) scale(${c.width / p.width},${c.height / p.height})` }, { transform: "none" }], { duration: 640 });
    if (!el._gone) show(); };
  $(".env-enter", el).onclick = () => { if (open) shut(true); }; const x = $(".env-x", el); if (x) x.onclick = () => shut(false);
  env.focus({ preventScroll: true }); }
function maybeLetter() { const L = theirLetter(); if (!L || L.opened) return; openLetter(L, { to: nm(me()), from: nm(other()) }); }
const fmtStamp = t => fmtD(keyD(new Date(t)));
const openingV = () => { const m = myLetter(), t = theirLetter(), d = letterDraft(), has = d.body.trim(), row = (act, i, h, s) => `<button class="hub-row" data-act="${act}"><span class="hub-ic">${art(i)}</span><span class="grow"><b>${esc(h)}</b><small>${esc(s)}</small></span><span class="chev">›</span></button>`;
  return `<div class="section-h">${tr("Opening letter")}</div><div class="list letter-rows">
    ${t ? row("letterReplay", "heartf", fromName(nm(other())), tr(t.opened ? "Read it again" : "Waiting for you to open it")) : ""}
    ${row("letterEdit", "mail", lang() === "zh" ? `写给${nm(other())}的信` : `Your letter to ${nm(other())}`, m ? (m.opened ? `${tr("Opened")} ${fmtStamp(m.opened)}` : tr("Sealed, not opened yet")) : tr(has ? "Draft, only you can see it" : "Opens on their first visit"))}
    ${has ? row("letterPreview", "eye", tr("Preview opening letter"), tr("See it the way they will")) : ""}</div>`; };
const previewLetter = (L, o) => openLetter(L, { mode: "preview", to: nm(other()), from: nm(me()), ...o });
actions.letterReplay = () => { const t = theirLetter(); if (t) t.opened ? openLetter(t, { mode: "replay", to: nm(me()), from: nm(other()) }) : openLetter(t, { to: nm(me()), from: nm(other()) }); };
actions.letterPreview = () => previewLetter(letterDraft(), { done: enter => { if (enter) go("home"); } });
actions.letterEdit = () => { const d = letterDraft(), m = myLetter(), you = nm(other()), waiting = m && !m.opened;
  sheet(tr("Opening letter"), `<form id="olf"><label class="lbl" for="olT">${tr("Title")}</label><input class="field" id="olT" name="title" maxlength="60" value="${esc(d.title)}" placeholder="${esc(forName(you))}">
    <label class="lbl" for="olB">${tr("Message")}</label><textarea class="field" id="olB" name="body" rows="9" maxlength="4000" placeholder="${tr("Write it the way you'd say it")}">${esc(d.body)}</textarea>
    <label class="lbl" for="olS">${tr("Signature")}</label><input class="field" id="olS" name="sign" maxlength="60" value="${esc(d.sign)}" placeholder="${esc(nm(me()))}">
    <p class="cap ol-note">${esc(waiting ? tr("Sealed, not opened yet") : m ? `${tr("Opened")} ${fmtStamp(m.opened)}` : tr("Saved as a draft. Only you can see it until you seal it."))}</p>
    <div class="ol-acts"><button type="button" class="btn sec" id="olP">${tr("Preview")}</button><button class="btn">${waiting ? tr("Update letter") : lang() === "zh" ? `封好，送给${esc(you)}` : `Seal for ${esc(you)}`}</button></div>
    ${waiting ? `<button type="button" class="link ol-back" id="olU">${tr("Take it back")}</button>` : ""}</form>`, (sh, close) => {
    const f = $("#olf", sh), read = () => ({ title: f.title.value.trim(), body: f.body.value.trim(), sign: f.sign.value.trim() }); let t = 0, last = JSON.stringify(read());
    const keep = () => { clearTimeout(t); const v = read(), j = JSON.stringify(v); if (j === last) return; last = j; Store.priv.opening = v; Store.savePriv(); };
    f.oninput = () => { clearTimeout(t); t = setTimeout(keep, 1200); }; sh.addEventListener("closed", keep); addEventListener("pagehide", keep, { once: true });
    const need = () => { if (read().body) return true; f.body.focus(); toast("Write a message first"); return false; };
    $("#olP", sh).onclick = () => { if (need()) { keep(); previewLetter(read()); } };
    f.onsubmit = e => { e.preventDefault(); if (!need()) return; keep(); const v = read(); putLetter(me(), { id: waiting ? m.id : uid(), ...v, at: Date.now(), opened: 0 }); close();
      toast(lang() === "zh" ? `已封好，${you}下次打开时会看到` : `Sealed. It opens on ${you}'s next visit`); };
    const u = $("#olU", sh); if (u) u.onclick = () => { keep(); Store.priv.opening = read(); Store.savePriv(); putLetter(me(), null); close(); toast("Taken back. It's a draft again"); }; }); };

// ═════════════ GATE: login / setup / passcode ═════════════
const Gate = {
  el: $("#gate"),
  show(html) { this.el.innerHTML = html; this.el.classList.add("show"); document.body.classList.add("gated"); },
  hide() { this.el.classList.remove("show"); this.el.innerHTML = ""; document.body.classList.remove("gated"); },
  login() { return new Promise(res => {
    let mode = JOIN ? "up" : "in", preEmail = "", note = JOIN ? tr("Create your account to join our page") : "";
    const ERR = { "auth/invalid-credential": "Wrong email or password", "auth/wrong-password": "Wrong email or password", "auth/user-not-found": "No account with this email yet — tap Create account",
      "auth/email-already-in-use": "This email already has an account — sign in instead", "auth/weak-password": "Password needs at least 6 characters",
      "auth/invalid-email": "That email doesn't look right", "auth/too-many-requests": "Too many tries — wait a few minutes and try again",
      "auth/admin-restricted-operation": "New accounts are turned off — sign in with your existing account" };
    const draw = () => {
      this.show(`<div class="setup"><div style="font-size:48px;">${art("heartf")}</div><h1>${mode === "in" ? "Welcome back" : "Create your account"}</h1>
      <p class="lead">${mode === "in" ? "Sign in to your account." : "Each of you makes your own account — you'll link them next."}</p>
      ${note ? `<div class="gate-note">${note}</div>` : ""}<form id="lg"><input class="field" type="email" name="e" placeholder="Email" autocomplete="username" value="${esc(preEmail)}" required>
      <input class="field" type="password" name="p" placeholder="Password" autocomplete="${mode === "in" ? "current-password" : "new-password"}" minlength="6" required>
      ${mode === "up" ? `<input class="field" type="password" name="p2" placeholder="Password again" autocomplete="new-password" minlength="6" required>` : ""}
      <button class="btn">${mode === "in" ? "Sign in" : "Create account"}</button><p id="lerr" style="color:var(--accent);font-size:14px;min-height:20px"></p></form>
      <button class="link" id="lsw" style="margin-top:4px">${mode === "in" ? "First time? Create account" : "Already have an account? Sign in"}</button>
      ${mode === "in" ? `<button class="link" id="lfg" style="margin-top:12px;color:var(--sub)">Forgot password?</button>` : ""}
      <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--line)"><button class="btn sec" id="ldemo">${ic("eye")} Try the demo first</button>
      <p style="color:var(--sub);font-size:13px;text-align:center;margin:8px 0 0">Sample data, no account needed. Nothing is saved.</p></div></div>`);
      $("#ldemo").onclick = () => { sessionStorage.setItem("us_demo", "1"); location.reload(); };
      $("#lsw").onclick = () => { preEmail = ($("#lg [name=e]") || {}).value || preEmail; note = ""; mode = mode === "in" ? "up" : "in"; draw(); };
      const fg = $("#lfg"); if (fg) fg.onclick = async () => { const em = $("#lg").e.value.trim(); if (!em) { $("#lerr").textContent = tr("Type your email first"); return; }
        try { await Store.auth.sendPasswordResetEmail(em); $("#lerr").textContent = tr("Reset link sent — check your email"); } catch (er) { $("#lerr").textContent = tr(ERR[er.code] || "Couldn't send: " + er.code); } };
      $("#lg").onsubmit = async e => { e.preventDefault(); const f = e.target, btn = $("button", f); $("#lerr").textContent = "";
        if (mode === "up" && weakPw(f.p.value)) { $("#lerr").textContent = tr("At least 8 characters, with letters and numbers"); return; }
        if (mode === "up" && f.p.value !== f.p2.value) { $("#lerr").textContent = tr("Passwords don't match"); return; }
        btn.disabled = true; btn.style.opacity = .6;
        try { const cr = mode === "in" ? await Store.auth.signInWithEmailAndPassword(f.e.value.trim(), f.p.value) : await Store.auth.createUserWithEmailAndPassword(f.e.value.trim(), f.p.value); Store.user = cr.user; if (mode !== "in" || ls.get("us_uid") !== cr.user.uid) { localStorage.removeItem("us_pin"); localStorage.removeItem("us_pinlock"); } ls.set("us_uid", cr.user.uid); res(); }
        catch (er) {
          if (mode === "in" && er.code === "auth/user-not-found") { preEmail = f.e.value.trim(); mode = "up"; note = tr("No account with this email yet — let's create one"); draw(); return; }
          if (mode === "in" && er.code === "auth/invalid-credential") { preEmail = f.e.value.trim();
            $("#lerr").innerHTML = `${tr("Wrong password, or no account with this email yet.")}<br><button type="button" class="link" id="toUp" style="margin-top:8px">${tr("New here? Create an account →")}</button>`;
            $("#toUp").onclick = () => { mode = "up"; note = tr("Let's create your account"); draw(); };
            btn.disabled = false; btn.style.opacity = 1; return; }
          if (mode === "up" && er.code === "auth/email-already-in-use") { preEmail = f.e.value.trim(); mode = "in"; note = tr("You already have an account — sign in"); draw(); return; }
          $("#lerr").textContent = tr(ERR[er.code] || "Couldn't sign in: " + er.code); btn.disabled = false; btn.style.opacity = 1; } };
    };
    draw();
  }); },
  link() { return new Promise(res => {
    const draw = (err = "") => {
      this.show(`<div class="setup"><div style="font-size:50px;">${art("link")}</div><h1>Link with your partner</h1>
        <p class="lead">Each of you has your own login. One of you starts the page, the other joins with a code.</p>
        <div class="card"><div class="t" style="font-weight:700;font-size:17px">Starting fresh?</div><p style="color:var(--sub);font-size:14px;margin:6px 0 14px">Create your page and get a code to send your partner.</p>
          <button class="btn" id="lkNew">Start our page</button></div>
        <div class="card"><div class="t" style="font-weight:700;font-size:17px">Got a code from your partner?</div>
          <form id="lkJoin" style="margin-top:12px"><input class="field" name="c" placeholder="6-letter code" maxlength="6" autocomplete="off" style="text-transform:uppercase;letter-spacing:6px;font-size:22px;text-align:center;font-weight:700" required>
          <button class="btn sec">Join</button></form></div>
        <p id="lkErr" style="color:var(--accent);font-size:14px;min-height:20px">${esc(tr(err))}</p>
        <button class="link" id="lkOut" style="color:var(--sub)">Sign out</button></div>`);
      $("#lkOut").onclick = () => Store.auth.signOut().then(() => location.reload());
      $("#lkNew").onclick = async () => { loading(true, "Creating your page…"); try { const c = await Store.createCouple(); res({ couple: c, slot: 1, fresh: true }); } catch (e) { draw(e.message || e.code); } };
      $("#lkJoin").onsubmit = async e => { e.preventDefault(); const c = e.target.c.value; loading(true, "Joining…"); try { await Store.joinCouple(c); const l = await Store.myLink(); res(l); } catch (er) { draw(er.code === "permission-denied" ? "That page already has two people" : (er.message || er.code)); } };
    };
    if (JOIN && !this._triedJoin) { this._triedJoin = 1; loading(true, "Joining…");
      Store.joinCouple(JOIN).then(() => Store.myLink()).then(l => { try { sessionStorage.removeItem("us_join"); } catch (e) {} res(l); })
        .catch(er => { try { sessionStorage.removeItem("us_join"); } catch (e) {} draw(er.code === "permission-denied" ? "That page already has two people" : (er.message || er.code)); });
      return; }
    draw();
  }); },
  setup() { if (this._sp) return this._sp; return this._sp = new Promise(res0 => { const res = v => { this._sp = null; res0(v); };
    let who = 1;
    this.show(`<div class="setup"><div style="font-size:54px;">${art("hearts")}</div><h1>Make it yours</h1><p class="lead">Tell us about you two. You can change all of this later.</p>
      <form id="su"><label class="lbl">Your names</label><div style="display:flex;gap:8px"><input class="field" name="n1" placeholder="Name 1" required><input class="field" name="n2" placeholder="Name 2" required></div>
      <label class="lbl">We met on (optional)</label><input class="field" type="date" aria-label="Day you met" name="met" max="${keyD()}">
      <label class="lbl">Together since (optional)</label><input class="field" type="date" aria-label="Together since" name="start" max="${keyD()}">
      <label class="lbl">Birthday 1 (optional)</label><input class="field" type="date" aria-label="Birthday" name="b1">
      <label class="lbl">Birthday 2 (optional)</label><input class="field" type="date" aria-label="Birthday" name="b2">
      ${Store.mode === "cloud" ? "" : `<label class="lbl">Who is using this phone?</label><div class="choice"><button type="button" data-w="1" class="on">Name 1</button><button type="button" data-w="2">Name 2</button></div>`}
      <button class="btn">Continue</button></form></div>`);
    const f = $("#su");
    const lab = () => { $$("[data-w]").forEach(b => { b.textContent = f["n" + b.dataset.w].value || "Name " + b.dataset.w; b.classList.toggle("on", +b.dataset.w === who); }); };
    f.n1.oninput = f.n2.oninput = lab; $$("[data-w]").forEach(b => b.onclick = () => { who = +b.dataset.w; lab(); });
    if (Store.mode === "cloud") { who = me(); f.n1.placeholder = tr("Your name"); f.n2.placeholder = tr("Partner's name"); }
    f.onsubmit = e => { e.preventDefault(); ls.set("us_me", who);
      Store.update(s => s.profile = { n1: f.n1.value.trim(), n2: f.n2.value.trim(), met: f.met.value, start: f.start.value, b1: f.b1.value, b2: f.b2.value }); res(); };
  }); },
  pickMe() { return new Promise(res => {
    const p = S().profile;
    this.show(`<div class="setup"><div style="font-size:48px;">${art("hand")}</div><h1>Who's this?</h1><p class="lead">Pick your name for this phone.</p><div class="choice"><button data-w="1">${esc(p.n1)}</button><button data-w="2">${esc(p.n2)}</button></div></div>`);
    $$("[data-w]").forEach(b => b.onclick = () => { ls.set("us_me", +b.dataset.w); ls.set("us_me_set", 1); res(); });
  }); },
  keypad(title, onDone, cancel) {
    let code = ""; if (this._key) document.removeEventListener("keydown", this._key);
    this.show(`<div class="lock"><div class="clock" id="lockClock">${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div><div class="ld">${new Date().toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" })}</div><h2>${ic("heartf")} ${esc(tr(title))}</h2><div class="pins" id="pins">${"<i></i>".repeat(4)}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join("")}${title === "Enter passcode" ? `<button class="txt" id="forgot">Forgot?</button>` : cancel ? `<button class="txt" id="kpCancel">${tr("Cancel")}</button>` : "<span></span>"}<button data-k="0">0</button><button class="txt" data-k="del">Delete</button></div></div>`);
    const pins = $$("#pins i"), draw = () => pins.forEach((p, i) => p.classList.toggle("on", i < code.length));
    const press = k => { haptic(); if (k === "del") code = code.slice(0, -1); else if (code.length < 4) code += k; draw();
      if (code.length === 4) setTimeout(() => { if (!pins[0] || !pins[0].isConnected) return; onDone(code, () => { const pp = $("#pins"); code = ""; if (!pp) return; pp.classList.add("shake"); setTimeout(() => { pp.classList.remove("shake"); draw(); }, 450); }); }, 120); };
    $$("[data-k]").forEach(b => b.onclick = () => press(b.dataset.k));
    const fg = $("#forgot"); if (fg) fg.onclick = () => this.forgot();
    const kc = $("#kpCancel"); if (kc) kc.onclick = () => this.done();
    this._key = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("del"); else if (e.key === "Escape" && cancel) this.done(); };
    document.addEventListener("keydown", this._key);
  },
  forgot() {
    if (Store.mode === "cloud") { if (confirm(tr("Sign in again with your couple account to reset the passcode?"))) { localStorage.removeItem("us_pin"); Store.auth.signOut().then(() => location.reload()); } return; }
    document.removeEventListener("keydown", this._key);
    this.show(`<div class="setup"><div class="card"><div style="font-size:44px;">${art("key")}</div><h1>Forgot passcode</h1><p class="lead">Enter the date you two got together to reset it. Your data stays safe.</p>
      <form id="fgf"><label class="lbl">Date you got together</label><input class="field" type="date" name="d" required><button class="btn">Reset passcode</button><p id="fge" style="color:var(--accent);font-size:14px"></p></form>
      <button class="link" id="fgb" style="margin-top:6px">← Back</button></div></div>`);
    $("#fgb").onclick = () => this.lock(this._cb);
    $("#fgf").onsubmit = e => { e.preventDefault(); if (e.target.d.value && (e.target.d.value === S().profile.start || e.target.d.value === S().profile.met)) this.newPin(() => { toast("Passcode reset"); this._cb && this._cb(); }); else $("#fge").textContent = tr("That's not the right date") ; };
  },
  done() { document.removeEventListener("keydown", this._key); this.hide(); },
  newPin(cb, cancel) { this.keypad("Create a new 4-digit passcode", c1 => this.keypad("Confirm your new passcode", async (c2, bad) => {
    if (c1 !== c2) { bad(); toast("Passcodes didn't match — try again"); setTimeout(() => this.newPin(cb, cancel), 500); return; }
    ls.set("us_pin", await sha(c2)); this.done(); cb && cb(); }, cancel), cancel); },
  lock(cb) { this._cb = cb; this.keypad("Enter passcode", async (c, bad) => {
    const L = ls.get("us_pinlock", { n: 0, until: 0 });
    if (Date.now() < L.until) { bad(); toast(`Too many tries — wait ${Math.ceil((L.until - Date.now()) / 1000)}s`); return; }
    if (await sha(c) === ls.get("us_pin")) { ls.set("us_pinlock", { n: 0, until: 0 }); this.done(); cb ? cb() : maybeLetter(); }
    else { L.n++; if (L.n >= 5) { L.until = Date.now() + 30000 * Math.pow(2, Math.min(5, L.n - 5)); toast(`Too many tries — wait ${Math.round((L.until - Date.now()) / 1000)}s`); } ls.set("us_pinlock", L); bad(); } }); }
};
// re-lock after 2 min in background
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 120000 && ls.get("us_pin")) Gate.lock(); });

// ═════════════ boot ═════════════
$$("[data-icon]").forEach(e => e.innerHTML = ic(e.dataset.icon));
applyTheme(); document.documentElement.lang = lang() === "zh" ? "zh" : "en"; translateTree(document.body);
function showErr(msg) { try { console.warn("[Us]", msg); } catch (e) {}
  const s = String(msg || ""); if (/ResizeObserver|Script error|permission-denied|Promise: undefined|network|unavailable|offline/i.test(s)) return;
  if (showErr._t && Date.now() - showErr._t < 8000) return; showErr._t = Date.now(); toast(tr("Something went wrong — please refresh")); }
addEventListener("error", e => showErr((e.message || "Error") + (e.filename ? " @ " + e.filename.split("/").pop() + ":" + e.lineno : "")));
addEventListener("unhandledrejection", e => showErr("Promise: " + (e.reason && (e.reason.code || e.reason.message) || e.reason)));
function loading(on, text) { if (on) Gate.show(`<div class="setup" style="align-items:center;text-align:center"><div style="font-size:46px;animation:beat 1.4s infinite;">${art("heartf")}</div><p class="lead" style="margin-top:14px">${esc(tr(text || "Loading…"))}</p></div>`); }
(async function boot() {
  if (window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey) loading(true, "Loading…");
  try { await Store.init(); } catch (e) { document.body.innerHTML = `<p style="padding:30px">Couldn't start: ${esc(e.message)}. Check firebase-config.js.</p>`; return; }
  if (Store.mode === "cloud") {
    if (!Store.user) await Gate.login();
    loading(true, "Loading your page…");
    const t = setTimeout(() => loading(true, "Still connecting… check your internet, then refresh"), 9000);
    let link = null;
    try { link = await Store.myLink(); } catch (e) { showErr("Database: " + (e.code || e.message)); }
    clearTimeout(t);
    if (link && link.couple) { try { const cs = await Store.fs.collection("couples").doc(link.couple).get(); if (!cs.exists || !(cs.data().members || []).includes(Store.user.uid)) link = null; } catch (e) { link = null; } }
    if (!link || !link.couple) link = await Gate.link();
    ls.set("us_me", link.slot); ls.set("us_me_set", 1);
    loading(true, "Loading your page…");
    try { await Store.attachCloud(link.couple); } catch (e) { showErr("Database: " + (e.code || e.message)); }
    if (SINCE) { const p = S().profile; if (p && !p.start) Store.update(s => s.profile = { ...p, start: SINCE }); try { sessionStorage.removeItem("us_since"); } catch (e) {} }
  }
  Store.ready = true;
  if (Store.mode === "demo") { ls.set("us_me", 1); Gate.hide(); applyResume(); render(true); requestAnimationFrame(() => placeInd());
    const b = document.createElement("div"); b.className = "demo-bar"; document.body.classList.add("is-demo"); b.innerHTML = `<span>${ic("eye")} ${tr("Demo mode — nothing is saved")}</span><button id="demoExit">${tr("Exit demo")}</button>`; document.body.appendChild(b);
    $("#demoExit").onclick = () => { sessionStorage.removeItem("us_demo"); location.reload(); }; shortcutGo(); if (!sessionStorage.getItem("us_demo_letter")) { sessionStorage.setItem("us_demo_letter", "1"); maybeLetter(); } return; }
  if (!S().profile) { await Gate.setup(); ls.set("us_me_set", 1); }
  else if (!ls.get("us_me_set")) await Gate.pickMe();
  if (!ls.get("us_pin")) await new Promise(r => Gate.newPin(r));
  else await new Promise(r => Gate.lock(r));
  applyResume(); render(true); requestAnimationFrame(() => placeInd()); maybeLetter(); partnerAlerts(); setTimeout(checkReminders, 3000);
  shortcutGo();
  if ("serviceWorker" in navigator && location.protocol === "https:") { navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => r.update()).catch(() => {});
    let reloaded = !navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener("controllerchange", () => { if (!reloaded && !document.querySelector(".sheet.show,.envl") && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) { reloaded = true; location.reload(); } }); }
})();
const nav = t => { if (t === tab) { $(".seg", $("#screen")) ? swapBelowSeg() : render(false); window.scrollTo({ top: 0, behavior: "smooth" }); } else go(t); };
// ═════════════ SEARCH ═════════════
function searchAll(q) { q = q.trim().toLowerCase(); if (q.length < 2) return [];
  const has = (...xs) => xs.some(x => x && String(x).toLowerCase().includes(q)), s = S(), out = [];
  s.timeline.forEach(c => { if (has(c.title, c.text, c.loc && c.loc.name)) out.push({ k: "Story", ic: "book", t: c.title, d: c.date, sn: c.text || (c.loc && c.loc.name), ph: c.photo && Store.photo(c.photo), go: () => openChapter(c.id) }); });
  s.places.forEach(p => { if (has(p.name, p.note)) out.push({ k: "Place", ic: "pin", t: p.name, d: p.date, sn: p.note, go: () => { pendingFly = p; sub.memories = "places"; nav("memories"); } }); });
  Store.album.forEach(p => { if (has(p.caption, p.album)) out.push({ k: "Photo", ic: "photo", t: p.caption || p.album, d: p.date, ph: p, go: () => { sub.memories = "gallery"; nav("memories"); setTimeout(() => actions.openPhoto({ dataset: { id: p.id } }), 450); } }); });
  Store.msgs.forEach(m => { if (has(m.t)) out.push({ k: "Chat", ic: "chat", t: m.t, d: m.ts ? keyD(new Date(m.ts)) : "", sn: nm(m.by), go: () => nav("chat") }); });
  s.events.forEach(e => { if (has(e.title)) out.push({ k: "Date", ic: "cal", t: e.title, d: e.date, go: () => { sub.together = "calendar"; nav("together"); } }); });
  s.bucket.forEach(e => { if (has(e.t)) out.push({ k: "Bucket list", ic: "sparkle", t: e.t, go: () => { sub.together = "bucket"; nav("together"); } }); });
  s.notes.forEach(e => { if (has(e.t)) out.push({ k: "Note", ic: "mail", t: e.t, d: e.d, go: () => { sub.together = "notes"; nav("together"); } }); });
  ((Store.priv || {}).diary || []).forEach(e => { if (has(e.t)) out.push({ k: "My diary", ic: "book", t: e.t, d: e.date, go: () => { sub.me = "diary"; nav("me"); } }); });
  return out.sort((a, b) => (b.d || "").localeCompare(a.d || "")).slice(0, 60); }
function hl(t, q) { t = String(t || ""); const i = q ? t.toLowerCase().indexOf(String(q).toLowerCase()) : -1, n = String(q || "").length; return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + n)) + "</mark>" + esc(t.slice(i + n)); } // find first, then make it safe
actions.search = () => sheet("Search", `<div class="sq-wrap">${ic("search")}<input class="field" id="sq" type="text" enterkeyhint="search" placeholder="${tr("Search stories, photos, places, chat…")}" autocomplete="off"><button type="button" class="sq-clear" id="sqClear" aria-label="${tr("Clear search")}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div><div id="sr" class="sr"><div class="hint">Type at least 2 letters</div></div>`, (sh, close) => {
  const inp = $("#sq", sh), box = $("#sr", sh); let res = []; setTimeout(() => inp.focus(), 250);
  const clr = $("#sqClear", sh); clr.onclick = () => { inp.value = ""; inp.oninput(); inp.focus(); };
  inp.oninput = () => { const q = inp.value.trim(); clr.hidden = !inp.value; res = searchAll(q);
    box.innerHTML = q.length < 2 ? `<div class="hint">${tr("Type at least 2 letters")}</div>` : !res.length ? `<div class="hint">${tr("Nothing found")}</div>` :
      res.map((r, i) => `<button type="button" class="sr-row" data-i="${i}">${r.ph ? `<img src="${th(r.ph)}" alt="">` : `<span class="sr-ic">${art(r.ic)}</span>`}<span class="grow"><b>${hl(r.t, q)}</b><small>${tr(r.k)}${r.d ? " · " + fmtD(r.d) : ""}${r.sn && r.sn !== r.t ? " · " + hl(String(r.sn).slice(0, 80), q) : ""}</small></span></button>`).join("");
    $$(".sr-row", box).forEach(b => b.onclick = () => { const r = res[+b.dataset.i]; close(); setTimeout(r.go, 200); }); };
});


// ═════════════ HER — private notebook + AI coach (only you can see this) ═════════════
const HER_CATS = [["like", "heartf", "Likes"], ["dislike", "ban", "Dislikes"], ["food", "bowl", "Food"], ["habit", "repeat", "Habits"], ["mood", "weather", "Moods & days"], ["gift", "gift", "Wants / gift hints"], ["size", "ruler", "Sizes"], ["other", "note", "Other"]];
const herCat = k => HER_CATS.find(c => c[0] === k) || HER_CATS[7];
const HP = () => { const p = Store.priv; p.her = p.her || []; p.coach = p.coach || []; p.insights = p.insights || {}; return p; };
sub.her = sub.her || "notes"; let herFilter = "all";
views.her = () => { const P = HP(), who = esc(nm(other()));
  const body = sub.her === "notes" ? herNotesV() : sub.her === "coach" ? herCoachV() : herInsightsV();
  return `<div class="top"><div><div class="date-sub">${ic("lock")} ${who} · ${tr("Only you can see this")}</div><h1 class="large">${tr("Partner")}</h1></div><div class="top-btns"><button class="icon-btn" data-act="search" aria-label="Search">${ic("search")}</button></div></div>
  ${seg("her", [["notes", "Notebook"], ["coach", "AI coach"], ["insights", "Insights"]])}${body}`; };
function herNotesV() { const P = HP(), list = P.her.filter(x => herFilter === "all" || x.cat === herFilter).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const count = k => P.her.filter(x => x.cat === k).length;
  return `${P.her.length ? `<button class="btn" data-act="herAdd" style="margin-bottom:16px">${ic("plus")} ${tr("Write something down")}</button>` : ""}<div class="chips her-chips"><button class="chip${herFilter === "all" ? " on" : ""}" data-act="herF" data-k="all">${tr("All")} ${P.her.length}</button>${HER_CATS.map(([k, e, t]) => count(k) ? `<button class="chip${herFilter === k ? " on" : ""}" data-act="herF" data-k="${k}">${art(e)} ${tr(t)} ${count(k)}</button>` : "").join("")}</div>
  ${list.length ? `<div class="list">${list.map(x => { const c = herCat(x.cat); return `<div class="row plain her-row"><span class="her-ic">${art(c[1])}</span><div class="grow" data-act="herEdit" data-id="${x.id}" style="cursor:pointer"><div class="t">${esc(x.t)}</div><div class="s">${tr(c[2])} · ${fmtD(x.date)}</div></div><button class="del" aria-label="${tr("Delete")}" data-act="herDel" data-id="${x.id}">${ic("x")}</button></div>`; }).join("")}</div>`
   : `<div class="card empty her-empty"><div style="font-size:44px;">${art("bulb")}</div><b>${tr("Start your notebook")}</b><p>${tr("Write down anything you notice — what they love, hate, their habits, how their day went. The AI coach learns from it.")}</p><button class="btn" data-act="herAdd">${tr("Add the first note")}</button></div>`}`; }
function herCoachV() { const P = HP();
  return `<div class="coach card">${P.coach.length ? P.coach.map(m => `<div class="bub ${m.r === "u" ? "me" : "them"}">${m.r === "u" ? esc(m.t) : md(m.t)}</div>`).join("") : `<div class="coach-hi"><div style="font-size:40px;">${art("bot")}</div><b>${tr("Your relationship coach")}</b><p>${tr("Tell it what's happening, like \"they're upset that I forgot to reply\". It answers using your notebook.")}</p>
    ${aiLocked() ? `<span class="ai-lock">${ic("lock")} ${tr("Sign in to use the coach")}</span>` : ""}<div class="coach-sugg">${["They seem upset today, what should I do?", "What small thing would make them happy this week?", "How do I apologise for being late?"].map(q => `<button class="chip${aiLocked() ? " locked" : ""}" data-act="coachAsk" data-q="${esc(q)}"${aiLocked() ? ` aria-disabled="true"` : ""}>${aiLocked() ? `<span aria-hidden="true">${ic("lock")}</span> ` : ""}${tr(q)}</button>`).join("")}</div></div>`}
    <div id="coachWait" class="bub them typing" hidden><i></i><i></i><i></i></div></div>
  <form class="chat-bar coach-bar" data-act="coachSend"><input class="field" name="t" placeholder="${aiLocked() ? tr("Sign in to ask the coach") : tr("Ask the coach…")}" autocomplete="off"${aiLocked() ? " disabled" : ""}><button class="send" aria-label="${tr("Send")}"${aiLocked() ? " disabled" : ""}>${ic("send")}</button></form>
  ${P.coach.length ? `<button class="btn sec small" data-act="coachClear" style="margin-top:10px">${tr("Clear conversation")}</button>` : ""}`; }
function herInsightsV() { const P = HP(), I = P.insights;
  const card = (k, e, t, s) => `<div class="card ins"><div class="ins-h"><span class="ins-ic">${art(e)}</span><div class="grow"><b>${tr(t)}</b><small>${I[k] ? tr("Updated") + " " + fmtD(I[k].d) : tr(s)}</small></div><button class="btn small${I[k] ? " sec" : ""}${aiLocked() ? " locked" : ""}" data-act="insRun" data-k="${k}"${aiLocked() ? ` aria-disabled="true"` : ""}>${aiLocked() ? `<span aria-hidden="true">${ic("lock")}</span> ${tr("Sign in")}` : I[k] ? tr("Refresh") : tr("Create")}</button></div>${I[k] ? `<div class="ins-b">${md(I[k].t)}</div>` : ""}</div>`;
  return `${P.her.length < 3 ? `<p class="hint">${tr("Tip: add at least a few notes first — the more you write, the better the AI understands them.")}</p>` : ""}
  ${card("sum", "doc", "Partner summary", "What they love, in a short report")}${card("mood", "weather", "Mood patterns", "When they're happy or stressed, and why")}${card("ideas", "gift", "Gift & date ideas", "Ideas they would love")}`; }
function md(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#{1,3} (.+)$/gm, "<b class='mdh'>$1</b>").replace(/^[-*] (.+)$/gm, "• $1").replace(/\n/g, "<br>"); }
actions.herF = b => { herFilter = b.dataset.k; render(); };
actions.herAdd = (pre = {}) => { if (pre instanceof Element) pre = {}; const ed = pre && pre.id; let cat = (pre && pre.cat) || "like";
  sheet(ed ? tr("Edit note") : `${tr("About")} ${nm(other())}`, `<form id="hf"><div class="cat-grid">${HER_CATS.map(([k, e, t]) => `<button type="button" class="cat${k === cat ? " on" : ""}" data-c="${k}"><span>${art(e)}</span>${tr(t)}</button>`).join("")}</div>
    <textarea class="field" name="t" placeholder="${tr("e.g. Loves bubble tea with less sugar, hates when I'm late")}" required>${esc((pre && pre.t) || "")}</textarea>
    <label class="lbl">${tr("Date")}</label><input class="field" type="date" name="date" value="${(pre && pre.date) || keyD()}">
    <button class="btn">${ed ? tr("Save changes") : tr("Save note")}</button></form>`, (sh, close) => {
    $$(".cat", sh).forEach(b => b.onclick = () => { cat = b.dataset.c; $$(".cat", sh).forEach(x => x.classList.toggle("on", x === b)); });
    setTimeout(() => $("#hf textarea", sh).focus(), 250);
    $("#hf", sh).onsubmit = e => { e.preventDefault(); const f = e.target, P = HP(), v = { t: f.t.value.trim(), cat, date: f.date.value || keyD() }; if (!v.t) return;
      if (ed) Object.assign(P.her.find(x => x.id === pre.id), v); else P.her.push(Object.assign({ id: uid() }, v));
      Store.savePriv(); close(); toast(tr("Saved")); if (tab === "her") render(); }; }); };
actions.herEdit = b => { const x = HP().her.find(y => y.id === b.dataset.id); if (x) actions.herAdd(x); };
actions.herDel = async b => { if (await choose("Delete this note?", "This can't be undone.", [{ label: "Delete", value: 1, danger: true }])) { const P = HP(); P.her = P.her.filter(x => x.id !== b.dataset.id); Store.savePriv(); render(); } };
// ── AI (Firebase AI Logic, Gemini free tier) ──
const AI_VER = "12.7.0", AI_MODELS = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-2.0-flash"];
let aiModel = null;
async function getAI() { if (aiModel) return aiModel;
  if (Store.mode === "demo") throw new Error("demo");
  if (!window.FIREBASE_CONFIG) throw new Error("noconfig");
  const base = `https://www.gstatic.com/firebasejs/${AI_VER}/`;
  const appM = await import(base + "firebase-app.js"), aiM = await import(base + "firebase-ai.js");
  const app = appM.getApps().find(x => x.name === "ai") || appM.initializeApp(window.FIREBASE_CONFIG, "ai");
  const ai = aiM.getAI(app, { backend: new aiM.GoogleAIBackend() });
  aiModel = { gen: async (sys, prompt) => { let last;
    for (const m of AI_MODELS) { try { const r = await aiM.getGenerativeModel(ai, { model: m, systemInstruction: sys }).generateContent(prompt); return r.response.text(); }
      catch (e) { last = e; if (!/not found|404|unsupported|deprecated/i.test(e.message || "")) break; } }
    throw last; } };
  return aiModel; }
function herContext() { const P = HP(), o = other(), her = nm(o);
  const notes = P.her.map(x => `- [${herCat(x.cat)[2]}, ${x.date}] ${x.t}`).join("\n") || "(no notes yet)";
  const moods = Object.entries(S().moods || {}).filter(([, v]) => v[o]).slice(-60).map(([d, v]) => `${d}: ${v[o]}`).join(", ") || "(none)";
  const chat = Store.msgs.slice(-40).map(m => `${m.by === o ? her : "Me"}: ${m.t}`).join("\n");
  const ev = upcoming().slice(0, 5).map(u => `${u.t} in ${u.n} days`).join(", ");
  return `Partner's name: ${her}. Together since ${(S().profile || {}).start}.\nMY NOTES ABOUT ${her.toUpperCase()}:\n${notes}\nTHEIR MOOD EMOJIS BY DAY: ${moods}\nUPCOMING: ${ev || "(none)"}\nRECENT CHAT:\n${chat || "(none)"}`; }
const COACH_SYS = () => `You are a warm, practical relationship coach helping a young person in Malaysia understand and care for their partner ${nm(other())}. Refer to the partner by name or as "they" (对方 in Chinese), unless the notes make another pronoun clear. Use ONLY the notes and data given as facts about them; do not invent facts. Be kind, specific and short (under 180 words), with clear steps. Encourage honest, respectful communication; never suggest manipulation, jealousy tricks or tracking them. If something sounds serious (safety, mental health), gently suggest talking to them directly or a professional. Reply in the language the user writes in (English or Chinese).`;
function aiErr(e) { const m = (e && e.message) || "";
  if (m === "demo") return tr("The AI coach works after you sign in (not in the demo).");
  if (/not.*enabled|PERMISSION_DENIED|api-not-enabled|403/i.test(m)) return tr("AI isn't switched on yet in Firebase.");
  if (/quota|429|RESOURCE_EXHAUSTED/i.test(m)) return tr("Free AI limit reached for now — try again in a minute.");
  return tr("AI couldn't answer: ") + m.slice(0, 120); }
const aiLocked = () => Store.mode === "demo";
const aiNeedsSignIn = () => toast("Sign in to use the AI — it's off in the demo");
async function coachAsk(q) { if (aiLocked()) return aiNeedsSignIn(); const P = HP(); q = q.trim(); if (!q) return; P.coach.push({ r: "u", t: q }); render(); const w = $("#coachWait"); if (w) w.hidden = false; scrollCoach();
  try { const ai = await getAI(); const hist = P.coach.slice(-10).map(m => `${m.r === "u" ? "Me" : "Coach"}: ${m.t}`).join("\n");
    const a = await ai.gen(COACH_SYS(), `${herContext()}\n\nCONVERSATION SO FAR:\n${hist}\n\nAnswer my last message.`); P.coach.push({ r: "a", t: a.trim() }); Store.savePriv(); }
  catch (e) { P.coach.push({ r: "a", t: aiErr(e) }); }
  render(); scrollCoach(); }
function scrollCoach() { setTimeout(() => { const c = $(".coach"); if (c) c.scrollTop = c.scrollHeight; const b = $(".coach-bar"); if (b) b.scrollIntoView({ block: "end", behavior: "smooth" }); }, 50); }
actions.coachSend = f => { const q = f.t.value; f.t.value = ""; coachAsk(q); };
actions.coachAsk = b => coachAsk(b.dataset.q);
actions.coachClear = async () => { if (await choose("Clear the conversation?", "Your notebook stays.", [{ label: "Clear", value: 1, danger: true }])) { HP().coach = []; Store.savePriv(); render(); } };
const INS_PROMPTS = { sum: "Write a short, warm summary of who they are and what they love, based on my notes: sections **Loves**, **Dislikes**, **Habits**, **Little things that matter**. Bullet points, max 160 words.",
  mood: "Look at their mood emojis by day and my 'Moods & days' notes. Describe patterns (days/times they are happier or stressed, likely triggers) and 3 concrete ways I can support them. If data is too little, say what to record. Max 160 words.",
  ideas: "Suggest 5 gift ideas and 5 date ideas they would love, each one line with a short reason linked to my notes. Keep them realistic for a student budget in Malaysia. Use headings **Gifts** and **Dates**." };
actions.insRun = async b => { if (aiLocked()) return aiNeedsSignIn(); const k = b.dataset.k; b.disabled = true; b.textContent = tr("Thinking…");
  try { const ai = await getAI(); const t = await ai.gen(COACH_SYS(), `${herContext()}\n\nTASK: ${INS_PROMPTS[k]}`); HP().insights[k] = { t: t.trim(), d: keyD() }; Store.savePriv(); }
  catch (e) { toast(aiErr(e)); }
  render(); };

// ═════════════ INSTALL AS AN APP ═════════════
let installEvt = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (tab === "us") refresh(true); });
addEventListener("appinstalled", () => { installEvt = null; toast(tr("Installed")); });
const isApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function installCard() { if (isApp()) return "";
  return `<div class="card install"><span class="app-ic">${ic("heartf")}<img src="icon-192.png" alt="" onerror="this.remove()"></span><div class="grow"><b>${tr("Put Us on your home screen")}</b><small>${tr("One tap away, whenever you miss each other")}</small></div><button class="btn small" data-act="install">${tr("Install")}</button></div>`; }
actions.install = async () => { if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === "accepted") installEvt = null; return; }
  const ios = isIOS();
  sheet(tr("Add to home screen"), `<div class="inst-steps">${(ios ? [["1", "Open this page in Safari"], ["2", "Tap the Share button at the bottom"], ["3", "Scroll and tap \"Add to Home Screen\""], ["4", "Tap Add — the app icon appears on your phone"]]
    : [["1", "Open this page in Chrome"], ["2", "Tap the ⋮ menu (top right)"], ["3", "Tap \"Add to home screen\" or \"Install app\""], ["4", "Tap Install — the app icon appears on your phone"]])
    .map(([n, t]) => `<div class="inst-row"><span>${n}</span><p>${tr(t)}</p></div>`).join("")}</div><button class="btn" data-x>${tr("Got it")}</button>`, (sh, close) => { $("[data-x]", sh).onclick = close; }); };
function shortcutGo() { const g = new URLSearchParams(location.search).get("go"); if (g === "chat") go("chat"); else if (g === "add") setTimeout(() => actions.fab(), 400); if (g) history.replaceState(null, "", location.pathname); }
function upBar() { let b = document.getElementById("upbar"); const n = Store.pending;
  if (!n) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("div"); b.id = "upbar"; document.body.appendChild(b); }
  b.textContent = tr("Uploading") + " " + n + "…"; }
addEventListener("beforeunload", e => { if (Store.pending) { e.preventDefault(); e.returnValue = ""; } });
addEventListener("keydown", e => { if (e.key === "Escape") { const c = document.querySelector(".lightbox [data-c]"); if (c) c.click(); } });

// ═════════════ PRETTY DATE PICKER (replaces the browser's white calendar) ═════════════
(() => {
  let pop = null, inp = null, view = null, mode = "days";
  const pad = n => String(n).padStart(2, "0"), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const close = () => { if (!pop) return; const p = pop; pop = null; p.classList.add("out"); setTimeout(() => p.remove(), 180); document.removeEventListener("pointerdown", outside, true); };
  const outside = e => { if (pop && !pop.contains(e.target) && e.target !== inp) close(); };
  const set = v => { inp.value = v; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); close(); };
  const draw = () => {
    const sel = parse(inp.value), today = new Date(), y = view.getFullYear(), m = view.getMonth();
    const min = parse(inp.min), max = parse(inp.max), out = d => (min && d < min) || (max && d > max);
    let body;
    if (mode === "days") {
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay()), cells = [];
      for (let i = 0; i < 42; i++) { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        cells.push(`<button type="button" class="dp-d${d.getMonth() !== m ? " other" : ""}${sel && ymd(d) === ymd(sel) ? " sel" : ""}${ymd(d) === ymd(today) ? " today" : ""}" data-v="${ymd(d)}"${out(d) ? " disabled" : ""}>${d.getDate()}</button>`); }
      const wd = [...Array(7)].map((_, i) => new Date(2023, 0, 1 + i).toLocaleDateString(LOC(), { weekday: "narrow" }));
      body = `<div class="dp-wd">${wd.map(x => `<span>${x}</span>`).join("")}</div><div class="dp-grid">${cells.join("")}</div>`;
    } else if (mode === "months") {
      body = `<div class="dp-mgrid">${[...Array(12)].map((_, i) => `<button type="button" class="dp-m${i === m ? " sel" : ""}" data-m="${i}">${new Date(2020, i, 1).toLocaleDateString(LOC(), { month: "short" })}</button>`).join("")}</div>`;
    } else { const y0 = y - 7;
      body = `<div class="dp-mgrid">${[...Array(15)].map((_, i) => `<button type="button" class="dp-m${y0 + i === y ? " sel" : ""}" data-y="${y0 + i}">${y0 + i}</button>`).join("")}</div>`; }
    const title = mode === "years" ? `${y - 7} – ${y + 7}` : mode === "months" ? `${y}` : view.toLocaleDateString(LOC(), { month: "long", year: "numeric" });
    pop.innerHTML = `<div class="dp-h"><button type="button" class="dp-t">${title} <span>▾</span></button><div class="dp-nav"><button type="button" data-n="-1" aria-label="Previous">‹</button><button type="button" data-n="1" aria-label="Next">›</button></div></div>${body}
      <div class="dp-f"><button type="button" data-x="clear">${tr("Clear")}</button><button type="button" data-x="today"${out(new Date(today.getFullYear(), today.getMonth(), today.getDate())) ? " disabled" : ""}>${tr("Today")}</button></div>`;
    $(".dp-t", pop).onclick = () => { mode = mode === "days" ? "months" : mode === "months" ? "years" : "days"; draw(); };
    $$("[data-n]", pop).forEach(b => b.onclick = () => { const n = +b.dataset.n; if (mode === "days") view = new Date(y, m + n, 1); else if (mode === "months") view = new Date(y + n, m, 1); else view = new Date(y + 15 * n, m, 1); draw(); });
    $$("[data-v]", pop).forEach(b => b.onclick = () => set(b.dataset.v));
    $$("[data-m]", pop).forEach(b => b.onclick = () => { view = new Date(y, +b.dataset.m, 1); mode = "days"; draw(); });
    $$("[data-y]", pop).forEach(b => b.onclick = () => { view = new Date(+b.dataset.y, m, 1); mode = "months"; draw(); });
    $("[data-x=clear]", pop).onclick = () => { if (!inp.required) set(""); else close(); };
    $("[data-x=today]", pop).onclick = () => set(ymd(new Date()));
  };
  const open = el => { close(); inp = el; mode = "days"; view = parse(el.value) || new Date(); view = new Date(view.getFullYear(), view.getMonth(), 1);
    pop = document.createElement("div"); pop.className = "dp"; document.body.appendChild(pop); draw();
    const r = el.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    let top = r.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
    pop.style.left = Math.min(Math.max(8, r.left), innerWidth - w - 8) + "px"; pop.style.top = top + "px";
    setTimeout(() => document.addEventListener("pointerdown", outside, true)); };
  document.addEventListener("click", e => { const el = e.target.closest && e.target.closest('input[type="date"]'); if (!el || el.disabled || el.readOnly || isIOS()) return; e.preventDefault(); open(el); }, true); // an iPhone opens its own calendar; two would cover each other
  document.addEventListener("keydown", e => { if (e.key === "Escape" && pop) { e.stopPropagation(); close(); } }, true);
  addEventListener("resize", close); addEventListener("scroll", e => { if (pop && !pop.contains(e.target)) close(); }, true);
})();
})();
