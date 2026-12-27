// The helper's window. Gemini answers through /api/chat, so the key never reaches the browser.
import { store } from './store.js';
import { open } from './desk.js';
import { canHear, listen, speak, hush } from './voice.js';
const box = document.querySelector('.chat'), talk = box.querySelector('.talk'), form = box.querySelector('form'), input = box.querySelector('input'), send = form.querySelector('button');
const STEP = { send_again: ['again', 'send it again'], fix_address: ['fix', 'fix the address'], call_customer: ['call', 'call the customer'], send_back: ['back', 'send it back'] };
let said = [], ready = null, busy = false, aloud = false;
const ear = form.querySelector('.ear');
const add = (t, cls = '') => { const p = document.createElement('p'); p.textContent = t; p.className = cls; talk.append(p); talk.scrollTop = 1e6; return p; };
const button = (t, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = cls; b.onclick = fn; talk.append(b); talk.scrollTop = 1e6; return b; };

async function check() {
  try { const r = await fetch('/api/chat', { signal: AbortSignal.timeout(8000) }); ready = (await r.json()).ready === true; } catch { ready = false; }
  input.disabled = send.disabled = !ready; ear.hidden = !canHear || !ready; talk.replaceChildren();
  if (!ready) return add('The helper is not connected right now. You can still sort every parcel: tap the big button to follow the suggested step.', 'bad');
  add('Hi! Ask me about any parcel, or pick one of these.');
  const l = store.left(store.city), first = l[0];
  ['Who should I call first?', first && `What should I do with parcel ${first.no}?`, `How much money is waiting in ${store.city}?`].filter(Boolean).forEach(q => button(q, () => ask(q)));
  input.focus();
}
async function ask(text) {
  if (busy || !text.trim()) return; busy = true; talk.querySelectorAll('button:not(.go)').forEach(b => b.remove());
  add(text, 'me'); said.push({ role: 'user', text }); input.value = '';
  const dots = document.createElement('div'); dots.className = 'dots'; dots.innerHTML = '<i></i><i></i><i></i>'; talk.append(dots); talk.scrollTop = 1e6;
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: said.slice(-14), city: store.city, sorted: store.sorted().map(p => p.no) }) });
    const a = await r.json(); dots.remove(); if (!r.ok) throw Object.assign(new Error(), { status: r.status });
    add(a.reply); if (aloud) speak(a.reply, /[\u0C00-\u0C7F]/.test(a.reply) ? 'te-IN' : /[\u0900-\u097F]/.test(a.reply) ? 'hi-IN' : 'en-IN'); said.push({ role: 'helper', text: a.reply });
    a.steps.forEach(s => button(`Parcel ${s.number}: ${STEP[s.step][1]}`, () => { if (open(s.number, STEP[s.step][0])) { box.close(); location.hash = 'desk'; } else add('That parcel is already sorted.'); }, 'go'));
  } catch (e) {
    dots.remove(); said.pop();
    add(e.status === 429 ? 'The helper has had too many questions. Please try again later.' : 'That did not go through. Check your internet and try again.', 'bad'); button('Try again', () => ask(text));
  }
  busy = false;
}
form.addEventListener('submit', e => { e.preventDefault(); aloud = false; hush(); ask(input.value); });
// Speak a question, and the helper speaks back
ear.addEventListener('click', async () => { if (busy) return; hush(); ear.classList.add('on'); input.placeholder = 'Listening…'; try { const t = await listen('en-IN', w => input.value = w); aloud = true; ask(t); } catch (e) { input.value = ''; add(e.message === 'not-allowed' ? 'The microphone is blocked. Allow it in your browser, or type.' : 'I did not catch that. Please try again.', 'bad'); } ear.classList.remove('on'); input.placeholder = 'Type your question'; });
box.addEventListener('close', hush);
box.querySelector('.x').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box && e.clientX < innerWidth - box.offsetWidth) box.close(); });
document.querySelector('.ask').addEventListener('click', () => { box.showModal(); if (!said.length) check(); });
