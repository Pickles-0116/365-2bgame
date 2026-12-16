# 工具脚本

所有脚本均从 `game-project` 目录运行，除 Python 标准库、Node.js 与本机 Chrome/Edge 外无第三方依赖。

## 游戏运行与测试

| 脚本 | 用途 | 用法 |
| --- | --- | --- |
| `serve.mjs` | 零依赖静态文件服务器 | `node tools/serve.mjs` → `http://127.0.0.1:4173/` |
| `test-rules.js` | 规则层单测（21 项） | `node tools/test-rules.js` |
| `autoplayer.js` | 自动试玩策略（只调用规则公开接口，被模拟器与浏览器测试共用） | 作为模块使用 |
| `sim-slice.js` | 垂直切片数值模拟 / 单局追踪 | `node tools/sim-slice.js 3000 1`；`node tools/sim-slice.js trace 20261216` |
| `cdp.mjs` | Chrome DevTools Protocol 极简封装 | 作为模块使用 |
| `browser-check.mjs` | 浏览器端到端回归，自动生成截图到 `docs/screenshots/` 与报告到 `builds/preview/` | 先启动 `serve.mjs`，再 `node tools/browser-check.mjs` |

## 美术资源生成

| 脚本 | 输出 |
| --- | --- |
| `artkit.py` | 公用 SVG 绘图辅助（渐变、波浪、云、棕榈、叶片、颗粒等） |
| `build_icons.py` | `assets/art/icons/*.svg`（44 枚图标） |
| `build_backgrounds.py` | `assets/art/scenes/{title,camp,jungle,reef}.svg` 与 `assets/art/events/wrecked-boat.svg` |
| `build_objects.py` | `assets/art/objects/{survivor,fire,shelter,smoke-rack,trap}.svg` |

修改美术脚本后运行对应 Python 文件，再跑一次 `tools/browser-check.mjs` 重新生成验收截图与更新测试报告。

## 约定

- 脚本不包含密钥或本机专用绝对路径；路径从项目根目录或参数推导（Chrome 路径可用环境变量 `CHROME_PATH` 覆盖）。
- 测试专用脚本（`test-rules.js`、`sim-slice.js`、`autoplayer.js`、`browser-check.mjs`、`cdp.mjs`）不参与游戏运行时加载。
- 新增或修改数值规则后，先跑规则单测与模拟，再跑浏览器回归。
