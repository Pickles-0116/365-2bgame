/* =========================================================
   《荒岛求生 365 天》垂直切片 · 界面与交互
   规则全部在 rules.js；这里只负责展示、弹层与存档。
   ========================================================= */
(function () {
  "use strict";

  const D = window.GAME_DATA;
  const R = window.IslandRules;
  const ICONS = "assets/art/icons/";
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const icon = (name, cls) => `<img class="ico ${cls || ""}" src="${ICONS}${name}.svg" alt="">`;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function pct(p) { return Math.round(p * 100) + "%"; }
  function clampNum(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  let S = null;
  const ui = {
    modal: null,
    pendingNew: null,
    confirmAction: null,
    night: null,
    outcomeTimer: null,
    prevRes: null,
    hintOverride: null
  };

  /* =========================================================
     存档
     ========================================================= */
  function readSave() {
    try {
      const raw = localStorage.getItem(D.meta.saveKey);
      if (!raw) return null;
      const st = JSON.parse(raw);
      if (!st || st.version !== D.meta.saveVersion || st.over) return null;
      return st;
    } catch (err) {
      return null;
    }
  }
  function writeSave(state) {
    try {
      localStorage.setItem(D.meta.saveKey, JSON.stringify(state));
      return true;
    } catch (err) {
      showToast("浏览器无法写入本地存储，本次进度不会保存。", "bad");
      return false;
    }
  }
  function clearSave() {
    try { localStorage.removeItem(D.meta.saveKey); } catch (err) { /* 忽略只读环境 */ }
  }
  function persistCurrent() {
    if (!S) return;
    if (S.over) clearSave(); else writeSave(S);
  }

  /* =========================================================
     小工具
     ========================================================= */
  function getLocation() {
    return D.locations.find(l => l.id === S.location) || D.locations[0];
  }
  function fmtHp() {
    return `${Math.max(0, Math.round(S.hp))} / ${S.maxHp}`;
  }
  function toolDisplayList() {
    const out = [];
    if (S.fireToolId && S.fireTools[S.fireToolId]) {
      const def = D.fireTools[S.fireToolId];
      const ft = S.fireTools[S.fireToolId];
      const label = ft.uses !== null && ft.uses !== undefined ? `${def.name} ×${ft.uses}` : def.name;
      out.push({ icon: def.icon, label, desc: def.desc });
    }
    for (const id of ["axe", "spear", "bow", "knife", "rod"]) {
      if (R.hasTool(S, id)) out.push({ icon: D.tools[id].icon, label: D.tools[id].name, desc: D.tools[id].desc });
    }
    if (S.tent) out.push({ icon: "shelter", label: "小帐篷", desc: "每夜恢复 5 点体力" });
    if (S.pelt) out.push({ icon: "hide", label: "皮毯", desc: "每夜恢复 2 点体力；冬季还能御寒" });
    return out;
  }
  function foodCount() {
    return R.getMealOptions(S).reduce((sum, f) => sum + f.count, 0);
  }
  function foodGradeTag(stack) {
    if (!stack.grade || stack.grade === "-") return "";
    return `<span class="tag tag-grade">${esc(stack.grade)} 级</span>`;
  }
  function foodStateTag(stack) {
    if (stack.kind === "fruit") return `<span class="tag">果实</span>`;
    if (stack.preserve === "smoked") return `<span class="tag tag-smoked">烟熏</span>`;
    return `<span class="tag tag-raw">生</span>`;
  }
  function foodIconFor(kind) {
    return kind === "fruit" ? "fruit" : kind === "fish" ? "fish" : "meat";
  }
  function foodEffectsText(stack) {
    const values = R.getFoodValues(stack);
    return `蛋白质 +${values.protein} · 脂肪 +${values.fat}`;
  }
  const modalX = (light) => `<button class="modal-x ${light ? "is-light" : ""}" data-cmd="close-modal" aria-label="关闭">×</button>`;

  /* =========================================================
     提示与结果
     ========================================================= */
  function showToast(text, tone) {
    const root = $("#toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast " + (tone === "bad" ? "is-bad" : "");
    el.textContent = text;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      el.style.transition = "opacity .2s ease, transform .2s ease";
      setTimeout(() => el.remove(), 240);
    }, 3000);
  }

  function hideOutcome() {
    const banner = $("#outcome-banner");
    if (!banner) return;
    clearTimeout(ui.outcomeTimer);
    ui.outcomeTimer = null;
    banner.classList.remove("show");
    banner.hidden = true;
  }

  function showOutcome(res) {
    if (!res) return;
    const banner = $("#outcome-banner");
    banner.hidden = false;
    banner.className = "outcome-banner tone-" + (res.tone || "neutral");
    $("#outcome-icon").src = ICONS + (res.icon || "star") + ".svg";
    $("#outcome-title").textContent = res.title || "";
    $("#outcome-text").textContent = res.text || "";
    $("#outcome-lines").innerHTML = (res.lines || []).map(line => `<span>${esc(line)}</span>`).join("");
    clearTimeout(ui.outcomeTimer);
    requestAnimationFrame(() => banner.classList.add("show"));
    ui.outcomeTimer = setTimeout(() => hideOutcome(), 9000);
  }

  /* =========================================================
     弹层
     ========================================================= */
  function openModal(html, opts) {
    ui.modal = {
      type: (opts && opts.type) || "generic",
      dismissible: !!(opts && opts.dismissible),
      onClose: (opts && opts.onClose) || null
    };
    $("#modal-root").innerHTML = `<div class="modal-backdrop" data-cmd="backdrop-close">${html}</div>`;
    setTimeout(() => {
      const target = $("#modal-root .modal .btn:not(:disabled), #modal-root .modal button:not(:disabled)");
      if (target) target.focus({ preventScroll: true });
    }, 40);
  }
  function closeModal(silent) {
    const old = ui.modal;
    ui.modal = null;
    $("#modal-root").innerHTML = "";
    if (!silent && old && typeof old.onClose === "function") old.onClose();
  }
  function tryCloseModal() {
    if (ui.modal && ui.modal.dismissible) closeModal();
  }
  function showConfirm(opts) {
    ui.confirmAction = opts.onConfirm || null;
    openModal(`
      <section class="modal confirm-modal" role="dialog" aria-modal="true" aria-label="${esc(opts.title)}">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">${esc(opts.kicker || "请确认")}</p>
          <h2>${esc(opts.title)}</h2>
        </header>
        <div class="modal-body"><p class="confirm-text">${esc(opts.text)}</p></div>
        <footer class="modal-foot">
          <button class="btn btn-ghost btn-small" data-cmd="confirm-no">先不</button>
          <button class="btn ${opts.danger ? "btn-danger" : "btn-primary"} btn-small" data-cmd="confirm-yes">${esc(opts.confirmLabel || "确定")}</button>
        </footer>
      </section>`, {
      type: "confirm", dismissible: true,
      onClose: () => { ui.confirmAction = null; }
    });
  }

  /* =========================================================
     标题与开局
     ========================================================= */
  function showTitle() {
    closeModal(true);
    hideOutcome();
    S = null;
    ui.pendingNew = null;
    ui.night = null;
    ui.prevRes = null;
    ui.hintOverride = null;
    document.body.classList.add("is-title");
    $("#screen-title").hidden = false;
    $("#screen-game").hidden = true;
    refreshTitle();
  }
  function refreshTitle() {
    const saved = readSave();
    const cont = $("#btn-continue");
    const start = $("#btn-start");
    cont.hidden = !saved;
    $("#btn-start-label").textContent = saved ? "开始新的一局" : "开始求生";
    start.classList.toggle("btn-primary", !saved);
    start.classList.toggle("btn-secondary", !!saved);
  }
  function randomSeed() {
    try {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return arr[0] || 1;
    } catch (err) {
      return (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1;
    }
  }
  function beginNew(seed) {
    closeModal(true);
    hideOutcome();
    const st = R.createNewGame(seed === undefined ? randomSeed() : seed);
    ui.pendingNew = st;
    showDrawModal(st);
  }
  function startNewFlow() {
    const saved = readSave();
    if (saved) {
      showConfirm({
        kicker: "开始新的一局",
        title: "覆盖当前进度？",
        text: "你有一局正在进行中的求生进度。开始新的一局会覆盖当前自动存档，无法恢复。",
        confirmLabel: "覆盖并开始",
        danger: true,
        onConfirm: () => beginNew()
      });
    } else {
      beginNew();
    }
  }
  function askRestart() {
    if (!S) return;
    showConfirm({
      kicker: "重新开始",
      title: "放弃这一局？",
      text: "重新开始会放弃当前这一局的全部进度，并覆盖自动存档。",
      confirmLabel: "重新开始",
      danger: true,
      onConfirm: () => beginNew()
    });
  }
  function continueGame() {
    const saved = readSave();
    if (!saved) {
      refreshTitle();
      showToast("没有可继续的存档。", "bad");
      return;
    }
    enterGame(saved, true);
  }
  function enterGame(state, openPending) {
    S = state;
    closeModal(true);
    hideOutcome();
    ui.night = null;
    ui.prevRes = null;
    ui.hintOverride = null;
    document.body.classList.remove("is-title");
    $("#screen-title").hidden = true;
    $("#screen-game").hidden = false;
    window.scrollTo(0, 0);
    renderAll();
    if (openPending) {
      if (S.over) {
        clearSave();
        showEnd();
      } else if (S.pendingEvent) {
        showEvent();
      }
    }
  }
  function confirmDraw() {
    if (!ui.pendingNew) return;
    const st = ui.pendingNew;
    ui.pendingNew = null;
    if (!writeSave(st)) { /* 存档失败也允许继续玩 */ }
    enterGame(st, false);
  }

  function showDrawModal(st) {
    const origin = R.getOrigin(st);
    const fireDef = D.fireTools[st.fireToolId];
    const forageDef = D.tools[st.forageToolId];
    const survDef = D.survivalTools[st.survivalToolId];
    const tierBadges = `<span class="tier-badge">体力 ${origin.stamina}</span><span class="tier-badge">武力 ${origin.combat}</span>`;
    const toolCard = (kind, def, extra, delay) => `
      <div class="draw-tool" style="animation-delay:${delay}s">
        <span class="draw-tool-kind">${kind}</span>
        <span class="draw-tool-icon">${icon(def.icon || "star")}</span>
        <strong>${esc(def.name)}</strong>
        <p>${esc(def.desc)}</p>
        <em>${esc(extra)}</em>
      </div>`;
    openModal(`
      <section class="modal draw-modal" role="dialog" aria-modal="true" aria-label="开局抽签">
        <div class="draw-head">
          <p class="eyebrow">命运抽签 · 第 1 天</p>
          <h2>潮水把你冲上了无名岛</h2>
          <p>你只记得自己的名字，还有口袋里剩下的几样东西。先确认火、水和食物，再想明天的事。</p>
        </div>
        <div class="draw-origin">
          <div>
            <span class="draw-label">你的出身</span>
            <h3>${esc(origin.name)}</h3>
            <p class="draw-skill">${esc(origin.skillName)} · ${esc(origin.skill)}</p>
            <p class="draw-flavor">“${esc(origin.flavor)}”</p>
          </div>
          <div class="draw-origin-side">
            <span class="chips" style="margin:0">${tierBadges}</span>
            <span class="tag tag-grade">${esc(origin.skillName)}</span>
          </div>
        </div>
        <div class="draw-tools">
          ${toolCard("生火类", fireDef, fireDef.uses !== null ? `限 ${fireDef.uses} 次` : "无限次使用", 0.24)}
          ${toolCard("觅食类", forageDef, "决定你最初能怎么找吃的", 0.4)}
          ${toolCard("生存保障类", survDef, "额外的开局物资", 0.56)}
        </div>
        <div class="draw-foot">
          <span class="draw-foot-note">${icon("check")} 抽签结果已定，进入荒岛后不可更改。</span>
          <button class="btn btn-primary btn-lg" data-cmd="begin-day1">踏入荒岛 · 开始第 1 天 →</button>
        </div>
      </section>`, { type: "draw", dismissible: false });
  }

  /* =========================================================
     主界面渲染
     ========================================================= */
  function renderAll() {
    if (!S) return;
    renderHeader();
    renderSurvivor();
    renderCamp();
    renderTonight();
    renderLocationTabs();
    renderScene();
    renderActions();
    renderInventory();
    renderFood();
    renderHint();
  }

  function renderHeader() {
    const progress = clampNum((S.day - 1) / (D.meta.sliceDays - 1), 0, 1);
    // 圆环显示当前是第几天（第 1 天就有一小段进度，第 14 天填满）
    const ringProgress = S.over && S.over.type === "win" ? 1 : clampNum(S.day / D.meta.sliceDays, 0.06, 1);
    $("#day-ring").style.setProperty("--p", `${(ringProgress * 360).toFixed(1)}deg`);
    $("#day-ring-number").textContent = S.day;
    $("#day-label").textContent = `第 ${S.day} 天`;
    $("#day-sub").textContent = S.day >= D.meta.sliceDays
      ? "第 14 天 · 撑过去就能等到船"
      : `距切片结束还有 ${D.meta.sliceDays - S.day} 天`;
    $("#day-progress-fill").style.width = `${(S.day / D.meta.sliceDays * 100).toFixed(1)}%`;
    $("#seed-label").textContent = `种子 ${S.seed}`;
  }

  function renderSurvivor() {
    const origin = R.getOrigin(S);
    $("#origin-tag").textContent = origin.skillName;
    $("#origin-name").textContent = origin.name;
    $("#origin-tiers").innerHTML = `<span class="tier-badge">体力 ${origin.stamina}</span><span class="tier-badge">武力 ${origin.combat}</span>`;
    $("#origin-skill").textContent = origin.skill;
    $("#hp-value").textContent = fmtHp();
    $("#hp-fill").style.width = `${clampNum(S.hp / S.maxHp * 100, 0, 100)}%`;
    $("#stress-value").textContent = `${Math.round(S.stress)} / 100`;
    $("#stress-fill").style.width = `${clampNum(S.stress, 0, 100)}%`;
    $("#protein-value").textContent = Math.round(S.protein);
    $("#protein-fill").style.width = `${clampNum(S.protein, 0, 100)}%`;
    $("#fat-value").textContent = Math.round(S.fat);
    $("#fat-fill").style.width = `${clampNum(S.fat, 0, 100)}%`;

    const chips = [];
    if (S.status.injury) chips.push(`<span class="chip chip-bad">${icon("injury")}负伤 · 剩 ${S.status.injury.daysLeft} 天</span>`);
    if (S.status.sickness) chips.push(`<span class="chip chip-bad">${icon("sick")}生病 · 剩 ${S.status.sickness.daysLeft} 天</span>`);
    if (R.isMalnourished(S)) chips.push(`<span class="chip chip-warn">${icon("fat")}营养不良 · 回血减半</span>`);
    if (S.stress >= 90) chips.push(`<span class="chip chip-bad">${icon("stress")}抑郁 · 次日行动点或 −1</span>`);
    else if (S.stress >= 70) chips.push(`<span class="chip chip-warn">${icon("stress")}不安 · 生火/钓鱼/采摘 ×0.9</span>`);
    if (!chips.length) chips.push(`<span class="chip chip-ok">${icon("check")}状态良好</span>`);
    $("#status-chips").innerHTML = chips.join("");
  }

  function setFact(id, textId, on, text, warn) {
    const el = document.getElementById(id);
    el.classList.toggle("is-on", !!on && !warn);
    el.classList.toggle("is-off", !on);
    el.classList.toggle("is-warn", !!warn);
    document.getElementById(textId).textContent = text;
  }

  function renderCamp() {
    const woodForFire = (S.res.wood || 0) > 0;
    $("#camp-fire-state").textContent = S.fire ? (woodForFire ? "火种燃烧中" : "火种缺柴") : "火种未点燃";
    setFact("fact-fire", "fact-fire-text", S.fire, S.fire ? (woodForFire ? "燃烧中" : "缺柴") : "未点燃", S.fire && !woodForFire);
    setFact("fact-shelter", "fact-shelter-text", S.shelter >= 1, S.shelter >= 1 ? "已建" : "未建", false);
    setFact("fact-rack", "fact-rack-text", S.smokeRack, S.smokeRack ? "已建" : "未建", false);
    setFact("fact-trap", "fact-trap-text", S.traps > 0, `${S.traps}/${R.getTrapMax(S)}`, false);
    const tools = toolDisplayList();
    $("#tools-line").innerHTML = tools.map(t => `<span class="tool-chip" title="${esc(t.desc)}">${icon(t.icon)}${esc(t.label)}</span>`).join("");
  }

  function renderTonight() {
    const rows = [];
    const water = S.res.water || 0;
    rows.push(water > 0
      ? `<li class="is-good">${icon("water")}<span><b>饮水</b>：库存 ${water} 份，今晚会消耗 1 份。</span></li>`
      : `<li class="is-bad">${icon("water")}<span><b>缺水</b>：没有淡水，入夜会损失 30 点体力。</span></li>`);
    const totalFood = foodCount();
    rows.push(totalFood > 0
      ? `<li class="is-good">${icon("fruit")}<span><b>食物</b>：${totalFood} 份可食，入夜前记得吃晚餐。</span></li>`
      : `<li class="is-bad">${icon("meat")}<span><b>缺粮</b>：没有可吃的食物，入夜会损失 20 点体力。</span></li>`);
    if (S.fire) {
      if (woodForFireCheck()) {
        rows.push(`<li class="is-good">${icon("fire")}<span><b>火种</b>：正在燃烧，今晚续燃需要 1 木材。</span></li>`);
      } else {
        rows.push(`<li class="is-warn">${icon("wood")}<span><b>火种</b>：没有木材续燃，今晚会熄灭。</span></li>`);
      }
    } else {
      rows.push(`<li class="is-neutral">${icon("fire")}<span><b>火种</b>：未点燃，不能煮水、烤熟生食或享受篝火安神。</span></li>`);
    }
    if (S.ap <= 0) rows.push(`<li class="is-warn">${icon("sleep")}<span><b>行动点</b>：已经用尽，点击「结束今日」安排晚餐。</span></li>`);
    $("#tonight-list").innerHTML = rows.join("");
  }
  function woodForFireCheck() { return (S.res.wood || 0) > 0; }

  function renderLocationTabs() {
    $("#location-tabs").innerHTML = D.locations.map(loc => `
      <button class="loc-tab ${loc.id === S.location ? "is-active" : ""}" data-cmd="switch-location" data-arg="${loc.id}"
        role="tab" aria-selected="${loc.id === S.location}" title="${esc(loc.desc)}">
        <span class="loc-thumb"><img src="${loc.scene}" alt=""></span>
        <span class="loc-name"><b>${esc(loc.name)}</b><small>${esc(loc.subtitle)}</small></span>
      </button>`).join("");
  }

  function toggleObj(id, visible) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("is-visible", !!visible);
  }

  function renderScene() {
    const loc = getLocation();
    const scene = $("#scene");
    const bg = $("#scene-bg");
    if (bg.getAttribute("src") !== loc.scene) bg.setAttribute("src", loc.scene);
    bg.alt = `${loc.name} · ${loc.subtitle}`;
    scene.dataset.location = loc.id;
    scene.dataset.fire = S.fire ? "on" : "off";
    scene.classList.toggle("is-dusk", S.ap <= 0 && !S.over);
    $("#location-subtitle").textContent = loc.subtitle;
    $("#location-name").textContent = loc.name;

    toggleObj("obj-shelter", S.shelter >= 1);
    toggleObj("obj-smoke-rack", S.smokeRack);
    toggleObj("obj-trap", S.traps > 0);
    toggleObj("obj-survivor", true);
    toggleObj("obj-fire", S.fire);

    const badges = [];
    if (S.fire) {
      badges.push(`<span class="scene-badge ${(S.res.wood || 0) <= 0 ? "is-warn" : ""}">${icon("fire")}${(S.res.wood || 0) <= 0 ? "火种 · 缺柴" : "火种燃烧中"}</span>`);
    } else {
      badges.push(`<span class="scene-badge is-off">${icon("fire")}火种未点燃</span>`);
    }
    if (S.status.injury) badges.push(`<span class="scene-badge is-warn">${icon("injury")}负伤 ${S.status.injury.daysLeft} 天</span>`);
    if (S.status.sickness) badges.push(`<span class="scene-badge is-warn">${icon("sick")}生病 ${S.status.sickness.daysLeft} 天</span>`);
    $("#scene-badges").innerHTML = badges.slice(0, 3).join("");
  }

  function renderActions() {
    const loc = getLocation();
    const tray = $("#action-tray");
    ui.hintOverride = null;
    tray.style.gridTemplateColumns = `repeat(${Math.max(1, loc.actions.length)}, minmax(0, 1fr))`;
    tray.innerHTML = loc.actions.map(id => {
      const def = D.actions[id];
      const info = R.getActionInfo(S, id);
      const disabled = !info.enabled || !!S.over;
      return `
        <button class="action-card ${disabled ? "is-disabled" : ""}" data-cmd="action" data-arg="${id}"
          data-hover="${esc(def.name + "：" + def.desc)}" title="${esc(def.desc)}" ${disabled ? "disabled" : ""}>
          <span class="ap-badge">1 AP</span>
          <span class="action-icon"><img src="${ICONS}${def.icon}.svg" alt=""></span>
          <span class="action-name">${esc(def.name)}</span>
          <span class="action-meta">${esc(disabled ? info.reason : info.meta)}</span>
        </button>`;
    }).join("");
    const endBtn = $("#btn-end-day");
    endBtn.disabled = !!S.over;
    endBtn.classList.toggle("is-pulse", S.ap <= 0 && !S.over);
    $("#end-day-label").textContent = S.ap <= 0 && !S.over ? "结束今日 · 安排晚餐" : "结束今日";
  }

  function renderInventory() {
    const prev = ui.prevRes;
    $("#res-grid").innerHTML = D.resourceOrder.map(key => {
      const def = D.resources[key];
      const count = S.res[key] || 0;
      const changed = prev && prev[key] !== undefined && prev[key] !== count;
      return `
        <div class="res-cell ${count <= 0 ? "is-zero" : ""} ${changed ? "bump" : ""}" title="${esc(def.name)} ×${count}">
          <img src="${ICONS}${def.icon}.svg" alt="">
          <span class="res-count">${count}</span>
          <span class="res-name">${esc(def.name)}</span>
        </div>`;
    }).join("");
    ui.prevRes = Object.assign({}, S.res);
  }

  function renderFood() {
    const list = $("#food-list");
    const stacks = S.foods
      .filter(f => f.count > 0 && R.foodDaysLeft(S, f) >= 1)
      .slice()
      .sort((a, b) => R.foodDaysLeft(S, a) - R.foodDaysLeft(S, b) || a.id - b.id);
    if (!stacks.length) {
      list.innerHTML = `<div class="empty-note"><img src="${ICONS}meat.svg" alt="">背包里没有食物。<br>去丛林采摘，或想办法弄点肉回来。</div>`;
      return;
    }
    list.innerHTML = stacks.map(f => {
      const daysLeft = R.foodDaysLeft(S, f);
      const name = R.foodName(f);
      const sub = foodEffectsText(f) + (f.preserve === "raw" && (f.kind === "meat" || f.kind === "fish") && S.fire ? " · 可烤熟" : "");
      return `
        <div class="food-item ${daysLeft <= 1 ? "is-soon" : ""}" title="${esc(name)}：还剩 ${daysLeft} 天可食">
          <span class="food-icon"><img src="${ICONS}${foodIconFor(f.kind)}.svg" alt=""></span>
          <div class="food-info">
            <div class="food-title">${esc(name)}${foodStateTag(f)}${foodGradeTag(f)}</div>
            <div class="food-sub">${esc(sub)}</div>
          </div>
          <span class="food-count">×${f.count}</span>
          <span class="food-days">剩 ${daysLeft} 天</span>
        </div>`;
    }).join("");
  }

  function defaultHint() {
    if (!S) return "";
    if (S.over) return "这局求生已经结束。";
    if (S.ap <= 0) return "行动点已经用尽：点击「结束今日」，选择晚餐后入夜。";
    const warnings = R.getTonightWarnings(S);
    if (warnings.length) {
      if (S.res.water <= 0) {
        return S.fire
          ? "今晚没有淡水：去营地煮水（1 行动点），否则入夜 −30 体力。"
          : "今晚没有淡水：先生火，再煮水，否则入夜 −30 体力。";
      }
      return warnings[0] + "。";
    }
    if (!S.fire) return "火种已熄灭：生火后才能煮水、烤熟生食，并获得篝火安神。";
    if (S.day === 1 && S.stats.actions === 0) return "新的一天：按地点切换安排行动。先保证火、水和晚餐，再考虑建造。";
    return "每晚消耗 1 淡水、1 份食物，火种续燃需要 1 木材。行动点用完后就安排晚餐入夜。";
  }

  function renderHint() {
    const el = $("#hint-text");
    if (!el) return;
    el.textContent = ui.hintOverride || defaultHint();
  }

  /* =========================================================
     行动执行
     ========================================================= */
  function commitGame() {
    if (!S) return;
    persistCurrent();
    renderAll();
  }

  function handleOutcome(res) {
    if (!res) return;
    if (!res.ok) {
      showToast(res.text || res.title || "无法行动。", "bad");
      return;
    }
    commitGame();
    if (S.over) {
      hideOutcome();
      showEnd();
    } else {
      showOutcome(res);
    }
  }

  function onAction(id) {
    if (!S || S.over) return;
    const info = R.getActionInfo(S, id);
    if (!info.enabled) return;
    hideOutcome();
    if (id === "lightFire") { showFireModal(); return; }
    if (id === "craft") { showCraftModal(); return; }
    if (id === "hunt") { showHuntModal(); return; }
    if (id === "treat") { showTreatModal(); return; }
    handleOutcome(R.doAction(S, id));
  }

  function switchLocation(id) {
    if (!S || S.over || S.location === id) return;
    if (!D.locations.some(l => l.id === id)) return;
    S.location = id;
    writeSave(S);
    hideOutcome();
    renderAll();
    const bg = $("#scene-bg");
    bg.classList.add("is-swapping");
    requestAnimationFrame(() => requestAnimationFrame(() => bg.classList.remove("is-swapping")));
  }

  function onFireMethod(method) {
    const res = R.doAction(S, "lightFire", { method });
    closeModal();
    hideOutcome();
    if (!res.ok) { showToast(res.text, "bad"); return; }
    handleOutcome(res);
  }
  function onRecipe(recipeId) {
    const res = R.doAction(S, "craft", { recipeId });
    closeModal();
    hideOutcome();
    if (!res.ok) { showToast(res.text, "bad"); return; }
    handleOutcome(res);
  }
  function onHuntTarget(beastId) {
    const res = R.doAction(S, "hunt", { beastId });
    closeModal();
    hideOutcome();
    if (!res.ok) { showToast(res.text, "bad"); return; }
    handleOutcome(res);
  }
  function onTreatMethod(method) {
    const res = R.doAction(S, "treat", { method });
    closeModal();
    hideOutcome();
    if (!res.ok) { showToast(res.text, "bad"); return; }
    handleOutcome(res);
  }

  /* =========================================================
     生火 / 建造 / 狩猎 / 治疗 弹层
     ========================================================= */
  function showFireModal() {
    const options = R.getFireOptions(S);
    const cards = options.map(opt => {
      const canUse = opt.usable && S.ap > 0;
      const usesPill = opt.uses !== null && opt.uses !== undefined ? `<span class="uses-pill">剩 ${opt.uses} 次</span>` : "";
      return `
        <div class="option-card ${opt.usable ? "" : "is-disabled"}">
          <span class="option-icon">${icon(opt.icon)}</span>
          <div>
            <div class="option-title">${esc(opt.name)}</div>
            <div class="option-desc">${esc(opt.desc)}${opt.usable ? "" : "（" + esc(opt.reason) + "）"}</div>
          </div>
          <div class="option-side">
            <span class="chance-pill ${opt.chance >= 0.55 ? "" : "bad"}">${opt.chance > 0 ? "成功率 " + pct(opt.chance) : esc(opt.reason)}</span>
            ${usesPill}
            <button class="btn btn-primary btn-small" data-cmd="fire-method" data-arg="${opt.id}" ${canUse ? "" : "disabled"}>生火 · 1 AP</button>
          </div>
        </div>`;
    }).join("");
    openModal(`
      <section class="modal fire-modal" role="dialog" aria-modal="true" aria-label="选择取火方式">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 生火</p>
          <h2>点燃篝火</h2>
          <p class="modal-lead">火可以用来煮水、烤熟生食，也会在夜里给你一点安慰。生火消耗 1 行动点；失败同样消耗行动点和工具次数。</p>
        </header>
        <div class="modal-body"><div class="option-list">${cards}</div></div>
        <footer class="modal-foot">
          <span class="foot-note">火种点燃后，每晚入夜会消耗 1 份木材续燃。</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">先不生火</button>
        </footer>
      </section>`, { type: "fire", dismissible: true });
  }

  function showCraftModal() {
    const rows = R.getRecipes(S);
    const groups = ["营地", "工具"];
    const containers = groups.map(group => {
      const list = rows.filter(r => r.group === group);
      if (!list.length) return "";
      return `<div class="craft-group-title">${esc(group)}</div>
        <div class="recipe-list">${list.map(row => {
          const costs = row.costItems.map(c => `<span class="cost-chip ${c.ok ? "" : "lack"}">${icon(c.icon)}${esc(c.name)} ${c.have}/${c.need}</span>`).join("");
          const chance = row.skill
            ? `<span class="chance-pill">${esc(row.skillName)} ${pct(row.chance)}</span>`
            : `<span class="chance-pill no-check">无需判定</span>`;
          const canDo = row.available && S.ap > 0;
          return `
            <div class="recipe-card ${row.available ? "" : "is-disabled"}">
              <span class="recipe-icon">${icon(row.icon)}</span>
              <div class="recipe-main">
                <h4>${esc(row.name)}</h4>
                <p class="recipe-effect">${esc(row.effect)}</p>
                <div class="cost-row">${costs}</div>
              </div>
              <div class="recipe-side">
                ${chance}
                ${row.reason ? `<span class="recipe-reason">${esc(row.reason)}</span>` : ""}
                <button class="btn btn-primary btn-small" data-cmd="recipe" data-arg="${row.id}" ${canDo ? "" : "disabled"}>${row.group === "营地" ? "建造" : "制作"} · 1 AP</button>
              </div>
            </div>`;
        }).join("")}</div>`;
    }).join("");
    openModal(`
      <section class="modal craft-modal" role="dialog" aria-modal="true" aria-label="建造与制作">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 建造与制作</p>
          <h2>把材料变成工具</h2>
          <p class="modal-lead">判定失败只会消耗 1 行动点，材料不会损失。居所、熏肉架和陷阱属于营地建筑；石斧、石矛、石刀和鱼竿属于随身工具。</p>
        </header>
        <div class="modal-body">${containers}</div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${S.ap} / ${D.meta.apPerDay}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">收起</button>
        </footer>
      </section>`, { type: "craft", dismissible: true });
  }

  function showHuntModal() {
    const origin = R.getOrigin(S);
    const offers = R.getHuntOffers(S);
    const weaponBonus = R.getWeaponBonus(S);
    const gate = D.meta.huntGate;
    const weaponText = weaponBonus > 0 ? `武器加成 +${Math.round(weaponBonus * 100)}%` : "没有武器";
    const cards = offers.map(beast => {
      const chance = R.getHuntChance(S, beast);
      const allowed = chance >= gate - 1e-9;
      const canHunt = allowed && S.ap > 0 && !S.over;
      const recoil = D.threatDamage[beast.threat];
      return `
        <div class="beast-card ${allowed ? "" : "is-locked"}">
          <span class="beast-icon">${icon(beast.icon)}</span>
          <h3>${esc(beast.name)}</h3>
          <div class="beast-tags">
            <span class="tag tag-grade">威胁 ${esc(beast.threat)}</span>
            <span class="tag">肉 ${esc(beast.meatGrade)} 级 ×${beast.meatQty}</span>
            <span class="tag">皮 ×${beast.hideQty}</span>
          </div>
          <p class="beast-desc">${esc(beast.desc)}</p>
          <div class="beast-loot">基础反伤 <b>${recoil}</b> 点，实际按弓箭与出身减免<br>剥皮 ${R.hasTool(S, "knife") ? "必定成功" : "70% 成功"}</div>
          <div class="beast-chance ${allowed ? "is-ok" : "is-bad"}">狩猎胜率 ${pct(chance)}${allowed ? "" : " · 不足 55%"}</div>
          <button class="btn btn-primary btn-small" data-cmd="hunt-target" data-arg="${beast.id}" ${canHunt ? "" : "disabled"}>${allowed ? "狩猎 · 1 AP" : "胜率不足"}</button>
        </div>`;
    }).join("");
    openModal(`
      <section class="modal hunt-modal" role="dialog" aria-modal="true" aria-label="选择猎物">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">丛林 · 狩猎</p>
          <h2>今天遇见了谁？</h2>
          <p class="modal-lead">狩猎必定消耗 1 行动点。胜率不足 55% 的猎物无法出手；失败会按威胁档反伤并负伤 3 天，期间无法再次狩猎。</p>
        </header>
        <div class="modal-body">
          <div class="hunt-meta">
            <span class="tag tag-grade">${esc(weaponText)}</span>
            <span class="tag tag-grade">肉类识别：${pct(S.abilities.meat * 0.5)} 额外分肉</span>
            ${origin.meatBonus ? `<span class="tag tag-grade">屠夫：获肉 +${origin.meatBonus}</span>` : ""}
            ${origin.recoilMult ? `<span class="tag tag-grade">屠夫：反伤 ×${origin.recoilMult}</span>` : ""}
            ${R.hasTool(S, "bow") ? `<span class="tag tag-grade">弓箭：反伤 ×0.75</span>` : ""}
          </div>
          <div class="hunt-grid">${cards}</div>
          <p class="hunt-foot-note">${icon("warning")} 狩猎成功获得的生肉只能保存 2 天；有火时可以烤熟再吃，有熏肉架时可以熏制保存 6 天。</p>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${S.ap} / ${D.meta.apPerDay}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">转身离开</button>
        </footer>
      </section>`, { type: "hunt", dismissible: true });
  }

  function showTreatModal() {
    const opts = R.getTreatOptions(S);
    if (!opts.length) return;
    const group = (target, label) => {
      const list = opts.filter(o => o.target === target);
      if (!list.length) return "";
      const cards = list.map(o => {
        const canDo = o.available && S.ap > 0;
        return `
          <div class="option-card ${o.available ? "" : "is-disabled"}">
            <span class="option-icon">${icon(o.icon)}</span>
            <div>
              <div class="option-title">${esc(o.name)}</div>
              <div class="option-desc">${esc(o.desc)}${o.available ? "" : "（" + esc(o.reason) + "）"}</div>
            </div>
            <div class="option-side">
              <span class="chance-pill ${o.chance >= 0.55 ? "" : "bad"}">${o.chance >= 1 ? "必定成功" : "成功率 " + pct(o.chance)}</span>
              <button class="btn btn-primary btn-small" data-cmd="treat-method" data-arg="${o.method}" ${canDo ? "" : "disabled"}>治疗 · 1 AP</button>
            </div>
          </div>`;
      }).join("");
      return `<div class="treat-group"><h4>${esc(label)}</h4><div class="option-list">${cards}</div></div>`;
    };
    const html = group("injury", "处理负伤") + group("sickness", "处理疾病");
    openModal(`
      <section class="modal treat-modal" role="dialog" aria-modal="true" aria-label="治疗">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 治疗</p>
          <h2>处理伤势与疾病</h2>
          <p class="modal-lead">治疗消耗 1 行动点。煎服草药失败时只损失 1 份草药并保留疾病，可以再次尝试。</p>
        </header>
        <div class="modal-body">${html}</div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${S.ap} / ${D.meta.apPerDay}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">再等等</button>
        </footer>
      </section>`, { type: "treat", dismissible: true });
  }

  /* =========================================================
     晚餐与夜晚
     ========================================================= */
  function mealEffectsHtml(p) {
    const parts = [];
    parts.push(`<span class="${p.healHalved ? "neg" : ""}">体力 +${p.heal}${p.healHalved ? "（减半）" : ""}</span>`);
    parts.push(`<span>蛋白质 +${p.protein}</span>`);
    parts.push(`<span>脂肪 +${p.fat}</span>`);
    if (p.stress) parts.push(`<span>压力 ${p.stress}</span>`);
    return parts.join("");
  }
  function mealCardHtml(p) {
    const tags = [];
    tags.push(`<span class="tag tag-cooked">${esc(p.methodLabel)}</span>`);
    if (p.kind !== "fruit") tags.push(`<span class="tag tag-grade">${esc(p.grade)} 级</span>`);
    if (p.daysLeft <= 1) tags.push(`<span class="tag tag-raw">今天必须吃掉</span>`);
    let note = "";
    if (p.rawRisk > 0) note = `<div class="meal-note risk">生食：有 20% 概率生病（无火烤熟）。</div>`;
    else if (p.methodLabel === "篝火烤熟") note = `<div class="meal-note">篝火会把它烤熟，没有生食风险。</div>`;
    else if (p.methodLabel === "熏制即食") note = `<div class="meal-note">烟熏过的食物可以直接吃。</div>`;
    if (p.healHalved && !note) note = `<div class="meal-note">营养不良：回血减半已计入。</div>`;
    return `
      <button class="meal-card" data-cmd="eat-meal" data-arg="${p.id}">
        <span class="meal-icon">${icon(p.icon)}</span>
        <span>
          <span class="meal-title">${esc(p.name)}<small style="font-weight:600;color:#8a7660">×${p.count}</small></span>
          <span class="meal-tags" style="display:flex">${tags.join("")}</span>
          <span class="meal-effects" style="display:flex">${mealEffectsHtml(p)}</span>
          ${note}
          <span class="meal-go">${icon("sleep")}吃这个，然后入夜</span>
        </span>
      </button>`;
  }

  function openMealModal() {
    if (!S || S.over) return;
    hideOutcome();
    const options = R.getMealOptions(S);
    const callouts = [];
    if (S.ap > 0) callouts.push(`<div class="callout is-warn">${icon("warning")}<span>还剩 ${S.ap} 行动点。吃完这顿饭就会入夜，今天不能再行动了。</span></div>`);
    if (!S.fire) callouts.push(`<div class="callout">${icon("fire")}<span>火种未点燃：生肉和生鱼只能生吃（20% 概率生病）。</span></div>`);
    if (R.isMalnourished(S)) callouts.push(`<div class="callout is-warn">${icon("fat")}<span>营养不良：今晚进食的回血效果减半（已计入下方数值）。</span></div>`);
    const grid = options.length
      ? `<div class="meal-grid">${options.map(mealCardHtml).join("")}</div>`
      : `<div class="empty-note"><img src="${ICONS}meat.svg" alt="">背包里没有可以吃的东西。<br>今晚只能饿着肚子入睡了。</div>`;
    openModal(`
      <section class="modal meal-modal" role="dialog" aria-modal="true" aria-label="选择今日晚餐">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">第 ${S.day} 天 · 篝火晚餐</p>
          <h2>今晚吃点什么？</h2>
          <p class="modal-lead">每天吃一顿。吃掉一份食物后就会进入夜晚结算：火种续燃、饮水、疾病、夜袭、陷阱、腐坏与营养消耗都会在夜里发生。</p>
        </header>
        <div class="modal-body">
          ${callouts.join("")}
          ${grid}
        </div>
        <footer class="modal-foot">
          <span class="foot-note">${options.length ? "空着肚子入夜会损失 20 点体力。" : "没有食物时，空着肚子入夜会损失 20 点体力。"}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">返回安排行动</button>
          <button class="btn btn-secondary btn-small" data-cmd="skip-meal">饿着入睡</button>
        </footer>
      </section>`, { type: "meal", dismissible: true });
  }

  function finishDayFlow(foodId) {
    if (!S || S.over) return;
    const res = R.finishDay(S, foodId === null || foodId === undefined ? null : Number(foodId));
    if (!res.ok) { showToast(res.message || "无法结束今天。", "bad"); return; }
    closeModal();
    hideOutcome();
    ui.night = { steps: res.steps, endedDay: res.endedDay };
    persistCurrent();
    renderAll();
    showSettlementModal();
  }

  function showSettlementModal() {
    const night = ui.night;
    if (!night) return;
    const over = S.over;
    const stepsHtml = night.steps.map((step, i) => `
      <div class="night-step ${esc(step.tone || "neutral")}" style="animation-delay:${Math.min(i * 35, 350)}ms">
        <span class="step-icon">${icon(step.icon)}</span>
        <div>
          <strong>${esc(step.title)}</strong>
          <p>${esc(step.text)}</p>
          ${step.lines && step.lines.length ? `<div class="step-lines">${step.lines.map(l => `<span>${esc(l)}</span>`).join("")}</div>` : ""}
        </div>
      </div>`).join("");
    let headTitle = `第 ${night.endedDay} 天入夜`;
    let headLead = "火、食物和水，都在夜里有了结果。";
    let summary = "";
    let buttonLabel = `迎接第 ${S.day} 天`;
    if (over && over.type === "dead") {
      headTitle = "夜色没能熬过去";
      headLead = `第 ${night.endedDay} 天的夜晚，你没能等到黎明。`;
      buttonLabel = "查看结算";
    } else if (over && over.type === "win") {
      headTitle = `你撑过了第 ${D.meta.sliceDays} 天`;
      headLead = "晨光穿过海雾，海平线上出现了一艘船的影子。";
      buttonLabel = "查看结局";
    }
    if (over && over.type === "dead") {
      summary = `<span>死因：${esc(over.cause)}</span><span>止步第 ${over.day} 天</span>`;
    } else if (over && over.type === "win") {
      summary = `<span>存活 ${D.meta.sliceDays} 天</span><span>垂直切片通关</span>`;
    } else {
      summary = `<span>第 ${S.day} 天 · 行动点 ${S.ap}/${D.meta.apPerDay}</span><span>体力 ${fmtHp()}</span><span>${foodCount()} 份食物</span>`;
    }
    openModal(`
      <section class="modal settlement-modal" role="dialog" aria-modal="true" aria-label="夜晚结算">
        <header class="modal-head">
          <p class="eyebrow">第 ${night.endedDay} 天 · 夜晚结算</p>
          <h2>${esc(headTitle)}</h2>
          <p class="modal-lead">${esc(headLead)}</p>
        </header>
        <div class="modal-body">
          <div class="night-steps">${stepsHtml}</div>
          <div class="night-summary">${summary}</div>
        </div>
        <footer class="modal-foot">
          ${!over ? `<span class="foot-note">${icon("check")} 进度已自动保存</span>` : ""}
          <button class="btn btn-primary" data-cmd="confirm-night">${esc(buttonLabel)} →</button>
        </footer>
      </section>`, { type: "settlement", dismissible: false });
  }

  function confirmNight() {
    if (!ui.night) return;
    const over = S.over;
    ui.night = null;
    closeModal();
    if (over) {
      hideOutcome();
      showEnd();
    } else if (S.pendingEvent) {
      showEvent();
    } else {
      hideOutcome();
      renderAll();
    }
  }

  /* =========================================================
     事件
     ========================================================= */
  function showEvent() {
    const ev = R.getPendingEvent(S);
    if (!ev) return;
    const choices = ev.choices.map(c => {
      const em = c.chance ? `${Math.round(c.chance * 100)}% 成功` : "无风险";
      const detail = c.tone === "risky" ? `<span class="choice-risk">${c.risk}</span>` : `<span class="choice-preview">${esc(c.preview || c.risk)}</span>`;
      return `
        <button class="event-choice ${esc(c.tone || "safe")}" data-cmd="event-choice" data-arg="${esc(c.id)}">
          <span class="choice-head"><strong>${esc(c.title)}</strong><em>${esc(em)}</em></span>
          <p>${esc(c.desc)}</p>
          ${detail}
        </button>`;
    }).join("");
    openModal(`
      <section class="modal event-modal" role="dialog" aria-modal="true" aria-label="${esc(ev.title)}">
        <div class="event-hero">
          <img src="${ev.image}" alt="${esc(ev.title)}">
          <div class="event-hero-shade"></div>
          <div class="event-hero-copy">
            <p class="eyebrow">${esc(ev.kicker)}</p>
            <h2>${esc(ev.title)}</h2>
          </div>
        </div>
        <div class="modal-body">
          <p class="event-text">${esc(ev.text)}</p>
          <div class="event-choices">${choices}</div>
        </div>
      </section>`, { type: "event", dismissible: false });
  }

  function onEventChoice(choiceId) {
    if (!S || !S.pendingEvent) return;
    const res = R.resolveEvent(S, choiceId);
    if (!res.ok) { showToast(res.text, "bad"); return; }
    closeModal();
    hideOutcome();
    if (S.over) {
      clearSave();
      renderAll();
      showEnd();
    } else {
      writeSave(S);
      renderAll();
      showOutcome(res);
    }
  }

  /* =========================================================
     日志、说明、结局
     ========================================================= */
  function showJournal() {
    if (!S) return;
    const items = S.journal.slice().reverse();
    const list = items.length
      ? items.map(j => `<div class="journal-item kind-${esc(j.kind || "info")}"><span class="journal-day">第 ${j.day} 天</span><span class="journal-text">${esc(j.text)}</span></div>`).join("")
      : `<div class="empty-note">还没有日志。</div>`;
    openModal(`
      <section class="modal journal-modal" role="dialog" aria-modal="true" aria-label="营地日志">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">求生记录</p>
          <h2>营地日志</h2>
          <p class="modal-lead">每天的行动、发现和夜晚结算都会被记在这里。最早的在最下面。</p>
        </header>
        <div class="modal-body"><div class="journal-list">${list}</div></div>
        <footer class="modal-foot"><button class="btn btn-ghost btn-small" data-cmd="close-modal">合上日志</button></footer>
      </section>`, { type: "journal", dismissible: true });
  }

  function helpHtml() {
    return `
      <section class="modal help-modal" role="dialog" aria-modal="true" aria-label="玩法说明">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">生存手册</p>
          <h2>荒岛求生 365 天 · 玩法说明</h2>
          <p class="modal-lead">这是一个 2D 纸艺风的轻量荒岛生存经营游戏。垂直切片中，你需要在春季的 14 天里活下来。</p>
        </header>
        <div class="modal-body">
          <div class="help-grid">
            <div class="help-card">
              <h4>${icon("ap")}每天 3 行动点</h4>
              <p>每天有 3 点行动点（AP）。每个行动消耗 1 AP，用完后点击「结束今日」安排晚餐并入夜。行动点用不完也可以提前结束。</p>
            </div>
            <div class="help-card">
              <h4>${icon("map")}三个地点</h4>
              <p>${D.locations.map(l => `<b>${esc(l.name)}</b>：${esc(l.desc)}`).join("<br>")}</p>
            </div>
            <div class="help-card">
              <h4>${icon("fire")}火与熟食</h4>
              <p>生火后可以煮水。火种每晚续燃消耗 1 木材；木材不足，火种会在夜里熄灭。有火时，生肉和生鱼会在晚餐时自动烤熟，不会触发生食风险；无火时生食有 20% 概率生病。熏肉架可以制作烟熏食物，保存更久。</p>
            </div>
            <div class="help-card">
              <h4>${icon("water")}每晚的消耗</h4>
              <p>入夜消耗 1 淡水与 1 份晚餐。缺水 −30 体力；没有晚餐 −20 体力。生食 2 天内可吃，野果 4 天，烟熏食物 6 天（获得当天算第 1 天）。</p>
            </div>
            <div class="help-card">
              <h4>${icon("paw")}狩猎与负伤</h4>
              <p>狩猎需要武器。胜率 = 50% + 武力档与威胁档之差 + 武器加成，上限 95%；胜率不足 55% 不能出手。失败会按威胁档反伤（10/18/30）并负伤 3 天，负伤期间无法狩猎。力量之外，也可以靠陷阱慢慢获得肉和皮。</p>
            </div>
            <div class="help-card">
              <h4>${icon("heart")}身体与精神</h4>
              <p>蛋白质、脂肪每天消耗（−8/−6），脂肪低于 20 会营养不良：进食回血减半、春季生病概率 +2%。压力 ≥70 时生火/钓鱼/采摘 ×0.9；≥90 时若入夜恢复后仍不低于 90，第二天行动点 −1。休整、营地有火和 S 级肉都能缓解压力。</p>
            </div>
            <div class="help-card">
              <h4>${icon("sick")}疾病与治疗</h4>
              <p>生病每晚 −10 体力并持续 4 天；春季每天有 3% 概率染病。抗生素可以立即治愈；草药 ×2 可以治病（医生必定成功，其他人需要草木识别判定，失败只消耗 1 份草药）。负伤可用绷带或 1 份草药治疗，治疗消耗 1 AP。</p>
            </div>
            <div class="help-card">
              <h4>${icon("shelter")}建造与判定</h4>
              <p>建筑和工具制作消耗 1 AP 并需要对应能力判定；失败不损失材料。居所让夜袭伤害从 28 降到 18，并每夜恢复 2 体力；小帐篷每夜恢复 5 体力，皮毯每夜恢复 2 体力，三者可叠加。</p>
            </div>
            <div class="help-card">
              <h4>${icon("warning")}夜袭与意外</h4>
              <p>每晚有 4% 概率发生野兽夜袭，夜袭判定采用武力、武器和防野兽能力；火种、居所与陷阱会改变夜晚的结果。第 4 天早晨，你会遇到一处需要作出选择的旧木船残骸。</p>
            </div>
            <div class="help-card">
              <h4>${icon("check")}存档与种子</h4>
              <p>每次行动与夜晚结算后都会自动保存；关闭页面后，下次可以从标题页「继续求生」。右上角显示本局种子，同一版本下可复现同一局。这是垂直切片，完整版的四季、365 天、周度大事件等会在后续加入。</p>
            </div>
          </div>
          <div class="help-note">${icon("star")} <b>建议节奏</b>：先保证今晚有火、有水、有饭吃，再考虑扩大储备。不要空着肚子入夜，也不要把所有行动点都花在砍柴上。</div>
        </div>
        <footer class="modal-foot"><button class="btn btn-secondary btn-small" data-cmd="close-modal">知道了</button></footer>
      </section>`;
  }
  function showHelp() {
    openModal(helpHtml(), { type: "help", dismissible: true });
  }

  function showEnd() {
    if (!S || !S.over) return;
    const over = S.over;
    const origin = R.getOrigin(S);
    const win = over.type === "win";
    const stats = [
      { value: win ? D.meta.sliceDays : over.day, label: "存活天数" },
      { value: S.stats.meals, label: "吃过的饭" },
      { value: S.stats.huntsWon, label: "成功狩猎" },
      { value: S.stats.builds + S.stats.toolsCrafted, label: "建造与制作" }
    ];
    const statsHtml = stats.map(s => `<div class="end-stat"><b>${s.value}</b><span>${s.label}</span></div>`).join("");
    const extra = toolDisplayList().map(t => t.label).join(" · ");
    const summary = win
      ? `第 ${D.meta.sliceDays} 天清晨，海平线上出现了一艘船的影子。你带着营地里的烟火气，等到了离开的机会。<br><b>垂直切片到此结束</b>；完整版会继续到第 365 天，并加入四季、周度大事件与救援线索。`
      : `第 ${over.day} 天，你因<b>${esc(over.cause)}</b>倒下了。荒岛不会记住每一场失败；下一次，你会更早为夜晚做准备。`;
    const heroTitle = win ? "你等到了船影" : "没能撑到最后";
    const kicker = win ? "垂直切片通关" : `求生失败 · 第 ${over.day} 天 · 死因：${over.cause}`;
    const heroImg = win ? "assets/art/scenes/title.svg" : "assets/art/scenes/camp.svg";
    openModal(`
      <section class="modal end-modal ${win ? "is-win" : "is-dead"}" role="dialog" aria-modal="true" aria-label="${win ? "通关结算" : "死亡结算"}">
        <div class="end-hero">
          <img src="${heroImg}" alt="">
          <div class="end-hero-shade"></div>
          <div class="end-hero-copy">
            <p class="eyebrow">${esc(kicker)}</p>
            <h2>${esc(heroTitle)}</h2>
          </div>
        </div>
        <div class="modal-body">
          <div class="end-stats">${statsHtml}</div>
          <p class="end-summary">${summary}</p>
          <p class="end-loadout">出身：${esc(origin.name)} · 生火：${esc(D.fireTools[S.fireToolId].name)} · 觅食：${esc(D.tools[S.forageToolId].name)} · 保障：${esc(D.survivalTools[S.survivalToolId].name)}<br>本局物品：${esc(extra)}</p>
        </div>
        <footer class="modal-foot">
          <button class="btn btn-ghost btn-small" data-cmd="back-title">回到标题</button>
          <button class="btn btn-primary" data-cmd="retry">再试一次</button>
        </footer>
      </section>`, { type: "end", dismissible: false });
  }

  /* =========================================================
     事件委托
     ========================================================= */
  const COMMANDS = {
    "start-new": () => startNewFlow(),
    "continue": () => continueGame(),
    "help": () => showHelp(),
    "journal": () => { if (S) showJournal(); },
    "restart": () => askRestart(),
    "close-modal": () => tryCloseModal(),
    "confirm-yes": () => {
      const fn = ui.confirmAction;
      closeModal();
      if (typeof fn === "function") fn();
    },
    "confirm-no": () => closeModal(),
    "begin-day1": () => confirmDraw(),
    "switch-location": (arg) => switchLocation(arg),
    "action": (arg) => onAction(arg),
    "fire-method": (arg) => onFireMethod(arg),
    "recipe": (arg) => onRecipe(arg),
    "hunt-target": (arg) => onHuntTarget(arg),
    "treat-method": (arg) => onTreatMethod(arg),
    "end-day": () => openMealModal(),
    "eat-meal": (arg) => finishDayFlow(arg),
    "skip-meal": () => finishDayFlow(null),
    "confirm-night": () => confirmNight(),
    "event-choice": (arg) => onEventChoice(arg),
    "dismiss-outcome": () => hideOutcome(),
    "retry": () => { if (ui.modal && ui.modal.type === "end") { closeModal(); beginNew(); } },
    "back-title": () => { closeModal(); showTitle(); }
  };

  function onClick(e) {
    const el = e.target.closest("[data-cmd]");
    if (!el) return;
    const cmd = el.dataset.cmd;
    if (cmd === "backdrop-close") {
      if (e.target === el) tryCloseModal();
      return;
    }
    const fn = COMMANDS[cmd];
    if (!fn) return;
    e.preventDefault();
    fn(el.dataset.arg, el);
  }

  function bindActionHover() {
    const tray = $("#action-tray");
    const setOverride = (text) => { ui.hintOverride = text; renderHint(); };
    tray.addEventListener("pointerover", e => {
      const card = e.target.closest(".action-card");
      if (card && !card.disabled) setOverride(card.dataset.hover || null);
    });
    tray.addEventListener("pointerout", e => {
      const card = e.target.closest(".action-card");
      if (card && !card.contains(e.relatedTarget)) setOverride(null);
    });
    tray.addEventListener("focusin", e => {
      const card = e.target.closest(".action-card");
      if (card && !card.disabled) setOverride(card.dataset.hover || null);
    });
    tray.addEventListener("focusout", e => {
      const card = e.target.closest(".action-card");
      if (card && !card.contains(e.relatedTarget)) setOverride(null);
    });
  }

  function init() {
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && ui.modal && ui.modal.dismissible) closeModal();
    });
    bindActionHover();
    showTitle();

    // 给自动化测试与调试使用的最小只读接口；正常玩法不需要访问。
    window.__islandSlice = {
      version: D.meta.version,
      getState: () => S,
      getUi: () => ({ modal: ui.modal ? { type: ui.modal.type, dismissible: ui.modal.dismissible } : null, pendingNew: !!ui.pendingNew, night: !!ui.night }),
      getData: () => D,
      getRules: () => R,
      beginWithSeed: (seed) => {
        if (ui.modal) closeModal(true);
        const st = R.createNewGame(seed);
        ui.pendingNew = st;
        showDrawModal(st);
      }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
