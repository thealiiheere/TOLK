// Teacher dashboard: greeting + numbers, classes (schedule lessons with a NEW meeting link every lesson, complete
// lessons, students), ratings and reviews, certificates. Same "Warm" look as My learning (student.js).
import {
  api, avatar, busy, codeBadge, confirmSheet, coverInner, errorBox, fmtDate, fmtSchedule, formData, go, html, icon, loading, mount,
  on, openLink, openSheet, state, stars, strikesDots, subjectInfo, subjectMark, toLocalInput, toast, toastError,
} from '../core.js';
import { t } from '../i18n.js';
import {
  certificatesError, certificatesField, documentList, lessonRow, mascotEmpty, ratingSummary, reviewList,
} from './components.js';
import { attachMascot, mascotSvg } from './mascot.js';

let dash = null;
let sheetRef = null;

export async function render(view, _params, _query, alive) {
  mount(view, html`<div class="container">${loading()}</div>`);
  try {
    dash = await api('/api/tutor/dashboard');
  } catch (err) {
    if (alive()) mount(view, html`<div class="container">${errorBox(err)}</div>`);
    return;
  }
  if (!alive()) return;
  const d = dash;
  if (d.tutor_status !== 'approved') {
    const rejected = d.tutor_status === 'rejected';
    mount(view, html`<div class="container stack-lg" style="max-width:680px">
      <div class="page-head"><div><h1>${t('teaching')}</h1></div></div>
      <div class="card">${mascotEmpty(
        rejected ? t('application_rejected') : t('application_pending'),
        rejected ? t('application_rejected_text', { contact: state.config.support_contact || '' }) : t('application_pending_text'),
        html`<a class="btn btn-outline" href="#/profile">${t('edit_profile')}</a>`)}</div>
      ${rejected && d.tutor_review_note ? html`<div class="notice notice-danger">
        <div><b>${t('rejection_reason')}:</b> ${d.tutor_review_note}</div></div>` : ''}
      ${documentsCard(d.documents, rejected ? t('reapply_with_docs') : t('upload_more_docs'), rejected)}
    </div>`);
    return;
  }
  const toComplete = d.groups.reduce((n, g) => n + g.to_complete.length, 0);
  const upcoming = d.groups.reduce((n, g) => n + g.upcoming_lessons.length, 0);
  const enrolled = d.groups.reduce((n, g) => n + g.enrolled, 0);
  const seats = d.groups.reduce((n, g) => n + g.max_students, 0);
  const first = state.user.full_name.split(' ')[0];
  mount(view, html`
    <div class="container dash-page teach-page">
      <section class="dash-hello">
        <div class="grow"><h1>${t('hi_name', { name: first })}</h1><p>${t('teaching_subtitle')}</p></div>
        <div class="mascot-wrap dash-mascot" title="${t('lp_mascot_hint')}">${mascotSvg(t('lp_mascot_label'))}</div>
      </section>
      <div class="teach-stats">
        <div class="card teach-stat rating-stat">
          <span class="k">${t('teacher_rating')}</span>
          <span class="v">${d.ratings_count ? d.rating.toFixed(1) : '—'}</span>
          <span class="s">${stars(d.rating || 0)} ${t('ratings_count', { n: d.ratings_count })}</span>
        </div>
        <div class="card teach-stat"><span class="ico">${icon('board')}</span><span class="k">${t('classes')}</span><span class="v">${d.groups.length}</span></div>
        <div class="card teach-stat"><span class="ico">${icon('users')}</span><span class="k">${t('students')}</span><span class="v">${enrolled}<small> / ${seats}</small></span></div>
        <div class="card teach-stat"><span class="ico">${icon('calendar')}</span><span class="k">${t('upcoming_lessons')}</span><span class="v">${upcoming}</span></div>
      </div>
      ${toComplete ? html`<div class="notice notice-warning teach-alert">${icon('check')}<div>${t('lessons_to_complete', { n: toComplete })}</div></div>` : ''}
      <div class="dash">
        <div class="dash-main stack-lg">
          <section><div class="section-title"><h2>${t('my_classes')}</h2><span class="count-pill">${d.groups.length}</span></div>
            <div class="notice notice-info small" style="margin-bottom:14px">${icon('video')}<div>${t('new_link_rule')}</div></div>
            <div class="stack-lg">${d.groups.length ? d.groups.map(groupCard)
              : html`<div class="card">${mascotEmpty(t('no_groups_assigned'), t('no_groups_assigned_text'))}</div>`}</div>
          </section>
        </div>
        <div class="dash-side stack-lg">
          <section><div class="section-title"><h2>${t('student_reviews')}</h2></div>
            <div class="card card-pad">
              ${ratingSummary(d.rating || 0, d.ratings_count, d.rating_breakdown)}
              <div class="divider"></div>
              ${reviewList(d.reviews)}
            </div></section>
          ${documentsCard(d.documents, t('upload_more_docs'), false)}
        </div>
      </div>
    </div>`);
  attachMascot(view.querySelector('.dash-mascot'), alive);
}

function documentsCard(docs, buttonLabel, open) {
  return html`<section><div class="section-title"><h2>${t('my_certificates')}</h2></div><div class="card card-pad stack">
    ${documentList(docs)}
    <details class="docs-more" ${open ? 'open' : ''}><summary class="small bold">${icon('plus')} ${buttonLabel}</summary>
      <form class="stack mt" data-submit="docs-upload">${certificatesField()}
        <button class="btn btn-primary" type="submit">${buttonLabel}</button></form>
    </details>
  </div></section>`;
}

on('docs-upload', async (form) => {
  const files = form.certificates.files;
  const error = certificatesError(files);
  if (error) return toast(error, 'warning');
  const fd = new FormData();
  [...files].forEach((f) => fd.append('certificates', f));
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      const res = await api('/api/tutor/documents', { method: 'POST', form: fd });
      const reapplied = state.user.tutor_status === 'rejected' && res.tutor_status === 'pending';
      state.user.tutor_status = res.tutor_status;
      toast(reapplied ? t('reapplied') : t('docs_uploaded'), 'success');
      go('/teach');
    } catch (err) { toastError(err); }
  });
});

function groupCard(g) {
  const s = subjectInfo(g);
  const full = g.enrolled >= g.max_students;
  return html`
    <section class="card teach-class">
      <div class="teach-class-head">
        <a class="my-class-thumb cover tone-${s.tone} ${g.poster_url ? 'has-poster' : ''}" href="#/class/${g.id}" tabindex="-1" aria-hidden="true">${coverInner(g, s, 'md')}</a>
        <div class="grow">
          <div class="card-kicker">${subjectMark(g, s)}<span class="subj">${s.label}${g.level ? ` · ${g.level}` : ''}</span>${codeBadge(g.code)}</div>
          <a class="my-class-title" href="#/class/${g.id}">${g.title}</a>
          ${g.schedule ? html`<div class="my-class-row muted">${icon('clock')}<span>${fmtSchedule(g.schedule)}</span></div>` : ''}
        </div>
        <button class="btn btn-outline btn-sm students-btn ${full ? 'is-full' : ''}" data-action="students-open" data-id="${g.id}" aria-label="${t('students')}">${icon('users')} ${g.enrolled}/${g.max_students}</button>
      </div>
      <div class="teach-class-body stack">
        ${g.to_complete.map((l) => lessonRow(l, {
          sub: html`<div class="tiny" style="color:var(--warning);margin-top:4px;font-weight:600">${t('needs_completion')}</div>`,
          actions: html`<button class="btn btn-primary btn-sm" data-action="journal-open" data-group="${g.id}" data-lesson="${l.id}">${icon('check')} ${t('complete_lesson')}</button>`,
        }))}
        ${g.upcoming_lessons.length ? g.upcoming_lessons.map((l) => lessonRow(l, {
          actions: html`
            <button class="btn btn-soft btn-sm" data-action="open-link" data-link="${l.meet_link}">${icon('video')} ${t('start')}</button>
            <button class="btn btn-ghost btn-sm btn-icon" data-action="lesson-edit" data-group="${g.id}" data-lesson="${l.id}" aria-label="${t('edit')}">${icon('edit')}</button>
            <button class="btn btn-ghost btn-sm btn-icon" data-action="lesson-cancel" data-lesson="${l.id}" aria-label="${t('cancel_lesson')}">${icon('trash')}</button>`,
        })) : html`<div class="teach-empty-lesson">${icon('calendar')}<div><b>${t('no_next_lesson')}</b><div class="small muted">${t('no_next_lesson_text')}</div></div></div>`}
        <div class="teach-class-actions">
          <button class="btn ${g.upcoming_lessons.length ? 'btn-outline' : 'btn-primary'}" data-action="lesson-new" data-group="${g.id}">${icon('plus')} ${t('schedule_lesson')}</button>
          <a class="btn btn-ghost btn-sm" href="#/class/${g.id}">${t('class_page')} ${icon('chev-right')}</a>
        </div>
        ${g.completed_lessons.length ? html`<details class="teach-history"><summary class="small bold">${t('recent_lessons')} <span class="count-pill">${g.completed_lessons.length}</span></summary>
          <div class="list mt">${g.completed_lessons.map((l) => html`<div class="list-item small"><span class="grow">${fmtDate(l.starts_at)}${l.topic ? ` · ${l.topic}` : ''}</span>
            ${l.avg_rating ? html`<span class="rating">${stars(l.avg_rating)} ${l.avg_rating.toFixed(1)}</span>` : html`<span class="tiny faint">${t('no_ratings_yet')}</span>`}</div>`)}</div></details>` : ''}
      </div>
    </section>`;
}

function findLesson(lessonId) {
  for (const g of dash.groups) {
    const l = [...g.upcoming_lessons, ...g.to_complete].find((x) => x.id === lessonId);
    if (l) return { group: g, lesson: l };
  }
  return {};
}

// ---------- schedule / edit lesson ----------
function lessonSheet(group, lesson = null, intro = '') {
  const defaultStart = new Date(Date.now() + 24 * 3600e3);
  defaultStart.setMinutes(0, 0, 0);
  const prevLink = [...group.upcoming_lessons].pop()?.meet_link;
  sheetRef = openSheet({
    title: lesson ? t('edit_lesson') : t('schedule_lesson'),
    body: html`<form class="stack" data-submit="lesson-save" data-group="${group.id}" data-lesson="${lesson?.id || ''}">
      ${intro ? html`<div class="notice notice-success small">${icon('check')}<div>${intro}</div></div>` : ''}
      <div class="bold">${group.title}</div>
      <div class="form-grid">
        <label class="field"><span>${t('date_time')}</span><input class="input" type="datetime-local" name="starts_at" required
          value="${toLocalInput(lesson ? lesson.starts_at : defaultStart)}"></label>
        <label class="field"><span>${t('duration')}</span><select class="select" name="duration_min">
          ${[45, 60, 90, 120].map((m) => html`<option value="${m}" ${(lesson?.duration_min || 60) === m ? 'selected' : ''}>${t('minutes', { n: m })}</option>`)}</select></label>
        <label class="field full"><span>${t('topic')} <span class="faint">(${t('optional')})</span></span>
          <input class="input" name="topic" maxlength="200" value="${lesson?.topic || ''}" placeholder="${t('topic_placeholder')}"></label>
        <label class="field full"><span>${t('meeting_link')}</span>
          <input class="input" name="meet_link" type="url" required value="${lesson?.meet_link || ''}" placeholder="https://meet.google.com/abc-defg-hij">
          <span class="hint">${t('meeting_link_hint')}</span></label>
      </div>
      ${!lesson && prevLink ? html`<div class="tiny faint">${t('previous_link')}: ${prevLink}</div>` : ''}
      <div class="row-wrap tiny muted"><span>${t('create_meeting_in')}</span>
        <a href="https://meet.google.com/new" target="_blank" rel="noopener">Google Meet ↗</a>
        <a href="https://zoom.us/meeting/schedule" target="_blank" rel="noopener">Zoom ↗</a></div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${lesson ? t('save') : t('schedule_and_notify')}</button>
    </form>`,
  });
}

on('lesson-new', (el) => {
  const group = dash.groups.find((g) => g.id === Number(el.dataset.group));
  if (group) lessonSheet(group);
});
on('lesson-edit', (el) => {
  const { group, lesson } = findLesson(Number(el.dataset.lesson));
  if (lesson) lessonSheet(group, lesson);
});
on('lesson-save', async (form) => {
  const data = formData(form);
  const body = {
    starts_at: new Date(data.starts_at).toISOString(),
    duration_min: Number(data.duration_min),
    topic: data.topic,
    meet_link: data.meet_link.trim(),
  };
  const lessonId = form.dataset.lesson;
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      if (lessonId) await api(`/api/tutor/lessons/${lessonId}`, { method: 'PATCH', body });
      else await api('/api/tutor/lessons', { method: 'POST', body: { ...body, group_id: Number(form.dataset.group) } });
      sheetRef?.close();
      toast(lessonId ? t('lesson_updated') : t('lesson_scheduled'), 'success');
      go('/teach');
    } catch (err) { toastError(err); }
  });
});
on('lesson-cancel', async (el) => {
  if (!(await confirmSheet(t('cancel_lesson_confirm'), { okText: t('cancel_lesson'), danger: true }))) return;
  try {
    await api(`/api/tutor/lessons/${el.dataset.lesson}/cancel`, { method: 'POST' });
    toast(t('lesson_cancelled'), 'success');
    go('/teach');
  } catch (err) { toastError(err); }
});
on('open-link', (el) => openLink(el.dataset.link));

// ---------- complete lesson (journal) ----------
on('journal-open', async (el) => {
  const groupId = Number(el.dataset.group);
  const lessonId = Number(el.dataset.lesson);
  const { lesson } = findLesson(lessonId);
  let data;
  try { data = await api(`/api/tutor/groups/${groupId}/students`); } catch (err) { return toastError(err); }
  sheetRef = openSheet({
    title: t('complete_lesson'),
    wide: true,
    body: html`<form data-submit="journal-save" data-group="${groupId}" data-lesson="${lessonId}">
      <div class="small muted">${data.title} · ${fmtDate(lesson?.starts_at, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</div>
      ${data.students.length ? data.students.map((s) => html`
        <div class="journal-row" data-student="${s.id}">
          <div class="row">${avatar(s, 'avatar-sm')}<div class="grow"><div class="bold small truncate">${s.full_name}</div>
            <div class="row tiny muted">${strikesDots(s.strikes)}${s.latest_homework ? html`<a href="${s.latest_homework.link}" target="_blank" rel="noopener">${t('latest_homework')}</a>` : ''}</div></div></div>
          <div class="seg" data-field="attended">
            <button type="button" class="active" data-action="seg" data-v="1">${t('present')}</button>
            <button type="button" data-action="seg" data-v="0">${t('absent')}</button></div>
          <div class="seg" data-field="hw_status">
            <button type="button" data-action="seg" data-v="done">${icon('check')} ${t('hw_done')}</button>
            <button type="button" class="active" data-action="seg" data-v="none">—</button>
            <button type="button" data-action="seg" data-v="strike">${icon('x')} ${t('hw_strike')}</button></div>
        </div>`) : html`<p class="muted mt">${t('no_students_yet')}</p>`}
      <p class="tiny faint mt">${t('journal_hint')}</p>
      <button class="btn btn-primary btn-lg btn-block mt" type="submit">${t('save_and_complete')}</button>
    </form>`,
  });
});
on('seg', (el) => {
  el.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === el));
});
on('journal-save', async (form) => {
  const records = [...form.querySelectorAll('[data-student]')].map((row) => ({
    student_id: Number(row.dataset.student),
    attended: row.querySelector('[data-field="attended"] .active').dataset.v === '1',
    hw_status: row.querySelector('[data-field="hw_status"] .active').dataset.v,
  }));
  const groupId = Number(form.dataset.group);
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      await api(`/api/tutor/lessons/${form.dataset.lesson}/complete`, { method: 'POST', body: { records } });
      sheetRef?.close();
      const group = dash.groups.find((g) => g.id === groupId);
      // Ask for the next lesson (with a new link) right away if nothing is scheduled.
      if (group && !group.upcoming_lessons.length) lessonSheet(group, null, t('lesson_completed_next'));
      else toast(t('lesson_completed'), 'success');
      const view = document.getElementById('view');
      render(view, {}, {}, () => true);
    } catch (err) { toastError(err); }
  });
});

// ---------- students ----------
on('students-open', async (el) => {
  const groupId = Number(el.dataset.id);
  let data;
  try { data = await api(`/api/tutor/groups/${groupId}/students`); } catch (err) { return toastError(err); }
  sheetRef = openSheet({
    title: data.title,
    wide: true,
    body: data.students.length ? html`<div class="list">${data.students.map((s) => html`
      <div class="list-item">${avatar(s)}
        <div class="grow"><div class="bold">${s.full_name}</div>
          <div class="row-wrap tiny muted">${s.telegram_username ? html`<a href="https://t.me/${s.telegram_username.replace('@', '')}" target="_blank" rel="noopener">${s.telegram_username}</a>` : ''}
            ${s.latest_homework ? html`<a href="${s.latest_homework.link}" target="_blank" rel="noopener">${icon('book')} ${t('latest_homework')} (${fmtDate(s.latest_homework.submitted_at)})</a>` : html`<span>${t('no_homework_yet')}</span>`}</div></div>
        <div class="row" style="gap:4px">${strikesDots(s.strikes)}
          <button class="btn btn-ghost btn-sm btn-icon" data-action="strike" data-group="${groupId}" data-student="${s.id}" data-op="remove" aria-label="−1">−</button>
          <button class="btn btn-ghost btn-sm btn-icon" data-action="strike" data-group="${groupId}" data-student="${s.id}" data-op="add" aria-label="+1">+</button></div>
      </div>`)}</div>` : html`<p class="muted" style="text-align:center;padding:12px 0">${t('no_students_yet')}</p>`,
  });
});
on('strike', async (el) => {
  try {
    const res = await api('/api/tutor/strikes', { method: 'POST', body: {
      group_id: Number(el.dataset.group), student_id: Number(el.dataset.student), action: el.dataset.op,
    } });
    const dots = el.parentElement.querySelector('.strikes');
    dots.outerHTML = String(strikesDots(res.strikes));
  } catch (err) { toastError(err); }
});


