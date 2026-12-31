// Runs the rooms on this computer with Cloudflare's own engine: npm i miniflare@4 (anywhere), then
//   NODE_PATH=<folder>/node_modules node local.mjs [port]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { Miniflare } = createRequire((process.env.NODE_PATH || '.') + '/x.js')('miniflare');
const mf = new Miniflare({ modules: true, script: fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'), compatibilityDate: process.env.COMPAT || '2026-12-01', port: +process.argv[2] || 8788, host: '127.0.0.1',
  durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, bindings: { EXTRA_SITE: process.env.SITE || 'http://localhost:8765' } });
await mf.ready; console.log('rooms ready');
