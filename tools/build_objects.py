#!/usr/bin/env python3
"""Generate paper-cut camp object overlays (survivor, fire, shelter, rack, trap)."""
from artkit import OBJECTS, ANIM_CSS, big_leaf
from pathlib import Path


def wrap(w, h, body, css=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
        f"<style>{ANIM_CSS}{css}</style>{body}</svg>\n"
    )


def build_survivor():
    W, H = 240, 360
    css = """
    @keyframes idle { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
    .idle { animation: idle 4s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .idle { animation: none; } }
    """
    p = []
    p.append('<ellipse cx="116" cy="344" rx="74" ry="11" fill="#1b1510" opacity=".25"/>')
    p.append('<g class="idle" stroke="#2f2a24" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">')
    # 手杖
    p.append('<path d="M204 92 L166 340" fill="none" stroke="#2f2a24" stroke-width="16"/>')
    p.append('<path d="M204 92 L166 340" fill="none" stroke="#9a6c49" stroke-width="9"/>')
    # 腿
    p.append('<path d="M92 250 C88 286 84 312 80 334" fill="none" stroke="#2f2a24" stroke-width="40"/>')
    p.append('<path d="M140 250 C144 286 148 312 150 334" fill="none" stroke="#2f2a24" stroke-width="40"/>')
    p.append('<path d="M92 250 C88 286 84 312 80 334" fill="none" stroke="#d9a277" stroke-width="28"/>')
    p.append('<path d="M140 250 C144 286 148 312 150 334" fill="none" stroke="#d9a277" stroke-width="28"/>')
    # 鞋
    p.append('<path d="M62 334 C74 326 94 326 102 336 L102 348 H60 C58 342 58 338 62 334 Z" fill="#6b4a33"/>')
    p.append('<path d="M132 334 C142 326 160 326 172 334 C178 338 180 342 178 348 H130 Z" fill="#6b4a33"/>')
    # 短裤
    p.append('<path d="M72 208 L162 208 L166 262 L122 264 L116 232 L110 264 L68 262 Z" fill="#5f7869"/>')
    p.append('<path d="M74 256 H108 M124 258 H162" fill="none" stroke="#c9ad7a" stroke-width="6"/>')
    # 上衣
    p.append('<path d="M78 122 C98 108 138 108 160 122 L166 214 C140 226 100 226 70 214 Z" fill="#efe0c2"/>')
    p.append('<path d="M84 208 L94 224 L102 208 L112 222 L122 207 L134 223 L144 208 Z" fill="#efe0c2"/>')
    p.append('<path d="M70 214 C100 226 140 226 166 214" fill="none" stroke="#2f2a24" stroke-width="5"/>')
    p.append('<path d="M72 198 C100 208 140 208 165 198 L166 216 C140 226 100 226 70 214 Z" fill="#b85c45"/>')
    p.append('<rect x="112" y="199" width="17" height="19" rx="3" fill="#e9c98f"/>')
    # 手臂
    p.append('<path d="M80 126 C68 140 60 154 58 166" fill="none" stroke="#2f2a24" stroke-width="36"/>')
    p.append('<path d="M80 126 C68 140 60 154 58 166" fill="none" stroke="#efe0c2" stroke-width="25"/>')
    p.append('<path d="M82 166 C62 180 54 206 68 236" fill="none" stroke="#2f2a24" stroke-width="31"/>')
    p.append('<path d="M82 166 C62 180 54 206 68 236" fill="none" stroke="#d9a277" stroke-width="21"/>')
    p.append('<path d="M152 132 C174 146 186 160 196 172" fill="none" stroke="#2f2a24" stroke-width="34"/>')
    p.append('<path d="M152 132 C174 146 186 160 196 172" fill="none" stroke="#efe0c2" stroke-width="23"/>')
    p.append('<circle cx="200" cy="176" r="14" fill="#d9a277"/>')
    # 脖子与头
    p.append('<rect x="108" y="98" width="28" height="30" rx="8" fill="#d9a277"/>')
    p.append('<circle cx="122" cy="76" r="40" fill="#e0ab80"/>')
    # 头发与头巾
    p.append('<path d="M83 74 C82 42 100 26 124 26 C148 26 164 44 162 74 C146 60 126 56 104 62 C94 64 88 68 83 74 Z" fill="#4a3528"/>')
    p.append('<path d="M82 62 C98 42 146 40 164 62 L164 74 C144 58 104 58 82 76 Z" fill="#3f7772"/>')
    p.append('<path d="M158 66 C174 64 184 72 188 84 C176 82 168 82 160 86 Z" fill="#3f7772"/>')
    p.append('<path d="M80 72 C72 82 70 92 74 102" fill="none" stroke="#3f7772" stroke-width="8"/>')
    # 面部
    p.append('<circle cx="108" cy="80" r="3.6" fill="#2f2a24" stroke="none"/>')
    p.append('<circle cx="136" cy="80" r="3.6" fill="#2f2a24" stroke="none"/>')
    p.append('<path d="M113 96 Q122 102 131 96" fill="none" stroke="#2f2a24" stroke-width="4"/>')
    p.append('<path d="M98 74 Q104 70 110 73 M128 73 Q134 70 140 74" fill="none" stroke="#2f2a24" stroke-width="3.4"/>')
    # 小挎包
    p.append('<path d="M148 128 C160 160 170 194 166 232" fill="none" stroke="#7a5138" stroke-width="7"/>')
    p.append('<rect x="146" y="224" width="44" height="36" rx="9" fill="#a8784b"/>')
    p.append('<path d="M148 236 H188" fill="none" stroke="#6b4a33" stroke-width="5"/>')
    p.append('</g>')
    return wrap(W, H, "".join(p), css)


def build_fire():
    W, H = 240, 220
    css = """
    @keyframes flick { 0%,100% { transform: scaleY(1) rotate(0deg); } 33% { transform: scaleY(1.07) rotate(-2deg); } 66% { transform: scaleY(.94) rotate(2deg); } }
    .flame { animation: flick .9s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
    .flame2 { animation-duration: 1.15s; }
    @keyframes ember { 0% { transform: translate(0,0); opacity: 0; } 20% { opacity: .9; } 100% { transform: translate(var(--dx), -70px); opacity: 0; } }
    .ember { animation: ember 2.4s linear infinite; }
    @media (prefers-reduced-motion: reduce) { .flame, .ember { animation: none; } }
    """
    p = []
    p.append('<ellipse cx="120" cy="190" rx="100" ry="20" fill="#1b1510" opacity=".28"/>')
    p.append('<g stroke="#2f2a24" stroke-width="4" stroke-linejoin="round">')
    for cx, cy, rx, ry, col in [(38, 178, 20, 13, "#8c948d"), (78, 188, 22, 12, "#7b847f"),
                                (162, 188, 22, 12, "#8c948d"), (202, 178, 20, 13, "#7b847f")]:
        p.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{col}"/>')
    p.append('<rect x="44" y="166" width="146" height="22" rx="11" fill="#6b4a33" transform="rotate(-12 117 177)"/>')
    p.append('<rect x="52" y="172" width="140" height="22" rx="11" fill="#8f623f" transform="rotate(14 122 183)"/>')
    p.append('</g>')
    p.append('<g class="flame">')
    p.append('<path d="M120 172 C88 164 76 132 94 104 C98 118 106 122 112 122 C110 92 128 72 140 42 C140 72 168 88 166 126 C164 150 148 168 120 172 Z" fill="#e36a35" stroke="#2f2a24" stroke-width="5" stroke-linejoin="round"/>')
    p.append('</g>')
    p.append('<g class="flame flame2">')
    p.append('<path d="M121 170 C100 164 98 140 108 122 C114 132 118 134 124 128 C126 146 140 152 136 162 C134 168 130 170 121 170 Z" fill="#f6b94f" stroke="#9a4b2a" stroke-width="3.5" stroke-linejoin="round"/>')
    p.append('</g>')
    p.append('<path d="M120 160 C114 152 118 144 122 138 C124 146 130 152 126 160 Z" fill="#fbe6ad"/>')
    p.append('<g fill="#f6b94f"><circle cx="98" cy="96" r="3" class="ember" style="--dx:-14px;animation-delay:.2s"/><circle cx="140" cy="88" r="2.4" class="ember" style="--dx:10px;animation-delay:1s"/><circle cx="124" cy="72" r="2.8" class="ember" style="--dx:3px;animation-delay:1.6s"/></g>')
    return wrap(W, H, "".join(p), css)


def build_shelter():
    W, H = 420, 300
    p = []
    p.append('<ellipse cx="210" cy="278" rx="186" ry="17" fill="#1b1510" opacity=".26"/>')
    p.append('<path d="M210 40 L42 252 L210 252 Z" fill="#dcb780" stroke="#2f2a24" stroke-width="7" stroke-linejoin="round"/>')
    p.append('<path d="M210 40 L378 252 L210 252 Z" fill="#b98558" stroke="#2f2a24" stroke-width="7" stroke-linejoin="round"/>')
    for i in range(1, 6):
        t = i / 6
        y = 40 + (252 - 40) * t
        half = 168 * t
        p.append(f'<path d="M{210 - half:.0f} {y:.0f} Q 210 {y + 16:.0f} {210 + half:.0f} {y:.0f}" fill="none" stroke="#a8784b" stroke-width="5" opacity=".55" stroke-linecap="round"/>')
        p.append(f'<path d="M{210 - half + 10:.0f} {y + 13:.0f} Q 210 {y + 29:.0f} {210 + half - 10:.0f} {y + 13:.0f}" fill="none" stroke="#f0d7a6" stroke-width="3" opacity=".35" stroke-linecap="round"/>')
    p.append('<path d="M210 118 L156 252 L264 252 Z" fill="#33271f" stroke="#2f2a24" stroke-width="6" stroke-linejoin="round"/>')
    p.append('<path d="M176 232 C196 220 228 220 250 232 L252 248 L172 248 Z" fill="#c99066"/>')
    p.append('<path d="M180 232 C200 224 224 224 244 232 L236 242 L190 242 Z" fill="#c8553d"/>')
    p.append('<ellipse cx="206" cy="230" rx="18" ry="8" fill="#f0d7a6"/>')
    p.append('<path d="M210 34 L204 252" fill="none" stroke="#3f2c1e" stroke-width="16" stroke-linecap="round"/>')
    p.append('<path d="M210 34 L204 252" fill="none" stroke="#9a6c49" stroke-width="9" stroke-linecap="round"/>')
    p.append('<path d="M42 252 L36 282 M378 252 L384 282" fill="none" stroke="#3f2c1e" stroke-width="13" stroke-linecap="round"/>')
    p.append('<path d="M42 252 L36 282 M378 252 L384 282" fill="none" stroke="#8f623f" stroke-width="7" stroke-linecap="round"/>')
    p.append('<path d="M196 50 Q210 64 224 50 M194 60 Q210 74 226 60" fill="none" stroke="#e6c68f" stroke-width="5" stroke-linecap="round"/>')
    p.append('<path d="M150 180 C164 192 168 208 164 226 L150 238 Z" fill="#d9b37c" stroke="#2f2a24" stroke-width="4" stroke-linejoin="round"/>')
    p.append('<rect x="34" y="236" width="52" height="40" rx="5" fill="#a8784b" stroke="#2f2a24" stroke-width="5"/>')
    p.append('<path d="M34 250 H86 M58 236 V276" fill="none" stroke="#6b4a33" stroke-width="4"/>')
    for x in (16, 110, 288, 400):
        p.append(f'<path d="M{x} 282 q-5 -14 -12 -20 M{x} 282 q2 -16 8 -24 M{x} 282 q8 -10 16 -14" fill="none" stroke="#4f7a53" stroke-width="4" stroke-linecap="round"/>')
    return wrap(W, H, "".join(p))


def build_smoke_rack():
    W, H = 360, 280
    p = []
    p.append('<ellipse cx="180" cy="258" rx="160" ry="15" fill="#1b1510" opacity=".24"/>')
    p.append('<g fill="none" stroke="#e7dcc9" stroke-width="7" stroke-linecap="round" opacity=".38" class="drift-slow"><path d="M136 48 C126 34 142 26 136 10"/><path d="M180 42 C170 26 188 20 180 2"/><path d="M224 50 C214 36 232 28 224 12"/></g>')
    for x, top in [(60, 58), (300, 58)]:
        p.append(f'<path d="M{x + 12} 256 C{x + 8} 190 {x} 120 {x - 8} {top} M{x - 8} {top} l26 8 M{x - 8} {top} l-4 -24" fill="none" stroke="#3f2c1e" stroke-width="17" stroke-linecap="round"/>')
        p.append(f'<path d="M{x + 12} 256 C{x + 8} 190 {x} 120 {x - 8} {top}" fill="none" stroke="#8f623f" stroke-width="9" stroke-linecap="round"/>')
    p.append('<path d="M44 96 L316 92 M54 138 L306 136" fill="none" stroke="#3f2c1e" stroke-width="15" stroke-linecap="round"/>')
    p.append('<path d="M44 96 L316 92 M54 138 L306 136" fill="none" stroke="#a8784b" stroke-width="8" stroke-linecap="round"/>')
    for x, col, col2 in [(112, "#c46348", "#ef9a7c"), (168, "#b9553d", "#e58e70"), (224, "#c46348", "#ef9a7c")]:
        p.append(f'<path d="M{x} 98 v10" stroke="#e6c68f" stroke-width="4" fill="none" stroke-linecap="round"/>')
        p.append(f'<path d="M{x - 18} 112 C{x - 22} 140 {x - 10} 166 {x} 172 C{x + 14} 164 {x + 22} 138 {x + 16} 112 Z" fill="{col}" stroke="#2f2a24" stroke-width="4.5" stroke-linejoin="round"/>')
        p.append(f'<path d="M{x - 6} 122 C{x - 8} 138 {x - 4} 152 {x} 158" fill="none" stroke="{col2}" stroke-width="4" stroke-linecap="round"/>')
    for x in [138, 198]:
        p.append(f'<path d="M{x} 142 v8" stroke="#e6c68f" stroke-width="4" fill="none" stroke-linecap="round"/>')
        p.append(f'<path d="M{x - 26} 160 C{x - 12} 150 {x + 12} 150 {x + 24} 160 L{x + 38} 150 L{x + 36} 174 L{x + 24} 166 C{x + 10} 176 {x - 12} 176 {x - 26} 166 Z" fill="#7daab3" stroke="#2f2a24" stroke-width="4.5" stroke-linejoin="round"/>')
        p.append(f'<circle cx="{x - 10}" cy="160" r="3" fill="#2f2a24"/>')
    for x in (40, 164, 300, 330):
        p.append(f'<path d="M{x} 262 q-4 -12 -10 -16 M{x} 262 q4 -14 10 -18" fill="none" stroke="#4f7a53" stroke-width="4" stroke-linecap="round"/>')
    return wrap(W, H, "".join(p))


def build_trap():
    W, H = 160, 120
    p = []
    p.append('<ellipse cx="80" cy="102" rx="66" ry="9" fill="#1b1510" opacity=".22"/>')
    p.append('<path d="M22 98 L36 30 M138 98 L124 30" fill="none" stroke="#3f2c1e" stroke-width="13" stroke-linecap="round"/>')
    p.append('<path d="M22 98 L36 30 M138 98 L124 30" fill="none" stroke="#9a6c49" stroke-width="7" stroke-linecap="round"/>')
    p.append('<path d="M18 48 Q80 36 142 48" fill="none" stroke="#3f2c1e" stroke-width="9" stroke-linecap="round"/>')
    p.append('<ellipse cx="80" cy="78" rx="38" ry="20" fill="none" stroke="#e6c68f" stroke-width="7"/>')
    p.append('<ellipse cx="80" cy="78" rx="38" ry="20" fill="none" stroke="#9a6c49" stroke-width="2.5" stroke-dasharray="5 6"/>')
    p.append('<circle cx="80" cy="58" r="7" fill="#e6c68f" stroke="#2f2a24" stroke-width="4"/>')
    p.append('<path d="M80 58 Q90 40 104 42" fill="none" stroke="#e6c68f" stroke-width="5" stroke-linecap="round"/>')
    p.append(big_leaf(98, 86, -24, 46, 14, "#6f9956", outline="#1f3a31"))
    p.append(big_leaf(58, 94, 196, 34, 11, "#4f7a53", outline="#1f3a31"))
    p.append('<circle cx="80" cy="82" r="7" fill="#d4553b" stroke="#2f2a24" stroke-width="3"/>')
    return wrap(W, H, "".join(p))


def build_woodpile():
    W, H = 220, 150
    p = []
    p.append('<ellipse cx="112" cy="130" rx="94" ry="13" fill="#1b1510" opacity=".26"/>')
    p.append('<g stroke="#2f2a24" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">')
    # 底部两根浮木
    p.append('<rect x="20" y="94" width="160" height="30" rx="15" fill="#9a6c49"/>')
    p.append('<circle cx="180" cy="109" r="15" fill="#e6c58f"/><circle cx="180" cy="109" r="6" fill="none" stroke-width="3.5"/>')
    p.append('<rect x="48" y="88" width="146" height="26" rx="13" fill="#b98558" transform="rotate(-7 121 101)"/>')
    p.append('<circle cx="190" cy="88" r="13" fill="#edcf9c" transform="rotate(-7 121 101)"/><circle cx="190" cy="88" r="5" fill="none" stroke-width="3" transform="rotate(-7 121 101)"/>')
    # 上层短木
    p.append('<rect x="70" y="56" width="110" height="26" rx="13" fill="#8f623f" transform="rotate(6 125 69)"/>')
    p.append('<circle cx="176" cy="68" r="13" fill="#d8b37c" transform="rotate(6 125 69)"/><circle cx="176" cy="68" r="5" fill="none" stroke-width="3" transform="rotate(6 125 69)"/>')
    p.append('</g>')
    # 树皮纹理
    p.append('<path d="M40 106h26M64 118h30M100 78h26M118 95h24" fill="none" stroke="#6f4730" stroke-width="3" stroke-linecap="round" opacity=".65"/>')
    # 一小枝绿叶与贝壳点缀
    p.append(big_leaf(26, 90, -58, 44, 12, "#6f9956", outline="#1f3a31"))
    p.append(big_leaf(26, 90, -96, 38, 10, "#4f7a53", outline="#1f3a31"))
    p.append('<path d="M150 126 C150 116 170 116 170 126 Z" fill="#f3e3c4" stroke="#2f2a24" stroke-width="3" stroke-linejoin="round"/>')
    return wrap(W, H, "".join(p))


def main():
    OBJECTS.mkdir(parents=True, exist_ok=True)
    (OBJECTS / "survivor.svg").write_text(build_survivor(), encoding="utf-8")
    (OBJECTS / "fire.svg").write_text(build_fire(), encoding="utf-8")
    (OBJECTS / "shelter.svg").write_text(build_shelter(), encoding="utf-8")
    (OBJECTS / "smoke-rack.svg").write_text(build_smoke_rack(), encoding="utf-8")
    (OBJECTS / "trap.svg").write_text(build_trap(), encoding="utf-8")
    (OBJECTS / "woodpile.svg").write_text(build_woodpile(), encoding="utf-8")
    print("objects written.")


if __name__ == "__main__":
    main()
