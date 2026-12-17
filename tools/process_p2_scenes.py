#!/usr/bin/env python3
"""生成 P2 新地点的开发期场景（由现有 CC0 原图裁切/调色，来源见 docs/credits.md）。

用法（需要 Pillow）：python tools/process_p2_scenes.py
输出：
  assets/art/scenes/valley.webp           鸣溪谷（潮谷）
  assets/art/scenes/peak.webp             听潮顶
  assets/art/scenes/underwater-cave.webp  潮下洞
"""
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "source" / "external" / "summer-engine"
OUT = ROOT / "assets" / "art" / "scenes"

# (源图, 输出, 取景中心, 亮度, 饱和度, 叠色, 叠色比例, 说明)
JOBS = [
    ("jungle-arena-bay-middle-b.png", "valley.webp", (0.5, 0.42), 1.08, 1.05, (28, 72, 38), 0.08,
     "由丛林遗迹原图重新取景并轻微暖绿调色；潮谷的美术将在 P3 继续重绘"),
    ("stormy-island-menu-background.png", "peak.webp", (0.5, 0.34), 1.15, 0.92, (38, 66, 88), 0.12,
     "由风暴海岛原图取景山顶并冷色调色；听潮顶的开发期场景"),
    ("sandy-atoll-with-shipwreck-parts.png", "underwater-cave.webp", (0.42, 0.42), 0.72, 0.82, (8, 38, 66), 0.32,
     "由环礁沉船湾原图取景并压暗偏蓝；潮下洞的开发期场景"),
]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name, centering, brightness, saturation, tint_color, tint_amount, _note in JOBS:
        src = RAW / src_name
        if not src.exists():
            raise SystemExit(f"missing raw asset: {src}")
        with Image.open(src) as img:
            img = img.convert("RGB")
            img = ImageOps.fit(img, (1200, 720), method=Image.LANCZOS, centering=centering)
            img = ImageEnhance.Brightness(img).enhance(brightness)
            img = ImageEnhance.Color(img).enhance(saturation)
            if tint_amount > 0:
                tint = Image.new("RGB", img.size, tint_color)
                img = Image.blend(img, tint, tint_amount)
            dst = OUT / dst_name
            img.save(dst, "WEBP", quality=88, method=6)
            print(f"{src_name} -> scenes/{dst_name} ({dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
