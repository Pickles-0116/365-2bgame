/*
 * 垂直切片的自动试玩策略（只用于数值模拟与浏览器回归测试）。
 * 不参与正式游戏界面；它只通过 rules.js 的公开接口做决策。
 */
"use strict";

function chooseFireMethod(state, R) {
  const options = R.getFireOptions(state).filter(o => o.usable);
  options.sort((a, b) => b.chance - a.chance);
  return options.length ? options[0].id : null;
}

function chooseMeal(state, R) {
  const meals = R.getMealOptions(state);
  if (!meals.length) return null;
  let best = null;
  let bestScore = -Infinity;
  for (const m of meals) {
    let score = m.heal * 3 + m.protein * 0.15 + m.fat * 0.55;
    if (m.rawRisk > 0) score -= 60 * m.rawRisk;
    if (m.daysLeft <= 1) score -= 0.6;       // 快过期的先吃，减少浪费
    if (m.daysLeft >= 3) score += 0.15;
    if (m.stress < 0) score += 1.5;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best ? best.id : null;
}

function chooseSicknessTreatment(state, R) {
  if (!state.status.sickness) return null;
  const options = R.getTreatOptions(state).filter(o => o.available && o.target === "sickness");
  if (!options.length) return null;
  const antibiotic = options.find(o => o.method === "antibiotic");
  if (antibiotic) return antibiotic.method;
  const herbal = options.find(o => o.method === "herbalSickness");
  if (herbal) return herbal.method;
  return null;
}

function bestFoodAction(state, R) {
  const hasRod = R.hasTool(state, "rod");
  const gChance = R.getGatherChance(state);
  const fChance = hasRod ? R.getFishChance(state) : 0;
  if (!hasRod) return { type: "action", location: "jungle", actionId: "gather" };
  // 脂肪偏低时偏向鱼类；否则选成功率更高的方式。
  if (state.fat < 35) return { type: "action", location: "reef", actionId: "fish" };
  if (gChance >= fChance) return { type: "action", location: "jungle", actionId: "gather" };
  return { type: "action", location: "reef", actionId: "fish" };
}

function decide(state, R, D) {
  if (state.over) return { type: "done" };
  if (state.phase === "automation") {
    if (state.ap <= 0) return { type: "endDay" };
    // P1 开发模拟：自动化阶段用「搜查信息」消耗阶段 AP；规则测试/E2E 会验收更具体的操作。
    return { type: "action", location: "camp", actionId: "searchInfo" };
  }
  if (state.ap <= 0) return { type: "endDay" };
  const ap = state.ap;
  const origin = R.getOrigin(state);
  const water = state.res.water || 0;
  const wood = state.res.wood || 0;
  const fiber = state.res.fiber || 0;
  const stone = state.res.stone || 0;
  const fire = !!state.fire;
  const invUsed = R.getInventoryUsed(state);
  const invCap = R.getInventoryCap(state);
  const invFree = invCap - invUsed;
  const options = R.getMealOptions(state);
  const foodCount = options.reduce((sum, f) => sum + f.count, 0);
  const safeMeals = options.filter(m => m.rawRisk === 0);
  const riskyMeals = options.filter(m => m.rawRisk > 0);
  const recipes = R.getRecipes(state);
  const rec = (id) => recipes.find(r => r.id === id);
  const can = (id) => { const r = rec(id); return !!(r && r.available); };
  const craft = (id) => ({ type: "action", location: "camp", actionId: "craft", params: { recipeId: id } });
  const fireNext = () => ({ type: "action", location: "camp", actionId: "lightFire", params: { method: chooseFireMethod(state, R) } });
  const boil = () => ({ type: "action", location: "camp", actionId: "boil" });
  const chop = () => ({ type: "action", location: "jungle", actionId: "chop" });
  const fiberAct = () => ({ type: "action", location: "jungle", actionId: "fiber" });
  const mine = () => ({ type: "action", location: "reef", actionId: "mine" });

  // 生病时尽量优先治疗，避免每晚 −10 体力拖垮整局。
  if (state.status.sickness) {
    const method = chooseSicknessTreatment(state, R);
    if (method) return { type: "action", location: "camp", actionId: "treat", params: { method } };
  }

  // 背包已满：先想办法扩容，否则结束今天，让消耗腾出空间。
  if (invFree <= 0) {
    if (!state.warehouse && can("warehouse")) return craft("warehouse");
    return { type: "endDay" };
  }

  // 1) 今晚的饮水与火种
  if (!fire && water <= 0 && ap >= 2) return fireNext();
  if (fire && water <= 0) return boil();
  if (!fire && riskyMeals.length > 0 && safeMeals.length === 0 && ap >= 1) {
    // 只有生肉可吃：先生火，晚餐就能烤熟。
    return fireNext();
  }

  // 2) 晚餐不能没有着落
  if (foodCount <= 0) return bestFoodAction(state, R);

  // 3) 火种续燃与基础木柴储备
  if (wood < 2) return chop();

  // 4) 居所：有火时多留 2 份木材作缓冲
  if (state.shelter < 1 && can("shelter") && wood >= (fire ? 5 : 3)) return craft("shelter");

  // 4b) 储物仓库：容量吃紧或进入中盘后，开始准备扩容。
  if (!state.warehouse) {
    const pressure = invFree <= 8 || state.day >= 5;
    if (pressure) {
      if (can("warehouse")) return craft("warehouse");
      if (stone < 3) return mine();
      if (fiber < 3) return fiberAct();
      if (wood < 5) return chop();
    }
  }

  // 5) 陷阱：提供被动肉食与兽皮
  const trapAvailable = rec("trap") && rec("trap").available;
  if (trapAvailable && state.traps < R.getTrapMax(state) && wood >= (fire ? 5 : 3)) return craft("trap");

  // 6) 有水有火时，尽量让淡水有一点缓冲
  if (fire && water < 2 && ap >= 1) return boil();

  // 7) 鱼竿：没有鱼竿就凑材料做一把，增加食物来源与脂肪
  if (!R.hasTool(state, "rod")) {
    if (can("rod") && fiber >= 2 && wood >= (fire ? 2 : 1)) return craft("rod");
    if (fiber < 2 && wood >= (fire ? 2 : 1)) return fiberAct();
  }

  // 8) 额外食物储备
  if (foodCount < 3) return bestFoodAction(state, R);

  // 9) 烟熏架：让肉类保存更久
  if (!state.smokeRack && can("smokeRack") && wood >= (fire ? 6 : 4) && (state.traps > 0 || state.stats.huntsWon > 0)) {
    return craft("smokeRack");
  }

  // 10) 更宽裕的水与木柴
  if (fire && water < 3) return boil();
  if (fiber < 2) return fiberAct();
  if (wood < 4) return chop();

  // 11) 身体与精神恢复
  const restInfo = R.getActionInfo(state, "rest");
  if (restInfo.enabled && (state.hp < state.maxHp - 5 || state.stress >= 50)) {
    return { type: "action", location: "camp", actionId: "rest" };
  }

  // 12) 继续囤积食物与水
  if (foodCount < 5) return bestFoodAction(state, R);
  if (fire && water < 4) return boil();
  if (fiber < 4) return fiberAct();
  if (wood < 6) return chop();
  if (R.getActionInfo(state, "rest").enabled) return { type: "action", location: "camp", actionId: "rest" };
  return bestFoodAction(state, R);
}

module.exports = { decide, chooseMeal, chooseFireMethod, chooseSicknessTreatment };
