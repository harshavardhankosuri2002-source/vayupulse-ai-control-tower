// A ready message for WhatsApp or text, and the page a customer would see. The person presses send themselves.
import { TIME, money } from './parcels.js';
import { icon, esc } from './icons.js';
import { answer, say } from './desk.js';
const box = document.querySelector('.letter'), body = box.querySelector('.letter-body');
const TEXT = {
  en: ['English', p => `Hello, this is VayuPulse. We could not deliver parcel ${p.no}. Can we come ${TIME[p.slot]}? Please reply YES, NO, or send your correct address.`],
  hi: ['हिन्दी', p => `नमस्ते, यह VayuPulse है। हम पार्सल नंबर ${p.no} नहीं पहुँचा सके। क्या हम इसे फिर भेजें? कृपया हाँ या नहीं लिखें, या अपना सही पता भेजें।`],
  te: ['తెలుగు', p => `నమస్తే, ఇది VayuPulse. పార్సెల్ నంబర్ ${p.no} మీకు అందించలేకపోయాము. మళ్లీ పంపించమంటారా? దయచేసి అవును లేదా వద్దు అని రాయండి, లేదా మీ సరైన చిరునామా పంపండి.`],
};
let p, lang = 'en', then = () => {};
function write() { const t = TEXT[lang][1](p);
  body.innerHTML = `<h2 id="letter-h">Message for parcel ${p.no}</h2><div class="langs">${Object.entries(TEXT).map(([k, v]) => `<button data-lang="${k}" aria-pressed="${k === lang}" lang="${k}">${v[0]}</button>`).join('')}</div><label class="sr" for="words">Message</label><textarea id="words" rows="5" lang="${lang}">${esc(t)}</textarea>
  <a class="btn main" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">${icon('note')}<span>Open in WhatsApp</span></a><button class="btn" data-copy><span>Copy the message</span></button><p class="tip">WhatsApp opens with the words filled in. You choose the person and press send.</p><button class="btn plain" data-page><span>See the page a customer could use</span></button>`; }
function customer() { body.innerHTML = `<form class="cust"><p class="tip">Demo. This is what the customer would see on their phone.</p><h2 id="letter-h">When should we bring your parcel?</h2><p>Parcel ${p.no}</p>
  <fieldset><legend>Time</legend>${Object.entries(TIME).map(([k, t]) => `<label><input type="radio" name="slot" value="${k}"${k === p.slot ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><fieldset><legend>Give it to</legend>${['Me', 'The guard', 'A neighbour'].map((t, i) => `<label><input type="radio" name="to" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset>
  <label for="where">${p.badAddress ? 'Your full address' : 'Anything that helps us find you'}</label><input id="where" maxlength="120" autocomplete="off" placeholder="Flat 204, Gate 2"><p class="err" role="alert"></p><button class="btn main"><span>Send my answer</span></button><button type="button" class="btn" data-no><span>I don’t want this parcel</span></button><button type="button" class="btn plain" data-write><span>Back to the message</span></button></form>`; }
body.addEventListener('input', e => { if (e.target.id === 'words') body.querySelector('a.main').href = `https://wa.me/?text=${encodeURIComponent(e.target.value)}`; });
body.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lang) { lang = d.lang; write(); } if ('copy' in d) navigator.clipboard.writeText(body.querySelector('textarea').value).then(() => b.querySelector('span').textContent = 'Copied', () => b.querySelector('span').textContent = 'Select the words and copy them'); if ('page' in d) customer(); if ('write' in d) write(); if ('no' in d) { box.close(); answer(p, 'back'); then(); } });
body.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target), where = body.querySelector('#where').value.trim(); if (p.badAddress && where.length < 5) { body.querySelector('.err').textContent = 'Please type your full address, so we can find you.'; return; }
  box.close(); answer(p, where ? 'fix' : 'again', [where, f.get('to') !== 'Me' && `Give to: ${f.get('to').toLowerCase()}`].filter(Boolean).join('. ') || undefined, f.get('slot')); then(); });
box.querySelector('.x').addEventListener('click', () => box.close());
export function startMessage(parcel, after = () => {}) { p = parcel; then = after; write(); box.showModal(); }
