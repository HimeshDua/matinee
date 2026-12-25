/* Puts engine, world, scenes, voice times and fonts into one page: index.html. Open it in any browser to watch the film.
   node build.mjs [--film dir] [--one-file]     --one-file also packs pictures and sound inside, for sending or publishing. */
import fs from "node:fs"; import path from "node:path"; import { SKILL, args, filmDir, readJson, stop } from "./lib/common.mjs";
export async function build(dir, o = {}) {
  const read = (f) => fs.readFileSync(path.join(dir, f), "utf8"), eng = (f) => fs.readFileSync(path.join(SKILL, "engine", f), "utf8");
  for (const f of ["world.js", "scenes.js"]) if (!fs.existsSync(path.join(dir, f))) stop(`${f} is missing in ${dir}`);
  const info = readJson(path.join(dir, "film.json")), voice = readJson(path.join(dir, "voice/voice.json"), {}), world = read("world.js");
  if (fs.existsSync(path.join(dir, "out/sound.mp3"))) info.sound = "out/sound.mp3";
  /* raw clips cut for this film with memes.mjs cut: the page loads their pictures from clips/, one file has them inside */
  const clips = readJson(path.join(dir, "clips/clips.json")); if (clips) info.clips = clips;
  const names = [...((world.match(/googleFonts\s*:\s*\[([^\]]*)\]/) || [])[1] || "").matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] || m[2]);
  const safe = (js) => js.replace(/<\/script/gi, "<\\/script"), put = (t, k, v) => t.replace(`/*${k}*/`, () => v);
  /* pictures named in the scenes travel inside the page, so a canvas may use them and one file is enough */
  const type = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", gif: "image/gif" }, files = {};
  const code = (world + "\n" + read("scenes.js")).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{}(])\/\/.*$/gm, "$1"); /* not the names in comments */
  for (const [f] of code.matchAll(/images\/[\w./-]+?\.(()png|jpe?g|webp|svg|gif)/g)) { const p = path.join(dir, f), e = f.split(".").at(-1); if (!files[f] && fs.existsSync(p)) files[f] = `data:${type[e]};base64,${fs.readFileSync(p).toString("base64")}`; else if (!files[f]) console.warn(`${f} is missing`); }
  if (o.oneFile && clips) for (const [k, c] of Object.entries(clips)) if (new RegExp(`\\b${k}\\b`).test(code)) for (let i = 1; i <= c.n; i++) { const f = `clips/${k}/${String(i).padStart(4, "0")}.webp`; files[f] = `data:image/webp;base64,${fs.readFileSync(path.join(dir, f)).toString("base64")}`; }
  let html = eng("page.html");
  for (const [k, v] of Object.entries({ TITLE: String(info.title || "Film").replace(/</g, "&lt;"), FONTS: await fonts(dir, names), INFO: safe(JSON.stringify(info)), VOICE: safe(JSON.stringify(voice)), FILES: JSON.stringify(files), ENGINE: safe(eng("film.js")), KIT: safe(eng("kit.js") + "\n" + eng("cast.js")), WORLD: safe(world), SCENES: safe(read("scenes.js")), PLAYER: safe(eng("player.js")) })) html = put(html, k, v);
  if (o.oneFile && info.sound) html = html.replace(/"sound":"out\/sound\.mp3"/, () => `"sound":"data:audio/mpeg;base64,${fs.readFileSync(path.join(dir, "out/sound.mp3")).toString("base64")}"`);
  const out = path.join(dir, o.oneFile ? "out/film-page.html" : "index.html"); fs.mkdirSync(path.dirname(out), { recursive: true }); if (!fs.existsSync(out) || fs.readFileSync(out, "utf8") !== html) { const half = `${out}.${process.pid}`; fs.writeFileSync(half, html); fs.renameSync(half, out); } /* in one step, so that another tool never reads half a page */
  return out;
}
/* Google Fonts are downloaded once and kept in fonts/, so every render uses the same letters, also offline. */
async function fonts(dir, names) {
  let css = "";
  const own = path.join(dir, "fonts/own.css"); if (fs.existsSync(own)) css += fs.readFileSync(own, "utf8");
  for (const n of names) {
    const file = path.join(dir, "fonts", n.replace(/[^\w]+/g, "-").slice(0, 80) + ".css");
    if (!fs.existsSync(file)) {
      const r = await fetch(`https://fonts.googleapis.com/css2?family=${n.trim().replace(/ /g, "+")}&display=block`, { headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" } }).catch(() => null);
      if (!r || !r.ok) { console.warn(`Font not found or no internet: ${n}. Check the spelling on fonts.google.com, or put a woff2 file and an own.css in fonts/.`); continue; }
      let got = "";
      for (const [, subset, face] of (await r.text()).matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*{[^}]*})/g)) if (/^latin(-ext)?$/.test(subset)) { const url = face.match(/url\((https:[^)]+)\)/)[1], b = Buffer.from(await (await fetch(url)).arrayBuffer()); got += face.replace(url, `data:font/woff2;base64,${b.toString("base64")}`) + "\n"; }
      fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, got);
    }
    css += fs.readFileSync(file, "utf8");
  }
  return css;
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url))) { const o = args(); console.log(await build(filmDir(o), { oneFile: o["one-file"] })); }
