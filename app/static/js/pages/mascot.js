// The TOLK mascot: the logo's speech-bubble O as a living character (SVG with gradient "3D" shading).
// mascotSvg() draws it; attachMascot(el, alive) brings it to life: pupils follow the pointer (each eye on its own
// spring, limited to its eyeball), occasional blinks, a hover reaction and a happy face on click. Touch screens get
// a gentle look-around instead of tracking. Everything stops by itself once the page is left (alive() false).
import { raw } from '../core.js';

// eye geometry in the 240 x 240 viewBox: eyeball centre, eyeball radius, pupil radius
const EYES = [
  { cx: 92, cy: 104, r: 21, pr: 10, k: 0.2 },
  { cx: 137, cy: 99, r: 23, pr: 10.5, k: 0.15 }, // the right eye is a touch bigger and lazier: personality
];
const BODY = 'M112 16a96 96 0 1 0 41.6 182.6l48.7 15.9c3.8 1.2 6.9-2.4 5.3-6l-15.7-43.2A96 96 0 0 0 112 16Z';

export function mascotSvg(label = 'TOLK') {
  const eye = ({ cx, cy, r, pr }, i) => `
    <g class="m-eye" data-i="${i}">
      <circle cx="${cx + 1}" cy="${cy + 3.5}" r="${r}" fill="#9a3f08" opacity=".22" filter="url(#mBlur2)"/>
      <circle class="m-ball" cx="${cx}" cy="${cy}" r="${r}" fill="url(#mEye)"/>
      <g class="m-pupil">
        <circle cx="${cx}" cy="${cy}" r="${pr}" fill="url(#mPupil)"/>
        <circle cx="${cx - pr * 0.36}" cy="${cy - pr * 0.38}" r="${pr * 0.3}" fill="#fff"/>
        <circle cx="${cx + pr * 0.38}" cy="${cy + pr * 0.32}" r="${pr * 0.12}" fill="#fff" opacity=".8"/>
      </g>
    </g>`;
  return raw(`<svg class="mascot" viewBox="0 0 240 240" role="img" aria-label="${label}">
  <defs>
    <radialGradient id="mBody" gradientUnits="userSpaceOnUse" cx="78" cy="58" r="200" fx="70" fy="46">
      <stop offset="0" stop-color="#FFB678"/><stop offset=".3" stop-color="#FF8A35"/>
      <stop offset=".68" stop-color="#F47721"/><stop offset="1" stop-color="#D2560B"/>
    </radialGradient>
    <linearGradient id="mSide" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D45A0C"/><stop offset="1" stop-color="#9C3B05"/></linearGradient>
    <radialGradient id="mFace" gradientUnits="userSpaceOnUse" cx="100" cy="92" r="84">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF8EF"/><stop offset="1" stop-color="#F3E1CD"/>
    </radialGradient>
    <radialGradient id="mEye" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".65" stop-color="#FBF8F4"/><stop offset="1" stop-color="#E4D9CE"/></radialGradient>
    <radialGradient id="mPupil" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#4b3326"/><stop offset=".75" stop-color="#140d0a"/></radialGradient>
    <filter id="mBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="mBlur5" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
    <clipPath id="mFaceClip"><circle cx="112" cy="114" r="60"/></clipPath>
  </defs>
  <g class="m-sparks" fill="none" stroke="#F47721" stroke-width="9" stroke-linecap="round">
    <path d="M199 18l-4 19"/><path d="M227 42l-15 14"/><path d="M233 76l-19 3"/>
  </g>
  <path d="${BODY}" fill="url(#mSide)" transform="translate(5 7)"/>
  <path d="${BODY}" fill="url(#mBody)"/>
  <path d="M38 96A76 76 0 0 1 104 33" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="8" stroke-linecap="round" filter="url(#mBlur2)"/>
  <path d="M190 150a86 86 0 0 1-40 44" fill="none" stroke="#8f3504" stroke-opacity=".28" stroke-width="10" stroke-linecap="round" filter="url(#mBlur5)"/>
  <circle cx="112" cy="117" r="63" fill="#a8420a" opacity=".38" filter="url(#mBlur2)"/>
  <circle cx="112" cy="114" r="60" fill="url(#mFace)"/>
  <g clip-path="url(#mFaceClip)"><circle cx="112" cy="102" r="66" fill="none" stroke="#c4682a" stroke-opacity=".3" stroke-width="12" filter="url(#mBlur5)"/></g>
  <g class="m-brows" fill="none" stroke="#C9530B" stroke-width="8" stroke-linecap="round">
    <path d="M70 44q15-11 30-4"/><path d="M124 36q17-8 32 3"/>
  </g>
  ${EYES.map(eye).join('')}
  <g class="m-happy" fill="none" stroke="#2a1b14" stroke-width="6.5" stroke-linecap="round">
    <path d="M77 107q15-16 30 0"/><path d="M121 102q16-17 32 0"/>
  </g>
  <path d="M86 137q27 25 55-3" fill="none" stroke="#c4500a" stroke-opacity=".35" stroke-width="10" stroke-linecap="round" transform="translate(0 2)"/>
  <path class="m-smile" d="M86 137q27 25 55-3" fill="none" stroke="#F47721" stroke-width="9" stroke-linecap="round"/>
</svg>`);
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Bring a mounted mascot to life. `el` contains the svg from mascotSvg(); returns a stop function. */
export function attachMascot(el, alive) {
  const svg = el.querySelector('svg.mascot');
  if (!svg) return () => {};
  const eyes = [...svg.querySelectorAll('.m-eye')].map((g, i) => ({
    g, pupil: g.querySelector('.m-pupil'), ball: g.querySelector('.m-ball'), ...EYES[i], x: 0, y: 0, tx: 0, ty: 0,
  }));
  const touchOnly = window.matchMedia('(hover: none)').matches;
  const pointer = { x: 0, y: 0, active: false, until: 0 };
  let idle = { x: 0, y: 0, next: 0 };
  let stopped = false;
  let raf = 0;
  let blinkTimer = 0;

  const onMove = (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    pointer.until = e.pointerType === 'touch' ? performance.now() + 2200 : Infinity; // a tap draws a look, then idle
  };
  const onLeave = () => { pointer.active = false; };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', onLeave);
  window.addEventListener('blur', onLeave);

  const onEnter = () => el.classList.add('is-hover');
  const onOut = () => el.classList.remove('is-hover');
  const onClick = () => {
    if (el.classList.contains('is-happy')) return;
    el.classList.add('is-happy');
    if (!reduceMotion()) {
      svg.animate([
        { transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-9%) scale(1.04, .97)' },
        { transform: 'translateY(0) scale(.98, 1.03)' }, { transform: 'translateY(0) scale(1)' },
      ], { duration: 620, easing: 'cubic-bezier(.23, 1, .32, 1)' });
    }
    setTimeout(() => el.classList.remove('is-happy'), 1100);
  };
  el.addEventListener('pointerenter', onEnter);
  el.addEventListener('pointerleave', onOut);
  el.addEventListener('click', onClick);

  function blink() {
    if (stopped) return;
    if (!el.classList.contains('is-happy') && !document.hidden) {
      const twice = Math.random() < 0.18;
      eyes.forEach((e) => e.g.animate(
        twice ? [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }]
          : [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }],
        { duration: twice ? 360 : 170, easing: 'ease-in-out' },
      ));
    }
    blinkTimer = setTimeout(blink, 2600 + Math.random() * 3800);
  }
  blinkTimer = setTimeout(blink, 1800);

  function stop() {
    stopped = true;
    cancelAnimationFrame(raf);
    clearTimeout(blinkTimer);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onMove);
    document.documentElement.removeEventListener('mouseleave', onLeave);
    window.removeEventListener('blur', onLeave);
  }

  function frame(now) {
    if (stopped) return;
    if (!alive() || !el.isConnected) { stop(); return; }
    const tracking = pointer.active && now < pointer.until;
    if (!tracking && (touchOnly || pointer.until !== Infinity) && now > idle.next) {
      // look around now and then (touch screens, or after a tap's look has faded)
      const a = Math.random() * Math.PI * 2;
      const m = Math.random() < 0.3 ? 0 : 0.35 + Math.random() * 0.6;
      idle = { x: Math.cos(a) * m, y: Math.sin(a) * m * 0.8, next: now + 1800 + Math.random() * 2600 };
    }
    for (const e of eyes) {
      const max = e.r - e.pr - 1.5; // the pupil never leaves its eyeball
      if (tracking) {
        const b = e.ball.getBoundingClientRect();
        const dx = pointer.x - (b.left + b.width / 2);
        const dy = pointer.y - (b.top + b.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = max * Math.min(1, dist / (b.width * 4));
        e.tx = (dx / dist) * reach; e.ty = (dy / dist) * reach;
      } else if (touchOnly || pointer.until !== Infinity) {
        e.tx = idle.x * max; e.ty = idle.y * max;
      } else { e.tx = 0; e.ty = 0; } // mouse left the page: back to the centre
      e.x += (e.tx - e.x) * e.k;
      e.y += (e.ty - e.y) * e.k;
      e.pupil.style.transform = `translate(${e.x.toFixed(2)}px, ${e.y.toFixed(2)}px)`;
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return stop;
}
