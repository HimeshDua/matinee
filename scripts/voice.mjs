/* The narrator's voice, from script to exact word times.
   node voice.mjs script              writes one text file per take: voice/takes/01.txt ... Takes that did not change keep their recording.
   node voice.mjs record --voice ID   records the open takes with the ElevenLabs API (needs ELEVENLABS_API_KEY). With another tool, put the audio at voice/takes/01.mp3 yourself.
   node voice.mjs cut                 cuts the takes into lines, times every word, evens the loudness, writes voice/voice.json and voice/voice.wav
                                      Word times come from voice/takes/01.json (any transcript with start times). Without one, lines are found by the pauses.
   node voice.mjs samples             makes voice/samples/* equally loud and writes a page to compare them by ear */
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import { args, filmDir, ff, load, saveWav, loudness, gain, db, rms, peak, readJson, writeJson, stop, FS, mmss } from "./lib/common.mjs"; import { build } from "./build.mjs"; import { timesOf } from "./lib/browser.mjs";
const o = args(), dir = filmDir(o), info = readJson(path.join(dir, "film.json")), V = path.join(dir, "voice"), TK = path.join(V, "takes"), cfg = info.voice || {}, cmd = o._[0];
const audio = (n) => ["wav", "mp3", "m4a", "flac", "ogg", "opus"].map((x) => path.join(TK, `${n}.${x}`)).find(fs.existsSync);
const hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
async function lines() { await build(dir); return (await timesOf(dir)).T; }

if (cmd === "script") {
  const T = (await lines()).filter((s) => s.lines.length), max = +cfg.take || 950, was = readJson(path.join(V, "takes.json"), []), tags = cfg.tags !== false;
  const spoken = (s) => { let t = s; for (const [a, b] of Object.entries(cfg.say || {}).sort((x, y) => y[0].length - x[0].length)) t = t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu"), b); return t; };
  const say = (s) => { let mood = ""; return s.lines.map((l) => { const m = l.mood && l.mood !== mood && tags ? `[${l.mood}] ` : ""; if (l.mood) mood = l.mood; return m + spoken(l.text); }).join("\n"); };
  /* several speakers ("@mina ..."): each one gets takes of their own, with their lines from all scenes */
  const who = [...new Set(T.flatMap((s) => s.lines.map((l) => l.by || "")))], rows = [], cast = cfg.cast || {}, plan = []; let open = 0; fs.mkdirSync(TK, { recursive: true });
  for (const by of who) {
  const part = T.map((s) => ({ id: s.id, lines: s.lines.filter((l) => (l.by || "") === by) })).filter((s) => s.lines.length), scene = (id) => part.find((s) => s.id === id);
  /* keep the old groups when they still fit, so one changed line means one new recording */
  let groups = was.filter((w) => (w.by || "") === by).map((w) => w.scenes.filter(scene)).filter((g) => g.length); const order = groups.flat().join();
  const size = (g) => g.reduce((n, id) => n + say(scene(id)).length + 12, 0);
  if (order !== part.map((s) => s.id).join() || groups.some((g) => size(g) > max * 1.05 && g.length > 1)) { groups = []; for (const s of part) { const g = groups.at(-1); if (g && size([...g, s.id]) <= max) g.push(s.id); else groups.push([s.id]); } }
  for (const g of groups) { const text = g.map((id) => say(scene(id))).join(tags ? "\n[pause]\n" : "\n\n"); plan.push({ by, g, text, h: hash(by + (cast[by] || "") + text) }); }
  }
  /* a recording belongs to its words, not to its number: when takes move up or down, the files move with them */
  const files = (n) => fs.readdirSync(TK).filter((f) => f.startsWith(n + ".") && !f.includes(".old-") && !f.endsWith(".txt")), shelf = new Map();
  for (const w of was) for (const f of files(w.take)) { fs.renameSync(path.join(TK, f), path.join(TK, `moving-${w.hash}${f.slice(w.take.length)}`)); shelf.set(w.hash, [...(shelf.get(w.hash) || []), f.slice(w.take.length)]); }
  /* words that were recorded before and came back: take the old recording again */
  for (const { h } of plan) if (!shelf.has(h)) for (const f of fs.readdirSync(TK).filter((f) => f.includes(`.old-${h}.`))) { const x = f.endsWith(".words") ? ".json" : path.extname(f); fs.renameSync(path.join(TK, f), path.join(TK, `moving-${h}${x}`)); shelf.set(h, [...(shelf.get(h) || []), x]); }
  plan.forEach(({ by, g, text, h }, i) => {
    const n = String(i + 1).padStart(2, "0"); for (const x of shelf.get(h) || []) fs.renameSync(path.join(TK, `moving-${h}${x}`), path.join(TK, n + x)); shelf.delete(h);
    const done = audio(n); fs.writeFileSync(path.join(TK, n + ".txt"), text + "\n"); if (!done) open++; rows.push({ take: n, hash: h, ...(by ? { by } : {}), scenes: g });
    console.log(`${n}  ${text.length} letters  ${done ? "recorded" : "RECORD"}  ${by ? `${by}${cast[by] ? ` (voice: ${cast[by]})` : " (no voice yet: voice.cast in film.json)"}: ` : ""}${g.join(", ")}`);
  });
  for (const [h, xs] of shelf) { const w = was.find((q) => q.hash === h); for (const x of xs) fs.renameSync(path.join(TK, `moving-${h}${x}`), path.join(TK, `${w.take}.old-${h}${x === ".json" ? ".words" : x}`)); }
  writeJson(path.join(V, "takes.json"), rows);
  const all = T.flatMap((s) => s.lines), w = all.reduce((n, l) => n + l.text.split(" ").length, 0);
  console.log(`${w} words in ${all.length} lines. ${open} takes to record, ${rows.reduce((n, r) => n + fs.readFileSync(path.join(TK, r.take + ".txt"), "utf8").length, 0)} letters in all.`);
}

else if (cmd === "record") {
  const key = process.env.ELEVENLABS_API_KEY || stop("ELEVENLABS_API_KEY is not set. Use a voice tool you have, and save each take as voice/takes/NN.mp3."), one = o.voice || cfg.id;
  for (const r of readJson(path.join(V, "takes.json"), [])) {
    const voice = (r.by && cfg.cast?.[r.by]) || one || stop(r.by ? `Who speaks "${r.by}"? Add the voice id to voice.cast in film.json` : "Add --voice <id>");
    if (audio(r.take) && !o.fresh) continue;
    const text = fs.readFileSync(path.join(TK, r.take + ".txt"), "utf8").trim();
    const q = await fetch(`${process.env.ELEVENLABS_BASE || "https://api.elevenlabs.io"}/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_192`, { method: "POST", headers: { "xi-api-key": key, "content-type": "application/json" }, body: JSON.stringify({ text, model_id: o.model || cfg.model || "eleven_v4", voice_settings: { stability: +(o.stability || 0.5), similarity_boost: 0.75 } }) });
    if (!q.ok) stop(`Take ${r.take}: ${q.status} ${(await q.text()).slice(0, 400)}`);
    const j = await q.json(), a = j.alignment, words = []; let cur = null, tag = 0;
    a.characters.forEach((c, i) => { if (c === "[") tag = 1; if (!tag && /\S/.test(c)) { cur ||= { text: "", start: a.character_start_times_seconds[i] }; cur.text += c; cur.end = a.character_end_times_seconds[i]; } else if (cur) { words.push(cur); cur = null; } if (c === "]") tag = 0; }); if (cur) words.push(cur);
    fs.writeFileSync(path.join(TK, r.take + ".mp3"), Buffer.from(j.audio_base64, "base64")); writeJson(path.join(TK, r.take + ".json"), { words }); console.log(`Take ${r.take} recorded`);
  }
}

else if (cmd === "cut") {
  const T = await lines(), takes = readJson(path.join(V, "takes.json")) || stop("Run voice.mjs script first"), out = { scenes: {} }, wav = []; let pos = 0, poor = 0;
  const LEVEL = -17, put = (x) => { const at = pos / FS; wav.push(x); pos += x.length; const hush = new Float32Array(Math.round(0.25 * FS)); wav.push(hush); pos += hush.length; return at; };
  for (const tk of takes) {
    const f = audio(tk.take); if (!f) { console.log(`Take ${tk.take} has no recording yet, its lines keep the guessed times`); continue; }
    const work = path.join(V, "work"); fs.mkdirSync(work, { recursive: true }); const lvl = loudness(f), even = path.join(work, tk.take + ".wav");
    ff("-i", f, "-af", `highpass=f=70,volume=${(LEVEL - lvl.lufs).toFixed(2)}dB,alimiter=limit=0.84:attack=3:release=60:level=disabled`, "-ac", 1, "-ar", FS, even);
    const x = load(even), D = x.length / FS, H = 0.005, E = Array.from({ length: Math.floor(D / H) }, (_, i) => db(rms(x, i * H * FS, (i + 2) * H * FS)));
    const floor = [...E].sort((a, b) => a - b)[Math.floor(E.length * 0.05)], QUIET = Math.min(-34, Math.max(-50, floor + 9)), silent = (t) => (E[Math.round(t / H)] ?? -99) < QUIET;
    const holes = []; for (let i = 0, a = -1; i <= E.length; i++) { const q = i < E.length && E[i] < QUIET; if (q && a < 0) a = i; if (!q && a >= 0) { if ((i - a) * H >= 0.04) holes.push([a * H, i * H]); a = -1; } }
    const L = tk.scenes.flatMap((id) => { const s = T.find((q) => q.id === id); if (!s) return []; const mine = s.lines.map((l, k) => ({ id, k, by: l.by || "", text: l.text, words: l.text.split(" ") })).filter((l) => l.by === (tk.by || "")); return mine.map((l, k) => ({ ...l, last: k === mine.length - 1 })); });
    const heard = transcript(path.join(TK, tk.take + ".json")); let edges;
    if (heard) {
      const say = L.flatMap((l, i) => l.words.map((w, j) => ({ w, i, j }))), hit = align(say.map((q) => q.w), heard.map((h) => h.text)); say.forEach((q, n) => { q.h = hit[n] < 0 ? null : heard[hit[n]]; });
      L.forEach((l, i) => { l.say = say.filter((q) => q.i === i); l.got = l.say.filter((q) => q.h).length / l.say.length; });
      edges = [[holes[0] && holes[0][0] < 0.05 ? holes[0][1] : 0]];
      for (let i = 0; i + 1 < L.length; i++) { /* the pause between two lines: the longest one between the last word heard here and the first word heard there */
        const A = say.filter((q) => q.i <= i && q.h).at(-1), B = say.find((q) => q.i > i && q.h), rest = (from, to) => say.slice(from, to).reduce((n, q) => n + q.w.length + 1, 0) * 0.068, a = A ? (A.h.end || A.h.start + 0.2) + rest(say.indexOf(A) + 1, say.findIndex((q) => q.i > i)) : 0, b = B ? B.h.start - rest(say.findIndex((q) => q.i > i), say.indexOf(B)) : D, lo = Math.min(a, b) - 0.12, hi = Math.max(a, b) + 0.12;
        /* transcripts often start a word early, inside the pause before it. So the longest pause wins, and distance costs only a little. A pause that already ended the line before is taken: a one-word line would vanish in it. */
        const g = holes.filter((h) => h[0] >= edges[i][0] && h[1] > (A?.h.start ?? 0) + 0.05 && h[0] < (B ? Math.max(B.h.start + 0.12, (B.h.end || 0) - 0.05) : D)).map((h) => ({ h, s: h[1] - h[0] - 0.25 * Math.max(0, h[0] - hi, lo - h[1]) })).sort((p, q) => q.s - p.s)[0]?.h || [Math.max(a, b - 0.06), Math.max(a, b - 0.06) + 0.02];
        edges[i][1] = g[0]; edges.push([g[1]]);
      }
      edges.at(-1)[1] = holes.at(-1) && holes.at(-1)[1] > D - 0.06 ? holes.at(-1)[0] : D;
    } else edges = byPauses(L, holes, D);
    L.forEach((l, i) => {
      const a = Math.max(i ? edges[i - 1][1] : 0, edges[i][0] - 0.035), z = Math.min(i + 1 < L.length ? edges[i + 1][0] : D, edges[i][1] + 0.09), cut = x.slice(Math.round(a * FS), Math.round(z * FS)), len = cut.length / FS;
      for (let q = 0, n = Math.round(0.006 * FS); q < n; q++) { cut[q] *= q / n; cut[cut.length - 1 - q] *= q / n; }
      const speech = [edges[i][0] - a, edges[i][1] - a], soft = steady(cut, LEVEL, cfg.level ?? 0.7), t = l.words.map((_, j) => { const h = l.say?.[j].h; return h ? h.start - a : null; }), W = l.words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1 + (w.match(/\d/g) || []).length * 2);
      t[0] = speech[0]; for (let j = 1; j < t.length; j++) if (t[j] === null || t[j] <= t[j - 1] || t[j] >= speech[1]) t[j] = null;
      for (let j = 1; j < t.length; j++) if (t[j] === null) { let e = j; while (e < t.length && t[e] === null) e++; const end = e < t.length ? t[e] : speech[1], sum = W.slice(j - 1, e).reduce((p, q) => p + q, 0); let c = 0; for (let q = j; q < e; q++) { c += W[q - 1]; t[q] = t[j - 1] + ((end - t[j - 1]) * c) / sum; } }
      const loud = Array.from({ length: Math.ceil(len * 20) }, (_, q) => rms(cut, (q / 20) * FS, ((q + 1.6) / 20) * FS)), top = Math.max(...loud) || 1;
      const hushAfter = i + 1 < L.length && !l.last ? edges[i + 1][0] - edges[i][1] : 0.45;
      (out.scenes[l.id] ||= [])[l.k] = { text: l.text, len: +len.toFixed(3), from: +put(soft).toFixed(4), gap: +Math.max(0.12, Math.min(0.6, Math.max(0.3, hushAfter)) - 0.12).toFixed(3), words: t.map((q) => +q.toFixed(3)), loud: loud.map((q) => Math.min(9, Math.round((q / top) * 9))) };
      if (l.say && l.got < 0.6) { poor++; console.log(`LISTEN take ${tk.take} at ${mmss(a)}: "${l.text}" was heard as "${heard.filter((h) => h.start >= a - 0.05 && h.start < z).map((h) => h.text).join(" ")}"`); }
    });
    console.log(`Take ${tk.take}: ${L.length} lines, ${D.toFixed(1)} s, ${lvl.lufs} LUFS before, ${heard ? "word times from the transcript" : "no transcript, lines found by their pauses"}`);
  }
  const all = new Float32Array(pos); let c = 0; for (const w of wav) { all.set(w, c); c += w.length; } saveWav(path.join(V, "voice.wav"), all); writeJson(path.join(V, "voice.json"), out, true);
  await build(dir); const { total, problems: prob } = await timesOf(dir); prob.forEach((p) => console.log("PROBLEM", p));
  console.log(`The film is now ${mmss(total)} long.${poor ? ` Listen to the ${poor} lines above: the words heard differ from the script (names often do).` : ""}`);
}

else if (cmd === "samples") {
  const S = path.join(V, "samples"), files = fs.existsSync(S) ? fs.readdirSync(S).filter((f) => /\.(mp3|wav|m4a|ogg|flac)$/.test(f) && !f.startsWith("even-")).sort() : []; if (!files.length) stop("Put the voice samples in voice/samples first, one file per voice, named after the voice");
  const rows = files.map((f) => { const name = f.replace(/\.\w+$/, ""), out = `even-${name}.mp3`, p = path.join(S, f); ff("-i", p, "-af", `silenceremove=start_periods=1:start_threshold=-45dB,volume=${(-18 - loudness(p).lufs).toFixed(2)}dB,alimiter=limit=0.84:level=disabled`, "-ar", 44100, "-b:a", "192k", path.join(S, out)); return { name, out, ...pitch(load(path.join(S, out), 1, 16000), 16000) }; });
  const b64 = (f) => fs.readFileSync(path.join(S, f)).toString("base64"), pic = o.picture && fs.existsSync(path.resolve(dir, o.picture)) ? `<img src="data:image/${path.extname(o.picture).slice(1).replace("jpg", "jpeg").replace("svg", "svg+xml")};base64,${fs.readFileSync(path.resolve(dir, o.picture)).toString("base64")}" alt="">` : "";
  fs.writeFileSync(path.join(S, "index.html"), `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Which one is it?</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:28px;padding:32px;font:18px/1.5 system-ui,sans-serif;background:#f3f1ec;color:#24231f}h1{font-size:32px;margin:0;font-weight:600}img{height:220px;display:block}div{display:grid;grid-template-columns:140px minmax(220px,420px);gap:16px;align-items:center}audio{width:100%}p{margin:0;color:#625f57}</style><main style="display:grid;gap:22px">${pic}<h1>Which voice is this character?</h1>${rows.map((r) => `<div><strong>${r.name}</strong><audio controls preload="metadata" src="data:audio/mpeg;base64,${b64(r.out)}"></audio></div>`).join("")}</main></html>`);
  rows.forEach((r) => console.log(`${r.name}: about ${r.hz} Hz${r.hz > 210 ? ", light and small" : r.hz > 165 ? ", light" : r.hz > 120 ? ", middle" : ", deep"}, moves over ${r.move} semitones${r.move > 17 ? " (lively)" : r.move < 9 ? " (flat)" : ""}, ${r.sec.toFixed(1)} s`)); const hz = rows.map((r) => r.hz); if (rows.length > 1 && Math.max(...hz) / Math.min(...hz) < 1.25) console.log("They sit close together in pitch, so these numbers cannot choose between them. Ears or the tool's own description of each voice can."); console.log(path.join(S, "index.html"));
} else stop("Say what to do: script, record, cut or samples");

/* ---------- helpers ---------- */
/* any transcript: finds the longest list of things that have a text and a start time */
function transcript(f) {
  if (!fs.existsSync(f)) return null; let best = [];
  const num = (v) => (typeof v === "string" ? (/:/.test(v) ? v.replace(",", ".").split(":").reduce((a, b) => a * 60 + +b, 0) : +v) : v);
  const read = (w) => { if (Array.isArray(w)) w = { text: w[0], start: w[1], end: w[2] }; const text = w.word ?? w.text ?? w.punctuated_word ?? w.token ?? w.value; let s = w.start ?? w.start_time ?? w.startTime ?? w.start_ts ?? w.begin ?? w.from ?? w.timestamps?.from, e = w.end ?? w.end_time ?? w.endTime ?? w.end_ts ?? w.to; if (w.offsets) { s = w.offsets.from / 1000; e = w.offsets.to / 1000; } if (w.start_ms !== undefined) { s = w.start_ms / 1000; e = w.end_ms / 1000; } return typeof text === "string" && s !== undefined && Number.isFinite(num(s)) ? { text: text.trim(), start: num(s), end: num(e) } : null; };
  const lists = [], walk = (v) => { if (Array.isArray(v)) { const l = (typeof v[0] === "string" ? [] : v).filter((q) => q && typeof q === "object" && (!q.type || q.type === "word")).map(read).filter((q) => q && /[\p{L}\p{N}]/u.test(q.text)); if (l.length) lists.push(l); v.forEach(walk); } else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  walk(readJson(f));
  const nested = lists.filter((l) => l.every((w) => !/\s/.test(w.text))); if (nested.length) best = nested.flat().sort((a, b) => a.start - b.start).filter((w, i, a) => !i || w.start !== a[i - 1].start || w.text !== a[i - 1].text);
  else for (const l of lists) for (const s of l) { const ws = s.text.split(/\s+/), n = ws.join("").length; let c = 0; for (const w of ws) { best.push({ text: w, start: s.start + ((s.end - s.start) * c) / n, end: s.end }); c += w.length; } } /* only sentences have times: share them out by letters */
  if (best.length && best.at(-1).start > 3600) best = best.map((w) => ({ ...w, start: w.start / 1000, end: w.end / 1000 }));
  return best.length ? best : null;
}
/* matches the script with what was heard, also when a word was heard a little wrong. Gives the index heard, or -1 */
function align(a, b) {
  const N = (w) => w.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, ""), A = a.map(N), B = b.map(N), m = A.length, n = B.length, W = n + 1, S = new Float32Array((m + 1) * W), GAP = -0.45;
  const like = (x, y) => { if (x === y) return 1; if (!x || !y) return -1; const p = Array.from({ length: y.length + 1 }, (_, i) => i); for (let i = 1; i <= x.length; i++) { let d = p[0]; p[0] = i; for (let j = 1; j <= y.length; j++) { const q = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (x[i - 1] === y[j - 1] ? 0 : 1)); d = q; } } const r = 1 - p[y.length] / Math.max(x.length, y.length); return r > 0.5 ? r * 0.9 : -0.8; };
  for (let i = 1; i <= m; i++) S[i * W] = i * GAP; for (let j = 1; j <= n; j++) S[j] = j * GAP;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) S[i * W + j] = Math.max(S[(i - 1) * W + j - 1] + like(A[i - 1], B[j - 1]), S[(i - 1) * W + j] + GAP, S[i * W + j - 1] + GAP);
  const out = new Array(m).fill(-1); for (let i = m, j = n; i > 0 && j > 0; ) { const l = like(A[i - 1], B[j - 1]), v = S[i * W + j]; if (Math.abs(v - S[(i - 1) * W + j - 1] - l) < 1e-4) { if (l > 0) out[i - 1] = j - 1; i--; j--; } else if (Math.abs(v - S[(i - 1) * W + j] - GAP) < 1e-4) i--; else j--; }
  return out;
}
/* no transcript: choose the pauses that give every line about the length its letters ask for */
function byPauses(L, holes, D) {
  const a = holes[0] && holes[0][0] < 0.05 ? holes[0][1] : 0, z = holes.at(-1) && holes.at(-1)[1] > D - 0.06 ? holes.at(-1)[0] : D, H = holes.filter((h) => h[0] > a + 0.2 && h[1] < z - 0.2 && h[1] - h[0] >= 0.1), n = L.length, letters = L.map((l) => l.text.length + (l.text.match(/\d/g) || []).length * 3), rate = (z - a) / (letters.reduce((p, q) => p + q, 0) + n * 5);
  if (H.length < n - 1) { let c = a; return L.map((_, i) => { const e = c + (letters[i] + 5) * rate, r = [c, e]; c = e; return r; }); }
  const cost = Array.from({ length: n }, () => new Array(H.length + 1).fill(Infinity)), from = cost.map((r) => [...r]);
  for (let i = 0; i < n; i++) for (let h = 0; h <= H.length; h++) { const end = h < H.length ? H[h][0] : z; if ((i === n - 1) !== (h === H.length)) continue; for (let p = i ? 0 : -1; p < (i ? h : 0); p++) { const base = i ? cost[i - 1][p] : 0, st = i ? H[p][1] : a, want = letters[i] * rate, c = base + ((end - st - want) / Math.sqrt(want)) ** 2 - (h < H.length ? Math.min(0.8, H[h][1] - H[h][0]) * 1.2 : 0); if (c < cost[i][h]) { cost[i][h] = c; from[i][h] = p; } } }
  const out = []; for (let i = n - 1, h = H.length; i >= 0; i--) { const p = from[i][h]; out.unshift([i ? H[p][1] : a, h < H.length ? H[h][0] : z]); h = p; } return out;
}
/* the middle pitch of a voice, to describe it. The ear decides. */
function pitch(x, rate) { const W = Math.round(rate * 0.035), lo = Math.floor(rate / 420), hi = Math.floor(rate / 60), hop = Math.round(rate * 0.02), f0 = [], lev = []; for (let s = 0; s + W + hi < x.length; s += hop) lev.push(rms(x, s, s + W)); const gate = [...lev].sort((a, b) => a - b)[Math.floor(lev.length * 0.95)] * 0.12;
  lev.forEach((v, k) => { if (v < gate) return; const s = k * hop, c = new Float32Array(hi + 1); let run = 0; for (let l = 1; l <= hi; l++) { let d = 0; for (let i = 0; i < W; i++) d += (x[s + i] - x[s + i + l]) ** 2; run += d; c[l] = (d * l) / (run || 1); } let l = lo; while (l <= hi && c[l] > 0.15) l++; if (l > hi) return; while (l < hi && c[l + 1] < c[l]) l++; f0.push(rate / l); });
  f0.sort((a, b) => a - b); const q = (p) => f0[Math.floor((f0.length - 1) * p)] || 1; return { hz: Math.round(q(0.5)), move: Math.round(12 * Math.log2(q(0.9) / q(0.1))), sec: x.length / rate }; }

/* A shout and a whisper in one take can be 18 dB apart, and then the quiet punch line is lost under the music. This pulls slow loudness (about a second) toward the level of the film: 0 leaves the line alone, 1 makes all equal. */
function steady(x, level, much) {
  if (!much) return x; const H = Math.round(FS * 0.05), n = Math.ceil(x.length / H), P = Array.from({ length: n }, (_, i) => { let q = 0, c = 0; for (let j = i * H; j < (i + 1) * H && j < x.length; j++) { q += x[j] ** 2; c++; } return q / (c || 1); });
  const g = P.map((_, i) => { const w = P.slice(Math.max(0, i - 11), i + 12), top = Math.max(...w); if (top < 1e-6) return 0; const k = w.filter((q) => q > top / 100), l = 10 * Math.log10(k.reduce((p, q) => p + q, 0) / k.length); return Math.max(-7, Math.min(11, (level - 1 - l) * much)); });
  const m = g.map((_, i) => { const w = g.slice(Math.max(0, i - 6), i + 7); return w.reduce((p, q) => p + q, 0) / w.length; }), y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { const u = i / H, a = Math.floor(u), d = m[a] + ((m[a + 1] ?? m[a]) - m[a]) * (u - a), v = x[i] * 10 ** (d / 20), s = Math.abs(v); y[i] = s > 0.7 ? Math.sign(v) * (0.7 + 0.25 * Math.tanh((s - 0.7) / 0.25)) : v; }
  return y;
}
