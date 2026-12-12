// Landing page for guests at #/ (signed-in users get the catalog there). Its own header and footer: the app shell
// is hidden by body.landing-mode (app.js). Courses, prices, seats and language counts come live from the catalog.
// Hero ("Alternative 3"): one serif "Welcome to TOLK!" on the left, only the standalone mascot (mascot.js: eyes follow
// the pointer) on the right, with floating flags, sparkles and soft peach circles.
import { api, avatarUrl, coverInner, fmtNumber, fmtSchedule, html, icon, mount, on, periodLabel, raw, subjectInfo } from '../core.js';
import { LANGS, getLang, subjectName, t } from '../i18n.js';
import { LANDMARKS, artDefs, cursorIcon, flag, playIcon, sparkle, waveIcon } from './landing-art.js';
import { attachMascot, mascotSvg } from './mascot.js';

const BOT_URL = 'https://t.me/tolkplatformbot';
const MAX_COURSES = 4;
// language cards: catalog subject code → flag and landmark scene
const LANG_CARDS = [['en', 'uk'], ['ru', 'ru'], ['es', 'es'], ['fr', 'fr'], ['de', 'de'], ['ko', 'kr']];

/** TOLK wordmark: T, the speech-bubble O with a smile, L, K. Drawn inline so it takes the page font and colour. */
export function logo(cls = '') {
  return raw(`<span class="logo ${cls}" role="img" aria-label="TOLK"><span aria-hidden="true">T</span><svg class="logo-o" viewBox="0 0 100 100" aria-hidden="true"><circle cx="48" cy="47" r="36" fill="none" stroke="currentColor" stroke-width="13"/><path d="M66 76 84 98 80 68Z" fill="currentColor"/><circle cx="36" cy="40" r="6.5" fill="currentColor"/><circle cx="60" cy="40" r="6.5" fill="currentColor"/><path d="M32 55q16 16 32 0" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg><span aria-hidden="true">LK</span></span>`);
}

const tgIcon = () => raw('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.2 4.3 18 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.4-.1-.6-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L19.9 2.9c.9-.3 1.6.2 1.3 1.4Z"/></svg>');

function header() {
  const links = [['lp-langs', 'lp_nav_courses'], ['lp-how', 'lp_nav_learners'], ['lp-why', 'lp_nav_about'], ['lp-courses', 'lp_nav_pricing'], ['lp-faq', 'lp_nav_faq']];
  return html`
    <header class="lp-nav">
      <div class="lp-wrap lp-nav-in">
        <a class="lp-brand" href="#/" aria-label="TOLK">${logo()}</a>
        <nav class="lp-links" aria-label="${t('lp_nav_label')}">
          ${links.map(([id, key]) => html`<button data-action="lp-scroll" data-to="${id}">${t(key)}</button>`)}
        </nav>
        <div class="lp-nav-end">
          <a class="lp-search" href="#/classes" aria-label="${t('lp_search')}" title="${t('lp_search')}">${icon('search')}</a>
          <div class="lp-lang" role="group" aria-label="${t('interface_language')}">${Object.entries(LANGS).map(([code, name]) => html`
            <button class="${code === getLang() ? 'active' : ''}" data-action="set-lang" data-lang="${code}" title="${name}" aria-pressed="${code === getLang()}">${code.toUpperCase()}</button>`)}</div>
          <a class="lp-btn lp-btn-outline lp-btn-sm lp-signin" href="#/login">${t('nav_sign_in')}</a>
          <a class="lp-btn lp-btn-primary lp-btn-sm" href="#/login">${t('lp_signup')}</a>
        </div>
      </div>
    </header>`;
}

function hero() {
  const words = t('lp_badge').split(' • ');
  const flags = [['uk', 'f-uk'], ['es', 'f-es'], ['kr', 'f-kr'], ['fr', 'f-fr']];
  return html`
    <section class="lp-hero" id="lp-top">
      <div class="lp-bg" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><i class="b5"></i><i class="b6"></i></div>
      <div class="lp-wrap lp-hero-grid">
        <div class="lp-hero-copy">
          <span class="lp-badge"><span class="lp-badge-ico">${waveIcon()}</span>${words.map((w, i) => html`${i ? html`<b aria-hidden="true">•</b>` : ''}<span>${w}</span>`)}</span>
          <h1><span class="lp-h1-top">${t('lp_welcome')}</span> <span class="lp-h1-brand">TOLK!</span></h1>
          <p class="lp-lead">${t('lp_lead2')}</p>
          <div class="lp-ctas">
            <a class="lp-btn lp-btn-primary lp-btn-lg" href="#/login">${t('lp_start_free')} ${icon('arrow')}</a>
            <button class="lp-btn lp-btn-play" data-action="lp-scroll" data-to="lp-how"><span class="lp-play">${playIcon()}</span>${t('lp_nav_how')}</button>
          </div>
        </div>
        <div class="lp-hero-art">
          <div class="lp-glow" aria-hidden="true"></div>
          ${flags.map(([code, cls]) => html`<span class="lp-float ${cls}" aria-hidden="true"><span class="lp-flag">${flag(code)}</span></span>`)}
          <span class="lp-float s-1" aria-hidden="true">${sparkle()}</span>
          <span class="lp-float s-2" aria-hidden="true">${sparkle('soft')}</span>
          <span class="lp-float s-3" aria-hidden="true">${sparkle('small')}</span>
          <span class="lp-float lp-cursor" aria-hidden="true">${cursorIcon()}</span>
          <div class="lp-mascot" title="${t('lp_mascot_hint')}">
            <span class="lp-o-float">${mascotSvg(t('lp_mascot_label'))}</span>
            <span class="lp-mascot-shadow" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>`;
}

function langCards(groups) {
  const counts = {};
  groups.forEach((g) => { if (g.category === 'language') counts[g.subject] = (counts[g.subject] || 0) + 1; });
  // languages with live courses first, the rest keep their order
  const cards = LANG_CARDS.map(([code, fl], i) => ({ code, fl, i, n: counts[code] || 0 }))
    .sort((a, b) => (b.n > 0) - (a.n > 0) || a.i - b.i);
  return cards.map(({ code, fl, n }) => {
    const inner = html`
      <div class="lp-lang-img">${LANDMARKS[code]}<span class="lp-lang-flag">${flag(fl)}</span></div>
      <div class="lp-lang-body">
        <h3>${subjectName(code)}</h3>
        <p>${t(`lp_lang_${code}`)}</p>
        <div class="lp-lang-foot">
          ${n ? html`<span class="lp-lang-count">${n === 1 ? t('lp_lang_course1') : t('lp_lang_courses', { n })}</span>
                <span class="lp-arrow">${icon('arrow')}</span>`
            : html`<span class="lp-soon">${t('lp_lang_soon')}</span>`}
        </div>
      </div>`;
    return n ? html`<a class="lp-lang-card" href="#/classes?s=${code}">${inner}</a>` : html`<div class="lp-lang-card is-soon">${inner}</div>`;
  });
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

function discoverTitle() {
  const [before, after = ''] = t('lp_disc_title').split('{em}');
  return html`${before}<em>${t('lp_disc_em')}</em>${after}`;
}

export async function render(view, _params, _query, alive) {
  const why = [['video', 'lp_why_live'], ['users', 'lp_why_small'], ['shield', 'lp_why_teachers'], ['level', 'lp_why_progress']];
  const steps = ['lp_step_1', 'lp_step_2', 'lp_step_3', 'lp_step_4'];
  const faq = ['lp_faq_pay', 'lp_faq_where', 'lp_faq_size', 'lp_faq_free', 'lp_faq_teach'];
  mount(view, html`
    <div class="lp">
      ${artDefs()}
      ${header()}
      ${hero()}

      <section class="lp-section lp-discover" id="lp-langs">
        <div class="lp-wrap">
          <div class="lp-head lp-reveal">
            <div>
              <div class="lp-kicker">${sparkle('kicker')} ${t('lp_disc_kicker')}</div>
              <h2>${discoverTitle()}</h2>
              <p>${t('lp_disc_text')}</p>
            </div>
            <a class="lp-link lp-head-link" href="#/classes">${t('lp_all_courses')} ${icon('arrow')}</a>
          </div>
          <div class="lp-lang-row" id="lp-lang-row">${langCards([])}</div>
        </div>
      </section>

      <section class="lp-section" id="lp-courses">
        <div class="lp-wrap">
          <div class="lp-panel lp-reveal">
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
        <div class="lp-wrap lp-why lp-reveal">
          <div class="lp-why-copy">
            <div class="lp-kicker">${t('lp_why_kicker')}</div>
            <h2 class="lp-h2-big">${t('lp_why_title_a')}<br><em>${t('lp_why_title_b')}</em></h2>
            <p>${t('lp_why_text')}</p>
            <a class="lp-btn lp-btn-primary lp-btn-sm" href="#/login">${t('lp_start')} ${icon('arrow')}</a>
          </div>
          <div class="lp-why-grid">
            ${why.map(([ic, key]) => html`<div class="lp-why-item"><span class="lp-ico">${icon(ic)}</span>
              <h3>${t(key)}</h3><p>${t(`${key}_text`)}</p></div>`)}
          </div>
        </div>
      </section>

      <section class="lp-section lp-section-tight">
        <div class="lp-wrap"><div class="lp-facts lp-reveal" id="lp-facts">${facts([])}</div></div>
      </section>

      <section class="lp-section" id="lp-how">
        <div class="lp-wrap">
          <div class="lp-head lp-head-center lp-reveal">
            <div>
              <div class="lp-kicker">${t('lp_how_kicker')}</div>
              <h2>${t('lp_how_title')}</h2>
              <p>${t('lp_how_text')}</p>
            </div>
          </div>
          <ol class="lp-steps lp-reveal">
            ${steps.map((key, i) => html`<li><span class="lp-step-n">${i + 1}</span><h3>${t(key)}</h3><p>${t(`${key}_text`)}</p></li>`)}
          </ol>
        </div>
      </section>

      <section class="lp-section">
        <div class="lp-wrap">
          <div class="lp-teach lp-reveal">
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
        <div class="lp-wrap lp-faq-wrap lp-reveal">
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
          <div class="lp-band lp-reveal">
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

  loadSerif();
  attachMascot(view.querySelector('.lp-mascot'), alive);
  revealOnScroll(view, alive);

  try {
    const groups = await api('/api/catalog/groups');
    if (!alive()) return;
    mount(document.getElementById('lp-course-list'), courses(groups));
    mount(document.getElementById('lp-facts'), facts(groups));
    mount(document.getElementById('lp-lang-row'), langCards(groups));
  } catch {
    if (!alive()) return;
    mount(document.getElementById('lp-course-list'), html`<div class="lp-courses-empty">${moreTile()}</div>`);
  }
}

/** Playfair Display for the hero headline, loaded only when the landing page is shown (CSP allows Google Fonts). */
function loadSerif() {
  if (document.getElementById('lp-serif-font')) return;
  const link = document.createElement('link');
  link.id = 'lp-serif-font';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&display=swap';
  document.head.append(link);
}

/** Sections drift up into place the first time they enter the screen. */
function revealOnScroll(root, alive) {
  const items = root.querySelectorAll('.lp-reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (!alive()) { io.disconnect(); return; }
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

on('lp-scroll', (el) => {
  const target = document.getElementById(el.dataset.to);
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
});
