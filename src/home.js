// The homepage: a missed delivery, the story behind it, and where to begin.
import { cities } from './parcels.js';
import { store } from './store.js';
import { home, RIDER, MARK, palm } from './street.js';
import { startIn, tools } from './desk.js';
const page = document.getElementById('home'), $ = s => page.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)');
const ink = '#2a1238', rider = c => RIDER.replace('id="ride"', `class="${c}"`).replace('id="bob"', '');
const house = (i, x, y, s, no = '') => `<g transform="translate(${x} ${y}) scale(${s}) translate(${-(i * 300 + 150)} -440)">${home({ no }, i)}</g>`;
const box = (x, y, w, h) => `<path d="M${x} ${y}h${w}v-${h}h-${w}z" fill="#d39a5e"/><path d="M${x + w * .4} ${y}h${w * .2}v-${h}h-${w * .2}z" fill="#efd3a4"/><path d="M${x + w} ${y}h-${w * .16}v-${h}h${w * .16}z" fill="#a8713a" opacity=".5"/>`;
const say = (cls, x, y, w, t) => `<g class="${cls}"><path d="M${x + 22} ${y}h${w - 44}a22 22 0 0 1 0 60h-${w - 74}l-34 22 6-24a22 22 0 0 1 0-58z" fill="#fff"/><text x="${x + w / 2}" y="${y + 39}" text-anchor="middle" font-size="27" font-weight="800" fill="${ink}">${t}</text></g>`;

function hero() {
  // House number 0 has its door 111 units from its left edge, so the note and the parcel line up with it
  const G = 690, S = 2, X = 1056, dx = X + (44 + 105 - 150) * S;
  $('.hero-art').innerHTML = `<g transform="translate(230 270)" opacity=".5">${MARK.Hyderabad}</g><path d="M0 690V560h90v-40h70v60h120v-90h80v70h140v-50h90v80h110v-60h120v120h460v40z" fill="#7a3f86" opacity=".3"/>
  <rect y="${G - 4}" width="1280" height="30" fill="#f3dcc0"/><rect y="${G + 22}" width="1280" height="60" fill="#4a3560"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 116}" y="${G + 46}" width="58" height="7" fill="#ffc93c"/>`).join('')}
  ${house(0, X, G, S, 7)}
  <g class="note"><path d="M${dx + 24} ${G - 82}v14" stroke="${ink}" stroke-width="3"/><g transform="rotate(-5 ${dx + 24} ${G - 70})"><rect x="${dx - 18}" y="${G - 70}" width="86" height="54" rx="4" fill="#fff" stroke="${ink}" stroke-width="3"/><text x="${dx + 25}" y="${G - 47}" text-anchor="middle" font-size="15" font-weight="800" fill="${ink}">Sorry, we</text><text x="${dx + 25}" y="${G - 28}" text-anchor="middle" font-size="15" font-weight="800" fill="${ink}">missed you</text></g></g>
  ${say('h1b', X - 262, 340, 222, 'Ding dong!')}${say('h2b', X - 262, 340, 262, 'Nobody home?')}
  <g transform="translate(800 ${G - 806})"><g transform="scale(1.700)"><g class="h-ride">${rider('h-r')}</g></g></g>`;
}

const D = 1150, GY = 520;
function shop(x) { return `<g transform="translate(${x} 0)"><path d="M-210 ${GY}v-250h420v250z" fill="#4fc0b0"/><path d="M130 ${GY}v-250h80v250z" fill="#2f9488"/><path d="M-226 ${GY - 262}h452v24h-452z" fill="#fff"/><path d="M-170 ${GY - 226}h250v52h-250z" fill="#fff"/><text x="-45" y="${GY - 189}" text-anchor="middle" font-size="34" font-weight="800" fill="${ink}">Shop</text><path d="M-170 ${GY}v-140h170v140z" fill="${ink}"/>${box(-158, GY, 62, 48)}${box(-90, GY, 74, 60)}${box(-140, GY - 48, 50, 40)}${box(-78, GY - 60, 52, 36)}<path d="M30 ${GY}v-120h70v120z" fill="#fff"/><path d="M37 ${GY}v-113h56v113z" fill="#8c3b2e"/></g>`; }
function desk(x) {
  const sign = (sx, sy, t, c, r) => `<g transform="translate(${sx} ${sy}) rotate(${r})"><g class="pop"${innerWidth <= 960 ? ' data-big' : ''}><rect x="-88" y="-27" width="176" height="54" rx="10" fill="${c}" stroke="${ink}" stroke-width="4"/><text y="9" text-anchor="middle" font-size="25" font-weight="800" fill="${ink}">${t}</text></g></g>`;
  return `<g transform="translate(${x} 0)"><path d="M-240 ${GY}v-270h480v270z" fill="#ffd166"/><path d="M160 ${GY}v-270h80v270z" fill="#dda535"/><path d="M-256 ${GY - 282}h512v24h-512z" fill="#fff"/><path d="M-204 ${GY - 30}v-190h340v190z" fill="#fff"/><path d="M-194 ${GY - 40}v-170h320v170z" fill="#5b3b9c"/>
  <circle cx="-60" cy="${GY - 138}" r="27" fill="#8a5a3c"/><path d="M-90 ${GY - 138}q-4-36 30-36t31 32q-26 4-36-12q-6 14-25 16z" fill="${ink}"/><path d="M-106 ${GY - 40}q0-66 46-66t46 66z" fill="#d6246e"/><path d="M-32 ${GY - 88}q34 6 20-40" stroke="#d6246e" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="-24" y="${GY - 154}" width="13" height="34" rx="5" fill="#fff" transform="rotate(-14 -18 ${GY - 138})"/>
  <path d="M-204 ${GY - 46}h340v18h-340z" fill="#8c3b2e"/><path d="M34 ${GY - 46}v-12h30v12z" fill="${ink}"/><rect x="6" y="${GY - 122}" width="88" height="62" rx="6" fill="${ink}"/><rect x="13" y="${GY - 115}" width="74" height="48" rx="3" fill="#ffc93c"/><path d="M28 ${GY - 84}v-16l22-12 22 12v16z" fill="#d6246e"/>${box(-190, GY - 46, 52, 42)}
  <g class="signs">${(innerWidth <= 960 ? [[-122, -424, -3], [118, -416, 3], [-114, -340, 3], [124, -334, -3]] : [[-262, -330, -5], [-66, -356, 3], [130, -334, -3], [316, -300, 5]]).map(([a, b, r], i) => sign(a, GY + b, ['Send again', 'Fix address', 'Call', 'Send back'][i], ['#b8f0c4', '#cfe0ff', '#ffc93c', '#ffb3c2'][i], r)).join('')}</g></g>`; }
function story() {
  const w = D * 3 + 2600, x0 = -900, c = 700;
  $('.s-art').innerHTML = `<g class="s-far"><g transform="translate(0 100)"><path d="M-900 420${Array.from({ length: 34 }, (_, i) => `V${300 + (i * 53) % 90}h${74 + (i * 31) % 60}V420`).join('')}z" fill="#7a3f86" opacity=".28"/></g></g>
  <g class="s-near"><rect x="${x0}" y="${GY - 2}" width="${w}" height="28" fill="#f3dcc0"/><rect x="${x0}" y="${GY + 22}" width="${w}" height="90" fill="#4a3560"/>${Array.from({ length: 50 }, (_, i) => `<rect x="${x0 + i * 120}" y="${GY + 56}" width="58" height="7" fill="#ffc93c"/>`).join('')}
  ${[-330, 330, 860, 1480, 2010, 2650, 3150, 3790].map((x, i) => `<g transform="translate(${x + c - 640} ${GY - 440})">${palm(0, 150 + i % 3 * 34)}</g>`).join('')}
  ${shop(c)}<g class="shut">${house(0, c + D, GY, 1.250, 7)}${say('s-no', c + D + 10, GY - 450, 250, 'Nobody home')}</g>${desk(c + D * 2)}
  <g class="glad">${house(0, c + D * 3, GY, 1.250, 7)}<g class="arrive">${box(c + D * 3 - 46, GY, 60, 46)}</g>${say('s-yes', c + D * 3 + 20, GY - 450, 236, 'Thank you!')}</g></g><g transform="translate(330 ${GY - 566})"><g transform="scale(1.250)">${rider('s-r')}</g></g>`;
}
/** On a phone the picture is cropped to keep the scooter, the home and the signs in view. */
function fit() { const a = $('.s-art'), small = innerWidth <= 960, r = a.clientHeight / (a.clientWidth || 1), w = Math.max(750, 650 / (r || 1)), h = w * r; a.setAttribute('viewBox', small && r ? `${238 - (w - 750) * .4} ${620 - h + 70} ${w} ${h}` : '0 0 1280 620'); }
const pin = $('.pin'), track = $('.story'); let wheel = 0;
function scroll() {
  if (page.hidden) return; const b = track.getBoundingClientRect(), room = b.height - innerHeight, t = Math.max(0, Math.min(1, -b.top / room)), raw = t * 3.300;
  // Each stop holds for a moment before the street moves on
  const n = Math.min(3, Math.floor(raw)), f = Math.min(1, raw - n), hold = f < .38 ? 0 : f > .92 ? 1 : (f - .38) / .54, at = n >= 3 ? 3 : n + hold * hold * (3 - 2 * hold);
  $('.s-near').setAttribute('transform', `translate(${(-at * D).toFixed(1)} 0)`); $('.s-far').setAttribute('transform', `translate(${(-at * 170).toFixed(1)} 0)`);
  const now = Math.round(at); if (pin.dataset.at !== String(now)) { pin.dataset.at = now; page.querySelectorAll('.beats li').forEach((l, i) => l.classList.toggle('on', i === now)); }
  $('.s-sky.eve').style.opacity = Math.max(0, Math.min(1, at - 2)); wheel = at * 900; page.querySelectorAll('.s-r .wh').forEach((w, i) => w.setAttribute('transform', `translate(${i ? 52 : -38} 26) rotate(${wheel.toFixed(0)})`));
}
const tiny = (x, y, i, n) => `${house(i, x, y, .42)}<circle cx="${x + 46}" cy="${y - 104}" r="17" fill="#d6246e" stroke="#fff" stroke-width="3"/><text x="${x + 46}" y="${y - 98}" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${n}</text>`;
export function drawHome() {
  const c = store.city, l = store.left(c).length, some = store.sorted().length;
  $('[data-begin] span').textContent = some && l ? `Carry on in ${c}, ${l} left` : 'Start sorting parcels';
  $('.cities').innerHTML = cities.map(x => { const n = store.left(x.name).length; return `<button type="button" data-in="${x.name}"><svg viewBox="650 96 460 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${MARK[x.name]}</svg><b>${x.name}</b><span>${n ? `${n} waiting` : 'All sorted'}</span></button>`; }).join('');
  fit(); scroll();
}
export function beginHome() {
  hero(); story();
  $('.door.map svg').innerHTML = `<path d="M130 290L330 330L520 220" fill="none" stroke="#4a3560" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path d="M130 290L330 330L520 220" fill="none" stroke="#ffc93c" stroke-width="3" stroke-dasharray="13 12"/>${tiny(130, 290, 0, 7)}${tiny(330, 330, 1, 1)}${tiny(520, 220, 2, 2)}<g transform="translate(232 ${318 - 300 * .55 - 95}) scale(.55)"><g>${rider('d-r')}</g></g>`;
  $('.door.res svg').innerHTML = [['#4fc0b0', 91], ['#ffd166', 89], ['#ef7f8e', 87]].map(([f, n], i) => `<g transform="translate(${18 + i * 94} 10)"><rect width="78" height="150" fill="${f}"/>${Array.from({ length: 35 }, (_, k) => `<rect x="${8 + k % 5 * 13.500}" y="${10 + Math.floor(k / 5) * 19}" width="8" height="12" fill="${(k * 7 + i * 5) % 11 ? '#fff1b0' : '#3b2a5e'}"/>`).join('')}</g>`).join('');
  const go = c => { startIn(c); location.hash = 'desk'; };
  page.addEventListener('click', e => { const b = e.target.closest('button,[data-story]'); if (!b) return;
    if ('begin' in b.dataset) go(store.left(store.city).length ? store.city : cities.find(c => store.left(c.name).length)?.name || store.city);
    if (b.dataset.in) go(b.dataset.in);
    if ('story' in b.dataset) { e.preventDefault(); track.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); }
    if (b.matches('.voice')) { const c = [store.city, ...cities.map(x => x.name)].find(n => store.left(n).length); if (c) tools.voice(store.left(c)[0], () => location.hash = 'desk'); }
    if (b.matches('.helper')) document.querySelector('.ask').click(); });
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', () => { if (!page.hidden) fit(); scroll(); });
}
