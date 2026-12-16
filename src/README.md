# 源代码说明

垂直切片 v0.1 的代码全部位于此目录；无框架、无构建步骤。入口页面在项目根目录 `index.html`。

## 目录

```text
src/
├─ css/style.css      界面、弹层、动效、响应式与 prefers-reduced-motion
└─ js/
   ├─ data.js         数值与内容配置（UMD：浏览器 GAME_DATA，Node module.exports）
   ├─ rules.js        纯规则引擎 + 可播种 RNG（UMD：浏览器 IslandRules，Node module.exports）
   └─ app.js          界面渲染、弹层、场景热点、新手引导、事件委托与 localStorage 自动存档
```

## 设计约定

- **规则与界面分离**：规则层不读取或修改 DOM；所有会改变状态的操作都在 `rules.js` 中完成，`app.js` 只负责展示与收集玩家选择。
- **单一事实源**：概率、成本、伤害、配方、食物、文本等数据集中在 `data.js`；规则参数在 `data.js` 的 `meta` 中。不要在两处写同一份数值。
- **确定性**：不使用 `Math.random()` 决定游戏结果；统一调用 `rules.js` 内基于 `state.rngState` 的 RNG，RNG 状态随存档保存。
- **状态可序列化**：`state` 只包含普通对象/数组/数字/字符串，可整体 `JSON.stringify`，不要往状态里塞函数或 DOM 引用。
- **事件委托**：页面点击统一通过 `data-cmd` 命令分发（见 `app.js` 的 `COMMANDS`）；新增按钮时沿用这一约定。场景热点定义在 `data.js` 各地点的 `hotspots` 数组中（类型 `action` / `location` / `fire`），由 `renderHotspots()` 按当前 AP 与行动可用性渲染，点击统一走 `data-cmd="hotspot"`。
- **资源路径**：图标在 `assets/art/icons/`，场景在 `assets/art/scenes/`，事件插画在 `assets/art/events/`，对象在 `assets/art/objects/`；场景、事件、人物与营地道具为 WebP（来自 `assets/source/external/summer-engine/` 的外部 CC0 原图，分别经 `tools/process_scene_art.py` 与 `tools/process_camp_props.py` 处理），图标为自制 SVG。全部为相对入口页面的路径。
- **存档**：每次行动、事件、夜晚结算、地点切换与关闭引导后写入；通关/死亡时清除；不保存 DOM 或临时 UI 状态。引导已读标记保存在 `state.flags.guideSeen`，随机事件历史在 `state.flags.eventHistory`，落地季在 `state.season`（旧存档缺省按春季兼容）。自定义人物图片单独保存在 `meta.customSurvivorKey`，不属于游戏存档。
- **数据驱动界面**：可点击的浮木堆热点由地点 `hotspots` 配置驱动；帮助弹层的材料来源表来自 `data.js` 的 `materialSources`，物品用途表来自 `itemUses`；配方目标由 `target` 决定（`shelter` / `smokeRack` / `trap` / `warehouse` / `fireStarter` / `rainCollector` / `tool` / `perk`）。提示行会优先提示火/水/食物，再提示居所木材、背包容量与获取路径。
- **背包与事件**：`getInventoryCap/Used/Free` 统一计算容量（材料 + 食物，工具/装备不计）；`addRes` 与 `addFoodStack` 已按剩余空间截断，新增奖励路径要使用它们并展示实际获得量。白天随机事件由 `scheduleMorningEvent()` 在换日时调度，`resolveEvent()` 结算并记录历史；新增事件需在 `data.js` 的 `events` 中声明 `random: true` 并在 `resolveEvent` 中实现选项。
- **夜晚与夜袭**：`beginNight()` 处理晚餐、火种、饮水、疾病后检查夜袭；若触发则返回 `phase: "raid"` 与 `raid.options`，由 `resolveNightRaid()` 应用玩家选择并继续 `finishNightRest()`。`finishDay()` 保留为自动测试/模拟的兼容入口（夜袭默认「据守营地」）。夜间随机事件步骤带 `random` 标记，夜袭步骤同时带 `handled: true`；`app.js` 据此先弹出夜袭/夜报弹窗，再显示夜晚结算。火种续燃使夜袭概率乘以 `D.meta.raidFireChanceMult`，营地的「生火装置」对应 `state.fireStarter`，取火选项由 `getFireOptions()` 生成。
- **落地季**：`D.seasons` 与 `D.seasonPool` 配置季节名称、采摘/采药基础、陷阱概率和春寒侵体概率；`getSeasonForSeed(seed)` 用独立哈希在春/夏/秋中确定性选取（不消耗 `state.rngState`，所以同种子出身与工具抽签不变）；`getSeason(state)` 提供当前配置。新增季节效果必须同时更新 `D.seasons`、`app.js` 顶栏/抽签/引导/帮助文案与本文件。
- **营地等级与行动点**：`D.buildings` 配置每个设施的等级、`maxLevel` 与各级效果；`state.buildingLevels` 保存非居所设施等级，居所使用 `state.shelter`。`getBuildingLevel()` / `getBuildingLevelData()` 统一读取，`setBuildingLevel()` 同步布尔兼容字段；升级配方用 `target: "upgrade"` + `building` + `level` 声明。居所 Lv2/Lv3 通过 `apBonus` 将每日行动点提高到 4/5；`getDailyAp(state)` 统一计算“基础 3 + 居所加成 − 抑郁 1”，新夜晚按此重置，升级成功时把差额立即补进当前 `state.ap`。UI 的 AP 分母必须使用 `getDailyAp(S)`，不要写死 `apPerDay`。新增升级配方时要同时更新 `getRecipeRows()` 的等级条件、`doAction("craft")` 的升级分支与 `D.buildings`。
- **新增系统配置**：`D.roulette` 配置转盘权重、救生船概率、转化池与 `equipSalvage` 装备折算份数；资源/食物按份投入、装备按整件投入（`getRouletteEquips()` 枚举），装备多倍/转化用折算份数变成随机材料；转盘不消耗 AP，`spinRoulette()` 的转化结果提供 `pointerKey`，`app.js` 依据结果计算最终角度并用 `data-target-index` / `--final-angle` 保持指针指向真实扇区（`rouletteSpin` 从 0 旋到 `--spin-to`）。`D.foods.fishSpecies/fishGrades` 配置鱼类分类与品质；`gatherHerb` 同时登记在 `D.actions` 与丛林 `actions/hotspots`；制作弹层按每个配方的 `group` 生成「营地 / 装备 / 工具」标签页；背包整理调用 `R.discardResource/discardFood`；顶部「幸运转盘」按钮在 `index.html` 的 `.top-actions` 中以 `data-cmd="roulette"` 绑定。

## 添加内容时的检查清单

1. 在 `data.js` 增加或修改数据；在 `rules.js` 实现规则（如需要）。
2. 更新 `app.js` 的展示/弹层（如需要）。
3. 如有新图标：更新 `tools/build_icons.py`；如有新场景/事件图：保存原图到 `assets/source/external/`、更新 `tools/process_scene_art.py`；如有人物/道具图：保存原图并更新 `tools/process_camp_props.py`。外部素材都要在 `docs/05-asset-registry.md` 与 `docs/credits.md` 登记。
4. 更新 [PRD v1.4](../docs/prd/PRD-荒岛求生365天-v1.4.md) 的对应规则与差异表。
5. 补 `tools/test-rules.js` 用例；规则变化需同步更新 `tools/autoplayer.js`（如容量/仓库策略）与浏览器回归。
6. 运行 `node tools/test-rules.js`、`node tools/sim-slice.js 500 1`、`node tools/browser-check.mjs`。

## 调试接口

`app.js` 在 `window.__islandSlice` 暴露只读状态与调试入口，供自动化测试使用：

- `getState()`：返回当前游戏状态对象；测试中可读取（或用于构造边界用例）。
- `getUi()`：返回当前弹层类型等 UI 元信息。
- `beginWithSeed(seed)`：按指定种子打开抽签弹层（测试复现用；正常玩法用标题页按钮）。

正常玩家流程不依赖该接口。
