"""The game's own pictures, drawn by tools/pictures.py with the same pieces as the lessons' wide ones:

  look/name.svg            the name without the watch, for the lesson pages and the units' menus
  look/mantel.svg          the mantel clock around the clock with hands, in the second unit
  look/moon.svg            the moon of the first unit's review, for its results
  menu/pictures/<id>.svg   what each lesson's card shows on the website's menu, taken from its wide picture: with its sky in
                           the first unit, in a mantel clock on the shelf in the second, and by itself in the third
  menu/pictures/unit-*.svg the units' own pictures
  menu/pictures/logo.svg   the wide logo without its sky

The sky and the candle that move in a quiz, the clocks, and the hourglasses are drawn by the game (scene.js, clock.js,
menu/units.js), not here."""
import math
import re
from xml.dom import minidom

import pictures as P

WOOD = ('<linearGradient id="case" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a55433"/><stop offset=".5" stop-color="#84402a"/>'
        '<stop offset="1" stop-color="#5f2a1c"/></linearGradient>')
UNITS = (("measuring-time", "digital-clocks", "24-hour-clock", "am-and-pm", "review-1"),
         ("hours", "half-hours", "quarter-hours", "five-minutes", "any-minute", "seconds", "roman-numerals", "review-2"),
         ("elapsed-time", "timetables", "planning-backwards", "time-zones", "clock-changes", "review-3"))
#: What of a wide picture each lesson of the third unit shows
VIEW = {"elapsed-time": "322 8 304 344", "timetables": "326 44 296 280", "planning-backwards": "322 8 304 344", "time-zones": "326 24 308 308",
        "clock-changes": "322 26 312 318", "review-3": "330 6 304 340"}


def svg(box, body):
    grads = P.GRADIENTS + [WOOD]
    used = "".join(g for g in grads if f'url(#{re.search(chr(34) + "([^" + chr(34) + "]+)", g)[1]})' in body)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><defs>{used}</defs>{body}</svg>\n'


def logo():
    """The wide logo (art/wide.svg) without its sky and hills."""
    root = minidom.parse(str(P.ROOT / "art" / "wide.svg")).documentElement
    parts = [e for e in root.childNodes if e.nodeType == 1]
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' + "".join(e.toxml() for e in parts[:2] + parts[15:]) + "</svg>\n")


def case():
    """A mantel clock without its dial, in the clock's own units: a face has a radius of 100."""
    line = P.LINE
    out = "".join(P.path("M-28-172a28 26 0 0 1 56 0", stroke=c, stroke_width=w) for c, w in ((line, 20), (P.COPPER, 9)))
    out += P.path("M-146 172V-16A146 150 0 0 1 146-16V172z", "url(#case)", stroke=line, stroke_width=7)
    out += f'<path d="M-128 158V-16A128 132 0 0 1 128-16V158z" fill="none" stroke="{P.COPPER}" stroke-width="3" opacity=".75"/>'
    out += f'<rect x="-166" y="166" width="332" height="38" rx="8" fill="url(#case)" stroke="{line}" stroke-width="7"/>'
    out += P.path("M-152 177H152", stroke=P.COPPER, stroke_width=4, stroke_linecap="round")
    out += "".join(P.ellipse(x, 213, 26, 12, "url(#copper)", line, 6) for x in (-118, 118))
    return out


def mantel(face, cx=474, cy=190, r=140):
    """A mantel clock around a dial, in place of P.watch."""
    rim = P.circle(0, 0, 123, P.LINE) + P.circle(0, 0, 117, "url(#copper)") + P.circle(0, 0, 107, "url(#copper-in)") + P.circle(0, 0, 102.5, P.LINE)
    return f'<g transform="translate({cx} {cy}) scale({r / 140 * 1.17:.4f})">{case()}{rim}</g>' + face(cx, cy, r * .835)


def files():
    """{path: svg} for every picture."""
    out = {"look/name.svg": svg("50 73.5 425 212", P.name(60, 220, 150)),
           "look/moon.svg": svg("-60 -60 120 120", f'<g transform="translate(-350 -74)">{P.moon(1)}</g>'),
           "look/mantel.svg": svg("-172 -206 344 436", case()),
           "menu/pictures/logo.svg": logo()}
    drawn = {id_: (sun, beside) for id_, sun, beside in P.pictures()}
    for id_ in UNITS[0]:
        sun, beside = drawn[id_]
        if sun:
            air, land = P.sky(sun[0])
            back = air + P.sun(sun[0], max(sun[1], 352), sun[2]) + land
        else:
            air, land = P.sky(P.NIGHT)
            back = air + "".join(P.circle(x, y, r, P.MOONLIGHT) for x, y, r in P.STARS if math.hypot(x - 350, y - 74) > 37) + P.moon(1) + land
        out[f"menu/pictures/{id_}.svg"] = svg("302 0 338 360", back + beside)
    watch, P.watch = P.watch, mantel
    try:
        for id_, _, beside in P.pictures():
            if id_ in UNITS[1]:
                out[f"menu/pictures/{id_}.svg"] = svg("271 -58 406 516", beside)
    finally:
        P.watch = watch
    for id_ in UNITS[2]:
        out[f"menu/pictures/{id_}.svg"] = svg(VIEW[id_], drawn[id_][1])
    air, land = P.sky(0)
    out["menu/pictures/unit-intro.svg"] = svg("150 30 640 330", air.replace('width="640"', 'x="100" width="800"') + P.sun(0, 690, 276)
                                             + f'<g transform="translate(150 0)">{land}</g>' + P.hourglass(402, 58, 322, 128) + P.name(560, 284, 132, only_candle=True))
    out["menu/pictures/unit-reading.svg"] = svg("271 -58 406 516", mantel(P.plain(7, 15)))
    return out
