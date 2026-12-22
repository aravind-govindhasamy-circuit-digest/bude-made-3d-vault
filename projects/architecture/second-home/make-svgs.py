#!/usr/bin/env python3
"""Draws site-plan.svg and house-plan.svg for the Second Home plan.

Plain Python, no packages. Feet throughout. Site: X runs west -> east, Y runs
south -> north, origin at the plot's south-west corner (plot 330' x 264').
House: X west -> east, Y south -> north, origin at the house block's
south-west corner (block 44' x 32'). PLAN.md quotes the same numbers.
Run: python3 make-svgs.py
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PW, PH = 330, 264          # plot, feet
HX, HY = 226, 110          # house block south-west corner on the site

# name, (x0, y0, x1, y1), fill, label lines
SITE = [
    ("Food forest A", (12, 12, 115, 150), "#cfe8c0", ["Food forest", "(mango, jack, guava,", "sapota, amla, banana)"]),
    ("Food forest B", (141, 12, 176, 186), "#cfe8c0", ["Food", "forest"]),
    ("Food forest C", (180, 12, 318, 66), "#cfe8c0", ["Food forest (south)"]),
    ("Polyhouse", (12, 155, 115, 207), "#dfe9f3", ["Polyhouse ~500 m²", "(cucumber / capsicum)"]),
    ("Vermicompost", (12, 212, 55, 224), "#e8d8c0", ["Vermicompost, nursery"]),
    ("Store", (20, 228, 45, 248), "#e9e2d0", ["Store,", "tools"]),
    ("Pack house", (70, 228, 110, 248), "#f3e3b5", ["Pack house +", "honey room"]),
    ("Drip beds", (141, 208, 225, 236), "#e5f0c8", ["Drip beds: greens, veg,", "bee flowers"]),
    ("Solar pump", (141, 240, 171, 252), "#c9d6e8", ["Solar pump"]),
    ("Pond bund", (240, 210, 320, 254), "#e6efe0", []),
    ("Pond", (245, 214, 315, 250), "#a9d3ec", ["Farm pond", "~70' × 36' × 8'"]),
    ("Home compound", (180, 70, 330, 190), "#f7f3ea", []),
]
HOME = [
    ("Kitchen garden", (230, 74, 290, 95), "#dcefc9", ["Kitchen garden"]),
    ("Laundry court", (190, 100, 214, 118), "#ece6da", ["Laundry", "court"]),
    ("Septic", (186, 165, 206, 185), "#e0d6c8", ["Septic +", "soak pit"]),
    ("Play area", (235, 152, 280, 185), "#e9f5d8", ["Play area, lawn"]),
    ("Forecourt", (285, 118, 310, 166), "#eeeeee", ["Fore-", "court"]),
    ("Car shed", (288, 98, 308, 116), "#e2e2e2", ["Car shed"]),
    ("Gate building", (310, 72, 330, 110), "#f0dcc0", ["Shop,", "bath,", "worker", "home"]),
    ("Dog kennel", (318, 138, 330, 148), "#f0dcc0", ["Dog"]),
    ("Bumpset room", (302, 176, 310, 184), "#d8d8e8", []),
    ("Thanni thotti", (302, 168, 308, 173), "#a9d3ec", []),
    ("Sump", (314, 168, 326, 173), "#a9d3ec", []),
]
ROADS = [  # internal roads
    ("Main farm road 14'", (123, 8, 137, 256)),
    ("Link road 12'", (137, 192, 212, 204)),
    ("Drive", (310, 150, 330, 166)),
]

def flip(y, h):            # site Y north-up to SVG y
    return h - y

def rect(r, fill, s=2.5, ox=40, oy=40, h=PH, stroke="#555", sw=1, extra=""):
    x0, y0, x1, y1 = r
    return (f'<rect x="{ox + x0 * s:.1f}" y="{oy + flip(y1, h) * s:.1f}" '
            f'width="{(x1 - x0) * s:.1f}" height="{(y1 - y0) * s:.1f}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')

def label(r, lines, s=2.5, ox=40, oy=40, h=PH, size=9, bold=False):
    x0, y0, x1, y1 = r
    cx = ox + (x0 + x1) / 2 * s
    cy = oy + flip((y0 + y1) / 2, h) * s - (len(lines) - 1) * size * 0.6
    w = ' font-weight="bold"' if bold else ""
    out = []
    for i, t in enumerate(lines):
        out.append(f'<text x="{cx:.1f}" y="{cy + i * size * 1.2 + size * 0.35:.1f}" '
                   f'font-size="{size}" text-anchor="middle"{w}>{t}</text>')
    return "".join(out)

def site_svg():
    s, ox, oy = 2.5, 60, 84
    W, H = ox + PW * s + 260, oy + PH * s + 70
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" '
         f'viewBox="0 0 {W:.0f} {H:.0f}" font-family="Arial, sans-serif">',
         f'<rect width="{W:.0f}" height="{H:.0f}" fill="#ffffff"/>',
         f'<text x="{ox}" y="24" font-size="16" font-weight="bold">Second Home: site plan (draft for discussion)</text>',
         f'<text x="{ox}" y="42" font-size="11">2 acres, 330\' × 264\', roads assumed on the north and east. Feet. Not to be built from.</text>']
    # roads outside the plot
    o.append(f'<rect x="{ox - 2}" y="{oy - 22}" width="{PW * s + 26}" height="20" fill="#cfcfcf"/>')
    o.append(f'<text x="{ox + PW * s / 2}" y="{oy - 8}" font-size="10" text-anchor="middle">NORTH ROAD (farm gate)</text>')
    o.append(f'<rect x="{ox + PW * s + 2}" y="{oy - 22}" width="22" height="{PH * s + 22}" fill="#cfcfcf"/>')
    o.append(f'<text x="{ox + PW * s + 16}" y="{oy + PH * s / 2}" font-size="10" text-anchor="middle" '
             f'transform="rotate(90 {ox + PW * s + 16} {oy + PH * s / 2})">EAST ROAD (house gate)</text>')
    o.append(rect((0, 0, PW, PH), "#f4f8ee", s, ox, oy, stroke="#333", sw=2))
    # perimeter path
    o.append(rect((4, 4, PW - 4, PH - 4), "none", s, ox, oy, stroke="#b9a77d", sw=8, extra='stroke-opacity="0.45"'))
    for name, r, fill, lines in SITE:
        sw, st = (2.5, "#7a5c2e") if name == "Home compound" else (1, "#666")
        o.append(rect(r, fill, s, ox, oy, stroke=st, sw=sw))
        if lines:
            o.append(label(r, lines, s, ox, oy))
    for name, r in ROADS:
        o.append(rect(r, "#d9d2c3", s, ox, oy, stroke="#9a8f78"))
    o.append(label((123, 60, 137, 120), ["F", "A", "R", "M", " ", "R", "D"], s, ox, oy, size=8))
    o.append(label((137, 192, 212, 204), ["Link road to the house"], s, ox, oy, size=8))
    for name, r, fill, lines in HOME:
        o.append(rect(r, fill, s, ox, oy))
        if lines:
            o.append(label(r, lines, s, ox, oy, size=8))
    # house footprint (block, tower, sit-out, portico, veranda, yard)
    for r, f in [((HX, HY, HX + 44, HY + 32), "#f6d7a7"), ((HX - 12, HY + 9, HX, HY + 27), "#d8b98a"),
                 ((HX + 44, HY + 14, HX + 52, HY + 32), "#f1e3c8"), ((HX + 52, HY + 16, HX + 59, HY + 30), "#f1e3c8"),
                 ((HX, HY - 5, HX + 44, HY), "#f1e3c8"), ((HX + 29, HY - 13, HX + 44, HY - 5), "#ece6da")]:
        o.append(rect(r, f, s, ox, oy, stroke="#7a5c2e"))
    o.append(label((HX, HY, HX + 44, HY + 32), ["HOUSE", "G+1, faces east"], s, ox, oy, size=9, bold=True))
    o.append(label((HX - 12, HY + 9, HX, HY + 27), ["Stair", "tower"], s, ox, oy, size=7))
    o.append(label((HX + 29, HY - 13, HX + 44, HY - 5), ["Yard"], s, ox, oy, size=7))
    # kinaru, borewell, gates, apiary, Brahmasthan
    def pt(x, y):
        return ox + x * s, oy + flip(y, PH) * s
    x, y = pt(318, 180); o.append(f'<circle cx="{x}" cy="{y}" r="{5 * s}" fill="#a9d3ec" stroke="#555"/>')
    o.append(f'<text x="{x}" y="{y - 16}" font-size="8" text-anchor="middle">Kinaru</text>')
    x, y = pt(298, 186); o.append(f'<circle cx="{x}" cy="{y}" r="3" fill="#1f5fa8"/><text x="{x - 5}" y="{y + 3}" font-size="7" text-anchor="end">Borewell</text>')
    x, y = pt(165, 132); o.append(f'<circle cx="{x}" cy="{y}" r="{14 * s}" fill="#fffbe8" stroke="#c9a227" stroke-dasharray="4 3"/>')
    o.append(f'<text x="{x}" y="{y - 2}" font-size="8" text-anchor="middle">Brahmasthan</text><text x="{x}" y="{y + 8}" font-size="8" text-anchor="middle">kept open</text>')
    for bx, by in [(24, 118), (34, 118), (44, 118), (24, 128), (34, 128), (44, 128), (24, 138), (34, 138), (44, 138)]:
        x, y = pt(bx, by); o.append(f'<rect x="{x - 4}" y="{y - 3}" width="8" height="6" fill="#f2b705" stroke="#7a5a00"/>')
    o.append(label((18, 104, 52, 112), ["Apiary (Indian bees)"], s, ox, oy, size=8))
    for by in range(30, 250, 28):
        x, y = pt(139, by); o.append(f'<rect x="{x - 3}" y="{y - 2.5}" width="6" height="5" fill="#a86b00"/>')
    # gates
    for (gx0, gy0, gx1, gy1, t) in [(122, 262, 138, 266, "Farm gate 16'"), (328, 150, 332, 166, "")]:
        o.append(rect((gx0, gy0, gx1, gy1), "#2d6a2d", s, ox, oy, stroke="#2d6a2d"))
    x, y = pt(130, 264); o.append(f'<text x="{x + 24}" y="{y + 24}" font-size="9" font-weight="bold">Farm gate</text>')
    x, y = pt(330, 158); o.append(f'<text x="{x - 6}" y="{y + 3}" font-size="9" text-anchor="end" font-weight="bold">Main gate</text>')
    # timber trees on the south and west (heavy south-west)
    for tx in range(10, 320, 16):
        x, y = pt(tx, 4); o.append(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#3d7a3d"/>')
    for ty in range(20, 250, 16):
        x, y = pt(4, ty); o.append(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#3d7a3d"/>')
    # compound wall label
    o.append(label((180, 186, 330, 190), ["Home compound, 7' wall (150' × 120')"], s, ox, oy, size=8))
    # north arrow and legend
    lx = ox + PW * s + 40
    o.append(f'<g transform="translate({lx + 30},{oy + 20})"><path d="M0,-18 L8,10 L0,4 L-8,10 Z" fill="#333"/>'
             f'<text x="0" y="26" font-size="12" text-anchor="middle" font-weight="bold">N</text></g>')
    leg = [("#f6d7a7", "House (44' × 32')"), ("#d8b98a", "Stair tower, service room, solar"),
           ("#cfe8c0", "Food forest"), ("#dfe9f3", "Polyhouse"), ("#a9d3ec", "Water (pond, kinaru, sump)"),
           ("#f3e3b5", "Farm hub buildings"), ("#d9d2c3", "Internal roads"), ("#f2b705", "Bee boxes (Indian bees)"),
           ("#a86b00", "Stingless bee boxes"), ("#3d7a3d", "Timber trees (S + W)")]
    for i, (c, t) in enumerate(leg):
        yy = oy + 70 + i * 20
        o.append(f'<rect x="{lx}" y="{yy}" width="14" height="12" fill="{c}" stroke="#555"/>'
                 f'<text x="{lx + 20}" y="{yy + 10}" font-size="10">{t}</text>')
    o.append(f'<text x="{lx}" y="{oy + 300}" font-size="10">Vastu: NE open + water,</text>'
             f'<text x="{lx}" y="{oy + 314}" font-size="10">SW heavy (tall trees),</text>'
             f'<text x="{lx}" y="{oy + 328}" font-size="10">centre open, gates on the</text>'
             f'<text x="{lx}" y="{oy + 342}" font-size="10">good padas of E and N walls.</text>')
    # scale bar 50'
    o.append(f'<line x1="{ox}" y1="{oy + PH * s + 30}" x2="{ox + 50 * s}" y2="{oy + PH * s + 30}" stroke="#333" stroke-width="3"/>'
             f'<text x="{ox + 50 * s + 6}" y="{oy + PH * s + 34}" font-size="10">50 ft</text>')
    o.append("</svg>")
    return "\n".join(o)

# house rooms: (name lines, rect) in block feet
GROUND = [
    (["Elders' bedroom", "13' × 14'"], (0, 0, 13, 14)),
    (["Elders'", "bath 7×7"], (13, 0, 20, 7)),
    (["Common", "bath 7×7"], (13, 7, 20, 14)),
    (["Walk-in pantry", "+ store 9' × 14'"], (20, 0, 29, 14)),
    (["Kitchen (SE)", "15' × 14'"], (29, 0, 44, 14)),
    (["Passage 4'"], (0, 14, 44, 18)),
    (["Bedroom 2", "13' × 14'"], (0, 18, 13, 32)),
    (["Dining", "14' × 14'"], (13, 18, 27, 32)),
    (["Living (double height)", "17' × 14'"], (27, 18, 44, 32)),
    (["Pooja", "5×5"], (39, 27, 44, 32)),
    (["U-stair", "tower", "12' × 18'"], (-12, 9, 0, 27)),
    (["Sit-out", "8' × 18'", "thinnai"], (44, 14, 52, 32)),
    (["Portico", "7' × 14'"], (52, 16, 59, 30)),
    (["South veranda 5'"], (0, -5, 44, 0)),
    (["Kitchen utility yard"], (29, -13, 44, -5)),
]
FIRST = [
    (["Master bedroom", "13' × 14'"], (0, 0, 13, 14)),
    (["Master", "bath 7×7"], (13, 0, 20, 7)),
    (["Common", "bath 7×7"], (13, 7, 20, 14)),
    (["Bedroom 3", "12' × 14'"], (20, 0, 32, 14)),
    (["Study: 2 desks", "+ PS5, 12' × 14'"], (32, 0, 44, 14)),
    (["Passage / gallery 4'"], (0, 14, 44, 18)),
    (["Bedroom 4", "13' × 14'"], (0, 18, 13, 32)),
    (["Projector room", "14' × 14'"], (13, 18, 27, 32)),
    (["Open to living", "below"], (27, 18, 44, 32)),
    (["U-stair", "tower"], (-12, 9, 0, 27)),
    (["Balcony", "8' × 18'", "glass rail"], (44, 14, 52, 32)),
]
FILL = {"bath": "#d7e8f5", "Kitchen": "#f8e1c8", "pantry": "#f8e1c8", "Passage": "#f2f2f2",
        "U-stair": "#d8b98a", "Open": "#ffffff", "Sit-out": "#f1e3c8", "Portico": "#f1e3c8",
        "veranda": "#f1e3c8", "yard": "#ece6da", "Balcony": "#f1e3c8", "Pooja": "#f6e7a7"}

def house_svg():
    s, top = 11, 70
    fw = (59 + 12) * s                      # one floor's drawing width
    W, H = 2 * fw + 140, top + 48 * s + 90
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, sans-serif">',
         f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
         '<text x="30" y="26" font-size="16" font-weight="bold">Second Home: house plan (draft for discussion)</text>',
         '<text x="30" y="44" font-size="11">Faces east. Sizes are wall centre-lines in feet. Ground 1,408 + first 1,170 sq.ft, plus the stair tower (216 sq.ft a level). Not to be built from.</text>']
    for k, (title, rooms) in enumerate([("GROUND FLOOR", GROUND), ("FIRST FLOOR", FIRST)]):
        ox = 30 + k * (fw + 80) + 12 * s
        oy = top + 10
        h = 32                                   # block top at y=32; veranda/yard go below
        o.append(f'<text x="{ox + 22 * s}" y="{oy}" font-size="13" text-anchor="middle" font-weight="bold">{title}</text>')
        oy += 14
        for lines, r in rooms:
            fill = "#fbf3e4"
            for key, c in FILL.items():
                if key in " ".join(lines):
                    fill = c
            dash = 'stroke-dasharray="6 4"' if lines[0].startswith("Open") else ""
            o.append(rect(r, fill, s, ox, oy, h=h, stroke="#444", sw=1.5, extra=dash))
            o.append(label(r, lines, s, ox, oy, h=h, size=9))
        if k == 0:
            # main door on the living's east wall, Y 21 to 24.5
            x = ox + 44 * s; y0 = oy + flip(24.5, h) * s; y1 = oy + flip(21, h) * s
            o.append(f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y1}" stroke="#b03a2e" stroke-width="5"/>')
            o.append(f'<text x="{x + 4}" y="{y1 + 12}" font-size="8" fill="#b03a2e">Main door</text>')
            # stair door from the passage
            x = ox; y0 = oy + flip(17.5, h) * s; y1 = oy + flip(14.5, h) * s
            o.append(f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y1}" stroke="#b03a2e" stroke-width="4"/>')
        o.append(f'<text x="{ox + 22 * s}" y="{oy + 47 * s}" font-size="10" text-anchor="middle">WEST (back) ← → EAST (front, road)</text>')
    o.append(f'<g transform="translate({W - 50},{top + 30})"><path d="M0,-18 L8,10 L0,4 L-8,10 Z" fill="#333"/>'
             '<text x="0" y="26" font-size="12" text-anchor="middle" font-weight="bold">N</text></g>')
    o.append("</svg>")
    return "\n".join(o)

if __name__ == "__main__":
    for name, body in [("site-plan.svg", site_svg()), ("house-plan.svg", house_svg())]:
        with open(os.path.join(HERE, name), "w") as f:
            f.write(body + "\n")
        print("wrote", name)
