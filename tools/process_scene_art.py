#!/usr/bin/env python3
"""把网络获取的 CC0 场景原图裁剪/缩放为游戏使用尺寸，并输出 WebP。

来源与授权登记见 docs/credits.md 与 docs/05-asset-registry.md。
原图保存在 assets/source/external/summer-engine/。

用法（需要 Pillow）：python tools/process_scene_art.py
输出：
  assets/art/scenes/title.webp    1600×900
  assets/art/scenes/camp.webp     1200×720
  assets/art/scenes/jungle.webp   1200×720
  assets/art/scenes/reef.webp     1200×720
  assets/art/events/wrecked-boat.webp 900×520
  assets/art/events/storm.webp    900×520
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "source" / "external" / "summer-engine"
ART = ROOT / "assets" / "art"

# (源文件, 输出文件, 目标尺寸, fit 取景中心 (x, y), WebP 质量)
JOBS = [
    ("the-sunlit-shore-and-reef.png", "scenes/title.webp", (1600, 900), (0.5, 0.5), 88),
    ("summer-beach-background.jpg", "scenes/camp.webp", (1200, 720), (0.5, 0.5), 88),
    ("jungle-arena-bay-middle-b.png", "scenes/jungle.webp", (1200, 720), (0.5, 0.72), 88),
    ("hawaiian-tropical-beach-background.png", "scenes/reef.webp", (1200, 720), (0.5, 0.5), 88),
    ("sandy-atoll-with-shipwreck-parts.png", "events/wrecked-boat.webp", (900, 520), (0.58, 0.45), 88),
    ("stormy-island-menu-background.png", "events/storm.webp", (900, 520), (0.5, 0.5), 88),
]


def main():
    for src_name, dst_rel, size, centering, quality in JOBS:
        src = RAW / src_name
        if not src.exists():
            raise SystemExit(f"missing raw asset: {src}")
        dst = ART / dst_rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(src) as img:
            img = img.convert("RGB")
            fitted = ImageOps.fit(img, size, method=Image.LANCZOS, centering=centering)
            fitted.save(dst, "WEBP", quality=quality, method=6)
        print(f"{src_name} -> {dst_rel} {size[0]}x{size[1]} ({dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
