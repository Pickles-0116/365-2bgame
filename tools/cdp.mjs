/**
 * 极简 Chrome DevTools Protocol 封装（不依赖第三方包）。
 * 仅用于本地 UI 冒烟测试 / 截图，不参与游戏运行。
 */
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium"
].filter(Boolean);

export function findChrome() {
  for (const p of CHROME_CANDIDATES) if (existsSync(p)) return p;
  throw new Error("Chrome/Edge not found. Set CHROME_PATH first.");
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.closed = false;
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", (e) => reject(new Error("WebSocket error: " + (e.message || "unknown"))), { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id) {
        const pending = this.pending.get(msg.id);
        if (!pending) return;
        this.pending.delete(msg.id);
        if (msg.error) pending.reject(new Error(JSON.stringify(msg.error)));
        else pending.resolve(msg.result);
      } else if (msg.method) {
        const list = this.listeners.get(msg.method) || [];
        for (const fn of list) fn(msg.params);
      }
    });
    this.ws.addEventListener("close", () => {
      this.closed = true;
      for (const [, pending] of this.pending) pending.reject(new Error("CDP connection closed"));
      this.pending.clear();
    });
    return this;
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}) {
    if (this.closed) return Promise.reject(new Error("CDP connection closed"));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch { /* ignore */ }
  }
}

export async function launchChrome({ width = 1440, height = 900, port = 9333, headless = true } = {}) {
  const chrome = findChrome();
  const userDataDir = mkdtempSync(path.join(os.tmpdir(), "island-chrome-"));
  const args = [
    `--remote-debugging-port=${port}`,
    `--window-size=${width},${height}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-sync",
    "--hide-scrollbars",
    "--force-color-profile=srgb",
    "about:blank"
  ];
  if (headless) args.unshift("--headless=new", "--disable-gpu");
  const child = spawn(chrome, args, { stdio: "ignore", windowsHide: true });

  let version = null;
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === "page");
      if (page) { version = page; break; }
    } catch { /* not up yet */ }
    await sleep(150);
  }
  if (!version) {
    try { child.kill(); } catch { /* ignore */ }
    throw new Error("Chrome did not expose a DevTools page target.");
  }
  const cdp = new CDP(version.webSocketDebuggerUrl);
  await cdp.connect();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });

  return {
    cdp, child, userDataDir, port,
    async close() {
      cdp.close();
      try {
        if (process.platform === "win32") execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
        else child.kill("SIGKILL");
      } catch { /* ignore */ }
      await sleep(300);
      try { rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  };
}

export async function evaluate(cdp, expression) {
  const res = await cdp.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) {
    const msg = res.exceptionDetails.exception?.description || res.exceptionDetails.text || "evaluation error";
    throw new Error(msg);
  }
  return res.result.value;
}

export async function navigate(cdp, url) {
  await cdp.send("Page.navigate", { url });
  for (let i = 0; i < 120; i++) {
    const ready = await evaluate(cdp, "document.readyState").catch(() => "");
    if (ready === "complete") break;
    await sleep(100);
  }
  await sleep(500);
}

export async function screenshot(cdp, outFile, opts = {}) {
  mkdirSync(path.dirname(outFile), { recursive: true });
  const res = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: !!opts.fullPage
  });
  writeFileSync(outFile, Buffer.from(res.data, "base64"));
  return outFile;
}
