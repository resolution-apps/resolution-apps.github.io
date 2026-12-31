// The score service behind the rankings on randesolution.com. Runs as the Cloudflare Worker "randesolution-scores".
// It keeps a nickname, a number, the best score per game and the time. No addresses, emails or passwords.
export const GAMES = { 'clock-of-chaos': 14400, 'clock-of-chaos-team': 14400, 'drop-the-bag': 5000000, 'crimson-scope': 400 }; // the highest score that is possible
const SITES = ['https://randesolution.com', 'https://www.randesolution.com'];
// words that are not allowed in names, stored encoded so they do not show up in searches of this repository
const [ANY, WORD] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('W1siZnVjayIsICJmdWsiLCAic2hpdCIsICJiaXRjaCIsICJjdW50IiwgIm5pZ2dlciIsICJuaWdnYSIsICJmYWdnb3QiLCAid2hvcmUiLCAic2x1dCIsICJyYXBpc3QiLCAicG9ybiIsICJoaXRsZXIiLCAicHVzc3kiLCAiZGlsZG8iLCAicGVuaXMiLCAidmFnaW5hIiwgImJsb3dqb2IiLCAid2FuayIsICJyZXRhcmQiLCAia2lrZSIsICJ0cmFubnkiLCAicGVkbyIsICJqaXp6IiwgImFzc2hvbGUiLCAicHV0YWluIiwgInNhbG9wZSIsICJlbmN1bGUiLCAiY29ubmFyZCIsICJjb25uYXNzZSIsICJuaXF1ZSIsICJiYXRhcmQiLCAi5pON5L2gIiwgIuiNieS9oCIsICLlgrvpgLwiLCAi54We56yUIiwgIuWCu+WxhCIsICLlpojnmoQiLCAi5L2g5aaIIiwgIuS7luWmiCIsICLlpojpgLwiLCAi6bih5be0IiwgIuWHoOaKiiIsICLlqYrlrZAiLCAi6LSx5Lq6IiwgIuW8uuWluCIsICLoibLmg4UiLCAi5YGa54ixIiwgIumYtOiMjiIsICLpmLTpgZMiLCAi5bGEIiwgIuWxjCIsICLogo8iLCAi5Lmg6L+R5bmzIiwgIuazlei9riIsICLmlK/pgqMiLCAi6buR6ay8IiwgIm5tc2wiLCAiY2FvbmltYSIsICJzaGFiaSJdLCBbImFzcyIsICJhcnNlIiwgImNvY2siLCAiZGljayIsICJ0aXQiLCAidGl0cyIsICJjdW0iLCAic2V4IiwgInNleHkiLCAicmFwZSIsICJuYXppIiwgImZhZyIsICJzcGljIiwgImNoaW5rIiwgImdvb2siLCAiY29vbiIsICJkeWtlIiwgInR3YXQiLCAiY3JhcCIsICJra2siLCAiaXNpcyIsICJhbmFsIiwgImFudXMiLCAicHV0ZSIsICJtZXJkZSIsICJiaXRlIiwgImNoYXR0ZSIsICJjb3VpbGxlIiwgInBkIiwgInNiIiwgImNubSIsICJhZG1pbiIsICJhZG1pbmlzdHJhdG9yIiwgIm1vZGVyYXRvciIsICJyYW5kZXNvbHV0aW9uIiwgInJlc29sdXRpb24iXV0='), c => c.charCodeAt(0))));

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', $: 's', '!': 'i' };
const plain = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[013457$!]/g, c => LEET[c]);
/** Tidies a nickname. Returns null when it cannot be used. */
export function cleanName(raw) {
  if (typeof raw !== 'string' || raw.length > 60) return null;
  const n = raw.normalize('NFKC').replace(/\s+/g, ' ').trim(), len = [...n].length;
  if (len < 2 || len > 16 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.'-]*$/u.test(n) || (n.match(/\p{N}/gu) || []).length > 4) return null;
  const p = plain(n), solid = p.replace(/[^\p{L}\p{N}]/gu, ''), once = solid.replace(/(.)\1+/gu, '$1');
  if (ANY.some(w => solid.includes(w) || once.includes(w))) return null;
  if (WORD.includes(solid) || p.split(/[^\p{L}\p{N}]+/u).some(w => WORD.includes(w))) return null;
  return n;
}
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '', ok = SITES.includes(origin) || (env.EXTRA_SITE && origin === env.EXTRA_SITE);
    const say = (body, status = 200, more = {}) => new Response(JSON.stringify(body), { status, headers: {
      'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', Vary: 'Origin',
      ...(ok ? { 'Access-Control-Allow-Origin': origin } : {}), ...more } });
    try {
      const { pathname } = new URL(req.url);
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: ok ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {} });
      if (env.LIMIT && !(await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'none' })).success) return say({ error: 'busy' }, 429);
      const cache = globalThis.caches?.default, slot = new Request('https://scores.randesolution.com/top');
      if (req.method === 'GET' && pathname === '/top') {
        const kept = await cache?.match(slot);
        if (kept) return say(await kept.json());
        const ids = Object.keys(GAMES), rows = await env.DB.batch(ids.map(g => env.DB.prepare(
          'SELECT p.name, p.tag, s.score, s.at FROM scores s JOIN players p ON p.pid = s.pid WHERE s.game = ? AND p.hidden = 0 ORDER BY s.score DESC, s.at LIMIT 50').bind(g)));
        const top = Object.fromEntries(ids.map((g, i) => [g, rows[i].results]));
        if (cache) ctx.waitUntil(cache.put(slot, new Response(JSON.stringify(top), { headers: { 'Cache-Control': 'max-age=20' } })));
        return say(top);
      }
      if (req.method !== 'POST') return say({ error: 'not found' }, 404);
      if (!ok) return say({ error: 'site' }, 403);
      if (+(req.headers.get('Content-Length') || 0) > 2000) return say({ error: 'size' }, 413);
      let b; try { b = JSON.parse(await req.text()) } catch { return say({ error: 'data' }, 400) }
      if (!b || typeof b.key !== 'string' || !/^[0-9a-f]{32}$/.test(b.key)) return say({ error: 'data' }, 400);
      const pid = (await hash('rank:' + b.key)).slice(0, 32), now = Math.floor(Date.now() / 1000);
      const find = () => env.DB.prepare('SELECT name, tag, hidden, admin FROM players WHERE pid = ?').bind(pid).first();

      if (pathname === '/sync') {
        let me = await find();
        if (b.name !== undefined && (!me || b.name !== me.name)) {
          const name = cleanName(b.name);
          if (!name) return say({ error: 'name' }, 400);
          for (let i = 0, done = false; !done; i++) { // the same nickname gets a different number
            if (i > 7) return say({ error: 'name' }, 400);
            const tag = String(parseInt(pid.slice(i * 4, i * 4 + 4), 16) % 9000 + 1000);
            const r = await env.DB.prepare('INSERT INTO players (pid, name, tag, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (pid) DO UPDATE SET name = ?2, tag = ?3').bind(pid, name, tag, now).run().catch(e => { if (/UNIQUE/i.test(String(e?.message))) return null; throw e });
            done = !!r;
          }
          ctx.waitUntil(cache?.delete(slot) ?? Promise.resolve());
          me = await find();
        }
        if (!me) return say({ error: 'name' }, 400);
        const mine = Object.entries(b.scores && typeof b.scores === 'object' ? b.scores : {}).filter(([g, v]) => Object.hasOwn(GAMES, g) && Number.isInteger(v) && v > 0 && v <= GAMES[g]);
        if (mine.length) {
          await env.DB.batch(mine.map(([g, v]) => env.DB.prepare('INSERT INTO scores (game, pid, score, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (game, pid) DO UPDATE SET score = ?3, at = ?4 WHERE ?3 > score').bind(g, pid, v, now)));
          ctx.waitUntil(cache?.delete(slot) ?? Promise.resolve());
        }
        const own = (await env.DB.prepare('SELECT game, score, at FROM scores WHERE pid = ?').bind(pid).all()).results, rank = {}, best = {};
        for (const s of own) best[s.game] = s.score;
        if (!me.hidden && own.length) {
          const n = await env.DB.batch(own.map(s => env.DB.prepare('SELECT COUNT(*) AS n FROM scores s JOIN players p ON p.pid = s.pid WHERE s.game = ?1 AND p.hidden = 0 AND (s.score > ?2 OR (s.score = ?2 AND s.at < ?3))').bind(s.game, s.score, s.at)));
          own.forEach((s, i) => { rank[s.game] = n[i].results[0].n + 1 });
        }
        return say({ name: me.name, tag: me.tag, rank, best, ...(me.admin ? { admin: 1 } : {}) });
      }
      if (pathname === '/forget') { // a visitor removes everything that is saved about them
        await env.DB.batch([env.DB.prepare('DELETE FROM scores WHERE pid = ?').bind(pid), env.DB.prepare('DELETE FROM players WHERE pid = ?').bind(pid)]);
        ctx.waitUntil(cache?.delete(slot) ?? Promise.resolve());
        return say({ gone: 1 });
      }
      if (pathname === '/hide') { // the owner of the site takes somebody off the lists
        if (!(await find())?.admin) return say({ error: 'not found' }, 404);
        const r = await env.DB.prepare('UPDATE players SET hidden = 1 WHERE name = ? AND tag = ? AND admin = 0').bind(String(b.who || ''), String(b.tag || '')).run();
        ctx.waitUntil(cache?.delete(slot) ?? Promise.resolve());
        return say({ hidden: r.meta?.changes ?? 0 });
      }
      return say({ error: 'not found' }, 404);
    } catch (e) {
      console.error(JSON.stringify({ message: 'request failed', error: String(e?.message || e) }));
      return say({ error: 'server' }, 500);
    }
  },
};
