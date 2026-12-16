#!/usr/bin/env python3
"""Generate the paper-cut background scenes and event illustration.

Run from project root:  python tools/build_backgrounds.py
Outputs:
  assets/art/scenes/{title,camp,jungle,reef}.svg
  assets/art/events/wrecked-boat.svg
"""
from artkit import (
    SCENES, EVENTS, svg_doc, grain_overlay, vignette, wave, cloud, bird,
    palm_trunk, palm_crown, big_leaf, bush, sea_glints,
)


# ------------------------------------------------------------------ 标题插画
def build_title():
    W, H = 1600, 900
    gflt, grect = grain_overlay(W, H, seed=11, opacity=0.12)
    vg, vr = vignette(W, H, 0.3)
    defs = f"""
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="520" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f8efdc"/><stop offset=".36" stop-color="#f7d9aa"/>
      <stop offset=".68" stop-color="#f1af7d"/><stop offset="1" stop-color="#e78f68"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffe7a8" stop-opacity=".95"/>
      <stop offset=".45" stop-color="#ffd58a" stop-opacity=".38"/>
      <stop offset="1" stop-color="#ffd58a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sea" x1="0" y1="470" x2="0" y2="900" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f0b88c"/><stop offset=".12" stop-color="#c3a98e"/>
      <stop offset=".34" stop-color="#4b8f97"/><stop offset=".65" stop-color="#2b6c7a"/>
      <stop offset="1" stop-color="#173f4d"/>
    </linearGradient>
    <linearGradient id="islandFar" x1="0" y1="400" x2="0" y2="700" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#4e8260"/><stop offset="1" stop-color="#2a564c"/>
    </linearGradient>
    <linearGradient id="islandNear" x1="0" y1="540" x2="0" y2="760" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#437757"/><stop offset="1" stop-color="#244a43"/>
    </linearGradient>
    <linearGradient id="sand" x1="0" y1="610" x2="0" y2="900" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ebc68b"/><stop offset="1" stop-color="#c08a51"/>
    </linearGradient>
    {gflt}{vg}
    """
    p = []
    p.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    p.append('<circle cx="1205" cy="288" r="260" fill="url(#sunGlow)" class="glow"/>')
    p.append('<circle cx="1205" cy="288" r="104" fill="#f9d88f"/>')
    p.append('<circle cx="1205" cy="288" r="70" fill="#fbe5ad" opacity=".65"/>')
    p.append(cloud(420, 150, 1.35, "#f9ead2", 0.5, "drift-slow", -2))
    p.append(cloud(790, 96, 0.95, "#faeed9", 0.42, "drift", -5))
    p.append(cloud(1430, 190, 1.15, "#f7dcc0", 0.45, "drift-slow", -8))
    p.append(cloud(1080, 62, 0.62, "#faeed9", 0.48, "drift", -1))
    p.append(cloud(640, 235, 0.7, "#f8e0c2", 0.32, "drift-slow", -4))
    p.append(bird(970, 178, 0.85, "#4d4138", 0.62, 0.2))
    p.append(bird(1040, 148, 0.62, "#4d4138", 0.55, 1.4))
    p.append(bird(1508, 228, 0.8, "#4d4138", 0.5, 0.8))
    # 远岛
    p.append(
        '<path d="M420 486 C500 466 560 452 640 464 C700 446 750 450 800 466 C880 452 950 454 1040 472 '
        'L1040 500 L420 500 Z" fill="#6d9996" opacity=".62"/>'
    )
    p.append(
        '<path d="M560 488 C620 478 670 468 720 474 C760 456 815 456 860 472 C905 464 950 466 1000 480 '
        'L1000 500 L560 500 Z" fill="#447b7f" opacity=".86"/>'
    )
    # 远处小帆船
    p.append(
        '<g transform="translate(700 470)" opacity=".78">'
        '<path d="M-26 0 H26 L18 10 H-18 Z" fill="#3b4a52"/>'
        '<path d="M0 -44 V0" stroke="#3b4a52" stroke-width="3"/>'
        '<path d="M3 -42 L25 -12 H3 Z" fill="#f4e3c3" opacity=".9"/>'
        '<path d="M-3 -34 L-21 -12 H-3 Z" fill="#edd4ae" opacity=".85"/></g>'
    )
    # 海与浪
    p.append(f'<rect x="0" y="470" width="{W}" height="{H - 470}" fill="url(#sea)"/>')
    p.append(wave(W, H, 520, 6, H, "#7fb5b0", 0.26, 21, 0.4))
    p.append(wave(W, H, 575, 9, H, "#4c9299", 0.34, 17, 1.6))
    p.append(wave(W, H, 648, 11, H, "#266b79", 0.42, 14, 2.8))
    p.append(wave(W, H, 735, 14, H, "#1b4a59", 0.5, 12, 0.9))
    p.append(wave(W, H, 830, 16, H, "#113947", 0.55, 10, 2.0))
    # 落日倒影
    refl = []
    y = 505
    widths = [120, 84, 150, 70, 170, 96, 140, 60, 190, 110, 160, 80]
    for i, wd in enumerate(widths):
        off = (i % 3 - 1) * 16
        refl.append(
            f'<rect x="{1205 - wd / 2 + off:.1f}" y="{y}" width="{wd}" height="{7 + i % 3 * 2}" rx="5" '
            f'fill="#f9dca8" opacity="{max(0.22, 0.76 - i * 0.045):.2f}"/>'
        )
        y += 25
    p.append('<g class="shimmer" style="animation-duration:4.5s">' + "".join(refl) + "</g>")
    # 近处岛屿、山丘与沙滩
    p.append(
        '<path d="M940 900 C960 760 1010 640 1090 570 C1150 515 1220 480 1300 450 '
        'C1360 415 1430 392 1490 410 C1535 424 1575 452 1600 488 L1600 900 Z" fill="url(#islandFar)"/>'
    )
    p.append(
        '<path d="M1060 620 C1150 545 1260 470 1390 415 C1430 400 1460 400 1485 414 '
        'C1410 470 1350 530 1310 600 C1240 580 1160 590 1060 620 Z" fill="#5d906a" opacity=".55"/>'
    )
    p.append(
        '<path d="M940 900 C955 790 1000 700 1080 640 C1150 590 1220 565 1300 560 '
        'C1390 555 1500 580 1600 620 L1600 900 Z" fill="url(#islandNear)"/>'
    )
    p.append(
        '<path d="M1090 900 C1085 815 1125 728 1218 680 C1310 632 1445 620 1600 642 L1600 900 Z" '
        'fill="url(#sand)"/>'
    )
    p.append(
        '<path d="M1090 900 C1094 828 1132 752 1218 700 C1210 772 1200 842 1212 900 Z" '
        'fill="#f2d8a8" opacity=".45"/>'
    )
    # 棕榈
    p.append(palm_trunk(1455, 705, 1378, 330, 1510, 528, 34))
    p.append(palm_crown(1378, 330, 1.12))
    p.append(palm_trunk(1545, 720, 1570, 455, 1532, 580, 24))
    p.append(palm_crown(1570, 455, 0.7))
    # 沙滩上的小营地：帐篷、篝火与烟
    p.append(
        '<g transform="translate(1195 742)">'
        '<path d="M-42 22 L0 -30 L42 22 Z" fill="#f1dfc0" stroke="#2f2a24" stroke-width="4" stroke-linejoin="round"/>'
        '<path d="M0 -30 L42 22 L14 22 L0 4 Z" fill="#c8553d" opacity=".9" stroke="#2f2a24" stroke-width="3" stroke-linejoin="round"/>'
        '<path d="M32 22 h26 v-18 h-26 z" fill="#b98558" stroke="#2f2a24" stroke-width="3"/>'
        '</g>'
    )
    p.append('<ellipse cx="1326" cy="764" rx="22" ry="7" fill="#2f2a24" opacity=".25"/>')
    p.append('<path d="M1326 760 C1316 750 1320 740 1326 732 C1324 742 1334 746 1332 756 Z" fill="#e36a35"/>')
    p.append('<path d="M1330 744 C1326 732 1336 724 1330 710 C1346 720 1348 736 1340 746 Z" fill="#f6d6b0" opacity=".38"/>')
    # 前景叶丛
    p.append(bush(150, 910, [-96, -78, -60, -42, -24], [230, 280, 250, 290, 220],
                  ["#1f3f3a", "#2b5248", "#356352", "#294d43"], outline="#142c28"))
    p.append(bush(0, 890, [-66, -40, -16], [210, 250, 190], ["#2b5248", "#356352"], outline="#142c28"))
    p.append('<path d="M1200 900 C1330 860 1480 858 1600 880 L1600 900 Z" fill="#1b3a37" opacity=".5"/>')
    p.append('<path d="M1180 842 C1250 826 1300 824 1345 830" fill="none" stroke="#f8e8c6" stroke-width="5" opacity=".55" stroke-linecap="round"/>')
    p.append(grect)
    p.append(vr)
    return svg_doc(W, H, defs, "".join(p))


# ------------------------------------------------------------------ 营地
def build_camp():
    W, H = 1200, 720
    gflt, grect = grain_overlay(W, H, seed=5, opacity=0.12)
    vg, vr = vignette(W, H, 0.28)
    defs = f"""
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="440" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f8efdc"/><stop offset=".5" stop-color="#f6d7a8"/>
      <stop offset="1" stop-color="#f0b580"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffe8ad" stop-opacity=".9"/>
      <stop offset=".5" stop-color="#ffd68a" stop-opacity=".32"/>
      <stop offset="1" stop-color="#ffd68a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sea" x1="0" y1="252" x2="0" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#6aa5a2"/><stop offset=".45" stop-color="#37818b"/>
      <stop offset="1" stop-color="#1c5664"/>
    </linearGradient>
    <linearGradient id="sand" x1="0" y1="410" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ebc78d"/><stop offset=".6" stop-color="#dcb276"/>
      <stop offset="1" stop-color="#c18e54"/>
    </linearGradient>
    {gflt}{vg}
    """
    p = []
    p.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    p.append('<circle cx="938" cy="132" r="168" fill="url(#sunGlow)" class="glow"/>')
    p.append('<circle cx="938" cy="132" r="62" fill="#f9d88f"/>')
    p.append('<circle cx="938" cy="132" r="42" fill="#fbe5ad" opacity=".6"/>')
    p.append(cloud(210, 100, 0.9, "#faeed9", 0.62, "drift-slow", -1))
    p.append(cloud(640, 82, 0.62, "#faeed9", 0.48, "drift", -4))
    p.append(cloud(1080, 86, 0.58, "#f9e4c6", 0.5, "drift-slow", -6))
    p.append(bird(782, 148, 0.7, "#4d4138", 0.55, 0.3))
    p.append(bird(832, 126, 0.5, "#4d4138", 0.5, 1.1))
    p.append(bird(1040, 178, 0.62, "#4d4138", 0.45, 1.8))
    p.append('<path d="M0 258 C60 238 120 226 176 244 C220 234 262 242 300 258 Z" fill="#3f787a" opacity=".9"/>')
    p.append('<path d="M930 258 C990 236 1040 224 1090 238 C1130 226 1170 236 1200 252 L1200 262 L930 262 Z" fill="#3f787a" opacity=".85"/>')
    p.append('<path d="M380 258 C440 246 500 240 560 250 C610 242 660 246 710 258 Z" fill="#6d9c99" opacity=".65"/>')
    # 海
    p.append(f'<rect x="0" y="252" width="{W}" height="260" fill="url(#sea)"/>')
    p.append(wave(W, H, 286, 4, H, "#8bbdb5", 0.28, 20, 0.3))
    p.append(wave(W, H, 326, 6, H, "#4c9399", 0.35, 16, 1.4))
    p.append(wave(W, H, 368, 8, H, "#236775", 0.4, 13, 2.5))
    p.append(wave(W, H, 405, 9, H, "#194956", 0.45, 11, 0.8))
    p.append(sea_glints([(900, 292, 80), (930, 315, 56), (884, 342, 110), (912, 372, 70), (860, 398, 118)]))
    # 沙滩
    p.append(
        '<path d="M0 438 C110 452 205 420 330 428 C465 438 585 410 730 421 C880 433 1035 407 1200 423 '
        'L1200 720 L0 720 Z" fill="url(#sand)"/>'
    )
    p.append(
        '<path d="M0 438 C110 452 205 420 330 428 C465 438 585 410 730 421 C880 433 1035 407 1200 423" '
        'fill="none" stroke="#f9eedb" stroke-width="8" opacity=".8" stroke-linecap="round"/>'
    )
    p.append(
        '<path d="M0 468 C130 482 240 452 380 460 C520 468 640 444 780 454 C920 464 1060 440 1200 452 '
        'L1200 482 C1060 470 920 492 780 482 C640 472 520 496 380 488 C240 480 130 512 0 498 Z" '
        'fill="#f3dcb1" opacity=".38"/>'
    )
    p.append('<path d="M0 636 C190 610 340 630 500 652 C660 674 810 640 990 634 C1080 630 1150 634 1200 642 L1200 720 L0 720 Z" fill="#b88450" opacity=".28"/>')
    p.append('<ellipse cx="248" cy="510" rx="18" ry="6" fill="#a77c51" opacity=".45"/><ellipse cx="290" cy="522" rx="8" ry="3.5" fill="#a77c51" opacity=".4"/>')
    p.append('<ellipse cx="912" cy="472" rx="22" ry="7" fill="#a77c51" opacity=".4"/><ellipse cx="958" cy="484" rx="9" ry="4" fill="#a77c51" opacity=".35"/>')
    # 礁石
    p.append('<path d="M1005 470 L1030 438 L1080 430 L1122 448 L1148 482 L1110 498 L1040 498 Z" fill="#7e8782" stroke="#2f2a24" stroke-width="5" stroke-linejoin="round"/>')
    p.append('<path d="M1030 438 L1060 462 L1048 494 L1014 478 Z" fill="#9ea59d" opacity=".8"/>')
    p.append('<path d="M1122 448 L1138 468 L1120 494 L1092 479 Z" fill="#626c68" opacity=".7"/>')
    p.append('<path d="M1080 495 L1100 462 L1128 468 L1122 500 Z" fill="#6f7873" stroke="#2f2a24" stroke-width="4" stroke-linejoin="round"/>')
    # 海星
    p.append('<g transform="translate(870 606) rotate(18)" fill="#e07a4d" stroke="#2f2a24" stroke-width="3" stroke-linejoin="round"><path d="M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6 Z"/></g>')
    # 棕榈
    p.append(palm_trunk(118, 678, 255, 252, 186, 462, 32))
    p.append(palm_crown(255, 252, 0.9))
    p.append(palm_trunk(1128, 610, 1048, 268, 1118, 436, 23))
    p.append(palm_crown(1048, 268, 0.66))
    # 前景叶丛
    p.append(bush(10, 724, [-88, -70, -52, -34, -16], [170, 210, 190, 220, 165],
                  ["#1f3f3a", "#2b5248", "#356352", "#294d43"], outline="#142c28"))
    p.append(bush(1192, 720, [-170, -146, -122, -98, -72], [130, 170, 150, 180, 130],
                  ["#294d43", "#356352", "#2b5248"], outline="#142c28"))
    p.append(bush(30, 700, [-58, -40], [130, 160], ["#4f7a53", "#6f9956"], outline="#1f3a31", width_ratio=0.36))
    p.append(grect)
    p.append(vr)
    return svg_doc(W, H, defs, "".join(p))


# ------------------------------------------------------------------ 丛林
def build_jungle():
    W, H = 1200, 720
    gflt, grect = grain_overlay(W, H, seed=9, opacity=0.15)
    vg, vr = vignette(W, H, 0.38)
    defs = f"""
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#dce8b0"/><stop offset=".3" stop-color="#9dc084"/>
      <stop offset=".65" stop-color="#508062"/><stop offset="1" stop-color="#26483f"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff2bd" stop-opacity=".9"/>
      <stop offset=".5" stop-color="#f5e3a0" stop-opacity=".32"/>
      <stop offset="1" stop-color="#f5e3a0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="path" x1="0" y1="460" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#7e9467"/><stop offset=".45" stop-color="#a9a477"/>
      <stop offset="1" stop-color="#c2a672"/>
    </linearGradient>
    {gflt}{vg}
    """
    p = []
    p.append(f'<rect width="{W}" height="{H}" fill="url(#bg)"/>')
    p.append('<circle cx="610" cy="190" r="390" fill="url(#glow)" class="glow"/>')
    # 光柱
    for i, (x1, x2, wd, opa) in enumerate([(470, 190, 120, 0.13), (600, 470, 150, 0.11), (700, 890, 130, 0.1)]):
        p.append(f'<path d="M{x1} 0 L{x1 + wd} 0 L{x2 + wd * 1.8:.0f} 720 L{x2} 720 Z" fill="#fbe8ad" opacity="{opa}" class="shimmer" style="animation-delay:{i * 0.8}s"/>')
    # 远处林冠
    for cx, cy, rx, ry, col, opa in [(150, 120, 250, 170, "#7fa973", .55), (430, 70, 230, 130, "#6c9a6a", .5),
                                     (800, 60, 270, 135, "#79a56f", .5), (1090, 130, 230, 170, "#6c9a6a", .55)]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{col}" opacity="{opa}"/>')
    # 远处树干
    for x, wd, col in [(78, 74, "#30574a"), (1110, 88, "#2a4f45"), (930, 54, "#355e4c")]:
        p.append(f'<path d="M{x} 720 C{x - 26} 480 {x + 34} 250 {x + 6} -30 L{x + wd + 6} -30 C{x + wd + 34} 250 {x + wd - 26} 480 {x + wd} 720 Z" fill="{col}" stroke="#1c352f" stroke-width="5"/>')
    # 垂藤
    for x, y1, y2, bend, col in [(320, -10, 310, 40, "#3f6650"), (850, -10, 380, -46, "#3a5f4b"),
                                 (690, -10, 230, 26, "#4f7a53"), (180, 140, 420, -34, "#3f6650")]:
        p.append(f'<path d="M{x} {y1} Q {x + bend} {(y1 + y2) / 2} {x} {y2}" fill="none" stroke="#1f3a31" stroke-width="9" stroke-linecap="round"/>')
        p.append(f'<path d="M{x} {y1} Q {x + bend} {(y1 + y2) / 2} {x} {y2}" fill="none" stroke="{col}" stroke-width="5" stroke-linecap="round"/>')
        for t in (0.25, 0.45, 0.65, 0.82):
            yy = y1 + (y2 - y1) * t
            xx = x + 4 * t * (1 - t) * bend
            rot = -28 if t < 0.5 else 26
            dx = 10 if t < 0.5 else -10
            p.append(f'<ellipse cx="{xx + dx}" cy="{yy}" rx="14" ry="7" fill="{col}" stroke="#1f3a31" stroke-width="3" transform="rotate({rot} {xx} {yy})"/>')
    # 小径
    p.append('<path d="M392 720 C420 630 512 548 566 462 C602 478 648 542 792 720 Z" fill="url(#path)"/>')
    p.append('<path d="M392 720 C420 630 512 548 566 462" fill="none" stroke="#3b5e4c" stroke-width="10" opacity=".55"/>')
    p.append('<path d="M792 720 C700 600 640 520 606 478" fill="none" stroke="#3b5e4c" stroke-width="10" opacity=".45"/>')
    for cx, cy, rx, ry, col in [(540, 650, 74, 18, "#d8c391"), (575, 585, 46, 12, "#d8c391"),
                                (590, 532, 28, 8, "#d8c391"), (500, 680, 42, 10, "#af9b6d")]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{col}" opacity=".45"/>')
    # 中景蕨叶
    p.append(bush(170, 520, [-70, -46, -24, 2], [150, 190, 175, 150], ["#3f6650", "#4f7a53", "#58855a"], outline="#1c352f"))
    p.append(bush(1040, 520, [-180, -156, -134, -108], [160, 195, 180, 150], ["#3f6650", "#4f7a53", "#58855a"], outline="#1c352f"))
    # 花朵
    for cx, cy, sc, col in [(330, 566, 1.0, "#e07a4d"), (880, 596, 0.85, "#e6a04a"), (932, 548, 0.65, "#e07a4d")]:
        petals = ""
        for k in range(5):
            petals += f'<ellipse cx="0" cy="-16" rx="10" ry="17" fill="{col}" stroke="#1f3a31" stroke-width="3" transform="rotate({k * 72})"/>'
        p.append(f'<g transform="translate({cx} {cy}) scale({sc})">{petals}<circle r="9" fill="#f4d279" stroke="#1f3a31" stroke-width="3"/></g>')
    # 前景大叶
    p.append(bush(-10, 728, [-94, -74, -54, -34, -14, 6], [210, 260, 235, 270, 225, 170],
                  ["#1b3a32", "#234840", "#2c5647", "#1f4038"], outline="#10241f", width_ratio=0.36))
    p.append(bush(1210, 728, [-186, -166, -146, -126, -106, -86], [220, 270, 240, 275, 225, 170],
                  ["#1b3a32", "#234840", "#2c5647", "#1f4038"], outline="#10241f", width_ratio=0.36))
    p.append(bush(1210, 330, [-170, -146, -122], [130, 160, 135], ["#2c5647", "#3f6650"], outline="#10241f", width_ratio=0.36))
    p.append(bush(-10, 300, [-58, -34, -10], [130, 160, 130], ["#2c5647", "#3f6650"], outline="#10241f", width_ratio=0.36))
    # 萤火虫
    for i, (cx, cy, r) in enumerate([(355, 360, 5), (470, 420, 4), (820, 330, 5), (900, 410, 4),
                                     (640, 300, 4), (250, 440, 4), (960, 250, 4), (700, 470, 4)]):
        p.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 2.8}" fill="#ffe48f" opacity=".16"/>')
        p.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff0a8" class="firefly" style="animation-delay:{i * 0.45}s"/>')
    p.append(grect)
    p.append(vr)
    return svg_doc(W, H, defs, "".join(p))


# ------------------------------------------------------------------ 礁石滩
def build_reef():
    W, H = 1200, 720
    gflt, grect = grain_overlay(W, H, seed=13, opacity=0.12)
    vg, vr = vignette(W, H, 0.28)
    defs = f"""
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="300" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f8eedb"/><stop offset=".55" stop-color="#f6d5a4"/>
      <stop offset="1" stop-color="#eda876"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="270" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#edb88a"/><stop offset=".14" stop-color="#96ad9b"/>
      <stop offset=".4" stop-color="#43909a"/><stop offset="1" stop-color="#164656"/>
    </linearGradient>
    <linearGradient id="rock" x1="0" y1="430" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#a7a79d"/><stop offset=".5" stop-color="#7f8580"/>
      <stop offset="1" stop-color="#565f5d"/>
    </linearGradient>
    <linearGradient id="rockTop" x1="0" y1="460" x2="0" y2="720" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#c2beb0"/><stop offset="1" stop-color="#8a8e86"/>
    </linearGradient>
    <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8ec8be"/><stop offset="1" stop-color="#3b7f8d"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffe8ad" stop-opacity=".9"/>
      <stop offset=".5" stop-color="#ffd68a" stop-opacity=".32"/>
      <stop offset="1" stop-color="#ffd68a" stop-opacity="0"/>
    </radialGradient>
    {gflt}{vg}
    """
    p = []
    p.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    p.append('<circle cx="892" cy="126" r="150" fill="url(#sunGlow)" class="glow"/>')
    p.append('<circle cx="892" cy="126" r="56" fill="#f9d88f"/>')
    p.append(cloud(190, 96, 0.9, "#faeed9", 0.58, "drift-slow", -2))
    p.append(cloud(610, 70, 0.6, "#faeed9", 0.45, "drift", -5))
    p.append(cloud(1100, 112, 0.62, "#f9e4c6", 0.5, "drift-slow", -7))
    p.append(bird(500, 140, 0.62, "#4d4138", 0.55, 0.2))
    p.append(bird(556, 118, 0.46, "#4d4138", 0.5, 1.2))
    p.append(bird(760, 162, 0.55, "#4d4138", 0.45, 1.8))
    p.append('<path d="M540 278 C590 262 640 252 690 262 C735 250 790 254 840 272 Z" fill="#5d8f8f" opacity=".7"/>')
    p.append('<path d="M1000 278 C1040 262 1080 254 1120 262 C1150 258 1180 264 1200 272 L1200 280 L1000 280 Z" fill="#517f83" opacity=".8"/>')
    # 海
    p.append(f'<rect x="0" y="270" width="{W}" height="{H - 270}" fill="url(#sea)"/>')
    p.append(wave(W, H, 300, 4, H, "#8abdb4", 0.26, 20, 0.3))
    p.append(wave(W, H, 340, 6, H, "#4f969b", 0.32, 16, 1.5))
    p.append(wave(W, H, 386, 8, H, "#246e7c", 0.38, 13, 2.6))
    p.append(wave(W, H, 440, 10, H, "#194b5a", 0.45, 11, 0.9))
    p.append(wave(W, H, 512, 12, H, "#113a49", 0.5, 9, 2.0))
    p.append(wave(W, H, 596, 14, H, "#0d2e3c", 0.55, 8, 0.4))
    p.append(sea_glints([(850, 300, 82), (880, 326, 58), (836, 356, 112), (866, 392, 72), (820, 424, 124)]))
    # 海蚀柱
    p.append('<ellipse cx="150" cy="514" rx="120" ry="20" fill="#f7ead4" opacity=".55"/>')
    p.append('<path d="M52 520 L66 336 L118 286 L176 270 L222 322 L240 520 Z" fill="#6f7c7d" stroke="#2a3438" stroke-width="5" stroke-linejoin="round"/>')
    p.append('<path d="M66 336 L118 286 L176 270 L154 356 L104 384 Z" fill="#929b94" opacity=".85"/>')
    p.append('<path d="M176 270 L222 322 L240 520 L192 520 L170 388 Z" fill="#546367" opacity=".8"/>')
    p.append('<path d="M170 312 L118 286 L176 270 L222 322 L206 330 Z" fill="#6f9956" opacity=".85" stroke="#2a3438" stroke-width="4" stroke-linejoin="round"/>')
    p.append('<ellipse cx="326" cy="472" rx="80" ry="16" fill="#f7ead4" opacity=".5"/>')
    p.append('<path d="M266 478 L282 390 L326 352 L366 368 L390 478 Z" fill="#798687" stroke="#2a3438" stroke-width="5" stroke-linejoin="round"/>')
    p.append('<path d="M282 390 L326 352 L366 368 L342 404 L302 414 Z" fill="#9da59d" opacity=".8"/>')
    p.append('<path d="M326 352 L366 368 L390 478 L352 478 L336 398 Z" fill="#5a686b" opacity=".75"/>')
    p.append(bird(240, 238, 0.6, "#5b5249", 0.7, 0.6))
    p.append(bird(312, 260, 0.42, "#5b5249", 0.6, 1.4))
    # 右侧礁石台地
    p.append('<path d="M520 720 C560 664 628 618 716 592 C790 566 846 556 906 514 C964 474 1048 452 1200 430 L1200 720 Z" fill="url(#rock)" stroke="#243033" stroke-width="6" stroke-linejoin="round"/>')
    p.append('<path d="M636 720 C676 672 738 642 816 620 C892 598 952 574 1004 534 C1064 502 1120 486 1200 472 L1200 532 C1120 548 1058 574 1000 610 C936 650 872 676 806 706 L782 720 Z" fill="url(#rockTop)" opacity=".92"/>')
    p.append('<path d="M816 620 C892 598 952 574 1004 534 C1064 502 1120 486 1200 472" fill="none" stroke="#e1d9c4" stroke-width="4" opacity=".4"/>')
    # 潮池
    p.append('<ellipse cx="882" cy="618" rx="122" ry="36" fill="#31464b" opacity=".55"/>')
    p.append('<ellipse cx="882" cy="612" rx="114" ry="31" fill="url(#pool)" stroke="#dbe7db" stroke-width="5"/>')
    p.append('<path d="M808 608 C844 594 900 592 948 604" fill="none" stroke="#d9f0ea" stroke-width="4" opacity=".55" stroke-linecap="round"/>')
    p.append('<ellipse cx="1092" cy="566" rx="72" ry="22" fill="#31464b" opacity=".5"/>')
    p.append('<ellipse cx="1092" cy="562" rx="65" ry="18" fill="url(#pool)" stroke="#dbe7db" stroke-width="4"/>')
    p.append('<g transform="translate(950 632) rotate(24)" fill="#e07a4d" stroke="#2f2a24" stroke-width="3" stroke-linejoin="round"><path d="M0 -19 L5.5 -6 L19 -5 L8.5 4.5 L12 18 L0 11 L-12 18 L-8.5 4.5 L-19 -5 L-5.5 -6 Z"/></g>')
    p.append('<g transform="translate(812 624)"><path d="M-12 4 C-12 -8 12 -8 12 4 Z" fill="#f3e3c4" stroke="#2f2a24" stroke-width="3"/><path d="M-6 -1 L6 -1 M-3 -5 L3 -5" stroke="#b99b6c" stroke-width="2"/></g>')
    p.append('<g transform="translate(1130 576)"><path d="M-9 3 C-9 -6 9 -6 9 3 Z" fill="#f0d6ae" stroke="#2f2a24" stroke-width="2.6"/></g>')
    p.append('<path d="M684 668 C744 640 810 618 878 600 M1008 534 C1064 504 1128 484 1182 472" fill="none" stroke="#3d4a4b" stroke-width="3" opacity=".35"/>')
    p.append('<path d="M862 676 L920 646 M940 612 L1000 584" fill="none" stroke="#3d4a4b" stroke-width="3" opacity=".3"/>')
    # 左下角礁石
    p.append('<path d="M0 720 L0 616 L64 600 L132 616 L180 660 L232 720 Z" fill="#5e6968" stroke="#243033" stroke-width="5" stroke-linejoin="round"/>')
    p.append('<path d="M0 616 L64 600 L132 616 L98 642 L44 648 Z" fill="#8e9790" opacity=".85"/>')
    p.append('<path d="M132 616 L180 660 L232 720 L164 720 L128 664 Z" fill="#485457" opacity=".85"/>')
    p.append('<ellipse cx="70" cy="682" rx="42" ry="12" fill="#2f515b" opacity=".7"/>')
    p.append('<ellipse cx="70" cy="680" rx="38" ry="9" fill="url(#pool)" stroke="#dbe7db" stroke-width="3"/>')
    p.append('<path d="M840 606 C858 598 884 596 902 600" fill="none" stroke="#f5e6c4" stroke-width="3" opacity=".55" stroke-linecap="round"/>')
    p.append(grect)
    p.append(vr)
    return svg_doc(W, H, defs, "".join(p))


# ------------------------------------------------------------------ 事件插画：废弃木船
def build_wreck_event():
    W, H = 900, 520
    gflt, grect = grain_overlay(W, H, seed=21, opacity=0.12)
    vg, vr = vignette(W, H, 0.3)
    defs = f"""
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="280" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f6e8cc"/><stop offset=".45" stop-color="#f3cc96"/>
      <stop offset="1" stop-color="#e59468"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="236" x2="0" y2="520" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#e8ae82"/><stop offset=".25" stop-color="#7da296"/>
      <stop offset=".6" stop-color="#2f7480"/><stop offset="1" stop-color="#143f4d"/>
    </linearGradient>
    <linearGradient id="sand" x1="0" y1="330" x2="0" y2="520" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#e3bb7f"/><stop offset="1" stop-color="#b28150"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ffe6a6" stop-opacity=".95"/>
      <stop offset=".5" stop-color="#ffd58a" stop-opacity=".35"/>
      <stop offset="1" stop-color="#ffd58a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hull" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8b5c3e"/><stop offset="1" stop-color="#4b3124"/>
    </linearGradient>
    {gflt}{vg}
    """
    p = []
    p.append(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')
    p.append('<circle cx="700" cy="170" r="160" fill="url(#sunGlow)" class="glow"/>')
    p.append('<circle cx="700" cy="170" r="58" fill="#f9d88f"/>')
    p.append(cloud(160, 80, 0.72, "#faeed9", 0.55, "drift-slow", -2))
    p.append(cloud(410, 56, 0.46, "#faeed9", 0.4, "drift", -5))
    p.append(bird(520, 108, 0.5, "#4d4138", 0.55, 0.3))
    p.append(bird(565, 90, 0.36, "#4d4138", 0.5, 1.2))
    p.append('<path d="M0 250 C50 236 110 232 160 242 C200 232 250 238 290 250 Z" fill="#4c7b7b" opacity=".8"/>')
    p.append('<path d="M620 250 C680 232 740 224 800 236 C840 226 875 234 900 246 L900 254 L620 254 Z" fill="#487577" opacity=".75"/>')
    # 海
    p.append(f'<rect x="0" y="238" width="{W}" height="282" fill="url(#sea)"/>')
    p.append(wave(W, H, 264, 4, H, "#88b6ad", 0.26, 18, 0.2))
    p.append(wave(W, H, 300, 7, H, "#3f8890", 0.35, 14, 1.5))
    p.append(wave(W, H, 340, 9, H, "#1f5e6c", 0.42, 11, 2.4))
    for i, (x, y, wd) in enumerate([(664, 262, 74), (690, 282, 52), (652, 306, 100), (678, 330, 62)]):
        p.append(f'<rect x="{x}" y="{y}" width="{wd}" height="4" rx="2" fill="#f8dca8" opacity="{0.55 - i * 0.08:.2f}" class="shimmer" style="animation-delay:{i * 0.4}s"/>')
    # 沙滩
    p.append('<path d="M0 342 C130 326 250 344 380 350 C520 356 650 328 760 342 C820 350 866 346 900 340 L900 520 L0 520 Z" fill="url(#sand)"/>')
    p.append('<path d="M0 342 C130 326 250 344 380 350 C520 356 650 328 760 342 C820 350 866 346 900 340" fill="none" stroke="#f9eedb" stroke-width="6" opacity=".8" stroke-linecap="round"/>')
    p.append('<path d="M0 410 C160 392 320 416 480 424 C630 430 760 402 900 416 L900 462 C760 448 630 476 480 470 C320 462 160 438 0 456 Z" fill="#f1d6a7" opacity=".3"/>')
    # 破船
    p.append('<g transform="translate(560 300) rotate(-9)">')
    p.append('<ellipse cx="0" cy="152" rx="245" ry="26" fill="#3a2b20" opacity=".28"/>')
    p.append('<path d="M-34 8 L-96 -208" fill="none" stroke="#3a281d" stroke-width="16" stroke-linecap="round"/>')
    p.append('<path d="M-34 8 L-96 -208" fill="none" stroke="#8f623f" stroke-width="9" stroke-linecap="round"/>')
    p.append('<path d="M-92 -196 C-30 -182 24 -150 60 -96 C20 -100 -18 -92 -50 -72 C-58 -118 -72 -160 -92 -196 Z" fill="#ead7b2" stroke="#2f2a24" stroke-width="4" stroke-linejoin="round"/>')
    p.append('<path d="M-40 -150 l24 6 -10 14 20 8 -14 14" fill="none" stroke="#b99b6c" stroke-width="3"/>')
    p.append('<path d="M-90 -170 L24 -44 M-74 -196 L-22 12" fill="none" stroke="#5a4030" stroke-width="3" opacity=".7"/>')
    p.append('<path d="M-150 -46 L32 -86" fill="none" stroke="#3a281d" stroke-width="13" stroke-linecap="round"/>')
    p.append('<path d="M-150 -46 L32 -86" fill="none" stroke="#8f623f" stroke-width="7" stroke-linecap="round"/>')
    p.append('<path d="M-238 6 C-196 82 -110 122 0 128 C112 122 200 78 248 2 L196 2 C160 64 88 86 0 88 C-86 86 -160 62 -198 8 Z" fill="url(#hull)" stroke="#2a1d15" stroke-width="6" stroke-linejoin="round"/>')
    p.append('<path d="M-238 6 C-198 28 -108 36 0 38 C110 36 198 26 248 2" fill="none" stroke="#c18b5a" stroke-width="9" stroke-linecap="round"/>')
    p.append('<path d="M-150 14 L-132 94 M-70 26 L-58 116 M20 30 L26 124 M110 22 L98 106 M188 8 L170 72" fill="none" stroke="#3a281d" stroke-width="8" opacity=".75"/>')
    p.append('<path d="M-206 40 C-140 72 -60 94 0 96 C70 94 142 72 204 36" fill="none" stroke="#6a4730" stroke-width="4" opacity=".6"/>')
    p.append('<path d="M-8 38 L-2 124" fill="none" stroke="#e8c58f" stroke-width="4" opacity=".5"/>')
    p.append('<path d="M60 58 L98 48 L116 76 L88 90 L64 82 Z" fill="#1f1712"/>')
    p.append('<path d="M-172 46 L-146 42 L-140 66 L-160 72 Z" fill="#1f1712"/>')
    p.append('</g>')
    # 木箱与木桶
    p.append('<g transform="translate(322 400)">')
    p.append('<rect x="-38" y="-42" width="76" height="62" rx="5" fill="#b98558" stroke="#2f2a24" stroke-width="5"/>')
    p.append('<path d="M-38 -14 H38 M-12 -42 V20 M16 -42 V20" fill="none" stroke="#7a5138" stroke-width="5"/>')
    p.append('<path d="M-38 -42 L-26 -52 H12 L0 -42" fill="#d0a16d" stroke="#2f2a24" stroke-width="4"/>')
    p.append('</g>')
    p.append('<g transform="translate(778 414)">')
    p.append('<ellipse cx="0" cy="34" rx="38" ry="10" fill="#3a2b20" opacity=".25"/>')
    p.append('<rect x="-28" y="-32" width="56" height="62" rx="12" fill="#966741" stroke="#2f2a24" stroke-width="5"/>')
    p.append('<path d="M-28 -14 H28 M-28 12 H28" fill="none" stroke="#5e4130" stroke-width="5"/>')
    p.append('<ellipse cx="0" cy="-32" rx="28" ry="9" fill="#c08d5b" stroke="#2f2a24" stroke-width="5"/>')
    p.append('</g>')
    p.append('<g transform="translate(240 438) rotate(14)"><rect x="-58" y="-9" width="116" height="18" rx="5" fill="#a8784b" stroke="#2f2a24" stroke-width="4"/><path d="M-20 31 l22 -18 M20 21 l20 -10" stroke="#8a5a3c" stroke-width="3" opacity=".5"/></g>')
    p.append('<g transform="translate(680 442) rotate(-22)"><rect x="-46" y="-7" width="92" height="14" rx="5" fill="#8f623f" stroke="#2f2a24" stroke-width="4"/></g>')
    for x, y in [(206, 470), (240, 478), (278, 486), (318, 492)]:
        p.append(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="4" fill="#8c623f" opacity=".5"/>')
    p.append(bush(-10, 530, [-86, -66, -46, -26], [110, 150, 125, 155], ["#1f3f3a", "#2b5248", "#356352"], outline="#142c28"))
    p.append(grect)
    p.append(vr)
    return svg_doc(W, H, defs, "".join(p))


def main():
    SCENES.mkdir(parents=True, exist_ok=True)
    EVENTS.mkdir(parents=True, exist_ok=True)
    (SCENES / "title.svg").write_text(build_title(), encoding="utf-8")
    (SCENES / "camp.svg").write_text(build_camp(), encoding="utf-8")
    (SCENES / "jungle.svg").write_text(build_jungle(), encoding="utf-8")
    (SCENES / "reef.svg").write_text(build_reef(), encoding="utf-8")
    (EVENTS / "wrecked-boat.svg").write_text(build_wreck_event(), encoding="utf-8")
    print("backgrounds written.")


if __name__ == "__main__":
    main()
