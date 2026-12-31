# Building randesolution.com

Pages are generated. Edit the sources, run the scripts, commit everything.

| What | Edit | Then run |
|---|---|---|
| Site text (en / zh / fr), products, games, demos | `_build/content.py` | `python _build/build.py` |
| Privacy policy text | `_build/privacy/<game>.<lang>.html` | `python _build/privacy.py` |
| Social share pictures | `_build/share.py` | `python _build/share.py` (needs Playwright) |
| Treeline under the header | `_build/treeline.py` | `python _build/treeline.py` |
| Header animation | `assets/aurora.js` | bump `version` in `content.py`, run `build.py` |
| Styles | `assets/site.css` | bump `version` in `content.py`, run `build.py` and `privacy.py` |

Folders starting with `_` are not published. Do not edit generated HTML by hand.

## Rankings

- `assets/rank.js` is the nickname box, the ranking window in each game and the lists on `/games/rankings/`.
- **Every browser game needs this line before `</body>`. Keep it when you replace a game with a newer version:**
  `<script src="/assets/rank.js" data-game="<slug>" defer></script>`
- To rank a new game: add it to `GAMES` in `assets/rank.js` (how to read its record from localStorage) and in
  `_build/scores/worker.js` (highest possible score), add its text to `TXT.en.what` and to `ranks.what` in `content.py`,
  then upload the worker again. Do not rename the localStorage keys the games use.
- `_build/scores/` is the score service: Cloudflare Worker `randesolution-scores` at scores.randesolution.com with the
  D1 database `randesolution-scores` (`schema.sql`). Test it with `node test.mjs`; `node local.mjs` runs it locally.

## Playing with a friend

- `_build/rooms/` is the room service for Clock of Chaos: Cloudflare Worker `randesolution-rooms` at rooms.randesolution.com,
  with one Durable Object class `Room` (SQLite) and nothing saved about players. `local.mjs` runs it, `test.mjs` checks it.
- `clock-of-chaos-team` in the score service is the ranking for two players.
