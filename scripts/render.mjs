/* Renders the pictures of the film, one exact frame at a time, then joins them with out/sound.wav into an MP4.
   node render.mjs [--fps 60] [--jobs 4] [--out out/film.mp4] [--scenes open,queue] [--draft]
   Finished parts are kept in out/parts and used again. A change in one scene draws that scene again, and the start of the next one. A change in world.js draws all. --draft: 30 frames a second, quicker saving, and a file of its own (<film>-draft.mp4).
   --crf 14: for an archive or a big screen, twice the size (17 is the usual, and looks the same on a laptop).
   --share 25: a second, smaller file of about 25 MB from the finished film, for chats. */
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import crypto from "node:crypto"; import { spawn } from "node:child_process";
import { args, filmDir, ff, ffAsync, FFMPEG, probe, mmss, readJson, pool, stop } from "./lib/common.mjs"; import { build } from "./build.mjs"; import { openFilm, needs, room } from "./lib/browser.mjs";
const o = args();
if (o.share) { /* a smaller copy of the finished film for chats and mail */
  const dir = filmDir(o), own = path.join(dir, `out/${path.basename(dir)}.mp4`), any = fs.existsSync(path.join(dir, "out")) ? fs.readdirSync(path.join(dir, "out")).filter((f) => /\.mp4$/.test(f) && !/-(small|draft|part)\.mp4$/.test(f)) : [], film = fs.existsSync(own) ? own : path.join(dir, "out", any[0] || "none"); if (!fs.existsSync(film)) stop("Render the film first."); const mb = +o.share || 25, sec = +probe(film, "-show_entries", "format=duration").format.duration, rate = Math.floor((mb * 8000 * 0.95) / sec - 128), small = film.replace(/\.mp4$/, "-small.mp4"), part = film.replace(/\.mp4$/, "-part.mp4"), log = path.join(dir, "out/share"), h = rate < 1500 ? 720 : 1080;
  if (rate < 400) stop(`${mb} MB is too small for ${sec.toFixed(0)} seconds. Take ${Math.ceil((sec * 528) / 8000 / 0.95)} or more.`); for (const pass of [1, 2]) ff("-i", film, "-vf", `scale=-2:${h}:flags=lanczos,fps=30`, "-c:v", "libx264", "-preset", "slow", "-b:v", rate + "k", "-pass", pass, "-passlogfile", log, ...(pass === 1 ? ["-an", "-f", "null", "-"] : ["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", part])); fs.renameSync(part, small); for (const f of fs.readdirSync(path.join(dir, "out"))) if (/^share-\d+\.log(\.mbtree)?$/.test(f)) fs.unlinkSync(path.join(dir, "out", f));
  console.log(`${small}  ${(fs.statSync(small).size / 1e6).toFixed(1)} MB, ${h} lines, 30 frames a second. The big file stays the original.`); process.exit(0);
}
const dir = filmDir(o), page = await build(dir), info = readJson(path.join(dir, "film.json")), fps = +(o.fps || (o.draft ? 30 : info.fps || 60)), crf = o.crf || (o.draft ? 20 : 17), parts = path.join(dir, `out/parts-${fps}`); fs.mkdirSync(parts, { recursive: true });
const start = Date.now(), B = `scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p`, X264 = ["-c:v", "libx264", "-preset", o.draft ? "veryfast" : "fast", "-crf", crf, "-threads", 2, "-g", fps * 2, "-bf", 0, "-profile:v", "high", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
/* is the graphics chip quicker here? Try both for a moment. */
async function pace(gpu) { try { const s = T.reduce((a, c) => (c.length > a.length ? c : a)), b = await openFilm(dir, { gpu, only: needs(T, [s.id]) }), n = 14; let t0; for (let i = 0; i < n; i++) { if (i === 4) t0 = Date.now(); await b.js(`Film.seek(${s.start + (s.length * (i + 1)) / (n + 2)}); 0`); await b.shot({ quality: 95 }); } const ms = (Date.now() - t0) / (n - 4); await b.close(); return ms; } catch { return 1e9; } }
const b0 = await openFilm(dir, { only: [] }), T = await b0.js("Film.timeline()"), Film_total = await b0.js("Film.total"), problems = await b0.js("Film.problems");
/* one scene as it is written: its functions and values, its voice and its times */
const written = await b0.js(`(() => { const show = (v) => JSON.stringify(v, (k, x) => (typeof x === "function" ? String(x) : x)); return Film.scenes.map((d, i) => ({ id: d.id, own: show(d) + show((Film.voice.scenes || {})[d.id] || 0) + Film.acts[i].dur, bits: [...(d.say || []), ...Object.values(d).filter((x) => typeof x === "function").map(String)] })); })()`); await b0.close();
for (const p of problems) console.log("PROBLEM", p);
const [slow, quick] = o.gpu !== undefined ? [1, 0] : [await pace(false), await pace(true)], gpu = o.gpu === "off" ? false : quick < slow * 0.85;
/* cut the film in parts of 12 seconds at most, on exact frame numbers */
const frames = Math.round(Film_total * fps), want = o.scenes && String(o.scenes).split(","), list = [];
if (want) for (const id of want) if (!T.some((s) => s.id === id)) stop(`No scene "${id}"`);
T.forEach((s, i) => { const a = Math.round(s.start * fps), z = i + 1 < T.length ? Math.round(T[i + 1].start * fps) : frames; if (want && !want.includes(s.id)) return; const n = Math.ceil((z - a) / (12 * fps)); for (let k = 0; k < n; k++) list.push({ id: s.id, name: `${s.id}-${k}`, at: s.start, a: a + Math.round(((z - a) * k) / n), z: a + Math.round(((z - a) * (k + 1)) / n) }); });
const jobs = +(o.jobs || Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2), Math.floor(room() / 9e8) || 1)));
/* the fingerprint of a scene: what is written in it and in the scene before, and everything all scenes share (engine, world, helpers in scenes.js) */
const sha = (t) => crypto.createHash("sha1").update(t).digest("hex").slice(0, 12); let common = fs.readFileSync(page, "utf8").replace(/window\.FILM_INFO=.*?;window\.FILM_VOICE=.*?;window/s, ""); const blocks = fs.readFileSync(path.join(dir, "scenes.js"), "utf8").replace(/<\/script/gi, "<\\/script").match(/^scene\(\{[\s\S]*?^\}\);?/gm) || []; for (const x of blocks.length === written.length ? blocks : written.flatMap((w) => w.bits)) common = common.replace(x, () => ""); common = sha(common + JSON.stringify([info.mood, info.captions, info.world, readJson(path.join(dir, "clips/clips.json"), 0)]));
const print = Object.fromEntries(written.map((w, i) => [w.id, sha(common + w.own + (T[i].into && i ? written[i - 1].own : ""))]));
const books = path.join(parts, "done.json"), done = readJson(books, {}); let made = 0, kept = 0, shots = 0;
console.log(`${mmss(Film_total)}, ${frames} frames at ${fps} a second, ${list.length} parts, ${jobs} at a time, ${gpu ? "graphics chip" : "processor"} drawing (${Math.min(slow, quick).toFixed(0)} ms a picture)`);
let failed = 0; const todo = list.filter((p) => { const key = `${print[p.id]}-${p.a - Math.round(p.at * fps)}-${p.z - p.a}-${crf}`; p.key = key; p.file = path.join(parts, p.name + ".mp4"); if (done[p.name] === key && fs.existsSync(p.file) && !o.fresh) { kept++; return false; } return true; }).sort((x, y) => y.z - y.a - (x.z - x.a)), size = todo.reduce((n, p) => n + p.z - p.a, 0); let drawn = 0, said = Date.now();
await Promise.all(Array.from({ length: Math.min(jobs, todo.length) }, async () => {
  let b = null, used = 0;
  for (let p; (p = todo.splice(Math.max(0, b ? todo.findIndex((q) => b.only.at(-1) === q.id) : 0), 1)[0]); ) { /* first the parts of the scene that is already open */
    for (let go = 0, enc = null; go < 2; go++) try {
      const only = needs(T, [p.id]); if (b && used > 6) { await b.close(); b = null; } if (!b) { b = await openFilm(dir, { gpu, only }); used = 0; } else if (only.some((id) => !b.only.includes(id))) await b.load(dir, only); used++;
      enc = spawn(FFMPEG, ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", fps, "-i", "-", "-vf", B, ...X264, "-video_track_timescale", 60000, p.file + ".tmp.mp4"].map(String), { stdio: ["pipe", "inherit", "inherit"] }); let over = false; const ended = new Promise((r) => { enc.on("close", (c) => { over = true; r(c); }); enc.on("error", () => { over = true; r(-1); }); }); enc.stdin.on("error", () => {});
      let last = null, sig = null; await b.js(`Film.seek(${Math.max(0, p.a / fps - 0.02)}); 0`);
      for (let f = p.a; f < p.z; f++) {
        const s = await b.js(`Film.seek(${f / fps + 1e-5})`);
        if (s !== sig || !last) { last = await b.shot({ quality: o.draft ? 88 : 96 }); sig = s; shots++; } /* same picture as before: no need to draw it again */
        if (!over && !enc.stdin.write(last)) await Promise.race([new Promise((r) => enc.stdin.once("drain", r)), ended]); if (over) throw new Error("ffmpeg stopped early, see its message above");
        drawn++; if (Date.now() - said > 20000) { said = Date.now(); console.log(`  ${Math.round((drawn / size) * 100)}%, about ${mmss((((Date.now() - start) / drawn) * (size - drawn)) / 1000)} left`); }
      }
      enc.stdin.end(); const code = await ended; if (code) throw new Error("ffmpeg stopped with " + code);
      const n = +probe(p.file + ".tmp.mp4", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets").streams[0].nb_read_packets; if (n !== p.z - p.a) throw new Error(`${n} frames instead of ${p.z - p.a}`);
      fs.renameSync(p.file + ".tmp.mp4", p.file); done[p.name] = p.key; fs.writeFileSync(books, JSON.stringify(done)); made++; break;
    } catch (e) { console.log(`part ${p.name}: ${e.message}${go ? "" : ", trying once more"}`); enc?.kill(); if (b) await b.close().catch(() => {}); b = null; if (go) failed++; }
  }
  if (b) await b.close();
}));
if (failed) stop(`${failed} parts failed`);
console.log(`${made} parts made, ${kept} kept, ${shots} different pictures, ${((Date.now() - start) / 1000).toFixed(0)} s`);
if (want) { console.log("Only the chosen scenes were made. Run without --scenes to join the film."); process.exit(0); }
/* join */
const out = path.resolve(dir, o.out || `out/${path.basename(dir)}${o.draft ? "-draft" : ""}.mp4`), all = path.join(parts, "all.h264"), fd = fs.openSync(all, "w");
const bits = await pool(4, list, async (p) => { const f = p.file.replace(/mp4$/, "h264"); await ffAsync("-i", p.file, "-c", "copy", "-bsf:v", "h264_mp4toannexb", "-f", "h264", f); return f; });
const keep = new Set(list.map((p) => p.name + ".mp4")); for (const f of fs.readdirSync(parts)) if (/\.mp4$/.test(f) && !keep.has(f)) { fs.unlinkSync(path.join(parts, f)); delete done[f.slice(0, -4)]; } /* parts of scenes that are gone */
for (const f of bits) { fs.writeSync(fd, fs.readFileSync(f)); fs.unlinkSync(f); } fs.closeSync(fd);
const sound = path.join(dir, "out/sound.wav"), has = fs.existsSync(sound); fs.mkdirSync(path.dirname(out), { recursive: true });
ff("-framerate", fps, "-i", all, ...(has ? ["-i", sound] : []), "-map", "0:v", ...(has ? ["-map", "1:a", "-c:a", "aac", "-b:a", "256k", "-ar", 48000] : []), "-c:v", "copy", "-metadata", `title=${info.title || ""}`, "-movflags", "+faststart", out); fs.unlinkSync(all);
if (!has) console.log("No out/sound.wav yet, so this film is silent. Run mix.mjs first.");
const heavy = fs.statSync(out).size / 1e6; console.log(`${out}  ${heavy.toFixed(1)} MB, ${((Date.now() - start) / 1000).toFixed(0)} s${heavy > 30 ? `\nFor a chat or a mail, make a small copy too: node render.mjs --share 25` : ""}`);
