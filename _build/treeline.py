"""Draws the spruce treeline under the page header (assets/treeline.svg).

The picture tiles sideways without a seam. The snow at the bottom is white, so
the section after the header must be white too.
Run from the repository root:  python _build/treeline.py
"""
import math, os, random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1800, 190


def snow(x, base, amp, ph):
    k = 2 * math.pi / W
    return base + amp * (math.sin(k * x + ph) + .45 * math.sin(3 * k * x + ph * 2))


def tree(x, y, h, rnd):
    """One spruce: a jagged outline, widest at the bottom."""
    w, n = h * rnd.uniform(.17, .23), max(4, int(h / 13))
    left, right = [], []
    for i in range(1, n + 1):
        t = i / n
        yy = y - h + h * t
        half = w * t ** .85
        left += [(x - half * rnd.uniform(.9, 1.1), yy), (x - half * .55, yy - h / n * .18)]
        right += [(x + half * rnd.uniform(.9, 1.1), yy), (x + half * .55, yy - h / n * .18)]
    pts = [(x, y - h)] + right + [(x, y + 8)] + left[::-1]
    # left side was built tip-first, so its pairs come back in the right order when reversed
    return "M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in pts) + "Z"


def row(seed, base, amp, ph, lo, hi, gap):
    rnd, out, x = random.Random(seed), [], 0
    while x < W:
        clump = .55 + .45 * math.sin(2 * math.pi * x / W * 3 + seed)
        h = rnd.uniform(lo, hi) * (.62 + .5 * max(0, clump))
        for dx in (-W, 0, W):
            if -60 < x + dx < W + 60:
                out.append(tree(x + dx, snow(x, base, amp, ph) + 6, h, random.Random(seed * 1000 + int(x))))
        x += rnd.uniform(*gap)
    return "".join(out)


def ground(base, amp, ph):
    pts = " ".join(f"L{x} {snow(x, base, amp, ph):.1f}" for x in range(0, W + 1, 30))
    return f"M0 {H}{pts}L{W} {H}Z"


svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
       f'<path fill="#0D3A41" d="{row(3, 132, 7, 1.1, 48, 92, (15, 34))}{ground(132, 7, 1.1)}"/>'
       f'<path fill="#041015" d="{row(8, 160, 8, 3.4, 62, 128, (24, 62))}"/>'
       f'<path fill="#fff" d="{ground(160, 8, 3.4)}"/></svg>')
with open(os.path.join(ROOT, "assets", "treeline.svg"), "w", encoding="utf-8", newline="\n") as f:
    f.write(svg)
print("assets/treeline.svg", len(svg))
