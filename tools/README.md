# 工具脚本

所有脚本均从 `game-project` 目录运行，除 Node.js、本机 Chrome/Edge、Python（`process_scene_art.py` 需要 Pillow；`process_camp_props.py` 需要 Pillow、rembg、onnxruntime、numpy）外无第三方依赖。

## 游戏运行与测试

| 脚本 | 用途 | 用法 |
| --- | --- | --- |
| `serve.mjs` | 零依赖静态文件服务器 | `node tools/serve.mjs` → `http://127.0.0.1:4173/` |
| `test-rules.js` | 规则层单测（60 项，含 P1/P2 状态/阶段/研究/搜查/项目/屿民） | `node tools/test-rules.js` |
| `check-content.js` | 内容闭环校验（配方/设施/行动/事件/装备/资产/科技/项目/屿民，1389 项） | `node tools/check-content.js` |
| `autoplayer.js` | 自动试玩策略（只调用规则公开接口，被模拟器与浏览器测试共用） | 作为模块使用 |
| `sim-slice.js` | 数值模拟 / 单局追踪；可选目标日，阶段结束自动调用结算 | `node tools/sim-slice.js 3000 1`；`node tools/sim-slice.js 10 1 30`；`node tools/sim-slice.js trace 20261216` |
| `cdp.mjs` | Chrome DevTools Protocol 极简封装 | 作为模块使用 |
| `browser-check.mjs` | 浏览器端到端回归（当前 129 项），自动生成截图到 `docs/screenshots/` 与报告到 `builds/preview/` | 先启动 `serve.mjs`，再 `node tools/browser-check.mjs` |

## 美术资源生成

| 脚本 | 输出 |
| --- | --- |
| `build_icons.py` | `assets/art/icons/*.svg`（52 枚图标，含 P2 的 ammo/whalebone/tuber/seaweed/shellfish） |
| `process_scene_art.py` | 把 `assets/source/external/summer-engine/` 中的外部原图裁切/缩放为 `assets/art/scenes/*.webp` 与 `assets/art/events/{wrecked-boat,storm}.webp` |
| `process_p2_scenes.py` | 由现有 CC0 原图裁切/调色生成 P2 开发期场景 `assets/art/scenes/{valley,peak,underwater-cave}.webp` |
| `process_camp_props.py` | 把外部营地道具原图抠图、去背景/去溢色、裁切压缩为 `assets/art/objects/{fire,shelter,smoke-rack,trap,woodpile}.webp`（透明 WebP） |
| `process_user_survivor.py` | 从用户提供的三视图 `assets/source/user/whale-maid-three-view.jpg` 取正面视图，用 rembg `isnet-anime` 去背景并压缩为 `assets/art/objects/survivor.webp` |

外部插画原图的来源、作者与 Free/CC0 授权见 `docs/credits.md`；默认求生者三视图由用户提供，授权说明同样见该文件。`process_camp_props.py` 使用的 `rembg` 首次运行会下载约 179MB 的 `isnet-general-use` 模型，`process_user_survivor.py` 使用约 176MB 的 `isnet-anime` 模型，均下载到用户目录，不随项目分发。旧版 `build_backgrounds.py`、`build_objects.py` 与 `artkit.py` 已随旧 SVG 美术一起移除。
修改美术脚本后运行对应 Python 文件，再跑一次 `tools/browser-check.mjs` 重新生成验收截图与更新测试报告。

## 约定

- 脚本不包含密钥或本机专用绝对路径；路径从项目根目录或参数推导（Chrome 路径可用环境变量 `CHROME_PATH` 覆盖）。
- 测试专用脚本（`test-rules.js`、`sim-slice.js`、`autoplayer.js`、`browser-check.mjs`、`cdp.mjs`）不参与游戏运行时加载。
- 新增或修改数值规则后，先跑规则单测与模拟，再跑浏览器回归。
