#!/usr/bin/env node
/*
 * 垂直切片数值模拟：与浏览器共用 rules.js / data.js，用自动试玩策略跑完整局。
 * 用法：node tools/sim-slice.js [局数] [起始种子] [目标日]
 */
const D = require("../src/js/data.js");
const R = require("../src/js/rules.js");
const { decide, chooseMeal } = require("./autoplayer.js");

function resolvePendingEvent(s) {
  const ev = R.getPendingEvent(s);
  if (!ev || !ev.choices || !ev.choices.length) return { ok: false, title: "无法读取事件选项" };
  return R.resolveEvent(s, ev.choices[0].id);
}

function runOne(seed, goalDay) {
  const s = R.createNewGame(seed, goalDay ? { goalDay } : undefined);
  const usage = {};
  let guard = 0;
  let illegal = null;
  while (!s.over && guard++ < 3000) {
    if (s.pendingEvent) {
      const evRes = resolvePendingEvent(s);
      if (!evRes.ok) { illegal = { type: "event", event: s.pendingEvent, res: evRes.text, day: s.day }; break; }
      continue;
    }
    if (s.phase === "automation" && s.ap <= 0) {
      const res = R.finishAutomationStage(s);
      if (!res.ok) { illegal = { type: "finishStage", res: res.text || res.message, day: s.day }; break; }
      continue;
    }
    const d = decide(s, R, D);
    if (d.type === "done") break;
    if (d.type === "endDay") {
      const res = R.finishDay(s, chooseMeal(s, R));
      if (!res.ok) { illegal = { type: "endDay", res: res.message, day: s.day }; break; }
      continue;
    }
    if (d.type === "action") {
      s.location = d.location || s.location;
      usage[d.actionId] = (usage[d.actionId] || 0) + 1;
      if (d.actionId === "craft" && d.params) usage["craft:" + d.params.recipeId] = (usage["craft:" + d.params.recipeId] || 0) + 1;
      const res = R.doAction(s, d.actionId, d.params || {});
      if (!res.ok) { illegal = { ...d, res: res.text, day: s.day }; break; }
      continue;
    }
    if (d.type === "research") {
      const res = R.researchTech(s, d.techId);
      if (!res.ok) { illegal = { ...d, res: res.text, day: s.day }; break; }
      usage["research:" + d.techId] = (usage["research:" + d.techId] || 0) + 1;
      continue;
    }
    illegal = { type: "unknown", d };
    break;
  }
  return { state: s, usage, illegal, guard };
}

function summarize(results) {
  const total = results.length;
  const wins = results.filter(r => r.state.over && r.state.over.type === "win").length;
  const deaths = {};
  for (const r of results) {
    if (r.state.over && r.state.over.type === "dead") deaths[r.state.over.cause] = (deaths[r.state.over.cause] || 0) + 1;
  }
  return { total, wins, winRate: (wins / total * 100).toFixed(1) + "%", deaths };
}

const isTrace = process.argv[2] === "trace";
const totalRuns = isTrace ? 0 : Number(process.argv[2] || 2000);
const startSeed = Number(process.argv[isTrace ? 3 : 3] || (isTrace ? 20261216 : 1));
// 该工具保留 14 天切片回归口径；默认新局目标已在生产入口改为 365 天。
// 365 天自动化长局由 tools/test-rules.js 的「365 天自动化流程」用例与浏览器默认新局检查覆盖。
const goalDay = Number(process.argv[4] || D.meta.sliceDays || 14);
const results = [];
const byOrigin = {};
let illegalCount = 0;
const illegalSamples = [];
for (let i = 0; i < totalRuns; i++) {
  const seed = startSeed + i;
  let r;
  try { r = runOne(seed, goalDay); } catch (err) { console.error("CRASH seed", seed, err.stack); process.exit(1); }
  if (r.illegal || !r.state.over) {
    illegalCount++;
    if (illegalSamples.length < 5) illegalSamples.push({ seed, illegal: r.illegal, day: r.state.day, ap: r.state.ap, guard: r.guard });
  }
  results.push(r);
  const origin = r.state.originId;
  if (!byOrigin[origin]) byOrigin[origin] = [];
  byOrigin[origin].push(r);
}
if (!isTrace) {
  console.log("overall", JSON.stringify(summarize(results)));
  console.log("goalDay", goalDay);
  console.log("illegal/unfinished", illegalCount, JSON.stringify(illegalSamples, null, 2));
  console.log("byOrigin");
  for (const origin of D.origins.map(o => o.id)) {
    if (!byOrigin[origin]) continue;
    console.log(" ", origin, JSON.stringify(summarize(byOrigin[origin])));
  }
  const winStates = results.filter(r => r.state.over && r.state.over.type === "win").map(r => r.state);
  if (winStates.length) {
    const avg = (fn) => (winStates.reduce((s, x) => s + fn(x), 0) / winStates.length).toFixed(1);
    console.log("winner averages", JSON.stringify({
      hp: avg(s => s.hp), water: avg(s => s.res.water), wood: avg(s => s.res.wood), foodStacks: avg(s => s.foods.reduce((a, b) => a + b.count, 0)),
      meals: avg(s => s.stats.meals), hunts: avg(s => s.stats.huntsWon), builds: avg(s => s.stats.builds), toolsCrafted: avg(s => s.stats.toolsCrafted),
      nightRaids: avg(s => s.stats.nightRaids), trapsCaught: avg(s => s.stats.trapsCaught), smoked: avg(s => s.stats.smoked),
      events: avg(s => s.stats.events), randomEvents: avg(s => (s.flags.eventHistory || []).length), warehouse: avg(s => (s.warehouse ? 1 : 0))
    }));
  }
  const actionTotals = {};
  for (const r of results) for (const [k, v] of Object.entries(r.usage)) actionTotals[k] = (actionTotals[k] || 0) + v;
  console.log("actions per run", Object.fromEntries(Object.entries(actionTotals).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, (v / totalRuns).toFixed(1)])));
}

// 单局追踪：node tools/sim-slice.js trace 20261216
if (isTrace) {
  const seed = startSeed;
  const s = R.createNewGame(seed, goalDay ? { goalDay } : undefined);
  console.log("origin", R.getOrigin(s).name, "tools", s.fireToolId, s.forageToolId, s.survivalToolId);
  let guard = 0;
  while (!s.over && guard++ < 3000) {
    if (s.pendingEvent) {
      const eventId = s.pendingEvent;
      const ev = R.getPendingEvent(s);
      const choiceId = ev && ev.choices[0] ? ev.choices[0].id : null;
      const evRes = choiceId ? R.resolveEvent(s, choiceId) : { ok: false, text: "没有事件选项" };
      console.log(`-- event day ${s.day} ${eventId} choice=${choiceId} => ${evRes.ok ? evRes.title + " | " + (evRes.lines || []).join(",") : "FAIL " + evRes.text}`);
      if (!evRes.ok) break;
      continue;
    }
    if (s.phase === "automation" && s.ap <= 0) {
      const res = R.finishAutomationStage(s);
      console.log(`-- stage done day ${s.day} ${res.ok ? "OK" : "FAIL"} | over=${JSON.stringify(s.over)}`);
      if (!res.ok) break;
      continue;
    }
    const d = decide(s, R, D);
    if (d.type === "endDay") {
      const meal = chooseMeal(s, R);
      const before = { hp: s.hp, water: s.res.water, wood: s.res.wood, food: s.foods.reduce((a, b) => a + b.count, 0) };
      const res = R.finishDay(s, meal);
      console.log(`day ${res.endedDay} END meal=${meal} | before ${JSON.stringify(before)} -> after hp=${s.hp} water=${s.res.water} wood=${s.res.wood} food=${s.foods.reduce((a,b)=>a+b.count,0)} day2=${s.day} sick=${!!s.status.sickness} injury=${!!s.status.injury} over=${JSON.stringify(s.over)}`);
      continue;
    }
    if (d.type === "action") {
      s.location = d.location;
      const res = R.doAction(s, d.actionId, d.params || {});
      console.log(`day ${s.day} ap${s.ap} ${d.actionId}${d.params ? " " + JSON.stringify(d.params) : ""} => ${res.ok ? res.title + " " + (res.lines || []).join(",") : "FAIL " + res.text} | hp=${s.hp} water=${s.res.water} wood=${s.res.wood} food=${s.foods.reduce((a,b)=>a+b.count,0)} fire=${s.fire}`);
      if (!res.ok) break;
    }
    if (d.type === "research") {
      const res = R.researchTech(s, d.techId);
      console.log(`day ${s.day} ap${s.ap} research ${d.techId} => ${res.ok ? res.title + " " + (res.lines || []).join(",") : "FAIL " + res.text}`);
      if (!res.ok) break;
    }
  }
  console.log("FINAL", JSON.stringify({ day: s.day, over: s.over, stats: s.stats }));
}
