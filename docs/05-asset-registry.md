# 资产登记表

> 最后更新：2026-12-17
> 规则见 [资料与资产管理规范](04-asset-guide.md)；外部素材的来源、作者与授权见 [素材来源与授权](credits.md)。

## 状态说明

| 状态 | 含义 |
| --- | --- |
| 计划 | 已列入需求，尚未制作或获取 |
| 制作中 | 正在制作或处理 |
| 待审核 | 已获取，等待检查质量与授权 |
| 已入库 | 已确认可用，路径和授权完整 |
| 已替换 | 被新版本替换，不再用于游戏 |
| 已废弃 | 不再使用，保留记录备查 |

## 说明

- 当前场景与事件主视觉、营地道具插画使用 Summer Engine Asset Store 的免费插画（页面标注 License: Free，按站点说明为 CC0）；默认求生者使用用户提供的三视图素材（正面视图，未声明开放许可）；54 枚界面图标仍为项目自制 SVG（P1 新增金属零件、种子、陶土；P2 新增弹药、鲸骨、块茎、海藻、贝类）。界面使用系统中文字体，不随项目分发字体文件；切片暂未接入音频。
- 外部素材的原始下载件保存在 `assets/source/external/summer-engine/`；游戏实际加载的是 `assets/art/` 中经 `tools/process_scene_art.py` 裁切/压缩后的场景 WebP，以及经 `tools/process_camp_props.py` 抠图/压缩后的透明道具 WebP。鸣溪谷、听潮顶、潮下洞由 `tools/process_p2_scenes.py` 从现有 CC0 原图裁切/调色生成，是开发期场景。默认求生者由 `tools/process_user_survivor.py` 从 `assets/source/user/` 处理，授权说明见 [credits](credits.md)。

## 当前生效资产

| 编号 | 名称 | 类型 | 文件路径 | 来源/作者 | 授权/许可 | 用途 | 状态 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-011 | 图标集（54 枚） | 美术/图标 | `assets/art/icons/*.svg` | 自制；`tools/build_icons.py` 生成 | 项目原创 | 资源、行动、工具、兽种、状态与 UI 图标 | 已入库 | 64×64；统一墨线与圆角；P1 新增 scrap、seed、clay；P2 新增 ammo、whalebone、tuber、seaweed、shellfish；后续新增 sickle、hammer；图标名见清单 |
| A-012 | 界面验收截图（38 张） | 文档/截图 | `docs/screenshots/*.png` | 自制；`tools/browser-check.mjs` 自动生成 | 项目原创 | README、PRD、测试报告 | 已入库 | 1440×900 与 1280×720；含随机落地季引导、转盘装备列表、营地升级配方、生火装置、治疗、随机事件、夜间随机事件与野兽夜袭弹窗，以及 P1 搜查事件、工程面板、阶段报告、P2 屿民事件/关系、项目板、信号枪、项目最终事件、P3 默认 365 天长局 HUD/天气、线索簿与未解锁地点路线；随 UI 更新重新生成 |
| A-013 | 标题 / 终局主视觉 | 美术/场景 | `assets/art/scenes/title.webp` | Summer Engine：Soraia gomes《The Sunlit Shore and Reef》 | License: Free（CC0），详见 [credits](credits.md) | 标题画面、通关横幅 | 已入库 | 原图 1376×768，裁切/缩放为 1600×900；WebP q88 |
| A-014 | 营地场景 | 美术/场景 | `assets/art/scenes/camp.webp` | Summer Engine：Bursuc《Summer Beach Background》 | License: Free（CC0），详见 [credits](credits.md) | 营地地点背景、死亡结算横幅 | 已入库 | 原图 1280×720，居中裁切为 1200×720；WebP q88 |
| A-015 | 丛林场景 | 美术/场景 | `assets/art/scenes/jungle.webp` | Summer Engine：thanh tran《Jungle arena bay, middle B (bamboo and ruins)》 | License: Free（CC0），详见 [credits](credits.md) | 丛林地点背景 | 已入库 | 原图 1184×880；取景中心 (0.5, 0.72)，1200×720；WebP q88 |
| A-016 | 礁石滩场景 | 美术/场景 | `assets/art/scenes/reef.webp` | Summer Engine：ファミリーU《Hawaiian Tropical Beach Background》 | License: Free（CC0），详见 [credits](credits.md) | 礁石滩地点背景 | 已入库 | 原图 1088×608，裁切/缩放为 1200×720；WebP q88 |
| A-017 | 事件插画「搁浅的旧船」 | 美术/事件插画 | `assets/art/events/wrecked-boat.webp` | Summer Engine：Albín Kováčik《Sandy Atoll with Shipwreck Parts》 | License: Free（CC0），详见 [credits](credits.md) | 第 4 天事件卡 | 已入库 | 原图 1376×768；取景中心 (0.58, 0.45)，900×520；WebP q88 |
| A-018 | 外部素材原图归档（12 张） | 美术/源文件 | `assets/source/external/summer-engine/*` | Summer Engine 多位作者；详见 [credits](credits.md) | License: Free（CC0），详见 [credits](credits.md) | 来源核对、二次处理原始件 | 已入库 | 6 张场景/事件图 + 1 张旧默认人物（仅归档）+ 5 张营地道具；原图不改动 |
| A-020 | 场景环境动效 | 代码/动效 | `src/css/style.css`、`src/js/app.js` | 自制 | 项目原创 | 镜头呼吸、漂浮叶片、萤火虫、水面波光、热点脉冲、火焰/烟雾 | 已入库 | 无外部动画包；CSS/JS 实现 |
| A-022 | 篝火与吊锅（点燃） | 美术/对象 | `assets/art/objects/fire.webp` | Summer Engine：Trygve Brox《Image: A painted digital illustration of a small campfire》 | License: Free（CC0），详见 [credits](credits.md) | 营地火种燃烧状态 | 已入库 | 原图 1024×1024（绿幕）；去背景+去溢色，616×734 透明 WebP；CSS 火光呼吸/烟雾 |
| A-023 | 披屋居所 | 美术/对象 | `assets/art/objects/shelter.webp` | Summer Engine：Trygve Brox《Image: A painted digital illustration of a simple survivalist lean-to shelter》 | License: Free（CC0），详见 [credits](credits.md) | 营地居所建成后显示 | 已入库 | 原图 1024×1024（绿幕）；去背景+去溢色，900×628 透明 WebP |
| A-024 | 风干架 / 熏肉架 | 美术/对象 | `assets/art/objects/smoke-rack.webp` | Summer Engine：Miron Klimentenko《Image: Concept art single game prop illustration: a simple weathered wooden A-frame drying rack》 | License: Free（CC0），详见 [credits](credits.md) | 营地熏肉架建成后显示 | 已入库 | 原图 1024×1024；rembg 去背景，764×781 透明 WebP |
| A-025 | 绳套陷阱 | 美术/对象 | `assets/art/objects/trap.webp` | Summer Engine：Trygve Brox《Image: Game inventory icon of a primitive snare trap》 | License: Free（CC0），详见 [credits](credits.md) | 营地陷阱建成后显示 | 已入库 | 原图 633×663 已透明；紧裁后 573×600 透明 WebP |
| A-026 | 柴堆 / 浮木堆 | 美术/对象 | `assets/art/objects/woodpile.webp` | Summer Engine：Richard Kragten《Image: A stack of chopped firewood: split logs piled in a low neat stack》 | License: Free（CC0），详见 [credits](credits.md) | 营地可点击拾柴对象（浮木堆） | 已入库 | 原图 1024×1024；rembg 去背景，800×508 透明 WebP |
| A-027 | 随机事件插画「暴雨将至」 | 美术/事件插画 | `assets/art/events/storm.webp` | Summer Engine：Kewin Skoglund《Stormy Island Menu Background》 | License: Free（CC0），详见 [credits](credits.md) | 随机事件「暴雨将至」卡面 | 已入库 | 原图 1280×720；居中裁切为 900×520；WebP q88 |
| A-028 | 默认求生者（三视图正面） | 美术/对象 | `assets/art/objects/survivor.webp` | 用户提供：`assets/source/user/whale-maid-three-view.jpg` | 用户提供，未声明 CC0 或开放许可；对外发布前需由提供者确认授权 | 营地场景默认主角 | 已入库 | 原图 1792×1344 三视图；取正面视图，rembg `isnet-anime` 去背景，687×900 透明 WebP；侧/背视图保留在原图 |
| A-029 | 鸣溪谷场景（开发期） | 美术/场景 | `assets/art/scenes/valley.webp` | 由 Summer Engine：thanh tran《Jungle arena bay, middle B (bamboo and ruins)》重新取景并暖绿调色；见 credits | License: Free（CC0）；衍生处理 | 鸣溪谷/潮谷地点背景、屿民初见事件 | 已入库 | `tools/process_p2_scenes.py`；取景中心 (0.5,0.42)，1200×720，WebP q88；待后续重绘 |
| A-030 | 听潮顶场景（开发期） | 美术/场景 | `assets/art/scenes/peak.webp` | 由 Summer Engine：Kewin Skoglund《Stormy Island Menu Background》取景山顶并冷色调色；见 credits | License: Free（CC0）；衍生处理 | 听潮顶地点背景 | 已入库 | `tools/process_p2_scenes.py`；取景中心 (0.5,0.34)，1200×720，WebP q88；待后续重绘 |
| A-031 | 潮下洞场景（开发期） | 美术/场景 | `assets/art/scenes/underwater-cave.webp` | 由 Summer Engine：Albín Kováčik《Sandy Atoll with Shipwreck Parts》取景并压暗偏蓝；见 credits | License: Free（CC0）；衍生处理 | 潮下洞地点背景、铁鲸项目事件 | 已入库 | `tools/process_p2_scenes.py`；取景中心 (0.42,0.42)，1200×720，WebP q88；待后续重绘 |

## 已替换 / 历史资产

| 编号 | 名称 | 原路径 | 原来源 | 状态 | 备注 |
| --- | --- | --- | --- | --- | --- |
| A-001 | 标题场景「归航之岛」 | `assets/art/scenes/title.svg` | 自制；已移除的 `tools/build_backgrounds.py` 生成 | 已替换 | 由 A-013 取代；旧 SVG 与生成脚本已从仓库移除，历史见提交 `7c6afa1` |
| A-002 | 营地场景「背风的沙滩」 | `assets/art/scenes/camp.svg` | 自制；已移除的 `tools/build_backgrounds.py` 生成 | 已替换 | 由 A-014 取代 |
| A-003 | 丛林场景 | `assets/art/scenes/jungle.svg` | 自制；已移除的 `tools/build_backgrounds.py` 生成 | 已替换 | 由 A-015 取代 |
| A-004 | 礁石滩场景 | `assets/art/scenes/reef.svg` | 自制；已移除的 `tools/build_backgrounds.py` 生成 | 已替换 | 由 A-016 取代 |
| A-005 | 事件插画「搁浅的旧木船」 | `assets/art/events/wrecked-boat.svg` | 自制；已移除的 `tools/build_backgrounds.py` 生成 | 已替换 | 由 A-017 取代；事件名称更新为「搁浅的旧船」 |
| A-006 | 主角立绘 | `assets/art/objects/survivor.svg` | 自制；已移除的 `tools/build_objects.py` 生成 | 已替换 | 由 A-021 取代（A-021 后续再由 A-028 替换） |
| A-007 | 篝火对象 | `assets/art/objects/fire.svg` | 自制；已移除的 `tools/build_objects.py` 生成 | 已替换 | 由 A-022 取代 |
| A-008 | 居所对象 | `assets/art/objects/shelter.svg` | 自制；已移除的 `tools/build_objects.py` 生成 | 已替换 | 由 A-023 取代 |
| A-009 | 熏肉架对象 | `assets/art/objects/smoke-rack.svg` | 自制；已移除的 `tools/build_objects.py` 生成 | 已替换 | 由 A-024 取代 |
| A-010 | 陷阱对象 | `assets/art/objects/trap.svg` | 自制；已移除的 `tools/build_objects.py` 生成 | 已替换 | 由 A-025 取代 |
| A-019 | 浮木堆对象 | `assets/art/objects/woodpile.svg` | 自制；已移除的 `tools/build_objects.py` 生成 | 已替换 | 由 A-026 取代 |
| A-021 | 原默认求生者 | `assets/art/objects/survivor.webp`（原外部抠图） | Summer Engine：Albín Kováčik《A Weathered Island Scavenger》 | 已替换 | 由 A-028 取代；原始素材仍归档于 `assets/source/external/summer-engine/a-weathered-island-scavenger.png`，当前不加载 |

## 图标清单（A-011）

`wood, stone, fiber, herb, water, hide, bandage, medicine, fruit, meat, fish, fire, craft, smoke, rest, sleep, spear, bow, knife, axe, flint, lighter, matches, deer, porcupine, boar, wolf, bear, yak, paw, heart, ap, stress, protein, fat, warning, star, check, map, supply, shelter, trap, sick, injury, scrap, seed, clay, ammo, whalebone, tuber, seaweed, shellfish, sickle, hammer`

## 新增记录流程

1. 复制一行并填写新的编号（从 `A-032` 递增）。
2. 补齐名称、类型、路径、来源/作者、授权、用途和状态。
3. 外部素材必须同时在 [credits.md](credits.md) 记录素材页面 URL、作者、授权标注与检索日期，并保存原图。
4. 修改已有资产时更新原记录状态或备注，不删除历史编号。

## 登记模板

```text
| A-0XX | 名称 | 美术/音频/字体/代码/参考 | 路径 | 来源/作者 | 授权/许可 | 用途 | 状态 | 备注 |
```
