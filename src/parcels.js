// Every parcel in plain words, and the rule that picks the suggested step. The screens and the helper both read this file.
import { rows, cities as c } from './data.js';
export const TIME = { a: '9 am to 12', b: '12 to 3 pm', c: '3 to 6 pm', d: '5 to 8 pm' };
export const WHY = {
  trip: 'The delivery person did not finish the trip', answer: 'Nobody answered', home: 'The customer was not home', gate: 'The guard did not let the delivery person in',
  road: 'The delivery person was stuck in traffic', track: 'Tracking stopped working', part: 'The address was not complete', match: 'The address did not match', find: 'The delivery person could not find the home', pay: 'There was a problem with the payment',
};
const PAY = { paid: 'already paid', cash: 'pays in cash', upi: 'pays by UPI at the door' };
export const money = n => '₹' + n.toLocaleString('en-IN');
export const cities = c.map(([name, first, count]) => ({ name, first, count }));

/** One question at a time, in this order. The first match wins. */
export function bestStep(p) {
  if (!p.spoke || p.said === 'none') return 'call';
  if (p.said === 'no') return 'back';
  if (p.said === 'address' || p.badAddress) return 'fix';
  return 'again';
}
export const parcels = rows.map(([no, city, area, why, said, spoke, slot, price, pay, returning]) => {
  const p = { no, city, area, why: WHY[why], reason: why, said, spoke: !!spoke, slot, time: TIME[slot], price, pay: PAY[pay], returning: !!returning };
  p.badAddress = !area || ['part', 'match', 'find'].includes(why);
  p.best = bestStep(p);
  const wants = said === 'yes' || said === 'time';
  p.head = said === 'none' ? 'No reply yet. Give them a call.' : !p.spoke ? 'Call first. We are not sure what they want.'
    : said === 'no' ? 'The customer does not want it.' : p.best === 'fix' ? (wants ? 'They want it, but the address needs a fix.' : 'The address needs a fix.')
    : said === 'yes' ? 'The customer said yes. Send it again.' : 'The customer picked a new time.';
  p.bubble = said === 'none' ? 'No reply yet' : !p.spoke ? 'Not sure yet' : { yes: 'Yes, please come again', time: `Come ${p.time}`, address: 'My address is wrong', no: 'I don’t want it' }[said];
  p.note = !p.spoke && said !== 'none' ? `An answer is saved (“${{ yes: 'come again', time: 'new time', address: 'wrong address', no: 'does not want it' }[said]}”), but our notes say nobody spoke to the customer.`
    : p.returning && wants ? 'This was about to be sent back by mistake.'
    : p.returning && said === 'address' ? 'This was about to be sent back. A new address could save it.'
    : !area && p.best === 'fix' ? 'The area is missing from this address.' : '';
  return p;
});
