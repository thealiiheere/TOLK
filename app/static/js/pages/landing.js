// Landing page for guests at #/ (signed-in users get the catalog there). Its own header and footer: the app shell
// is hidden by body.landing-mode (app.js). Courses, prices and seats come live from the public catalog.
import { api, avatarUrl, fmtNumber, fmtSchedule, html, icon, mount, on, periodLabel, raw, subjectInfo, coverInner } from '../core.js';
import { LANGS, getLang, t } from '../i18n.js';

const BOT_URL = 'https://t.me/tolkplatformbot';
const MAX_COURSES = 4;

/** TOLK wordmark: T, the speech-bubble O with a smile, l, K. Drawn inline so it takes the page font and colour. */
export function logo(cls = '') {
  return raw(`<span class="logo ${cls}" role="img" aria-label="TOLK"><span aria-hidden="true">T</span><svg class="logo-o" viewBox="0 0 100 100" aria-hidden="true"><circle cx="48" cy="47" r="36" fill="none" stroke="currentColor" stroke-width="13"/><path d="M66 76 84 98 80 68Z" fill="currentColor"/><circle cx="36" cy="40" r="6.5" fill="currentColor"/><circle cx="60" cy="40" r="6.5" fill="currentColor"/><path d="M32 55q16 16 32 0" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg><span aria-hidden="true">lK</span></span>`);
}

const svg = (body, fill = false) => raw(`<svg viewBox="0 0 24 24" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${body}</svg>`);
const tgIcon = () => svg('<path d="M21.2 4.3 18 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.4-.1-.6-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L19.9 2.9c.9-.3 1.6.2 1.3 1.4Z"/>', true);
const micIcon = () => svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>');
const hangIcon = () => svg('<path d="M3 15.5c5-4.7 13-4.7 18 0l-2.2 2.3-3.3-1.5v-2.6a11 11 0 0 0-7 0v2.6l-3.3 1.5Z"/>', true);

function header() {
  const links = [['lp-courses', 'lp_nav_courses'], ['lp-why', 'lp_nav_why'], ['lp-how', 'lp_nav_how'], ['lp-faq', 'lp_nav_faq']];
  return html`
    <header class="lp-nav">
      <div class="lp-wrap lp-nav-in">
        <a class="lp-brand" href="#/" aria-label="TOLK">${logo()}</a>
        <nav class="lp-links" aria-label="${t('lp_nav_label')}">
          ${links.map(([id, key]) => html`<button data-action="lp-scroll" data-to="${id}">${t(key)}</button>`)}
        </nav>
        <div class="lp-nav-end">
          <div class="lp-lang" role="group" aria-label="${t('interface_language')}">${Object.entries(LANGS).map(([code, name]) => html`
            <button class="${code === getLang() ? 'active' : ''}" data-action="set-lang" data-lang="${code}" title="${name}" aria-pressed="${code === getLang()}">${code.toUpperCase()}</button>`)}</div>
          <a class="lp-btn lp-btn-quiet lp-signin" href="#/login">${t('nav_sign_in')}</a>
          <a class="lp-btn lp-btn-primary lp-btn-sm" href="#/login">${t('lp_start')}</a>
        </div>
      </div>
    </header>`;
}

function heroArt() {
  const tile = (n, label = '', cls = '') => html`<figure class="lp-tile ${cls}"><img src="${avatarUrl(n)}" alt="" width="160" height="160">
    ${label ? html`<figcaption>${label}</figcaption>` : ''}</figure>`;
  return html`
    <div class="lp-art" aria-hidden="true">
      <div class="lp-blob"></div>
      <div class="lp-call">
        <div class="lp-call-bar">
          <span class="lp-dots"><i></i><i></i><i></i></span>
          <span class="lp-call-title">${t('lp_art_title')}</span>
          <span class="lp-live">${t('lp_art_live')}</span>
        </div>
        <div class="lp-tiles">
          ${tile(9, t('lp_art_teacher'), 'lp-tile-main')}
          ${tile(1)}
          ${tile(3)}
          ${tile(6)}
          <div class="lp-tile lp-tile-you"><span>+</span>${t('lp_art_you')}</div>
        </div>
        <div class="lp-call-controls"><span>${micIcon()}</span><span>${icon('video')}</span><span class="end">${hangIcon()}</span></div>
      </div>
      <div class="lp-chip lp-chip-a">${icon('users')}<span>${t('lp_chip_group')}</span></div>
      <div class="lp-chip lp-chip-b">${icon('check')}<span>${t('lp_chip_teacher')}</span></div>
    </div>`;
}

function courseCard(g) {
  const s = subjectInfo(g);
  const seats = g.seats_left === 0 ? t('class_full') : t('seats_left', { n: g.seats_left });
  return html`
    <a class="lp-course" href="#/class/${g.id}">
      <div class="lp-course-cover cover tone-${s.tone} ${g.poster_url ? 'has-poster' : ''}">${coverInner(g, s, 'lg')}</div>
      <div class="lp-course-body">
        <div class="lp-course-kicker">${s.label}${g.level ? ` · ${g.level}` : ''}<span class="lp-code">${g.code}</span></div>
        <h3>${g.title}</h3>
        ${g.tutor ? html`<div class="lp-course-teacher"><img src="${g.tutor.photo_url || avatarUrl(1)}" alt="" width="24" height="24">${g.tutor.full_name}</div>` : ''}
        ${g.schedule ? html`<div class="lp-course-meta">${icon('clock')}${fmtSchedule(g.schedule)}</div>` : ''}
        <div class="lp-course-foot">
          <div class="lp-price">${fmtNumber(g.price)} <small>${t('currency')} / ${periodLabel(g.price_period)}</small></div>
          <span class="lp-seats ${g.seats_left === 0 ? 'full' : ''}">${seats}</span>
        </div>
      </div>
    </a>`;
}

function moreTile() {
  return html`
    <div class="lp-course lp-course-more">
      <div>
        <h3>${t('lp_more_title')}</h3>
        <p>${t('lp_more_text')}</p>
      </div>
      <div class="lp-more-actions">
        <a class="lp-btn lp-btn-outline lp-btn-sm" href="#/classes">${t('lp_all_courses')} ${icon('arrow')}</a>
        <a class="lp-link" href="${BOT_URL}" target="_blank" rel="noopener">${tgIcon()} @tolkplatformbot</a>
      </div>
    </div>`;
}

function courses(groups) {
  if (!groups.length) return html`<div class="lp-courses-empty">${moreTile()}</div>`;
  const shown = groups.slice(0, MAX_COURSES);
  const withTile = shown.length < MAX_COURSES;
  return html`<div class="lp-course-grid lp-n-${shown.length + (withTile ? 1 : 0)}">${shown.map(courseCard)}${withTile ? moreTile() : ''}</div>`;
}

function facts(groups) {
  const monthly = groups.filter((g) => g.price_period === 'month' && g.price > 0).map((g) => g.price);
  const from = monthly.length ? Math.min(...monthly) : null;
  // the biggest group on offer (5 when nothing is loaded yet), so the number never overstates
  const biggest = groups.length ? Math.max(...groups.map((g) => g.max_students || 0)) : 5;
  const items = [
    [String(biggest), t('lp_fact_group')],
    from ? [fmtNumber(from), t('lp_fact_price', { cur: t('currency') })] : null,
    ['3', t('lp_fact_langs')],
    ['Telegram', t('lp_fact_login')],
  ].filter(Boolean);
  return items.map(([big, small]) => html`<div class="lp-fact"><strong>${big}</strong><span>${small}</span></div>`);
}

export async function render(view, _params, _query, alive) {
  const why = [
    ['video', 'lp_why_live'], ['users', 'lp_why_small'], ['shield', 'lp_why_teachers'], ['level', 'lp_why_progress'],
  ];
  const steps = ['lp_step_1', 'lp_step_2', 'lp_step_3', 'lp_step_4'];
  const faq = ['lp_faq_pay', 'lp_faq_where', 'lp_faq_size', 'lp_faq_free', 'lp_faq_teach'];
  mount(view, html`
    <div class="lp">
      ${header()}
      <section class="lp-hero">
        <div class="lp-wrap lp-hero-grid">
          <div class="lp-hero-copy">
            <h1>${t('lp_h1_a')}<br><em>${t('lp_h1_b')}</em></h1>
            <p class="lp-lead">${t('lp_lead')}</p>
            <div class="lp-ctas">
              <a class="lp-btn lp-btn-primary" href="#/login">${tgIcon()} ${t('lp_cta_telegram')}</a>
              <button class="lp-btn lp-btn-quiet" data-action="lp-scroll" data-to="lp-courses">${t('lp_cta_courses')} ${icon('arrow')}</button>
            </div>
            <p class="lp-note">${t('lp_note')}</p>
          </div>
          ${heroArt()}
        </div>
      </section>

      <section class="lp-section" id="lp-courses">
        <div class="lp-wrap">
          <div class="lp-panel">
            <div class="lp-head">
              <div>
                <div class="lp-kicker">${t('lp_courses_kicker')}</div>
                <h2>${t('lp_courses_title')}</h2>
                <p>${t('lp_courses_text')}</p>
              </div>
              <a class="lp-link lp-head-link" href="#/classes">${t('lp_all_courses')} ${icon('arrow')}</a>
            </div>
            <div id="lp-course-list"><div class="loading"><span class="spinner"></span></div></div>
          </div>
        </div>
      </section>

      <section class="lp-section" id="lp-why">
        <div class="lp-wrap lp-why">
          <div class="lp-why-copy">
            <div class="lp-kicker">${t('lp_why_kicker')}</div>
            <h2 class="lp-h2-big">${t('lp_why_title_a')}<br><em>${t('lp_why_title_b')}</em></h2>
            <p>${t('lp_why_text')}</p>
            <a class="lp-btn lp-btn-primary lp-btn-sm" href="#/login">${t('lp_start')} ${icon('arrow')}</a>
          </div>
          <div class="lp-why-grid">
            ${why.map(([ic, key]) => html`<div class="lp-why-item"><span class="lp-ico">${icon(ic)}</span>
              <h3>${t(`${key}`)}</h3><p>${t(`${key}_text`)}</p></div>`)}
          </div>
        </div>
      </section>

      <section class="lp-section lp-section-tight">
        <div class="lp-wrap"><div class="lp-facts" id="lp-facts">${facts([])}</div></div>
      </section>

      <section class="lp-section" id="lp-how">
        <div class="lp-wrap">
          <div class="lp-head lp-head-center">
            <div>
              <div class="lp-kicker">${t('lp_how_kicker')}</div>
              <h2>${t('lp_how_title')}</h2>
              <p>${t('lp_how_text')}</p>
            </div>
          </div>
          <ol class="lp-steps">
            ${steps.map((key, i) => html`<li><span class="lp-step-n">${i + 1}</span><h3>${t(key)}</h3><p>${t(`${key}_text`)}</p></li>`)}
          </ol>
        </div>
      </section>

      <section class="lp-section">
        <div class="lp-wrap">
          <div class="lp-teach">
            <div>
              <div class="lp-kicker">${t('lp_teach_kicker')}</div>
              <h2>${t('lp_teach_title')}</h2>
              <p>${t('lp_teach_text')}</p>
            </div>
            <a class="lp-btn lp-btn-outline" href="#/login">${t('lp_teach_cta')} ${icon('arrow')}</a>
          </div>
        </div>
      </section>

      <section class="lp-section" id="lp-faq">
        <div class="lp-wrap lp-faq-wrap">
          <div>
            <div class="lp-kicker">${t('lp_faq_kicker')}</div>
            <h2>${t('lp_faq_title')}</h2>
          </div>
          <div class="lp-faq">
            ${faq.map((key, i) => html`<details ${i === 0 ? 'open' : ''}><summary>${t(key)}${icon('plus')}</summary><p>${t(`${key}_a`)}</p></details>`)}
          </div>
        </div>
      </section>

      <section class="lp-section">
        <div class="lp-wrap">
          <div class="lp-band">
            <div>
              <h2>${t('lp_band_title')}</h2>
              <p>${t('lp_band_text')}</p>
            </div>
            <a class="lp-btn lp-btn-white" href="#/login">${tgIcon()} ${t('lp_cta_telegram')}</a>
          </div>
        </div>
      </section>

      <footer class="lp-foot">
        <div class="lp-wrap lp-foot-in">
          <a class="lp-brand" href="#/" aria-label="TOLK">${logo()}</a>
          <nav class="lp-foot-links">
            <a href="#/classes">${t('lp_nav_courses')}</a>
            <button data-action="lp-scroll" data-to="lp-how">${t('lp_nav_how')}</button>
            <button data-action="lp-scroll" data-to="lp-faq">${t('lp_nav_faq')}</button>
            <a href="#/login">${t('nav_sign_in')}</a>
          </nav>
          <a class="lp-social" href="${BOT_URL}" target="_blank" rel="noopener" aria-label="Telegram">${tgIcon()}</a>
        </div>
        <div class="lp-wrap lp-copy">© ${new Date().getFullYear()} TOLK · ${t('lp_foot_line')}</div>
      </footer>
    </div>`);

  try {
    const groups = await api('/api/catalog/groups');
    if (!alive()) return;
    mount(document.getElementById('lp-course-list'), courses(groups));
    mount(document.getElementById('lp-facts'), facts(groups));
  } catch {
    if (!alive()) return;
    mount(document.getElementById('lp-course-list'), html`<div class="lp-courses-empty">${moreTile()}</div>`);
  }
}

on('lp-scroll', (el) => {
  const target = document.getElementById(el.dataset.to);
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
});
