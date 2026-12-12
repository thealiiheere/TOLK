// Sign in, first-time sign-up (student or teacher) and profile settings.
import {
  AVATAR_COUNT, api, avatar, avatarUrl, busy, completeLogin, errorBox, formData, go, homeFor, html, icon, inTelegram, loading, mount, on,
  openSheet, setThemePref, setToken, setUser, state, storage, themePref, toast, toastError,
} from '../core.js';
import { LANGS, getLang, setLang, t } from '../i18n.js';
import { certificatesError, certificatesField } from './components.js';

const NEXT_KEY = 'tolk_next';

export async function telegramLogin() {
  const data = await api('/api/auth/telegram', { method: 'POST', body: { init_data: state.tg.initData } });
  setToken(data.token);
  state.user = data.user;
  return data;
}

/** Telegram Login Widget redirects back with ?id=..&hash=.. in the query string. */
export async function widgetLoginFromUrl() {
  const params = new URLSearchParams(location.search);
  if (!params.get('hash') || !params.get('id') || !params.get('auth_date')) return null;
  const body = {};
  ['id', 'first_name', 'last_name', 'username', 'photo_url', 'auth_date', 'hash'].forEach((k) => {
    if (params.has(k)) body[k] = ['id', 'auth_date'].includes(k) ? Number(params.get(k)) : params.get(k);
  });
  const next = sessionStorage.getItem(NEXT_KEY) || '';
  history.replaceState(null, '', `${location.pathname}#${next || '/'}`);
  const data = await api('/api/auth/telegram-widget', { method: 'POST', body });
  setToken(data.token);
  state.user = data.user;
  return { data, next };
}

export async function renderLogin(view, _params, query, alive) {
  const next = query.next || '';
  try { sessionStorage.setItem(NEXT_KEY, next); } catch { /* ignore */ }
  const cfg = state.config;
  mount(view, html`
    <div class="container"><div class="auth-wrap stack-lg">
      <div class="card card-pad stack center">
        <div class="brand-mark" style="width:56px;height:56px;font-size:26px;margin:0 auto;border-radius:16px">T</div>
        <h2>${t('login_title')}</h2>
        <p class="muted">${t('login_text')}</p>
        ${inTelegram() ? html`<button class="btn btn-primary btn-lg btn-block" data-action="tg-login" data-next="${next}">${t('continue_with_telegram')}</button>`
          : cfg.bot_username ? html`
            <div id="tg-widget" style="min-height:48px;display:flex;justify-content:center"></div>
            <div class="faint tiny">${t('or')}</div>
            <a class="btn btn-outline btn-block" href="https://t.me/${cfg.bot_username}" target="_blank" rel="noopener">${t('open_in_telegram')}</a>`
          : html`<div class="notice notice-warning small"><span class="ico">⚠️</span><div>${t('tg_login_unavailable')}</div></div>`}
      </div>
      ${cfg.demo_mode ? html`<div class="card card-pad"><h3>${t('demo_accounts')}</h3>
        <p class="small muted" style="margin:4px 0 12px">${t('demo_accounts_text')}</p><div id="demo-users">${loading()}</div></div>` : ''}
    </div></div>`);

  if (!inTelegram() && cfg.bot_username) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.dataset.telegramLogin = cfg.bot_username;
    script.dataset.size = 'large';
    script.dataset.radius = '12';
    script.dataset.requestAccess = 'write';
    script.dataset.authUrl = `${location.origin}/`;
    script.dataset.lang = getLang();
    document.getElementById('tg-widget')?.appendChild(script);
  }
  if (cfg.demo_mode) {
    try {
      const users = await api('/api/auth/demo-users');
      if (!alive()) return;
      const roles = [['admin', t('role_admin')], ['tutor', t('role_tutor')], ['student', t('role_student')]];
      mount(document.getElementById('demo-users'), html`<div class="stack">${roles.map(([role, label]) => {
        const list = users.filter((u) => u.role === role);
        return list.length ? html`<div><div class="label" style="margin-bottom:6px">${label}</div><div class="stack" style="gap:6px">
          ${list.map((u) => html`<button class="demo-user" data-action="demo-login" data-id="${u.id}" data-next="${next}">
            ${avatar(u, 'avatar-sm')}<span class="grow bold small">${u.full_name}</span>
            ${u.tutor_status === 'pending' ? html`<span class="badge badge-warning">${t('status_pending')}</span>` : ''}
            ${icon('arrow')}</button>`)}</div></div>` : '';
      })}</div>`);
    } catch (err) {
      if (alive()) mount(document.getElementById('demo-users'), errorBox(err));
    }
  }
}

on('tg-login', async (el) => {
  await busy(el, async () => {
    try { completeLogin(await telegramLogin(), el.dataset.next); } catch (err) { toastError(err); }
  });
});
on('demo-login', async (el) => {
  try {
    completeLogin(await api('/api/auth/demo-login', { method: 'POST', body: { user_id: Number(el.dataset.id) } }), el.dataset.next);
  } catch (err) { toastError(err); }
});

// ---------- onboarding ----------
let chosenRole = 'student';
let chosenAvatar = null;

export function renderOnboarding(view) {
  const u = state.user;
  if (u.onboarded) return go(homeFor(u));
  chosenAvatar ||= u.avatar || 1 + Math.floor(Math.random() * AVATAR_COUNT);
  mount(view, html`
    <div class="container"><div class="auth-wrap" style="max-width:560px">
      <div class="card card-pad stack-lg">
        <div><h2>${t('welcome_title', { name: u.full_name.split(' ')[0] })}</h2><p class="muted mt">${t('welcome_text')}</p></div>
        <div class="role-cards" id="role-cards">${roleCards()}</div>
        <form class="stack" data-submit="onboard">
          <div class="pick-avatar">
            <span class="avatar avatar-xl" data-avatar-preview><img src="${avatarUrl(chosenAvatar)}" alt=""></span>
            <div><h3>${t('pick_avatar')}</h3><p class="small muted">${t('pick_avatar_hint')}</p></div>
          </div>
          ${avatarChoices(chosenAvatar)}
          <label class="field"><span>${t('full_name')}</span><input class="input" name="full_name" required minlength="2" maxlength="120" value="${u.full_name}"></label>
          <label class="field"><span>${t('phone')} <span class="faint">(${t('optional')})</span></span>
            <input class="input" name="phone" type="tel" maxlength="32" placeholder="+998 90 123 45 67" value="${u.phone}"></label>
          <div id="tutor-fields" class="stack" ${chosenRole === 'tutor' ? '' : 'hidden'}>
            <label class="field"><span>${t('subjects_you_teach')}</span><input class="input" name="subjects" maxlength="255" placeholder="${t('subjects_placeholder')}"></label>
            <label class="field"><span>${t('about_you')}</span><textarea class="textarea" name="bio" maxlength="1500" placeholder="${t('bio_placeholder')}"></textarea>
              <span class="hint">${t('bio_hint')}</span></label>
            ${certificatesField()}
            <div class="notice notice-info small"><span class="ico">🛡️</span><div>${t('tutor_review_note')}</div></div>
          </div>
          <button class="btn btn-primary btn-lg btn-block" type="submit">${t('finish_sign_up')}</button>
        </form>
      </div>
    </div></div>`);
}

function roleCards() {
  return [['student', '🎓', t('i_am_student'), t('i_am_student_text')], ['tutor', '🧑‍🏫', t('i_am_teacher'), t('i_am_teacher_text')]].map(
    ([role, emoji, title, text]) => html`<button type="button" class="role-card ${chosenRole === role ? 'active' : ''}" data-action="pick-role" data-role="${role}">
      <div class="emoji">${emoji}</div><h3>${title}</h3><p>${text}</p></button>`,
  );
}

on('pick-role', (el) => {
  chosenRole = el.dataset.role;
  mount(document.getElementById('role-cards'), roleCards());
  document.getElementById('tutor-fields').hidden = chosenRole !== 'tutor';
});
on('onboard', async (form) => {
  const data = formData(form);
  if (chosenRole === 'tutor') {
    if ((data.bio || '').trim().length < 20 || !(data.subjects || '').trim()) return toast(t('tutor_fields_required'), 'warning');
    const certError = certificatesError(form.certificates.files);
    if (certError) return toast(certError, 'warning');
  }
  const fd = new FormData();
  fd.append('role', chosenRole);
  ['full_name', 'phone', 'subjects', 'bio'].forEach((k) => fd.append(k, data[k] || ''));
  if (data.avatar) fd.append('avatar', data.avatar);
  if (chosenRole === 'tutor') [...form.certificates.files].forEach((f) => fd.append('certificates', f));
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      const user = await api('/api/auth/onboarding', { method: 'POST', form: fd });
      setUser(user);
      toast(chosenRole === 'tutor' ? t('tutor_application_sent') : t('welcome_aboard'), 'success');
      const next = sessionStorage.getItem(NEXT_KEY);
      go(chosenRole === 'student' && next ? next : homeFor(user));
    } catch (err) { toastError(err); }
  });
});

// ---------- profile ----------
// One card with the avatar and the name, then rows that each open a small sheet and save one thing.
export function renderProfile(view) {
  const u = state.user;
  const contact = state.config.support_contact || '';
  const supportHref = contact.startsWith('@') ? `https://t.me/${contact.slice(1)}` : '';
  const row = (action, ico, label, value) => html`<button type="button" class="settings-row" data-action="${action}">
    <span class="settings-ico">${icon(ico)}</span><span class="grow bold">${label}</span>
    <span class="settings-value">${value}</span>${icon('chev-right')}</button>`;
  mount(view, html`
    <div class="container" style="max-width:560px">
      <div class="page-head"><div><h1>${t('profile')}</h1></div></div>
      <div class="stack-lg">
        <section class="card profile-hero">
          <div class="profile-avatar">
            <button type="button" class="avatar-btn" data-action="avatar-open" aria-label="${t('change_avatar')}">${avatar(u, 'avatar-xl')}</button>
            <button type="button" class="avatar-edit" data-action="avatar-open" aria-label="${t('change_avatar')}">${icon('edit')}</button>
          </div>
          <div class="profile-name">
            <h2>${u.full_name}</h2>
            <button type="button" class="btn btn-ghost btn-icon" data-action="name-open" aria-label="${t('edit_name')}">${icon('edit')}</button>
          </div>
          <div class="row-wrap" style="justify-content:center">
            <span class="badge badge-primary">${t(`role_${u.role}`)}</span>
            ${u.role === 'tutor' ? html`<span class="badge badge-${u.tutor_status === 'approved' ? 'success' : u.tutor_status === 'rejected' ? 'danger' : 'warning'}">${t(`status_${u.tutor_status || 'pending'}`)}</span>` : ''}
            ${u.telegram_username ? html`<span class="badge">@${u.telegram_username.replace(/^@/, '')}</span>` : ''}
          </div>
        </section>

        <section>
          <h3 class="section-label">${t('account_section')}</h3>
          <div class="card settings-list">
            ${row('phone-open', 'phone', t('phone'), u.phone || t('not_set'))}
            ${row('lang-open', 'globe', t('interface_language'), LANGS[u.lang] || '')}
            ${row('theme-open', 'moon', t('theme'), t(`theme_${themePref() || 'system'}`))}
          </div>
        </section>

        ${u.role === 'tutor' ? html`<section>
          <h3 class="section-label">${t('teacher_profile')}</h3>
          <div class="card settings-list">
            ${row('teacher-open', 'book', t('subjects_you_teach'), u.subjects || t('not_set'))}
            ${u.tutor_status === 'approved' ? html`<a class="settings-row" href="#/teacher/${u.id}">
              <span class="settings-ico">${icon('user')}</span><span class="grow bold">${t('view_public_profile')}</span>${icon('chev-right')}</a>` : ''}
          </div>
        </section>` : ''}

        ${u.role === 'student' ? html`<section class="teach-card">
          <div class="grow"><div class="bold" style="font-size:16px">${t('become_teacher_title')}</div>
            <div class="small muted">${t('teach_card_text')}</div></div>
          <button class="btn btn-primary" data-action="teacher-apply-open">${t('apply')}</button>
        </section>` : ''}

        ${contact && !supportHref ? html`<div class="notice notice-info small"><span class="ico">💬</span><div>${t('support_text', { contact })}</div></div>` : ''}
        <div class="profile-actions ${supportHref ? '' : 'single'}">
          ${supportHref ? html`<a class="btn btn-outline" href="${supportHref}" target="_blank" rel="noopener">${icon('message')} ${t('support')}</a>` : ''}
          <button class="btn btn-danger-outline" data-action="logout">${icon('logout')} ${t('sign_out')}</button>
        </div>
      </div>
    </div>`);
}

/** Radio grid of the preset avatars. `selected` = 1..AVATAR_COUNT or null. */
export function avatarChoices(selected) {
  return html`<fieldset class="avatar-grid"><legend class="sr-only">${t('choose_avatar')}</legend>
    ${Array.from({ length: AVATAR_COUNT }, (_, i) => i + 1).map((n) => html`<label class="avatar-option" title="${t(`avatar_${n}`)}">
      <input type="radio" name="avatar" value="${n}" ${n === selected ? 'checked' : ''} data-change="avatar-preview" aria-label="${t(`avatar_${n}`)}">
      <img src="${avatarUrl(n)}" alt="" loading="lazy"></label>`)}
  </fieldset>`;
}

on('avatar-preview', (input) => {
  const preview = input.closest('form, .sheet')?.querySelector('[data-avatar-preview]');
  if (preview) mount(preview, html`<img src="${avatarUrl(input.value)}" alt="">`);
});

let profileSheet = null;
function fieldSheet(title, body) {
  profileSheet = openSheet({
    title,
    body: html`<form class="stack" data-submit="profile-field">${body}
      <div class="sheet-actions"><button type="button" class="btn btn-outline" data-close>${t('cancel')}</button>
        <button class="btn btn-primary" type="submit">${t('save')}</button></div></form>`,
  });
  profileSheet.el.querySelector('input:not([type=radio]), textarea')?.focus();
}

on('avatar-open', () => {
  const u = state.user;
  fieldSheet(t('choose_avatar'), html`
    <div class="row"><span class="avatar avatar-lg" data-avatar-preview>${u.photo_url ? html`<img src="${u.photo_url}" alt="" referrerpolicy="no-referrer">` : icon('user')}</span>
      <p class="small muted grow">${t('choose_avatar_text')}</p></div>
    ${avatarChoices(u.avatar)}`);
});
on('name-open', () => fieldSheet(t('your_name'), html`
  <label class="field"><span>${t('full_name')}</span>
    <input class="input" name="full_name" required minlength="2" maxlength="120" autocomplete="name" value="${state.user.full_name}"></label>
  <div class="notice notice-info small"><span class="ico">ℹ️</span><div>${t('name_hint')}</div></div>`));
on('phone-open', () => fieldSheet(t('phone'), html`
  <label class="field"><span>${t('phone')} <span class="faint">(${t('optional')})</span></span>
    <input class="input" name="phone" type="tel" maxlength="32" autocomplete="tel" placeholder="+998 90 123 45 67" value="${state.user.phone}"></label>`));
on('teacher-open', () => fieldSheet(t('teacher_profile'), html`
  <label class="field"><span>${t('subjects_you_teach')}</span><input class="input" name="subjects" maxlength="255" value="${state.user.subjects}"></label>
  <label class="field"><span>${t('about_you')}</span><textarea class="textarea" name="bio" maxlength="1500">${state.user.bio}</textarea></label>`));
on('lang-open', () => {
  profileSheet = openSheet({
    title: t('interface_language'),
    body: html`<div class="card settings-list">${Object.entries(LANGS).map(([code, name]) => html`
      <button type="button" class="settings-row" data-action="lang-pick" data-lang="${code}">
        <span class="grow bold">${name}</span>${state.user.lang === code ? icon('check') : ''}</button>`)}</div>`,
  });
});
on('lang-pick', (el) => saveProfile({ lang: el.dataset.lang }));
// Theme is a per-device choice (localStorage), not saved on the account: app.js applies it.
on('theme-open', () => {
  const cur = themePref() || 'system';
  profileSheet = openSheet({
    title: t('theme'),
    body: html`<div class="card settings-list">${[['system', 'globe'], ['light', 'sun'], ['dark', 'moon']].map(([v, ico]) => html`
      <button type="button" class="settings-row" data-action="theme-pick" data-v="${v}" aria-pressed="${cur === v}">
        <span class="settings-ico">${icon(ico)}</span><span class="grow"><span class="bold">${t(`theme_${v}`)}</span>
        ${v === 'system' ? html`<span class="tiny muted" style="display:block">${t('theme_system_hint')}</span>` : ''}</span>${cur === v ? icon('check') : ''}</button>`)}</div>`,
  });
});
on('theme-pick', (el) => {
  setThemePref(el.dataset.v === 'system' ? '' : el.dataset.v);
  profileSheet?.close();
  renderProfile(document.getElementById('view'));
});
on('profile-field', async (form) => {
  const data = formData(form);
  if (data.avatar) data.avatar = Number(data.avatar);
  await busy(form.querySelector('[type=submit]'), () => saveProfile(data));
});

async function saveProfile(body) {
  try {
    const user = await api('/api/auth/me', { method: 'PATCH', body });
    if (body.lang) {
      storage.set('tolk_lang', user.lang);
      setLang(user.lang);
    }
    setUser(user);
    profileSheet?.close();
    toast(t('saved'), 'success');
    go('/profile');
  } catch (err) { toastError(err); }
}

// ---------- a student applies to teach as well (keeps their classes) ----------
let applySheet = null;
on('teacher-apply-open', () => {
  applySheet = openSheet({
    title: t('become_teacher'),
    body: html`<form class="stack" data-submit="teacher-apply">
      <p class="small muted">${t('become_teacher_text')}</p>
      <label class="field"><span>${t('subjects_you_teach')}</span><input class="input" name="subjects" maxlength="255" placeholder="${t('subjects_placeholder')}"></label>
      <label class="field"><span>${t('about_you')}</span><textarea class="textarea" name="bio" maxlength="1500" placeholder="${t('bio_placeholder')}"></textarea>
        <span class="hint">${t('bio_hint')}</span></label>
      ${certificatesField()}
      <div class="notice notice-info small"><span class="ico">🛡️</span><div>${t('tutor_review_note')}</div></div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${t('send_application')}</button>
    </form>`,
  });
});
on('teacher-apply', async (form) => {
  const data = formData(form);
  if ((data.bio || '').trim().length < 20 || !(data.subjects || '').trim()) return toast(t('tutor_fields_required'), 'warning');
  const certError = certificatesError(form.certificates.files);
  if (certError) return toast(certError, 'warning');
  const fd = new FormData();
  fd.append('subjects', data.subjects);
  fd.append('bio', data.bio);
  [...form.certificates.files].forEach((f) => fd.append('certificates', f));
  await busy(form.querySelector('[type=submit]'), async () => {
    try {
      setUser(await api('/api/auth/teacher-application', { method: 'POST', form: fd }));
      applySheet?.close();
      toast(t('tutor_application_sent'), 'success');
      go('/teach');
    } catch (err) { toastError(err); }
  });
});
