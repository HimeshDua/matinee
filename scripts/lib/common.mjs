/* Shared helpers. Needs only Node 22 or later and ffmpeg. */
import fs from "node:fs"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const FS = 44100;

/* node tool.mjs word --film dir --flag value : gives { _: ["word"], film: "dir", flag: "value" } */
export function args(list = process.argv.slice(2)) { if (list.includes("--help") || list.includes("-h")) { console.log((fs.readFileSync(process.argv[1], "utf8").match(/\/\*([\s\S]*?)\*\//) || [, ""])[1].trim()); process.exit(0); } const o = { _: [] }; for (let i = 0; i < list.length; i++) { const a = list[i]; if (a.startsWith("--")) { const [k, v] = a.slice(2).split(/=(.*)/s); if (v !== undefined) o[k] = v; else if (list[i + 1] !== undefined && !list[i + 1].startsWith("--")) o[k] = list[++i]; else o[k] = true; } else o._.push(a); } return o; }
/* the film folder: --film, or the nearest folder with a film.json above the current one */
export function filmDir(o = {}) { let d = path.resolve(o.film || "."); for (;;) { if (fs.existsSync(path.join(d, "film.json"))) return d; const up = path.dirname(d); if (up === d) stop("No film.json here. Run this inside the film folder, or add --film <folder>. Start a new film with new.mjs."); d = up; } }
export const readJson = (f, other) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "")) : other);
export const writeJson = (f, v, tight) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, tight ? 0 : 1)); };
export const stop = (msg) => { console.error(msg); process.exit(1); };
/* an error whose message is meant for people: shown without the list of code lines */
export const told = (msg) => Object.assign(new Error(msg), { plain: true });
process.on("uncaughtException", (e) => { console.error(e?.plain ? e.message : e?.stack || e); process.exit(1); });
/* "cue", "cue+0.5", "line2.end-0.1" or seconds: a moment in a scene, in seconds from its start. null if there is no such cue. */
export function moment(s, e) { if (e === null || e === undefined) return null; if (typeof e === "number" || /^-?\d*\.?\d+$/.test(e)) return +e; const m = String(e).replace(/\s+/g, "").match(/^([a-zA-Z][\w-]*?)(\.end)?((?:[+-]\d*\.?\d+)*)$/), at = m && s.marks[m[1] + (m[2] || "")]; return at === undefined || at === null ? null : (m[3].match(/[+-]\d*\.?\d+/g) || []).reduce((a, q) => a + +q, at); }
export const mmss = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

export const FFMPEG = process.env.FFMPEG || "ffmpeg", FFPROBE = process.env.FFPROBE || "ffprobe";
export function ff(...a) { const r = spawnSync(FFMPEG, ["-hide_banner", "-v", "error", "-nostdin", "-y", ...a.map(String)], { encoding: "utf8", maxBuffer: 1 << 28 }); if (r.error) stop("ffmpeg is missing. Run doctor.mjs."); if (r.status) throw new Error("ffmpeg: " + r.stderr.slice(-800)); return r; }
export const ffAsync = (...a) => new Promise((ok, no) => { const p = spawn(FFMPEG, ["-hide_banner", "-v", "error", "-nostdin", "-y", ...a.map(String)]); let e = ""; p.stderr.on("data", (d) => (e += d)); p.on("close", (c) => (c ? no(new Error("ffmpeg: " + e.slice(-800))) : ok())); });
export const probe = (f, ...a) => JSON.parse(spawnSync(FFPROBE, ["-v", "error", "-of", "json", ...a, f], { encoding: "utf8", maxBuffer: 1 << 28 }).stdout || "{}");

/* audio as Float32Array, channels woven together */
export function load(f, ch = 1, rate = FS) { const r = spawnSync(FFMPEG, ["-v", "error", "-nostdin", "-i", f, "-vn", "-ac", ch, "-ar", rate, "-f", "f32le", "-"].map(String), { maxBuffer: 1 << 30 }); if (r.error?.code === "ENOENT") stop("ffmpeg is missing. Run doctor.mjs."); if (r.status || !r.stdout.length) throw new Error(`Cannot read ${f}: ${String(r.stderr).slice(-300)}`); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3))); }
export function saveWav(f, x, ch = 1, rate = FS) { const b = Buffer.alloc(44 + x.length * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * ch * 2, 28); b.writeUInt16LE(ch * 2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); }
export const db = (v) => 20 * Math.log10(Math.max(1e-9, v)), gain = (d) => 10 ** (d / 20);
export const peak = (x) => { let m = 0; for (const v of x) { const a = Math.abs(v); if (a > m) m = a; } return m; };
export function rms(x, a = 0, b = x.length) { let s = 0; a = Math.max(0, a | 0); b = Math.min(x.length, b | 0); for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); }
/* loudness the way people hear it (LUFS). The true peak costs more time, so ask for it. */
export function loudness(f, withPeak) { const run = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-nostdin", "-i", f, "-af", withPeak ? "ebur128=framelog=verbose:peak=true" : "ebur128=framelog=verbose", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 28 }), r = run.stderr || ""; if (run.error || run.status) throw told(`Cannot measure ${f}: ${r.slice(-300) || run.error?.message}`); const last = r.slice(r.lastIndexOf("Summary")); return { lufs: +(last.match(/I:\s+(-?[\d.]+|-inf) LUFS/) || [])[1] || -70, peak: +(last.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/) || [])[1] || -70 }; }
/* several jobs at once, no more than n at a time */
export async function pool(n, list, f) { const out = [], q = list.map((v, i) => [v, i]); await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { for (let j; (j = q.shift()); ) out[j[1]] = await f(j[0], j[1]); })); return out; }
