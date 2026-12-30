"""Make seamless topographic contour tiles (SVG) from a periodic synthetic terrain, using marching squares."""
import numpy as np, sys
S = 600; N = 150  # tile size (px), grid cells
rng = np.random.default_rng(7)
x = np.linspace(0, 1, N + 1); X, Y = np.meshgrid(x, x)
Z = np.zeros_like(X)
for _ in range(14):  # integer frequencies keep the tile seamless
    fx, fy = rng.integers(-3, 4, 2)
    if fx == 0 and fy == 0: continue
    a = rng.uniform(0.4, 1.0) / np.hypot(fx, fy); ph = rng.uniform(0, 2 * np.pi)
    Z += a * np.cos(2 * np.pi * (fx * X + fy * Y) + ph)
gy, gx = np.gradient(Z)

def segments(level):
    out = []
    for i in range(N):
        for j in range(N):
            c = [Z[i, j], Z[i, j + 1], Z[i + 1, j + 1], Z[i + 1, j]]
            pts = [(0, 0), (1, 0), (1, 1), (0, 1)]
            cross = []
            for k in range(4):
                a, b = c[k], c[(k + 1) % 4]
                if (a < level) != (b < level):
                    t = (level - a) / (b - a)
                    p, q = pts[k], pts[(k + 1) % 4]
                    cross.append((j + p[0] + t * (q[0] - p[0]), i + p[1] + t * (q[1] - p[1])))
            if len(cross) == 2: out.append((cross[0], cross[1], i, j))
            elif len(cross) == 4: out += [(cross[0], cross[1], i, j), (cross[2], cross[3], i, j)]
    return out

f = S / N
levels = np.linspace(Z.min(), Z.max(), 16)[1:-1]
def svg(color, hachure, opacity=1, widths=(1.4, 0.8)):
    lines, ticks = [], []
    for n, lv in enumerate(levels):
        idx = n % 4 == 0
        segs = segments(lv)
        d = "".join(f"M{a[0]*f:.1f} {a[1]*f:.1f}L{b[0]*f:.1f} {b[1]*f:.1f}" for a, b, i, j in segs)
        lines.append(f'<path d="{d}" stroke-width="{widths[0] if idx else widths[1]}"/>')
        if hachure and n % 2 == 0:
            for k, (a, b, i, j) in enumerate(segs):
                if k % 3: continue
                mx, my = (a[0] + b[0]) / 2 * f, (a[1] + b[1]) / 2 * f
                dx, dy = -gx[i, j], -gy[i, j]; m = np.hypot(dx, dy) or 1
                ticks.append(f"M{mx:.1f} {my:.1f}l{dx/m*7:.1f} {dy/m*7:.1f}")
    t = f'<path d="{"".join(ticks)}" stroke-width="0.8"/>' if ticks else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">'
            f'<g fill="none" stroke="{color}" stroke-opacity="{opacity}" stroke-linecap="round">{"".join(lines)}{t}</g></svg>')

out = sys.argv[1]
open(out + "/topo-hachure.svg", "w").write(svg("#ff8c42", True))
open(out + "/topo-lines.svg", "w").write(svg("#8a7a66", False, 0.16))
open(out + "/topo-name.svg", "w").write(svg("#ff8c42", False, 1, (3, 1.7)))
