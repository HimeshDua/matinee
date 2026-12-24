/* What this computer has, what is missing, and the exact command to get it.   node doctor.mjs */
import { spawnSync } from "node:child_process"; import os from "node:os"; import fs from "node:fs";
const has = (c, a = ["-version"]) => { const r = spawnSync(c, a, { encoding: "utf8" }); return r.error ? null : (r.stdout || r.stderr || "ok").split("\n")[0]; }, win = process.platform === "win32", mac = process.platform === "darwin"; let bad = 0;
const row = (ok, name, text, how) => { if (ok === false) bad++; console.log(`${ok ? "ok      " : ok === false ? "MISSING " : "optional"}  ${name}: ${text}${ok ? "" : `\n          ${how}`}`); };
const node = +process.versions.node.split(".")[0]; row(node >= 22, "Node", process.version, "Needs 22 or later: https://nodejs.org");
if (node < 22) process.exit(1);
const get = mac ? "brew install ffmpeg" : win ? "winget install Gyan.FFmpeg   then open a new terminal" : fs.existsSync("/usr/bin/pacman") ? "sudo pacman -S ffmpeg" : fs.existsSync("/usr/bin/dnf") ? "enable RPM Fusion (rpmfusion.org), then: sudo dnf swap ffmpeg-free ffmpeg --allowerasing" : "sudo apt install ffmpeg";
const f = has(process.env.FFMPEG || "ffmpeg"); row(!!f, "ffmpeg", f ? f.slice(0, 40) : "not found", get); row(!!has(process.env.FFPROBE || "ffprobe"), "ffprobe", "comes with ffmpeg", get);
if (f) { const e = spawnSync(process.env.FFMPEG || "ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8" }).stdout; row(/libx264/.test(e), "x264 encoder", /libx264/.test(e) ? "there" : "this ffmpeg cannot write H.264", get); row(/libmp3lame/.test(e), "mp3 encoder", /libmp3lame/.test(e) ? "there" : "missing", get); }
const { browsers, open, room, INSTALL } = await import("./lib/browser.mjs"), b = browsers(); let err = "";
if (b[0]) try { const t = await open({ width: 320, height: 180 }); await t.js("1+1"); await t.close(); } catch (e) { err = e.message; } /* a browser that is there may still not start */
row(!!b[0] && !err, "Browser", err || b[0] || "no Chrome, Chromium or Edge", INSTALL);
const free = fs.statfsSync ? (fs.statfsSync(".").bavail * fs.statfsSync(".").bsize) / 1e9 : 99; row(free > 3, "Disk", `${free.toFixed(0)} GB free here`, "A five minute film needs about 1 GB while it renders");
console.log(`          Memory ${(room() / 1e9).toFixed(1)} of ${(os.totalmem() / 1e9).toFixed(0)} GB free, ${os.cpus().length} cores`);
row(process.env.ELEVENLABS_API_KEY ? true : undefined, "Voice key", process.env.ELEVENLABS_API_KEY ? "ELEVENLABS_API_KEY is set" : "no ELEVENLABS_API_KEY", "Not needed when you have a voice tool in this session, or a local voice. See references/voice.md");
process.exit(bad ? 1 : 0);
