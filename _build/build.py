"""Builds the static pages of randesolution.com.

Run from the repository root:   python _build/build.py
Edit the text in content.py, then run this again and commit the generated
files. Folders starting with "_" are not published by GitHub Pages.

To add a browser game:
  1. Put the game in play/<slug>/index.html (plus its files).
  2. Put a 16:10 picture at assets/demos/<slug>.webp.
  3. Add an entry to DEMOS in content.py and run this script.
"""
import html, os, sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from content import SITE, LANGS, PAGES, NO_MENU, T, TOOLS, GAMES, DEMOS, SERVICES  # noqa: E402

e = html.escape
CUR = ' aria-current="page"'


def url(lang, page):
    """Site path of a page in a language, e.g. /zh/tools/."""
    prefix = "" if lang == "en" else "/" + lang
    return prefix + ("/" if page == "home" else "/games/rankings/" if page == "rankings" else f"/{page}/")


def out_path(lang, page):
    p = url(lang, page).strip("/")
    return os.path.join(ROOT, p, "index.html") if p else os.path.join(ROOT, "index.html")


def jsonld(lang, page):
    import json
    t = T[lang]
    data = None
    if page == "home":
        data = {"@context": "https://schema.org", "@type": "Organization", "name": SITE["name"],
                "url": SITE["base"] + "/", "email": SITE["email"], "logo": SITE["base"] + "/assets/apple-touch-icon.png",
                "areaServed": "CA", "description": t["desc"]["home"]}
    elif page == "tools":
        data = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "item": {
                "@type": "SoftwareApplication", "name": k["name"], "operatingSystem": "Windows 10, Windows 11",
                "applicationCategory": "BusinessApplication", "image": SITE["base"] + "/assets/" + k["img"],
                "description": t["tools"][k["id"]]["p"], "url": k["url"],
                "offers": {"@type": "Offer", "price": str(k["price"]), "priceCurrency": "USD", "url": k["url"]}}}
            for i, k in enumerate(TOOLS)]}
    if not data:
        return ""
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>\n"


def head(lang, page):
    t = T[lang]
    title = t["title"][page]
    desc = t["desc"][page]
    full = title if page == "home" else f"{title} · {SITE['name']}"
    alts = "\n".join(
        f'<link rel="alternate" hreflang="{LANGS[l]["hreflang"]}" href="{SITE["base"]}{url(l, page)}">'
        for l in LANGS)
    return f"""<!DOCTYPE html>
<html lang="{LANGS[lang]['html']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE['base']}{url(lang, page)}">
{alts}
<link rel="alternate" hreflang="x-default" href="{SITE['base']}{url('en', page)}">
<meta name="theme-color" content="#06161D">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{e(SITE['name'])}">
<meta property="og:title" content="{e(full)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE['base']}{url(lang, page)}">
<meta property="og:image" content="{SITE['base']}/assets/share-{lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(t['share_alt'])}">
<meta property="og:locale" content="{LANGS[lang]['og']}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={SITE['version']}">
<script src="/assets/aurora.js?v={SITE['version']}" defer></script>
{jsonld(lang, page)}</head>
<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
"""


def nav(lang, page):
    t = T[lang]
    items = "".join(
        f'<a href="{url(lang, p)}"{CUR if p == page else ""}>{e(t["nav"][p])}</a>'
        for p in PAGES if p not in NO_MENU)
    other = [l for l in LANGS if l != lang]
    switch = "".join(
        f'<a class="lang" href="{url(l, page if page in PAGES else "home")}" hreflang="{LANGS[l]["hreflang"]}" lang="{LANGS[l]["html"]}">{e(LANGS[l]["label"])}</a>'
        for l in other)
    return f"""  <nav aria-label="{e(t['nav_label'])}">
   <a class="name" href="{url(lang, 'home')}">{e(SITE['name'])}</a>
   <div class="menu">{items}{switch}</div>
  </nav>
"""


def pagehead(lang, page, extra=""):
    t = T[lang]
    h = t["head"][page]
    return f"""<header class="top">
 <div class="wrap">
{nav(lang, page)}  <div class="pagehead">
   <span class="eyebrow">{e(h['eyebrow'])}</span>
   <h1>{e(h['h1'])}</h1>
   <p>{e(h['p'])}</p>{extra}
  </div>
 </div>
</header>
"""


def footer(lang):
    t = T[lang]
    links = "".join(f'<a href="{url(lang, p)}">{e(t["nav"][p])}</a>' for p in PAGES if p not in NO_MENU)
    return f"""<footer id="contact">
 <div class="wrap">
  <h2>{e(t['foot_h'])}</h2>
  <p class="sub">{e(t['foot_p'])}</p>
  <a class="mail" href="mailto:{SITE['email']}">{SITE['email']}</a>
  <div class="legal"><nav aria-label="{e(t['foot_nav'])}">{links}</nav></div>
 </div>
</footer>
"""


def tool_cards(lang):
    t = T[lang]
    out = []
    for k in TOOLS:
        x = t["tools"][k["id"]]
        out.append(f"""    <article class="card{' kit' if k.get('kit') else ''}">
     <img src="/assets/{k['img']}" width="480" height="480" loading="lazy" alt="{e(x['alt'])}">
     <div>
      <h3>{e(k['name'])}</h3>
      <p>{e(x['p'])}</p>
      <div class="buy"><span class="price">${k['price']}</span><a class="btn" href="{k['url']}" aria-label="{e(t['buy_label'].format(name=k['name']))}">{e(t['buy'])}</a></div>
     </div>
    </article>""")
    return "\n".join(out)


def game_articles(lang):
    t = T[lang]
    out = []
    for g in GAMES:
        x = t["games"][g["id"]]
        play = "https://play.google.com/store/apps/details?id=" + g["pkg"]
        out.append(f"""   <article class="mgame">
    <div class="mshot {g['cls']}"><img src="/assets/{g['img']}" width="540" height="960" loading="lazy" alt="{e(x['alt'])}"></div>
    <div class="mtext">
     <h3>{e(g['name'])}</h3>
     <p>{e(x['p'])}</p>
     <p class="fine">{e(x['fine'])}</p>
    </div>
    <div class="mlinks"><a class="btn" href="{play}" aria-label="{e(t['play_label'].format(name=g['name']))}">{e(t['play'])}</a><a href="/{g['privacy']}{'#zh' if lang == 'zh' else ''}" aria-label="{e(t['privacy_label'].format(name=g['name']))}">{e(t['privacy'])}</a></div>
   </article>""")
    return "\n".join(out)


def top3(lang, slug):
    """The three best players on a game card. assets/rank.js fills it in, and hides it if the scores cannot be reached."""
    r = T[lang]["ranks"]
    if slug not in r["what"]:
        return ""
    return f'<div class="top3"><b>{e(r["top"])}</b><small>{e(r["what"][slug])}</small><ol data-rank="{slug}" data-top="3"><li></li><li></li><li></li></ol></div>'


def demo_section(lang):
    if not DEMOS:
        return ""
    t = T[lang]
    cards = []
    for d in DEMOS:
        tags = [t["demo_tag"]]
        if d.get("needs"):
            tags.append(t["demo_needs"][d["needs"]])
        if d.get("age"):
            tags.append(t["demo_age"].format(n=d["age"]))
        tag_html = "".join(f'<li>{e(x)}</li>' for x in tags)
        cards.append(f"""   <a class="demo" href="/play/{d['slug']}/">
    <img src="/assets/demos/{d['slug']}.webp" width="1280" height="800" loading="lazy" alt="">
    <div><h3>{e(d['name'])}</h3><p>{e(d['text'].get(lang, d['text']['en']))}</p><ul class="tags">{tag_html}</ul>{top3(lang, d['slug'])}<span class="btn">{e(t['demo_go'])}</span></div>
   </a>""")
    one = " one" if len(cards) == 1 else ""
    cards = "\n".join(cards)
    return f"""<section class="demos" id="demos" aria-labelledby="demos-h">
 <div class="wrap">
  <h2 id="demos-h">{e(t['demos_h'])}</h2>
  <p class="lead">{e(t['demos_p'])}</p>
  <div class="demo-grid{one}">
{cards}
  </div>
  <p class="torank"><a class="btn" href="{url(lang, 'rankings')}">{e(t['ranks']['go'])}</a></p>
 </div>
</section>
<script src="/assets/rank.js?v={SITE['version']}" data-page defer></script>
"""


def area_pics(area):
    """Decorative pictures at the bottom of a home page card."""
    pics = {"tools": [(k["img"], 480, 480) for k in TOOLS if not k.get("kit")][:3],
            "games": [(g["img"], 540, 960) for g in (GAMES[1], GAMES[-1], GAMES[0])]}.get(area)
    if not pics:
        return ""
    return '<span class="pics" aria-hidden="true">' + "".join(
        f'<img src="/assets/{i}" width="{w}" height="{hh}" loading="lazy" alt="">' for i, w, hh in pics) + "</span>"


def page_home(lang):
    t = T[lang]
    h = t["home"]
    areas = "\n".join(
        f"""   <a class="area a-{a}" href="{url(lang, p)}"><h3>{e(h['areas'][a]['h'])}</h3><p>{e(h['areas'][a]['p'])}</p><span class="go">{e(h['areas'][a]['go'])}</span>{area_pics(a)}</a>"""
        for a, p in (("tools", "tools"), ("games", "games"), ("work", "services")))
    ticks = "".join(f"<li>{e(x)}</li>" for x in h["band_list"])
    # Old one-page links such as /#games keep working.
    redirect = "" if lang != "en" else """<script>
(function(){var m={"#games":"/games/","#tools":"/tools/"};var h=location.hash;if(m[h])location.replace(m[h]);})();
</script>
"""
    return head(lang, "home") + redirect + f"""<header class="top home">
 <div class="wrap">
{nav(lang, 'home')}  <div class="hero">
   <div class="say">
    <h1>{e(h['h1'])}</h1>
    <p>{e(h['p'])}</p>
    <div class="links"><a class="btn" href="{url(lang, 'services')}">{e(h['cta1'])}</a><a href="#what">{e(h['cta2'])}</a></div>
   </div>
   <div class="phones">
    <img src="/assets/duck-play.webp" width="540" height="960" alt="{e(h['alt1'])}">
    <img src="/assets/deepvein-play.webp" width="540" height="960" alt="{e(h['alt4'])}">
    <img src="/assets/shell-home.webp" width="540" height="960" alt="{e(h['alt2'])}">
    <img src="/assets/hat-play.webp" width="540" height="960" alt="{e(h['alt3'])}">
   </div>
  </div>
 </div>
</header>
<main id="main">
 <section class="areas" id="what" aria-labelledby="what-h">
  <div class="wrap">
   <h2 id="what-h">{e(h['areas_h'])}</h2>
   <div class="grid4">
{areas}
   </div>
  </div>
 </section>
{demo_section(lang)} <section class="band" aria-labelledby="band-h">
  <div class="wrap">
   <div>
    <h2 id="band-h">{e(h['band_h'])}</h2>
    <p>{e(h['band_p'])}</p>
    <div class="links"><a class="btn" href="{url(lang, 'services')}">{e(h['band_cta'])}</a></div>
   </div>
   <ul class="ticks">{ticks}</ul>
  </div>
 </section>
</main>
""" + footer(lang) + "</body>\n</html>\n"


def page_tools(lang):
    t = T[lang]
    p = t["tools_page"]
    facts = "".join(f"<li>{e(x)}</li>" for x in p["facts"])
    faq = "\n".join(f"  <details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in p["faq"])
    return head(lang, "tools") + pagehead(lang, "tools") + f"""<main id="main">
 <section class="tools" aria-label="{e(p['label'])}">
  <div class="wrap">
   <ul class="facts">{facts}</ul>
   <div class="cards">
{tool_cards(lang)}
   </div>
   <p class="more">{e(p['more'])} <a href="{url(lang, 'services')}">{e(p['more_link'])}</a></p>
  </div>
 </section>
 <section class="faq" aria-labelledby="faq-h">
  <div class="wrap">
  <h2 id="faq-h">{e(p['faq_h'])}</h2>
{faq}
  </div>
 </section>
</main>
""" + footer(lang) + "</body>\n</html>\n"


def page_games(lang):
    t = T[lang]
    return head(lang, "games") + pagehead(lang, "games", f"""
   <div class="links">{'<a class="btn" href="#demos">' + e(t['go_demos']) + '</a>' if DEMOS else ''}<a class="btn ghost" href="#android">{e(t['go_games'])}</a></div>""") + f"""<main id="main">
{demo_section(lang)} <section class="games" id="android" aria-labelledby="gp-h">
 <div class="wrap">
  <h2 id="gp-h">{e(t['games_label'])}</h2>
  <p class="lead">{e(t['games_p'])} <a href="https://play.google.com/store/apps/developer?id=R%26E+Solution">{e(t['all_games'])}</a></p>
  <div class="mgrid">
{game_articles(lang)}
  </div>
 </div>
 </section>
</main>
""" + footer(lang) + "</body>\n</html>\n"


def page_rankings(lang):
    t = T[lang]
    r = t["ranks"]
    js_v = SITE["version"]
    boards = "\n".join(f"""   <article class="rank">
    <h2>{e(d['name'])}</h2>
    <p>{e(r['what'][d['slug']])}</p>
    <ol data-rank="{d['slug']}"><li class="none"><noscript>{e(r['js'])}</noscript></li></ol>
    <a class="btn" href="/play/{d['slug']}/" aria-label="{e(r['play'])}: {e(d['name'])}">{e(r['play'])}</a>
   </article>""" for d in DEMOS if d["slug"] in r["what"])
    boards += f"""
   <article class="rank">
    <h2>{e(r['team'])}</h2>
    <p>{e(r['team_what'])}</p>
    <ol data-rank="clock-of-chaos-team"><li class="none"></li></ol>
    <a class="btn" href="/play/clock-of-chaos/" aria-label="{e(r['play'])}: {e(r['team'])}">{e(r['play'])}</a>
   </article>"""
    return head(lang, "rankings") + pagehead(lang, "rankings", f"""
   <div class="links"><a class="btn ghost" href="{url(lang, 'games')}">{e(r['back'])}</a></div>""") + f"""<main id="main">
 <section class="ranks" aria-label="{e(t['head']['rankings']['h1'])}">
  <div class="wrap">
   <div class="rank-you"><h2>{e(r['you'])}</h2><div id="rank-me"></div></div>
   <div class="rank-grid">
{boards}
   </div>
   <div class="rank-note"><h2>{e(r['note_h'])}</h2><p>{e(r['note'])}</p></div>
  </div>
 </section>
</main>
""" + footer(lang) + f'<script src="/assets/rank.js?v={js_v}" data-page defer></script>\n</body>\n</html>\n'


ICONS = {
    "web": '<path d="M3 5h18v14H3z"/><path d="M3 9h18"/>',
    "tool": '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5"/>',
    "data": '<path d="M4 5h16M4 12h16M4 19h16"/><path d="M9 5v14"/>',
    "app": '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    "fix": '<path d="M4 20l7-7"/><path d="M14 4a5 5 0 0 0 6 6l-3 3-6-6z"/>',
}


def page_services(lang):
    t = T[lang]
    s = t["services"]
    svcs = "\n".join(
        f"""   <article class="svc"><div class="ic"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1B1A2E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICONS[k]}</svg></div><h3>{e(s['items'][k]['h'])}</h3><p>{e(s['items'][k]['p'])}</p></article>"""
        for k in SERVICES)
    steps = "\n".join(f"   <li><h3>{e(h)}</h3><p>{e(p)}</p></li>" for h, p in s["steps"])
    brief = "".join(f"<li>{e(x)}</li>" for x in s["brief_list"])
    subject = s["mail_subject"]
    from urllib.parse import quote
    mailto = f"mailto:{SITE['email']}?subject={quote(subject)}"
    return head(lang, "services") + pagehead(lang, "services") + f"""<main id="main">
 <section class="offer" aria-labelledby="offer-h">
  <div class="wrap">
   <h2 id="offer-h">{e(s['offer_h'])}</h2>
   <div class="grid3">
{svcs}
   </div>
  </div>
 </section>
 <section class="steps" aria-labelledby="steps-h">
  <div class="wrap">
   <h2 id="steps-h">{e(s['steps_h'])}</h2>
   <ol>
{steps}
   </ol>
  </div>
 </section>
 <section class="brief" aria-labelledby="brief-h">
  <div class="wrap">
   <div>
    <h2 id="brief-h">{e(s['brief_h'])}</h2>
    <p>{e(s['brief_p'])}</p>
    <div class="links"><a class="btn" href="{mailto}">{e(s['brief_cta'])}</a></div>
   </div>
   <ul class="ticks">{brief}</ul>
  </div>
 </section>
</main>
""" + footer(lang) + "</body>\n</html>\n"


def page_404():
    t = T["en"]
    rows = "".join(
        f'<p lang="{LANGS[l]["html"]}" style="margin-top:14px"><a href="{url(l, "home")}">{e(T[l]["nf_link"])}</a></p>' for l in LANGS)
    return head("en", "home").replace("<title>", "<title>404 · ", 1).replace(
        '<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"', 1) + f"""<header class="top">
 <div class="wrap">
{nav("en", "404")}  <div class="pagehead">
   <span class="eyebrow">404</span>
   <h1>{e(t['nf_h'])}</h1>
   <p lang="zh-Hans" style="margin-top:14px">{e(T['zh']['nf_h'])}</p>
   <p lang="fr-CA" style="margin-top:6px">{e(T['fr']['nf_h'])}</p>
   {rows}
  </div>
 </div>
</header>
<main id="main"></main>
""" + footer("en") + "</body>\n</html>\n"


BUILDERS = {"home": page_home, "tools": page_tools, "games": page_games, "services": page_services, "rankings": page_rankings}


def main():
    written = []
    for lang in LANGS:
        for page in PAGES:
            path = out_path(lang, page)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w", encoding="utf-8", newline="\n") as f:
                f.write(BUILDERS[page](lang))
            written.append(os.path.relpath(path, ROOT))
    today = date.today().isoformat()
    urls = []
    for page in PAGES:
        for lang in LANGS:
            alts = "".join(
                f'<xhtml:link rel="alternate" hreflang="{LANGS[l]["hreflang"]}" href="{SITE["base"]}{url(l, page)}"/>'
                for l in LANGS)
            urls.append(f"<url><loc>{SITE['base']}{url(lang, page)}</loc><lastmod>{today}</lastmod>{alts}</url>")
    for pp in ("duckduckduck/privacy.html", "lasthatstanding/privacy-policy.html", "shellnotecove/privacy-policy.html",
               "deepveinrng/privacy-policy.html"):
        urls.append(f"<url><loc>{SITE['base']}/{pp}</loc><lastmod>{today}</lastmod></url>")
    for d in DEMOS:
        urls.append(f"<url><loc>{SITE['base']}/play/{d['slug']}/</loc><lastmod>{today}</lastmod></url>")
    with open(os.path.join(ROOT, "404.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(page_404())
    written.append("404.html")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
                + "\n".join(urls) + "\n</urlset>\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"User-agent: *\nAllow: /\nSitemap: {SITE['base']}/sitemap.xml\n")
    print("\n".join(written + ["sitemap.xml", "robots.txt"]))


if __name__ == "__main__":
    main()
