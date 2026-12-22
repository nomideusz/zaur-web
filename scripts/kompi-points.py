"""Packs Kompi's public points into the map toy's file (src/lib/play/points.json).

Reads kompi.pl/api/points once, tile by tile, and keeps what the toy draws: where a
point is (to about 100 m), whose it is and in which town. Points follow a Hilbert
curve and are stored as steps from the one before, so the served file is small.

It also keeps Poland's outline (Natural Earth, public domain, by way of world-atlas), so
the toy knows a place over the border from an empty one, and measures the loneliest spot.

    python3 scripts/kompi-points.py [cached.json]
"""

import datetime
import json
import math
import sys
import urllib.request
from collections import Counter
from pathlib import Path

OUT = Path(__file__).parent.parent / 'src/lib/play/points.json'
WEST, NORTH = 14.0, 55.0
# Degrees per step: about 100 m each way at Poland's latitude.
DX, DY = 0.0015, 0.0009


def tile(n, s, e, w, depth=0):
    url = f'https://kompi.pl/api/points?n={n}&s={s}&e={e}&w={w}&limit=5000'
    req = urllib.request.Request(url, headers={'user-agent': 'zaur-web map build'})
    got = json.load(urllib.request.urlopen(req, timeout=30))
    if got['truncated'] and depth < 6:
        lat, lng = (n + s) / 2, (e + w) / 2
        for box in ((n, lat, e, lng), (n, lat, lng, w), (lat, s, e, lng), (lat, s, lng, w)):
            yield from tile(*box, depth + 1)
    else:
        yield from got['points']


def hilbert(x, y, order=13):
    d, s = 0, 1 << (order - 1)
    while s:
        rx, ry = int(x & s > 0), int(y & s > 0)
        d += s * s * ((3 * rx) ^ ry)
        if not ry:
            if rx:
                x, y = s - 1 - (x & (s - 1)), s - 1 - (y & (s - 1))
            x, y = y, x
        s >>= 1
    return d


def steps(values):
    out, last = [], 0
    for v in values:
        out.append(v - last)
        last = v
    return out


def outline():
    """Poland's border as (lng, lat), from the TopoJSON's shared arcs."""
    url = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-10m.json'
    topo = json.load(urllib.request.urlopen(url, timeout=60))
    (sx, sy), (tx, ty) = topo['transform']['scale'], topo['transform']['translate']
    poland = next(g for g in topo['objects']['countries']['geometries'] if g.get('id') == '616')
    ring = []
    for i in poland['arcs'][0]:
        x = y = 0
        arc = []
        for dx, dy in topo['arcs'][i if i >= 0 else ~i]:
            x, y = x + dx, y + dy
            arc.append((x * sx + tx, y * sy + ty))
        ring += (arc if i >= 0 else arc[::-1])[1 if ring else 0:]
    return ring


# Kilometres on a flat sheet laid at Poland's middle, as in Points.svelte.
KM = 111.32
KX = KM * math.cos(math.radians(52))


def simpler(line, slack=0.35):
    """Douglas-Peucker: drops the turns that move the line by less than `slack` km."""
    if len(line) < 3:
        return line
    (ax, ay), (bx, by) = line[0], line[-1]
    far, at = 0, 0
    length = math.hypot(bx - ax, by - ay)
    for i, (x, y) in enumerate(line[1:-1], 1):
        d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length if length else math.hypot(x - ax, y - ay)
        if d > far:
            far, at = d, i
    return simpler(line[: at + 1], slack)[:-1] + simpler(line[at:], slack) if far > slack else [line[0], line[-1]]


def loneliest(points, ring):
    """How far the emptiest place inside the outline is from a point, in km."""
    cells = {}
    for x, y in points:
        cells.setdefault((int(x // 10), int(y // 10)), []).append((x, y))

    def nearest(x, y):
        cx, cy, best = int(x // 10), int(y // 10), 1e9
        for r in range(20):
            if best <= (r - 1) * 10:
                break
            for a in range(-r, r + 1):
                for b in (range(-r, r + 1) if abs(a) == r else (-r, r)):
                    for px, py in cells.get((cx + a, cy + b), ()):
                        best = min(best, math.hypot(px - x, py - y))
        return best

    def spans(y):
        """Where a line across the sheet at `y` is inside."""
        cuts = sorted(ax + (y - ay) * (bx - ax) / (by - ay) for (ax, ay), (bx, by) in zip(ring, ring[1:] + ring[:1]) if (ay > y) != (by > y))
        return list(zip(cuts[::2], cuts[1::2]))

    def search(top, bottom, left, right, step):
        y = top
        while y <= bottom:
            for a, b in spans(y):
                x = max(a, left)
                while x <= min(b, right):
                    yield nearest(x, y), x, y
                    x += step
            y += step

    ys = [y for _, y in ring]
    xs = [x for x, _ in ring]
    # The whole country coarsely, then closer round its five emptiest corners.
    best, corners = 0, sorted(search(min(ys), max(ys), min(xs), max(xs), 3), reverse=True)[:5]
    for _, x, y in corners:
        best = max(best, max(search(y - 5, y + 5, x - 5, x + 5, 0.25))[0])
    return round(best, 1)


def main():
    if len(sys.argv) > 1:
        points = json.loads(Path(sys.argv[1]).read_text())
    else:
        points = list({p['slug']: p for p in tile(55.0, 48.9, 24.4, 14.0)}.values())
    names = [n for n, _ in Counter(p['name'] for p in points).most_common(300)]
    towns = [c for c, _ in Counter(p['city'] for p in points).most_common()]
    name_at = {n: i + 1 for i, n in enumerate(names)}
    town_at = {c: i for i, c in enumerate(towns)}
    rows = sorted(
        ((round((p['lng'] - WEST) / DX), round((NORTH - p['lat']) / DY), name_at.get(p['name'], 0), town_at[p['city']]) for p in points),
        key=lambda r: hilbert(r[0], r[1]),
    )
    xs, ys, ns, cs = zip(*rows)
    border = simpler([((lng - WEST) * KX, (NORTH - lat) * KM) for lng, lat in outline()])
    edge = [(round(x / KX / DX), round(y / KM / DY)) for x, y in border[:-1]]
    record = loneliest([(x * DX * KX, y * DY * KM) for x, y in zip(xs, ys)], [(x * DX * KX, y * DY * KM) for x, y in edge])
    OUT.write_text(
        json.dumps(
            {
                'read': datetime.date.today().isoformat(),
                'west': WEST, 'north': NORTH, 'dx': DX, 'dy': DY,
                'x': steps(xs), 'y': steps(ys), 'n': ns, 'c': cs,
                'names': ['', *names], 'towns': towns,
                'edge': {'x': steps([x for x, _ in edge]), 'y': steps([y for _, y in edge])}, 'record': record,
            },
            ensure_ascii=False, separators=(',', ':'),
        )
    )
    print(f'{len(rows)} points, {len(towns)} towns, {len(edge)} border turns, loneliest {record} km, {OUT.stat().st_size // 1024} KB')


main()
