#!/usr/bin/env python3
"""Generate the paper-cut style SVG icon set for the island survival slice.

Run from project root:  python tools/build_icons.py
Outputs: assets/art/icons/<name>.svg
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "art" / "icons"

ICONS = {
    "wood": """
<g transform="rotate(-10 32 32)">
  <rect x="7" y="17" width="40" height="15" rx="7.5" fill="#a86d45"/>
  <circle cx="47" cy="24.5" r="7.5" fill="#e8c58f"/><circle cx="47" cy="24.5" r="2.8" fill="none"/>
  <rect x="10" y="34" width="36" height="14" rx="7" fill="#8b5a3c"/>
  <circle cx="46" cy="41" r="7" fill="#d9b37c"/><circle cx="46" cy="41" r="2.6" fill="none"/>
  <path d="M18 24.5h10M22 41h10" stroke="#6f4730" stroke-width="2.4" fill="none"/>
</g>""",
    "stone": """
<path d="M7 49l3-16 13-8 11 6 3 12-6 9H11z" fill="#9ca39e"/>
<path d="M32 50l5-21 12-7 10 12-2 14-8 7H38z" fill="#7d8785"/>
<path d="M40 30l8-5 7 7-4 4z" fill="#b8bfb8" stroke="none"/>
<path d="M14 33l8-5 8 4-3 6z" fill="#c2c7c1" stroke="none"/>""",
    "fiber": """
<circle cx="28" cy="36" r="16" fill="#d6b279"/><circle cx="28" cy="36" r="9" fill="#f6ead3"/><circle cx="28" cy="36" r="3.2" fill="#8b5a3c"/>
<path d="M40 26c8-3 13 0 16 6M14 46c5 6 12 9 21 8" fill="none"/>
<path d="M18 26c5-4 12-6 20-4M18 44c5 4 9 6 14 6" fill="none" stroke="#a37b4f" stroke-width="2"/>""",
    "herb": """
<path d="M32 56V16" fill="none" stroke="#4f7a53" stroke-width="3.4"/>
<path d="M32 22c-8-9-18-6-21 0 7 5 15 4 21 0z" fill="#79a35e"/>
<path d="M32 28c8-9 18-6 21 0-7 5-15 4-21 0z" fill="#8fb56b"/>
<path d="M32 38c-7-7-15-5-18 0 6 4 12 4 18 0z" fill="#6f9956"/>
<path d="M32 44c7-6 14-4 17 0-5 4-11 4-17 0z" fill="#79a35e"/>
<path d="M32 20v8M32 36v8" fill="none" stroke="#4f7a53" stroke-width="2.4"/>""",
    "water": """
<path d="M32 6C25 18 12 28 12 41c0 11 9 17 20 17s20-6 20-17C52 28 39 18 32 6z" fill="#5da3b5"/>
<path d="M22 38c0-5 4-10 7-15" fill="none" stroke="#c9eef0" stroke-width="3"/>
<path d="M35 48c5-1 9-5 10-10" fill="none" stroke="#357a8e" stroke-width="2.4"/>""",
    "hide": """
<path d="M16 14l8 5 8-4 8 5 9-2-2 11 4 8-6 7 2 9-10-2-7 5-8-5-9 1 2-10-4-8 5-8z" fill="#b98558"/>
<path d="M24 24l4 5M40 22l-3 6M26 42l4-4M39 37l3 6" stroke="#8b5a3c" stroke-width="2.2" fill="none"/>""",
    "bandage": """
<circle cx="28" cy="31" r="17" fill="#f4e5c7"/>
<path d="M28 14c-9 0-17 8-17 17M28 48c9 0 17-8 17-17" fill="none" stroke="#b9a37f" stroke-width="2.4"/>
<circle cx="28" cy="31" r="6" fill="#d8b98a"/>
<path d="M39 39l13 5-5 13-13-5z" fill="#fbf1dc"/>
<path d="M45 47l4 1.5M43 51l3 1" stroke="#c84b31" stroke-width="2.2" fill="none"/>""",
    "medicine": """
<g transform="rotate(-40 32 32)">
  <rect x="8" y="23" width="48" height="18" rx="9" fill="#f5ead4"/>
  <path d="M32 23h15a9 9 0 0 1 0 18H32z" fill="#d46a4a"/>
  <path d="M17 32a9 9 0 0 1 9-9" stroke="#fff8e8" fill="none" stroke-width="2.4"/>
</g>""",
    "fruit": """
<path d="M33 14c5-6 13-6 17 0-5 4-12 5-17 0z" fill="#6f9956"/>
<path d="M32 18c2-5 2-10 0-14" fill="none"/>
<circle cx="22" cy="38" r="11" fill="#d4553b"/>
<circle cx="38" cy="34" r="12" fill="#e36a47"/>
<circle cx="31" cy="48" r="10" fill="#c84b31"/>
<circle cx="36" cy="28" r="3" fill="#f4a07a" stroke="none"/>
<circle cx="17" cy="34" r="2.2" fill="#f4a07a" stroke="none"/>""",
    "meat": """
<g transform="rotate(30 32 32)">
  <path d="M22 20c6-8 20-8 26 0 5 7 2 17-6 21-7 4-16 3-21-3-4-5-3-12 1-18z" fill="#c46348"/>
  <path d="M30 18c5-3 12-3 16 1" stroke="#ef9a7c" stroke-width="2.6" fill="none"/>
  <path d="M19 41c-4 4-4 9-1 13" fill="none" stroke="#f6ead3" stroke-width="7"/>
  <circle cx="11" cy="52" r="4" fill="#f6ead3"/><circle cx="18" cy="57" r="4" fill="#f6ead3"/>
</g>""",
    "fish": """
<path d="M8 32c8-11 24-13 36-2 4-2 8-6 12-10 1 7 1 15 0 22-4-4-8-8-12-10-12 11-28 9-36-2z" fill="#6da9b5"/>
<path d="M30 24c4 6 4 12 0 17" fill="none" stroke="#3d6f7a" stroke-width="2.4"/>
<circle cx="20" cy="30" r="2.6" fill="#2f2a24" stroke="none"/>
<path d="M36 27l6 5-6 5M12 28c2 3 2 8 0 11" fill="none" stroke="#d9eef0" stroke-width="2.2"/>""",
    "fire": """
<path d="M34 7c2 10 12 14 12 27 0 12-8 21-18 21S10 48 10 37c0-9 6-14 9-22 2 5 4 8 7 10-1-7 3-13 8-18z" fill="#e36a35"/>
<path d="M32 28c1 6 7 9 7 16 0 6-4 10-9 10s-9-4-9-10c0-6 4-9 5-13 2 2 4 4 6 5 0-3 0-6 0-8z" fill="#f7c35c" stroke="none"/>
<path d="M14 54l36-4M12 58l40 2" stroke="#6f4730" stroke-width="5" fill="none"/>""",
    "craft": """
<g transform="rotate(-35 32 32)">
  <rect x="28" y="20" width="8" height="36" rx="4" fill="#b98558"/>
  <rect x="17" y="10" width="30" height="17" rx="5" fill="#8a9290"/>
  <path d="M28 20v7M36 20v7" stroke="#5f6765" stroke-width="2.4" fill="none"/>
</g>
<path d="M48 10l3 5M55 17l5 1M46 7l1 5" fill="none" stroke="#f0a43a" stroke-width="2.6"/>""",
    "smoke": """
<path d="M9 52h46M15 52V30M49 52V30M11 30h42" fill="none" stroke="#8b5a3c" stroke-width="4"/>
<path d="M32 30v10" fill="none"/><path d="M23 41h18l-3 10H26z" fill="#c46348"/>
<path d="M23 18c-5 4-5 8 0 11M36 11c5 4 5 9 0 13M28 6c-4 3-4 6 0 9" fill="none" stroke="#8a9290" stroke-width="3" opacity=".75"/>""",
    "rest": """
<path d="M16 24h30v15a13 13 0 0 1-13 13h-4a13 13 0 0 1-13-13z" fill="#e7c98f"/>
<path d="M46 28h4a7 7 0 0 1 0 14h-6" fill="none"/>
<path d="M12 56h38" fill="none" stroke-width="4"/>
<path d="M24 16c-3-4 2-6 0-10M34 16c-3-4 2-6 0-10" fill="none" stroke="#8a9290" stroke-width="2.8"/>""",
    "sleep": """
<path d="M41 9a23 23 0 1 0 14 34 19 19 0 0 1-14-34z" fill="#f2c766"/>
<path d="M46 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM17 12l1.5 4.5L23 18l-4.5 1.5L17 24l-1.5-4.5L11 18l4.5-1.5z" fill="#f8e3a6" stroke="none"/>""",
    "spear": """
<g transform="rotate(-42 32 32)">
  <rect x="29" y="20" width="6" height="40" rx="3" fill="#b98558"/>
  <path d="M32 4l9 19H23z" fill="#9aa5a0"/>
  <path d="M25 27h14M26 32h12" stroke="#6f4730" stroke-width="2.4" fill="none"/>
  <path d="M32 8v11" stroke="#d6dcd7" stroke-width="2.2" fill="none"/>
</g>""",
    "bow": """
<g transform="rotate(-35 32 32)">
  <path d="M18 6c23 10 23 42 0 52" fill="none" stroke="#8b5a3c" stroke-width="5"/>
  <path d="M18 6v52" fill="none" stroke="#f6ead3" stroke-width="2"/>
  <path d="M8 32h44" fill="none"/><path d="M52 32l-9-6v12z" fill="#9aa5a0"/>
  <path d="M20 27l5 5-5 5" fill="none" stroke="#c84b31" stroke-width="2.4"/>
</g>""",
    "knife": """
<g transform="rotate(-38 32 32)">
  <path d="M32 4c9 12 11 25 0 36-11-11-9-24 0-36z" fill="#a8b2ae"/>
  <rect x="28" y="38" width="8" height="20" rx="4" fill="#8b5a3c"/>
  <path d="M27 40h10M28 45h8" stroke="#f6ead3" stroke-width="2.2" fill="none"/>
  <path d="M32 8v26" stroke="#d9e0da" stroke-width="2.2" fill="none"/>
</g>""",
    "axe": """
<g transform="rotate(-35 32 32)">
  <rect x="29" y="18" width="6" height="42" rx="3" fill="#b98558"/>
  <path d="M35 9c9 1 17 7 19 15-7 2-14 1-21-3z" fill="#9aa5a0"/>
  <path d="M24 15c-6 2-9 8-8 14 5-1 9-4 12-8z" fill="#7d8785"/>
  <path d="M26 28h12M27 33h10" stroke="#6f4730" stroke-width="2.2" fill="none"/>
</g>""",
    "flint": """
<path d="M14 42c-3-13 8-25 22-26 12 1 20 12 16 25-5 12-33 15-38 1z" fill="#59616a"/>
<path d="M22 27c6-6 15-8 22-5" fill="none" stroke="#8a95a0" stroke-width="2.6"/>
<path d="M23 26l2 7-7 2M31 18l4 2-3 4" fill="none" stroke="#8a95a0" stroke-width="2.4"/>
<path d="M46 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM52 26l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#f0a43a" stroke="none"/>""",
    "lighter": """
<rect x="20" y="22" width="24" height="34" rx="6" fill="#4f8c91"/>
<rect x="20" y="22" width="24" height="11" rx="5" fill="#d7d9d2"/>
<path d="M32 8c6 6 6 12 0 16-5-4-5-10 0-16z" fill="#f2b24c"/>
<path d="M32 14c2 2 2 5 0 7-2-2-2-5 0-7z" fill="#f8e3a6" stroke="none"/>
<path d="M26 42h12" fill="none" stroke="#cfe3e1" stroke-width="2.4"/>""",
    "matches": """
<rect x="13" y="28" width="38" height="28" rx="4" fill="#c8553d"/>
<rect x="13" y="34" width="38" height="8" fill="#f1dfbe"/>
<path d="M21 40l8-8M34 40l8-8" stroke="#2f2a24" stroke-width="2.2" fill="none"/>
<g transform="rotate(25 44 22)">
  <rect x="42" y="6" width="5" height="32" rx="2" fill="#c9a46c"/>
  <path d="M42 6c4-5 9-3 9 2 0 4-5 5-9 3z" fill="#e36a35"/>
</g>""",
    "deer": """
<path d="M26 34c-2-7 2-14 9-15 6-1 11 2 14 7l6 3-4 6c0 8-6 15-14 15-5 0-9-3-11-7l-7-2z" fill="#c99a6b"/>
<path d="M41 20l4-8M43 16l-6-4M45 18l6-7M50 19l5-2M25 32l-8-2 1 6 7 2" fill="none"/>
<circle cx="41" cy="29" r="2.3" fill="#2f2a24" stroke="none"/>
<path d="M48 40l5 2" fill="none" stroke-width="2.6"/>""",
    "porcupine": """
<path d="M10 42c10-20 32-24 44-12-2 13-14 22-30 20-6 0-11-3-14-8z" fill="#8b6a4a"/>
<path d="M14 34l-6-8M20 27l-4-11M29 22l-1-12M38 20l3-11M46 22l7-9M50 29l10-4M48 37l10 3" fill="none"/>
<circle cx="17" cy="39" r="2.4" fill="#2f2a24" stroke="none"/>
<path d="M10 44l-4 2M16 47l-2 4" fill="none" stroke-width="2.4"/>""",
    "boar": """
<path d="M8 38c0-11 10-18 24-18 12 0 20 7 22 16l5 3-5 4c-3 9-13 13-24 12-12 0-22-6-22-17z" fill="#8a5a3c"/>
<path d="M39 45c3 3 7 4 10 2-1-4-4-6-8-6" fill="#f6ead3"/>
<path d="M12 38l-7 2 6 5M44 25l5-9 5 13" fill="none"/>
<circle cx="40" cy="34" r="2.2" fill="#2f2a24" stroke="none"/>""",
    "wolf": """
<path d="M12 52c2-12 8-22 10-34l8 7 6-1 7 1 9-9c1 10 2 22 3 36-12 3-31 3-43 0z" fill="#8c9695"/>
<path d="M24 32h12M30 38c-2 5-2 9 0 13M34 38c2 4 2 8 0 12M19 14l3 8M45 14l-3 8" fill="none" stroke-width="2.4"/>
<circle cx="25" cy="36" r="2.2" fill="#2f2a24" stroke="none"/><circle cx="39" cy="36" r="2.2" fill="#2f2a24" stroke="none"/>
<path d="M29 46l3 3 3-3" fill="none" stroke-width="2.4"/>""",
    "bear": """
<circle cx="17" cy="19" r="8" fill="#5b4b40"/><circle cx="47" cy="19" r="8" fill="#5b4b40"/>
<path d="M11 42c0-16 9-26 21-26s21 10 21 26c0 10-8 16-21 16s-21-6-21-16z" fill="#6b584a"/>
<path d="M23 43c0-6 4-10 9-10s9 4 9 10c0 5-4 8-9 8s-9-3-9-8z" fill="#c9a883"/>
<circle cx="23" cy="34" r="2.4" fill="#2f2a24" stroke="none"/><circle cx="41" cy="34" r="2.4" fill="#2f2a24" stroke="none"/>
<path d="M32 42v4M27 48c3 2 7 2 10 0" fill="none" stroke-width="2.4"/>""",
    "yak": """
<path d="M16 27C6 22 6 12 15 10c4 0 6 2 6 6M48 27c10-5 10-15 1-17-4 0-6 2-6 6" fill="none" stroke-width="9"/>
<path d="M16 27C6 22 6 12 15 10c4 0 6 2 6 6M48 27c10-5 10-15 1-17-4 0-6 2-6 6" fill="none" stroke="#ead8b2" stroke-width="4.5"/>
<path d="M12 42c0-13 8-22 20-22s20 9 20 22c0 9-8 15-20 15s-20-6-20-15z" fill="#7a5a42"/>
<path d="M22 44c0-5 3-8 10-8s10 3 10 8c0 4-4 7-10 7s-10-3-10-7z" fill="#c9a883"/>
<circle cx="23" cy="34" r="2.2" fill="#2f2a24" stroke="none"/><circle cx="41" cy="34" r="2.2" fill="#2f2a24" stroke="none"/>
<path d="M28 40l-2 4M36 40l2 4M28 47c3 1 5 1 8 0" fill="none" stroke-width="2.2"/>""",
    "paw": """
<ellipse cx="32" cy="43" rx="14" ry="11" fill="#d9a46a"/>
<ellipse cx="14" cy="28" rx="5.5" ry="7" fill="#d9a46a" transform="rotate(-25 14 28)"/>
<ellipse cx="25" cy="19" rx="5.5" ry="7.5" fill="#d9a46a" transform="rotate(-8 25 19)"/>
<ellipse cx="39" cy="19" rx="5.5" ry="7.5" fill="#d9a46a" transform="rotate(8 39 19)"/>
<ellipse cx="50" cy="28" rx="5.5" ry="7" fill="#d9a46a" transform="rotate(25 50 28)"/>""",
    "heart": """
<path d="M32 53S9 40 9 24c0-9 7-15 15-15 4 0 7 2 8 6 1-4 4-6 8-6 8 0 15 6 15 15 0 16-23 29-23 29z" fill="#d4553b"/>
<path d="M20 19c-4 2-5 6-4 10" fill="none" stroke="#f6a889" stroke-width="2.6"/>""",
    "ap": """
<path d="M36 4L14 35h15l-4 25 24-35H34z" fill="#f0b24a"/>
<path d="M34 10l-9 14" fill="none" stroke="#f8dc93" stroke-width="2.4"/>""",
    "stress": """
<circle cx="32" cy="31" r="21" fill="#cdb9d9"/>
<path d="M32 33c0-8-11-8-11-1 0 7 11 9 15 2 5-9 14-5 14 4 0 7-6 11-14 10-10-1-17-9-15-19 2-11 12-18 23-15" fill="none" stroke="#6f5985" stroke-width="3.2"/>""",
    "protein": """
<path d="M32 7c13 0 22 17 22 30 0 11-9 19-22 19s-22-8-22-19C10 24 19 7 32 7z" fill="#f7efdd"/>
<circle cx="32" cy="35" r="10" fill="#f0b24a"/>
<path d="M27 31c1-2 3-3 5-3" fill="none" stroke="#f8d98b" stroke-width="2.4"/>""",
    "fat": """
<path d="M32 7c10 8 19 17 19 30 0 12-8 20-19 20s-19-8-19-20c0-13 9-22 19-30z" fill="#6f9956"/>
<path d="M32 16c7 6 13 13 13 22 0 8-5 13-13 13s-13-5-13-13c0-9 6-16 13-22z" fill="#f0d67a"/>
<circle cx="32" cy="38" r="6.5" fill="#a86a3c"/>""",
    "warning": """
<path d="M32 7L58 54H6z" fill="#f0b24a"/>
<path d="M32 23v15" fill="none" stroke-width="5.5"/><circle cx="32" cy="46" r="3" fill="#2f2a24" stroke="none"/>""",
    "star": """
<path d="M32 6l8 16 18 3-13 13 3 18-16-9-16 9 3-18L6 25l18-3z" fill="#f0b24a"/>
<path d="M32 14l4 10 6 1" fill="none" stroke="#f8dc93" stroke-width="2.4"/>""",
    "check": """
<circle cx="32" cy="32" r="24" fill="#6f9956"/>
<path d="M19 33l9 9 17-19" fill="none" stroke="#f6ead3" stroke-width="5.5"/>""",
    "map": """
<path d="M8 16l15-5 18 5 15-5v37l-15 5-18-5-15 5z" fill="#ecd9b0"/>
<path d="M23 11v37M41 16v37" fill="none" stroke="#b99b6c" stroke-width="2.4"/>
<path d="M16 38c5-8 10-9 15-4s9 3 15-6" fill="none" stroke="#c84b31" stroke-width="2.6" stroke-dasharray="3 4"/>
<path d="M43 25l5 5M48 25l-5 5" fill="none" stroke="#2f2a24" stroke-width="2.4"/>""",
    "supply": """
<rect x="10" y="22" width="44" height="32" rx="4" fill="#c99a6b"/>
<path d="M10 32h44M22 22v32M42 22v32" fill="none" stroke="#8b5a3c" stroke-width="2.6"/>
<path d="M14 22l8-8h20l8 8" fill="#e2b987"/>
<path d="M29 38h6v6h-6z" fill="#f6ead3"/>""",
    "shelter": """
<path d="M5 53L32 11l27 42z" fill="#d6b279"/>
<path d="M32 11l27 42H36z" fill="#b98558"/>
<path d="M32 30l10 23H22z" fill="#3c3027"/>
<path d="M32 11v9M54 48l5 5M10 48l-5 5" fill="none"/>""",
    "trap": """
<path d="M10 53V26M54 53V26M6 27h52" fill="none" stroke="#8b5a3c" stroke-width="4"/>
<path d="M20 27v12a12 12 0 0 0 24 0V27" fill="none" stroke="#d6b279" stroke-width="4"/>
<path d="M27 40h10M24 48h16" fill="none"/>
<circle cx="32" cy="39" r="3.5" fill="#f0b24a"/>""",
    "sick": """
<circle cx="32" cy="30" r="20" fill="#f0d9a8"/>
<path d="M21 28c2-3 5-3 7 0M36 28c2-3 5-3 7 0M25 40c4-3 10-3 14 0" fill="none" stroke-width="2.8"/>
<circle cx="19" cy="36" r="3.5" fill="#e0806a" stroke="none"/><circle cx="45" cy="36" r="3.5" fill="#e0806a" stroke="none"/>
<rect x="45" y="30" width="8" height="20" rx="4" fill="#f6ead3" transform="rotate(20 49 40)"/>
<path d="M49 42v7" fill="none" stroke="#c84b31" stroke-width="2.4"/>""",
    "injury": """
<g transform="rotate(-35 32 32)">
  <rect x="8" y="21" width="48" height="22" rx="11" fill="#e8c58f"/>
  <rect x="22" y="21" width="20" height="22" fill="#f6ead3"/>
  <path d="M32 25v14M25 32h14" fill="none" stroke="#c84b31" stroke-width="3.2"/>
</g>""",
    "scrap": """
<circle cx="25" cy="29" r="13" fill="#b6bcc0"/><circle cx="25" cy="29" r="5" fill="#f6ead3"/>
<path d="M25 10v7M25 41v7M6 29h7M37 29h7M12 16l5 5M38 37l5 5M38 16l-5 5M12 42l5-5" fill="none"/>
<path d="M39 43l10-10 7 7-10 10z" fill="#d2a66f"/><circle cx="52" cy="46" r="2.5" fill="#f6ead3" stroke="none"/>""",
    "seed": """
<path d="M32 53V27" fill="none" stroke="#4d7b3f" stroke-width="4"/>
<path d="M32 34c-12-1-18-8-18-16 10 0 17 5 18 16z" fill="#8fb067"/>
<path d="M32 28c10-2 17-8 18-17-11 0-17 6-18 17z" fill="#b3c97c"/>
<path d="M20 53h24" fill="none" stroke="#8b5a3c" stroke-width="3"/>
<ellipse cx="23" cy="55" rx="4" ry="2.5" fill="#b99b6c"/><ellipse cx="42" cy="55" rx="3.5" ry="2.2" fill="#b99b6c"/>""",
    "clay": """
<path d="M14 27h36l-5 24H19z" fill="#b9784f"/>
<path d="M12 25c0-4 8-6 20-6s20 2 20 6" fill="none"/>
<path d="M19 29c5 3 21 3 26 0" fill="none" stroke="#e0a27a" stroke-width="2.4"/>
<path d="M20 39c7 3 17 3 24 0" fill="none" stroke="#8c573a" stroke-width="2.2"/>""",
    "whalebone": """
<path d="M12 45c8-18 18-27 34-31 4 6 7 12 6 20-10 1-19 6-26 15-4 2-9 1-14-4z" fill="#e8dfc9"/>
<path d="M22 41c7-4 13-8 20-12" fill="none" stroke="#b9a98a" stroke-width="2.2"/>
<path d="M33 17c4 1 9 4 12 8M42 8c6 1 10 3 11 6" fill="none"/>
<ellipse cx="45" cy="48" rx="7" ry="4.5" fill="#d3c4a3" transform="rotate(-25 45 48)"/>""",
    "ammo": """
<path d="M17 52h30v-9H17z" fill="#b9915e"/><rect x="23" y="17" width="8" height="27" rx="3" fill="#d7a64e"/>
<rect x="35" y="17" width="8" height="27" rx="3" fill="#c98f3d"/>
<path d="M23 17c0-5 8-5 8 0M35 17c0-5 8-5 8 0" fill="none"/>
<path d="M20 43h24" fill="none" stroke="#8b5a3c" stroke-width="2.4"/><circle cx="45" cy="52" r="4" fill="#e8c58f"/>""",
    "tuber": """
<ellipse cx="30" cy="38" rx="16" ry="12" fill="#b5804f" transform="rotate(-20 30 38)"/>
<ellipse cx="45" cy="44" rx="9" ry="7" fill="#c79761" transform="rotate(15 45 44)"/>
<path d="M31 26c-1-7 3-12 9-15M27 25c-6-3-10-3-15-1M36 25c3-4 7-6 12-6" fill="none" stroke="#6f8f4d" stroke-width="2.6"/>
<path d="M20 37c5-3 12-4 18-2M49 41c-2 1-4 2-6 4" fill="none" stroke="#825a3b" stroke-width="2"/>""",
    "seaweed": """
<path d="M20 55c-7-7-4-14 2-17-8-5-5-13 2-18 5 4 6 9 3 14 6-1 10 3 9 9 6-1 10 4 8 9-4 3-9 3-12 0-3 5-8 6-12 3z" fill="#6e9b64"/>
<path d="M32 55c4-6 9-7 13-6 4 2 5 6 3 8" fill="none" stroke="#4d7b52"/>
<path d="M27 30c-2 4-2 8 0 12M39 35c0 3-1 6-3 8" fill="none" stroke="#4d7b52" stroke-width="2.2"/>""",
    "shellfish": """
<path d="M8 38c7-14 18-21 26-21 7 0 16 6 22 21-15 8-34 8-48 0z" fill="#e9c996"/>
<path d="M32 18v27M21 23l5 22M43 23l-5 22M13 32l10 12M51 32l-10 12" fill="none" stroke="#c38d5f" stroke-width="2.2"/>
<path d="M26 54c4-2 8-2 12 0" fill="none"/><circle cx="32" cy="38" r="4" fill="#f6ead3"/>
<path d="M32 34v8M28 38h8" fill="none" stroke="#b78b58" stroke-width="1.6"/>""",
    "sickle": """
<path d="M14 20c5-8 17-11 27-5 5 3 8 8 9 15-7-6-14-8-20-7-7 1-12 5-15 12-3-4-4-10-1-15z" fill="#cfcfc3"/>
<path d="M30 25c3-1 7-1 10 1" fill="none" stroke="#9e9d91" stroke-width="2"/>
<path d="M27 27 45 53" fill="none" stroke="#8a5d3b" stroke-width="5"/><path d="M42 50l6-3" fill="none" stroke="#5d3f2a"/>""",
    "hammer": """
<path d="M14 19h28v15H14z" fill="#b7b6a8"/><path d="M20 25h16" fill="none" stroke="#8c8b7f" stroke-width="2.2"/>
<path d="M28 34 44 54" fill="none" stroke="#8a5d3b" stroke-width="6"/><path d="M40 51l7-4" fill="none" stroke="#5d3f2a"/>
<path d="M10 24l4 4" fill="none"/><path d="M44 24l4 4" fill="none"/>""",
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, body in ICONS.items():
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            '<g stroke="#2f2a24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'
            f"{body.strip()}</g></svg>\n"
        )
        (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
    print(f"wrote {len(ICONS)} icons to {OUT}")


if __name__ == "__main__":
    main()
