# 资产登记表

> 最后更新：2026-12-16
> 规则见 [资料与资产管理规范](04-asset-guide.md)。

## 状态说明

| 状态 | 含义 |
+| --- | --- |
| 计划 | 已列入需求，尚未制作或获取 |
| 制作中 | 正在制作或处理 |
| 待审核 | 已获取，等待检查质量与授权 |
| 已入库 | 已确认可用，路径和授权完整 |
| 已替换 | 被新版本替换，不再用于游戏 |
| 已废弃 | 不再使用，保留记录备查 |

## 当前登记

> 说明：当前切片的全部美术资源均为项目内自制 SVG（由 `tools/build_*.py` 生成并纳入版本控制），没有引入第三方图片、音乐、音效或字体文件。界面正文与标题使用系统中文字体（楷体/宋体/微软雅黑等），不随项目分发字体文件。

| 编号 | 名称 | 类型 | 文件路径 | 来源/作者 | 授权/许可 | 用途 | 状态 | 备注 |
+| --- | --- | --- | --- | --- | --- | --- | --- | --- |
+| A-001 | 标题场景「归航之岛」 | 美术/场景 | `assets/art/scenes/title.svg` | 自制；`tools/build_backgrounds.py` 生成 | 项目原创 | 标题画面、通关横幅 | 已入库 | 1600×900；含波浪/云/飞鸟内嵌动画 |
+| A-002 | 营地场景「背风的沙滩」 | 美术/场景 | `assets/art/scenes/camp.svg` | 自制；`tools/build_backgrounds.py` 生成 | 项目原创 | 营地地点背景、死亡结算横幅 | 已入库 | 1200×720；动态对象叠加在场景之上 |
+| A-003 | 丛林场景 | 美术/场景 | `assets/art/scenes/jungle.svg` | 自制；`tools/build_backgrounds.py` 生成 | 项目原创 | 丛林地点背景 | 已入库 | 1200×720；含光柱、萤火虫 |
+| A-004 | 礁石滩场景 | 美术/场景 | `assets/art/scenes/reef.svg` | 自制；`tools/build_backgrounds.py` 生成 | 项目原创 | 礁石滩地点背景 | 已入库 | 1200×720 |
+| A-005 | 事件插画「搁浅的旧木船」 | 美术/事件插画 | `assets/art/events/wrecked-boat.svg` | 自制；`tools/build_backgrounds.py` 生成 | 项目原创 | 第 4 天事件卡 | 已入库 | 900×520 |
+| A-006 | 主角立绘 | 美术/对象 | `assets/art/objects/survivor.svg` | 自制；`tools/build_objects.py` 生成 | 项目原创 | 营地场景主角 | 已入库 | 240×360；内嵌待机浮动 |
+| A-007 | 篝火对象 | 美术/对象 | `assets/art/objects/fire.svg` | 自制；`tools/build_objects.py` 生成 | 项目原创 | 营地火种状态 | 已入库 | 240×220；火焰抖动与火星动画 |
+| A-008 | 居所对象 | 美术/对象 | `assets/art/objects/shelter.svg` | 自制；`tools/build_objects.py` 生成 | 项目原创 | 营地居所建成后显示 | 已入库 | 420×300 |
+| A-009 | 熏肉架对象 | 美术/对象 | `assets/art/objects/smoke-rack.svg` | 自制；`tools/build_objects.py` 生成 | 项目原创 | 营地熏肉架建成后显示 | 已入库 | 360×280 |
+| A-010 | 陷阱对象 | 美术/对象 | `assets/art/objects/trap.svg` | 自制；`tools/build_objects.py` 生成 | 项目原创 | 营地陷阱建成后显示 | 已入库 | 160×120 |
+| A-011 | 图标集（44 枚） | 美术/图标 | `assets/art/icons/*.svg` | 自制；`tools/build_icons.py` 生成 | 项目原创 | 资源、行动、工具、兽种、状态与 UI 图标 | 已入库 | 64×64；统一墨线与圆角；图标名见 `src/js/data.js` 与清单 |
+| A-012 | 界面验收截图 | 文档/截图 | `docs/screenshots/*.png` | 自制；`tools/browser-check.mjs` 自动生成 | 项目原创 | README、PRD、测试报告 | 已入库 | 1440×900 与 1280×720；随 UI 更新重新生成 |

## 图标清单（A-011）

`wood, stone, fiber, herb, water, hide, bandage, medicine, fruit, meat, fish, fire, craft, smoke, rest, sleep, spear, bow, knife, axe, flint, lighter, matches, deer, porcupine, boar, wolf, bear, yak, paw, heart, ap, stress, protein, fat, warning, star, check, map, supply, shelter, trap, sick, injury`

## 新增记录流程

1. 复制一行并填写新的编号（从 `A-013` 递增）。
2. 补齐名称、类型、路径、来源/作者、授权、用途和状态。
3. 需要署名或特殊说明的，在备注中写明处理方式。
4. 修改已有资产时更新原记录状态或备注，不删除历史编号。

## 登记模板

```text
| A-0XX | 名称 | 美术/音频/字体/代码/参考 | 路径 | 来源/作者 | 授权/许可 | 用途 | 状态 | 备注 |
```
