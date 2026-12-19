"""Renders the social share pictures (assets/share-<lang>.png, 1200x630).

Needs Playwright:  pip install playwright && playwright install chromium
Run from the repository root:  python _build/share.py
"""
import os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

TEXT = {
    "en": ("Software, tools and games, made in Canada", ["Windows tools", "Puzzle games", "Jira app", "Custom websites and tools"]),
    "zh": ("软件、工具和游戏，加拿大出品", ["Windows 工具", "益智游戏", "Jira 插件", "网站和工具定制开发"]),
    "fr": ("Logiciels, outils et jeux faits au Canada", ["Outils Windows", "Jeux de réflexion", "App Jira", "Sites web et outils sur mesure"]),
}

TPL = """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:S;src:url(file://{root}/assets/schibsted-grotesk.woff2);font-weight:400 800}}
*{{box-sizing:border-box;margin:0}}
body{{width:1200px;height:630px;background:#FFD233;color:#1B1A2E;font-family:S,"Noto Sans CJK SC",sans-serif;overflow:hidden;position:relative}}
.name{{position:absolute;left:64px;top:52px;font-weight:800;font-size:28px;letter-spacing:-.02em}}
.site{{position:absolute;left:64px;bottom:48px;font-weight:600;font-size:22px}}
h1{{position:absolute;left:64px;top:140px;width:560px;font-size:{size}px;line-height:1.08;letter-spacing:{ls};font-weight:700}}
ul{{position:absolute;left:64px;top:{chips}px;width:600px;list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:10px}}
li{{border:2px solid #1B1A2E;border-radius:999px;padding:6px 16px;font-size:20px;font-weight:600}}
li.dark{{background:#1B1A2E;color:#FFD233}}
.phones{{position:absolute;right:56px;top:60px;width:484px;height:570px}}
.phones img{{position:absolute;width:190px;border:7px solid #1B1A2E;border-radius:28px;background:#1B1A2E}}
.p1{{left:0;top:80px}}.p2{{left:140px;top:20px;z-index:2}}.p3{{left:280px;top:80px}}
</style></head><body>
<div class="name">R&amp;E Solution</div>
<h1>{h1}</h1>
<ul>{chips_html}</ul>
<div class="site">randesolution.com</div>
<div class="phones">
<img class="p1" src="file://{root}/assets/duck-play.webp">
<img class="p2" src="file://{root}/assets/shell-home.webp">
<img class="p3" src="file://{root}/assets/hat-play.webp">
</div>
</body></html>"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        for lang, (h1, chips) in TEXT.items():
            zh = lang == "zh"
            chips_html = "".join(f'<li class="{"dark" if i == 3 else ""}">{c}</li>' for i, c in enumerate(chips))
            html = TPL.format(root=ROOT, h1=h1, chips_html=chips_html,
                              size=60 if zh else 60, ls="0" if zh else "-.025em", chips=360 if zh else 380)
            tmp = os.path.join(HERE, f".share-{lang}.html")
            open(tmp, "w", encoding="utf-8").write(html)
            pg.goto("file://" + tmp)
            pg.wait_for_timeout(500)
            pg.screenshot(path=os.path.join(ROOT, "assets", f"share-{lang}.png"))
            os.remove(tmp)
            print(f"assets/share-{lang}.png")
        b.close()


if __name__ == "__main__":
    main()
