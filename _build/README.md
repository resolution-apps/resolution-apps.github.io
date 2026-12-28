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
