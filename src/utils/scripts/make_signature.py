#!/usr/bin/env python3
"""
Turn a handwriting font into single-stroke "pen" paths for an SVG draw-on animation.

  python make_signature.py "Varun Hosapet" MrDeHaviland-Regular.ttf signaturePaths.js

Pipeline: render text -> skeletonize (centre line) -> prune spurs -> order strokes
left to right like a pen -> smooth -> Catmull-Rom Bezier path data.
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from skimage.morphology import skeletonize
from skimage.measure import approximate_polygon
from skan import Skeleton, summarize

TEXT = sys.argv[1] if len(sys.argv) > 1 else "Varun Hosapet"
FONT = sys.argv[2] if len(sys.argv) > 2 else "MrDeHaviland-Regular.ttf"
OUT = sys.argv[3] if len(sys.argv) > 3 else "signaturePaths.js"
SIZE, PAD = 420, 70
SPUR = 11          # prune end-branches shorter than this (px)
SIGMA = 2.2        # smoothing along the stroke
TOL = 0.9          # polyline simplification (px)

# ---------- render ----------
font = ImageFont.truetype(FONT, SIZE)
l, t, r, b = font.getbbox(TEXT)
img = Image.new("L", (r - l + PAD * 2, b - t + PAD * 2), 0)
ImageDraw.Draw(img).text((PAD - l, PAD - t), TEXT, font=font, fill=255)
mask = np.array(img) > 127
dt = ndi.distance_transform_edt(mask)

# ---------- skeleton + spur pruning ----------
skel = skeletonize(mask)
for _ in range(3):
    sk = Skeleton(skel)
    df = summarize(sk, separator="-")
    kill = False
    for i, row in df.iterrows():
        if row["branch-type"] == 1 and row["branch-distance"] < SPUR:
            pts = sk.path_coordinates(i)
            end = pts[0] if sk.degrees[int(row["node-id-src"])] == 1 else pts[-1]
            for p in pts:
                if tuple(p) != tuple(sk.coordinates[int(row["node-id-dst"])] if sk.degrees[int(row["node-id-src"])] == 1 else sk.coordinates[int(row["node-id-src"])]):
                    skel[int(p[0]), int(p[1])] = False
            kill = True
    skel = skeletonize(skel)
    if not kill:
        break

sk = Skeleton(skel)
df = summarize(sk, separator="-")
stroke_w = float(2 * np.median(dt[skel]))

# ---------- branches as (src, dst, polyline[x,y]) ----------
branches = []
for i, row in df.iterrows():
    src, dst = int(row["node-id-src"]), int(row["node-id-dst"])
    xy = sk.path_coordinates(i)[:, ::-1].astype(float)        # (x, y)
    s_xy = sk.coordinates[src][::-1]
    if np.hypot(*(xy[0] - s_xy)) > np.hypot(*(xy[-1] - s_xy)):
        xy = xy[::-1]
    branches.append(dict(src=src, dst=dst, xy=xy, comp=int(row["skeleton-id"])))

def direction(poly, at_end, n=8):
    seg = poly[-n:] if at_end else poly[:n]
    v = seg[-1] - seg[0] if at_end else seg[-1] - seg[0]
    return v / (np.hypot(*v) + 1e-9)

# ---------- order strokes like a pen ----------
comps = {}
for k, br in enumerate(branches):
    comps.setdefault(br["comp"], []).append(k)
comp_order = sorted(comps, key=lambda c: min(branches[k]["xy"][:, 0].min() for k in comps[c]))

strokes = []
for c in comp_order:
    ids = comps[c]
    inc = {}
    for k in ids:
        inc.setdefault(branches[k]["src"], []).append(k)
        inc.setdefault(branches[k]["dst"], []).append(k)
    node_xy = {}
    for k in ids:
        node_xy[branches[k]["src"]] = branches[k]["xy"][0]
        node_xy[branches[k]["dst"]] = branches[k]["xy"][-1]
    deg = {n: len(v) for n, v in inc.items()}
    ends = [n for n in inc if deg[n] == 1]
    start = min(ends or inc, key=lambda n: node_xy[n][0])
    visited, seen_nodes = set(), {start}
    while len(visited) < len(ids):
        cur = start
        poly, heading = None, None
        while True:
            opts = [k for k in inc[cur] if k not in visited]
            if not opts:
                break
            def oriented(k):
                br = branches[k]
                return br["xy"] if br["src"] == cur else br["xy"][::-1]
            if heading is None:
                k = min(opts, key=lambda k: oriented(k)[:, 0].mean())
            else:
                k = max(opts, key=lambda k: float(np.dot(direction(oriented(k), False), heading)))
            visited.add(k)
            pts = oriented(k)
            poly = pts if poly is None else np.vstack([poly, pts[1:]])
            heading = direction(pts, True)
            br = branches[k]
            cur = br["dst"] if br["src"] == cur else br["src"]
            seen_nodes.add(cur)
        if poly is not None and len(poly) > 2:
            strokes.append(poly)
        rest = [n for n in seen_nodes if any(k not in visited for k in inc[n])]
        if rest:
            start = min(rest, key=lambda n: node_xy[n][0])
        elif len(visited) < len(ids):
            left = [k for k in ids if k not in visited]
            start = branches[min(left, key=lambda k: branches[k]["xy"][:, 0].min())]["src"]
            seen_nodes.add(start)

# ---------- smooth + Bezier ----------
def smooth(p):
    if len(p) < 6:
        return p
    q = np.column_stack([ndi.gaussian_filter1d(p[:, 0], SIGMA, mode="nearest"),
                         ndi.gaussian_filter1d(p[:, 1], SIGMA, mode="nearest")])
    q[0], q[-1] = p[0], p[-1]
    return q

def bezier(p):
    p = approximate_polygon(p, TOL)
    if len(p) < 3:
        return "M{:.1f} {:.1f}L{:.1f} {:.1f}".format(*p[0], *p[-1])
    P = np.vstack([p[0], p, p[-1]])
    d = "M{:.1f} {:.1f}".format(*p[0])
    for i in range(1, len(P) - 2):
        c1 = P[i] + (P[i + 1] - P[i - 1]) / 6
        c2 = P[i + 1] - (P[i + 2] - P[i]) / 6
        d += "C{:.1f} {:.1f} {:.1f} {:.1f} {:.1f} {:.1f}".format(*c1, *c2, *P[i + 1])
    return d

smoothed = [smooth(s) for s in strokes]
allp = np.vstack(smoothed)
m = stroke_w
x0, y0 = allp[:, 0].min() - m, allp[:, 1].min() - m
x1, y1 = allp[:, 0].max() + m, allp[:, 1].max() + m
paths = [bezier(s - [x0, y0]) for s in smoothed]
w, h = x1 - x0, y1 - y0

js = "/* Generated by make_signature.py - font: {} - text: {} */\nexport const SIGNATURE = {};\n".format(
    FONT, TEXT, json.dumps(dict(viewBox="0 0 {:.0f} {:.0f}".format(w, h), width=round(w), height=round(h),
                                strokeWidth=round(stroke_w, 2), paths=paths), indent=1))
open(OUT, "w").write(js)
print("strokes:", len(paths), "viewBox:", round(w), round(h), "stroke:", round(stroke_w, 2), "bytes:", len(js))
json.dump(dict(viewBox=[w, h], sw=stroke_w, paths=paths), open("sig.json", "w"))