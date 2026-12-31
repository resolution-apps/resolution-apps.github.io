// Rooms for two players. Runs as the Cloudflare Worker "randesolution-rooms" at rooms.randesolution.com.
// A room has a short code and two seats, and passes short game messages from one seat to the other. There is no chat,
// nothing about the players is saved, and a room deletes itself after a few hours.
import { DurableObject } from 'cloudflare:workers';
const SITES = ['https://randesolution.com', 'https://www.randesolution.com'];
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LIFE = 3 * 3600e3; // no I, O, 0 and 1, because they look alike
const rand = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b % 32]).join('');

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.n = {}; this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')) }
  async open() {
    if (await this.ctx.storage.get('a')) return null;
    const a = rand(24); await this.ctx.storage.put('a', a); await this.ctx.storage.setAlarm(Date.now() + LIFE); return a;
  }
  other(seat) { return this.ctx.getWebSockets(seat === 'a' ? 'b' : 'a').filter(w => w.readyState === 1) }
  async fetch(req) {
    const [client, ws] = Object.values(new WebSocketPair()), key = new URL(req.url).searchParams.get('k') || '', s = await this.ctx.storage.get(['a', 'b']);
    let seat = '', mine = key; const a = s.get('a'), b = s.get('b');
    if (a && key && key === a) seat = 'a'; else if (a && key && key === b) seat = 'b'; else if (a && !key && !b) { seat = 'b'; mine = rand(24); await this.ctx.storage.put('b', mine) }
    if (!seat) { ws.accept(); ws.close(a ? 4003 : 4004, a ? 'full' : 'none'); return new Response(null, { status: 101, webSocket: client }) }
    for (const old of this.ctx.getWebSockets(seat)) try { old.close(4001, 'moved') } catch {}
    this.ctx.acceptWebSocket(ws, [seat]);
    ws.send('!' + JSON.stringify({ seat: seat === 'a' ? 0 : 1, key: mine, peer: this.other(seat).length ? 1 : 0 }));
    for (const o of this.other(seat)) o.send('!{"in":1}');
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, m) {
    const seat = this.ctx.getTags(ws)[0]; if (typeof m !== 'string' || m.length > 9000) return;
    const now = Date.now(), n = this.n[seat] || (this.n[seat] = { t: now, c: 0 }); if (now - n.t > 5000) { n.t = now; n.c = 0 } if (++n.c > 600) { ws.close(4008, 'too fast'); return }
    if (m === '!leave') { // the friend's seat becomes free again; when the host leaves, the room closes
      if (seat === 'a') await this.shut(); else { await this.ctx.storage.delete('b'); for (const o of this.other(seat)) o.send('!{"gone":1}'); ws.close(1000, 'bye') }
      return;
    }
    if (m[0] !== '!') for (const o of this.other(seat)) o.send(m);
  }
  async webSocketClose(ws, code) { const seat = this.ctx.getTags(ws)[0]; try { ws.close(code >= 3000 ? code : 1000) } catch {} if (this.ctx.getWebSockets(seat).some(w => w !== ws && w.readyState === 1)) return; for (const o of this.other(seat)) try { o.send('!{"out":1}') } catch {} }
  async webSocketError(ws) { return this.webSocketClose(ws) }
  async shut() { await this.ctx.storage.deleteAll(); await this.ctx.storage.deleteAlarm(); for (const w of this.ctx.getWebSockets()) try { w.close(4004, 'none') } catch {} }
  async alarm() { await this.shut() }
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', ok = SITES.includes(origin) || (env.EXTRA_SITE && origin === env.EXTRA_SITE), url = new URL(req.url);
    const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(ok ? { 'Access-Control-Allow-Origin': origin } : {}) };
    const say = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: H });
    try {
      if (!ok) return say({ error: 'site' }, 403);
      if (env.LIMIT && !(await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'none' })).success) return say({ error: 'busy' }, 429);
      if (req.method === 'POST' && url.pathname === '/new') {
        for (let i = 0; i < 6; i++) { const code = rand(4), key = await env.ROOM.getByName(code).open(); if (key) return say({ code, key }) }
        return say({ error: 'busy' }, 503);
      }
      const m = /^\/room\/([A-Z2-9]{4})$/.exec(url.pathname);
      if (m && req.headers.get('Upgrade') === 'websocket') return env.ROOM.getByName(m[1]).fetch(req);
      return say({ error: 'not found' }, 404);
    } catch (e) { console.error(JSON.stringify({ message: 'request failed', error: String(e?.message || e) })); return say({ error: 'server' }, 500) }
  },
};
