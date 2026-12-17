#!/usr/bin/env node
/*
 * 内容闭环校验（不依赖浏览器）。
 * 用法：node tools/check-content.js
 * 目标：检查配方、建筑等级、工具/装备、地点/行动、事件、鱼/兽与资产引用是否都有可到达的入口与可用的去向。
 * 这是静态 + 规则行为检查；完整浏览器回归仍由 browser-check.mjs 负责。
 */
const fs = require("node:fs");
const path = require("node:path");
const D = require("../src/js/data.js");
const R = require("../src/js/rules.js");

const ROOT = path.resolve(__dirname, "..");
const REPORT = path.join(ROOT, "builds", "preview", "content-closure-report.json");
const ICON_DIR = path.join(ROOT, "assets", "art", "icons");
const RULES_SOURCE = fs.readFileSync(path.join(ROOT, "src", "js", "rules.js"), "utf8");

let passed = 0;
const failures = [];
const checks = [];
function check(name, condition, detail = "") {
  const pass = !!condition;
  checks.push({ name, pass, detail: String(detail) });
  if (pass) passed += 1;
  else {
    failures.push({ name, detail: String(detail) });
    console.log(`FAIL  ${name}${detail ? `  [${detail}]` : ""}`);
  }
}
function checkGroup(title, fn) {
  const before = failures.length;
  fn();
  console.log(`${failures.length === before ? "PASS" : "FAIL"}  ${title}`);
}
function iconExists(icon) {
  return typeof icon === "string" && fs.existsSync(path.join(ICON_DIR, `${icon}.svg`));
}
function assetExists(rel) {
  return typeof rel === "string" && fs.existsSync(path.join(ROOT, rel));
}
function findSeedFor(originId) {
  for (let seed = 1; seed < 2000; seed++) {
    const s = R.createNewGame(seed);
    if (s.originId === originId) return seed;
  }
  throw new Error("no seed for origin " + originId);
}
function cleanState(originId = "soldier") {
  const s = R.createNewGame(findSeedFor(originId));
  s.day = 1;
  s.ap = 99;
  s.location = "camp";
  s.over = null;
  s.pendingEvent = null;
  s.season = "spring";
  s.fire = false;
  s.shelter = 0;
  s.smokeRack = false;
  s.traps = 0;
  s.tent = false;
  s.pelt = false;
  s.warehouse = false;
  s.fireStarter = false;
  s.rainCollector = false;
  s.buildingLevels = Object.fromEntries(Object.keys(D.buildings).filter(id => id !== "shelter").map(id => [id, 0]));
  s.res = Object.fromEntries(Object.keys(D.resources).map(id => [id, 999]));
  s.tech = {}; s.clues = {};
  s.projects = Object.fromEntries(Object.keys(D.projects).map(id => [id, 0]));
  s.nativeRelation = 0;
  s.nativeFlags = { contact: false, trade: false, taught: false, commune: false, conflict: false, reconciled: false, alliance: false };
  s.nativeNpc = Object.fromEntries(Object.keys(D.native.npcs).map(id => [id, { trades: {}, taught: false }]));
  s.counters = { manualFishing: 0, manualHunting: 0, searches: 0, cooking: 0, crafts: 0, fireLights: 0 };
  s.damagedBuildings = {};
  s.foods = [];
  s.nextFoodId = 1;
  s.hp = 100;
  s.maxHp = 100;
  s.stress = 0;
  s.protein = 50;
  s.fat = 50;
  s.status = { sickness: null, injury: null };
  s.huntOffers = [];
  s.flags = { wreckDone: true, guideSeen: true, eventHistory: [] };
  s.stats = {
    actions: 0, fruits: 0, herbs: 0, wood: 0, fish: 0, huntsWon: 0, huntsFailed: 0,
    meat: 0, hides: 0, meals: 0, smoked: 0, builds: 0, toolsCrafted: 0,
    fireLights: 0, waterBoiled: 0, nightRaids: 0, raidsWon: 0, trapsCaught: 0, events: 0
  };
  s.journal = [];
  s.abilities = { plant: 1, meat: 1, purify: 1, fire: 1, defense: 1, building: 1, crafting: 1 };
  s.abilityCaps = { ...s.abilities };
  s.tools = {};
  s.fireTools = { flint: { uses: null } };
  s.food = undefined;
  s.rngState = 1;
  return s;
}
function setBuildingLevelForTest(s, target, level) {
  if (target === "shelter") {
    s.shelter = level;
    return;
  }
  s[target] = level > 0;
  if (s.buildingLevels) s.buildingLevels[target] = level;
}
function recipeTargetReached(s, r) {
  switch (r.target) {
    case "shelter": return s.shelter >= 1;
    case "smokeRack": return !!s.smokeRack;
    case "warehouse": return !!s.warehouse;
    case "fireStarter": return !!s.fireStarter;
    case "rainCollector": return !!s.rainCollector;
    case "trap": return s.traps >= 1;
    case "upgrade": return R.getBuildingLevel(s, r.building) >= r.level;
    case "building": return R.getBuildingLevel(s, r.building) >= (r.level || 1);
    case "tool": return R.hasTool(s, r.toolId);
    case "perk": return !!s[r.perk];
    default: return false;
  }
}
function stateWithAllEquipment() {
  const s = cleanState("soldier");
  for (const id of D.firePool) s.fireTools[id] = { uses: 1 };
  for (const id of Object.keys(D.tools)) s.tools[id] = true;
  s.tent = true;
  s.pelt = true;
  return s;
}
function eventState() {
  const s = cleanState("soldier");
  s.tools = Object.fromEntries(Object.keys(D.tools).map(id => [id, true]));
  s.fire = true;
  s.shelter = 1;
  s.traps = 1;
  return s;
}

// ------------------------------------------------------------------
// 1. 配方与设施闭环
// ------------------------------------------------------------------
const recipeIds = new Set();
const recipeTargets = new Set(["shelter", "smokeRack", "trap", "warehouse", "fireStarter", "rainCollector", "upgrade", "building", "tool", "perk"]);
const resourceKeys = new Set(Object.keys(D.resources));
const skillKeys = new Set(Object.keys(D.abilities));
const recipeGroups = new Set();
let recipeIconMissing = [];

for (const r of D.recipes) {
  check(`配方 ID 唯一：${r.id}`, !recipeIds.has(r.id), r.id);
  recipeIds.add(r.id);
  check(`配方目标类型有效：${r.id}`, recipeTargets.has(r.target), r.target);
  check(`配方有名称和图标：${r.id}`, !!r.name && iconExists(r.icon), r.icon);
  check(`配方有成本且引用有效资源：${r.id}`,
    r.cost && Object.keys(r.cost).length > 0 && Object.entries(r.cost).every(([k, n]) => resourceKeys.has(k) && Number.isFinite(n) && n > 0),
    Object.keys(r.cost || {}).join(","));
  if (r.skill) check(`配方技能有效：${r.id}`, skillKeys.has(r.skill), r.skill);
  if (r.group) recipeGroups.add(r.group);
  if (r.target === "upgrade") {
    const b = D.buildings[r.building];
    check(`升级目标建筑存在：${r.id}`, !!b, r.building || "(none)");
    if (b) check(`升级等级合法：${r.id}`, r.level >= 2 && r.level <= b.maxLevel, `${r.level}/${b.maxLevel}`);
  }
  if (r.target === "tool") {
    check(`工具配方引用现有工具：${r.id}`, !!D.tools[r.toolId], r.toolId || "(none)");
  }
  if (r.target === "perk") {
    check(`装备配方引用可用被动：${r.id}`, r.perk === "tent" || r.perk === "pelt", r.perk || "(none)");
  }
  if (!iconExists(r.icon)) recipeIconMissing.push(r.id);
}
console.log(`INFO  配方 ${D.recipes.length} 个，配方分组：${[...recipeGroups].join(" / ")}`);
check("配方图标文件完整", recipeIconMissing.length === 0, recipeIconMissing.join(","));

for (const [id, b] of Object.entries(D.buildings)) {
  const base = D.recipes.find(r =>
    (r.target === id && !r.building) ||
    (r.target === "building" && r.building === id && (r.level || 1) === 1)
  );
  check(`设施 ${id} 有 Lv1 基础配方`, !!base, id);
  for (let level = 2; level <= b.maxLevel; level++) {
    const up = D.recipes.find(r => r.target === "upgrade" && r.building === id && r.level === level);
    check(`设施 ${id} 有 Lv${level} 升级配方`, !!up, id);
  }
  for (let level = 0; level <= b.maxLevel; level++) {
    check(`设施 ${id} 定义 Lv${level} 数据`, !!b.levels[level], `${id}.${level}`);
  }
}
for (const r of D.recipes.filter(r => r.target === "upgrade")) {
  const b = D.buildings[r.building];
  check(`升级配方不引用越界设施：${r.id}`, !!b && r.level <= b.maxLevel, `${r.building} Lv${r.level}`);
}

// 所有配方在满足前置条件的情况下是否能真正制作成功
for (const r of D.recipes) {
  const s = cleanState(r.origin || "soldier");
  s.day = Math.max(s.day, r.minDay || 1);
  if (r.requiresTech) {
    if (!s.tech) s.tech = {};
    s.tech[r.requiresTech] = true;
  }
  if (r.requiresBuildings) {
    for (const [id, level] of Object.entries(r.requiresBuildings)) setBuildingLevelForTest(s, id, level);
  }
  if (r.target === "upgrade") setBuildingLevelForTest(s, r.building, r.level - 1);
  if (r.target === "tool") s.tools = {};
  if (r.target === "perk") s.tent = s.pelt = false;
  const row = R.getRecipes(s).find(x => x.id === r.id);
  check(`配方满足条件时可出现：${r.id}`, !!row && row.available, row ? row.reason : "not found");
  if (!row || !row.available) continue;
  const beforeAp = s.ap;
  const beforeApBonus = R.getApBonus(s);
  const res = R.doAction(s, "craft", { recipeId: r.id });
  check(`配方可制作成功：${r.id}`, !!res && res.ok, res && (res.title || res.text || "failed"));
  if (res && res.ok) {
    check(`配方制作后目标生效：${r.id}`, recipeTargetReached(s, r));
    const apBonusGain = R.getApBonus(s) - beforeApBonus;
    check(`配方 AP 变化正确（消耗 1 AP，居所升级补发对应差额）：${r.id}`, s.ap === beforeAp - 1 + apBonusGain, `${beforeAp}->${s.ap}, apBonusGain=${apBonusGain}`);
    const after = R.getRecipes(s).find(x => x.id === r.id);
    check(`一次性/升级配方制作后不再可用：${r.id}`, !!after && !after.available, after ? after.reason : "not found");
  }
}
checkGroup("所有配方可到达且可执行", () => {});

// ------------------------------------------------------------------
// 2. 工具、装备、转盘与生存保障闭环
// ------------------------------------------------------------------
const fireToolSet = new Set(D.firePool);
const fireDefSet = new Set(Object.keys(D.fireTools));
const survivalPoolSet = new Set(D.survivalPool);
const survivalDefSet = new Set(Object.keys(D.survivalTools));
const toolRecipeIds = new Set(D.recipes.filter(r => r.target === "tool").map(r => r.toolId));
for (const id of Object.keys(D.tools)) {
  check(`工具 ${id} 有获取入口（配方或采集池）`,
    toolRecipeIds.has(id) || D.foragePool.includes(id) || survivalPoolSet.has(id),
    id);
  check(`工具 ${id} 图标存在`, iconExists(D.tools[id].icon), D.tools[id].icon);
}
check("火种池与火种定义一一对应", fireToolSet.size === fireDefSet.size && [...fireToolSet].every(id => fireDefSet.has(id)),
  `${[...fireToolSet].join(",")} / ${[...fireDefSet].join(",")}`);
for (const id of fireToolSet) check(`火种 ${id} 图标存在`, iconExists(D.fireTools[id].icon), D.fireTools[id].icon);
check("生存保障池与定义一一对应", survivalPoolSet.size === survivalDefSet.size && [...survivalPoolSet].every(id => survivalDefSet.has(id)),
  `${[...survivalPoolSet].join(",")} / ${[...survivalDefSet].join(",")}`);
for (const [id, t] of Object.entries(D.survivalTools)) {
  check(`生存保障 ${id} 图标存在`, iconExists(t.icon), t.icon);
  const grant = t.grant || {};
  if (grant.perk) check(`生存保障 ${id} 被动有效`, grant.perk === "tent" || grant.perk === "pelt", grant.perk);
  for (const key of Object.keys(grant.res || {})) check(`生存保障 ${id} 资源有效`, resourceKeys.has(key), key);
}
const allEquipState = stateWithAllEquipment();
const equips = R.getRouletteEquips(allEquipState);
const equipKeys = equips.map(e => `${e.equipType}:${e.id}`);
const salvageKeys = Object.keys(D.roulette.equipSalvage);
check("转盘装备均可枚举", equips.length === D.firePool.length + Object.keys(D.tools).length + 2, `${equips.length}`);
check("转盘装备均有折算值", equipKeys.every(k => Number.isFinite(D.roulette.equipSalvage[k]) && D.roulette.equipSalvage[k] > 0),
  equipKeys.filter(k => !D.roulette.equipSalvage[k]).join(","));
check("转盘折算表无悬空项", salvageKeys.every(k => equipKeys.includes(k)), salvageKeys.filter(k => !equipKeys.includes(k)).join(","));
check("转盘转化池均引用有效资源", D.roulette.convertPool.every(k => resourceKeys.has(k)), D.roulette.convertPool.join(","));
checkGroup("工具、装备、转盘与生存保障入口/去向", () => {});

// ------------------------------------------------------------------
// 3. 地点、行动、热点与资产闭环
// ------------------------------------------------------------------
const locationIds = new Set(D.locations.map(l => l.id));
const locationActionIds = new Set(D.locations.flatMap(l => l.actions));
const actionIds = new Set(Object.keys(D.actions));
for (const loc of D.locations) {
  check(`地点 ${loc.id} 场景资源存在`, assetExists(loc.scene), loc.scene);
  if (loc.unlockTech) check(`地点 ${loc.id} 解锁科技存在：${loc.unlockTech}`, !!D.tech[loc.unlockTech], loc.unlockTech);
  for (const actionId of loc.actions) check(`地点 ${loc.id} 行动存在：${actionId}`, actionIds.has(actionId), actionId);
  for (const h of loc.hotspots || []) {
    if (h.type === "action") check(`热点 ${h.id} 行动存在`, actionIds.has(h.action), h.action);
    if (h.type === "location") check(`热点 ${h.id} 目标地点存在`, locationIds.has(h.target), h.target);
    if (h.icon) check(`热点 ${h.id} 图标存在`, iconExists(h.icon), h.icon);
  }
}
for (const id of actionIds) {
  check(`行动 ${id} 被地点使用`, locationActionIds.has(id), id);
  check(`行动 ${id} 有图标`, iconExists(D.actions[id].icon), D.actions[id].icon);
  if (D.actions[id].requiresTool) check(`行动 ${id} 所需工具存在`, !!D.tools[D.actions[id].requiresTool], D.actions[id].requiresTool);
  check(`行动 ${id} 有规则处理器`, RULES_SOURCE.includes(`case "${id}":`) || RULES_SOURCE.includes(`case '${id}':`), id);
}
for (const id of locationActionIds) check(`地点行动引用现有行动：${id}`, actionIds.has(id), id);
checkGroup("地点、行动、热点与规则处理器", () => {});

// ------------------------------------------------------------------
// 3b. 科技树、项目、屿民与新食物闭环（P2）
// ------------------------------------------------------------------
const techIds = new Set(Object.keys(D.tech));
const techPublic = Object.values(D.tech).filter(t => !t.origin);
const techOrigin = Object.values(D.tech).filter(t => t.origin);
check("科技总数 32 = 24 公共 + 8 出身", techIds.size === 32 && techPublic.length === 24 && techOrigin.length === 8,
  `${techIds.size}/${techPublic.length}/${techOrigin.length}`);
const originIds = new Set(D.origins.map(o => o.id));
const nativeFlagKeys = new Set(["contact", "trade", "taught", "commune", "conflict", "reconciled", "alliance"]);
for (const [id, t] of Object.entries(D.tech)) {
  check(`科技 ${id} ID 一致`, t.id === id, t.id);
  check(`科技 ${id} 有名称/分支/效果`, !!t.name && !!t.branch && !!t.effect, t.name);
  check(`科技 ${id} AP 与成本有效`, Number.isFinite(t.ap) && t.ap > 0
    && Object.entries(t.cost || {}).every(([k, n]) => resourceKeys.has(k) && Number.isFinite(n) && n > 0),
    Object.keys(t.cost || {}).join(","));
  if (t.origin) check(`科技 ${id} 出身有效`, originIds.has(t.origin), t.origin);
  for (const req of [].concat(t.requiresTech || [])) check(`科技 ${id} 前置科技存在：${req}`, techIds.has(req), req);
  for (const c of [].concat(t.requiresClues || [])) check(`科技 ${id} 前置线索存在：${c}`, !!D.clues[c], c);
  for (const b of Object.keys(t.requiresBuildings || {})) check(`科技 ${id} 前置建筑存在：${b}`, !!D.buildings[b], b);
  for (const l of [].concat(t.requiresLocations || [])) check(`科技 ${id} 前置地点存在：${l}`, locationIds.has(l), l);
  for (const f of Object.keys(t.requiresNativeFlags || {})) check(`科技 ${id} 屿民旗标有效：${f}`, nativeFlagKeys.has(f), f);
  for (const f of Object.keys(t.requiresFlags || {})) check(`科技 ${id} 旗标有效：${f}`, typeof f === "string", f);
  for (const k of Object.keys(t.requiresCounter || {})) check(`科技 ${id} 计数器有效：${k}`, ["manualFishing"].includes(k), k);
}
const originTechCounts = {};
for (const t of techOrigin) originTechCounts[t.origin] = (originTechCounts[t.origin] || 0) + 1;
for (const origin of D.origins) check(`出身 ${origin.id} 有且仅有 1 个专属科技`, originTechCounts[origin.id] === 1, originTechCounts[origin.id] || 0);
check("石匠采石加成 +1", (D.origins.find(o => o.id === "stonecutter") || {}).stoneBonus === 1);
check("探险家剥藤加成 +1", (D.origins.find(o => o.id === "explorer") || {}).fiberBonus === 1);
const techCycle = (() => {
  const visiting = new Set(), done = new Set();
  const visit = (id) => {
    if (done.has(id)) return false;
    if (visiting.has(id)) return true;
    visiting.add(id);
    for (const req of [].concat(D.tech[id].requiresTech || [])) if (D.tech[req] && visit(req)) return true;
    visiting.delete(id); done.add(id); return false;
  };
  return Object.keys(D.tech).some(id => visit(id));
})();
check("科技前置依赖无环", !techCycle);
for (const origin of D.origins) {
  const s = cleanState(origin.id);
  s.tech = {};
  const rows = R.getTechRows(s);
  check(`出身 ${origin.id} 的科技面板显示 24 公共 + 1 专属`, rows.length === 25 && rows.filter(t => t.origin).length === 1,
    `${rows.length}/${rows.filter(t => t.origin).length}`);
}
const projectDefs = Object.values(D.projects);
check("项目数量为 5", projectDefs.length === 5, projectDefs.length);
const projectStageIds = new Set();
for (const [id, p] of Object.entries(D.projects)) {
  check(`项目 ${id} ID 一致`, p.id === id, p.id);
  check(`项目 ${id} 有名称/线路/阶段`, !!p.name && !!p.line && Array.isArray(p.stages) && p.stages.length >= 4, p.name);
  for (const stage of p.stages) {
    check(`项目 ${id} 阶段 ID 唯一：${stage.id}`, !projectStageIds.has(stage.id), stage.id);
    projectStageIds.add(stage.id);
    check(`项目 ${id}/${stage.id} 名称与 AP 有效`, !!stage.name && Number.isFinite(stage.ap) && stage.ap > 0, stage.name);
    check(`项目 ${id}/${stage.id} 成本有效`,
      Object.entries(stage.cost || {}).every(([k, n]) => resourceKeys.has(k) && Number.isFinite(n) && n > 0),
      Object.keys(stage.cost || {}).join(","));
    const req = stage.requires || {};
    for (const t of [].concat(req.requiresTech || [])) check(`项目 ${id}/${stage.id} 前置科技存在：${t}`, techIds.has(t), t);
    for (const l of [].concat(req.requiresLocations || [])) check(`项目 ${id}/${stage.id} 前置地点存在：${l}`, locationIds.has(l), l);
    for (const b of Object.keys(req.requiresBuildings || {})) check(`项目 ${id}/${stage.id} 前置建筑存在：${b}`, !!D.buildings[b], b);
    for (const f of Object.keys(req.requiresNativeFlags || {})) check(`项目 ${id}/${stage.id} 屿民旗标有效：${f}`, nativeFlagKeys.has(f), f);
    for (const k of Object.keys(req.requiresCounter || {})) check(`项目 ${id}/${stage.id} 计数器有效：${k}`, ["manualFishing"].includes(k), k);
    if (stage.event) check(`项目 ${id}/${stage.id} 事件存在：${stage.event}`, !!D.storyEvents[stage.event], stage.event);
  }
  const last = p.stages[p.stages.length - 1];
  check(`项目 ${id} 最终阶段有事件钩子`, !!last.event, last.event || "");
}
const nativeNpcs = Object.values((D.native && D.native.npcs) || {});
check("屿民 NPC 数量为 4", nativeNpcs.length === 4, nativeNpcs.length);
for (const npc of nativeNpcs) {
  check(`屿民 ${npc.id} 有名称/职责/描述`, !!npc.name && !!npc.role && !!npc.desc, npc.name);
  check(`屿民 ${npc.id} 图标存在`, iconExists(npc.icon), npc.icon);
  check(`屿民 ${npc.id} 可传授知识`, !!npc.teaches && !!npc.teaches.id && !!D.clues[npc.teaches.id], npc.teaches && npc.teaches.id);
  for (const offer of npc.offers || []) {
    check(`屿民 ${npc.id} 交易 ${offer.id} 成本/收益有效`,
      Object.entries(offer.cost || {}).every(([k, n]) => resourceKeys.has(k) && n > 0)
      && Object.entries(offer.gain || {}).every(([k, n]) => resourceKeys.has(k) && n > 0),
      Object.keys(offer.cost || {}).join(","));
    check(`屿民 ${npc.id} 交易 ${offer.id} 次数有效`, Number.isFinite(offer.limit) && offer.limit > 0, offer.limit);
  }
}
check("屿民和解成本有效", Object.entries((D.native && D.native.reconcile && D.native.reconcile.cost) || {})
  .every(([k, n]) => resourceKeys.has(k) && n > 0));
for (const kind of ["tuber", "seaweed", "shellfish"]) {
  const def = D.foods[kind];
  check(`新食物 ${kind} 有营养与图标`, !!def && [def.heal, def.protein, def.fat].every(Number.isFinite) && iconExists(kind), kind);
  check(`新食物 ${kind} 有保质期`, D.foods.shelfLife[kind] !== undefined, kind);
  const preview = R.getMealPreview(cleanState("soldier"), { kind, label: kind, grade: "-", preserve: kind === "shellfish" ? "raw" : "fresh", count: 1, shelfLife: D.foods.shelfLife[kind] });
  check(`新食物 ${kind} 可被餐食系统读取`, !!preview && [preview.heal, preview.protein, preview.fat].every(Number.isFinite), kind);
}
checkGroup("科技、项目、屿民与新食物闭环", () => {});

// ------------------------------------------------------------------
// 4. 事件、鱼、兽与食物数据闭环
// ------------------------------------------------------------------
for (const [key, ev] of Object.entries(D.events)) {
  check(`事件 ${key} ID 一致`, ev.id === key, ev.id);
  check(`事件 ${key} 有标题/文本/选项`, !!ev.title && !!ev.text && Array.isArray(ev.choices) && ev.choices.length > 0);
  check(`事件 ${key} 图片存在`, assetExists(ev.image), ev.image);
  const choiceIds = new Set();
  for (const c of ev.choices || []) {
    check(`事件 ${key} 选项 ID 唯一：${c.id}`, !choiceIds.has(c.id), c.id);
    choiceIds.add(c.id);
    check(`事件 ${key} 选项 ${c.id} 有标题`, !!c.title, c.id);
    check(`事件 ${key} 选项 ${c.id} 不含裸 HTML`, ![c.title, c.desc, c.risk, c.preview].some(x => typeof x === "string" && /<[^>]+>/.test(x)), c.id);
  }
}
for (const [key, ev] of Object.entries(D.storyEvents || {})) {
  check(`故事事件 ${key} ID 一致`, ev.id === key, ev.id);
  check(`故事事件 ${key} 有标题/文本/选项`, !!ev.title && !!ev.text && Array.isArray(ev.choices) && ev.choices.length > 0);
  check(`故事事件 ${key} 图片存在`, assetExists(ev.image), ev.image);
  if (ev.locations) {
    check(`故事事件 ${key} 地点有效`, ev.locations.every(id => locationIds.has(id)), ev.locations.join(","));
  }
  const choiceIds = new Set();
  for (const c of ev.choices || []) {
    check(`故事事件 ${key} 选项 ID 唯一：${c.id}`, !choiceIds.has(c.id), c.id);
    choiceIds.add(c.id);
    check(`故事事件 ${key} 选项 ${c.id} 有标题`, !!c.title, c.id);
    check(`故事事件 ${key} 选项 ${c.id} 不含裸 HTML`, ![c.title, c.desc, c.risk, c.preview].some(x => typeof x === "string" && /<[^>]+>/.test(x)), c.id);
    const effects = c.effects || {};
    for (const resKey of Object.keys(effects.res || {})) {
      check(`故事事件 ${key} 效果资源有效：${resKey}`, resourceKeys.has(resKey), resKey);
    }
    for (const clueKey of effects.clues || []) {
      check(`故事事件 ${key} 效果线索有效：${clueKey}`, !!(D.clues && D.clues[clueKey]), clueKey);
    }
    for (const flagKey of Object.keys(effects.nativeFlags || {})) {
      check(`故事事件 ${key} 屿民旗标有效：${flagKey}`, nativeFlagKeys.has(flagKey), flagKey);
    }
    if (effects.nativeRelation !== undefined) check(`故事事件 ${key} 屿民关系效果有效`, Number.isFinite(effects.nativeRelation));
    for (const techKey of [].concat(effects.tech || [])) {
      check(`故事事件 ${key} 效果科技有效：${techKey}`, !!D.tech[techKey], techKey);
    }
    const s = cleanState("soldier");
    s.pendingEvent = key;
    s.flags = { wreckDone: true, guideSeen: true, eventHistory: [] };
    const res = R.resolveEvent(s, c.id);
    check(`故事事件 ${key}/${c.id} 可结算`, !!res && res.ok, res && (res.text || res.title || "failed"));
    check(`故事事件 ${key}/${c.id} 结算后关闭事件`, !s.pendingEvent);
  }
}
const fullEvents = Object.values(D.fullEvents || {});
check("完整版事件节点总数 172", fullEvents.length === 172, fullEvents.length);
const fullGroups = { daily: 0, weather: 0, main: 0, night: 0, native: 0, origin: 0, rescue: 0, collection: 0 };
for (const ev of fullEvents) fullGroups[ev.pool] = (fullGroups[ev.pool] || 0) + 1;
check("完整版事件池计数 36/16/20/10/18/32/20/20", JSON.stringify(fullGroups) === JSON.stringify({ daily: 36, weather: 16, main: 20, night: 10, native: 18, origin: 32, rescue: 20, collection: 20 }), JSON.stringify(fullGroups));
check("完整版事件旧原型别名 10 个", fullEvents.filter(e => e.legacyAlias).length === 10, fullEvents.filter(e => e.legacyAlias).length);
for (const ev of fullEvents) {
  check(`完整版事件 ${ev.id} 标记 fullEvent`, ev.fullEvent === true);
  for (const s of [].concat(ev.requires.season || [])) {
    check(`完整版事件 ${ev.id} 季节条件有效：${s}`, !!D.seasons[s], s);
  }
  for (const w of [].concat(ev.requires.requiresWeather || [])) {
    check(`完整版事件 ${ev.id} 天气条件有效：${w}`, !!D.weather[w], w);
  }
  for (const key of Object.keys(ev.requires.requiresCounter || {})) {
    check(`完整版事件 ${ev.id} 计数器有效：${key}`, ["manualFishing", "manualHunting", "searches", "cooking", "crafts", "fireLights"].includes(key), key);
  }
  if (ev.requires.origin) check(`完整版事件 ${ev.id} 出身条件有效`, R.getOrigin({ originId: ev.requires.origin }).id === ev.requires.origin);
}
for (const [key, ev] of Object.entries(D.events)) {
  for (const c of ev.choices) {
    const s = eventState();
    s.pendingEvent = key;
    const res = R.resolveEvent(s, c.id);
    check(`事件选项可结算：${key}/${c.id}`, !!res && res.ok, res && (res.title || res.text || "failed"));
    check(`事件选项结算后事件已关闭：${key}/${c.id}`, !s.pendingEvent);
  }
}
const speciesWeightsOk = D.foods.fishSpecies.every(s => Number.isFinite(s.weight) && s.weight > 0);
const gradeWeightsOk = Object.values(D.foods.fishGrades).every(g => Number.isFinite(g.weight) && g.weight > 0);
check("鱼种权重有效", speciesWeightsOk);
check("鱼品质权重有效", gradeWeightsOk);
for (const sp of D.foods.fishSpecies) {
  for (const grade of Object.keys(D.foods.fishGrades)) {
    const v = R.getFishValues(sp.id, grade);
    check(`鱼 ${sp.id}/${grade} 营养数据有效`, [v.heal, v.protein, v.fat, v.stress].every(Number.isFinite),
      JSON.stringify(v));
  }
}
for (const b of D.beasts) {
  check(`野兽 ${b.id} 威胁档有效`, Object.prototype.hasOwnProperty.call(D.threatDamage, b.threat), b.threat);
  check(`野兽 ${b.id} 肉/皮品质有效`, !!D.foods.meatGrades[b.meatGrade] && !!D.foods.meatGrades[b.hideGrade], `${b.meatGrade}/${b.hideGrade}`);
  check(`野兽 ${b.id} 图标存在`, iconExists(b.icon), b.icon);
  check(`野兽 ${b.id} 可被 getBeast 解析`, !!R.getBeast(b.id), b.id);
}
for (const id of Object.keys(D.resources)) {
  check(`资源 ${id} 图标存在`, iconExists(D.resources[id].icon), D.resources[id].icon);
}
check("资源顺序覆盖全部资源", D.resourceOrder.length === Object.keys(D.resources).length && D.resourceOrder.every(k => resourceKeys.has(k)),
  `${D.resourceOrder.length}/${Object.keys(D.resources).length}`);
checkGroup("事件、鱼、兽与资源数据", () => {});

// ------------------------------------------------------------------
// 输出
// ------------------------------------------------------------------
const report = {
  generatedAt: new Date().toISOString(),
  passed,
  failed: failures.length,
  summary: {
    recipes: D.recipes.length,
    buildings: Object.keys(D.buildings).length,
    locations: D.locations.length,
    actions: Object.keys(D.actions).length,
    events: Object.keys(D.events).length,
    storyEvents: Object.keys(D.storyEvents || {}).length,
    fishSpecies: D.foods.fishSpecies.length,
    fishGrades: Object.keys(D.foods.fishGrades).length,
    beasts: D.beasts.length,
    rouletteEquipItems: equips.length,
    recipeGroups: [...recipeGroups]
  },
  checks,
  failures
};
fs.mkdirSync(path.dirname(REPORT), { recursive: true });
fs.writeFileSync(REPORT, JSON.stringify(report, null, 2));
console.log(`\n${passed} checks passed, ${failures.length} failed. Report: ${REPORT}`);
process.exit(failures.length ? 1 : 0);
