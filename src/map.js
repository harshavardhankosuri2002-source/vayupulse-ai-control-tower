// The map: each area sits at its real place, and the round is the shortest way to visit them all.
import { parcels, cities, bestStep } from './parcels.js';
import { store } from './store.js';
import { open } from './desk.js';
import { home, RIDER } from './street.js';
// Middle of each area: latitude, longitude
const AT = {
  'Jubilee Hills': [17.4325, 78.4070], Madhapur: [17.4483, 78.3915], Begumpet: [17.4447, 78.4664], Kukatpally: [17.4948, 78.3996],
  'Navi Mumbai': [19.0330, 73.0297], Powai: [19.1176, 72.9060], Vashi: [19.0770, 72.9986], Fort: [18.9340, 72.8360], 'Andheri East': [19.1155, 72.8727],
  Velachery: [12.9750, 80.2200], Sholinganallur: [12.9010, 80.2279], Adyar: [13.0012, 80.2565], Guindy: [13.0067, 80.2206],
  Okhla: [28.5355, 77.2750], Saket: [28.5245, 77.2066], Marathahalli: [12.9591, 77.6974], Koramangala: [12.9352, 77.6245], Jayanagar: [12.9250, 77.5938],
  Kothrud: [18.5074, 73.8077], Aundh: [18.5580, 73.8075], Hadapsar: [18.5089, 73.9260], 'Viman Nagar': [18.5679, 73.9143],
};
const rad = Math.PI / 180;
export function km([a, b], [c, d]) { const h = Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }
/** Tries every order, which is quick for a handful of stops, and keeps the shortest. */
export function shortest(names) {
  let best = { stops: names, km: Infinity };
  (function walk(done, left, len) { if (len >= best.km) return; if (!left.length) { best = { stops: done, km: len }; return; } left.forEach(n => walk([...done, n], left.filter(x => x !== n), len + (done.length ? km(AT[done.at(-1)], AT[n]) : 0))); })([], names, 0);
  return names.length ? best : { stops: [], km: 0 };
}
const wanted = p => { const s = store.get(p); return s ? s.end !== 'back' : bestStep(p) !== 'back'; };
export function plan(city) {
  const all = parcels.filter(p => p.city === city), going = all.filter(wanted), areas = [...new Set(going.filter(p => p.area).map(p => p.area))];
  return { ...shortest(areas), at: a => going.filter(p => p.area === a), lost: going.filter(p => !p.area), back: all.length - going.length };
}

const page = document.getElementById('map'), svg = page.querySelector('.ground'), side = page.querySelector('.round'), pick = page.querySelector('select');
const still = matchMedia('(prefers-reduced-motion:reduce)');
let pts = [], ride = 0, chosen = null;
export function drawMap() {
  const w = svg.clientWidth, h = svg.clientHeight; if (!w) return;
  const city = store.city, r = plan(city); pick.value = city;
  const m = r.stops.map(n => [AT[n][1] * Math.cos(AT[n][0] * rad) * 111.320, -AT[n][0] * 110.570]), xs = m.map(p => p[0]), ys = m.map(p => p[1]);
  const X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys), small = w < 600, sc = small ? .2 : .4, H = 290 * sc;
  const px = [small ? 62 : 120, small ? 62 : 130], top = H + (small ? 122 : 100), bot = 66, k = Math.min((w - px[0] - px[1]) / Math.max(X1 - X0, 1), (h - top - bot) / Math.max(Y1 - Y0, 1), 90);
  const ox = (w - (X1 - X0) * k) / 2, oy = top + (h - top - bot - (Y1 - Y0) * k) / 2, real = m.map(p => [ox + (p[0] - X0) * k, oy + (p[1] - Y0) * k]);
  // Homes that would overlap are nudged apart. A dot and a line keep the true place.
  pts = real.map(p => [...p]); const gx = small ? 98 : 150, gy = H + 40;
  for (let t = 0; t < 200; t++) for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) { const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1], a = gx - Math.abs(dx), b = gy - Math.abs(dy); if (a > 0 && b > 0) { if (a < b) { const s = (dx < 0 ? -1 : 1) * a / 4; pts[i][0] += s; pts[j][0] -= s; } else { const s = (dy < 0 ? -1 : 1) * b / 4; pts[i][1] += s; pts[j][1] -= s; } } }
  pts.forEach(p => { p[0] = Math.max(px[0] - 8, Math.min(w - px[1] + 8, p[0])); p[1] = Math.max(top - 10, Math.min(h - bot + 14, p[1])); });
  const step = [1, 2, 5, 10].find(n => n * k > 60) || 10, c = real[0] || [w / 2, h / 2];
  // Trees fill the empty ground. They are decoration, so they stay off the round.
  const far = (x, y) => pts.every((p, i) => { if (Math.abs(x - p[0]) < gx * .75 && y > p[1] - H - 40 && y < p[1] + 60) return false; const b = pts[i + 1]; if (!b) return true; const dx = b[0] - p[0], dy = b[1] - p[1], f = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - p[0] - f * dx, y - p[1] - f * dy) > 46; });
  let trees = ''; for (let i = 0; i < (small ? 34 : 90); i++) { const x = (i * 137.500 + 40) % w, y = 70 + (i * 89.300) % (h - 90), z = (.7 + i % 4 * .2) * (small ? .62 : 1); if (far(x, y) && !(y > h - 60 && x < 220)) trees += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${z})"><ellipse cy="2" rx="17" ry="4" fill="#7fbd9d"/><path d="M-2.500 2v-14h5v14z" fill="#6b4a3a"/><path d="M0-46q19 12 14 28q-5 9-14 9t-14-9q-5-16 14-28z" fill="${i % 3 ? '#4fa06c' : '#3f8f5d'}"/><path d="M0-46q19 12 14 28q-5 9-14 9z" fill="#2c7a4b" opacity=".35"/></g>`; }
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `<g fill="none" stroke="#fff" stroke-width="3" opacity=".6">${Array.from({ length: 40 }, (_, i) => (i + 1) * step * k).filter(q => q < w * 1.200).map(q => `<circle cx="${c[0]}" cy="${c[1]}" r="${q}"/>`).join('')}</g>
  ${trees}
  <polyline points="${pts.map(p => p.join()).join(' ')}" fill="none" stroke="#4a3560" stroke-width="${small ? 12 : 17}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts.map(p => p.join()).join(' ')}" fill="none" stroke="#ffc93c" stroke-width="3" stroke-dasharray="12 11" stroke-linejoin="round"/>
  ${r.stops.map((n, i) => { const [x, y] = pts[i], q = Math.hypot(x - real[i][0], y - real[i][1]) > 8, l = r.at(n); return `<g class="stop${chosen === n ? ' on' : ''}" data-area="${n}">${q ? `<path d="M${real[i]}L${x} ${y}" stroke="#2a1238" stroke-width="2"/><circle cx="${real[i][0]}" cy="${real[i][1]}" r="5" fill="#2a1238"/>` : ''}<g transform="translate(${x} ${y}) scale(${sc}) translate(${-(i * 300 + 150)} -440)">${home({ no: '' }, i)}</g>
    <text x="${x}" y="${y + 24}" text-anchor="middle" class="name">${n}</text><circle cx="${x + 34 * sc / .3}" cy="${y - H + 14}" r="${small ? 14 : 17}" fill="#d6246e" stroke="#fff" stroke-width="3"/><text x="${x + 34 * sc / .3}" y="${y - H + (small ? 19 : 20)}" text-anchor="middle" class="num">${l.length}</text></g>`; }).join('')}
  <g class="rider"></g><g transform="translate(20 ${h - 22})"><path d="M0-6v6h${step * k}v-6" fill="none" stroke="#2a1238" stroke-width="3"/><text x="${step * k + 10}" y="4" class="name" style="text-anchor:start">${step} km</text></g>`;
  if (pts.length) { svg.querySelector('.rider').innerHTML = RIDER.replace('id="ride"', '').replace('id="bob"', ''); put(0); }
  const dist = r.km < 1 ? '' : ` About ${Math.round(r.km)} km in a straight line.`;
  side.innerHTML = `<h1>${r.stops.length > 1 ? `The shortest round in ${city} has ${r.stops.length} stops.` : r.stops.length ? `One stop in ${city}.` : `No stops in ${city}.`}</h1><p>${dist} Roads will be longer. The ground is painted, the places and distances are real.</p>
  <ol>${r.stops.map(n => `<li><button data-area="${n}"><b>${n}</b><span>${r.at(n).length} ${r.at(n).length === 1 ? 'parcel' : 'parcels'}</span></button></li>`).join('')}</ol>
  <div class="acts">${r.stops.length > 1 ? '<button class="act main" data-go><span>Ride the round</span></button>' : ''}${r.stops.length ? `<a class="act" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/${r.stops.map(n => encodeURIComponent(`${n}, ${city}`)).join('/')}"><span>See real roads in Google Maps</span></a>` : ''}</div>
  ${r.lost.length ? `<p class="lost"><b>${r.lost.length} ${r.lost.length === 1 ? 'parcel has' : 'parcels have'} no area yet,</b> so we can’t place ${r.lost.length === 1 ? 'it' : 'them'}: ${r.lost.map(p => store.get(p) ? p.no : `<button data-open="${p.no}">${p.no}</button>`).join(', ')}</p>` : ''}${r.back ? `<p class="lost">${r.back} refused or going back, so not on this round.</p>` : ''}`;
}
function put(t) { const seg = []; let len = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; } let d = t * len, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const a = pts[i], b = pts[i + 1] || a, f = seg[i] ? d / seg[i] : 0, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, s = svg.clientWidth < 600 ? .36 : .46;
  svg.querySelector('.rider').setAttribute('transform', `translate(${x} ${y + 4}) scale(${b[0] < a[0] ? -s : s} ${s}) translate(0 -484)`); return len; }
function go() { const id = ++ride, t0 = performance.now(), ms = Math.max(2500, put(0) * 5); if (still.matches) return put(1); (function f(t) { if (id !== ride || page.hidden) return; const q = Math.min(1, Math.max(0, (t - t0) / ms)); put(q); if (q < 1) requestAnimationFrame(f); })(t0); }
function area(n) { chosen = n; const l = plan(store.city).at(n), next = l.find(p => !store.get(p)); if (next && open(next.no)) location.hash = 'desk'; }
page.addEventListener('click', e => { const b = e.target.closest('[data-go],[data-area],[data-open]'); if (!b) return; if ('go' in b.dataset) return go(); if (b.dataset.open) { if (open(+b.dataset.open)) location.hash = 'desk'; return; } area(b.dataset.area); });
export function beginMap(setCity) { pick.innerHTML = cities.map(c => `<option>${c.name}</option>`).join(''); pick.addEventListener('change', () => { ride++; setCity(pick.value); drawMap(); }); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => !page.hidden && drawMap(), 60); }).observe(svg); }
