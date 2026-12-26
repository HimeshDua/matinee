/* Starts any Chrome, Chromium, Edge or headless shell and talks to it. No packages needed. */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process"; import { pathToFileURL } from "node:url"; import { stop, told } from "./common.mjs";
const home = os.homedir(), win = process.platform === "win32", mac = process.platform === "darwin";
function shells() { /* headless shells that Playwright or Puppeteer downloaded, newest first */
  const roots = [home + "/.cache/ms-playwright", home + "/Library/Caches/ms-playwright", (process.env.LOCALAPPDATA || "") + "/ms-playwright", home + "/.cache/puppeteer/chrome-headless-shell", home + "/chrome-headless-shell"].filter((d) => d.length > 14 && fs.existsSync(d)), found = [];
  const walk = (d, n) => { if (n < 0) return; for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p, n - 1); else if (/^(chrome-)?headless[-_]shell(\.exe)?$/.test(f.name)) found.push(p); } };
  for (const r of roots) try { walk(r, 4); } catch {}
  return found.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
}
function installed() {
  if (mac) return ["Google Chrome", "Chromium", "Microsoft Edge", "Brave Browser"].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`).filter(fs.existsSync);
  if (win) return [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean).flatMap((d) => ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe", "Chromium/Application/chrome.exe"].map((p) => path.join(d, p))).filter(fs.existsSync);
  const dirs = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  return ["google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "microsoft-edge-stable", "microsoft-edge", "brave-browser", "brave"].flatMap((n) => dirs.map((d) => path.join(d, n)).filter(fs.existsSync).slice(0, 1));
}
let hooked = false;
export const browsers = () => [process.env.CHROME, ...shells(), ...installed()].filter(Boolean);
/* free memory in bytes. A Mac counts its file cache as used, and a container can be allowed less than the computer has. */
export function room() {
  if (!mac) return Math.min(os.freemem(), process.availableMemory?.() || Infinity);
  const t = spawnSync("vm_stat", { encoding: "utf8" }).stdout || "", n = (k) => +(t.match(new RegExp(k + ":\\s+(\\d+)")) || [])[1] || 0;
  return ((+(t.match(/page size of (\d+)/) || [])[1] || 16384) * (n("Pages free") + n("Pages inactive") + n("Pages speculative") + n("Pages purgeable"))) || os.totalmem() / 2;
}
export const INSTALL = `npx -y @puppeteer/browsers install chrome-headless-shell@stable --path "${home}/.cache/puppeteer"`;
export async function open({ width = 1920, height = 1080, gpu = false, sandbox = process.getuid?.() !== 0 } = {}) {
  const bin = browsers()[0]; if (!bin) throw told("No Chrome found. Install one with: " + INSTALL);
  for (let i = 0; i < 90 && room() < 7e8; i++) { if (i === 3) console.error("Little free memory: waiting up to 90 seconds for some. Closing a program helps."); await new Promise((r) => setTimeout(r, 1000)); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "film-"));
  const p = spawn(bin, [...(/headless/.test(path.basename(bin)) ? [] : ["--headless=new"]), "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio", "--force-color-profile=srgb", "--force-device-scale-factor=1", "--font-render-hinting=none", "--disable-lcd-text", "--disable-extensions", "--allow-file-access-from-files", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-checker-imaging", `--window-size=${width},${height}`, ...(gpu ? ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "linux" ? ["--use-angle=gl-egl"] : [])] : []), ...(sandbox ? [] : ["--no-sandbox"]), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] }); let said = ""; p.stderr.on("data", (d) => (said = (said + d).slice(-3000)));
  let gone = false; p.on("exit", () => (gone = true)); p.on("error", () => (gone = true));
  process.on("exit", () => { if (!gone) { p.kill("SIGKILL"); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }); } catch {} } }); /* a crash or Ctrl+C must not leave a browser behind */
  if (!hooked) { hooked = true; for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => process.exit(130)); process.setMaxListeners(40); }
  const portFile = path.join(dir, "DevToolsActivePort"); let line = "";
  for (let i = 0; i < 400 && !line.includes("\n"); i++) { if (gone) {
      await new Promise((r) => setTimeout(r, 100)); if (sandbox && /No usable sandbox/.test(said)) { if (!open.said) { open.said = true; console.error("This system does not allow the browser's sandbox, so it runs without one. It opens only your own film."); } return open({ width, height, gpu, sandbox: false }); }
      throw told(`The browser stopped at once: ${bin}\n${said.trim()}`);
    } if (fs.existsSync(portFile)) line = fs.readFileSync(portFile, "utf8"); if (!line.includes("\n")) await new Promise((r) => setTimeout(r, 50)); }
  if (!line.includes("\n")) { p.kill(); throw told(`The browser did not answer in 20 seconds: ${bin}\nA browser from snap cannot see the temp folder. Set CHROME to another one, or install one: ${INSTALL}\n${said.trim()}`); }
  const [port, where] = line.trim().split("\n"), ws = new WebSocket(`ws://127.0.0.1:${port}${where}`); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0, dead = ""; const wait = new Map(), on = [], die = (why) => { dead ||= why; for (const w of wait.values()) w.no(told(dead)); wait.clear(); }; ws.onclose = () => die("The browser closed while it was drawing.");
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); if (!w) return; m.error ? w.no(new Error(`${w.method}: ${m.error.message}`)) : w.ok(m.result); } else on.forEach((f) => f(m)); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { if (dead) return no(told(dead)); wait.set(++id, { ok, no, method }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank", width, height }), { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }), cdp = (m, q) => send(m, q, sessionId), log = [];
  on.push((m) => { if (m.method === "Inspector.targetCrashed" || (m.method === "Target.targetCrashed" && m.params.targetId === targetId)) die("The page crashed, most often because memory ran out. Close a program, or use --jobs 1."); });
  on.push((m) => { if (m.method === "Runtime.exceptionThrown") log.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) log.push(m.params.args.map((a) => a.value ?? a.description).join(" ")); });
  await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Inspector.enable"); await send("Target.setDiscoverTargets", { discover: true }); await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  const js = async (expression) => { const r = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const close = async () => { if (dead) p.kill(); else await Promise.race([send("Browser.close").catch(() => {}), new Promise((r) => setTimeout(r, 3000))]); ws.close(); if (!gone) { await Promise.race([new Promise((r) => p.once("exit", r)), new Promise((r) => setTimeout(r, 3000))]); if (!gone) p.kill(); } try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch {} };
  const take = async (o) => Buffer.from((await cdp("Page.captureScreenshot", { format: o.png ? "png" : "jpeg", ...(o.png ? {} : { quality: o.quality || 95 }), optimizeForSpeed: true, ...(o.clip ? { clip: { ...o.clip, scale: o.scale || 1 } } : {}) })).data, "base64");
  /* on a busy computer the browser can hand over a picture before the images are on it. So the first one after loading, and one that is suddenly much emptier, is taken again until two in a row are the same. */
  let usual = 0; const shot = async (o = {}) => { let p = await take(o); if (o.clip || o.png) return p; if (p.length < usual * 0.6 || !usual) for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 60)); const q = await take(o), same = q.equals(p); p = q; if (same) break; } usual = p.length; return p; };
  const b = { bin, js, cdp, log, close, shot, dead: () => dead }; b.load = (dir, only) => { usual = 0; return loadFilm(b, dir, only); }; return b;
}
/* opens a built film, waits for its fonts and pictures, and reports anything wrong.
   only: ids of the scenes to draw, [] for none (the times are there in any case). Without it all scenes are drawn. */
export async function openFilm(dir, o = {}) { const b = await open(o); await b.load(dir, o.only); return b; }
async function loadFilm(b, dir, only) {
  await b.cdp("Page.navigate", { url: pathToFileURL(path.join(dir, "index.html")).href + "?render" + (only ? "&only=" + only.map(encodeURIComponent).join(",") : "") });
  const t0 = Date.now(); let said = t0; b.log.length = 0;
  for (;;) {
    const s = await b.js("window.FILM_ERROR ? 'E' + window.FILM_ERROR : window.FILM_READY ? 'ok' : (window.FILM_STEP || '')").catch(() => ""), sec = (Date.now() - t0) / 1000;
    if (s === "ok") { b.only = only || null; return; }
    if (b.dead()) { await b.close(); stop(b.dead()); }
    if (s[0] === "E") { await b.close(); stop("The film cannot start: " + s.slice(1) + "\n" + b.log.join("\n")); }
    if (sec > 4 && !s && b.log.length) { await b.close(); stop("The film cannot start:\n" + b.log.join("\n")); }
    if (sec > 300) { await b.close(); stop(`The film did not get ready in 5 minutes. It stopped at: ${s || "the start"}.\n${b.log.join("\n")}`); }
    if (Date.now() - said > 20000) { said = Date.now(); console.error(`Still ${s || "starting"} after ${sec.toFixed(0)} s`); }
    await new Promise((r) => setTimeout(r, 50));
  }
}
/* the times of all scenes, without drawing anything */
export async function timesOf(dir) { const b = await openFilm(dir, { only: [] }), T = await b.js("Film.timeline()"), total = await b.js("Film.total"), problems = await b.js("Film.problems"); await b.close(); return { T, total, problems }; }
/* a scene and, if something of it comes from the scene before, that one too */
export const needs = (T, ids) => [...new Set(ids.flatMap((id) => { const i = T.findIndex((s) => s.id === id); return i > 0 && T[i].into ? [T[i - 1].id, id] : [id]; }))];
/* f(page, ids) for a few scenes at a time, on several pages at once. Results come back in the order of the film. */
export async function inGroups(dir, T, ids, f, { size = 3, jobs = Math.max(1, Math.min(3, Math.floor(os.cpus().length / 2), Math.floor(room() / 9e8))) } = {}) {
  const groups = []; for (let i = 0; i < ids.length; i += size) groups.push(ids.slice(i, i + size));
  const out = [], queue = groups.map((g, i) => [g, i]);
  await Promise.all(Array.from({ length: Math.min(jobs, groups.length) }, async () => { let b = null; for (let q; (q = queue.shift()); ) { const only = needs(T, q[0]); if (!b) b = await openFilm(dir, { only }); else await b.load(dir, only); out[q[1]] = await f(b, q[0]); } if (b) await b.close(); }));
  return out;
}
