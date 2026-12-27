#!/usr/bin/env python3
"""Draws the lessons' and reviews' wide (16:9) pictures: docs/PICTURES.md says what goes in them.

    python tools/pictures.py           draw them all
    python tools/pictures.py --check   fail if one is missing or out of date (GitHub runs this)

A picture goes in art/wide/ when edugame.json has a package with its id, and in art/planned/ until then.
Only Python's standard library is needed. The letters' and the globe's outlines are in tools/shapes.json."""
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHAPES = json.loads((ROOT / "tools" / "shapes.json").read_text(encoding="utf-8"))

# ---------- colours ----------

LINE, CREAM, MOONLIGHT = "#391812", "#fff8ef", "#fff3d6"
STEEL, OLD_HAND, GOLD, ARROW, SECOND = "#1d3b5c", "#8a93a0", "#f7b531", "#c0531c", "#d2491f"
COPPER, COPPER_DARK, COPPER_LIGHT, BAND = "#d9814f", "#8f3f1c", "#ffd2b0", "#b85a2e"
TEAL, LIT, UNLIT, SCREEN = "#23918a", "#ffb53d", "#33200f", "#1a0f0b"

# The sky and the hills through the day: 0 is sunrise, 0.5 noon, 1 sunset, and 1.3 night.
SKY = [
    (0, ["#2c5f77", "#5f9ca0", "#a5bd9f", "#f6c37c", "#ffe2a6"], ["#3a7168", "#275751", "#183f40"]),
    (.18, ["#3f8dab", "#79bcc4", "#b9d8c6", "#f0dfb4", "#f8e7bd"], ["#4f8f76", "#35725f", "#21544b"]),
    (.5, ["#2f86b2", "#5fb0ce", "#98d0d9", "#c4e3dc", "#d5eadd"], ["#5a9f78", "#3d8063", "#285f4e"]),
    (.8, ["#3a7f9f", "#7cb0b0", "#c2c7a0", "#efc788", "#f7d79a"], ["#5a8c66", "#3d6e55", "#275244"]),
    (1, ["#274a60", "#5f7476", "#b9835e", "#ee9a55", "#ffc676"], ["#3c5f58", "#294648", "#193236"]),
    (1.3, ["#0a1a29", "#103243", "#1f505a", "#5b6d63", "#b98a5c"], ["#17404a", "#0f2e38", "#0a2029"]),
]
NIGHT = 1.3
STARS = [(28, 40, 1.8), (96, 24, 1.4), (250, 30, 1.6), (262, 108, 1.3), (410, 22, 1.6), (560, 22, 1.5), (604, 46, 2),
         (622, 104, 1.3), (20, 128, 1.4), (322, 120, 1.5), (346, 52, 1.3), (72, 88, 1.3), (232, 72, 1.2),
         (618, 176, 1.3), (312, 206, 1.2), (286, 170, 1.2)]

GRADIENTS = """\
<radialGradient id="flame" gradientUnits="userSpaceOnUse" cx="0" cy="4.6" r="15.2"><stop offset="0" stop-color="#fff0a8"/><stop offset=".32" stop-color="#fdcb3a"/><stop offset=".62" stop-color="#f59420"/><stop offset=".9" stop-color="#d9611a"/><stop offset="1" stop-color="#c44f16"/></radialGradient>
<linearGradient id="flame-in" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-2.6" y2="8.6"><stop offset="0" stop-color="#ffd766"/><stop offset=".5" stop-color="#fff3d6"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="wax" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#fbeed6"/><stop offset="1" stop-color="#e6c99c"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".35" stop-color="#f59a35" stop-opacity=".55"/><stop offset="1" stop-color="#f08a24" stop-opacity="0"/></radialGradient>
<radialGradient id="light"><stop offset="0" stop-color="#fff0c4" stop-opacity=".85"/><stop offset=".35" stop-color="#ffdf9a" stop-opacity=".4"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
<linearGradient id="copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3a878"/><stop offset=".22" stop-color="#d9814f"/><stop offset=".55" stop-color="#b85f33"/><stop offset=".85" stop-color="#8f3f1c"/><stop offset="1" stop-color="#b85f33"/></linearGradient>
<linearGradient id="copper-in" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a3d1b"/><stop offset=".55" stop-color="#b85f33"/><stop offset="1" stop-color="#e8935f"/></linearGradient>
<radialGradient id="enamel" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#fffdf7"/><stop offset=".7" stop-color="#fdf2dc"/><stop offset="1" stop-color="#ecd6b0"/></radialGradient>
<linearGradient id="wood" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#9a4f2c"/><stop offset=".5" stop-color="#7d3a20"/><stop offset="1" stop-color="#5e2917"/></linearGradient>""".split("\n")


# ---------- simple shapes ----------

def at(cx, cy, r, angle):
    """The point r from (cx, cy), at an angle in degrees clockwise from the top, as on a clock."""
    return cx + r * math.sin(math.radians(angle)), cy - r * math.cos(math.radians(angle))


def circle(x, y, r, fill, stroke="", width=0):
    edge = f' stroke="{stroke}" stroke-width="{width:.1f}"' if stroke else ""
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}"{edge}/>'


def ellipse(x, y, rx, ry, fill, stroke="", width=0):
    edge = f' stroke="{stroke}" stroke-width="{width}"' if stroke else ""
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}"{edge}/>'


def line(a, b, width, colour, cap="round"):
    return (f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{colour}" '
            f'stroke-width="{width:.2f}" stroke-linecap="{cap}"/>')


def path(d, fill="none", **more):
    return f'<path d="{d}" fill="{fill}"' + "".join(f' {k.replace("_", "-")}="{v}"' for k, v in more.items()) + "/>"


def polygon(points):
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in points) + "z"


def mix(a, b, t):
    return "#" + "".join(f"{round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t):02x}" for i in (1, 3, 5))


def outlines(font, text):
    """[(x, path)] for each letter, and the text's width, at 100 units to the em."""
    x, out = 0, []
    for ch in text:
        width, d = SHAPES[font][ch]
        out.append((x, d))
        x += width
    return out, x


def letters(font, text):
    glyphs, width = outlines(font, text)
    return "".join(f'<path transform="translate({x:.2f} 0)" d="{d}"/>' for x, d in glyphs), width


# ---------- the sky ----------

def hills(colours):
    out = ""
    for n, (colour, y) in enumerate(zip(colours, (296, 316, 338))):
        top = "".join(f"L{x} {y + 13 * math.sin(x / 95 + n * 2.1) + 7 * math.sin(x / 41 + n * 1.3):.1f}"
                      for x in range(-10, 661, 10))
        out += path(f"M-10 370{top}L650 370z", colour)
    return out


def sky(t):
    """(the sky, the hills) at a time of day."""
    for (a, sky_a, hills_a), (b, sky_b, hills_b) in zip(SKY, SKY[1:]):
        if a <= t <= b:
            u = (t - a) / (b - a)
            break
    stops = "".join(f'<stop offset="{o}" stop-color="{mix(p, q, u)}"/>' for o, p, q in zip((0, .45, .75, .92, 1), sky_a, sky_b))
    return (f'<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="318">{stops}</linearGradient>'
            '<rect width="640" height="360" fill="url(#sky)"/>', hills([mix(p, q, u) for p, q in zip(hills_a, hills_b)]))


# The pictures look north, so the sun rises on the right (east), is over the middle at noon, and sets on the left (west).
# Its path is x = 320 + 292 cos(pi t), y = 290 - 254 sin(pi t). Each lesson's sun is on it, or moved a little along or
# off it so that more of it shows, but never to the wrong side: better hidden than in the wrong place.
SUNRISE, SUNSET = (0, 616, 280), (1, 42, 282)


def sun(t, x, y):
    low = abs(t - .5) * 2      # 0 at noon, 1 at the horizon
    colour = mix("#fff0b8", "#ffd27a", low) if t < .5 else mix("#fff0b8", "#ff9d4d", low ** 2)
    r = 21 + 9 * low ** 3
    return (f'<circle cx="{x}" cy="{y}" r="{r * 3.4:.0f}" fill="url(#light)" opacity="{.55 + .3 * low ** 2:.2f}"/>'
            + circle(x, y, r, colour))


MOON = (350, 74)


def crescent(x, y, r):
    return path(f"M{x + r * .35:.2f} {y - r * .94:.2f}A{r} {r} 0 1 0 {x + r * .94:.2f} {y + r * .35:.2f}"
                f"A{r * .8:.2f} {r * .8:.2f} 0 0 1 {x + r * .35:.2f} {y - r * .94:.2f}z", MOONLIGHT)


def moon(review):
    """A waxing crescent, a full moon, and a waning crescent. Looking north after sunset, the sun is down on the left, so
    a waxing moon is lit on its left. (Charts for the Northern Hemisphere look south, and show it the other way round.)"""
    x, y = MOON
    r = 29 if review == 2 else 27
    out = f'<circle cx="{x}" cy="{y}" r="{r * 2.4}" fill="url(#light)" opacity=".26"/>'
    if review == 2:
        return out + circle(x, y, r, MOONLIGHT) + "".join(
            circle(x + a * r, y + b * r, q * r, "#ead9b4")
            for a, b, q in ((-.32, -.3, .24), (.2, -.42, .14), (.3, .12, .27), (-.2, .38, .17), (-.58, .1, .1)))
    if review == 1:
        return out + crescent(x, y, r)
    return out + f'<g transform="translate({2 * x} 0) scale(-1 1)">{crescent(x, y, r)}</g>'


# ---------- the name ----------

FLAME = ("M-.4-11.2C.6-7.4 3-5.4 3.7-2.8C4.8-4.1 5.4-5.9 5.4-8.2C7.5-4.8 8-1.6 8 1.6A8 8 0 0 1-8 1.6C-8-.8-7.6-2.7-6.4-4.7"
         "C-6.1-3.1-5.4-1.9-4.3-1.1C-4.4-4.9-1.6-7.2-.4-11.2z")
FLAME_IN = "M0-2.6C1.3.4 3.9 1.8 3.9 4.7A3.9 3.9 0 0 1-3.9 4.7C-3.9 1.8-1.3.4 0-2.6z"


def flame(x, y, scale, edge=0):
    """The Togetherings flame, with its foot at (x, y)."""
    back = path(FLAME, LINE, stroke=LINE, stroke_width=f"{2 * edge / scale:.2f}", stroke_linejoin="round") if edge else ""
    return (f'<g transform="translate({x:.2f} {y - 9.6 * scale:.2f}) scale({scale})">{back}'
            + path(FLAME, "url(#flame)") + path(FLAME_IN, "url(#flame-in)") + "</g>")


def chamberstick(m, e):
    """The copper candle holder, with its rim at y = 19: (outline, back, front, the top of its cup)."""
    half, y, ring = 44, 19, 11
    ry, deep, foot = half * .2, half * .27, half * .56
    low = y + deep + ry * .5
    bowl = (f"M{m - half} {y}C{m - half * .93:.1f} {y + deep * .75:.1f} {m - foot - 5:.1f} {low - ry * .05:.1f} {m - foot:.1f} {low:.1f}"
            f"Q{m} {y + deep + ry * 1.05:.1f} {m + foot:.1f} {low:.1f}C{m + foot + 5:.1f} {low - ry * .05:.1f} "
            f"{m + half * .93:.1f} {y + deep * .75:.1f} {m + half} {y}A{half} {ry} 0 0 0 {m - half} {y}z")
    hx, hy = m - half - ring * .7, y + deep * .3
    loop = lambda width, colour, dx=0, dy=0: (f'<circle cx="{hx + dx:.1f}" cy="{hy + dy:.1f}" r="{ring}" fill="none" '
                                              f'stroke="{colour}" stroke-width="{width}"/>')
    s, top = 13, y - half * .2 - 3.5
    cup = (f"M{m - s} {top}C{m - s + .5} {top + 5} {m - s + 1.5} {y - 1} {m - s - 2.5} {y + 2}Q{m} {y + 5.5} {m + s + 2.5} {y + 2}"
           f"C{m + s - 1.5} {y - 1} {m + s - .5} {top + 5} {m + s} {top}z")
    outline = (f'<g fill="{LINE}" stroke="{LINE}" stroke-width="{2 * e}" stroke-linejoin="round"><path d="{bowl}"/>'
               f'{ellipse(m, y, half, ry, LINE)}<path d="{cup}"/></g>' + loop(4.6 + 2 * e, LINE))
    shine = dict(stroke=COPPER_LIGHT, stroke_linecap="round")
    back = loop(4.6, "#8f3f1c") + loop(3.2, COPPER, -.5, -.8)
    back += path(f"M{hx - ring * .75:.1f} {hy - ring * .62:.1f}A{ring} {ring} 0 0 1 {hx + ring * .3:.1f} {hy - ring * .95:.1f}", stroke_width=1.5, **shine)
    back += path(bowl, COPPER)
    back += path(f"M{m - half * .82:.1f} {y + deep * .42:.1f}Q{m - half * .6:.1f} {y + deep * .72:.1f} {m - half * .25:.1f} {y + deep * .92:.1f}", stroke_width=2, **shine)
    back += path(f"M{m - half * .9:.1f} {y + deep * .55:.1f}C{m - half * .8:.1f} {y + deep * .9:.1f} {m - foot - 4:.1f} {low - ry * .05:.1f} {m - foot:.1f} {low:.1f}"
                 f"Q{m} {y + deep + ry * 1.05:.1f} {m + foot:.1f} {low:.1f}C{m + foot + 4:.1f} {low - ry * .05:.1f} {m + half * .8:.1f} {y + deep * .9:.1f} "
                 f"{m + half * .9:.1f} {y + deep * .55:.1f}Q{m} {y + deep + ry - 1.5:.1f} {m - half * .9:.1f} {y + deep * .55:.1f}z", COPPER_DARK)
    back += ellipse(m, y, half, ry, "#f3a878") + ellipse(m, y + .3, half - 2.6, ry - 1.5, "#8a3d1b") + ellipse(m, y + 1.4, half - 5.5, ry - 2.9, "#b85f33")
    front = path(cup, COPPER, stroke=LINE, stroke_width=2.2, stroke_linejoin="round")
    front += path(f"M{m + s - 3.2} {top + 3}C{m + s - 3.5} {top + 6} {m + s - 4} {y - 1} {m + s - 1} {y + 1.8}l2.4-.6"
                  f"C{m + s - 1.7} {y - 2} {m + s - 1.2} {top + 5} {m + s - 1} {top + 2}z", COPPER_DARK)
    front += path(f"M{m - s + 3.2} {top + 4.5}C{m - s + 3.6} {top + 7} {m - s + 4} {y - 2} {m - s + 2.4} {y + .6}", stroke_width=1.8, **shine)
    return outline, back, front + ellipse(m, top, s, 2.9, "#f3a878", LINE, 2), top


def name(x, base, size, only_candle=False):
    """The name, with a candle in a chamberstick for its "i", or that candle alone (x is then its middle)."""
    scale = size / 100
    e = 6 / scale
    glyphs, _ = outlines("caprasimo", "W\u0131ck")
    m = glyphs[1][0] + SHAPES["caprasimo"]["\u0131"][0] / 2 + 1.5 - .4
    back = text = ""
    if not only_candle:
        for i, dx in ((0, 0), (2, 2.5), (3, 4)):
            gx, d = glyphs[i]
            place = f'transform="translate({gx + dx:.2f} 0)" d="{d}"'
            back += f'<path {place} fill="{LINE}" stroke="{LINE}" stroke-width="{2 * e:.1f}" stroke-linejoin="round"/>'
            text += f'<path {place} fill="{CREAM}"/>'
    outline, holder, front, cup = chamberstick(m, e)
    h, top = 9, -57
    f = lambda *v: " ".join(f"{(m if i % 2 == 0 else top) + n:.2f}" for i, n in enumerate(v))
    # straight below, softened and uneven at the top, where it has melted
    wax = (f"M{f(-h, 14)}C{f(-h, 10.5, -h - 2.3, 9.2, -h - 2.1, 6)}C{f(-h - 2, 3.6, -h - .6, 2.8, -h - .7, .6)}"
           f"C{f(-h - .8, -2.6, -h + 2.6, -3.4, -h + 4.6, -1.7)}C{f(-2.6, -.2, 1.6, .2, 3.4, -1.6)}"
           f"C{f(5.2, -3.9, 9.2, -4.4, h + .8, -1.2)}C{f(h + 1.4, 1.2, h + .1, 2.8, h + .7, 5)}C{f(h + 1.3, 7.6, h, 9, h, 12)}")
    drips = (f"C{f(h - .6, 14.6, h - 2.6, 14.4, h - 3.2, 11.6)}C{f(h - 3.8, 8.8, h - 6, 8.6, h - 6.8, 10.6)}"
             f"C{f(h - 7.8, 13, h - 10.4, 12.6, h - 10.8, 9.8)}C{f(h - 11.2, 7.6, -h + 5.2, 7.6, -h + 4.4, 10.6)}"
             f"C{f(-h + 3.4, 15.8, -h + .6, 16.6, -h, 14)}")
    back += outline + path(f"{wax}L{m + h:.2f} {cup}H{m - h:.2f}z", LINE, stroke=LINE, stroke_width=f"{2 * e:.1f}", stroke_linejoin="round")
    back += flame(m, top - 3.4, 1.5, e * .92)
    candle = path(f"{wax}L{m + h:.2f} {cup + 1}H{m - h:.2f}z", "url(#wax)") + path(f"{wax}{drips}z", "#fffdf8")
    candle += path(f"M{f(h, 12)}{drips}", stroke="#dcc3a0", stroke_width=1.1, stroke_linecap="round")
    candle += ellipse(m + .2, top + .9, 6, 1.7, "#fbbf24") + path(f"M{m:.2f} {top + .9}v-6", stroke="#5a3416", stroke_width=2, stroke_linecap="round")
    candle += flame(m, top - 3.4, 1.5)
    first, last = top + 21, cup - 8.5
    for i in range(4):
        candle += path(f"M{m - h:.2f} {first + i * (last - first) / 3:.1f}q{h} 2.4 {2 * h} 0", stroke=BAND, stroke_width=3.2)
    foot = path(f"M{m - h - 1.1:.2f} {cup - 6}V{cup - .2}Q{m:.2f} {cup + 2.6} {m + h + 1.1:.2f} {cup - .2}V{cup - 6}z", LINE)
    foot += path(f"M{m - h:.2f} {cup - 6.2}V{cup - .6}Q{m:.2f} {cup + 1.6} {m + h:.2f} {cup - .6}V{cup - 6.2}z", "url(#wax)")
    if only_candle:
        x -= m * scale
    return f'<g transform="translate({x:.2f} {base}) scale({scale:.3f})">{back}{holder}{text}{candle}{front}{foot}</g>'


# ---------- the lesson's number, and the review's star ----------

def number(n):
    shapes, width = letters("caprasimo", str(n))
    k = 1.28
    return (f'<g transform="translate({163 - width * k / 2:.1f} 128) scale({k})"><g fill="{LINE}" stroke="{LINE}" '
            f'stroke-width="{13 / k:.1f}" stroke-linejoin="round">{shapes}</g><g fill="{CREAM}">{shapes}</g></g>')


def star(review):
    """(the star and the review's Roman numeral, their left edge, their right edge), in the moon's colour."""
    glyphs, width = outlines("caprasimo", "I" * review)
    k, r = 66 / 70, 46
    width = width * k + (review - 1) * 4
    whole = r * 1.9 + 12 + width
    left = 150 - whole / 2
    x, y = round(left + r * .95, 1), 84
    points = polygon(at(x, y, r if i % 2 == 0 else r * .5, i * 36) for i in range(10))
    out = f'<circle cx="{x}" cy="{y}" r="{r * 2}" fill="url(#light)" opacity=".45"/>'
    out += path(points, MOONLIGHT, stroke=MOONLIGHT, stroke_width=f"{r * .12:.1f}", stroke_linejoin="round")
    out += (f'<g transform="translate({left + r * 1.9 + 12:.1f} 112) scale({k:.3f})" fill="{MOONLIGHT}" stroke="{MOONLIGHT}" '
            f'stroke-width="{2.5 / k:.1f}" stroke-linejoin="round">')
    out += "".join(f'<path transform="translate({gx + i * 4 / k:.1f} 0)" d="{d}"/>' for i, (gx, d) in enumerate(glyphs))
    return out + "</g>", left, left + whole


# ---------- clocks with hands ----------

def slice_(cx, cy, r, a, b, colour, opacity):
    p, q = at(cx, cy, r, a), at(cx, cy, r, b)
    return path(f"M{cx} {cy}L{p[0]:.1f} {p[1]:.1f}A{r:.1f} {r:.1f} 0 {int(b - a > 180)} 1 {q[0]:.1f} {q[1]:.1f}z", colour, opacity=opacity)


def hand(cx, cy, r, angle, length, thick=False, colour=STEEL, opacity=1):
    """A blued steel hand with a ring. The hour hand is the thick one. Lengths are in parts of the dial."""
    w, ring, length = r * (.056 if thick else .044), r * (.075 if thick else .07), r * length
    y = -length * .62
    return (f'<g transform="translate({cx} {cy}) rotate({angle})" fill="{colour}" opacity="{opacity}">'
            + path(f"M{-w:.2f} {r * .13:.2f}L{-w * .7:.2f} {y + ring:.2f}H{w * .7:.2f}L{w:.2f} {r * .13:.2f}z", colour)
            + f'<circle cy="{y:.2f}" r="{ring * .8:.2f}" fill="none" stroke="{colour}" stroke-width="{ring * .72:.2f}"/>'
            + path(f"M{-w * 1.5:.2f} {y - ring * .95:.2f}L0 {-length:.2f}L{w * 1.5:.2f} {y - ring * .95:.2f}z", colour,
                   stroke=colour, stroke_width=f"{r * .02:.2f}", stroke_linejoin="round") + "</g>")


def hub(cx, cy, r):
    return circle(cx, cy, r * .085, STEEL) + circle(cx, cy, r * .034, COPPER_LIGHT)


def curved_arrow(cx, cy, r, start, end):
    """An arrow round the dial, from one angle to another (backwards when end is less than start)."""
    s, R = (1 if end > start else -1), r * .46
    p, q, tip = at(cx, cy, R, start), at(cx, cy, R, end), at(cx, cy, R, end + 13 * s)
    u, v = at(cx, cy, r * .57, end - 3 * s), at(cx, cy, r * .35, end - 3 * s)
    return (path(f"M{p[0]:.1f} {p[1]:.1f}A{R:.1f} {R:.1f} 0 {int(abs(end - start) > 180)} {int(s > 0)} {q[0]:.1f} {q[1]:.1f}", stroke=ARROW, stroke_width=f"{r * .065:.1f}")
            + path(polygon((u, tip, v)), ARROW))


def dial(cx, cy, r, hour, minute, shade="", minutes=False, hands=None):
    """An enamel dial with 12, 3, 6, and 9. shade is drawn under the marks, and hands replaces the two usual hands."""
    out = circle(cx, cy, r, "url(#enamel)") + shade
    mark = lambda a, outer, inner, w: line(at(cx, cy, r * outer, a), at(cx, cy, r * inner, a), r * w, LINE, "butt")
    if minutes:
        out += "".join(mark(i * 6, .95, .88, .02) for i in range(60) if i % 5)
    out += "".join(mark(i * 30, .95, .88 if i % 3 == 0 else .76, .055) for i in range(12))
    k = r * .29 / 72
    for text, angle in (("12", 0), ("3", 90), ("6", 180), ("9", 270)):
        shapes, width = letters("caprasimo", text)
        x, y = at(cx, cy, r * .70, angle)
        out += f'<g transform="translate({x - width * k / 2:.2f} {y + 36 * k:.2f}) scale({k:.4f})" fill="{LINE}">{shapes}</g>'
    if hands is not None:
        return out + hands
    long_ = .49 if minute == 15 else .55 if minute % 15 == 0 else .84      # shorter when it would cover a number
    return out + hand(cx, cy, r, hour % 12 * 30 + minute / 2, .44, True) + hand(cx, cy, r, minute * 6, long_) + hub(cx, cy, r)


def roman_dial(cx, cy, r, hour, minute):
    """An enamel dial with all twelve Roman numerals (IIII, as on many real clocks) and a ring of minutes."""
    out = circle(cx, cy, r, "url(#enamel)") + circle(cx, cy, r * .93, "none", LINE, r * .012) + circle(cx, cy, r * .86, "none", LINE, r * .012)
    for i in range(60):
        out += line(at(cx, cy, r * .93, i * 6), at(cx, cy, r * (.86 if i % 5 else .845), i * 6), r * (.012 if i % 5 else .034), LINE, "butt")
    for i, text in enumerate(("XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI")):
        shapes, width = letters("gloock", text)
        k = r * .225 / 72
        narrow = min(1, r * .345 / (width * k))
        out += (f'<g transform="translate({cx} {cy}) rotate({i * 30}) translate({-width * k * narrow / 2:.2f} {-r * .57:.2f}) '
                f'scale({k * narrow:.4f} {k:.4f})" fill="{LINE}" stroke="{LINE}" stroke-width="2.4">{shapes}</g>')

    def slim(angle, length, w, ring):
        length, w, ring = r * length, r * w, r * ring
        y = -length * .70
        return (f'<g transform="translate({cx} {cy}) rotate({angle})" fill="{STEEL}">'
                f'<path d="M{-w:.2f} {r * .1:.2f}L{-w * .62:.2f} {y + ring:.2f}H{w * .62:.2f}L{w:.2f} {r * .1:.2f}z"/>'
                f'<circle cy="{y:.2f}" r="{ring * .8:.2f}" fill="none" stroke="{STEEL}" stroke-width="{ring * .55:.2f}"/>'
                f'<path d="M{-w * 1.05:.2f} {y - ring * .9:.2f}L0 {-length:.2f}L{w * 1.05:.2f} {y - ring * .9:.2f}z"/></g>')
    out += slim(hour % 12 * 30 + minute / 2, .56, .042, .085) + slim(minute * 6, .83, .034, .066)
    return out + circle(cx, cy, r * .065, STEEL) + circle(cx, cy, r * .026, COPPER_LIGHT)


def watch(face, cx=474, cy=190, r=140):
    """A copper pocket watch with its loop folded down. face(cx, cy, r) draws the dial."""
    y = cy - r * 1.09
    out = "".join(f'<ellipse cx="{cx}" cy="{y:.2f}" rx="{r * .27:.2f}" ry="{r * .085:.2f}" fill="none" stroke="{c}" stroke-width="{r * .075 + w:.2f}"/>'
                  for c, w in ((LINE, 12), (COPPER, 0)))
    out += (f'<rect x="{cx - r * .14:.2f}" y="{cy - r * 1.2:.2f}" width="{r * .28:.2f}" height="{r * .3:.2f}" rx="{r * .055:.2f}" '
            f'fill="url(#copper)" stroke="{LINE}" stroke-width="9.6" paint-order="stroke"/>')
    out += "".join(path(f"M{cx + d * r:.2f} {cy - r * 1.165:.2f}v{r * .13:.2f}", stroke=COPPER_DARK, stroke_width=f"{r * .024:.2f}") for d in (-.084, -.028, .028, .084))
    out += circle(cx, cy, r + 6, LINE) + circle(cx, cy, r, "url(#copper)") + circle(cx, cy, r * .91, "url(#copper-in)") + circle(cx, cy, r * .855, LINE)
    return out + face(cx, cy, r * .835)


def plain(hour, minute, **more):
    return lambda cx, cy, r: dial(cx, cy, r, hour, minute, **more)


def gone_by(hour, minute, step):
    """The part of the hour gone by, in gold: whole, in fives, or in fives and then single minutes."""
    def face(cx, cy, r):
        end, out = minute * 6, ""
        if step == "whole":
            out = slice_(cx, cy, r * .95, 0, end, GOLD, .62)
        elif step == "quarters":
            out = slice_(cx, cy, r * .95, 0, end, GOLD, .62)
            out += "".join(line((cx, cy), at(cx, cy, r * .56, a), r * .014, "#c98a1c", "butt") for a in (0, 90, 180, 270))
        elif step == "fives":
            out = "".join(slice_(cx, cy, r * .95, a, a + 30, GOLD, .4 if a // 30 % 2 else .7) for a in range(0, end, 30))
        elif step == "minutes":
            fives = end // 30 * 30
            out = "".join(slice_(cx, cy, r * .95, a, a + 30, GOLD, .28 if a // 30 % 2 else .5) for a in range(0, fives, 30))
            out += "".join(slice_(cx, cy, r * .95, a, a + 6, "#e8811a", .6 if a // 6 % 2 else 1) for a in range(fives, end, 6))
        return dial(cx, cy, r, hour, minute, out, step in ("fives", "minutes"))
    return face


def with_seconds(hour, minute, second):
    def face(cx, cy, r):
        end = second * 6
        shade = "".join(slice_(cx, cy, r * .95, a, a + 6, "#ee7a3a", .42 if a // 6 % 2 else .75) for a in range(0, end, 6))
        return (dial(cx, cy, r, hour, minute, shade, True)
                + f'<g transform="translate({cx} {cy}) rotate({end})">'
                + path(f"M0 {r * .3:.2f}V{-r * .88:.2f}", stroke=SECOND, stroke_width=f"{r * .042:.2f}", stroke_linecap="round")
                + f'<circle cy="{r * .27:.2f}" r="{r * .075:.2f}" fill="{SECOND}"/></g>'
                + circle(cx, cy, r * .07, SECOND) + circle(cx, cy, r * .028, CREAM))
    return face


def how_long(hour, minute, start):
    """From one time to a later one in the same hour: the hand as it was, in grey, and an arrow forwards."""
    def face(cx, cy, r):
        a, b = start * 6, minute * 6
        hands = (hand(cx, cy, r, a, .84, colour=OLD_HAND, opacity=.95) + curved_arrow(cx, cy, r, a + 16, b - 20)
                 + hand(cx, cy, r, hour % 12 * 30 + minute / 2, .40, True) + hand(cx, cy, r, b, .84) + hub(cx, cy, r))
        return dial(cx, cy, r, 0, 0, slice_(cx, cy, r * .95, a, b, GOLD, .55), True, hands)
    return face


def backwards(hour, minute, deadline):
    """Back from a time (in grey) to the time to leave."""
    def face(cx, cy, r):
        a, b = deadline * 6, minute * 6
        hands = (hand(cx, cy, r, a, .84, colour=OLD_HAND, opacity=.95) + curved_arrow(cx, cy, r, a - 16, b + 20)
                 + hand(cx, cy, r, hour % 12 * 30 + minute / 2, .40, True) + hand(cx, cy, r, b, .84) + hub(cx, cy, r))
        return dial(cx, cy, r, 0, 0, slice_(cx, cy, r * .95, b, a, GOLD, .55), True, hands)
    return face


def small_sun(x, y, r):
    return "".join(line(at(x, y, r * 1.32, a), at(x, y, r * 1.72, a), r * .24, "#f7a823") for a in range(0, 360, 45)) + circle(x, y, r, "#f7a823")


def half_and_half(cx, cy, r):
    """6 o'clock, with a disc that's half night and half day, and cream hands that show on both."""
    q = r * .53
    a, b = at(cx, cy, q, -135), at(cx, cy, q, 45)
    disc = circle(cx, cy, q + r * .025, LINE) + circle(cx, cy, q, "#8fd0dc")
    disc += path(f"M{a[0]:.1f} {a[1]:.1f}A{q:.2f} {q:.2f} 0 0 1 {b[0]:.1f} {b[1]:.1f}z", "#16314a")
    disc += "".join(circle(cx + x * q, cy + y * q, q * s, MOONLIGHT) for x, y, s in ((-.72, -.2, .045), (-.2, -.72, .04), (-.78, .18, .03)))
    disc += crescent(round(cx - q * .38, 2), round(cy - q * .45, 2), round(q * .22, 2)) + small_sun(cx + q * .40, cy + q * .48, q * .19)
    pair = hand(cx, cy, r, 180, .44, True, CREAM) + hand(cx, cy, r, 0, .55, colour=CREAM)
    # the same hands behind, wider and dark, for an edge
    widen = lambda m: f'stroke="{LINE}" stroke-width="{float(m[1]) + r * .075:.2f}"'
    edge = re.sub(r'stroke="[^"]*" stroke-width="([\d.]+)"', widen, pair).replace(f'fill="{CREAM}"', f'fill="{LINE}"')
    edge = f'<g stroke="{LINE}" stroke-width="{r * .075:.2f}" stroke-linejoin="round">{edge}{circle(cx, cy, r * .085, LINE)}</g>'
    return dial(cx, cy, r, 0, 0, hands=disc + edge + pair + circle(cx, cy, r * .085, CREAM) + circle(cx, cy, r * .034, COPPER_LIGHT))


def small_clock(cx, cy, r, hour, night):
    face, marks, hands = ("#16314a", MOONLIGHT, MOONLIGHT) if night else ("url(#enamel)", LINE, STEEL)
    q = r * .8
    out = circle(cx, cy, r + 5, LINE) + circle(cx, cy, r, "url(#copper)") + circle(cx, cy, r * .86, LINE) + circle(cx, cy, q, face)
    out += "".join(line(at(cx, cy, q * .88, a), at(cx, cy, q * (.62 if a % 90 == 0 else .74), a), q * .09, marks) for a in range(0, 360, 30))
    return (out + line((cx, cy), at(cx, cy, q * .46, hour * 30), q * .17, hands) + line((cx, cy), at(cx, cy, q * .72, 0), q * .11, hands)
            + circle(cx, cy, q * .12, hands))


# ---------- digital clocks ----------

SEGMENTS = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg"}


def digit(ch, x, y, w, h, t, on, off):
    g = t * .14
    across = lambda v: (f"M{x + t * .55 + g:.2f} {v:.2f}L{x + t + g:.2f} {v - t / 2:.2f}H{x + w - t - g:.2f}L{x + w - t * .55 - g:.2f} {v:.2f}"
                        f"L{x + w - t - g:.2f} {v + t / 2:.2f}H{x + t + g:.2f}z")
    down = lambda u, a, b: (f"M{u:.2f} {a + t * .05 + g:.2f}L{u + t / 2:.2f} {a + t * .5 + g:.2f}V{b - t * .5 - g:.2f}L{u:.2f} {b - t * .05 - g:.2f}"
                            f"L{u - t / 2:.2f} {b - t * .5 - g:.2f}V{a + t * .5 + g:.2f}z")
    left, right, top, middle, bottom = x + t / 2, x + w - t / 2, y + t / 2, y + h / 2, y + h - t / 2
    parts = {"a": across(top), "g": across(middle), "d": across(bottom), "f": down(left, top, middle), "e": down(left, middle, bottom),
             "b": down(right, top, middle), "c": down(right, middle, bottom)}
    return "".join(path(d, on if k in SEGMENTS[ch] else off) for k, d in parts.items())


def box(cx, cy, w, h, e, border, inset, round_):
    """A wooden case with a copper frame and a dark screen: (the drawing, the screen's x, y, width, and height)."""
    x, y = cx - w / 2, cy - h / 2
    rect = lambda d, r, fill, width, more="": (f'<rect x="{x + d:.2f}" y="{y + d:.2f}" width="{w - 2 * d:.2f}" height="{h - 2 * d:.2f}" '
                                              f'rx="{r:.2f}" fill="{fill}" stroke="{LINE}" stroke-width="{width:.2f}"{more}/>')
    out = rect(0, w * round_[0], "url(#wood)", 2 * e, ' paint-order="stroke"')
    out += path(f"M{x + w * .09:.2f} {y + w * .028:.2f}H{x + w * .6:.2f}", stroke="#c97f55", stroke_width=f"{w * .02:.2f}", stroke_linecap="round", opacity=.8)
    out += rect(w * border, w * round_[1], "url(#copper)", e * .7) + rect(w * inset, w * .03, SCREEN, e * .6)
    return out, x + w * inset, y + w * inset, w - 2 * w * inset, h - 2 * w * inset


def digital(cx, cy, w, text, e=6):
    h = w * .56
    out = "".join(f'<ellipse cx="{cx + s * w * .34:.2f}" cy="{cy + h / 2 + w * .035:.2f}" rx="{w * .055:.2f}" ry="{w * .04:.2f}" fill="{COPPER}" stroke="{LINE}" stroke-width="{e}"/>'
                  for s in (-1, 1))
    case, _, _, sw, sh = box(cx, cy, w, h, e, .065, .1, (.09, .05))
    dw, dh, gap, colon = sw * .168, sh * .66, sw * .035, sw * .075
    n = len(text) - 1
    x, y = cx - (n * dw + (n - 2) * gap + colon + 2 * gap) / 2, cy - dh / 2
    out += case
    for i, ch in enumerate(text):
        if ch == ":":
            out += "".join(circle(x + gap + colon / 2, cy + s * dh * .2, dw * .2 * .62, LIT) for s in (-1, 1))
            x += colon + 2 * gap
        else:
            out += digit(ch, x, y, dw, dh, dw * .2, LIT, UNLIT)
            x += dw + (gap if text[i + 1:i + 2] not in ("", ":") else 0)
    return out


def departures(cx, cy, w, times, chosen):
    """A departures board with buses and times only, so it needs no words."""
    out, X, Y, W, H = box(cx, cy, w, w * .93, 6, .06, .09, (.08, .045))
    row = H / len(times)
    for i, text in enumerate(times):
        y, on, behind = Y + row * (i + .5), ("#a86f22", LIT)[i == chosen], (SCREEN, "#4a2a10")[i == chosen]
        if i == chosen:
            out += f'<rect x="{X + 4:.2f}" y="{Y + row * i + 4:.2f}" width="{W - 8:.2f}" height="{row - 8:.2f}" rx="{w * .03:.2f}" fill="{behind}"/>'
        out += bus(X + W * .17, y, W * .2, on, behind)
        dw, dh, x = W * .115, row * .56, X + W * .35
        for ch in text:
            if ch == ":":
                out += "".join(circle(x + W * .03, y + s * dh * .2, dw * .21 * .6, on) for s in (-1, 1))
                x += W * .075
            else:
                out += digit(ch, x, y - dh / 2, dw, dh, dw * .21, on, "#2a190c")
                x += dw + W * .025
    return out


# ---------- other things ----------

def hourglass(cx, top, bottom, w):
    e, tall, cap = 6, bottom - top, w * .12
    a, b, half, neck = top + cap, bottom - cap, w * .36, w * .035
    m = (a + b) / 2
    glass = (f"M{cx - half:.2f} {a:.2f}C{cx - half:.2f} {a + tall * .24:.2f} {cx - neck:.2f} {m - tall * .12:.2f} {cx - neck:.2f} {m:.2f}"
             f"C{cx - neck:.2f} {m + tall * .12:.2f} {cx - half:.2f} {b - tall * .24:.2f} {cx - half:.2f} {b:.2f}H{cx + half:.2f}"
             f"C{cx + half:.2f} {b - tall * .24:.2f} {cx + neck:.2f} {m + tall * .12:.2f} {cx + neck:.2f} {m:.2f}"
             f"C{cx + neck:.2f} {m - tall * .12:.2f} {cx + half:.2f} {a + tall * .24:.2f} {cx + half:.2f} {a:.2f}z")
    sand = "#f2b84b"
    out = "".join(f'<rect x="{cx + s * w * .43 - w * .035:.2f}" y="{a:.2f}" width="{w * .07:.2f}" height="{b - a:.2f}" fill="url(#copper)" stroke="{LINE}" stroke-width="{e}"/>'
                  for s in (-1, 1))
    out += f'<clipPath id="glass"><path d="{glass}"/></clipPath>'
    out += path(glass, "#dcebe9", stroke=LINE, stroke_width=2 * e, stroke_linejoin="round", paint_order="stroke") + '<g clip-path="url(#glass)">'
    out += path(f"M{cx - w:.2f} {a + tall * .17:.2f}Q{cx} {a + tall * .2:.2f} {cx + w:.2f} {a + tall * .17:.2f}V{m:.2f}H{cx - w:.2f}z", sand)
    out += f'<rect x="{cx - neck * .55:.2f}" y="{m - 4:.2f}" width="{neck * 1.1:.2f}" height="{b - m:.2f}" fill="{sand}"/>'
    out += path(f"M{cx - w * .5:.2f} {b:.2f}C{cx - w * .3:.2f} {b - tall * .04:.2f} {cx - w * .08:.2f} {b - tall * .2:.2f} {cx} {b - tall * .2:.2f}"
                f"S{cx + w * .3:.2f} {b - tall * .04:.2f} {cx + w * .5:.2f} {b:.2f}z", sand)
    out += path(f"M{cx - half * .74:.2f} {a + 4:.2f}C{cx - half * .72:.2f} {a + tall * .14:.2f} {cx - half * .5:.2f} {a + tall * .23:.2f} {cx - half * .3:.2f} {a + tall * .29:.2f}",
                stroke="#fff", stroke_width=f"{w * .045:.2f}", stroke_linecap="round", opacity=.75) + "</g>"
    return out + "".join(f'<rect x="{cx - w / 2:.2f}" y="{y:.2f}" width="{w}" height="{cap:.2f}" rx="{cap * .35:.2f}" fill="url(#copper)" stroke="{LINE}" stroke-width="{2 * e}" paint-order="stroke"/>'
                         for y in (top, bottom - cap))


def bus(cx, cy, w, colour=CREAM, behind=TEAL):
    h = w * .56
    x, y = cx - w / 2, cy - h * .58
    out = f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{w * .1:.2f}" fill="{colour}"/>'
    out += "".join(f'<rect x="{x + w * (.09 + i * .215):.2f}" y="{y + h * .17:.2f}" width="{w * .165:.2f}" height="{h * .32:.2f}" rx="{w * .025:.2f}" fill="{behind}"/>' for i in range(4))
    return out + "".join(circle(cx + s * w * .27, y + h, w * .125, behind) + circle(cx + s * w * .27, y + h, w * .08, colour) for s in (-1, 1))


def badge(cx, cy, r, colour):
    return circle(cx, cy, r + 5, LINE) + circle(cx, cy, r, colour)


def bus_badge(cx, cy, r):
    return badge(cx, cy, r, TEAL) + bus(cx, cy, r * 1.3)


def snowflake(cx, cy, r):
    out = badge(cx, cy, r, "#2f78ab")
    for a in range(0, 360, 60):
        m = at(cx, cy, r * .42, a)
        out += line((cx, cy), at(cx, cy, r * .74, a), r * .11, CREAM) + "".join(line(m, at(*m, r * .26, a + s * 50), r * .09, CREAM) for s in (-1, 1))
    return out


# The globe is seen from over 42 degrees west and 36 degrees north (tools/shapes.json's land is drawn for that), at 20:00
# UTC on 21 December. The sun is then over 120 degrees west and 23.4 degrees south, which says where it's night.
VIEW, SUN_OVER = (-42, 36), (-120, -23.4)


def seen(longitude, latitude):
    """Where a place is on a globe with a radius of 1: right, up, and towards you."""
    lon, lat, turn = math.radians(longitude - VIEW[0]), math.radians(latitude), math.radians(VIEW[1])
    return (math.cos(lat) * math.sin(lon), math.cos(turn) * math.sin(lat) - math.sin(turn) * math.cos(lat) * math.cos(lon),
            math.sin(turn) * math.sin(lat) + math.cos(turn) * math.cos(lat) * math.cos(lon))


def globe(cx, cy, r, e=6):
    x, y, z = seen(*SUN_OVER)
    flat = math.hypot(x, y)
    u, w = (-y / flat, x / flat), (-z * x / flat, -z * y / flat, flat)      # across and up the line between day and night
    if w[2] < 0:
        w = tuple(-v for v in w)
    steps = [k * math.pi / 60 for k in range(61)]
    night = [(u[0] * math.cos(q) + w[0] * math.sin(q), u[1] * math.cos(q) + w[1] * math.sin(q)) for q in steps]
    night += [(-u[0] * math.cos(q) - x / flat * math.sin(q), -u[1] * math.cos(q) - y / flat * math.sin(q)) for q in steps[1:-1]]
    return (circle(cx, cy, r + e, LINE) + circle(cx, cy, r, "#3d96b8")
            + f'<path transform="translate({cx} {cy}) scale({r / 100})" d="{SHAPES["land"]}" fill="#7dba78" fill-rule="evenodd"/>'
            + path(polygon((cx + a * r, cy - b * r) for a, b in night), "#0c1f3c", opacity=.52))


def two_places():
    """Colombia (UTC-5, all year) and Poland (UTC+1 in winter) are six hours apart in December: 3 p.m. and 9 p.m."""
    cx, cy, r = 480, 178, 146
    out = globe(cx, cy, r)
    for place, hour, night in (((-73.5, 4.5), 3, False), ((19.5, 52), 9, True)):
        x, y, _ = seen(*place)
        out += small_clock(cx + x * r, cy - y * r, 38, hour, night)
    return out


def clock_change():
    """The hour hand moves on from 2 to 3 for summer, and back for winter."""
    cx, cy, size = 462, 192, 124

    def face(x, y, r):
        hands = (hand(x, y, r, 60, .54, True, OLD_HAND, .95) + hand(x, y, r, 90, .54, True) + hand(x, y, r, 0, .55) + hub(x, y, r))
        return dial(x, y, r, 0, 0, slice_(x, y, r * .95, 60, 90, GOLD, .7), hands=hands)
    R, a, b = size + 27, 55, 95
    p, q = at(cx, cy, R, a), at(cx, cy, R, b)
    body = f"M{p[0]:.1f} {p[1]:.1f}A{R} {R} 0 0 1 {q[0]:.1f} {q[1]:.1f}"
    heads = "".join(polygon((at(cx, cy, R + 15, s), at(cx, cy, R, s + d * 10), at(cx, cy, R - 15, s))) for s, d in ((a + 1, -1), (b - 1, 1)))
    out = watch(face, cx, cy, size)
    out += path(body, stroke=LINE, stroke_width=23) + path(heads, LINE, stroke=LINE, stroke_width=11, stroke_linejoin="round")
    out += path(body, stroke=GOLD, stroke_width=12) + path(heads, GOLD)
    return out + snowflake(378, 302, 33) + badge(546, 302, 33, "#8fd0dc") + small_sun(546, 302, 33 * .42)


# ---------- the pictures ----------

def pictures():
    """(id, the sun or None for a review, what's beside the name), in order. A lesson's sun is (time of day, x, y)."""
    return [
        # Introduction to time
        ("measuring-time", SUNRISE, hourglass(402, 46, 312, 132) + name(550, 268, 132, only_candle=True)),
        ("digital-clocks", (.36, 430, 58), digital(474, 186, 292, "10:35")),
        ("24-hour-clock", (.78, 72, 108), digital(474, 186, 292, "15:35")),
        ("am-and-pm", SUNSET, watch(half_and_half)),
        ("review-1", None, hourglass(575, 92, 312, 100) + digital(411, 214, 186, "8:35", 5)),
        # Reading analog clocks
        ("hours", SUNRISE, watch(plain(7, 0))),
        ("half-hours", (.17, 614, 112), watch(gone_by(8, 30, "whole"))),
        ("quarter-hours", (.36, 396, 38), watch(gone_by(10, 15, "quarters"))),
        ("five-minutes", (.52, 282, 36), watch(gone_by(12, 20, "fives"))),
        ("any-minute", (.7, 106, 74), watch(gone_by(2, 23, "minutes"))),
        ("seconds", (.87, 36, 136), watch(with_seconds(4, 40, 10))),
        ("roman-numerals", SUNSET, watch(lambda cx, cy, r: roman_dial(cx, cy, r, 5, 50))),
        ("review-2", None, watch(gone_by(10, 10, "fives"))),
        # Using time
        ("elapsed-time", SUNRISE, watch(how_long(6, 40, 5))),
        ("timetables", (.35, 430, 34), departures(474, 184, 270, ["09:40", "10:15", "10:50"], 1)),
        ("planning-backwards", (.52, 290, 36), watch(backwards(12, 10, 35)) + bus_badge(389, 316, 32)),
        ("time-zones", (.8, 50, 102), two_places()),
        ("clock-changes", SUNSET, clock_change()),
        ("review-3", None, watch(plain(8, 50), 474, 184, 136) + globe(576, 286, 46, 5) + bus_badge(376, 298, 36)),
    ]


def picture(label, beside, sun_at=None, n=None, review=None):
    air, land = sky(NIGHT if review else sun_at[0])
    out = air
    if review:
        head, left, right = star(review)
        out += "".join(circle(x, y, r, MOONLIGHT) for x, y, r in STARS
                       if math.hypot(x - MOON[0], y - MOON[1]) > 37 and not (y < 130 and left - 8 < x < right + 8))
        out += moon(review) + land + '<circle cx="470" cy="190" r="230" fill="url(#glow)" opacity="0.4"/>'
    else:
        head = number(n)
        out += sun(*sun_at) + land
    out += beside + head + name(18, 264, 106)
    used = "".join(g for g in GRADIENTS if f'url(#{re.search(chr(34) + "([^" + chr(34) + "]+)", g)[1]})' in out)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="{label}">'
            f"<defs>{used}</defs>{out}</svg>\n")


def main(check=False):
    settings = (ROOT / "edugame.json").read_text(encoding="utf-8")
    packages = {p["id"]: p for p in json.loads(settings)["packages"]}
    problems, n, review, expected = [], 0, 0, set()
    for id_, sun_at, beside in pictures():
        if sun_at is None:
            review += 1
            svg = picture(f"Wick Clocks \u2605 {'I' * review}", beside, review=review)
        else:
            n += 1
            svg = picture(f"Wick Clocks {n}", beside, sun_at, n=n)
        file = ROOT / "art" / ("wide" if id_ in packages else "planned") / f"{id_}.svg"
        expected.add(file)
        where = file.relative_to(ROOT).as_posix()
        if check:
            if not file.exists() or file.read_text(encoding="utf-8") != svg:
                problems.append(f"{where} is missing or out of date")
        else:
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(svg, encoding="utf-8", newline="\n")
        if id_ in packages and packages[id_].get("icon_wide") != where:
            problems.append(f'edugame.json: the package "{id_}" needs "icon_wide": "{where}"')
    import look_pictures
    for where, svg in look_pictures.files().items():
        file = ROOT / where
        expected.add(file)
        if check:
            if not file.exists() or file.read_text(encoding="utf-8") != svg:
                problems.append(f"{where} is missing or out of date")
        else:
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(svg, encoding="utf-8", newline="\n")
    problems += [f'the package "{p}" has no picture: add it to pictures()' for p in packages if ROOT / "art" / "wide" / f"{p}.svg" not in expected]
    for folder in ("wide", "planned"):
        for file in sorted((ROOT / "art" / folder).glob("*.svg")):
            if file in expected:
                continue
            if check:
                problems.append(f"{file.relative_to(ROOT).as_posix()} isn't one of the pictures any more")
            else:
                file.unlink()
    for problem in problems:
        print(problem)
    if problems:
        sys.exit("Run python tools/pictures.py, and look at what it changed." if check else 1)
    print(f"{n} lessons and {review} reviews: every picture is up to date." if check else f"Drew {n} lessons and {review} reviews.")


if __name__ == "__main__":
    sys.modules["pictures"] = sys.modules["__main__"]      # (look_pictures.py draws with the same pieces)
    main("--check" in sys.argv[1:])
