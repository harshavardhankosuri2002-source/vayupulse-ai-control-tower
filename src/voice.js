// The voice assistant. It speaks and listens in the browser. You play the customer: no real phone rings.
import { TIME } from './parcels.js';
import { icon } from './icons.js';
import { answer } from './desk.js';
const Ear = window.SpeechRecognition || window.webkitSpeechRecognition, synth = window.speechSynthesis;
const box = document.querySelector('.phone'), body = box.querySelector('.call-body');
export const canHear = Boolean(Ear) && self === top;
const L = {
  en: { code: 'en-IN', name: 'English', hello: p => `Hello, this is VayuPulse, an AI assistant. Parcel ${p.no} could not reach you. Should we send it again, ${TIME[p.slot]}?`, yes: 'Yes, send it again', fix: 'My address is different', no: 'I don’t want it', later: 'Call me later', unclear: 'Sorry, I did not understand. Do you want the parcel, yes or no?', bye: 'Thank you. I will tell the delivery desk.' },
  hi: { code: 'hi-IN', name: 'हिन्दी', hello: p => `नमस्ते, मैं VayuPulse की AI सहायक हूँ। आपका पार्सल नंबर ${p.no} आप तक नहीं पहुँचा। क्या हम इसे फिर भेजें?`, yes: 'हाँ, फिर भेजिए', fix: 'मेरा पता अलग है', no: 'मुझे नहीं चाहिए', later: 'बाद में फ़ोन कीजिए', unclear: 'माफ़ कीजिए, मैं समझ नहीं पाई। क्या आपको पार्सल चाहिए, हाँ या नहीं?', bye: 'धन्यवाद। मैं डिलीवरी टीम को बता दूँगी।' },
  te: { code: 'te-IN', name: 'తెలుగు', hello: p => `నమస్తే, నేను VayuPulse AI సహాయకురాలిని. మీ పార్సెల్ నంబర్ ${p.no} మీకు అందలేదు. మళ్లీ పంపించమంటారా?`, yes: 'అవును, మళ్లీ పంపండి', fix: 'నా చిరునామా వేరు', no: 'నాకు వద్దు', later: 'తర్వాత ఫోన్ చేయండి', unclear: 'క్షమించండి, నాకు అర్థం కాలేదు. మీకు పార్సెల్ కావాలా, వద్దా?', bye: 'ధన్యవాదాలు. నేను డెలివరీ టీమ్‌కు చెబుతాను.' },
};
const GIST = { again: 'They want it. Send it again.', fix: 'They want it, but the address is different.', back: 'They don’t want it.', wait: 'They asked us to call later.' }, USE = { again: 'Send it again', fix: 'Fix the address', back: 'Send it back', wait: 'Call again later' };

/** Says the words out loud. Tells you if the device has no voice for that language. */
export function speak(text, code = 'en-IN') {
  if (!synth) return Promise.resolve(false); synth.cancel();
  return new Promise(done => { const u = new SpeechSynthesisUtterance(text), all = synth.getVoices(), v = all.find(x => x.lang.replace('_', '-') === code) || all.find(x => x.lang.slice(0, 2) === code.slice(0, 2)); u.lang = code; if (v) u.voice = v; u.rate = .98; u.onend = () => done(true); u.onerror = () => done(false); synth.speak(u); setTimeout(() => done(Boolean(v)), 2000 + text.length * 110); });
}
export const hush = () => synth?.cancel();
/** Listens once and gives back the words. */
export function listen(code = 'en-IN', live = () => {}) {
  return new Promise((ok, no) => { const e = new Ear(); let best = ''; e.lang = code; e.interimResults = true; e.onresult = r => { best = [...r.results].map(x => x[0].transcript).join(' '); live(best); }; e.onerror = x => no(new Error(x.error)); e.onend = () => best ? ok(best) : no(new Error('no-speech')); e.start(); });
}
let then = () => {}, p, lang = 'en', turn = 0, brain = false;
const line = (t, me) => { const d = document.createElement('p'); d.textContent = t; if (me) d.className = 'me'; const log = body.querySelector('.lines'); log.append(d); log.scrollTop = 1e6; };
const low = h => { body.querySelector('.reply').innerHTML = h; const log = body.querySelector('.lines'); log.scrollTop = 1e6; };
function choices() { const l = L[lang]; low(`<p class="tip">You play the customer. Tap an answer${canHear && brain ? ' or speak' : ''}.</p><div class="answers">${[['again', 'yes'], ['fix', 'fix'], ['back', 'no'], ['wait', 'later']].map(([k, t]) => `<button data-say="${k}">${l[t]}</button>`).join('')}</div>${canHear && brain ? `<button class="act main talk-btn" data-mic>${icon('mic')}<span>Speak your answer</span></button>` : ''}`); }
async function ring() {
  const id = ++turn; body.innerHTML = `<div class="who"><div class="ring"><svg viewBox="0 0 56 50" aria-hidden="true"><path d="M8 40V26a20 20 0 0 1 40 0v14a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#ffc93c"/><rect x="13" y="20" width="35" height="16" rx="8" fill="#3b4a78"/><path d="M20 25h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M26 6h4v12h-4z" fill="#d6246e"/></svg></div><h2 id="phone-h">Parcel ${p.no}, ${p.area || p.city}</h2><p class="state">Practice call. No real phone rings.</p></div><div class="lines" role="log" aria-live="polite"></div><div class="reply"></div>`;
  low(`<div class="langs">${Object.entries(L).map(([k, l]) => `<button data-lang="${k}" aria-pressed="${k === lang}" lang="${k}">${l.name}</button>`).join('')}</div><button class="act main" data-start>${icon('call')}<span>Start the call</span></button>`);
  try { brain = (await (await fetch('/api/chat', { signal: AbortSignal.timeout(6000) })).json()).ready === true; } catch { brain = false; } if (id !== turn) return;
}
async function say(t) { const id = turn; box.classList.add('talking'); line(t); const heard = await speak(t, L[lang].code); if (id !== turn) return; box.classList.remove('talking'); if (!heard) body.querySelector('.state').textContent = 'No sound on this device for this language. Read the words here.'; }
async function got(kind, words, address) { const id = turn; low(''); line(words, true); await say(L[lang].bye); if (id !== turn) return; low(`<p class="gist"><b>${GIST[kind]}</b><span>Is that right?</span></p><button class="act main ${kind}" data-use="${kind}"><span>${USE[kind]}</span></button><button class="act" data-again><span>Call again</span></button>`); box.dataset.address = address || ''; }
async function mic() {
  const id = turn; hush(); low('<p class="tip hear">Listening…</p>');
  try { const words = await listen(L[lang].code, t => { const h = body.querySelector('.hear'); if (h) h.textContent = t; }); if (id !== turn) return; low('<div class="dots"><i></i><i></i><i></i></div>');
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: { number: p.no, words } }) }); if (id !== turn) return; if (!r.ok) throw new Error('off'); const a = await r.json();
    if (!GIST[a.meaning]) { line(words, true); await say(L[lang].unclear); return id === turn && choices(); } got(a.meaning, words, a.address);
  } catch (e) { if (id !== turn) return; choices(); body.querySelector('.tip').textContent = e.message === 'not-allowed' ? 'The microphone is blocked. Allow it in your browser, or tap an answer.' : 'I did not catch that. Speak again or tap an answer.'; }
}
body.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lang) { lang = d.lang; body.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  if ('start' in d) { const id = turn; low(''); await say(L[lang].hello(p)); if (id === turn) choices(); }
  if (d.say) { hush(); got(d.say, b.textContent); } if ('mic' in d) mic(); if ('again' in d) ring();
  if (d.use) { const a = box.dataset.address; box.close(); let k = d.use; if (k === 'again' && p.badAddress) k = 'fix'; answer(p, k, k === 'fix' && a ? a : undefined); then(); } });
box.addEventListener('close', () => { turn++; hush(); box.classList.remove('talking'); }); box.querySelector('.x').addEventListener('click', () => box.close());
export function startCall(parcel, after = () => {}) { p = parcel; then = after; box.showModal(); ring(); }
