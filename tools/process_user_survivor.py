#!/usr/bin/env python3
"""把用户提供的三视图处理成游戏默认求生者（仅取正面视图）。

来源：用户于 2026-12-16 提供的三视图（assets/source/user/whale-maid-three-view.jpg）。
授权说明见 docs/credits.md「用户提供素材」；未声明为 CC0，对外发布前请自行确认授权。
侧视图与背视图保留在原图归档中，当前游戏只加载正面视图。

依赖：Pillow、rembg、onnxruntime。
rembg 首次运行会下载 isnet-anime 模型到用户目录，不随项目分发。

用法：python tools/process_user_survivor.py
输出：assets/art/objects/survivor.webp（透明背景，紧裁后高 900px）
"""
from pathlib import Path
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "source" / "user" / "whale-maid-three-view.jpg"
OUT = ROOT / "assets" / "art" / "objects" / "survivor.webp"

# 正面视图在原图左侧（其余两栏是侧视图和背视图），留出少量安全边距。
FRONT_CROP = (0, 240, 660, 1100)
TARGET_HEIGHT = 900
MODEL = "isnet-anime"


def tight_crop(img, pad=14):
    alpha = img.getchannel("A")
    bbox = alpha.point(lambda a: 255 if a > 10 else 0).getbbox()
    if not bbox:
        raise RuntimeError("empty cutout")
    left, top, right, bottom = bbox
    left = max(0, left - pad)
    top = max(0, top - pad)
    right = min(img.width, right + pad)
    bottom = min(img.height, bottom + pad)
    return img.crop((left, top, right, bottom))


def main():
    if not SRC.exists():
        raise SystemExit(f"missing user source sheet: {SRC}")
    with Image.open(SRC) as im:
        im = im.convert("RGB").crop(FRONT_CROP)
        cut = remove(im, session=new_session(MODEL))
        cut = tight_crop(cut)
        scale = TARGET_HEIGHT / cut.height
        cut = cut.resize((max(1, round(cut.width * scale)), TARGET_HEIGHT), Image.LANCZOS)
        OUT.parent.mkdir(parents=True, exist_ok=True)
        cut.save(OUT, "WEBP", quality=88, method=6)
        print(f"{SRC.name} [front view] -> {OUT.relative_to(ROOT)} {cut.width}x{cut.height} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
