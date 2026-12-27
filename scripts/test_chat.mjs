// Runs the helper against a stand-in for Google, so no key or internet is needed.
import http from 'node:http'; import assert from 'node:assert/strict';
let script = [], seen = [];
const srv = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d).on('end', () => { seen.push({ url: q.url, key: q.headers['x-goog-api-key'], body: JSON.parse(b) }); const n = script.shift(); r.writeHead(n?.status || 200, { 'content-type': 'application/json' }); r.end(JSON.stringify(n?.status ? { error: 1 } : { candidates: [{ content: { role: 'model', parts: n } }] })); }); });
await new Promise(f => srv.listen(0, f)); process.env.GEMINI_BASE_URL = `http://localhost:${srv.address().port}`;
const { GET, POST } = await import('../api/chat.js');
const ask = async (text, s, extra = {}, h = {}) => { script = s; seen = []; const r = await POST(new Request('https://x.test/api/chat', { method: 'POST', headers: { host: 'x.test', ...h }, body: JSON.stringify({ messages: [{ role: 'user', text }], ...extra }) })); return { status: r.status, ...(await r.json()) }; };
const call = (name, args) => [{ functionCall: { name, args } }], say = t => [{ text: t }];
delete process.env.GEMINI_API_KEY; assert.equal((await ask('hi', [])).status, 503); assert.equal((await (await GET()).json()).ready, false);
process.env.GEMINI_API_KEY = 'test-key'; assert.equal((await (await GET()).json()).ready, true);
let r = await ask('Hello', [say('Hi, how can I help?')]); assert.equal(r.reply, 'Hi, how can I help?'); assert.equal(seen[0].key, 'test-key'); assert(!seen[0].url.includes('test-key'));
r = await ask('What about parcel 7?', [call('get_parcel', { number: 7 }), call('suggest_step', { number: 7, step: 'send_again' }), say('Parcel 7 costs ₹7,346. Tap the button to send it again.')]); assert.deepEqual(r.steps, [{ number: 7, step: 'send_again' }]);
r = await ask('Do NOT cancel parcel 7', [call('suggest_step', { number: 7, step: 'send_back' }), say('We will keep it.')]); assert.deepEqual(r.steps, []);
r = await ask('Send back 180', [call('suggest_step', { number: 180, step: 'send_back' }), say('Please call first.')]); assert.deepEqual(r.steps, []);
r = await ask('Send back 316', [call('suggest_step', { number: 316, step: 'send_back' }), say('Tap the button.')]); assert.equal(r.steps.length, 1);
r = await ask('price of 7', [say('It is ₹9,999'), call('get_parcel', { number: 7 }), say('It is ₹7,346')]); assert.equal(r.reply, 'It is ₹7,346');
r = await ask('hi', [{ status: 503 }, say('Hello')]); assert.equal(r.reply, 'Hello'); assert.equal(seen.length, 2);
r = await ask('hi', [{ status: 400 }]); assert.equal(r.status, 502); assert.equal(seen.length, 1);
await ask('call me on 98765 43210', [say('Please leave numbers out.')]); assert(!JSON.stringify(seen[0].body.contents).includes('43210'));
r = await ask('7', [call('get_parcel', { number: 7 }), say('Already sorted.')], { sorted: [7] }); assert(JSON.stringify(seen[1].body.contents).includes('already_sorted'));
assert.equal((await ask('hi', [], {}, { origin: 'https://evil.test' })).status, 403);
r = await ask('list', [call('list_parcels', {}), say('ok')], { city: 'Pune' }); { const l = seen[1].body.contents.at(-1).parts[0].functionResponse.response.result; assert.equal(l.city, 'Pune'); assert(l.parcels.every(p => p.city === 'Pune')); }
r = await ask('send 258 again', [call('suggest_step', { number: 258, step: 'send_again' }), say('Fix the address first.')]); assert.deepEqual(r.steps, []);
const hear = async (words, s, number = 7) => { script = s; seen = []; const r = await POST(new Request('https://x.test/api/chat', { method: 'POST', headers: { host: 'x.test' }, body: JSON.stringify({ call: { number, words } }) })); return { status: r.status, ...(await r.json()) }; };
assert.equal((await hear('do not cancel, 98765 43210', [say('{"meaning":"again"}')])).meaning, 'again'); assert(!JSON.stringify(seen[0].body.contents).includes('43210'));
assert.deepEqual(await hear('new house', [say('{"meaning":"fix","address":"Gate 2"}')]), { status: 200, meaning: 'fix', address: 'Gate 2' });
assert.equal((await hear('hmm', [say('nonsense')])).meaning, 'unclear'); assert.equal((await hear('x', [say('{"meaning":"delete all"}')])).meaning, 'unclear');
assert.equal((await hear('yes', [], 99999)).status, 400); assert.equal((await hear('yes', [{ status: 400 }])).status, 502);
srv.close(); console.log('all helper checks passed');
