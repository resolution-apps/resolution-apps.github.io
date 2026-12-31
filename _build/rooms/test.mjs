// needs local.mjs running
import assert from 'node:assert'; const U = 'http://127.0.0.1:' + (process.argv[2] || 8788), O = { Origin: 'http://localhost:8765' };
const { WebSocket: W } = (await import('node:module')).createRequire((process.env.NODE_PATH || '.') + '/x.js')('ws');
const sit = (code, k = '') => { const w = new W(U.replace('http', 'ws') + '/room/' + code + (k ? '?k=' + k : ''), { headers: O }); w.got = []; w.on('message', d => w.got.push(String(d))); w.on('error', () => {}); w.shut = new Promise(r => w.on('close', (c, why) => r(c + ' ' + why))); return w }, nap = ms => new Promise(r => setTimeout(r, ms));
assert.equal((await fetch(U + '/new', { method: 'POST' })).status, 403);
const r = await (await fetch(U + '/new', { method: 'POST', headers: O })).json(); assert.match(r.code, /^[A-HJ-NP-Z2-9]{4}$/);
const a = sit(r.code, r.key); await nap(300); const b = sit(r.code); await nap(300); const kb = JSON.parse(b.got[0].slice(1)); assert.equal(kb.seat, 1); assert.equal(kb.peer, 1); assert.deepEqual(a.got.slice(1), ['!{"in":1}']);
a.send('12,5,6'); b.send('{"t":"h"}'); a.send('!fake'); a.send('ping'); await nap(200); assert.deepEqual(b.got.slice(1), ['12,5,6']); assert.equal(a.got[2], '{"t":"h"}'); assert.equal(a.got[3], 'pong');
assert.equal(await sit(r.code).shut, '4003 full'); assert.equal(await sit(r.code, 'WRONGKEY').shut, '4003 full'); assert.equal(await sit('ZZZZ').shut, '4004 none');
b.terminate(); await nap(300); assert.equal(a.got.at(-1), '!{"out":1}'); const b2 = sit(r.code, kb.key); await nap(300); assert.equal(a.got.at(-1), '!{"in":1}'); // the friend comes back to the same seat
b2.send('!leave'); await nap(300); assert.equal(a.got.at(-1) === '!{"gone":1}' || a.got.at(-2) === '!{"gone":1}', true); const c = sit(r.code); await nap(300); assert.equal(JSON.parse(c.got[0].slice(1)).seat, 1);
a.send('!leave'); assert.equal(await c.shut, '4004 none'); assert.equal(await sit(r.code).shut, '4004 none'); console.log('rooms: all checks passed'); process.exit(0);
