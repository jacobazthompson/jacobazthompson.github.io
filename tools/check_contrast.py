"""Check every map color in js/config.js against the dark basemap.
WCAG 1.4.11 asks for 3:1 for meaningful graphics, and 1.4.3 asks for 4.5:1 for text."""
import json, re, sys
from pathlib import Path
FILL_OPACITY = 0.9  # fills are drawn at this opacity, so check the blended color

def rgb(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def blend(top, under, a): return [a * t + (1 - a) * u for t, u in zip(rgb(top), rgb(under))]
def lum(c):
    c = [v / 255 for v in c]; c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)

src = (Path(__file__).resolve().parent.parent / "js" / "config.js").read_text(encoding="utf-8")
palette = json.loads(re.search(r"/\*palette\*/(.*?)/\*end\*/", src, re.S).group(1))
ok = True
def row(name, r, need):
    global ok
    ok &= r >= need
    print(f"  {name:<34} {r:5.2f}:1  (needs {need}){'' if r >= need else '  <-- FAIL'}")
c = palette; land = rgb(c["land"]); EDGE = rgb("#1b1613")
for ramp in ("green", "ndvi"):
    for i, h in enumerate(c[ramp]): row(f"{ramp} {i + 1} {h}", ratio(blend(h, c["land"], FILL_OPACITY), land), 3)
row(f"purple counties {c['purple']}", ratio(blend(c["purple"], c["land"], FILL_OPACITY), land), 3)
for k in ("accent", "orange"):
    row(f"{k} {c[k]}", ratio(rgb(c[k]), land), 3)
    row(f"{k} against its dark edge", ratio(rgb(c[k]), EDGE), 3)
row("outlines (ink)", ratio(rgb(c["ink"]), land), 3)
row("muted text on the page", ratio(rgb(c["mute"]), rgb(c["bg"])), 4.5)
row("text on the orange bands", ratio(EDGE, rgb(c["accent"])), 4.5)
print("all pass" if ok else "SOME FAIL"); sys.exit(not ok)
