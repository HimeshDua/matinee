/* Music by numbers, because you cannot hear it.
   node music.mjs measure <files> [--bpm 88]     length, tempo, loudness, share of drums, level curve, last chord
   node music.mjs fit                            fits the songs in film.json to the scenes: whole bars in or out, last chord on the last word. Writes out/music.wav
   film.json: "music": { "chapters": [ { "from": "sceneId", "file": "music/one.mp3", "bpm": 88, "db": 0, "land": "home:rise" } ] }  land: where the last chord falls, if not on the last word. An empty "file" is silence on purpose.
     "from" can also be a moment: "home:door". "out": 0.05 ends a chapter with a hard cut instead of a fade (seconds).
     "fit": false plays the song as it is, no bars changed. "in": 8.3, "on": "home:door"  puts second 8.3 of the song exactly on that moment (fit is then false).
     "holes": [ { "from": "home:oops", "to": "next:start", "how": "cut" } ]  beside "chapters": the music stops for a joke and comes back. how: cut (dead stop), tape (slows down and dies), phone (tinny, like music on hold), door (dull, from the room next door). Without "to" it lasts to the end of the scene. */
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { args, filmDir, load, loudness, db, rms, saveWav, readJson, writeJson, stop, mmss, moment, FS, ff } from "./lib/common.mjs"; import * as dsp from "./lib/dsp.mjs"; import { build } from "./build.mjs"; import { timesOf } from "./lib/browser.mjs";
const HOP = 256, MR = FS / 2, fps = MR / HOP;
/* the music stops, slows down or goes thin for a joke, exactly on a moment */
function holes(out, list, T, say) {
  const len = out.length / 2, bq = (type, f) => { const w = (2 * Math.PI * f) / FS, c = Math.cos(w), al = Math.sin(w) / 1.414, k = type === "low" ? (1 - c) / 2 : (1 + c) / 2, a0 = 1 + al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const b0 = k / a0, b1 = ((type === "low" ? 1 : -1) * 2 * k) / a0, a1 = (-2 * c) / a0, a2 = (1 - al) / a0; return (x) => { const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  for (const h of list) {
    const how = h.how || "cut", id = String(h.from).split(":")[0], a = Math.max(0, Math.round(when(h.from, T) * FS)), z = Math.min(len, Math.round(when(h.to ?? `${id}:end`, T) * FS)), n = z - a, F = Math.round(0.006 * FS); if (n <= 0) stop(`film.json: the hole in the music from "${h.from}" ends before it starts`);
    if (how === "cut" || how === "tape") {
      const D = how === "tape" ? Math.min(n, Math.round((h.over || 0.55) * FS)) : F, old = out.slice(a * 2, (a + D + 2) * 2);
      for (let k = 0; k < n; k++) for (let c = 0; c < 2; c++) { const i = (a + k) * 2 + c; if (k >= D) out[i] = 0; else if (how === "cut") out[i] = old[k * 2 + c] * (1 - k / D); else { const p = k - (k * k) / (2 * D), q = Math.floor(p); out[i] = (old[q * 2 + c] + ((old[q * 2 + 2 + c] ?? 0) - old[q * 2 + c]) * (p - q)) * Math.sqrt(1 - k / D); } }
      for (let k = 0; k < F && z + k < len; k++) { out[(z + k) * 2] *= k / F; out[(z + k) * 2 + 1] *= k / F; }
    } else if (how === "phone" || how === "door") {
      const f = how === "phone" ? [bq("high", 480), bq("high", 480), bq("low", 2300), bq("low", 2300)] : [bq("low", 300), bq("low", 300)], y = new Float32Array(n); let e0 = 0, e1 = 0;
      for (let k = -4000; k < n; k++) { const i = a + k; let v = i < 0 ? 0 : (out[i * 2] + out[i * 2 + 1]) / 2; if (k >= 0) e0 += v * v; for (const g of f) v = g(v); if (how === "phone") v = Math.tanh(v * 4) / 4; if (k >= 0) { y[k] = v; e1 += v * v; } }
      const g = (e1 ? Math.sqrt(e0 / e1) : 1) * 10 ** ((h.db ?? (how === "phone" ? -9 : -4)) / 20), X = Math.min(n >> 1, Math.round(0.015 * FS)); for (let k = 0; k < n; k++) { const w = Math.min(1, k / X, (n - k) / X); for (let c = 0; c < 2; c++) { const i = (a + k) * 2 + c; out[i] = out[i] * (1 - w) + y[k] * g * w; } }
    } else stop(`film.json: a hole in the music can be cut, tape, phone or door, not "${how}"`);
    say.push(`hole: ${how} at ${mmss(a / FS)} for ${(n / FS).toFixed(1)} s`);
  }
}
/* 93.5, or "home:rise+0.4": a scene and a moment in it */
function when(e, T) { if (typeof e === "number") return e; const [id, q = "end"] = String(e).split(":"), s = T.find((x) => x.id === id) || stop(`film.json: "land" names the scene "${id}", which is not there`), v = moment(s, q); return v === null ? stop(`film.json: "land": "${e}": no such moment. ${id} knows: ${Object.keys(s.marks).join(", ")}`) : s.start + v; }
export function study(x, bpm) { const m = dsp.half(dsp.mono(x)), B = dsp.bands(dsp.spectrum(m, 1024, HOP), MR, 40, 9000, 40), o = dsp.onsets(B, 40), level = Array.from({ length: o.length }, (_, i) => db(rms(m, i * HOP, (i + 4) * HOP))), t = dsp.tempo(o, fps, bpm); return { m, o, level, ...t, bar: 240 / t.bpm, chord: dsp.lastChord(o, level, fps) }; }
function measure(f, bpm) {
  const x = load(f, 2), s = study(x, bpm), len = x.length / 2 / FS, l = loudness(f, true), drums = dsp.drumShare(dsp.spectrum(s.m.length > MR * 90 ? s.m.subarray(0, MR * 90) : s.m, 2048, 1024)), w = Math.max(2, len / 24), curve = []; for (let t = 0; t + w / 2 < len; t += w) curve.push(Math.round(db(rms(s.m, t * MR, (t + w) * MR))));
  console.log(`${path.basename(f)}\n  ${mmss(len)} long, ${s.bpm} beats a minute${bpm ? ` (asked ${bpm})` : ""}, pulse ${s.clear > 1.6 ? "clear" : s.clear > 0.8 ? "soft" : "hardly there"}, one bar ${s.bar.toFixed(2)} s\n  ${l.lufs} LUFS, peak ${l.peak} dB, drums and hits ${(drums * 100).toFixed(0)}% of the sound, last chord at ${mmss(s.chord)}\n  level every ${w.toFixed(1)} s: ${curve.join(" ")}`);
}
export async function fit(dir, T, total, quiet) {
  const plan = readJson(path.join(dir, "film.json")).music || {}, list = plan.chapters || [], gaps = plan.holes || []; if (!list.length) return null;
  const key = crypto.createHash("sha1").update(JSON.stringify([list, gaps, total, T.map((s) => [s.id, s.start, s.marks, s.lines.map((l) => [l.at, l.len])]), list.map((c) => (c.file && fs.existsSync(path.resolve(dir, c.file)) ? fs.statSync(path.resolve(dir, c.file)).size : 0))])).digest("hex").slice(0, 12), kept = path.join(dir, "music/work", key);
  if (fs.existsSync(kept + ".json")) { if (!quiet) readJson(kept + ".json").forEach((l) => console.log(l)); return load(kept + ".wav", 2); }
  const out = new Float32Array(Math.ceil(total * FS) * 2), say = [];
  const start = (id) => String(id).includes(":") ? when(id, T) : T.find((s) => s.id === id)?.start ?? stop(`film.json: music starts at "${id}", but there is no such scene`);
  for (let i = 0; i < list.length; i++) {
    const c = list[i], a = i ? start(c.from) : c.from ? start(c.from) : 0, last = i + 1 === list.length, z = last ? total : start(list[i + 1].from); if (!c.file) { say.push(`${c.from}: silence for ${(z - a).toFixed(1)} s`); continue; }
    const f = path.resolve(dir, c.file); if (!fs.existsSync(f)) stop(`${c.file} is missing`); let x = load(f, 2), first = 0; const m0 = dsp.mono(x), asIs = c.fit === false || c.on !== undefined || c.in !== undefined; while (!asIs && first < m0.length && db(rms(m0, first, first + 2205)) < -38) first += 441; x = x.slice(first * 2);
    /* where the last chord should land: on the end of the last word, or just before the next chapter */
    const word = T.flatMap((s) => s.lines).filter((l) => l.at >= a - 0.01 && l.at < z - 0.01).map((l) => l.at + l.len).at(-1) || z - 3, land = (c.land !== undefined ? when(c.land, T) : last ? word + 0.05 : Math.max(word - 0.2, z - 2.6)) - a;
    let s = asIs ? { bpm: c.bpm || "?", chord: 0, bar: 1 } : study(x, c.bpm), n = asIs ? 0 : Math.round((land - s.chord) / s.bar), left = n, joins = [];
    while (left) { const room = Math.max(1, Math.floor((s.chord - 10) / s.bar / 2)), step = Math.sign(left) * Math.min(Math.abs(left), left < 0 ? Math.max(1, Math.floor((s.chord - 8) / s.bar) - 1) : Math.min(16, room)), j = dsp.jump(x, FS, dsp.half(dsp.mono(x)), MR, s.bar, step, [Math.min(6, s.chord * 0.15), s.chord - 3]); if (!j) { say.push(`${c.from}: cannot change ${c.file} by ${step} bars, it is too short. Make a longer song.`); break; } x = j.x; joins.push(`${step > 0 ? "+" : ""}${step} bars at ${mmss(j.at)} (match ${j.fit})`); left -= step; s = study(x, 240 / s.bar); }
    const shift = asIs ? (c.on !== undefined ? when(c.on, T) : a) - a - (c.in || 0) : land - s.chord, off = Math.round((a + Math.max(0, shift)) * FS), skip = Math.round(Math.max(0, -shift) * FS), g = 10 ** ((c.db || 0) / 20), fin = c.fade ?? (skip ? (asIs ? 0.03 : 0.35) : 0.02), end = Math.round((last ? total : z + (c.out !== undefined ? 0 : 0.25)) * FS), fade = Math.max(1, Math.round((c.out ?? (last ? 0.8 : 1.6)) * FS));
    for (let k = 0; skip + k < x.length / 2 && off + k < Math.min(out.length / 2, end); k++) { const w = Math.min(1, k / (fin * FS)), v = Math.min(1, Math.max(0, (end - off - k) / fade)), e = g * Math.sin((w * Math.PI) / 2) * Math.sin((v * Math.PI) / 2) ** 2; out[(off + k) * 2] += x[(skip + k) * 2] * e; out[(off + k) * 2 + 1] += x[(skip + k) * 2 + 1] * e; }
    say.push(`${c.from}: ${c.file}, ${s.bpm} beats a minute, ${joins.join(", ") || "no bars changed"}, ${shift < 0 ? `starts ${(-shift).toFixed(2)} s into the song` : `starts ${shift.toFixed(2)} s late`}, ${asIs ? "played as it is" : `last chord at ${mmss(a + land)}`}`);
  }
  holes(out, gaps, T, say);
  let top = 0; for (const v of out) top = Math.max(top, Math.abs(v)); if (top > 0.95) for (let i = 0; i < out.length; i++) out[i] *= 0.95 / top;
  saveWav(kept + ".wav", out, 2); writeJson(kept + ".json", say); if (!quiet) say.forEach((l) => console.log(l)); return out;
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url))) {
  const o = args(), cmd = o._.shift();
  if (cmd === "measure") o._.flatMap((f) => { /* Windows hands over music/*.mp3 as it is written */
    if (!f.includes("*") || fs.existsSync(f)) return [f]; const d = path.dirname(f), re = new RegExp("^" + path.basename(f).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"); return fs.readdirSync(d).filter((n) => re.test(n)).sort().map((n) => path.join(d, n));
  }).forEach((f) => measure(f, +o.bpm || undefined));
  else if (cmd === "fit") { const dir = filmDir(o); await build(dir); const { T, total } = await timesOf(dir); const x = await fit(dir, T, total); if (!x) stop("film.json has no music chapters yet"); saveWav(path.join(dir, "out/music.wav"), x, 2); console.log(path.join(dir, "out/music.wav")); }
  else stop("Say what to do: measure or fit");
}
