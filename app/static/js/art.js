// Drawn artwork shared by the landing page and the app: round flags (flag emoji don't render on Windows) and small
// scenes for course covers (a landmark per language, a code editor, a chalkboard). Plain SVG strings, no imports, so
// core.js can use them without import cycles. The landmark sky uses the #lpSky gradient defined once in index.html.

export const FLAG_SVGS = {
  uk: `<svg viewBox="15 0 30 30"><rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0 0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0 0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>`,
  fr: `<svg viewBox="0 0 3 3"><rect width="1" height="3" fill="#0055A4"/><rect x="1" width="1" height="3" fill="#fff"/><rect x="2" width="1" height="3" fill="#EF4135"/></svg>`,
  es: `<svg viewBox="0 0 3 3"><rect width="3" height="3" fill="#AA151B"/><rect y=".75" width="3" height="1.5" fill="#F1BF00"/></svg>`,
  de: `<svg viewBox="0 0 3 3"><rect width="3" height="1" fill="#000"/><rect y="1" width="3" height="1" fill="#DD0000"/><rect y="2" width="3" height="1" fill="#FFCE00"/></svg>`,
  ru: `<svg viewBox="0 0 3 3"><rect width="3" height="1" fill="#fff"/><rect y="1" width="3" height="1" fill="#0039A6"/><rect y="2" width="3" height="1" fill="#D52B1E"/></svg>`,
  kr: `<svg viewBox="0 0 36 36"><rect width="36" height="36" fill="#fff"/><g transform="rotate(33.7 18 18)"><path d="M8 18a10 10 0 0 1 20 0z" fill="#CD2E3A"/><path d="M8 18a10 10 0 0 0 20 0z" fill="#0047A0"/><circle cx="13" cy="18" r="5" fill="#CD2E3A"/><circle cx="23" cy="18" r="5" fill="#0047A0"/></g><g fill="#000"><g transform="rotate(-56 7 8)"><rect x="3" y="6" width="8" height="1.3"/><rect x="3" y="8" width="8" height="1.3"/><rect x="3" y="10" width="8" height="1.3"/></g><g transform="rotate(56 29 28)"><rect x="25" y="26" width="8" height="1.3"/><rect x="25" y="28" width="3.4" height="1.3"/><rect x="29.6" y="28" width="3.4" height="1.3"/><rect x="25" y="30" width="8" height="1.3"/></g><g transform="rotate(56 7 28)"><rect x="3" y="26" width="3.4" height="1.3"/><rect x="7.6" y="26" width="3.4" height="1.3"/><rect x="3" y="28" width="8" height="1.3"/><rect x="3" y="30" width="3.4" height="1.3"/><rect x="7.6" y="30" width="3.4" height="1.3"/></g><g transform="rotate(-56 29 8)"><rect x="25" y="6" width="3.4" height="1.3"/><rect x="29.6" y="6" width="3.4" height="1.3"/><rect x="25" y="8" width="3.4" height="1.3"/><rect x="29.6" y="8" width="3.4" height="1.3"/><rect x="25" y="10" width="3.4" height="1.3"/><rect x="29.6" y="10" width="3.4" height="1.3"/></g></g></svg>`,
};

/** Catalog language code -> flag key. */
export const LANG_FLAG = { en: 'uk', ru: 'ru', es: 'es', fr: 'fr', de: 'de', ko: 'kr' };

// Landmark scenes (160 x 100): shared sky, sun, distant skyline and ground; one landmark each in a warm dark tone.
const INK = '#6f4633';
const LIGHT = '#FFE9D2';
const scene = (landmark, accent = '') => `<svg class="scene-svg" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="160" height="100" fill="url(#lpSky)"/>
  <circle cx="126" cy="26" r="13" fill="#FFD3A8" opacity=".9"/>
  <path d="M0 86h12V74h8v6h10V68h9v18h12V77h7v9h70V72h9v8h11V66h8v20h4v14H0z" fill="#EFD9C4"/>
  ${accent}
  <g fill="${INK}">${landmark}</g>
  <rect y="94" width="160" height="6" fill="#E9CDB2"/>
</svg>`;

// Subject scenes on a warm studio wall: a laptop with code, a chalkboard with formulas.
const wall = (inner) => `<svg class="scene-svg" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="160" height="100" fill="#FCE9D8"/><circle cx="28" cy="20" r="34" fill="#FFF4EA"/><circle cx="142" cy="88" r="30" fill="#F9DCC3"/>
  ${inner}
</svg>`;

export const SCENES = {
  en: scene(`<rect x="10" y="72" width="140" height="24"/><rect x="14" y="62" width="7" height="12"/><rect x="34" y="66" width="5" height="8"/><rect x="104" y="66" width="5" height="8"/><rect x="124" y="60" width="8" height="14"/>
    <rect x="70" y="36" width="20" height="60"/><rect x="68" y="30" width="24" height="22"/><path d="M71 30h18l-9-22z"/><rect x="79" y="4" width="2" height="6"/>
    <circle cx="80" cy="41" r="7" fill="${LIGHT}"/><path d="M80 41v-5M80 41l4 2" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <g fill="${LIGHT}"><rect x="76" y="58" width="2" height="6"/><rect x="82" y="58" width="2" height="6"/><rect x="76" y="70" width="2" height="6"/><rect x="82" y="70" width="2" height="6"/></g>`),
  ru: scene(`<rect x="36" y="74" width="88" height="22"/><rect x="50" y="56" width="14" height="20"/><rect x="96" y="56" width="14" height="20"/><rect x="72" y="42" width="16" height="34"/>
    <rect x="40" y="66" width="8" height="10"/><rect x="112" y="66" width="8" height="10"/>
    <path d="M44 66q-6-6 0-12 6 6 0 12z" fill="#2f8f83"/><path d="M116 66q-6-6 0-12 6 6 0 12z" fill="#F47721"/>
    <path d="M50 56q-2-10 7-16 9 6 7 16z" fill="#F47721"/><path d="M96 56q-2-10 7-16 9 6 7 16z" fill="#2f8f83"/><path d="M71 42q-3-13 9-22 12 9 9 22z" fill="#c2410c"/>
    <rect x="79" y="12" width="2" height="9"/><rect x="56" y="34" width="2" height="7"/><rect x="102" y="34" width="2" height="7"/>
    <g fill="${LIGHT}"><path d="M76 96v-9q4-5 8 0v9z"/><rect x="54" y="64" width="6" height="7" rx="3"/><rect x="100" y="64" width="6" height="7" rx="3"/></g>`),
  es: scene(`<rect x="34" y="72" width="92" height="24"/><path d="M42 74l5-50 5 50zM56 74l5-58 5 58zM94 74l5-58 5 58zM108 74l5-50 5 50zM73 74l7-70 7 70z"/>
    <g fill="#F47721"><circle cx="47" cy="23" r="2.4"/><circle cx="61" cy="15" r="2.4"/><circle cx="99" cy="15" r="2.4"/><circle cx="113" cy="23" r="2.4"/><circle cx="80" cy="4" r="2.6"/></g>
    <g fill="${LIGHT}"><circle cx="80" cy="66" r="5"/><path d="M74 96v-12q6-8 12 0v12z"/><rect x="45" y="52" width="4" height="2"/><rect x="59" y="46" width="4" height="2"/><rect x="97" y="46" width="4" height="2"/><rect x="111" y="52" width="4" height="2"/></g>`),
  fr: scene(`<path d="M60 96l13-34 2-16 3-32 2-10 2 10 3 32 2 16 13 34h-11q-9-20-18 0z"/><rect x="68" y="60" width="24" height="4" rx="1"/><rect x="73" y="44" width="14" height="3" rx="1"/><rect x="77" y="26" width="6" height="2"/>
    <path d="M74 64l6 20 6-20M77 47l3 11 3-11" fill="none" stroke="${LIGHT}" stroke-width="1" opacity=".7"/>`,
    '<ellipse cx="80" cy="95" rx="60" ry="5" fill="#E2C2A2"/>'),
  de: scene(`<rect x="30" y="90" width="100" height="6"/><rect x="34" y="48" width="92" height="10"/><rect x="54" y="38" width="52" height="10"/>
    <path d="M70 38v-6h20v6zM74 32l-2-6h4l2 4h4l2-4h4l-2 6z"/>
    <g><rect x="38" y="58" width="7" height="32"/><rect x="52" y="58" width="7" height="32"/><rect x="66" y="58" width="7" height="32"/><rect x="87" y="58" width="7" height="32"/><rect x="101" y="58" width="7" height="32"/><rect x="115" y="58" width="7" height="32"/></g>
    <rect x="34" y="56" width="92" height="2" fill="${LIGHT}" opacity=".7"/>`),
  ko: scene(`<path d="M0 96q30-26 64-24 18-12 34-2 34-6 62 26z" fill="#d9b58f"/><path d="M76 74l2-28h4l2 28z"/><ellipse cx="80" cy="44" rx="11" ry="5"/><rect x="73" y="36" width="14" height="6" rx="2"/><rect x="79" y="10" width="2" height="26"/>
    <rect x="74" y="38" width="12" height="1.6" fill="${LIGHT}"/><circle cx="80" cy="9" r="1.6" fill="#F47721"/>`),

  code: wall(`<rect x="40" y="15" width="80" height="54" rx="5" fill="#2a2320"/><rect x="44" y="21" width="72" height="44" rx="2" fill="#352c28"/>
    <g stroke-linecap="round" stroke-width="3"><path d="M50 29h14" stroke="#F47721"/><path d="M68 29h22" stroke="#FFE9D2"/><path d="M56 37h18" stroke="#5fb3a6"/><path d="M78 37h14" stroke="#F5A524"/>
    <path d="M56 45h30" stroke="#FFE9D2" opacity=".75"/><path d="M62 53h12" stroke="#F47721"/><path d="M78 53h20" stroke="#5fb3a6"/><path d="M50 61h10" stroke="#FFE9D2" opacity=".6"/></g>
    <path d="M30 76h100l-8-7H38z" fill="#6f4633"/><rect x="26" y="76" width="108" height="4" rx="2" fill="#4a2f22"/>
    <circle cx="20" cy="46" r="11" fill="#F47721"/><path d="M17 41l-5 5 5 5M23 41l5 5-5 5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="141" cy="30" r="10" fill="#fff"/><path d="M138 25q-3 0-3 2.5v1.5q0 1-2 1 2 0 2 1v1.5q0 2.5 3 2.5M144 25q3 0 3 2.5v1.5q0 1 2 1-2 0-2 1v1.5q0 2.5-3 2.5" fill="none" stroke="#F47721" stroke-width="1.8" stroke-linecap="round"/>`),
  math: wall(`<rect x="20" y="12" width="120" height="68" rx="4" fill="#6f4633"/><rect x="24" y="16" width="112" height="60" rx="2" fill="#2f3b37"/>
    <g fill="#FFE9D2" font-family="Georgia, 'Times New Roman', serif" font-style="italic">
      <text x="32" y="34" font-size="11">a² + b² = c²</text><text x="32" y="52" font-size="9" opacity=".85">f(x) = 2x + 1</text>
      <text x="32" y="68" font-size="10" opacity=".9">√16 = 4</text><text x="104" y="68" font-size="14" fill="#F5A524">π</text></g>
    <path d="M100 48l18-20v20z" fill="none" stroke="#FFE9D2" stroke-width="1.4"/><path d="M114 48v-4h4" fill="none" stroke="#FFE9D2" stroke-width="1"/>
    <rect x="60" y="80" width="40" height="4" rx="2" fill="#4a2f22"/><rect x="66" y="78" width="10" height="3" rx="1" fill="#fff"/>`),
};

const CODE_RE = /python|program|dastur|програм|coding|\bcode\b|\bweb\b|javascript|frontend|backend|informat|информат|\bit\b/;
const MATH_RE = /math|matem|матем|\bsat\b|algebra|алгебр|geometr|геометр/;

/** Which scene a class cover gets: its language's landmark, a code or maths scene, or null (letter tile). */
export function sceneKey(group) {
  if (group.category === 'language') return SCENES[group.subject] ? group.subject : null;
  const text = `${group.subject || ''} ${group.code || ''} ${group.title || ''}`.toLowerCase();
  if (CODE_RE.test(text)) return 'code';
  if (MATH_RE.test(text)) return 'math';
  return null;
}
