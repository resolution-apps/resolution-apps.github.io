"""Renders the social share pictures (assets/share-<lang>.png, 1200x630).

Needs Playwright:  pip install playwright && playwright install chromium
Run from the repository root:  python _build/share.py
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ROOT_URI = pathlib.Path(ROOT).as_uri()

TEXT = {
    "en": ("Software, tools and games, made in Canada", ["Windows tools", "Android and browser games", "Custom websites and tools"]),
    "zh": ("软件、工具和游戏，加拿大出品", ["Windows 工具", "安卓和网页游戏", "网站和工具定制开发"]),
    "fr": ("Logiciels, outils et jeux faits au Canada", ["Outils Windows", "Jeux Android et web", "Sites web et outils sur mesure"]),
}

TPL = """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:S;src:url({root}/assets/schibsted-grotesk.woff2);font-weight:400 800}}
*{{box-sizing:border-box;margin:0}}
body{{width:1200px;height:630px;background:radial-gradient(70% 60% at 85% 95%,rgba(46,190,150,.55),transparent 70%),radial-gradient(50% 45% at 78% 10%,rgba(190,70,150,.38),transparent 70%),radial-gradient(60% 40% at 60% 45%,rgba(30,150,160,.35),transparent 70%),linear-gradient(#030B12,#0A2A33);color:#fff;font-family:S,"Microsoft YaHei","Noto Sans CJK SC",sans-serif;overflow:hidden;position:relative}}
.name{{position:absolute;left:64px;top:52px;font-weight:800;font-size:28px;letter-spacing:-.02em}}
.site{{position:absolute;left:64px;bottom:112px;font-weight:600;font-size:22px;z-index:4;color:#7DF3C6}}
.trees{{position:absolute;left:0;right:0;bottom:0;height:100px;background:url({root}/assets/treeline.svg) 0 100%/auto 100% repeat-x;z-index:3}}
h1{{position:absolute;left:64px;top:140px;width:560px;font-size:{size}px;line-height:1.08;letter-spacing:{ls};font-weight:700}}
ul{{position:absolute;left:64px;top:{chips}px;width:530px;list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:10px}}
li{{border:2px solid rgba(255,255,255,.5);border-radius:999px;padding:6px 16px;font-size:20px;font-weight:600}}
li.dark{{background:#7DF3C6;border-color:#7DF3C6;color:#04211B}}
.phones{{position:absolute;right:56px;top:60px;width:484px;height:570px}}
.phones img{{position:absolute;width:168px;border:6px solid #0A1419;border-radius:25px;background:#0A1419;box-shadow:0 0 0 1px rgba(190,255,232,.4),0 24px 50px rgba(0,0,0,.5)}}
.p1{{left:-14px;top:96px;transform:rotate(-9deg)}}.p2{{left:86px;top:26px;z-index:2;transform:rotate(-3deg)}}.p4{{left:240px;top:26px;z-index:1;transform:rotate(3deg)}}.p3{{left:340px;top:96px;transform:rotate(9deg)}}
</style></head><body>
<div class="name">R&amp;E Solution</div>
<h1>{h1}</h1>
<ul>{chips_html}</ul>
<div class="site">randesolution.com</div>
<div class="phones">
<img class="p1" src="{root}/assets/duck-play.webp">
<img class="p2" src="{root}/assets/deepvein-play.webp">
<img class="p4" src="{root}/assets/shell-home.webp">
<img class="p3" src="{root}/assets/hat-play.webp">
</div>
<div class="trees"></div>
</body></html>"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get("BROWSER_CHANNEL"))  # BROWSER_CHANNEL=chrome uses installed Chrome
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        for lang, (h1, chips) in TEXT.items():
            zh = lang == "zh"
            chips_html = "".join(f'<li class="{"dark" if i == 2 else ""}">{c}</li>' for i, c in enumerate(chips))
            html = TPL.format(root=ROOT_URI, h1=h1, chips_html=chips_html,
                              size=60 if zh else 60, ls="0" if zh else "-.025em", chips=330 if zh else 362)
            tmp = os.path.join(HERE, f".share-{lang}.html")
            open(tmp, "w", encoding="utf-8").write(html)
            pg.goto(pathlib.Path(tmp).as_uri())
            pg.wait_for_timeout(500)
            pg.screenshot(path=os.path.join(ROOT, "assets", f"share-{lang}.png"))
            os.remove(tmp)
            print(f"assets/share-{lang}.png")
        icon = open(os.path.join(ROOT, "assets", "icon.svg"), encoding="utf-8").read().replace('rx="14"', 'rx="0"')
        pg.set_viewport_size({"width": 180, "height": 180})
        pg.set_content(f"<style>body{{margin:0}}svg{{display:block;width:180px;height:180px}}</style>{icon}")
        pg.screenshot(path=os.path.join(ROOT, "assets", "apple-touch-icon.png"))
        print("assets/apple-touch-icon.png")
        b.close()


if __name__ == "__main__":
    main()
