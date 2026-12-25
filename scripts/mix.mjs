/* Voice, sounds and music in one track: out/sound.wav for the film, out/sound.mp3 for the preview, out/captions.srt.
   node mix.mjs [--no-music] [--no-sounds] [--no-air] [--lufs -15]
   node mix.mjs --list      also prints every sound of every scene with its second, to see what can go
   Levels live here so nobody has to guess: voice -17 LUFS, music 9 dB under it between lines and about 17 dB under it while someone talks ("dip" in the music part of film.json, 8 dB), sounds 5 dB softer under spoken words, the air of a place far below everything. */
import fs from "node:fs"; import path from "node:path"; import { SKILL, FS, args, filmDir, load, saveWav, loudness, gain, db, rms, ff, readJson, mmss } from "./lib/common.mjs"; import { build } from "./build.mjs"; import { timesOf, inGroups } from "./lib/browser.mjs"; import { fit } from "./music.mjs"; import { rngOf } from "./lib/rng.mjs";
const o = args(), dir = filmDir(o), info = readJson(path.join(dir, "film.json")); await build(dir); const { T, total } = await timesOf(dir), prob = new Set(), cues = (await inGroups(dir, T, T.map((s) => s.id), async (b, ids) => { (await b.js("Film.problems")).forEach((p) => prob.add(p)); return b.js(`Film.cueSheet(${JSON.stringify(ids)})`); }, { size: 4 })).flat().sort((a, c) => a.at - c.at); prob.forEach((p) => console.log("PROBLEM", p));
const N = Math.ceil(total * FS), out = path.join(dir, "out"), work = path.join(out, "tracks"); fs.mkdirSync(work, { recursive: true });
/* voice */
const lines = T.flatMap((s) => s.lines), voice = new Float32Array(N), vf = path.join(dir, "voice/voice.wav"), take = fs.existsSync(vf) ? load(vf) : null; let silent = 0;
for (const l of lines) if (take && l.recorded) { const a = Math.round(l.from * FS), at = Math.round(l.at * FS), n = Math.round(l.len * FS); for (let i = 0; i < n && at + i < N; i++) voice[at + i] += take[a + i] || 0; } else silent++;
/* when someone talks: short holes between lines count as talking, so the music does not pump */
const talk = []; for (const l of lines) { const a = l.at, z = l.at + l.len; if (talk.length && a - talk.at(-1)[1] < 1.1) talk.at(-1)[1] = z; else talk.push([a, z]); }
const env = (t, pre, post) => { let m = 0; for (const [a, z] of talk) { if (t < a - pre - 0.05 || t > z + post + 0.1) continue; m = Math.max(m, Math.min(1, Math.max(0, (t - (a - pre - 0.05)) / pre), Math.max(0, (z + post + 0.1 - t) / post))); } return m; };
/* sounds */
/* two packs can have a sound of the same name: the film's own comes first, then the one of its world */
const books = {}, dirs = [path.join(dir, "sounds"), ...fs.readdirSync(path.join(SKILL, "assets/sounds")).sort((a, b) => (b === info.world) - (a === info.world) || (b === "common") - (a === "common") || a.localeCompare(b)).map((d) => path.join(SKILL, "assets/sounds", d)).filter((d) => fs.existsSync(path.join(d, "sounds.json")))], cache = {}, missing = new Set(), used = new Map();
for (const d of dirs.reverse()) for (const [k, v] of Object.entries(readJson(path.join(d, "sounds.json"), {}))) books[k] = { ...v, file: path.join(d, k + (v.ext || ".flac")) };
const sfx = new Float32Array(N * 2), r = rngOf(17); let n = 0;
if (!o["no-sounds"]) for (const c of cues) {
  const s = books[c.id]; if (!s || !fs.existsSync(s.file)) { missing.add(c.id); continue; } const x = (cache[c.id] ||= load(s.file)), k = (used.get(c.id) || 0); used.set(c.id, k + 1); n++;
  if (c.clip) { const from = Math.round((c.from || 0) * FS), n = Math.min(Math.round(c.clip * FS), x.length - from), a = Math.round(c.at * FS), g = gain(c.db); for (let i = 0; i < n && a + i < N; i++) { const v = x[from + i] * g * Math.min(1, i / 200, (n - i) / 2600); sfx[(a + i) * 2] += v; sfx[(a + i) * 2 + 1] += v; } continue; } /* the sound of a raw clip stays with its picture: no other pitch, no other level */
  const rate = c.rate * (k ? 2 ** (((r() - 0.5) * 1.3) / 12) : 1), t0 = c.at - s.at / rate, under = lines.some((l) => l.recorded && c.at > l.at - 0.05 && c.at < l.at + l.len + 0.05) ? -5 : 0, g = gain(c.db + under + (k ? (r() - 0.5) * 2 : 0)), L = g * Math.min(1, 1 - c.pan), R = g * Math.min(1, 1 + c.pan), a = Math.round(t0 * FS);
  for (let i = Math.max(0, -a), len = Math.floor(x.length / rate) - 1; i < len && a + i < N; i++) { const p = i * rate, q = Math.floor(p), v = x[q] + (x[q + 1] - x[q]) * (p - q); sfx[(a + i) * 2] += v * L; sfx[(a + i) * 2 + 1] += v * R; }
}
/* the air of each place: a quiet background, so the film never falls into digital silence. Neighbours with the same air run on. */
const air = new Float32Array(N), quiet = silent === lines.length && (o["no-music"] || !info.music?.chapters?.length); let beds = 0;
if (!o["no-sounds"] && !o["no-air"]) for (let i = 0; i < T.length; ) {
  const pick = (s) => (s.air && typeof s.air === "object" ? s.air : { id: s.air, db: 0 }), a = pick(T[i]); let j = i + 1; while (j < T.length && pick(T[j]).id === a.id && pick(T[j]).db === a.db) j++;
  const from = T[i].start, to = j < T.length ? T[j].start + T[j].into : total, s = a.id && books[a.id]; if (a.id && (!s || !fs.existsSync(s.file))) missing.add(a.id);
  if (s && fs.existsSync(s.file)) { beds++; used.set(a.id, 1); const x = load(s.file).slice(1200), F = Math.min(FS, x.length >> 2), step = x.length - F, g = gain((quiet ? -34 : -43) + 30 + (a.db || 0)) , A = Math.round(from * FS), Z = Math.min(N, Math.round(to * FS)), soft = Math.min(FS * 0.9, (Z - A) / 3); for (let k = 0; A + k < Z; k++) { const p = k % step, v = k >= step && p < F ? x[p] * Math.sqrt(p / F) + x[step + p] * Math.sqrt(1 - p / F) : x[p]; air[A + k] += v * g * Math.min(1, k / soft, (Z - A - k) / soft); } }
  i = j;
}
/* music. It stops while a raw clip plays, because the clip has its own sound and the sudden silence is half of the joke. music: true in the clip keeps it. */
const raw_ = T.flatMap((s) => s.clips.filter((c) => c.sound && !c.music && !(c.over && lines.some((l) => c.at < l.at + l.len && c.at + c.len > l.at)))), stopped = (t) => { let m = 0; for (const c of raw_) m = Math.max(m, Math.min(1, Math.max(0, (t - c.at + 0.08) / 0.08), Math.max(0, (c.at + c.len + 0.5 - t) / 0.5))); return m; };
let music = o["no-music"] ? null : await fit(dir, T, total);
if (music) {
  const f = path.join(work, "music.wav"); saveWav(f, music, 2); const g = gain(-26 - loudness(f).lufs), first = talk[0]?.[0] ?? 0, last = talk.at(-1)?.[1] ?? total; let e = 1;
  for (let i = 0; i < N; i++) { if (i % 64 === 0) { const t = i / FS; e = g * gain(-(info.music.dip ?? 8) * env(t, 0.4, 0.7) + 3 * Math.max(Math.min(1, Math.max(0, (first - t) / 0.8)), Math.min(1, Math.max(0, (t - last) / 0.8)))) * (1 - stopped(t)); } music[i * 2] *= e; music[i * 2 + 1] *= e; }
}
/* all together */
const mix = new Float32Array(N * 2); for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) mix[i * 2 + k] = (voice[i] + air[i] + sfx[i * 2 + k] + (music ? music[i * 2 + k] : 0)) * 0.6;
const raw = path.join(work, "mix.wav"), wav = path.join(out, "sound.wav"); saveWav(raw, mix, 2); saveWav(path.join(work, "voice.wav"), voice); saveWav(path.join(work, "sounds.wav"), sfx, 2); if (music) saveWav(path.join(work, "music.wav"), music, 2);
const want = +(o.lufs || info.lufs || -15), l0 = loudness(raw, true), up = Math.min(want - l0.lufs, silent === lines.length && !music ? -1.5 - l0.peak + 8 : 99); /* a film with only a few sounds is quiet on average: the loudest ones may be pressed by 8 dB, not more */
const master = (g) => ff("-i", raw, "-af", `volume=${g.toFixed(2)}dB,aresample=96000,alimiter=limit=0.8:attack=4:release=80:level=disabled,volume=${post.toFixed(2)}dB`, "-ar", 48000, wav); let post = 0; master(up); let l1 = loudness(wav, true); if (l1.peak > -1) { post = -1.2 - l1.peak; master(up); l1 = loudness(wav, true); } ff("-i", wav, "-b:a", "160k", path.join(out, "sound.mp3"));
const stamp = (t) => `${String(Math.floor(t / 3600)).padStart(2, "0")}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")},${String(Math.floor((t % 1) * 1000)).padStart(3, "0")}`; let i = 0;
fs.writeFileSync(path.join(out, "captions.srt"), [...lines, ...T.flatMap((s) => s.clips)].sort((a, b) => a.at - b.at).flatMap((l) => l.pieces.map((p, k) => `${++i}\n${stamp(p.at)} --> ${stamp(k + 1 < l.pieces.length ? l.pieces[k + 1].at : l.at + l.len + 0.15)}\n${p.text}\n`)).join("\n"));
const names = [...used.keys()]; if (names.length) fs.writeFileSync(path.join(out, "credits.md"), `# Sounds in this film\n\n${names.map((k) => `- ${k}: "${books[k].title}" by ${books[k].by}, ${books[k].license}, ${books[k].from}`).join("\n")}\n\nRecordings marked CC0 come from Freesound through the FSD50K collection (CC BY 4.0).\n`);
console.log(`${mmss(total)}, ${l1.lufs} LUFS, peak ${l1.peak} dB. ${lines.length - silent} of ${lines.length} lines have a voice. ${n} sounds, ${(n / (total / 60)).toFixed(0)} a minute.${music ? ` Music is ${(loudOf(voice, 1) - loudOf(music, 2, talk)).toFixed(0)} dB under the voice while it talks (14 to 20 is right).` : " No music."}`);
if (missing.size) console.log(`No sound file for: ${[...missing].join(", ")}. Make them with sound.mjs, or choose from sound.mjs list.`);
{ const x = load(wav), h = Math.round(FS / 10), holes = []; let a = -1; for (let i = 0; i * h < x.length; i++) { const dead = rms(x, i * h, (i + 1) * h) < 0.0004; if (dead && a < 0) a = i; if ((!dead || (i + 1) * h >= x.length) && a >= 0) { if (i - a >= 15 && i * h < x.length - 2 * FS) holes.push(`${mmss(a / 10)} for ${((i - a) / 10).toFixed(1)} s`); a = -1; } } if (holes.length) console.log(`Total silence, as if the film were broken, at: ${holes.slice(0, 6).join(", ")}. Give those scenes an air (sound.md), or a small sound, unless you mean it.`); }
if (o.list) for (const s of T) console.log(`${s.id}: ${cues.filter((c) => c.at >= s.start - 0.01 && c.at < s.start + s.length - 0.01).map((c) => `${c.id} ${mmss(c.at)}`).join(", ") || "none"}`);
{ const tight = []; for (let q = 1; q < cues.length; q++) if (cues[q].at - cues[q - 1].at < 0.05) tight.push(`${T.findLast((s) => cues[q].at >= s.start - 0.01)?.id} ${mmss(cues[q].at)} ${cues[q - 1].id} + ${cues[q].id}`); if (tight.length > 6) console.log(`${tight.length} sounds start on top of another one. Keep the one that matters: ${tight.slice(0, 12).join(", ")}${tight.length > 12 ? ` and ${tight.length - 12} more` : ""}`); }
console.log(wav);
function loudOf(x, ch, spans) { let s = 0, m = 0; for (const [a, z] of spans || talk) for (let i = Math.round(a * FS); i < Math.min(N, z * FS); i++) { const v = ch === 2 ? (x[i * 2] + x[i * 2 + 1]) / 2 : x[i]; if (ch === 1 && Math.abs(v) < 1e-4) continue; s += v * v; m++; } return db(Math.sqrt(s / Math.max(1, m))); }
