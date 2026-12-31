// Runs the score service on this computer for testing: node local.mjs [port]. Nothing is kept.
import { DatabaseSync } from 'node:sqlite'; import http from 'node:http'; import fs from 'node:fs'; import w from './worker.js';
const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const st = (q, a = []) => ({ bind: (...x) => st(q, x), run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }), all: async () => ({ results: db.prepare(q).all(...a).map(r => ({ ...r })) }), first: async () => { const r = db.prepare(q).get(...a); return r ? { ...r } : null }, go: () => /^SELECT/.test(q) ? { results: db.prepare(q).all(...a).map(r => ({ ...r })) } : { meta: db.prepare(q).run(...a) } });
const DB = { prepare: q => st(q), batch: async L => { db.exec('BEGIN'); try { const r = L.map(s => s.go()); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } } };
const env = { DB, EXTRA_SITE: process.env.SITE || 'http://localhost:8765' };
http.createServer(async (q, r) => { let b = ''; for await (const c of q) b += c;
  if (q.url === '/__sql') { try { r.end(JSON.stringify(st(b).go())) } catch (e) { r.end(String(e)) } return }
  const res = await w.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: q.headers, ...(b ? { body: b } : {}) }), env, { waitUntil() {} });
  r.writeHead(res.status, Object.fromEntries(res.headers)); r.end(await res.text()) }).listen(+process.argv[2] || 8787);
