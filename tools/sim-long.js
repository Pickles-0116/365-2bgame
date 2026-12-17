#!/usr/bin/env node
/*
 * 365 天自动化阶段长局回归（T1 设施夹具）。
 * 启动期第 1–14 天的玩法由规则单测与 E2E 覆盖；该脚本从第 15 天的 T1 完成状态起，
 * 用正常的阶段 AP、事件、天气、季节与结局规则走完整年，验证 365 天不崩溃、能收束。
 *
 * 用法：node tools/sim-long.js [每个出身的局数，默认 1] [起始种子，默认 1]
 */
const D = require("../src/js/data.js");
const R = require("../src/js/rules.js");

function seedForOrigin(originId, from = 1) {
  for (let seed = from; seed < from + 5000; seed++) {
    const s = R.createNewGame(seed, { goalDay: 365 });
    if (s.originId === originId) return seed;
  }
  throw new Error("no seed for " + originId);
}

function runOne(seed) {
  const s = R.createNewGame(seed, { goalDay: 365 });
  s.day = 15;
  s.season = R.getSeasonForDay(s, 15);
  s.landingSeason = s.season;
  s.weather = "clear";
  s.weatherForecast = null;
  Object.assign(s.buildingLevels, {
    rainCollector: 2, autoNet: 1, garden: 1, autoCook: 1, fireStarter: 2,
    warehouse: 2, stoneWorkshop: 1, waterChannel: 1, herbGarden: 1, nightBell: 1
  });
  s.shelter = 1; s.fire = true; s.hp = s.maxHp; s.stress = 0;
  s.res.wood = 20; s.res.water = 20;
  if (!R.startAutomationPhase(s).ok) return { seed, error: "startAutomationPhase failed" };
  const seasons = new Set();
  let events = 0, repairs = 0, guard = 0, illegal = null;
  while (!s.over && guard++ < 20000) {
    seasons.add(s.season);
    if (s.pendingEvent) {
      const ev = R.getPendingEvent(s);
      if (!ev) { illegal = { type: "event", id: s.pendingEvent }; break; }
      const res = R.resolveEvent(s, ev.choices[0].id);
      events += 1;
      if (!res.ok) { illegal = { type: "event", id: s.pendingEvent, text: res.text }; break; }
      continue;
    }
    const damaged = Object.keys(s.damagedBuildings || {})
      .filter(id => s.damagedBuildings[id] && R.getBuildingLevel(s, id) > 0);
    if (damaged.length && (s.res.wood || 0) >= 2 && s.ap > 0) {
      if (!R.doAction(s, "repair").ok) { illegal = { type: "repair", day: s.day }; break; }
      repairs += 1;
      continue;
    }
    if (s.ap <= 0) {
      const res = R.finishAutomationStage(s);
      if (!res.ok) { illegal = { type: "finishStage", day: s.day, text: res.text }; break; }
      continue;
    }
    if (!R.doAction(s, "rest").ok) { illegal = { type: "rest", day: s.day }; break; }
  }
  return {
    seed, origin: s.originId, day: s.day, guard, events, repairs,
    seasons: [...seasons], over: s.over, illegal,
    endingId: s.over && s.over.endingId || null
  };
}

const perOrigin = Math.max(1, Number(process.argv[2] || 1));
const from = Math.max(1, Number(process.argv[3] || 1));
const originIds = D.origins.map(o => o.id);
const results = [];
for (const originId of originIds) {
  const base = seedForOrigin(originId, from);
  for (let i = 0; i < perOrigin; i++) results.push(runOne(base + i));
}
const illegal = results.filter(r => r.illegal);
const wins = results.filter(r => r.over && r.over.type === "win");
const deaths = results.filter(r => r.over && r.over.type === "dead");
const endings = {};
for (const r of wins) if (r.endingId) endings[r.endingId] = (endings[r.endingId] || 0) + 1;
const events = results.map(r => r.events);
const repairs = results.map(r => r.repairs);
const stats = {
  runs: results.length, wins: wins.length, deaths: deaths.length, illegal: illegal.length,
  endings, events: { min: Math.min(...events), max: Math.max(...events), avg: Math.round(events.reduce((a, b) => a + b, 0) / Math.max(1, events.length)) },
  repairs: repairs.reduce((a, b) => a + b, 0),
  winterSeen: results.filter(r => r.seasons.includes("winter")).length
};
console.log("365-day automation regression", JSON.stringify(stats, null, 2));
console.log("samples", JSON.stringify(results.map(r => ({ seed: r.seed, origin: r.origin, day: r.day, ending: r.endingId, events: r.events })), null, 2));
if (illegal.length) {
  console.log("illegal", JSON.stringify(illegal.slice(0, 5), null, 2));
  process.exitCode = 1;
}
