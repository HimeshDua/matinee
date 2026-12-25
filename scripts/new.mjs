/* Starts a film folder.   node new.mjs <folder> [--world <name in worlds/>] [--mood <name>] [--title "..."]
   A try of a look:        node new.mjs <film>/tries/felt --world felt --mood midnight
   Take a try as the film: node new.mjs <film> --take <film>/tries/felt     copies its world, scenes, pictures, clips and fonts, keeps story.md */
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { SKILL, args, stop, readJson, writeJson } from "./lib/common.mjs";
const o = args(), dir = path.resolve(o._[0] || stop("Name the folder: node new.mjs my-film")), have = fs.readdirSync(path.join(SKILL, "worlds")).filter((d) => fs.existsSync(path.join(SKILL, "worlds", d, "world.js")));
if (o.take) {
  const from = path.resolve(o.take), film = path.join(dir, "film.json"), a = readJson(path.join(from, "film.json")), b = readJson(film), old = path.join(dir, "out", "before-" + path.basename(from));
  for (const f of ["world.js", "scenes.js", "images", "fonts", "sounds", "clips"]) if (fs.existsSync(path.join(from, f))) { if (fs.existsSync(path.join(dir, f))) fs.cpSync(path.join(dir, f), path.join(old, f), { recursive: true }); fs.cpSync(path.join(from, f), path.join(dir, f), { recursive: true }); }
  fs.writeFileSync(film, JSON.stringify({ ...b, world: a.world, ...(a.mood ? { mood: a.mood } : {}) }, null, 1)); console.log(`${dir} now has the look of ${path.basename(from)}. What was there before is in ${path.relative(dir, old)}.`); process.exit(0);
}
if (fs.existsSync(path.join(dir, "film.json"))) stop(`${dir} already holds a film. To give it the look of a try: --take <the try's folder>`);
const w = o.world || "blank"; if (!have.includes(w)) stop(`No world "${w}". Worlds to start from: ${have.join(", ")}`);
for (const d of ["images", "voice/takes", "music", "sounds", "out"]) fs.mkdirSync(path.join(dir, d), { recursive: true });
fs.copyFileSync(path.join(SKILL, "worlds", w, "world.js"), path.join(dir, "world.js"));
const pics = path.join(SKILL, "worlds", w, "images"); if (fs.existsSync(pics)) fs.cpSync(pics, path.join(dir, "images"), { recursive: true });
fs.writeFileSync(path.join(dir, "scenes.js"), `/* The scenes, in order. references/engine.md has every option. */
scene({
  id: "open", name: "Opening",
  say: ["Write the first line here, and mark {thing}the word that brings something on stage."],
  facts: [],
  draw: () => piece(660, 340, 600, 400, { id: "thing" }, svg(600, 400, \`<path d="\${Kit.outline(600, 400, { seed: 3 })}" fill="#888"/>\`)),
  play(s) { s.enter("#thing", { at: "thing" }); },
});
`);
fs.writeFileSync(path.join(dir, "story.md"), "# Story\n\n## Facts\n\nEvery name and number in the script, with where it comes from.\n\n| Fact | Source | Status | Person |\n|---|---|---|---|\n\n## The one idea\n\n## Shape\n\n## Beats\n\n");
writeJson(path.join(dir, "film.json"), { title: o.title || path.basename(dir), fps: 60, captions: true, world: w, ...(o.mood ? { mood: o.mood } : {}), voice: { tool: "", name: "", take: 950, say: {} }, music: { chapters: [] } });
fs.writeFileSync(path.join(dir, ".gitignore"), "out/parts*/\nvoice/work/\nmusic/work/\n");
/* films made earlier: beside this one, or up to three folders higher. Tries do not count. */
const past = []; for (let up = path.dirname(dir), n = 0; n < 3 && up !== path.dirname(up) && up !== os.homedir(); n++, up = path.dirname(up)) for (const d of fs.readdirSync(up, { withFileTypes: true })) { const at = path.join(up, d.name), f = path.join(at, "film.json"); if (!d.isDirectory() || /^(tries|try\b)/.test(d.name) || path.basename(up) === "tries" || (dir + path.sep).startsWith(at + path.sep) || !fs.existsSync(f)) continue; try { const v = readJson(f); past.push(`  ${path.relative(process.cwd(), at)}: world ${v.world || "?"}${v.mood ? ` (${v.mood})` : ""}, voice ${v.voice?.name || "none"}`); } catch {} }
if (past.length) console.log(`Films made here before. Choose something else this time:\n${past.slice(0, 10).join("\n")}${past.length > 10 ? `\n  and ${past.length - 10} more` : ""}`);
console.log(`${dir}\nWorld: ${w}. Next: story.md, then world.js and scenes.js, then look.mjs.`);
