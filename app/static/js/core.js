// Core runtime shared by all pages: state, safe HTML templating, API client, router, UI primitives, formatting.
import { t, getLang, subjectName, translateDays, LANG_LOCALES } from './i18n.js';
import { FLAG_SVGS, LANG_FLAG, SCENES, sceneKey } from './art.js';

// ---------- storage (can throw in private mode / embedded webviews) ----------
export const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) {
    try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* ignore */ }
  },
};

/** Theme the user picked on this device: 'light' | 'dark' | '' (follow Telegram / the system). app.js applies it. */
export const themePref = () => storage.get('tolk_theme') || '';
export function setThemePref(value) {
  storage.set('tolk_theme', value || null);
  document.dispatchEvent(new Event('tolk:theme'));
}
/** The theme on screen right now. */
export const currentTheme = () => document.documentElement.dataset.theme || 'light';

export const state = {
  user: null,
  token: storage.get('tolk_token'),
  config: {},
  tg: window.Telegram?.WebApp || null,
};

export const inTelegram = () => Boolean(state.tg && state.tg.initData);

export function setToken(token) {
  state.token = token;
  storage.set('tolk_token', token);
  forgetRecent(); // class pages carry the viewer's own enrollment state
}

// ---------- safe HTML templating: every interpolated value is escaped unless wrapped in raw() ----------
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Safe(String(s ?? ''));
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
function piece(v) {
  if (v == null || v === false) return '';
  if (v instanceof Safe) return v.s;
  if (Array.isArray(v)) return v.map(piece).join('');
  return esc(v);
}
export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((v, i) => { out += piece(v) + strings[i + 1]; });
  return new Safe(out);
}
export function mount(el, content) { el.innerHTML = piece(content); }

// ---------- API ----------
export class ApiError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code; }
}

export async function api(path, { method = 'GET', body, form, query, blob = false } = {}) {
  const headers = { 'X-Lang': getLang() };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  let url = path;
  if (query) {
    const q = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '' && v !== false) q.set(k, v); });
    if (q.toString()) url += `?${q}`;
  }
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }

  let res;
  try {
    res = await fetch(url, { method, headers, body: payload });
  } catch {
    throw new ApiError(t('err_network'), 0, 'network');
  }
  if (method !== 'GET') recent.clear(); // something changed: remembered catalog answers may be out of date
  if (res.ok && blob) return res.blob();
  const data = (res.headers.get('content-type') || '').includes('application/json') ? await res.json().catch(() => null) : null;
  if (!res.ok) {
    if (res.status === 401 && state.token) {
      setToken(null);
      state.user = null;
      document.dispatchEvent(new CustomEvent('tolk:signed-out'));
    }
    throw new ApiError(data?.detail || t('err_generic'), res.status, data?.code);
  }
  return data;
}

// Catalog answers remembered in memory for instant repeat views (back to Explore, reopening a class).
// Cleared after any POST/PUT/PATCH/DELETE and on sign-in/out, since class pages include "my" enrollment state.
const recent = new Map();
const RECENT_FRESH_MS = 30_000;
const RECENT_MAX = 40;
export function forgetRecent() { recent.clear(); }

/**
 * GET with stale-while-revalidate: calls render(data) at once with a remembered answer (if any), then, unless that
 * answer is under 30 s old, fetches a fresh one and calls render again only if it changed. Throws only when there
 * is nothing to show. render() must check the page's alive() itself.
 */
export async function apiFresh(path, render, { query } = {}) {
  const key = `${path}?${JSON.stringify(query || {})}`;
  const hit = recent.get(key);
  if (hit) render(hit.data);
  if (hit && Date.now() - hit.at < RECENT_FRESH_MS) return;
  let data;
  try {
    data = await api(path, { query });
  } catch (err) {
    if (hit) return; // keep showing the remembered answer when offline
    throw err;
  }
  recent.delete(key);
  recent.set(key, { data, at: Date.now() });
  if (recent.size > RECENT_MAX) recent.delete(recent.keys().next().value);
  if (!hit || JSON.stringify(hit.data) !== JSON.stringify(data)) render(data);
}

// ---------- haptics ----------
export function haptic(kind = 'light') {
  const h = state.tg?.HapticFeedback;
  if (!h) return;
  try {
    if (['success', 'error', 'warning'].includes(kind)) h.notificationOccurred(kind);
    else if (kind === 'select') h.selectionChanged();
    else h.impactOccurred(kind);
  } catch { /* old clients */ }
}

// ---------- toasts ----------
export function toast(message, type = 'info') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  box.appendChild(el);
  if (type === 'success' || type === 'error') haptic(type);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 3800);
  setTimeout(() => el.remove(), 4200);
}
export const toastError = (err) => toast(err?.message || t('err_generic'), 'error');

// ---------- event delegation: data-action (click), data-submit (form), data-change / data-input ----------
const handlers = {};
export function on(name, fn) { handlers[name] = fn; }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = handlers[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-submit]');
  if (!form) return;
  e.preventDefault();
  handlers[form.dataset.submit]?.(form, e);
});
for (const type of ['change', 'input']) {
  document.addEventListener(type, (e) => {
    const el = e.target.closest(`[data-${type}]`);
    if (el) handlers[el.dataset[type]]?.(el, e);
  });
}

export async function busy(btn, fn) {
  if (!btn) return fn();
  const original = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>';
  try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = original; }
}

export function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// ---------- sheets (bottom sheet on mobile, dialog on desktop) ----------
export function openSheet({ title, body, foot = '', wide = false, onClose } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = String(html`
    <div class="sheet ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="sheet-head"><h3>${title}</h3>
        <button class="btn btn-ghost btn-icon" data-close aria-label="${t('close')}">${icon('x')}</button></div>
      <div class="sheet-body">${body}</div>
      ${foot ? html`<div class="sheet-foot">${foot}</div>` : ''}
    </div>`);
  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    if (!document.querySelector('.overlay')) document.body.style.overflow = '';
    onClose?.();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';
  return { el: overlay.querySelector('.sheet'), close };
}

export function confirmSheet(message, { okText = t('confirm'), danger = false } = {}) {
  return new Promise((resolve) => {
    let result = false;
    const sheet = openSheet({
      title: t('are_you_sure'),
      body: html`<p>${message}</p>`,
      foot: html`<button class="btn btn-outline" data-close>${t('cancel')}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${okText}</button>`,
      onClose: () => resolve(result),
    });
    sheet.el.querySelector('[data-ok]').addEventListener('click', () => { result = true; sheet.close(); });
  });
}

// ---------- router (hash based: #/path?query) ----------
const routes = [];
let renderSeq = 0;
export function route(pattern, handler, opts = {}) {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}$`);
  routes.push({ re, keys, handler, ...opts });
}
export function currentRoute() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = hash.split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qs)) };
}
export function go(path) {
  if (location.hash === `#${path}`) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = path;
}
export function findRoute(path) {
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) return { ...r, params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}
/** Each render gets an `alive()` check so a slow, outdated request never overwrites a newer page. */
export function nextRender() {
  const id = ++renderSeq;
  return () => id === renderSeq;
}

// ---------- formatting ----------
const locale = () => LANG_LOCALES[getLang()] || 'en-GB';
export function fmtNumber(n) {
  return new Intl.NumberFormat('ru-RU').format(n || 0).replace(/,/g, ' ');
}
export function fmtPrice(n) { return `${fmtNumber(n)} ${t('currency')}`; }
/** Short number for chart axes and small labels: 1,2 млн / 950K. */
export function fmtCompact(n) {
  try { return new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0); } catch { return fmtNumber(n); }
}
export function periodLabel(p) { return t(`per_${p}`); }
export function fmtDate(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  if (getLang() === 'uz' && !uzIntlWorks()) return fmtUz(new Date(iso), opts);
  try { return new Intl.DateTimeFormat(locale(), opts).format(new Date(iso)); } catch { return new Date(iso).toLocaleDateString(); }
}

// Chrome (and the webviews built on it) has no Uzbek month or weekday names and prints "2026 M11 18" / "Mon":
// spell Uzbek dates out ourselves there. Browsers that do know Uzbek keep using Intl.
const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const UZ_MONTHS_SHORT = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const UZ_DAYS = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
const UZ_DAYS_SHORT = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
let uzIntl;
function uzIntlWorks() {
  if (uzIntl === undefined) {
    try {
      const f = (o) => new Intl.DateTimeFormat(LANG_LOCALES.uz, o).format(new Date(2026, 10, 2));
      uzIntl = !/M\d/.test(f({ month: 'long' })) && f({ weekday: 'short' }) !== 'Mon';
    } catch { uzIntl = false; }
  }
  return uzIntl;
}
/** The options fmtDate is called with, in Uzbek: "18-noyabr 2026", "Ch, 18-noy, 19:00", "16.11", "Du". */
function fmtUz(d, o) {
  const pad = (n) => String(n).padStart(2, '0');
  let date = '';
  if (o.month === 'numeric' || o.month === '2-digit') {
    date = [o.day && pad(d.getDate()), pad(d.getMonth() + 1), o.year && d.getFullYear()].filter(Boolean).join('.');
  } else if (o.month) {
    const m = (o.month === 'long' ? UZ_MONTHS : UZ_MONTHS_SHORT)[d.getMonth()];
    date = [o.day ? `${d.getDate()}-${m}` : m, o.year && d.getFullYear()].filter(Boolean).join(' ');
  } else {
    date = [o.day && d.getDate(), o.year && d.getFullYear()].filter(Boolean).join(' ');
  }
  const weekday = o.weekday ? (o.weekday === 'long' ? UZ_DAYS : UZ_DAYS_SHORT)[d.getDay()] : '';
  const time = o.hour ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
  return [weekday, date, time].filter(Boolean).join(', ');
}
export function fmtTime(iso) { return fmtDate(iso, { hour: '2-digit', minute: '2-digit', hour12: false }); }
export function fmtDateTime(iso) {
  return fmtDate(iso, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
}
export function fmtRelative(iso) {
  const diff = (new Date(iso) - Date.now()) / 1000;
  const abs = Math.abs(diff);
  const [value, unit] = abs < 3600 ? [Math.round(diff / 60), 'minute'] : abs < 86400 ? [Math.round(diff / 3600), 'hour'] : [Math.round(diff / 86400), 'day'];
  try { return new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(value, unit); } catch { return fmtDateTime(iso); }
}
// Class schedules are free text typed by the admin ("Mon / Wed / Fri 19:00", "Пн/Пт", "Sat 15:00–16:30").
const TIME_RE = /([01]?\d|2[0-3])[:.]([0-5]\d)(?:\s*[-–—]\s*([01]?\d|2[0-3])[:.]([0-5]\d))?/g;
const hhmm = (h, m) => `${h.padStart(2, '0')}:${m}`;

/**
 * Split a schedule into the class time and its days, day names in the UI language:
 * { time: '15:00', range: '15:00–16:30', days: 'Sha' }. Null for an empty schedule.
 */
export function scheduleParts(text) {
  const s = String(text || '').trim();
  if (!s) return null;
  const times = [...s.matchAll(TIME_RE)];
  const m = times.length === 1 ? times[0] : null; // several times ("Mon 18:00, Sat 11:00") stay next to their days
  const days = translateDays(m ? s.slice(0, m.index) + s.slice(m.index + m[0].length) : s)
    .replace(/\s*[/|,;·•+&]\s*/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s·,.–—-]+|[\s·,.–—-]+$/g, '');
  if (!m) return { time: '', range: '', days };
  const time = hhmm(m[1], m[2]);
  return { time, range: m[3] ? `${time}–${hhmm(m[3], m[4])}` : time, days };
}
/** The whole schedule on one line in the UI language: "Du · Cho · Ju, 19:00". */
export function fmtSchedule(text) {
  const p = scheduleParts(text);
  return p ? [p.days, p.range].filter(Boolean).join(', ') : '';
}

/** Value for <input type="datetime-local"> in the user's local time. */
export function toLocalInput(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function hue(str) {
  let h = 0;
  for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

/** Preset avatars the user can pick (app/static/img/avatars, same count as AVATAR_COUNT in app/models.py). */
export const AVATAR_COUNT = 10;
export const avatarUrl = (n) => `/static/img/avatars/avatar-${String(n).padStart(2, '0')}.webp`;

export function avatar(user, size = '') {
  if (!user) return '';
  const initials = (user.full_name || '?').split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  return html`<span class="avatar ${size}" style="--h:${hue(user.full_name || '')}">${
    user.photo_url ? html`<img src="${user.photo_url}" alt="" loading="lazy" referrerpolicy="no-referrer">` : initials}</span>`;
}

export function stars(value) {
  return html`<span class="stars" style="--v:${Number(value) || 0}" aria-label="${(Number(value) || 0).toFixed(1)} / 5"></span>`;
}

export function ratingBadge(tutor) {
  if (!tutor || !tutor.ratings_count) return html`<span class="new">${t('new_teacher')}</span>`;
  return html`<span class="rating">${stars(tutor.rating)} ${tutor.rating.toFixed(1)} <span class="n">(${tutor.ratings_count})</span></span>`;
}

export function subjectInfo(group) {
  if (group.category === 'language') {
    // Language code instead of a flag emoji: flags don't render on Windows (incl. Telegram Desktop).
    const h = hue(group.subject);
    return { label: subjectName(group.subject), code: group.subject.toUpperCase(), hue: h, tone: h % 6 };
  }
  // Other subjects get a letter tile too (no emoji): the course-code prefix ("PRO-101" -> PRO), else the subject's first letters.
  const h = hue(group.subject.toLowerCase());
  const prefix = String(group.code || '').split('-')[0];
  const letters = (prefix || group.subject.replace(/[^\p{L}]/gu, '')).slice(0, 3).toUpperCase() || '·';
  return { label: group.subject, code: letters, hue: h, tone: h % 6 };
}

/** Icon for a class: a letter tile (language code or course-code prefix). */
export function subjectIcon(info, size = 'md') {
  return html`<span class="code-mark ${size}">${info.code}</span>`;
}

/**
 * Cover band of a class: the admin's poster if set, else a drawn scene (art.js: the language's landmark, a code
 * editor or a chalkboard), else the subject tint + letter tile.
 */
export function coverInner(group, info, iconSize) {
  if (group.poster_url) return html`<img class="poster" src="${group.poster_url}" alt="" loading="lazy">`;
  const key = sceneKey(group);
  if (key) return raw(`<span class="scene">${SCENES[key]}</span>`);
  return subjectIcon(info, iconSize);
}

/** Round flag of a language class (null for other subjects and languages without a drawn flag). */
export function langFlag(group) {
  const code = group.category === 'language' ? LANG_FLAG[group.subject] : null;
  return code ? raw(`<span class="flag-disc" aria-hidden="true">${FLAG_SVGS[code]}</span>`) : null;
}

/** Flag for language classes, letter tile for everything else. */
export function subjectMark(group, info, size = 'sm') {
  return langFlag(group) || subjectIcon(info, size);
}

/** Course code chip, e.g. "EN-101". */
export function codeBadge(code) {
  return code ? html`<span class="code-badge" title="${t('course_code')}">${code}</span>` : '';
}

export function strikesDots(n, max = 3) {
  return html`<span class="strikes ${n >= max ? 'full' : ''}" title="${n}/${max}">${
    Array.from({ length: max }, (_, i) => html`<i class="${i < n ? 'on' : ''}"></i>`)}</span>`;
}

export function meetingPlatform(link) {
  if (!link) return '';
  if (/zoom\.us/i.test(link)) return 'Zoom';
  if (/meet\.google\.com/i.test(link)) return 'Google Meet';
  if (/teams\./i.test(link)) return 'Microsoft Teams';
  return t('online_meeting');
}

export function openLink(url) {
  // Inside Telegram, external links must go through openLink so they open outside the webview.
  if (state.tg?.openLink && inTelegram()) state.tg.openLink(url);
  else window.open(url, '_blank', 'noopener');
}

export const loading = () => html`<div class="loading"><span class="spinner"></span></div>`;
export const empty = (emoji, title, text = '', action = '') =>
  html`<div class="empty"><div class="emoji">${emoji}</div><h3>${title}</h3>${text ? html`<p>${text}</p>` : ''}${
    action ? html`<div class="mt">${action}</div>` : ''}</div>`;
export const errorBox = (err) => empty('⚠️', t('err_generic'), err?.message || '');

// ---------- icons (inline SVG, stroke = currentColor) ----------
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>',
  board: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3 2.3 3.5 5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  level: '<path d="M4 20V14M10 20V9M16 20V4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'chev-left': '<path d="m15 6-6 6 6 6"/>',
  'chev-right': '<path d="m9 6 6 6-6 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  'trend-up': '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  'trend-down': '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  minimize: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.2-2.4 3.8M12 17h.01"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};
export function icon(name) {
  return raw(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`);
}

// ---------- session ----------
export function setUser(user) {
  state.user = user;
  document.dispatchEvent(new CustomEvent('tolk:user'));
}
export function homeFor(user) {
  if (!user) return '/';
  if (!user.onboarded) return '/welcome';
  return { student: '/my', tutor: '/teach', admin: '/admin' }[user.role] || '/';
}
/** Store a {token, user} login response and continue to `next` (or the user's home page). */
export function completeLogin(data, next) {
  setToken(data.token);
  if (data.user.lang !== getLang()) {
    // keep the language the person is using right now and remember it on their account
    data.user.lang = getLang();
    api('/api/auth/me', { method: 'PATCH', body: { lang: getLang() } }).catch(() => {});
  }
  setUser(data.user);
  const target = data.user.onboarded ? (next && next.startsWith('/') ? next : homeFor(data.user)) : '/welcome';
  go(target);
}
