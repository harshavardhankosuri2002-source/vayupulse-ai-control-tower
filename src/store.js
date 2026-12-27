// What the person has sorted so far. Kept in their own browser, so a refresh loses nothing.
import { parcels } from './parcels.js';
const KEY = 'vayupulse-1';
let s = { city: 'Hyderabad', started: false, sorted: {} };
try { const old = JSON.parse(localStorage.getItem(KEY)); if (old?.sorted) s = { ...s, ...old }; } catch { /* private window */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* still works, just not remembered */ } };
export const store = {
  get city() { return s.city; }, set city(v) { s.city = v; save(); },
  get started() { return s.started; }, set started(v) { s.started = v; save(); },
  get: p => s.sorted[p.no],
  set(p, end, extra, slot) { s.sorted[p.no] = { end, extra, slot, at: Date.now() }; save(); },
  undo(p) { delete s.sorted[p.no]; save(); },
  clear(city) { parcels.filter(p => p.city === city).forEach(p => delete s.sorted[p.no]); save(); },
  sorted: city => parcels.filter(p => s.sorted[p.no] && (!city || p.city === city)).sort((a, b) => s.sorted[b.no].at - s.sorted[a.no].at),
  left: city => parcels.filter(p => !s.sorted[p.no] && p.city === city),
};
