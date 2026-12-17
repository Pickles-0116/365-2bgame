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
  function getHuntWeaponInfo(state) {
    let best = { id: null, bonus: 0, ammoCost: 0, def: null };
    const parts = [];
    for (const [id, def] of Object.entries(D.tools)) {
      if (!hasTool(state, id)) continue;
      const bonus = def.huntingBonus !== undefined ? def.huntingBonus : (def.weaponBonus || 0);
      if (bonus <= 0) continue;
      if (def.ammoCost && (state.res.ammo || 0) < def.ammoCost) continue;
      parts.push({ id, name: def.name, bonus, ammoCost: def.ammoCost || 0 });
      if (bonus > best.bonus + EPS) best = { id, bonus, ammoCost: def.ammoCost || 0, def };
    }
    const total = parts.reduce((sum, p) => sum + p.bonus, 0)
      + ((parts.length && state.tech && state.tech["O-HUN"]) ? 0.05 : 0);
    return { ...best, bonus: total, parts };
  }
  function hasAnyWeapon(state) { return !!getHuntWeaponInfo(state).id; }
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
  function getBuildingLevel(state, target) {
    if (target === "shelter") return Math.max(0, Number(state.shelter) || 0);
    if (target === "trap") return Math.max(0, Number(state.traps) || 0);
    const levels = state.buildingLevels || {};
    const raw = levels[target];
    if (raw !== undefined && Number(raw) > 0) return Number(raw);
    return state[target] ? 1 : 0;
  }
  function setBuildingLevel(state, target, level) {
    const next = Math.max(0, Number(level) || 0);
    if (target === "shelter") { state.shelter = next; return; }
    state[target] = next > 0;
    if (!state.buildingLevels) state.buildingLevels = {};
    state.buildingLevels[target] = next;
  }
  function getBuildingDef(state, target) {
    return D.buildings[target] || null;
  }
  function isBuildingDamaged(state, target) {
    return !!(state && state.damagedBuildings && state.damagedBuildings[target]);
  }
  function getBuildingLevelData(state, target) {
    const def = getBuildingDef(state, target);
    if (!def) return {};
    const level = isBuildingDamaged(state, target) ? 0 : getBuildingLevel(state, target);
    return def.levels[level] || def.levels[0] || {};
  }
  function getShelterRaidDamage(state) {
    const data = getBuildingLevelData(state, "shelter");
    const base = data.raidDamage !== undefined ? data.raidDamage : (M.raidDamageByShelter[getBuildingLevel(state, "shelter")] || 28);
    const mult = getBuildingLevelData(state, "nightBell").raidDamageMult || 1;
    return Math.max(1, Math.ceil(base * mult));
  }
  function getApBonus(state) {
    return getBuildingLevelData(state, "shelter").apBonus || 0;
  }
  function getDailyAp(state) {
    return Math.max(0, M.apPerDay + getApBonus(state) - (isDepressed(state) ? 1 : 0));
  }
  function getGoalDay(state) {
    return Math.max(1, Math.floor(Number(state && state.goalDay)) || M.runDays || M.sliceDays || 14);
  }
  function getAvailableRescueEndings(state) {
    const available = ["E-R1"];
    if (state.flags && state.flags.projectTideBeacon) available.push("E-R2");
    if (state.flags && state.flags.projectTidePact && state.nativeFlags && state.nativeFlags.alliance) available.push("E-R3");
    if (state.flags && state.flags.projectNewBoat) available.push("E-R4");
    if (state.flags && state.flags.projectIronWhale) available.push("E-R5");
    return available;
  }
  function chooseFinalEnding(state) {
    const priority = [
      ["E-R5", !!(state.flags && state.flags.projectIronWhale)],
      ["E-R4", !!(state.flags && state.flags.projectNewBoat)],
      ["E-R3", !!(state.flags && state.flags.projectTidePact && state.nativeFlags && state.nativeFlags.alliance)],
      ["E-R2", !!(state.flags && state.flags.projectTideBeacon)],
      ["E-R1", true]
    ];
    const found = priority.find(([, ok]) => ok);
    const info = (D.endings && D.endings.rescue && D.endings.rescue[found[0]]) || { id: "E-R1", name: "归潮号", title: "归潮号", text: "归潮号抵达。" };
    const origin = getOrigin(state);
    const epilogue = (D.endings && D.endings.origin && D.endings.origin[origin.id]) || "";
    return { ...info, epilogue };
  }
  function finalizeWin(state, steps, goalDay) {
    if (goalDay >= 365) {
      const ending = chooseFinalEnding(state);
      state.over = {
        type: "win", cause: null, day: Math.max(1, Math.floor(Number(state.day) || goalDay)),
        endingId: ending.id, endingName: ending.name, originEpilogue: ending.epilogue
      };
      steps.push({
        icon: ending.icon || "star", title: ending.name, text: ending.text,
        lines: [ending.epilogue, `存活 ${state.over.day} 天`, "归潮日"], tone: "good"
      });
      log(state, `第 ${state.over.day} 天，${ending.name}。${ending.epilogue}`, "good");
      return;
    }
    state.over = { type: "win", cause: null, day: goalDay };
    steps.push({
      icon: "star", title: "黎明到来",
      text: goalDay === 14
        ? `你撑过了第 ${goalDay} 天。晨光里，海平线上出现了一艘船的影子。`
        : `你撑过了第 ${goalDay} 天，到达了当前开发目标日。`,
      lines: [goalDay === 14 ? "垂直切片通关" : "已到达本局目标日"], tone: "good"
    });
    log(state, `撑过了第 ${goalDay} 天${goalDay === 14 ? "，垂直切片通关" : "，到达本局目标日"}。`, "good");
  }
  function getT1Missing(state) {
    const requirements = (D.automation && D.automation.required) || [];
    return requirements
      .map(req => ({
        building: req.building,
        name: (D.buildings[req.building] && D.buildings[req.building].name) || req.building,
        level: req.level,
        current: isBuildingDamaged(state, req.building) ? 0 : getBuildingLevel(state, req.building)
      }))
      .filter(req => !(req.building === "autoNet" && state.originId === "fisher"
        && !isBuildingDamaged(state, "tideNet") && getBuildingLevel(state, "tideNet") >= req.level))
      .filter(req => req.current < req.level);
  }
  function isT1Complete(state) {
    return getT1Missing(state).length === 0;
  }
  function getPhaseInfo(state) {
    const phase = state && state.phase === "automation" ? "automation" : "startup";
    const stage = state && state.stage;
    return {
      phase,
      goalDay: getGoalDay(state),
      startupDays: M.startupDays || M.sliceDays || 14,
      automationStartDay: M.automationStartDay || 15,
      stageDays: M.stageDays || 10,
      t1Complete: isT1Complete(state),
      t1Missing: getT1Missing(state),
      canEnterAutomation: phase === "startup" && !state.over && !state.pendingEvent
        && state.day >= (M.automationStartDay || 15) && isT1Complete(state),
      stage: stage ? {
        index: stage.index,
        startDay: stage.startDay,
        days: stage.days,
        dailyAp: stage.dailyAp,
        totalAp: stage.totalAp,
        spentAp: stage.spentAp,
        remainingAp: state.ap,
        endDay: stage.startDay + stage.days - 1,
        daysRemaining: Math.max(0, stage.startDay + stage.days - state.day),
        goalReached: !!stage.goalReached
      } : null
    };
  }
  function isLocationUnlocked(state, locationId) {
    const loc = D.locations.find(l => l.id === locationId);
    if (!loc) return false;
    if (!loc.unlockTech) return true;
    return !!(state.tech && state.tech[loc.unlockTech]);
  }
  function getAvailableLocations(state) {
    return D.locations.filter(loc => isLocationUnlocked(state, loc.id));
  }
  function getLocationUnlockInfo(state, locationId) {
    const loc = D.locations.find(l => l.id === locationId);
    if (!loc) return null;
    if (!loc.unlockTech) return { id: loc.id, name: loc.name, unlocked: true, techId: null };
    const tech = D.tech[loc.unlockTech] || {};
    const row = getTechRows(state).find(t => t.id === loc.unlockTech);
    const missingClues = (tech.requiresClues || []).filter(id => !(state.clues && state.clues[id]));
    const clueAreas = [...new Set(missingClues.map(id => D.clues[id] && D.clues[id].area).filter(Boolean))];
    return {
      id: loc.id, name: loc.name, unlocked: isLocationUnlocked(state, loc.id),
      techId: loc.unlockTech, techName: tech.name || loc.unlockTech,
      techReason: row ? row.reason : "需要研究解锁科技",
      missingClues, clueAreas
    };
  }
  function getRequirementReason(state, req) {
    if (!req) return "";
    if (req.origin && state.originId !== req.origin) {
      const def = D.origins.find(o => o.id === req.origin);
      return `需要出身：${def ? def.name : req.origin}`;
    }
    const requiredTech = req.requiresTech !== undefined ? req.requiresTech : req.tech;
    if (requiredTech) {
      const missing = [].concat(requiredTech).filter(id => !(state.tech && state.tech[id]));
      if (missing.length) return `需要先研究：${missing.map(id => (D.tech[id] && D.tech[id].name) || id).join("、")}`;
    }
    const requiredClues = req.requiresClues !== undefined ? req.requiresClues : req.clues;
    if (requiredClues) {
      const missing = [].concat(requiredClues).filter(id => !(state.clues && state.clues[id]));
      if (missing.length) {
        const areas = [...new Set(missing.map(id => D.clues[id] && D.clues[id].area).filter(Boolean))];
        return `缺少 ${missing.length} 条尚未发现的线索${areas.length ? `（可去${areas.join("、")}搜查/逛逛）` : ""}`;
      }
    }
    const requiredBuildings = req.requiresBuildings !== undefined ? req.requiresBuildings : req.buildings;
    if (requiredBuildings) {
      for (const [id, level] of Object.entries(requiredBuildings)) {
        if (getBuildingLevel(state, id) < level) {
          return `需要 ${(D.buildings[id] && D.buildings[id].name) || id} Lv${level}`;
        }
      }
    }
    const requiredFlags = req.requiresFlags !== undefined ? req.requiresFlags : req.flags;
    if (requiredFlags) {
      for (const [key, value] of Object.entries(requiredFlags)) {
        if ((state.flags && state.flags[key]) !== value) return `需要事件条件：${key}`;
      }
    }
    if (req.requiresNativeFlags) {
      for (const [key, value] of Object.entries(req.requiresNativeFlags)) {
        if ((state.nativeFlags && state.nativeFlags[key]) !== value) return `需要屿民关系条件：${key}`;
      }
    }
    if (req.requiresNativeRelationMin !== undefined && (state.nativeRelation || 0) < req.requiresNativeRelationMin) {
      return `屿民关系不足（需要 ${req.requiresNativeRelationMin}）`;
    }
    if (req.requiresLocations) {
      for (const id of [].concat(req.requiresLocations)) {
        if (!isLocationUnlocked(state, id)) {
          const loc = D.locations.find(l => l.id === id);
          return `需要先发现：${loc ? loc.name : id}`;
        }
      }
    }
    if (req.requiresCounter) {
      for (const [key, value] of Object.entries(req.requiresCounter)) {
        if ((state.counters && state.counters[key] || 0) < value) {
          const label = key === "manualFishing" ? "手工钓鱼" : key;
          return `${label}需要达到 ${value}`;
        }
      }
    }
    if (req.requiresTraps !== undefined && (state.traps || 0) < req.requiresTraps) {
      return `需要至少 ${req.requiresTraps} 个陷阱`;
    }
    const phase = req.requiresPhase !== undefined ? req.requiresPhase : req.phase;
    if (phase && (state.phase || "startup") !== phase) {
      return phase === "automation" ? "需要进入自动化阶段" : "当前阶段不符";
    }
    if (req.season) {
      const seasons = [].concat(req.season);
      if (!seasons.includes(state.season)) return "当前季节不符";
    }
    if (req.requiresWeather) {
      const weathers = [].concat(req.requiresWeather);
      if (!weathers.includes(state.weather)) return "当前天气不符";
    }
    if (req.dayMin !== undefined && state.day < req.dayMin) return `需要第 ${req.dayMin} 天以后`;
    if (req.dayMax !== undefined && state.day > req.dayMax) return `已经超过第 ${req.dayMax} 天`;
    return "";
  }
  function advanceStageClock(state) {
    if (state.phase !== "automation" || !state.stage) return;
    const stage = state.stage;
    stage.spentAp += 1;
    if (stage.spentAp % stage.dailyAp !== 0) return;
    if (state.day >= getGoalDay(state)) {
      stage.goalReached = true;
    } else {
      state.day += 1;
      syncSeason(state);
      refreshWeather(state);
      if (isFullYearRun(state)) scheduleFullEvent(state);
    }
  }
  function createAutomationStage(state, index, startDay) {
    const goalDay = getGoalDay(state);
    const days = Math.min(M.stageDays || 10, Math.max(0, goalDay - startDay + 1));
    const dailyAp = getDailyAp(state);
    if (days <= 0) return null;
    return { index, startDay, days, dailyAp, totalAp: days * dailyAp, spentAp: 0, goalReached: false };
  }
  function startAutomationPhase(state) {
    if (!state || state.over) return { ok: false, reason: "求生已经结束。" };
    if (state.phase === "automation") return { ok: true, already: true, stage: state.stage };
    if (state.pendingEvent) return { ok: false, reason: "还有待处理的事件。" };
    if (state.day < (M.automationStartDay || 15)) return { ok: false, reason: `第 ${M.automationStartDay || 15} 天起才会进入自动化。` };
    if (!isT1Complete(state)) return { ok: false, reason: "一阶生存设备尚未齐全。" };
    const stage = createAutomationStage(state, 0, state.day);
    if (!stage) return { ok: false, reason: "已经到达目标日。" };
    state.phase = "automation";
    state.stage = stage;
    state.ap = stage.totalAp;
    state.fire = true;
    state.huntOffers = generateHuntOffers(state);
    log(state, `一阶生存自动化启动：接下来的生存按 ${stage.days} 天阶段结算，阶段行动点 ${stage.totalAp}。`, "good");
    return { ok: true, stage };
  }
  function tryEnterAutomation(state) {
    if (!state || state.over || state.pendingEvent) return false;
    if ((state.phase || "startup") !== "startup") return false;
    return startAutomationPhase(state).ok;
  }
  function settleAutomationStage(state, stage) {
    const days = stage.days;
    const steps = [];
    const push = (icon, title, text, lines, tone) => steps.push({
      icon, title, text, lines: (lines || []).filter(Boolean), tone: tone || "neutral"
    });
    const stageDays = M.stageDays || 10;
    const waterPerNight = getBuildingLevelData(state, "rainCollector").waterPerNight || 0;
    const fishBase = getBuildingLevelData(state, "autoNet").autoFish || 0;
    const plantBase = getBuildingLevelData(state, "garden").autoPlant || 0;
    const autoCooking = !!getBuildingLevelData(state, "autoCook").autoCooking;
    const waterWanted = waterPerNight * days + (state.tech && state.tech.S4 ? days : 0)
      + (getBuildingLevelData(state, "waterChannel").waterPerNight || 0) * days;
    const fishWanted = Math.round(fishBase * days / stageDays);
    let plantWanted = Math.round(plantBase * days / stageDays * (state.tech && state.tech["O-FARM"] ? 1.25 : 1));
    if (getBuildingLevel(state, "nursery") >= 1) plantWanted = Math.round(plantWanted * 1.25);

    const waterAdded = addRes(state, "water", waterWanted);
    if (waterWanted > 0) {
      const lines = [`淡水 +${waterAdded}`];
      if (waterAdded < waterWanted) lines.push("背包已满，多出的淡水没能收集");
      push("water", "自动集水", `集雨器在 ${days} 天里持续工作，基础饮水由自动设备保障。`, lines, "good");
    }
    let fishAdded = 0;
    if (fishWanted > 0) {
      const species = D.foods.fishSpecies[0];
      fishAdded = addFoodStack(state, {
        kind: "fish", species: species.id, label: species.name, grade: "B",
        preserve: autoCooking ? "smoked" : "raw", count: fishWanted,
        acquiredDay: state.day,
        shelfLife: autoCooking ? getSmokedShelfLife(state) : D.foods.shelfLife.rawFish
      });
      const lines = [`${species.name} ×${fishAdded}（B 级）`];
      if (fishAdded < fishWanted) lines.push("背包已满，多出的渔获没能带回");
      push("fish", "自动渔网", `自动渔网在 ${days} 天里留下了 ${fishWanted} 份渔获。`, lines, "good");
    }
    let plantAdded = 0;
    if (plantWanted > 0) {
      plantAdded = addFoodStack(state, {
        kind: "fruit", label: "菜圃收成", grade: "-", preserve: "fresh", count: plantWanted,
        acquiredDay: state.day, shelfLife: D.foods.shelfLife.fruit
      });
      const lines = [`植物性食物 +${plantAdded}`];
      if (plantAdded < plantWanted) lines.push("背包已满，多出的收成没能带回");
      push("fruit", "自动菜圃", `菜圃在 ${days} 天里收成了 ${plantWanted} 份植物性食物。`, lines, "good");
    }
    if (state.tech && state.tech.S5) {
      const herbWanted = Math.max(0, Math.round(3 * days / stageDays));
      if (herbWanted > 0) {
        const herbAdded = addRes(state, "herb", herbWanted);
        push("herb", "潮谷药圃", `药圃在 ${days} 天里长出了 ${herbWanted} 份草药。`, [
          `草药 +${herbAdded}`, herbAdded < herbWanted ? "背包已满，多出的草药没能带回" : null
        ], "good");
      }
    }
    const herbGardenWanted = Math.round((getBuildingLevelData(state, "herbGarden").herbPerStage || 0) * days / stageDays);
    if (herbGardenWanted > 0) {
      const herbAdded = addRes(state, "herb", herbGardenWanted);
      push("herb", "药圃", `药圃在 ${days} 天里收下了 ${herbGardenWanted} 份草药。`, [
        `草药 +${herbAdded}`, herbAdded < herbGardenWanted ? "背包已满，多出的草药没能带回" : null
      ], "good");
    }
    if (state.tech && state.tech.S7) {
      const cycles = Math.max(0, Math.round(days / stageDays));
      if (cycles > 0) {
        const wanted = { wood: 2 * cycles, fiber: 1 * cycles, clay: 1 * cycles };
        const lines = [];
        for (const [key, n] of Object.entries(wanted)) {
          const added = addRes(state, key, n);
          lines.push(`${D.resources[key].name} +${added}`);
        }
        push("craft", "自动工坊", "自动工坊在阶段里整理出了一些基础材料。", lines, "good");
      }
    }
    for (const [id, key, title, icon] of [
      ["autoFiber", "fiber", "藤蔓棚", "fiber"],
      ["autoStone", "stone", "采石台", "stone"]
    ]) {
      const data = getBuildingLevelData(state, id);
      const perNight = key === "fiber" ? data.fiberPerNight : data.stonePerNight;
      if (!(perNight > 0)) continue;
      const wanted = perNight * days;
      const added = addRes(state, key, wanted);
      push(icon, title, `${title}在 ${days} 天里自动采集了 ${wanted} 份${D.resources[key].name}。`, [
        `${D.resources[key].name} +${added}`,
        added < wanted ? "背包已满，多出的部分没能带回" : null
      ], "good");
    }
    const tide = addTideNetCatches(state, days, autoCooking);
    if (tide.wanted > 0 || getBuildingLevel(state, "tideNet") >= 1) {
      if (tide.wanted > 0) {
        push("fish", "潮汐渔网", `潮汐渔网在 ${days} 天里捕到了 ${tide.wanted} 份渔获。`, [
          `${tide.species.name} ×${tide.added}（B 级）`,
          tide.added < tide.wanted ? "背包已满，多出的渔获没能带回" : null
        ], "good");
      }
    }
    for (const id of ["observationPost", "hunterShed"]) {
      const data = getBuildingLevelData(state, id);
      if (!data || !data.ammoPerStage) continue;
      const wanted = Math.round(data.ammoPerStage * days / stageDays);
      if (wanted <= 0) continue;
      const scrapCost = Math.max(0, Math.round((data.ammoScrapCost || 0) * days / stageDays));
      const name = D.buildings[id].name;
      if ((state.res.scrap || 0) >= scrapCost) {
        state.res.scrap -= scrapCost;
        const added = addRes(state, "ammo", wanted);
        push("supply", name, `${name}制作了 ${wanted} 发弹药。`, [
          `弹药 +${added}`, scrapCost > 0 ? `金属零件 −${scrapCost}` : null
        ], "good");
      } else {
        push("warning", name, `${name}缺少金属零件，这个阶段没有制作弹药。`, [], "bad");
      }
    }
    if (getBuildingLevel(state, "observationPost") >= 1) {
      push("map", "观察哨", "观察哨在阶段开始前记录了潮位和风向，下一阶段的威胁预警已经准备好。", [], "neutral");
    }
    const nurseryData = getBuildingLevelData(state, "nursery");
    if (nurseryData && nurseryData.seedPerStage) {
      const wanted = Math.max(0, Math.round(nurseryData.seedPerStage * days / stageDays));
      if (wanted > 0) {
        const added = addRes(state, "seed", wanted);
        push("seed", "育苗棚", `育苗棚在 ${days} 天里留下了 ${wanted} 份种子。`, [
          `种子 +${added}`, added < wanted ? "背包已满，部分种子没能带回" : null
        ], "good");
      }
    }
    if (getBuildingLevel(state, "surveyStation") >= 1) {
      const clueId = grantSearchBonusClue(state);
      if (clueId) {
        push("map", "测绘站", "测绘站把旧图和现场地形对了一遍，标出了一条新线索。", [
          `线索：${D.clues[clueId] ? D.clues[clueId].name : clueId}`
        ], "good");
      } else {
        push("map", "测绘站", "测绘站更新了海图，但附近暂时没有新的线索。", [], "neutral");
      }
    }
    if (getBuildingLevel(state, "stoneWorkshop") >= 1 && state.damagedBuildings) {
      const damaged = Object.keys(state.damagedBuildings).find(id => state.damagedBuildings[id]);
      if (damaged) {
        delete state.damagedBuildings[damaged];
        push("stone", "石工坊", `石工坊修复了受损的${D.buildings[damaged] ? D.buildings[damaged].name : damaged}。`, [
          "自动修复 1 处设施"
        ], "good");
      }
    }
    const stageStormBroken = rollWeatherDamage(state);
    if (stageStormBroken) {
      const brokenName = D.buildings[stageStormBroken] ? D.buildings[stageStormBroken].name : stageStormBroken;
      push("warning", "风暴损毁", `${getWeatherConfig(state).name}袭击了营地的设施，${brokenName}受损了。`, [
        `${brokenName} 失效`, "下一阶段可用「修缮设施」修复"
      ], "bad");
      log(state, `${getWeatherConfig(state).name}损坏了${brokenName}。`, "bad");
    }
    if (getBuildingLevel(state, "pharmacy") >= 1) {
      let cured = false;
      if (state.status.sickness && (state.res.herb || 0) >= 1) {
        state.res.herb -= 1;
        state.status.sickness = null;
        cured = true;
        push("medicine", "简易药房", "简易药房按方煎了药，替你治好了这一阶段的病。", ["草药 −1", "疾病痊愈"], "good");
      } else if (state.status.injury && ((state.res.bandage || 0) >= 1 || (state.res.herb || 0) >= 1)) {
        const useBandage = (state.res.bandage || 0) >= 1;
        if (useBandage) state.res.bandage -= 1; else state.res.herb -= 1;
        state.status.injury = null;
        cured = true;
        push("medicine", "简易药房", "简易药房替你处理了伤口。", [useBandage ? "绷带 −1" : "草药 −1", "负伤痊愈"], "good");
      }
    }
    if (getBuildingLevel(state, "smokehouse") >= 1) {
      const wanted = Math.max(0, Math.round(2 * days / stageDays));
      const converted = convertRawToSmoked(state, wanted);
      if (converted > 0) {
        push("smoke", "熏腌坊", `熏腌坊自动处理了 ${converted} 份生食。`, [
          `生食 → 熏食 ${converted} 份`, `保鲜 ${getSmokedShelfLife(state)} 天`
        ], "good");
      }
    }
    if (autoCooking) {
      const raw = state.foods.filter(f => f.count > 0 && f.preserve === "raw" && isFleshKind(f.kind));
      let converted = 0;
      for (const f of raw) {
        converted += f.count;
        f.preserve = "smoked";
        f.shelfLife = getSmokedShelfLife(state);
        f.acquiredDay = state.day;
      }
      const lines = [];
      if (converted > 0) lines.push(`生食 → 熏食 ${converted} 份`);
      lines.push("火种自动续燃，不消耗木材");
      push("smoke", "自动炊事与火种", "自动炊事台和生火装置接管了处理与火种。", lines, "good");
    }

    // 阶段内仍保留状态/恢复结算；自动化只接管常规水、食、火、炊事。
    const sleepHealPerDay = ((state.tent ? M.sleepHeal.tent : 0) + (state.pelt ? M.sleepHeal.pelt : 0)
      + (getBuildingLevelData(state, "shelter").sleepHeal || 0));
    const stressReliefPerDay = M.stressDailyRelief + M.fireRelief;
    let healed = 0;
    let sickDays = 0;
    let injuryDays = 0;
    let coldDamage = 0;
    for (let d = 0; d < days && !state.over; d++) {
      if (state.status.sickness) {
        sickDays += 1;
        applyDamage(state, 10, "疾病");
        if (!state.over) {
          state.status.sickness.daysLeft -= 1;
          if (state.status.sickness.daysLeft <= 0) state.status.sickness = null;
        }
      }
      if (!state.over && state.status.injury) {
        injuryDays += 1;
        state.status.injury.daysLeft -= 1;
        if (state.status.injury.daysLeft <= 0) state.status.injury = null;
      }
      if (!state.over && sleepHealPerDay > 0 && state.hp < state.maxHp) {
        const before = state.hp;
        state.hp = Math.min(state.maxHp, state.hp + sleepHealPerDay);
        healed += state.hp - before;
      }
      if (!state.over) {
        state.stress = clamp(state.stress - stressReliefPerDay, 0, 100);
      }
      if (!state.over && getSeason(state).cold) {
        const warmth = getWinterWarmth(state, !!state.fire);
        if (warmth < 2) {
          const dmg = Math.max(1, Math.round((2 - warmth) * 6));
          applyDamage(state, dmg, "失温");
          coldDamage += dmg;
        }
      }
    }
    if (healed > 0) push("sleep", "自动休整", `营地在 ${days} 天里自动照顾了起居。`, [`体力 +${healed}`], "good");
    if (sickDays > 0 || injuryDays > 0) {
      push("sick", "状态恢复", "自动设备不替代治疗，但时间仍在流逝。", [
        sickDays > 0 ? `疾病结算 ${sickDays} 天` : null,
        injuryDays > 0 ? `负伤恢复 ${injuryDays} 天` : null
      ], state.over ? "bad" : "neutral");
    }
    if (coldDamage > 0) {
      push("stress", "冬季保暖", "鲸眠月的夜晚消耗了不少体力。火、居所或皮毯能减轻失温。", [`体力 −${coldDamage}`], state.over ? "bad" : "bad");
    }
    state.fire = true;
    return steps;
  }
  function finishAutomationStage(state) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法结算");
    if (state.phase !== "automation" || !state.stage) return failure("当前不在自动化阶段。", "无法结算");
    if (state.pendingEvent) return failure("先处理当前事件，再结算阶段。", "有事件待处理");
    if (state.ap > 0 || state.stage.spentAp < state.stage.totalAp) {
      return failure("阶段行动点还没有用完。", "阶段尚未结束");
    }
    const goalDay = getGoalDay(state);
    const completed = state.stage;
    const steps = settleAutomationStage(state, completed);
    if (state.over) {
      return { ok: true, phase: "done", stage: completed, nextStage: null, steps, over: state.over };
    }
    if (completed.goalReached) {
      finalizeWin(state, steps, goalDay);
      return { ok: true, phase: "done", stage: completed, nextStage: null, steps, over: state.over };
    }
    const nextStage = createAutomationStage(state, completed.index + 1, state.day);
    if (!nextStage) {
      finalizeWin(state, steps, goalDay);
    } else {
      state.stage = nextStage;
      state.ap = nextStage.totalAp;
      state.fire = true;
      state.huntOffers = generateHuntOffers(state);
    }
    return { ok: true, phase: "stage", stage: completed, nextStage: state.stage, steps, over: state.over || null };
  }
  function getSmokedShelfLife(state) {
    let days = getBuildingLevelData(state, "smokeRack").smokeDays || D.foods.shelfLife.smoked;
    if (state.tech && state.tech["O-BUT"]) days += 2;
    if (getBuildingLevel(state, "smokehouse") >= 1) days = Math.ceil(days * 1.5);
    return days;
  }
  function damageBuilding(state, buildingId) {
    if (!D.buildings[buildingId] || getBuildingLevel(state, buildingId) <= 0) return false;
    if (!state.damagedBuildings) state.damagedBuildings = {};
    if (state.damagedBuildings[buildingId]) return false;
    state.damagedBuildings[buildingId] = true;
    return true;
  }
  function damageRandomBuilding(state) {
    const candidates = Object.keys(D.buildings).filter(id => getBuildingLevel(state, id) > 0 && !isBuildingDamaged(state, id));
    if (!candidates.length) return null;
    const target = pick(state, candidates);
    return damageBuilding(state, target) ? target : null;
  }
  function rollWeatherDamage(state) {
    if (!isFullYearRun(state) || !getWeatherConfig(state).damageRisk) return null;
    const risk = (getWeatherConfig(state).damageRisk || 0) * (getBuildingLevel(state, "stoneWorkshop") >= 1 ? 0.6 : 1);
    if (!roll(state, risk)) return null;
    return damageRandomBuilding(state);
  }
  function rollTideNetCatches(state, days) {
    const data = getBuildingLevelData(state, "tideNet");
    if (!data || !(data.dailyFishMax > 0)) return 0;
    let total = 0;
    for (let d = 0; d < days; d++) {
      const weights = [15, 35, 30, 20];
      total += weightedSample(state, [0, 1, 2, 3], 1, n => weights[n] || 0)[0] || 0;
    }
    return total;
  }
  function addTideNetCatches(state, days, autoCooking) {
    const wanted = rollTideNetCatches(state, days);
    if (wanted <= 0) return { wanted: 0, added: 0, species: D.foods.fishSpecies[0] };
    const species = D.foods.fishSpecies[0];
    const added = addFoodStack(state, {
      kind: "fish", species: species.id, label: species.name, grade: "B",
      preserve: autoCooking ? "smoked" : "raw", count: wanted,
      acquiredDay: state.day,
      shelfLife: autoCooking ? getSmokedShelfLife(state) : D.foods.shelfLife.rawFish
    });
    return { wanted, added, species };
  }
  function convertRawToSmoked(state, limit) {
    let remaining = limit;
    let converted = 0;
    for (const f of (state.foods || []).slice()) {
      if (remaining <= 0) break;
      if (f.count <= 0 || f.preserve !== "raw" || !isFleshKind(f.kind)) continue;
      const take = Math.min(f.count, remaining);
      if (take === f.count) {
        f.preserve = "smoked";
        f.shelfLife = getSmokedShelfLife(state);
        f.acquiredDay = state.day;
      } else {
        f.count -= take;
        addFoodStack(state, {
          kind: f.kind, species: f.species, label: f.label, grade: f.grade,
          preserve: "smoked", count: take, acquiredDay: state.day,
          shelfLife: getSmokedShelfLife(state)
        });
      }
      converted += take;
      remaining -= take;
    }
    return converted;
  }
  function getInventoryCap(state) {
    return M.inventoryBase + (getBuildingLevelData(state, "warehouse").capacityBonus || 0);
  }
  function getInventoryUsed(state) {
    let used = 0;
    for (const key of D.resourceOrder) used += Math.max(0, state.res[key] || 0);
    for (const f of state.foods || []) used += Math.max(0, f.count || 0);
    return used;
  }
  function getInventoryFree(state) {
    return Math.max(0, getInventoryCap(state) - getInventoryUsed(state));
  }
  function discardResource(state, key, count) {
    const def = D.resources[key];
    if (!def) return { ok: false, text: "未知物品。" };
    const had = Math.max(0, state.res[key] || 0);
    const wanted = count === "all" ? had : Math.max(1, Math.floor(Number(count) || 0) || 1);
    const n = Math.min(had, wanted);
    if (n <= 0) return { ok: false, text: `背包里没有${def.name}可以丢弃。` };
    state.res[key] = had - n;
    log(state, `丢弃了 ${n} 份${def.name}。`, "neutral");
    return { ok: true, kind: "resource", key, count: n, name: def.name, icon: def.icon, lines: [`${def.name} −${n}`, `腾出 ${n} 格`] };
  }
  function discardFood(state, foodId, count) {
    const stack = state.foods.find(f => f.id === foodId);
    if (!stack) return { ok: false, text: "没有找到这份食物。" };
    const had = Math.max(0, stack.count || 0);
    const wanted = count === "all" ? had : Math.max(1, Math.floor(Number(count) || 0) || 1);
    const n = Math.min(had, wanted);
    if (n <= 0) return { ok: false, text: "这份食物已经没有了。" };
    const name = foodName(stack);
    stack.count -= n;
    if (stack.count <= 0) state.foods = state.foods.filter(f => f.id !== foodId);
    log(state, `丢弃了 ${n} 份${name}。`, "neutral");
    return { ok: true, kind: "food", key: `food:${foodId}`, count: n, name, icon: foodIconForKind(stack.kind), lines: [`${name} −${n}`, `腾出 ${n} 格`] };
  }
  function getRouletteEquipDef(equipType, id) {
    const base = equipType === "fire" ? D.fireTools[id]
      : equipType === "tool" ? D.tools[id]
        : equipType === "perk" ? D.survivalTools[id] : null;
    if (!base) return null;
    const salvage = (D.roulette.equipSalvage || {})[`${equipType}:${id}`];
    if (!salvage) return null;
    return { ...base, id, equipType, salvage, name: base.name, icon: base.icon };
  }
  function getRouletteEquips(state) {
    const out = [];
    const add = (equipType, id) => {
      const def = getRouletteEquipDef(equipType, id);
      if (def) out.push({ ...def, uses: equipType === "fire" ? state.fireTools[id].uses : null });
    };
    for (const id of D.firePool) if (state.fireTools[id]) add("fire", id);
    for (const id of Object.keys(D.tools)) if (state.tools[id]) add("tool", id);
    if (state.tent) add("perk", "tent");
    if (state.pelt) add("perk", "pelt");
    return out;
  }
  function ownsRouletteEquip(state, equipType, id) {
    if (equipType === "fire") return !!(state.fireTools && state.fireTools[id]);
    if (equipType === "tool") return !!(state.tools && state.tools[id]);
    if (equipType === "perk") return id === "tent" ? !!state.tent : id === "pelt" ? !!state.pelt : false;
    return false;
  }
  function removeRouletteEquip(state, item) {
    if (item.equipType === "fire") delete state.fireTools[item.id];
    else if (item.equipType === "tool") delete state.tools[item.id];
    else if (item.equipType === "perk") state[item.id] = false;
  }
  function restoreRouletteEquip(state, item) {
    if (item.equipType === "fire") state.fireTools[item.id] = { uses: item.fireUses };
    else if (item.equipType === "tool") state.tools[item.id] = true;
    else if (item.equipType === "perk") state[item.id] = true;
  }
  function rollRouletteMaterials(state, units) {
    const gotByKey = {};
    for (let i = 0; i < units; i++) {
      const key = pick(state, D.roulette.convertPool);
      gotByKey[key] = (gotByKey[key] || 0) + 1;
    }
    const outputs = [];
    for (const [key, count] of Object.entries(gotByKey)) {
      const got = addRes(state, key, count);
      outputs.push({ key, name: D.resources[key].name, icon: D.resources[key].icon, wanted: count, got });
    }
    return outputs;
  }
  function spinRoulette(state, params) {
    params = params || {};
    if (state.over) return { ok: false, text: "这局求生已经结束。" };
    const mode = params.mode === "convert" ? "convert" : "wish";
    const rawStakes = Array.isArray(params.stakes) ? params.stakes : [];
    const snapshots = [];
    const claims = {};
    let totalCount = 0;
    for (const raw of rawStakes) {
      const count = Math.max(0, Math.floor(Number(raw && raw.count) || 0));
      if (count <= 0) continue;
      if (raw.kind === "res") {
        const key = raw.key;
        const def = D.resources[key];
        const have = def ? (state.res[key] || 0) : 0;
        const claimKey = `res:${key}`;
        const remaining = have - (claims[claimKey] || 0);
        if (!def || count > remaining) return { ok: false, text: "投入的资源数量不足。" };
        claims[claimKey] = (claims[claimKey] || 0) + count;
        snapshots.push({ kind: "res", key, count, name: def.name, icon: def.icon });
        totalCount += count;
      } else if (raw.kind === "food") {
        const id = Number(raw.id !== undefined ? raw.id : raw.key);
        const stack = state.foods.find(f => f.id === id);
        const have = stack ? stack.count : 0;
        const claimKey = `food:${id}`;
        const remaining = have - (claims[claimKey] || 0);
        if (!stack || count > remaining) return { ok: false, text: "投入的食物数量不足。" };
        claims[claimKey] = (claims[claimKey] || 0) + count;
        snapshots.push({ kind: "food", id, count, name: foodName(stack), icon: foodIconForKind(stack.kind), stack: { ...stack } });
        totalCount += count;
      } else if (raw.kind === "equip") {
        const equipType = raw.equipType;
        const id = raw.id;
        if (count !== 1) return { ok: false, text: "装备一次只能投入 1 件。" };
        const def = getRouletteEquipDef(equipType, id);
        if (!def) return { ok: false, text: "无法识别要投入的装备。" };
        const claimKey = `equip:${equipType}:${id}`;
        if (claims[claimKey]) return { ok: false, text: "同一件装备只能投入一次。" };
        if (!ownsRouletteEquip(state, equipType, id)) return { ok: false, text: "这件装备已经不在身上了。" };
        claims[claimKey] = 1;
        const snapshot = { kind: "equip", equipType, id, count: 1, name: def.name, icon: def.icon, salvage: def.salvage };
        if (equipType === "fire") snapshot.fireUses = state.fireTools[id].uses;
        snapshots.push(snapshot);
        totalCount += def.salvage;
      } else {
        return { ok: false, text: "无法识别要投入的物品。" };
      }
    }
    if (!totalCount) return { ok: false, text: "先选择要投入的物品。" };

    if (roll(state, D.roulette.rescueChance)) {
      state.over = { type: "win", cause: "救生船", rescue: true, day: state.day };
      log(state, "转盘指向了救生船，你获救了！", "good");
      return {
        ok: true, mode, rescue: true, outcome: { id: "rescue", label: "救生船", tone: "good" },
        title: "救生船！", text: "转盘缓缓停下，指针指向了那艘小小的救生船。潮水把它推到了岸边。",
        lines: ["获得救生船 · 直接通关"], tone: "good", icon: "star"
      };
    }

    for (const item of snapshots) {
      if (item.kind === "res") state.res[item.key] -= item.count;
      else if (item.kind === "food") {
        const stack = state.foods.find(f => f.id === item.id);
        if (stack) {
          stack.count -= item.count;
          if (stack.count <= 0) state.foods = state.foods.filter(f => f.id !== item.id);
        }
      } else {
        removeRouletteEquip(state, item);
      }
    }

    if (mode === "wish") {
      const outcome = weightedSample(state, D.roulette.wishOutcomes, 1, o => o.weight)[0];
      const mult = outcome.multiplier || 0;
      if (mult === 0) {
        log(state, `转盘结果：${outcome.label}，投入的物品消失。`, "bad");
        return {
          ok: true, mode, rescue: false, outcome, title: outcome.label,
          text: "指针停在「空格」上。你投入的物品全部消失了。",
          lines: snapshots.map(i => `${i.name} ×${i.count} 消失`), tone: "bad", icon: "warning"
        };
      }
      const outputs = [];
      const extraOutputs = [];
      let gearBonus = 0;
      const onlyGear = snapshots.every(item => item.kind === "equip");
      for (const item of snapshots) {
        if (item.kind === "equip") {
          restoreRouletteEquip(state, item);
          outputs.push({ name: item.name, icon: item.icon, got: 1, wanted: 1, gear: true });
          if (mult > 1) gearBonus += item.salvage * (mult - 1);
          continue;
        }
        const wanted = item.count * mult;
        let got = 0;
        if (item.kind === "res") got = addRes(state, item.key, wanted);
        else {
          const st = item.stack;
          got = addFoodStack(state, {
            kind: st.kind, species: st.species || null, label: st.label, grade: st.grade,
            preserve: st.preserve, count: wanted, acquiredDay: st.acquiredDay, shelfLife: st.shelfLife
          });
        }
        outputs.push({ name: item.name, icon: item.icon, got, wanted });
      }
      if (gearBonus > 0) extraOutputs.push(...rollRouletteMaterials(state, gearBonus));
      const lines = outputs.map(o => `${o.name} ×${o.wanted}${o.got < o.wanted ? `（背包空间不足，只带回 ×${o.got}）` : " 回到背包"}`);
      for (const o of extraOutputs) {
        lines.push(`装备折算：${o.name} ×${o.wanted}${o.got < o.wanted ? `（背包已满，只带出 ×${o.got}）` : ""}`);
      }
      const tone = mult === 1 ? "neutral" : "good";
      const title = mult === 1 ? "原样返还"
        : (onlyGear ? (mult === 2 ? "装备返还 · 材料翻倍" : "装备返还 · 材料大丰收") : (mult === 2 ? "翻倍！" : "大丰收！"));
      let text;
      if (mult === 1) {
        text = onlyGear
          ? "指针停在「原样」上。装备绕了一圈又回到了背包。"
          : "指针停在「原样」上。物品绕了一圈又回到了背包，什么也没有发生。";
      } else if (onlyGear) {
        text = `指针停在「${outcome.label}」上。装备无法复制，已原样返还；多出的倍数折算成了材料。`;
      } else {
        text = `指针停在「${outcome.label}」上。投入的每一份物品都变成了 ${mult} 份。`;
      }
      const logItems = outputs.map(o => `${o.name} ×${o.got}`).concat(extraOutputs.map(o => `${o.name} ×${o.got}`));
      log(state, `转盘结果：${outcome.label}，${logItems.join("、")}。`, tone === "neutral" ? "neutral" : "good");
      return { ok: true, mode, rescue: false, outcome, title, text, lines, tone, icon: mult === 1 ? "rest" : "star" };
    }

    const gotByKey = {};
    for (let i = 0; i < totalCount; i++) {
      const key = pick(state, D.roulette.convertPool);
      gotByKey[key] = (gotByKey[key] || 0) + 1;
    }
    const outputs = [];
    for (const [key, count] of Object.entries(gotByKey)) {
      const got = addRes(state, key, count);
      outputs.push({ key, name: D.resources[key].name, icon: D.resources[key].icon, wanted: count, got });
    }
    const inText = snapshots.map(i => `${i.name} ×${i.count}`).join("、");
    const outText = outputs.map(o => `${o.name} ×${o.got}`).join("、");
    log(state, `转盘转化：${inText} → ${outText}。`, "good");
    return {
      ok: true, mode, rescue: false, outcome: { id: "convert", label: "随机转化", tone: "good" },
      title: "随机转化", text: "指针停下，投入的物品被重新组合成了别的材料。",
      pointerKey: outputs[0] ? outputs[0].key : null,
      lines: [`${inText} → ${outText}`, ...outputs.map(o => `${o.name} ×${o.got}`)], tone: "good", icon: "craft"
    };
  }
  function getArmorBonus(state) {
    return hasTool(state, "armor") ? (D.tools.armor.defenseBonus || 0) : 0;
  }
  function addRes(state, key, n) {
    const added = Math.min(Math.max(0, Math.floor(n)), getInventoryFree(state));
    if (added > 0) state.res[key] = (state.res[key] || 0) + added;
    return added;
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
    advanceStageClock(state);
  }

  // ------------------------------ 食物 ------------------------------
  function shelfLifeFor(kind, preserve) {
    if (kind === "fruit") return D.foods.shelfLife.fruit;
    if (preserve === "smoked") return D.foods.shelfLife.smoked;
    if (kind === "tuber") return D.foods.shelfLife.tuber;
    if (kind === "seaweed") return D.foods.shelfLife.seaweed;
    if (kind === "shellfish") return D.foods.shelfLife.shellfish;
    if (kind === "cannedMeat") return D.foods.shelfLife.cannedMeat;
    if (kind === "cannedFish") return D.foods.shelfLife.cannedFish;
    if (kind === "ration") return D.foods.shelfLife.ration;
    return kind === "fish" ? D.foods.shelfLife.rawFish : D.foods.shelfLife.rawMeat;
  }
  function isFleshKind(kind) { return kind === "meat" || kind === "fish" || kind === "shellfish"; }
  function foodIconForKind(kind) {
    if (["fruit", "tuber", "seaweed", "shellfish", "fish"].includes(kind)) return kind;
    if (kind === "cannedMeat") return "meat";
    if (kind === "cannedFish") return "fish";
    if (kind === "ration") return "supply";
    return "meat";
  }
  function addFoodStack(state, opts) {
    let count = Math.max(0, Math.floor(Number(opts.count) || 0));
    if (count <= 0) return 0;
    count = Math.min(count, getInventoryFree(state));
    if (count <= 0) return 0;
    const life = opts.shelfLife || shelfLifeFor(opts.kind, opts.preserve);
    const acquiredDay = opts.acquiredDay || state.day;
    const species = opts.species || null;
    const existing = state.foods.find(f =>
      f.kind === opts.kind && f.label === opts.label && f.grade === opts.grade &&
      f.preserve === opts.preserve && f.acquiredDay === acquiredDay && f.shelfLife === life &&
      (f.species || null) === species
    );
    if (existing) { existing.count += count; return count; }
    const stack = {
      id: state.nextFoodId++, kind: opts.kind, label: opts.label, grade: opts.grade,
      preserve: opts.preserve, species, count, acquiredDay, shelfLife: life
    };
    state.foods.push(stack);
    return count;
  }
  function foodName(stack) {
    return (stack.preserve === "smoked" ? "熏" : "") + stack.label;
  }
  function foodDaysLeft(state, stack) {
    const expiry = stack.acquiredDay + stack.shelfLife - 1;
    return expiry - state.day + 1;
  }
  function getFishValues(speciesId, grade) {
    const sp = (D.foods.fishSpecies || []).find(s => s.id === speciesId);
    if (!sp) return Object.assign({}, D.foods.fish);
    const g = D.foods.fishGrades[grade] || D.foods.fishGrades.B;
    return {
      heal: Math.max(1, Math.round(sp.heal * g.statMult)),
      protein: Math.round(sp.protein * g.statMult),
      fat: Math.round(sp.fat * g.statMult),
      stress: g.stress || 0
    };
  }
  function getFoodValues(stack) {
    if (stack.kind === "fish") return stack.species ? getFishValues(stack.species, stack.grade) : Object.assign({}, D.foods.fish);
    if (D.foods[stack.kind]) return Object.assign({}, D.foods[stack.kind]);
    return Object.assign({ protein: 25 }, D.foods.meatGrades[stack.grade] || D.foods.meatGrades.C);
  }
  function rollFishCatch(state) {
    const species = weightedSample(state, D.foods.fishSpecies, 1, s => s.weight)[0];
    const gradeIds = Object.keys(D.foods.fishGrades);
    const grade = weightedSample(state, gradeIds, 1, id => D.foods.fishGrades[id].weight)[0];
    return { species, grade, meatQty: Math.max(1, species.meatQty + (D.foods.fishGrades[grade].yieldBonus || 0)) };
  }
  function getMealPreview(state, stack) {
    const vals = getFoodValues(stack);
    const isFlesh = isFleshKind(stack.kind);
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
      icon: foodIconForKind(stack.kind),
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
    return state.foods.filter(f => f.preserve === "raw" && isFleshKind(f.kind))
      .reduce((sum, f) => sum + f.count, 0);
  }

  // ------------------------------ 开局 ------------------------------
  function getSeasonConfig(seasonId) {
    return D.seasons[seasonId] || D.seasons[D.seasonPool[0]];
  }
  function getSeason(state) {
    return getSeasonConfig(state && state.season);
  }
  function getSeasonForSeed(seed) {
    const pool = D.seasonPool && D.seasonPool.length ? D.seasonPool : ["spring"];
    return pool[hashSeed(`${seed}|landing-season`) % pool.length];
  }
  function getSeasonOrder() {
    return D.seasonOrder && D.seasonOrder.length ? D.seasonOrder : ["spring", "summer", "autumn", "winter"];
  }
  function getSeasonForDay(state, day) {
    const order = getSeasonOrder();
    const landing = state.landingSeason || state.season || order[0];
    const start = Math.max(0, order.indexOf(landing));
    const index = start + Math.floor((Math.max(1, Number(day) || 1) - 1) / (M.daysPerSeason || 91));
    return order[index % order.length];
  }
  function syncSeason(state) {
    const next = getSeasonForDay(state, state.day);
    if (state.season !== next) {
      state.season = next;
      log(state, `季节转为${getSeasonConfig(next).label}。`, "info");
    }
  }
  function isFullYearRun(state) {
    return getGoalDay(state) >= 91;
  }
  function getWeatherForDay(state, day) {
    if (!isFullYearRun(state)) return "clear";
    const season = getSeasonForDay(state, day);
    const pool = (D.weatherPool && D.weatherPool[season]) || ["clear"];
    return pool[hashSeed(`${state.seed}|weather|${day}`) % pool.length] || "clear";
  }
  function getWeatherConfig(state) {
    return (D.weather && D.weather[state.weather]) || D.weather.clear;
  }
  function refreshWeather(state) {
    state.weather = getWeatherForDay(state, state.day);
    state.weatherForecast = getWeatherForDay(state, state.day + 1);
  }
  function getWaterNeed(state) {
    return Math.max(1, Number(getSeason(state).waterNeed) || 1);
  }
  function getWinterWarmth(state, fireForNight) {
    const shelter = getBuildingLevel(state, "shelter");
    return (fireForNight ? 1 : 0) + (state.pelt ? 1 : 0) + (state.tent ? 0.5 : 0)
      + (shelter >= 1 ? 1 : 0) + (shelter >= 2 ? 1 : 0);
  }
  function generateHuntOffers(state) {
    return weightedSample(state, D.beasts, 3, b => b.weight).map(b => b.id);
  }
  function createNewGame(seedInput, options) {
    options = options || {};
    const seed = hashSeed(seedInput === undefined || seedInput === null ? Date.now() : seedInput);
    const requestedGoalDay = Math.floor(Number(options.goalDay));
    const goalDay = Number.isFinite(requestedGoalDay) && requestedGoalDay > 0
      ? requestedGoalDay
      : (M.runDays || M.sliceDays || 14);
    const state = {
      version: M.saveVersion,
      seed,
      rngState: seed,
      day: 1,
      goalDay,
      phase: "startup",
      stage: null,
      ap: M.apPerDay,
      location: "camp",
      season: null,
      landingSeason: null,
      weather: "clear",
      weatherForecast: null,
      tidePressure: 0,
      over: null,
      pendingEvent: null,
      originId: null,
      fireToolId: null,
      forageToolId: null,
      survivalToolId: null,
      fireTools: {},
      tools: {},
      tech: {},
      clues: {},
      projects: Object.fromEntries(Object.keys(D.projects || {}).map(id => [id, 0])),
      nativeRelation: 0,
      nativeFlags: { contact: false, trade: false, taught: false, commune: false, conflict: false, reconciled: false, alliance: false },
      nativeNpc: Object.fromEntries(Object.keys((D.native && D.native.npcs) || {}).map(id => [id, { trades: {}, taught: false }])),
      counters: { manualFishing: 0, manualHunting: 0, searches: 0, cooking: 0, crafts: 0, fireLights: 0 },
      damagedBuildings: {},
      fire: false,
      tent: false,
      pelt: false,
      shelter: 0,
      smokeRack: false,
      traps: 0,
      warehouse: false,
      fireStarter: false,
      rainCollector: false,
      buildingLevels: Object.fromEntries(Object.keys(D.buildings).filter(id => id !== "shelter").map(id => [id, 0])),
      res: {
        wood: M.startingWood, stone: 0, fiber: 0, herb: 0, water: 0,
        hide: 0, bandage: 0, antibiotic: 0, scrap: 0, seed: 0, clay: 0, whaleBone: 0, ammo: 0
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
      flags: { wreckDone: false, guideSeen: false, eventHistory: [] },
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

    // 开局物资与食物：一份随机罐头/口粮 + 一份野果。
    const preservedPool = D.startingPreservedPool && D.startingPreservedPool.length
      ? D.startingPreservedPool : ["ration"];
    const preservedKind = preservedPool[hashSeed(`${seed}|starting-preserved`) % preservedPool.length];
    const preservedDef = D.foods[preservedKind] || D.foods.ration;
    addFoodStack(state, {
      kind: preservedKind, label: preservedDef.label || "开局口粮", grade: "-", preserve: "canned",
      count: 1, acquiredDay: 1, shelfLife: D.foods.shelfLife[preservedKind] || D.foods.shelfLife.ration
    });
    addFoodStack(state, {
      kind: "fruit", label: "野果", grade: "-", preserve: "fresh",
      count: M.startingFruit, acquiredDay: 1, shelfLife: D.foods.shelfLife.fruit
    });
    state.huntOffers = generateHuntOffers(state);
    state.season = getSeasonForSeed(seed);
    state.landingSeason = state.season;
    refreshWeather(state);

    log(state, `潮水把你冲上了无名岛。落地季：${getSeason(state).label}，天气：${getWeatherConfig(state).name}。背包里有一份${preservedDef.label || "口粮"}和一份野果，先确认火、水和食物。`, "info");
    log(state, `你是${origin.name}，带着${D.fireTools[fireId].name}、${D.tools[forageId].name}和${D.survivalTools[survivalId].name}开始了求生。${getSeason(state).desc}`, "info");
    return state;
  }

  function migrateSave(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    let st;
    try { st = JSON.parse(JSON.stringify(raw)); } catch (err) { return null; }
    if (!Number.isFinite(Number(st.version)) || Number(st.version) > M.saveVersion) return null;
    const fromVersion = Number(st.version);

    // v1：14 天切片存档；迁移后仍保持 14 天目标，不把旧局推进到新循环。
    if (fromVersion < 2) {
      if (st.goalDay === undefined) st.goalDay = M.sliceDays || 14;
      if (!st.phase) st.phase = "startup";
      if (st.stage === undefined) st.stage = null;
      if (!st.tech || typeof st.tech !== "object") st.tech = {};
      if (!st.clues || typeof st.clues !== "object") st.clues = {};
    }

    // 所有版本共用的缺省字段。
    if (!D.seasons[st.season]) st.season = D.seasonPool[0];
    if (!st.landingSeason || !D.seasons[st.landingSeason]) st.landingSeason = st.season;
    if (!st.weather || !D.weather[st.weather]) st.weather = "clear";
    if (st.weatherForecast === undefined) st.weatherForecast = null;
    if (!Number.isFinite(Number(st.tidePressure))) st.tidePressure = 0;
    // P2 v3 存档仍是 14 天切片；升级到 v4 后继续 365 天全年版。
    if (fromVersion === 3 && Number(st.goalDay) === 14) st.goalDay = 365;
    if (st.goalDay === undefined || !Number.isFinite(Number(st.goalDay)) || Number(st.goalDay) <= 0) {
      st.goalDay = M.runDays || M.sliceDays || 14;
    }
    if (!Number.isFinite(Number(st.goalDay))) st.goalDay = M.sliceDays || 14;
    if (!st.phase) st.phase = "startup";
    if (st.stage === undefined) st.stage = null;
    if (!st.tech || typeof st.tech !== "object") st.tech = {};
    if (!st.clues || typeof st.clues !== "object") st.clues = {};
    if (!st.flags) st.flags = { wreckDone: false, guideSeen: false, eventHistory: [] };
    if (!Array.isArray(st.flags.eventHistory)) st.flags.eventHistory = [];
    if (st.warehouse === undefined) st.warehouse = false;
    if (st.fireStarter === undefined) st.fireStarter = false;
    if (st.rainCollector === undefined) st.rainCollector = false;
    if (!st.buildingLevels || typeof st.buildingLevels !== "object") st.buildingLevels = {};
    for (const id of Object.keys(D.buildings)) {
      if (id === "shelter") continue;
      if (st.buildingLevels[id] === undefined) st.buildingLevels[id] = st[id] ? 1 : 0;
    }
    if (!st.res || typeof st.res !== "object") st.res = {};
    for (const id of Object.keys(D.resources)) {
      if (st.res[id] === undefined) st.res[id] = 0;
    }
    if (!st.projects || typeof st.projects !== "object") st.projects = {};
    for (const id of Object.keys(D.projects || {})) {
      if (!Number.isFinite(Number(st.projects[id])) || Number(st.projects[id]) < 0) st.projects[id] = 0;
    }
    if (!Number.isFinite(Number(st.nativeRelation))) st.nativeRelation = 0;
    if (!st.nativeFlags || typeof st.nativeFlags !== "object") st.nativeFlags = {};
    for (const key of ["contact", "trade", "taught", "commune", "conflict", "reconciled", "alliance"]) {
      if (st.nativeFlags[key] === undefined) st.nativeFlags[key] = false;
    }
    if (!st.nativeNpc || typeof st.nativeNpc !== "object") st.nativeNpc = {};
    for (const id of Object.keys((D.native && D.native.npcs) || {})) {
      if (!st.nativeNpc[id] || typeof st.nativeNpc[id] !== "object") st.nativeNpc[id] = { trades: {}, taught: false };
      if (!st.nativeNpc[id].trades || typeof st.nativeNpc[id].trades !== "object") st.nativeNpc[id].trades = {};
      if (st.nativeNpc[id].taught === undefined) st.nativeNpc[id].taught = false;
    }
    if (!st.counters || typeof st.counters !== "object") st.counters = {};
    for (const key of ["manualFishing", "manualHunting", "searches", "cooking", "crafts", "fireLights"]) {
      if (st.counters[key] === undefined) st.counters[key] = 0;
    }
    if (!st.damagedBuildings || typeof st.damagedBuildings !== "object") st.damagedBuildings = {};

    st.version = M.saveVersion;
    return st;
  }

  // ------------------------------ 判定预览 ------------------------------
  function getGatherChance(state) {
    let p = getSeason(state).gather * (0.70 + state.abilities.plant);
    p *= getWeatherConfig(state).gatherMult || 1;
    if (isAnxious(state)) p *= 0.9;
    return clamp(p, 0, 0.95);
  }
  function getHerbChance(state) { return getGatherChance(state); }
  function getFishChance(state) {
    let p = 0.50 + (getOrigin(state).fishingBonus || 0);
    p += getWeatherConfig(state).fishBonus || 0;
    if (state.tech && state.tech["O-FISH"]) p += 0.05;
    if (isAnxious(state)) p *= 0.9;
    return clamp(p, 0, 0.95);
  }
  function getBoilExtraChance(state) { return clamp(state.abilities.purify, 0, 0.95); }
  function getChopYield(state) { return 2 + (hasTool(state, "axe") ? 1 : 0); }
  function getFiberYield(state) {
    return 1 + (getOrigin(state).fiberBonus || 0) + (hasTool(state, "vineSickle") ? 1 : 0);
  }
  function getStoneYield(state) {
    return 1 + (getOrigin(state).stoneBonus || 0)
      + (hasTool(state, "chisel") ? 1 : 0)
      + (hasTool(state, "stoneHammer") ? 1 : 0)
      + (state.clues && state.clues.stoneCraft ? 1 : 0);
  }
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
    if (state.fireStarter) {
      out.push({
        id: "fireStarter", name: D.fireStarter.name, icon: D.fireStarter.icon,
        desc: D.fireStarter.desc, chance: 1, uses: null, usable: true, reason: ""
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
    return clamp(0.5 + getCombatTierValue(state) - D.tiers[b.threat] + getHuntWeaponInfo(state).bonus, 0, 0.95);
  }
  function getHuntOffers(state) {
    return state.huntOffers.map(id => getBeast(id)).filter(Boolean);
  }

  function grantSearchBonusClue(state) {
    const keys = ["jungleTrail", "valleyClimb", "oldStation", "dredgeHook", "tideGateLegend"];
    for (const key of keys) {
      if (!(state.clues && state.clues[key])) {
        if (!state.clues) state.clues = {};
        state.clues[key] = true;
        return key;
      }
    }
    return null;
  }

  function doSearchAction(state, actionId) {
    const loc = D.locations.find(l => l.id === state.location);
    if (!loc || !loc.search || loc.search.action !== actionId) {
      return failure("这里不能进行这项搜查。", "无法搜查");
    }
    const bonusLines = [];
    if (state.flags && state.flags.signalClue) {
      const clueId = grantSearchBonusClue(state);
      if (clueId) {
        const clue = D.clues[clueId];
        bonusLines.push(`线索：${clue ? clue.name : clueId}`);
      }
      state.flags.signalClue = false;
    }
    beginAP(state);
    if (!state.counters) state.counters = {};
    state.counters.searches = (state.counters.searches || 0) + 1;
    const ev = getSearchEventForLocation(state, loc.id);
    if (ev) {
      state.pendingEvent = ev.id;
      log(state, `搜查时发现了一条线索：${ev.title}。`, "info");
      return makeOutcome("发现了线索", "你放慢脚步，注意到了一些值得追查的东西。", bonusLines, "neutral", "map");
    }
    const hasSearchSense = hasTool(state, "telescope") || !!(state.tech && state.tech.E6)
      || getBuildingLevel(state, "surveyStation") >= 1;
    if (hasSearchSense) {
      const clueId = grantSearchBonusClue(state);
      if (clueId) {
        const clue = D.clues[clueId];
        bonusLines.push(`线索：${clue ? clue.name : clueId}`);
      }
    }
    const fallback = loc.search.fallback || {};
    const lines = bonusLines.slice();
    let extraApplied = false;
    for (const [key, count] of Object.entries(fallback.res || {})) {
      const extra = hasSearchSense && !lines.some(l => l.startsWith("线索：")) && !extraApplied ? 1 : 0;
      extraApplied = extraApplied || extra > 0;
      const clueExtra = key === "clay" && state.clues && state.clues.clayVein ? 1 : 0;
      const added = addRes(state, key, count + extra + clueExtra);
      const name = (D.resources[key] && D.resources[key].name) || key;
      lines.push(`${name} +${added}${extra ? "（搜查加成额外发现）" : ""}${clueExtra ? "（陶土脉线索额外 +1）" : ""}`);
      if (added < count + extra + clueExtra) lines.push(`背包已满，${name}没能带回`);
    }
    return makeOutcome("四处看了看", fallback.text || "你仔细搜查了附近。", lines, "neutral", "map");
  }

  function doSignalGunAction(state, mode) {
    if (!hasTool(state, "signalGun")) return failure("需要军用信号枪。", "无法使用");
    if ((state.res.ammo || 0) <= 0) return failure("没有弹药。", "无法使用");
    if (!["deter", "beacon", "clue"].includes(mode)) return failure("未知的信号枪用法。", "无法使用");
    if (mode === "deter" && state.flags && state.flags.signalDeter) return failure("已有待生效的威慑。", "无法使用");
    if (mode === "clue" && state.flags && state.flags.signalClue) return failure("下一次搜查已经带有额外线索。", "无法使用");
    const beaconDone = !D.projects || !D.projects.tideBeacon
      || (state.projects && state.projects.tideBeacon >= D.projects.tideBeacon.stages.length);
    if (mode === "beacon") {
      if (!(state.tech && state.tech.R1)) return failure("尚未开启听潮信标项目。", "无法使用");
      if (beaconDone) return failure("听潮信标已经完成。", "无法使用");
      const stageIndex = (state.projects && state.projects.tideBeacon) || 0;
      if (state.flags.signalBeaconBonus && state.flags.signalBeaconBonusStage === stageIndex) {
        return failure("本阶段已经使用过信标助推。", "无法使用");
      }
    }
    beginAP(state);
    state.res.ammo = Math.max(0, (state.res.ammo || 0) - 1);
    if (!state.flags) state.flags = {};
    let title = "", text = "", lines = [];
    if (mode === "deter") {
      state.flags.signalDeter = true;
      title = "信号枪 · 威慑";
      text = "一枚信号弹升上天空，刺眼的红光在树梢上停了一会儿。林间和营地外的动静都安静下来。";
      lines = ["弹药 −1", "下一次夜袭/野兽袭击将被威慑"];
    } else if (mode === "beacon") {
      state.flags.signalBeaconBonus = true;
      state.flags.signalBeaconBonusStage = (state.projects && state.projects.tideBeacon) || 0;
      title = "信号枪 · 听潮信标";
      text = "按照听潮台的频率打出信号，让信标项目下一次推进少花一点力气。";
      lines = ["弹药 −1", "听潮信标下一次推进 AP −1（每阶段限 1）"];
    } else {
      state.flags.signalClue = true;
      title = "信号枪 · 照明";
      text = "照明弹把附近照得如同白昼，你注意到一些平时会错过的痕迹。";
      lines = ["弹药 −1", "下一次搜查/逛逛额外发现 1 条线索"];
    }
    log(state, `军用信号枪：${title}。`, "good");
    return makeOutcome(title, text, lines, "good", "fire");
  }

  function getActionInfo(state, actionId) {
    if (state.over) return { enabled: false, reason: "求生已结束", meta: "求生已结束" };
    if (state.pendingEvent) return { enabled: false, reason: "先处理当前事件", meta: "有事件待处理" };
    if (state.ap <= 0) return {
      enabled: false,
      reason: state.phase === "automation" ? "阶段行动点已用尽" : "今日行动点已用尽",
      meta: "行动点不足"
    };
    const ok = meta => ({ enabled: true, reason: "", meta });
    const no = reason => ({ enabled: false, reason, meta: reason });
    const free = getInventoryFree(state);
    const spaceNo = () => no("背包已满，先整理背包或建仓库");
    switch (actionId) {
      case "lightFire":
        return state.fire ? no("火种正在燃烧") : ok("选择取火方式");
      case "boil":
        if (!state.fire) return no("需要火种");
        if (free <= 0) return spaceNo();
        return ok(`2 水 · ${pct(getBoilExtraChance(state))} 额外 +1`);
      case "pickWood":
        if (free <= 0) return spaceNo();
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
        const opts = getTreatOptions(state);
        if (!opts.length) return no(state.hp < state.maxHp ? "没有可用药品" : "当前无需治疗");
        return opts.some(o => o.available) ? ok("处理状态") : no("没有可用药品");
      }
      case "gather":
        if (free <= 0) return spaceNo();
        return ok(`成功率 ${pct(getGatherChance(state))}`);
      case "gatherHerb":
        if (free <= 0) return spaceNo();
        return ok(`成功率 ${pct(getHerbChance(state))}`);
      case "chop":
        if (free <= 0) return spaceNo();
        return ok(`+${getChopYield(state)} 木材`);
      case "fiber":
        if (free <= 0) return spaceNo();
        return ok(`+${getFiberYield(state)} 线材`);
      case "mine":
        if (free <= 0) return spaceNo();
        return ok(`+${getStoneYield(state)} 石材`);
      case "hunt":
        if (state.status.injury) return no("负伤中，无法狩猎");
        if (!hasAnyWeapon(state)) return no("需要武器");
        if (free <= 0) return spaceNo();
        return ok("选择今日猎物");
      case "fish":
        if (!hasTool(state, "rod")) return no("需要鱼竿");
        if (free <= 0) return spaceNo();
        return ok(`成功率 ${pct(getFishChance(state))}`);
      case "valleyForage":
        if (free <= 0) return spaceNo();
        return ok("块茎 +1 · 种子 +1");
      case "valleyClay":
        if (free <= 0) return spaceNo();
        return ok(`陶土 +${2 + (state.clues && state.clues.clayVein ? 1 : 0)}`);
      case "shoreForage":
        if (free <= 0) return spaceNo();
        return ok("海藻 +1 · 贝类 +1");
      case "dive":
        if (free <= 0) return spaceNo();
        return ok("海藻 / 贝类 / 金属零件 · 有受伤风险");
      case "signalGun":
        if (!hasTool(state, "signalGun")) return no("需要军用信号枪");
        if ((state.res.ammo || 0) <= 0) return no("没有弹药");
        return ok("选择：威慑 / 信标 / 线索");
      case "repair": {
        const damaged = Object.keys(state.damagedBuildings || {})
          .filter(id => state.damagedBuildings[id] && getBuildingLevel(state, id) > 0);
        if (!damaged.length) return no("没有受损设施");
        if ((state.res.wood || 0) < 2) return no("需要 2 木材");
        return ok(`修复 ${D.buildings[damaged[0]] ? D.buildings[damaged[0]].name : damaged[0]} · 木材 −2`);
      }
      case "depart": {
        if (getGoalDay(state) < 365) return no("当前不是 365 天完整流程");
        if (state.day >= 365) return no("归潮日已到，会自动结算");
        if (getAvailableRescueEndings(state).every(id => id === "E-R1")) return no("尚未完成可提前启程的救援路线");
        return ok("按已完成路线提前离岛");
      }
      case "searchInfo":
      case "wander": {
        const loc = D.locations.find(l => l.id === state.location);
        if (!loc || !loc.search || loc.search.action !== actionId) return no("这里不能进行这项搜查");
        return ok("1 AP · 发现当地线索或少量资源");
      }
      default:
        return no("未知行动");
    }
  }

  function getRecipeRows(state) {
    return D.recipes
      .filter(r => !r.origin || r.origin === state.originId)
      .map(r => {
      const costItems = Object.entries(r.cost).map(([key, need]) => ({
        key, name: D.resources[key].name, icon: D.resources[key].icon,
        have: state.res[key] || 0, need, ok: (state.res[key] || 0) >= need
      }));
      let ownedReason = "";
      let owned = false;
      if (r.target === "upgrade") {
        const current = getBuildingLevel(state, r.building);
        if (current >= r.level) { owned = true; ownedReason = `已经达到 Lv${r.level}`; }
        else if (current !== r.level - 1) ownedReason = current === 0 ? "需要先建造" : `需要先达到 Lv${r.level - 1}`;
      }
      else if (r.target === "shelter" && state.shelter >= 1) { owned = true; ownedReason = "已经拥有居所"; }
      else if (r.target === "smokeRack" && state.smokeRack) { owned = true; ownedReason = "已经拥有熏肉架"; }
      else if (r.target === "warehouse" && state.warehouse) { owned = true; ownedReason = "已经拥有储物仓库"; }
      else if (r.target === "fireStarter" && state.fireStarter) { owned = true; ownedReason = "已经拥有生火装置"; }
      else if (r.target === "rainCollector" && state.rainCollector) { owned = true; ownedReason = "已经拥有集雨器"; }
      else if (r.target === "building") {
        const current = getBuildingLevel(state, r.building);
        const needLevel = r.level || 1;
        if (current >= needLevel) { owned = true; ownedReason = `已经达到 Lv${needLevel}`; }
      }
      else if (r.target === "tool" && hasTool(state, r.toolId)) { owned = true; ownedReason = "已经拥有"; }
      else if (r.target === "perk" && state[r.perk]) { owned = true; ownedReason = "已经拥有"; }
      else if (r.target === "trap" && state.traps >= getTrapMax(state)) { owned = true; ownedReason = `陷阱已达上限（${getTrapMax(state)} 个）`; }
      let requirementReason = "";
      if (r.requiresTech && !(state.tech && state.tech[r.requiresTech])) {
        const tech = D.tech && D.tech[r.requiresTech];
        requirementReason = `需要研究：${tech ? tech.name : r.requiresTech}`;
      }
      if (!requirementReason && r.requiresBuildings) {
        for (const [building, level] of Object.entries(r.requiresBuildings)) {
          if (getBuildingLevel(state, building) < level) {
            const def = D.buildings[building];
            requirementReason = `需要 ${def ? def.name : building} Lv${level}`;
            break;
          }
        }
      }
      if (!requirementReason && r.minDay && state.day < r.minDay) {
        requirementReason = `第 ${r.minDay} 天起可制作`;
      }
      const costOk = costItems.every(c => c.ok);
      const available = !ownedReason && !requirementReason && costOk;
      return {
        ...r, costItems, available, owned,
        reason: ownedReason || requirementReason || (!costOk ? "材料不足" : ""),
        chance: r.skill ? state.abilities[r.skill] : 1,
        skillName: r.skill ? D.abilities[r.skill].name : null
      };
    }).filter(Boolean);
  }

  function getTechRows(state) {
    const techs = D.tech || {};
    const hasBench = getBuildingLevel(state, "researchBench") >= 1;
    return Object.values(techs).filter(t => !t.origin || t.origin === state.originId).map(t => {
      const costItems = Object.entries(t.cost || {}).map(([key, need]) => ({
        key, name: D.resources[key].name, icon: D.resources[key].icon,
        have: state.res[key] || 0, need, ok: (state.res[key] || 0) >= need
      }));
      const costOk = costItems.every(c => c.ok);
      const apCost = t.ap || 1;
      let reason = "";
      if (state.tech && state.tech[t.id]) reason = "已研究";
      else if (!hasBench) reason = "需要研究台";
      else reason = getRequirementReason(state, t);
      if (!reason && !costOk) reason = "材料不足";
      if (!reason && state.ap < apCost) reason = "行动点不足";
      return {
        ...t, costItems, apCost, researched: !!(state.tech && state.tech[t.id]),
        available: !reason, reason
      };
    });
  }
  function getClueBookRows(state) {
    const techs = Object.values(D.tech || {});
    return Object.entries(D.clues || {}).map(([id, def]) => {
      const known = !!(state.clues && state.clues[id]);
      const techsUsed = techs
        .filter(t => (t.requiresClues || []).includes(id))
        .map(t => ({ id: t.id, name: t.name, branch: t.branch || "生存", researched: !!(state.tech && state.tech[t.id]) }));
      return {
        id, name: def.name, desc: def.desc || "", group: def.group || "其他",
        source: def.source || "探索与事件", passive: def.passive || "",
        known, techs: techsUsed
      };
    });
  }
  function researchTech(state, techId) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法研究");
    if (state.pendingEvent) return failure("先处理当前事件，再继续研究。", "有事件待处理");
    const row = getTechRows(state).find(t => t.id === techId);
    if (!row) return failure("未知研究。", "无法研究");
    if (!row.available) return failure(row.reason || "暂时无法研究。", "无法研究");
    for (let i = 0; i < row.apCost; i++) beginAP(state);
    for (const c of row.costItems) state.res[c.key] = (state.res[c.key] || 0) - c.need;
    if (!state.tech) state.tech = {};
    state.tech[techId] = true;
    // 少数出身科技和探索科技会直接揭示线索。
    if (techId === "O-FISH" || techId === "O-EXP") {
      if (!state.clues) state.clues = {};
      state.clues[techId === "O-FISH" ? "tideGateLegend" : "tideChart"] = true;
    }
    if (techId === "O-HUN") {
      if (!state.flags) state.flags = {};
      state.flags.beastKingTracked = true;
    }
    log(state, `研究完成：${row.name}。`, "good");
    return makeOutcome(`研究完成：${row.name}`, row.desc, [row.effect], "good", "craft");
  }

  function getNativeStage(state) {
    if (!state.nativeFlags || !state.nativeFlags.contact) return "未接触";
    const stages = (D.native && D.native.stages) || [];
    let name = stages.length ? stages[0].name : "中立";
    for (const stage of stages) {
      if ((state.nativeRelation || 0) >= stage.min) name = stage.name;
    }
    return name;
  }
  function nativeItemRows(state, map) {
    return Object.entries(map || {}).map(([key, need]) => ({
      key, name: (D.resources[key] && D.resources[key].name) || key,
      icon: (D.resources[key] && D.resources[key].icon) || "supply",
      have: state.res[key] || 0, need, ok: (state.res[key] || 0) >= need
    }));
  }
  function getNativeInfo(state) {
    const flags = state.nativeFlags || {};
    const contact = !!flags.contact;
    const conflict = !!flags.conflict;
    const hasN1 = !!(state.tech && state.tech.N1);
    const blocked = !contact ? "尚未与屿民接触" : (conflict ? "先修复与屿民的关系" : "");
    const npcs = Object.values((D.native && D.native.npcs) || {}).map(def => {
      const ns = (state.nativeNpc && state.nativeNpc[def.id]) || { trades: {}, taught: false };
      const offers = (def.offers || []).map(offer => {
        const count = ns.trades[offer.id] || 0;
        const costItems = nativeItemRows(state, offer.cost);
        const gainItems = Object.entries(offer.gain || {}).map(([key, n]) => ({
          key, count: n, name: (D.resources[key] && D.resources[key].name) || key,
          icon: (D.resources[key] && D.resources[key].icon) || "supply"
        }));
        let reason = blocked;
        if (!reason && !hasN1) reason = "需要先研究潮汐手语";
        if (!reason && count >= (offer.limit || 1)) reason = "已经换完";
        if (!reason && costItems.some(c => !c.ok)) reason = "材料不足";
        return { ...offer, count, limitCount: offer.limit || 1, costItems, gainItems, available: !reason, reason };
      });
      const t = def.teaches || {};
      const learned = !!(state.clues && state.clues[t.id]);
      let teachReason = blocked;
      if (!teachReason && !hasN1) teachReason = "需要先研究潮汐手语";
      if (!teachReason && learned) teachReason = "已经学会";
      if (!teachReason && (state.nativeRelation || 0) < (t.relationMin || 0)) teachReason = `关系需要达到 ${t.relationMin}`;
      return {
        ...def, offers, taught: !!ns.taught,
        teaches: { ...t, learned, available: !teachReason, reason: teachReason }
      };
    });
    const recCost = nativeItemRows(state, (D.native && D.native.reconcile && D.native.reconcile.cost) || {});
    let recReason = conflict ? "" : "当前没有冲突";
    if (!recReason && recCost.some(c => !c.ok)) recReason = "需要馈赠：线材不足";
    return {
      contact, conflict, reconciled: !!flags.reconciled, relation: state.nativeRelation || 0,
      stage: getNativeStage(state), npcs,
      reconcile: {
        available: !recReason, reason: recReason, ap: (D.native && D.native.reconcile && D.native.reconcile.ap) || 1,
        costItems: recCost
      }
    };
  }
  function tradeNative(state, npcId, offerId) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法交易");
    if (state.pendingEvent) return failure("先处理当前事件，再继续交易。", "有事件待处理");
    const npc = getNativeInfo(state).npcs.find(n => n.id === npcId);
    const offer = npc && npc.offers.find(o => o.id === offerId);
    if (!offer) return failure("没有这项交易。", "无法交易");
    if (!offer.available) return failure(offer.reason || "现在不能交易。", "无法交易");
    if (state.ap <= 0) return failure("行动点不足。", "无法交易");
    beginAP(state);
    for (const c of offer.costItems) state.res[c.key] = (state.res[c.key] || 0) - c.need;
    for (const g of offer.gainItems) addRes(state, g.key, g.count);
    const ns = state.nativeNpc[npcId] || (state.nativeNpc[npcId] = { trades: {}, taught: false });
    const previousTrades = Object.values(ns.trades).reduce((a, b) => a + (Number(b) || 0), 0);
    ns.trades[offer.id] = (ns.trades[offer.id] || 0) + 1;
    const gainRelation = previousTrades < 3 ? (offer.relation || 2) : 0;
    state.nativeRelation = clamp((state.nativeRelation || 0) + gainRelation, -100, 100);
    state.nativeFlags.trade = true;
    log(state, `与${npc.name}交易：${offer.name}。`, "good");
    return makeOutcome(`与${npc.name}交易`, "双方把东西放在中间，按潮谷的规矩交换。", [
      ...offer.costItems.map(c => `${c.name} −${c.need}`),
      ...offer.gainItems.map(g => `${g.name} +${g.count}`),
      gainRelation ? `屿民关系 +${gainRelation}` : null
    ], "good", "paw");
  }
  function learnNative(state, npcId, knowledgeId) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法请教");
    if (state.pendingEvent) return failure("先处理当前事件，再继续请教。", "有事件待处理");
    const npc = getNativeInfo(state).npcs.find(n => n.id === npcId);
    if (!npc || npc.teaches.id !== knowledgeId) return failure("没有这项知识。", "无法请教");
    if (!npc.teaches.available) return failure(npc.teaches.reason || "现在不能请教。", "无法请教");
    if (state.ap <= 0) return failure("行动点不足。", "无法请教");
    beginAP(state);
    if (!state.clues) state.clues = {};
    state.clues[knowledgeId] = true;
    const ns = state.nativeNpc[npcId] || (state.nativeNpc[npcId] = { trades: {}, taught: false });
    ns.taught = true;
    state.nativeFlags.taught = true;
    state.nativeRelation = clamp((state.nativeRelation || 0) + 10, -100, 100);
    log(state, `向${npc.name}请教：${npc.teaches.name}。`, "good");
    return makeOutcome(`学会：${npc.teaches.name}`, `${npc.name}一边示范一边解释，你把要领记了下来。`, [
      `线索：${npc.teaches.name}`, "屿民关系 +10"
    ], "good", "paw");
  }
  function reconcileNative(state) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法和解");
    if (state.pendingEvent) return failure("先处理当前事件，再尝试和解。", "有事件待处理");
    const info = getNativeInfo(state);
    if (!info.contact) return failure("尚未与屿民接触。", "无法和解");
    if (!info.conflict) return failure("当前没有需要修复的冲突。", "无法和解");
    if (!info.reconcile.available) return failure(info.reconcile.reason, "无法和解");
    if (state.ap <= 0) return failure("行动点不足。", "无法和解");
    beginAP(state);
    for (const c of info.reconcile.costItems) state.res[c.key] = (state.res[c.key] || 0) - c.need;
    const gain = (D.native && D.native.reconcile && D.native.reconcile.relation) || 15;
    state.nativeRelation = clamp((state.nativeRelation || 0) + gain, -100, 100);
    state.nativeFlags.conflict = false;
    state.nativeFlags.reconciled = true;
    log(state, "带着线材和诚意去潮谷，尝试修复关系。", "good");
    return makeOutcome("尝试和解", "你把线材放在梯田边，没有多说什么。潮谷的人看了很久，终于有人把东西收下。", [
      "线材 −2", `屿民关系 +${gain}`, "冲突标记解除"
    ], "good", "paw");
  }
  function getProjectApCost(state, projectId, stage, currentIndex) {
    let cost = stage.ap || 1;
    const tech = state.tech || {};
    if (projectId === "tideBeacon") {
      if (tech.E4) cost -= 1;
      if (tech["O-SOL"]) cost -= 1;
      if (state.flags && state.flags.signalBeaconBonus
        && state.flags.signalBeaconBonusStage === currentIndex) cost -= 1;
    }
    if (projectId === "tideBeacon" || projectId === "newBoat") {
      if (tech["O-STONE"] || hasTool(state, "chisel") || getBuildingLevel(state, "stoneWorkshop") >= 1) cost -= 1;
    }
    return Math.max(1, cost);
  }
  function getProjectRows(state) {
    const out = [];
    for (const def of Object.values(D.projects || {})) {
      const stages = def.stages || [];
      const current = Math.max(0, Math.min(stages.length, Number(state.projects && state.projects[def.id]) || 0));
      const complete = current >= stages.length;
      let nextStage = null;
      if (!complete) {
        const stage = stages[current];
        const costItems = nativeItemRows(state, stage.cost);
        const apCost = getProjectApCost(state, def.id, stage, current);
        let reason = getRequirementReason(state, stage.requires);
        if (!reason && costItems.some(c => !c.ok)) reason = "材料不足";
        if (!reason && state.ap < apCost) reason = "行动点不足";
        nextStage = {
          ...stage, index: current, costItems, apCost,
          available: !reason, reason
        };
      }
      out.push({
        ...def, current, total: stages.length, complete,
        progressLabel: complete ? "已完成" : `第 ${current + 1} / ${stages.length} 阶段`,
        nextStage
      });
    }
    return out;
  }
  function advanceProject(state, projectId) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法推进项目");
    if (state.pendingEvent) return failure("先处理当前事件，再继续项目。", "有事件待处理");
    const row = getProjectRows(state).find(p => p.id === projectId);
    if (!row) return failure("未知项目。", "无法推进项目");
    if (row.complete) return failure("这个项目已经完成。", "无法推进项目");
    const next = row.nextStage;
    if (!next || !next.available) return failure((next && next.reason) || "条件不足。", "无法推进项目");
    if (state.ap < next.apCost) return failure("行动点不足。", "无法推进项目");
    const projectDef = D.projects[projectId];
    const stage = projectDef.stages[row.current];
    for (let i = 0; i < next.apCost; i++) beginAP(state);
    for (const c of next.costItems) state.res[c.key] = (state.res[c.key] || 0) - c.need;
    if (!state.projects) state.projects = {};
    state.projects[projectId] = row.current + 1;
    const lines = [];
    applyStoryEffects(state, stage.effects || {}, lines);
    if (projectId === "tideBeacon" && state.flags.signalBeaconBonus
      && state.flags.signalBeaconBonusStage === row.current) {
      state.flags.signalBeaconBonus = false;
    }
    if (!state.flags) state.flags = {};
    state.flags["projectStage_" + projectId + "_" + row.current] = true;
    if (stage.event) {
      const history = Array.isArray(state.flags.eventHistory) ? state.flags.eventHistory : [];
      if (!history.includes(stage.event)) state.pendingEvent = stage.event;
    }
    log(state, `项目「${projectDef.name}」：${stage.name} 完成。`, "good");
    return makeOutcome(`项目推进：${stage.name}`, stage.desc, lines, "good", projectDef.icon);
  }

  function getTreatOptions(state) {
    const opts = [];
    if (!state.status.injury && state.hp < state.maxHp && (state.res.bandage || 0) > 0) {
      opts.push({
        method: "fieldDressing", target: "field", name: "应急包扎", icon: "bandage",
        available: true, chance: 1,
        desc: `没有负伤时用绷带处理擦伤，恢复 ${M.fieldDressingHeal} 点体力；不治疗疾病`,
        reason: ""
      });
    }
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
      const herbChance = clamp((doc ? 1 : state.abilities.plant)
        + (state.tech && state.tech["O-DOC"] ? 0.15 : 0)
        + (getBuildingLevel(state, "pharmacy") >= 1 ? 0.15 : 0), 0, 1);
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
    const waterNeed = getWaterNeed(state);
    if ((state.res.water || 0) < waterNeed) warnings.push((state.res.water || 0) <= 0
      ? "今晚没有淡水：入夜将 −30 体力"
      : `今晚需要 ${waterNeed} 份淡水：当前只有 ${state.res.water || 0} 份，会脱水`);
    if (!hasFood) warnings.push("今晚没有食物：入夜将 −20 体力");
    if (state.fire && !getBuildingLevelData(state, "fireStarter").freeFirewood && (state.res.wood || 0) <= 0) warnings.push("没有木材添火：今晚火种会熄灭");
    if (getSeason(state).cold && getWinterWarmth(state, !!state.fire) < 2) warnings.push("鲸眠月保暖不足：需要有火、居所或皮毯中的至少两类");
    return warnings;
  }

  // ------------------------------ 执行行动 ------------------------------
  function doAction(state, actionId, params) {
    params = params || {};
    if (state.over) return failure("这局求生已经结束。", "无法行动");
    if (state.pendingEvent) return failure("先处理当前事件，再继续行动。", "有事件待处理");
    if (state.ap <= 0) return failure(state.phase === "automation" ? "阶段行动点已用尽，先结算阶段。" : "今日行动点已用尽，先结束今天吧。", "行动点不足");
    const spaceActions = ["boil", "gather", "gatherHerb", "chop", "pickWood", "fiber", "mine", "fish", "hunt"];
    if (spaceActions.includes(actionId) && getInventoryFree(state) <= 0) {
      return failure("背包已满，先点右上「整理」丢弃物品，或建造储物仓库扩容。", "背包已满");
    }

    switch (actionId) {
      case "depart": {
        if (getGoalDay(state) < 365) return failure("当前不是 365 天完整流程。", "无法启程");
        if (state.day >= 365) return failure("归潮日已到，等待自动救援结算。", "无法启程");
        if (getAvailableRescueEndings(state).every(id => id === "E-R1")) return failure("尚未完成任何救援路线。", "无法启程");
        beginAP(state);
        state.pendingEvent = null;
        finalizeWin(state, [], 365);
        return makeOutcome(state.over.endingName, "你决定不再等归潮日，带着已完成的路线提前启程。", [
          state.over.originEpilogue || "", "提前离岛", "归潮日前启程"
        ], "good", (D.endings.rescue[state.over.endingId] && D.endings.rescue[state.over.endingId].icon) || "map");
      }
      case "repair": {
        const damaged = Object.keys(state.damagedBuildings || {})
          .filter(id => state.damagedBuildings[id] && getBuildingLevel(state, id) > 0);
        if (!damaged.length) return failure("没有受损的设施。", "无需修缮");
        if ((state.res.wood || 0) < 2) return failure("修缮需要 2 份木材。", "材料不足");
        beginAP(state);
        const target = damaged[0];
        state.res.wood -= 2;
        delete state.damagedBuildings[target];
        const name = D.buildings[target] ? D.buildings[target].name : target;
        log(state, `修缮了受损的${name}。`, "good");
        return makeOutcome("修缮完成", `你把${name}重新加固好，夜里又能正常运作了。`, [`${name} 已恢复 · 木材 −2`], "good", "craft");
      }
      case "searchInfo":
      case "wander":
        return doSearchAction(state, actionId);
      case "signalGun":
        return doSignalGunAction(state, params.mode);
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
          state.counters.fireLights = (state.counters.fireLights || 0) + 1;
          log(state, `用${opt.name}生起了火。`, "good");
          return makeOutcome("火种燃起", `你用${opt.name}点亮了营地篝火。`, [], "good", "fire");
        }
        log(state, `用${opt.name}生火失败。`, "bad");
        return makeOutcome("生火失败", `${opt.name}没能点着，再试一次需要新的行动点。`, [], "bad", "fire");
      }
      case "boil": {
        if (!state.fire) return failure("需要火种。", "无法煮水");
        beginAP(state);
        let gained = addRes(state, "water", 2);
        let extra = false, lost = gained < 2;
        if (roll(state, getBoilExtraChance(state))) {
          const more = addRes(state, "water", 1);
          if (more > 0) {
            extra = true; gained += more;
            growAbility(state, "purify");
          } else {
            lost = true;
          }
        }
        state.stats.waterBoiled += gained;
        const lines = [`淡水 +${gained}${extra ? "（净化额外 +1）" : ""}`];
        if (lost) lines.push("背包已满，多余的淡水没能带走");
        log(state, `煮沸淡水，得到 ${gained} 份${lost ? "（背包已满，有溢出）" : ""}。`, "good");
        return makeOutcome(
          "煮水完成",
          lost ? "火焰把水煮沸了，但背包已经塞不下更多。" : (extra ? "火焰把水煮沸，还多蒸馏出了一份。" : "火焰把水煮沸，淡水装满了容器。"),
          lines, "good", "water"
        );
      }
      case "gather": {
        beginAP(state);
        if (!roll(state, getGatherChance(state))) {
          log(state, "在丛林里转了一圈，什么也没采到。", "bad");
          return makeOutcome("两手空空", "枝叶间没有找到能吃的果实。", [], "bad", "fruit");
        }
        const n = 1 + (getOrigin(state).fruitBonus || 0) + (hasTool(state, "hoe") ? 1 : 0);
        const fruitAdded = addFoodStack(state, {
          kind: "fruit", label: "野果", grade: "-", preserve: "fresh",
          count: n, acquiredDay: state.day, shelfLife: D.foods.shelfLife.fruit
        });
        let herbN = 0;
      if (roll(state, getSeason(state).herbChance)) { herbN = addRes(state, "herb", 1); }
        growAbility(state, "plant");
        state.stats.fruits += fruitAdded;
        state.stats.herbs += herbN;
        const lines = [`野果 +${fruitAdded}`];
        if (fruitAdded < n) lines.push("背包已满，多出的野果没能带走");
        if (herbN) lines.push("草药 +1");
        log(state, `采摘成功：野果 +${fruitAdded}${herbN ? "，草药 +1" : ""}。`, "good");
        return makeOutcome("采摘成功", "丛林没有辜负你，藤蔓和灌木间藏着食物。", lines, "good", "fruit");
      }
      case "gatherHerb": {
        beginAP(state);
        if (!roll(state, getHerbChance(state))) {
          log(state, "在草丛和树根旁找了半天，没有找到能用的草药。", "bad");
          return makeOutcome("没找到草药", "你拨开灌木找了很久，只看到几片普通的叶子。", [], "bad", "herb");
        }
        const herbWanted = 1 + (hasTool(state, "shears") ? 1 : 0);
        const added = addRes(state, "herb", herbWanted);
        let seedAdded = 0;
        if (hasTool(state, "shears") && roll(state, 0.35)) seedAdded = addRes(state, "seed", 1);
        state.stats.herbs += added;
        growAbility(state, "plant");
        log(state, `采到草药：草药 +${added}${seedAdded ? "，种子 +1" : ""}。`, "good");
        return makeOutcome("采到草药", "你在背阴的树根旁认出了一株药草，小心地连根采下。", [
          `草药 +${added}${hasTool(state, "shears") ? "（采药剪 +1）" : ""}`,
          seedAdded ? "采药剪：留下种子 +1" : null
        ], "good", "herb");
      }
      case "chop": {
        beginAP(state);
        const wanted = getChopYield(state);
        const added = addRes(state, "wood", wanted);
        state.stats.wood += added;
        log(state, `砍柴：木材 +${added}。`, "good");
        const lines = [`木材 +${added}`];
        if (added < wanted) lines.push("背包已满，多余的木材没能带回");
        return makeOutcome("砍柴归来", "枯枝和倒木被拖回了营地。", lines, "good", "wood");
      }
      case "pickWood": {
        beginAP(state);
        const added = addRes(state, "wood", 1);
        state.stats.wood += added;
        log(state, `在营地边捡到一块冲上岸的浮木：木材 +${added}。`, "good");
        return makeOutcome("捡到浮木", "一块被潮水冲上岸的浮木，正好当柴烧或搭棚子。", [`木材 +${added}`], "good", "wood");
      }
      case "fiber": {
        beginAP(state);
        const origin = getOrigin(state);
        const wanted = getFiberYield(state);
        const added = addRes(state, "fiber", wanted);
        const bonuses = [];
        if (origin.fiberBonus) bonuses.push(`${origin.name} +${origin.fiberBonus}`);
        if (hasTool(state, "vineSickle")) bonuses.push("藤镰 +1");
        log(state, `剥下了一些结实的藤蔓：线材 +${added}。`, "good");
        return makeOutcome(`线材 +${added}`, "藤蔓被撕成柔韧的纤维。", [
          `线材 +${added}${bonuses.length ? `（${bonuses.join("、")}）` : ""}`,
          added < wanted ? "背包已满，没能带回全部线材" : null
        ], "good", "fiber");
      }
      case "mine": {
        beginAP(state);
        const origin = getOrigin(state);
        const wanted = getStoneYield(state);
        const added = addRes(state, "stone", wanted);
        const bonuses = [];
        if (origin.stoneBonus) bonuses.push(`${origin.name} +${origin.stoneBonus}`);
        if (hasTool(state, "chisel")) bonuses.push("石匠凿 +1");
        if (hasTool(state, "stoneHammer")) bonuses.push("石锤 +1");
        if (state.clues && state.clues.stoneCraft) bonuses.push("石构技艺 +1");
        log(state, `在礁石滩采下可用的石头：石材 +${added}。`, "good");
        return makeOutcome("采石完成", "石头沉甸甸的，正好用来做工具。", [
          `石材 +${added}${bonuses.length ? `（${bonuses.join("、")}）` : ""}`,
          added < wanted ? "背包已满，没能带回全部石材" : null
        ], "good", "stone");
      }
      case "fish": {
        if (!hasTool(state, "rod")) return failure("需要鱼竿。", "无法钓鱼");
        beginAP(state);
        if (roll(state, getFishChance(state))) {
          const caught = rollFishCatch(state);
          const vals = getFishValues(caught.species.id, caught.grade);
          const basket = hasTool(state, "fishBasket");
          const shelfLife = D.foods.shelfLife.rawFish + (basket ? 2 : 0);
          let fishQty = caught.meatQty;
          let extraFish = false;
          if (basket && roll(state, 0.2)) { fishQty += 1; extraFish = true; }
          const added = addFoodStack(state, {
            kind: "fish", species: caught.species.id, label: caught.species.name, grade: caught.grade, preserve: "raw",
            count: fishQty, acquiredDay: state.day, shelfLife
          });
          state.stats.fish += added;
          if (!state.counters) state.counters = {};
          state.counters.manualFishing = (state.counters.manualFishing || 0) + 1;
          const fishName = `${caught.species.name}（${caught.grade} 级）`;
          log(state, `钓到一条${fishName}${added ? "" : "，但背包已经装不下了"}。`, "good");
          const lines = [`${caught.species.name} ×${added} 份（${caught.grade} 级，生鲜 ${shelfLife} 天）`];
          if (added > 0) lines.push(`每份：蛋白质 +${vals.protein} · 脂肪 +${vals.fat} · 体力 +${vals.heal}${vals.stress ? ` · 压力 ${vals.stress}` : ""}`);
          if (extraFish) lines.push("鱼篓：额外带回 1 份鱼");
          if (added < fishQty) lines.push(`背包空间不足，只带回了 ${added} 份鱼肉`);
          return makeOutcome(`钓到${caught.species.name}`, added ? `鱼线猛地一沉，你提起一尾${caught.species.name}。` : "鱼线猛地一沉，但背包已经装不下。", lines, "good", "fish");
        }
        log(state, "在水边等了很久，鱼没有上钩。", "bad");
        return makeOutcome("鱼儿跑了", "浮漂动了一下，又安静下来。", [], "bad", "fish");
      }
      case "valleyForage": {
        beginAP(state);
        const tuberAdded = addFoodStack(state, {
          kind: "tuber", label: "块茎", grade: "-", preserve: "fresh",
          count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.tuber
        });
        const seedWanted = 1 + (hasTool(state, "hoe") ? 1 : 0);
        const seedAdded = addRes(state, "seed", seedWanted);
        const lines = [`块茎 +${tuberAdded}`, `种子 +${seedAdded}${hasTool(state, "hoe") ? "（深耕锄 +1）" : ""}`];
        if (tuberAdded < 1) lines.push("背包已满，块茎没能带回");
        if (seedAdded < seedWanted) lines.push("背包已满，部分种子没能带回");
        log(state, `在潮谷采集：块茎 +${tuberAdded}，种子 +${seedAdded}。`, "good");
        return makeOutcome("溪谷采集", "溪水边的梯田和草丛里，能找到块茎和能种的种子。", lines, "good", "tuber");
      }
      case "valleyClay": {
        beginAP(state);
        const wanted = 2 + (state.clues && state.clues.clayVein ? 1 : 0);
        const added = addRes(state, "clay", wanted);
        const lines = [`陶土 +${added}`];
        if (state.clues && state.clues.clayVein) lines.push("陶土脉线索：额外 +1");
        if (added < wanted) lines.push("背包已满，部分陶土没能带回");
        return makeOutcome("取陶土", "溪岸的湿泥细腻而有黏性，正好用来做菜圃和炊事台。", lines, "good", "clay");
      }
      case "shoreForage": {
        beginAP(state);
        const seaweedAdded = addFoodStack(state, {
          kind: "seaweed", label: "海藻", grade: "-", preserve: "fresh",
          count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.seaweed
        });
        const shellfishAdded = addFoodStack(state, {
          kind: "shellfish", label: "贝类", grade: "-", preserve: "raw",
          count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.shellfish
        });
        const lines = [`海藻 +${seaweedAdded}`, `贝类 +${shellfishAdded}`];
        if (seaweedAdded + shellfishAdded < 2) lines.push("背包已满，部分收获没能带回");
        return makeOutcome("赶海", "退潮后的礁石缝里露出海藻和贝类，海水的咸味很重。", lines, "good", "shellfish");
      }
      case "dive": {
        beginAP(state);
        const lines = [];
        const seaweedAdded = addFoodStack(state, {
          kind: "seaweed", label: "海藻", grade: "-", preserve: "fresh",
          count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.seaweed
        });
        const shellfishAdded = addFoodStack(state, {
          kind: "shellfish", label: "贝类", grade: "-", preserve: "raw",
          count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.shellfish
        });
        const scrapAdded = addRes(state, "scrap", 1);
        lines.push(`海藻 +${seaweedAdded}`, `贝类 +${shellfishAdded}`, `金属零件 +${scrapAdded}`);
        let harmed = false;
        if (roll(state, 0.15)) {
          harmed = true;
          const oldHp = state.hp;
          applyDamage(state, 6, "潮下暗流");
          lines.push(`潮下暗流：体力 −${oldHp - state.hp}`);
          if (!state.over) {
            state.status.injury = { daysLeft: 3 };
            lines.push("负伤 3 天");
          } else {
            lines.push(`死因：${state.over.cause}`);
          }
        }
        return makeOutcome(harmed ? "潮下暗流" : "潮下潜捞", harmed ? "你带回了一些海货，但暗流把你撞在洞壁上。" : "你在潮下洞的浅水里摸到了海藻、贝类和旧金属。", lines, harmed ? "bad" : "good", "seaweed");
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
        const raws = state.foods.filter(f => f.preserve === "raw" && isFleshKind(f.kind));
        if (!raws.length) return failure("没有可以熏制的生食。", "无法熏制");
        beginAP(state);
        let total = 0;
        const converted = raws.map(f => ({ ...f }));
        state.foods = state.foods.filter(f => !(f.preserve === "raw" && isFleshKind(f.kind)));
        for (const old of converted) {
          addFoodStack(state, {
            kind: old.kind, label: old.label, grade: old.grade, preserve: "smoked",
            count: old.count, acquiredDay: state.day, shelfLife: getSmokedShelfLife(state)
          });
          total += old.count;
        }
        state.stats.smoked += total;
        state.counters.cooking = (state.counters.cooking || 0) + 1;
        log(state, `熏制了 ${total} 份生食，可保存更久。`, "good");
        return makeOutcome("熏制完成", "烟火慢慢带走水分，肉和鱼的颜色变深了。", [`熏制 ${total} 份 · 保鲜 ${getSmokedShelfLife(state)} 天`], "good", "smoke");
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
        state.counters.crafts = (state.counters.crafts || 0) + 1;
        if (row.target === "upgrade") {
          const apBefore = getApBonus(state);
          setBuildingLevel(state, row.building, row.level);
          const apGain = getApBonus(state) - apBefore;
          const immediateApGain = state.phase === "automation" ? 0 : apGain;
          if (immediateApGain > 0) state.ap += immediateApGain;
          state.stats.builds += 1;
          log(state, `${row.name}完成。`, "good");
          return makeOutcome(`${row.name}完成`, `营地设施升级到了 Lv${row.level}。${immediateApGain > 0 ? `每日行动点提升，今日行动点 +${immediateApGain}。` : ""}`, [row.effect, immediateApGain > 0 ? `今日行动点 +${immediateApGain}` : null], "good", row.icon);
        }
        if (row.target === "building") {
          setBuildingLevel(state, row.building, row.level || 1);
          state.stats.builds += 1;
          log(state, `${row.name}完成。`, "good");
          return makeOutcome(`${row.name}完成`, "营地多了一处新的设施。", [row.effect], "good", row.icon);
        }
        if (row.target === "shelter") {
          setBuildingLevel(state, "shelter", 1);
          state.stats.builds += 1;
          log(state, "搭建好了居所。", "good");
          return makeOutcome("居所落成", "你用木材和藤蔓搭起了一个能遮风挡雨的棚屋。", ["夜袭伤害降至 18", "每夜体力 +2"], "good", "shelter");
        }
        if (row.target === "smokeRack") {
          setBuildingLevel(state, "smokeRack", 1);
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
        if (row.target === "warehouse") {
          setBuildingLevel(state, "warehouse", 1);
          state.stats.builds += 1;
          log(state, "搭建好了储物仓库，背包容量增加了。", "good");
          return makeOutcome("储物仓库落成", "木架和棚布把营地收拾得井井有条，你能装下更多东西了。", [`背包容量 ${getInventoryCap(state)}`, "工具与装备不占容量"], "good", row.icon);
        }
        if (row.target === "fireStarter") {
          setBuildingLevel(state, "fireStarter", 1);
          state.stats.builds += 1;
          log(state, "搭好了营地生火装置。", "good");
          return makeOutcome("生火装置搭好了", "石头、木杆和藤索组成一套取火装置。以后生火时可以稳稳地点燃火种。", ["生火时可选：营地生火装置（必定成功）"], "good", row.icon);
        }
        if (row.target === "rainCollector") {
          setBuildingLevel(state, "rainCollector", 1);
          state.stats.builds += 1;
          log(state, "搭建好了集雨器。", "good");
          return makeOutcome("集雨器搭好了", "倾斜的叶片和竹槽能把夜里的潮气汇进容器。", ["每夜自动收集 1 份淡水"], "good", row.icon);
        }
        if (row.target === "perk") {
          state[row.perk] = true;
          state.stats.toolsCrafted += 1;
          log(state, `缝制了${row.name}。`, "good");
          return makeOutcome(`${row.name}完成`, "手工虽然粗糙，但夜里多了一层软和的保护。", [row.effect], "good", row.icon);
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
        const huntWeapon = getHuntWeaponInfo(state);
        beginAP(state);
        const ammoUsed = huntWeapon.ammoCost || 0;
        if (ammoUsed > 0) state.res.ammo = Math.max(0, (state.res.ammo || 0) - ammoUsed);
        const origin = getOrigin(state);
        if (roll(state, chance)) {
          let meatWanted = beast.meatQty + (origin.meatBonus || 0) + (hasTool(state, "boningKnife") ? 1 : 0);
          let extra = 0;
          if (roll(state, state.abilities.meat * 0.5)) { extra = 1; meatWanted += 1; }
          const meatAdded = addFoodStack(state, {
            kind: "meat", label: `${beast.name}肉`, grade: beast.meatGrade, preserve: "raw",
            count: meatWanted, acquiredDay: state.day, shelfLife: D.foods.shelfLife.rawMeat
          });
          let hideWanted = 0, hideAdded = 0, skinOk = false;
          if (hasTool(state, "knife") || roll(state, M.skinChance)) {
            skinOk = true;
            hideWanted = beast.hideQty + (hasTool(state, "boningKnife") ? 1 : 0)
              + (getBuildingLevel(state, "hunterShed") >= 1 ? 1 : 0);
            hideAdded = addRes(state, "hide", hideWanted);
          }
          growAbility(state, "meat");
          state.stats.huntsWon += 1;
          state.counters.manualHunting = (state.counters.manualHunting || 0) + 1;
          state.stats.meat += meatAdded;
          state.stats.hides += hideAdded;
          const lines = [`${beast.name}肉 ×${meatAdded}（${beast.meatGrade} 级 · 生鲜 2 天）`];
          if (meatAdded < meatWanted) lines.push("背包已满，多出的肉没能带走");
          if (hideAdded > 0) lines.push(`兽皮 ×${hideAdded}`);
          else if (skinOk) lines.push("背包已满，兽皮没能带走");
          else lines.push("剥皮失败，没有拿到兽皮");
          if (extra) lines.push("肉类识别：额外分出了 1 份肉");
          if (ammoUsed > 0) lines.push(`弹药 −${ammoUsed}`);
          if (huntWeapon.id === "rifle") lines.push("猎枪：狩猎反伤减半");
          log(state, `猎到${beast.name}：肉 ×${meatAdded}${hideAdded ? `，兽皮 ×${hideAdded}` : ""}。`, "good");
          return makeOutcome("狩猎成功", `你击败了${beast.name}，带着收获回到营地。`, lines, "good", beast.icon);
        }
        let dmg = D.threatDamage[beast.threat];
        if (hasTool(state, "bow")) dmg *= D.tools.bow.recoilMult;
        if (hasTool(state, "armor")) dmg *= D.tools.armor.recoilMult;
        if (huntWeapon.id === "rifle") dmg *= 0.5;
        if (origin.recoilMult) dmg *= origin.recoilMult;
        dmg = Math.max(1, Math.round(dmg));
        state.stats.huntsFailed += 1;
        applyDamage(state, dmg, "狩猎受伤");
        const lines = [`体力 −${dmg}`];
        if (ammoUsed > 0) lines.push(`弹药 −${ammoUsed}`);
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
        if (opt.method === "fieldDressing") {
          state.res.bandage -= 1;
          const before = state.hp;
          state.hp = Math.min(state.maxHp, state.hp + M.fieldDressingHeal);
          const healed = state.hp - before;
          log(state, `用绷带简单包扎了一下，体力 +${healed}。`, "good");
          return makeOutcome("包扎完成", "你用绷带处理了身上的擦伤，感觉好受了一些。", [`体力 +${healed}`, "绷带 −1"], "good", "bandage");
        }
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
          addRes(state, "herb", 1);
          log(state, "草药没有对症，只浪费了一份。", "bad");
          return makeOutcome("药不对症", "草药没有起效。你只损失了 1 份草药，但病还在。", ["草药 −1", "疾病未愈"], "bad", "herb");
        }
        return failure("没有可用的治疗方式。", "无法治疗");
      }
      default:
        return failure("未知行动。", "无法行动");
    }
  }

  // ------------------------------ 夜间事件 ------------------------------
  function getNightRaidChance(state, fireForNight) {
    const fireOn = fireForNight === undefined
      ? (!!state.fire && (getBuildingLevelData(state, "fireStarter").freeFirewood || (state.res.wood || 0) > 0))
      : !!fireForNight;
    let p = M.nightRaidChance * (fireOn ? (M.raidFireChanceMult || 0.5) : 1);
    if (state.tech && state.tech.S6) p *= 0.5;
    p *= getBuildingLevelData(state, "nightBell").raidChanceMult || 1;
    return p;
  }
  function getRaidBaseChance(state) {
    return clamp(
      0.5 + getCombatTierValue(state) - D.tiers[M.raidThreatTier] + getWeaponBonus(state) + getArmorBonus(state) + (state.abilities.defense - 0.5),
      0.05, 0.95
    );
  }
  function getRaidFood(state) {
    return (state.foods || [])
      .filter(f => (f.count || 0) > 0)
      .sort((a, b) => foodDaysLeft(state, a) - foodDaysLeft(state, b) || a.id - b.id)[0] || null;
  }
  function getRaidOptions(state) {
    const base = getRaidBaseChance(state);
    const food = getRaidFood(state);
    return [
      {
        id: "fire", name: "举火驱赶", icon: "fire", available: !!state.fire,
        chance: clamp(base + 0.15, 0.05, 0.95),
        desc: "营火还在燃烧。挥舞火把可以把野兽逼退，防守成功率更高。",
        reason: state.fire ? "" : "今晚火种已经熄灭"
      },
      {
        id: "food", name: "投食引开", icon: "meat", available: !!food, guaranteed: true,
        chance: 1, sacrifice: food ? foodName(food) : "",
        desc: food ? `把 1 份${foodName(food)}扔向远处，野兽会先去抢食，这一夜不会再袭击你。` : "需要至少 1 份食物。",
        reason: food ? "" : "背包里没有可投喂的食物"
      },
      {
        id: "hold", name: "据守营地", icon: "spear", available: true,
        chance: base,
        desc: "拿起武器守住营地。胜率取决于武力、武器、护甲与防野兽能力；居所可减轻失败伤害。",
        reason: ""
      }
    ].concat(getBuildingLevel(state, "observationPost") >= 1 ? [{
      id: "post", name: "观察哨预警", icon: "map", available: true,
      chance: clamp(base + 0.10, 0.05, 0.95),
      desc: "观察哨提前发现了野兽的路线。按预警调整守备，防守成功率更高。",
      reason: ""
    }] : []);
  }

  // ------------------------------ 结束今日 ------------------------------
  function beginNight(state, foodId) {
    if (state.over) return { ok: false, message: "这局求生已经结束。" };
    if (state.phase === "automation") return { ok: false, message: "自动化阶段按阶段结算，不能逐日结束。" };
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
      if (getBuildingLevelData(state, "fireStarter").freeFirewood) {
        push("fire", "火种续燃", "生火装置自动添柴，篝火整夜没有熄灭。", ["木材 −0"], "neutral");
      } else if ((state.res.wood || 0) > 0) {
        state.res.wood -= 1;
        push("fire", "火种续燃", "添了一份木材，篝火在夜里继续燃烧。", ["木材 −1"], "neutral");
      } else {
        state.fire = false;
        push("fire", "火种熄灭", "柴火用尽，篝火在夜里熄灭了。明天需要重新生火。", ["火种熄灭"], "bad");
        log(state, "柴火用尽，火种熄灭。", "bad");
      }
    }
    const fireForNight = !!state.fire;

    // 2.5 风暴/台风可能损坏设施；损坏的设施会失效，直到修缮或石工坊修复。
    const stormBroken = rollWeatherDamage(state);
    if (stormBroken) {
      const brokenName = D.buildings[stormBroken] ? D.buildings[stormBroken].name : stormBroken;
      push("warning", "风暴损毁", `${getWeatherConfig(state).name}撕开了营地的一角，${brokenName}受损了。`, [
        `${brokenName} 失效`, "需要 1 AP + 2 木材修缮"
      ], "bad");
      log(state, `${getWeatherConfig(state).name}损坏了${brokenName}。`, "bad");
    }

    // 3. 夜间饮水（夏季 2 份/夜，其余季节 1 份）
    const waterNeed = getWaterNeed(state);
    let waterDrunk = 0;
    while (waterDrunk < waterNeed && (state.res.water || 0) > 0) {
      state.res.water -= 1;
      waterDrunk += 1;
    }
    if (waterDrunk >= waterNeed) {
      push("water", "夜间饮水", `你喝掉了 ${waterNeed} 份淡水。`, [`淡水 −${waterNeed}`], "neutral");
    } else {
      const dmg = waterDrunk > 0 ? 15 : 30;
      applyDamage(state, dmg, "脱水");
      push("water", waterDrunk > 0 ? "饮水不足" : "严重缺水", waterDrunk > 0
        ? "淡水不够，身体没能撑过这一晚的消耗。"
        : "一整天没有喝到淡水，身体迅速虚弱下去。", [
        `淡水 −${waterDrunk}`, `体力 −${dmg}`, state.over ? "死因：脱水" : null
      ], "bad");
      log(state, waterDrunk > 0 ? "淡水不足，身体脱水。" : "没有淡水，因脱水倒下。", "bad");
      if (state.over) return finishNightResult(state, endedDay, steps);
    }

    // 3.5 集雨器：从夜里潮气中收集淡水
    if (state.rainCollector) {
      const weatherWater = getWeatherConfig(state).waterBonus || 0;
      const waterPerNight = Math.max(0, (getBuildingLevelData(state, "rainCollector").waterPerNight ?? 1) + weatherWater);
      const added = addRes(state, "water", waterPerNight);
      if (added > 0) {
        push("water", "集雨器", "夜里的潮气凝成水珠，顺着槽流进了容器。", [`淡水 +${added}`], "good");
        log(state, `集雨器收集到了 ${added} 份淡水。`, "good");
      } else {
        push("water", "集雨器", "集雨器里积了一点水，但背包已经满了。", ["背包已满，没能收集"], "neutral");
      }
    }
    if (getBuildingLevel(state, "waterChannel") >= 1 && !isBuildingDamaged(state, "waterChannel")) {
      const channelWanted = getBuildingLevelData(state, "waterChannel").waterPerNight || 1;
      const channelAdded = addRes(state, "water", channelWanted);
      if (channelAdded > 0) {
        push("water", "引水渠", "溪水顺着石槽流进营地，夜里的储水又添了一份。", [`淡水 +${channelAdded}`], "good");
      } else {
        push("water", "引水渠", "引水渠送来了一份淡水，但背包已经满了。", ["背包已满，没能收集"], "neutral");
      }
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

    // 5. 夜袭：火种燃烧时风险减半；真正发生时暂停，交给玩家选择应对方式
    if (roll(state, getNightRaidChance(state, fireForNight))) {
      if (state.flags && state.flags.signalDeter) {
        state.flags.signalDeter = false;
        steps.push({
          icon: "fire", title: "信号枪威慑",
          text: "信号弹的红光在林梢停了一阵，夜里的动静退回了黑暗。",
          lines: ["本次夜袭已被威慑"], tone: "good", random: true, handled: true
        });
        log(state, "信号枪威慑了夜里的野兽，这次袭击没有发生。", "good");
      } else {
      return {
        ok: true, phase: "raid", endedDay, steps, fireForNight,
        raid: { options: getRaidOptions(state) }
      };
      }
    }

    return finishNightRest(state, endedDay, steps, fireForNight);
  }

  function finishNightRest(state, endedDay, steps, fireForNight) {
    const push = (icon, title, text, lines, tone, random) => steps.push({
      icon, title, text, lines: (lines || []).filter(Boolean), tone: tone || "neutral", random: !!random
    });
    // 6. 海漂物资
    if (roll(state, getOrigin(state).driftChance || M.driftChance)) {
      const woodAdded = addRes(state, "wood", 2);
      const fiberAdded = addRes(state, "fiber", 2);
      const lines = [
        woodAdded > 0 ? `木材 +${woodAdded}` : "木材：背包已满",
        fiberAdded > 0 ? `线材 +${fiberAdded}` : "线材：背包已满"
      ];
      if (roll(state, 0.5)) {
        const waterAdded = addRes(state, "water", 2);
        lines.push(waterAdded > 0 ? `淡水 +${waterAdded}` : "淡水：背包已满");
      }
      push("supply", "海浪送来的物资", "退潮时，海浪把一些东西推上了沙滩。", lines, "good", true);
      log(state, `海浪送来了物资：${lines.join("、")}。`, "good");
    }

    // 7. 季节生病（切片只有春季会春寒侵体）
    if (!state.status.sickness) {
      const season = getSeason(state);
      const sickChance = (season.sickChance || 0) + (isMalnourished(state) ? (season.malnourishedSickPenalty || 0) : 0);
      if (roll(state, sickChance)) {
        state.status.sickness = { daysLeft: 4 };
        push("sick", "春寒侵体", "夜里转凉，你开始发热、发冷。", ["生病 4 天"], "bad", true);
        log(state, "夜里染上了病，生病 4 天。", "bad");
      }
    }

    // 8. 陷阱产出（猎物记为明天的新鲜食物）
    for (let i = 0; i < state.traps; i++) {
      if (!roll(state, getSeason(state).trapChance)) continue;
      const prey = roll(state, D.trapPrey[0].chance) ? D.trapPrey[0] : D.trapPrey[1];
      const meatAdded = addFoodStack(state, {
        kind: "meat", label: prey.label, grade: prey.meatGrade, preserve: "raw",
        count: prey.meatQty, acquiredDay: state.day + 1, shelfLife: D.foods.shelfLife.rawMeat
      });
      const hideAdded = addRes(state, "hide", prey.hideQty);
      state.stats.trapsCaught += meatAdded;
      state.stats.hides += hideAdded;
      state.stats.meat += meatAdded;
      if (meatAdded === 0 && hideAdded === 0) {
        push("trap", "陷阱有收获", `陷阱里传来了动静：一只${prey.name}落网了，但背包已经满了。`, ["背包已满，没能带回收获"], "neutral");
        log(state, `陷阱捕获${prey.name}，但背包已满，没能带回。`, "bad");
      } else {
        const trapLines = [`${prey.label} ×${meatAdded}（${prey.meatGrade} 级）`];
        if (hideAdded > 0) trapLines.push(`兽皮 ×${hideAdded}`);
        if (meatAdded < prey.meatQty || hideAdded < prey.hideQty) trapLines.push("背包已满，多出的部分没能带回");
        push("trap", "陷阱有收获", `陷阱里传来了动静：一只${prey.name}落网了。`, trapLines, "good");
        log(state, `陷阱捕获${prey.name}：${prey.label} ×${meatAdded}，兽皮 ×${hideAdded}。`, "good");
      }
    }

    // 8.5 藤蔓棚 / 采石台（每天自动采集线材、石材）
    for (const [id, key, title, icon] of [
      ["autoFiber", "fiber", "藤蔓棚", "fiber"],
      ["autoStone", "stone", "采石台", "stone"]
    ]) {
      const data = getBuildingLevelData(state, id);
      const perNight = key === "fiber" ? data.fiberPerNight : data.stonePerNight;
      if (!(perNight > 0)) continue;
      const added = addRes(state, key, perNight);
      push(icon, title, `${title}在夜里自动采集了 ${perNight} 份${D.resources[key].name}。`, [
        `${D.resources[key].name} +${added}`,
        added < perNight ? "背包已满，没能带回全部产出" : null
      ], "good");
      if (added > 0) log(state, `${title}自动采集：${D.resources[key].name} +${added}。`, "good");
    }

    // 8.5b 潮汐渔网（每天自动 0–3 份渔获，不计入手工钓鱼）
    if (getBuildingLevel(state, "tideNet") >= 1) {
      const tide = addTideNetCatches(state, 1, false);
      if (tide.wanted > 0) {
        push("fish", "潮汐渔网", `潮汐渔网在夜里留下了 ${tide.wanted} 份渔获。`, [
          `${tide.species.name} ×${tide.added}（B 级）`,
          tide.added < tide.wanted ? "背包已满，多出的渔获没能带回" : null
        ], "good");
      }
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
      if (isMal) {
        const penalty = getSeason(state).malnourishedSickPenalty || 0;
        lines.push(wasMal ? "仍处于营养不良" : `脂肪低于 20：进入营养不良（进食回血减半${penalty ? `，春季生病概率 +${Math.round(penalty * 100)}%` : ""}）`);
      }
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
    sleepHeal += getBuildingLevelData(state, "shelter").sleepHeal || 0;
    if (sleepHeal > 0) {
      const before = state.hp;
      state.hp = Math.min(state.maxHp, state.hp + sleepHeal);
      const healed = state.hp - before;
      if (healed > 0) {
        push("sleep", "安睡恢复", "帐篷、皮毯或居所让你睡得更安稳。", [`体力 +${healed}`], "good");
      }
    }

    // 14. 冬季保暖：火、皮毯、帐篷与居所共同抵抗鲸眠月的寒气。
    if (!state.over && getSeason(state).cold) {
      const warmth = getWinterWarmth(state, fireForNight);
      if (warmth < 2) {
        const coldDmg = Math.max(1, Math.round((2 - warmth) * 6));
        applyDamage(state, coldDmg, "失温");
        push("stress", "鲸眠月寒风", "夜里冷得像有人把海水倒在身上。火、居所或皮毯都能帮你挡一挡。", [
          `保暖不足（${warmth.toFixed(1)}/2）`, `体力 −${coldDmg}`, state.over ? "死因：失温" : null
        ], "bad");
        log(state, `冬夜保暖不足，体力 −${coldDmg}。`, "bad");
        if (state.over) return finishNightResult(state, endedDay, steps);
      }
    }

    return finishNightResult(state, endedDay, steps);
  }

  function resolveNightRaid(state, choiceId, partial) {
    if (!state || state.over) return failure("这局求生已经结束。", "无法应对");
    const options = getRaidOptions(state);
    const opt = options.find(o => o.id === choiceId);
    if (!opt || !opt.available) return failure("这个应对方式现在不可用。", "无法应对");
    const endedDay = partial && partial.endedDay !== undefined ? partial.endedDay : state.day;
    const steps = partial && Array.isArray(partial.steps) ? partial.steps : [];
    const fireForNight = partial && partial.fireForNight !== undefined ? partial.fireForNight : !!state.fire;
    const food = opt.id === "food" ? getRaidFood(state) : null;
    if (opt.id === "food" && !food) return failure("没有可以投喂的食物。", "无法应对");
    if (opt.id === "fire" && !state.fire) return failure("火种已经熄灭。", "无法应对");

    const addStep = (icon, title, text, lines, tone) => steps.push({
      icon, title, text, lines: (lines || []).filter(Boolean), tone: tone || "neutral", random: true, handled: true
    });
    const oldStress = state.stress;
    state.stats.nightRaids += 1;
    state.stress = clamp(state.stress + 10, 0, 100);
    const stressLine = `压力 +${state.stress - oldStress}`;

    if (opt.id === "food") {
      const fname = foodName(food);
      food.count -= 1;
      if (food.count <= 0) state.foods = state.foods.filter(f => f.id !== food.id);
      addStep("paw", "野兽夜袭", `你把一份${fname}远远扔向丛林。野兽叼起食物，消失在夜色里。`, [`${fname} −1`, stressLine], "good");
      log(state, `野兽夜袭：用一份${fname}引开了野兽。`, "good");
    } else {
      const chance = opt.chance;
      if (roll(state, chance)) {
        growAbility(state, "defense");
        state.stats.raidsWon += 1;
        const text = opt.id === "fire" ? "你举起火把，火光和吼声把野兽逼退。" : "你握紧武器守到天亮，野兽最终退走。";
        addStep("paw", "野兽夜袭", text, [stressLine, `防守成功率 ${pct(chance)}`], "good");
        log(state, "夜里击退了一只来袭的野兽。", "good");
      } else {
        let dmg = getShelterRaidDamage(state);
        let postProtected = false;
        const stageKey = state.stage ? state.stage.index : "startup";
        if (getBuildingLevel(state, "observationPost") >= 1 && state.flags.observationPostStage !== stageKey) {
          dmg = Math.ceil(dmg * 0.5);
          state.flags.observationPostStage = stageKey;
          postProtected = true;
        }
        applyDamage(state, dmg, "野兽袭击");
        addStep("paw", "野兽夜袭", opt.id === "fire" ? "火把没能挡住野兽，它闯进了营地。" : "野兽闯进营地，你没能挡住它。", [`体力 −${dmg}`, postProtected ? "观察哨预警：本次伤害减半" : null, stressLine, state.over ? "死因：野兽袭击" : null], "bad");
        log(state, `夜里遭到野兽袭击，体力 −${dmg}。`, "bad");
        if (state.over) return finishNightResult(state, endedDay, steps);
      }
    }
    return finishNightRest(state, endedDay, steps, fireForNight);
  }

  function finishDay(state, foodId) {
    const first = beginNight(state, foodId);
    if (!first.ok) return first;
    if (first.phase === "raid") return resolveNightRaid(state, "hold", first);
    return first;
  }

  function finishNightResult(state, endedDay, steps) {
    if (!state.over) {
      const goalDay = Math.max(1, Number(state.goalDay) || M.sliceDays || 14);
      if (state.day >= goalDay) {
        finalizeWin(state, steps, goalDay);
      } else {
        state.day += 1;
        syncSeason(state);
        refreshWeather(state);
        const enteredAutomation = tryEnterAutomation(state);
        if (!enteredAutomation) {
          state.ap = getDailyAp(state);
          state.huntOffers = generateHuntOffers(state);
          scheduleMorningEvent(state);
        }
      }
    }
    return { ok: true, phase: "done", endedDay, steps, over: state.over || null };
  }

  function isRandomEventEligible(state, ev) {
    if (!ev.random) return false;
    if (ev.id === "fever" && state.status.sickness) return false;
    if ((ev.id === "scratch" || ev.id === "tracks") && state.status.injury) return false;
    if (ev.id === "berries" && state.status.sickness) return false;
    return true;
  }
  function scheduleMorningEvent(state) {
    if (state.day === 4 && !state.flags.wreckDone) {
      state.pendingEvent = "wreckedBoat";
      return;
    }
    if (state.day < (M.randomEventMinDay || 2)) return;
    const history = Array.isArray(state.flags.eventHistory) ? state.flags.eventHistory : [];
    const candidates = Object.values(D.events).filter(ev => isRandomEventEligible(state, ev) && !history.includes(ev.id));
    if (candidates.length && rand(state) < M.randomEventChance) {
      state.pendingEvent = pick(state, candidates).id;
      return;
    }
    if (isFullYearRun(state)) scheduleFullEvent(state);
  }

  function scheduleFullEvent(state) {
    if (!state || state.over || state.pendingEvent || !isFullYearRun(state)) return null;
    const history = Array.isArray(state.flags && state.flags.eventHistory) ? state.flags.eventHistory : [];
    const order = ["main", "native", "origin", "rescue", "collection", "weather", "night", "daily"];
    for (const pool of order) {
      const candidates = Object.values(D.storyEvents || {})
        .filter(ev => ev.fullEvent && !ev.legacyAlias && ev.pool === pool
          && !history.includes(ev.id) && checkStoryRequirements(state, ev.requires))
        .sort((a, b) => (Number(a.requires && a.requires.dayMin) || 0) - (Number(b.requires && b.requires.dayMin) || 0)
          || String(a.id).localeCompare(String(b.id)));
      if (candidates.length) {
        state.pendingEvent = candidates[0].id;
        return candidates[0].id;
      }
    }
    return null;
  }

  // ------------------------------ 事件 ------------------------------
  function getPendingEvent(state) {
    if (!state.pendingEvent) return null;
    return D.events[state.pendingEvent] || (D.storyEvents && D.storyEvents[state.pendingEvent]) || null;
  }
  function getEventChoiceChance(state, eventId, choiceId) {
    const ev = D.events[eventId] || (D.storyEvents && D.storyEvents[eventId]);
    const choice = ev && ev.choices.find(c => c.id === choiceId);
    if (!choice) return 0;
    if (D.storyEvents && D.storyEvents[eventId]) return choice.chance === undefined ? 1 : choice.chance;
    if (eventId === "tracks" && choiceId === "track") {
      if (state.status.injury) return 0;
      if (!hasAnyWeapon(state)) return 0.10;
      return clamp(0.35 + getWeaponBonus(state), 0.15, 0.90);
    }
    return choice.chance || 0;
  }
  function checkStoryRequirements(state, requires) {
    return getRequirementReason(state, requires) === "";
  }
  function getSearchEventForLocation(state, locationId) {
    const history = state.flags && Array.isArray(state.flags.eventHistory) ? state.flags.eventHistory : [];
    for (const ev of Object.values(D.storyEvents || {})) {
      if (ev.pool !== "search") continue;
      if (ev.locations && !ev.locations.includes(locationId)) continue;
      if (ev.once && history.includes(ev.id)) continue;
      if (!checkStoryRequirements(state, ev.requires)) continue;
      return ev;
    }
    return null;
  }
  function applyStoryEffects(state, effects, lines) {
    effects = effects || {};
    for (const [key, count] of Object.entries(effects.res || {})) {
      const added = addRes(state, key, count);
      const name = (D.resources[key] && D.resources[key].name) || key;
      lines.push(`${name} +${added}`);
      if (added < count) lines.push(`背包已满，${name}没能全部带回`);
    }
    for (const key of effects.clues || []) {
      if (!state.clues) state.clues = {};
      state.clues[key] = true;
      const clue = D.clues && D.clues[key];
      lines.push(`线索：${clue ? clue.name : key}`);
    }
    if (effects.flags) Object.assign(state.flags || (state.flags = {}), effects.flags);
    if (effects.nativeFlags) {
      if (!state.nativeFlags) state.nativeFlags = {};
      Object.assign(state.nativeFlags, effects.nativeFlags);
    }
    if (effects.nativeRelation) {
      const before = state.nativeRelation || 0;
      state.nativeRelation = clamp(before + effects.nativeRelation, -100, 100);
      if (state.nativeRelation !== before) lines.push(`屿民关系 ${effects.nativeRelation > 0 ? "+" : "−"}${Math.abs(state.nativeRelation - before)}`);
    }
    if (effects.tech) {
      if (!state.tech) state.tech = {};
      for (const id of [].concat(effects.tech)) {
        state.tech[id] = true;
        lines.push(`解锁科技：${(D.tech[id] && D.tech[id].name) || id}`);
      }
    }
    if (effects.counters) {
      if (!state.counters) state.counters = {};
      for (const [key, n] of Object.entries(effects.counters)) state.counters[key] = (state.counters[key] || 0) + n;
    }
    if (effects.stress) {
      const before = state.stress;
      state.stress = clamp(state.stress + effects.stress, 0, 100);
      if (state.stress !== before) lines.push(`压力 ${effects.stress > 0 ? "+" : "−"}${Math.abs(state.stress - before)}`);
    }
    if (effects.damage) {
      applyDamage(state, effects.damage, effects.damageCause || "事件");
      lines.push(`体力 −${effects.damage}`);
      if (state.over) lines.push(`死因：${state.over.cause}`);
    }
    for (const line of effects.lines || []) lines.push(line);
  }
  function resolveStoryEvent(state, ev, choiceId) {
    const choice = ev.choices.find(c => c.id === choiceId);
    if (!choice) return failure("未知选项。", "无法处理");
    const success = choice.chance === undefined || roll(state, choice.chance);
    const effects = success ? (choice.effects || {}) : (choice.failEffects || {});
    const lines = [];
    applyStoryEffects(state, effects, lines);
    const title = (success ? (choice.result && choice.result.title) : (choice.failResult && choice.failResult.title)) || ev.title;
    const text = (success ? (choice.result && choice.result.text) : (choice.failResult && choice.failResult.text)) || choice.text || "";
    const tone = (success ? (choice.result && choice.result.tone) : (choice.failResult && choice.failResult.tone)) || choice.tone || "neutral";
    const icon = (success ? (choice.result && choice.result.icon) : (choice.failResult && choice.failResult.icon)) || "supply";
    state.pendingEvent = null;
    if (ev.once) {
      if (!Array.isArray(state.flags.eventHistory)) state.flags.eventHistory = [];
      if (!state.flags.eventHistory.includes(ev.id)) state.flags.eventHistory.push(ev.id);
    }
    state.stats.events += 1;
    log(state, `事件「${ev.title}」：${text}`, tone === "bad" ? "bad" : "good");
    return {
      ok: true, title, text, lines: lines.filter(Boolean), tone, icon,
      over: state.over || null, eventId: ev.id, choiceId
    };
  }
  function getPendingEventView(state) {
    const ev = getPendingEvent(state);
    if (!ev) return null;
    if (D.events[ev.id]) return null;
    return {
      id: ev.id, kicker: ev.kicker || "事件", title: ev.title, text: ev.text, image: ev.image,
      choices: (ev.choices || []).map(c => ({
        id: c.id, title: c.title, desc: c.desc || "", tone: c.tone || "safe",
        preview: c.preview || "", risk: c.risk || "", available: true
      }))
    };
  }
  function resolveEvent(state, choiceId) {
    const ev = getPendingEvent(state);
    if (!ev) return failure("现在没有需要处理的事件。", "没有事件");
    if (state.over) return failure("这局求生已经结束。", "无法处理");
    const choice = ev.choices.find(c => c.id === choiceId);
    if (!choice) return failure("未知选项。", "无法处理");
    if (D.storyEvents && D.storyEvents[ev.id]) return resolveStoryEvent(state, ev, choiceId);
    let title, text, lines, tone, icon = "supply";
    const complete = () => {
      state.pendingEvent = null;
      if (ev.id === "wreckedBoat") state.flags.wreckDone = true;
      else {
        if (!Array.isArray(state.flags.eventHistory)) state.flags.eventHistory = [];
        if (!state.flags.eventHistory.includes(ev.id)) state.flags.eventHistory.push(ev.id);
      }
      state.stats.events += 1;
      log(state, `事件「${ev.title}」：${title}。`, tone === "bad" ? "bad" : "good");
      return { ok: true, title, text, lines: lines.filter(Boolean), tone, icon, over: state.over || null, eventId: ev.id, choiceId };
    };
    const gainRes = (entries) => {
      let lost = false;
      for (const [key, n, label] of entries) {
        const added = addRes(state, key, n);
        if (added > 0) lines.push(`${label} +${added}`);
        if (added < n) lost = true;
      }
      if (lost) lines.push("背包已满，没能带走全部物资");
    };
    const gainFood = (opts, label) => {
      const added = addFoodStack(state, opts);
      if (added > 0) lines.push(`${label} +${added}`);
      if (added < opts.count) lines.push(added > 0 ? "背包已满，多出的部分没能带走" : "背包已满，没能带走");
      return added;
    };
    const markSick = () => {
      if (!state.status.sickness) state.status.sickness = { daysLeft: 4 };
    };
    const markInjury = (hpLoss, cause) => {
      if (hpLoss > 0) {
        applyDamage(state, hpLoss, cause);
        lines.push(`体力 −${hpLoss}`);
      }
      if (!state.over) {
        if (!state.status.injury) state.status.injury = { daysLeft: 3 };
        lines.push("负伤 3 天");
      } else {
        lines.push(`死因：${cause}`);
      }
    };

    if (ev.id === "wreckedBoat" && choiceId === "surface") {
      lines = [];
      gainRes([["wood", 2, "木材"], ["fiber", 2, "线材"], ["water", 1, "淡水"]]);
      title = "稳妥的收获";
      text = "你把能拿的东西都搬回了营地。虽然没有惊喜，但足够撑过接下来几天。";
      tone = "good";
    } else if (ev.id === "wreckedBoat" && choiceId === "risky") {
      lines = [];
      if (roll(state, getEventChoiceChance(state, ev.id, choiceId))) {
        gainRes([["wood", 3, "木材"], ["stone", 2, "石材"], ["bandage", 1, "绷带"], ["antibiotic", 1, "抗生素"]]);
        title = "底舱的宝藏";
        text = "你撬开了腐朽的木板，底舱里竟然还藏着一只干燥的补给箱。";
        tone = "good";
      } else {
        gainRes([["wood", 1, "木材"]]);
        applyDamage(state, 10, "冒险受伤");
        lines.push("体力 −10");
        if (state.over) lines.push("死因：冒险受伤");
        title = "底舱塌了";
        text = state.over ? "腐朽的木板突然塌落，你被压在下面，再也没能站起来。" : "腐朽的木板突然塌落，你被砸中，只抢出一根还能用的木料。";
        tone = "bad";
      }
    } else if (ev.id === "storm" && choiceId === "reinforce") {
      lines = [];
      if (state.shelter >= 1) {
        const oldStress = state.stress;
        state.stress = clamp(state.stress - 5, 0, 100);
        if (oldStress > state.stress) lines.push(`压力 −${oldStress - state.stress}`);
        title = "暴雨之夜";
        text = "你检查了披屋的棚顶，又加固了两处绳索。风雨再大，屋檐下始终是干燥的。";
        tone = "good";
        icon = "shelter";
      } else if ((state.res.wood || 0) >= 2) {
        state.res.wood -= 2;
        lines.push("木材 −2");
        title = "临时雨棚";
        text = "你用木材压住棚布，勉强搭出一个能遮雨的角落。雨点砸在棚布上，但没淋到你。";
        tone = "good";
        icon = "shelter";
      } else {
        applyDamage(state, 6, "暴雨受寒");
        lines.push("体力 −6");
        if (!state.over && roll(state, 0.35)) {
          markSick();
          lines.push("生病 4 天");
        }
        if (state.over) lines.push("死因：暴雨受寒");
        title = "雨夜难熬";
        text = state.over ? "冰冷的雨水带走了你最后一点体温，你没能等到天亮。" : "没有居所也没有多余的木料，你只能缩在岩壁下淋了一夜雨。";
        tone = "bad";
      }
    } else if (ev.id === "storm" && choiceId === "endure") {
      lines = [];
      if (roll(state, getEventChoiceChance(state, ev.id, choiceId))) {
        title = "暴雨之夜";
        text = "你裹紧衣服缩在背风处，冷得发抖，但总算挨到了天亮。";
        tone = "neutral";
      } else {
        applyDamage(state, 4, "暴雨受寒");
        lines.push("体力 −4");
        if (!state.over && roll(state, 0.5)) {
          markSick();
          lines.push("生病 4 天");
        }
        if (state.over) lines.push("死因：暴雨受寒");
        title = "雨夜难熬";
        text = "雨水顺着衣领往下灌，你熬到天亮时已经浑身发冷。";
        tone = "bad";
      }
    } else if (ev.id === "fever" && (choiceId === "herbal" || choiceId === "antibiotic")) {
      lines = [];
      const key = choiceId === "herbal" ? "herb" : "antibiotic";
      const label = choiceId === "herbal" ? "草药" : "抗生素";
      if ((state.res[key] || 0) > 0) {
        state.res[key] -= 1;
        lines.push(`${label} −1`);
        title = "热度退了";
        text = choiceId === "herbal" ? "苦涩的药汁喝下去，汗水慢慢发出来，热度退了。" : "药片吞下去，发热和酸痛很快退去。";
        tone = "good";
        icon = choiceId === "herbal" ? "herb" : "medicine";
      } else if (roll(state, 0.5)) {
        markSick();
        lines.push("生病 4 天");
        title = "退烧失败";
        text = `背包里没有${label}。你烧了一整夜，天亮时已经病倒了。`;
        tone = "bad";
        icon = "sick";
      } else {
        title = "退烧失败";
        text = `背包里没有${label}。你多喝了些热水，熬到天亮时热度终于退了一些。`;
        tone = "neutral";
        icon = "sick";
      }
    } else if (ev.id === "fever" && choiceId === "endure") {
      lines = [];
      if (roll(state, getEventChoiceChance(state, ev.id, choiceId))) {
        title = "扛过去了";
        text = "你硬扛了一夜，天亮时热度退了下去。";
        tone = "neutral";
        icon = "sick";
      } else {
        markSick();
        lines.push("生病 4 天");
        title = "病倒了";
        text = "高热一直没有退，天亮时你已经开始发抖、咳嗽。";
        tone = "bad";
        icon = "sick";
      }
    } else if (ev.id === "scratch" && choiceId === "wash") {
      lines = [];
      if (roll(state, getEventChoiceChance(state, ev.id, choiceId))) {
        title = "伤口冲洗干净";
        text = "清水冲掉了泥和碎叶，伤口没有再恶化。";
        tone = "good";
      } else {
        markInjury(4, "伤口发炎");
        title = "伤口发炎";
        text = "没有包扎的伤口沾了泥水，很快就红肿发热。";
        tone = "bad";
        icon = "injury";
      }
    } else if (ev.id === "scratch" && (choiceId === "bandage" || choiceId === "herb")) {
      lines = [];
      const key = choiceId;
      const label = choiceId === "bandage" ? "绷带" : "草药";
      if ((state.res[key] || 0) > 0) {
        state.res[key] -= 1;
        lines.push(`${label} −1`);
        title = "伤口处理好了";
        text = choiceId === "bandage" ? "你用绷带把伤口包好，至少不再怕沾上泥水。" : "你把草药敷在伤口上，清凉的汁液让疼痛慢慢退去。";
        tone = "good";
        icon = choiceId === "bandage" ? "bandage" : "herb";
      } else if (roll(state, 0.75)) {
        title = "草草包扎";
        text = `背包里没有${label}，你只好用衣角草草裹住伤口。暂时没有大碍。`;
        tone = "neutral";
      } else {
        markInjury(4, "伤口发炎");
        title = "伤口发炎";
        text = `背包里没有${label}，伤口沾了泥水，很快就红肿发热。`;
        tone = "bad";
        icon = "injury";
      }
    } else if (ev.id === "tracks" && choiceId === "avoid") {
      lines = [];
      title = "绕开兽径";
      text = "你放轻脚步绕开了那片灌木，回到营地时又检查了一遍陷阱。";
      tone = "neutral";
      icon = "paw";
      if ((state.traps || 0) > 0) {
        if (roll(state, 0.4)) {
          gainRes([["hide", 1, "兽皮"]]);
          text = "你放轻脚步绕开了那片灌木，回到营地时在陷阱边捡到一块被撕下的兽皮。";
        } else {
          lines.push("陷阱里暂时没有新的收获");
        }
      }
    } else if (ev.id === "tracks" && choiceId === "track") {
      lines = [];
      if (state.status.injury) {
        title = "带伤追猎";
        text = "你刚迈出两步，伤处就疼得厉害，只好放弃追踪。";
        tone = "neutral";
        icon = "injury";
      } else if (roll(state, getEventChoiceChance(state, ev.id, choiceId))) {
        gainFood({
          kind: "meat", label: "猎物肉", grade: "B", preserve: "raw",
          count: 3, acquiredDay: state.day, shelfLife: D.foods.shelfLife.rawMeat
        }, "猎物肉");
        gainRes([["hide", 2, "兽皮"]]);
        title = "追踪得手";
        text = "你顺着蹄印追进林子深处，终于在一处矮坡前堵住了那头野兽。";
        tone = "good";
        icon = "meat";
      } else {
        markInjury(12, "追踪受伤");
        title = "追猎失手";
        text = "你低估了那头野兽，被它反身撞倒在地。";
        tone = "bad";
        icon = "injury";
      }
    } else if (ev.id === "berries" && choiceId === "safe") {
      lines = [];
      const added = gainFood({
        kind: "fruit", label: "野果", grade: "-", preserve: "fresh",
        count: 1, acquiredDay: state.day, shelfLife: D.foods.shelfLife.fruit
      }, "野果");
      title = "只采认识的";
      text = "你没有碰那些陌生的紫黑浆果，只把旁边认识的野果摘了下来。";
      tone = added > 0 ? "good" : "neutral";
      icon = "fruit";
    } else if (ev.id === "berries" && choiceId === "taste") {
      lines = [];
      if (roll(state, getEventChoiceChance(state, ev.id, choiceId))) {
        gainFood({
          kind: "fruit", label: "野果", grade: "-", preserve: "fresh",
          count: 2, acquiredDay: state.day, shelfLife: D.foods.shelfLife.fruit
        }, "野果");
        title = "酸甜的惊喜";
        text = "你小心地尝了一颗，酸甜的汁水在嘴里爆开。看来这些果子没有毒。";
        tone = "good";
        icon = "fruit";
      } else {
        markSick();
        state.stress = clamp(state.stress + 5, 0, 100);
        lines.push("压力 +5");
        title = "吃坏了肚子";
        text = "浆果的涩味在舌根化开，没过多久你的胃就开始绞痛。";
        tone = "bad";
        icon = "sick";
      }
    } else {
      return failure("未知选项。", "无法处理");
    }
    return complete();
  }

  return {
    createNewGame,
    migrateSave,
    getOrigin,
    getBeast,
    hasTool,
    hasAnyWeapon,
    getWeaponBonus,
    getCombatTierValue,
    getArmorBonus,
    getInventoryCap,
    getInventoryUsed,
    getInventoryFree,
    discardResource,
    discardFood,
    spinRoulette,
    getTrapMax,
    isMalnourished,
    isAnxious,
    isDepressed,
    getActionInfo,
    getFireOptions,
    fireChance,
    getGatherChance,
    getHerbChance,
    getFishChance,
    getBoilExtraChance,
    getChopYield,
    getFiberYield,
    getStoneYield,
    getHuntChance,
    getHuntOffers,
    getHuntWeaponInfo,
    getRecipes: getRecipeRows,
    getTreatOptions,
    getMealOptions,
    getMealPreview,
    getRawFoodCount,
    getTonightWarnings,
    foodDaysLeft,
    foodName,
    getFoodValues,
    getFishValues,
    rollFishCatch,
    getSeason,
    getSeasonConfig,
    getSeasonForSeed,
    getSeasonForDay,
    getWeatherConfig,
    getWeatherForDay,
    getWaterNeed,
    getWinterWarmth,
    getAvailableRescueEndings,
    chooseFinalEnding,
    getRouletteEquips,
    getBuildingLevel,
    getBuildingLevelData,
    getShelterRaidDamage,
    getSmokedShelfLife,
    damageBuilding,
    getApBonus,
    getDailyAp,
    getGoalDay,
    getT1Missing,
    isT1Complete,
    getPhaseInfo,
    isLocationUnlocked,
    getAvailableLocations,
    getLocationUnlockInfo,
    startAutomationPhase,
    finishAutomationStage,
    getTechRows,
    getClueBookRows,
    researchTech,
    getNativeStage,
    getNativeInfo,
    tradeNative,
    learnNative,
    reconcileNative,
    getProjectRows,
    advanceProject,
    getPendingEventView,
    doAction,
    beginNight,
    resolveNightRaid,
    getNightRaidChance,
    getRaidOptions,
    finishDay,
    getPendingEvent,
    getEventChoiceChance,
    resolveEvent,
    hashSeed
  };
});
