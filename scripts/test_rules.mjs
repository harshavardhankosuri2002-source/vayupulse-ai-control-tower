import assert from 'node:assert/strict';
import { parcels, cities } from '../src/parcels.js';
assert.equal(parcels.length, 60); assert.equal(new Set(parcels.map(p => p.no)).size, 60); assert.equal(cities.length, 6);
for (const p of parcels) {
  if (!p.spoke) assert.equal(p.best, 'call', `parcel ${p.no}: nobody spoke to them, so call`);
  if (p.best === 'back') assert(p.spoke && p.said === 'no', `parcel ${p.no}: only a clear no goes back`);
  if (p.best === 'again') assert(p.area && !p.badAddress && ['yes', 'time'].includes(p.said), `parcel ${p.no}: needs a full address and a yes`);
  for (const k of ['why', 'head', 'bubble', 'time', 'pay']) assert(p[k], `parcel ${p.no} has no ${k}`);
  assert(!/NDR|RTO|FADR|SLA|consignee|undefined/.test(JSON.stringify(p)), `parcel ${p.no} has a hard word`);
}
console.log('all rule checks passed', cities.map(c => `${c.name} ${parcels.filter(p => p.city === c.name).length}`).join(', '));
