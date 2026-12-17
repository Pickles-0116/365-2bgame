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
  s.season = "spring";
  s.fire = false; s.shelter = 0; s.smokeRack = false; s.traps = 0; s.tent = false; s.pelt = false;
  s.warehouse = false; s.fireStarter = false; s.rainCollector = false;
  s.buildingLevels = { warehouse: 0, smokeRack: 0, rainCollector: 0, fireStarter: 0, autoNet: 0, garden: 0, autoCook: 0, researchBench: 0 };
  s.res = { wood: 0, stone: 0, fiber: 0, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0, scrap: 0, seed: 0, clay: 0 };
  s.tech = {}; s.clues = {};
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
  const st = cleanState(); st.fat = 24; st.protein = 30; st.hp = 60; st.maxHp = 100; st.fire = false; st.res.water = 1; addFruit(st, 1);
  const { s } = findQuiet(st, (x) => R.finishDay(x, x.foods[0].id), ["海浪送来的物资", "春寒侵体", "野兽夜袭"]);
  assert.equal(s.fat, 24 + 4 - 6); // 24 + 4 − 6 = 22，未触发营养不良
  // 再用一个更低脂肪的开局，确定进入营养不良
  const st2 = cleanState(); st2.fat = 15; st2.hp = 60; st2.fire = false; st2.res.water = 1; addFruit(st2, 1);
  const r2 = findQuiet(st2, (x) => R.finishDay(x, x.foods[0].id));
  assert.equal(r2.s.fat, 15 + 4 - 6); // 13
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
  assert.equal(s.res.clay, 3);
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

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) { console.log(JSON.stringify(failures, null, 2)); process.exitCode = 1; }
