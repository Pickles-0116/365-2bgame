#!/usr/bin/env python3
"""把 Summer Engine 的角色/营地道具插画处理成透明背景的 WebP。

来源与授权登记见 docs/credits.md 与 docs/05-asset-registry.md。
原图保存在 assets/source/external/summer-engine/。

需要额外依赖：Pillow、rembg、onnxruntime、numpy。
rembg 首次运行会下载 isnet-general-use 模型（约 179MB）到用户目录，不随项目分发。

用法：
  python tools/process_camp_props.py

输出（assets/art/objects/，均为透明背景）：
  survivor.webp       求生者（原图米色背景去除）
  fire.webp           点燃的篝火 / 吊锅架（原图绿幕去除）
  shelter.webp        简陋披屋居所（原图绿幕去除）
  smoke-rack.webp     风干架（原图深灰背景去除）
  trap.webp           绳套陷阱（原图已透明，仅裁切压缩）
  woodpile.webp       柴堆（原图灰色背景去除）
"""
from pathlib import Path

import numpy as np
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "source" / "external" / "summer-engine"
OUT = ROOT / "assets" / "art" / "objects"
MODEL = "isnet-general-use"

# 原始文件, 输出文件名, 最长边目标像素, 是否去掉绿幕溢色
JOBS = [
    ("a-weathered-island-scavenger.png", "survivor.webp", 900, False),
    ("small-campfire.png", "fire.webp", 800, True),
    ("survivalist-lean-to-shelter.png", "shelter.webp", 900, True),
    ("drying-rack.png", "smoke-rack.webp", 800, False),
    ("primitive-snare-trap.png", "trap.webp", 600, False),
    ("firewood-pile.png", "woodpile.webp", 800, False),
]


def despill_green(img):
    """压低边缘残余的绿色溢色，不动物体的主体颜色。"""
    arr = np.array(img.convert("RGBA"), dtype=np.float32)
    rgb = arr[..., :3]
    spill = np.clip(rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2]), 0, None)
    weight = np.clip(spill / 32.0, 0, 1)
    rgb[..., 1] -= spill * weight * 0.9
    arr[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def tight_crop(img, pad=10):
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
    session = new_session(MODEL)
    OUT.mkdir(parents=True, exist_ok=True)
    for raw_name, out_name, max_side, fix_green in JOBS:
        src = RAW / raw_name
        if not src.exists():
            raise SystemExit(f"missing raw asset: {src}")
        with Image.open(src) as im:
            im = im.convert("RGBA")
            if im.getchannel("A").getextrema() == (255, 255):
                im = remove(im, session=session)
            if fix_green:
                im = despill_green(im)
            im = tight_crop(im)
            if max(im.size) > max_side:
                scale = max_side / max(im.size)
                im = im.resize(
                    (max(1, round(im.width * scale)), max(1, round(im.height * scale))),
                    Image.LANCZOS,
                )
            dst = OUT / out_name
            im.save(dst, "WEBP", quality=88, method=6)
            print(f"{raw_name} -> {out_name} {im.width}x{im.height} ({dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
