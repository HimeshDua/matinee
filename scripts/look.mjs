/* Pictures to judge the film by eye. Always builds the page first, and draws only the scenes it needs.
   node look.mjs                       one picture per scene, on one sheet: out/look/sheet.jpg
   node look.mjs --at 12.5,31          single full size pictures, by seconds of the film
   node look.mjs --at open:box+0.4     or by scene and moment
   node look.mjs --scene open          that scene, 12 moments from start to end
   node look.mjs --into open           the transition into that scene, 12 moments
   node look.mjs --from 10 --to 12 --n 12
   node look.mjs --every 1             the whole film, one picture a second, in sheets of 30
   node look.mjs --speed               how long one frame takes, for each scene and each transition
   node look.mjs --compare tries/felt,tries/board,tries/match [--out looks.jpg]    the opening shot of several looks on one sheet, marked A, B, C */
import fs from "node:fs"; import path from "node:path"; import { args, filmDir, ff, mmss, moment, stop } from "./lib/common.mjs"; import { build } from "./build.mjs"; import { open, openFilm, timesOf, inGroups } from "./lib/browser.mjs";
const o = args();
if (o.compare) {
  const list = String(o.compare).split(",").map((d) => path.resolve(d.trim())), file = path.resolve(o.out || "looks.jpg"), shots = [];
  for (const d of list) { if (!fs.existsSync(path.join(d, "film.json"))) stop(`No film in ${d}`); await build(d); const { T } = await timesOf(d), s = T[0], b = await openFilm(d, { only: [s.id] }), at = s.look === null ? s.length * 0.8 : moment(s, s.look); await b.js(`Film.seek(${s.start + at}); 0`); shots.push((await b.shot({ quality: 90 })).toString("base64")); (await b.js("Film.problems")).forEach((p) => console.log("PROBLEM", path.basename(d), p)); await b.close(); }
  const b = await open({}), n = shots.length, w = n < 4 ? Math.floor((1920 - 24 * (n + 1)) / n) : Math.floor((1920 - 72) / 2), rows = n < 4 ? 1 : Math.ceil(n / 2), h = Math.round((w * 9) / 16) + 64;
  await b.js(`document.body.innerHTML = ""; document.body.style.cssText = "margin:0;background:#fff;width:1920px;height:1080px;position:relative;font:600 34px system-ui,sans-serif;color:#111"; 0`);
  for (const [i, s] of shots.entries()) await b.js(`(async () => { const d = document.createElement("div"), m = new Image(); d.style.cssText = "position:absolute;left:${24 + (n < 4 ? i : i % 2) * (w + 24)}px;top:${(n < 4 ? 0 : i >> 1) * h + 12}px"; d.textContent = "${String.fromCharCode(65 + i)}"; m.src = "data:image/jpeg;base64,${s}"; m.style.cssText = "display:block;width:${w}px;margin-top:4px"; d.append(m); document.body.append(d); await m.decode(); })()`);
  const png = file.replace(/\.\w+$/, "") + ".full.jpg"; fs.writeFileSync(png, await b.shot({ quality: 95 })); await b.close(); ff("-i", png, "-vf", `crop=1920:${Math.min(1080, rows * h + 12)}:0:0`, "-frames:v", 1, "-q:v", 2, file); fs.unlinkSync(png); console.log(`${file}\n${list.map((d, i) => `${String.fromCharCode(65 + i)}: ${path.basename(d)}`).join("   ")}`); process.exit(0);
}
const dir = filmDir(o); await build(dir); const { T, total } = await timesOf(dir), out = path.join(dir, "out/look"); fs.mkdirSync(out, { recursive: true });
const find = (id) => T.find((s) => s.id === id) || stop(`No scene "${id}". Scenes: ${T.map((s) => s.id).join(", ")}`), span = (a, z, n) => Array.from({ length: n }, (_, i) => a + ((z - a) * i) / Math.max(1, n - 1)), sceneAt = (t) => T.find((s) => t < s.start + s.length) || T.at(-1);
const local = (s, e, what) => { const v = moment(s, e); return v === null ? stop(`${what} "${e}": no such moment in scene "${s.id}". It knows: ${Object.keys(s.marks).join(", ")}`) : v; };
const problems = new Set(), run = (ids, f, opt) => inGroups(dir, T, T.map((s) => s.id).filter((id) => ids.includes(id)), async (b, g) => { const r = await f(b, g); (await b.js("Film.problems")).concat(b.log).forEach((p) => problems.add(p)); return r; }, opt);

if (o.speed) {
  const rows = (await run(T.map((s) => s.id), async (b, ids) => { const got = []; for (const id of ids) { const s = find(id), time = async (a, z) => { const ms = []; await b.js(`Film.seek(${a}); 0`); await b.shot(); for (const t of span(a, z, 7)) { const t0 = performance.now(); await b.js(`Film.seek(${t}); 0`); await b.shot({ quality: 96 }); ms.push(performance.now() - t0); } return ms.sort((x, y) => x - y)[3]; }; got.push([id, s.into ? await time(s.start + 0.02, s.start + s.into - 0.02) : null, await time(s.start + s.into + 0.05, s.start + s.length - 0.05)]); } return got; }, { jobs: 1 })).flat();
  for (const [id, a, c] of rows) console.log(`${id.padEnd(18)} ${c.toFixed(0).padStart(4)} ms a frame${a ? `, into it (${find(id).transition}) ${a.toFixed(0)} ms` : ""}`);
  console.log("An empty page takes about 50 ms. Under 200 is good. Over 350 makes a long render: see \"Speed\" in references/engine.md. Other programs slow these numbers down.");
  for (const p of problems) console.log("PROBLEM", p); process.exit(0);
}
let name = "sheet", times, cols = 4, size = 640;
if (o.at) { times = String(o.at).split(",").map((q) => { const [id, e] = q.split(":"); return e === undefined ? +id : find(id).start + local(find(id), e, "--at"); }); if (times.some(Number.isNaN)) stop("--at takes seconds (12.5) or a scene and a moment (open:box+0.4)"); name = "at"; }
else if (o.scene) { const s = find(o.scene); times = span(s.start + s.into, s.start + s.length - 0.05, +o.n || 12); name = `scene-${s.id}`; }
else if (o.into) { const s = find(o.into); if (!s.into) stop(`"${s.id}" starts with a plain cut`); times = span(Math.max(0, s.start - 0.1), s.start + s.into + 0.1, +o.n || 12); name = `into-${s.id}`; }
else if (o.from !== undefined) { times = span(+o.from, +o.to, +o.n || 12); name = `from-${o.from}-to-${o.to}`; }
else if (o.every) { times = []; for (let t = 0; t < total; t += +o.every) times.push(t); name = "every"; cols = 6; size = 400; }
else times = T.map((s) => s.start + (s.look === null ? s.length * 0.8 : local(s, s.look, "look:")));
const files = times.map((t, i) => path.join(out, o.at ? `at-${String(o.at).split(",")[i].replace(/[^\w.+-]/g, "-")}.jpg` : `_${process.pid}-${i}.jpg`)); /* several of these may run side by side */
await run(times.map((t) => sceneAt(t).id), async (b, ids) => { for (const [i, t] of times.entries()) if (ids.includes(sceneAt(t).id)) { await b.js(`Film.seek(${t}); 0`); fs.writeFileSync(files[i], await b.shot({ quality: 90 })); } });
if (!o.at) {
  const per = cols * (cols === 6 ? 5 : Math.ceil(Math.min(times.length, 24) / cols)), rows = per / cols;
  for (let k = 0; k * per < files.length; k++) { const part = files.slice(k * per, (k + 1) * per), sheet = path.join(out, `${name}${files.length > per ? `-${k + 1}` : ""}.jpg`); ff(...part.flatMap((f) => ["-i", f]), "-filter_complex", part.map((_, i) => `[${i}]scale=${size}:-1[a${i}]`).join(";") + ";" + part.map((_, i) => `[a${i}]`).join("") + `concat=n=${part.length}:v=1:a=0,tile=${cols}x${Math.min(rows, Math.ceil(part.length / cols))}:padding=8:margin=8:color=0x222222`, "-frames:v", 1, "-q:v", 3, sheet); console.log(sheet); }
  files.forEach((f) => fs.unlinkSync(f));
  console.log(times.map((t, i) => `${i + 1}: ${mmss(t)}${!o.scene && !o.into && !o.every && o.from === undefined ? " " + T[i].name : ""}`).join("   "));
} else files.forEach((f) => console.log(f));
for (const p of problems) console.log("PROBLEM", p);
