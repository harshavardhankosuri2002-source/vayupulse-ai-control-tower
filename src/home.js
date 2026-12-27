// The homepage. Every picture here is drawn from the same parcels and rules the tool uses.
import { parcels, cities, money, TIME } from './parcels.js';
import { store } from './store.js';
import { icon } from './icons.js';
import { startIn, tools } from './desk.js';
const page = document.getElementById('home'), $ = s => page.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)');
const STEP = { call: ['Call customer', '#d9420b'], fix: ['Fix address', '#2563d9'], back: ['Send back', '#c2274b'], again: ['Send again', '#1a7f47'] }, ORDER = ['call', 'fix', 'again', 'back'];
const of = k => parcels.filter(p => p.best === k), get = n => parcels.find(p => p.no === n), chip = k => `<i class="chip ${k}">${STEP[k][0]}</i>`;

/* Hero: a messy stream goes in, four tidy lanes come out, in the true proportions */
function flow() {
  const box = $('.flow'), cv = $('canvas'), g = cv.getContext('2d'), bag = ORDER.flatMap((k, i) => of(k).map(() => i));
  $('.lanes').innerHTML = ORDER.map(k => `<a href="#list" class="${k}"><b>${of(k).length}</b><span>${STEP[k][0]}</span></a>`).join('');
  let w, h, dots = [], seen = false, last = 0, n = 0;
  const size = () => { const r = Math.min(devicePixelRatio, 2); w = box.clientWidth; h = box.clientHeight; if (!w) return; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); if (still.matches) frame(1); };
  const born = t => { const a = Math.PI * (1 + Math.random()), d = .75 + Math.random() * .5; return { x0: w / 2 + Math.cos(a) * w * .56 * d, y0: h * .5 + Math.sin(a) * h * .5 * d, t, v: .11 + Math.random() * .05, s: 4 + Math.random() * 6, r: Math.random() * 6, l: bag[(n++ * 23) % bag.length], b: (Math.random() - .5) * 120, j: (Math.random() - .5) * .5 }; };
  const lane = i => { const e = $('.lanes').children[i], a = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top, a.width]; };
  function frame(dt) {
    g.clearRect(0, 0, w, h); const gx = w / 2, gy = h * .5, L = [0, 1, 2, 3].map(lane), count = Math.min(190, w / 6);
    while (dots.length < count) dots.push(born(still.matches || dots.length > 20 && !last ? Math.random() * 2 : 0));
    L.forEach(([x, y], i) => { g.strokeStyle = STEP[ORDER[i]][1] + '2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, gy); g.bezierCurveTo(gx, gy + (y - gy) * .6, x, gy + (y - gy) * .35, x, y); g.stroke(); });
    dots = dots.filter(d => { if (!still.matches) d.t += dt * d.v; if (d.t >= 2) return false; let x, y, a = 1;
      if (d.t < 1) { const e = d.t * d.t * (3 - 2 * d.t), k = Math.sin(d.t * Math.PI); x = d.x0 + (gx - d.x0) * e + d.b * k; y = d.y0 + (gy - d.y0) * e + d.b * .4 * k; a = Math.min(1, d.t * 5); g.fillStyle = '#b98a5c'; }
      else { const [lx, ly, lw] = L[d.l], e = d.t - 1, i = 1 - e, tx = lx + d.j * lw * .5; x = i ** 3 * gx + 3 * i * i * e * gx + 3 * i * e * e * tx + e ** 3 * tx; y = i ** 3 * gy + 3 * i * i * e * (gy + (ly - gy) * .6) + 3 * i * e * e * (gy + (ly - gy) * .35) + e ** 3 * ly; a = Math.min(1, (2 - d.t) * 9); g.fillStyle = STEP[ORDER[d.l]][1]; }
      g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(d.t < 1 ? d.r * (1 - d.t) : 0); g.beginPath(); g.roundRect(-d.s / 2, -d.s / 2, d.s, d.s, 1.500); g.fill(); g.restore(); g.globalAlpha = 1; return true; });
  }
  function tick(t) { if (!seen || page.hidden) { last = 0; return; } frame(last ? Math.min(.05, (t - last) / 1000) : .016); last = t; requestAnimationFrame(tick); }
  new ResizeObserver(size).observe(box); size();
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was && !still.matches) requestAnimationFrame(tick); }).observe(box);
}

/* A moving wall of real samples */
const tile = p => `<article class="tile"><p>${p.head}</p><footer><span><b>${p.area || p.city}</b>Parcel ${p.no}, ${money(p.price)}</span>${chip(p.best)}</footer></article>`;
function wall() { const pick = [7, 68, 52, 316, 77, 318, 199, 79, 48, 301], a = pick.slice(0, 5).map(get), b = pick.slice(5).map(get); [a, b].forEach((l, i) => page.querySelectorAll('.belt')[i].innerHTML = `<div>${l.map(tile).join('')}</div><div aria-hidden="true">${l.map(tile).join('')}</div>`); }

/* Feature cards that slide sideways as you scroll */
const CARDS = [
  ['One clear step', 'Each parcel opens with what went wrong, what the customer said and a suggested step.', 'peach', () => { const p = get(7); return `<div class="ui"><small>Parcel 7, ${p.area}</small><b class="t">${p.head}</b><span class="kv">Best time<b>${p.time}</b></span><span class="kv">Order<b>${money(p.price)}</b></span><span class="fake">${icon('again')}Send again, ${p.time}</span></div>`; }, '#desk'],
  ['Practise a call', 'The voice assistant speaks English, Hindi and Telugu. You play the customer.', 'lilac', () => `<div class="ui call"><span class="orb">${icon('mic')}</span><p>Should we send it again?</p><p class="me" lang="hi">हाँ, फिर भेजिए</p></div>`, 'voice'],
  ['A message, ready to send', 'Written for you in three languages. It opens in WhatsApp and you press send.', 'mint', () => `<div class="ui"><small>To the customer</small><p class="bub">Hello, this is VayuPulse. We could not deliver parcel 12. Can we come 12 to 3 pm?</p><p class="bub me">Yes, please come</p></div>`, 'message'],
  ['The shortest round', 'See where the waiting homes are and the quickest order to visit them.', 'sky', () => `<svg viewBox="0 0 320 220" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2">${[50, 100, 150, 200].map(r => `<circle cx="70" cy="140" r="${r}"/>`).join('')}</g><path d="M70 140L140 180L262 70" fill="none" stroke="#15171c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${[[70, 140, 1], [140, 180, 2], [262, 70, 3]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="17" fill="#d9420b" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="#fff">${n}</text>`).join('')}</svg>`, '#map'],
  ['Many at once', 'Search all 60, then send every ready parcel in one tap.', 'sand', () => `<div class="ui rowsy">${[7, 68, 197].map(get).map(p => `<span class="kv">${p.area}<b>${money(p.price)}</b></span>`).join('')}<span class="fake">Send all ${of('again').length} ready parcels again</span></div>`, '#list'],
  ['Results you can read', 'Why parcels miss their homes, city by city, without the jargon.', 'rose', () => `<div class="ui bars">${[['Nobody answered', 14], ['Trip not finished', 11], ['Not home', 7], ['Address not complete', 6]].map(([t, n]) => `<span>${t}<b>${n}</b><i style="width:${n / 14 * 100}%"></i></span>`).join('')}</div>`, '#results'],
];
function reel() { $('.cards').innerHTML = CARDS.map(([t, d, c, ui, to]) => `<a class="card" href="${to[0] === '#' ? to : '#home'}"${to[0] === '#' ? '' : ` data-open="${to}"`}><h3>${t}</h3><p>${d}</p><div class="pane ${c}">${ui()}</div></a>`).join(''); }
function slide() { if (page.hidden) return; const r = $('.reel'), c = $('.cards'); if (innerWidth <= 960 || still.matches) { r.style.height = ''; c.style.transform = ''; return; }
  const over = Math.max(0, c.scrollWidth - innerWidth); r.style.height = `${innerHeight + over}px`; c.style.transform = `translateX(${-Math.max(0, Math.min(over, -r.getBoundingClientRect().top))}px)`; }

/* The rule, run on a real sample */
const ASK = [['Has anyone spoken to the customer?', p => p.spoke && p.said !== 'none', false, 'call'], ['Did they say they don’t want it?', p => p.said === 'no', true, 'back'], ['Is the address wrong or missing something?', p => p.said === 'address' || p.badAddress, true, 'fix'], ['Do they still want it?', () => true, true, 'again']];
let timer;
function decide(no) {
  const p = get(no), hit = ASK.findIndex(([, f, want]) => f(p) === want); clearInterval(timer);
  $('.tries').innerHTML = [7, 12, 52, 316].map(n => `<button type="button" data-try="${n}" aria-pressed="${n === no}">Parcel ${n}</button>`).join('');
  $('.record').innerHTML = `<small>Parcel ${p.no}</small><b>${p.area}, ${p.city}</b><span class="kv">What went wrong<b>${p.why}</b></span><span class="kv">They said<b>${{ yes: 'Come again', time: 'New time', address: 'Address is wrong', no: 'I don’t want it', none: 'Nothing yet' }[p.said]}</b></span><span class="kv">Someone spoke to them<b>${p.spoke ? 'Yes' : 'No'}</b></span>`;
  $('.asks').innerHTML = ASK.map(([q, f, , k], i) => `<li><span class="q">${q}</span><b class="a">${i <= hit ? (f(p) ? 'Yes' : 'No') : ''}</b><i class="wire"></i><em class="${k}">${STEP[k][0]}</em></li>`).join('');
  const li = [...$('.asks').children]; let i = 0; const on = () => { li[i].classList.add(i === hit ? 'hit' : 'pass'); if (i++ >= hit) clearInterval(timer); };
  if (still.matches) while (i <= hit) on(); else { on(); timer = setInterval(on, 520); if (i > hit) clearInterval(timer); }
}

/* City tabs */
let city = 'Hyderabad';
function place() {
  const c = cities.find(x => x.name === city), all = parcels.filter(p => p.city === city), left = store.left(city), sum = left.reduce((t, p) => t + p.price, 0);
  $('.tabs').innerHTML = cities.map(x => `<button role="tab" aria-selected="${x.name === city}" tabindex="${x.name === city ? 0 : -1}" data-city="${x.name}">${x.name}</button>`).join('');
  $('.city').innerHTML = `<h2>${left.length ? `${left.length} parcels are waiting in ${city}` : `Everything in ${city} is sorted`}</h2><dl><div><dt>Order value waiting</dt><dd>${money(sum)}</dd></div><div><dt>Arrive on the first try</dt><dd>${Math.round(c.first)} in 100</dd></div></dl>
    <div class="split" role="img" aria-label="${ORDER.map(k => `${STEP[k][0]} ${all.filter(p => p.best === k).length}`).join(', ')}">${ORDER.map(k => [k, all.filter(p => p.best === k).length]).filter(x => x[1]).map(([k, n]) => `<i class="${k}" style="flex:${n}"></i>`).join('')}</div><ul>${ORDER.map(k => `<li><i class="${k}"></i>${STEP[k][0]}<b>${all.filter(p => p.best === k).length}</b></li>`).join('')}</ul>
    <button class="btn main big" type="button" data-in="${city}"><span>${left.length ? `Start in ${city}` : 'See it again'}</span></button>`;
}
export function drawHome() {
  const some = store.sorted().length, l = store.left(store.city).length; document.querySelectorAll('.hero [data-begin] span, .last [data-begin] span').forEach(s => s.textContent = some && l ? `Carry on in ${store.city}, ${l} left` : 'Start sorting');
  const c = l ? store.city : cities.find(x => store.left(x.name).length)?.name; $('.last h2').textContent = c ? `${store.left(c).length} parcels are waiting in ${c}` : 'You have sorted every parcel';
  place(); requestAnimationFrame(slide);
}
export function beginHome() {
  wall(); reel(); decide(7); flow();
  const go = c => { startIn(c); location.hash = 'desk'; }, next = () => store.left(store.city).length ? store.city : cities.find(c => store.left(c.name).length)?.name || store.city;
  const tool = k => { const p = [...store.left(store.city), ...parcels.filter(x => !store.get(x))][0] || parcels[0]; tools[k](k === 'message' && !store.get(get(12)) ? get(12) : p, () => location.hash = 'desk'); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-begin],[data-voice],[data-open],[data-to],[data-try],[data-city],[data-in]'); if (!b || (!page.contains(b) && !('begin' in b.dataset || 'voice' in b.dataset))) return; const d = b.dataset;
    if ('begin' in d) go(next()); if ('voice' in d) tool('voice'); if (d.open) { e.preventDefault(); tool(d.open); } if (d.to) document.getElementById(d.to).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
    if (d.try) { decide(+d.try); $(`[data-try="${d.try}"]`).focus(); } if (d.city) { city = d.city; place(); $(`[data-city="${city}"]`).focus(); } if (d.in) go(d.in); });
  $('.tabs').addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!n) return; e.preventDefault(); city = cities[(cities.findIndex(c => c.name === city) + n + 6) % 6].name; place(); $(`[data-city="${city}"]`).focus(); });
  addEventListener('scroll', slide, { passive: true }); addEventListener('resize', slide);
}
