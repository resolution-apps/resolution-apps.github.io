"""Builds the game privacy policy pages.

The policy text lives in _build/privacy/<game>.<lang>.html (edit it there).
This script only wraps that text in the site design; it never changes it.
Run from the repository root:  python _build/privacy.py
"""
import html, os, re
from content import SITE

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
e = html.escape

LANG_NAMES = {"en": ("en", "English"), "zh": ("zh-Hans", "简体中文")}

GAMES = {
    "duck": {"name": "Duck Duck Duck!", "out": "duckduckduck/privacy.html", "img": "duck.webp", "cls": "duck",
             "pkg": "io.github.resolutionapps.duckduckduck",
             "glance": {}},  # the policy already opens with "The short version"
    "hat": {"name": "Last Hat Standing", "out": "lasthatstanding/privacy-policy.html", "img": "hat.webp", "cls": "hat",
            "pkg": "io.github.resolutionapps.lasthatstanding",
            "glance": {"en": ["No account, no sign-up", "Progress and your puzzles stay on your device", "Ads through Google AdMob, with consent where the law requires it"],
                       "zh": ["无需注册账号", "进度和自制题目都保存在你的设备上", "通过 Google AdMob 展示广告，法律要求的地区会先征求同意"]}},
    "shell": {"name": "Shellnote Cove", "out": "shellnotecove/privacy-policy.html", "img": "shell.webp", "cls": "shell",
              "pkg": "io.github.resolutionapps.shellnotecove",
              "glance": {"en": ["No account, no sign-up", "Progress stays on your device", "Ads through Google AdMob; payments handled by Google Play"],
                         "zh": ["无需注册账号", "进度保存在你的设备上", "通过 Google AdMob 展示广告；付款由 Google Play 处理"]}},
    "deepvein": {"name": "Deep Vein RNG", "out": "deepveinrng/privacy-policy.html", "img": "deepvein.webp", "cls": "deepvein",
                 "pkg": "io.github.resolutionapps.deepveinrng",
                 "glance": {"en": ["No account, no sign-up", "Progress and items stay on your device", "Ads through Google AdMob, removable with a purchase; leaderboards only if you use Google Play Games"],
                            "zh": ["无需注册账号", "进度和物品保存在你的设备上", "通过 Google AdMob 展示广告，可内购移除；只有使用 Google Play 游戏时才会上传排行榜成绩"]}},
}

UI = {
    "en": {"label": "Privacy policy", "glance": "At a glance", "toc": "On this page", "play": "Get it on Google Play",
           "back": "All games", "games": "/games/", "contact": "Questions about your privacy?", "top": "Back to top"},
    "zh": {"label": "隐私政策", "glance": "一眼看懂", "toc": "本页目录", "play": "去 Google Play 下载",
           "back": "全部游戏", "games": "/zh/games/", "contact": "对隐私有疑问？", "top": "回到顶部"},
}


def slug(text, i):
    s = re.sub(r"[^a-z0-9]+", "-", html.unescape(re.sub("<[^>]+>", "", text)).lower()).strip("-")
    return s or f"s{i}"


def split(body):
    """Pull the h1 and the date line out of the policy; return them and the rest."""
    h1 = re.search(r"<h1>(.*?)</h1>", body, re.S).group(1)
    body = re.sub(r"<h1>.*?</h1>\s*", "", body, count=1, flags=re.S)
    m = re.search(r'<p class="(?:date|meta)">(.*?)</p>\s*', body, re.S)
    date = m.group(1) if m else ""
    if m:
        body = body.replace(m.group(0), "", 1)
    return h1, date, body


def section(game, lang, prefix):
    body = open(os.path.join(HERE, "privacy", f"{game}.{lang}.html"), encoding="utf-8").read()
    h1, date, rest = split(body)
    toc = []

    def add_id(m):
        i = len(toc)
        sid = f"{prefix}{slug(m.group(1), i)}" if lang == "en" else f"{prefix}s{i + 1}"
        toc.append((sid, m.group(1)))
        return f'<h2 id="{sid}">{m.group(1)}</h2>'

    rest = re.sub(r"<h2>(.*?)</h2>", add_id, rest)
    return h1, date, rest, toc


def page(game):
    g = GAMES[game]
    langs = [l for l in ("en", "zh") if os.path.exists(os.path.join(HERE, "privacy", f"{game}.{l}.html"))]
    blocks, switch = [], ""
    if len(langs) > 1:
        switch = '<div class="pol-switch" role="group" aria-label="Language / 语言">' + "".join(
            f'<a href="#{l}" data-lang="{l}" lang="{LANG_NAMES[l][0]}">{LANG_NAMES[l][1]}</a>' for l in langs) + "</div>"
    for l in langs:
        u = UI[l]
        h1, date, rest, toc = section(game, l, "" if l == "en" else "zh-")
        glance = g["glance"].get(l, [])
        glance_html = ""
        if glance:
            glance_html = f'<aside class="pol-glance" aria-label="{e(u["glance"])}"><h2>{e(u["glance"])}</h2><ul>' + "".join(
                f"<li>{e(x)}</li>" for x in glance) + "</ul></aside>"
        play = (f'<a class="btn" href="https://play.google.com/store/apps/details?id={g["pkg"]}">{e(u["play"])}</a>'
                if g["pkg"] else "")
        img = f'<img src="/assets/{g["img"]}" width="1024" height="500" alt="">' if g["img"] else ""
        toc_html = "".join(f'<li><a href="#{sid}">{t}</a></li>' for sid, t in toc)
        blocks.append(f"""<div class="pol-lang" id="{l}" lang="{LANG_NAMES[l][0]}">
 <section class="pol-hero {g['cls']}">
  <div class="wrap pol-hero-in{'' if g['img'] else ' noimg'}">
   <div>
    <span class="eyebrow">{e(g['name'])} · {e(u['label'])}</span>
    <h1>{h1}</h1>
    <p class="pol-date">{date}</p>
    <div class="links">{play}<a href="{u['games']}">{e(u['back'])}</a></div>
   </div>
   {img}
  </div>
 </section>
 <div class="wrap pol-body">
  <nav class="pol-toc" aria-label="{e(u['toc'])}"><h2>{e(u['toc'])}</h2><ol>{toc_html}</ol></nav>
  <article class="pol-text">
{glance_html}
{rest}
   <p class="pol-top"><a href="#top">{e(u['top'])}</a></p>
  </article>
 </div>
</div>""")
    script = ""
    if len(langs) > 1:
        script = """<script>
(function(){
 var root=document.documentElement,links=document.querySelectorAll('.pol-switch a');
 function show(l){root.setAttribute('data-show',l);root.lang=l==='zh'?'zh-Hans':'en';
  links.forEach(function(a){a.setAttribute('aria-current',a.dataset.lang===l?'true':'false')});}
 var h=location.hash.replace('#',''),pick=/^zh/.test(h)?'zh':(h==='en'?'en':(/^zh/i.test(navigator.language)?'zh':'en'));
 show(pick);
 links.forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();show(a.dataset.lang);history.replaceState(null,'','#'+a.dataset.lang);window.scrollTo(0,0);});});
 window.addEventListener('hashchange',function(){var x=location.hash.replace('#','');if(/^zh/.test(x))show('zh');else if(x&&document.getElementById(x)&&!document.getElementById(x).closest('#zh'))show('en');});
})();
</script>"""
    title = f"{g['name']} · Privacy Policy"
    first = section(game, langs[0], "")
    return f"""<!DOCTYPE html>
<html lang="en" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e('Privacy policy for ' + g['name'] + ', an Android game by R&E Solution.')}">
<link rel="canonical" href="https://randesolution.com/{g['out']}">
<meta name="theme-color" content="#FFD233">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:title" content="{e(title)}">
<meta property="og:url" content="https://randesolution.com/{g['out']}">
<meta property="og:image" content="https://randesolution.com/assets/{g['img'] or 'share-en.png'}">
<link rel="preload" href="/assets/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={SITE['version']}">
</head>
<body class="pol">
<header class="top">
 <div class="wrap">
  <nav aria-label="Main">
   <a class="name" href="/">R&amp;E Solution</a>
   <div class="menu"><a href="/games/">Games</a>{switch}</div>
  </nav>
 </div>
</header>
<main id="main">
{chr(10).join(blocks)}
</main>
<footer class="pol-foot">
 <div class="wrap"><span>R&amp;E Solution</span><a href="mailto:contact@randesolution.com">contact@randesolution.com</a></div>
</footer>
{script}
</body>
</html>
"""


def main():
    for game, g in GAMES.items():
        path = os.path.join(ROOT, g["out"])
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(page(game))
        print(g["out"])


if __name__ == "__main__":
    main()
