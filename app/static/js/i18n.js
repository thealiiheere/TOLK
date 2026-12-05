// UI translations: Uzbek (default), Russian, English. Backend errors are translated server-side (app/i18n.py).
// Each entry is [uz, ru, en]. Placeholders use {name}.

export const LANGS = { uz: "O'zbekcha", ru: 'Русский', en: 'English' };
export const LANG_LOCALES = { uz: 'uz-Latn-UZ', ru: 'ru-RU', en: 'en-GB' };
const ORDER = ['uz', 'ru', 'en'];
const DEFAULT = 'uz';
let current = DEFAULT;

// Languages an admin can pick for a language class (ISO 639-1)
export const LANGUAGE_CODES = ['en', 'ru', 'uz', 'ko', 'de', 'fr', 'tr', 'ar', 'zh', 'ja', 'es', 'it'];
const LANGUAGE_NAMES = {
  en: ['Ingliz tili', 'Английский', 'English'],
  ru: ['Rus tili', 'Русский', 'Russian'],
  uz: ["O'zbek tili", 'Узбекский', 'Uzbek'],
  ko: ['Koreys tili', 'Корейский', 'Korean'],
  de: ['Nemis tili', 'Немецкий', 'German'],
  fr: ['Fransuz tili', 'Французский', 'French'],
  tr: ['Turk tili', 'Турецкий', 'Turkish'],
  ar: ['Arab tili', 'Арабский', 'Arabic'],
  zh: ['Xitoy tili', 'Китайский', 'Chinese'],
  ja: ['Yapon tili', 'Японский', 'Japanese'],
  es: ['Ispan tili', 'Испанский', 'Spanish'],
  it: ['Italyan tili', 'Итальянский', 'Italian'],
};

// Weekdays Monday → Sunday for the admin's free-text class schedules: the label shown in each language [uz, ru, en]
// and every spelling an admin may type (full names and abbreviations, Uzbek in Latin and Cyrillic; lowercase, ё as е).
const WEEKDAYS = [
  [['Du', 'Пн', 'Mon'], 'du dush dushanba ду душ душанба пн пон понед понедельник mo mon monday'],
  [['Se', 'Вт', 'Tue'], 'se sesh seshanba се сеш сешанба вт втор вторник tu tue tues tuesday'],
  [['Cho', 'Ср', 'Wed'], 'ch cho chor chorshanba чо чор чоршанба ср сред среда среду we wed weds wednesday'],
  [['Pa', 'Чт', 'Thu'], 'pa pay paysh payshanba па пай пайшанба чт чет четв четверг th thu thur thurs thursday'],
  [['Ju', 'Пт', 'Fri'], 'ju jum juma жу жум жума пт пят пятн пятница пятницу fr fri friday'],
  [['Sha', 'Сб', 'Sat'], 'sh sha shan shanba ша шан шанба сб суб субб суббота субботу sa sat saturday'],
  [['Ya', 'Вс', 'Sun'], 'ya yak yaksh yakshanba як якш якшанба вс вос воскр воскресенье su sun sunday'],
];
const DAY_INDEX = new Map(WEEKDAYS.flatMap(([, words], i) => words.split(' ').map((w) => [w, i])));
const DAY_CONNECTORS = new Set(['and', 'va', 'ва', 'hamda', 'ҳамда', 'и']);
// Whole-schedule phrases → UI key (compared after lowercasing, ё → е and unifying apostrophes)
const SCHEDULE_PHRASES = {
  sched_daily: ['har kuni', 'ҳар куни', 'хар куни', 'каждый день', 'ежедневно', 'daily', 'every day', 'everyday'],
  sched_weekdays: ['ish kunlari', 'иш кунлари', 'будни', 'по будням', 'в будни', 'weekdays', 'on weekdays'],
  sched_weekends: ['dam olish kunlari', 'дам олиш кунлари', 'выходные', 'по выходным', 'в выходные', 'weekends', 'on weekends'],
  sched_on_request: ["kelishuv bo'yicha", 'kelishilgan holda', 'kelishuv asosida', 'келишув бўйича', 'по договоренности',
    'по запросу', 'по согласованию', 'on request', 'by arrangement', 'by appointment'],
};
const normWord = (s) => s.toLowerCase().replace(/ё/g, 'е');

const D = {
  // shell & navigation
  tagline: ["Ta'lim platformasi", 'Образовательная платформа', 'Learning platform'],
  nav_explore: ['Kurslar', 'Курсы', 'Explore'],
  nav_my_learning: ["O'qishim", 'Моё обучение', 'My learning'],
  nav_teaching: ['Darslarim', 'Преподавание', 'Teaching'],
  nav_admin: ['Admin', 'Админка', 'Admin'],
  nav_profile: ['Profil', 'Профиль', 'Profile'],
  nav_sign_in: ['Kirish', 'Войти', 'Sign in'],
  sign_out: ['Chiqish', 'Выйти', 'Sign out'],
  profile: ['Profil', 'Профиль', 'Profile'],
  enter_fullscreen: ["To'liq ekran", 'Во весь экран', 'Full screen'],
  exit_fullscreen: ["To'liq ekrandan chiqish", 'Выйти из полноэкранного режима', 'Exit full screen'],
  interface_language: ['Interfeys tili', 'Язык интерфейса', 'Interface language'],

  // generic
  close: ['Yopish', 'Закрыть', 'Close'],
  cancel: ['Bekor qilish', 'Отмена', 'Cancel'],
  confirm: ['Tasdiqlash', 'Подтвердить', 'Confirm'],
  are_you_sure: ['Ishonchingiz komilmi?', 'Вы уверены?', 'Are you sure?'],
  save: ['Saqlash', 'Сохранить', 'Save'],
  saved: ['Saqlandi', 'Сохранено', 'Saved'],
  edit: ['Tahrirlash', 'Изменить', 'Edit'],
  delete: ["O'chirish", 'Удалить', 'Delete'],
  deleted: ["O'chirildi", 'Удалено', 'Deleted'],
  remove: ['Chiqarish', 'Убрать', 'Remove'],
  send: ['Yuborish', 'Отправить', 'Send'],
  copy: ['Nusxa', 'Копировать', 'Copy'],
  copied: ['Nusxa olindi', 'Скопировано', 'Copied'],
  optional: ['ixtiyoriy', 'необязательно', 'optional'],
  or: ['yoki', 'или', 'or'],
  all: ['Hammasi', 'Все', 'All'],
  comment: ['Izoh', 'Комментарий', 'Comment'],
  message: ['Yozish', 'Написать', 'Message'],
  hidden: ['Yashirin', 'Скрыт', 'Hidden'],
  published: ['Chop etilgan', 'Опубликован', 'Published'],
  unpublished: ['Chop etilmagan', 'Не опубликован', 'Not published'],
  currency: ["so'm", 'сум', 'UZS'],
  per_month: ['oy', 'месяц', 'month'],
  per_course: ['kurs', 'курс', 'course'],
  per_lesson: ['dars', 'урок', 'lesson'],
  minutes: ['{n} daqiqa', '{n} мин', '{n} min'],
  err_generic: ["Nimadir xato ketdi. Qaytadan urinib ko'ring", 'Что-то пошло не так. Попробуйте ещё раз', 'Something went wrong. Please try again'],
  err_network: ["Internet aloqasi yo'q", 'Нет соединения с интернетом', 'No internet connection'],
  file_too_large: ['Fayl juda katta (maksimum {mb} MB)', 'Файл слишком большой (максимум {mb} МБ)', 'File is too large (max {mb} MB)'],

  // roles & statuses
  role_student: ["O'quvchi", 'Ученик', 'Student'],
  role_tutor: ["O'qituvchi", 'Преподаватель', 'Teacher'],
  role_admin: ['Administrator', 'Администратор', 'Administrator'],
  status_pending: ['Tekshiruvda', 'На проверке', 'Pending review'],
  status_approved: ['Tasdiqlangan', 'Одобрен', 'Approved'],
  status_rejected: ['Rad etilgan', 'Отклонён', 'Rejected'],
  payment_pending: ['Tekshiruvda', 'На проверке', 'Pending'],
  payment_approved: ['Tasdiqlangan', 'Подтверждён', 'Approved'],
  payment_rejected: ['Rad etilgan', 'Отклонён', 'Rejected'],

  // explore
  hero_title: ["O'qituvchingizni toping va kichik guruhlarda o'rganing", 'Найдите своего преподавателя и учитесь в мини-группах', 'Find your teacher. Learn in small groups.'],
  hero_title_a: ["O'qituvchingizni toping.", 'Найдите своего преподавателя.', 'Find your teacher.'],
  hero_title_b: ["Kichik guruhlarda o'rganing.", 'Учитесь в мини-группах.', 'Learn in small groups.'],
  hero_text: [
    "Til kurslari va boshqa fanlar bo'yicha onlayn darslar. O'qituvchilar reytingi — haqiqiy o'quvchilar baholari asosida.",
    'Онлайн-занятия по языкам и другим предметам. Рейтинг преподавателей — по оценкам реальных учеников.',
    'Online classes in languages and other subjects. Teacher ratings come from real students after every lesson.',
  ],
  hero_point_1: ["5 kishigacha guruhlar", 'Группы до 5 человек', 'Groups of up to 5'],
  hero_point_2: ['Zoom / Google Meet orqali', 'Через Zoom / Google Meet', 'Live on Zoom / Google Meet'],
  hero_point_3: ['Har darsdan keyin baho', 'Оценка после каждого урока', 'Rated after every lesson'],
  search_placeholder: ["Kurs, kurs kodi, fan yoki o'qituvchi…", 'Курс, код курса, предмет или преподаватель…', 'Class, course code, subject or teacher…'],
  course_code: ['Kurs kodi', 'Код курса', 'Course code'],
  poster: ['Afisha (kurs rasmi)', 'Афиша (картинка курса)', 'Poster (course picture)'],
  upload_poster: ['Afisha rasmini yuklang', 'Загрузите изображение афиши', 'Upload a poster image'],
  change_poster: ['Boshqa rasm tanlash', 'Выбрать другое изображение', 'Choose another image'],
  remove_poster: ["Afishani o'chirish (rangli fon qaytadi)", 'Удалить афишу (вернётся цветной фон)', 'Remove the poster (back to the colored cover)'],
  poster_hint: ['JPG, PNG yoki WEBP, {mb} MB gacha. Tavsiya: gorizontal, 1280×720. Katalog kartasida va kurs sahifasida ko\'rinadi.', 'JPG, PNG или WEBP, до {mb} МБ. Лучше горизонтальное, 1280×720. Видна в каталоге и на странице курса.', 'JPG, PNG or WEBP, up to {mb} MB. Landscape works best, e.g. 1280×720. Shown in the catalog and on the class page.'],
  poster_type_hint: ['Afisha uchun JPG, PNG yoki WEBP rasm tanlang', 'Для афиши выберите изображение JPG, PNG или WEBP', 'Choose a JPG, PNG or WEBP image for the poster'],
  class_saved_poster_failed: ['Kurs saqlandi, lekin afisha yuklanmadi:', 'Курс сохранён, но афиша не загрузилась:', 'The class was saved, but the poster upload failed:'],
  course_code_placeholder: ['Masalan: ENG-101', 'Например: ENG-101', 'e.g. ENG-101'],
  course_code_hint: ["Bo'sh qoldirsangiz, avtomatik yaratiladi (masalan, EN-101). O'quvchilar kursni shu kod bo'yicha qidira oladi.", 'Оставьте пустым — код создастся автоматически (например, EN-101). Ученики могут искать курс по этому коду.', 'Leave empty to generate one automatically (e.g. EN-101). Students can search for the class by this code.'],
  course_code_hint_edit: ["Lotin harflari, raqamlar va «-», 2–20 belgi. Kod noyob bo'lishi kerak.", 'Латинские буквы, цифры и «-», 2–20 символов. Код должен быть уникальным.', 'Latin letters, digits and "-", 2–20 characters. Must be unique.'],
  cat_all: ['Hammasi', 'Все', 'All'],
  cat_language: ['Tillar', 'Языки', 'Languages'],
  cat_other: ['Boshqa fanlar', 'Другие предметы', 'Other subjects'],
  classes: ['Kurslar', 'Курсы', 'Classes'],
  classes_found: ['{n} ta kurs', 'Найдено курсов: {n}', '{n} classes'],
  filters: ['Filtrlar', 'Фильтры', 'Filters'],
  filter_languages: ['Tillar', 'Языки', 'Languages'],
  filter_other_subjects: ['Boshqa fanlar', 'Другие предметы', 'Other subjects'],
  filter_price: ['Narx', 'Цена', 'Price'],
  filter_rating: ["O'qituvchi reytingi", 'Рейтинг преподавателя', 'Teacher rating'],
  price_from: ['dan', 'от', 'from'],
  price_to: ['gacha', 'до', 'to'],
  any_rating: ['Har qanday', 'Любой', 'Any'],
  rating_from: ['{n} va yuqori', '{n} и выше', '{n} & up'],
  only_free_seats: ["Faqat bo'sh o'rinlar bor", 'Только со свободными местами', 'Only classes with free seats'],
  clear_filters: ['Filtrlarni tozalash', 'Сбросить фильтры', 'Clear filters'],
  show_results: ["Natijalar: {n}", 'Показать: {n}', 'Show {n} results'],
  sort_by: ['Saralash', 'Сортировка', 'Sort by'],
  sort_rating: ['Reyting', 'По рейтингу', 'Top rated'],
  sort_price_asc: ['Arzonroq', 'Сначала дешевле', 'Price: low to high'],
  sort_price_desc: ['Qimmatroq', 'Сначала дороже', 'Price: high to low'],
  sort_newest: ['Yangi', 'Новые', 'Newest'],
  no_classes_title: ['Kurs topilmadi', 'Курсы не найдены', 'No classes found'],
  no_classes_text: ["Filtrlarni o'zgartirib ko'ring", 'Попробуйте изменить фильтры', 'Try changing the filters'],
  new_teacher: ["Yangi o'qituvchi", 'Новый преподаватель', 'New teacher'],
  seats_left: ["Bo'sh o'rin: {n}", 'Свободно мест: {n}', 'Seats left: {n}'],
  class_full: ["Joy yo'q", 'Мест нет', 'Class is full'],
  group_size: ['{n}/{max} kishi', '{n}/{max} чел.', '{n}/{max} students'],

  // class page
  schedule: ['Jadval', 'Расписание', 'Schedule'],
  sched_daily: ['Har kuni', 'Каждый день', 'Every day'],
  sched_weekdays: ['Ish kunlari', 'По будням', 'Weekdays'],
  sched_weekends: ['Dam olish kunlari', 'По выходным', 'Weekends'],
  sched_on_request: ["Kelishuv bo'yicha", 'По договорённости', 'On request'],
  price: ['Narx', 'Цена', 'Price'],
  group_size_label: ['Guruh', 'Группа', 'Group'],
  format: ['Format', 'Формат', 'Format'],
  format_online: ['Onlayn', 'Онлайн', 'Online'],
  about_class: ['Kurs haqida', 'О курсе', 'About this class'],
  your_teacher: ["O'qituvchi", 'Преподаватель', 'Your teacher'],
  view_profile: ["Profilni ko'rish", 'Смотреть профиль', 'View profile'],
  student_reviews: ["O'quvchilar fikrlari", 'Отзывы учеников', 'Student reviews'],
  no_reviews: ["Hali baholar yo'q", 'Пока нет оценок', 'No ratings yet'],
  ratings_count: ['{n} ta baho', 'Оценок: {n}', '{n} ratings'],
  rating: ['Baho', 'Оценка', 'Rating'],
  sign_in_to_enroll: ["Yozilish uchun kiring", 'Войдите, чтобы записаться', 'Sign in to enroll'],
  only_students_enroll: ["Kurslarga faqat o'quvchilar yozila oladi", 'Записаться на курс могут только ученики', 'Only students can enroll in classes'],
  you_are_enrolled: ['Siz yozilgansiz', 'Вы записаны', "You're enrolled"],
  payment_under_review: ["To'lov tekshirilmoqda", 'Оплата на проверке', 'Payment under review'],
  enroll_now: ['Yozilish', 'Записаться', 'Enroll'],
  how_enroll_works: ['Qanday yoziladi', 'Как записаться', 'How enrollment works'],
  enroll_step_1: ["Kurs narxini kartaga o'tkazing", 'Переведите оплату на карту', 'Transfer the payment to the card'],
  enroll_step_2: ["To'lov chekini yuklang", 'Загрузите чек об оплате', 'Upload the payment receipt'],
  enroll_step_3: ["Administrator tasdiqlaydi — darslar havolalari kabinetingizda paydo bo'ladi", 'Администратор подтвердит — ссылки на уроки появятся в кабинете', 'The admin confirms it and lesson links appear in your dashboard'],
  teacher_classes: ["O'qituvchining kurslari", 'Курсы преподавателя', 'Classes by this teacher'],
  no_open_classes: ["Hozircha ochiq kurslar yo'q", 'Пока нет открытых курсов', 'No open classes right now'],

  // enroll sheet
  enroll_title: ['Kursga yozilish', 'Запись на курс', 'Enroll in class'],
  enroll_pay_text: ["{amount} miqdorini quyidagi kartaga Click, Payme yoki bank ilovasi orqali o'tkazing va chek skrinshotini yuklang.", 'Переведите {amount} на карту ниже через Click, Payme или приложение банка и загрузите скриншот чека.', 'Transfer {amount} to the card below with Click, Payme or your banking app, then upload a screenshot of the receipt.'],
  card_number: ['Karta raqami', 'Номер карты', 'Card number'],
  card_not_configured: ["To'lov rekvizitlari uchun administratorga yozing {contact}", 'Реквизиты для оплаты уточните у администратора {contact}', 'Ask the administrator for payment details {contact}'],
  upload_receipt: ['Chekni yuklang', 'Загрузите чек', 'Upload the receipt'],
  upload_receipt_hint: ['JPG, PNG, WEBP yoki PDF, {mb} MB gacha', 'JPG, PNG, WEBP или PDF, до {mb} МБ', 'JPG, PNG, WEBP or PDF, up to {mb} MB'],
  send_for_review: ['Tekshiruvga yuborish', 'Отправить на проверку', 'Send for review'],
  enroll_after_text: ["Tasdiqlangach, Telegram orqali xabar olasiz", 'После подтверждения вы получите сообщение в Telegram', "You'll get a Telegram message once it's confirmed"],
  receipt_sent: ['Chek yuborildi! Administrator tez orada tekshiradi', 'Чек отправлен! Администратор скоро проверит его', 'Receipt sent! The admin will review it shortly'],

  // auth
  login_title: ['TOLK ga kirish', 'Вход в TOLK', 'Sign in to TOLK'],
  login_text: ["Telegram hisobingiz orqali kiring — parol kerak emas", 'Войдите через свой аккаунт Telegram — пароль не нужен', 'Sign in with your Telegram account — no password needed'],
  continue_with_telegram: ['Telegram orqali davom etish', 'Продолжить через Telegram', 'Continue with Telegram'],
  open_in_telegram: ['Telegram ilovasida ochish', 'Открыть в приложении Telegram', 'Open in the Telegram app'],
  tg_login_unavailable: ["Telegram orqali kirish hali sozlanmagan. TOLK ni Telegram bot orqali oching", 'Вход через Telegram ещё не настроен. Откройте TOLK через Telegram-бота', 'Telegram sign-in is not configured yet. Open TOLK from the Telegram bot'],
  demo_accounts: ['Demo hisoblar', 'Демо-аккаунты', 'Demo accounts'],
  demo_accounts_text: ["Platformani sinab ko'rish uchun bir bosishda kiring", 'Войдите в один клик, чтобы посмотреть платформу', 'Sign in with one click to try the platform'],

  // onboarding
  welcome_title: ['Xush kelibsiz, {name}!', 'Добро пожаловать, {name}!', 'Welcome, {name}!'],
  welcome_text: ["TOLK dan qanday foydalanmoqchisiz?", 'Как вы будете пользоваться TOLK?', 'How will you use TOLK?'],
  i_am_student: ["Men o'quvchiman", 'Я ученик', "I'm a student"],
  i_am_student_text: ["Kurs topib, o'qishni boshlayman", 'Найти курс и начать учиться', 'Find a class and start learning'],
  i_am_teacher: ["Men o'qituvchiman", 'Я преподаватель', "I'm a teacher"],
  i_am_teacher_text: ["Guruhlarga dars beraman", 'Вести занятия в группах', 'Teach classes in small groups'],
  full_name: ['Ism va familiya', 'Имя и фамилия', 'Full name'],
  phone: ['Telefon', 'Телефон', 'Phone'],
  subjects_you_teach: ['Qaysi fanlardan dars berasiz', 'Какие предметы вы преподаёте', 'Subjects you teach'],
  subjects_placeholder: ['Masalan: Ingliz tili, IELTS', 'Например: английский, IELTS', 'e.g. English, IELTS'],
  about_you: ["O'zingiz haqingizda", 'О себе', 'About you'],
  bio_placeholder: ["Tajribangiz, sertifikatlaringiz, dars uslubingiz…", 'Опыт, сертификаты, ваш подход к урокам…', 'Experience, certificates, how you teach…'],
  bio_hint: ["Bu matn profilingizda o'quvchilarga ko'rinadi (kamida 20 belgi)", 'Этот текст увидят ученики в вашем профиле (минимум 20 символов)', 'Students will see this on your profile (at least 20 characters)'],
  tutor_review_note: ["Administrator sertifikatlaringizni tekshiradi, arizani tasdiqlaydi va sizni guruhlarga biriktiradi. Hujjatlarni faqat administratorlar ko'radi.", 'Администратор проверит ваши сертификаты, одобрит заявку и назначит вам группы. Документы видят только администраторы.', 'An administrator checks your certificates, approves your application and assigns classes to you. Only administrators can see your documents.'],
  certificates: ['Sertifikatlar va diplomlar', 'Сертификаты и дипломы', 'Certificates & diplomas'],
  upload_certificates: ['Sertifikatlarni yuklang', 'Загрузите сертификаты', 'Upload your certificates'],
  certificates_hint: ["Fan bo'yicha diplom, IELTS / TOPIK / CEFR, o'qituvchilik sertifikati. faqat JPG yoki PNG rasm (PDF emas), {n} tagacha, har biri {mb} MB gacha", 'Диплом по предмету, IELTS / TOPIK / CEFR, сертификат преподавателя. Только изображения JPG или PNG (не PDF), до {n} файлов, каждый до {mb} МБ', 'Subject diploma, IELTS / TOPIK / CEFR, teaching certificate. JPG or PNG pictures only (no PDF), up to {n} files, {mb} MB each'],
  certificates_required_ui: ['Kamida bitta sertifikat yoki diplom yuklang', 'Загрузите хотя бы один сертификат или диплом', 'Upload at least one certificate or diploma'],
  certs_images_only: ["«{name}»: faqat JPG yoki PNG rasm. PDF bo'lsa, skrinshot yoki rasmini yuklang", '«{name}»: только изображения JPG или PNG. Если у вас PDF, загрузите скриншот или фото', '“{name}”: JPG or PNG pictures only. If it is a PDF, upload a screenshot or photo of it'],
  certs_not_image: ['JPG yoki PNG emas', 'не JPG и не PNG', 'not a JPG or PNG'],
  too_many_certs: ['Bir martada {n} tagacha fayl yuklash mumkin', 'Можно загрузить до {n} файлов за раз', 'You can upload up to {n} files at a time'],
  my_certificates: ['Mening sertifikatlarim', 'Мои сертификаты', 'My certificates'],
  no_documents: ["Hujjatlar yuklanmagan", 'Документы не загружены', 'No documents uploaded'],
  upload_more_docs: ["Hujjat qo'shish", 'Добавить документы', 'Add documents'],
  reapply_with_docs: ['Yangi hujjatlar bilan qayta ariza berish', 'Подать заявку снова с новыми документами', 'Re-apply with new documents'],
  docs_uploaded: ['Hujjatlar yuklandi', 'Документы загружены', 'Documents uploaded'],
  reapplied: ['Ariza qayta yuborildi — administrator tekshiradi', 'Заявка отправлена повторно — администратор проверит её', 'Application re-sent — an administrator will review it'],
  rejection_reason: ['Sabab', 'Причина', 'Reason'],
  approve_needs_docs: ["Tasdiqlash uchun o'qituvchi kamida bitta sertifikat yuklashi kerak", 'Для одобрения преподаватель должен загрузить хотя бы один сертификат', 'The teacher must upload at least one certificate before approval'],
  reject_teacher: ['Arizani rad etish', 'Отклонить заявку', 'Decline application'],
  reason_for_teacher: ["O'qituvchiga sabab (Telegram orqali yuboriladi)", 'Причина для преподавателя (придёт в Telegram)', 'Reason for the teacher (sent via Telegram)'],
  reject_teacher_placeholder: ["Masalan: sertifikat o'qilmaydi, iltimos aniqroq nusxasini yuklang", 'Например: сертификат нечитаемый, загрузите более чёткую копию', 'e.g. The certificate is unreadable, please upload a clearer copy'],
  view: ["Ko'rish", 'Открыть', 'View'],
  tutor_fields_required: ["Fanlar va o'zingiz haqingizda yozing (kamida 20 belgi)", 'Укажите предметы и расскажите о себе (минимум 20 символов)', 'Add your subjects and a short bio (at least 20 characters)'],
  finish_sign_up: ["Ro'yxatdan o'tishni yakunlash", 'Завершить регистрацию', 'Finish sign-up'],
  tutor_application_sent: ['Ariza yuborildi!', 'Заявка отправлена!', 'Application sent!'],
  become_teacher: ["O'qituvchi bo'lish", 'Стать преподавателем', 'Become a teacher'],
  become_teacher_title: ["TOLK'da dars bering", 'Преподавайте на TOLK', 'Teach on TOLK'],
  become_teacher_text: ["Ariza yuboring: fanlar, o'zingiz haqingizda va sertifikatlar. Administrator tasdiqlagach, «Darslarim» bo'limi ochiladi. O'quvchi sifatidagi kurslaringiz saqlanib qoladi.", 'Отправьте заявку: предметы, пара слов о себе и сертификаты. После одобрения администратором откроется раздел «Преподавание». Ваши курсы как ученика сохранятся.', 'Send an application: subjects, a few words about you and your certificates. Once an admin approves it, the Teaching section opens. Your classes as a student stay.'],
  send_application: ['Arizani yuborish', 'Отправить заявку', 'Send application'],
  you_teach_this_class: ['Bu kursda siz dars berasiz', 'Вы ведёте этот курс', 'You teach this class'],
  also_studies: ["o'qiydi ham", 'тоже учится', 'also studies'],
  remove_teacher: ["O'qituvchilikdan chiqarish", 'Убрать роль преподавателя', 'Remove teacher access'],
  remove_teacher_confirm: ["Foydalanuvchi oddiy o'quvchiga aylanadi: «Darslarim» bo'limi yopiladi, o'quvchi sifatidagi kurslari saqlanadi. Keyinroq qayta ariza bera oladi.", 'Пользователь станет обычным учеником: раздел «Преподавание» закроется, его курсы как ученика сохранятся. Позже он сможет снова подать заявку.', 'The user becomes a regular student: the Teaching section closes, their classes as a student stay. They can apply again later.'],
  welcome_aboard: ['Xush kelibsiz!', 'Добро пожаловать!', 'Welcome aboard!'],
  view_public_profile: ["Ommaviy profil", 'Публичный профиль', 'Public profile'],
  edit_profile: ['Profilni tahrirlash', 'Редактировать профиль', 'Edit profile'],
  support_text: ["Savollar bo'lsa, yozing: {contact}", 'Есть вопросы? Пишите: {contact}', 'Questions? Contact {contact}'],
  // profile: preset avatars, name and settings rows
  change_avatar: ["Avatarni o'zgartirish", 'Сменить аватар', 'Change avatar'],
  choose_avatar: ['Avatar tanlang', 'Выберите аватар', 'Choose your avatar'],
  choose_avatar_text: ["O'qituvchi va guruhdoshlaringiz uni ismingiz yonida ko'radi.", 'Преподаватели и одногруппники видят его рядом с вашим именем.', 'Teachers and classmates see it next to your name.'],
  pick_avatar: ['Avataringizni tanlang', 'Выберите свой аватар', 'Pick your avatar'],
  pick_avatar_hint: ["Keyin profilda istalgan vaqt o'zgartirishingiz mumkin.", 'Его можно сменить в профиле в любое время.', 'You can change it any time in your profile.'],
  edit_name: ["Ismni o'zgartirish", 'Изменить имя', 'Edit name'],
  your_name: ['Ismingiz', 'Ваше имя', 'Your name'],
  name_hint: ["To'lovingizni topish oson bo'lishi uchun haqiqiy ism va familiyangizni yozing.", 'Укажите настоящие имя и фамилию, чтобы преподаватель мог найти вашу оплату.', 'Use your real first and last name, so your teacher can match you to your payment.'],
  account_section: ['Hisob', 'Аккаунт', 'Account'],
  teacher_profile: ["O'qituvchi profili", 'Профиль преподавателя', 'Teacher profile'],
  not_set: ["Ko'rsatilmagan", 'Не указан', 'Not set'],
  support: ['Yordam', 'Поддержка', 'Support'],
  apply: ['Ariza berish', 'Подать заявку', 'Apply'],
  teach_card_text: ["Kurslaringiz saqlanadi, o'z guruhlaringizni ochasiz.", 'Ваши курсы останутся, а вы откроете свои группы.', 'Keep your classes and open your own.'],
  avatar_1: ['Kitobli yigit', 'Парень с книгой', 'Boy with a book'],
  avatar_2: ['Shapkali yigit', 'Парень в шапке', 'Boy in a beanie'],
  avatar_3: ["O'ylanayotgan yigit", 'Задумчивый парень', 'Thinking boy'],
  avatar_4: ['Quloqchinli yigit', 'Парень в наушниках', 'Boy with headphones'],
  avatar_5: ['Jiletli yigit', 'Парень в жилетке', 'Boy in a sweater vest'],
  avatar_6: ['Kitobli qiz', 'Девушка с книгой', 'Girl with a book'],
  avatar_7: ['Beretli qiz', 'Девушка в берете', 'Girl in a beret'],
  avatar_8: ["Ro'molli qiz", 'Девушка в платке', 'Girl in a headscarf'],
  avatar_9: ['Sariq kostyumli qiz', 'Девушка в жёлтом пиджаке', 'Girl in a yellow blazer'],
  avatar_10: ['Bantikli qiz', 'Девушка с бантом', 'Girl with a bow'],

  // student dashboard
  streak_title: ['Seriya', 'Серия', 'Streak'],
  streak_days: ['{n} kunlik seriya', 'Серия: {n} дн.', '{n}-day streak'],
  streak_zero_title: ['Seriyani boshlang', 'Начните серию', 'Start your streak'],
  streak_keep_today: ["Bugun {time} da «{title}» darsiga qatnashing va seriyani davom ettiring", 'Придите сегодня в {time} на «{title}», чтобы продолжить серию', "Join today's {title} at {time} to keep it going"],
  streak_next: ['Keyingi dars: {when}', 'Следующий урок: {when}', 'Next lesson: {when}'],
  streak_attend_to_start: ["Har bir darsga qatnashing va seriya o'sib boradi", 'Посещайте каждый урок, и серия будет расти', 'Attend every lesson and watch it grow'],
  streak_in_a_row: ["kun ketma-ket, dars qoldirmasdan", 'дн. подряд без пропусков', 'days in a row without missing a class'],
  streak_best: ['Rekord: {n} kun', 'Рекорд: {n} дн.', 'Best: {n} days'],
  streak_recent: ['Oxirgi dars kunlari', 'Последние дни с уроками', 'Recent class days'],
  streak_none_yet: ["Hali yakunlangan dars yo'q", 'Пока нет завершённых уроков', 'No completed lessons yet'],
  streak_rule_attend: ["Qatnashgan har bir dars kuni seriyaga 1 qo'shadi.", 'Каждый день с посещённым уроком добавляет 1.', 'Every class day you attend adds 1 to your streak.'],
  streak_rule_rest: ['Darssiz kunlar seriyani uzmaydi, dam olish kunlari xavfsiz.', 'Дни без уроков не прерывают серию, выходные не страшны.', 'Days without classes never break it, so weekends are safe.'],
  streak_rule_miss: ["Darsni qoldirsangiz, seriya 0 dan boshlanadi. Bekor qilingan darslar hisobga olinmaydi.", 'Пропуск урока обнуляет серию. Отменённые уроки не считаются.', "Missing a lesson starts it again from 0. Cancelled lessons don't count."],
  streak_rule_update: ["Seriya o'qituvchi darsni yakunlab, davomatni belgilaganda yangilanadi.", 'Серия обновляется, когда преподаватель завершает урок и отмечает посещаемость.', 'It updates when your teacher completes the lesson and marks attendance.'],
  streak_milestone: ['{n} kun', '{n} дн.', '{n} days'],
  calendar: ['Kalendar', 'Календарь', 'Calendar'],
  prev_month: ['Oldingi oy', 'Предыдущий месяц', 'Previous month'],
  next_month: ['Keyingi oy', 'Следующий месяц', 'Next month'],
  cal_today: ['Bugun', 'Сегодня', 'Today'],
  cal_has_lessons: ['darslar bor', 'есть уроки', 'has lessons'],
  cal_usual_day: ['Odatiy dars kuni, hali rejalashtirilmagan', 'Обычный день занятий, урок ещё не назначен', 'Usual class day, not scheduled yet'],
  cal_attended: ['Qatnashildi', 'Посещено', 'Attended'],
  cal_missed: ['Qoldirildi', 'Пропущено', 'Missed'],
  cal_waiting: ["O'qituvchi yakunlashini kutmoqda", 'Ждёт завершения преподавателем', 'Waiting for the teacher to complete it'],
  cal_no_lessons: ["Bu kuni dars yo'q", 'В этот день уроков нет', 'No lessons this day'],
  cal_next: ['Keyingi: {title} · {when}', 'Далее: {title} · {when}', 'Next: {title} · {when}'],
  hi_name: ['Salom, {name}!', 'Привет, {name}!', 'Hi, {name}!'],
  my_learning_subtitle: ['Darslaringiz, guruhlaringiz va natijalaringiz', 'Ваши уроки, группы и прогресс', 'Your lessons, classes and progress'],
  explore_classes: ["Kurslarni ko'rish", 'Смотреть курсы', 'Explore classes'],
  no_classes_yet: ["Siz hali hech qaysi kursga yozilmagansiz", 'Вы пока не записаны ни на один курс', "You haven't enrolled in a class yet"],
  no_classes_yet_text: ["Narx, fan va o'qituvchi reytingi bo'yicha kurs tanlang", 'Выберите курс по цене, предмету и рейтингу преподавателя', 'Pick a class by price, subject and teacher rating'],
  rate_lessons: ['Darslarni baholang', 'Оцените уроки', 'Rate your lessons'],
  how_was_lesson: ['Dars qanday o\'tdi?', 'Как прошёл урок?', 'How was the lesson?'],
  rating_comment_placeholder: ["Izoh (ixtiyoriy) — o'qituvchiga va boshqa o'quvchilarga yordam beradi", 'Комментарий (необязательно) — поможет преподавателю и другим ученикам', 'Comment (optional) — helps the teacher and other students'],
  send_rating: ['Bahoni yuborish', 'Отправить оценку', 'Send rating'],
  pick_stars: ['Yulduzchalarni tanlang', 'Выберите количество звёзд', 'Pick the number of stars'],
  thanks_for_rating: ['Rahmat! Bahoingiz qabul qilindi', 'Спасибо! Оценка сохранена', 'Thanks! Your rating was saved'],
  upcoming_lessons: ['Yaqin darslar', 'Ближайшие уроки', 'Upcoming lessons'],
  no_upcoming: ["Rejalashtirilgan darslar yo'q", 'Нет запланированных уроков', 'No lessons scheduled'],
  no_upcoming_text: ["O'qituvchi darsni belgilashi bilan havola shu yerda paydo bo'ladi", 'Как только преподаватель назначит урок, здесь появится ссылка', 'As soon as the teacher schedules a lesson, the link appears here'],
  join_lesson: ['Darsga kirish', 'Войти на урок', 'Join lesson'],
  live_now: ['Hozir efirda', 'Идёт сейчас', 'Live now'],
  access_closed: ['Kirish yopiq', 'Доступ закрыт', 'Access closed'],
  my_classes: ['Mening kurslarim', 'Мои курсы', 'My classes'],
  homework_strikes: ['Uy vazifasi ogohlantirishlari', 'Страйки за домашние задания', 'Homework strikes'],
  strikes_warning: ["Sizda {n}/3 ogohlantirish bor. 3 ta bo'lsa, guruhga kirish yopiladi", 'У вас {n}/3 страйка. При 3 страйках доступ к группе закрывается', 'You have {n}/3 strikes. At 3 strikes, access to the class is closed'],
  access_revoked_text: ["3 ta bajarilmagan uy vazifasi sababli kirish yopildi. Administratorga yozing {contact}", 'Доступ закрыт из-за 3 невыполненных домашних заданий. Напишите администратору {contact}', 'Access is closed because of 3 missed homework assignments. Contact the administrator {contact}'],
  submit_homework: ['Uy vazifasini yuborish', 'Сдать домашнее задание', 'Submit homework'],
  homework_link: ['Vazifa havolasi (Google Drive, video, audio)', 'Ссылка на задание (Google Drive, видео, аудио)', 'Link to your work (Google Drive, video, audio)'],
  homework_sent: ['Uy vazifasi yuborildi', 'Домашнее задание отправлено', 'Homework submitted'],
  homework: ['Uy vazifalari', 'Домашние задания', 'Homework'],
  class_page: ['Kurs sahifasi', 'Страница курса', 'Class page'],
  payments: ["To'lovlar", 'Платежи', 'Payments'],
  payment_pending_hint: ['Administrator chekni tekshirmoqda', 'Администратор проверяет чек', 'The admin is checking your receipt'],
  past_lessons: ["O'tgan darslar", 'Прошедшие уроки', 'Past lessons'],
  absent: ['Kelmadi', 'Отсутствовал', 'Absent'],
  present: ['Keldi', 'Был', 'Present'],
  lesson: ['Dars', 'Урок', 'Lesson'],

  // teacher dashboard
  teaching: ['Darslarim', 'Преподавание', 'Teaching'],
  teaching_subtitle: ["Darslarni rejalashtiring, davomatni belgilang va baholarni ko'ring", 'Планируйте уроки, отмечайте посещаемость и смотрите оценки', 'Schedule lessons, mark attendance and see your ratings'],
  application_pending: ['Arizangiz tekshirilmoqda', 'Ваша заявка на рассмотрении', 'Your application is under review'],
  application_pending_text: ["Administrator profilingizni tasdiqlagach, sizga guruhlar biriktiriladi. Telegram orqali xabar olasiz.", 'После одобрения администратор назначит вам группы. Вы получите сообщение в Telegram.', "Once approved, the admin will assign classes to you. You'll get a Telegram message."],
  application_rejected: ['Ariza rad etildi', 'Заявка отклонена', 'Application declined'],
  application_rejected_text: ["Batafsil ma'lumot uchun administratorga yozing {contact}", 'Подробности уточните у администратора {contact}', 'Contact the administrator for details {contact}'],
  lessons_to_complete: ["{n} ta o'tgan darsni yakunlang — davomat va uy vazifasini belgilang", 'Завершите прошедшие уроки ({n}) — отметьте посещаемость и ДЗ', 'Complete {n} past lesson(s) — mark attendance and homework'],
  new_link_rule: ["Har bir dars uchun yangi Zoom yoki Google Meet havolasini yarating. O'quvchilar havolani kabinetida ko'radi va Telegram orqali xabar oladi.", 'Для каждого урока создавайте новую ссылку Zoom или Google Meet. Ученики увидят её в кабинете и получат уведомление в Telegram.', 'Create a new Zoom or Google Meet link for every lesson. Students see it in their dashboard and get a Telegram notification.'],
  no_groups_assigned: ["Sizga hali guruh biriktirilmagan", 'Вам пока не назначены группы', 'No classes assigned yet'],
  no_groups_assigned_text: ['Administrator sizni guruhga biriktirgach, u shu yerda paydo bo\'ladi', 'Когда администратор назначит группу, она появится здесь', 'When the admin assigns a class to you, it will appear here'],
  needs_completion: ['Yakunlash kerak', 'Нужно завершить', 'Needs to be completed'],
  complete_lesson: ['Darsni yakunlash', 'Завершить урок', 'Complete lesson'],
  start: ['Boshlash', 'Начать', 'Start'],
  cancel_lesson: ['Darsni bekor qilish', 'Отменить урок', 'Cancel lesson'],
  cancel_lesson_confirm: ["O'quvchilarga dars bekor qilingani haqida xabar yuboriladi", 'Ученики получат уведомление об отмене урока', 'Students will be notified that the lesson is cancelled'],
  lesson_cancelled: ['Dars bekor qilindi', 'Урок отменён', 'Lesson cancelled'],
  no_next_lesson: ['Keyingi dars belgilanmagan', 'Следующий урок не назначен', 'No next lesson scheduled'],
  no_next_lesson_text: ["Vaqtni tanlang va yangi uchrashuv havolasini qo'shing", 'Выберите время и добавьте новую ссылку на встречу', 'Pick a time and add a new meeting link'],
  schedule_lesson: ['Dars belgilash', 'Назначить урок', 'Schedule lesson'],
  edit_lesson: ['Darsni tahrirlash', 'Изменить урок', 'Edit lesson'],
  recent_lessons: ["So'nggi darslar", 'Последние уроки', 'Recent lessons'],
  no_ratings_yet: ["Baho yo'q", 'Нет оценок', 'No ratings'],
  date_time: ['Sana va vaqt', 'Дата и время', 'Date & time'],
  duration: ['Davomiyligi', 'Длительность', 'Duration'],
  topic: ['Mavzu', 'Тема', 'Topic'],
  topic_placeholder: ['Masalan: Sayohat haqida suhbat', 'Например: разговор о путешествиях', 'e.g. Talking about travel'],
  meeting_link: ['Uchrashuv havolasi (Zoom / Google Meet)', 'Ссылка на встречу (Zoom / Google Meet)', 'Meeting link (Zoom / Google Meet)'],
  meeting_link_hint: ['Har bir dars uchun yangi havola kerak', 'Для каждого урока нужна новая ссылка', 'Each lesson needs a new link'],
  previous_link: ['Oldingi havola', 'Предыдущая ссылка', 'Previous link'],
  create_meeting_in: ['Uchrashuv yaratish:', 'Создать встречу:', 'Create a meeting:'],
  schedule_and_notify: ["Belgilash va o'quvchilarga xabar berish", 'Назначить и уведомить учеников', 'Schedule & notify students'],
  lesson_scheduled: ["Dars belgilandi, o'quvchilarga xabar yuborildi", 'Урок назначен, ученики получили уведомление', 'Lesson scheduled and students notified'],
  lesson_updated: ['Dars yangilandi', 'Урок обновлён', 'Lesson updated'],
  latest_homework: ['Oxirgi vazifa', 'Последнее ДЗ', 'Latest homework'],
  hw_done: ['Bajardi', 'Сдал', 'Done'],
  hw_strike: ['Ogohlantirish', 'Страйк', 'Strike'],
  journal_hint: ["«Ogohlantirish» uy vazifasi bajarilmaganini bildiradi. 3 ta ogohlantirishdan keyin o'quvchining kirishi yopiladi.", '«Страйк» — домашнее задание не выполнено. После 3 страйков доступ ученика закрывается.', '"Strike" means the homework was not done. After 3 strikes the student loses access.'],
  save_and_complete: ['Saqlash va yakunlash', 'Сохранить и завершить', 'Save & complete'],
  lesson_completed: ["Dars yakunlandi. O'quvchilardan baho so'raldi", 'Урок завершён. Ученикам предложено его оценить', 'Lesson completed. Students were asked to rate it'],
  lesson_completed_next: ["Dars yakunlandi! Endi keyingi darsni belgilang va yangi havola qo'shing.", 'Урок завершён! Теперь назначьте следующий урок и добавьте новую ссылку.', 'Lesson completed! Now schedule the next lesson with a new link.'],
  no_students_yet: ["Guruhda hali o'quvchilar yo'q", 'В группе пока нет учеников', 'No students in this class yet'],
  no_homework_yet: ["Vazifa yuborilmagan", 'ДЗ не сдавал', 'No homework yet'],
  online_meeting: ['Onlayn uchrashuv', 'Онлайн-встреча', 'Online meeting'],

  // admin
  admin_panel: ['Boshqaruv paneli', 'Панель администратора', 'Admin panel'],
  admin_overview: ['Umumiy', 'Обзор', 'Overview'],
  admin_payments: ["To'lovlar", 'Платежи', 'Payments'],
  admin_classes: ['Kurslar', 'Курсы', 'Classes'],
  admin_teachers: ["O'qituvchilar", 'Преподаватели', 'Teachers'],
  admin_users: ['Foydalanuvchilar', 'Пользователи', 'Users'],
  admin_discipline: ['Intizom', 'Дисциплина', 'Discipline'],
  stat_pending_payments: ["Tekshiriladigan to'lovlar", 'Платежи на проверке', 'Payments to review'],
  stat_students: ["O'quvchilar", 'Ученики', 'Students'],
  stat_teachers: ["O'qituvchilar", 'Преподаватели', 'Teachers'],
  stat_classes: ['Kurslar', 'Курсы', 'Classes'],
  stat_enrollments: ['Yozilishlar', 'Записей на курсы', 'Enrollments'],
  stat_upcoming_lessons: ['Rejadagi darslar', 'Запланировано уроков', 'Upcoming lessons'],
  stat_revenue_month: ['Shu oy daromadi', 'Доход за месяц', 'Revenue this month'],
  stat_revenue_total: ['Jami daromad', 'Доход всего', 'Total revenue'],
  stat_avg_rating: ["O'rtacha baho", 'Средняя оценка', 'Average rating'],
  stat_violations: ['3 ogohlantirish', '3 страйка', 'At 3 strikes'],
  period_day: ['Kun', 'День', 'Day'],
  period_week: ['Hafta', 'Неделя', 'Week'],
  period_month: ['Oy', 'Месяц', 'Month'],
  period_year: ['Yil', 'Год', 'Year'],
  vs_prev_day: ['kechaga nisbatan', 'к вчерашнему дню', 'vs yesterday'],
  vs_prev_week: ["o'tgan haftaga nisbatan", 'к прошлой неделе', 'vs last week'],
  vs_prev_month: ["o'tgan oyga nisbatan", 'к прошлому месяцу', 'vs last month'],
  vs_prev_year: ["o'tgan yilga nisbatan", 'к прошлому году', 'vs last year'],
  no_change: ["o'zgarishsiz", 'без изменений', 'no change'],
  cmp_prev_day: ['Kechagi kun bilan solishtirilgan', 'В сравнении со вчерашним днём', 'Compared with yesterday'],
  cmp_prev_week: ["O'tgan hafta bilan solishtirilgan", 'В сравнении с прошлой неделей', 'Compared with last week'],
  cmp_prev_month: ["O'tgan oy bilan solishtirilgan", 'В сравнении с прошлым месяцем', 'Compared with last month'],
  cmp_prev_year: ["O'tgan yil bilan solishtirilgan", 'В сравнении с прошлым годом', 'Compared with last year'],
  kpi_revenue: ['Daromad', 'Выручка', 'Revenue'],
  kpi_active_users: ['Faol foydalanuvchilar', 'Активные пользователи', 'Active users'],
  kpi_active_users_hint: ['Shu davrda TOLKni ochgan foydalanuvchilar', 'Пользователи, открывавшие TOLK за этот период', 'People who opened TOLK in this period'],
  kpi_new_users: ['Yangi foydalanuvchilar', 'Новые пользователи', 'New users'],
  kpi_enrollments: ['Yangi yozilishlar', 'Новые записи', 'New enrollments'],
  prev_period: ['Oldingi davr', 'Предыдущий период', 'Previous period'],
  next_period: ['Keyingi davr', 'Следующий период', 'Next period'],
  back_to_now: ['Hozirgi davrga qaytish', 'Вернуться к текущему периоду', 'Back to the current period'],
  chart_empty: ["Bu davrlarda hali ma'lumot yo'q", 'За эти периоды данных пока нет', 'Nothing recorded in these periods yet'],
  ov_lessons: ['Darslar jadvali', 'Расписание уроков', 'Lesson calendar'],
  prev_week: ['Oldingi hafta', 'Предыдущая неделя', 'Previous week'],
  next_week: ['Keyingi hafta', 'Следующая неделя', 'Next week'],
  n_lessons: ['{n} ta dars', 'Уроков: {n}', '{n} lessons'],
  no_lessons_day: ["Bu kunda dars yo'q", 'В этот день уроков нет', 'No lessons on this day'],
  lesson_st_scheduled: ['Rejada', 'Запланирован', 'Scheduled'],
  lesson_st_completed: ["O'tkazildi", 'Проведён', 'Completed'],
  lesson_st_cancelled: ['Bekor qilingan', 'Отменён', 'Cancelled'],
  lesson_st_unmarked: ['Yakunlanmagan', 'Не завершён', 'Not completed'],
  seats_filled: ["Band o'rinlar", 'Занято мест', 'Seats filled'],
  seats_detail: ["{taken} / {total} o'rin · {n} ta ochiq kurs", '{taken} из {total} мест · открытых курсов: {n}', '{taken} of {total} seats · {n} open classes'],
  ov_platform: ['Platforma', 'Платформа', 'Platform'],
  n_pending: ['{n} ta kutmoqda', 'ждут: {n}', '{n} pending'],
  recent_payments: ["So'nggi to'lovlar", 'Последние оплаты', 'Recent payments'],
  col_class: ['Kurs', 'Курс', 'Class'],
  col_student: ["O'quvchi", 'Ученик', 'Student'],
  col_amount: ['Summa', 'Сумма', 'Amount'],
  col_status: ['Holat', 'Статус', 'Status'],
  see_all: ['Hammasi', 'Все', 'See all'],
  refresh: ['Yangilash', 'Обновить', 'Refresh'],
  create_class: ['Kurs yaratish', 'Создать курс', 'Create class'],
  edit_class: ['Kursni tahrirlash', 'Редактировать курс', 'Edit class'],
  review_payments: ["To'lovlarni tekshirish", 'Проверить платежи', 'Review payments'],
  teacher_applications: ["O'qituvchi arizalari", 'Заявки преподавателей', 'Teacher applications'],
  view_receipt: ["Chekni ko'rish", 'Посмотреть чек', 'View receipt'],
  receipt: ['Chek', 'Чек', 'Receipt'],
  open_in_browser: ['Brauzerda ochish', 'Открыть в браузере', 'Open in browser'],
  file_not_loaded: ["Fayl ochilmadi. Havola eskirgan bo'lishi mumkin: sahifani yangilang va qayta urinib ko'ring", 'Файл не открылся. Возможно, ссылка устарела: обновите страницу и попробуйте снова', 'The file did not open. The link may have expired: reload the page and try again'],
  class_deleted: ["Kurs o'chirilgan", 'Курс удалён', 'Class deleted'],
  price_changed: ['Hozirgi narx: {price}', 'Текущая цена: {price}', 'Current price: {price}'],
  approve_enroll: ['Tasdiqlash va yozish', 'Подтвердить и зачислить', 'Approve & enroll'],
  approve: ['Tasdiqlash', 'Одобрить', 'Approve'],
  reject: ['Rad etish', 'Отклонить', 'Reject'],
  revoke: ['Bekor qilish', 'Отозвать', 'Revoke'],
  reject_payment: ["To'lovni rad etish", 'Отклонить платёж', 'Reject payment'],
  reason_for_student: ["O'quvchiga sabab", 'Причина для ученика', 'Reason (sent to the student)'],
  reject_reason_placeholder: ["Masalan: summa to'liq emas", 'Например: сумма неполная', 'e.g. The amount is incomplete'],
  payment_approved_toast: ["To'lov tasdiqlandi, o'quvchi guruhga qo'shildi", 'Платёж подтверждён, ученик зачислен', 'Payment approved and student enrolled'],
  payment_rejected_toast: ["To'lov rad etildi", 'Платёж отклонён', 'Payment rejected'],
  no_payments: ["To'lovlar yo'q", 'Платежей нет', 'No payments'],
  classes_total: ['Jami kurslar: {n}', 'Всего курсов: {n}', '{n} classes in total'],
  no_teacher_assigned: ["O'qituvchi biriktirilmagan — kurs katalogda ko'rinmaydi", 'Преподаватель не назначен — курс не виден в каталоге', 'No teacher assigned — the class is hidden from the catalog'],
  next_lesson: ['Keyingi dars', 'Следующий урок', 'Next lesson'],
  no_lesson_scheduled: ['Dars belgilanmagan', 'Урок не назначен', 'No lesson scheduled'],
  students: ["O'quvchilar", 'Ученики', 'Students'],
  no_classes_admin: ["Hali kurslar yo'q", 'Курсов пока нет', 'No classes yet'],
  no_classes_admin_text: ["Birinchi kursni yarating: narx, o'qituvchi va jadvalni belgilang", 'Создайте первый курс: укажите цену, преподавателя и расписание', 'Create the first class: set the price, teacher and schedule'],
  class_title: ['Kurs nomi', 'Название курса', 'Class title'],
  class_title_placeholder: ['Masalan: English Speaking Club', 'Например: English Speaking Club', 'e.g. English Speaking Club'],
  category: ['Yo\'nalish', 'Категория', 'Category'],
  language: ['Til', 'Язык', 'Language'],
  subject: ['Fan', 'Предмет', 'Subject'],
  subjects: ['Fanlar', 'Предметы', 'Subjects'],
  subject_placeholder: ['Masalan: Matematika', 'Например: Математика', 'e.g. Mathematics'],
  subject_required: ['Fanni kiriting', 'Укажите предмет', 'Enter the subject'],
  level: ['Daraja', 'Уровень', 'Level'],
  price_period: ["To'lov davri", 'Период оплаты', 'Billing period'],
  schedule_placeholder: ['Du / Cho / Ju 19:00', 'Пн / Ср / Пт 19:00', 'Mon / Wed / Fri 19:00'],
  max_students: ["O'rinlar soni", 'Количество мест', 'Seats'],
  teacher: ["O'qituvchi", 'Преподаватель', 'Teacher'],
  not_assigned: ['biriktirilmagan', 'не назначен', 'not assigned'],
  no_approved_teachers: ["Tasdiqlangan o'qituvchilar yo'q. Avval «O'qituvchilar» bo'limida arizani tasdiqlang", 'Нет одобренных преподавателей. Сначала одобрите заявку во вкладке «Преподаватели»', 'No approved teachers yet. Approve an application on the Teachers tab first'],
  description: ['Tavsif', 'Описание', 'Description'],
  description_placeholder: ["Kurs kimlar uchun, darslarda nima bo'ladi…", 'Для кого курс, что будет на занятиях…', 'Who the class is for, what happens in lessons…'],
  publish_in_catalog: ["Katalogda ko'rsatish", 'Показывать в каталоге', 'Show in the catalog'],
  class_created: ['Kurs yaratildi', 'Курс создан', 'Class created'],
  delete_class_confirm: ["«{title}» kursi o'chiriladi ({n} o'quvchi). Bu amalni qaytarib bo'lmaydi.", 'Курс «{title}» будет удалён (учеников: {n}). Это действие нельзя отменить.', 'The class "{title}" will be deleted ({n} students). This cannot be undone.'],
  joined: ["qo'shilgan", 'в группе с', 'joined'],
  choose_student: ["O'quvchini tanlang", 'Выберите ученика', 'Choose a student'],
  add_student: ["Qo'shish", 'Добавить', 'Add'],
  add_student_hint: ["Odatda o'quvchilar to'lov tasdiqlanganda avtomatik qo'shiladi", 'Обычно ученики зачисляются автоматически после подтверждения оплаты', 'Students are normally added automatically when their payment is approved'],
  student_added: ["O'quvchi qo'shildi", 'Ученик добавлен', 'Student added'],
  student_removed: ["O'quvchi guruhdan chiqarildi", 'Ученик удалён из группы', 'Student removed from the class'],
  remove_student_confirm: ["O'quvchi guruhdan chiqariladi", 'Ученик будет удалён из группы', 'The student will be removed from the class'],
  classes_count: ['Kurslar: {n}', 'Курсов: {n}', '{n} classes'],
  no_teachers: ["O'qituvchilar yo'q", 'Преподавателей нет', 'No teachers yet'],
  no_teachers_text: ["O'qituvchilar Telegram orqali kirib, «Men o'qituvchiman» ni tanlab ro'yxatdan o'tadi", 'Преподаватели регистрируются сами: входят через Telegram и выбирают «Я преподаватель»', 'Teachers sign up themselves: they sign in with Telegram and choose "I\'m a teacher"'],
  reject_teacher_confirm: ["O'qituvchi katalogdan yashiriladi", 'Преподаватель будет скрыт из каталога', 'The teacher will be hidden from the catalog'],
  search_users: ['Ism, telefon yoki @username', 'Имя, телефон или @username', 'Name, phone or @username'],
  blocked: ['Bloklangan', 'Заблокирован', 'Blocked'],
  block: ['Bloklash', 'Заблокировать', 'Block'],
  unblock: ['Blokdan chiqarish', 'Разблокировать', 'Unblock'],
  block_confirm: ["Foydalanuvchi tizimdan chiqariladi va qayta kira olmaydi", 'Пользователь будет разлогинен и не сможет войти', 'The user will be signed out and cannot sign in again'],
  no_users_found: ['Foydalanuvchi topilmadi', 'Пользователи не найдены', 'No users found'],
  strike_rule_text: ["3 ta bajarilmagan uy vazifasi — guruhga kirish yopiladi. Bu yerda 2 va undan ortiq ogohlantirishli o'quvchilar.", '3 невыполненных ДЗ — доступ к группе закрывается. Здесь ученики с 2 и более страйками.', '3 missed homework assignments close access to the class. Students with 2+ strikes are listed here.'],
  at_risk: ['Xavf ostida', 'Под угрозой', 'At risk'],
  reset_strikes: ['Nolga tushirish', 'Сбросить', 'Reset'],
  remove_from_class: ['Guruhdan chiqarish', 'Исключить', 'Remove from class'],
  no_violations: ["Qoidabuzarliklar yo'q", 'Нарушений нет', 'No violations'],
};

export function getLang() { return current; }

export function setLang(lang) {
  current = ORDER.includes(lang) ? lang : DEFAULT;
  document.documentElement.lang = current;
}

/** Pick the initial language: saved choice → Telegram language → browser language → Uzbek. */
export function detectLang(saved, telegramCode) {
  for (const candidate of [saved, telegramCode, navigator.language]) {
    const code = (candidate || '').slice(0, 2).toLowerCase();
    if (ORDER.includes(code)) return code;
  }
  return DEFAULT;
}

export function t(key, params) {
  const entry = D[key];
  let text = entry ? entry[ORDER.indexOf(current)] ?? entry[2] : key;
  if (params) text = text.replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? ''));
  return text;
}

/**
 * Day names of a free-text schedule ("Mon / Wed / Fri", "Пн, Пт", "Har kuni") in the current UI language.
 * Text containing any word that isn't a day name is returned unchanged, so free-form notes are never mangled.
 */
export function translateDays(text) {
  const s = String(text || '');
  const phrase = normWord(s).replace(/[ʻʼ‘’`]/g, "'").replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, '');
  for (const [key, spellings] of Object.entries(SCHEDULE_PHRASES)) if (spellings.includes(phrase)) return t(key);
  const words = s.match(/\p{L}+/gu) || [];
  if (!words.every((w) => DAY_INDEX.has(normWord(w)) || DAY_CONNECTORS.has(normWord(w)))) return s;
  const lang = ORDER.indexOf(current);
  return s.replace(/\p{L}+/gu, (w) => (DAY_INDEX.has(normWord(w)) ? WEEKDAYS[DAY_INDEX.get(normWord(w))][0][lang] : '/'))
    .replace(/(\p{L})\./gu, '$1') // abbreviation dots ("Mon.")
    .replace(/(\p{L})\s+(?=\p{L})/gu, '$1 / ') // "Mon Wed" lists
    .replace(/\s*[-–—]\s*/g, '–'); // ranges: "Mon-Fri" → "Du–Ju"
}

/** Monday → Sunday short day names in the UI language ("Du", "Пн", "Mon"). */
export function weekdayLabels() {
  const lang = ORDER.indexOf(current);
  return WEEKDAYS.map(([labels]) => labels[lang]);
}

/**
 * Weekdays (0 = Monday … 6 = Sunday) a free-text class schedule names: "Mon / Wed / Fri 19:00" → [0, 2, 4],
 * "Du-Ju" → [0..4], "Har kuni" → all. [] when it names no day or has other words ("on request", notes).
 */
export function scheduleWeekdays(text) {
  const s = String(text || '').replace(/\d{1,2}[:.]\d{2}(\s*[-–—]\s*\d{1,2}[:.]\d{2})?/g, ' ');
  const phrase = normWord(s).replace(/[ʻʼ‘’`]/g, "'").replace(/[\s,.]+/g, ' ').trim();
  const whole = { sched_daily: [0, 1, 2, 3, 4, 5, 6], sched_weekdays: [0, 1, 2, 3, 4], sched_weekends: [5, 6], sched_on_request: [] };
  for (const [key, spellings] of Object.entries(SCHEDULE_PHRASES)) if (spellings.includes(phrase)) return whole[key];
  const tokens = s.match(/\p{L}+|[-–—]/gu) || [];
  const days = new Set();
  for (let i = 0; i < tokens.length; i += 1) {
    const w = normWord(tokens[i]);
    if (DAY_CONNECTORS.has(w)) continue;
    if (/^[-–—]$/.test(w)) {
      const from = DAY_INDEX.get(normWord(tokens[i - 1] || ''));
      const to = DAY_INDEX.get(normWord(tokens[i + 1] || ''));
      if (from === undefined || to === undefined) return [];
      for (let d = from; d !== to; d = (d + 1) % 7) days.add(d);
      continue;
    }
    if (!DAY_INDEX.has(w)) return [];
    days.add(DAY_INDEX.get(w));
  }
  return [...days].sort((a, b) => a - b);
}

export function subjectName(code) {
  const names = LANGUAGE_NAMES[code];
  return names ? names[ORDER.indexOf(current)] : code;
}
