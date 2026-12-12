# TOLK — developer guide

Education marketplace (startup MVP) connecting students and teachers: small online groups for languages and
"other" subjects. Runs as a Telegram Mini App + normal browser. UI languages: **uz (default), ru, en**.
Roles: `student`, `tutor` (shown as "teacher" in the UI), `admin`. Production: AWS EC2 with systemd + nginx
(see "Production" below).

## Stack

- Backend: FastAPI + SQLAlchemy 2 (typed `Mapped[]` models) + Alembic. PostgreSQL in prod, SQLite in dev/tests.
- Frontend: **no build step**. Plain ES modules + one CSS file served from `app/static/`. No frameworks, no CDN
  except `telegram.org` scripts. Hash routing (`#/path?query`).
- Auth: Telegram only (Mini App `initData` or Login Widget, HMAC-verified) → opaque bearer token
  (`sessions` table stores SHA-256 of it). Demo one-click login only when `DEMO_MODE=true` and only for `is_demo` users.
- Payments: manual. Student transfers to a card, uploads receipt → admin approves → student auto-enrolled.
- Video: no API. Teacher pastes a Zoom/Meet/Teams link **per lesson**; reuse of a link within a class is rejected.

## Commands (Windows dev box: use `.venv/Scripts/python.exe`)

```bash
python run.py                         # migrate + (demo seed if DEMO_MODE) + uvicorn --reload on :8000 (PORT=... to change)
python -m pytest                      # tests/ only (pytest.ini; signed initData, temp SQLite, cache off or FakeRedis; ~40 tests)
python -m app.test_redis              # Redis connection test: run AS A MODULE from the project folder, exit 0 = OK
python -m app.seed [--reset]          # demo data; --reset drops all tables (refused in production)
alembic revision --autogenerate -m "msg"   # after changing app/models.py, then review the file
alembic upgrade head
```

`.claude/launch.json` → `tolk-dev`: runs with SQLite `data/dev.db`, DEMO_MODE on (overrides `.env`).
Bash heredocs containing Uzbek apostrophes + Cyrillic sometimes fail to parse here: put one-off patch scripts in a
file (scratchpad) and run them with Python instead.

## File map

```
app/
  config.py      Settings (pydantic-settings, reads .env). All env vars live here. config_warnings() logged at startup.
  database.py    engine, SessionLocal, Base, get_db (SQLite pragmas: FK on, WAL)
  models.py      ORM: User, TutorDocument, Session, Group, Enrollment(table group_students), Payment, Lesson,
                 LessonRecord, LessonRating, HomeworkSubmission, UserActivity (one row per user per UTC day)
  schemas.py     Pydantic request bodies + validators (meeting-link host allow-list, http URLs, language code,
                 course code format COURSE_CODE_RE)
  services.py    shared queries (tutor_ratings, enrolled_counts, notification recipients), course codes
                 (course_code_prefix, generate_course_code, ensure_course_code_free), add_tutor_documents,
                 + dict serializers (user_me, group_card, tutor_card, lesson_dict, review_dict, document_dict).
                 API response shapes live HERE.
  auth.py        Telegram signature checks, upsert_telegram_user, sessions, guards:
                 get_current_user → require_onboarded → require_admin / require_tutor / require_approved_tutor / require_learner
  i18n.py        backend strings (API errors, Telegram notifications, bot welcome) in uz/ru/en; ApiError("key", status, **params)
  notify.py      best-effort Telegram messages via BackgroundTasks (never raises)
  cache.py       optional Redis cache (REDIS_URL): get_json / set_json / delete / cached(key, ttl, fn) / status.
                 Never raises: no URL or Redis down = miss. Keys prefixed "tolk:". Session events forget entries
                 after commits (see "Caching" in Domain rules).
  activity.py    record(user_id) on every authenticated request (auth.get_current_user_optional): writes a
                 UserActivity row at most once per user per day (in-memory note + insert … on conflict do nothing,
                 own connection, never raises) → "active users"
  analytics.py   admin overview numbers: period_bounds (calendar day/week/month/year in the admin's time zone from
                 the browser's getTimezoneOffset), overview() = revenue / active users / new users / enrollments per
                 period (one CASE column per period, one query per number), seats, recent payments
  ratelimit.py   Redis fixed-window limits (LIMITS): ratelimit.check(name, who) → 429 too_many_requests + Retry-After
  filelinks.py   signed, short-lived links (HMAC keyed from the bot token, LINK_TTL 2 h, one file each) to private
                 uploads: the admin lists carry `url` / `receipt_url`, served by routers/files.py without a session
  test_redis.py  `python -m app.test_redis`: ping + write/read/delete round trip, prints version and memory limit
  uploads.py     file storage under upload_dir: receipts/ + certificates/ (private, admin-only download) and posters/
                 (public). Magic-byte type check, size limit, random names, read_upload() validates before
                 write_upload(); save_poster() re-encodes (fit 1280x800, WEBP, EXIF/GPS stripped)
  seed.py        demo data (+ generated receipt and certificate images, auto course codes)
  main.py        app, error handlers (translate ApiError/validation via X-Lang), security headers + CSP,
                 /api/config, /health (database must answer; also reports "cache": ok/off/unavailable), static mount, index
  routers/
    auth.py      /api/auth: telegram, telegram-widget, demo-users, demo-login, me (GET/PATCH), logout,
                 onboarding (MULTIPART form: role, full_name, phone, bio, subjects, certificates[]),
                 teacher-application (MULTIPART: subjects, bio, certificates[]; a student applies to teach)
    catalog.py   /api/catalog (public): filters, groups (filters + sort + q search), groups/{id}, tutors/{id},
                 posters/{name} (immutable cache)
    student.py   /api/student: dashboard (?tz=offset → streak), calendar (?start&end, ≤ 45 days, no meet links),
                 enroll (multipart receipt), lessons/{id}/rate, homework
    tutor.py     /api/tutor: dashboard, documents (GET/POST multipart), groups/{id}/students, lessons (POST/PATCH),
                 lessons/{id}/cancel|complete, strikes
    admin.py     /api/admin: stats, overview (?period=day|week|month|year&back=N&tz=offset), lessons (?start&end,
                 ≤ 45 days, calendar), payments (+receipt_url, review), groups CRUD (+students add/remove,
                 +poster POST multipart / DELETE),
                 tutors (+decision with comment, documents[].url), users (+block, +make-teacher, +remove-teacher),
                 violations, strikes
    files.py     /api/files/{certificate|receipt}/{id}?exp&sig: private file through a signed link (403
                 file_link_expired), inline, no-store, CSP frame-ancestors 'none' only (lets the browser's PDF viewer run)
  static/
    index.html   shell only (appbar, #view, tabbar, #toasts) + the shared SVG gradient #lpSky the drawn scenes use;
                 loads Manrope + Playfair Display from Google Fonts
    css/app.css  "Warm" design: tokens on :root, dark theme via [data-theme=dark] (see Conventions)
    js/art.js    shared artwork, no imports: FLAG_SVGS + LANG_FLAG (language code → flag), SCENES (drawn landmark
                 scenes per language + `code` / `math` scenes), sceneKey(group) picks a scene (or null)
    js/core.js   state, html`` templating (auto-escapes), api(), router, on() event delegation, sheets, toasts,
                 formatting (price/date/fmtCompact; Uzbek dates spelled out where Intl lacks uz data), avatar/stars/subjectInfo/subjectIcon/coverInner/codeBadge/langFlag/subjectMark, icons, session helpers,
                 theme helpers (themePref / setThemePref → `tolk:theme` event / currentTheme)
    js/i18n.js   UI dictionary: key → [uz, ru, en]; t(key, {params}); language names for class subjects
    js/app.js    boot (Telegram init, theme, session restore), routes table; shell = top bar + bottom tab bar on
                 phones, one left sidebar from 960 px (renderSidenav: logo + tagline, pages, admin sections, language
                 + theme toggle, user -> Profile). Students' sidebar: Home (#/my), Explore, My courses / My schedule /
                 Payments (= #/my?s=classes|calendar|payments: student.js renderFocus shows only that part with its own title), Help (Telegram
                 support contact, else Profile); `side: true` items stay out of the phone tab bar
    js/pages/    landing.js (guest landing at #/; mascot.js, landing-art.js), explore.js (catalog+filters), class.js (class page, teacher page, enroll sheet),
                 account.js (login, onboarding, profile), student.js, tutor.js, admin.js,
                 components.js (class cards, reviews, lesson rows, certificatesField/certificatesError/documentList,
                 mascotEmpty = empty state with the mascot, successSheet = mascot "done" sheet after enrolling / homework)
alembic/versions/   0001_initial_schema, 0002_tutor_documents, 0003_course_code (data migration: backfills codes),
                    0004_group_poster, 0005_user_activity (data migration: backfills activity from sign-ups,
                    sessions and payments), 0006_user_avatar
tests/              conftest.py (env, signed initData helper, Api client wrapper), test_api.py
telegram_bot.py     long-polling bot: /start → welcome + Mini App button, sets menu button. Separate process.
docker-compose.yml  alternative Docker deployment (caddy + web + bot + db) — NOT what production uses
```

## Domain rules (where they are enforced)

- **Catalog visibility**: group `is_published` AND has a tutor with `tutor_status="approved"` and not blocked
  (`catalog._public_groups`).
- **Landing page** (`#/` for guests, pages/landing.js + mascot.js + landing-art.js): own header/footer (app.js sets
  `body.landing-mode`, which hides the app bar, sidebar and tab bar), cream + TOLK orange (`--lp-*` tokens, brand
  #F47721), the flat wordmark from `logo()` (T, speech-bubble O with a smile, L, K: capital L) in the header/footer.
  Hero ("Alternative 3", client's reference): ONE wordmark only, the serif headline "Welcome to / TOLK!" (Playfair
  Display, loaded by landing.js only on this page; body stays Manrope), and on the right ONLY the standalone mascot
  (mascot.js: SVG speech-bubble O; pupils follow the pointer within their eyeballs, blinks, hover/click reactions,
  look-around on touch screens) with four floating flags (UK, ES, KR, FR), sparkles and soft peach circles. No
  scroll choreography; reduced motion stops the idle floats. Language
  cards (flags + drawn landmarks, landing-art.js) show live course counts per language or "Coming soon"; courses,
  prices, seats and the "from" price come live from `/api/catalog/groups` (never hard-code them); facts are product
  truths, no invented stats or testimonials. Every CTA goes to `#/login` (Telegram sign-in). Signed-in users get the
  catalog at `#/`; guests browse it at `#/classes` (explore.js keeps whichever path it was opened on).
- **Catalog page**: guests get a one-line headline + 3-step "how it works" row; signed-in users "Classes" + a
  one-line subtitle. Then a pill search field with a Search button (hidden below 480 px; typing searches live) and
  All / Languages / Other subjects pills. Class card = cover (level badge), flag + subject + code, title, teacher +
  rating, schedule, group size + seats left, price + orange arrow. No results = mascot empty state.
- **Catalog search** (`q`): case-insensitive substring over course code, title, subject, description, teacher name.
  Filters: category, subjects (comma list), price_min/max, min_rating (tutor average), has_seats; sort
  rating / price_asc / price_desc / newest.
- **Group**: `category` = `language` (subject = ISO code like `en`, validated/lowercased in `GroupIn`) or `other`
  (free-text subject). Price in UZS (int), `price_period` month/course/lesson, `max_students` (default 5).
- **Schedule** (`Group.schedule`) is free text typed by the admin. The UI never prints it raw: `scheduleParts` /
  `fmtSchedule` (core.js) pull out the time and redraw day names in the viewer's language via `translateDays`
  (i18n.js: uz/ru/en spellings incl. Uzbek Cyrillic, ranges "Mon-Fri", phrases every day / weekdays / weekends /
  on request); joining words and the time preposition (va, и, в, at, soat …, `DAY_CONNECTORS`) are dropped. Text with
  any other word is shown as typed. Class cards show it as one clock-icon line ("Mon · Fri, 21:00").
- **Course code** (`Group.code`, NOT NULL, unique index): uppercase `[A-Z0-9][A-Z0-9-]{1,19}` (`invalid_course_code`).
  Admin may type one (stored uppercased) or leave it empty → `generate_course_code` gives `PREFIX-101`, `-102`, …
  (prefix = language code, or first 3 Latin letters of the subject, else `CRS`). On edit, empty = keep current code.
  Duplicates → 409 `course_code_taken`. Migration 0003 duplicates the prefix logic (migrations never import app code).
- **Course poster** (`Group.poster`, nullable filename): admin uploads JPG/PNG/WEBP in the class form (saved via
  `POST /api/admin/groups/{id}/poster` AFTER the JSON create/update succeeds; "remove poster" → DELETE). The server
  re-encodes to WEBP (never serves uploaded bytes), names are random per upload → `Cache-Control: immutable`.
  Replacing/removing a poster or deleting the class deletes the old file. `group_card.poster_url` drives the covers
  (`coverInner`): the picture if set, otherwise a light tint of the subject tone + a letter tile (language code, or the
  course-code prefix for other subjects, e.g. PRO / MAT).
- **Enrollment**: student uploads receipt → `Payment(pending, group_id)`. Admin approve → `Enrollment` created
  (capacity checked; `group_full` if no seat). One pending payment per student+group.
- **Lessons**: tutor creates with `starts_at` (UTC, ≥ now-1h, ≤ +180d), `duration_min`, required `meet_link`
  (https + host in `MEETING_LINK_HOSTS`), link must not repeat within the class (`meeting_link_reused`).
  Statuses: scheduled → completed | cancelled. Complete only after start; records attendance + hw_status (done/none/strike).
  After completing a class with no upcoming lesson, the UI immediately opens "schedule next lesson".
- **Ratings**: 1–5 stars per student per lesson (unique). Allowed when the lesson has ended (by time, even if the
  tutor hasn't completed it), within 14 days, not cancelled, student not marked absent, and student enrolled
  (or has a record). Tutor rating = average of all their `LessonRating`s; drives catalog sort and `min_rating` filter.
- **3-strike rule**: `Enrollment.strikes` (max 3). At 3, the student no longer receives lesson links and can't submit homework.
- **Teacher sign-up / verification**: onboarding with role `tutor` requires subjects + bio ≥ 20 chars + **at least one
  certificate** (JPG/PNG pictures only — magic bytes + Pillow must read it, `services.add_tutor_documents` /
  `uploads.is_photo`, else `certificate_bad_type`; ≤ 5 per upload, ≤ 10 total; older PDFs stay viewable)
  → `tutor_status="pending"`. Documents are private
  (`TutorDocument`, `upload_dir/certificates`), only admins can open them. Admin **cannot approve without documents**
  (`tutor_no_documents`); rejection stores `User.tutor_review_note` (sent to the teacher). A rejected teacher who
  uploads new documents (`POST /api/tutor/documents`) goes back to `pending`. Teachers approved before this rule
  may have no documents; they stay approved.
- **One account, both roles**: `role` is `student` | `tutor` | `admin`, and `role == "tutor"` exactly when the user
  has a teacher profile (`tutor_status` pending / approved / rejected). Teachers may also study: student endpoints use
  `require_learner` (student or tutor), the `/my` route accepts both, and teachers get both tabs (Teaching + My
  learning). Nobody can enroll in a class they teach (`own_class`; catalog `my.own_class`). A student becomes a
  teacher via `POST /api/auth/teacher-application` (same rules as teacher sign-up: subjects, bio ≥ 20, ≥ 1 certificate
  → pending; their enrollments stay) from the Profile page. Admin "Remove teacher access"
  (`POST /api/admin/users/{id}/remove-teacher`) turns a teacher back into a student (refused with `tutor_has_classes`
  while they teach any class; documents are kept; they may apply again). Admin "Add teacher" (Teachers page button →
  searchable sheet of users, or "Make teacher" in the Users list; `POST /api/admin/users/{id}/make-teacher`) makes a
  student, or a pending / rejected teacher, an approved teacher at once without certificates (the admin vouches;
  refused for admins `admin_cannot_teach`, blocked users `user_is_blocked`, approved teachers `user_already_teacher`;
  notifies `n_tutor_added`). The admin "Students" count = students +
  teachers enrolled somewhere. Signing out never changes the role: the account is tied to the Telegram ID.
- **Admin overview** (`#/admin`, pages/admin.js `overview`): period switch Day / Week / Month / Year + ‹ › (`back`),
  four KPI cards (revenue = approved payments by `reviewed_at`, active users = distinct `UserActivity.seen_at`,
  new users = `User.created_at`, new enrollments = `Enrollment.joined_at`) each vs the period before; the selected
  card is the metric the bar chart shows (7 days / 8 weeks / 6 months / 5 years, click a bar = pick that period);
  lesson calendar (one week, lessons of the chosen day; scheduled + ended = "Not completed"); seats filled ring +
  platform totals; recent payments table. From 960 px the admin sections live in the app's left sidebar (`#side-admin`, filled by
  admin.js `tabs()` with counts) and the in-page pill tabs are hidden.
- **Admins**: users in `ADMIN_TELEGRAM_IDS` are promoted at sign-in AND on their next authenticated request
  (`auth.get_current_user_optional`), so editing the env var + restarting is enough.
- **My learning** (`#/my`, pages/student.js): greeting "Hi, {name}!" with the small mascot (eyes follow the pointer),
  "Next lesson" card with Join (when one is scheduled), streak card, month calendar + the chosen day's lessons,
  homework sent (the backend has no assignments or deadlines: only submissions), classes, payments. From 1100 px two columns (`.dash-main` calendar,
  lessons, homework | `.dash-side` streak, classes, payments); below that one column ordered with CSS `order`. **Streak** (`student.learning_streak`, in the dashboard) counts local class days (tz = the browser's
  getTimezoneOffset) from `LessonRecord`s of completed lessons: a day with every lesson attended = +1, any missed
  lesson that day = back to 0; days without lessons, cancelled and not-yet-completed lessons don't count. Returns
  current / best / last 6 days. **Calendar** dots sit on the day number's top-right corner: class color = a real
  lesson, paler (`.cal-dot.usual`) = the class's usual weekday from today on (parsed from the free-text schedule
  by `scheduleWeekdays` in i18n.js; [] for anything it can't
  read) with no lesson created yet; attended day = green ring, missed = dashed red ring; selected day = orange.
- **Avatars**: no photo uploads. Users pick one of 10 preset pictures (`app/static/img/avatars/avatar-01..10.webp`,
  `AVATAR_COUNT` in models.py and core.js) at sign-up (one preselected at random) or from the Profile page sheet;
  stored as `User.avatar` (1..10, validated in `OnboardingIn` / `ProfileUpdateIn`). `services.user_photo()` decides what
  every serializer sends as `photo_url`: the preset if chosen, else the Telegram photo (else initials in the UI).
  Profile page = avatar + name card, then rows that each open a sheet and PATCH one thing (`saveProfile` in account.js).
- **Blocking** a user deletes their sessions; blocked users get 403 `account_blocked`.
- **Rate limits** (`app/ratelimit.py`, Redis; off without Redis): sign-ins (Telegram, widget, demo) 30 / 10 min
  per IP; per user per hour: receipt uploads 10, onboarding 10, teacher documents 20, homework 60. Failed attempts
  count. The IP is the real client's: uvicorn runs with `--proxy-headers --forwarded-allow-ips 127.0.0.1` behind
  nginx (`X-Forwarded-For $proxy_add_x_forwarded_for`), so a client-sent X-Forwarded-For can't fake it.
  New spam-prone endpoint → add a LIMITS entry and call `ratelimit.check(...)` first thing in the handler.
- **Caching** (`app/cache.py`). Server (Redis): public catalog answers (`/api/catalog` filters, groups list per
  filter combination, class page minus `my`, teacher page; 5 min) under a catalog version (`catalog_key`), and the
  admin numbers (`/api/admin/stats`, `/api/admin/overview` per period/back/tz; 60 s) under an admin version
  (`stats_key`). Forgetting is automatic: SQLAlchemy session events note which models changed
  (`_class_scopes`: Group / Enrollment / LessonRating / teacher Users → catalog + stats; Payment / Lesson / other
  Users → stats) and after commit bump the matching version. Activity marks (app/activity.py) skip the session
  events on purpose, so "active users" catches up within the 60 s TTL. Bulk `update()`/`delete()` are
  caught too. A new model or a new cached answer that depends on other tables → extend `_class_scopes`. Never cache
  per-user data (dashboards, `my`, payments, sessions). Browser: `apiFresh()` (core.js) remembers catalog answers
  in memory (fresh 30 s, then shown at once and refreshed in the background); cleared by any non-GET `api()` call
  and by `setToken`.

## Conventions

- **Never** build HTML with string concatenation of data: use `html```  (escapes everything) and `raw()` only for
  trusted markup. Strict CSP: no inline `<script>` and no `onclick=` attributes — use `data-action` / `data-submit` /
  `data-change` / `data-input` attributes with `on('name', handler)` from core.js.
- Every user-facing string goes through i18n in **all three languages**:
  frontend `t('key')` in `js/i18n.js`; backend errors `ApiError("key")` + entry in `app/i18n.py` MESSAGES.
  Pydantic validators raise `ValueError("<i18n key>")` and main.py maps it to the translated message.
- API errors are always `{"detail": "<translated>", "code": "<key>"}`. The frontend shows `detail`; tests assert `code`.
- Response dicts come from `services.py` serializers; datetimes are ISO strings in UTC (`iso()`), SQLite naive
  datetimes are treated as UTC (`aware()`).
- Schema change = edit `app/models.py` + new Alembic migration (autogenerate, then review; SQLite uses batch mode;
  replace `sa.text('(CURRENT_TIMESTAMP)')` with `sa.func.now()`). New NOT NULL column on a table with data →
  add nullable, backfill, then alter to NOT NULL (see 0003) or give it a `server_default`.
- Multipart endpoints: a pydantic `Form()` model can't be combined with `File()` params in FastAPI — declare
  `Form(...)` fields and build the model inside (see `routers/auth.py: onboarding`).
- ORM collections stay loaded after commit (`expire_on_commit=False`): append to relationships
  (`tutor.documents.append(doc)`) instead of `db.add(child)` when the parent's list is returned afterwards.
- Pages render into `#view` via `mount(view, html`...`)`; async page handlers receive `alive()` and must check it after awaits.
- **Design "Warm"** (client brief, Dec 2026; replaced "Slate"): cream `--bg` #FFFCF8, `--sidebar` #FFF9F3, white
  `--surface`, `--surface-2/3` warm tints, TOLK orange `--primary` #F47721 (+ `--primary-2` #FF913D for gradients,
  `--primary-soft` #FFF0E3 for selected/soft fills), text #24201E, `--muted`, borders `--border` #F1E7DE / `--line`.
  **Orange text uses `--primary-text`** (darker, readable); `--primary` is for fills, borders and icons. Soft warm
  shadows (`--shadow-sm` / `--shadow`), radii 12 / 16 / 20, pill buttons (primary = orange gradient + glow), pill
  chips/tabs (`.seg-pills` = separate pills with the chosen one orange), custom radio dots, orange range slider.
  Headings h1 + big numbers in **Playfair Display** (`--font-serif`), UI in **Manrope** 500 / 600–700; sentence-case
  labels, no emoji in the UI. Body has two faint orange radial glows. **Dark theme**: warm charcoal (`--bg` #141211,
  `--sidebar` #1C1917, `--surface` #24201E, `--surface-2` #2C2622, `--primary-soft` #482713, text #FFF8F0, muted
  #B8ADA5, borders #39312D); the active sidebar item is an orange gradient. **Theme choice**: the stored pick
  (`localStorage tolk_theme` = light | dark; Profile → Theme sheet, or the sun/moon button in the sidebar / top bar)
  wins, else Telegram's colorScheme (inside Telegram only), else `prefers-color-scheme` (app.js `applyTheme`, also
  updates meta theme-color). **Covers** (`coverInner`): the poster if uploaded, else a drawn scene from art.js
  (language landmark, code editor, chalkboard; dimmed in dark), else a light tint of `.tone-0…5` with the letter tile;
  class cards put the level on the cover (`.cover-badge`) and a flag (`subjectMark`) before the subject. **Mascot**
  (mascot.js, `.mascot-wrap` + `attachMascot`) only in the greetings (My learning, Teaching), empty states and success
  sheets. Teaching (`#/teach`, tutor.js) mirrors My learning: greeting, number tiles (rating, classes, students /
  seats, upcoming lessons), class cards with cover + their lessons on the left, reviews + certificates on the right. Motion is
  subtle (hover lift, press scale) and `prefers-reduced-motion` stops the idle bobbing/flicker. Badges stay neutral;
  colour only for state. Reuse the tokens; never hard-code colors except tones, flags and scenes. Google Fonts —
  CSP allows only `fonts.googleapis.com` (style) and `fonts.gstatic.com` (font) for that.
- Flags emoji don't render on Windows → flags are SVGs (art.js `FLAG_SVGS` via `langFlag` / `subjectMark`), never emoji.
- Mobile first (Telegram is ~360 px wide): never put a shrinking text next to buttons in one row. The catalog
  results bar is [Filters][Sort] as a 2-column grid with the count on its own line below; ≥ 960 px it becomes
  count-left / sort-right and the filter panel sits in a right-hand column. Test at 360 px (`resize_window`).
- Dates shown in the viewer's local time; `<input type=datetime-local>` values are converted with `new Date(v).toISOString()`.

## Recipes

- **New translated UI text**: add `key: [uz, ru, en]` to `D` in `js/i18n.js`, use `t('key', {param})`.
- **New API endpoint**: add to the relevant router with the right guard dependency; raise `ApiError`; add a test.
- **New field on Group**: models.py → migration → `GroupIn` (schemas.py) → `group_card` (services.py) →
  admin form `groupForm` + `group-save` body (pages/admin.js) → display in components.js / class.js.
  Searchable? add it to the `or_` in `catalog.list_groups`.
- **New page**: `route('/path', handler, {tab, role|auth, back})` in app.js; handler `(view, params, query, alive)`.
- **New notification**: add `n_*` key to `app/i18n.py`, call `background.add_task(notify, recipients, "n_key", **params)`.

## Production (AWS EC2, Ubuntu 26.04) — no Docker in use there

- URL: https://tolkedu.com (bought Dec 2026, DNS at Cloudflare with the proxy ON; Let's Encrypt cert via certbot,
  auto-renew timer). www, http, the bare IP and the old https://100-29-35-38.sslip.io all 301 to it.
  Behind Cloudflare: `/etc/nginx/conf.d/cloudflare-realip.conf` (set_real_ip_from Cloudflare ranges +
  `real_ip_header CF-Connecting-IP`) keeps `$remote_addr` = the real client, so rate limits stay per user.
  Refresh those ranges if Cloudflare changes them (cloudflare.com/ips). Another app ("aida",
  aida.100-29-35-38.sslip.io) has its own nginx site on this server: leave it alone. Bot: @tolkplatformbot. API docs hidden (ENVIRONMENT=production), DEMO_MODE=false.
- Code `/srv/tolk` (git clone of `main`, owned by system user `tolk`), venv `/srv/tolk/.venv`,
  uploads `/srv/tolk/data/uploads`, settings `/srv/tolk/.env` (mode 600; secrets generated on the server — never print).
- systemd: `tolk-web` (uvicorn 127.0.0.1:8000, 2 workers, `alembic upgrade head` in ExecStartPre) and `tolk-bot`.
- nginx site `/etc/nginx/sites-available/tolk` (proxy + X-Forwarded-*, 12 MB body limit). PostgreSQL 18 local,
  role/db `tolk`. ufw allows OpenSSH + Nginx Full. 1 GB swap (instance has ~0.9 GB RAM, small disk).
- Deploy: `ssh ubuntu@100.29.35.38 "cd /srv/tolk && sudo -u tolk git pull --ff-only && sudo -u tolk .venv/bin/pip install -q -r requirements.txt && sudo systemctl restart tolk-web tolk-bot"`
- Before deploying a migration: `sudo -u postgres pg_dump tolk | gzip > /var/backups/tolk/before-<rev>-<date>.sql.gz`;
  for data migrations rehearse first on a copy (restore the dump into a scratch DB, run `alembic upgrade head`
  against it with DATABASE_URL overridden, then drop it).
- Redis 8 (`redis-server`, enabled on boot) as a local cache: settings in `/etc/redis/tolk.conf` (included at the end
  of `/etc/redis/redis.conf`): bind 127.0.0.1:6379 only, protected-mode, `maxmemory 128mb`, `allkeys-lru`, no
  persistence (`save ""`, no AOF). Port 6379 must never be opened in ufw or the AWS security group. App side:
  `REDIS_URL=redis://localhost:6379/0`, `CACHE_TTL=300` in `/srv/tolk/.env`. Check: `redis-cli ping`,
  `cd /srv/tolk && sudo -u tolk .venv/bin/python -m app.test_redis`, `curl -s localhost:8000/health`.
- Logs: `sudo journalctl -u tolk-web -f` / `-u tolk-bot`; nginx in `/var/log/nginx/`; Redis in `/var/log/redis/`.
- Change settings: edit `/srv/tolk/.env` with sudo, then `sudo systemctl restart tolk-web tolk-bot`.

## Gotchas

- Only one process may long-poll a bot token: stop any local `telegram_bot.py` when the server bot runs.
- Cloudflare turns our `no-cache` into a 4-hour browser cache, so code files go through versioned URLs: `/` (never
  cached) rewrites index.html's `"/static/` to `/static/v/<asset_version()>/` (main.py: sha1 of the .js/.css/.html/.svg
  files, computed once in production, per request in dev). Relative ES module imports inherit the prefix, so keep
  imports relative and reference code files from index.html as `"/static/…"`. The current version is served
  `immutable`; any other version gets today's file with `no-cache`. Plain `/static/...` still works (no-cache).
  Restart the dev server after editing main.py (the preview's reloader may not notice).
- Desktop Telegram (tdesktop / macos / web*) gets `requestFullscreen()` at launch (`setupDesktopFullscreen` in app.js,
  Bot API 8.0+; phones untouched) plus a toggle button. In full screen Telegram overlays its buttons: layout uses
  `--safe-top` (= Telegram's `--tg-safe-area-inset-top` + `--tg-content-safe-area-inset-top`) on the app bar and
  sticky panels — keep that when adding sticky/fixed elements at the top.
- telegram-web-app.js reports `colorScheme: 'light'` even outside Telegram: only trust it when `inTelegram()`,
  otherwise use `prefers-color-scheme` (app.js `applyTheme`).
- `.env` here says `ENVIRONMENT=production`; the `tolk-dev` launch config overrides it with `development`, otherwise
  `asset_version()` is computed once and the browser keeps serving old JS after edits.
- Receipts and certificates are never publicly served: only through signed links (app/filelinks.py) handed to admins.
  Don't go back to fetch-with-token + blob: URLs (Telegram's Android WebView didn't show them), and never call
  `openLink` / `window.open` after an `await` (Telegram and popup blockers silently ignore it): the admin `file-view`
  handler shows pictures in a sheet and opens PDFs in the phone's browser right inside the tap.
  Posters are the only public uploads.
- The Browser pane often can't screenshot when the app window is hidden, and lazy images don't load there: verify
  layout with getBoundingClientRect() via javascript_tool and fetch() the image URL instead of waiting on onload.
- `.env` in this repo points at a local Postgres and holds an old, revoked bot token; the dev launch config uses SQLite.
- The dev box has its own Redis on 127.0.0.1:6379 (not the server's). Settings ignore unknown `.env` keys (`extra="ignore"`).
- Runtime data lives in `data/` (gitignored); old tracked artefacts (`app/tolk.db`, `app/uploads/`) were removed from git.
