"""Shared helpers for the paper-cut SVG art generators."""
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / "assets" / "art"
SCENES = ART / "scenes"
EVENTS = ART / "events"
OBJECTS = ART / "objects"

INK = "#2f2a24"

ANIM_CSS = """
@keyframes waveMove { from { transform: translateX(0); } to { transform: translateX(-120px); } }
.wave { animation: waveMove linear infinite; }
@keyframes drift { from { transform: translateX(-16px); } to { transform: translateX(20px); } }
.drift { animation: drift 12s ease-in-out infinite alternate; }
.drift-slow { animation: drift 20s ease-in-out infinite alternate; }
@keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
.bob { animation: bob 4.5s ease-in-out infinite; }
@keyframes shimmer { from { opacity: .3; } to { opacity: .85; } }
.shimmer { animation: shimmer 3.8s ease-in-out infinite alternate; }
@keyframes sway { from { transform: rotate(-1.8deg); } to { transform: rotate(1.8deg); } }
.sway { animation: sway 6.5s ease-in-out infinite alternate; transform-box: view-box; }
@keyframes glow { from { opacity: .5; } to { opacity: .88; } }
.glow { animation: glow 4s ease-in-out infinite alternate; }
@keyframes floaty { from { transform: translateY(0); opacity: .25; } to { transform: translateY(-16px); opacity: .9; } }
.firefly { animation: floaty 3.2s ease-in-out infinite alternate; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
"""


def svg_doc(w, h, defs, body, extra_css="", stretch=True, width_attr=True):
    """Wrap scene content in a self-contained SVG document."""
    wattr = f' width="{w}" height="{h}"' if width_attr else ""
    fit = ' preserveAspectRatio="xMidYMid slice"' if stretch else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"{wattr}{fit}>'
        f"<defs>{defs}</defs><style>{ANIM_CSS}{extra_css}</style>{body}</svg>\n"
    )


def grain_defs(w, h, seed=7, opacity=0.13):
    flt = (
        '<filter id="grain" x="0" y="0" width="100%" height="100%">'
        f'<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="{seed}" stitchTiles="stitch"/>'
        '<feColorMatrix type="saturate" values="0"/></filter>'
    )
    rect = (
        f'<rect x="0" y="0" width="{w}" height="{h}" filter="url(#grain)" opacity="{opacity}" '
        'style="mix-blend-mode:multiply;pointer-events:none"/>'
    )
    return flt, rect


def vignette(w, h, strength=0.35, cid="vig"):
    grad = (
        f'<radialGradient id="{cid}" cx="50%" cy="46%" r="75%">'
        '<stop offset="55%" stop-color="#1b1510" stop-opacity="0"/>'
        f'<stop offset="100%" stop-color="#1b1510" stop-opacity="{strength}"/></radialGradient>'
    )
    rect = f'<rect x="0" y="0" width="{w}" height="{h}" fill="url(#{cid})" pointer-events="none"/>'
    return grad, rect


def wave(w, h, top, amp, bottom, fill, opacity=1.0, dur=16, phase=0.0):
    period = 120.0
    start, end, step = -240.0, w + 240.0, 20.0
    pts = []
    x = start
    while x <= end + 0.01:
        y = top + amp * math.sin(x / period * 2 * math.pi + phase)
        pts.append(f"{x:.1f} {y:.1f}")
        x += step
    d = "M " + " L ".join(pts) + f" L {end:.1f} {bottom} L {start:.1f} {bottom} Z"
    return (
        f'<path class="wave" style="animation-duration:{dur}s" d="{d}" '
        f'fill="{fill}" opacity="{opacity}"/>'
    )


def cloud(x, y, s=1, fill="#f8ead0", opacity=0.8, cls="drift", delay=0.0):
    inner = (
        f'<g class="{cls}" style="animation-delay:{delay}s">'
        f'<rect x="-105" y="2" width="210" height="36" rx="18" fill="{fill}"/>'
        f'<ellipse cx="-52" cy="8" rx="46" ry="28" fill="{fill}"/>'
        f'<ellipse cx="0" cy="-8" rx="54" ry="37" fill="{fill}"/>'
        f'<ellipse cx="50" cy="6" rx="44" ry="27" fill="{fill}"/>'
        f'<ellipse cx="88" cy="18" rx="32" ry="18" fill="{fill}"/>'
        "</g>"
    )
    return f'<g transform="translate({x} {y}) scale({s})" opacity="{opacity}">{inner}</g>'


def bird(x, y, s=1, color="#3d3a36", opacity=0.65, delay=0.0):
    return (
        f'<g transform="translate({x} {y}) scale({s})" opacity="{opacity}">'
        f'<g class="bob" style="animation-delay:{delay}s">'
        f'<path d="M-20 0 Q-9 -12 0 -2 Q9 -12 20 0" fill="none" stroke="{color}" '
        'stroke-width="3" stroke-linecap="round"/></g></g>'
    )


FROND_ANGLES = [
    (-168, 0.78, "#3f6650"), (-140, 0.9, "#4f7a53"), (-112, 0.98, "#3f6650"),
    (-84, 1.02, "#6f9956"), (-56, 1.04, "#4f7a53"), (-28, 1.02, "#6f9956"),
    (0, 0.98, "#4f7a53"), (28, 0.92, "#3f6650"), (56, 0.85, "#4f7a53"),
    (86, 0.78, "#3f6650"), (118, 0.78, "#4f7a53"), (150, 0.82, "#3f6650"),
]


def palm_crown(cx, cy, scale=1.0):
    leaves = []
    for angle, sc, color in FROND_ANGLES:
        s = sc * scale
        leaves.append(
            f'<g transform="rotate({angle}) scale({s:.3f})">'
            '<path d="M0 0 C 30 -44 98 -58 156 -24 C 128 -10 82 18 28 30 C 12 24 3 12 0 0 Z" '
            f'fill="{color}" stroke="#234237" stroke-width="3.2" stroke-linejoin="round"/>'
            '<path d="M8 3 C 48 -8 100 -20 144 -21" fill="none" stroke="#234237" '
            'stroke-width="2.2" opacity=".45"/></g>'
        )
    return (
        f'<g transform="translate({cx} {cy})">'
        f'<g class="sway" style="transform-origin:{cx}px {cy}px">' + "".join(leaves) + "</g></g>"
    )


def palm_trunk(x1, y1, x2, y2, cx, cy, width=28):
    d = f"M{x1} {y1} Q {cx} {cy} {x2} {y2}"
    out = (
        f'<path d="{d}" fill="none" stroke="#4b3325" stroke-width="{width + 9}" stroke-linecap="round"/>'
        f'<path d="{d}" fill="none" stroke="#9a6c49" stroke-width="{width}" stroke-linecap="round"/>'
        f'<path d="{d}" fill="none" stroke="#c08a5e" stroke-width="{width * 0.28:.1f}" stroke-linecap="round" opacity=".55"/>'
    )
    for t in (0.16, 0.29, 0.42, 0.55, 0.68, 0.81):
        x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2
        y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2
        dx = 2 * (1 - t) * (cx - x1) + 2 * t * (x2 - cx)
        dy = 2 * (1 - t) * (cy - y1) + 2 * t * (y2 - cy)
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        hw = width * 0.45
        out += (
            f'<path d="M{x - nx * hw:.1f} {y - ny * hw:.1f} L{x + nx * hw:.1f} {y + ny * hw:.1f}" '
            'stroke="#6b4a33" stroke-width="3" stroke-linecap="round" opacity=".7" fill="none"/>'
        )
    return out


def big_leaf(x, y, angle, length, width, fill, outline="#1f3a31", vein=True, opacity=1.0):
    path = (
        f"M0 0 C {length * 0.22:.1f} {-width:.1f} {length * 0.72:.1f} {-width * 0.85:.1f} {length:.1f} 0 "
        f"C {length * 0.72:.1f} {width * 0.85:.1f} {length * 0.22:.1f} {width:.1f} 0 0 Z"
    )
    vein_path = f"M4 0 Q {length * 0.45:.1f} {-width * 0.15:.1f} {length * 0.92:.1f} 0"
    return (
        f'<g transform="translate({x} {y}) rotate({angle})" opacity="{opacity}">'
        f'<path d="{path}" fill="{fill}" stroke="{outline}" stroke-width="4" stroke-linejoin="round"/>'
        + (f'<path d="{vein_path}" fill="none" stroke="{outline}" stroke-width="2.4" opacity=".45"/>' if vein else "")
        + "</g>"
    )


def bush(x, y, angles, lengths, colors, width_ratio=0.42, outline="#1f3a31"):
    out = ""
    for i, ang in enumerate(angles):
        ln = lengths[i % len(lengths)]
        col = colors[i % len(colors)]
        out += big_leaf(x, y, ang, ln, ln * width_ratio, col, outline=outline)
    return out


def grain_overlay(w, h, seed=7, opacity=0.13):
    return grain_defs(w, h, seed=seed, opacity=opacity)


def sea_glints(items):
    out = []
    for i, (x, y, wd) in enumerate(items):
        out.append(
            f'<rect x="{x}" y="{y}" width="{wd}" height="5" rx="2.5" fill="#f8dca8" '
            f'opacity="{max(0.2, 0.5 - i * 0.06):.2f}" class="shimmer" style="animation-delay:{i * 0.4}s"/>'
        )
    return "".join(out)
