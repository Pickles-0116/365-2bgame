/*
 * 《荒岛求生 365 天》垂直切片规则引擎
 * 纯逻辑 + 可播种 RNG，不依赖 DOM；浏览器中挂到 window.IslandRules，Node 中可 require。
 * 所有会改变游戏状态的操作都在这里发生，UI 只负责展示与收集选择。
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./data.js"));
  } else {
    root.IslandRules = factory(root.GAME_DATA);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (DATA) {
  "use strict";

  const D = DATA;
  const M = DATA.meta;
  const EPS = 1e-9;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pct(p) { return Math.round(p * 100) + "%"; }

  function hashSeed(seed) {
    if (typeof seed === "number" && Number.isFinite(seed)) return seed >>> 0;
    let h = 2166136261 >>> 0;
    for (const ch of String(seed)) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // mulberry32：RNG 状态直接保存在 state 里，随存档一起持久化。
  function rand(state) {
    let t = state.rngState = (state.rngState + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function roll(state, p) { return rand(state) < p; }
  function pick(state, arr) { return arr[Math.floor(rand(state) * arr.length)]; }

  function weightedSample(state, items, n, weightOf) {
    const pool = items.slice();
    const out = [];
    while (out.length < n && pool.length) {
      let total = 0;
      for (const it of pool) total += weightOf(it);
      let r = rand(state) * total;
      let idx = 0;
      for (; idx < pool.length - 1; idx++) {
        r -= weightOf(pool[idx]);
        if (r < 0) break;
      }
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }

  function getOrigin(state) {
    return D.origins.find(o => o.id === state.originId) || D.origins[0];
  }
  function getBeast(id) { return D.beasts.find(b => b.id === id) || null; }
  function hasTool(state, id) { return !!(state.tools && state.tools[id]); }
  function getTrapMax(state) { return getOrigin(state).trapMax || 1; }
  function isMalnourished(state) { return state.fat < 20; }
  function isAnxious(state) { return state.stress >= 70; }
  function isDepressed(state) { return state.stress >= 90; }

  function getWeaponBonus(state) {
    let best = 0;
    for (const [id, def] of Object.entries(D.tools)) {
      if (hasTool(state, id) && def.weaponBonus) best = Math.max(best, def.weaponBonus);
    }
    return best;
  }
  function hasAnyWeapon(state) { return getWeaponBonus(state) > 0; }
  function getCombatTierValue(state) { return D.tiers[getOrigin(state).combat] || D.tiers.C; }

  function shiftTier(tier, n) {
    const idx = D.tierOrder.indexOf(tier) + n;
    return D.tierOrder[clamp(idx, 0, D.tierOrder.length - 1)];
  }
  function growAbility(state, key) {
    const cap = state.abilityCaps[key];
    if (state.abilities[key] < cap - EPS) {
      state.abilities[key] = Math.min(cap, state.abilities[key] + M.abilityGrowth);
      return true;
    }
    return false;
  }

  function log(state, text, kind) {
    state.journal.push({ day: state.day, text, kind: kind || "info" });
    if (state.journal.length > 160) state.journal.shift();
  }
  function addRes(state, key, n) {
    state.res[key] = (state.res[key] || 0) + n;
  }
  function applyGrant(state, grant) {
    if (!grant) return;
    if (grant.res) for (const [k, n] of Object.entries(grant.res)) addRes(state, k, n);
    if (grant.perk) state[grant.perk] = true;
  }
  function applyDamage(state, amount, cause) {
    if (state.over) return;
    state.hp -= amount;
    if (state.hp <= 0) {
      state.hp = 0;
      state.over = { type: "dead", cause, day: state.day };
      log(state, `第 ${state.day} 天，你因${cause}倒下了。`, "bad");
    }
  }
  function failure(text, title) {
    return { ok: false, title: title || "无法行动", text, lines: [], tone: "bad", icon: "warning" };
  }
  function makeOutcome(title, text, lines, tone, icon) {
    return { ok: true, title, text, lines: (lines || []).filter(Boolean), tone: tone || "neutral", icon: icon || "star" };
  }
  function beginAP(state) {
    state.ap -= 1;
    state.stats.actions += 1;
  }

  // ------------------------------ 食物 ------------------------------
  function shelfLifeFor(kind, preserve) {
    if (kind === "fruit") return D.foods.shelfLife.fruit;
    if (preserve === "smoked") return D.foods.shelfLife.smoked;
    return kind === "fish" ? D.foods.shelfLife.rawFish : D.foods.shelfLife.rawMeat;
  }
  function addFoodStack(state, opts) {
    const count = opts.count;
    if (!count || count <= 0) return null;
    const life = opts.shelfLife || shelfLifeFor(opts.kind, opts.preserve);
    const acquiredDay = opts.acquiredDay || state.day;
    const existing = state.foods.find(f =>
      f.kind === opts.kind && f.label === opts.label && f.grade === opts.grade &&
      f.preserve === opts.preserve && f.acquiredDay === acquiredDay && f.shelfLife === life
    );
    if (existing) { existing.count += count; return existing; }
    const stack = {
      id: state.nextFoodId++, kind: opts.kind, label: opts.label, grade: opts.grade,
      preserve: opts.preserve, count, acquiredDay, shelfLife: life
    };
    state.foods.push(stack);
    return stack;
  }
  function foodName(stack) {
    return (stack.preserve === "smoked" ? "熏" : "") + stack.label;
  }
  function foodDaysLeft(state, stack) {
    const expiry = stack.acquiredDay + stack.shelfLife - 1;
    return expiry - state.day + 1;
  }
  function getFoodValues(stack) {
    if (stack.kind === "fruit") return Object.assign({}, D.foods.fruit);
    if (stack.kind === "fish") return Object.assign({}, D.foods.fish);
    return Object.assign({ protein: 25 }, D.foods.meatGrades[stack.grade] || D.foods.meatGrades.C);
  }
  function getMealPreview(state, stack) {
    const vals = getFoodValues(stack);
    const isFlesh = stack.kind === "meat" || stack.kind === "fish";
    const willCook = isFlesh && stack.preserve === "raw" && !!state.fire;
    const rawRisk = isFlesh && stack.preserve === "raw" && !state.fire && !state.status.sickness ? M.rawFoodSickness : 0;
    const mal = isMalnourished(state);
    const heal = mal ? Math.floor(vals.heal / 2) : vals.heal;
    let methodLabel = "直接食用";
    if (isFlesh) {
      if (willCook) methodLabel = "篝火烤熟";
      else if (stack.preserve === "smoked") methodLabel = "熏制即食";
      else methodLabel = "生食";
    }
    return {
      id: stack.id, name: foodName(stack), kind: stack.kind, grade: stack.grade,
      preserve: stack.preserve, count: stack.count,
      icon: stack.kind === "fruit" ? "fruit" : stack.kind === "fish" ? "fish" : "meat",
      daysLeft: foodDaysLeft(state, stack), healBase: vals.heal, heal, healHalved: mal,
      protein: vals.protein, fat: vals.fat, stress: vals.stress || 0,
      rawRisk, methodLabel, cooked: !isFlesh || willCook || stack.preserve === "smoked"
    };
  }
  function getMealOptions(state) {
    return state.foods
      .filter(f => f.count > 0 && foodDaysLeft(state, f) >= 1)
      .map(f => getMealPreview(state, f))
      .sort((a, b) => a.daysLeft - b.daysLeft || a.id - b.id);
  }
  function getRawFoodCount(state) {
    return state.foods.filter(f => f.preserve === "raw" && (f.kind === "meat" || f.kind === "fish"))
      .reduce((sum, f) => sum + f.count, 0);
  }

  // ------------------------------ 开局 ------------------------------
  function generateHuntOffers(state) {
    return weightedSample(state, D.beasts, 3, b => b.weight).map(b => b.id);
  }
  function createNewGame(seedInput) {
    const seed = hashSeed(seedInput === undefined || seedInput === null ? Date.now() : seedInput);
    const state = {
      version: M.saveVersion,
      seed,
      rngState: seed,
      day: 1,
      ap: M.apPerDay,
      location: "camp",
      over: null,
      pendingEvent: null,
      originId: null,
      fireToolId: null,
      forageToolId: null,
      survivalToolId: null,
      fireTools: {},
      tools: {},
      fire: false,
      tent: false,
      pelt: false,
      shelter: 0,
      smokeRack: false,
      traps: 0,
      res: {
        wood: M.startingWood, stone: 0, fiber: 0, herb: 0, water: 0,
        hide: 0, bandage: 0, antibiotic: 0
      },
      foods: [],
      nextFoodId: 1,
      hp: 1,
      maxHp: 1,
      stress: M.startingStress,
      protein: M.startingProtein,
      fat: M.startingFat,
      abilities: {},
      abilityCaps: {},
      status: { sickness: null, injury: null },
      huntOffers: [],
      flags: { wreckDone: false, guideSeen: false },
      stats: {
        actions: 0, fruits: 0, herbs: 0, wood: 0, fish: 0, huntsWon: 0, huntsFailed: 0,
        meat: 0, hides: 0, meals: 0, smoked: 0, builds: 0, toolsCrafted: 0,
        fireLights: 0, waterBoiled: 0, nightRaids: 0, raidsWon: 0, trapsCaught: 0, events: 0
      },
      journal: []
    };

    // 出身
    const origin = pick(state, D.origins);
    state.originId = origin.id;
    state.maxHp = D.hpByStamina[origin.stamina];
    state.hp = state.maxHp;

    // 能力：初始全部 C 档，出身技能 +1 档
    for (const key of Object.keys(D.abilities)) state.abilities[key] = D.tiers.C;
    for (const [key, n] of Object.entries(origin.abilityTierBonus || {})) {
      state.abilities[key] = D.tiers[shiftTier("C", n)];
    }
    for (const key of Object.keys(D.abilities)) {
      state.abilityCaps[key] = Math.min(D.tiers.S, state.abilities[key] + M.abilityGrowthCap);
    }

    // 三池工具：生火类 / 觅食类 / 生存保障类各随机 1 件
    const fireId = pick(state, D.firePool);
    state.fireToolId = fireId;
    state.fireTools[fireId] = { uses: D.fireTools[fireId].uses };

    const forageId = pick(state, D.foragePool);
    state.forageToolId = forageId;
    state.tools[forageId] = true;
    if (origin.startsWithAxe) state.tools.axe = true;

    const survivalId = pick(state, D.survivalPool);
    state.survivalToolId = survivalId;
    applyGrant(state, D.survivalTools[survivalId].grant);

    // 开局物资与食物
    addFoodStack(state, {
      kind: "fruit", label: "野果", grade: "-", preserve: "fresh",
      count: M.startingFruit, acquiredDay: 1, shelfLife: D.foods.shelfLife.fruit
    });
    state.huntOffers = generateHuntOffers(state);

    log(state, "潮水把你冲上了无名岛。先确认火、水和食物。", "info");
    log(state, `你是${origin.name}，带着${D.fireTools[fireId].name}、${D.tools[forageId].name}和${D.survivalTools[survivalId].name}开始了求生。`, "info");
    return state;
  }

  // ------------------------------ 判定预览 ------------------------------
  function getGatherChance(state) {
    let p = M.seasonGather * (0.70 + state.abilities.plant);
    if (isAnxious(state)) p *= 0.9;
    return clamp(p, 0, 0.95);
  }
  function getFishChance(state) {
    let p = 0.50 + (getOrigin(state).fishingBonus || 0);
    if (isAnxious(state)) p *= 0.9;
    return clamp(p, 0, 0.95);
  }
  function getBoilExtraChance(state) { return clamp(state.abilities.purify, 0, 0.95); }
  function getChopYield(state) { return 2 + (hasTool(state, "axe") ? 1 : 0); }
  function fireChance(state, methodId) {
    if (methodId === "lighter") return 1;
    let p = 0;
    if (methodId === "flint") p = state.abilities.fire + D.fireTools.flint.bonus;
    else if (methodId === "matches") p = D.fireTools.matches.baseChance;
    else if (methodId === "drill") p = state.abilities.fire * D.fireDrill.chanceFactor;
    else return 0;
    if (isAnxious(state)) p *= 0.9;
    return clamp(p, 0, 0.95);
  }
  function getFireOptions(state) {
    const out = [];
    for (const id of D.firePool) {
      if (!state.fireTools[id]) continue;
      const def = D.fireTools[id];
      const ft = state.fireTools[id];
      const usable = ft.uses === null || ft.uses > 0;
      out.push({
        id, name: def.name, icon: def.icon, desc: def.desc,
        chance: usable ? fireChance(state, id) : 0, uses: ft.uses, usable,
        reason: usable ? "" : "已经用完"
      });
    }
    out.push({
      id: "drill", name: D.fireDrill.name, icon: D.fireDrill.icon,
      desc: D.fireDrill.desc, chance: fireChance(state, "drill"),
      uses: null, usable: true, reason: ""
    });
    return out;
  }
  function getHuntChance(state, beastOrId) {
    const b = typeof beastOrId === "string" ? getBeast(beastOrId) : beastOrId;
    if (!b) return 0;
    return clamp(0.5 + getCombatTierValue(state) - D.tiers[b.threat] + getWeaponBonus(state), 0, 0.95);
  }
  function getHuntOffers(state) {
    return state.huntOffers.map(id => getBeast(id)).filter(Boolean);
  }

  function getActionInfo(state, actionId) {
    if (state.over) return { enabled: false, reason: "求生已结束", meta: "求生已结束" };
    if (state.ap <= 0) return { enabled: false, reason: "今日行动点已用尽", meta: "行动点不足" };
    const ok = meta => ({ enabled: true, reason: "", meta });
    const no = reason => ({ enabled: false, reason, meta: reason });
    switch (actionId) {
      case "lightFire":
        return state.fire ? no("火种正在燃烧") : ok("选择取火方式");
      case "boil":
        return state.fire ? ok(`2 水 · ${pct(getBoilExtraChance(state))} 额外 +1`) : no("需要火种");
      case "pickWood":
        return ok("+1 木材");
      case "craft":
        return ok("建造 / 制作");
      case "smoke":
        if (!state.smokeRack) return no("需要熏肉架");
        if (!state.fire) return no("需要火种");
        if (getRawFoodCount(state) <= 0) return no("没有生食");
        return ok("生食 → 烟熏");
      case "rest": {
        const heal = state.status.injury ? 10 : 8;
        if (state.hp >= state.maxHp && state.stress <= 0) return no("状态很好");
        return ok(`+${heal} 体力 · 压力 −5`);
      }
      case "treat": {
        if (!state.status.sickness && !state.status.injury) return no("当前无需治疗");
        const opts = getTreatOptions(state);
        return opts.some(o => o.available) ? ok("处理状态") : no("没有可用药品");
      }
      case "gather":
        return ok(`成功率 ${pct(getGatherChance(state))}`);
      case "chop":
        return ok(`+${getChopYield(state)} 木材`);
      case "fiber":
        return ok("+1 线材");
      case "mine":
        return ok("+1 石材");
      case "hunt":
        if (state.status.injury) return no("负伤中，无法狩猎");
        if (!hasAnyWeapon(state)) return no("需要武器");
        return ok("选择今日猎物");
      case "fish":
        if (!hasTool(state, "rod")) return no("需要鱼竿");
        return ok(`成功率 ${pct(getFishChance(state))}`);
      default:
        return no("未知行动");
    }
  }

  function getRecipeRows(state) {
    return D.recipes.map(r => {
      const costItems = Object.entries(r.cost).map(([key, need]) => ({
        key, name: D.resources[key].name, icon: D.resources[key].icon,
        have: state.res[key] || 0, need, ok: (state.res[key] || 0) >= need
      }));
      let ownedReason = "";
      if (r.target === "shelter" && state.shelter >= 1) ownedReason = "已经拥有居所";
      else if (r.target === "smokeRack" && state.smokeRack) ownedReason = "已经拥有熏肉架";
      else if (r.target === "tool" && hasTool(state, r.toolId)) ownedReason = "已经拥有";
      else if (r.target === "trap" && state.traps >= getTrapMax(state)) ownedReason = `陷阱已达上限（${getTrapMax(state)} 个）`;
      const costOk = costItems.every(c => c.ok);
      const available = !ownedReason && costOk;
      return {
        ...r, costItems, available,
        reason: ownedReason || (!costOk ? "材料不足" : ""),
        chance: r.skill ? state.abilities[r.skill] : 1,
        skillName: r.skill ? D.abilities[r.skill].name : null
      };
    });
  }

  function getTreatOptions(state) {
    const opts = [];
    if (state.status.injury) {
      const hasBandage = (state.res.bandage || 0) > 0;
      const hasHerb = (state.res.herb || 0) > 0;
      opts.push({
        method: "bandage", target: "injury", name: "用绷带包扎", icon: "bandage",
        available: hasBandage, chance: 1, desc: "立即治愈负伤，消耗 1 条绷带", reason: hasBandage ? "" : "没有绷带"
      });
      opts.push({
        method: "herbInjury", target: "injury", name: "用草药外敷", icon: "herb",
        available: hasHerb, chance: 1, desc: "立即治愈负伤，消耗 1 份草药", reason: hasHerb ? "" : "没有草药"
      });
    }
    if (state.status.sickness) {
      const hasAntibiotic = (state.res.antibiotic || 0) > 0;
      const hasTwoHerbs = (state.res.herb || 0) >= 2;
      const doc = !!getOrigin(state).doctorCure;
      const herbChance = doc ? 1 : state.abilities.plant;
      opts.push({
        method: "antibiotic", target: "sickness", name: "服用抗生素", icon: "medicine",
        available: hasAntibiotic, chance: 1, desc: "立即治愈疾病，消耗 1 粒抗生素", reason: hasAntibiotic ? "" : "没有抗生素"
      });
      opts.push({
        method: "herbalSickness", target: "sickness", name: "煎服草药 ×2", icon: "herb",
        available: hasTwoHerbs, chance: herbChance,
        desc: doc ? "医生出身：必定治愈，消耗 2 份草药" : `草木识别判定：成功治愈；失败只消耗 1 份草药`,
        reason: hasTwoHerbs ? "" : "需要 2 份草药"
      });
    }
    return opts;
  }

  function getTonightWarnings(state) {
    const warnings = [];
    if (state.over) return warnings;
    const hasFood = state.foods.some(f => f.count > 0 && foodDaysLeft(state, f) >= 1);
    if ((state.res.water || 0) <= 0) warnings.push("今晚没有淡水：入夜将 −30 体力");
    if (!hasFood) warnings.push("今晚没有食物：入夜将 −20 体力");
    if (state.fire && (state.res.wood || 0) <= 0) warnings.push("没有木材添火：今晚火种会熄灭");
    return warnings;
  }

  // ------------------------------ 执行行动 ------------------------------
  function doAction(state, actionId, params) {
    params = params || {};
    if (state.over) return failure("这局求生已经结束。", "无法行动");
    if (state.ap <= 0) return failure("今日行动点已用尽，先结束今天吧。", "行动点不足");

    switch (actionId) {
      case "lightFire": {
        if (state.fire) return failure("火种正在燃烧。", "无法生火");
        const opt = getFireOptions(state).find(o => o.id === params.method);
        if (!opt || !opt.usable) return failure("这个取火方式现在不可用。", "无法生火");
        beginAP(state);
        const ft = state.fireTools[params.method];
        if (ft && ft.uses !== null) ft.uses = Math.max(0, ft.uses - 1);
        if (roll(state, opt.chance)) {
          state.fire = true;
          growAbility(state, "fire");
          state.stats.fireLights += 1;
          log(state, `用${opt.name}生起了火。`, "good");
          return makeOutcome("火种燃起", `你用${opt.name}点亮了营地篝火。`, [], "good", "fire");
        }
        log(state, `用${opt.name}生火失败。`, "bad");
        return makeOutcome("生火失败", `${opt.name}没能点着，再试一次需要新的行动点。`, [], "bad", "fire");
      }
      case "boil": {
        if (!state.fire) return failure("需要火种。", "无法煮水");
        beginAP(state);
        let gained = 2;
        addRes(state, "water", 2);
        let extra = false;
        if (roll(state, getBoilExtraChance(state))) {
          extra = true; gained += 1; addRes(state, "water", 1);
          growAbility(state, "purify");
        }
        state.stats.waterBoiled += gained;
        log(state, `煮沸淡水，得到 ${gained} 份。`, "good");
        return makeOutcome(
          "煮水完成",
          extra ? "火焰把水煮沸，还多蒸馏出了一份。" : "火焰把水煮沸，淡水装满了容器。",
          [`淡水 +${gained}${extra ? "（净化额外 +1）" : ""}`], "good", "water"
        );
      }
      case "gather": {
        beginAP(state);
        if (!roll(state, getGatherChance(state))) {
          log(state, "在丛林里转了一圈，什么也没采到。", "bad");
          return makeOutcome("两手空空", "枝叶间没有找到能吃的果实。", [], "bad", "fruit");
        }
        const n = 1 + (getOrigin(state).fruitBonus || 0);
        addFoodStack(state, {
          kind: "fruit", label: "野果", grade: "-", preserve: "fresh",
          count: n, acquiredDay: state.day, shelfLife: D.foods.shelfLife.fruit
        });
        let herbN = 0;
        if (roll(state, M.springHerbChance)) { herbN = 1; addRes(state, "herb", 1); }
        growAbility(state, "plant");
        state.stats.fruits += n;
        state.stats.herbs += herbN;
        const lines = [`野果 +${n}`];
        if (herbN) lines.push("草药 +1");
        log(state, `采摘成功：野果 +${n}${herbN ? "，草药 +1" : ""}。`, "good");
        return makeOutcome("采摘成功", "丛林没有辜负你，藤蔓和灌木间藏着食物。", lines, "good", "fruit");
      }
      case "chop": {
        beginAP(state);
        const n = getChopYield(state);
        addRes(state, "wood", n);
        state.stats.wood += n;
        log(state, `砍柴：木材 +${n}。`, "good");
        return makeOutcome("砍柴归来", "枯枝和倒木被拖回了营地。", [`木材 +${n}`], "good", "wood");
      }
      case "pickWood": {
        beginAP(state);
        addRes(state, "wood", 1);
        state.stats.wood += 1;
        log(state, "在营地边捡到一块冲上岸的浮木：木材 +1。", "good");
        return makeOutcome("捡到浮木", "一块被潮水冲上岸的浮木，正好当柴烧或搭棚子。", ["木材 +1"], "good", "wood");
      }
      case "fiber": {
        beginAP(state);
        addRes(state, "fiber", 1);
        log(state, "剥下了一些结实的藤蔓。", "good");
        return makeOutcome("线材 +1", "藤蔓被撕成柔韧的纤维。", ["线材 +1"], "good", "fiber");
      }
      case "mine": {
        beginAP(state);
        addRes(state, "stone", 1);
        log(state, "在礁石滩敲下一块可用的石头。", "good");
        return makeOutcome("采石完成", "石头沉甸甸的，正好用来做工具。", ["石材 +1"], "good", "stone");
      }
      case "fish": {
        if (!hasTool(state, "rod")) return failure("需要鱼竿。", "无法钓鱼");
        beginAP(state);
        if (roll(state, getFishChance(state))) {
          addFoodStack(state, {
            kind: "fish", label: "鱼肉", grade: "B", preserve: "raw",
            count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.rawFish
          });
          state.stats.fish += 1;
          log(state, "钓到了一条鱼。", "good");
          return makeOutcome("钓到鱼了", "鱼线猛地一沉，你提起一条银亮的鱼。", ["鱼肉 ×1（B 级，生鲜 2 天）"], "good", "fish");
        }
        log(state, "在水边等了很久，鱼没有上钩。", "bad");
        return makeOutcome("鱼儿跑了", "浮漂动了一下，又安静下来。", [], "bad", "fish");
      }
      case "rest": {
        const heal = state.status.injury ? 10 : 8;
        beginAP(state);
        const oldHp = state.hp;
        state.hp = Math.min(state.maxHp, state.hp + heal);
        const healed = state.hp - oldHp;
        const oldStress = state.stress;
        state.stress = Math.max(0, state.stress - 5);
        const lines = [];
        if (healed > 0) lines.push(`体力 +${healed}`);
        if (oldStress > state.stress) lines.push(`压力 −${oldStress - state.stress}`);
        log(state, `在营地休整了一会儿${healed > 0 ? `，体力 +${healed}` : ""}。`, "good");
        return makeOutcome(
          "休整片刻",
          state.status.injury ? "你放慢动作，让伤处得到休息。" : "你靠着树干闭目养神，紧绷的神经松弛下来。",
          lines, "good", "rest"
        );
      }
      case "smoke": {
        if (!state.smokeRack) return failure("需要熏肉架。", "无法熏制");
        if (!state.fire) return failure("需要火种。", "无法熏制");
        const raws = state.foods.filter(f => f.preserve === "raw" && (f.kind === "meat" || f.kind === "fish"));
        if (!raws.length) return failure("没有可以熏制的生食。", "无法熏制");
        beginAP(state);
        let total = 0;
        const converted = raws.map(f => ({ ...f }));
        state.foods = state.foods.filter(f => !(f.preserve === "raw" && (f.kind === "meat" || f.kind === "fish")));
        for (const old of converted) {
          addFoodStack(state, {
            kind: old.kind, label: old.label, grade: old.grade, preserve: "smoked",
            count: old.count, acquiredDay: state.day, shelfLife: D.foods.shelfLife.smoked
          });
          total += old.count;
        }
        state.stats.smoked += total;
        log(state, `熏制了 ${total} 份生食，可保存更久。`, "good");
        return makeOutcome("熏制完成", "烟火慢慢带走水分，肉和鱼的颜色变深了。", [`熏制 ${total} 份 · 保鲜 6 天`], "good", "smoke");
      }
      case "craft": {
        const row = getRecipeRows(state).find(r => r.id === params.recipeId);
        if (!row || !row.available) return failure(row ? row.reason + "。" : "未知配方。", "无法制作");
        beginAP(state);
        if (row.skill && !roll(state, row.chance)) {
          log(state, `${row.name}失败，材料没有损失。`, "bad");
          return makeOutcome(`${row.name}失败`, "这次没有成功。材料没有损失，但行动点已经消耗。", [`${row.skillName}判定失败`], "bad", row.icon);
        }
        if (row.skill) growAbility(state, row.skill);
        for (const c of row.costItems) state.res[c.key] -= c.need;
        if (row.target === "shelter") {
          state.shelter = 1;
          state.stats.builds += 1;
          log(state, "搭建好了居所。", "good");
          return makeOutcome("居所落成", "你用木材和藤蔓搭起了一个能遮风挡雨的棚屋。", ["夜袭伤害降至 18", "每夜体力 +2"], "good", "shelter");
        }
        if (row.target === "smokeRack") {
          state.smokeRack = true;
          state.stats.builds += 1;
          log(state, "搭建好了熏肉架。", "good");
          return makeOutcome("熏肉架搭好了", "木架立在火堆旁，以后可以把生食熏制得更耐放。", ["解锁行动：熏制"], "good", "smoke");
        }
        if (row.target === "trap") {
          state.traps += 1;
          state.stats.builds += 1;
          log(state, "在兽径上布置了陷阱。", "good");
          return makeOutcome("陷阱布置完成", "你把藤蔓和树枝藏在兽径上，剩下的交给运气。", [`陷阱 ${state.traps}/${getTrapMax(state)}`], "good", "trap");
        }
        if (row.target === "tool") {
          state.tools[row.toolId] = true;
          state.stats.toolsCrafted += 1;
          log(state, `制作了${row.name}。`, "good");
          return makeOutcome(`${row.name}制作完成`, "新工具握在手里，你能做的事情更多了。", [row.effect], "good", row.icon);
        }
        return failure("未知配方。", "无法制作");
      }
      case "hunt": {
        if (state.status.injury) return failure("你负伤了，需要先养好伤。", "无法狩猎");
        if (!hasAnyWeapon(state)) return failure("你需要一把武器。", "无法狩猎");
        const beast = getBeast(params.beastId);
        if (!beast || !state.huntOffers.includes(beast.id)) return failure("今天没有遇到这只猎物。", "无法狩猎");
        const chance = getHuntChance(state, beast);
        if (chance < M.huntGate - EPS) return failure("胜率不足 55%，出手太冒险了。", "无法狩猎");
        beginAP(state);
        const origin = getOrigin(state);
        if (roll(state, chance)) {
          let meatN = beast.meatQty + (origin.meatBonus || 0);
          let extra = 0;
          if (roll(state, state.abilities.meat * 0.5)) { extra = 1; meatN += 1; }
          addFoodStack(state, {
            kind: "meat", label: `${beast.name}肉`, grade: beast.meatGrade, preserve: "raw",
            count: meatN, acquiredDay: state.day, shelfLife: D.foods.shelfLife.rawMeat
          });
          let hideN = 0;
          if (hasTool(state, "knife") || roll(state, M.skinChance)) {
            hideN = beast.hideQty;
            addRes(state, "hide", hideN);
          }
          growAbility(state, "meat");
          state.stats.huntsWon += 1;
          state.stats.meat += meatN;
          state.stats.hides += hideN;
          const lines = [`${beast.name}肉 ×${meatN}（${beast.meatGrade} 级 · 生鲜 2 天）`];
          if (hideN > 0) lines.push(`兽皮 ×${hideN}`);
          else lines.push("剥皮失败，没有拿到兽皮");
          if (extra) lines.push("肉类识别：额外分出了 1 份肉");
          log(state, `猎到${beast.name}：肉 ×${meatN}${hideN ? `，兽皮 ×${hideN}` : ""}。`, "good");
          return makeOutcome("狩猎成功", `你击败了${beast.name}，带着收获回到营地。`, lines, "good", beast.icon);
        }
        let dmg = D.threatDamage[beast.threat];
        if (hasTool(state, "bow")) dmg *= D.tools.bow.recoilMult;
        if (origin.recoilMult) dmg *= origin.recoilMult;
        dmg = Math.max(1, Math.round(dmg));
        state.stats.huntsFailed += 1;
        applyDamage(state, dmg, "狩猎受伤");
        const lines = [`体力 −${dmg}`];
        if (!state.over) {
          state.status.injury = { daysLeft: 3 };
          const oldStress = state.stress;
          state.stress = clamp(state.stress + 15, 0, 100);
          lines.push("负伤 3 天：期间无法狩猎");
          if (state.stress > oldStress) lines.push(`压力 +${state.stress - oldStress}`);
          log(state, `狩猎${beast.name}失败，负伤 3 天，体力 −${dmg}。`, "bad");
          return makeOutcome("狩猎失败", `${beast.name}的反击让你受了伤。先养好伤，再想下一步。`, lines, "bad", beast.icon);
        }
        return makeOutcome("狩猎失败", `${beast.name}的反击太过凶猛，你倒在了林间。`, lines, "bad", beast.icon);
      }
      case "treat": {
        const opt = getTreatOptions(state).find(o => o.method === params.method);
        if (!opt || !opt.available) return failure(opt ? opt.reason + "。" : "没有可用的治疗方式。", "无法治疗");
        beginAP(state);
        if (opt.method === "bandage") {
          state.res.bandage -= 1;
          state.status.injury = null;
          log(state, "用绷带包扎了伤口，负伤痊愈。", "good");
          return makeOutcome("包扎完成", "绷带紧紧缠住伤处，疼痛慢慢退去。", ["负伤已治愈"], "good", "bandage");
        }
        if (opt.method === "herbInjury") {
          state.res.herb -= 1;
          state.status.injury = null;
          log(state, "用草药外敷伤处，负伤痊愈。", "good");
          return makeOutcome("草药敷伤", "清凉的草药汁渗进伤口，疼痛明显减轻了。", ["负伤已治愈"], "good", "herb");
        }
        if (opt.method === "antibiotic") {
          state.res.antibiotic -= 1;
          state.status.sickness = null;
          log(state, "服用了抗生素，病好了。", "good");
          return makeOutcome("抗生素起效", "药片吞下去，发热和酸痛很快退去。", ["疾病已治愈"], "good", "medicine");
        }
        if (opt.method === "herbalSickness") {
          state.res.herb -= 2;
          if (roll(state, opt.chance)) {
            state.status.sickness = null;
            log(state, "草药煎剂起效，病好了。", "good");
            return makeOutcome("草药起效", "苦涩的药汁喝下去，身体渐渐轻松了。", ["疾病已治愈", "草药 −2"], "good", "herb");
          }
          state.res.herb += 1;
          log(state, "草药没有对症，只浪费了一份。", "bad");
          return makeOutcome("药不对症", "草药没有起效。你只损失了 1 份草药，但病还在。", ["草药 −1", "疾病未愈"], "bad", "herb");
        }
        return failure("没有可用的治疗方式。", "无法治疗");
      }
      default:
        return failure("未知行动。", "无法行动");
    }
  }

  // ------------------------------ 结束今日 ------------------------------
  function finishDay(state, foodId) {
    if (state.over) return { ok: false, message: "这局求生已经结束。" };
    const endedDay = state.day;
    const steps = [];
    let food = null;
    if (foodId !== null && foodId !== undefined) {
      food = state.foods.find(f => f.id === Number(foodId)) || state.foods.find(f => String(f.id) === String(foodId));
      if (!food || food.count <= 0) return { ok: false, message: "这份食物已经不存在了。" };
    }
    const push = (icon, title, text, lines, tone) => steps.push({
      icon, title, text, lines: (lines || []).filter(Boolean), tone: tone || "neutral"
    });

    // 1. 晚餐
    if (food) {
      const preview = getMealPreview(state, food);
      const oldHp = state.hp;
      food.count -= 1;
      state.hp = Math.min(state.maxHp, state.hp + preview.heal);
      const healed = state.hp - oldHp;
      state.protein = clamp(state.protein + preview.protein, 0, 100);
      state.fat = clamp(state.fat + preview.fat, 0, 100);
      if (preview.stress) state.stress = clamp(state.stress + preview.stress, 0, 100);
      if (food.count <= 0) state.foods = state.foods.filter(f => f.id !== food.id);
      let sickNote = "";
      if (preview.rawRisk > 0 && !state.status.sickness) {
        if (roll(state, preview.rawRisk)) {
          state.status.sickness = { daysLeft: 4 };
          sickNote = "生食让你感到不适：你生病了（4 天）。";
        }
      }
      state.stats.meals += 1;
      const lines = [];
      if (healed > 0) lines.push(`体力 +${healed}`);
      lines.push(`蛋白质 +${preview.protein}`, `脂肪 +${preview.fat}`);
      if (preview.stress) lines.push(`压力 ${preview.stress > 0 ? "+" : "−"}${Math.abs(preview.stress)}`);
      if (sickNote) lines.push("生病 4 天");
      push(preview.icon, "晚餐", `${preview.name} · ${preview.methodLabel}。${sickNote}`, lines, sickNote ? "bad" : "good");
      log(state, `晚餐吃了${preview.name}（${preview.methodLabel}）。${sickNote}`, sickNote ? "bad" : "good");
    } else {
      applyDamage(state, 20, "饥饿");
      push("meat", "没有晚餐", "空着肚子入睡，饥饿灼烧着你的胃。", ["体力 −20", state.over ? "死因：饥饿" : null], "bad");
      log(state, "没有吃晚餐，饿着肚子入睡。", "bad");
      if (state.over) return finishNightResult(state, endedDay, steps);
    }

    // 2. 火种续燃
    if (state.fire) {
      if ((state.res.wood || 0) > 0) {
        state.res.wood -= 1;
        push("fire", "火种续燃", "添了一份木材，篝火在夜里继续燃烧。", ["木材 −1"], "neutral");
      } else {
        state.fire = false;
        push("fire", "火种熄灭", "柴火用尽，篝火在夜里熄灭了。明天需要重新生火。", ["火种熄灭"], "bad");
        log(state, "柴火用尽，火种熄灭。", "bad");
      }
    }
    const fireForNight = !!state.fire;

    // 3. 夜间饮水
    if ((state.res.water || 0) > 0) {
      state.res.water -= 1;
      push("water", "夜间饮水", "你喝掉了 1 份淡水。", ["淡水 −1"], "neutral");
    } else {
      applyDamage(state, 30, "脱水");
      push("water", "严重缺水", "一整天没有喝到淡水，身体迅速虚弱下去。", ["体力 −30", state.over ? "死因：脱水" : null], "bad");
      log(state, "没有淡水，因脱水倒下。", "bad");
      if (state.over) return finishNightResult(state, endedDay, steps);
    }

    // 4. 疾病发作
    if (state.status.sickness) {
      const before = state.status.sickness.daysLeft;
      applyDamage(state, 10, "疾病");
      let cured = false;
      if (!state.over) {
        state.status.sickness.daysLeft = before - 1;
        if (state.status.sickness.daysLeft <= 0) { state.status.sickness = null; cured = true; }
      }
      push("sick", "疾病发作", cured ? "病痛折磨了你一夜。扛过这一夜，病终于好了。" : `病痛折磨着你，还要再熬 ${state.status.sickness ? state.status.sickness.daysLeft : 0} 天。`, ["体力 −10"], "bad");
      if (cured) log(state, "扛过了疾病，身体恢复了。", "good");
      if (state.over) return finishNightResult(state, endedDay, steps);
    }

    // 5. 夜袭
    if (roll(state, M.nightRaidChance)) {
      state.stats.nightRaids += 1;
      const oldStress = state.stress;
      state.stress = clamp(state.stress + 10, 0, 100);
      const winChance = clamp(
        0.5 + getCombatTierValue(state) - D.tiers[M.raidThreatTier] + getWeaponBonus(state) + (state.abilities.defense - 0.5),
        0.05, 0.95
      );
      if (roll(state, winChance)) {
        growAbility(state, "defense");
        state.stats.raidsWon += 1;
        push("paw", "野兽夜袭", "有野兽在夜色中靠近营地，你举起武器把它赶走了。", [`压力 +${state.stress - oldStress}`], "bad");
        log(state, "夜里击退了一只来袭的野兽。", "good");
      } else {
        const dmg = M.raidDamageByShelter[state.shelter] || 28;
        applyDamage(state, dmg, "野兽袭击");
        push("paw", "野兽夜袭", "野兽闯进营地，你没能挡住它。", [`体力 −${dmg}`, `压力 +${state.stress - oldStress}`, state.over ? "死因：野兽袭击" : null], "bad");
        log(state, `夜里遭到野兽袭击，体力 −${dmg}。`, "bad");
        if (state.over) return finishNightResult(state, endedDay, steps);
      }
    }

    // 6. 海漂物资
    if (roll(state, getOrigin(state).driftChance || M.driftChance)) {
      addRes(state, "wood", 2);
      addRes(state, "fiber", 2);
      const lines = ["木材 +2", "线材 +2"];
      if (roll(state, 0.5)) { addRes(state, "water", 2); lines.push("淡水 +2"); }
      push("supply", "海浪送来的物资", "退潮时，海浪把一些东西推上了沙滩。", lines, "good");
      log(state, `海浪送来了物资：${lines.join("、")}。`, "good");
    }

    // 7. 春季生病
    if (!state.status.sickness) {
      const sickChance = M.springSickness + (isMalnourished(state) ? M.malnourishedSicknessPenalty : 0);
      if (roll(state, sickChance)) {
        state.status.sickness = { daysLeft: 4 };
        push("sick", "春寒侵体", "夜里转凉，你开始发热、发冷。", ["生病 4 天"], "bad");
        log(state, "夜里染上了病，生病 4 天。", "bad");
      }
    }

    // 8. 陷阱产出（猎物记为明天的新鲜食物）
    for (let i = 0; i < state.traps; i++) {
      if (!roll(state, M.trapChance)) continue;
      const prey = roll(state, D.trapPrey[0].chance) ? D.trapPrey[0] : D.trapPrey[1];
      addFoodStack(state, {
        kind: "meat", label: prey.label, grade: prey.meatGrade, preserve: "raw",
        count: prey.meatQty, acquiredDay: state.day + 1, shelfLife: D.foods.shelfLife.rawMeat
      });
      addRes(state, "hide", prey.hideQty);
      state.stats.trapsCaught += prey.meatQty;
      state.stats.hides += prey.hideQty;
      state.stats.meat += prey.meatQty;
      push("trap", "陷阱有收获", `陷阱里传来了动静：一只${prey.name}落网了。`, [`${prey.label} ×${prey.meatQty}（${prey.meatGrade} 级）`, `兽皮 ×${prey.hideQty}`], "good");
      log(state, `陷阱捕获${prey.name}：${prey.label} ×${prey.meatQty}，兽皮 ×${prey.hideQty}。`, "good");
    }

    // 9. 食物腐坏（只处理今晚到期、且不是今晚新捕获的）
    const spoiled = state.foods.filter(f => f.acquiredDay <= state.day && f.acquiredDay + f.shelfLife - 1 <= state.day && f.count > 0);
    if (spoiled.length) {
      for (const f of spoiled) {
        push("warning", "食物腐坏", `${foodName(f)} ×${f.count} 放得太久，已经不能吃了。`, [`${foodName(f)} −${f.count}`], "bad");
        log(state, `${foodName(f)} ×${f.count} 腐坏了。`, "bad");
      }
      const ids = new Set(spoiled.map(f => f.id));
      state.foods = state.foods.filter(f => !ids.has(f.id));
    }

    // 10. 压力自然恢复
    const oldStress2 = state.stress;
    state.stress = clamp(state.stress - M.stressDailyRelief - (fireForNight ? M.fireRelief : 0), 0, 100);
    if (oldStress2 > state.stress) {
      push(
        "rest",
        fireForNight ? "篝火安神" : "夜晚休息",
        fireForNight ? "火光让人安心，你在温暖中慢慢放松下来。" : "没有火光的夜晚有些冷清，但睡眠仍让你恢复了一些。",
        [`压力 −${oldStress2 - state.stress}`], "good"
      );
    }

    // 11. 营养消耗
    const oldProtein = state.protein, oldFat = state.fat;
    state.protein = Math.max(0, state.protein - M.proteinDecay);
    state.fat = Math.max(0, state.fat - M.fatDecay);
    const wasMal = oldFat < 20, isMal = state.fat < 20;
    if (oldProtein > 0 || oldFat > 0) {
      const lines = [];
      const dp = oldProtein - state.protein;
      const df = oldFat - state.fat;
      if (dp > 0 || df > 0) lines.push(`蛋白质 −${dp}、脂肪 −${df}`);
      if (isMal) lines.push(wasMal ? "仍处于营养不良" : "脂肪低于 20：进入营养不良（进食回血减半，春季生病概率 +2%）");
      push("protein", "夜间消耗", "身体在睡眠中消耗着白天积攒的营养。", lines, isMal ? "bad" : "neutral");
    }

    // 12. 负伤恢复
    if (state.status.injury) {
      state.status.injury.daysLeft -= 1;
      if (state.status.injury.daysLeft <= 0) {
        state.status.injury = null;
        push("injury", "伤势痊愈", "伤处不再疼痛，你又能拿起武器了。", ["负伤痊愈"], "good");
        log(state, "伤势痊愈。", "good");
      } else {
        push("injury", "负伤恢复", `伤处还在隐隐作痛，还需要休养 ${state.status.injury.daysLeft} 天。`, [`负伤剩余 ${state.status.injury.daysLeft} 天`], "neutral");
      }
    }

    // 13. 安睡恢复
    let sleepHeal = 0;
    if (state.tent) sleepHeal += M.sleepHeal.tent;
    if (state.pelt) sleepHeal += M.sleepHeal.pelt;
    if (state.shelter >= 1) sleepHeal += M.sleepHeal.shelter;
    if (sleepHeal > 0) {
      const before = state.hp;
      state.hp = Math.min(state.maxHp, state.hp + sleepHeal);
      const healed = state.hp - before;
      if (healed > 0) {
        push("sleep", "安睡恢复", "帐篷、皮毯或居所让你睡得更安稳。", [`体力 +${healed}`], "good");
      }
    }

    return finishNightResult(state, endedDay, steps);
  }

  function finishNightResult(state, endedDay, steps) {
    if (!state.over) {
      if (state.day >= M.sliceDays) {
        state.over = { type: "win", cause: null, day: state.day };
        steps.push({
          icon: "star", title: "黎明到来",
          text: `你撑过了第 ${M.sliceDays} 天。晨光里，海平线上出现了一艘船的影子。`,
          lines: ["垂直切片通关"], tone: "good"
        });
        log(state, `撑过了第 ${M.sliceDays} 天，垂直切片通关。`, "good");
      } else {
        state.day += 1;
        state.ap = M.apPerDay - (isDepressed(state) ? 1 : 0);
        state.huntOffers = generateHuntOffers(state);
        if (state.day === 4 && !state.flags.wreckDone) state.pendingEvent = "wreckedBoat";
      }
    }
    return { ok: true, endedDay, steps, over: state.over || null };
  }

  // ------------------------------ 事件 ------------------------------
  function getPendingEvent(state) {
    if (!state.pendingEvent) return null;
    return D.events[state.pendingEvent] || null;
  }
  function resolveEvent(state, choiceId) {
    const ev = getPendingEvent(state);
    if (!ev) return failure("现在没有需要处理的事件。", "没有事件");
    if (state.over) return failure("这局求生已经结束。", "无法处理");
    const choice = ev.choices.find(c => c.id === choiceId);
    if (!choice) return failure("未知选项。", "无法处理");
    let title, text, lines, tone, icon = "supply";
    if (ev.id === "wreckedBoat" && choiceId === "surface") {
      addRes(state, "wood", 2); addRes(state, "fiber", 2); addRes(state, "water", 1);
      state.stats.events += 1;
      title = "稳妥的收获";
      text = "你把能拿的东西都搬回了营地。虽然没有惊喜，但足够撑过接下来几天。";
      lines = ["木材 +2", "线材 +2", "淡水 +1"];
      tone = "good";
      log(state, "搜刮了旧船的表层物资：木材 +2、线材 +2、淡水 +1。", "good");
    } else if (ev.id === "wreckedBoat" && choiceId === "risky") {
      state.stats.events += 1;
      if (roll(state, choice.chance)) {
        addRes(state, "wood", 3); addRes(state, "stone", 2); addRes(state, "bandage", 1); addRes(state, "antibiotic", 1);
        title = "底舱的宝藏";
        text = "你撬开了腐朽的木板，底舱里竟然还藏着一只干燥的补给箱。";
        lines = ["木材 +3", "石材 +2", "绷带 +1", "抗生素 +1"];
        tone = "good";
        log(state, "冒险撬开旧船底舱，找到了补给箱：木材 +3、石材 +2、绷带 +1、抗生素 +1。", "good");
      } else {
        addRes(state, "wood", 1);
        applyDamage(state, 10, "冒险受伤");
        title = "底舱塌了";
        text = state.over ? "腐朽的木板突然塌落，你被压在下面，再也没能站起来。" : "腐朽的木板突然塌落，你被砸中，只抢出一根还能用的木料。";
        lines = ["体力 −10", "木材 +1", state.over ? "死因：冒险受伤" : null];
        tone = "bad";
        log(state, "撬底舱时木板塌落，体力 −10，只拿到木材 +1。", "bad");
      }
    } else {
      return failure("未知选项。", "无法处理");
    }
    state.pendingEvent = null;
    state.flags.wreckDone = true;
    return { ok: true, title, text, lines: lines.filter(Boolean), tone, icon, over: state.over || null, eventId: ev.id, choiceId };
  }

  return {
    createNewGame,
    getOrigin,
    getBeast,
    hasTool,
    hasAnyWeapon,
    getWeaponBonus,
    getCombatTierValue,
    getTrapMax,
    isMalnourished,
    isAnxious,
    isDepressed,
    getActionInfo,
    getFireOptions,
    fireChance,
    getGatherChance,
    getFishChance,
    getBoilExtraChance,
    getChopYield,
    getHuntChance,
    getHuntOffers,
    getRecipes: getRecipeRows,
    getTreatOptions,
    getMealOptions,
    getMealPreview,
    getRawFoodCount,
    getTonightWarnings,
    foodDaysLeft,
    foodName,
    getFoodValues,
    doAction,
    finishDay,
    getPendingEvent,
    resolveEvent,
    hashSeed
  };
});
