// The picture: a street with one home for each parcel. Drawn in code, no image files.
import { parcels, TIME } from './parcels.js';
import { store } from './store.js';
const W = 300, G = 440, art = document.getElementById('art'), scene = document.querySelector('.scene'), bub = scene.querySelector('.bub'), still = matchMedia('(prefers-reduced-motion:reduce)');
const r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const paint = [['#ef7f8e', '#c95468'], ['#4fc0b0', '#2f9488'], ['#ffd166', '#dda535'], ['#7fa8f0', '#5078cc'], ['#f79f62', '#d17434'], ['#b8d77a', '#8bb04a']];
const ink = '#2a1238';
function win(x, y, w, h, k) { return r(x - 5, y - 5, w + 10, h + 10, '#fff') + r(x, y, w, h, '#3b4a78') + `<g class="glow">${r(x, y, w, h, '#ffe08a')}</g>` + (k % 3 === 0 ? `<path d="M${x} ${y}h${w * .32}q-4 ${h * .6} -${w * .32} ${h * .8}z" fill="#fff" opacity=".85"/><path d="M${x + w} ${y}h-${w * .32}q4 ${h * .6} ${w * .32} ${h * .8}z" fill="#fff" opacity=".85"/>` : `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fff" stroke-width="4"/>`) + r(x - 9, y + h + 4, w + 18, 7, '#fff'); }
const awn = (x, y, w, c) => { let s = ''; const n = Math.round(w / 18); for (let i = 0; i < n; i++) s += `<path d="M${x + i * w / n} ${y}h${w / n}l${i < n / 2 ? -3 : 3} 24a${w / n / 2} 9 0 0 1 -${w / n} 0z" fill="${i % 2 ? '#fff' : c}"/>`; return s; };
export function home(p, i) {
  const [c, d] = paint[[0, 1, 2, 3, 4, 5, 0, 2, 1, 4, 3, 5, 1][i]], w = 212, floors = [3, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 2][i], h = 88 * floors + 24, x = i * W + 44, y = G - h, k = i % 4; let s = '';
  if (k === 0) s += r(x + 130, y - 46, 46, 34, '#2b2f45', 'rx="7"') + r(x + 138, y - 53, 30, 8, '#2b2f45', 'rx="4"') + r(x + 134, y - 14, 5, 14, d) + r(x + 167, y - 14, 5, 14, d);
  if (k === 1) s += `<path d="M${x + 22} ${y}v-46M${x + 176} ${y}v-46" stroke="${ink}" stroke-width="4"/><path d="M${x + 22} ${y - 42}q77 20 154 0" fill="none" stroke="${ink}" stroke-width="2"/>` + [['#fff', 42, 30], ['#d6246e', 80, 26], ['#ffc93c', 114, 32]].map(([f, a, b]) => `<path d="M${x + a} ${y - 35}h28v${b}h-28z" fill="${f}"/>`).join('');
  if (k === 2) s += `<path d="M${x + 60} ${y}v-26a46 40 0 0 1 92 0v26z" fill="${d}"/><path d="M${x + 82} ${y}v-20a24 24 0 0 1 48 0v20z" fill="#3b4a78"/><path class="glow" d="M${x + 82} ${y}v-20a24 24 0 0 1 48 0v20z" fill="#ffe08a"/>`;
  if (k === 3) s += `<path d="M${x + 150} ${y}v-54M${x + 132} ${y - 50}h36M${x + 138} ${y - 38}h24" stroke="${ink}" stroke-width="4"/>` + r(x + 26, y - 22, 40, 22, d);
  s += r(x, y, w, h, c) + r(x + w - 30, y, 30, h, d, 'opacity=".55"') + r(x - 8, y - 8, w + 16, 15, '#fff');
  for (let f = 0; f < floors - 1; f++) { const fy = y + 28 + f * 88; s += win(x + 24, fy, 46, 44, i + f) + (f % 2 === k % 2 ? win(x + 128, fy, 46, 44, i + f + 1) : r(x + 112, fy - 6, 74, 58, '#fff') + r(x + 118, fy, 62, 52, '#3b4a78') + `<g class="glow">${r(x + 118, fy, 62, 52, '#ffe08a')}</g>`);
    if (f % 2 !== k % 2) { s += r(x + 102, fy + 52, 94, 8, d); for (let b = 0; b < 9; b++) s += r(x + 105 + b * 10.700, fy + 28, 3, 25, ink); s += r(x + 102, fy + 25, 94, 5, ink); s += `<path d="M${x + 160} ${fy + 28}q-9-14 0-22q9 8 0 22M${x + 172} ${fy + 28}q-2-10 8-15q4 10-8 15" fill="#3f9a52"/>`; }
    if (f === 0 && k === 2) s += r(x + 78, fy + 20, 26, 20, '#f3f3f8') + `<circle cx="${x + 91}" cy="${fy + 30}" r="7" fill="#b9bfd2"/>`; }
  const g = G - 84;
  s += r(x + 78, g + 14, 54, 70, '#fff') + r(x + 84, g + 20, 42, 64, ['#8c3b2e', '#1f6f78', '#5a3d8a', '#b5462f'][k]) + `<circle cx="${x + 117}" cy="${g + 54}" r="3.500" fill="#ffc93c"/>`;
  if (k % 2) s += r(x + 146, g + 18, 54, 66, '#8f97b5') + [0, 1, 2, 3, 4, 5, 6].map(q => r(x + 146, g + 24 + q * 9, 54, 2, '#6d7597')).join('') + awn(x + 140, g + 2, 66, d) ; else s += win(x + 148, g + 26, 38, 32, i);
  s += k === 1 ? win(x + 22, g + 26, 36, 32, i) : `<path d="M${x + 16} ${G}q-8-44 20-54q30 8 24 54z" fill="#3f9a52"/><path d="M${x + 26} ${G}q0-24 12-36" stroke="#2c7a40" stroke-width="3" fill="none"/>`;
  s += r(x + 82, g - 3, 46, 20, '#fff', 'rx="4"') + `<text x="${x + 105}" y="${g + 13}" text-anchor="middle" font-size="16" font-weight="800" fill="${ink}">${p.no}</text>`;
  return `<g class="home" data-no="${p.no}"><g class="shape">${s}</g><g class="sign"><path d="M${x + 34} ${y + 2}v14M${x + 178} ${y + 2}v14" stroke="${ink}" stroke-width="4"/><rect x="${x + 14}" y="${y + 14}" width="184" height="42" rx="8" fill="#fff" stroke="${ink}" stroke-width="4"/><text x="${x + 106}" y="${y + 42}" text-anchor="middle" font-size="21" font-weight="800" fill="${ink}"></text></g></g>`;
}
export const palm = (x, h) => `<path d="M${x} ${G}q10-${h * .5} -4-${h}" stroke="#6b4a3a" stroke-width="9" fill="none"/>` + [-150, -120, -75, -35, -5].map(a => `<path d="M0 0q34-24 66 6q-34-6-66-6" fill="#2f8f55" transform="translate(${x - 4} ${G - h}) rotate(${a + 20})"/>`).join('');
const min = (x, h, f) => `<path d="M${x - 9} 420v-${h}h18v${h}zM${x - 14} ${420 - h * .55}h28v8h-28zM${x - 14} ${420 - h}h28v8h-28z" fill="${f}"/><path d="M${x - 9} ${420 - h}q-5-18 9-34q14 16 9 34z" fill="${f}"/>`;
const far = o => { let s = `<path d="M-400 420`; for (let i = 0; i < 26; i++) s += `v-${40 + (i * 37 + o) % 90}h${70 + (i * 23) % 60}V420`; return s + 'z" fill="#7a3f86" opacity=".32"/>'; };

// One landmark shape per city, far behind the homes
const F = '#7a3f86', H = '#e88a93';
export const MARK = {
  Hyderabad: `<path d="M790 420v-120h180v120z" fill="${F}"/><path d="M842 420v-62a38 38 0 0 1 76 0v62z" fill="${H}"/>${min(790, 215, F)}${min(970, 215, F)}`,
  Mumbai: `<path d="M760 420v-150h40v-24h40v-20h80v20h40v24h40v150z" fill="${F}"/><path d="M846 420v-86a34 40 0 0 1 68 0v86zM782 420v-60a16 20 0 0 1 32 0v60zM946 420v-60a16 20 0 0 1 32 0v60z" fill="${H}"/><path d="M838 226q42-46 84 0z" fill="${F}"/>`,
  Delhi: `<path d="M800 420v-190h-10v-14h170v14h-10v190zM812 216v-18h126v18z" fill="${F}"/><path d="M842 420v-116a33 38 0 0 1 66 0v116z" fill="${H}"/><path d="M1052 420l10-230h30l10 230zM1050 330h54v7h-54zM1054 262h46v7h-46z" fill="${F}"/>`,
  Chennai: `<path d="M786 420v-54h188v54z" fill="${F}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${798 + i * 12} ${366 - i * 28}h${164 - i * 24}l-6-28h-${152 - i * 24}z" fill="${F}"/>`).join('')}<path d="M856 198q24-26 48 0z" fill="${F}"/><path d="M862 420v-34h36v34z" fill="${H}"/>`,
  Bengaluru: `<path d="M770 420v-170l60-30v200zM842 420v-236h66v236zM920 420v-150a40 40 0 0 1 80 0v150zM1014 420v-190l54 24v166z" fill="${F}"/><path d="M856 200h38v6h-38zM856 220h38v6h-38zM856 240h38v6h-38zM856 260h38v6h-38zM856 280h38v6h-38z" fill="${H}"/>`,
  Pune: `<path d="M560 420q130-190 270-150q90-70 190 10q120 10 240 140z" fill="${F}"/><path d="M800 272v-40h16v12h14v-12h16v12h14v-12h16v12h14v-12h16v44z" fill="${F}"/><path d="M838 276v-14a10 12 0 0 1 20 0v14z" fill="${H}"/>`,
};

export const RIDER = `<g id="ride"><g id="bob"><ellipse cx="0" cy="${G + 47}" rx="70" ry="6" fill="${ink}" opacity=".35"/><g transform="translate(0 ${G + 4})">
<path d="M-54-26h44v42h-50q-4-24 6-42z" fill="#d6246e"/><rect x="-66" y="-74" width="52" height="46" rx="5" fill="#d39a5e"/><rect x="-46" y="-74" width="12" height="46" fill="#efd3a4"/><path d="M-12 14h34l16-54" stroke="#d6246e" stroke-width="13" fill="none" stroke-linejoin="round"/><path d="M30-46h22" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><path d="M34-34q20 4 20 26l-14 4z" fill="#d6246e"/><circle cx="48" cy="-26" r="5" fill="#fff3b8"/>
<path d="M-6-30q-6-46 14-48q18 4 14 50z" fill="#1f6f78"/><path d="M12-66l22 22" stroke="#1f6f78" stroke-width="12" stroke-linecap="round"/><path d="M4-28h22l-6 38" stroke="#2a1238" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="10" cy="-94" r="17" fill="#ffc93c"/><path d="M12-100h18v14h-16z" fill="#8a5a3c"/><path d="M-7-94a17 17 0 0 1 34-3l-14 0v3z" fill="#ffc93c"/>
<g fill="${ink}"><g class="wh" transform="translate(-38 26)"><circle r="18"/><circle r="8" fill="#fff"/><path d="M-2-17h4v34h-4z" fill="#8f97b5"/></g><g class="wh" transform="translate(52 26)"><circle r="18"/><circle r="8" fill="#fff"/><path d="M-2-17h4v34h-4z" fill="#8f97b5"/></g></g></g></g></g>`;
const SUN = { a: 'translate(240px,190px)', b: 'translate(980px,90px)', c: 'translate(1040px,170px)', d: 'translate(430px,330px)' };
const SIGN = { again: p => TIME[store.get(p)?.slot] || p.time, fix: () => 'New address', back: () => 'Sent back', wait: () => 'Call later' }, PAINT = { back: '#ffb3c2', wait: '#ffc93c' };
let list = [], homes = new Map(), pans, ride, bob, wheels, sun, rx = -260, goal = -260, off = 0, now = null;

export function build(city) {
  list = parcels.filter(p => p.city === city); const wide = W * list.length + 2800, x0 = -1400;
  art.innerHTML = `<circle id="sun" cx="0" cy="0" r="46" fill="#fff3b8"/><g class="pan" data-k=".18">${far(city.length * 7)}<g opacity=".62" transform="translate(-740 0)">${MARK[city]}</g></g>
<g class="pan" data-k="1">${r(x0, G - 2, wide, 26, '#f3dcc0')}${r(x0, G + 20, wide, 70, '#4a3560')}${Array.from({ length: Math.ceil(wide / 110) }, (_, i) => r(x0 + i * 110, G + 50, 54, 6, '#ffc93c')).join('')}
<path d="M-1400 150${'q150 34 300 0'.repeat(24)}" fill="none" stroke="${ink}" stroke-width="2" opacity=".45"/>
${list.map((p, i) => (i % 2 ? palm(i * W + 14, 150 + i % 3 * 26) : `<path d="M${i * W + 14} ${G}V${G - 175}M${i * W + 14} ${G - 172}h26" stroke="${ink}" stroke-width="6" fill="none"/><path d="M${i * W + 30} ${G - 172}h22l-4 10h-14z" fill="#ffc93c"/><circle cx="${i * W + 41}" cy="${G - 158}" r="6" fill="#fff3b8"/>`) + home(p, i)).join('')}</g>${RIDER}`;
  homes = new Map([...art.querySelectorAll('.home')].map(h => [+h.dataset.no, h])); pans = [...art.querySelectorAll('.pan')]; ride = art.querySelector('#ride'); bob = art.querySelector('#bob'); wheels = [...art.querySelectorAll('.wh')]; sun = art.querySelector('#sun'); rx = -260;
  list.forEach(p => { const s = store.get(p); if (s) hang(p, s.end); });
}
function hang(p, kind) { const h = homes.get(p.no); if (!h) return; h.querySelector('.sign text').textContent = SIGN[kind](p); h.querySelector('.sign rect').setAttribute('fill', PAINT[kind] || '#b8f0c4'); h.classList.add(kind === 'back' ? 'back' : kind === 'wait' ? 'wait' : 'sent'); }

export function show(p, quiet) {
  bub.classList.remove('on'); const i = p ? list.indexOf(p) : list.length - 1; now = quiet ? null : p;
  const wide = innerWidth > 960; off = (!wide ? 640 : quiet ? 380 : 560) - (i * W + 150); pans.forEach(g => g.style.transform = `translateX(${off * g.dataset.k}px)`);
  const s = p ? p.slot : 'd'; scene.querySelectorAll('.sky').forEach(e => e.classList.toggle('on', e.classList.contains(s))); scene.classList.toggle('dusk', s === 'd'); sun.style.transform = SUN[s]; sun.style.fill = s === 'd' ? '#ffd27a' : '#fff6c9';
  goal = !wide ? 470 : quiet ? 190 : 405; rx = still.matches ? goal : Math.min(rx, -40);
  if (now) setTimeout(() => { if (now !== p) return; bub.textContent = p.bubble; bub.classList.toggle('no', p.best === 'back'); place(); bub.classList.add('on'); }, still.matches ? 0 : 900);
}
function place() { const i = list.indexOf(now), h = now && homes.get(now.no); if (!h) return; const b = scene.getBoundingClientRect(); if (!b.width) return; const k = Math.max(b.width / 1280, b.height / 520), top = h.querySelector('.shape').getBBox().y, cx = (i * W + 236 + off - 640) * k + b.width / 2; bub.style.left = Math.min(cx, b.width - bub.offsetWidth - 12) + 'px'; bub.style.top = Math.max(innerWidth > 960 ? 82 : 120, b.height - (520 - top - 60) * k - bub.offsetHeight / 2) + 'px'; }
const wait = ms => new Promise(f => setTimeout(f, still.matches ? 0 : ms));
export async function done(p, kind) { bub.classList.remove('on'); now = null; hang(p, kind); await wait(650); goal = 1500; await wait(650); rx = -260; }
export function undo(p) { (p ? [homes.get(p.no)] : [...homes.values()]).forEach(h => h?.classList.remove('sent', 'back', 'wait')); }

/** A short row of homes for the top of the How it works page. */
export const row = () => `<rect y="140" width="1280" height="10" fill="#f3dcc0"/><g transform="translate(-10 -36) scale(.4)">${parcels.slice(0, 11).map((p, i) => home(p, i)).join('')}</g>`;

export function begin(pick) {
  art.addEventListener('click', e => { const h = e.target.closest('.home'); if (h) pick(+h.dataset.no); });
  addEventListener('resize', place); let last = 0, spin = 0;
  (function tick(t) { requestAnimationFrame(tick); const dt = Math.min(.04, (t - last) / 1000); last = t; if (!ride || still.matches || scene.offsetParent === null) { if (ride && still.matches) ride.setAttribute('transform', `translate(${rx} 0)`); return; }
    const step = Math.max(-1300, Math.min(1300, (goal - rx) * 4.200)) * dt; rx += step; spin += step * 3; ride.setAttribute('transform', `translate(${rx.toFixed(2)} 0)`);
    bob.setAttribute('transform', `translate(0 ${(Math.sin(t / 70) * Math.min(1.600, Math.abs(step) * .5 + .25)).toFixed(2)})`); wheels.forEach((w, i) => w.setAttribute('transform', `translate(${i ? 52 : -38} 26) rotate(${spin.toFixed(1)})`)); })(0);
}
