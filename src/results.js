import { parcels, cities, money } from './parcels.js';
import { store } from './store.js';
import { icon } from './icons.js';
import { DONE, putBack, say } from './desk.js';
import { WHY } from './parcels.js';
import { vehicles, companies } from './data.js';
import { esc } from './icons.js';

function tower(c, i) {
  const lit = Math.round(c.first), dark = new Set(); for (let k = 0; dark.size < 100 - lit; k++) dark.add((k * 37 + i * 13 + 5) % 100);
  return `<div class="tower"><p><b>${c.name}</b><strong>${lit}</strong></p><svg viewBox="0 0 118 118" role="img" aria-label="${lit} of 100 parcels in ${c.name} arrive on the first try">${Array.from({ length: 100 }, (_, n) => `<rect class="${dark.has(n) ? 'miss' : 'hit'}" style="--n:${n}" x="${n % 10 * 12}" y="${Math.floor(n / 10) * 12}" width="10" height="10" rx="2"/>`).join('')}</svg></div>`;
}
const count = {}; parcels.forEach(p => count[p.reason] = (count[p.reason] || 0) + 1);
const SHORT = { ...WHY, trip: 'Delivery person did not finish the trip', gate: 'Stopped by the guard at the gate', road: 'Stuck in traffic', home: 'Customer not home', pay: 'Problem with the payment', find: 'Could not find the home', part: 'Address not complete', match: 'Address did not match' };
const why = Object.entries(count).sort((a, b) => b[1] - a[1]), most = why[0][1];

const CAR = { Truck: '<path d="M2 10h30v24H2zM34 18h10l8 9v7H34z"/>', Van: '<path d="M4 14h30q10 0 14 12l4 2v6H4z"/>', Auto: '<path d="M10 34V20q2-9 12-9h10q8 0 10 10l6 5v8z"/>', Scooter: '<path d="M8 32l3-10h14l5 8h6l-4-17h7l6 21zM8 10h13v11H8z"/>' };
const late = vehicles.filter(v => v[3]);
function garage() {
  document.querySelector('.v-title').textContent = `${vehicles.length - late.length} of ${vehicles.length} vehicles are ready to go`;
  document.querySelector('.v-note').textContent = `${late.map(([no, city, kind, km]) => `${kind} ${no} in ${city} is ${km} km past its service date`).join('. ')}. ${late.length === 1 ? 'It stays' : 'They stay'} parked until checked.`;
  document.querySelector('.garage').innerHTML = vehicles.map(([no, city, kind, km]) => `<span class="${km ? 'late' : ''}" title="${kind} ${no}, ${city}${km ? ', needs a check' : ''}"><svg viewBox="0 0 56 44" aria-hidden="true">${CAR[kind]}<circle cx="14" cy="35" r="6"/><circle cx="42" cy="35" r="6"/></svg></span>`).join('');
  document.querySelector('.firms').innerHTML = companies.map(([name, n]) => `<div><span>${name}</span><span>${Math.round(n)}</span><i style="--w:${n}%"></i></div>`).join('');
}
export function drawResults() {
  garage();
  document.querySelector('.towers').innerHTML = cities.map(tower).join('');
  document.querySelector('.why').innerHTML = why.map(([k, n]) => `<div><span>${SHORT[k]}</span><span>${n}</span><i style="--w:${n / most * 100}%"></i></div>`).join('');
  const s = store.sorted(), of = (...k) => s.filter(p => k.includes(store.get(p).end)), out = of('again', 'fix'), box = document.querySelector('.mine');
  box.innerHTML = !s.length ? '<p>Nothing yet. Sort your first parcel and it will show here.</p><a class="btn main" href="#desk"><span>Go to the parcels</span></a>'
    : `<div class="sum"><span><b>${out.length}</b>going out again</span><span><b>${money(out.reduce((t, p) => t + p.price, 0))}</b>worth of orders kept</span><span><b>${of('back').length}</b>going back</span><span><b>${of('wait').length}</b>to call later</span></div>`
    + s.map(p => `<div class="row"><span><b>Parcel ${p.no}, ${p.area || p.city}</b><small>${DONE[store.get(p).end]}, ${new Date(store.get(p).at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}${store.get(p).extra ? `<br>${esc(store.get(p).extra)}` : ''}</small></span><button class="undo" data-no="${p.no}">${icon('undo')}Put back</button></div>`).join('');
}
document.querySelector('.mine').addEventListener('click', e => { const b = e.target.closest('[data-no]'); if (!b) return; const p = parcels.find(x => x.no === +b.dataset.no); putBack(p); drawResults(); say(`Parcel ${p.no} is back in your list`); });
