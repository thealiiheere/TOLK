// Reusable rendering blocks shared by several pages.
import {
  avatar, fmtDate, fmtNumber, fmtPrice, fmtRelative, html, icon, meetingPlatform, mount, on, openSheet, periodLabel, ratingBadge,
  codeBadge, coverInner, fmtSchedule, stars, state, subjectInfo, subjectMark,
} from '../core.js';
import { t } from '../i18n.js';
import { mascotSvg } from './mascot.js';

export function seatsInfo(g) {
  // plain text; colour only when it matters (last seat, full)
  const cls = g.seats_left === 0 ? 'full' : g.seats_left <= 1 ? 'low' : '';
  const label = g.seats_left === 0 ? t('class_full') : t('seats_left', { n: g.seats_left });
  return html`<span class="seats-left ${cls}">${label}</span>`;
}

/** Teacher avatar, name and rating on one line (cards, class page). */
export function teacherLine(tutor, link = false) {
  if (!tutor) return '';
  const name = link ? html`<a class="name truncate" href="#/teacher/${tutor.id}">${tutor.full_name}</a>` : html`<span class="name truncate">${tutor.full_name}</span>`;
  return html`<div class="teacher-line">${avatar(tutor)}<div class="grow" style="display:flex;flex-direction:column;line-height:1.3">${name}${ratingBadge(tutor)}</div></div>`;
}

export function classCard(g) {
  const s = subjectInfo(g);
  return html`
    <a class="card class-card" href="#/class/${g.id}">
      <div class="cover tone-${s.tone} ${g.poster_url ? 'has-poster' : ''}">${coverInner(g, s, 'lg')}
        ${g.level ? html`<span class="cover-badge">${g.level}</span>` : ''}</div>
      <div class="body">
        <div>
          <div class="card-kicker">${subjectMark(g, s)}<span class="subj">${s.label}</span>${g.code ? codeBadge(g.code) : ''}</div>
          <h3>${g.title}</h3>
        </div>
        ${teacherLine(g.tutor)}
        <div class="meta">
          ${g.schedule ? html`<span>${icon('clock')}<span class="truncate">${fmtSchedule(g.schedule)}</span></span>` : ''}
          <span>${icon('users')}<span>${t('group_size', { n: g.enrolled, max: g.max_students })}</span><span class="sep">·</span>${seatsInfo(g)}</span>
        </div>
        <div class="foot">
          <div class="price">${fmtPrice(g.price)} <small>/ ${periodLabel(g.price_period)}</small></div>
          <span class="go-btn" aria-hidden="true">${icon('arrow')}</span>
        </div>
      </div>
    </a>`;
}

/** Empty state with the mascot (used sparingly: no classes yet, no search results). */
export function mascotEmpty(title, text, action = '') {
  return html`<div class="empty empty-mascot">
    <div class="mascot-wrap mascot-sm">${mascotSvg(t('lp_mascot_label'))}</div>
    <h3>${title}</h3>${text ? html`<p>${text}</p>` : ''}${action ? html`<div class="mt">${action}</div>` : ''}</div>`;
}

/** Confirmation after an action that matters (homework sent, receipt sent): the mascot smiles. */
export function successSheet({ title, text, onClose }) {
  return openSheet({
    title,
    body: html`<div class="success-sheet">
      <div class="mascot-wrap mascot-md is-happy">${mascotSvg(t('lp_mascot_label'))}</div>
      <h3>${title}</h3>${text ? html`<p>${text}</p>` : ''}</div>`,
    foot: html`<button class="btn btn-primary btn-block" data-close>${t('ok_thanks')}</button>`,
    onClose,
  });
}

export function classGrid(groups) {
  return html`<div class="grid grid-3">${groups.map(classCard)}</div>`;
}

export function ratingSummary(avg, count, breakdown) {
  const total = Object.values(breakdown || {}).reduce((a, b) => a + b, 0) || 1;
  return html`
    <div class="row" style="align-items:flex-start;gap:20px;flex-wrap:wrap">
      <div class="center" style="min-width:110px">
        <div style="font-size:40px;font-weight:700;line-height:1">${count ? avg.toFixed(1) : '—'}</div>
        <div class="mt">${stars(avg || 0)}</div>
        <div class="tiny muted mt">${t('ratings_count', { n: count || 0 })}</div>
      </div>
      <div class="bars grow" style="min-width:180px">
        ${[5, 4, 3, 2, 1].map((s) => {
          const n = (breakdown || {})[s] || 0;
          return html`<div class="bar-row"><span>${s} ★</span><span class="bar"><i style="width:${(n / total) * 100}%"></i></span><span>${n}</span></div>`;
        })}
      </div>
    </div>`;
}

export function reviewList(reviews) {
  if (!reviews?.length) return html`<p class="muted small">${t('no_reviews')}</p>`;
  return html`<div>${reviews.map((r) => html`
    <div class="review">
      <div class="between"><div class="row"><span class="bold small">${r.student_name}</span>${stars(r.stars)}</div>
        <span class="tiny faint">${fmtDate(r.created_at)}</span></div>
      ${r.comment ? html`<p class="small mt" style="margin-top:6px">${r.comment}</p>` : ''}
      ${r.group_title ? html`<div class="tiny faint" style="margin-top:4px">${r.group_title}</div>` : ''}
    </div>`)}</div>`;
}

/** A lesson row. `actions` is rendered on the right (join button, edit...). */
export function lessonRow(lesson, { title, actions = '', sub = '' } = {}) {
  const d = new Date(lesson.starts_at);
  const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  return html`
    <div class="lesson ${lesson.is_live ? 'live' : ''}">
      <div class="datebox"><div class="d">${d.getDate()}</div><div class="m">${fmtDate(lesson.starts_at, { month: 'short' })}</div></div>
      <div class="grow">
        <div class="bold truncate">${title || lesson.topic || t('lesson')}</div>
        ${title && lesson.topic ? html`<div class="small muted truncate">${lesson.topic}</div>` : ''}
        <div class="row-wrap tiny muted" style="margin-top:4px">
          ${lesson.is_live ? html`<span class="badge badge-success"><span class="live-dot"></span> ${t('live_now')}</span>`
            : html`<span>${icon('clock')}</span><span>${fmtDate(lesson.starts_at, { weekday: 'short' })}, ${time} · ${fmtRelative(lesson.starts_at)}</span>`}
          ${lesson.meet_link ? html`<span class="badge">${icon('video')} ${meetingPlatform(lesson.meet_link)}</span>` : ''}
        </div>
        ${sub}
      </div>
      ${actions ? html`<div class="lesson-actions">${actions}</div>` : ''}
    </div>`;
}

export function paymentStatus(status) {
  const tone = { pending: 'warning', approved: 'success', rejected: 'danger' }[status] || '';
  return html`<span class="badge badge-${tone}">${t(`payment_${status}`)}</span>`;
}

// ---------- teacher certificates ----------
export const MAX_CERTS_PER_UPLOAD = 5;
const CERT_ACCEPT = 'image/jpeg,image/png'; // pictures only (the server checks again)
const isCertImage = (f) => /^image\/(jpeg|png)$/.test(f.type) || (!f.type && /\.(jpe?g|png)$/i.test(f.name));

/** File picker for certificates / diplomas (multiple files). Lives inside a <form>; field name "certificates". */
export function certificatesField() {
  return html`<div class="field"><span>${t('certificates')}</span>
    <label class="file-drop">
      <input type="file" name="certificates" multiple accept="${CERT_ACCEPT}" data-change="certs-picked">
      <span style="font-size:28px">🎓</span>
      <span class="bold">${t('upload_certificates')}</span>
      <span class="tiny">${t('certificates_hint', { n: MAX_CERTS_PER_UPLOAD, mb: state.config.max_upload_mb || 5 })}</span>
      <span class="small stack" style="gap:2px" data-cert-list></span>
    </label></div>`;
}

/** Client-side check before uploading; returns an error message or ''. The server validates again. */
export function certificatesError(files) {
  const mb = state.config.max_upload_mb || 5;
  if (!files?.length) return t('certificates_required_ui');
  if (files.length > MAX_CERTS_PER_UPLOAD) return t('too_many_certs', { n: MAX_CERTS_PER_UPLOAD });
  const bad = [...files].find((f) => !isCertImage(f));
  if (bad) return t('certs_images_only', { name: bad.name });
  if ([...files].some((f) => f.size > mb * 1024 * 1024)) return t('file_too_large', { mb });
  return '';
}

on('certs-picked', (input) => {
  const list = input.closest('.file-drop').querySelector('[data-cert-list]');
  mount(list, [...input.files].map((f) => (isCertImage(f)
    ? html`<span>✓ ${f.name}</span>`
    : html`<span style="color:var(--danger)">✕ ${f.name} — ${t('certs_not_image')}</span>`)));
});

/** List of uploaded documents. With `tutorId` (admin view) each item gets a "View" button. */
export function documentList(docs, tutorId = null) {
  if (!docs?.length) return html`<p class="small" style="color:var(--danger)">${t('no_documents')}</p>`;
  return html`<div class="list">${docs.map((d) => html`
    <div class="list-item" style="padding:8px 0">
      <span style="font-size:20px">${d.content_type === 'application/pdf' ? '📄' : '🖼️'}</span>
      <div class="grow"><div class="small bold truncate">${d.name}</div><div class="tiny faint">${fmtDate(d.created_at)}</div></div>
      ${tutorId && d.url ? html`<button class="btn btn-soft btn-sm" data-action="file-view" data-url="${d.url}" data-title="${d.name}"
        data-pdf="${d.content_type === 'application/pdf' ? '1' : ''}">${t('view')}</button>` : ''}
    </div>`)}</div>`;
}

export { fmtNumber };
