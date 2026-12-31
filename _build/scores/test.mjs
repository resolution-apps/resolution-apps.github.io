import { cleanName } from './worker.js'; import { spawn } from 'node:child_process'; import assert from 'node:assert';
const good = ['Frank', 'Zoé', '小明', 'Cassandra', 'Mr. Fox', "O'Neil", 'Swift Otter', 'Dickens', 'Peacock', 'Ali 07', 'Sussex Bob', 'Élodie', '老虎king'], bad = ['', 'a', 'x'.repeat(17), 'f u c k', 'Sh1t', 'fuuuck', 'FÜCK', '傻逼', '操 你', 'a@b.com', '4165551234', '<b>hi</b>', 'admin', 'dick', 'n1gger', 'Hi!', '   '];
for (const n of good) assert(cleanName(n), 'should be fine: ' + n); for (const n of bad) assert(!cleanName(n), 'should be refused: ' + n);
const p = spawn(process.execPath, ['local.mjs', '8799'], { stdio: 'inherit', cwd: import.meta.dirname }); await new Promise(r => setTimeout(r, 700));
const U = 'http://localhost:8799', key = c => c.repeat(32), post = async (path, b, o = 'http://localhost:8765') => { const r = await fetch(U + path, { method: 'POST', headers: { Origin: o, 'Content-Type': 'application/json' }, body: typeof b === 'string' ? b : JSON.stringify(b) }); return [r.status, await r.json()] }, top = async () => (await fetch(U + '/top')).json();
try {
  let [s, a] = await post('/sync', { key: key('a'), name: 'Frank', scores: { 'clock-of-chaos': 300, 'drop-the-bag': 9000 } }); assert.equal(s, 200); assert.equal(a.rank['clock-of-chaos'], 1);
  let [, b] = await post('/sync', { key: key('b'), name: 'frank', scores: { 'clock-of-chaos': 500, 'crimson-scope': 99999, 'no-game': 5, 'drop-the-bag': 1.5 } }); assert.deepEqual(b.rank, { 'clock-of-chaos': 1 }); assert.notEqual(a.tag, b.tag);
  [, a] = await post('/sync', { key: key('a'), scores: { 'clock-of-chaos': 100 } }); assert.equal(a.best['clock-of-chaos'], 300); assert.equal(a.rank['clock-of-chaos'], 2);
  [, a] = await post('/sync', { key: key('a'), name: 'Zoé' }); assert.equal(a.name, 'Zoé'); assert.equal((await top())['clock-of-chaos'][1].name, 'Zoé');
  assert.equal((await post('/sync', { key: key('c'), scores: { 'clock-of-chaos': 9 } }))[0], 400); assert.equal((await post('/sync', { key: 'zz', name: 'Bob' }))[0], 400); assert.equal((await post('/sync', '{oops'))[0], 400);
  assert.equal((await post('/sync', { key: key('c'), name: 'Bob' }, 'https://evil.example'))[0], 403); assert.equal((await post('/sync', { key: key('c'), name: 'x', junk: 'y'.repeat(3000) }))[0], 413);
  assert.equal((await post('/hide', { key: key('a'), who: 'frank', tag: b.tag }))[0], 404);
  await fetch(U + '/__sql', { method: 'POST', body: `UPDATE players SET admin=1 WHERE name='Zoé'` }); assert.equal((await post('/sync', { key: key('a') }))[1].admin, 1);
  assert.equal((await post('/hide', { key: key('a'), who: 'frank', tag: b.tag }))[1].hidden, 1); assert.equal((await top())['clock-of-chaos'].length, 1); assert.deepEqual((await post('/sync', { key: key('b'), scores: { 'clock-of-chaos': 600 } }))[1].rank, {}); assert.equal((await top())['clock-of-chaos'].length, 1);
  assert.equal((await post('/forget', { key: key('a') }))[1].gone, 1); assert.equal((await top())['clock-of-chaos'].length, 0); assert(!JSON.stringify(await top()).includes('pid'));
  // ties go to whoever was first; many players
  for (let i = 0; i < 60; i++) await post('/sync', { key: i.toString(16).padStart(32, '0'), name: 'Otter', scores: { 'crimson-scope': 1 + i } }); const t = (await top())['crimson-scope']; assert.equal(t.length, 50); assert.equal(t[0].score, 60); assert.equal(new Set(t.map(x => x.tag)).size, 50);
  console.log('score service: all checks passed');
} finally { p.kill() }
