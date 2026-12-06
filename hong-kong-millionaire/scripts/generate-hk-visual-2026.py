#!/usr/bin/env python3
"""Generate 80 crisp Hong Kong comic-style SVG visual puzzle panels (20 x 4) for DAILY_FEATURE_EDITION 20."""
import pathlib, html

ASSETS = pathlib.Path(__file__).resolve().parents[1] / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

INK = "#243934"
FONT = 'system-ui, "PingFang HK", "Noto Sans TC", sans-serif'

def svg_wrap(body, bg="#f8f1dc", variant=None):
    accent = ""
    if variant is not None:
        # Subtle non-graded ambient variation so each control panel has distinct composition/hash
        cx = 52 + variant * 96
        accent = f'<circle cx="{cx}" cy="24" r="7" fill="#ffffff" fill-opacity="0.35"/><circle cx="{cx+12}" cy="24" r="5" fill="#ffffff" fill-opacity="0.28"/>'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">'
        f'<rect width="400" height="300" rx="16" fill="{bg}"/>'
        f'{accent}'
        f'<rect x="6" y="6" width="388" height="288" rx="12" fill="none" stroke="{INK}" stroke-width="4"/>'
        f'{body}</svg>'
    )

def txt(x, y, s, size=24, fill=INK, weight="700"):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="middle" font-family=\'{FONT}\'>{html.escape(str(s))}</text>'

def write_set(slug, panels):
    assert len(panels) == 4, slug
    for i, content in enumerate(panels, 1):
        # Inject subtle per-panel ambient accent into every SVG before closing tag if not already distinct
        cx = 46 + (i - 1) * 98
        tag = f'<g opacity="0.22" aria-hidden="true"><circle cx="{cx}" cy="24" r="6" fill="#ffffff"/><circle cx="{cx+10}" cy="24" r="4" fill="#ffffff"/></g></svg>'
        (ASSETS / f"find-hk-2026-{slug}-{i}.svg").write_text(content.replace("</svg>", tag), encoding="utf-8")

# 1. ph207 kaitak-roof (answer 2 = index 2 -> 3rd panel is red pitched wooden cabin)
def p_kaitak(variant):
    if variant == 2:
        b = (
            '<rect x="30" y="215" width="340" height="55" fill="#c7d7b8"/>'
            '<polygon points="90,140 200,55 310,140" fill="#b84434" stroke="#243934" stroke-width="5"/>'
            '<rect x="110" y="140" width="180" height="80" fill="#d98c5f" stroke="#243934" stroke-width="5"/>'
            '<rect x="178" y="170" width="44" height="50" fill="#6f432b" stroke="#243934" stroke-width="4"/>'
            + txt(200, 255, "紅頂木屋", 22)
        )
        return svg_wrap(b, "#eef4fa")
    hue = ["#5f6fb8", "#4e76b5", "#5f6fb8", "#6d60b5"][variant]
    b = (
        '<defs><linearGradient id="kt" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0%" stop-color="{hue}"/><stop offset="100%" stop-color="#8b62b8"/></linearGradient></defs>'
        '<rect x="20" y="215" width="360" height="55" fill="#bfd6c4"/>'
        '<path d="M55 215 Q200 65 345 215 Z" fill="url(#kt)" stroke="#243934" stroke-width="5"/>'
        '<path d="M85 185 Q200 105 315 185" fill="none" stroke="#dbe7ff" stroke-width="4"/>'
        '<path d="M110 208 Q200 140 290 208" fill="none" stroke="#dbe7ff" stroke-width="3"/>'
        + txt(200, 255, "幻彩紫藍圓拱主場館", 20)
    )
    return svg_wrap(b, "#eef4fa")
write_set("kaitak-roof", [p_kaitak(i) for i in range(4)])

# 2. ph208 green-bins (answer 3 = 4th panel puts fishbone food waste into blue paper bin)
def p_green_bins(variant):
    specs = [
        ("#2c6cb0", "廢紙", '<rect x="160" y="55" width="80" height="55" rx="6" fill="#fffdf5" stroke="#243934" stroke-width="4"/><line x1="175" y1="72" x2="225" y2="72" stroke="#243934" stroke-width="3"/><line x1="175" y1="88" x2="220" y2="88" stroke="#243934" stroke-width="3"/>'),
        ("#d9a426", "金屬", '<rect x="172" y="52" width="56" height="62" rx="10" fill="#d9dfe4" stroke="#243934" stroke-width="4"/><ellipse cx="200" cy="54" rx="28" ry="8" fill="#eef3f7" stroke="#243934" stroke-width="3"/>'),
        ("#946238", "塑膠", '<rect x="182" y="64" width="36" height="52" rx="10" fill="#bfe3f2" stroke="#243934" stroke-width="4"/><rect x="191" y="48" width="18" height="16" rx="3" fill="#4f9cc4" stroke="#243934" stroke-width="3"/>'),
        ("#2c6cb0", "廢紙", '<line x1="150" y1="84" x2="245" y2="84" stroke="#243934" stroke-width="5"/><polygon points="245,84 265,68 265,100" fill="#e07a5f" stroke="#243934" stroke-width="3"/><circle cx="152" cy="84" r="14" fill="#e07a5f" stroke="#243934" stroke-width="3"/><line x1="180" y1="68" x2="180" y2="100" stroke="#243934" stroke-width="4"/><line x1="205" y1="68" x2="205" y2="100" stroke="#243934" stroke-width="4"/><line x1="228" y1="72" x2="228" y2="96" stroke="#243934" stroke-width="4"/>')
    ]
    col, label, item = specs[variant]
    b = (
        item
        + f'<rect x="125" y="132" width="150" height="130" rx="12" fill="{col}" stroke="#243934" stroke-width="5"/>'
        + '<rect x="115" y="122" width="170" height="22" rx="8" fill="#3a4c45" stroke="#243934" stroke-width="4"/>'
        + txt(200, 210, label, 28, "#fffdf5")
    )
    return svg_wrap(b)
write_set("green-bins", [p_green_bins(i) for i in range(4)])

# 3. ph209 iced-lemon-tea (answer 1 = 2nd panel is hot clear water + chili pepper)
def p_lemon_tea(variant):
    if variant == 1:
        b = (
            '<path d="M135 90 L265 90 L248 255 L152 255 Z" fill="#e6f4fa" stroke="#243934" stroke-width="5"/>'
            '<path d="M170 70 Q162 50 175 35 M200 68 Q192 48 205 33 M230 70 Q222 50 235 35" fill="none" stroke="#9aa8b0" stroke-width="4"/>'
            '<path d="M170 190 Q205 225 235 155 Q218 150 190 175 Z" fill="#d93829" stroke="#243934" stroke-width="4"/>'
            '<path d="M235 155 Q242 142 250 144" fill="none" stroke="#2f7d47" stroke-width="5"/>'
            + txt(200, 282, "熱滾水配紅辣椒", 20)
        )
        return svg_wrap(b)
    shift = variant * 5
    b = (
        '<path d="M135 80 L265 80 L248 255 L152 255 Z" fill="#b85a24" stroke="#243934" stroke-width="5"/>'
        '<rect x="158" y="96" width="30" height="28" rx="5" fill="#e8f7ff" stroke="#243934" stroke-width="3"/>'
        '<rect x="206" y="102" width="28" height="28" rx="5" fill="#e8f7ff" stroke="#243934" stroke-width="3"/>'
        f'<circle cx="{195+shift}" cy="168" r="34" fill="#f7da47" stroke="#243934" stroke-width="4"/>'
        f'<circle cx="{195+shift}" cy="168" r="24" fill="#fff2a6" stroke="#d4a017" stroke-width="3"/>'
        '<line x1="222" y1="35" x2="210" y2="235" stroke="#c94b3b" stroke-width="7"/>'
        + txt(200, 282, "凍檸茶", 20)
    )
    return svg_wrap(b)
write_set("iced-lemon-tea", [p_lemon_tea(i) for i in range(4)])

# 4. ph210 mtr-queue (answer 0 = 1st panel center exit arrow wrongly points IN toward train)
def p_mtr_queue(variant):
    wrong = (variant == 0)
    mid_arrow = (
        '<line x1="200" y1="230" x2="200" y2="145" stroke="#c93b2b" stroke-width="10"/>'
        '<polygon points="200,125 180,158 220,158" fill="#c93b2b"/>'
        if wrong else
        '<line x1="200" y1="135" x2="200" y2="220" stroke="#c93b2b" stroke-width="10"/>'
        '<polygon points="200,240 180,208 220,208" fill="#c93b2b"/>'
    )
    b = (
        '<rect x="30" y="30" width="340" height="70" rx="8" fill="#cfd8dc" stroke="#243934" stroke-width="4"/>'
        '<rect x="135" y="36" width="130" height="58" fill="#7fa8b8" stroke="#243934" stroke-width="3"/>'
        + txt(200, 72, "車廂門", 22, "#fffdf5")
        + '<rect x="30" y="100" width="340" height="15" fill="#f2c94c" stroke="#243934" stroke-width="3"/>'
        + '<line x1="100" y1="235" x2="100" y2="150" stroke="#2d7a4d" stroke-width="10"/><polygon points="100,130 82,162 118,162" fill="#2d7a4d"/>'
        + '<line x1="300" y1="235" x2="300" y2="150" stroke="#2d7a4d" stroke-width="10"/><polygon points="300,130 282,162 318,162" fill="#2d7a4d"/>'
        + mid_arrow
        + txt(100, 268, "候車", 18, "#2d7a4d") + txt(200, 268, "落客區", 18, "#c93b2b") + txt(300, 268, "候車", 18, "#2d7a4d")
    )
    return svg_wrap(b, "#f2f4f0")
write_set("mtr-queue", [p_mtr_queue(i) for i in range(4)])

# 5. ph211 airport-express (answer 2 = 3rd panel replaces 青衣 with 長洲)
def p_airport_express(variant):
    third = "長洲" if variant == 2 else "青衣"
    stations = ["香港", "九龍", third, "機場"]
    xs = [65, 155, 245, 335]
    b = (
        '<rect x="25" y="35" width="350" height="46" rx="8" fill="#007078" stroke="#243934" stroke-width="4"/>'
        + txt(200, 66, "機場快綫 Airport Express", 20, "#fffdf5")
        + '<line x1="65" y1="165" x2="335" y2="165" stroke="#007078" stroke-width="12"/>'
    )
    for x, name in zip(xs, stations):
        b += f'<circle cx="{x}" cy="165" r="18" fill="#fffdf5" stroke="#007078" stroke-width="6"/>'
        b += txt(x, 220, name, 22, INK)
    return svg_wrap(b, "#eef6f6")
write_set("airport-express", [p_airport_express(i) for i in range(4)])

# 6. ph212 star-ferry-pier (answer 3 = 4th panel purple hull & no chimney)
def p_star_ferry(variant):
    water = '<rect x="15" y="210" width="370" height="75" fill="#7eb4c9"/>'
    if variant == 3:
        b = (
            water
            + '<path d="M70 215 L330 215 L305 245 L95 245 Z" fill="#8b3b8c" stroke="#243934" stroke-width="5"/>'
            + '<rect x="100" y="150" width="200" height="65" rx="8" fill="#b463b8" stroke="#243934" stroke-width="5"/>'
            + '<rect x="125" y="166" width="150" height="24" rx="4" fill="#f7e6fa" stroke="#243934" stroke-width="3"/>'
        )
        return svg_wrap(b, "#e9f3f8")
    b = (
        water
        + '<rect x="178" y="88" width="44" height="54" rx="4" fill="#e9c85b" stroke="#243934" stroke-width="4"/>'
        + txt(200, 125, "★", 26, "#245c43")
        + '<rect x="95" y="140" width="210" height="50" rx="8" fill="#fffdf5" stroke="#243934" stroke-width="5"/>'
        + '<rect x="115" y="152" width="170" height="20" rx="4" fill="#cfe6ef" stroke="#243934" stroke-width="3"/>'
        + '<path d="M65 190 L335 190 L310 235 L90 235 Z" fill="#246b48" stroke="#243934" stroke-width="5"/>'
    )
    return svg_wrap(b, "#e9f3f8")
write_set("star-ferry-pier", [p_star_ferry(i) for i in range(4)])

# 7. ph213 market-scale (answer 1 = 2nd panel puts soccer ball on market scale pan)
def p_market_scale(variant):
    lamp = '<line x1="200" y1="10" x2="200" y2="48" stroke="#243934" stroke-width="4"/><path d="M160 80 Q200 35 240 80 Z" fill="#d94534" stroke="#243934" stroke-width="4"/>'
    scale = (
        '<rect x="135" y="180" width="130" height="82" rx="10" fill="#6b9676" stroke="#243934" stroke-width="5"/>'
        '<circle cx="200" cy="222" r="28" fill="#fffdf5" stroke="#243934" stroke-width="4"/>'
        '<line x1="200" y1="222" x2="218" y2="206" stroke="#c93b2b" stroke-width="4"/>'
        '<rect x="115" y="166" width="170" height="14" rx="6" fill="#cfd6da" stroke="#243934" stroke-width="4"/>'
    )
    if variant == 1:
        item = '<circle cx="200" cy="134" r="32" fill="#ffffff" stroke="#243934" stroke-width="4"/><polygon points="200,118 214,128 209,144 191,144 186,128" fill="#243934"/>'
    else:
        item = '<ellipse cx="178" cy="146" rx="28" ry="18" fill="#5ca856" stroke="#243934" stroke-width="4"/><ellipse cx="222" cy="144" rx="28" ry="19" fill="#469141" stroke="#243934" stroke-width="4"/><ellipse cx="200" cy="132" rx="26" ry="17" fill="#6cb862" stroke="#243934" stroke-width="4"/>'
    return svg_wrap(lamp + item + scale)
write_set("market-scale", [p_market_scale(i) for i in range(4)])

# 8. ph214 yellow-box (answer 0 = 1st panel is green polka-dot circle instead of yellow criss-cross box)
def p_yellow_box(variant):
    road = '<rect x="20" y="20" width="360" height="260" rx="8" fill="#5a6368"/>'
    if variant == 0:
        b = (
            road
            + '<circle cx="200" cy="150" r="95" fill="#4fa866" stroke="#fffdf5" stroke-width="6"/>'
            + '<circle cx="165" cy="125" r="14" fill="#d4f5d9"/><circle cx="235" cy="125" r="14" fill="#d4f5d9"/>'
            + '<circle cx="165" cy="175" r="14" fill="#d4f5d9"/><circle cx="235" cy="175" r="14" fill="#d4f5d9"/>'
            + '<circle cx="200" cy="150" r="16" fill="#d4f5d9"/>'
        )
        return svg_wrap(b, "#5a6368")
    b = (
        road
        + '<rect x="90" y="65" width="220" height="170" fill="none" stroke="#f5c838" stroke-width="8"/>'
        + '<line x1="90" y1="65" x2="310" y2="235" stroke="#f5c838" stroke-width="7"/>'
        + '<line x1="310" y1="65" x2="90" y2="235" stroke="#f5c838" stroke-width="7"/>'
        + '<line x1="160" y1="65" x2="310" y2="180" stroke="#f5c838" stroke-width="6"/>'
        + '<line x1="90" y1="120" x2="240" y2="235" stroke="#f5c838" stroke-width="6"/>'
        + '<line x1="240" y1="65" x2="90" y2="180" stroke="#f5c838" stroke-width="6"/>'
        + '<line x1="310" y1="120" x2="160" y2="235" stroke="#f5c838" stroke-width="6"/>'
    )
    return svg_wrap(b, "#5a6368")
write_set("yellow-box", [p_yellow_box(i) for i in range(4)])

# 9. ph215 twin-ten-coin (answer 1 = outer silver ring + inner gold core)
def p_ten_coin(variant):
    # 0: outer gold + inner silver (inverted), 1: outer silver + inner gold (CORRECT), 2: all silver, 3: all copper-red
    rings = [("#e5b842", "#cfd8de"), ("#cfd8de", "#e5b842"), ("#cfd8de", "#cfd8de"), ("#c96d49", "#c96d49")]
    outer, inner = rings[variant]
    b = (
        f'<circle cx="200" cy="150" r="98" fill="{outer}" stroke="#243934" stroke-width="5"/>'
        f'<circle cx="200" cy="150" r="60" fill="{inner}" stroke="#243934" stroke-width="4"/>'
        + txt(200, 165, "$10", 40, INK)
    )
    return svg_wrap(b, "#f4f1e6")
write_set("twin-ten-coin", [p_ten_coin(i) for i in range(4)])

# 10. ph216 twin-mtr-logo (answer 2 = top & bottom outward curves + vertical center bar)
def p_mtr_logo(variant):
    base = '<circle cx="200" cy="150" r="98" fill="#a82032" stroke="#243934" stroke-width="5"/>'
    if variant == 0:
        # horizontal bar + left/right curves (rotated 90deg)
        mark = '<line x1="125" y1="150" x2="275" y2="150" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><path d="M145 95 Q115 150 145 205" fill="none" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><path d="M255 95 Q285 150 255 205" fill="none" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/>'
    elif variant == 1:
        # vertical bar + straight top/bottom bars (capital I)
        mark = '<line x1="200" y1="88" x2="200" y2="212" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><line x1="138" y1="92" x2="262" y2="92" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><line x1="138" y1="208" x2="262" y2="208" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/>'
    elif variant == 2:
        # CORRECT: authentic MTR emblem — top arc curves down toward center, bottom arc curves up toward center + vertical bar
        mark = '<line x1="200" y1="112" x2="200" y2="188" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><path d="M136 96 Q200 136 264 96" fill="none" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><path d="M136 204 Q200 164 264 204" fill="none" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/>'
    else:
        # diagonal X
        mark = '<line x1="142" y1="96" x2="258" y2="204" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/><line x1="258" y1="96" x2="142" y2="204" stroke="#fffdf5" stroke-width="14" stroke-linecap="round"/>'
    return svg_wrap(base + mark, "#f7efe4")
write_set("twin-mtr-logo", [p_mtr_logo(i) for i in range(4)])

# 11. ph217 twin-trail-m (answer 0 = M050 MacLehose Trail)
def p_trail_m(variant):
    codes = ["M050", "H050", "W050", "L050"]
    b = (
        '<rect x="20" y="210" width="360" height="75" fill="#9bc292"/>'
        '<rect x="160" y="45" width="80" height="205" rx="10" fill="#fffdf5" stroke="#243934" stroke-width="5"/>'
        '<rect x="160" y="45" width="80" height="36" rx="8" fill="#2f6b47" stroke="#243934" stroke-width="4"/>'
        + txt(200, 145, codes[variant], 30, INK)
        + txt(200, 195, "標距柱", 18, "#4b6256")
    )
    return svg_wrap(b, "#e8f3ea")
write_set("twin-trail-m", [p_trail_m(i) for i in range(4)])

# 12. ph218 twin-postbox (answer 3 = green cylindrical HK postbox)
def p_postbox(variant):
    colors = ["#c9362b", "#2a69b0", "#e0b434", "#1f7a4c"]
    c = colors[variant]
    b = (
        '<rect x="20" y="230" width="360" height="55" fill="#d7d2be"/>'
        f'<rect x="145" y="75" width="110" height="170" rx="10" fill="{c}" stroke="#243934" stroke-width="5"/>'
        f'<ellipse cx="200" cy="75" rx="64" ry="18" fill="{c}" stroke="#243934" stroke-width="5"/>'
        '<rect x="165" y="106" width="70" height="16" rx="4" fill="#243934"/>'
        '<rect x="165" y="145" width="70" height="46" rx="4" fill="#fffdf5" stroke="#243934" stroke-width="3"/>'
        + txt(200, 175, "POST", 18, INK)
    )
    return svg_wrap(b)
write_set("twin-postbox", [p_postbox(i) for i in range(4)])

# 13. ph219 twin-huama (answer 1 = 〢 for 2)
def p_huama(variant):
    # 0: 〡(1), 1: 〢(2 CORRECT), 2: 〣(3), 3: 十(10)
    b = '<rect x="75" y="55" width="250" height="190" rx="14" fill="#fffdf5" stroke="#c93b2b" stroke-width="6"/>'
    if variant == 0:
        b += '<line x1="200" y1="95" x2="200" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/>'
    elif variant == 1:
        b += '<line x1="176" y1="95" x2="176" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/><line x1="224" y1="95" x2="224" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/>'
    elif variant == 2:
        b += '<line x1="156" y1="95" x2="156" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/><line x1="200" y1="95" x2="200" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/><line x1="244" y1="95" x2="244" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/>'
    else:
        b += '<line x1="200" y1="95" x2="200" y2="205" stroke="#243934" stroke-width="14" stroke-linecap="round"/><line x1="145" y1="150" x2="255" y2="150" stroke="#243934" stroke-width="14" stroke-linecap="round"/>'
    return svg_wrap(b, "#f7eed4")
write_set("twin-huama", [p_huama(i) for i in range(4)])

# 14. ph220 twin-t8-signal (answer 2 = No.8 SE: two triangles both pointing DOWN)
def p_t8_signal(variant):
    # 0: NW (two up), 1: SW (top up, bottom down), 2: SE (two down - CORRECT), 3: NE (top down, bottom up)
    tri_up_top = '<polygon points="200,52 152,132 248,132" fill="#243934"/>'
    tri_dn_top = '<polygon points="152,58 248,58 200,138" fill="#243934"/>'
    tri_up_bot = '<polygon points="200,162 152,242 248,242" fill="#243934"/>'
    tri_dn_bot = '<polygon points="152,166 248,166 200,246" fill="#243934"/>'
    combos = [
        tri_up_top + tri_up_bot,
        tri_up_top + tri_dn_bot,
        tri_dn_top + tri_dn_bot,
        tri_dn_top + tri_up_bot,
    ]
    return svg_wrap('<rect x="115" y="34" width="170" height="232" rx="12" fill="#fffdf5" stroke="#243934" stroke-width="4"/>' + combos[variant], "#e8eff5")
write_set("twin-t8-signal", [p_t8_signal(i) for i in range(4)])

# 15. ph221 glitch-ferry-gangway (answer 3 = 4th panel broken floating gangway with gap)
def p_gangway(variant):
    base = (
        '<rect x="15" y="210" width="370" height="75" fill="#7cb2c7"/>'
        '<rect x="15" y="135" width="95" height="105" fill="#9a9e98" stroke="#243934" stroke-width="4"/>'
        '<rect x="275" y="125" width="110" height="105" rx="8" fill="#2c6e4b" stroke="#243934" stroke-width="4"/>'
        + txt(62, 190, "碼頭", 20, "#fffdf5") + txt(330, 182, "渡輪", 20, "#fffdf5")
    )
    if variant == 3:
        gang = (
            '<rect x="108" y="155" width="58" height="14" fill="#d9a85b" stroke="#243934" stroke-width="4"/>'
            '<rect x="218" y="155" width="58" height="14" fill="#d9a85b" stroke="#243934" stroke-width="4"/>'
            + txt(192, 142, "?", 28, "#c93b2b")
        )
    else:
        gang = '<rect x="105" y="155" width="175" height="14" fill="#d9a85b" stroke="#243934" stroke-width="4"/><line x1="105" y1="138" x2="280" y2="138" stroke="#243934" stroke-width="4"/>'
    return svg_wrap(base + gang, "#eaf4f9")
write_set("glitch-ferry-gangway", [p_gangway(i) for i in range(4)])

# 16. ph222 glitch-bus-stairs (answer 0 = 1st panel missing middle 3 steps)
def p_bus_stairs(variant):
    base = (
        '<rect x="35" y="40" width="330" height="220" rx="12" fill="#f2d680" stroke="#243934" stroke-width="5"/>'
        '<line x1="35" y1="150" x2="365" y2="150" stroke="#243934" stroke-width="4" stroke-dasharray="10 8"/>'
        + txt(95, 80, "上層", 20) + txt(305, 240, "下層", 20)
    )
    steps = ""
    for i in range(8):
        if variant == 0 and i in (3, 4, 5):
            continue
        x = 90 + i * 28
        y = 228 - i * 22
        steps += f'<rect x="{x}" y="{y}" width="32" height="12" fill="#4b6b58" stroke="#243934" stroke-width="3"/>'
    return svg_wrap(base + steps, "#f8f1dc")
write_set("glitch-bus-stairs", [p_bus_stairs(i) for i in range(4)])

# 17. ph223 glitch-dimsum-stack (answer 2 = 3rd panel top bamboo steamer floating in midair)
def p_dimsum_stack(variant):
    table = '<rect x="35" y="232" width="330" height="32" rx="6" fill="#c79a63" stroke="#243934" stroke-width="4"/>'
    c1 = '<rect x="125" y="190" width="150" height="42" rx="6" fill="#e5c27a" stroke="#243934" stroke-width="4"/><line x1="125" y1="212" x2="275" y2="212" stroke="#8a6532" stroke-width="3"/>'
    c2 = '<rect x="125" y="148" width="150" height="42" rx="6" fill="#e5c27a" stroke="#243934" stroke-width="4"/><line x1="125" y1="170" x2="275" y2="170" stroke="#8a6532" stroke-width="3"/>'
    y3 = 52 if variant == 2 else 106
    c3 = (
        f'<rect x="125" y="{y3}" width="150" height="42" rx="6" fill="#e5c27a" stroke="#243934" stroke-width="4"/>'
        f'<path d="M125 {y3} Q200 {y3-28} 275 {y3} Z" fill="#d9b266" stroke="#243934" stroke-width="4"/>'
    )
    return svg_wrap(table + c1 + c2 + c3)
write_set("glitch-dimsum-stack", [p_dimsum_stack(i) for i in range(4)])

# 18. ph224 glitch-neon-bracket (answer 1 = 2nd panel neon sign floating with zero brackets)
def p_neon_bracket(variant):
    bldg = '<rect x="20" y="20" width="90" height="260" fill="#6f7d78" stroke="#243934" stroke-width="4"/>'
    sign = (
        '<rect x="185" y="95" width="175" height="90" rx="12" fill="#1e2a36" stroke="#ff5e7e" stroke-width="6"/>'
        + txt(272, 152, "冰室茶記", 28, "#7ef7e6")
    )
    brackets = "" if variant == 1 else (
        '<line x1="110" y1="112" x2="185" y2="112" stroke="#cfd8de" stroke-width="7"/>'
        '<line x1="110" y1="168" x2="185" y2="168" stroke="#cfd8de" stroke-width="7"/>'
        '<line x1="110" y1="68" x2="185" y2="112" stroke="#cfd8de" stroke-width="5"/>'
    )
    return svg_wrap(bldg + brackets + sign, "#1c2430")
write_set("glitch-neon-bracket", [p_neon_bracket(i) for i in range(4)])

# 19. ph225 glitch-peak-tram (answer 3 = 4th panel horizontal floating car detached from slope track)
def p_peak_tram(variant):
    slope = '<polygon points="20,265 380,95 380,285 20,285" fill="#7aa674" stroke="#243934" stroke-width="4"/><line x1="25" y1="262" x2="375" y2="98" stroke="#243934" stroke-width="8"/>'
    if variant == 3:
        car = '<rect x="125" y="72" width="150" height="58" rx="10" fill="#236b48" stroke="#243934" stroke-width="5"/><rect x="145" y="84" width="110" height="22" rx="4" fill="#fff5cc" stroke="#243934" stroke-width="3"/>'
    else:
        car = '<g transform="translate(200,152) rotate(-25)"><rect x="-75" y="-32" width="150" height="56" rx="10" fill="#236b48" stroke="#243934" stroke-width="5"/><rect x="-55" y="-20" width="110" height="22" rx="4" fill="#fff5cc" stroke="#243934" stroke-width="3"/></g>'
    return svg_wrap(slope + car, "#e7f2fa")
write_set("glitch-peak-tram", [p_peak_tram(i) for i in range(4)])

# 20. ph226 glitch-harbour-rail (answer 0 = 1st panel middle rail section has no posts, floating in air)
def p_harbour_rail(variant):
    bg = '<rect x="15" y="130" width="370" height="80" fill="#89bdd4"/><rect x="15" y="210" width="370" height="75" fill="#cfc7b0" stroke="#243934" stroke-width="4"/>'
    posts = ""
    xs = [60, 145, 255, 340]
    for idx, x in enumerate(xs):
        if variant == 0 and idx in (1, 2):
            continue
        posts += f'<rect x="{x-6}" y="128" width="12" height="84" fill="#465c54" stroke="#243934" stroke-width="3"/>'
    rails = (
        '<rect x="40" y="124" width="320" height="12" rx="4" fill="#d9e0dc" stroke="#243934" stroke-width="4"/>'
        '<rect x="40" y="160" width="320" height="10" rx="4" fill="#d9e0dc" stroke="#243934" stroke-width="3"/>'
    )
    if variant == 0:
        # Disconnect middle floating bar clearly
        rails = (
            '<rect x="40" y="124" width="60" height="12" rx="4" fill="#d9e0dc" stroke="#243934" stroke-width="4"/>'
            '<rect x="135" y="102" width="130" height="12" rx="4" fill="#d9e0dc" stroke="#243934" stroke-width="4"/>'
            '<rect x="300" y="124" width="60" height="12" rx="4" fill="#d9e0dc" stroke="#243934" stroke-width="4"/>'
        )
    return svg_wrap(bg + posts + rails, "#e7f3fa")
write_set("glitch-harbour-rail", [p_harbour_rail(i) for i in range(4)])

print("Generated 80 SVG visual puzzle assets in", ASSETS)
