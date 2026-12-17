/* =========================================================
   《荒岛求生 365 天》垂直切片 · 界面与交互
   规则全部在 rules.js；这里只负责展示、弹层与存档。
   ========================================================= */
(function () {
  "use strict";

  const D = window.GAME_DATA;
  const R = window.IslandRules;
  const ICONS = "assets/art/icons/";
  const DEFAULT_SURVIVOR_SRC = "assets/art/objects/survivor.webp";
  const CUSTOM_SURVIVOR_KEY = D.meta.customSurvivorKey || "island365_custom_survivor_v1";
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const icon = (name, cls) => `<img class="ico ${cls || ""}" src="${ICONS}${name}.svg" alt="">`;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  // 事件文本里的 <br> 只作为换行标记，不当作 HTML 注入；同时兼容数据里的 \n。
  function multiline(value) {
    return esc(String(value == null ? "" : value).replace(/<br\s*\/?>/gi, "\n")).replace(/\n/g, "<br>");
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
    hintOverride: null,
    raid: null,
    stageReport: null,
    bagScroll: 0,
    craftTab: "营地",
    craftSearch: "",
    craftGatherCollapsed: false,
    engTab: "科技",
    engSearch: "",
    clueFilter: "all",
    nativeNpc: null,
    roulette: null
  };

  /* =========================================================
     存档
     ========================================================= */
  function readSave() {
    try {
      const raw = localStorage.getItem(D.meta.saveKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.over) return null;
      return R.migrateSave(parsed);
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
    const locations = R.getAvailableLocations(S);
    return locations.find(l => l.id === S.location) || locations[0] || D.locations[0];
  }
  function fmtHp() {
    return `${Math.max(0, Math.round(S.hp))} / ${S.maxHp}`;
  }
  function apPoolText() {
    const info = R.getPhaseInfo(S);
    if (info.phase === "automation" && info.stage) return `${S.ap} / ${info.stage.totalAp}`;
    return `${S.ap} / ${R.getDailyAp(S)}`;
  }
  function isAutomation() {
    return !!S && S.phase === "automation" && !!S.stage;
  }
  function toolDisplayList() {
    const out = [];
    if (S.fireToolId && S.fireTools[S.fireToolId]) {
      const def = D.fireTools[S.fireToolId];
      const ft = S.fireTools[S.fireToolId];
      const label = ft.uses !== null && ft.uses !== undefined ? `${def.name} ×${ft.uses}` : def.name;
      out.push({ icon: def.icon, label, desc: def.desc });
    }
    for (const [id, def] of Object.entries(D.tools)) {
      if (R.hasTool(S, id)) out.push({ icon: def.icon, label: def.name, desc: def.desc });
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
    if (stack.kind === "tuber") return `<span class="tag">块茎</span>`;
    if (stack.kind === "seaweed") return `<span class="tag">海藻</span>`;
    if (stack.kind === "shellfish") return `<span class="tag">贝类</span>`;
    if (stack.preserve === "smoked") return `<span class="tag tag-smoked">烟熏</span>`;
    return `<span class="tag tag-raw">生</span>`;
  }
  function foodIconFor(kind) {
    return ["fruit", "tuber", "seaweed", "shellfish", "fish"].includes(kind) ? kind : "meat";
  }
  function foodEffectsText(stack) {
    const values = R.getFoodValues(stack);
    return `蛋白质 +${values.protein} · 脂肪 +${values.fat}${values.stress ? ` · 压力 ${values.stress}` : ""}`;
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

  /* 角色外观：允许玩家用本地图片替换场景中的求生者，只保存在本机浏览器。 */
  function applyCustomSurvivor() {
    const img = $("#obj-survivor");
    if (!img) return;
    let custom = null;
    try { custom = localStorage.getItem(CUSTOM_SURVIVOR_KEY); } catch (err) { custom = null; }
    img.src = custom || DEFAULT_SURVIVOR_SRC;
    const row = $("#survivor-custom-row");
    if (row) row.hidden = !custom;
  }
  function resetCustomSurvivor() {
    try { localStorage.removeItem(CUSTOM_SURVIVOR_KEY); } catch (err) { /* 忽略 */ }
    applyCustomSurvivor();
    showToast("已恢复默认人物形象。", "good");
  }
  function handleSurvivorUpload(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      showToast("请选择图片文件（PNG / JPG / WebP）。", "bad");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => showToast("图片读取失败。", "bad");
    reader.onload = () => {
      const pic = new Image();
      pic.onerror = () => showToast("这张图片无法解码，请换一张试试。", "bad");
      pic.onload = () => {
        const maxHeight = 900;
        const scale = Math.min(1, maxHeight / pic.height);
        const w = Math.max(1, Math.round(pic.width * scale));
        const h = Math.max(1, Math.round(pic.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(pic, 0, 0, w, h);
        let data;
        try { data = canvas.toDataURL("image/webp", 0.88); } catch (err) { data = ""; }
        if (!data || !data.startsWith("data:image/webp")) data = canvas.toDataURL("image/png");
        try {
          localStorage.setItem(CUSTOM_SURVIVOR_KEY, data);
        } catch (err) {
          showToast("图片太大，浏览器无法保存。请换一张更小的图片。", "bad");
          return;
        }
        applyCustomSurvivor();
        showToast("形象已替换并保存在本机，可用左侧「恢复默认」换回。", "good");
      };
      pic.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function bindPortraitUploader() {
    const input = $("#survivor-upload");
    if (input) {
      input.addEventListener("change", () => {
        const file = input.files && input.files[0];
        handleSurvivorUpload(file);
        input.value = "";
      });
    }
    applyCustomSurvivor();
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
    if (!ui.modal && S && !S.over && !S.flags.guideSeen && S.day === 1 && S.stats.actions === 0) {
      showGuideModal();
    }
  }
  function confirmDraw() {
    if (!ui.pendingNew) return;
    const st = ui.pendingNew;
    ui.pendingNew = null;
    if (!writeSave(st)) { /* 存档失败也允许继续玩 */ }
    enterGame(st, false);
  }

  function showGuideModal() {
    if (!S || S.over || S.flags.guideSeen) return;
    const season = R.getSeason(S);
    openModal(`
      <section class="modal guide-modal" role="dialog" aria-modal="true" aria-label="新手引导">
        <header class="modal-head">
          <p class="eyebrow">第一天上岛 · 新手引导</p>
          <h2>先做这三件事，今晚就能站稳脚跟</h2>
          <p class="modal-lead">你落在了<b>${esc(season.label)}</b>。别急着一次做完所有事，先解决火、水和今晚的饭，剩下的行动点再攒木材——每天基础 3 点行动点，居所升到 Lv2/Lv3 后可以提高到 4/5 点。</p>
        </header>
        <div class="modal-body">
          <div class="guide-steps">
            <div class="guide-step">
              <span class="guide-num">1</span>
              <div>
                <h4>${icon("wood")}找木头：点浮木堆，或去丛林砍柴</h4>
                <p>营地场景里的<b>浮木堆</b>可以直接点击，每次 <b>+1 木材</b>（按钮叫「拾浮木」）。想更快就去上方<b>丛林</b>标签点「砍柴」，每次 <b>+2 木材</b>（有石斧 +3）。凑够 3 木材，就能在营地「建造 / 制作」里搭居所。</p>
              </div>
            </div>
            <div class="guide-step">
              <span class="guide-num">2</span>
              <div>
                <h4>${icon("fire")}生火煮水：火种是营地的核心</h4>
                <p>在营地点击「生火」或场景里的<b>火堆</b>，选一种取火方式。成功后再点「煮水」或火堆，每次必得 <b>2 份淡水</b>，还有概率额外 +1。今晚没有淡水会损失 30 体力。</p>
              </div>
            </div>
            <div class="guide-step">
              <span class="guide-num">3</span>
              <div>
                <h4>${icon("sleep")}吃晚餐：别空着肚子入夜</h4>
                <p>点击右下角「结束今日」，选一份食物后入夜。有火时生肉和生鱼会自动烤熟；没有食物会损失 20 体力。火种每晚要 <b>1 木材</b>续燃，记得留柴。</p>
              </div>
            </div>
          </div>
          <div class="guide-callout">${icon("star")}<span>目标：活着走到<b>第 365 天</b>的归潮日。本局落地季是<b>${esc(season.label)}</b>：${esc(season.desc)} 背包里有 1 份罐头/口粮和 1 份野果；罐头提供蛋白质与脂肪，野果主要恢复体力。四季每 91 天轮转，夏夜需要 2 份淡水，鲸眠月要注意保暖。地点标签上写着那里能做什么；营地里的<b>浮木堆</b>、<b>火堆</b>和丛林/礁石滩里的热点也都可以直接点。</span></div>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">这页引导之后可在「玩法说明」里再次查看。</span>
          <button class="btn btn-secondary btn-small" data-cmd="guide-start">知道了，开始安排</button>
          <button class="btn btn-primary btn-small" data-cmd="guide-jungle">${icon("wood")}带我去丛林砍柴 →</button>
        </footer>
      </section>`, { type: "guide", dismissible: false });
  }

  function closeGuide(goJungle) {
    if (!S) return;
    S.flags.guideSeen = true;
    writeSave(S);
    closeModal(true);
    hideOutcome();
    if (goJungle) switchLocation("jungle");
    else renderAll();
  }

  function showDrawModal(st) {
    const origin = R.getOrigin(st);
    const season = R.getSeason(st);
    const fireDef = D.fireTools[st.fireToolId];
    const forageDef = D.tools[st.forageToolId];
    const survDef = D.survivalTools[st.survivalToolId];
    const startFoodText = st.foods.map(f => `${R.foodName(f)} ×${f.count}`).join("、");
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
          <p class="draw-season">${icon("star")}<span>落地季：<b>${esc(season.label)}</b> · ${esc(season.desc)}</span></p>
          <p class="draw-season">${icon("supply")}<span>开局食物：<b>${esc(startFoodText)}</b> · 罐头/口粮提供蛋白质与脂肪，野果主要恢复体力</span></p>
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
    const goalDay = Math.max(1, Number(S.goalDay) || D.meta.sliceDays || 14);
    const isSliceGoal = goalDay === (D.meta.sliceDays || 14);
    const info = R.getPhaseInfo(S);
    // 圆环显示当前是第几天（第 1 天就有一小段进度，目标日填满）
    const ringProgress = S.over && S.over.type === "win" ? 1 : clampNum(S.day / goalDay, 0.06, 1);
    $("#day-ring").style.setProperty("--p", `${(ringProgress * 360).toFixed(1)}deg`);
    $("#day-ring-number").textContent = S.day;
    $("#day-label").textContent = `第 ${S.day} 天`;
    const season = R.getSeason(S);
    const seasonPill = $("#season-pill");
    seasonPill.textContent = season.name;
    seasonPill.dataset.season = season.id;
    seasonPill.title = season.desc;
    const weather = R.getWeatherConfig(S);
    const weatherPill = $("#weather-pill");
    if (weatherPill) {
      weatherPill.textContent = weather.name;
      const canForecast = !!(S.tech && (S.tech.R3 || S.tech.E6)) || R.hasTool(S, "telescope");
      weatherPill.title = `${weather.desc}${canForecast && S.weatherForecast ? ` 明日：${D.weather[S.weatherForecast] ? D.weather[S.weatherForecast].name : S.weatherForecast}` : ""}`;
    }
    const phasePill = $("#phase-pill");
    if (phasePill) {
      phasePill.textContent = info.phase === "automation" ? "自动化" : "启动期";
      phasePill.classList.toggle("is-auto", info.phase === "automation");
      phasePill.title = info.phase === "automation"
        ? "一阶生存自动化：按阶段消耗行动点，基础水、食、火、炊事由设备接管"
        : "前 14 天建立营地；一阶生存设备齐全后在第 15 天起进入自动化";
    }
    if (info.phase === "automation" && info.stage) {
      const stageDay = clampNum(S.day - info.stage.startDay + 1, 1, info.stage.days);
      $("#day-sub").textContent = `第 ${info.stage.index + 1} 阶段 · 第 ${stageDay}/${info.stage.days} 天`;
    } else {
      const base = S.day >= goalDay
        ? (isSliceGoal ? `第 ${goalDay} 天 · 撑过去就能等到船` : (goalDay === 365 ? `第 ${goalDay} 天 · 归潮日` : `第 ${goalDay} 天 · 当前目标日`))
        : (isSliceGoal ? `距切片结束还有 ${goalDay - S.day} 天` : (goalDay === 365 ? `距归潮日还有 ${goalDay - S.day} 天` : `距目标结束还有 ${goalDay - S.day} 天`));
      $("#day-sub").textContent = base;
    }
    const apMax = info.phase === "automation" && info.stage ? info.stage.totalAp : R.getDailyAp(S);
    const apHud = $("#ap-hud");
    if (apHud) {
      $("#ap-current").textContent = S.ap;
      $("#ap-max").textContent = apMax;
      $("#ap-hud-label").textContent = info.phase === "automation" ? "阶段AP" : "行动点";
      apHud.classList.toggle("is-empty", S.ap <= 0);
      apHud.title = info.phase === "automation"
        ? `阶段行动点 ${S.ap}/${apMax}；用完自动结算`
        : `今日行动点 ${S.ap}/${apMax}`;
    }
    const clueBadge = $("#clue-nav-badge");
    if (clueBadge) {
      const known = Object.keys(S.clues || {}).filter(k => S.clues[k]).length;
      clueBadge.textContent = `${known}/${Object.keys(D.clues).length}`;
    }
    const goalLabel = $("#day-goal-label");
    if (goalLabel) goalLabel.textContent = `第 ${goalDay} 天`;
    $("#day-progress-fill").style.width = `${(S.day / goalDay * 100).toFixed(1)}%`;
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
    if (S.fireStarter) {
      const fsLevel = R.getBuildingLevel(S, "fireStarter");
      chips.push(`<span class="chip chip-info">${icon("fire")}生火装置 Lv${fsLevel} · ${fsLevel >= 2 ? "自动续燃" : "必定点燃"}</span>`);
    }
    if (R.getBuildingLevel(S, "autoFiber") >= 1) chips.push(`<span class="chip chip-info">${icon("fiber")}藤蔓棚 · 每夜 +1 线材</span>`);
    if (R.getBuildingLevel(S, "autoStone") >= 1) chips.push(`<span class="chip chip-info">${icon("stone")}采石台 · 每夜 +1 石材</span>`);
    const nativeInfo = S.nativeFlags && S.nativeFlags.contact ? R.getNativeInfo(S) : null;
    if (nativeInfo) {
      chips.push(`<span class="chip ${nativeInfo.conflict ? "chip-bad" : "chip-info"}">${icon("paw")}屿民 · ${esc(nativeInfo.stage)} · 关系 ${nativeInfo.relation}</span>`);
    }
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
    setFact("fact-shelter", "fact-shelter-text", S.shelter >= 1, S.shelter >= 1 ? `Lv${S.shelter}` : "未建", false);
    setFact("fact-rack", "fact-rack-text", S.smokeRack, S.smokeRack ? `Lv${R.getBuildingLevel(S, "smokeRack")}` : "未建", false);
    setFact("fact-trap", "fact-trap-text", S.traps > 0, `${S.traps}/${R.getTrapMax(S)}`, false);
    const tools = toolDisplayList();
    $("#tools-line").innerHTML = tools.map(t => `<span class="tool-chip" title="${esc(t.desc)}">${icon(t.icon)}${esc(t.label)}</span>`).join("");
  }

  function renderTonight() {
    const title = $("#tonight-panel-title");
    const note = $("#tonight-panel-note");
    const isFullYear = (Number(S.goalDay) || 0) >= 91;
    if (isAutomation()) {
      const info = R.getPhaseInfo(S);
      if (title) title.textContent = "自动化阶段";
      if (note) note.textContent = "一阶设备接管生存";
      const rows = [];
      if (info.stage) {
        rows.push(`<li class="is-good">${icon("check")}<span><b>阶段进度</b>：第 ${info.stage.index + 1} 阶段，还剩 ${info.stage.daysRemaining}/${info.stage.days} 天。</span></li>`);
        rows.push(`<li class="${S.ap > 0 ? "is-good" : "is-warn"}">${icon("sleep")}<span><b>行动点</b>：${S.ap}/${info.stage.totalAp}；用完后会自动结算阶段。</span></li>`);
      }
      rows.push(`<li class="is-neutral">${icon("fire")}<span><b>自动保障</b>：集雨器、自动渔网、菜圃、自动炊事台、生火装置接管基础水、食、火、炊事，不再安排晚餐。</span></li>`);
      rows.push(`<li class="is-neutral">${icon("map")}<span><b>行动建议</b>：用阶段 AP 搜寻线索、研究科技或制作设施；用完 AP 就进入下一阶段。</span></li>`);
      $("#tonight-list").innerHTML = rows.join("");
      return;
    }
    if (title) title.textContent = "今晚提醒";
    if (note) note.textContent = "入夜前看一眼";
    const rows = [];
    const water = S.res.water || 0;
    const waterNeed = R.getWaterNeed(S);
    rows.push(water >= waterNeed
      ? `<li class="is-good">${icon("water")}<span><b>饮水</b>：库存 ${water} 份，今晚会消耗 ${waterNeed} 份${waterNeed > 1 ? "（夏季）" : ""}。</span></li>`
      : (water > 0
        ? `<li class="is-warn">${icon("water")}<span><b>饮水不足</b>：今晚需要 ${waterNeed} 份，当前只有 ${water} 份，入夜会脱水。</span></li>`
        : `<li class="is-bad">${icon("water")}<span><b>缺水</b>：没有淡水，入夜会损失 30 点体力。</span></li>`));
    const weather = R.getWeatherConfig(S);
    const canForecast = !!(S.tech && (S.tech.R3 || S.tech.E6)) || R.hasTool(S, "telescope");
    const forecast = S.weatherForecast && D.weather[S.weatherForecast] ? D.weather[S.weatherForecast].name : "未知";
    rows.push(`<li class="is-neutral">${icon(weather.icon || "star")}<span><b>天气</b>：${esc(weather.name)}（${esc(weather.desc)}）${isFullYear && canForecast ? ` · 明日：${esc(forecast)}` : ""}</span></li>`);
    const totalFood = foodCount();
    rows.push(totalFood > 0
      ? `<li class="is-good">${icon("fruit")}<span><b>食物</b>：${totalFood} 份可食，入夜前记得吃晚餐。</span></li>`
      : `<li class="is-bad">${icon("meat")}<span><b>缺粮</b>：没有可吃的食物，入夜会损失 20 点体力。</span></li>`);
    const freeFire = R.getBuildingLevel(S, "fireStarter") >= 2;
    if (S.fire) {
      if (freeFire) {
        rows.push(`<li class="is-good">${icon("fire")}<span><b>火种</b>：正在燃烧，生火装置 Lv2 会自动续燃，不消耗木材。</span></li>`);
      } else if (woodForFireCheck()) {
        rows.push(`<li class="is-good">${icon("fire")}<span><b>火种</b>：正在燃烧，今晚续燃需要 1 木材。</span></li>`);
      } else {
        rows.push(`<li class="is-warn">${icon("wood")}<span><b>火种</b>：没有木材续燃，今晚会熄灭。</span></li>`);
      }
    } else {
      rows.push(`<li class="is-neutral">${icon("fire")}<span><b>火种</b>：未点燃，不能煮水、烤熟生食或享受篝火安神。</span></li>`);
    }
    const fireForNight = S.fire && (freeFire || woodForFireCheck());
    const raidPct = Math.round(R.getNightRaidChance(S) * 1000) / 10;
    const raidNote = fireForNight
      ? "火种会继续燃烧，风险已减半；遭遇时可用火把驱赶，或投食引开。"
      : (S.fire ? "没有木材续燃，火种今晚会熄灭；点亮火种可让夜袭风险减半。" : "点亮火种可让夜袭风险减半；遭遇时可用火把驱赶，或投食引开。");
    rows.push(`<li class="${fireForNight ? "is-neutral" : "is-warn"}">${icon("paw")}<span><b>夜袭</b>：风险约 ${raidPct}%。${raidNote}</span></li>`);
    if (S.rainCollector) {
      const waterPerNight = R.getBuildingLevelData(S, "rainCollector").waterPerNight ?? 1;
      rows.push(`<li class="is-good">${icon("water")}<span><b>集雨器</b>：入夜后会自动收集 ${waterPerNight} 份淡水。</span></li>`);
    }
    if (S.buildingLevels && S.buildingLevels.waterChannel >= 1) {
      rows.push(`<li class="is-good">${icon("water")}<span><b>引水渠</b>：入夜后会自动引入 1 份淡水。</span></li>`);
    }
    if (R.getSeason(S).cold && R.getWinterWarmth(S, !!S.fire) < 2) {
      rows.push(`<li class="is-bad">${icon("stress")}<span><b>鲸眠月</b>：保暖不足，入夜会失温；准备火、居所或皮毯。</span></li>`);
    }
    const damagedIds = Object.keys(S.damagedBuildings || {}).filter(id => S.damagedBuildings[id]);
    if (damagedIds.length) {
      rows.push(`<li class="is-bad">${icon("warning")}<span><b>设施受损</b>：${damagedIds.map(id => esc(D.buildings[id] ? D.buildings[id].name : id)).join("、")}。去营地「修缮设施」修复。</span></li>`);
    }
    if (S.ap <= 0) rows.push(`<li class="is-warn">${icon("sleep")}<span><b>行动点</b>：已经用尽，点击「结束今日」安排晚餐。</span></li>`);
    $("#tonight-list").innerHTML = rows.join("");
  }
  function woodForFireCheck() { return (S.res.wood || 0) > 0; }

  function renderLocationTabs() {
    $("#location-tabs").innerHTML = D.locations.map(loc => {
      const locked = !R.isLocationUnlocked(S, loc.id);
      const unlock = locked ? R.getLocationUnlockInfo(S, loc.id) : null;
      const hint = locked ? `未解锁 · 研究 ${unlock.techId}` : (loc.tabHint || loc.subtitle);
      const title = locked
        ? `尚未解锁。点击查看如何前往${loc.name}（需要研究 ${unlock.techId} ${unlock.techName}）`
        : loc.desc;
      return `
      <button class="loc-tab ${loc.id === S.location ? "is-active" : ""} ${locked ? "is-locked" : ""}" data-cmd="switch-location" data-arg="${loc.id}"
        role="tab" aria-selected="${loc.id === S.location}" aria-disabled="${locked}" title="${esc(title)}">
        <span class="loc-thumb"><img src="${loc.scene}" alt=""></span>
        <span class="loc-name"><b>${esc(loc.name)}</b><small>${esc(hint)}</small></span>
      </button>`;
    }).join("");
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
    scene.dataset.season = S.season || "spring";
    scene.dataset.fire = S.fire ? "on" : "off";
    scene.classList.toggle("is-dusk", S.ap <= 0 && !S.over);
    $("#location-subtitle").textContent = loc.subtitle;
    $("#location-name").textContent = loc.name;

    toggleObj("obj-shelter", S.shelter >= 1);
    toggleObj("obj-smoke-rack", S.smokeRack);
    toggleObj("obj-trap", S.traps > 0);
    toggleObj("obj-survivor", true);
    toggleObj("obj-fire", S.fire);
    toggleObj("obj-woodpile", true);

    const badges = [];
    if (S.fire) {
      badges.push(`<span class="scene-badge ${(S.res.wood || 0) <= 0 ? "is-warn" : ""}">${icon("fire")}${(S.res.wood || 0) <= 0 ? "火种 · 缺柴" : "火种燃烧中"}</span>`);
    } else {
      badges.push(`<span class="scene-badge is-off">${icon("fire")}火种未点燃</span>`);
    }
    if (S.status.injury) badges.push(`<span class="scene-badge is-warn">${icon("injury")}负伤 ${S.status.injury.daysLeft} 天</span>`);
    if (S.status.sickness) badges.push(`<span class="scene-badge is-warn">${icon("sick")}生病 ${S.status.sickness.daysLeft} 天</span>`);
    $("#scene-badges").innerHTML = badges.slice(0, 3).join("");
    renderHotspots();
  }

  /* 场景热点：把“点场景里的东西”变成真实可用的交互。 */
  function renderHotspots() {
    const loc = getLocation();
    const html = (loc.hotspots || []).map(h => {
      if (S.over) return "";
      if (h.type === "fire") {
        const canLight = !S.fire && R.getActionInfo(S, "lightFire").enabled;
        const canBoil = S.fire && R.getActionInfo(S, "boil").enabled;
        if (!canLight && !canBoil) return "";
        const label = S.fire ? "煮水" : "生火";
        const iconName = S.fire ? "water" : "fire";
        return `<button class="hotspot" data-cmd="hotspot" data-arg="${h.id}" style="--x:${h.x};--y:${h.y}" title="${S.fire ? "点击篝火煮水（1 行动点）" : "点击火堆生火"}">${icon(iconName)}<span>${label}</span></button>`;
      }
      if (h.type === "location") {
        if (S.location === h.target) return "";
        return `<button class="hotspot" data-cmd="hotspot" data-arg="${h.id}" style="--x:${h.x};--y:${h.y}" title="切换地点">${icon(h.icon || "map")}<span>${esc(h.label)}</span></button>`;
      }
      if (h.type === "action") {
        const info = R.getActionInfo(S, h.action);
        if (!info.enabled) return "";
        return `<button class="hotspot ${h.pulse ? "is-pulse" : ""}" data-cmd="hotspot" data-arg="${h.id}" style="--x:${h.x};--y:${h.y}" title="${esc(h.label)}">${icon(h.icon || D.actions[h.action]?.icon || "star")}<span>${esc(h.label)}</span></button>`;
      }
      return "";
    }).join("");
    $("#scene-hotspots").innerHTML = html;
  }

  function ensureAmbient() {
    const root = $("#scene-ambient");
    if (!root || root.dataset.ready === "1") return;
    const leaf = (x, s, d, dl, dx) => `<span class="amb amb-leaf" style="--x:${x}%;--s:${s}px;--d:${d}s;--dl:${dl}s;--dx:${dx}px"></span>`;
    const fly = (x, y, d, dl, dx, dy) => `<span class="amb amb-fly" style="--x:${x}%;--y:${y}%;--d:${d}s;--dl:${dl}s;--dx:${dx}px;--dy:${dy}px"></span>`;
    const glint = (x, y, w, d, dl) => `<span class="amb amb-glint" style="--x:${x}%;--y:${y}%;--w:${w}px;--d:${d}s;--dl:${dl}s"></span>`;
    root.innerHTML = `
      <div class="ambient-set" data-loc="camp">${leaf(6, 14, 17, 0, 90)}${leaf(34, 10, 21, 4, 50)}${leaf(58, 12, 19, 9, 100)}${leaf(78, 9, 24, 2, 60)}${leaf(90, 11, 20, 12, 40)}</div>
      <div class="ambient-set" data-loc="jungle">${leaf(10, 14, 16, 1, 80)}${leaf(46, 10, 22, 7, 60)}${leaf(72, 12, 19, 12, 90)}${fly(18, 38, 3.2, 0, 28, -30)}${fly(44, 52, 2.6, 1.2, 20, -26)}${fly(63, 34, 3.6, .6, -24, -22)}${fly(81, 46, 2.9, 2.0, 18, -32)}${fly(32, 66, 3.4, 1.7, -20, -22)}${fly(70, 68, 2.8, .8, 24, -20)}</div>
      <div class="ambient-set" data-loc="reef">${glint(28, 50, 54, 3.1, 0)}${glint(44, 54, 70, 3.8, .8)}${glint(38, 58, 46, 2.7, 1.6)}${glint(58, 56, 64, 4.2, .4)}${glint(50, 61, 40, 3.3, 2.2)}${glint(70, 53, 52, 3.6, 1.1)}${leaf(8, 10, 21, 5, 60)}${leaf(88, 11, 19, 11, 45)}</div>`;
    root.dataset.ready = "1";
  }

  function onHotspot(id) {
    if (!S || S.over) return;
    const loc = getLocation();
    const h = (loc.hotspots || []).find(x => x.id === id);
    if (!h) return;
    if (h.type === "location") { switchLocation(h.target); return; }
    if (h.type === "fire") {
      if (!S.fire) {
        if (R.getActionInfo(S, "lightFire").enabled) { hideOutcome(); showFireModal(); }
      } else if (R.getActionInfo(S, "boil").enabled) {
        hideOutcome();
        handleOutcome(R.doAction(S, "boil"));
      }
      return;
    }
    if (h.type === "action") onAction(h.action);
  }

  function renderActions() {
    const loc = getLocation();
    const tray = $("#action-tray");
    ui.hintOverride = null;
    const actionIds = loc.actions.filter(id => {
      const def = D.actions[id];
      if (id === "repair") return Object.keys(S.damagedBuildings || {}).some(k => S.damagedBuildings[k]);
      if (id === "depart") {
        return (Number(S.goalDay) || 0) >= 365 && S.day < 365
          && R.getAvailableRescueEndings(S).some(x => x !== "E-R1");
      }
      return !def || !def.requiresTool || R.hasTool(S, def.requiresTool);
    });
    tray.style.gridTemplateColumns = `repeat(${Math.max(1, actionIds.length)}, minmax(0, 1fr))`;
    tray.innerHTML = actionIds.map(id => {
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
    if (isAutomation()) {
      if (S.ap <= 0) {
        endBtn.disabled = !!S.over || !!S.pendingEvent;
        endBtn.classList.toggle("is-pulse", !S.over && !S.pendingEvent);
        $("#end-day-label").textContent = "结算阶段";
      } else {
        endBtn.disabled = true;
        endBtn.classList.remove("is-pulse");
        $("#end-day-label").textContent = `阶段剩余 ${S.ap} AP`;
      }
    } else {
      endBtn.disabled = !!S.over;
      endBtn.classList.toggle("is-pulse", S.ap <= 0 && !S.over);
      $("#end-day-label").textContent = S.ap <= 0 && !S.over ? "结束今日 · 安排晚餐" : "结束今日";
    }
  }

  function renderInventory() {
    const prev = ui.prevRes;
    const cap = R.getInventoryCap(S);
    const used = R.getInventoryUsed(S);
    $("#bag-cap").textContent = `${used} / ${cap}`;
    const capRow = $("#bag-cap-row");
    capRow.classList.toggle("is-full", used >= cap);
    capRow.classList.toggle("is-near", used < cap && used >= cap - 3);
    $("#bag-cap-note").textContent = used >= cap
      ? "已满：点「整理」丢弃 / 建仓库"
      : (S.warehouse ? "仓库已扩容 +24" : "工具不占容量 · 仓库可扩容");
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
    if (S.pendingEvent) return "先处理当前事件，再继续安排行动。";
    if (isAutomation()) {
      if (S.ap <= 0) return "阶段行动点已经用尽：马上结算这一阶段。";
      return "自动化阶段：基础水、食、火、炊事由设备接管；用 AP 搜寻、研究或制作，用完后自动结算。";
    }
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
    const invCap = R.getInventoryCap(S);
    const invUsed = R.getInventoryUsed(S);
    const invFree = invCap - invUsed;
    if (invFree <= 0) return `背包已满（${invUsed}/${invCap}）：点右上角「整理」丢弃不需要的物品，或去营地「建造 / 制作」搭储物仓库扩容。`;
    const wood = S.res.wood || 0;
    if (S.shelter < 1 && wood < 3) return `想搭居所还差 ${3 - wood} 木材：点营地浮木堆「拾浮木」（+1），或去丛林「砍柴」（+2，石斧 +3）。`;
    if (!S.fire) return S.fireStarter
      ? "火种已熄灭：点营地火堆，用「营地生火装置」必定点燃，才能煮水、烤熟生食。"
      : "火种已熄灭：点营地火堆生火后，才能煮水、烤熟生食，并获得篝火安神。";
    if (S.day === 1 && S.stats.actions === 0) return "第一天上岛：先点浮木堆或去丛林砍柴，凑够 3 木材就能在营地「建造 / 制作」里搭居所。";
    if (invFree <= 3) return `背包快满了（${invUsed}/${invCap}）：去营地搭储物仓库扩容，或点「整理」丢弃一些物品。`;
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

  function showStageReportModal() {
    if (!ui.stageReport || !S) return;
    const report = ui.stageReport;
    const stage = report.stage;
    const next = report.nextStage;
    const range = stage.days <= 1
      ? `第 ${stage.startDay} 天`
      : `第 ${stage.startDay}–${stage.startDay + stage.days - 1} 天`;
    const stepsHtml = (report.steps || []).map((step, i) => `
      <div class="night-step ${esc(step.tone || "neutral")}" style="animation-delay:${Math.min(i * 35, 350)}ms">
        <span class="step-icon">${icon(step.icon)}</span>
        <div>
          <strong>${esc(step.title)}</strong>
          <p>${esc(step.text)}</p>
          ${step.lines && step.lines.length ? `<div class="step-lines">${step.lines.map(l => `<span>${esc(l)}</span>`).join("")}</div>` : ""}
        </div>
      </div>`).join("");
    const summary = next
      ? `<span>下一阶段：第 ${next.startDay} 天起 · ${next.days} 天 · AP ${next.totalAp}</span>`
      : `<span>第 ${S.goalDay} 天</span>`;
    openModal(`
      <section class="modal settlement-modal stage-report-modal" role="dialog" aria-modal="true" aria-label="自动化阶段结算">
        <header class="modal-head">
          <p class="eyebrow">自动化第 ${stage.index + 1} 阶段 · ${esc(range)}</p>
          <h2>阶段结算</h2>
          <p class="modal-lead">一阶设备接管了这些天的水、食物、火和炊事；下面是你这一阶段的结果。</p>
        </header>
        <div class="modal-body">
          <div class="night-steps">${stepsHtml || `<div class="empty-note">这段日子平静地过去了。</div>`}</div>
          <div class="night-summary">${summary}</div>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">${icon("check")} 进度已自动保存</span>
          <button class="btn btn-primary" data-cmd="confirm-stage">${next ? "进入下一阶段" : "继续"} →</button>
        </footer>
      </section>`, { type: "stage", dismissible: false });
  }

  function maybeFinishAutomationStage() {
    if (!S || S.over || !isAutomation() || S.pendingEvent || S.ap > 0) return false;
    if (ui.modal && ui.modal.type === "stage") return false;
    const res = R.finishAutomationStage(S);
    if (!res.ok) {
      showToast(res.text || "阶段结算失败。", "bad");
      return false;
    }
    commitGame();
    if (S.over) {
      hideOutcome();
      showEnd();
      return true;
    }
    ui.stageReport = res;
    hideOutcome();
    showStageReportModal();
    return true;
  }

  function confirmStage() {
    if (!ui.stageReport) return;
    ui.stageReport = null;
    closeModal();
    hideOutcome();
    renderAll();
  }

  function finishAutomationFromButton() {
    if (!S || S.over) return;
    if (!isAutomation()) { openMealModal(); return; }
    if (S.pendingEvent) { showEvent(); return; }
    if (S.ap > 0) {
      showToast("阶段行动点还没有用完。", "neutral");
      return;
    }
    maybeFinishAutomationStage();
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
      if (S.pendingEvent) showEvent();
      else maybeFinishAutomationStage();
    }
  }

  function onAction(id) {
    if (!S || S.over) return;
    const info = R.getActionInfo(S, id);
    if (!info.enabled) return;
    hideOutcome();
    if (id === "lightFire") { showFireModal(); return; }
    if (id === "craft") { ui.craftSearch = ""; ui.craftGatherCollapsed = false; showCraftModal(); return; }
    if (id === "hunt") { showHuntModal(); return; }
    if (id === "treat") { showTreatModal(); return; }
    if (id === "signalGun") { showSignalGunModal(); return; }
    handleOutcome(R.doAction(S, id));
  }

  function switchLocation(id) {
    if (!S || S.over || S.location === id) return;
    if (!R.isLocationUnlocked(S, id)) { showLocationLockModal(id); return; }
    S.location = id;
    writeSave(S);
    hideOutcome();
    renderAll();
    const bg = $("#scene-bg");
    bg.classList.add("is-swapping");
    requestAnimationFrame(() => requestAnimationFrame(() => bg.classList.remove("is-swapping")));
  }

  function showLocationLockModal(id) {
    const info = R.getLocationUnlockInfo(S, id);
    if (!info || info.unlocked) return;
    const loc = D.locations.find(l => l.id === id);
    const clueLine = info.clueAreas.length
      ? `先去${info.clueAreas.join("、")}搜查/逛逛，找到尚未发现的前置线索（线索簿不会提前剧透名称）。`
      : "前置线索已经取得，接下来只需要研究和准备。";
    openModal(`
      <section class="modal location-lock-modal" role="dialog" aria-modal="true" aria-label="如何前往${esc(info.name)}">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">尚未解锁 · 探索路线</p>
          <h2>如何前往${esc(info.name)}</h2>
          <p class="modal-lead">${esc(loc ? loc.desc : "")}</p>
        </header>
        <div class="modal-body">
          <div class="gather-box">
            <div class="gather-title">${icon("map")}解锁条件</div>
            <p class="gather-note">需要研究 <b>${esc(info.techId)} ${esc(info.techName)}</b>。研究完成后，${esc(info.name)}会自动开放，点击地点标签就能进入。</p>
            <p class="gather-note">当前状态：${esc(info.techReason || "尚未研究")}</p>
          </div>
          <div class="location-lock-steps">
            <p><b>1. 找线索</b>：${esc(clueLine)}</p>
            <p><b>2. 做研究</b>：在营地搭建研究台，打开「工程」面板研究 ${esc(info.techId)} ${esc(info.techName)}。</p>
            <p><b>3. 出发</b>：研究完成后点上方地点标签；未解锁的地点会显示“未解锁 · 研究 ${esc(info.techId)}”。</p>
          </div>
        </div>
        <footer class="modal-foot">
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">先看看</button>
          <button class="btn btn-primary btn-small" data-cmd="engineering">打开工程面板</button>
        </footer>
      </section>`, { type: "location-lock", dismissible: true });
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
    const groups = ["营地", "装备", "工具", "出身"];
    const active = groups.includes(ui.craftTab) ? ui.craftTab : "营地";
    ui.craftTab = active;
    // 已拥有的工具、装备、建筑与满级升级不再占列表；升级到下一级仍会显示。
    const visibleRows = rows.filter(r => !r.owned);
    const counts = Object.fromEntries(groups.map(group => [group, visibleRows.filter(r => r.group === group).length]));
    const tabs = groups.map(group => `<button class="craft-tab ${group === active ? "is-active" : ""}" data-cmd="craft-tab" data-arg="${group}" aria-pressed="${group === active}">${esc(group)}<span>${counts[group]}</span></button>`).join("");
    const list = visibleRows.filter(r => r.group === active);
    const searchText = row => [
      row.name, row.effect, row.group, row.skillName || "",
      ...row.costItems.map(c => c.name)
    ].join(" ").toLowerCase();
    const cards = list.map(row => {
      const costs = row.costItems.map(c => `<span class="cost-chip ${c.ok ? "" : "lack"}">${icon(c.icon)}${esc(c.name)} ${c.have}/${c.need}</span>`).join("");
      const chance = row.skill
        ? `<span class="chance-pill">${esc(row.skillName)} ${pct(row.chance)}</span>`
        : `<span class="chance-pill no-check">无需判定</span>`;
      const canDo = row.available && S.ap > 0;
      return `
        <div class="recipe-card ${row.available ? "" : "is-disabled"}" data-search="${esc(searchText(row))}">
          <span class="recipe-icon">${icon(row.icon)}</span>
          <div class="recipe-main">
            <h4>${esc(row.name)}</h4>
            <p class="recipe-effect">${esc(row.effect)}</p>
            <div class="cost-row">${costs}</div>
          </div>
          <div class="recipe-side">
            ${chance}
            ${row.reason ? `<span class="recipe-reason">${esc(row.reason)}</span>` : ""}
            <button class="btn btn-primary btn-small" data-cmd="recipe" data-arg="${row.id}" ${canDo ? "" : "disabled"}>${row.target === "upgrade" ? "升级" : (row.group === "营地" || row.target === "building" || row.target === "shelter" ? "建造" : "制作")} · 1 AP</button>
          </div>
        </div>`;
    }).join("");
    const gatherCollapsed = !!ui.craftGatherCollapsed;
    const yieldLabel = (actionId, fallback) => {
      const info = R.getActionInfo(S, actionId);
      return info.enabled && info.meta ? info.meta : fallback;
    };
    const chopLabel = yieldLabel("chop", "+2 木材");
    const mineLabel = yieldLabel("mine", "+1 石材");
    const fiberLabel = yieldLabel("fiber", "+1 线材");
    const herbLabel = R.hasTool(S, "shears") ? "+2 草药" : "+1 草药";
    const gatherLinks = gatherCollapsed ? "" : `
            <div class="gather-links">
              <button class="btn btn-ghost btn-small" data-cmd="go-location" data-arg="jungle">${icon("wood")}去丛林砍柴（${esc(chopLabel)}）</button>
              <button class="btn btn-ghost btn-small" data-cmd="go-location" data-arg="jungle">${icon("fruit")}去丛林采摘（野果 / 草药）</button>
              <button class="btn btn-ghost btn-small" data-cmd="go-location" data-arg="jungle">${icon("herb")}去丛林采草药（${esc(herbLabel)}）</button>
              <button class="btn btn-ghost btn-small" data-cmd="go-location" data-arg="reef">${icon("stone")}去礁石滩采石（${esc(mineLabel)}）</button>
              <button class="btn btn-ghost btn-small" data-cmd="go-location" data-arg="jungle">${icon("fiber")}去丛林剥藤（${esc(fiberLabel)}）</button>
            </div>
            <p class="gather-note">离开制作面板不会消耗行动点。营地的浮木堆也可以直接点击拾取（+1 木材）。</p>`;
    const baseEmpty = active === "出身"
      ? "本局出身暂时没有专属配方；后续版本会在这里显示专属工具与据点建筑。"
      : "这个分类暂时没有配方。";
    openModal(`
      <section class="modal craft-modal" role="dialog" aria-modal="true" aria-label="建造与制作">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 建造与制作</p>
          <h2>把材料变成工具</h2>
          <p class="modal-lead">判定失败只会消耗 1 行动点，材料不会损失。居所、仓库、生火装置、集雨器、熏肉架和陷阱属于营地建筑；建好的居所、仓库、集雨器、熏肉架和生火装置可以继续升级。武器、工具与兽皮护甲、皮毯属于随身装备，不占背包容量。</p>
        </header>
        <div class="craft-tabs" role="tablist" aria-label="配方分类">${tabs}</div>
        <div class="craft-search-row">
          <input id="craft-search" class="craft-search" type="search" value="${esc(ui.craftSearch || "")}"
            placeholder="搜索当前分类的配方、效果或材料…" autocomplete="off" aria-label="搜索当前分类的配方">
        </div>
        <div class="modal-body">
          <div class="gather-box ${gatherCollapsed ? "is-collapsed" : ""}">
            <div class="gather-title">
              ${icon("warning")}材料不够？点下面的按钮直接去获取
              <button class="btn btn-ghost btn-small gather-toggle" data-cmd="toggle-craft-gather" aria-expanded="${!gatherCollapsed}">${gatherCollapsed ? "展开" : "收起"}</button>
            </div>
            ${gatherLinks}
          </div>
          <div class="craft-group-title">${esc(active)} · ${list.length} 项</div>
          <div class="recipe-list" id="craft-recipe-list">${cards || `<div class="empty-note">${baseEmpty}</div>`}${list.length ? `<div class="empty-note" id="craft-empty" style="display:none">没有匹配的配方，换个关键词试试。</div>` : ""}</div>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${apPoolText()}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">收起</button>
        </footer>
      </section>`, { type: "craft", dismissible: true });
    applyCraftFilter();
  }

  function applyCraftFilter() {
    const modal = $(".craft-modal");
    if (!modal) return;
    const input = $("#craft-search", modal);
    const query = input ? input.value.trim().toLowerCase() : "";
    if (input) ui.craftSearch = input.value;
    let shown = 0;
    $$(".recipe-card", modal).forEach(card => {
      const ok = !query || (card.dataset.search || "").includes(query);
      card.style.display = ok ? "" : "none";
      if (ok) shown += 1;
    });
    const title = $(".craft-group-title", modal);
    if (title) {
      title.textContent = query
        ? `搜索“${ui.craftSearch.trim()}” · ${shown} 项`
        : `${ui.craftTab} · ${shown} 项`;
    }
    const empty = $("#craft-empty", modal);
    if (empty) empty.style.display = query && shown === 0 ? "" : "none";
  }

  function applyEngineeringFilter() {
    const modal = $(".engineering-modal");
    if (!modal) return;
    const input = $("#eng-search", modal);
    const query = input ? input.value.trim().toLowerCase() : "";
    if (input) ui.engSearch = input.value;
    let shown = 0;
    $$("[data-search]", modal).forEach(card => {
      const ok = !query || (card.dataset.search || "").includes(query);
      card.style.display = ok ? "" : "none";
      if (ok) shown += 1;
    });
    const count = $("#eng-search-count", modal);
    if (count) count.textContent = query ? `匹配 ${shown} 项` : "";
    const empty = $("#eng-empty", modal);
    if (empty) empty.style.display = query && shown === 0 ? "" : "none";
  }

  function clueBookHtml() {
    const rows = R.getClueBookRows(S);
    const knownCount = rows.filter(r => r.known).length;
    const filter = ["all", "known", "missing"].includes(ui.clueFilter) ? ui.clueFilter : "all";
    const filtered = rows.filter(r => filter === "all" ? true : (filter === "known" ? r.known : !r.known));
    const groupOrder = ["生存", "探索", "屿民", "其他"];
    filtered.sort((a, b) => Number(b.known) - Number(a.known)
      || groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group)
      || a.name.localeCompare(b.name, "zh-Hans-CN"));
    const cards = filtered.map(row => {
      if (!row.known) {
        return `
        <article class="clue-card is-missing is-locked" data-search="">
          <div class="clue-head">
            <span class="clue-icon">${icon("warning")}</span>
            <h4>未发现的线索</h4>
            <span class="tag tag-raw">未发现</span>
          </div>
          <p class="clue-desc">继续探索、搜查或与屿民交流后，才会在这里记录。名称、来源与用途不会提前显示。</p>
        </article>`;
      }
      const uses = [];
      if (row.passive) uses.push(`<span class="clue-use is-passive">${row.known ? "被动" : "可能被动"}：${esc(row.passive)}</span>`);
      for (const t of row.techs) {
        uses.push(`<span class="clue-use ${t.researched ? "is-done" : ""}">${t.researched ? "已用于" : (row.known ? "可研究" : "可能解锁")} ${esc(t.id)} ${esc(t.name)}</span>`);
      }
      if (!uses.length) uses.push(`<span class="clue-use">记录类线索</span>`);
      const searchText = [row.name, row.desc, row.source, row.group, row.passive, ...row.techs.flatMap(t => [t.id, t.name])]
        .filter(Boolean).join(" ").toLowerCase();
      return `
        <article class="clue-card is-known" data-search="${esc(searchText)}">
          <div class="clue-head">
            <span class="clue-icon">${icon("map")}</span>
            <h4>${esc(row.name)}</h4>
            <span class="tag">${esc(row.group)}</span>
            <span class="tag tag-cooked">已发现</span>
          </div>
          <p class="clue-desc">${esc(row.desc)}</p>
          <p class="clue-source"><b>来源：</b>${esc(row.source)}</p>
          <div class="clue-uses"><b>作用：</b>${uses.join("")}</div>
        </article>`;
    }).join("");
    const filterButton = (id, label) => `<button class="clue-filter ${filter === id ? "is-active" : ""}" data-cmd="clue-filter" data-arg="${id}">${label}</button>`;
    return `
      <div class="clue-book">
        <div class="clue-summary">
          <div class="gather-title">${icon("map")}线索簿 · 已发现 ${knownCount}/${rows.length}</div>
          <p class="gather-note">线索会解锁科技研究的前置条件，或提供永久被动。这里只展示已发现线索的名称、来源和用途；未发现线索仅保留占位，不会提前剧透。</p>
          <div class="clue-filters">
            ${filterButton("all", `全部 ${rows.length}`)}
            ${filterButton("known", `已发现 ${knownCount}`)}
            ${filterButton("missing", `未发现 ${rows.length - knownCount}`)}
          </div>
        </div>
        <div class="clue-grid">${cards || `<div class="empty-note">当前筛选下没有线索。</div>`}</div>
      </div>`;
  }

  function showEngineeringModal(tab) {
    if (!S || S.over) return;
    tab = ["科技", "项目", "线索"].includes(tab) ? tab : "科技";
    ui.engTab = tab;
    const info = R.getPhaseInfo(S);
    const hasBench = R.getBuildingLevel(S, "researchBench") >= 1;
    const tabs = ["科技", "项目", "线索"].map(name => `
      <button class="craft-tab ${name === tab ? "is-active" : ""}" data-cmd="engineering-tab" data-arg="${name}">${name}</button>`).join("");
    let body = "";
    if (tab === "科技") {
      const t1Note = info.phase === "automation"
        ? "当前已在一阶生存自动化阶段；基础生存不再需要手动安排。"
        : (info.t1Missing.length
          ? `一阶生存条件还差：${info.t1Missing.map(x => `${esc(x.name)} Lv${x.level}（当前 Lv${x.current}）`).join("、")}。条件齐全后，第 15 天起的下一个黎明进入自动化。`
          : "一阶生存条件已经齐全；第 15 天起的下一个黎明会自动进入自动化。");
      const rows = R.getTechRows(S).map(row => {
        const costs = row.costItems.map(c => `<span class="cost-chip ${c.ok ? "" : "lack"}">${icon(c.icon)}${esc(c.name)} ${c.have}/${c.need}</span>`).join("");
        const canResearch = row.available && S.ap > 0;
        const label = row.researched ? "已完成" : `研究 · ${row.apCost} AP`;
        const searchText = [row.id, row.name, row.branch, row.desc, row.effect, ...row.costItems.map(c => c.name)]
          .filter(Boolean).join(" ").toLowerCase();
        return `
          <div class="recipe-card ${row.available ? "" : "is-disabled"}" data-search="${esc(searchText)}">
            <span class="recipe-icon">${icon("craft")}</span>
            <div class="recipe-main">
              <h4>${esc(row.name)} <span class="tag">${esc(row.branch || "生存")}</span></h4>
              <p class="recipe-effect">${esc(row.desc)}</p>
              <div class="cost-row">${costs}</div>
              <p class="recipe-effect">效果：${esc(row.effect)}</p>
            </div>
            <div class="recipe-side">
              ${row.reason ? `<span class="recipe-reason">${esc(row.reason)}</span>` : ""}
              <button class="btn btn-primary btn-small" data-cmd="research-tech" data-arg="${row.id}" ${canResearch ? "" : "disabled"}>${esc(label)}</button>
            </div>
          </div>`;
      }).join("");
      body = `
        <div class="gather-box">
          <div class="gather-title">${icon("star")}一阶生存自动化</div>
          <p class="gather-note">${t1Note}</p>
        </div>
        ${!hasBench ? `<div class="callout"><span>先在「建造 / 制作」里搭建研究台，才能开始研究。研究台需要 木材 4、石材 3、线材 2。</span></div>` : ""}
        <div class="craft-group-title">科技 · ${R.getTechRows(S).length} 项</div>
        <div class="recipe-list">${rows || `<div class="empty-note">暂时没有可研究的科技。</div>`}</div>`;
    } else if (tab === "项目") {
      const projects = R.getProjectRows(S);
      const cards = projects.map(row => {
        const next = row.nextStage;
        const costs = next ? next.costItems.map(c => `<span class="cost-chip ${c.ok ? "" : "lack"}">${icon(c.icon)}${esc(c.name)} ${c.have}/${c.need}</span>`).join("") : "";
        const canAdvance = !!next && next.available && S.ap >= next.apCost;
        const searchText = [row.id, row.name, row.line, row.desc, row.progressLabel,
          ...(row.stages || []).flatMap(st => [st.name, st.desc]), next ? next.name : "", next ? next.desc : ""]
          .filter(Boolean).join(" ").toLowerCase();
        return `
          <div class="recipe-card ${next && next.available ? "" : "is-disabled"}" data-search="${esc(searchText)}">
            <span class="recipe-icon">${icon(row.icon)}</span>
            <div class="recipe-main">
              <h4>${esc(row.name)} <span class="tag">${esc(row.line)}</span></h4>
              <p class="recipe-effect">${esc(row.desc)}</p>
              <p class="recipe-effect">${esc(row.progressLabel)}${next ? ` · 下一阶段：${esc(next.name)}` : ""}</p>
              ${next ? `<p class="recipe-effect">${esc(next.desc)}</p><div class="cost-row">${costs}</div>` : ""}
            </div>
            <div class="recipe-side">
              ${next && next.reason ? `<span class="recipe-reason">${esc(next.reason)}</span>` : ""}
              <button class="btn btn-primary btn-small" data-cmd="advance-project" data-arg="${row.id}" ${canAdvance ? "" : "disabled"}>${row.complete ? "已完成" : `推进 · ${next.apCost} AP`}</button>
            </div>
          </div>`;
      }).join("");
      body = `
        <div class="gather-box">
          <div class="gather-title">${icon("map")}项目板</div>
          <p class="gather-note">五条长线并行推进；每阶段消耗 AP 与材料，完成时会写入路线旗标并触发阶段故事。没有完成后备项目时，归潮日仍有保底救援。</p>
        </div>
        <div class="craft-group-title">项目 · ${projects.length} 项</div>
        <div class="recipe-list">${cards || `<div class="empty-note">暂时没有项目。</div>`}</div>`;
    } else {
      body = clueBookHtml();
    }
    const modalTitle = tab === "线索" ? "线索簿" : "研究和营造";
    const modalLead = tab === "线索"
      ? "线索会留在岛屿日志里；这里集中显示每条线索的来源、用途和研究状态。"
      : "研究需要先搭好研究台。每项研究会消耗行动点和材料；研究完成会解锁对应设施配方。";
    openModal(`
      <section class="modal engineering-modal" role="dialog" aria-modal="true" aria-label="${tab === "线索" ? "线索簿" : "工程与科技"}">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 工程</p>
          <h2>${modalTitle}</h2>
          <p class="modal-lead">${modalLead}</p>
        </header>
        <div class="craft-tabs" role="tablist" aria-label="工程分类">${tabs}</div>
        <div class="craft-search-row">
          <input id="eng-search" class="craft-search" type="search" value="${esc(ui.engSearch || "")}"
            placeholder="搜索当前页的科技、项目或线索…" autocomplete="off" aria-label="搜索当前工程页签">
          <span class="eng-search-count" id="eng-search-count"></span>
        </div>
        <div class="modal-body">${body}<div class="empty-note" id="eng-empty" style="display:none">没有匹配项，换个关键词试试。</div></div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${apPoolText()}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">收起</button>
        </footer>
      </section>`, { type: "engineering", dismissible: true });
    applyEngineeringFilter();
  }

  function onResearchTech(techId) {
    const res = R.researchTech(S, techId);
    if (!res.ok) {
      showToast(res.text || "暂时无法研究。", "bad");
      return;
    }
    closeModal();
    hideOutcome();
    handleOutcome(res);
  }

  function onAdvanceProject(projectId) {
    const res = R.advanceProject(S, projectId);
    if (!res.ok) {
      showToast(res.text || "暂时无法推进项目。", "bad");
      return;
    }
    closeModal();
    hideOutcome();
    handleOutcome(res);
  }

  function showHuntModal() {
    const origin = R.getOrigin(S);
    const offers = R.getHuntOffers(S);
    const weaponInfo = R.getHuntWeaponInfo(S);
    const weaponBonus = weaponInfo.bonus || 0;
    const gate = D.meta.huntGate;
    const weaponParts = weaponInfo.parts || [];
    const weaponText = weaponInfo.id
      ? `${weaponParts.length > 1
        ? `武器：${weaponParts.map(p => `${p.name} +${Math.round(p.bonus * 100)}%`).join(" + ")} = `
        : `${weaponInfo.def.name} 加成 `}+${Math.round(weaponBonus * 100)}%${weaponInfo.ammoCost ? " · 弹药 −1" : ""}`
      : "没有武器";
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
          <div class="beast-loot">基础反伤 <b>${recoil}</b> 点，实际按弓箭、兽皮护甲与出身减免<br>剥皮 ${R.hasTool(S, "knife") ? "必定成功" : "70% 成功"}</div>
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
          <p class="modal-lead">狩猎必定消耗 1 行动点。胜率不足 55% 的猎物无法出手；失败会按威胁档反伤并负伤 3 天，期间无法再次狩猎。已拥有的可用狩猎武器加成会累加；猎枪需要 1 发弹药才能计入。</p>
        </header>
        <div class="modal-body">
          <div class="hunt-meta">
            <span class="tag tag-grade">${esc(weaponText)}</span>
            <span class="tag tag-grade">肉类识别：${pct(S.abilities.meat * 0.5)} 额外分肉</span>
            ${origin.meatBonus ? `<span class="tag tag-grade">屠夫：获肉 +${origin.meatBonus}</span>` : ""}
            ${origin.recoilMult ? `<span class="tag tag-grade">屠夫：反伤 ×${origin.recoilMult}</span>` : ""}
            ${R.hasTool(S, "bow") ? `<span class="tag tag-grade">弓箭：反伤 ×0.75</span>` : ""}
            ${R.hasTool(S, "armor") ? `<span class="tag tag-grade">兽皮护甲：反伤 ×0.8</span>` : ""}
          </div>
          <div class="hunt-grid">${cards}</div>
          <p class="hunt-foot-note">${icon("warning")} 狩猎成功获得的生肉只能保存 2 天；有火时可以烤熟再吃，有熏肉架时可以熏制保存 6 天。</p>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${apPoolText()}</span>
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
              <button class="btn btn-primary btn-small" data-cmd="treat-method" data-arg="${o.method}" ${canDo ? "" : "disabled"}>${o.method === "fieldDressing" ? "包扎" : "治疗"} · 1 AP</button>
            </div>
          </div>`;
      }).join("");
      return `<div class="treat-group"><h4>${esc(label)}</h4><div class="option-list">${cards}</div></div>`;
    };
    const html = group("field", "应急包扎") + group("injury", "处理负伤") + group("sickness", "处理疾病");
    openModal(`
      <section class="modal treat-modal" role="dialog" aria-modal="true" aria-label="治疗">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 治疗</p>
          <h2>处理伤势与疾病</h2>
          <p class="modal-lead">治疗消耗 1 行动点。绷带可治愈负伤，也可在无伤但体力未满时应急包扎（+${D.meta.fieldDressingHeal} 体力）；抗生素用于治愈疾病。煎服草药失败时只损失 1 份草药并保留疾病。</p>
        </header>
        <div class="modal-body">${html}</div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${apPoolText()}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">再等等</button>
        </footer>
      </section>`, { type: "treat", dismissible: true });
  }

  function showSignalGunModal() {
    if (!S || S.over) return;
    if (!R.hasTool(S, "signalGun")) { showToast("需要军用信号枪。", "bad"); return; }
    if ((S.res.ammo || 0) <= 0) { showToast("没有弹药。", "bad"); return; }
    const flags = S.flags || {};
    const stageIndex = (S.projects && S.projects.tideBeacon) || 0;
    const beacon = R.getProjectRows(S).find(p => p.id === "tideBeacon");
    const options = [
      {
        id: "deter", name: "威慑下一次夜袭 / 野兽", icon: "paw",
        desc: "打出一发信号弹，让夜里的野兽退回黑暗。下一次会发生的夜袭/野兽袭击将被吓退。",
        available: !flags.signalDeter,
        reason: flags.signalDeter ? "已有待生效的威慑" : ""
      },
      {
        id: "beacon", name: "推进听潮信标", icon: "map",
        desc: "按照听潮台的频率打出信号，让下一次听潮信标阶段少花 1 AP（每阶段限 1 次）。",
        available: !!(S.tech && S.tech.R1) && beacon && !beacon.complete
          && !(flags.signalBeaconBonus && flags.signalBeaconBonusStage === stageIndex),
        reason: !(S.tech && S.tech.R1) ? "尚未开启听潮信标项目"
          : (beacon && beacon.complete) ? "听潮信标已经完成"
            : (flags.signalBeaconBonus && flags.signalBeaconBonusStage === stageIndex) ? "本阶段已经助推过"
              : ""
      },
      {
        id: "clue", name: "照明搜查", icon: "star",
        desc: "用照明弹看清周围的痕迹，让下一次搜查/逛逛额外发现 1 条线索。",
        available: !flags.signalClue,
        reason: flags.signalClue ? "下一次搜查已经带有额外线索" : ""
      }
    ];
    const cards = options.map(opt => {
      const can = opt.available && S.ap > 0;
      return `
        <div class="option-card ${opt.available ? "" : "is-disabled"}">
          <span class="option-icon">${icon(opt.icon)}</span>
          <div>
            <div class="option-title">${esc(opt.name)}</div>
            <div class="option-desc">${esc(opt.desc)}${opt.available ? "" : "（" + esc(opt.reason) + "）"}</div>
          </div>
          <div class="option-side">
            <span class="chance-pill">1 弹药</span>
            <button class="btn btn-primary btn-small" data-cmd="signal-gun" data-arg="${opt.id}" ${can ? "" : "disabled"}>发射 · 1 AP</button>
          </div>
        </div>`;
    }).join("");
    openModal(`
      <section class="modal signalgun-modal" role="dialog" aria-modal="true" aria-label="使用军用信号枪">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">出身工具 · 退役军人的军用信号枪</p>
          <h2>打出哪一种信号？</h2>
          <p class="modal-lead">每次发射消耗 1 AP 与 1 发弹药。三种效果不会叠加；当前弹药 ${S.res.ammo || 0} 发。</p>
        </header>
        <div class="modal-body"><div class="option-list">${cards}</div></div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${apPoolText()}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">收起</button>
        </footer>
      </section>`, { type: "signalGun", dismissible: true });
  }

  function onSignalGunMode(mode) {
    const res = R.doAction(S, "signalGun", { mode });
    if (!res.ok) { showToast(res.text || "无法发射信号枪。", "bad"); return; }
    closeModal();
    hideOutcome();
    handleOutcome(res);
  }

  function showNativeModal(npcId) {
    if (!S || S.over) return;
    const info = R.getNativeInfo(S);
    const contact = info.contact;
    let body = "";
    if (!contact) {
      body = `
        <div class="gather-box">
          <div class="gather-title">${icon("paw")}尚未接触</div>
          <p class="gather-note">你还没有正式遇见屿民。先去鸣溪谷（潮谷）或听潮顶逛逛；潮谷的梯田边有人生活。</p>
        </div>
        <div class="empty-note">遇到他们之后，这里会显示关系、交易和请教。</div>`;
    } else {
      const npcs = info.npcs || [];
      const selectedId = npcId && npcs.some(n => n.id === npcId)
        ? npcId
        : (ui.nativeNpc && npcs.some(n => n.id === ui.nativeNpc) ? ui.nativeNpc : (npcs[0] && npcs[0].id));
      const selected = npcs.find(n => n.id === selectedId) || npcs[0];
      ui.nativeNpc = selectedId;
      const n1Missing = !(S.tech && S.tech.N1);
      const globalBlock = n1Missing || info.conflict;
      const relationBox = `
        <div class="gather-box">
          <div class="gather-title">${icon("paw")}屿民关系 · ${esc(info.stage)}（${info.relation}）${info.conflict ? " · 存在冲突" : ""}</div>
          <p class="gather-note">关系会随交易、请教和共祭变化；前几次交易会提升关系。选择下方的屿民查看各自的交易与请教。</p>
        </div>`;
      const callouts = [];
      if (info.conflict) {
        const canReconcile = info.reconcile.available && S.ap > 0;
        callouts.push(`<div class="callout is-warn">${icon("warning")}<span>当前存在冲突：${esc(info.reconcile.reason || "可以进行和解")}。${info.reconcile.available ? `消耗 ${info.reconcile.costItems.map(c => `${esc(c.name)} ×${c.need}`).join("、")}，1 AP。` : ""}</span><button class="btn btn-secondary btn-small" data-cmd="native-reconcile" ${canReconcile ? "" : "disabled"}>尝试和解</button></div>`);
      }
      if (n1Missing) {
        callouts.push(`<div class="callout">${icon("map")}<span>还需要在工程面板研究「潮汐手语」，才能和屿民交易与请教。</span></div>`);
      }
      const tabs = npcs.map(npc => `
        <button class="native-tab ${npc.id === selected.id ? "is-active" : ""}" type="button"
          data-cmd="native-npc" data-arg="${npc.id}" role="tab" aria-selected="${npc.id === selected.id}">
          ${icon(npc.icon)}<span>${esc(npc.name)}</span>
        </button>`).join("");
      const offers = selected.offers.map(offer => {
        const cost = offer.costItems.map(c => `<span class="cost-chip ${c.ok ? "" : "lack"}">${icon(c.icon)}${esc(c.name)} ${c.have}/${c.need}</span>`).join("");
        const gain = offer.gainItems.map(g => `<span class="cost-chip">${icon(g.icon)}${esc(g.name)} +${g.count}</span>`).join("");
        const can = offer.available && S.ap > 0;
        const showReason = offer.reason && !globalBlock && !(offer.reason.includes("潮汐手语") || offer.reason.includes("冲突"));
        return `
          <div class="native-offer ${can ? "" : "is-disabled"}">
            <div class="native-offer-main">
              <div class="native-offer-head"><b>${esc(offer.name)}</b><span class="tag">剩余 ${offer.count}/${offer.limitCount}</span></div>
              <p class="native-offer-desc">${esc(offer.desc)}</p>
              <div class="native-offer-flow">
                <span class="native-flow-label">付出</span>${cost}
                <span class="native-flow-arrow">→</span>
                <span class="native-flow-label">获得</span>${gain}
              </div>
            </div>
            <div class="native-offer-action">
              <button class="btn btn-primary btn-small" data-cmd="native-trade" data-arg="${selected.id}:${offer.id}" ${can ? "" : "disabled"}>交易 · 1 AP</button>
              ${showReason ? `<span class="recipe-reason">${esc(offer.reason)}</span>` : ""}
            </div>
          </div>`;
      }).join("");
      const teach = selected.teaches;
      const teachCan = teach.available && S.ap > 0;
      const teachReason = teach.reason && !globalBlock && !(teach.reason.includes("潮汐手语") || teach.reason.includes("冲突")) ? teach.reason : "";
      const teachRow = `
        <div class="native-offer native-teach ${teachCan ? "" : "is-disabled"}">
          <div class="native-offer-main">
            <div class="native-offer-head"><b>请教 · ${esc(teach.name)}</b>${teach.relationMin ? `<span class="tag">关系 ≥ ${teach.relationMin}</span>` : ""}</div>
            <p class="native-offer-desc">${esc(teach.desc)}</p>
            <p class="native-teach-note">${teach.learned ? "已学会；这类知识不会重复消耗行动点。" : "成功请教后关系 +10，并记录对应线索。"}</p>
          </div>
          <div class="native-offer-action">
            <button class="btn btn-secondary btn-small" data-cmd="native-learn" data-arg="${selected.id}:${teach.id}" ${teachCan ? "" : "disabled"}>${teach.learned ? "已学会" : "请教 · 1 AP"}</button>
            ${teachReason ? `<span class="recipe-reason">${esc(teachReason)}</span>` : ""}
          </div>
        </div>`;
      body = relationBox + callouts.join("") + `
        <div class="native-tabs" role="tablist" aria-label="选择屿民">${tabs}</div>
        <div class="native-detail">
          <div class="native-profile">
            <span class="native-avatar">${icon(selected.icon)}</span>
            <div>
              <h3>${esc(selected.name)}<span class="tag">${esc(selected.role)}</span></h3>
              <p>${esc(selected.desc)}</p>
            </div>
          </div>
          <section class="native-section">
            <div class="native-section-head"><h4>交易</h4><span>每次 1 AP · 前 3 次交易提升关系</span></div>
            <div class="native-offers">${offers || `<div class="empty-note">这位屿民暂时没有可交易的东西。</div>`}</div>
          </section>
          <section class="native-section">
            <div class="native-section-head"><h4>请教</h4><span>每次 1 AP · 关系 +10</span></div>
            <div class="native-offers">${teachRow}</div>
          </section>
        </div>`;
    }
    openModal(`
      <section class="modal native-modal" role="dialog" aria-modal="true" aria-label="屿民关系">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">潮谷 · 屿民</p>
          <h2>屿民关系</h2>
          <p class="modal-lead">澜婆、阿汐、石生和岚各有自己的事务。选择一位屿民查看交易与请教；关系会随交易、请教和共祭提升。</p>
        </header>
        <div class="modal-body">${body}</div>
        <footer class="modal-foot">
          <span class="foot-note">当前行动点：${apPoolText()}</span>
          <button class="btn btn-ghost btn-small" data-cmd="close-modal">收起</button>
        </footer>
      </section>`, { type: "native", dismissible: true });
  }

  function onNativeTrade(arg) {
    const [npcId, offerId] = String(arg || "").split(":");
    const res = R.tradeNative(S, npcId, offerId);
    if (!res.ok) { showToast(res.text || "现在不能交易。", "bad"); return; }
    closeModal();
    hideOutcome();
    handleOutcome(res);
  }
  function onNativeLearn(arg) {
    const [npcId, knowledgeId] = String(arg || "").split(":");
    const res = R.learnNative(S, npcId, knowledgeId);
    if (!res.ok) { showToast(res.text || "现在不能请教。", "bad"); return; }
    closeModal();
    hideOutcome();
    handleOutcome(res);
  }
  function onNativeReconcile() {
    const res = R.reconcileNative(S);
    if (!res.ok) { showToast(res.text || "现在不能和解。", "bad"); return; }
    closeModal();
    hideOutcome();
    handleOutcome(res);
  }

  /* =========================================================
     晚餐与夜晚
     ========================================================= */
  function mealEffectsHtml(p) {
    const parts = [];
    parts.push(`<span class="${p.healHalved ? "neg" : ""}">体力 +${p.heal}${p.healHalved ? "（减半）" : ""}</span>`);
    if (p.protein) parts.push(`<span>蛋白质 +${p.protein}</span>`);
    if (p.fat) parts.push(`<span>脂肪 +${p.fat}</span>`);
    if (p.stress) parts.push(`<span>压力 ${p.stress}</span>`);
    return parts.join("");
  }
  function mealCardHtml(p) {
    const tags = [];
    tags.push(`<span class="tag tag-cooked">${esc(p.methodLabel)}</span>`);
    if (p.kind !== "fruit" && p.grade && p.grade !== "-") tags.push(`<span class="tag tag-grade">${esc(p.grade)} 级</span>`);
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
    const res = R.beginNight(S, foodId === null || foodId === undefined ? null : Number(foodId));
    if (!res.ok) { showToast(res.message || "无法结束今天。", "bad"); return; }
    closeModal();
    hideOutcome();
    if (res.phase === "raid") {
      ui.raid = { partial: res };
      ui.night = null;
      renderAll();
      showRaidModal();
      return;
    }
    finalizeNight(res);
  }

  function finalizeNight(res) {
    ui.raid = null;
    ui.night = { steps: res.steps, endedDay: res.endedDay };
    persistCurrent();
    renderAll();
    const incidents = res.steps.filter(step => step.random && !step.handled);
    if (!S.over && incidents.length) {
      showNightReport(incidents);
      return;
    }
    showSettlementModal();
  }

  function showRaidModal() {
    if (!ui.raid || !S) return;
    const weapon = eventWeapon();
    const options = R.getRaidOptions(S);
    const cards = options.map(opt => {
      const tag = opt.guaranteed ? "必定引开" : (opt.available ? `防守成功率 ${pct(opt.chance)}` : "不可用");
      const preview = opt.id === "food"
        ? (opt.available ? `消耗 ${opt.sacrifice} ×1 · 压力 +10` : opt.reason)
        : (opt.id === "fire"
          ? (opt.available ? `无需消耗物资 · 防守成功率 ${pct(opt.chance)}` : opt.reason)
          : `无需消耗物资 · 失败伤害 ${R.getShelterRaidDamage(S)}`);
      return `
        <button class="event-choice ${opt.available ? (opt.id === "hold" ? "risky" : "safe") : "is-disabled"}" data-cmd="raid-choice" data-arg="${opt.id}" ${opt.available ? "" : "disabled"}>
          <span class="choice-head"><strong>${esc(opt.name)}</strong><em>${esc(tag)}</em></span>
          <p>${esc(opt.desc)}</p>
          <span class="choice-foot"><span class="choice-preview">${esc(preview)}</span></span>
        </button>`;
    }).join("");
    openModal(`
      <section class="modal event-modal raid-modal" role="dialog" aria-modal="true" aria-label="野兽夜袭">
        <div class="event-hero">
          <img src="assets/art/scenes/camp.webp" alt="">
          <div class="event-hero-shade"></div>
          <div class="event-hero-copy">
            <p class="eyebrow">夜间随机事件</p>
            <h2>野兽夜袭</h2>
          </div>
        </div>
        <div class="modal-body">
          <p class="event-text">营地外传来低沉的吼声，一双眼睛在夜色里发亮。你必须马上决定怎么应对。这一步不消耗行动点。</p>
          <div class="event-inv" aria-label="当前守备">
            <span class="event-inv-title">当前守备</span>
            <span class="event-inv-item ${S.fire ? "is-ok" : "is-missing"}">${icon("fire")}<span>火种</span><b>${S.fire ? "燃烧中" : "已熄灭"}</b></span>
            <span class="event-inv-item ${S.shelter >= 1 ? "is-ok" : "is-info"}">${icon("shelter")}<span>居所</span><b>${S.shelter >= 1 ? "已建" : "未建"}</b></span>
            <span class="event-inv-item ${weapon ? "is-ok" : "is-missing"}">${icon(weapon ? weapon.icon : "warning")}<span>武器</span><b>${weapon ? weapon.name : "无"}</b></span>
            <span class="event-inv-item ${S.foods.length ? "is-info" : "is-missing"}">${icon("meat")}<span>食物</span><b>${foodCount()} 份</b></span>
          </div>
          <div class="event-choices">${cards}</div>
        </div>
      </section>`, { type: "raid", dismissible: false });
  }

  function onRaidChoice(choiceId) {
    if (!ui.raid) return;
    const res = R.resolveNightRaid(S, choiceId, ui.raid.partial);
    if (!res.ok) { showToast(res.text || "这个应对方式现在不可用。", "bad"); return; }
    closeModal();
    finalizeNight(res);
  }

  function showNightReport(incidents) {
    const endedDay = ui.night ? ui.night.endedDay : S.day;
    const cards = incidents.map(step => `
      <div class="night-event-card ${esc(step.tone || "neutral")}">
        <span class="night-event-icon">${icon(step.icon)}</span>
        <div class="night-event-main">
          <div class="night-event-head"><strong>${esc(step.title)}</strong><span class="step-random">随机事件</span></div>
          <p>${esc(step.text)}</p>
          ${step.lines && step.lines.length ? `<div class="step-lines">${step.lines.map(line => `<span>${esc(line)}</span>`).join("")}</div>` : ""}
        </div>
      </div>`).join("");
    openModal(`
      <section class="modal night-report-modal" role="dialog" aria-modal="true" aria-label="夜间随机事件">
        <header class="modal-head">
          <p class="eyebrow">第 ${endedDay} 天 · 夜间随机事件</p>
          <h2>夜色里的动静</h2>
          <p class="modal-lead">除了日常的消耗，这个夜晚还发生了一些意料之外的事。它们不是普通的结算条目。</p>
        </header>
        <div class="modal-body"><div class="night-event-list">${cards}</div></div>
        <footer class="modal-foot">
          <span class="foot-note">${icon("check")} 进度已自动保存</span>
          <button class="btn btn-primary" data-cmd="night-report-continue">查看夜晚结算 →</button>
        </footer>
      </section>`, { type: "nightReport", dismissible: false });
  }

  function showSettlementModal() {
    const night = ui.night;
    if (!night) return;
    const over = S.over;
    const stepsHtml = night.steps.map((step, i) => `
      <div class="night-step ${esc(step.tone || "neutral")}" style="animation-delay:${Math.min(i * 35, 350)}ms">
        <span class="step-icon">${icon(step.icon)}</span>
        <div>
          <strong>${esc(step.title)}${step.random ? `<span class="step-random">随机事件</span>` : ""}</strong>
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
      headTitle = `你撑过了第 ${S.goalDay} 天`;
      headLead = "晨光穿过海雾，海平线上出现了一艘船的影子。";
      buttonLabel = "查看结局";
    }
    if (over && over.type === "dead") {
      summary = `<span>死因：${esc(over.cause)}</span><span>止步第 ${over.day} 天</span>`;
    } else if (over && over.type === "win") {
      summary = `<span>存活 ${S.goalDay} 天</span><span>${S.goalDay === 14 ? "垂直切片通关" : "到达本局目标日"}</span>`;
    } else {
      summary = `<span>第 ${S.day} 天 · 行动点 ${apPoolText()}</span><span>体力 ${fmtHp()}</span><span>${foodCount()} 份食物</span>`;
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
  function eventWeapon() {
    const id = ["spear", "bow", "knife"].find(key => R.hasTool(S, key));
    return id ? { id, name: D.tools[id].name, icon: D.tools[id].icon } : null;
  }

  function eventBagChip() {
    const free = R.getInventoryFree(S);
    return { icon: "supply", label: "背包空位", value: `${free}/${R.getInventoryCap(S)}`, tone: free > 0 ? "info" : "missing" };
  }

  /* 事件弹层只展示与当前事件相关的随身物品，避免被场景/背包面板遮挡后看不清。 */
  function eventSupplyItems(evId) {
    const count = key => (S.res && S.res[key]) || 0;
    const items = [];
    const addRes = (key, need = 1) => {
      const def = D.resources[key];
      items.push({ icon: def.icon, label: def.name, value: `×${count(key)}`, tone: count(key) >= need ? "ok" : "missing" });
    };
    const weapon = eventWeapon();
    if (evId === "storm") {
      items.push({ icon: "shelter", label: "居所", value: S.shelter >= 1 ? "已建" : "未建", tone: S.shelter >= 1 ? "ok" : "info" });
      items.push({ icon: "wood", label: "木材", value: `×${count("wood")}`, tone: S.shelter >= 1 ? "info" : (count("wood") >= 2 ? "ok" : "missing") });
    } else if (evId === "fever") {
      addRes("herb", 1);
      addRes("antibiotic", 1);
    } else if (evId === "scratch") {
      addRes("bandage", 1);
      addRes("herb", 1);
    } else if (evId === "tracks") {
      items.push({ icon: weapon ? weapon.icon : "warning", label: "武器", value: weapon ? weapon.name : "无", tone: weapon ? "ok" : "missing" });
      items.push({ icon: "trap", label: "陷阱", value: `${S.traps || 0} 个`, tone: "info" });
      items.push(eventBagChip());
    } else if (evId === "berries" || evId === "wreckedBoat") {
      items.push(eventBagChip());
    }
    if (D.storyEvents && D.storyEvents[evId]) items.push(eventBagChip());
    return items;
  }

  function eventChoiceNeed(evId, choiceId) {
    const count = key => (S.res && S.res[key]) || 0;
    const weapon = eventWeapon();
    if (evId === "storm") {
      if (choiceId === "reinforce") {
        if (S.shelter >= 1) return { icon: "shelter", tone: "ok", text: "居所已建 · 无消耗" };
        if (count("wood") >= 2) return { icon: "wood", tone: "ok", text: `持有木材 ×${count("wood")} · 够加固` };
        return { icon: "wood", tone: "missing", text: `木材 ${count("wood")}/2 · 不足` };
      }
      return { icon: "check", tone: "info", text: "无物资消耗" };
    }
    if (evId === "fever") {
      if (choiceId === "herbal") return count("herb") > 0
        ? { icon: "herb", tone: "ok", text: `持有草药 ×${count("herb")}` }
        : { icon: "herb", tone: "missing", text: "缺少草药" };
      if (choiceId === "antibiotic") return count("antibiotic") > 0
        ? { icon: "medicine", tone: "ok", text: `持有抗生素 ×${count("antibiotic")}` }
        : { icon: "medicine", tone: "missing", text: "缺少抗生素" };
    }
    if (evId === "scratch") {
      if (choiceId === "bandage") return count("bandage") > 0
        ? { icon: "bandage", tone: "ok", text: `持有绷带 ×${count("bandage")}` }
        : { icon: "bandage", tone: "missing", text: "缺少绷带" };
      if (choiceId === "herb") return count("herb") > 0
        ? { icon: "herb", tone: "ok", text: `持有草药 ×${count("herb")}` }
        : { icon: "herb", tone: "missing", text: "缺少草药" };
    }
    if (evId === "tracks") {
      if (choiceId === "avoid") return { icon: "trap", tone: S.traps > 0 ? "ok" : "info", text: S.traps > 0 ? `陷阱 ${S.traps} 个` : "暂无陷阱" };
      if (choiceId === "track") return weapon
        ? { icon: weapon.icon, tone: "ok", text: `${weapon.name} · 可追踪` }
        : { icon: "warning", tone: "missing", text: "缺少武器" };
    }
    if (evId === "berries" || evId === "wreckedBoat") {
      const free = R.getInventoryFree(S);
      return { icon: "supply", tone: free > 0 ? "info" : "missing", text: free > 0 ? `背包空位 ${free}` : "背包已满" };
    }
    return null;
  }

  function showEvent() {
    const ev = R.getPendingEvent(S);
    if (!ev) return;
    const supplies = eventSupplyItems(ev.id);
    const supplyHtml = supplies.length ? `
      <div class="event-inv" aria-label="事件相关随身物品">
        <span class="event-inv-title">随身物品</span>
        ${supplies.map(item => `<span class="event-inv-item is-${item.tone}">${icon(item.icon)}<span>${esc(item.label)}</span><b>${esc(item.value)}</b></span>`).join("")}
      </div>` : "";
    const choices = ev.choices.map(c => {
      const chance = R.getEventChoiceChance(S, ev.id, c.id);
      const em = chance >= 1 ? "无风险" : (chance > 0 ? `${Math.round(chance * 100)}% 成功` : "无风险");
      const detailText = c.risk || c.preview || "";
      const detailHtml = multiline(detailText);
      const detail = c.tone === "risky"
        ? `<span class="choice-risk">${detailHtml}</span>`
        : `<span class="choice-preview">${multiline(c.preview || c.risk || "")}</span>`;
      const need = eventChoiceNeed(ev.id, c.id);
      const needHtml = need ? `<span class="choice-need is-${need.tone}">${icon(need.icon)}${esc(need.text)}</span>` : "";
      return `
        <button class="event-choice ${esc(c.tone || "safe")}" data-cmd="event-choice" data-arg="${esc(c.id)}">
          <span class="choice-head"><strong>${esc(c.title)}</strong><em>${esc(em)}</em></span>
          <p>${esc(c.desc)}</p>
          <span class="choice-foot">${detail}${needHtml}</span>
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
          ${supplyHtml}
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
      if (S.pendingEvent) showEvent();
      else maybeFinishAutomationStage();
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
    const season = R.getSeason(S);
    return `
      <section class="modal help-modal" role="dialog" aria-modal="true" aria-label="玩法说明">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">生存手册</p>
          <h2>荒岛求生 365 天 · 玩法说明</h2>
          <p class="modal-lead">这是一个手绘场景 × 纸艺界面的轻量荒岛生存经营游戏。你从随机落地季上岛，经历四季轮转，用采集、建造、科技、项目、屿民关系和故事活到第 365 天的归潮日；存活就一定有救援，不同路线通往不同结局。落地季在春、夏、秋中按种子随机；场景里的浮木堆、火堆和热点可以直接点击，上方地点标签的副标题写着那里能做什么。</p>
        </header>
        <div class="modal-body">
          <div class="help-sources">
            <h4>${icon("map")}材料与食物在哪里获取</h4>
            <table class="help-table"><tbody>${D.materialSources.map(row => `<tr><td>${icon(row.icon)}${esc(row.name)}</td><td>${esc(row.sources)}</td></tr>`).join("")}</tbody></table>
          </div>
          <div class="help-sources">
            <h4>${icon("supply")}背包物品怎么用</h4>
            <table class="help-table"><tbody>${D.itemUses.map(row => `<tr><td>${icon(row.icon)}${esc(row.name)}</td><td>${esc(row.uses)}</td></tr>`).join("")}</tbody></table>
          </div>
          <div class="help-grid">
            <div class="help-card">
              <h4>${icon("star")}本局落地季</h4>
              <p>落地季：<b>${esc(season.label)}</b>。当前是<b>${esc(season.label)}</b>（${esc(season.desc)}）。四季每 91 天轮转，全年 365 天。夏夜每天需要 2 份淡水；冬季鲸眠月没有火/居所/皮毯保暖会失温。</p>
            </div>
            <div class="help-card">
              <h4>${icon("ap")}每天 3–5 行动点</h4>
              <p>每天基础 3 点行动点（AP），居所升到 Lv2/Lv3 后每日行动点提高到 4/5 点；当前共有 ${Object.keys(D.actions).length} 种行动。每个行动消耗 1 AP；启动期用完后点击「结束今日」安排晚餐并入夜。自动化阶段改为每 10 天一个阶段、用阶段 AP 池结算。出身专属配方从第 2 天起在制作面板的「出身」页签开放。</p>
            </div>
            <div class="help-card">
              <h4>${icon("craft")}工程、科技与项目</h4>
              <p>页面顶栏的「工程」打开科技与项目面板，旁边的「线索」打开线索簿；工程面板顶部有搜索框，可搜索当前页签的科技、项目或已发现线索。科技现有 ${Object.keys(D.tech).length} 个节点：24 个公共节点和 8 个出身节点；S1–S3 解锁自动设施，S4/S5/S6 解锁 T2 的引水渠/药圃/夜巡铃，S7 是 T3 自动工坊；E1/E2/E5 探索科技分别解锁鸣溪谷、听潮顶与潮下洞，R4 是旧船整备，N1 是潮汐手语。集雨器 Lv2、自动渔网、菜圃、自动炊事台、生火装置 Lv2 齐全后，会在第 15 天起的下一个黎明进入自动化；渔夫也可以用潮汐渔网替代自动渔网。项目板有 ${Object.keys(D.projects).length} 条长线项目，每阶段消耗 AP 和材料，完成阶段会写入路线旗标并触发故事。默认新局目标是第 365 天；第 365 天存活必定触发救援结局。</p>
            </div>
            <div class="help-card">
              <h4>${icon("paw")}屿民与潮谷</h4>
              <p>第一次在鸣溪谷搜查会遇见屿民；关系从 −100 到 100，分为敌对、警惕、中立、友善、同盟（未接触时单独显示）。初次接触可以选择放下工具、等待或拿走鲸骨；拿走鲸骨会获得 1 份鲸骨但关系 −20 并进入冲突。冲突期间不能交易或请教，可以消耗 1 AP 与 2 份线材尝试和解。研究 N1「潮汐手语」后，可以在屿民面板顶部选择澜婆、阿汐、石生或岚，查看各自的「交易」与「请教」；每笔交易按付出 → 获得展示，研究/冲突门槛只全局提示一次。每次请教提升 10 关系并揭示对应知识。</p>
            </div>
            <div class="help-card">
              <h4>${icon("map")}线索簿与线索用途</h4>
              <p>页面顶栏的「线索」按钮（或工程面板的「线索」页签）会列出已发现线索的来源、用途和对应的科技研究；顶部的搜索框可搜索当前页签，线索搜索只匹配已发现条目，未发现的线索只显示占位，不会提前显示名称、来源或可能解锁的内容。部分线索会提供永久被动（例如让陶土采集或采石额外 +1）。科技缺少线索时，会提示去哪个区域搜查/逛逛，但不会提前透露线索名称。</p>
            </div>
            <div class="help-card">
              <h4>${icon("star")}出身专属工具与据点</h4>
              <p>八个出身各有一个专属工具和一个据点配方：退役军人（信号枪、观察哨）、猎人（猎枪、猎具棚）、医生（采药剪、简易药房）、渔夫（鱼篓、潮汐渔网）、石匠（石匠凿、石工坊）、农夫（深耕锄、育苗棚）、探险家（望远镜、测绘站）、屠夫（剔骨刀、熏腌坊）。这些配方不占背包，工具可长期持有；观察哨/猎具棚制作弹药，药房自动治疗，育苗棚产种子，测绘站标线索，熏腌坊延长保存并自动加工。采集加成：石匠采石额外 +1，探险家剥藤额外 +1；石匠凿还会让采石再 +1。</p>
            </div>
            <div class="help-card">
              <h4>${icon("fiber")}采集工具与制作面板</h4>
              <p>剥藤与采石基础各 +1。通用工具「藤镰」让剥藤再 +1，「石锤」让采石再 +1，可与石匠/探险家出身加成以及石匠凿叠加；营地可搭建藤蔓棚、采石台，每夜自动采集 1 份线材或石材（自动化阶段按天数结算，背包需有空位）。制作弹层可按当前分类搜索配方、效果或材料，材料获取区可收起/展开；已经拥有的工具、装备、建筑与满级升级会自动隐藏。</p>
            </div>
            <div class="help-card">
              <h4>${icon("map")}${D.locations.length} 个地点</h4>
<p>地点栏会一直显示全部 ${D.locations.length} 个地点；未解锁的地点带虚线边框并标注所需研究，点击会打开“如何前往”的解锁路线说明。${D.locations.map(l => `<b>${esc(l.name)}</b>：${esc(l.desc)}`).join("<br>")}</p>
            </div>
            <div class="help-card">
              <h4>${icon("fire")}火与熟食</h4>
              <p>生火后可以煮水。火种每晚续燃消耗 1 木材；木材不足，火种会在夜里熄灭；生火装置升到 Lv2 后会自动续燃、不再消耗木材。搭好生火装置后，生火时可直接选「营地生火装置」必定成功。有火时，生肉和生鱼会在晚餐时自动烤熟，不会触发生食风险；无火时生食有 20% 概率生病。熏肉架可以制作烟熏食物，Lv2 保存更久。</p>
            </div>
            <div class="help-card">
              <h4>${icon("water")}每晚的消耗</h4>
              <p>入夜消耗 1 份晚餐；淡水在春/秋/冬消耗 1 份、夏季消耗 2 份。缺水 −30 体力；没有晚餐 −20 体力。生肉/生鱼 2 天内可吃，海藻 4 天，块茎 6 天，野果 4 天，开局罐头 30 天、压缩口粮 60 天，烟熏食物 6 天（熏肉架 Lv2 为 9 天；熏腌坊和屠夫科技会进一步延长；获得当天算第 1 天）。</p>
            </div>
            <div class="help-card">
              <h4>${icon("paw")}狩猎与负伤</h4>
              <p>狩猎需要武器。胜率 = 50% + 武力档与威胁档之差 + 可用狩猎武器加成之和，上限 95%；胜率不足 55% 不能出手。石矛/弓箭 +10%、石刀 +5%、猎枪 +25%（每次消耗 1 发弹药）；多件可用武器会累加。失败会按威胁档反伤并负伤 3 天；弓箭与兽皮护甲可减免反伤。</p>
            </div>
            <div class="help-card">
              <h4>${icon("heart")}身体与精神</h4>
              <p>蛋白质、脂肪每天消耗（−8/−6），脂肪低于 20 会营养不良：进食回血减半${season.malnourishedSickPenalty ? `、春季生病概率 +${Math.round(season.malnourishedSickPenalty * 100)}%` : ""}。野果主要提供糖分与体力，不提供蛋白质/脂肪；蛋白质与脂肪来自开局罐头/口粮、肉、鱼、贝类和部分植物。压力 ≥70 时生火/钓鱼/采摘 ×0.9；≥90 时若入夜恢复后仍不低于 90，第二天行动点 −1。休整、营地有火和 S 级肉都能缓解压力。</p>
            </div>
            <div class="help-card">
              <h4>${icon("sick")}疾病与治疗</h4>
              <p>生病每晚 −10 体力并持续 4 天；${season.sickChance ? `${esc(season.label)}每天有 ${Math.round(season.sickChance * 100)}% 概率春寒侵体` : `本季（${esc(season.label)}）没有春寒侵体`}，部分随机事件也会让人生病。抗生素可以立即治愈；草药 ×2 可以治病（医生必定成功，其他人需要草木识别判定，失败只消耗 1 份草药）。负伤可用绷带或 1 份草药治疗；没有负伤但体力未满时，可用绷带应急包扎恢复 ${D.meta.fieldDressingHeal} 体力。治疗消耗 1 AP。</p>
            </div>
            <div class="help-card">
              <h4>${icon("supply")}背包容量与仓库</h4>
              <p>材料和食物每 1 份占 1 格，初始 ${D.meta.inventoryBase} 格；工具与装备不占容量。储物仓库 Lv1 提升到 ${D.meta.inventoryBase + D.buildings.warehouse.levels[1].capacityBonus} 格，Lv2 提升到 ${D.meta.inventoryBase + D.buildings.warehouse.levels[2].capacityBonus} 格。背包满时采集类行动会提示并无法继续获得资源；右上角「整理」可以丢弃资源或食物腾出空间，不消耗行动点。部分夜间或事件收获会因空间不足而装不下。</p>
            </div>
            <div class="help-card">
              <h4>${icon("shelter")}建造与判定</h4>
              <p>建筑和工具制作消耗 1 AP 并需要对应能力判定；失败不损失材料。建好的营地设施可以继续升级：居所 Lv1 每夜恢复 2 体力、夜袭伤害 18；升级到 Lv2/Lv3 后每日行动点提高到 4/5，夜袭伤害降到 10/4；仓库 Lv2 容量到 72 格；集雨器 Lv2 每夜收集 2 淡水；熏肉架 Lv2 的烟熏食物保鲜 9 天；生火装置 Lv2 自动续燃不耗木材。陷阱通过布置更多个来提升产能。工具与装备（弓箭、兽皮护甲、皮毯等）不占容量，可同时持有。</p>
            </div>
            <div class="help-card">
              <h4>${icon("star")}幸运转盘</h4>
              <p>界面右上角「幸运转盘」可以投入任意一种资源、食物或随身工具/装备（一次一种）。资源和食物可调整数量；装备一次 1 件，不能复制：祈愿出现翻倍/三倍时会返还装备，并把多出的倍数折算成随机材料；随机转化则按装备折算份数变成 8 种资源之一。转动转盘不消耗行动点，有约 0.2% 的概率抽中救生船，直接通关。</p>
            </div>
            <div class="help-card">
              <h4>${icon("fish")}鱼种与品质</h4>
              <p>钓鱼会钓到白条、鲤鱼、草鱼、鲈鱼或石斑鱼，品质分为 C/B/A/S。鱼种决定基础鱼肉份数与营养，品质会改变每份属性，A 级及以上还会额外增加鱼肉份数，S 级鱼还能缓解压力。不同鱼种和品质会分开存放在食物列表中。</p>
            </div>
            <div class="help-card">
              <h4>${icon("warning")}夜袭与意外</h4>
              <p>每晚基础有 4% 概率发生野兽夜袭；火种续燃时风险减半。真正发生时，会先弹出专属「野兽夜袭」事件：可以举火驱赶、投食引开或据守营地。防守受武力、武器、防野兽能力与兽皮护甲影响，居所减轻失败伤害。海漂物资、春寒侵体（仅春季）等其他夜间随机事件会先用「夜色里的动静」弹窗提示，再进入夜晚结算。白天还会遇到旧船、暴雨、发热、擦伤、兽踪、陌生果丛等随机事件。</p>
            </div>
            <div class="help-card">
              <h4>${icon("check")}存档与种子</h4>
              <p>每次行动与夜晚结算后都会自动保存；关闭页面后，下次可以从标题页「继续求生」。右上角显示本局种子，同一版本下可复现同一局。默认新局是 365 天四季完整流程：172 个完整版事件节点、天气与季节、T2/T3、设施受损与修缮、多救援结局和出身尾声均已接入。测试/开发入口仍可用 goalDay 运行 14 天切片回归。</p>
            </div>
            <div class="help-card">
              <h4>${icon("star")}替换人物形象</h4>
              <p>可以用自己的图片替换场景里的求生者。建议使用透明背景的竖版 PNG/WebP；图片只保存在本机浏览器，不会上传。默认人物会保留，可随时恢复。换形象后，左侧求生者面板会出现「恢复默认」按钮；也可以在本页直接恢复，或在营地场景的「换形象」按钮继续更换。</p>
              <div class="gather-links" style="margin-top:7px">
                <button class="btn btn-ghost btn-small" data-cmd="portrait-upload">选择图片</button>
                <button class="btn btn-ghost btn-small" data-cmd="portrait-reset">恢复默认</button>
              </div>
            </div>
          </div>
          <div class="help-note">${icon("star")} <b>建议节奏</b>：先保证今晚有火、有水、有饭吃，再考虑扩大储备。不要空着肚子入夜，也不要把所有行动点都花在砍柴上。</div>
          <p class="help-credit">标题、营地、丛林、礁石滩、旧船/暴雨事件与营地道具插画来自 Summer Engine Asset Store（免费 CC0 素材，作者与链接见 docs/credits.md）；鸣溪谷、听潮顶、潮下洞为现有 CC0 原图裁切/调色的开发期场景；默认求生者使用用户提供的三视图素材（正面视图，经裁切与抠图）；54 枚界面图标、界面与动效为本项目自制。</p>
        </div>
        <footer class="modal-foot"><button class="btn btn-secondary btn-small" data-cmd="close-modal">知道了</button></footer>
      </section>`;
  }
  function showHelp() {
    openModal(helpHtml(), { type: "help", dismissible: true });
  }

  function bagRowHtml(opts) {
    return `
      <div class="bag-item-row" title="${esc(opts.title || "")}">
        <span class="bag-item-name">${icon(opts.icon)}<b>${esc(opts.name)}</b>${opts.tags || ""}</span>
        <span class="bag-item-count">×${opts.count}</span>
        <span class="bag-item-actions">
          <button class="btn btn-ghost btn-small" data-cmd="bag-discard" data-arg="${esc(opts.oneArg)}" ${opts.count > 0 ? "" : "disabled"}>丢 1</button>
          <button class="btn btn-ghost btn-small" data-cmd="bag-discard" data-arg="${esc(opts.allArg)}" ${opts.count > 0 ? "" : "disabled"}>全丢</button>
        </span>
      </div>`;
  }

  function bagModalHtml() {
    const cap = R.getInventoryCap(S);
    const used = R.getInventoryUsed(S);
    const useFor = name => (D.itemUses.find(row => row.name === name) || {}).uses || "";
    const resources = D.resourceOrder.map(key => {
      const def = D.resources[key];
      const count = S.res[key] || 0;
      return bagRowHtml({
        icon: def.icon, name: def.name, count, title: useFor(def.name),
        oneArg: `res:${key}:1`, allArg: `res:${key}:all`
      });
    }).join("");
    const foods = S.foods.length ? S.foods.map(f => {
      const name = R.foodName(f);
      const count = f.count || 0;
      return bagRowHtml({
        icon: foodIconFor(f.kind), name, count,
        tags: `${foodStateTag(f)}${foodGradeTag(f)}<span class="bag-item-days">剩 ${R.foodDaysLeft(S, f)} 天</span>`,
        title: "每天晚餐会吃掉 1 份；丢弃后无法恢复。",
        oneArg: `food:${f.id}:1`, allArg: `food:${f.id}:all`
      });
    }).join("") : `<div class="empty-note">背包里没有食物。去丛林采摘、礁石滩钓鱼，或检查陷阱。</div>`;
    return `
      <section class="modal bag-modal" role="dialog" aria-modal="true" aria-label="整理背包">
        ${modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 背包整理</p>
          <h2>腾出一点空间</h2>
          <p class="modal-lead">背包已满时，先丢弃不需要的资源或食物腾出格子，再去采集、建造。丢弃不消耗行动点；工具与装备不占容量。</p>
        </header>
        <div class="modal-body">
          <div class="bag-summary"><span>当前容量 <b>${used} / ${cap}</b></span><span>空位 ${Math.max(0, cap - used)} 格</span><span>每丢 1 份腾出 1 格</span></div>
          <div class="craft-group-title">资源</div>
          <div class="bag-item-list">${resources}</div>
          <div class="craft-group-title">食物</div>
          <div class="bag-item-list">${foods}</div>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">${icon("check")} 物品仍可在治疗、建造/制作、生火煮水与晚餐中使用</span>
          <button class="btn btn-ghost btn-small" data-cmd="help">${icon("supply")}物品用途</button>
          <button class="btn btn-primary btn-small" data-cmd="close-modal">收起</button>
        </footer>
      </section>`;
  }

  function showBagModal(keepScroll) {
    const scroll = keepScroll ? (ui.bagScroll || 0) : 0;
    openModal(bagModalHtml(), { type: "bag", dismissible: true });
    const body = $(".bag-modal .modal-body");
    if (body) body.scrollTop = scroll;
  }

  function onBagDiscard(arg) {
    const body = $(".bag-modal .modal-body");
    ui.bagScroll = body ? body.scrollTop : 0;
    const parts = String(arg || "").split(":");
    const kind = parts[0];
    const key = parts[1];
    const count = parts[2] === "all" ? "all" : Number(parts[2]) || 1;
    const res = kind === "res"
      ? R.discardResource(S, key, count)
      : R.discardFood(S, Number(key), count);
    if (!res.ok) { showToast(res.text, "bad"); return; }
    writeSave(S);
    renderAll();
    showBagModal(true);
    showToast(`${res.name} −${res.count}，腾出 ${res.count} 格。`, "good");
  }

  function rouletteItems() {
    const items = [];
    for (const key of D.resourceOrder) {
      const count = S.res[key] || 0;
      if (count <= 0) continue;
      const def = D.resources[key];
      items.push({ key: `res:${key}`, kind: "res", ref: key, name: def.name, icon: def.icon, count, tags: "" });
    }
    for (const f of S.foods) {
      if ((f.count || 0) <= 0) continue;
      items.push({ key: `food:${f.id}`, kind: "food", ref: f.id, name: R.foodName(f), icon: foodIconFor(f.kind), count: f.count, tags: `${foodGradeTag(f)}${foodStateTag(f)}` });
    }
    for (const equip of R.getRouletteEquips(S)) {
      const uses = equip.equipType === "fire" && equip.uses !== null && equip.uses !== undefined ? ` · 剩 ${equip.uses} 次` : "";
      items.push({
        key: `equip:${equip.equipType}:${equip.id}`, kind: "equip", equipType: equip.equipType, ref: equip.id,
        name: equip.name, icon: equip.icon, count: 1, salvage: equip.salvage,
        tags: `<span class="tag">装备</span><span class="tag">折算 ${equip.salvage} 份${uses}</span>`
      });
    }
    return items;
  }

  function rouletteItem(key) {
    return rouletteItems().find(item => item.key === key) || null;
  }

  function rouletteNormalize() {
    const r = ui.roulette;
    if (!r) return;
    const item = r.selected ? rouletteItem(r.selected) : null;
    if (!item) { r.selected = null; r.qty = 1; return; }
    r.qty = Math.max(1, Math.min(r.qty || 1, item.count));
  }

  function rouletteSegments(r) {
    return r.mode === "convert"
      ? D.roulette.convertPool.map(key => ({ label: D.resources[key].name, short: "", icon: D.resources[key].icon, tone: "info" }))
      : [...D.roulette.wishOutcomes.map(o => ({ label: o.label, short: o.short, icon: "", tone: o.tone })), { label: "救生船", short: "船", icon: "", tone: "rescue" }];
  }
  function rouletteResultIndex(r) {
    if (!r.result) return null;
    if (r.mode === "convert") {
      const index = D.roulette.convertPool.indexOf(r.result.pointerKey);
      return index >= 0 ? index : 0;
    }
    if (r.result.rescue) return D.roulette.wishOutcomes.length;
    const index = D.roulette.wishOutcomes.findIndex(o => o.id === (r.result.outcome && r.result.outcome.id));
    return index >= 0 ? index : 0;
  }
  function rouletteWheelHtml(r) {
    const palette = r.mode === "convert"
      ? ["#8cbf6a", "#4f9c8a", "#e0b25c", "#d47c5a", "#7e9ac9", "#b58fc4", "#c7a46a", "#5b8aa8"]
      : ["#c9563d", "#e0b25c", "#93b678", "#6d95c4", "#7f6a9d"];
    const segments = rouletteSegments(r);
    const n = segments.length;
    const segmentAngle = 360 / n;
    const stops = segments.map((s, i) => `${palette[i % palette.length]} ${(i * 360 / n).toFixed(2)}deg ${((i + 1) * 360 / n).toFixed(2)}deg`);
    const spokes = segments.map((s, i) => {
      const mark = s.icon ? `<img src="${ICONS}${s.icon}.svg" alt="">` : `<span>${esc(s.short || s.label)}</span>`;
      return `<span class="roulette-spoke" style="--a:${((i + 0.5) * segmentAngle).toFixed(2)}deg"><span class="roulette-mark is-${s.tone}">${mark}</span></span>`;
    }).join("");
    const targetIndex = (r.result && (r.spinning || r.reveal)) ? rouletteResultIndex(r) : null;
    const targetAngle = targetIndex === null ? null : 3 * 360 - (targetIndex + 0.5) * segmentAngle;
    const hubLabel = r.reveal && r.result
      ? (r.result.outcome.id === "convert" ? "转化" : (r.result.outcome.short || r.result.outcome.label || "结果"))
      : (r.mode === "convert" ? "转化" : "祈愿");
    return `
      <div class="roulette-stage">
        <span class="roulette-pointer" aria-hidden="true"></span>
        <div class="roulette-wheel ${r.spinning ? "is-spinning" : ""}" aria-hidden="true">
          <div class="roulette-disc" ${targetIndex === null ? "" : `data-target-index="${targetIndex}" data-target-label="${esc(segments[targetIndex].label)}"`} style="background: conic-gradient(${stops.join(", ")});${targetAngle === null ? "" : ` --final-angle:${targetAngle.toFixed(2)}deg; --spin-to:${targetAngle.toFixed(2)}deg;`}">${spokes}</div>
          <div class="roulette-hub"><span class="roulette-hub-label">${esc(hubLabel)}</span></div>
        </div>
      </div>`;
  }

  function rouletteModalHtml() {
    const r = ui.roulette;
    const items = rouletteItems();
    if (r.selected && !items.some(item => item.key === r.selected)) { r.selected = null; r.qty = 1; }
    rouletteNormalize();
    const picked = r.selected ? rouletteItem(r.selected) : null;
    const itemHtml = items.length ? items.map(item => `
      <button class="roulette-item ${r.selected === item.key ? "is-selected" : ""}" data-cmd="roulette-select" data-arg="${esc(item.key)}" ${r.spinning ? "disabled" : ""}>
        <span class="roulette-item-name">${icon(item.icon)}<b>${esc(item.name)}</b>${item.tags}</span>
        <span class="roulette-item-count">${item.kind === "equip" ? "1 件" : `×${item.count}`}</span>
      </button>`).join("") : `<div class="empty-note">背包里没有可以投入的物品。</div>`;
    const odds = r.mode === "convert"
      ? "每 1 份投入物品随机变成 8 种资源之一；装备按折算份数参与；0.2% 救生船直接通关。"
      : "先判定 0.2% 救生船；否则：空 40% · 原样 30% · ×2 20% · ×3 10%。装备不会被复制，多倍会折算成随机材料。";
    const resultHtml = r.reveal && r.result
      ? `<div class="roulette-result is-${r.result.tone || "neutral"}"><h3>${esc(r.result.title)}</h3><p>${esc(r.result.text || "")}</p>${r.result.lines && r.result.lines.length ? `<ul>${r.result.lines.map(line => `<li>${esc(line)}</li>`).join("")}</ul>` : ""}</div>`
      : `<div class="roulette-result is-neutral"><p>${r.spinning ? "转盘正在旋转……" : "选一种物品投入，再转动转盘。可能是失去、原样、翻倍或大丰收。"}</p></div>`;
    const pickHtml = picked
      ? `<div class="roulette-pick">
          <div class="roulette-pick-label">本次投入 <b>${esc(picked.name)}</b> <span class="roulette-pick-qty">×${r.qty}</span></div>
          <div class="roulette-qty-btns">
            <button class="btn btn-ghost btn-small" type="button" data-cmd="roulette-qty" data-arg="minus" ${r.spinning || r.qty <= 1 ? "disabled" : ""}>−1</button>
            <button class="btn btn-ghost btn-small" type="button" data-cmd="roulette-qty" data-arg="all" ${r.spinning || r.qty >= picked.count ? "disabled" : ""}>全部投入</button>
            <button class="btn btn-ghost btn-small" type="button" data-cmd="roulette-qty" data-arg="plus" ${r.spinning || r.qty >= picked.count ? "disabled" : ""}>+1</button>
          </div>
          <div class="roulette-pick-note">${picked.kind === "equip"
            ? `装备一次投入 1 件。${picked.name}折算 ${picked.salvage} 份材料：随机转化会变成同数量的随机资源，祈愿翻倍/三倍则原样返还装备并额外折算。`
            : `持有 ${picked.count} 份；最多可投入 ${picked.count} 份`}</div>
        </div>`
      : `<div class="roulette-pick is-empty">还没有选择投入物品。选择后可以调整投入数量。</div>`;
    const disabled = !picked || r.spinning;
    return `
      <section class="modal roulette-modal" role="dialog" aria-modal="true" aria-label="幸运转盘">
        ${r.spinning ? "" : modalX()}
        <header class="modal-head">
          <p class="eyebrow">营地 · 幸运转盘</p>
          <h2>把多余的，交给运气</h2>
          <p class="modal-lead">转动转盘不消耗行动点。资源、食物与随身装备都可以投入；祈愿转盘可能让投入物品消失、原样返还、翻倍或变为三倍，随机转化会把每份投入物品变成随机资源。装备无法复制，多倍会折算成材料。转盘里还藏着约 0.2% 的救生船，抽中直接通关。</p>
        </header>
        <div class="roulette-modes">
          <button class="roulette-mode ${r.mode === "wish" ? "is-active" : ""}" type="button" data-cmd="roulette-mode" data-arg="wish" ${r.spinning ? "disabled" : ""}>祈愿转盘</button>
          <button class="roulette-mode ${r.mode === "convert" ? "is-active" : ""}" type="button" data-cmd="roulette-mode" data-arg="convert" ${r.spinning ? "disabled" : ""}>随机转化</button>
        </div>
        <div class="modal-body">
          <div class="roulette-layout">
            <div class="roulette-left">
              ${rouletteWheelHtml(r)}
              <div class="roulette-odds">${esc(odds)}</div>
              ${pickHtml}
              ${resultHtml}
            </div>
            <div class="roulette-right">
              <div class="roulette-section-title">${icon("supply")}选择投入物品</div>
              <div class="roulette-items">${itemHtml}</div>
            </div>
          </div>
        </div>
        <footer class="modal-foot">
          <span class="foot-note">转动转盘不消耗行动点 · 转盘结果会立即写入自动存档</span>
          ${r.spinning ? "" : `<button class="btn btn-ghost btn-small" type="button" data-cmd="close-modal">离开</button>`}
          <button class="btn btn-primary" type="button" data-cmd="roulette-spin" ${disabled ? "disabled" : ""}>${r.spinning ? "转动中…" : "转动转盘"}</button>
        </footer>
      </section>`;
  }

  function openRoulette() {
    if (!S || S.over) return;
    ui.roulette = { mode: "wish", selected: null, qty: 1, result: null, spinning: false, reveal: false };
    showRouletteModal();
  }

  function showRouletteModal() {
    if (!S || !ui.roulette) return;
    openModal(rouletteModalHtml(), {
      type: "roulette", dismissible: !ui.roulette.spinning,
      onClose: () => { ui.roulette = null; }
    });
  }

  function onRouletteMode(arg) {
    const r = ui.roulette;
    if (!r || r.spinning || !["wish", "convert"].includes(arg)) return;
    r.mode = arg;
    r.result = null;
    r.reveal = false;
    showRouletteModal();
  }

  function onRouletteSelect(arg) {
    const r = ui.roulette;
    if (!r || r.spinning) return;
    r.selected = arg;
    r.qty = 1;
    r.result = null;
    r.reveal = false;
    rouletteNormalize();
    showRouletteModal();
  }

  function onRouletteQty(arg) {
    const r = ui.roulette;
    if (!r || r.spinning || !r.selected) return;
    const item = rouletteItem(r.selected);
    if (!item) return;
    if (arg === "all") r.qty = item.count;
    else if (arg === "plus") r.qty = Math.min(item.count, (r.qty || 1) + 1);
    else if (arg === "minus") r.qty = Math.max(1, (r.qty || 1) - 1);
    r.result = null;
    r.reveal = false;
    showRouletteModal();
  }

  function onRouletteSpin() {
    const r = ui.roulette;
    if (!r || r.spinning) return;
    rouletteNormalize();
    const item = r.selected ? rouletteItem(r.selected) : null;
    if (!item) { showToast("先选择要投入的物品。", "bad"); return; }
    const stake = item.kind === "res"
      ? { kind: "res", key: item.ref, count: r.qty }
      : item.kind === "food"
        ? { kind: "food", id: item.ref, count: r.qty }
        : { kind: "equip", equipType: item.equipType, id: item.ref, count: 1 };
    const res = R.spinRoulette(S, { mode: r.mode, stakes: [stake] });
    if (!res.ok) { showToast(res.text, "bad"); return; }
    if (res.rescue) clearSave(); else writeSave(S);
    r.result = res;
    r.spinning = true;
    r.reveal = false;
    renderAll();
    showRouletteModal();
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      const cur = ui.roulette;
      if (!cur) return;
      cur.spinning = false;
      cur.reveal = true;
      if (res.rescue) {
        ui.roulette = null;
        clearSave();
        closeModal(true);
        renderAll();
        showEnd();
        return;
      }
      rouletteNormalize();
      renderAll();
      showRouletteModal();
    }, reduced ? 80 : 1250);
  }

  function showEnd() {
    if (!S || !S.over) return;
    const over = S.over;
    const origin = R.getOrigin(S);
    const win = over.type === "win";
    const rescue = win && over.rescue;
    const ending = win && over.endingId && D.endings && D.endings.rescue
      ? D.endings.rescue[over.endingId] : null;
    const stats = [
      { value: win ? (rescue ? over.day : S.goalDay) : over.day, label: "存活天数" },
      { value: S.stats.meals, label: "吃过的饭" },
      { value: S.stats.huntsWon, label: "成功狩猎" },
      { value: S.stats.builds + S.stats.toolsCrafted, label: "建造与制作" }
    ];
    const statsHtml = stats.map(s => `<div class="end-stat"><b>${s.value}</b><span>${s.label}</span></div>`).join("");
    const extra = toolDisplayList().map(t => t.label).join(" · ");
    const summary = rescue
      ? `第 ${over.day} 天，转盘指向了救生船。它绕过礁石滩，把你带离了这座荒岛。<br><b>幸运通关</b>；下一次，也许可以试试亲手撑到第 ${S.goalDay} 天。`
      : (ending
        ? `第 ${over.day} 天，${esc(ending.text)}<br><b>救援结局：${esc(ending.name)}</b>${over.originEpilogue ? `<br>出身尾声：${esc(over.originEpilogue)}` : ""}`
        : (win
        ? (S.goalDay === 14
          ? `第 ${S.goalDay} 天清晨，海平线上出现了一艘船的影子。你带着营地里的烟火气，等到了离开的机会。<br><b>垂直切片到此结束</b>；完整版会继续到第 365 天，并加入四季、周度大事件与救援线索。`
          : `第 ${S.goalDay} 天清晨，本局到达了当前开发目标日。更长的主线内容将在后续版本接入。`)
        : `第 ${over.day} 天，你因<b>${esc(over.cause)}</b>倒下了。荒岛不会记住每一场失败；下一次，你会更早为夜晚做准备。`));
    const winTitle = ending ? ending.name : (S.goalDay === 365 ? "归潮日到来" : (S.goalDay === 14 ? "你等到了船影" : "到达当前目标日"));
    const winKicker = ending ? `归潮日 · 第 ${over.day} 天 · ${ending.name}` : (S.goalDay === 365 ? "归潮日 · 第 365 天" : (S.goalDay === 14 ? "垂直切片通关" : `当前目标日 · 第 ${S.goalDay} 天`));
    const heroTitle = rescue ? "救生船靠岸了" : (win ? winTitle : "没能撑到最后");
    const kicker = rescue ? `幸运通关 · 第 ${over.day} 天 · 救生船` : (win ? winKicker : `求生失败 · 第 ${over.day} 天 · 死因：${over.cause}`);
    const heroImg = win ? "assets/art/scenes/title.webp" : "assets/art/scenes/camp.webp";
    openModal(`
      <section class="modal end-modal ${win ? "is-win" : "is-dead"} ${rescue ? "is-rescue" : ""}" role="dialog" aria-modal="true" aria-label="${win ? "通关结算" : "死亡结算"}">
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
    "engineering": () => { hideOutcome(); showEngineeringModal(ui.engTab === "线索" ? "科技" : ui.engTab); },
    "engineering-tab": (arg) => { ui.engTab = ["科技", "项目", "线索"].includes(arg) ? arg : "科技"; showEngineeringModal(ui.engTab); },
    "clues": () => { hideOutcome(); showEngineeringModal("线索"); },
    "clue-filter": (arg) => { ui.clueFilter = ["all", "known", "missing"].includes(arg) ? arg : "all"; showEngineeringModal("线索"); },
    "research-tech": (arg) => onResearchTech(arg),
    "advance-project": (arg) => onAdvanceProject(arg),
    "signal-gun": (arg) => onSignalGunMode(arg),
    "native": () => { hideOutcome(); showNativeModal(ui.nativeNpc); },
    "native-npc": (arg) => showNativeModal(arg),
    "native-trade": (arg) => onNativeTrade(arg),
    "native-learn": (arg) => onNativeLearn(arg),
    "native-reconcile": () => onNativeReconcile(),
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
    "guide-start": () => closeGuide(false),
    "guide-jungle": () => closeGuide(true),
    "switch-location": (arg) => switchLocation(arg),
    "hotspot": (arg) => onHotspot(arg),
    "action": (arg) => onAction(arg),
    "go-location": (arg) => { closeModal(); switchLocation(arg); },
    "fire-method": (arg) => onFireMethod(arg),
    "recipe": (arg) => onRecipe(arg),
    "hunt-target": (arg) => onHuntTarget(arg),
    "treat-method": (arg) => onTreatMethod(arg),
    "end-day": () => { if (isAutomation()) finishAutomationFromButton(); else openMealModal(); },
    "eat-meal": (arg) => finishDayFlow(arg),
    "skip-meal": () => finishDayFlow(null),
    "raid-choice": (arg) => onRaidChoice(arg),
    "night-report-continue": () => showSettlementModal(),
    "confirm-night": () => confirmNight(),
    "confirm-stage": () => confirmStage(),
    "event-choice": (arg) => onEventChoice(arg),
    "roulette": () => openRoulette(),
    "roulette-mode": (arg) => onRouletteMode(arg),
    "roulette-select": (arg) => onRouletteSelect(arg),
    "roulette-qty": (arg) => onRouletteQty(arg),
    "roulette-spin": () => onRouletteSpin(),
    "open-bag": () => showBagModal(false),
    "bag-discard": (arg) => onBagDiscard(arg),
    "craft-tab": (arg) => { if (["营地", "装备", "工具", "出身"].includes(arg)) { ui.craftTab = arg; showCraftModal(); } },
    "toggle-craft-gather": () => { ui.craftGatherCollapsed = !ui.craftGatherCollapsed; showCraftModal(); },
    "portrait-upload": () => { const input = $("#survivor-upload"); if (input) input.click(); },
    "portrait-reset": () => resetCustomSurvivor(),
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
    document.addEventListener("input", e => {
      if (e.target && e.target.id === "craft-search") applyCraftFilter();
      if (e.target && e.target.id === "eng-search") applyEngineeringFilter();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && ui.modal && ui.modal.dismissible) closeModal();
    });
    bindActionHover();
    ensureAmbient();
    bindPortraitUploader();
    showTitle();

    // 给自动化测试与调试使用的最小只读接口；正常玩法不需要访问。
    window.__islandSlice = {
      version: D.meta.version,
      getState: () => S,
      getUi: () => ({ modal: ui.modal ? { type: ui.modal.type, dismissible: ui.modal.dismissible } : null, pendingNew: !!ui.pendingNew, night: !!ui.night }),
      getData: () => D,
      getRules: () => R,
      beginWithSeed: (seed, options) => {
        if (ui.modal) closeModal(true);
        const st = R.createNewGame(seed, options || {});
        ui.pendingNew = st;
        showDrawModal(st);
      }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
