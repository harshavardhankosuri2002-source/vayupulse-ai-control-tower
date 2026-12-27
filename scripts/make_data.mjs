// Turns the original sample file into the short list the site and the helper both use.
import { writeFileSync } from 'node:fs';
import d from '../data/original.js';
const why = { 'CARR-01': 'trip', 'CUST-01': 'answer', 'CUST-02': 'home', 'ACCESS-01': 'gate', 'ROUTE-01': 'road', 'DATA-01': 'track', 'ADDR-01': 'part', 'ADDR-02': 'match', 'ADDR-03': 'find', 'PAY-01': 'pay' };
const said = { CONFIRM_REATTEMPT: 'yes', RESCHEDULE: 'time', ADDRESS_CORRECTION: 'address', REFUSED: 'no', NO_RESPONSE: 'none' };
const slot = { '09:00-12:00': 'a', '12:00-15:00': 'b', '15:00-18:00': 'c', '17:00-20:00': 'd' };
const pay = { PREPAID: 'paid', COD: 'cash', UPI_ON_DELIVERY: 'upi' };
// "Core Zone" is a stand-in, and always comes with a Hyderabad PIN code. Outside Hyderabad that means the area is missing.
const area = r => r.locality !== 'Core Zone' ? r.locality : r.city === 'Hyderabad' && r.pin_code === '500081' ? 'Madhapur' : '';
const rows = d.ndr_queue.map(r => [+r.order_id.slice(3), r.city, area(r), why[r.ndr_reason_code], said[r.customer_response], r.customer_reached ? 1 : 0, slot[r.reattempt_window], Math.round(r.order_value_inr), pay[r.payment_mode], r.case_status === 'RTO_REVIEW' ? 1 : 0]);
if (rows.some(r => r.includes(undefined))) throw new Error('A value in the sample file is not in the word lists above');
const cities = d.hub_kpis.map(h => [h.city, h.fadr_pct, h.active_shipments]);
const kind = { LCV: 'Truck', mini_van: 'Van', three_wheeler: 'Auto', two_wheeler: 'Scooter' };
const vehicles = d.fleet_readiness.map(v => [+v.vehicle_id.slice(3), v.city, kind[v.vehicle_type], v.safety_hold ? -v.maintenance_due_in_km : 0]);
const companies = d.carrier_scorecard.map(c => [c.name.split(' ')[0], c.raw_fadr_pct, c.shipments]);
writeFileSync(new URL('../src/data.js', import.meta.url), `// Made by scripts/make_data.mjs from data/original.js. Do not edit by hand.\n// number, city, area, what went wrong, what they said, spoke to them, best time, price, payment, about to go back\nexport const rows = [\n${rows.map(r => '  ' + JSON.stringify(r)).join(',\n')},\n];\n// city, first-try arrivals out of 100, parcels counted\nexport const cities = ${JSON.stringify(cities)};\n// number, city, kind, km past its service date (0 means ready)\nexport const vehicles = ${JSON.stringify(vehicles)};\n// name, first-try arrivals out of 100, parcels counted\nexport const companies = ${JSON.stringify(companies)};\n`);
console.log(rows.length, 'parcels,', rows.filter(r => !r[2]).length, 'with no area');
