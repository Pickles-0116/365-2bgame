# 素材来源与授权（Credits）

> 最后更新：2026-12-16
> 适用范围：垂直切片 v0.1（体验修订版 + 画面续修）
> 对应登记表：[05-asset-registry.md](05-asset-registry.md)；处理脚本：[tools/process_scene_art.py](../tools/process_scene_art.py)、[tools/process_camp_props.py](../tools/process_camp_props.py)

## 1. 外部插画（场景、事件、人物与营地道具）

场景与事件主视觉，以及营地中的求生者、篝火与吊锅、披屋居所、风干架、绳套陷阱和柴堆，均使用 **Summer Engine Asset Store** 的免费 2D 插画。每张素材页面均标注 **License: Free**；根据 Summer Engine 的资产授权说明，Asset Store 中标记为 Free 的素材按 **CC0** 发布，可用于商业与非商业项目、可修改、无需署名（我们仍在此主动署名并保留来源链接）。

授权说明来源：[Summer Engine Docs · Asset Licenses in Summer Studio and the Asset Store](https://github.com/summerengine/docs/blob/00d9352f9dbeb7c46ed1e550a0ccd499346f4008/art-system/licensing.mdx)（其中写明：*Asset Store assets marked Free follow CC0*）。
检索日期：2026-12-16。发布前请按 [资产规范](04-asset-guide.md) 再次确认各素材页面的授权标注未发生变化。

| 游戏内文件（已处理） | 原始素材（`assets/source/external/summer-engine/`） | 标题 | 作者 | 素材页面 | 页面标注 / 授权 | 生成工具（页面展示） | 本地处理 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `assets/art/scenes/title.webp` | `the-sunlit-shore-and-reef.png` | The Sunlit Shore and Reef | Soraia gomes | [链接](https://www.summerengine.com/asset-store/the-sunlit-shore-and-reef-2b9cdb4e) | License: Free（CC0） | Nano Banana 2 Lite | 居中裁切/缩放为 1600×900，WebP q88 |
| `assets/art/scenes/camp.webp` | `summer-beach-background.jpg` | Summer Beach Background | Bursuc | [链接](https://www.summerengine.com/asset-store/summer-beach-background-040b9e16) | License: Free（CC0） | Grok Imagine | 居中裁切/缩放为 1200×720，WebP q88 |
| `assets/art/scenes/jungle.webp` | `jungle-arena-bay-middle-b.png` | Jungle arena bay, middle B (bamboo and ruins) | thanh tran | [链接](https://www.summerengine.com/asset-store/jungle-arena-bay-middle-b-bamboo-and-ruins-896b78b0) | License: Free（CC0） | FLUX 3 | 取景中心 (0.5, 0.72)，缩放为 1200×720，WebP q88 |
| `assets/art/scenes/reef.webp` | `hawaiian-tropical-beach-background.png` | Hawaiian Tropical Beach Background | ファミリーU | [链接](https://www.summerengine.com/asset-store/hawaiian-tropical-beach-background-04bb25e6) | License: Free（CC0） | GPT Image 2 | 居中裁切/缩放为 1200×720，WebP q88 |
| `assets/art/events/wrecked-boat.webp` | `sandy-atoll-with-shipwreck-parts.png` | Sandy Atoll with Shipwreck Parts | Albín Kováčik | [链接](https://www.summerengine.com/asset-store/sandy-atoll-with-shipwreck-parts-a46cb401) | License: Free（CC0） | Nano Banana 2 Lite | 取景中心 (0.58, 0.45)，裁切/缩放为 900×520，WebP q88 |
| `assets/art/events/storm.webp` | `stormy-island-menu-background.png` | Stormy Island Menu Background | Kewin Skoglund | [链接](https://www.summerengine.com/asset-store/stormy-island-menu-background-35c2699a) | License: Free（CC0） | Grok Imagine | 居中裁切/缩放为 900×520，WebP q88 |
| `assets/art/objects/survivor.webp` | `a-weathered-island-scavenger.png` | A Weathered Island Scavenger | Albín Kováčik | [链接](https://www.summerengine.com/asset-store/a-weathered-island-scavenger-31e9ec67) | License: Free（CC0） | Nano Banana 2 Lite | rembg 去除米色背景，紧裁后缩为 413×900，透明 WebP |
| `assets/art/objects/fire.webp` | `small-campfire.png` | Image: A painted digital illustration of a small campfire | Trygve Brox | [链接](https://www.summerengine.com/asset-store/image-a-painted-digital-illustration-of-a-small-ca-26114f0a) | License: Free（CC0） | Nano Banana 2 Lite | rembg 去除绿幕并去绿色溢边，紧裁后为 616×734，透明 WebP |
| `assets/art/objects/shelter.webp` | `survivalist-lean-to-shelter.png` | Image: A painted digital illustration of a simple survivalist lean-to shelter | Trygve Brox | [链接](https://www.summerengine.com/asset-store/image-a-painted-digital-illustration-of-a-simple-s-5606faa8) | License: Free（CC0） | Nano Banana 2 Lite | rembg 去除绿幕并去绿色溢边，紧裁后为 900×628，透明 WebP |
| `assets/art/objects/smoke-rack.webp` | `drying-rack.png` | Image: Concept art single game prop illustration: a simple weathered wooden A-frame drying rack | Miron Klimentenko | [链接](https://www.summerengine.com/asset-store/image-concept-art-single-game-prop-illustration-a-0f766cbe) | License: Free（CC0） | Nano Banana 2 Lite | rembg 去除深灰背景，紧裁后为 764×781，透明 WebP |
| `assets/art/objects/trap.webp` | `primitive-snare-trap.png` | Image: Game inventory icon of a primitive snare trap | Trygve Brox | [链接](https://www.summerengine.com/asset-store/image-game-inventory-icon-of-a-primitive-snare-tra-13bc0925) | License: Free（CC0） | Nano Banana 2 Lite | 原图已透明；紧裁后缩为 573×600，透明 WebP |
| `assets/art/objects/woodpile.webp` | `firewood-pile.png` | Image: A stack of chopped firewood: split logs piled in a low neat stack | Richard Kragten | [链接](https://www.summerengine.com/asset-store/image-a-stack-of-chopped-firewood-split-logs-piled-2044e759) | License: Free（CC0） | Nano Banana 2 Lite | rembg 去除灰色背景，紧裁后为 800×508，透明 WebP |

**说明与发布前复核项**

- 上述原始素材的下载副本保存在 `assets/source/external/summer-engine/`（共 12 张），便于核对来源与重新处理；已处理文件在 `assets/art/` 中随游戏加载。
- 外部素材用于场景/事件主视觉、求生者与营地道具；裁剪、缩放、抠图/去背景、去绿色溢边与 WebP 压缩属于修改；没有添加文字或水印。人物与道具的透明背景由本地 `rembg`（`isnet-general-use` 模型）处理，未上传到外部服务。
- Summer Engine 的页面同时标注了生成工具（Grok Imagine、FLUX 3、GPT Image 2、Nano Banana 2 Lite 等）。页面标注为 Free/CC0；若计划商业化发布，应按 [PRD v1.4](prd/PRD-荒岛求生365天-v1.4.md) 的风险项在发布前复核素材页面与生成模型的许可条款。
- 说明：制作过程中还测试过 Pollinations 免费图像生成，但其匿名免费层带水印且授权说明不明确，**未采用**；测试文件只存在于被 `.gitignore` 忽略的 `builds/ai-test/`，不属于游戏资源。

## 2. 项目自制素材（继续使用）

- **图标集（44 枚 SVG）**：`assets/art/icons/*.svg`，由 `tools/build_icons.py` 生成，项目原创。
- **代码、界面样式、文档、测试截图**：项目原创；截图由 `tools/browser-check.mjs` 自动生成。
- 新场景上的环境粒子、呼吸镜头、热点脉冲、火焰/烟雾/萤火虫/水面波光等动效由 `src/css/style.css` 与 `src/js/app.js` 实现，未引入外部动画包。
- **玩家自定义人物图片**：通过「换形象」选择的图片只保存在用户浏览器的 localStorage，不随项目分发；其来源与授权由用户自行确认。

## 3. 字体与音频

- 界面使用操作系统自带中文字体（楷体、宋体、微软雅黑等），不随项目分发字体文件。
- 当前切片未包含 BGM、音效或配音；音频规划见 [PRD v1.4](prd/PRD-荒岛求生365天-v1.4.md) 与 [路线图](02-roadmap.md)。

## 4. 已移除的旧版素材

旧版自制 SVG 场景、事件与营地对象插画（`assets/art/scenes/*.svg`、`assets/art/events/wrecked-boat.svg`、`assets/art/objects/*.svg`）及其生成脚本 `tools/build_backgrounds.py`、`tools/build_objects.py`、`tools/artkit.py` 已被上述外部素材替换并从仓库移除；历史记录保留在 Git 提交 `7c6afa1`、`df66c0a` 与资产登记表中。
*** End Patch
