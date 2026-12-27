// The panel under the street: one parcel, one suggested step, three other choices.
import { parcels, cities, money, TIME } from './parcels.js';
import { store } from './store.js';
import { icon, esc } from './icons.js';
import * as street from './street.js';

const LABEL = { again: 'Send again', fix: 'Fix address', call: 'Call customer', back: 'Send back' };
export const DONE = { again: 'Going out again', fix: 'New address, going out again', back: 'Going back to the shop', wait: 'Call again later' };
const panel = document.querySelector('#desk main'), bar = document.querySelector('#desk .bar'), pickCity = document.getElementById('city');
let now = null, step = 'choose', busy = false;

const btn = (act, main, text = LABEL[act]) => `<button class="act ${act}${main ? ' main' : ''}" data-act="${act}">${icon(act)}<span>${text}</span></button>`;
const where = p => `<p class="where">Parcel ${p.no}, ${p.area || `${p.city} (area missing)`}</p>`;
const views = {
  choose: p => `${where(p)}<h1>${p.head}</h1>
    <dl><div><dt>What went wrong</dt><dd>${p.why}</dd></div><div><dt>Best time</dt><dd>${p.time}</dd></div><div><dt>Order</dt><dd>${money(p.price)}, ${p.pay}</dd></div></dl>${p.note ? `<p class="note">${p.note}</p>` : ''}
    <div class="acts">${btn(p.best, true, p.best === 'again' ? `Send again, ${p.time}` : LABEL[p.best])}<div class="rest">${Object.keys(LABEL).filter(a => a !== p.best).map(a => btn(a)).join('')}</div></div>`,
  fix: p => `${where(p)}<h1>What is the right address?</h1><p class="help">Ask the customer, then type it here. It will go out again ${p.time}.</p>
    <form class="fix"><label for="addr">${p.area ? 'Flat, gate or landmark' : 'Area, flat and landmark'}</label><input id="addr" maxlength="120" autocomplete="off" placeholder="${p.area ? 'Flat 204, Gate 2' : 'Area name, Flat 204, near the school'}"><p class="err" role="alert"></p>
    <div class="acts"><button class="act fix main">${icon('fix')}<span>Save and send again</span></button><button type="button" class="act plain" data-act="cancel"><span>Go back</span></button></div></form>`,
  call: p => `${where(p)}<h1>What did the customer say?</h1><p class="help">Ring them from your phone, then tap their answer.</p>
    <div class="acts list"><button class="act main" ${p.badAddress ? 'data-act="fix"' : 'data-end="again"'}><span>Yes, send it again</span></button><button class="act" data-act="fix"><span>My address is different</span></button><button class="act" data-end="back"><span>I don’t want it</span></button><button class="act" data-end="wait"><span>Nobody answered</span></button><div class="tools"><button class="act" data-tool="voice">${icon('mic')}<span>Try the voice assistant</span></button><button class="act" data-tool="message">${icon('note')}<span>Send a message</span></button></div><button class="act plain" data-act="cancel"><span>Go back</span></button></div>`,
  back: p => `${where(p)}<h1>Send this back to the shop?</h1><p class="help">${p.best === 'back' ? `The customer said they don’t want this ${money(p.price)} order.` : `The customer has not clearly said no. The shop may lose a ${money(p.price)} order.`}</p>
    <div class="acts"><button class="act back main" data-end="back">${icon('back')}<span>Yes, send it back</span></button><button class="act" data-act="cancel"><span>Keep it</span></button></div>`,
};
const welcome = () => { const l = store.left(store.city); return `<h1>${l.length} parcels did not reach their homes in ${store.city}.</h1><p class="help">Each home on this street is waiting for one. See what the customer wants, then choose what happens next.</p><p class="help small">Sample parcels. Nothing is really sent.</p>
  <div class="acts"><button class="act main" data-act="start"><span>Start with the first home</span></button><button class="act" data-tool="voice">${icon('mic')}<span>Try the voice assistant</span></button></div>`; };
const end = () => { const s = store.sorted(store.city), out = s.filter(p => ['again', 'fix'].includes(store.get(p).end)), n = k => s.filter(p => store.get(p).end === k).length, next = cities.find(c => store.left(c.name).length);
  return `<h1>All ${s.length} parcels in ${store.city} are sorted.</h1><dl><div><dt>Going out again</dt><dd>${out.length}, worth ${money(out.reduce((t, p) => t + p.price, 0))}</dd></div><div><dt>Going back</dt><dd>${n('back')}</dd></div><div><dt>Call again later</dt><dd>${n('wait')}</dd></div></dl>
  <div class="acts">${next ? `<button class="act main" data-city="${next.name}"><span>Next city: ${next.name}</span></button>` : ''}<a class="act" href="#results"><span>See results</span></a><button class="act plain" data-act="reset"><span>Start ${store.city} again</span></button></div>`; };

function draw(focus) {
  const all = parcels.filter(p => p.city === store.city), left = store.left(store.city), idle = !store.started && left.length === all.length;
  panel.innerHTML = idle ? welcome() : now ? views[step](now) : end();
  panel.classList.remove('in'); void panel.offsetWidth; panel.classList.add('in');
  bar.hidden = idle;
  bar.querySelector('.count').textContent = left.length ? `${left.length} left` : 'All done';
  bar.querySelector('.meter i').style.width = `${(1 - left.length / all.length) * 100}%`;
  bar.querySelector('.undo').hidden = left.length === all.length;
  if (focus) (panel.querySelector('input') || Object.assign(panel.querySelector('h1'), { tabIndex: -1 })).focus({ preventScroll: true });
  return idle;
}
function show(focus) { const l = store.left(store.city); if (!l.includes(now)) now = l[0] || null; street.show(now, draw(focus)); }
export function say(t) { const s = document.querySelector('.say'); s.textContent = t; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), 2600); }

export const tools = {};
async function finish(kind, extra, slot) {
  if (busy) return; busy = true;
  const p = now, l = store.left(store.city), at = l.indexOf(p);
  store.started = true; store.set(p, kind, extra, slot); panel.classList.add('out'); say(`Parcel ${p.no}: ${DONE[kind].toLowerCase()}`);
  await street.done(p, kind);
  now = l[at + 1] || l.find(x => x !== p) || null; step = 'choose'; busy = false; panel.classList.remove('out'); show(true);
}
export function setCity(c) { if (busy) return; store.city = c; pickCity.value = c; now = null; step = 'choose'; street.build(c); show(); }
/** From the homepage: go straight to the first parcel in a city. */
export function startIn(city) { store.started = true; setCity(city); }
/** Opens one parcel at one step. The helper uses this too: it opens the step, the person still taps the button. */
export function open(no, act = 'choose') { const p = parcels.find(x => x.no === no); if (busy || !p || store.get(p)) return false; store.started = true; if (p.city !== store.city) { store.city = p.city; pickCity.value = p.city; street.build(p.city); } now = p; step = act === 'again' ? 'choose' : act; show(true); return true; }
/** Uses an answer that came from the voice assistant or the customer's page. */
export function answer(p, kind, extra, slot) { if (open(p.no, kind === 'fix' && !extra ? 'fix' : 'choose') && !(kind === 'fix' && !extra)) finish(kind, extra, slot); }
/** Sorts several parcels at once, from the list. */
export function sendAll(list) { store.started = true; list.forEach(p => store.set(p, 'again')); now = null; street.build(store.city); show(); }
export function putBack(p) { store.undo(p); street.undo(p); if (p.city === store.city) { now = p; step = 'choose'; show(); } }

export function begin() {
  pickCity.innerHTML = cities.map(c => `<option>${c.name}</option>`).join('');
  pickCity.addEventListener('change', () => setCity(pickCity.value));
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || busy) return; const { act, end: kind, city, tool } = b.dataset; if (tool) return tools[tool](now);
    if (city) return setCity(city); if (kind) return finish(kind); if (!act) return;
    if (act === 'start') { store.started = true; return show(true); }
    if (act === 'again') return finish('again');
    if (act === 'reset') { store.clear(store.city); street.undo(); now = null; step = 'choose'; return show(true); }
    step = act === 'cancel' ? 'choose' : act; draw(true);
  });
  panel.addEventListener('submit', e => { e.preventDefault(); const v = panel.querySelector('#addr').value.trim(); if (v.length < 3) { panel.querySelector('.err').textContent = 'Type the missing part of the address first.'; return; } finish('fix', v); });
  bar.querySelector('.undo').addEventListener('click', () => { if (busy) return; const p = store.sorted(store.city)[0]; if (!p) return; putBack(p); say(`Parcel ${p.no} is back in your list`); });
  street.begin(no => open(no)); setCity(store.city);
}
export { esc };
