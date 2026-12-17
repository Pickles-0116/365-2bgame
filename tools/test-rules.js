#!/usr/bin/env node
/* 规则层关键路径单测（不依赖浏览器）。用法：node tools/test-rules.js */
const assert = require("node:assert/strict");
const D = require("../src/js/data.js");
const R = require("../src/js/rules.js");

let passed = 0;
const failures = [];
function test(name, fn) {
  try { fn(); passed++; console.log("PASS ", name); }
  catch (err) { failures.push({ name, error: err.message }); console.log("FAIL ", name, "::", err.message); }
}
function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
function findSeedFor(originId) {
  for (let seed = 1; seed < 800; seed++) {
    const s = R.createNewGame(seed);
    if (s.originId === originId) return seed;
  }
  throw new Error("no seed for origin " + originId);
}
function cleanState(originId = "soldier") {
  const s = R.createNewGame(findSeedFor(originId));
  s.day = 1; s.ap = 3; s.location = "camp"; s.over = null; s.pendingEvent = null;
  s.goalDay = 14; s.landingSeason = "spring"; s.weather = "clear"; s.weatherForecast = null;
  s.season = "spring";
  s.fire = false; s.shelter = 0; s.smokeRack = false; s.traps = 0; s.tent = false; s.pelt = false;
  s.warehouse = false; s.fireStarter = false; s.rainCollector = false;
  s.buildingLevels = {
    warehouse: 0, smokeRack: 0, rainCollector: 0, fireStarter: 0, autoNet: 0, garden: 0, autoCook: 0, researchBench: 0,
    autoFiber: 0, autoStone: 0,
    waterChannel: 0, herbGarden: 0, nightBell: 0,
    observationPost: 0, hunterShed: 0, pharmacy: 0, tideNet: 0, stoneWorkshop: 0, nursery: 0, surveyStation: 0, smokehouse: 0
  };
  s.res = { wood: 0, stone: 0, fiber: 0, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0, scrap: 0, seed: 0, clay: 0, whaleBone: 0, ammo: 0 };
  s.tech = {}; s.clues = {};
  s.projects = Object.fromEntries(Object.keys(D.projects).map(id => [id, 0]));
  s.nativeRelation = 0;
  s.nativeFlags = { contact: false, trade: false, taught: false, commune: false, conflict: false, reconciled: false, alliance: false };
  s.nativeNpc = Object.fromEntries(Object.keys(D.native.npcs).map(id => [id, { trades: {}, taught: false }]));
  s.counters = { manualFishing: 0, manualHunting: 0, searches: 0, cooking: 0, crafts: 0, fireLights: 0 };
  s.damagedBuildings = {};
  s.foods = []; s.nextFoodId = 1;
  s.hp = 100; s.maxHp = 100; s.stress = 0; s.protein = 50; s.fat = 50;
  s.status = { sickness: null, injury: null };
  s.huntOffers = [];
  s.flags = { wreckDone: true, guideSeen: true, eventHistory: [] };
  s.stats = { actions: 0, fruits: 0, herbs: 0, wood: 0, fish: 0, huntsWon: 0, huntsFailed: 0, meat: 0, hides: 0, meals: 0, smoked: 0, builds: 0, toolsCrafted: 0, fireLights: 0, waterBoiled: 0, nightRaids: 0, raidsWon: 0, trapsCaught: 0, events: 0 };
  s.journal = [];
  s.abilities = { plant: 0.5, meat: 0.5, purify: 0.5, fire: 0.5, defense: 0.5, building: 0.5, crafting: 0.5 };
  s.abilityCaps = { plant: 0.65, meat: 0.65, purify: 0.65, fire: 0.65, defense: 0.65, building: 0.65, crafting: 0.65 };
  s.tools = {}; s.fireTools = { flint: { uses: null } };
  s.food = undefined;
  return s;
}
function addFruit(s, count, acquiredDay = s.day) {
  const stack = { id: s.nextFoodId++, kind: "fruit", label: "野果", grade: "-", preserve: "fresh", count, acquiredDay, shelfLife: 4 };
  s.foods.push(stack);
  return stack;
}
function addPreserved(s, kind = "ration", count = 1, day = s.day) {
  const def = D.foods[kind] || D.foods.ration;
  const stack = {
    id: s.nextFoodId++, kind, label: def.label, grade: "-", preserve: "canned",
    count, acquiredDay: day, shelfLife: D.foods.shelfLife[kind] || 60
  };
  s.foods.push(stack);
  return stack;
}
function addRawMeat(s, count = 1, day = s.day, grade = "A", label = "鹿肉") {
  // 通过公开规则做出来的最好方式：直接构造与 addFoodStack 相同的字段；id 由 nextFoodId 管理。
  const stack = { id: s.nextFoodId++, kind: "meat", label, grade, preserve: "raw", count, acquiredDay: day, shelfLife: 2 };
  s.foods.push(stack);
  return stack;
}
function findQuiet(st, fn, forbiddenTitles = ["海浪送来的物资", "春寒侵体", "野兽夜袭"]) {
  for (let rng = 1; rng < 5000; rng++) {
    const s = clone(st);
    s.rngState = rng;
    const res = fn(s);
    if (res.ok && res.steps && !res.steps.some(step => forbiddenTitles.includes(step.title))) return { s, res };
  }
  throw new Error("no quiet RNG state found");
}
function findRngState(st, fn, predicate) {
  for (let rng = 1; rng < 3000; rng++) {
    const s = clone(st);
    s.rngState = rng;
    const res = fn(s);
    if (res && res.ok && predicate(s, res)) return { s, res };
  }
  throw new Error("no matching RNG state found");
}
function makeT1State(originId = "soldier") {
  const s = cleanState(originId);
  s.buildingLevels.rainCollector = 2; s.rainCollector = true;
  s.buildingLevels.autoNet = 1;
  s.buildingLevels.garden = 1;
  s.buildingLevels.smokeRack = 2; s.smokeRack = true;
  s.buildingLevels.autoCook = 1;
  s.buildingLevels.fireStarter = 2; s.fireStarter = true;
  s.buildingLevels.warehouse = 2; s.warehouse = true;
  s.fire = true;
  return s;
}
function richState(originId = "soldier") {
  const s = cleanState(originId);
  s.day = 2; s.ap = 80; s.hp = s.maxHp; s.stress = 0;
  for (const key of Object.keys(D.resources)) s.res[key] = 200;
  for (const key of Object.keys(D.abilities)) { s.abilities[key] = 1; s.abilityCaps[key] = 1; }
  s.tech = {};
  for (const [id, t] of Object.entries(D.tech)) {
    if (t.origin && t.origin !== originId) continue;
    s.tech[id] = true;
  }
  for (const key of Object.keys(D.clues)) s.clues[key] = true;
  for (const [id, b] of Object.entries(D.buildings)) {
    if (id === "shelter") continue;
    s.buildingLevels[id] = b.maxLevel;
  }
  s.shelter = 3; s.fire = true; s.fireStarter = true; s.rainCollector = true; s.smokeRack = true; s.warehouse = true;
  s.nativeRelation = 60;
  s.nativeFlags = { contact: true, trade: true, taught: true, commune: true, conflict: false, reconciled: true, alliance: true };
  s.counters = { manualFishing: 1000 };
  s.status = { sickness: null, injury: null };
  s.flags = { wreckDone: true, guideSeen: true, eventHistory: [] };
  return s;
}
function stageState(originId = "soldier", setup) {
  const s = cleanState(originId);
  s.day = 25; s.goalDay = 60; s.phase = "automation";
  s.stage = { index: 1, startDay: 25, days: 10, dailyAp: 3, totalAp: 30, spentAp: 30, goalReached: false };
  s.ap = 0; s.fire = true; s.hp = s.maxHp; s.stress = 0;
  s.buildingLevels.warehouse = 2; s.warehouse = true;
  if (setup) setup(s);
  return s;
}

// ------------------------------------------------------------------
test("同一随机种子生成完全相同的开局", () => {
  assert.equal(JSON.stringify(R.createNewGame(12345)), JSON.stringify(R.createNewGame(12345)));
});
test("新局包含目标日与阶段字段，测试入口可指定 goalDay", () => {
  const s = R.createNewGame(12345);
  assert.equal(s.goalDay, D.meta.runDays);
  assert.equal(s.phase, "startup");
  assert.equal(s.stage, null);
  assert.deepEqual(s.tech, {});
  assert.deepEqual(s.clues, {});
  const dev = R.createNewGame(12345, { goalDay: 30 });
  assert.equal(dev.goalDay, 30);
  assert.equal(dev.phase, "startup");
});
test("开局补给：随机罐头/口粮 + 野果；野果不提供蛋白质和脂肪", () => {
  const s = R.createNewGame(12345);
  assert.equal(s.foods.length, 2);
  const preserved = s.foods.find(f => D.meta.startingPreservedPool.includes(f.kind));
  const fruit = s.foods.find(f => f.kind === "fruit");
  assert.ok(preserved, "开局必须有罐头或口粮");
  assert.ok(D.foods[preserved.kind].protein > 0 && D.foods[preserved.kind].fat > 0);
  assert.equal(fruit.count, 2);
  assert.equal(D.foods.fruit.protein, 0);
  assert.equal(D.foods.fruit.fat, 0);
  const fruitPreview = R.getMealPreview(s, fruit);
  assert.equal(fruitPreview.protein, 0);
  assert.equal(fruitPreview.fat, 0);
  const canPreview = R.getMealPreview(s, preserved);
  assert.ok(canPreview.protein > 0 && canPreview.fat > 0);
  assert.equal(canPreview.rawRisk, 0);
  assert.equal(canPreview.methodLabel, "直接食用");
});
test("v1 存档迁移：补齐新字段并锁定旧 14 天目标", () => {
  const v2 = R.createNewGame(12345);
  const old = clone(v2);
  old.version = 1;
  delete old.goalDay;
  delete old.phase;
  delete old.stage;
  delete old.tech;
  delete old.clues;
  old.day = 9;
  old.season = "autumn";
  const migrated = R.migrateSave(old);
  assert.equal(migrated.version, D.meta.saveVersion);
  assert.equal(migrated.goalDay, 14);
  assert.equal(migrated.phase, "startup");
  assert.equal(migrated.stage, null);
  assert.deepEqual(migrated.tech, {});
  assert.deepEqual(migrated.clues, {});
  assert.equal(migrated.day, 9);
  assert.equal(migrated.season, "autumn");
  assert.equal(migrated.res.scrap, 0);
  assert.equal(migrated.res.seed, 0);
  assert.equal(migrated.res.clay, 0);
  assert.equal(migrated.buildingLevels.autoNet, 0);
  assert.equal(migrated.buildingLevels.researchBench, 0);
  assert.equal(R.migrateSave({ ...old, version: 999 }), null);
  assert.equal(R.migrateSave(null), null);
});
test("v2 存档迁移到 v3：补齐项目、屿民、计数、受损设施与扩展资源", () => {
  const base = R.createNewGame(12345);
  const old = clone(base);
  old.version = 2; old.goalDay = 30; old.day = 17;
  delete old.projects; delete old.nativeRelation; delete old.nativeFlags; delete old.nativeNpc;
  delete old.counters; delete old.damagedBuildings;
  delete old.res.whaleBone; delete old.res.ammo;
  delete old.buildingLevels.observationPost; delete old.buildingLevels.surveyStation;
  const migrated = R.migrateSave(old);
  assert.equal(migrated.version, D.meta.saveVersion);
  assert.equal(migrated.goalDay, 30);
  assert.equal(migrated.day, 17);
  assert.equal(migrated.projects.tideBeacon, 0);
  assert.equal(migrated.nativeRelation, 0);
  assert.equal(migrated.nativeFlags.contact, false);
  assert.equal(migrated.nativeNpc.lanpo.trades && Object.keys(migrated.nativeNpc.lanpo.trades).length, 0);
  assert.equal(migrated.counters.manualFishing, 0);
  assert.deepEqual(migrated.damagedBuildings, {});
  assert.equal(migrated.res.whaleBone, 0);
  assert.equal(migrated.res.ammo, 0);
  assert.equal(migrated.buildingLevels.observationPost, 0);
  assert.equal(migrated.buildingLevels.surveyStation, 0);
});
test("三池工具各抽 1 件且属于对应池", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const s = R.createNewGame(seed);
    assert.ok(D.firePool.includes(s.fireToolId));
    assert.ok(D.foragePool.includes(s.forageToolId));
    assert.ok(D.survivalPool.includes(s.survivalToolId));
    assert.ok(Object.keys(s.fireTools).length === 1);
  }
});
test("落地季：按种子在春/夏/秋中随机，并且同种子可复现", () => {
  const seasons = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const s = R.createNewGame(seed);
    assert.ok(D.seasonPool.includes(s.season));
    assert.equal(s.season, R.createNewGame(seed).season);
    assert.ok(R.getSeason(s).label.length > 0);
    seasons.add(s.season);
  }
  assert.equal(seasons.size, 3);
  assert.ok(R.createNewGame(12345).journal.some(line => String(line.text || line).includes("落地季")));
});
test("落地季效果：夏季/秋季的采摘更高，春季才有春寒侵体", () => {
  const spring = cleanState("hunter"); spring.abilities.plant = 0.5; spring.stress = 0;
  const summer = clone(spring); summer.season = "summer";
  const autumn = clone(spring); autumn.season = "autumn";
  assert.ok(Math.abs(R.getGatherChance(spring) - 0.72) < 1e-9);
  assert.ok(Math.abs(R.getGatherChance(summer) - 0.78) < 1e-9);
  assert.ok(Math.abs(R.getGatherChance(autumn) - 0.78) < 1e-9);
  assert.ok(R.getSeason(spring).sickChance > 0);
  assert.equal(R.getSeason(summer).sickChance, 0);
  assert.equal(R.getSeason(autumn).sickChance, 0);
  assert.ok(R.getSeason(autumn).herbChance > R.getSeason(summer).herbChance);
});
test("采摘成功率公式：C 档 72%，医生 84%", () => {
  const a = cleanState("hunter"); a.abilities.plant = 0.5; a.stress = 0;
  assert.ok(Math.abs(R.getGatherChance(a) - 0.72) < 1e-9);
  const b = cleanState("doctor"); b.stress = 0; // 医生草木 +1 档 = 0.70
  b.abilities.plant = 0.7;
  assert.ok(Math.abs(R.getGatherChance(b) - 0.84) < 1e-9);
});
test("压力 ≥70 时采摘判定 ×0.9", () => {
  const a = cleanState("hunter"); a.abilities.plant = 0.5; a.stress = 70;
  assert.ok(Math.abs(R.getGatherChance(a) - 0.72 * 0.9) < 1e-9);
});
test("狩猎胜率 = 50% + 武力档 − 威胁档 + 武器加成（退役军人 + 石矛 vs 鹿 = 75%）", () => {
  const s = cleanState("soldier"); s.tools = { spear: true };
  assert.ok(Math.abs(R.getHuntChance(s, "deer") - 0.75) < 1e-9);
});
test("多件狩猎武器加成叠加；猎枪需要弹药才计入", () => {
  const s = cleanState("soldier");
  s.tools = { spear: true, bow: true, knife: true };
  let info = R.getHuntWeaponInfo(s);
  assert.ok(Math.abs(info.bonus - 0.25) < 1e-9);
  assert.equal(info.parts.length, 3);
  assert.ok(Math.abs(R.getHuntChance(s, "deer") - 0.90) < 1e-9);
  s.tools.rifle = true;
  info = R.getHuntWeaponInfo(s);
  assert.ok(Math.abs(info.bonus - 0.25) < 1e-9); // 没有弹药，猎枪不参与
  assert.equal(info.id, "spear");
  s.res.ammo = 1;
  info = R.getHuntWeaponInfo(s);
  assert.ok(Math.abs(info.bonus - 0.50) < 1e-9);
  assert.equal(info.id, "rifle");
  assert.equal(info.ammoCost, 1);
  const h = cleanState("hunter");
  h.tools = { spear: true, bow: true, knife: true }; h.tech["O-HUN"] = true;
  assert.ok(Math.abs(R.getHuntWeaponInfo(h).bonus - 0.30) < 1e-9);
});
test("生火成功率：打火石/火柴/打火机/钻木取火", () => {
  const s = cleanState();
  s.stress = 0; s.abilities.fire = 0.5;
  assert.ok(Math.abs(R.fireChance(s, "flint") - 0.70) < 1e-9);
  assert.ok(Math.abs(R.fireChance(s, "matches") - 0.85) < 1e-9);
  assert.equal(R.fireChance(s, "lighter"), 1);
  assert.ok(Math.abs(R.fireChance(s, "drill") - 0.25) < 1e-9);
  s.stress = 70;
  assert.ok(Math.abs(R.fireChance(s, "flint") - 0.63) < 1e-9);
  assert.ok(Math.abs(R.fireChance(s, "matches") - 0.765) < 1e-9);
  assert.equal(R.fireChance(s, "lighter"), 1);
});
test("建造失败：消耗 1 AP，材料不损失", () => {
  const s = cleanState("soldier"); s.tools = {}; s.res.wood = 3; s.abilities.building = 0; s.ap = 3;
  const res = R.doAction(s, "craft", { recipeId: "shelter" });
  assert.equal(res.ok, true); assert.equal(res.tone, "bad");
  assert.equal(s.ap, 2); assert.equal(s.shelter, 0); assert.equal(s.res.wood, 3);
});
test("建造成功：居所落成并扣除木材", () => {
  const s = cleanState("soldier"); s.res.wood = 3; s.abilities.building = 1;
  const res = R.doAction(s, "craft", { recipeId: "shelter" });
  assert.equal(res.ok, true); assert.equal(res.tone, "good"); assert.equal(s.shelter, 1); assert.equal(s.res.wood, 0);
});
test("拾浮木：营地稳定 +1 木材；医生初始 2 木材也能补到 3 并搭居所", () => {
  const s = cleanState("doctor"); s.res.wood = 2; s.ap = 3; s.abilities.building = 1;
  assert.equal(R.getActionInfo(s, "pickWood").enabled, true);
  const res = R.doAction(s, "pickWood");
  assert.equal(res.ok, true); assert.equal(s.ap, 2); assert.equal(s.res.wood, 3);
  const built = R.doAction(s, "craft", { recipeId: "shelter" });
  assert.equal(built.tone, "good"); assert.equal(s.shelter, 1); assert.equal(s.res.wood, 0);
});
test("新开局带未读新手引导标记，阅读后由界面写入存档", () => {
  const s = R.createNewGame(20261216);
  assert.equal(s.flags.guideSeen, false);
  s.flags.guideSeen = true;
  assert.equal(JSON.parse(JSON.stringify(s)).flags.guideSeen, true);
});
test("生火装置：搭建后提供必定成功的取火方式；练习靶与练习狩猎已移除", () => {
  const s = cleanState("soldier"); s.abilities.building = 1; s.ap = 3;
  s.res = { wood: 2, stone: 2, fiber: 1, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  assert.equal(R.getRecipes(s).some(r => r.id === "trainingPost"), false);
  assert.equal(D.actions.train, undefined);
  assert.equal(R.getRecipes(s).find(r => r.id === "fireStarter").available, true);
  const res = R.doAction(s, "craft", { recipeId: "fireStarter" });
  assert.equal(res.ok, true); assert.equal(s.fireStarter, true); assert.equal(s.fire, false);
  assert.equal(R.getRecipes(s).find(r => r.id === "fireStarter").available, false);
  const dev = R.getFireOptions(s).find(o => o.id === "fireStarter");
  assert.ok(dev && dev.usable && dev.chance === 1);
  s.ap = 3;
  const lit = R.doAction(s, "lightFire", { method: "fireStarter" });
  assert.equal(lit.ok, true); assert.equal(s.fire, true); assert.equal(s.stats.fireLights, 1);
  const doctor = cleanState("doctor"); doctor.tools = { spear: true };
  assert.ok(R.getHuntChance(doctor, "deer") < D.meta.huntGate);
});
test("营地升级：居所/仓库/集雨器/熏肉架/生火装置可按等级继续升级", () => {
  const s = cleanState("soldier"); s.ap = 20; s.abilities.building = 1; s.abilities.crafting = 1;
  s.res = { wood: 100, stone: 100, fiber: 100, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  const craft = id => {
    const res = R.doAction(s, "craft", { recipeId: id });
    assert.equal(res.ok, true, id + ": " + (res.text || res.title));
  };
  craft("shelter"); craft("shelter2"); craft("shelter3");
  assert.equal(s.shelter, 3);
  assert.equal(R.getShelterRaidDamage(s), 4);
  assert.equal(R.getBuildingLevelData(s, "shelter").sleepHeal, 2);
  assert.equal(R.getDailyAp(s), 5);
  craft("warehouse"); assert.equal(R.getInventoryCap(s), 48);
  craft("warehouse2"); assert.equal(R.getInventoryCap(s), 72);
  craft("rainCollector"); craft("rainCollector2");
  assert.equal(R.getBuildingLevelData(s, "rainCollector").waterPerNight, 2);
  craft("smokeRack"); craft("smokeRack2");
  assert.equal(R.getSmokedShelfLife(s), 9);
  craft("fireStarter"); craft("fireStarter2");
  assert.equal(R.getBuildingLevel(s, "fireStarter"), 2);
  assert.equal(R.getRecipes(s).find(r => r.id === "shelter2").available, false);
  assert.equal(R.getRecipes(s).find(r => r.id === "warehouse").available, false);
  assert.equal(D.recipes.filter(r => r.target === "upgrade").length, 6);
});
test("居所 Lv2/Lv3 提高每日行动点，升级当天立即补发行动点", () => {
  const s = cleanState("soldier"); s.shelter = 1; s.ap = 3; s.abilities.building = 1;
  s.res = { wood: 5, stone: 2, fiber: 2, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  assert.equal(R.getDailyAp(s), 3);
  const res = R.doAction(s, "craft", { recipeId: "shelter2" });
  assert.equal(res.ok, true); assert.equal(s.shelter, 2);
  assert.equal(s.ap, 3); // 3 − 1 AP 升级，再补发 +1
  assert.equal(R.getDailyAp(s), 4);
  s.shelter = 3;
  assert.equal(R.getDailyAp(s), 5);
  s.stress = 100;
  assert.equal(R.getDailyAp(s), 4); // 抑郁 −1
});
test("营地升级效果：生火装置 Lv2 自动续燃，集雨器 Lv2 每夜收集 2 水", () => {
  const fireState = cleanState("soldier"); fireState.fire = true; fireState.fireStarter = true;
  fireState.buildingLevels.fireStarter = 2; fireState.res.wood = 0; fireState.res.water = 1; addFruit(fireState, 1); fireState.hp = 80;
  const { s, res } = findQuiet(fireState, x => R.finishDay(x, x.foods[0].id));
  assert.equal(s.fire, true); assert.equal(s.res.wood, 0);
  assert.ok(res.steps.some(step => step.title === "火种续燃" && step.lines.includes("木材 −0")));

  const rainState = cleanState("soldier"); rainState.rainCollector = true; rainState.buildingLevels.rainCollector = 2;
  rainState.res.water = 1; addFruit(rainState, 1); rainState.hp = 80;
  const { s: afterRain } = findQuiet(rainState, x => R.finishDay(x, x.foods[0].id));
  assert.equal(afterRain.res.water, 2);
});
test("背包容量 24 格：满包时阻止采集；储物仓库扩容到 48 格", () => {
  const base = cleanState("soldier");
  assert.equal(R.getInventoryCap(base), 24);
  assert.equal(R.getInventoryFree(base), 24);
  const full = cleanState("soldier"); full.res.wood = 24; full.ap = 3;
  assert.equal(R.getInventoryUsed(full), 24);
  assert.equal(R.getActionInfo(full, "pickWood").enabled, false);
  const fail = R.doAction(full, "pickWood");
  assert.equal(fail.ok, false); assert.equal(full.res.wood, 24);
  const partial = cleanState("soldier"); partial.res.wood = 23; partial.ap = 3;
  assert.equal(R.doAction(partial, "pickWood").ok, true);
  assert.equal(partial.res.wood, 24);
  const w = cleanState("soldier"); w.abilities.building = 1; w.ap = 3;
  w.res = { wood: 5, stone: 3, fiber: 3, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  const wr = R.doAction(w, "craft", { recipeId: "warehouse" });
  assert.equal(wr.tone, "good"); assert.equal(w.warehouse, true);
  assert.equal(R.getInventoryCap(w), 48); assert.equal(R.getInventoryUsed(w), 0);
});
test("兽皮闭环：护甲、皮毯可用兽皮制作并提供效果；弓箭可制作", () => {
  const s = cleanState("soldier"); s.abilities.crafting = 1; s.ap = 3;
  s.res = { wood: 0, stone: 0, fiber: 2, herb: 0, water: 0, hide: 2, bandage: 0, antibiotic: 0 };
  assert.equal(R.getRecipes(s).find(r => r.id === "armor").available, true);
  const ar = R.doAction(s, "craft", { recipeId: "armor" });
  assert.equal(ar.tone, "good"); assert.equal(R.hasTool(s, "armor"), true);
  assert.ok(R.getArmorBonus(s) > 0);
  const p = cleanState("soldier"); p.abilities.crafting = 1; p.ap = 3;
  p.res = { wood: 0, stone: 0, fiber: 2, herb: 0, water: 0, hide: 3, bandage: 0, antibiotic: 0 };
  assert.equal(R.getRecipes(p).find(r => r.id === "pelt").available, true);
  const pr = R.doAction(p, "craft", { recipeId: "pelt" });
  assert.equal(pr.tone, "good"); assert.equal(p.pelt, true);
  assert.equal(R.getRecipes(p).find(r => r.id === "pelt").available, false);
  const b = cleanState("soldier"); b.abilities.crafting = 1; b.ap = 3;
  b.res = { wood: 2, stone: 1, fiber: 3, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  assert.equal(R.getRecipes(b).find(r => r.id === "bow").available, true);
  const br = R.doAction(b, "craft", { recipeId: "bow" });
  assert.equal(br.tone, "good"); assert.equal(R.hasTool(b, "bow"), true);
});
test("绷带应急包扎：无伤但体力未满时可用，满血时不可用", () => {
  const s = cleanState("soldier"); s.hp = 50; s.maxHp = 100; s.res.bandage = 1; s.ap = 3;
  s.status = { sickness: null, injury: null };
  const opt = R.getTreatOptions(s).find(o => o.method === "fieldDressing");
  assert.ok(opt && opt.available);
  const res = R.doAction(s, "treat", { method: "fieldDressing" });
  assert.equal(res.tone, "good"); assert.equal(s.hp, 62); assert.equal(s.res.bandage, 0);
  const full = cleanState("soldier"); full.res.bandage = 1;
  assert.equal(R.getTreatOptions(full).some(o => o.method === "fieldDressing"), false);
});
test("随机事件闭环：擦伤用绷带、发热用抗生素，消耗物品并记录事件历史", () => {
  const s = cleanState("doctor"); s.pendingEvent = "scratch"; s.flags.eventHistory = []; s.res.bandage = 1;
  const r = R.resolveEvent(s, "bandage");
  assert.equal(r.ok, true); assert.equal(s.res.bandage, 0); assert.equal(s.status.injury, null);
  assert.ok(s.flags.eventHistory.includes("scratch")); assert.equal(s.pendingEvent, null);
  const f = cleanState("doctor"); f.pendingEvent = "fever"; f.res.antibiotic = 1; f.flags.eventHistory = [];
  const fr = R.resolveEvent(f, "antibiotic");
  assert.equal(fr.ok, true); assert.equal(f.res.antibiotic, 0); assert.equal(f.status.sickness, null);
  assert.ok(f.flags.eventHistory.includes("fever"));
});
test("兽踪事件追猎成功率会随武器提高", () => {
  const s = cleanState("doctor"); s.tools = {};
  const unarmed = R.getEventChoiceChance(s, "tracks", "track");
  s.tools = { spear: true };
  const armed = R.getEventChoiceChance(s, "tracks", "track");
  assert.ok(armed > unarmed);
  assert.equal(R.getEventChoiceChance(s, "wreckedBoat", "risky"), 0.65);
});
test("背包整理：可以丢弃资源与食物腾出空间，不消耗行动点", () => {
  const s = cleanState("soldier"); s.ap = 3; s.res.wood = 24;
  assert.equal(R.getInventoryFree(s), 0);
  assert.equal(R.getActionInfo(s, "pickWood").enabled, false);
  const res = R.discardResource(s, "wood", 2);
  assert.equal(res.ok, true); assert.equal(s.res.wood, 22); assert.equal(s.ap, 3);
  assert.equal(R.getInventoryFree(s), 2);
  assert.equal(R.getActionInfo(s, "pickWood").enabled, true);
  const food = cleanState("soldier"); const fruit = addFruit(food, 3, food.day);
  assert.equal(R.discardFood(food, fruit.id, 1).ok, true);
  assert.equal(food.foods[0].count, 2);
  assert.equal(R.discardFood(food, fruit.id, "all").ok, true);
  assert.equal(food.foods.length, 0);
  assert.equal(R.discardResource(food, "not-real", 1).ok, false);
});
test("采草药：丛林新增专用采药行动，成功率按草木识别判定", () => {
  const base = cleanState("hunter"); base.ap = 3; base.abilities.plant = 0.5; base.res = { ...base.res, herb: 0 };
  assert.equal(R.getActionInfo(base, "gatherHerb").enabled, true);
  assert.ok(D.locations.find(l => l.id === "jungle").actions.includes("gatherHerb"));
  let success = null, failure = null;
  for (let rng = 1; rng < 2000 && (!success || !failure); rng++) {
    const t = clone(base); t.rngState = rng; t.ap = 3; t.res.herb = 0;
    const res = R.doAction(t, "gatherHerb");
    if (res.ok && t.res.herb === 1 && !success) success = t;
    if (res.ok && t.res.herb === 0 && !failure) failure = t;
  }
  assert.ok(success); assert.ok(failure);
  assert.equal(success.ap, 2); assert.equal(success.stats.herbs, 1);
  const full = cleanState("hunter"); full.res.wood = 24; full.ap = 3;
  assert.equal(R.getActionInfo(full, "gatherHerb").enabled, false);
  assert.equal(R.doAction(full, "gatherHerb").ok, false);
});
test("钓鱼：鱼有鱼种与 C/B/A/S 品质，鱼肉份数和每份营养随品质变化", () => {
  assert.ok(D.foods.fishSpecies.some(f => f.name === "草鱼"));
  assert.ok(D.foods.fishSpecies.some(f => f.name === "鲤鱼"));
  assert.ok(D.foods.fishSpecies.some(f => f.name === "白条"));
  const base = cleanState("soldier"); base.location = "reef"; base.ap = 3; base.tools = { rod: true };
  let caught = null;
  for (let rng = 1; rng < 1000 && !caught; rng++) {
    const t = clone(base); t.rngState = rng; t.ap = 3; t.foods = []; t.stats.fish = 0;
    const res = R.doAction(t, "fish");
    const stack = t.foods.find(f => f.kind === "fish");
    if (res.ok && stack) caught = { t, res, stack };
  }
  assert.ok(caught);
  const species = D.foods.fishSpecies.find(f => f.id === caught.stack.species);
  const grade = D.foods.fishGrades[caught.stack.grade];
  assert.ok(species); assert.ok(grade);
  assert.equal(caught.stack.label, species.name);
  assert.equal(caught.stack.count, species.meatQty + grade.yieldBonus);
  assert.equal(caught.t.ap, 2); assert.equal(caught.t.stats.fish, caught.stack.count);
  const low = R.getFishValues("carp", "C"), high = R.getFishValues("carp", "S");
  assert.ok(high.protein > low.protein); assert.ok(high.heal >= low.heal); assert.ok(high.stress < low.stress);
  assert.equal(R.getFoodValues({ kind: "fish", species: "carp", grade: "S", label: "鲤鱼", preserve: "raw" }).stress, -5);
});
test("幸运转盘：转化与祈愿不消耗 AP，可能失去/翻倍，极小概率救生船", () => {
  const base = cleanState("soldier"); base.ap = 3; base.res.wood = 6;
  const conv = clone(base); conv.rngState = 1;
  const convRes = R.spinRoulette(conv, { mode: "convert", stakes: [{ kind: "res", key: "wood", count: 3 }] });
  assert.equal(convRes.ok, true); assert.equal(conv.ap, 3); assert.equal(convRes.rescue, false);
  assert.equal(R.getInventoryUsed(conv), 6);
  const noAp = clone(base); noAp.ap = 0;
  assert.equal(R.spinRoulette(noAp, { mode: "wish", stakes: [{ kind: "res", key: "wood", count: 1 }] }).ok, true);
  assert.equal(noAp.ap, 0);
  let vanish = null, triple = null, rescue = null;
  for (let rng = 1; rng < 4000 && (!vanish || !triple || !rescue); rng++) {
    const t = clone(base); t.rngState = rng;
    const res = R.spinRoulette(t, { mode: "wish", stakes: [{ kind: "res", key: "wood", count: 2 }] });
    if (!res.ok) continue;
    if (res.rescue && !rescue) rescue = { t, res };
    else if (!res.rescue && res.outcome && res.outcome.id === "vanish" && !vanish) vanish = { t, res };
    else if (!res.rescue && res.outcome && res.outcome.id === "triple" && !triple) triple = { t, res };
  }
  assert.ok(vanish); assert.equal(vanish.t.res.wood, 4); assert.equal(vanish.t.ap, 3);
  assert.ok(triple); assert.equal(triple.t.res.wood, 10); assert.equal(triple.t.ap, 3);
  assert.ok(rescue); assert.equal(rescue.t.over.type, "win"); assert.equal(rescue.t.over.rescue, true);
  assert.equal(rescue.t.ap, 3);
  assert.equal(D.roulette.wishOutcomes.reduce((sum, o) => sum + o.weight, 0), 100);
  assert.ok(D.roulette.rescueChance > 0 && D.roulette.rescueChance <= 0.005);
});
test("幸运转盘：工具与装备（含皮毯）可投入，装备不可复制、多倍折算材料", () => {
  const base = cleanState("soldier"); base.ap = 3; base.pelt = true; base.tools = { knife: true };
  base.fireTools = { matches: { uses: 5 } }; base.fireToolId = "matches";
  const items = R.getRouletteEquips(base);
  assert.ok(items.some(i => i.equipType === "perk" && i.id === "pelt"));
  assert.ok(items.some(i => i.equipType === "tool" && i.id === "knife"));
  assert.ok(items.some(i => i.equipType === "fire" && i.id === "matches"));

  const conv = clone(base); conv.rngState = 1;
  const before = Object.values(conv.res).reduce((sum, n) => sum + n, 0);
  const convRes = R.spinRoulette(conv, { mode: "convert", stakes: [{ kind: "equip", equipType: "perk", id: "pelt", count: 1 }] });
  assert.equal(convRes.ok, true); assert.equal(conv.pelt, false); assert.equal(conv.ap, 3);
  assert.equal(Object.values(conv.res).reduce((sum, n) => sum + n, 0), before + 5);

  let vanish = null, double = null;
  for (let rng = 1; rng < 3000 && (!vanish || !double); rng++) {
    const t = clone(base); t.rngState = rng;
    const res = R.spinRoulette(t, { mode: "wish", stakes: [{ kind: "equip", equipType: "perk", id: "pelt", count: 1 }] });
    if (!res.ok || res.rescue || !res.outcome) continue;
    if (res.outcome.id === "vanish" && !vanish) vanish = { t, res };
    else if (res.outcome.id === "double" && !double) double = { t, res };
  }
  assert.ok(vanish); assert.equal(vanish.t.pelt, false);
  assert.ok(double); assert.equal(double.t.pelt, true);
  assert.ok(double.res.title.includes("装备返还"));
  assert.ok(double.res.text.includes("无法复制"));
  assert.equal(R.spinRoulette(clone(base), { mode: "convert", stakes: [{ kind: "equip", equipType: "fire", id: "matches", count: 2 }] }).ok, false);
});
test("陷阱：无需判定，猎人上限 2 个，其他人 1 个", () => {
  const s = cleanState("hunter"); s.res.wood = 9; s.abilities.crafting = 0;
  R.doAction(s, "craft", { recipeId: "trap" });
  assert.equal(s.traps, 1);
  const r2 = R.doAction(s, "craft", { recipeId: "trap" });
  assert.equal(r2.ok, true); assert.equal(s.traps, 2);
  assert.equal(R.getRecipes(s).find(x => x.id === "trap").available, false);
  const o = cleanState("farmer"); o.res.wood = 9;
  R.doAction(o, "craft", { recipeId: "trap" });
  assert.equal(R.getRecipes(o).find(x => x.id === "trap").available, false);
});
test("烟熏：把生肉/生鱼转为保存 6 天的熏食", () => {
  const s = cleanState(); s.fire = true; s.smokeRack = true; s.ap = 3;
  s.foods = [addRawMeat(s, 3, 1, "A", "鹿肉"), addRawMeat(s, 1, 1, "B", "鱼肉")];
  s.foods[1].kind = "fish";
  const res = R.doAction(s, "smoke");
  assert.equal(res.ok, true); assert.equal(s.ap, 2);
  assert.equal(s.foods.filter(f => f.preserve === "raw").length, 0);
  const smoked = s.foods.filter(f => f.preserve === "smoked");
  assert.equal(smoked.length, 2); assert.equal(smoked[0].shelfLife, 6); assert.equal(smoked[0].acquiredDay, 1);
  assert.ok(R.foodName(smoked[0]).startsWith("熏"));
});
test("有火时生肉自动烤熟（无生食风险），无火时生食 20% 风险", () => {
  const s = cleanState(); const meat = addRawMeat(s, 1);
  s.fire = true;
  let p = R.getMealPreview(s, s.foods[0]);
  assert.equal(p.methodLabel, "篝火烤熟"); assert.equal(p.rawRisk, 0);
  s.fire = false;
  p = R.getMealPreview(s, s.foods[0]);
  assert.equal(p.methodLabel, "生食"); assert.equal(p.rawRisk, 0.2);
  assert.equal(p.protein, 25); assert.equal(p.fat, 35);
});
test("治疗：草药判定失败净消耗 1 份草药且疾病未愈；成功治愈；抗生素必定治愈", () => {
  const s = cleanState("hunter"); s.ap = 3; s.status.sickness = { daysLeft: 4 }; s.res.herb = 2; s.abilities.plant = 0;
  let res = R.doAction(s, "treat", { method: "herbalSickness" });
  assert.equal(res.ok, true); assert.equal(res.tone, "bad"); assert.equal(s.res.herb, 1); assert.ok(s.status.sickness); assert.equal(s.ap, 2);
  s.res.herb = 2; s.abilities.plant = 1;
  res = R.doAction(s, "treat", { method: "herbalSickness" });
  assert.equal(res.tone, "good"); assert.equal(s.status.sickness, null); assert.equal(s.res.herb, 0);
  s.ap = 3; s.status.sickness = { daysLeft: 4 }; s.res.antibiotic = 1;
  res = R.doAction(s, "treat", { method: "antibiotic" });
  assert.equal(res.tone, "good"); assert.equal(s.status.sickness, null); assert.equal(s.res.antibiotic, 0);
  s.ap = 3; s.status.injury = { daysLeft: 3 }; s.res.bandage = 1;
  res = R.doAction(s, "treat", { method: "bandage" });
  assert.equal(res.tone, "good"); assert.equal(s.status.injury, null);
});
test("事件：稳妥搜刮获得木材+2、线材+2、淡水+1 并只触发一次", () => {
  const s = cleanState(); s.pendingEvent = "wreckedBoat"; s.flags.wreckDone = false;
  const res = R.resolveEvent(s, "surface");
  assert.equal(res.ok, true); assert.equal(s.res.wood, 2); assert.equal(s.res.fiber, 2); assert.equal(s.res.water, 1);
  assert.equal(s.pendingEvent, null); assert.equal(s.flags.wreckDone, true);
  assert.equal(R.resolveEvent(s, "surface").ok, false);
});
test("夜袭联动：火种燃烧时风险减半，并提供举火/投食/据守选项", () => {
  const dark = cleanState("soldier"); dark.fire = false; dark.res.water = 1; dark.foods = [];
  const lit = clone(dark); lit.fire = true; lit.res.wood = 2;
  assert.ok(R.getNightRaidChance(lit) < R.getNightRaidChance(dark));
  const options = R.getRaidOptions(lit);
  const fire = options.find(o => o.id === "fire");
  const food = options.find(o => o.id === "food");
  const hold = options.find(o => o.id === "hold");
  assert.ok(fire.available && fire.chance > hold.chance);
  assert.equal(food.available, false);
  assert.ok(hold.available);
  lit.foods = [addFruit(lit, 1, lit.day)];
  assert.equal(R.getRaidOptions(lit).find(o => o.id === "food").available, true);
});
test("夜袭事件：暂停等待应对，投食可无伤引开并继续夜结算", () => {
  const base = cleanState("soldier"); base.hp = 100; base.maxHp = 100; base.fire = false;
  base.res = { wood: 0, stone: 0, fiber: 0, herb: 0, water: 1, hide: 0, bandage: 0, antibiotic: 0 };
  base.foods = [addFruit(base, 1, base.day)]; base.nextFoodId = 2;
  base.rainCollector = false; base.shelter = 0; base.traps = 0;
  let found = null;
  for (let rng = 1; rng < 2000 && !found; rng++) {
    const t = clone(base); t.rngState = rng;
    const first = R.beginNight(t, null);
    if (first.ok && first.phase === "raid") found = { t, first };
  }
  assert.ok(found);
  assert.ok(found.first.raid && found.first.raid.options.some(o => o.id === "food" && o.available));
  const res = R.resolveNightRaid(found.t, "food", found.first);
  assert.equal(res.ok, true); assert.equal(res.phase, "done");
  assert.equal(found.t.stats.nightRaids, 1);
  assert.equal(found.t.foods.length, 0);
  assert.equal(found.t.day, 2);
  assert.ok(res.steps.some(step => step.title === "野兽夜袭" && step.random && step.handled));
});
test("夜晚：缺水 −30、缺粮 −20，死因按致命一击记录", () => {
  const a = cleanState(); a.hp = 10; a.res = { ...a.res, water: 0 }; a.foods = [];
  let res = R.finishDay(a, null);
  assert.equal(a.over.type, "dead"); assert.equal(a.over.cause, "饥饿"); assert.equal(a.hp, 0);
  const b = cleanState(); b.hp = 30; b.res = { ...b.res, water: 0 }; b.foods = [];
  res = R.finishDay(b, null);
  assert.equal(b.over.type, "dead"); assert.equal(b.over.cause, "脱水"); assert.equal(b.hp, 0);
});
test("夜晚：吃晚餐与喝水后进入下一天，火种续燃消耗 1 木材", () => {
  const st = cleanState(); st.fire = true; st.res.wood = 1; st.res.water = 1; addFruit(st, 1); st.hp = 80;
  const { s } = findQuiet(st, (x) => R.finishDay(x, x.foods[0].id));
  assert.equal(s.over, null); assert.equal(s.day, 2); assert.equal(s.ap, 3);
  assert.equal(s.res.water, 0); assert.equal(s.res.wood, 0); assert.equal(s.fire, true);
  assert.equal(s.foods.length, 0); assert.equal(s.stats.meals, 1);
});
test("夜晚：木材为 0 时火种熄灭（没有免费续燃），并进入下一天", () => {
  const st = cleanState(); st.fire = true; st.res.wood = 0; st.res.water = 1; addFruit(st, 1); st.hp = 80;
  const { s, res } = findQuiet(st, (x) => R.finishDay(x, x.foods[0].id));
  assert.equal(s.fire, false); assert.ok(res.steps.some(step => step.title === "火种熄灭")); assert.equal(s.day, 2);
});
test("夜晚：生肉保鲜 2 天（第 2 天结束腐坏），熏肉 6 天（第 6 天结束腐坏）", () => {
  const st = cleanState(); st.hp = 80; st.res.wood = 0; st.res.water = 5; addFruit(st, 5);
  const raw = addRawMeat(st, 2, 1);
  const smoked = { id: st.nextFoodId++, kind: "meat", label: "熏鹿肉", grade: "A", preserve: "smoked", count: 2, acquiredDay: 1, shelfLife: 6 };
  st.foods.push(smoked);
  // 第 1 天吃果实：生肉仍应保留（剩 1 天）
  const day1 = findQuiet(st, (x) => R.finishDay(x, x.foods.find(f => f.kind === "fruit").id));
  assert.ok(day1.s.foods.some(f => f.kind === "meat" && f.preserve === "raw"));
  assert.equal(R.foodDaysLeft(day1.s, day1.s.foods.find(f => f.preserve === "raw")), 1);
  // 第 2 天再吃果实：生肉到期腐坏，熏肉仍在
  const day2 = findQuiet(day1.s, (x) => R.finishDay(x, x.foods.find(f => f.kind === "fruit").id));
  assert.ok(!day2.s.foods.some(f => f.preserve === "raw"));
  assert.ok(day2.s.foods.some(f => f.preserve === "smoked"));
  assert.equal(R.foodDaysLeft(day2.s, day2.s.foods.find(f => f.preserve === "smoked")), 4);
});
test("夜晚：压力 100 且有火，恢复后仍为 90 → 次日行动点 −1", () => {
  const st = cleanState(); st.hp = 80; st.stress = 100; st.fire = true; st.res.wood = 3; st.res.water = 2; addFruit(st, 2);
  const { s } = findQuiet(st, (x) => R.finishDay(x, x.foods[0].id), ["海浪送来的物资", "春寒侵体", "野兽夜袭"]);
  // 压力从 100 降到 90（−5 基础，−5 篝火）；若触发夜袭，压力只高不低，因此仍应 ≥90
  assert.ok(s.stress >= 90); assert.equal(s.day, 2); assert.equal(s.ap, 2);
});
test("夜晚：营养每日消耗 −8/−6，脂肪低于 20 进入营养不良且回血减半", () => {
  const st = cleanState(); st.fat = 24; st.protein = 30; st.hp = 60; st.maxHp = 100; st.fire = false; st.res.water = 1; addPreserved(st, "cannedMeat", 1);
  const { s } = findQuiet(st, (x) => R.finishDay(x, x.foods[0].id), ["海浪送来的物资", "春寒侵体", "野兽夜袭"]);
  assert.equal(s.fat, 24 + 18 - 6); // 肉罐头脂肪 +18，再 −6，未触发营养不良
  // 再用一个更低脂肪的开局，只吃野果（脂肪 +0），确定进入营养不良
  const st2 = cleanState(); st2.fat = 15; st2.hp = 60; st2.fire = false; st2.res.water = 1; addFruit(st2, 1);
  const r2 = findQuiet(st2, (x) => R.finishDay(x, x.foods[0].id));
  assert.equal(r2.s.fat, 15 + 0 - 6); // 9
  const meal = addFruit(r2.s, 1);
  const preview = R.getMealPreview(r2.s, meal);
  assert.equal(preview.healHalved, true); assert.equal(preview.heal, 1);
});
test("第 14 天夜晚存活后通关：day 保持 14，over.type=win", () => {
  const st = cleanState(); st.day = 14; st.hp = 80; st.fire = false; st.res.water = 2; addFruit(st, 2);
  const { s } = findQuiet(st, (x) => R.finishDay(x, x.foods[0].id));
  assert.equal(s.over.type, "win"); assert.equal(s.day, 14); assert.equal(s.ap, 3);
});
test("存档可序列化并保留随机数状态", () => {
  const s = R.createNewGame(777);
  R.doAction(s, "chop");
  const copy = JSON.parse(JSON.stringify(s));
  assert.deepEqual(copy, s);
  assert.ok(Number.isInteger(copy.rngState));
});
test("T1 启动条件：必须第 15 天起且一阶设备齐全", () => {
  const s = cleanState();
  s.day = 15;
  assert.equal(R.isT1Complete(s), false);
  const started = R.startAutomationPhase(s);
  assert.equal(started.ok, false);
  const t = makeT1State();
  t.goalDay = 30;
  t.day = 14;
  assert.equal(R.startAutomationPhase(t).ok, false);
  t.day = 15;
  assert.equal(R.isT1Complete(t), true);
  const ok = R.startAutomationPhase(t);
  assert.equal(ok.ok, true);
  assert.equal(t.phase, "automation");
  assert.equal(t.stage.days, 10);
  assert.equal(t.stage.dailyAp, 3);
  assert.equal(t.stage.totalAp, 30);
  assert.equal(t.ap, 30);
});
test("阶段时钟：AP 用尽推进天数、截断最终阶段并结算目标日", () => {
  const s = makeT1State();
  s.goalDay = 30;
  s.day = 15;
  s.fire = true;
  s.res.water = 5;
  addFruit(s, 2);
  const start = R.startAutomationPhase(s);
  assert.equal(start.ok, true);
  assert.equal(s.stage.startDay, 15);
  assert.equal(s.stage.days, 10);
  for (let i = 0; i < 30; i++) {
    const r = R.doAction(s, "pickWood");
    assert.equal(r.ok, true, `pick ${i}: ${r.text}`);
    R.discardResource(s, "wood", 1);
  }
  assert.equal(s.ap, 0);
  assert.equal(s.day, 25);
  assert.equal(s.stage.spentAp, 30);
  const finished = R.finishAutomationStage(s);
  assert.equal(finished.ok, true);
  assert.equal(s.phase, "automation");
  assert.equal(s.stage.startDay, 25);
  assert.equal(s.stage.days, 6);
  assert.equal(s.ap, 18);
  assert.ok(s.foods.some(f => f.kind === "fish"));
  assert.ok(s.foods.some(f => f.label === "菜圃收成"));
  for (let i = 0; i < 18; i++) {
    const r = R.doAction(s, "pickWood");
    assert.equal(r.ok, true, `final pick ${i}: ${r.text}`);
    R.discardResource(s, "wood", 1);
  }
  assert.equal(s.day, 30);
  assert.equal(s.stage.goalReached, true);
  const end = R.finishAutomationStage(s);
  assert.equal(end.ok, true);
  assert.equal(s.over.type, "win");
  assert.equal(s.over.day, 30);
});
test("自动化阶段锁定每日 AP，居所升级不立即补发 AP", () => {
  const s = makeT1State();
  s.goalDay = 50;
  s.day = 15;
  s.shelter = 2;
  s.abilities.building = 1;
  s.res.wood = 8; s.res.stone = 4; s.res.fiber = 3;
  const start = R.startAutomationPhase(s);
  assert.equal(start.ok, true);
  assert.equal(s.stage.dailyAp, 4);
  assert.equal(s.stage.totalAp, 40);
  assert.equal(s.ap, 40);
  const res = R.doAction(s, "craft", { recipeId: "shelter3" });
  assert.equal(res.ok, true);
  assert.equal(s.shelter, 3);
  assert.equal(s.stage.dailyAp, 4);
  assert.equal(s.ap, 39);
  assert.equal(R.getDailyAp(s), 5);
});
test("启动期第 14 天结束后的黎明进入自动化阶段", () => {
  const s = makeT1State();
  s.day = 14; s.goalDay = 30; s.ap = 3; s.hp = s.maxHp; s.stress = 0;
  s.res.water = 5;
  s.foods = [{ id: 1, kind: "fruit", label: "野果", grade: "-", preserve: "fresh", count: 2, acquiredDay: 14, shelfLife: 4 }];
  s.nextFoodId = 2;
  s.flags = { wreckDone: true, guideSeen: true, eventHistory: [] };
  const { s: after } = findQuiet(s, (x) => R.finishDay(x, 1));
  assert.equal(after.phase, "automation");
  assert.equal(after.day, 15);
  assert.equal(after.ap, 30);
  assert.equal(after.stage.startDay, 15);
  assert.equal(after.stage.days, 10);
});
test("搜查信息触发故事事件、线索并写入事件历史", () => {
  const s = cleanState();
  const info = R.getActionInfo(s, "searchInfo");
  assert.equal(info.enabled, true);
  const res = R.doAction(s, "searchInfo");
  assert.equal(res.ok, true);
  assert.equal(s.pendingEvent, "s_camp_clay");
  const view = R.getPendingEventView(s);
  assert.ok(view && view.choices.length === 2);
  assert.equal(R.doAction(s, "pickWood").ok, false);
  const choice = R.resolveEvent(s, "dig");
  assert.equal(choice.ok, true);
  assert.equal(s.pendingEvent, null);
  assert.equal(s.clues.clayVein, true);
  assert.equal(s.res.clay, 2);
  assert.ok(s.flags.eventHistory.includes("s_camp_clay"));
  const fallback = R.doAction(s, "searchInfo");
  assert.equal(fallback.ok, true);
  assert.equal(s.pendingEvent, null);
  assert.equal(s.res.clay, 4); // 陶土脉线索：营地搜查的陶土额外 +1
});
test("研究台与 T1 科技解锁自动设施配方", () => {
  const s = cleanState();
  s.buildingLevels.researchBench = 1;
  s.clues.reefNet = true;
  s.res.fiber = 12; s.res.wood = 20; s.res.stone = 10; s.res.seed = 3; s.res.clay = 3; s.res.scrap = 2;
  s.abilities.building = 1;
  const row = R.getRecipes(s).find(r => r.id === "autoNet");
  assert.ok(row);
  assert.equal(row.available, false);
  const tech = R.getTechRows(s).find(t => t.id === "S1");
  assert.equal(tech.available, true);
  const research = R.researchTech(s, "S1");
  assert.equal(research.ok, true);
  assert.equal(s.tech.S1, true);
  assert.equal(s.ap, 2);
  assert.equal(R.getRecipes(s).find(r => r.id === "autoNet").available, true);
  const built = R.doAction(s, "craft", { recipeId: "autoNet" });
  assert.equal(built.ok, true);
  assert.equal(R.getBuildingLevel(s, "autoNet"), 1);
});
test("P2 出身专属配方：每个出身 2 个，其他出身不可见且都能制作", () => {
  const originRecipes = D.recipes.filter(r => r.origin);
  assert.equal(originRecipes.length, 16);
  for (const origin of D.origins) {
    const own = originRecipes.filter(r => r.origin === origin.id);
    assert.equal(own.length, 2, origin.id);
    const s = cleanState(origin.id);
    s.day = 2; s.ap = 5;
    for (const k of Object.keys(s.abilities)) { s.abilities[k] = 1; s.abilityCaps[k] = 1; }
    s.res = Object.fromEntries(Object.keys(D.resources).map(k => [k, 100]));
    s.tools = {};
    const rows = R.getRecipes(s);
    for (const r of own) assert.ok(rows.some(x => x.id === r.id), `${origin.id}:${r.id}`);
    const foreign = originRecipes.find(r => r.origin !== origin.id);
    assert.equal(rows.some(x => x.id === foreign.id), false, `${origin.id} might see ${foreign.id}`);
    for (const r of own) {
      const res = R.doAction(s, "craft", { recipeId: r.id });
      assert.equal(res.ok, true, `${origin.id}:${r.id}:${res.text || res.title}`);
      if (r.target === "tool") assert.ok(R.hasTool(s, r.toolId), r.toolId);
      else assert.ok(R.getBuildingLevel(s, r.building) >= 1, r.building);
    }
  }
});
test("P2 新食物进入餐食系统：块茎/海藻/贝类的营养与生食规则", () => {
  const s = cleanState();
  s.fire = false;
  const tuber = { kind: "tuber", label: "块茎", grade: "-", preserve: "fresh", count: 1, shelfLife: 6 };
  const seaweed = { kind: "seaweed", label: "海藻", grade: "-", preserve: "fresh", count: 1, shelfLife: 4 };
  const shellfish = { kind: "shellfish", label: "贝类", grade: "-", preserve: "raw", count: 1, shelfLife: 2 };
  assert.deepEqual(R.getFoodValues(tuber), D.foods.tuber);
  assert.deepEqual(R.getFoodValues(seaweed), D.foods.seaweed);
  assert.deepEqual(R.getFoodValues(shellfish), D.foods.shellfish);
  assert.equal(R.getMealPreview(s, tuber).icon, "tuber");
  assert.equal(R.getMealPreview(s, seaweed).icon, "seaweed");
  const raw = R.getMealPreview(s, shellfish);
  assert.ok(raw.rawRisk > 0);
  s.fire = true;
  const cooked = R.getMealPreview(s, shellfish);
  assert.equal(cooked.rawRisk, 0);
  assert.equal(cooked.methodLabel, "篝火烤熟");
});
test("P2 新地点：科技解锁、搜查事件、初见屿民与新资源获取", () => {
  const s = cleanState();
  s.ap = 40;
  assert.deepEqual(R.getAvailableLocations(s).map(l => l.id), ["camp", "jungle", "reef"]);
  s.tech.E1 = true; s.tech.E2 = true; s.tech.E5 = true;
  assert.deepEqual(R.getAvailableLocations(s).map(l => l.id), ["camp", "jungle", "reef", "valley", "peak", "cave"]);
  s.location = "valley"; s.flags.eventHistory = [];
  assert.equal(R.doAction(s, "wander").ok, true);
  assert.equal(s.pendingEvent, "s_valley_climb");
  assert.equal(R.resolveEvent(s, "climb").ok, true);
  assert.equal(s.clues.valleyClimb, true);
  assert.equal(R.doAction(s, "wander").ok, true);
  assert.equal(s.pendingEvent, "s_native_first");
  assert.equal(R.resolveEvent(s, "wave").ok, true);
  assert.equal(s.nativeFlags.contact, true);
  assert.equal(s.nativeRelation, 10);
  s.location = "valley";
  assert.equal(R.doAction(s, "valleyForage").ok, true);
  assert.ok(s.foods.some(f => f.kind === "tuber"));
  assert.ok((s.res.seed || 0) > 0);
  assert.equal(R.doAction(s, "valleyClay").ok, true);
  assert.equal(s.res.clay, 2);
  s.location = "reef";
  assert.equal(R.doAction(s, "shoreForage").ok, true);
  assert.ok(s.foods.some(f => f.kind === "seaweed"));
  assert.ok(s.foods.some(f => f.kind === "shellfish"));
  s.location = "cave";
  assert.equal(R.doAction(s, "dive").ok, true);
  assert.ok((s.res.scrap || 0) >= 1);
  s.location = "peak"; s.flags.eventHistory = [];
  assert.equal(R.doAction(s, "wander").ok, true);
  assert.equal(s.pendingEvent, "s_peak_ruins");
  assert.equal(R.resolveEvent(s, "read").ok, true);
  assert.equal(s.clues.oldStation, true);
  s.location = "cave"; s.flags.eventHistory = [];
  assert.equal(R.doAction(s, "wander").ok, true);
  assert.equal(s.pendingEvent, "s_cave_tide");
  assert.equal(R.resolveEvent(s, "listen").ok, true);
  assert.equal(s.clues.tideGateLegend, true);
});
test("P2 出身工具效果：信号枪、猎枪、采药剪、石匠凿、深耕锄、鱼篓、望远镜、剔骨刀", () => {
  // 信号枪：三种模式都消耗弹药并写入正确标记。
  let s = cleanState("soldier");
  s.ap = 6; s.tools = { signalGun: true }; s.res.ammo = 3;
  s.tech.R1 = true; s.projects.tideBeacon = 0;
  assert.equal(R.doAction(s, "signalGun", { mode: "deter" }).ok, true);
  assert.equal(s.flags.signalDeter, true);
  assert.equal(R.doAction(s, "signalGun", { mode: "clue" }).ok, true);
  assert.equal(s.flags.signalClue, true);
  assert.equal(R.doAction(s, "signalGun", { mode: "beacon" }).ok, true);
  assert.equal(s.flags.signalBeaconBonus, true);
  assert.equal(s.res.ammo, 0);
  // 猎枪：狩猎消耗 1 发弹药；无弹药时不能作为可用武器。
  s = cleanState("hunter");
  s.ap = 4; s.tools = { rifle: true }; s.res.ammo = 1; s.huntOffers = ["deer"];
  assert.equal(R.getHuntWeaponInfo(s).id, "rifle");
  assert.equal(R.doAction(s, "hunt", { beastId: "deer" }).ok, true);
  assert.equal(s.res.ammo, 0);
  s.tools = { rifle: true };
  assert.equal(R.hasAnyWeapon(s), false);
  // 采药剪：成功采药 +1 草药（是否附赠种子随 RNG）。
  s = cleanState("doctor");
  s.ap = 4; s.tools = { shears: true }; s.abilities.plant = 1; s.abilityCaps.plant = 1;
  const herbResult = findRngState(s, x => R.doAction(x, "gatherHerb"), x => (x.res.herb || 0) >= 2);
  assert.ok(herbResult.s.res.herb >= 2);
  // 石匠凿：采石 +1；石匠自身再 +1，合计 3。
  s = cleanState("stonecutter");
  s.ap = 3; s.tools = { chisel: true };
  assert.equal(R.doAction(s, "mine").ok, true);
  assert.equal(s.res.stone, 3);
  // 深耕锄：采摘成功时多一份植物性食物（农夫自身 +1，合计 3 份）。
  s = cleanState("farmer");
  s.ap = 4; s.tools = { hoe: true }; s.abilities.plant = 1; s.abilityCaps.plant = 1;
  findRngState(s, x => R.doAction(x, "gather"), x => x.foods.filter(f => f.kind === "fruit").reduce((a, b) => a + b.count, 0) >= 3);
  // 鱼篓：鲜鱼保质期 +2 天，手工钓鱼计数 +1。
  s = cleanState("fisher");
  s.ap = 4; s.tools = { rod: true, fishBasket: true };
  const fishResult = findRngState(s, x => R.doAction(x, "fish"), x => x.counters.manualFishing === 1);
  assert.ok(fishResult.s.foods.some(f => f.kind === "fish" && f.shelfLife === 4));
  // 望远镜：没有当地故事时，搜查也会多发现一条探索线索。
  s = cleanState("explorer");
  s.ap = 4; s.tools = { telescope: true }; s.flags.eventHistory = ["s_camp_clay"];
  assert.equal(R.doAction(s, "searchInfo").ok, true);
  assert.equal(s.clues.jungleTrail, true);
  // 剔骨刀：狩猎成功额外获得 1 份肉和 1 份兽皮。
  s = cleanState("butcher");
  s.ap = 4; s.tools = { knife: true, boningKnife: true };
  s.huntOffers = ["deer"]; s.abilities.meat = 0;
  const knifeHunt = findRngState(s, x => R.doAction(x, "hunt", { beastId: "deer" }), x => x.stats.huntsWon === 1);
  assert.equal(knifeHunt.s.foods.filter(f => f.kind === "meat").reduce((a, b) => a + b.count, 0), 8);
  assert.equal(knifeHunt.s.res.hide, 3);
});
test("出身采集加成：石匠采石 +1、探险家剥藤 +1，其他出身保持基础产量", () => {
  let s = cleanState("stonecutter");
  s.ap = 3;
  assert.equal(R.getActionInfo(s, "mine").meta, "+2 石材");
  assert.equal(R.doAction(s, "mine").ok, true);
  assert.equal(s.res.stone, 2);
  s = cleanState("soldier");
  s.ap = 3;
  assert.equal(R.getActionInfo(s, "mine").meta, "+1 石材");
  assert.equal(R.doAction(s, "mine").ok, true);
  assert.equal(s.res.stone, 1);
  s = cleanState("explorer");
  s.ap = 3;
  assert.equal(R.getActionInfo(s, "fiber").meta, "+2 线材");
  assert.equal(R.doAction(s, "fiber").ok, true);
  assert.equal(s.res.fiber, 2);
  s = cleanState("soldier");
  s.ap = 3;
  assert.equal(R.getActionInfo(s, "fiber").meta, "+1 线材");
  assert.equal(R.doAction(s, "fiber").ok, true);
  assert.equal(s.res.fiber, 1);
});
test("新增采集工具与自动采集建筑：藤镰/石锤叠加，藤蔓棚/采石台夜间与阶段产出", () => {
  let s = cleanState("soldier");
  s.ap = 3; s.tools = { vineSickle: true };
  assert.equal(R.getActionInfo(s, "fiber").meta, "+2 线材");
  assert.equal(R.doAction(s, "fiber").ok, true);
  assert.equal(s.res.fiber, 2);
  s = cleanState("explorer");
  s.ap = 3; s.tools = { vineSickle: true };
  assert.equal(R.doAction(s, "fiber").ok, true);
  assert.equal(s.res.fiber, 3);
  s = cleanState("soldier");
  s.ap = 3; s.tools = { stoneHammer: true };
  assert.equal(R.getActionInfo(s, "mine").meta, "+2 石材");
  assert.equal(R.doAction(s, "mine").ok, true);
  assert.equal(s.res.stone, 2);
  s = cleanState("stonecutter");
  s.ap = 3; s.tools = { chisel: true, stoneHammer: true };
  assert.equal(R.doAction(s, "mine").ok, true);
  assert.equal(s.res.stone, 4);
  // 制作后拥有标记为 true，供制作面板隐藏。
  s = cleanState("soldier");
  s.ap = 6; s.abilities.crafting = 1; s.abilityCaps.crafting = 1;
  s.res.wood = 10; s.res.stone = 10; s.res.fiber = 10;
  assert.ok(R.getRecipes(s).some(r => r.id === "vineSickle" && !r.owned));
  assert.equal(R.doAction(s, "craft", { recipeId: "vineSickle" }).ok, true);
  assert.equal(R.getRecipes(s).find(r => r.id === "vineSickle").owned, true);
  assert.equal(R.getRecipes(s).find(r => r.id === "axe").owned, false);
  // 藤蔓棚/采石台：自动化阶段按天数产出。
  s = stageState("soldier", x => { x.buildingLevels.autoFiber = 1; x.buildingLevels.autoStone = 1; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.fiber, 10);
  assert.equal(s.res.stone, 10);
  // 正常启动期也能在夜里自动采集。
  let n = cleanState("soldier");
  n.buildingLevels.autoFiber = 1; n.buildingLevels.autoStone = 1;
  addFruit(n, 1); n.res.water = 2; n.res.wood = 2; n.fire = true;
  const night = findQuiet(n, x => R.finishDay(x, x.foods[0].id));
  assert.equal(night.s.res.fiber, 1);
  assert.equal(night.s.res.stone, 1);
});
test("P2 科技树：24 公共 + 8 出身节点；探索科技解锁地点，潜航要求手工钓鱼 1000", () => {
  assert.equal(Object.keys(D.tech).length, 32);
  assert.equal(Object.keys(D.tech).filter(k => !D.tech[k].origin).length, 24);
  assert.equal(Object.keys(D.tech).filter(k => D.tech[k].origin).length, 8);
  let s = cleanState("soldier");
  s.buildingLevels.researchBench = 1; s.ap = 20;
  for (const k of Object.keys(D.resources)) s.res[k] = 100;
  s.clues.jungleTrail = true; s.clues.valleyClimb = true; s.clues.oldStation = true; s.clues.dredgeHook = true;
  assert.equal(R.getTechRows(s).length, 25);
  assert.equal(R.getTechRows(s).some(t => t.id === "O-HUN"), false);
  assert.equal(R.getTechRows(cleanState("hunter")).some(t => t.id === "O-HUN"), true);
  assert.equal(R.researchTech(s, "E1").ok, true);
  assert.equal(R.isLocationUnlocked(s, "valley"), true);
  assert.equal(R.researchTech(s, "E2").ok, true);
  assert.equal(R.isLocationUnlocked(s, "peak"), true);
  assert.equal(R.researchTech(s, "E5").ok, true);
  assert.equal(R.isLocationUnlocked(s, "cave"), true);
  assert.equal(R.researchTech(s, "E3").ok, true);
  assert.equal(R.researchTech(s, "R1").ok, true);
  assert.equal(R.researchTech(s, "R4").ok, true);
  const r6 = cleanState("soldier");
  r6.buildingLevels.researchBench = 1; r6.ap = 10;
  for (const k of Object.keys(D.resources)) r6.res[k] = 100;
  r6.tech.E5 = true; r6.tech.N4 = true;
  let row = R.getTechRows(r6).find(t => t.id === "R6");
  assert.ok(row.reason.includes("手工钓鱼需要达到 1000"));
  r6.counters.manualFishing = 1000;
  row = R.getTechRows(r6).find(t => t.id === "R6");
  assert.equal(row.available, true);
});
test("P2 屿民关系：初次接触、手语门槛、交易、请教、冲突与和解", () => {
  const s = cleanState();
  s.ap = 20; s.buildingLevels.researchBench = 1;
  s.tech.E1 = true; s.location = "valley"; s.flags.eventHistory = ["s_valley_climb"];
  s.res.fiber = 10; s.res.clay = 4; s.res.wood = 5;
  assert.equal(R.doAction(s, "wander").ok, true);
  assert.equal(s.pendingEvent, "s_native_first");
  assert.equal(R.resolveEvent(s, "wave").ok, true);
  assert.equal(s.nativeFlags.contact, true);
  assert.equal(s.nativeRelation, 10);
  assert.equal(R.getNativeInfo(s).npcs[0].offers.every(o => !o.available), true);
  assert.equal(R.researchTech(s, "N1").ok, true);
  const before = { clay: s.res.clay, seed: s.res.seed, relation: s.nativeRelation };
  assert.equal(R.getNativeInfo(s).npcs[0].offers[0].available, true);
  assert.equal(R.tradeNative(s, "lanpo", "lanpoSeeds").ok, true);
  assert.equal(s.res.clay, before.clay - 2);
  assert.equal(s.res.seed, before.seed + 2);
  assert.equal(s.nativeRelation, before.relation + 2);
  assert.equal(s.nativeFlags.trade, true);
  assert.equal(R.learnNative(s, "lanpo", "herbLore").ok, true);
  assert.equal(s.clues.herbLore, true);
  assert.equal(s.nativeFlags.taught, true);
  assert.equal(s.nativeRelation, before.relation + 12);
  // 冲突路径：不先修复关系就不能交易；和解后可继续交往。
  const c = cleanState();
  c.ap = 20; c.tech.E1 = true; c.res.fiber = 3;
  c.location = "valley"; c.flags.eventHistory = ["s_valley_climb"];
  assert.equal(R.doAction(c, "wander").ok, true);
  assert.equal(R.resolveEvent(c, "takeBone").ok, true);
  assert.equal(c.nativeFlags.conflict, true);
  assert.equal(c.nativeRelation, -20);
  assert.equal(c.res.whaleBone, 1);
  c.tech.N1 = true; c.res.fiber = 2;
  assert.equal(R.tradeNative(c, "lanpo", "lanpoSeeds").ok, false);
  assert.equal(R.getNativeInfo(c).reconcile.available, true);
  assert.equal(R.reconcileNative(c).ok, true);
  assert.equal(c.nativeFlags.conflict, false);
  assert.equal(c.nativeFlags.reconciled, true);
  assert.equal(c.nativeRelation, -5);
});
test("P2 项目板：5 条项目最终阶段可推进、消耗 AP 并触发阶段事件", () => {
  const expectedFlags = {
    campAutomation: "projectCampAutomation",
    tideBeacon: "projectTideBeacon",
    newBoat: "projectNewBoat",
    tidePact: "projectTidePact",
    ironWhale: "projectIronWhale"
  };
  for (const def of Object.values(D.projects)) {
    const s = richState("soldier");
    s.phase = "automation"; s.ap = 80;
    s.projects[def.id] = def.stages.length - 1;
    const stage = def.stages[def.stages.length - 1];
    const row = R.getProjectRows(s).find(p => p.id === def.id);
    assert.ok(row.nextStage, def.id);
    assert.equal(row.nextStage.available, true, `${def.id}: ${row.nextStage.reason}`);
    const apBefore = s.ap;
    const res = R.advanceProject(s, def.id);
    assert.equal(res.ok, true, `${def.id}: ${res.text || res.title}`);
    assert.equal(s.ap, apBefore - row.nextStage.apCost, def.id);
    assert.equal(s.projects[def.id], def.stages.length, def.id);
    assert.equal(s.flags[expectedFlags[def.id]], true, def.id);
    assert.equal(s.pendingEvent, stage.event, def.id);
    if (def.id === "tidePact") assert.equal(s.nativeFlags.alliance, true);
    const ev = R.getPendingEvent(s);
    assert.ok(ev, def.id);
    assert.equal(R.resolveEvent(s, ev.choices[0].id).ok, true, def.id);
    assert.equal(s.pendingEvent, null, def.id);
  }
  const weak = cleanState();
  weak.ap = 5; weak.projects.campAutomation = 0;
  const row = R.getProjectRows(weak).find(p => p.id === "campAutomation");
  assert.equal(row.nextStage.available, false);
  assert.ok(row.nextStage.reason.includes("集雨器"));
});
test("P2 出身建筑阶段效果：弹药、药房、修复、育苗、测绘、熏制与潮汐渔网", () => {
  let s = stageState("soldier", x => { x.buildingLevels.observationPost = 1; x.res.scrap = 5; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.ammo, 2);
  assert.equal(s.res.scrap, 4);
  assert.ok(R.getRaidOptions(s).some(o => o.id === "post"));

  s = stageState("hunter", x => { x.buildingLevels.hunterShed = 1; x.res.scrap = 5; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.ammo, 4);
  assert.equal(s.res.scrap, 3);

  s = stageState("doctor", x => {
    x.buildingLevels.pharmacy = 1; x.status.sickness = { daysLeft: 4 }; x.res.herb = 2;
  });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.status.sickness, null);
  assert.equal(s.res.herb, 1);

  s = stageState("stonecutter", x => {
    x.buildingLevels.stoneWorkshop = 1; x.damagedBuildings = { autoNet: true };
  });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.damagedBuildings.autoNet, undefined);

  s = stageState("farmer", x => { x.buildingLevels.nursery = 1; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.seed, 2);

  s = stageState("explorer", x => { x.buildingLevels.surveyStation = 1; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.ok(Object.keys(s.clues).some(k => s.clues[k]));

  s = stageState("butcher", x => {
    x.buildingLevels.smokehouse = 1;
    x.foods = [{ id: 1, kind: "meat", label: "鹿肉", grade: "A", preserve: "raw", count: 3, acquiredDay: x.day, shelfLife: 2 }];
    x.nextFoodId = 2;
  });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.foods.filter(f => f.kind === "meat" && f.preserve === "raw").reduce((a, b) => a + b.count, 0), 1);
  assert.equal(s.foods.filter(f => f.kind === "meat" && f.preserve === "smoked").reduce((a, b) => a + b.count, 0), 2);

  const baseTide = stageState("fisher", x => { x.buildingLevels.tideNet = 1; });
  const tide = findRngState(baseTide, x => R.finishAutomationStage(x), x => x.foods.some(f => f.kind === "fish"));
  assert.equal(tide.s.counters.manualFishing, 0);
});
test("P2 渔夫潮汐渔网可作为 T1 自动渔网替代；科技被动与阶段产出", () => {
  const fisher = cleanState("fisher");
  fisher.day = 15; fisher.goalDay = 40;
  fisher.buildingLevels.rainCollector = 2; fisher.buildingLevels.fireStarter = 2;
  fisher.buildingLevels.garden = 1; fisher.buildingLevels.autoCook = 1;
  fisher.buildingLevels.tideNet = 1;
  assert.equal(R.getT1Missing(fisher).some(x => x.building === "autoNet"), false);
  assert.equal(R.isT1Complete(fisher), true);
  assert.equal(R.startAutomationPhase(fisher).ok, true);
  const soldier = cleanState("soldier");
  soldier.day = 15; soldier.goalDay = 40;
  soldier.buildingLevels.rainCollector = 2; soldier.buildingLevels.fireStarter = 2;
  soldier.buildingLevels.garden = 1; soldier.buildingLevels.autoCook = 1;
  soldier.buildingLevels.tideNet = 1;
  assert.equal(R.isT1Complete(soldier), false);

  let s = stageState("soldier", x => { x.tech.S4 = true; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.water, 10);
  s = stageState("soldier", x => { x.tech.S5 = true; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.herb, 3);
  s = stageState("soldier", x => { x.tech.S7 = true; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.wood, 2);
  assert.equal(s.res.fiber, 1);
  assert.equal(s.res.clay, 1);
  s = stageState("farmer", x => { x.buildingLevels.garden = 1; x.tech["O-FARM"] = true; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.foods.filter(f => f.kind === "fruit").reduce((a, b) => a + b.count, 0), 15);
  s = stageState("butcher");
  s.tech["O-BUT"] = true;
  assert.equal(R.getSmokedShelfLife(s), 8);
  s.buildingLevels.smokehouse = 1;
  assert.equal(R.getSmokedShelfLife(s), 12);
});

test("v3 存档迁移：14 天切片升级为 365 天并补齐天气字段", () => {
  const old = clone(R.createNewGame(12345));
  old.version = 3; old.goalDay = 14; old.day = 6; old.season = "autumn";
  delete old.landingSeason; delete old.weather; delete old.weatherForecast;
  const migrated = R.migrateSave(old);
  assert.equal(migrated.version, D.meta.saveVersion);
  assert.equal(migrated.goalDay, 365);
  assert.equal(migrated.landingSeason, "autumn");
  assert.ok(D.weather[migrated.weather]);
  assert.equal(migrated.weatherForecast, null);
});

test("365 天：四季按 91 天轮转，夏冬规则与天气状态可读取", () => {
  const s = R.createNewGame(12345, { goalDay: 365 });
  const order = D.seasonOrder;
  const start = order.indexOf(s.landingSeason);
  assert.equal(R.getSeasonForDay(s, 1), order[start]);
  assert.equal(R.getSeasonForDay(s, 92), order[(start + 1) % 4]);
  assert.equal(R.getSeasonForDay(s, 183), order[(start + 2) % 4]);
  assert.equal(R.getSeasonForDay(s, 274), order[(start + 3) % 4]);
  assert.equal(R.getSeasonForDay(s, 365), order[start]);
  assert.equal(R.getWeatherForDay(s, 274), R.getWeatherForDay(s, 274));
  assert.ok(D.weather[R.getWeatherForDay(s, 274)]);
  assert.equal(R.getWaterNeed({ ...s, season: "summer" }), 2);
  assert.equal(R.getWaterNeed({ ...s, season: "winter" }), 1);
  assert.ok(R.getWinterWarmth({ ...cleanState(), season: "winter" }, true) >= 1);
});

test("365 天自动化流程：从第 15 天走到第 365 天并触发终点结局", () => {
  const s = R.createNewGame(7, { goalDay: 365 });
  s.day = 15; s.landingSeason = R.getSeasonForDay(s, 15); s.season = s.landingSeason;
  s.weather = "clear"; s.weatherForecast = null;
  Object.assign(s.buildingLevels, {
    rainCollector: 2, autoNet: 1, garden: 1, autoCook: 1, fireStarter: 2,
    warehouse: 2, stoneWorkshop: 1
  });
  s.shelter = 1; s.fire = true; s.hp = s.maxHp; s.stress = 0;
  s.res.wood = 20; s.res.water = 20;
  assert.equal(R.startAutomationPhase(s).ok, true);
  const seenSeasons = new Set();
  let events = 0, guard = 0;
  while (!s.over && guard++ < 20000) {
    seenSeasons.add(s.season);
    if (s.pendingEvent) {
      const ev = R.getPendingEvent(s);
      const res = R.resolveEvent(s, ev.choices[0].id);
      events += 1;
      assert.equal(res.ok, true);
      continue;
    }
    const damaged = Object.keys(s.damagedBuildings || {}).filter(k => s.damagedBuildings[k] && R.getBuildingLevel(s, k) > 0);
    if (damaged.length && (s.res.wood || 0) >= 2 && s.ap > 0) {
      assert.equal(R.doAction(s, "repair").ok, true);
      continue;
    }
    if (s.ap <= 0) {
      const res = R.finishAutomationStage(s);
      assert.equal(res.ok, true);
      continue;
    }
    assert.equal(R.doAction(s, "rest").ok, true);
  }
  assert.equal(s.day, 365);
  assert.equal(s.over.type, "win");
  assert.equal(s.over.day, 365);
  assert.equal(s.over.endingId, "E-R1");
  assert.ok(events > 50, `365 天只触发了 ${events} 个事件`);
  assert.ok(seenSeasons.has("winter"), "365 天流程没有经历冬季");
});

test("多救援结局路由：信标/新舟/屿民/铁鲸按完成路线解锁", () => {
  const s = cleanState();
  assert.equal(R.chooseFinalEnding(s).id, "E-R1");
  s.flags.projectTideBeacon = true;
  assert.equal(R.chooseFinalEnding(s).id, "E-R2");
  s.flags.projectNewBoat = true;
  assert.equal(R.chooseFinalEnding(s).id, "E-R4");
  s.flags.projectNewBoat = false;
  s.flags.projectTidePact = true; s.nativeFlags.alliance = true;
  assert.equal(R.chooseFinalEnding(s).id, "E-R3");
  s.flags.projectTidePact = false; s.nativeFlags.alliance = false;
  s.flags.projectIronWhale = true;
  assert.equal(R.chooseFinalEnding(s).id, "E-R5");
  assert.ok(R.chooseFinalEnding(s).epilogue);
  assert.ok(R.getAvailableRescueEndings(s).includes("E-R1"));
  assert.ok(R.getAvailableRescueEndings(s).includes("E-R5"));
});

test("T2 设施：引水渠/药圃/夜巡铃生效，受损设施失效并可修缮", () => {
  let s = stageState("soldier", x => { x.buildingLevels.waterChannel = 1; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.water, 10);
  s = stageState("soldier", x => { x.buildingLevels.herbGarden = 1; });
  assert.equal(R.finishAutomationStage(s).ok, true);
  assert.equal(s.res.herb, 6);
  const base = cleanState();
  base.buildingLevels.nightBell = 0;
  const bell = cleanState(); bell.buildingLevels.nightBell = 1;
  assert.ok(R.getShelterRaidDamage(bell) < R.getShelterRaidDamage(base));
  assert.ok(R.getNightRaidChance(bell) < R.getNightRaidChance(base));

  s = cleanState();
  s.buildingLevels.autoNet = 1; s.buildingLevels.rainCollector = 2; s.buildingLevels.garden = 1;
  s.buildingLevels.autoCook = 1; s.buildingLevels.fireStarter = 2;
  s.damagedBuildings.autoNet = true;
  assert.equal(R.isT1Complete(s), false);
  s.res.wood = 2;
  assert.equal(R.getActionInfo(s, "repair").enabled, true);
  assert.equal(R.doAction(s, "repair").ok, true);
  assert.equal(s.damagedBuildings.autoNet, undefined);
  assert.equal(R.isT1Complete(s), true);
});

test("完整版内容：172 个事件节点、46 个配方与分组计数", () => {
  assert.equal(Object.keys(D.fullEvents).length, 172);
  assert.deepEqual(D.fullEventGroups, {
    daily: 36, weather: 16, main: 20, night: 10, native: 18,
    origin: 32, rescue: 20, collection: 20
  });
  assert.equal(D.recipes.length, 46);
  const full = Object.values(D.fullEvents);
  assert.equal(full.filter(e => e.legacyAlias).length, 10);
  assert.ok(full.every(e => e.choices.length >= 2 && e.text && e.image));
});

test("提前离岛：完成信标路线后可在第 365 天前启程", () => {
  const s = cleanState();
  s.goalDay = 365; s.day = 100; s.landingSeason = s.season;
  s.flags.projectTideBeacon = true;
  assert.equal(R.getActionInfo(s, "depart").enabled, true);
  const res = R.doAction(s, "depart");
  assert.equal(res.ok, true);
  assert.equal(s.over.type, "win");
  assert.equal(s.over.endingId, "E-R2");
  assert.equal(s.over.day, 100);
  assert.ok(s.over.originEpilogue);
});

test("线索簿：12 条线索都有来源与用途；陶土脉/石构被动生效", () => {
  const s = cleanState();
  s.clues = { reefNet: true, clayVein: true, stoneCraft: true };
  s.tech.S1 = true;
  const rows = R.getClueBookRows(s);
  assert.equal(rows.length, 12);
  assert.ok(rows.every(r => r.source && (r.techs.length || r.passive)));
  const reef = rows.find(r => r.id === "reefNet");
  assert.equal(reef.known, true);
  assert.ok(reef.techs.some(t => t.id === "S1" && t.researched));
  assert.ok(rows.find(r => r.id === "clayVein").passive.includes("陶土"));
  assert.ok(rows.find(r => r.id === "stoneCraft").passive.includes("采石"));

  s.location = "valley"; s.ap = 3; s.res.clay = 0;
  assert.equal(R.doAction(s, "valleyClay").ok, true);
  assert.equal(s.res.clay, 3); // 2 + 陶土脉线索 1
  const m = cleanState("soldier");
  m.clues.stoneCraft = true;
  assert.equal(R.getStoneYield(m), 2); // 基础 1 + 石构技艺 1
});

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) { console.log(JSON.stringify(failures, null, 2)); process.exitCode = 1; }
