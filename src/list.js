// Every parcel in one list: search it, narrow it, send the ready ones together, or save it as a file.
import { parcels, cities, money, TIME } from './parcels.js';
import { store } from './store.js';
import { esc } from './icons.js';
import { open, sendAll, putBack, say, DONE } from './desk.js';
const page = document.getElementById('list'), q = page.querySelector('#find'), city = page.querySelector('#list-city'), kinds = page.querySelector('.kinds'), out = page.querySelector('.rows'), ready = page.querySelector('.ready'), n = page.querySelector('.found');
const STEP = { call: 'Call customer', fix: 'Fix address', again: 'Send again', back: 'Send back' }, SAID = { yes: 'Yes, come again', time: 'Picked a new time', address: 'Address is wrong', no: 'Does not want it', none: 'No reply' };
let kind = 'all', shown = [];
export function drawList() {
  const words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), base = parcels.filter(p => (city.value === 'All cities' || p.city === city.value) && words.every(w => `${p.no} ${p.area} ${p.city} ${p.why} ${SAID[p.said]}`.toLowerCase().includes(w)));
  const of = k => base.filter(p => k === 'all' ? true : k === 'done' ? store.get(p) : !store.get(p) && p.best === k);
  kinds.innerHTML = [['all', 'All'], ...Object.entries(STEP), ['done', 'Sorted']].map(([k, t]) => `<button aria-pressed="${k === kind}" data-kind="${k}">${t} <b>${of(k).length}</b></button>`).join('');
  shown = of(kind); const go = of('again');
  n.textContent = `${shown.length} ${shown.length === 1 ? 'parcel' : 'parcels'}, worth ${money(shown.reduce((t, p) => t + p.price, 0))}`;
  ready.hidden = !go.length || !['all', 'again'].includes(kind); ready.querySelector('span').textContent = `Send ${go.length === 1 ? 'the 1 ready parcel' : `all ${go.length} ready parcels`} again`;
  out.innerHTML = shown.map(p => { const s = store.get(p); return `<li class="${s ? 'is-' + s.end : ''}"><b class="no">${p.no}</b><span><b>${p.area || 'Area missing'}</b><small>${p.city}</small></span><span><b>${p.spoke || p.said === 'none' ? SAID[p.said] : 'Not sure yet'}</b><small>${p.why}</small></span><span><b>${money(p.price)}</b><small>${TIME[s?.slot] || p.time}</small></span>${s ? `<span class="done">${DONE[s.end]}<button data-back="${p.no}">Put back</button></span>` : `<button class="go ${p.best}" data-no="${p.no}">${STEP[p.best]}</button>`}</li>`; }).join('') || '<li class="none">No parcels match. Try fewer words or another city.</li>';
}
const cell = v => `"${String(v ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
function save() {
  const text = '\ufeff' + [['Parcel', 'City', 'Area', 'What went wrong', 'What they said', 'Someone spoke to them', 'Best time', 'Price', 'Suggested step', 'What was done', 'New address or note'], ...shown.map(p => { const s = store.get(p); return [p.no, p.city, p.area || 'missing', p.why, SAID[p.said], p.spoke ? 'yes' : 'no', TIME[s?.slot] || p.time, p.price, STEP[p.best], s ? DONE[s.end] : '', s?.extra]; })].map(r => r.map(cell).join(',')).join('\r\n');
  if (self !== top) return navigator.clipboard.writeText(text.slice(1)).then(() => say('List copied. Paste it into Excel or Sheets.'), () => say('This preview can’t save files. The live site can.'));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/csv' })), download: 'vayupulse-parcels.csv' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('List saved. It opens in Excel or Sheets.');
}
city.innerHTML = ['All cities', ...cities.map(c => c.name)].map(c => `<option>${esc(c)}</option>`).join('');
q.addEventListener('input', drawList); city.addEventListener('change', drawList); page.querySelector('.save').addEventListener('click', save);
page.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.kind) { kind = d.kind; drawList(); kinds.querySelector(`[data-kind=${kind}]`).focus(); } if (d.no && open(+d.no, parcels.find(p => p.no === +d.no).best)) location.hash = 'desk';
  if (d.back) { const p = parcels.find(x => x.no === +d.back); putBack(p); drawList(); say(`Parcel ${p.no} is back in the list`); } });
ready.addEventListener('click', () => { const c = city.value, go = parcels.filter(p => !store.get(p) && p.best === 'again' && (c === 'All cities' || p.city === c) && shown.includes(p)); sendAll(go); drawList(); say(`${go.length} ${go.length === 1 ? 'parcel is' : 'parcels are'} going out again`); });
