// Student dashboard: streak, month calendar (dots on class days) with the chosen day's lessons and join links,
// lessons to rate, my classes, homework, payments.
import {
  api, avatar, busy, codeBadge, empty, errorBox, fmtDate, fmtDateTime, fmtPrice, fmtSchedule, fmtTime, formData, go, html, icon,
  loading, mount, on, openLink, openSheet, raw, scheduleParts, state, stars, strikesDots, subjectIcon, subjectInfo, toast, toastError,
} from '../core.js';
import { scheduleWeekdays, t, weekdayLabels } from '../i18n.js';
import { lessonRow, paymentStatus } from './components.js';

const JOIN_EARLY_MIN = 15; // the join button turns green this many minutes before the start

// Filled flame for the streak (trusted, static markup).
const FLAME = raw(`<svg class="flame" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6.5.3 2 1.3 3.2 2.5 3.7C11 8.5 10.5 5 12 2z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M12 21a3 3 0 0 1-3-3c0-1.8 1.4-2.8 2.2-4 .6 1.4 3.8 2 3.8 4a3 3 0 0 1-3 3z" fill="#e0f2fe"/></svg>`);

// Calendar state for the page that is open: month shown, selected day, lessons of the month grid.
let cal = null;
const pad2 = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const dayOf = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };

export async function render(view, _params, _query, alive) {
  mount(view, html`<div class="container">${loading()}</div>`);
  let d;
  try {
    d = await api(`/api/student/dashboard?tz=${new Date().getTimezoneOffset()}`);
  } catch (err) {
    if (alive()) mount(view, html`<div class="container">${errorBox(err)}</div>`);
    return;
  }
  if (!alive()) return;
  const first = state.user.full_name.split(' ')[0];
  const nothing = !d.classes.length && !d.payments.length;
  const showCalendar = d.classes.length || d.history.length;
  const today = new Date();
  cal = {
    d, y: today.getFullYear(), m: today.getMonth(), sel: ymd(today), lessons: [], loading: true, seq: 0,
    tones: Object.fromEntries(d.classes.map((c) => [c.id, subjectInfo(c).tone])),
    weekdays: Object.fromEntries(d.classes.map((c) => [c.id, scheduleWeekdays(c.schedule)])),
  };

  mount(view, html`
    <div class="container stack-lg dash-page">
      <div class="page-head">
        <div><h1>${t('hi_name', { name: first })}</h1><p>${t('my_learning_subtitle')}</p></div>
      </div>
      ${nothing ? html`<div class="card">${empty('', t('no_classes_yet'), t('no_classes_yet_text'),
        html`<a class="btn btn-primary" href="#/">${t('explore_classes')}</a>`)}</div>` : ''}
      <div class="dash">
        <div class="dash-main stack-lg">
      ${nextLessonCard(d)}
      ${showCalendar ? html`<section class="card cal-card" id="cal" aria-label="${t('calendar')}">${calendarInner()}</section>
        <section id="cal-day">${dayPanel()}</section>` : ''}
      ${d.to_rate.length ? html`<section><div class="section-title"><h2>${t('rate_lessons')}</h2></div>
        <div class="grid grid-2">${d.to_rate.map(rateCard)}</div></section>` : ''}
      ${d.history.length ? html`<section class="dash-late"><div class="section-title"><h2>${t('past_lessons')}</h2></div>
        <div class="card card-pad list">${d.history.map((l) => html`
          <div class="list-item"><div class="grow"><div class="bold truncate">${l.group_title}</div>
            <div class="tiny muted">${fmtDate(l.starts_at)}${l.topic ? ` · ${l.topic}` : ''}</div></div>
            ${l.my_rating ? stars(l.my_rating) : html`<span class="tiny faint">${t('absent')}</span>`}</div>`)}</div></section>` : ''}
      ${d.homework.length ? html`<section class="dash-late"><div class="section-title"><h2>${t('homework')}</h2></div>
        <div class="card card-pad list">${d.homework.slice(0, 8).map((h) => html`
          <div class="list-item"><div class="grow"><a class="bold truncate" style="display:block" href="${h.link}" target="_blank" rel="noopener">${h.link}</a>
            <div class="tiny muted">${h.group_title || ''} · ${fmtDate(h.submitted_at)}${h.comment ? ` · ${h.comment}` : ''}</div></div></div>`)}</div></section>` : ''}
        </div>
        <div class="dash-side stack-lg">
      ${showCalendar ? streakCard(d) : ''}
      ${d.classes.length ? html`<section><div class="section-title"><h2>${t('my_classes')}</h2></div>
        <div class="grid grid-2 dash-classes">${d.classes.map(classCard)}</div></section>` : ''}
      ${d.payments.length ? html`<section><div class="section-title"><h2>${t('payments')}</h2></div>
        <div class="card card-pad list">${d.payments.map((p) => html`
          <div class="list-item"><div class="grow"><div class="bold truncate">${p.group_title || '—'}</div>
            <div class="tiny muted">${fmtDate(p.created_at)} · ${fmtPrice(p.amount)}</div>
            ${p.status === 'rejected' && p.admin_comment ? html`<div class="tiny" style="color:var(--danger)">${p.admin_comment}</div>` : ''}
            ${p.status === 'pending' ? html`<div class="tiny muted">${t('payment_pending_hint')}</div>` : ''}</div>
            ${paymentStatus(p.status)}</div>`)}</div></section>` : ''}
        </div>
      </div>
    </div>`);
  if (showCalendar) loadMonth();
}

// ---------- next lesson: the first thing an active learner needs ----------
function nextLessonCard(d) {
  const l = d.upcoming_lessons?.[0];
  if (!l) return '';
  const startsIn = (new Date(l.starts_at) - Date.now()) / 60000;
  const ready = l.is_live || startsIn <= JOIN_EARLY_MIN;
  const when = `${fmtDate(l.starts_at, { weekday: 'long', day: 'numeric', month: 'long' })}, ${fmtTime(l.starts_at)}`;
  return html`<section class="card next-lesson ${l.is_live ? 'live' : ''}" aria-label="${t('next_lesson')}">
    <div class="grow">
      <div class="k">${l.is_live ? t('live_now') : t('next_lesson')}</div>
      <h2 class="truncate">${l.group_title}</h2>
      <div class="when">${when}${l.topic ? ` · ${l.topic}` : ''}</div>
    </div>
    ${l.meet_link ? html`<button class="btn ${ready ? 'btn-primary' : 'btn-outline'}" data-action="join" data-link="${l.meet_link}">${icon('video')} ${t('join_lesson')}</button>`
      : html`<span class="badge badge-danger">${t('access_closed')}</span>`}
  </section>`;
}

// ---------- streak ----------
function streakCard(d) {
  const s = d.streak;
  const todayKey = ymd(new Date());
  const todays = d.upcoming_lessons.find((l) => ymd(new Date(l.starts_at)) === todayKey);
  const next = d.upcoming_lessons[0];
  const hint = todays ? t('streak_keep_today', { title: todays.group_title, time: fmtTime(todays.starts_at) })
    : next ? t('streak_next', { when: `${next.group_title} · ${fmtDateTime(next.starts_at)}` })
      : t('streak_attend_to_start');
  return html`<button type="button" class="streak-card" data-action="streak-open">
    <span class="streak-flame">${FLAME}</span>
    <span class="grow"><span class="streak-count">${s.current ? t('streak_days', { n: s.current }) : t('streak_zero_title')}</span>
      <span class="streak-hint">${hint}</span></span>
    ${icon('chev-right')}</button>`;
}

on('streak-open', () => {
  const s = cal?.d.streak;
  if (!s) return;
  openSheet({
    title: t('streak_title'),
    body: html`<div class="stack-lg">
      <div class="row" style="gap:16px"><span class="streak-flame lg">${FLAME}</span>
        <div><div class="streak-big">${s.current}</div><div class="bold">${t('streak_in_a_row')}</div>
          <div class="small muted">${t('streak_best', { n: s.best })}</div></div></div>
      <div><div class="section-label">${t('streak_recent')}</div>
        ${s.recent.length ? html`<div class="streak-days">${s.recent.map((r) => {
          const day = dayOf(r.date);
          return html`<span class="streak-day ${r.attended ? 'done' : 'missed'}">
            <span class="dot">${icon(r.attended ? 'check' : 'x')}</span>
            <span>${fmtDate(day.toISOString(), { weekday: 'short' })}</span>
            <span class="faint">${fmtDate(day.toISOString(), { day: 'numeric', month: 'short' })}</span></span>`;
        })}</div>` : html`<p class="small muted">${t('streak_none_yet')}</p>`}</div>
      <ul class="streak-rules">
        <li>${icon('check')}<span>${t('streak_rule_attend')}</span></li>
        <li>${icon('calendar')}<span>${t('streak_rule_rest')}</span></li>
        <li class="miss">${icon('x')}<span>${t('streak_rule_miss')}</span></li>
        <li>${icon('clock')}<span>${t('streak_rule_update')}</span></li>
      </ul>
      <div class="streak-goals">${[7, 30, 100].map((n) => html`<span class="${s.best >= n ? 'done' : ''}">
        <b>${n}</b>${t('streak_milestone', { n: '' }).trim()}</span>`)}</div>
    </div>`,
  });
});

// ---------- calendar ----------
function monthGrid() {
  const first = new Date(cal.y, cal.m, 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(cal.y, cal.m + 1, 0).getDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => new Date(cal.y, cal.m, 1 - offset + i));
}

async function loadMonth() {
  const grid = monthGrid();
  const start = grid[0];
  const end = new Date(grid[grid.length - 1].getFullYear(), grid[grid.length - 1].getMonth(), grid[grid.length - 1].getDate() + 1);
  const seq = ++cal.seq;
  cal.loading = true;
  try {
    const lessons = await api(`/api/student/calendar?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`);
    if (seq !== cal.seq) return;
    cal.lessons = lessons;
  } catch (err) {
    if (seq !== cal.seq) return;
    cal.lessons = [];
    toastError(err);
  }
  cal.loading = false;
  redrawCalendar();
}

function redrawCalendar() {
  const box = document.getElementById('cal');
  const day = document.getElementById('cal-day');
  if (!box || !day) return; // the user left the page
  mount(box, calendarInner());
  mount(day, dayPanel());
}

/** What happens on one day: real lessons, plus classes whose usual weekday it is but nothing is scheduled yet. */
function dayInfo(date) {
  const key = ymd(date);
  const lessons = cal.lessons.filter((l) => ymd(new Date(l.starts_at)) === key);
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const weekday = (date.getDay() + 6) % 7;
  const usual = date < todayStart ? [] : cal.d.classes.filter((c) => cal.weekdays[c.id].includes(weekday)
    && !lessons.some((l) => l.group_id === c.id) && dayOf(ymd(new Date(c.joined_at))) <= date);
  const attended = lessons.some((l) => l.attended === true);
  const missed = lessons.some((l) => l.attended === false);
  return { key, lessons, usual, attended: attended && !missed, missed };
}

function calendarInner() {
  const todayKey = ymd(new Date());
  const title = fmtDate(new Date(cal.y, cal.m, 15).toISOString(), { month: 'long', year: 'numeric' });
  const cells = monthGrid().map((date) => {
    const info = dayInfo(date);
    const dots = [
      ...[...new Set(info.lessons.map((l) => l.group_id))].map((id) => html`<span class="cal-dot tone-${cal.tones[id] ?? 'x'}"></span>`),
      ...info.usual.map((c) => html`<span class="cal-dot usual tone-${cal.tones[c.id]}"></span>`),
    ].slice(0, 3);
    const cls = ['cal-day', date.getMonth() !== cal.m && 'out', info.key === todayKey && 'today', info.key === cal.sel && 'sel',
      info.attended && 'attended', info.missed && 'missed'].filter(Boolean).join(' ');
    const label = [fmtDate(date.toISOString(), { weekday: 'long', day: 'numeric', month: 'long' }),
      info.key === todayKey && t('cal_today'), (info.lessons.length || info.usual.length) && t('cal_has_lessons'),
      info.attended && t('cal_attended'), info.missed && t('cal_missed')].filter(Boolean).join(', ');
    return html`<button type="button" class="${cls}" data-action="cal-pick" data-day="${info.key}" aria-label="${label}" aria-pressed="${info.key === cal.sel}">
      <span class="cal-num">${date.getDate()}${dots.length ? html`<span class="cal-dots">${dots}</span>` : ''}</span></button>`;
  });
  return html`
    <div class="cal-head">
      <button type="button" class="btn btn-outline btn-icon" data-action="cal-month" data-step="-1" aria-label="${t('prev_month')}">${icon('chev-left')}</button>
      <h2>${title.charAt(0).toUpperCase() + title.slice(1)}</h2>
      <button type="button" class="btn btn-outline btn-icon" data-action="cal-month" data-step="1" aria-label="${t('next_month')}">${icon('chev-right')}</button>
    </div>
    <div class="cal-grid ${cal.loading ? 'is-loading' : ''}">
      ${weekdayLabels().map((w) => html`<span class="cal-wd">${w}</span>`)}
      ${cells}
    </div>
    <div class="cal-legend">
      ${cal.d.classes.map((c) => html`<span><span class="cal-dot tone-${cal.tones[c.id]}"></span>${c.title}</span>`)}
      <span><span class="cal-dot usual tone-x"></span>${t('cal_usual_day')}</span>
      <span><span class="cal-key-attended"></span>${t('cal_attended')}</span>
    </div>`;
}

function dayPanel() {
  const date = dayOf(cal.sel);
  const info = dayInfo(date);
  const isToday = cal.sel === ymd(new Date());
  const heading = `${isToday ? `${t('cal_today')} · ` : ''}${fmtDate(date.toISOString(), { weekday: 'long', day: 'numeric', month: 'long' })}`;
  const upcomingById = Object.fromEntries(cal.d.upcoming_lessons.map((l) => [l.id, l]));
  const rows = [
    ...info.lessons.map((l) => {
      if (upcomingById[l.id]) return upcomingRow(upcomingById[l.id]);
      const status = l.attended === true ? html`<span class="badge badge-success">${icon('check')} ${t('cal_attended')}</span>`
        : l.attended === false ? html`<span class="badge badge-danger">${t('cal_missed')}</span>`
          : html`<span class="badge">${t('cal_waiting')}</span>`;
      return lessonRow(l, { title: l.group_title, actions: status });
    }),
    ...info.usual.map((c) => {
      const time = scheduleParts(c.schedule)?.time;
      return html`<div class="card card-pad usual-row tone-${cal.tones[c.id]}"><span class="usual-bar"></span>
        <div class="grow"><div class="bold">${c.title}</div>
          <div class="small muted">${[time, t('cal_usual_day')].filter(Boolean).join(' · ')}</div></div></div>`;
    }),
  ];
  const next = cal.d.upcoming_lessons.find((l) => ymd(new Date(l.starts_at)) > cal.sel);
  return html`<div class="section-title"><h2>${heading}</h2></div>
    ${rows.length ? html`<div class="stack">${rows}</div>` : html`<div class="card card-pad small muted">${t('cal_no_lessons')}</div>`}
    ${next ? html`<button type="button" class="cal-next" data-action="cal-pick" data-day="${ymd(new Date(next.starts_at))}">
      ${t('cal_next', { title: next.group_title, when: fmtDateTime(next.starts_at) })} ${icon('chev-right')}</button>` : ''}`;
}

on('cal-pick', (el) => {
  if (!cal) return;
  const date = dayOf(el.dataset.day);
  cal.sel = el.dataset.day;
  if (date.getMonth() !== cal.m || date.getFullYear() !== cal.y) {
    cal.y = date.getFullYear();
    cal.m = date.getMonth();
    redrawCalendar();
    loadMonth();
  } else redrawCalendar();
});
on('cal-month', (el) => {
  if (!cal) return;
  const shown = new Date(cal.y, cal.m + Number(el.dataset.step), 1);
  cal.y = shown.getFullYear();
  cal.m = shown.getMonth();
  const now = new Date();
  cal.sel = cal.y === now.getFullYear() && cal.m === now.getMonth() ? ymd(now) : ymd(shown);
  cal.lessons = [];
  redrawCalendar();
  loadMonth();
});

function upcomingRow(l) {
  const startsIn = (new Date(l.starts_at) - Date.now()) / 60000;
  const ready = l.is_live || startsIn <= JOIN_EARLY_MIN;
  const action = l.meet_link
    ? html`<button class="btn ${ready ? 'btn-success' : 'btn-primary'}" data-action="join" data-link="${l.meet_link}">${icon('video')} ${t('join_lesson')}</button>`
    : html`<span class="badge badge-danger">${t('access_closed')}</span>`;
  return lessonRow(l, { title: l.group_title, actions: action });
}

function rateCard(l) {
  return html`
    <form class="card card-pad stack" data-submit="rate-submit" data-id="${l.id}">
      <div><div class="bold">${l.group_title}</div><div class="tiny muted">${fmtDate(l.starts_at, { weekday: 'long', day: 'numeric', month: 'long' })}${l.topic ? ` · ${l.topic}` : ''}</div></div>
      <div class="small">${t('how_was_lesson')}</div>
      <div class="star-pick" role="radiogroup" aria-label="${t('rating')}">
        ${[1, 2, 3, 4, 5].map((n) => html`<button type="button" data-action="rate-pick" data-n="${n}" aria-label="${n}">★</button>`)}
      </div>
      <input type="hidden" name="stars" value="">
      <div data-more hidden class="stack">
        <textarea class="textarea" name="comment" maxlength="500" placeholder="${t('rating_comment_placeholder')}" style="min-height:70px"></textarea>
        <button class="btn btn-primary" type="submit">${t('send_rating')}</button>
      </div>
    </form>`;
}

function classCard(c) {
  const s = subjectInfo(c);
  return html`
    <div class="card card-pad stack">
      <div class="row">${subjectIcon(s)}
        <div class="grow"><a class="bold" href="#/class/${c.id}">${c.title}</a><div class="row-wrap tiny muted" style="gap:6px">${codeBadge(c.code)}<span>${s.label}${c.level ? ` · ${c.level}` : ''}</span></div></div></div>
      ${c.tutor ? html`<div class="row small">${avatar(c.tutor, 'avatar-sm')}<span class="grow truncate">${c.tutor.full_name}</span>
        ${c.tutor.telegram_username ? html`<a class="btn btn-ghost btn-sm" href="https://t.me/${c.tutor.telegram_username.replace('@', '')}" target="_blank" rel="noopener">${t('message')}</a>` : ''}</div>` : ''}
      ${c.schedule ? html`<div class="row small muted">${icon('calendar')}<span>${fmtSchedule(c.schedule)}</span></div>` : ''}
      <div class="between small"><span class="muted">${t('homework_strikes')}</span>${strikesDots(c.strikes)}</div>
      ${c.access_revoked ? html`<div class="notice notice-danger small"><span class="ico">⛔</span><div>${t('access_revoked_text', { contact: state.config.support_contact || '' })}</div></div>`
        : c.strikes > 0 ? html`<div class="notice notice-warning small"><span class="ico">⚠️</span><div>${t('strikes_warning', { n: c.strikes })}</div></div>` : ''}
      <div class="row-wrap">
        <button class="btn btn-soft btn-sm" data-action="hw-open" data-id="${c.id}" data-title="${c.title}" ${c.access_revoked ? 'disabled' : ''}>${icon('book')} ${t('submit_homework')}</button>
        <a class="btn btn-ghost btn-sm" href="#/class/${c.id}">${t('class_page')}</a>
      </div>
    </div>`;
}

on('join', (el) => openLink(el.dataset.link));
on('rate-pick', (el) => {
  const form = el.closest('form');
  const n = Number(el.dataset.n);
  form.stars.value = n;
  form.querySelectorAll('[data-action="rate-pick"]').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) <= n));
  form.querySelector('[data-more]').hidden = false;
});
on('rate-submit', async (form) => {
  const stars = Number(form.stars.value);
  if (!stars) return toast(t('pick_stars'), 'warning');
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      await api(`/api/student/lessons/${form.dataset.id}/rate`, { method: 'POST', body: { stars, comment: form.comment.value } });
      toast(t('thanks_for_rating'), 'success');
      go('/my');
    } catch (err) { toastError(err); }
  });
});

let hwSheet = null;
on('hw-open', (el) => {
  hwSheet = openSheet({
    title: t('submit_homework'),
    body: html`<form class="stack" data-submit="hw-submit" data-group="${el.dataset.id}">
      <div class="bold">${el.dataset.title}</div>
      <label class="field"><span>${t('homework_link')}</span><input class="input" name="link" type="url" required placeholder="https://drive.google.com/..."></label>
      <label class="field"><span>${t('comment')} <span class="faint">(${t('optional')})</span></span><input class="input" name="comment" maxlength="500"></label>
      <button class="btn btn-primary btn-block" type="submit">${t('send')}</button></form>`,
  });
});
on('hw-submit', async (form) => {
  const data = formData(form);
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      await api('/api/student/homework', { method: 'POST', body: { group_id: Number(form.dataset.group), ...data } });
      hwSheet?.close();
      toast(t('homework_sent'), 'success');
      go('/my');
    } catch (err) { toastError(err); }
  });
});
