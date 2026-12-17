#!/usr/bin/env node
/*
 * 浏览器端到端回归测试（无第三方依赖，使用本机 Chrome/Edge + CDP）。
 * 运行：先 `node tools/serve.mjs`，再 `node tools/browser-check.mjs`
 * 覆盖：标题、开局抽签、主界面、帮助、日志、行动、自动存档与继续、
 *       狩猎弹层、14 天完整通关自动试玩、事件选择、晚餐、夜晚结算、通关弹层、1280×720 适配。
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { launchChrome, navigate, evaluate, screenshot, sleep } from "./cdp.mjs";

const require = createRequire(import.meta.url);
const D = require("../src/js/data.js");
const R = require("../src/js/rules.js");
const { decide, chooseMeal } = require("./autoplayer.js");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const URL = process.env.GAME_URL || "http://127.0.0.1:4173/";
const SHOT_DIR = process.env.SHOT_DIR || path.join(ROOT, "docs", "screenshots");
const REPORT = path.join(ROOT, "builds", "preview", "e2e-report.json");
const PORT = Number(process.env.CDP_PORT || 9360);
const FULL_RUN_SEED = 20261216;
const HUNT_SEED = 8;
function seedForOrigin(originId) {
  for (let seed = 1; seed < 2000; seed++) {
    if (R.createNewGame(seed).originId === originId) return seed;
  }
  throw new Error("no seed for origin " + originId);
}
const SOLDIER_SEED = seedForOrigin("soldier");

mkdirSync(SHOT_DIR, { recursive: true });
mkdirSync(path.dirname(REPORT), { recursive: true });

const checks = [];
let failed = 0;
function check(name, condition, detail) {
  const pass = !!condition;
  checks.push({ name, pass, detail: detail === undefined ? "" : String(detail) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail !== undefined && detail !== "" ? "  [" + detail + "]" : ""}`);
  if (!pass) failed += 1;
}

const browser = await launchChrome({ width: 1440, height: 900, port: PORT });
const cdp = browser.cdp;
const pageErrors = [];
const badResponses = [];
cdp.on("Runtime.exceptionThrown", p => pageErrors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
cdp.on("Runtime.consoleAPICalled", p => { if (p.type === "error") pageErrors.push(p.args.map(a => a.value || a.description).join(" ")); });
cdp.on("Log.entryAdded", p => { if (p.entry && p.entry.level === "error") pageErrors.push("[log] " + p.entry.text); });
cdp.on("Network.responseReceived", p => { if (p.response && p.response.status >= 400) badResponses.push(`${p.response.status} ${p.response.url}`); });
await cdp.send("Network.enable");

const js = (expr) => evaluate(cdp, expr);
const clickSel = (sel) => js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el || el.disabled) return false; el.click(); return true; })()`);
const text = (sel) => js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); return el ? el.innerText : ""; })()`);
const getState = async () => JSON.parse(await js("JSON.stringify(window.__islandSlice.getState())"));
const getUi = async () => JSON.parse(await js("JSON.stringify(window.__islandSlice.getUi())"));
const saveExists = () => js(`(() => { try { return !!localStorage.getItem(${JSON.stringify(D.meta.saveKey)}); } catch { return false; } })()`);
async function shot(name, waitMs = 550) {
  await sleep(waitMs);
  const file = path.join(SHOT_DIR, `${name}.png`);
  await screenshot(cdp, file);
  return file;
}
async function waitFor(fn, what, timeout = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await fn()) return true;
    await sleep(80);
  }
  throw new Error("Timeout waiting for " + what);
}
async function waitApp() {
  await waitFor(async () => {
    try { return await js("!!window.__islandSlice && document.readyState === 'complete'"); } catch { return false; }
  }, "app boot");
  await sleep(450);
}
async function waitNoModal() {
  await waitFor(async () => (await getUi()).modal === null, "modal closed");
}
async function beginWithSeedViaDraw(seed, options) {
  const extra = options === undefined ? "" : `, ${JSON.stringify(options)}`;
  await js(`window.__islandSlice.beginWithSeed(${Number(seed)}${extra})`);
  await sleep(650);
  const ok = await clickSel('[data-cmd="begin-day1"]');
  if (!ok) throw new Error("begin-day1 click failed");
  await sleep(350);
  let u = await getUi();
  if (u.modal && u.modal.type === "guide") {
    if (!(await clickSel('[data-cmd="guide-start"]'))) throw new Error("guide-start click failed");
    await sleep(250);
  }
  await waitNoModal();
}

const shotFlags = {};
async function captureOnce(key, name, waitMs = 550) {
  if (shotFlags[key]) return;
  shotFlags[key] = true;
  await shot(name, waitMs);
}

try {
  /* =====================================================
     1. 标题 → 抽签 → 主界面
     ===================================================== */
  await navigate(cdp, URL);
  await waitApp();
  check("标题画面可见", await js("!document.getElementById('screen-title').hidden && document.getElementById('screen-game').hidden"));
  check("首次进入无继续按钮", await js("document.getElementById('btn-continue').hidden === true"));
  check("开始按钮文案为“开始求生”", (await text("#btn-start-label")).trim() === "开始求生");
  const titleFit = await js(`(() => { const h = document.querySelector('.game-title'); const r = h.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(h).fontSize); return { lines: Math.round(r.height / (fs * 1.05)), width: Math.round(r.width), vw: innerWidth, sw: document.documentElement.scrollWidth }; })()`);
  check("标题在一行内显示且无横向溢出", titleFit.lines <= 1 && titleFit.sw <= titleFit.vw, JSON.stringify(titleFit));
  await shot("01-title");

  check("点击开始游戏按钮", await clickSel('[data-cmd="start-new"]'));
  await waitFor(async () => (await getUi()).modal?.type === "draw", "draw modal");
  await sleep(1200);
  check("开出抽签弹层", (await getUi()).modal?.type === "draw" && (await js("!!document.querySelector('.draw-modal')")));
  check("抽签弹层无提前存档", (await saveExists()) === false);
  check("抽签包含三池工具卡", (await js("document.querySelectorAll('.draw-tool').length")) === 3);
  await shot("02-draw");

  check("点击踏入荒岛", await clickSel('[data-cmd="begin-day1"]'));
  await sleep(500);
  await waitFor(async () => (await getUi()).modal?.type === "guide", "first-day guide modal");
  check("开始新局自动弹出第一天上岛引导", await js("!!document.querySelector('.guide-modal')"));
  check("引导说明浮木堆、砍柴、拾浮木三条线索", (await text("#modal-root .guide-modal")).includes("浮木堆") && (await text("#modal-root .guide-modal")).includes("砍柴") && (await text("#modal-root .guide-modal")).includes("拾浮木"));
  await shot("03a-guide");
  check("点击知道了开始安排", await clickSel('[data-cmd="guide-start"]'));
  await sleep(350);
  await waitNoModal();
  let s = await getState();
  check("进入主界面并生成第 1 天状态", s.day === 1 && s.ap === 3 && await js("!document.getElementById('screen-game').hidden && document.getElementById('screen-title').hidden"));
  check("引导已读标记随自动存档保存", s.flags.guideSeen === true && (await saveExists()) === true);
  const campObjects = await js(`Promise.all(Array.from(document.querySelectorAll('.scene-objects .obj')).map(i => (i.complete ? Promise.resolve() : new Promise(res => { i.addEventListener('load', res); i.addEventListener('error', res); })).then(() => ({ id: i.id, src: i.getAttribute('src'), ok: i.naturalWidth > 0 }))))`);
  check("求生者与营地道具均使用图片素材（WebP）且加载成功", campObjects.length === 6 && campObjects.every(o => o.src.endsWith(".webp") && o.ok), JSON.stringify(campObjects));
  check("开局体力为上限", s.hp === s.maxHp && s.hp >= 60, `${s.hp}/${s.maxHp}`);
  check("确认抽签后写入本地自动存档", (await saveExists()) === true);
  const savedAtStart = JSON.parse(await js(`localStorage.getItem(${JSON.stringify(D.meta.saveKey)})`));
  check("存档版本与当前版本一致", savedAtStart.version === D.meta.saveVersion);
  await shot("03-main-day1");

  /* =====================================================
     2. 帮助 / 日志弹层
     ===================================================== */
  check("打开玩法说明", await clickSel('#screen-game [data-cmd="help"]'));
  await waitFor(async () => (await getUi()).modal?.type === "help", "help modal");
  check("玩法说明有内容", (await text("#modal-root .help-modal")).includes("玩法说明"));
  await shot("04-help");
  await clickSel("#modal-root .modal-x");
  await waitNoModal();
  check("关闭玩法说明", (await js("document.getElementById('modal-root').innerHTML")) === "");

  check("打开营地日志", await clickSel('#screen-game [data-cmd="journal"]'));
  await waitFor(async () => (await getUi()).modal?.type === "journal", "journal modal");
  check("日志记录了开局", (await text("#modal-root .journal-modal")).includes("潮水把你冲上了无名岛"));
  await shot("05-journal");
  await clickSel("#modal-root .modal-x");
  await waitNoModal();

  /* =====================================================
     3. 行动、自动存档、刷新后继续
     ===================================================== */
  s = await getState();
  check("营地场景出现可点击的浮木热点", await js(`!!document.querySelector('#scene-hotspots .hotspot[data-arg="hotspot-pickwood"]')`));
  check("营地行动卡包含「拾浮木」", await js("Array.from(document.querySelectorAll('.action-card')).some(b => b.dataset.arg === 'pickWood')"));
  check("点击浮木堆热点", await clickSel('.hotspot[data-arg="hotspot-pickwood"]'));
  await sleep(350);
  s = await getState();
  check("拾浮木消耗 1 AP 并获得 1 木材", s.ap === 2 && s.res.wood === 3, `ap=${s.ap}, wood=${s.res.wood}`);
  check("行动结果横幅出现", await js("!document.getElementById('outcome-banner').hidden"));
  await shot("03b-woodpile-hotspot");

  check("切换到礁石滩", await clickSel('.loc-tab[data-arg="reef"]'));
  await sleep(250);
  s = await getState();
  check("地点切换写入状态", s.location === "reef");
  const stoneGain = s.originId === "stonecutter" ? 2 : 1;
  check("点击采石", await clickSel('.action-card[data-arg="mine"]'));
  await sleep(300);
  s = await getState();
  check("采石消耗 1 AP 并获得对应出身/工具产量的石材", s.ap === 1 && s.res.stone === stoneGain, `ap=${s.ap}, stone=${s.res.stone}, origin=${s.originId}`);
  await shot("03c-main-after-action");

  await cdp.send("Page.reload", { ignoreCache: true });
  await sleep(700);
  await waitApp();
  check("刷新后回到标题并显示“继续求生”", await js("!document.getElementById('btn-continue').hidden && document.getElementById('btn-start-label').textContent.trim() === '开始新的一局' && document.getElementById('screen-game').hidden && !document.getElementById('screen-title').hidden"));
  await shot("06-title-continue");
  check("点击继续求生", await clickSel('#screen-title [data-cmd="continue"]'));
  await sleep(500);
  await waitNoModal();
  s = await getState();
  check("继续后恢复到刷新前的状态", s.day === 1 && s.ap === 1 && s.res.wood === 3 && s.res.stone === stoneGain && s.location === "reef", JSON.stringify({ day: s.day, ap: s.ap, wood: s.res.wood, stone: s.res.stone, location: s.location }));
  check("继续后回到游戏界面", await js("!document.getElementById('screen-game').hidden && document.getElementById('screen-title').hidden"));

  /* =====================================================
     4. 狩猎弹层（种子 8：猎人 + 弓箭，豪猪胜率 70%+）
     ===================================================== */
  await beginWithSeedViaDraw(HUNT_SEED);
  s = await getState();
  check("种子 8 抽到猎人与弓箭", s.originId === "hunter" && s.forageToolId === "bow");
  check("切换到丛林", await clickSel('.loc-tab[data-arg="jungle"]'));
  await sleep(250);
  check("丛林出现可用的「采草药」行动卡", await js(`(() => { const b = document.querySelector('.action-card[data-arg="gatherHerb"]'); return !!b && !b.disabled; })()`));
  check("打开狩猎弹层", await clickSel('.action-card[data-arg="hunt"]'));
  await waitFor(async () => (await getUi()).modal?.type === "hunt", "hunt modal");
  check("狩猎弹层展示 3 个猎物", (await js("document.querySelectorAll('.beast-card').length")) === 3);
  await shot("07-hunt-modal");
  const huntTarget = "porcupine";
  const huntChance = R.getHuntChance(s, huntTarget);
  check("豪猪在当前条件下可以出手", huntChance >= D.meta.huntGate, `胜率 ${Math.round(huntChance * 100)}%`);
  check("点击狩猎豪猪", await clickSel(`[data-cmd="hunt-target"][data-arg="${huntTarget}"]`));
  await sleep(450);
  await waitNoModal();
  s = await getState();
  check("狩猎消耗 1 AP 并产生结算", s.ap === 2 && (s.stats.huntsWon + s.stats.huntsFailed) === 1, JSON.stringify({ ap: s.ap, stats: { won: s.stats.huntsWon, failed: s.stats.huntsFailed }, hp: s.hp }));
  check("种子 8 首次狩猎成功并得到肉", s.stats.huntsWon === 1 && s.foods.some(f => f.kind === "meat" && f.count > 0));
  await shot("08-hunt-success");

  /* =====================================================
     4b. 生火装置：替换练习靶，提供必定成功的取火方式
     ===================================================== */
  await beginWithSeedViaDraw(FULL_RUN_SEED, { goalDay: 14 });
  await js(`(() => {
    const st = window.__islandSlice.getState();
    st.ap = 3; st.fire = false; st.fireStarter = false; st.abilities.building = 1;
    st.res = { wood: 2, stone: 2, fiber: 1, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  })()`);
  await clickSel('.loc-tab[data-arg="reef"]'); await sleep(120);
  await clickSel('.loc-tab[data-arg="camp"]'); await sleep(200);
  check("营地不再出现「练习狩猎」行动（练习靶已移除）", await js("!document.querySelector('.action-card[data-arg=\"train\"]')"));
  if (!(await clickSel('.action-card[data-arg="craft"]'))) throw new Error("open craft modal failed");
  await waitFor(async () => (await getUi()).modal?.type === "craft", "craft modal (firestarter)");
  if (await clickSel('.craft-tab[data-arg="营地"]')) await sleep(140);
  check("生火装置配方可用", await js(`(() => { const b = document.querySelector('[data-cmd="recipe"][data-arg="fireStarter"]'); return !!b && !b.disabled; })()`));
  if (!(await clickSel('[data-cmd="recipe"][data-arg="fireStarter"]'))) throw new Error("firestarter recipe click failed");
  await sleep(500);
  await waitNoModal();
  s = await getState();
  check("搭建生火装置成功", s.fireStarter === true && s.res.wood === 0 && s.res.stone === 0, JSON.stringify({ fireStarter: s.fireStarter, ap: s.ap, res: s.res }));
  if (!(await clickSel('.action-card[data-arg="lightFire"]'))) throw new Error("light fire action click failed");
  await waitFor(async () => (await getUi()).modal?.type === "fire", "fire modal (firestarter)");
  check("生火弹层出现成功率 100% 的营地生火装置", await js(`(() => { const b = document.querySelector('[data-cmd="fire-method"][data-arg="fireStarter"]'); return !!b && !b.disabled && !!b.closest('.option-card')?.innerText.includes('100%'); })()`));
  await shot("09a-firestarter", 650);
  if (!(await clickSel('[data-cmd="fire-method"][data-arg="fireStarter"]'))) throw new Error("firestarter method click failed");
  await sleep(450);
  s = await getState();
  check("用营地生火装置必定点燃火种", s.fire === true && s.ap === 1, JSON.stringify({ fire: s.fire, ap: s.ap }));

  await beginWithSeedViaDraw(3);
  s = await getState();
  check("不同种子会抽到非春季落地季并显示在顶栏", s.season === "autumn"
    && (await js("document.getElementById('season-pill').textContent.trim() === '秋' && document.getElementById('scene').dataset.season === 'autumn'")), JSON.stringify({ season: s.season }));

  await js(`(() => {
    const st = window.__islandSlice.getState();
    st.shelter = 1; st.ap = 5; st.abilities.building = 1;
    st.res = { wood: 5, stone: 2, fiber: 2, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
  })()`);
  await clickSel('.loc-tab[data-arg="reef"]'); await sleep(120);
  await clickSel('.loc-tab[data-arg="camp"]'); await sleep(200);
  if (!(await clickSel('.action-card[data-arg="craft"]'))) throw new Error("open craft modal (upgrade) failed");
  await waitFor(async () => (await getUi()).modal?.type === "craft", "craft modal (upgrade)");
  await clickSel('.craft-tab[data-arg="营地"]'); await sleep(140);
  check("已建居所后出现可用的升级配方", await js(`(() => {
    const b = document.querySelector('[data-cmd="recipe"][data-arg="shelter2"]');
    return !!b && !b.disabled && b.textContent.includes('升级');
  })()`));
  await js("document.querySelector('.recipe-list [data-arg=\"shelter2\"]')?.scrollIntoView({ block: 'center' })");
  await sleep(200);
  await shot("11b-craft-upgrade", 600);
  if (!(await clickSel('[data-cmd="recipe"][data-arg="shelter2"]'))) throw new Error("shelter Lv2 upgrade click failed");
  await sleep(500); await waitNoModal();
  s = await getState();
  check("居所可升级到 Lv2 并提高每日行动点", s.shelter === 2 && s.ap === 5
    && (await js("document.getElementById('fact-shelter-text').textContent.trim() === 'Lv2'")), JSON.stringify({ shelter: s.shelter, ap: s.ap }));

  /* =====================================================
     5. 14 天完整 UI 自动试玩（种子 20261216）
     ===================================================== */
  await beginWithSeedViaDraw(FULL_RUN_SEED, { goalDay: 14 });
  s = await getState();
  check("种子 20261216 抽到医生 / 火柴 / 石矛 / 抗生素", s.originId === "doctor" && s.fireToolId === "matches" && s.forageToolId === "spear" && s.survivalToolId === "antibiotics");
  check("落地季由种子决定并显示在顶栏", await js(`(() => {
    const st = window.__islandSlice.getState();
    const labels = { spring: "春", summer: "夏", autumn: "秋" };
    const pill = document.getElementById('season-pill');
    return !!pill && ["spring", "summer", "autumn"].includes(st.season) && pill.textContent.trim() === labels[st.season];
  })()`));
  await shot("09-main-deterministic");
  shotFlags.fire = false; shotFlags.craft = false; shotFlags.treat = false; shotFlags.meal = false; shotFlags.settlement = false; shotFlags.event = false; shotFlags.randomEvent = false;

  async function resolveRaidModal() {
    const picked = await js(`(() => {
      for (const id of ["fire", "food", "hold"]) {
        const b = document.querySelector('.raid-modal [data-cmd="raid-choice"][data-arg="' + id + '"]:not([disabled])');
        if (b) { b.click(); return id; }
      }
      return null;
    })()`);
    if (!picked) throw new Error("no available raid choice");
    await sleep(280);
    return picked;
  }
  async function continueNightReport() {
    nightReportSeen = true;
    await captureOnce("nightReport", "13a-night-report", 600);
    if (!(await clickSel('.night-report-modal [data-cmd="night-report-continue"]'))) throw new Error("night report continue failed");
    await sleep(180);
  }

  async function endDayFlow(stateNow) {
    const okEnd = await clickSel("#btn-end-day");
    if (!okEnd) throw new Error("end-day button not clickable");
    await sleep(120);
    let u = await getUi();
    if (!u.modal || u.modal.type !== "meal") throw new Error("expected meal modal, got " + JSON.stringify(u));
    await captureOnce("meal", "12-meal-modal", 600);
    const mealId = chooseMeal(stateNow, R);
    let ok;
    if (mealId !== null) ok = await clickSel(`.meal-card[data-arg="${mealId}"]`);
    else ok = await clickSel('[data-cmd="skip-meal"]');
    if (!ok) throw new Error("meal selection click failed, mealId=" + mealId);
    await sleep(150);
    for (let i = 0; i < 5; i++) {
      u = await getUi();
      if (!u.modal) throw new Error("expected a night modal, got " + JSON.stringify(u));
      if (u.modal.type === "raid") { await resolveRaidModal(); continue; }
      if (u.modal.type === "nightReport") { await continueNightReport(); continue; }
      if (u.modal.type === "settlement") return;
      throw new Error("expected settlement modal, got " + JSON.stringify(u));
    }
    throw new Error("night modal chain did not reach settlement");
  }

  let guard = 0;
  let lastDay = 0;
  let nightRaidsSeen = 0;
  let treatedModalSeen = false;
  let randomEventSeen = false;
  let eventSupplySeen = false;
  let craftTabsSeen = false;
  let craftTabSwitchSeen = false;
  let nightReportSeen = false;
  while (guard++ < 2000) {
    s = await getState();
    const u = await getUi();

    if (u.modal) {
      if (u.modal.type === "end") break;
      if (u.modal.type === "raid") {
        await resolveRaidModal();
        continue;
      }
      if (u.modal.type === "nightReport") {
        await continueNightReport();
        continue;
      }
      if (u.modal.type === "settlement") {
        if (!shotFlags.settlement) await captureOnce("settlement", "13-settlement-modal", 600);
        if (!(await clickSel('[data-cmd="confirm-night"]'))) throw new Error("confirm-night click failed at day " + s.day);
        await sleep(150);
        continue;
      }
      if (u.modal.type === "event") {
        const eventId = await js("window.__islandSlice.getState().pendingEvent");
        const ev = D.events[eventId];
        const choiceId = ev && ev.choices && ev.choices[0] ? ev.choices[0].id : null;
        if (!choiceId) throw new Error("event has no choices: " + eventId);
        const eventHelp = await js(`(() => ({
          items: document.querySelectorAll(".event-modal .event-inv-item").length,
          needs: document.querySelectorAll(".event-modal .choice-need").length,
          invText: document.querySelector(".event-modal .event-inv")?.innerText || ""
        }))()`);
        if (eventHelp.items > 0 && eventHelp.needs > 0 && eventHelp.invText.trim().length > 0) eventSupplySeen = true;
        if (eventId === "wreckedBoat") {
          await captureOnce("event", "14-event-modal", 650);
        } else {
          randomEventSeen = true;
          if (!shotFlags.randomEvent) {
            shotFlags.randomEvent = true;
            await shot("14b-random-event", 650);
          }
        }
        if (!(await clickSel(`[data-cmd="event-choice"][data-arg="${choiceId}"]`))) throw new Error("event choice click failed: " + eventId + "/" + choiceId);
        await sleep(180);
        continue;
      }
      throw new Error("Unexpected modal during autoplay: " + u.modal.type + " at day " + s.day);
    }

    if (s.over) {
      // 通常结算/终局弹层会拦截；给异步渲染一点时间。
      await sleep(200);
      const u2 = await getUi();
      if (u2.modal) continue;
      throw new Error("Game over without modal");
    }
    if (s.pendingEvent) {
      await sleep(120);
      continue;
    }
    if (s.day > lastDay) {
      lastDay = s.day;
      if (s.stats.nightRaids > nightRaidsSeen) nightRaidsSeen = s.stats.nightRaids;
    }
    if (s.ap <= 0) {
      await endDayFlow(s);
      continue;
    }
    const decision = decide(s, R, D);
    if (decision.type === "endDay") {
      await endDayFlow(s);
      continue;
    }
    if (decision.type !== "action") throw new Error("Unexpected policy decision: " + JSON.stringify(decision));
    if (s.location !== decision.location) {
      if (!(await clickSel(`.loc-tab[data-arg="${decision.location}"]`))) throw new Error("location tab click failed: " + decision.location);
      await sleep(130);
    }
    const beforeAp = s.ap;
    const beforeDay = s.day;
    if (!(await clickSel(`.action-card[data-arg="${decision.actionId}"]`))) {
      throw new Error(`Action card not clickable: ${decision.actionId} at day ${s.day}, ap=${s.ap}, loc=${s.location}`);
    }
    await sleep(90);
    const u2 = await getUi();
    if (u2.modal) {
      if (u2.modal.type === "fire") {
        await captureOnce("fire", "10-fire-modal", 600);
        const method = decision.params?.method;
        if (!(await clickSel(`[data-cmd="fire-method"][data-arg="${method}"]`))) throw new Error("fire method click failed: " + method);
      } else if (u2.modal.type === "craft") {
        await captureOnce("craft", "11-craft-modal", 650);
        if ((await js("document.querySelectorAll('.craft-modal .craft-tab').length")) === 4) craftTabsSeen = true;
        const recipeId = decision.params?.recipeId;
        const recipe = D.recipes.find(r => r.id === recipeId);
        if (recipe) {
          const activeGroup = await js("document.querySelector('.craft-tab.is-active')?.dataset.arg");
          if (activeGroup !== recipe.group) {
            if (!(await clickSel(`.craft-tab[data-arg="${recipe.group}"]`))) throw new Error("craft tab click failed: " + recipe.group);
            await sleep(140);
            craftTabSwitchSeen = true;
          }
        }
        if (!(await clickSel(`[data-cmd="recipe"][data-arg="${recipeId}"]`))) throw new Error("recipe click failed: " + recipeId);
      } else if (u2.modal.type === "treat") {
        if (!shotFlags.treat) { await captureOnce("treat", "12a-treat-modal", 600); treatedModalSeen = true; }
        const method = decision.params?.method;
        if (!(await clickSel(`[data-cmd="treat-method"][data-arg="${method}"]`))) throw new Error("treat method click failed: " + method);
      } else if (u2.modal.type === "hunt") {
        const beastId = decision.params?.beastId;
        if (!(await clickSel(`[data-cmd="hunt-target"][data-arg="${beastId}"]`))) throw new Error("hunt target click failed: " + beastId);
      } else {
        throw new Error("Unexpected modal after action: " + u2.modal.type);
      }
      await sleep(130);
    }
    const s2 = await getState();
    if (s2.day !== beforeDay) throw new Error(`Day advanced unexpectedly after action ${decision.actionId}`);
    if (!s2.over && s2.ap !== beforeAp - 1) throw new Error(`AP mismatch after ${decision.actionId}: ${beforeAp} -> ${s2.ap} at day ${beforeDay}`);
    if (s2.over && s2.ap !== beforeAp - 1) throw new Error(`AP mismatch after lethal action ${decision.actionId}: ${beforeAp} -> ${s2.ap}`);
  }

  s = await getState();
  const uEnd = await getUi();
  check("完整试玩循环正常结束", guard < 2000, `循环次数 ${guard - 1}`);
  check("14 天自动试玩通关", s.over && s.over.type === "win" && s.day === 14, JSON.stringify(s.over));
  check("终局弹层为通关样式", uEnd.modal?.type === "end" && (await js("!!document.querySelector('.end-modal.is-win')")));
  check("终局弹层包含关键统计与再试一次按钮", (await text("#modal-root .end-modal")).includes("再试一次") && (await text("#modal-root .end-modal")).includes("存活天数"));
  check("通关后自动存档已清除", (await saveExists()) === false);
  await shot("15-win-end", 650);
  const runSummary = {
    seed: FULL_RUN_SEED, origin: s.originId, day: s.day, over: s.over, hp: s.hp, maxHp: s.maxHp,
    res: s.res, stats: s.stats, abilities: s.abilities,
    flags: { fireSeen: !!shotFlags.fire, craftSeen: !!shotFlags.craft, treatSeen: !!shotFlags.treat || treatedModalSeen, eventSeen: !!shotFlags.event, randomEventSeen: !!shotFlags.randomEvent, mealSeen: !!shotFlags.meal, settlementSeen: !!shotFlags.settlement },
    nightRaidsSeen
  };
  console.log("run summary", JSON.stringify(runSummary));
  check("自动试玩覆盖生火弹层", !!shotFlags.fire);
  check("自动试玩覆盖建造/制作弹层", !!shotFlags.craft);
  check("建造/制作弹层提供营地/装备/工具/出身四个子标签", craftTabsSeen);
  check("自动试玩可通过子标签切换到目标配方", craftTabSwitchSeen);
  check("自动试玩覆盖晚餐弹层", !!shotFlags.meal);
  check("自动试玩覆盖夜晚结算弹层", !!shotFlags.settlement);
  check("自动试玩覆盖第 4 天事件卡", !!shotFlags.event);
  check("自动试玩覆盖随机事件卡", randomEventSeen);
  check("事件卡显示当前随身物品与持有/缺少提示", eventSupplySeen);
  check("夜间随机事件使用专属弹窗提示", nightReportSeen);

  /* =====================================================
     6. 终局操作：回到标题
     ===================================================== */
  check("点击回到标题", await clickSel('#modal-root [data-cmd="back-title"]'));
  await sleep(500);
  await waitNoModal();
  check("回到标题后无继续按钮", await js("!document.getElementById('screen-title').hidden && document.getElementById('btn-continue').hidden === true && document.getElementById('btn-start-label').textContent.trim() === '开始求生'"));

  /* =====================================================
     7. 1280×720 适配检查（使用同一个 Chrome，新视口）
     ===================================================== */
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await navigate(cdp, URL);
  await waitApp();
  await beginWithSeedViaDraw(FULL_RUN_SEED, { goalDay: 14 });
  await shot("16-main-1280x720", 700);
  const fit = await js(`(() => {
    const q = s => { const r = document.querySelector(s).getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height), w: Math.round(r.width) }; };
    const colLeft = document.querySelector('.col-left');
    return { vw: innerWidth, vh: innerHeight, topbar: q('.topbar'), scene: q('.scene'), tray: q('.action-tray'), left: q('.col-left'), right: q('.col-right'), grid: q('.game-grid'),
      leftOverflow: colLeft.scrollHeight - colLeft.clientHeight, docScrollW: document.documentElement.scrollWidth, docScrollH: document.documentElement.scrollHeight };
  })()`);
  check("1280×720 下无横向溢出", fit.docScrollW <= fit.vw, JSON.stringify(fit.docScrollW));
  check("1280×720 下行动区完整可见", fit.tray.bottom <= fit.vh + 1, `tray.bottom=${fit.tray.bottom}, vh=${fit.vh}`);
  check("1280×720 下场景保持画面比例", Math.abs(fit.scene.w / fit.scene.h - 5 / 3) < 0.02, `${fit.scene.w}×${fit.scene.h}`);
  check("1280×720 下左侧面板不被裁切", fit.leftOverflow <= 1, `overflow=${fit.leftOverflow}`);
  check("1280×720 下中栏不超出视口", fit.scene.bottom <= fit.vh + 1 && fit.scene.right <= fit.vw + 1, JSON.stringify({ sceneBottom: fit.scene.bottom, vh: fit.vh }));

  /* =====================================================
     7a. 角色外观自定义：上传后从左侧面板恢复默认
     ===================================================== */
  const uploadResult = await js(`(async () => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#c45a3a'; g.fillRect(0, 0, 64, 128);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const file = new File([blob], 'custom.png', { type: 'image/png' });
    const dt = new DataTransfer(); dt.items.add(file);
    const input = document.getElementById('survivor-upload');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 80; i++) {
      await new Promise(r => setTimeout(r, 50));
      if (localStorage.getItem(${JSON.stringify(D.meta.customSurvivorKey)})) break;
    }
    const img = document.getElementById('obj-survivor');
    const stored = !!localStorage.getItem(${JSON.stringify(D.meta.customSurvivorKey)});
    return { stored, data: (img.getAttribute('src') || '').startsWith('data:image/'), resetVisible: !document.getElementById('survivor-custom-row').hidden };
  })()`);
  check("可上传本地图片并在求生者面板显示「恢复默认」入口", uploadResult.stored && uploadResult.data && uploadResult.resetVisible, JSON.stringify(uploadResult));
  check("点击面板「恢复默认」按钮", await clickSel('#survivor-custom-row [data-cmd="portrait-reset"]'));
  await sleep(180);
  const resetResult = await js(`({ src: document.getElementById('obj-survivor').getAttribute('src'), stored: !!localStorage.getItem(${JSON.stringify(D.meta.customSurvivorKey)}), rowHidden: document.getElementById('survivor-custom-row').hidden })`);
  check("恢复默认人物形象会清除本机自定义图片并隐藏入口", !resetResult.stored && resetResult.src.endsWith("survivor.webp") && resetResult.rowHidden, JSON.stringify(resetResult));
  await waitFor(async () => await js("document.querySelectorAll('#toast-root .toast').length === 0"), "image toasts cleared", 6000);

  /* =====================================================
     7a-2. 背包满时的整理与丢弃
     ===================================================== */
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.res = { wood: 24, stone: 0, fiber: 0, herb: 0, water: 0, hide: 0, bandage: 0, antibiotic: 0 };
    s.foods = []; s.ap = 3; s.rngState = 1;
  })()`);
  await clickSel('.loc-tab[data-arg="reef"]'); await sleep(120);
  await clickSel('.loc-tab[data-arg="camp"]'); await sleep(220);
  check("背包满时营地「拾浮木」行动禁用", await js("document.querySelector('.action-card[data-arg=\"pickWood\"]').disabled"));
  if (!(await clickSel('[data-cmd="open-bag"]'))) throw new Error("open bag click failed");
  await waitFor(async () => (await getUi()).modal?.type === "bag", "bag modal");
  if (!(await clickSel('.bag-modal [data-cmd="bag-discard"][data-arg="res:wood:1"]'))) throw new Error("bag discard click failed");
  await sleep(280);
  s = await getState();
  check("背包整理弹层丢弃 1 份木材后腾出 1 格", s.res.wood === 23 && (await getUi()).modal?.type === "bag", JSON.stringify({ wood: s.res.wood, modal: (await getUi()).modal }));
  await clickSel('.bag-modal [data-cmd="close-modal"]'); await sleep(180);
  check("腾出空间后营地「拾浮木」恢复可用", await js("!!document.querySelector('.action-card[data-arg=\"pickWood\"]:not([disabled])')"));

  /* =====================================================
     7a-3. 营地幸运转盘
     ===================================================== */
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.pelt = true; s.tools.knife = true; s.fireTools.matches = { uses: 5 }; s.fireToolId = "matches";
  })()`);
  if (!(await clickSel('[data-cmd="roulette"]'))) throw new Error("roulette open click failed");
  await waitFor(async () => (await getUi()).modal?.type === "roulette", "roulette modal");
  check("点击顶部「幸运转盘」打开转盘并可选择祈愿/转化", await js("!!document.querySelector('.roulette-wheel') && document.querySelectorAll('.roulette-mode').length === 2 && document.querySelectorAll('.roulette-item').length > 0"));
  check("转盘物品列表包含皮毯、工具等装备", await js(`(() => {
    const texts = [...document.querySelectorAll('.roulette-item')].map(b => b.innerText);
    return texts.some(t => t.includes('皮毯')) && texts.some(t => t.includes('石刀')) && texts.some(t => t.includes('火柴'));
  })()`));
  await shot("10b-roulette-gear", 600);
  await clickSel('.roulette-item[data-arg="res:wood"]'); await sleep(160);
  await clickSel('.roulette-mode[data-arg="convert"]'); await sleep(160);
  check("转盘可选择物品并切换到随机转化模式", await js("!!document.querySelector('.roulette-item.is-selected[data-arg=\"res:wood\"]') && !!document.querySelector('.roulette-mode.is-active[data-arg=\"convert\"]')"));
  if (!(await clickSel('[data-cmd="roulette-spin"]'))) throw new Error("roulette spin click failed");
  await sleep(1600);
  s = await getState();
  check("转动转盘不消耗 AP 并显示结果", s.ap === 3 && (await getUi()).modal?.type === "roulette" && (await js("!!document.querySelector('.roulette-result.is-good')")), JSON.stringify({ ap: s.ap, modal: (await getUi()).modal }));
  check("转化动画停在真实产出对应的扇区", await js(`(() => {
    const disc = document.querySelector('.roulette-disc');
    const target = disc?.dataset.targetLabel || '';
    const resultText = document.querySelector('.roulette-result')?.innerText || '';
    const idx = Number(disc?.dataset.targetIndex);
    const n = window.GAME_DATA.roulette.convertPool.length;
    const angle = parseFloat(disc?.style.getPropertyValue('--final-angle'));
    const expected = 3 * 360 - (idx + 0.5) * 360 / n;
    return !!target && resultText.includes(target) && Number.isFinite(angle) && Math.abs(angle - expected) < 0.01;
  })()`));
  if (!(await clickSel('.roulette-item[data-arg="equip:perk:pelt"]'))) throw new Error("roulette gear select click failed");
  await sleep(160);
  if (!(await clickSel('[data-cmd="roulette-spin"]'))) throw new Error("roulette gear spin click failed");
  await sleep(1600);
  s = await getState();
  check("装备（皮毯）可实际投入转盘并随机转化", s.pelt === false && s.ap === 3, JSON.stringify({ pelt: s.pelt, ap: s.ap }));
  await js("window.__islandSlice.getState().rngState = 5");
  await clickSel('.roulette-item[data-arg="res:wood"]'); await sleep(160);
  await clickSel('.roulette-mode[data-arg="wish"]'); await sleep(160);
  if (!(await clickSel('[data-cmd="roulette-spin"]'))) throw new Error("roulette wish spin click failed");
  await sleep(1600);
  s = await getState();
  check("祈愿转盘停在真实结果扇区且不消耗 AP", s.ap === 3 && (await js(`(() => {
    const disc = document.querySelector('.roulette-disc');
    const target = disc?.dataset.targetLabel || '';
    const title = document.querySelector('.roulette-result h3')?.innerText || '';
    const idx = Number(disc?.dataset.targetIndex);
    const n = window.GAME_DATA.roulette.wishOutcomes.length + 1;
    const angle = parseFloat(disc?.style.getPropertyValue('--final-angle'));
    const expected = 3 * 360 - (idx + 0.5) * 360 / n;
    return !!target && title.includes(target) && Number.isFinite(angle) && Math.abs(angle - expected) < 0.01;
  })()`)), JSON.stringify({ ap: s.ap }));
  await clickSel('.roulette-modal [data-cmd="close-modal"]'); await sleep(160);
  await waitFor(async () => await js("document.querySelectorAll('#toast-root .toast').length === 0"), "bag toasts cleared", 6000);

  /* =====================================================
     7b. 死亡结算与“再试一次”（构造低体力、无粮无水的夜晚）
     ===================================================== */
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.ap = 0; s.hp = 10; s.fire = false; s.status.sickness = null; s.status.injury = null;
    s.res.water = 0; s.foods = [];
    document.querySelector('.loc-tab[data-arg="reef"]').click();
  })()`);
  await sleep(250);
  check("点击结束今日（空粮缺水）", await clickSel("#btn-end-day"));
  await waitFor(async () => (await getUi()).modal?.type === "meal", "empty meal modal");
  check("晚餐弹层提示没有食物", (await text("#modal-root .meal-modal")).includes("没有可以吃的东西"));
  check("点击饿着入睡", await clickSel('[data-cmd="skip-meal"]'));
  await waitFor(async () => (await getUi()).modal?.type === "settlement", "death settlement");
  check("缺粮夜晚结算正确结束", await clickSel('[data-cmd="confirm-night"]'));
  await waitFor(async () => (await getUi()).modal?.type === "end", "death end modal");
  const deadText = await text("#modal-root .end-modal");
  check("死亡结算弹层显示死因", (await js("!!document.querySelector('.end-modal.is-dead')")) && deadText.includes("死因：饥饿") && deadText.includes("没能撑到最后"));
  check("死亡后自动存档已清除", (await saveExists()) === false);
  await shot("17-death-end", 650);
  check("死亡后可点击再试一次", await clickSel('#modal-root [data-cmd="retry"]'));
  await waitFor(async () => (await getUi()).modal?.type === "draw", "draw modal after retry");
  check("再试一次进入新的抽签且不提前写档", (await getUi()).pendingNew === true && (await saveExists()) === false);

  /* =====================================================
     7c. 野兽夜袭专属弹窗与应对
     ===================================================== */
  await beginWithSeedViaDraw(FULL_RUN_SEED, { goalDay: 14 });
  await js(`(() => {
    const s = window.__islandSlice.getState();
    const R = window.__islandSlice.getRules();
    s.day = 1; s.over = null; s.pendingEvent = null; s.ap = 3; s.hp = 80; s.maxHp = 80;
    s.fire = true; s.res.wood = 2; s.res.water = 1;
    s.status = { sickness: null, injury: null }; s.traps = 0; s.rainCollector = false; s.shelter = 0;
    s.foods = s.foods.filter(f => f.kind === "fruit" && f.count > 0);
    if (!s.foods.length) s.foods.push({ id: s.nextFoodId++, kind: "fruit", label: "野果", grade: "-", preserve: "fresh", count: 1, acquiredDay: 1, shelfLife: 4 });
    let found = 0;
    for (let r = 1; r < 5000; r++) {
      const t = JSON.parse(JSON.stringify(s)); t.rngState = r;
      const check = R.beginNight(t, null);
      if (check.ok && check.phase === "raid") { found = r; break; }
    }
    s.rngState = found;
  })()`);
  await clickSel('.loc-tab[data-arg="reef"]'); await sleep(120);
  await clickSel('.loc-tab[data-arg="camp"]'); await sleep(200);
  if (!(await clickSel("#btn-end-day"))) throw new Error("end-day (raid test) click failed");
  await waitFor(async () => (await getUi()).modal?.type === "meal", "meal modal (raid test)");
  if (!(await clickSel('[data-cmd="skip-meal"]'))) throw new Error("skip-meal (raid test) click failed");
  await waitFor(async () => (await getUi()).modal?.type === "raid", "raid modal");
  check("夜袭以专属事件弹窗出现，并给出应对方式", (await js("!!document.querySelector('.raid-modal')")) && (await text(".raid-modal")).includes("野兽夜袭") && (await js(`document.querySelectorAll('.raid-modal [data-cmd="raid-choice"]').length`)) === 3);
  await shot("13b-raid-modal", 650);
  if (!(await clickSel('.raid-modal [data-cmd="raid-choice"][data-arg="food"]'))) throw new Error("raid food choice click failed");
  await waitFor(async () => {
    const u = await getUi();
    return u.modal && (u.modal.type === "settlement" || u.modal.type === "nightReport");
  }, "night flow after raid");
  s = await getState();
  check("投食引开夜袭后夜袭记录增加且继续夜晚流程", s.stats.nightRaids === 1, JSON.stringify({ nightRaids: s.stats.nightRaids, foods: s.foods.length }));

  /* =====================================================
     7b. 新核心运行时：搜查事件、工程研究与阶段结算
     ===================================================== */
  await beginWithSeedViaDraw(424242, { goalDay: 30 });
  const searchBtn = '[data-cmd="action"][data-arg="searchInfo"]';
  if (!(await clickSel(searchBtn))) throw new Error("searchInfo action click failed");
  await waitFor(async () => (await getUi()).modal?.type === "event", "search story event modal");
  const eventText = await text("#modal-root .event-modal");
  check("搜查信息触发故事事件弹层", eventText.includes("湿泥下的陶土") && eventText.includes("挖开湿泥"));
  let sNew = await getState();
  check("故事事件进入待处理状态", sNew.pendingEvent === "s_camp_clay");
  await shot("19-search-event", 600);
  if (!(await clickSel('.event-modal [data-cmd="event-choice"][data-arg="dig"]'))) throw new Error("story event choice click failed");
  await waitNoModal();
  sNew = await getState();
  check("故事事件结算线索与资源", sNew.pendingEvent === null && sNew.clues.clayVein === true && sNew.res.clay === 2, JSON.stringify({ clue: sNew.clues, clay: sNew.res.clay, ap: sNew.ap }));
  if (!(await clickSel(searchBtn))) throw new Error("second searchInfo action click failed");
  await sleep(220);
  sNew = await getState();
  check("无新故事时搜查给出少量陶土（陶土脉线索额外 +1）", sNew.pendingEvent === null && sNew.res.clay === 4, JSON.stringify({ clay: sNew.res.clay, pendingEvent: sNew.pendingEvent }));

  // 工程面板：未建研究台时给出明确原因。
  if (!(await clickSel('[data-cmd="engineering"]'))) throw new Error("engineering button click failed");
  await waitFor(async () => (await getUi()).modal?.type === "engineering", "engineering modal");
  const engText = await text("#modal-root .engineering-modal");
  check("工程面板显示研究台门槛", engText.includes("需要研究台") && engText.includes("定置渔网"));
  if (!(await clickSel('.engineering-modal [data-cmd="close-modal"]'))) throw new Error("engineering close click failed");
  await waitNoModal();

  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.buildingLevels.researchBench = 1;
    s.clues.reefNet = true;
    s.res.fiber = 8; s.res.wood = 20; s.res.stone = 10;
    s.ap = Math.max(2, s.ap);
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="engineering"]'))) throw new Error("engineering button click 2 failed");
  await waitFor(async () => (await getUi()).modal?.type === "engineering", "engineering modal 2");
  const beforeResearch = await getState();
  const canResearch = await js(`!!document.querySelector('.engineering-modal [data-cmd="research-tech"][data-arg="S1"]:not([disabled])')`);
  check("研究台可用后科技节点可研究", canResearch === true);
  await shot("20-engineering", 600);
  if (!(await clickSel('.engineering-modal [data-cmd="research-tech"][data-arg="S1"]'))) throw new Error("research S1 click failed");
  await waitNoModal();
  const afterResearch = await getState();
  check("研究消耗 AP 与材料并解锁科技", afterResearch.tech.S1 === true && afterResearch.ap === beforeResearch.ap - 1 && afterResearch.res.fiber === beforeResearch.res.fiber - 2, JSON.stringify({ tech: afterResearch.tech, ap: afterResearch.ap, fiber: afterResearch.res.fiber }));
  const recipeReady = await js(`(() => { const r = window.__islandSlice.getRules().getRecipes(window.__islandSlice.getState()).find(x => x.id === "autoNet"); return !!r && r.available; })()`);
  check("科技解锁自动渔网配方", recipeReady === true);

  // 自动化阶段：注入一个只剩 1 AP 的阶段，操作后用尽并看到阶段结算。
  await beginWithSeedViaDraw(424243, { goalDay: 30 });
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.day = 24; s.goalDay = 30;
    s.phase = "automation";
    s.stage = { index: 0, startDay: 15, days: 10, dailyAp: 3, totalAp: 30, spentAp: 29, goalReached: false };
    s.ap = 1; s.fire = true; s.hp = s.maxHp; s.stress = 0;
    s.pendingEvent = null; s.over = null;
    s.status = { injury: null, sickness: null };
    s.buildingLevels.rainCollector = 2; s.rainCollector = true;
    s.buildingLevels.autoNet = 1; s.buildingLevels.garden = 1;
    s.buildingLevels.smokeRack = 2; s.smokeRack = true;
    s.buildingLevels.autoCook = 1;
    s.buildingLevels.fireStarter = 2; s.fireStarter = true;
    s.buildingLevels.warehouse = 2; s.warehouse = true;
    s.res.water = 5;
    s.foods = [];
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="action"][data-arg="pickWood"]'))) throw new Error("automation pickWood click failed");
  await waitFor(async () => (await getUi()).modal?.type === "stage", "automation stage report");
  const stageState = await getState();
  check("阶段用尽后进入下一阶段", stageState.phase === "automation" && stageState.stage.startDay === 25 && stageState.stage.days === 6 && stageState.ap === 18, JSON.stringify({ day: stageState.day, ap: stageState.ap, stage: stageState.stage }));
  check("阶段结算弹层显示自动设施结果", (await text("#modal-root .stage-report-modal")).includes("阶段结算"));
  await shot("21-stage-report", 650);
  if (!(await clickSel('.stage-report-modal [data-cmd="confirm-stage"]'))) throw new Error("confirm-stage click failed");
  await waitNoModal();
const apHudText = (await text("#ap-hud")).replace(/\s+/g, "");
check("阶段推进后 HUD 显示自动化阶段与 AP 池", (await text("#day-sub")).includes("第 2 阶段")
  && apHudText.includes("阶段AP") && apHudText.includes("18/18")
  && (await text("#end-day-label")) === "阶段剩余 18 AP", await text("#ap-hud"));

  /* =====================================================
     7c. P2：新地点/屿民/科技项目与出身制造
     ===================================================== */
  await beginWithSeedViaDraw(SOLDIER_SEED, { goalDay: 30 });
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.day = 2; s.ap = 15; s.location = "camp";
    s.res = Object.assign({}, s.res, { wood: 6, stone: 6, fiber: 6, herb: 0, water: 0, hide: 2, bandage: 0, antibiotic: 0, scrap: 0, seed: 0, clay: 0, whaleBone: 0, ammo: 0 });
    s.buildingLevels = Object.assign({}, s.buildingLevels, { researchBench: 1 });
    s.clues = Object.assign({}, s.clues, { jungleTrail: true });
    s.flags = Object.assign({}, s.flags, { eventHistory: ["s_valley_climb"] });
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="engineering"]'))) throw new Error("P2 engineering open failed");
  await waitFor(async () => (await getUi()).modal?.type === "engineering", "P2 engineering modal");
  const canResearchE1 = await js(`!!document.querySelector('.engineering-modal [data-cmd="research-tech"][data-arg="E1"]:not([disabled])')`);
  check("探索科技「林间小径」可研究", canResearchE1 === true);
  if (!(await clickSel('.engineering-modal [data-cmd="research-tech"][data-arg="E1"]'))) throw new Error("research E1 click failed");
  await waitNoModal();
  const afterE1 = await getState();
  check("研究林间小径解锁鸣溪谷标签", afterE1.tech.E1 === true && (await js(`!!document.querySelector('[data-cmd="switch-location"][data-arg="valley"]')`)), JSON.stringify(afterE1.tech));
  if (!(await clickSel('[data-cmd="switch-location"][data-arg="valley"]'))) throw new Error("valley tab click failed");
  await waitFor(async () => (await getState()).location === "valley", "valley location");
  if (!(await clickSel('[data-cmd="action"][data-arg="wander"]'))) throw new Error("valley wander click failed");
  await waitFor(async () => (await getUi()).modal?.type === "event", "native first contact event");
  check("首次进入潮谷触发屿民接触事件", (await text("#modal-root .event-modal")).includes("梯田边的守潮人"));
  await shot("22-native-event", 600);
  if (!(await clickSel('.event-modal [data-cmd="event-choice"][data-arg="wave"]'))) throw new Error("native wave choice click failed");
  await waitNoModal();
  let p2State = await getState();
  check("初次接触写入屿民关系与旗标", p2State.nativeFlags.contact === true && p2State.nativeRelation === 10, JSON.stringify({ flags: p2State.nativeFlags, relation: p2State.nativeRelation }));
  if (!(await clickSel('[data-cmd="native"]'))) throw new Error("native button click failed");
  await waitFor(async () => (await getUi()).modal?.type === "native", "native modal");
  const nativeText = await text("#modal-root .native-modal");
  const nativeLocked = await js(`!!document.querySelector('.native-modal [data-cmd="native-trade"][data-arg="lanpo:lanpoSeeds"]:disabled')`);
  check("屿民面板显示关系阶段并受潮汐手语门槛限制", nativeText.includes("中立") && nativeText.includes("10") && nativeLocked === true);
  if (!(await clickSel('.native-modal .native-tab[data-arg="axi"]'))) throw new Error("native tab switch failed");
  await sleep(220);
  const axiText = await text("#modal-root .native-modal");
  check("屿民页签切换到阿汐并显示对应交易/请教", axiText.includes("阿汐") && axiText.includes("海图与洋流")
    && axiText.includes("换金属零件") && !axiText.includes("换种子"));
  if (!(await clickSel('.native-modal .native-tab[data-arg="lanpo"]'))) throw new Error("native tab switch back failed");
  await sleep(220);
  await shot("23-native", 650);
  if (!(await clickSel('.native-modal [data-cmd="close-modal"]'))) throw new Error("native close click failed");
  await waitNoModal();
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.tech = Object.assign({}, s.tech, { N1: true });
    s.ap = 8; s.res = Object.assign({}, s.res, { clay: 2, wood: 5, stone: 5, fiber: 3, herb: 0, hide: 0, scrap: 0, seed: 0, whaleBone: 0, ammo: 0 });
    s.buildingLevels = Object.assign({}, s.buildingLevels, { rainCollector: 2, fireStarter: 2 });
    s.rainCollector = true; s.fireStarter = true; s.fire = true;
    s.projects = Object.assign({}, s.projects, { campAutomation: 0 });
    s.pendingEvent = null;
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="native"]'))) throw new Error("native button click 2 failed");
  await waitFor(async () => (await getUi()).modal?.type === "native", "native modal 2");
  const canTrade = await js(`!!document.querySelector('.native-modal [data-cmd="native-trade"][data-arg="lanpo:lanpoSeeds"]:not([disabled])')`);
  check("学会潮汐手语后可进行屿民交易", canTrade === true);
  if (!(await clickSel('.native-modal [data-cmd="native-trade"][data-arg="lanpo:lanpoSeeds"]'))) throw new Error("native trade click failed");
  await waitNoModal();
  p2State = await getState();
  check("屿民交易扣除材料并提升关系", p2State.nativeRelation === 12 && p2State.res.clay === 0 && p2State.nativeFlags.trade === true, JSON.stringify({ relation: p2State.nativeRelation, clay: p2State.res.clay, flags: p2State.nativeFlags }));

  // 项目板：推进营地自动化第 1 阶段。
  if (!(await clickSel('[data-cmd="engineering"]'))) throw new Error("project engineering open failed");
  await waitFor(async () => (await getUi()).modal?.type === "engineering", "project engineering modal");
  if (!(await clickSel('.engineering-modal .craft-tab[data-arg="项目"]'))) throw new Error("project tab click failed");
  await sleep(220);
  const projectModalText = await text("#modal-root .engineering-modal");
  check("项目板显示 5 条项目线与推进按钮", ["营地自动化", "听潮信标", "新舟", "潮汐之约", "铁鲸"].every(name => projectModalText.includes(name)) && (await js("document.querySelectorAll('.engineering-modal [data-cmd=\"advance-project\"]').length")) === 5);
  const p2Before = await getState();
  await shot("24-projects", 650);
  if (!(await clickSel('.engineering-modal [data-cmd="advance-project"][data-arg="campAutomation"]'))) throw new Error("advance project click failed");
  await waitNoModal();
  p2State = await getState();
  check("项目阶段消耗 AP 并写入阶段旗标", p2State.projects.campAutomation === 1 && p2State.flags.campAutomation1 === true && p2State.ap === p2Before.ap - 1, JSON.stringify({ projects: p2State.projects, flags: p2State.flags, ap: p2State.ap }));

  // 项目最终阶段：注入听潮信标只差最后一步，点击后触发项目故事事件。
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.tech = Object.assign({}, s.tech, { E4: true });
    s.projects = Object.assign({}, s.projects, { tideBeacon: 4 });
    s.ap = 6; s.pendingEvent = null;
    s.res = Object.assign({}, s.res, { fiber: 2, wood: 0, stone: 0, herb: 0, hide: 0, scrap: 0, seed: 0, clay: 0, whaleBone: 0, ammo: 0 });
    s.flags.signalBeaconBonus = false;
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="engineering"]'))) throw new Error("project event engineering open failed");
  await waitFor(async () => (await getUi()).modal?.type === "engineering", "project event engineering modal");
  if (!(await clickSel('.engineering-modal .craft-tab[data-arg="项目"]'))) throw new Error("project event tab click failed");
  await sleep(200);
  if (!(await clickSel('.engineering-modal [data-cmd="advance-project"][data-arg="tideBeacon"]'))) throw new Error("advance tideBeacon click failed");
  await waitFor(async () => (await getUi()).modal?.type === "event", "project final event");
  const projectEventText = await text("#modal-root .event-modal");
  await shot("26-project-event", 600);
  if (!(await clickSel('.event-modal [data-cmd="event-choice"][data-arg="reply"]'))) throw new Error("project event choice click failed");
  await waitNoModal();
  p2State = await getState();
  check("项目最终阶段触发并结算故事事件", projectEventText.includes("海上的回声") && p2State.projects.tideBeacon === 5 && p2State.flags.projectTideBeacon === true && p2State.flags.eventHistory.includes("p_beacon_response"), JSON.stringify({ event: projectEventText.slice(0, 80), projects: p2State.projects, flags: p2State.flags }));

  // 出身制造：退役军人的信号枪与观察哨属于「出身」页签，信号枪可实际发射。
  await beginWithSeedViaDraw(SOLDIER_SEED, { goalDay: 30 });
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.day = 2; s.ap = 10; s.location = "camp";
    s.res = Object.assign({}, s.res, { wood: 10, stone: 5, fiber: 5, hide: 1, scrap: 5, ammo: 1 });
    s.buildingLevels = Object.assign({}, s.buildingLevels, { warehouse: 2 });
    s.warehouse = true;
    s.abilities = Object.assign({}, s.abilities, { building: 1, crafting: 1 });
    s.abilityCaps = Object.assign({}, s.abilityCaps, { building: 1, crafting: 1 });
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="action"][data-arg="craft"]'))) throw new Error("P2 craft open failed");
  await waitFor(async () => (await getUi()).modal?.type === "craft", "P2 craft modal");
  const campCraftText = await text("#modal-root .craft-modal");
  check("营地页签列出自动采集线材/石材建筑", campCraftText.includes("搭建藤蔓棚") && campCraftText.includes("搭建采石台"));
  const gatherBefore = await js(`document.querySelectorAll('.craft-modal .gather-links').length`);
  if (!(await clickSel('.craft-modal [data-cmd="toggle-craft-gather"]'))) throw new Error("collapse gather click failed");
  await sleep(100);
  const gatherCollapsed = await js(`({ links: document.querySelectorAll('.craft-modal .gather-links').length, toggle: document.querySelector('.craft-modal .gather-toggle')?.textContent || "" })`);
  if (!(await clickSel('.craft-modal [data-cmd="toggle-craft-gather"]'))) throw new Error("expand gather click failed");
  await sleep(100);
  const gatherAfter = await js(`document.querySelectorAll('.craft-modal .gather-links').length`);
  check("材料获取区域可折叠并重新展开", gatherBefore === 1 && gatherCollapsed.links === 0 && gatherCollapsed.toggle.includes("展开") && gatherAfter === 1);
  if (!(await clickSel('.craft-modal .craft-tab[data-arg="工具"]'))) throw new Error("tool craft tab click failed");
  await sleep(160);
  const toolCraftText = await text("#modal-root .craft-modal");
  check("工具页签列出藤镰与石锤", toolCraftText.includes("制作藤镰") && toolCraftText.includes("制作石锤"));
  if (!(await clickSel('.craft-modal .craft-tab[data-arg="出身"]'))) throw new Error("origin craft tab click failed");
  await sleep(200);
  const canCraftGun = await js(`!!document.querySelector('.craft-modal [data-cmd="recipe"][data-arg="signalGun"]:not([disabled])')`);
  check("出身页签提供退役军人专属配方", canCraftGun === true && (await text("#modal-root .craft-modal")).includes("制作军用信号枪"));
  await js(`(() => { const i = document.querySelector('#craft-search'); i.value = '信号枪'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(100);
  const searchResult = await js(`(() => {
    const cards = Array.from(document.querySelectorAll('.craft-modal .recipe-card')).filter(c => c.style.display !== 'none');
    return { ids: cards.map(c => c.querySelector('[data-cmd="recipe"]')?.dataset.arg), title: document.querySelector('.craft-group-title')?.textContent || '' };
  })()`);
  check("制作面板搜索按名称筛选当前分类", searchResult.ids.length === 1 && searchResult.ids[0] === "signalGun" && searchResult.title.includes("搜索"));
  if (!(await clickSel('.craft-modal [data-cmd="recipe"][data-arg="signalGun"]'))) throw new Error("craft signalGun click failed");
  await waitNoModal();
  let craftState = await getState();
  check("制作军用信号枪生效", craftState.tools && craftState.tools.signalGun === true);
  if (!(await clickSel('[data-cmd="action"][data-arg="craft"]'))) throw new Error("P2 craft open 2 failed");
  await waitFor(async () => (await getUi()).modal?.type === "craft", "P2 craft modal 2");
  if (!(await clickSel('.craft-modal .craft-tab[data-arg="出身"]'))) throw new Error("origin craft tab click 2 failed");
  await sleep(160);
  const ownedHidden = await js(`!document.querySelector('.craft-modal [data-cmd="recipe"][data-arg="signalGun"]')`);
  check("已拥有的工具配方从制作列表隐藏", ownedHidden === true && (await js(`!!document.querySelector('.craft-modal [data-cmd="recipe"][data-arg="observationPost"]')`)));
  if (!(await clickSel('.craft-modal [data-cmd="recipe"][data-arg="observationPost"]'))) throw new Error("craft observationPost click failed");
  await waitNoModal();
  craftState = await getState();
  check("搭建观察哨生效", craftState.buildingLevels.observationPost === 1);
  await sleep(160);
  if (!(await clickSel('[data-cmd="action"][data-arg="signalGun"]'))) throw new Error("signalGun action click failed");
  await waitFor(async () => (await getUi()).modal?.type === "signalGun", "signal gun modal");
  const gunText = await text("#modal-root .signalgun-modal");
  check("信号枪面板提供威慑/信标/线索三种用法", gunText.includes("威慑") && gunText.includes("推进听潮信标") && gunText.includes("照明"));
  await shot("25-signal-gun", 600);
  if (!(await clickSel('.signalgun-modal [data-cmd="signal-gun"][data-arg="clue"]'))) throw new Error("signal gun clue click failed");
  await waitNoModal();
  craftState = await getState();
  check("信号枪发射消耗弹药并写入线索加成", craftState.flags.signalClue === true && craftState.res.ammo === 0);

  /* 默认新局（不传 goalDay）应为完整 365 天，并显示长局 HUD 与天气。 */
  await beginWithSeedViaDraw(20261217);
  const fullYearState = await getState();
  check("默认新局目标为第 365 天", fullYearState.goalDay === 365, fullYearState.goalDay);
  const startHasPreserved = fullYearState.foods.some(f => ["cannedMeat", "cannedFish", "ration"].includes(f.kind));
  const startHasFruit = fullYearState.foods.some(f => f.kind === "fruit" && f.count === 2);
  check("默认新局携带随机罐头/口粮与野果 2", startHasPreserved && startHasFruit,
    JSON.stringify(fullYearState.foods.map(f => ({ kind: f.kind, label: f.label, count: f.count }))));
  const fullYearHeader = await js(`({
    goal: document.querySelector("#day-goal-label")?.textContent || "",
    sub: document.querySelector("#day-sub")?.textContent || "",
    season: document.querySelector("#season-pill")?.textContent || "",
    weather: document.querySelector("#weather-pill")?.textContent || "",
    weatherTitle: document.querySelector("#weather-pill")?.title || ""
  })`);
  check("长局 HUD 显示第 365 天归潮日与天气", fullYearHeader.goal === "第 365 天"
    && fullYearHeader.sub.includes("归潮日") && fullYearHeader.season.length > 0
    && fullYearHeader.weather.length > 0 && fullYearHeader.weatherTitle.length > 0, JSON.stringify(fullYearHeader));
  check("默认新局加载完整版 172 事件库与四季", Object.keys(D.fullEvents).length === 172
    && Object.keys(D.seasons).length === 4 && Object.keys(D.weather).length >= 8);
  await shot("26-full-year-hud", 600);
  const hudMetrics = await js(`(() => {
    const ap = document.querySelector("#ap-current");
    const nav = document.querySelectorAll(".top-nav-btn");
    return {
      apFont: ap ? parseFloat(getComputedStyle(ap).fontSize) : 0,
      apText: document.querySelector("#ap-hud")?.textContent || "",
      navCount: nav.length,
      navMinHeight: Math.min(...Array.from(nav).map(b => b.getBoundingClientRect().height))
    };
  })()`);
  check("AP 独立大号显示，顶栏全局入口按钮足够大", hudMetrics.apFont >= 20 && hudMetrics.apText.includes("行动点")
    && hudMetrics.apText.includes("3") && hudMetrics.navCount === 3 && hudMetrics.navMinHeight >= 34, JSON.stringify(hudMetrics));
  const lockedTabs = await js(`Array.from(document.querySelectorAll("#location-tabs .loc-tab")).map(b => ({
    id: b.dataset.arg, locked: b.classList.contains("is-locked"), text: b.innerText
  }))`);
  check("地点栏显示全部 6 个地点并标出 3 个未解锁", lockedTabs.length === 6
    && lockedTabs.filter(t => t.locked).length === 3
    && lockedTabs.find(t => t.id === "valley")?.text.includes("未解锁")
    && lockedTabs.find(t => t.id === "peak")?.text.includes("E2")
    && lockedTabs.find(t => t.id === "cave")?.text.includes("E5"), JSON.stringify(lockedTabs));
  if (!(await clickSel('#location-tabs .loc-tab[data-arg="valley"]'))) throw new Error("locked valley click failed");
  await sleep(260);
  const lockText = await text("#modal-root .location-lock-modal");
  check("锁定地点点击显示解锁路线与线索区域", lockText.includes("如何前往鸣溪谷")
    && lockText.includes("E1 林间小径") && lockText.includes("丛林") && lockText.includes("研究台"));
  await shot("28-location-lock", 600);
  if (!(await clickSel('#modal-root .location-lock-modal [data-cmd="close-modal"]'))) throw new Error("close lock modal failed");
  await sleep(150);
  await js(`(() => {
    const s = window.__islandSlice.getState();
    s.clues.reefNet = true; s.clues.clayVein = true; s.tech.S1 = true;
    return true;
  })()`);
  if (!(await clickSel('[data-cmd="clues"]'))) throw new Error("open clue book failed");
  await sleep(300);
  const clueText = await text("#modal-root .clue-book");
  const clueCards = await js(`document.querySelectorAll("#modal-root .clue-card").length`);
  check("线索簿列出 12 条线索并显示已发现/来源/用途", clueCards === 12
    && clueText.includes("已发现 2/12") && clueText.includes("定置渔网")
    && clueText.includes("来源：") && clueText.includes("作用："));
  check("线索簿不展示未发现线索的名称与来源", !clueText.includes("密林小径")
    && !clueText.includes("海鸟衔来的种子") && !clueText.includes("旧观测站记录"));
  await shot("27-clue-book", 600);
  if (!(await clickSel("#modal-root .clue-filter[data-arg=\"missing\"]"))) throw new Error("clue filter failed");
  await sleep(220);
  const missingCards = await js(`document.querySelectorAll("#modal-root .clue-card").length`);
  check("线索簿筛选未发现线索", missingCards === 10);
  if (!(await clickSel("#modal-root [data-cmd=\"close-modal\"]"))) throw new Error("close clue book failed");
  if (!(await clickSel('[data-cmd="engineering"]'))) throw new Error("open engineering for search failed");
  await waitFor(async () => (await getUi()).modal?.type === "engineering", "engineering search modal");
  const setEngSearch = async value => {
    const ok = await js(`(() => {
      const i = document.getElementById("eng-search");
      if (!i) return false;
      i.value = ${JSON.stringify(value)};
      i.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    })()`);
    await sleep(160);
    return ok;
  };
  await setEngSearch("定置");
  const techSearch = await js(`({
    visible: Array.from(document.querySelectorAll(".engineering-modal .recipe-card")).filter(c => c.style.display !== "none").length,
    text: document.querySelector(".engineering-modal")?.innerText || ""
  })`);
  check("工程科技支持搜索", techSearch.visible === 1 && techSearch.text.includes("定置渔网")
    && techSearch.text.includes("匹配 1 项"));
  if (!(await clickSel('.engineering-modal .craft-tab[data-arg="项目"]'))) throw new Error("project tab for search failed");
  await sleep(220);
  await setEngSearch("新舟");
  const projectSearch = await js(`({
    visible: Array.from(document.querySelectorAll(".engineering-modal .recipe-card")).filter(c => c.style.display !== "none").length,
    text: document.querySelector(".engineering-modal")?.innerText || ""
  })`);
  check("项目板支持搜索", projectSearch.visible === 1 && projectSearch.text.includes("新舟")
    && projectSearch.text.includes("匹配 1 项"));
  if (!(await clickSel('.engineering-modal .craft-tab[data-arg="线索"]'))) throw new Error("clue tab for search failed");
  await sleep(220);
  if (!(await clickSel('.engineering-modal .clue-filter[data-arg="all"]'))) throw new Error("clue all filter for search failed");
  await sleep(220);
  await setEngSearch("破渔网");
  const clueSearch = await js(`Array.from(document.querySelectorAll(".engineering-modal .clue-card")).filter(c => c.style.display !== "none").length`);
  check("线索簿支持搜索已发现线索", clueSearch === 1);
  await setEngSearch("密林小径");
  const hiddenClueSearch = await js(`({
    visible: Array.from(document.querySelectorAll(".engineering-modal .clue-card")).filter(c => c.style.display !== "none").length,
    empty: document.querySelector("#eng-empty")?.style.display !== "none",
    text: document.querySelector(".engineering-modal")?.innerText || ""
  })`);
  check("线索搜索不会命中未发现线索", hiddenClueSearch.visible === 0 && hiddenClueSearch.empty
    && !hiddenClueSearch.text.includes("密林小径"));
  if (!(await clickSel("#modal-root [data-cmd=\"close-modal\"]"))) throw new Error("close engineering search failed");

  /* =====================================================
     8. 汇总
     ===================================================== */
  check("浏览器控制台 / 运行时无错误", pageErrors.length === 0, pageErrors.join(" | "));
  check("没有加载失败的静态资源", badResponses.length === 0, badResponses.join(" | "));
  check("所有本地资源文件存在", (() => {
    const html = readFileSync(path.join(ROOT, "index.html"), "utf8");
    const files = new Set();
    for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) files.add(m[1]);
    return [...files].every(f => existsSync(path.join(ROOT, f)));
  })());

  const report = { date: new Date().toISOString(), url: URL, viewport: "1440x900 & 1280x720", checks, runSummary, pageErrors, badResponses };
  writeFileSync(REPORT, JSON.stringify(report, null, 2));
  console.log(`\n${checks.filter(c => c.pass).length}/${checks.length} checks passed. Report: ${REPORT}`);
  if (failed) process.exitCode = 1;
} catch (err) {
  console.error("E2E ERROR", err.stack || err);
  console.error("pageErrors", pageErrors);
  console.error("badResponses", badResponses);
  process.exitCode = 1;
} finally {
  await browser.close().catch(() => {});
}
