// The list beside the parcel you are working on.
import { parcels, money, TIME } from './parcels.js';
import { store } from './store.js';
const ul = document.querySelector('.q-list'), still = matchMedia('(prefers-reduced-motion:reduce)');
const STEP = { again: 'Send again', fix: 'Fix address', call: 'Call', back: 'Send back' }, DONE = { again: 'Going out', fix: 'New address', back: 'Sent back', wait: 'Call later' };
const row = p => { const s = store.get(p); return `<li><button data-no="${p.no}"${s ? ' disabled' : ''}><b>${p.area || 'Area missing'}</b><i class="chip ${s ? 'ok' : p.best}">${s ? DONE[s.end] : STEP[p.best]}</i><span>Parcel ${p.no}</span><span>${s ? TIME[s.slot] || p.time : money(p.price)}</span></button></li>`; };
let city;
export function build(c) { city = c; const l = parcels.filter(p => p.city === c); ul.innerHTML = [...l.filter(p => !store.get(p)), ...l.filter(p => store.get(p))].map(row).join(''); }
export function show(p) { ul.querySelectorAll('[aria-current]').forEach(b => b.removeAttribute('aria-current')); const b = p && ul.querySelector(`[data-no="${p.no}"]`); if (!b) return; b.setAttribute('aria-current', 'true'); const t = b.offsetTop - ul.offsetTop; if (t < ul.scrollTop || t > ul.scrollTop + ul.clientHeight - 80) ul.scrollTo({ top: t - 60, behavior: still.matches ? 'auto' : 'smooth' }); }
export async function done(p) { const li = ul.querySelector(`[data-no="${p.no}"]`)?.parentNode; if (li) { li.outerHTML = row(p); const n = ul.querySelector(`[data-no="${p.no}"]`).parentNode; n.classList.add('just'); await new Promise(f => setTimeout(f, still.matches ? 0 : 420)); } build(city); }
export function undo() { build(city); }
export function begin(pick) { ul.addEventListener('click', e => { const b = e.target.closest('[data-no]'); if (b) pick(+b.dataset.no); }); }
