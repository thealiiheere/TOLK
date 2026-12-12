// Drawn artwork for the landing page: round flags and landmark scenes (from ../art.js, shared with the app's course
// covers), sparkles and small icons. All inline SVG in the page's palette, no image downloads.
import { raw } from '../core.js';
import { FLAG_SVGS, SCENES } from '../art.js';

/** Round flag; the container clips it to a circle. */
export const flag = (code) => raw(`<span class="flag-disc" aria-hidden="true">${FLAG_SVGS[code] || ''}</span>`);

/** Landmark scenes for the language cards (shared with the course covers, see art.js). */
export const LANDMARKS = Object.fromEntries(['en', 'ru', 'es', 'fr', 'de', 'ko'].map((k) => [k, raw(SCENES[k])]));

export const sparkle = (cls = '') => raw(`<svg class="lp-sparkle ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z"/></svg>`);
export const waveIcon = () => raw(`<svg viewBox="0 0 20 20" aria-hidden="true"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 8v4M7 5v10M11 3v14M15 6v8M19 9v2"/></g></svg>`);
export const playIcon = () => raw(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 7.8v8.4c0 .6.7 1 1.2.7l6.6-4.2a.8.8 0 0 0 0-1.4l-6.6-4.2c-.5-.3-1.2.1-1.2.7z" fill="currentColor"/></svg>`);
// the "click me" cursor near the mascot: a dark arrow with three orange taps
export const cursorIcon = () => raw(`<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#F47721" stroke-width="4" stroke-linecap="round"><path d="M14 6l3 8M4 18l8 3M6 32l7-4"/></g><path d="M22 20l30 14-13 3.5L33 50z" fill="#1c1917" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`);
