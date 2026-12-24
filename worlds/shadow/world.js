/* Shadow theatre: black jointed card puppets and cut-outs between a lamp and a cloth screen.
   Three rules hold it together.
   1. Everything is INK. Depth is only how much lamp comes through: tissue 0.12 (far) to 0.6 (near), card 1.
   2. A black thing needs light behind it. Never put a puppet in front of black card.
   3. Things are drawn around the point they stand on, hang from or turn at: put(x, y, drawing). */

/* ---------- moods: like the tinted reels of silent film. Pick one in film.json: "mood": "moon" ----------
   Each lamp is [centre, middle, edge]. Lamps by meaning: calm = an ordinary day, trouble = something is wrong,
   search = night, somebody looks for it, joy = it is solved. gel = colored tissue for the ONE thing that matters. */
const MOODS = {
  lantern: { ground: "#7a3512", ink: "#150b08", gel: "#c8321c", lamps: { calm: ["#ffe6a6", "#f0a848", "#8a3f16"], trouble: ["#ffcf9a", "#dd6a35", "#6e1d10"], search: ["#f3eeb0", "#86a868", "#1c4238"], joy: ["#fff6cf", "#fbcb5e", "#b8641c"] } },
  moon: { ground: "#1d4656", ink: "#07131a", gel: "#e8892f", lamps: { calm: ["#effaf0", "#8cc3c4", "#1f4f60"], trouble: ["#e9f0c0", "#8fa562", "#2c4230"], search: ["#d9ecf5", "#5c95b8", "#12304a"], joy: ["#fff3dc", "#f4b48c", "#8f4a3c"] } },
  meadow: { ground: "#3c5a22", ink: "#0f140a", gel: "#d9483b", lamps: { calm: ["#fbfbd0", "#bccb6a", "#4a6a28"], trouble: ["#fbe3b0", "#d0913c", "#653611"], search: ["#e2f2d2", "#6da58c", "#164438"], joy: ["#fff1e4", "#f3a596", "#9c3c3e"] } },
};
const MOOD = MOODS[Film.info.mood] || MOODS.lantern;
const INK = MOOD.ink;
const FLOOR = 900; /* where feet stand. The playboard with the caption starts at 928. */

/* ---------- small geometry ---------- */
const f1 = (n) => (+n).toFixed(1);
const turnPt = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/* at(x, y, drawing, scale, rot): places a drawing inside another drawing. scale can be [x, y]; -1 mirrors. */
const at = (x, y, inner, scale = 1, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${[scale].flat().join(" ")})">${inner}</g>`;
/* put(x, y, drawing, { id, scale, rot, z, cls }): one thing on the stage. It turns and grows around x, y. */
const put = (x, y, inner, o = {}) => piece(x, y, 2, 2, { origin: "0 0", ...o }, svg(2, 2, inner));
/* joint("arm", x, y, rot, drawing): a part that turns at a pin. Move it with s.tween("#ada .arm", { rot: -60 }). */
const joint = (cls, x, y, rot, inner) => `<g class="${cls}" data-rot="${rot || 0}" style="transform-box:view-box;transform-origin:${x}px ${y}px">${inner}</g>`;
/* limb: a tapered round bar between two circles. Arms, legs, fingers, branches. */
const limbD = (x1, y1, r1, x2, y2, r2) => {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1, a = Math.atan2(y2 - y1, x2 - x1), b = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
  const p = (x, y, r, q) => `${f1(x + Math.cos(q) * r)} ${f1(y + Math.sin(q) * r)}`;
  return `M${p(x1, y1, r1, a + b)}A${r1} ${r1} 0 ${b < Math.PI / 2 ? 1 : 1} 1 ${p(x1, y1, r1, a - b)}L${p(x2, y2, r2, a - b)}A${r2} ${r2} 0 0 1 ${p(x2, y2, r2, a + b)}Z`;
};
const limb = (...v) => `<path d="${limbD(...v)}" fill="${INK}"/>`;
const bones = (pts) => pts.slice(1).map((p, i) => limb(...pts[i], ...p)).join(""); /* bones([[x, y, r], ...]) a bent finger or arm */

/* ---------- cut holes: path strings to add to a card. Light falls through them. ---------- */
const hole = {
  dot: (x, y, r) => `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  leaf: (x, y, l, w, deg = 0) => { const a = (deg * Math.PI) / 180, p = (u, v) => turnPt(u, v, a).map((q, i) => f1(q + (i ? y : x))).join(" "); return `M${p(0, 0)}Q${p(l * 0.45, -w)} ${p(l, 0)}Q${p(l * 0.45, w)} ${p(0, 0)}Z`; },
  diamond: (x, y, w, h = w) => `M${f1(x)} ${f1(y - h)}L${f1(x + w)} ${f1(y)}L${f1(x)} ${f1(y + h)}L${f1(x - w)} ${f1(y)}Z`,
  petals: (x, y, r, n = 6, turn = 0) => range(n, (i) => { const g = turn + (i * 360) / n, a = (g * Math.PI) / 180; return hole.leaf(x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24, r * 0.76, r * 0.3, g); }) + hole.dot(x, y, r * 0.13),
  slot: (x, y, w, h) => `M${f1(x)} ${f1(y + w * 0.6)}Q${f1(x + w / 2)} ${f1(y - w * 0.35)} ${f1(x + w)} ${f1(y + w * 0.6)}L${f1(x + w)} ${f1(y + h)}L${f1(x)} ${f1(y + h)}Z`,
  cut: (x1, y1, x2, y2, w = 3) => { const l = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / l) * w, ny = ((x2 - x1) / l) * w, mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return `M${f1(x1)} ${f1(y1)}L${f1(mx + nx / 2)} ${f1(my + ny / 2)}L${f1(x2)} ${f1(y2)}L${f1(mx - nx / 2)} ${f1(my - ny / 2)}Z`; }, /* a thin knife cut */
};
/* card(outline, holes): black card with light through the holes. Holes must lie inside the outline and not overlap. */
const card = (d, holes = "", o = {}) => `<path fill-rule="evenodd" fill="${o.fill || INK}" d="${d}${holes}"/>`;
/* gel(outline, color): colored tissue glued behind a hole. One per scene at most. */
const gel = (d, color = MOOD.gel) => `<path d="${d}" fill="${color}"/>`;
/* lit(outline): a shape where the bare lamp shows, for windows and flames in front of card */
const lit = (d, o = 1) => `<path d="${d}" fill="var(--hot)" opacity="${o}"/>`;
const wire = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- baked sheets ----------
   tissue(depth, shade, drawing, { blur, seed, id }): a plane of tissue. depth is for the camera, shade 0.1 to 1 is how dark.
   The drawing is painted once on a canvas, softened and given uneven paper, so it costs nothing later.
   It covers x from -300 to 2220 and y from -200 to 1040. No written words inside: fonts do not reach a baked sheet. */
const BAKE = {};
const baked = (x, y, w, h, inner, o = {}) => { const k = Kit.uid("bake"); BAKE[k] = { x, y, w, h, inner, blur: 0, shade: 1, res: (o.blur || 0) >= 2 ? 0.5 : 1, seed: 1, ...o }; const b = BAKE[k]; return `<canvas data-bake="${k}" width="${Math.ceil(w * b.res)}" height="${Math.ceil(h * b.res)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px"></canvas>`; };
const tissue = (depth, shade, inner, o = {}) => layer(depth, baked(-300, -200, 2520, 1240, inner, { shade, blur: Math.max(0, (0.62 - shade) * 4), seed: Math.round(shade * 90), ...o }), o.id ? { id: o.id } : {});
/* empty sky costs time in every frame: keep only the part of a sheet that has something on it */
function crop(c, b) {
  const w = Math.ceil(c.width / 8), h = Math.ceil(c.height / 8), m = Object.assign(document.createElement("canvas"), { width: w, height: h }), q = m.getContext("2d"); q.drawImage(c, 0, 0, w, h);
  const d = q.getImageData(0, 0, w, h).data; let l = w, r = -1, t = h, z = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3]) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); z = Math.max(z, j); }
  if (r < 0) return; const x0 = Math.max(0, l - 1) * 8, y0 = Math.max(0, t - 1) * 8, cw = Math.min(c.width, (r + 2) * 8) - x0, ch = Math.min(c.height, (z + 2) * 8) - y0;
  const keep = Object.assign(document.createElement("canvas"), { width: cw, height: ch }); keep.getContext("2d").drawImage(c, -x0, -y0); c.width = cw; c.height = ch; c.getContext("2d").drawImage(keep, 0, 0);
  Object.assign(c.style, { left: b.x + x0 / b.res + "px", top: b.y + y0 / b.res + "px", width: cw / b.res + "px", height: ch / b.res + "px" });
}
/* the browser draws a picture faster than a canvas */
async function picture(c) { const i = new Image(); i.src = URL.createObjectURL(await new Promise((ok) => c.toBlob(ok))); await i.decode(); i.style.cssText = c.style.cssText; c.replaceWith(i); }
/* the weave of the screen and its dark corners, together in one picture */
async function bakeCloth() {
  const c = document.getElementById("cloth"), x = c.getContext("2d"), t = new Image(); t.src = Kit.texture("cloth", { size: 240, color: "rgba(0,0,0,0)", thread: 3, dark: 0.1, light: 0.085, seed: 6 }).replace(/^url\(["']?|["']?\)$/g, ""); await t.decode();
  x.globalAlpha = 0.5; x.fillStyle = x.createPattern(t, "repeat"); x.fillRect(0, 0, 1920, 1080); x.globalAlpha = 1;
  x.setTransform(1180, 0, 0, 760, 960, 475); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1.18); g.addColorStop(0, INK + "00"); g.addColorStop(0.525, INK + "00"); g.addColorStop(0.746, INK + "66"); g.addColorStop(1, INK + "d8"); x.fillStyle = g; x.fillRect(-1, -1, 2, 2);
  await picture(c);
}
async function bakeAll() {
  await bakeCloth();
  await Promise.all([...document.querySelectorAll("canvas[data-bake]")].map(async (c) => {
    const b = BAKE[c.dataset.bake], x = c.getContext("2d"), im = new Image();
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}">${b.inner}</svg>`);
    await im.decode().catch(() => Film.problems.push("A baked sheet did not load. Check its SVG for var(), text or an open tag."));
    if (b.blur) x.filter = `blur(${b.blur * b.res}px)`;
    x.drawImage(im, 0, 0); x.filter = "none";
    if (b.shade < 1) { /* uneven tissue: cloudy patches and fibres, then the whole sheet at its shade */
      const def = Film.scenes.find((q) => q.id === c.closest("[data-scene]")?.dataset.scene) || {}, e = hex((MOOD.lamps[lightOf(def).lamp] || MOOD.lamps.calm)[2]), n = hex(INK), m = Math.max(0, 0.95 - b.shade * 1.05);
      x.globalCompositeOperation = "source-in"; x.fillStyle = `rgb(${e.map((v, i) => Math.round(n[i] + (v - n[i]) * m)).join()})`; x.fillRect(0, 0, c.width, c.height); /* thin tissue lets the lamp color through, thick tissue is nearly ink */
      x.globalCompositeOperation = "destination-out"; const r = rng(b.seed + 40);
      for (let i = 0; i < 26; i++) { const a = r() * c.width, d = r() * c.height, q = (0.08 + r() * 0.2) * c.width, g = x.createRadialGradient(a, d, 0, a, d, q); g.addColorStop(0, `rgba(0,0,0,${0.1 + r() * 0.12})`); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(a - q, d - q, 2 * q, 2 * q); }
      x.lineWidth = 1.2 * b.res; for (let i = 0; i < 420; i++) { const a = r() * c.width, d = r() * c.height, g = r() * 6.3, l = (20 + r() * 50) * b.res; x.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.12})`; x.beginPath(); x.moveTo(a, d); x.quadraticCurveTo(a + Math.cos(g) * l, d + Math.sin(g) * l, a + Math.cos(g + 0.6) * l * 1.8, d + Math.sin(g + 0.6) * l * 1.8); x.stroke(); }
      x.globalCompositeOperation = "destination-in"; x.fillStyle = `rgba(0,0,0,${b.shade})`; x.fillRect(0, 0, c.width, c.height);
    }
    crop(c, b); await picture(c);
  }));
}

/* ---------- the lamp behind the cloth: baked once for each color and place ---------- */
const LAMPS = {};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function lampPicture(cols, lx, ly, r) {
  const key = [cols, lx, ly, r].join(); if (LAMPS[key]) return LAMPS[key];
  const w = 840, h = 560, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), d = x.createImageData(w, h), q = rng(11), [a, b, e] = cols.map(hex), n = hex(INK);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = Math.hypot((i * 3 - 300 - lx) / 1.12, j * 3 - 300 - ly) / r, k = (j * w + i) * 4, g = (q() - 0.5) * 5, m = Math.min(1, u * 0.94) ** 1.15, far = Math.min(1, Math.max(0, u - 0.95) / 0.8);
    /* one soft curve through the three colors, so no ring shows */
    const z = a.map((v, s) => { const c = 2 * b[s] - (v + e[s]) / 2, y = (1 - m) ** 2 * v + 2 * m * (1 - m) * c + m * m * e[s]; return y + (n[s] - y) * far * far * 0.9; });
    for (let s = 0; s < 3; s++) d.data[k + s] = z[s] + g; d.data[k + 3] = 255;
  }
  x.putImageData(d, 0, 0); return (LAMPS[key] = `url(${c.toDataURL("image/jpeg", 0.93)})`);
}
/* a scene chooses its lamp with a field of its own: light: { lamp: "trouble", x: 1200, y: 420, r: 1150 } */
const lightOf = (def) => ({ lamp: "calm", x: 960, y: 430, r: 1150, ...(def.light || {}) });
function lamp(s) {
  const l = lightOf(s.def), c = MOOD.lamps[l.lamp] || MOOD.lamps.calm;
  ["--hot", "--mid", "--edge"].forEach((n, i) => s.root.style.setProperty(n, c[i]));
  return layer(0.08, `<div style="position:absolute;left:-300px;top:-300px;width:2520px;height:1680px;background:${lampPicture(c, l.x, l.y, l.r)} 0 0/100% 100%"></div>`);
}

/* ---------- scenery. These return drawings: use them in tissue(...) for far things, in put(...) for near ones ---------- */
const X0 = -300, X1 = 2220, DEEP = 1290;
/* hills({ y, amp, seed }) one rolling line */
const hills = (o = {}) => { const { y = 700, amp = 60, seed = 1, n = 9 } = o, r = rng(seed); return card(Kit.smooth(Array.from({ length: n }, (_, i) => [X0 + ((X1 - X0) * i) / (n - 1), y + (r() - 0.5) * 2 * amp]), false) + `L${X1} ${DEEP}L${X0} ${DEEP}Z`); };
/* town({ y, low, high, seed, from, to, lights }) roofs, towers and little lit windows on the line y */
const town = (o = {}) => {
  const { y = 700, low = 80, high = 210, seed = 1, from = X0, to = X1, lights = 0.45 } = o, r = rng(seed); let d = `M${from} ${DEEP}L${from} ${y}`, w = "", x = from;
  while (x < to) {
    const b = 62 + r() * 90, h = low + r() * (high - low), k = r(), t = y - h, m = x + b / 2; d += `L${f1(x)} ${f1(t)}`;
    if (k < 0.5) d += `L${f1(x - 7)} ${f1(t)}L${f1(m)} ${f1(t - b * 0.55)}L${f1(x + b * 0.72)} ${f1(t - b * 0.3)}v${-26}h14v${f1(38)}L${f1(x + b + 7)} ${f1(t)}`;
    else if (k < 0.68) d += `h${f1(b * 0.2)}v-18h${f1(b * 0.6)}v18`; else if (k < 0.86) d += `L${f1(x - 5)} ${f1(t)}Q${f1(m - 4)} ${f1(t - b * 0.35)} ${f1(m)} ${f1(t - b * 1.5)}Q${f1(m + 4)} ${f1(t - b * 0.35)} ${f1(x + b + 5)} ${f1(t)}`; else d += `C${f1(x - 8)} ${f1(t - b * 0.5)} ${f1(m - 10)} ${f1(t - b * 0.62)} ${f1(m)} ${f1(t - b * 0.95)}C${f1(m + 10)} ${f1(t - b * 0.62)} ${f1(x + b + 8)} ${f1(t - b * 0.5)} ${f1(x + b)} ${f1(t)}`;
    d += `L${f1(x + b)} ${f1(t)}`;
    for (let v = t + 20; v < y - 24; v += 40) for (let u = x + 13; u < x + b - 20; u += 27) if (r() < lights) w += hole.slot(u, v, 11, 19);
    x += b + (r() < 0.25 ? 12 + r() * 30 : 0); d += `L${f1(x)} ${f1(y)}`;
  }
  return card(d + `L${x} ${DEEP}Z`, w);
};
/* tree(h, { kind: "lace" | "bare" | "poplar" | "pine", seed, lean }) stands on 0,0 */
const tree = (h, o = {}) => {
  const { kind = "lace", seed = 1, lean = 0 } = o, r = rng(seed); let tr = "", lv = "";
  if (kind === "pine") { let d = `M${-h * 0.02} 0L${h * 0.02} 0L${h * 0.02} ${-h * 0.12}`; const L = [], R = []; for (let i = 0; i < 7; i++) { const y = -h * (0.12 + i * 0.12), w = h * 0.24 * (1 - i / 7.6); R.push(`L${f1(w)} ${f1(y + h * 0.035)}L${f1(w * 0.36)} ${f1(y - h * 0.1)}`); L.unshift(`L${f1(-w * 0.36)} ${f1(y - h * 0.1)}L${f1(-w)} ${f1(y + h * 0.035)}`); } return card(d + R.join("") + `L0 ${-h}` + L.join("") + `L${-h * 0.02} ${-h * 0.12}Z`, range(6, (i) => hole.leaf(0, -h * (0.2 + i * 0.115), h * 0.05, h * 0.008, -90))); }
  if (kind === "poplar") { for (let i = 0; i < 150; i++) { const u = r(), w = Math.sin(Math.PI * Math.pow(u, 0.75)) * h * 0.1, x = (r() - 0.5) * 2 * w, y = -h * (0.12 + u * 0.88); lv += hole.leaf(x, y, h * 0.075, h * 0.014, -90 + (x / (w || 1)) * 38); } return limb(0, 0, h * 0.018, 0, -h * 0.85, h * 0.004) + `<path d="${lv}" fill="${INK}"/>`; }
  const grow = (x, y, a, l, w, n) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; tr += limbD(x, y, w, x2, y2, w * 0.68); if (!n) { if (kind === "lace") for (let i = 0; i < 9; i++) { const g = r() * 360, q = r() * h * 0.055; lv += hole.leaf(x2 + Math.cos(g) * q, y2 + Math.sin(g) * q, h * (0.035 + r() * 0.03), h * 0.012, g); } return; } const k = r() < 0.4 ? 3 : 2; for (let i = 0; i < k; i++) grow(x2, y2, a + (i - (k - 1) / 2) * (0.62 + r() * 0.3) + (r() - 0.5) * 0.25, l * (0.7 + r() * 0.14), w * 0.62, n - 1); };
  grow(0, 0, -Math.PI / 2 + lean, h * 0.27, h * 0.036, 4); return `<path d="${tr}" fill="${INK}"/><path d="${lv}" fill="${INK}"/>`;
};
/* branch(len, { seed }) a leafy branch from 0,0 to the right. Hang it in from an edge, close to the lens. */
const branch = (len, o = {}) => { const r = rng(o.seed || 1), pts = Array.from({ length: 9 }, (_, i) => [(len * i) / 8, Math.sin(i * 0.8 + (o.seed || 1)) * len * 0.035 + i * i * len * 0.0022]); let s = ""; pts.forEach((p, i) => { if (i) s += limbD(...pts[i - 1], 13 * (1 - i / 10), ...p, 13 * (1 - (i + 1) / 10)); for (let k = 0; k < 5; k++) { const up = k % 2 ? 1 : -1, g = up * (28 + r() * 45), x = p[0] + r() * len * 0.1; if (i < 8) s += hole.leaf(x, p[1] + 3 * up, len * (0.08 + r() * 0.05), len * 0.021, g); } }); return `<path d="${s}" fill="${INK}"/>`; };
/* ground(y, { kind: "grass" | "cobble" | "plank" | "plain", seed }) the black floor. Feet stand on y. */
const ground = (y = FLOOR, o = {}) => {
  const { kind = "cobble", seed = 1 } = o, r = rng(seed); let d = `M${X0} ${DEEP}L${X0} ${y}`, x = X0, more = "";
  if (kind === "cobble") while (x < X1) { const w = 34 + r() * 40; d += `C${f1(x + 5)} ${f1(y - 8 - r() * 5)} ${f1(x + w - 5)} ${f1(y - 8 - r() * 5)} ${f1(x + w)} ${y}`; x += w; }
  else if (kind === "grass") { while (x < X1) { const w = 60 + r() * 80; x += w; d += `L${f1(x)} ${f1(y + (r() - 0.5) * 8)}`; } for (let i = 0; i < 260; i++) { const a = X0 + r() * (X1 - X0), t = r() < 0.12 ? 2.1 : 1; more += hole.leaf(a, y + 8, (22 + r() * 34) * t, 3.4, -90 + (r() - 0.5) * 50); if (t > 1) more += hole.dot(a, y - 40 - r() * 20, 5); } }
  else if (kind === "plank") while (x < X1) { const w = 150 + r() * 120; d += `L${f1(x + w - 5)} ${f1(y + (r() - 0.5) * 5)}v12h5v-12`; x += w; }
  return card(d + `L${X1} ${y}L${X1} ${DEEP}Z`) + (more ? `<path d="${more}" fill="${INK}"/>` : "");
};
/* wall({ from, to, top, y, seed, teeth, arch: { x, w, h } }) stones with thin knife cuts, battlements, a hole for a gate */
const archD = (x, y, w, h) => `M${x - w / 2} ${y}L${x - w / 2} ${f1(y - h + w * 0.62)}C${f1(x - w / 2)} ${f1(y - h + w * 0.3)} ${f1(x - w * 0.24)} ${f1(y - h + w * 0.1)} ${x} ${y - h}C${f1(x + w * 0.24)} ${f1(y - h + w * 0.1)} ${f1(x + w / 2)} ${f1(y - h + w * 0.3)} ${f1(x + w / 2)} ${f1(y - h + w * 0.62)}L${x + w / 2} ${y}Z`;
const wall = (o = {}) => {
  const { from = X0, to = X1, top = 300, y = DEEP, seed = 1, teeth = true, arch = null, stones = 1 } = o, r = rng(seed); let d = `M${from} ${y}L${from} ${top}`, c = "";
  if (teeth) for (let x = from; x < to; ) { const w = 46 + r() * 8; d += `L${f1(x)} ${top - 44}L${f1(Math.min(to, x + w))} ${f1(top - 44 + (r() - 0.5) * 5)}L${f1(Math.min(to, x + w))} ${top}L${f1(Math.min(to, x + w + 36))} ${top}`; x += w + 36; } else d += `L${to} ${top}`;
  for (let v = top + 46, k = 0; v < y - 20; v += 58, k++) for (let u = from + 30 + (k % 2) * 60; u < to - 130; u += 124) if (r() < 0.5 * stones && !(arch && Math.abs(u + 50 - arch.x) < arch.w / 2 + 110 && v > arch.y - arch.h - 60)) { c += hole.cut(u, v, u + 74 + r() * 30, v + (r() - 0.5) * 5, 4); if (r() < 0.5) c += hole.cut(u + 112, v + 8, u + 112, v + 50, 4); }
  return card(d + `L${to} ${y}Z`, c + (arch ? archD(arch.x, arch.y, arch.w, arch.h) : ""));
};
const moon = (r = 90, phase = 0.4) => card(`M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${f1(r * (1 + phase))} ${f1(r * (1 + phase))} 0 0 0 0 ${-r}Z`);
const cloud = (w = 400, seed = 1) => { const r = rng(seed), n = 6; let d = `M${-w / 2} 0`; for (let i = 0; i < n; i++) { const a = w / n, h = Math.sin(((i + 0.5) / n) * Math.PI) * w * 0.17 + r() * 16; d += `a${f1(a * 0.56)} ${f1(h * 0.7 + 14)} 0 0 1 ${f1(a)} 0`; } return card(d + "Z", range(3, (i) => hole.cut(-w * 0.32 + i * w * 0.18, -10 - r() * 12, -w * 0.16 + i * w * 0.2, -12 - r() * 8, 4))); };

/* ---------- the gate: two lace doors that turn. Stands on 0,0. openGate() below moves it. ---------- */
const doorLeaf = (w, h) => { /* hinge at 0, meets the other leaf at w. The pattern repeats when the door is wide. */
  const u = Math.min(w * 0.33, h * 0.132), cy = -h * 0.4, base = -h * 0.585, L = Math.min(w * 0.68, h * 0.31), m = Math.max(1, Math.round(w / (u * 2.9))), n = Math.max(3, Math.round(w / 48)), g = (w - 34) / n;
  let c = hole.dot(w - 13, -h * 0.305, 5) + hole.leaf(w - 13, -h * 0.297, h * 0.03, 5, 90);
  for (let i = 0; i < n; i++) c += hole.slot(20 + i * g, -h * 0.245, g - 11, h * 0.195);
  for (let k = 0; k < m; k++) { const x = (w * (k + 0.5)) / m; c += hole.petals(x, cy, u, 8, 22.5); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c += hole.leaf(x + a * u * 1.18, cy + b * u * 0.98, u * 0.5, u * 0.13, Math.atan2(-b, -a) * 57.3); }
  for (let i = 0; i < 5; i++) { const a = -170 + i * 19, q = a * 0.01745; c += hole.leaf(w - 16 + Math.cos(q) * L * 0.2, base + Math.sin(q) * L * 0.2, L * (0.72 + Math.sin(i * 0.8) * 0.12), L * 0.1, a); }
  return card(`M0 0L0 ${f1(-h + w * 1.24)}C0 ${f1(-h + w * 0.6)} ${f1(w * 0.52)} ${f1(-h + w * 0.2)} ${w} ${-h}L${w} 0Z`, c);
};
const gate = (w = 420, h = 620) => joint("leafL", -w / 2, 0, 0, at(-w / 2, 0, doorLeaf(w / 2 - 2, h))) + joint("leafR", w / 2, 0, 0, at(w / 2, 0, doorLeaf(w / 2 - 2, h), [-1, 1]) + "");

/* ---------- people ----------
   person({ size, flip, hair, hat, dress, lace, belly, beard, head, pose, hold, holdBack, rod }) feet on 0,0, 555 px tall at size 1, looks right.
   hair: bun braid short curls none     hat: none cap top straw hood scarf crown     dress: coat gown robe jacket smock
   lace: leaf dot diamond stripe none   belly 0 to 1   beard: none mustache long   head: 1.3 makes a child with size 0.6
   pose: a name from POSES or your own angles. hold / holdBack: a drawing that hangs from the hand and stays upright.
   Parts to move: .head .body .armF .foreF .armB .foreB .legF .shinF .legB .shinB .heldF .heldB .braid
   Angles: 0 hangs down. An arm at -90 points forward, -170 straight up. Head and body: plus leans forward. */
const POSES = {
  stand: { armF: 8, foreF: -14, armB: -8, foreB: -12, legF: -3, legB: 5 },
  walk: { body: 4, armF: 26, foreF: -28, armB: -30, foreB: -24, legF: -24, shinF: 6, legB: 22, shinB: 16 },
  wait: { body: 2, head: 6, armF: -20, foreF: -76, armB: -14, foreB: -84, legF: -2, legB: 6 },
  tired: { body: 13, head: 24, armF: -14, foreF: -8, armB: -22, foreB: -6, legF: -6, shinF: 10, legB: 6, shinB: 8 },
  knock: { body: 5, head: -4, armF: 14, foreF: -10, armB: -78, foreB: -62, legF: -12, legB: 12 },
  reach: { body: 3, head: -20, armF: -138, foreF: -18, armB: 12, foreB: -18, legF: -8, legB: 12 },
  carry: { body: 1, head: -4, armF: -58, foreF: -44, armB: 18, foreB: -26, legF: -5, legB: 8 },
  point: { body: 2, head: -4, armF: -92, foreF: -4, armB: 14, foreB: -30, legF: -6, legB: 9 },
  cheer: { body: -5, head: -16, armF: -152, foreF: -16, armB: -196, foreB: 18, legF: -7, legB: 8 },
  bow: { body: 34, head: 14, armF: -44, foreF: -64, armB: 38, foreB: 8, legF: -4, legB: 4 },
  think: { body: 4, head: 9, armF: -38, foreF: -128, armB: -26, foreB: -72, legF: -4, legB: 6 },
  shrug: { body: -3, head: 11, armF: -26, foreF: -82, armB: 24, foreB: 70, legF: -5, legB: 6 },
};
const HEAD = "M-13 16C-13 -4 -24 -18 -34 -40C-46 -74 -28 -111 8 -113C35 -114 49 -98 49 -80C49 -74 47 -70 49 -65L66 -45C64 -40 55 -40 52 -39C58 -34 58 -30 53 -28C57 -25 55 -20 50 -19C53 -12 48 -3 36 -3C25 -3 16 -6 13 0C11 5 12 10 14 16Z";
const HAIR = {
  none: "", short: card("M-34 -34C-54 -70 -40 -122 6 -125C40 -127 60 -106 50 -88C36 -96 20 -96 8 -88C2 -70 -8 -60 -14 -40Z"),
  bun: card("M-30 -30C-54 -62 -44 -118 4 -122C36 -124 56 -106 51 -86C34 -92 16 -88 6 -72C0 -56 -8 -46 -16 -30Z") + card(Kit.blob(29, 26, { x: -52, y: -106, amp: 0.05, seed: 4 }), hole.cut(-70, -112, -38, -118, 4) + hole.cut(-70, -98, -36, -100, 4)) + wire("M-86 -136L-20 -78", 5) + limb(-88, -138, 6, -84, -134, 5),
  braid: card("M-30 -30C-54 -62 -44 -118 4 -122C36 -124 56 -106 51 -86C34 -92 16 -88 6 -72C0 -56 -8 -46 -16 -30Z") + joint("braid", -38, -56, 8, range(6, (i) => card(Kit.blob(17 - i * 1.4, 17, { x: -42 - (i % 2) * 5, y: -44 + i * 25, amp: 0.07, seed: i + 2 }))) + card("M-52 98L-34 98L-30 128L-44 118L-56 130Z")),
  curls: range(11, (i) => { const a = (-200 + i * 19) * 0.01745; return card(Kit.blob(20, 19, { x: 2 + Math.cos(a) * 46, y: -72 + Math.sin(a) * 48, seed: i + 1, amp: 0.1 })); }),
};
const HATS = {
  none: "", cap: card("M-42 -78L-46 -108L-62 -128C-56 -152 30 -168 74 -146L54 -112L54 -96C74 -94 90 -84 96 -72C80 -74 62 -72 48 -74C20 -86 -14 -84 -42 -78Z", hole.cut(-36, -100, 48, -106, 6) + hole.diamond(24, -130, 7, 10)),
  top: card("M-66 -92C-40 -84 50 -88 76 -100L74 -90C50 -76 -36 -72 -68 -82ZM-40 -88L-50 -196C-20 -204 34 -206 58 -200L48 -94Z", hole.cut(-42, -108, 48, -114, 7)),
  straw: card("M-46 -94C-50 -156 52 -158 54 -94Z", hole.cut(-40, -104, 48, -108, 7)) + card("M-116 -88Q-60 -112 4 -114Q70 -112 124 -84Q70 -74 4 -76Q-60 -76 -116 -88Z"),
  hood: card("M-26 16C-62 -8 -66 -70 -44 -104C-30 -128 -58 -150 -84 -146C-30 -176 48 -140 54 -88C40 -96 30 -92 26 -78C20 -50 26 -20 34 14Z", hole.cut(24, -70, 20, -24, 5)),
  scarf: card("M-24 14C-58 -30 -56 -108 2 -125C38 -130 58 -106 50 -88C36 -84 28 -66 26 -40C26 -20 34 -8 40 0C30 14 0 18 -24 14ZM-24 0L-62 24L-44 34L-14 14Z", hole.dot(-20, -90, 5) + hole.dot(2, -102, 5) + hole.dot(-28, -64, 5) + hole.dot(0, -76, 5) + hole.dot(-18, -40, 5)),
  crown: card("M-38 -100L-52 -152L-26 -128L-8 -166L10 -130L36 -160L40 -104Z", hole.diamond(-8, -124, 6, 9) + hole.dot(-28, -114, 4) + hole.dot(18, -118, 4)),
};
const hemD = (x0, x1, y, n) => { const w = (x1 - x0) / n; return range(n, () => `q${f1(w / 2)} ${f1(Math.abs(w) * 0.62)} ${f1(w)} 0`); };
const laceRow = (kind, x0, x1, y, n, k = 1) => range(n, (i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; return kind === "leaf" ? hole.leaf(x - 1, y + 9 * k, 24 * k, 6 * k, -90 + (i % 2 ? 24 : -24)) : kind === "dot" ? hole.dot(x, y, 5 * k) : kind === "diamond" ? hole.diamond(x, y, 6 * k, 10 * k) : kind === "stripe" ? hole.cut(x, y - 14 * k, x, y + 14 * k, 5 * k) : ""; });
const BODY = {
  coat: (b, l) => { const f = b * 46; return card(`M-18 -444C-30 -438 -36 -426 -35 -404C-34 -370 -25 -348 -24 -324C-34 -270 -54 -200 -72 -112${hemD(-72, 80 + f * 0.5, -112, 7)}C${58 + f} -200 ${34 + f} -270 ${25 + f} -324C${30 + f * 0.9} -350 38 -384 34 -406C32 -430 24 -440 14 -444Z`, l === "none" ? "" : laceRow(l, -58, 66 + f * 0.4, -130, 7) + laceRow(l, -48, 56 + f * 0.6, -168, 5, 0.8) + hole.cut(-21, -318, 21 + f, -318, 5) + range(4, (i) => hole.dot(12 + f * Math.sin((i + 1) * 0.6), -396 + i * 22, 3.6))); },
  robe: (b, l) => { const f = b * 50; return card(`M-20 -444C-34 -438 -41 -424 -40 -402C-40 -330 -52 -200 -62 -52${hemD(-62, 74 + f * 0.7, -52, 5)}C${66 + f} -200 ${48 + f} -330 38 -404C36 -430 26 -440 14 -444Z`, l === "none" ? "" : laceRow(l, -52, 62 + f * 0.6, -80, 9) + hole.cut(28 + f, -380, 40 + f, -110, 5) + hole.cut(-30, -300, 26 + f, -296, 5) + hole.cut(-44, -180, -48, -110, 6)); },
  gown: (b, l) => { const f = b * 30; return card(`M-16 -444C-28 -438 -33 -426 -32 -404C-31 -372 -22 -352 -21 -330C-40 -300 -88 -200 -104 -34${hemD(-104, 104 + f, -34, 9)}C${94 + f} -200 ${42 + f} -300 ${22 + f} -330C26 -352 34 -384 32 -406C30 -430 22 -440 12 -444Z`, l === "none" ? "" : laceRow(l, -92, 94, -52, 11) + laceRow(l, -80, 82, -96, 8, 1.2) + laceRow(l, -58, 60, -170, 5, 1) + hole.cut(-18, -326, 19 + f, -326, 5) + hole.petals(4, -386, 15, 6)); },
  jacket: (b, l) => { const f = b * 64; return card(`M-18 -444C-32 -438 -38 -424 -37 -402C-38 -350 -32 -300 -38 -226C-20 -216 ${20 + f * 0.6} -216 ${38 + f * 0.7} -228C${44 + f} -290 ${36 + f} -350 36 -404C34 -430 24 -440 14 -444Z`, l === "none" ? "" : range(5, (i) => hole.dot(20 + f * Math.sin((i + 0.8) * 0.62), -392 + i * 32, 4.4)) + hole.cut(-26, -262, 2, -258, 4) + laceRow(l, -28, 28 + f * 0.6, -240, 5, 0.7)); },
  smock: (b, l) => { const f = b * 40; return card(`M-18 -444C-32 -438 -36 -424 -35 -402C-38 -330 -48 -260 -56 -186${hemD(-56, 60 + f, -186, 6)}C${54 + f} -260 ${40 + f} -330 34 -404C32 -430 24 -440 14 -444Z`, l === "none" ? "" : laceRow(l, -46, 52 + f, -206, 6) + hole.cut(-8, -420, 14, -420, 4) + hole.cut(-26, -300, 6, -296, 4) + hole.cut(-26, -300, -24, -262, 4) + hole.cut(6, -296, 6, -260, 4)); },
};
const person = (o = {}) => {
  const { size = 1, flip = false, hair = "short", hat = "none", dress = "coat", lace = "leaf", belly = 0, beard = "none", head = 1, hold = "", holdBack = "", rod = true } = o, p = { ...(typeof o.pose === "object" ? { ...POSES.stand, ...o.pose } : POSES[o.pose || "stand"]) }, v = (k) => p[k] || 0;
  const pin = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="var(--mid)"/>`;
  const leg = (n) => joint("leg" + n, 0, -255, v("leg" + n), limb(0, -255, 27, 0, -138, 17) + joint("shin" + n, 0, -138, v("shin" + n), limb(0, -138, 17, 0, -34, 11) + card("M-13 -46L12 -46C13 -28 20 -20 40 -15C50 -12 52 -4 51 1L-14 1C-17 -14 -15 -30 -13 -46Z") + pin(0, -138)));
  const arm = (n, x, h) => joint("arm" + n, x, -412, v("arm" + n), limb(x, -412, 21, x, -312, 14) + joint("fore" + n, x, -312, v("fore" + n), limb(x, -312, 14, x, -226, 8.5) + card(`M${x - 13} -250L${x + 13} -250L${x + 16} -228L${x - 16} -228Z`) + (h ? joint("held" + n, x + 2, -204, -v("arm" + n) - v("fore" + n) - v("body"), at(x + 2, -204, h)) : "") + bones([[x, -224, 9], [x + 1, -206, 9], [x + 3, -186, 5]]) + limb(x + 3, -216, 6, x + 14, -198, 4) + pin(x, -312)));
  const face = joint("head", 2, -440, v("head"), at(2, -440, card(HEAD, "M20 -67Q30 -58 41 -66Q30 -51 20 -67Z") + (beard === "long" ? card("M50 -24C62 10 48 56 24 74C10 50 4 20 10 -14C24 -20 40 -30 50 -24Z", hole.cut(30, 8, 26, 52, 4)) : beard === "mustache" ? card("M44 -42C62 -46 78 -26 100 -42C96 -14 70 -8 56 -24C52 -14 34 -14 26 -20Z") : "") + (HAIR[hair] || "") + (HATS[hat] || ""), head));
  /* under a skirt the legs begin at the hem, so the lace stays open */
  const hem = { coat: -122, gown: -44, smock: -192, robe: -64 }[dress], cid = Kit.uid("hem"), legs = (rod ? wire("M-6 -300L-26 420", 5) : "") + leg("B") + leg("F");
  return at(0, 0, (hem ? `<clipPath id="${cid}"><rect x="-400" y="${hem}" width="800" height="900"/></clipPath><g clip-path="url(#${cid})">${legs}</g>` : legs) + joint("body", 0, -255, v("body"), arm("B", -4, holdBack) + (BODY[dress] || BODY.coat)(belly, lace) + face + arm("F", 4, hold) + pin(4, -412)), flip ? [-size, size] : size);
};

/* ---------- hands ---------- */
/* openHand(): palm and five spread fingers on an arm, about 900 tall, the palm centre is 0,0 */
const openHand = () => limb(-10, 90, 150, -30, 1500, 190) + card(Kit.blob(172, 178, { bumps: 9, amp: 0.04, seed: 5 })) + bones([[-120, 40, 62], [-225, -50, 46], [-300, -150, 31]]) + bones([[-104, -110, 48], [-150, -270, 40], [-176, -400, 27]]) + bones([[-34, -140, 50], [-44, -320, 42], [-48, -470, 28]]) + bones([[44, -136, 48], [66, -300, 40], [82, -436, 27]]) + bones([[116, -96, 44], [160, -220, 34], [186, -326, 23]]);
/* pinchHand(): finger and thumb hold something at 0,0. The arm goes out to the left and down. */
const pinchHand = () => limb(-260, 24, 76, -318, 48, 76) + limb(-556, 172, 106, -1240, 640, 190) + at(-420, 98, card("M-66 -112L46 -124V124L-66 112Z", hole.cut(24, -108, 24, 108, 7) + range(5, (i) => hole.diamond(-12, -84 + i * 42, 9, 13))), 1, -30) + card(Kit.blob(112, 92, { x: -232, y: 18, amp: 0.05, seed: 3 })) + bones([[-200, -40, 40], [-104, -78, 32], [-10, -16, 17]]) + bones([[-196, 62, 40], [-92, 58, 30], [-4, 12, 17]]) + bones([[-176, -24, 36], [-66, -128, 27], [30, -138, 16]]) + bones([[-206, -46, 34], [-112, -170, 25], [-30, -214, 14]]) + bones([[-242, -56, 30], [-184, -176, 21], [-122, -238, 12]]);

/* ---------- the narrator: Knuckles, a dog made by a hand in front of the lamp ----------
   Stands on 0,0 (give him y 934, he comes up behind the playboard), about 390 tall, looks right.
   Parts: .jaw .ear .ear2 .dog. liveKnuckles(s, "#kn") makes him breathe and talk. */
const knuckles = (o = {}) => at(0, 0, joint("dog", -30, 0, 0,
  joint("ear2", 6, -300, 0, bones([[0, -286, 18], [14, -346, 16], [44, -366, 14], [70, -336, 10]])) +
  bones([[-34, -90, 46], [-34, -200, 50]]) +
  card(`M-122 70L-108 -124${hemD(-108, 40, -124, 4)}L54 70Z`, hole.dot(26, -84, 6.5) + hole.dot(29, -52, 6.5) + laceRow("leaf", -92, 8, -92, 4, 0.95) + hole.cut(-104, -56, 8, -52, 4)) +
  joint("jaw", 0, -200, -5, bones([[-6, -204, 32], [48, -186, 21], [88, -186, 14]])) +
  card(`M-90 -226C-96 -286 -58 -326 -8 -326C24 -326 44 -310 54 -290C68 -286 88 -286 100 -284C112 -294 136 -288 136 -266C136 -248 128 -232 112 -224C98 -212 76 -212 56 -212C36 -202 20 -186 2 -176C-20 -160 -44 -166 -62 -178C-80 -190 -88 -206 -90 -226Z`, "M6 -276Q20 -262 36 -272Q20 -250 6 -276Z" + hole.cut(86, -238, 118, -246, 5)) +
  joint("ear", -48, -296, 0, bones([[-50, -290, 23], [-80, -350, 19], [-78, -410, 12]]))
), o.flip ? [-(o.size || 1), o.size || 1] : o.size || 1);
/* narrator(x, { flip, size, id }) puts him behind the playboard, outside the camera, so he keeps his place when the camera moves */
const narrator = (x, o = {}) => layer(0, put(x, 940, knuckles(o), { id: o.id || "kn" }));
const liveKnuckles = (s, id, o = {}) => { s.sway(id + " .dog", { rot: 1.4, period: 5.3 }); s.sway(id + " .ear", { rot: 3, period: 3.7 }); s.talk(id + " .jaw", { rot: 24, y: 0, scaleY: 0 }); s.talk(id + " .dog", { rot: 2.2, y: -3, scaleY: 0 }); return s; };
/* ear up on a word: he noticed something */
const perk = (s, id, when) => s.tween(id + " .ear", { rot: 26 }, { at: when, for: 0.18, ease: "out" }).tween(id + " .ear2", { rot: 14 }, { at: when, for: 0.22, ease: "out" }).tween(id + " .ear," + id + " .ear2", { rot: 2 }, { at: s.time(when) + 1.1, for: 0.7, ease: "settle" });

/* ---------- animals ---------- */
/* cat({ size, flip, sit }) sits on 0,0, about 190 tall. .tail moves */
const cat = (o = {}) => at(0, 0, joint("tail", -46, -14, 0, wire("M-46 -14C-120 -10 -132 -62 -104 -96C-92 -112 -108 -128 -120 -118", 15)) + card("M-60 0C-72 -60 -34 -96 -4 -112C-14 -128 -16 -146 -10 -164L-12 -198L10 -178C20 -181 30 -181 40 -177L60 -196L62 -160C70 -146 66 -126 44 -118C52 -86 52 -40 50 -12L66 -6L66 0Z", hole.leaf(24, -152, 14, 5, -10) + hole.leaf(46, -152, 12, 5, 190) + hole.cut(8, -14, 14, -62, 5)), o.flip ? [-(o.size || 1), o.size || 1] : o.size || 1);
/* bird({ size, flip }) flies, its body centre is 0,0. .wing beats: s.sway("#b .wing", { scaleY: 0.6, period: 0.7 }) */
const bird = (o = {}) => at(0, 0, card("M-80 6L-128 -8L-120 10L-130 26L-76 18C-40 34 20 34 54 8C62 6 72 4 92 6C76 -6 70 -16 54 -18C30 -22 10 -10 -20 -6Z", hole.dot(56, -5, 3.6) + hole.leaf(-60, 12, 46, 5, 3)) + joint("wing", -6, 0, 0, card("M-34 0C-60 -40 -84 -96 -76 -140C-50 -120 -34 -104 -16 -90C6 -66 20 -30 22 0Z", hole.leaf(-22, -20, 52, 7, -114) + hole.leaf(-2, -20, 46, 6, -106))), o.flip ? [-(o.size || 1), o.size || 1] : o.size || 1);

/* ---------- props ---------- */
/* key({ bow: "clover" | "heart" | "ring" | "crown", bit: 1..4, len }) hangs from 0,0 */
const key = (o = {}) => {
  const { bow = "clover", bit = 1, len = 190 } = o, B = { clover: [`${hole.dot(0, 34, 30)}`, 62], ring: ["", 58], heart: ["", 62], crown: ["", 58] }, y = 66;
  const bows = { clover: card(hole.dot(0, 24, 27), hole.dot(0, 24, 14)) + card(hole.dot(-28, 58, 27), hole.dot(-28, 58, 14)) + card(hole.dot(28, 58, 27), hole.dot(28, 58, 14)) + card(hole.diamond(0, 56, 13, 22)), ring: card(hole.dot(0, 40, 41), hole.dot(0, 40, 24)), heart: card("M0 92C-70 50 -52 -6 -16 2C-6 4 0 12 0 16C0 12 6 4 16 2C52 -6 70 50 0 92Z", "M0 66C-38 40 -28 14 -12 20C-4 22 0 32 0 36C0 32 4 22 12 20C28 14 38 40 0 66Z"), crown: card("M-40 86L-46 14L-22 36L0 0L22 36L46 14L40 86Z", hole.dot(0, 56, 12) + hole.dot(-24, 66, 6) + hole.dot(24, 66, 6)) };
  const teeth = [["v24h-13v12h13v16h-34", "v52"], ["h0v14h-14v10h14v14h-14v14h-20", ""], ["v18h-18v16h18v20h-34", ""], ["v10h-10v10h10v10h-10v10h10v14h-34", ""]][(bit - 1) % 4][0];
  return bows[bow] + card(`M-7 ${y + 6}h14v12h-14Z`) + card(`M-15 ${y + 14}h30v12h-30Z`) + card(`M-7 ${y + 16}h14V${y + len}q-7 9 -14 0Z`) + card(`M-18 ${y + 34}h36v9h-36Z`) + card(`M6 ${y + len - 66}h34${teeth}Z`) + card(hole.dot(0, y + len + 2, 9));
};
/* lantern({ on }) hangs from 0,0 and is about 150 tall. Its light is a hole in the night: see night(). */
const lantern = (o = {}) => wire("M0 0C-26 8 -30 30 -26 46M0 0C26 8 30 30 26 46", 5) + card("M-22 40L0 22L22 40L30 56L-30 56ZM-26 56L26 56L34 132L-34 132ZM-38 130L38 130L34 146L-34 146Z", "M-18 64L-3 64L-3 124L-24 124ZM3 64L18 64L24 124L3 124Z") + (o.on === false ? "" : `<path d="M-18 64L18 64L24 124L-24 124Z" fill="var(--hot)" opacity=".9"/>` + card("M-3 64h6v60h-6Z") + gel("M0 74C13 92 13 108 0 116C-13 108 -13 92 0 74Z") + lit("M0 92C6 100 6 108 0 112C-6 108 -6 100 0 92Z"));
/* night(x, y, { id, r, shade }): dark tissue sheets with a hole cut around a light. Three sheets, so the light falls off in steps.
   Put it over the scenery and under the puppet. Move it together with the lantern: walk(s, "#ada", { with: "#dark" }). */
const night = (x, y, o = {}) => { const { r = 300, shade = 0.42 } = o; return put(x, y, [1, 1.42, 1.95].map((k, i) => `<path class="sheet${i}" fill-rule="evenodd" style="fill:color-mix(in srgb, var(--edge) 32%, ${INK})" fill-opacity="${shade}" d="M-3200 -2000H3200V2000H-3200Z${Kit.blob(r * k, r * k * 0.96, { bumps: 13, amp: 0.035, seed: i + 3 })}"/>`).join(""), { id: "night", ...o }); };
/* sign(w, "Bookings", { size }) a board on two cords. Its letters are cut out. Hangs from 0,0 */
const sign = (w, words, o = {}) => { const s = o.size || 64, h = s * 1.75; return wire(`M${-w * 0.36} ${-(o.cord || 300)}V44M${w * 0.36} ${-(o.cord || 300)}V44`, 5) + card(`M${-w / 2} 52L${-w / 2 + 14} 40H${w / 2 - 14}L${w / 2} 52V${40 + h - 12}L${w / 2 - 14} ${40 + h}H${-w / 2 + 14}L${-w / 2} ${40 + h - 12}Z`, hole.dot(-w / 2 + 22, 40 + h / 2, 5) + hole.dot(w / 2 - 22, 40 + h / 2, 5)) + `<text x="0" y="${40 + h / 2 + s * 0.33}" text-anchor="middle" font-size="${s}" fill="var(--hot)" style="font-family:'Stardos Stencil';font-weight:700">${words}</text>`; };
const letter = (w = 90) => card(`M${-w / 2} 0H${w / 2}V${w * 0.64}H${-w / 2}Z`, `M${-w * 0.42} ${w * 0.07}H${w * 0.42}L0 ${w * 0.36}Z`); /* an envelope, hangs from its top edge */
const basket = () => wire("M-34 46C-34 -6 34 -6 34 46", 6) + card("M-44 40H44L34 92H-34Z", range(4, (i) => hole.diamond(-27 + i * 18, 64, 5, 9)));
const suitcase = () => wire("M-16 14C-16 -2 16 -2 16 14", 7) + card("M-56 14H56V88H-56Z", hole.cut(-34, 16, -34, 86, 6) + hole.cut(34, 16, 34, 86, 6));
const balloon = (len = 210) => wire(`M0 0C14 ${-len * 0.4} -12 ${-len * 0.7} 0 ${-len}`, 3) + card(`M0 ${-len}C-60 ${-len - 40} -52 ${-len - 128} 0 ${-len - 130}C52 ${-len - 128} 60 ${-len - 40} 0 ${-len}Z`, hole.leaf(-26, -len - 60, 44, 8, -72));
const kiteTail = (n = 5) => wire(`M0 0q14 30 0 60t0 60t0 60`, 3) + range(n, (i) => card(hole.leaf(0, 24 + i * 34, 20, 6, 20) + hole.leaf(0, 24 + i * 34, 20, 6, 160)));
const lampPost = (h = 520) => card(`M-9 0L-5 ${-h + 96}H5L9 0ZM-24 0L-14 -30H14L24 0Z`) + at(0, -h - 40, lantern());
const ladder = (h = 500) => wire(`M-34 0L-26 ${-h}M34 0L26 ${-h}` + range(Math.floor(h / 52), (i) => `M${-33 + i * 0.7} ${-34 - i * 52}H${33 - i * 0.7}`), 9);
const trunk = () => card("M-90 0V-84H90V0ZM-94 -90C-94 -134 94 -134 94 -90Z", hole.cut(-60, -80, -60, -4, 6) + hole.cut(60, -80, 60, -4, 6) + hole.petals(0, -46, 20, 6)); /* a store, a backup */
const bell = () => wire("M0 0V20", 8) + card("M0 16C34 20 36 60 42 88C46 102 56 106 58 114H-58C-56 106 -46 102 -42 88C-36 60 -34 20 0 16Z", hole.cut(-38, 96, 38, 96, 5) + hole.petals(0, 62, 15, 5)) + joint("clapper", 0, 60, 0, limb(0, 80, 4, 0, 124, 11));
const hourglass = () => card("M-52 0H52V-14H-52ZM-52 -170H52V-184H-52ZM-40 -14C-40 -64 -8 -78 -8 -92C-8 -106 -40 -120 -40 -170H40C40 -120 8 -106 8 -92C8 -78 40 -64 40 -14Z", "M-28 -22C-24 -54 -4 -58 0 -80C4 -58 24 -54 28 -22L14 -30L0 -46L-14 -30ZM-30 -160H30C26 -132 10 -118 0 -104C-10 -118 -26 -132 -30 -160Z");
const web = (r = 90) => wire(range(7, (i) => { const a = (i * 15) * 0.01745; return `M0 0L${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`; }) + range(4, (k) => { const q = r * (0.3 + k * 0.21); return range(6, (i) => { const a = i * 15 * 0.01745, b = (i + 1) * 15 * 0.01745, m = (a + b) / 2; return `M${f1(Math.cos(a) * q)} ${f1(Math.sin(a) * q)}Q${f1(Math.cos(m) * q * 0.9)} ${f1(Math.sin(m) * q * 0.9)} ${f1(Math.cos(b) * q)} ${f1(Math.sin(b) * q)}`; }); }), 2.4); /* in a corner that opens to the right and down */
const hook = (cord = 60) => wire(`M0 ${-cord}V-4C0 9 16 9 16 -5`, 6) + card(hole.dot(0, -26, 9)); /* its bend is at 8,5 */

/* ---------- actions: call them in play() ---------- */
/* pose(s, "#ada", "reach", { at, for }) turns every joint to a pose. Give only some angles to move only these. */
const pose = (s, id, p, o = {}) => {
  const a = typeof p === "string" ? { body: 0, head: 0, shinF: 0, shinB: 0, ...POSES[p] } : p, q = { for: 0.5, ease: "over", ...o }, now = (k) => a[k] ?? +(s.$(`${id} .${k}`)?.dataset.rot || 0);
  for (const k in a) if (s.$(`${id} .${k}`)) s.tween(`${id} .${k}`, { rot: a[k] }, q);
  /* what hangs from a hand stays upright. After a pose that left some angles out, give all angles of that arm again. */
  for (const n of ["F", "B"]) if (s.$(`${id} .held${n}`) && ["arm" + n, "fore" + n, "body"].some((k) => k in a)) s.tween(`${id} .held${n}`, { rot: -now("arm" + n) - now("fore" + n) - now("body") }, q);
  return s;
};
/* walk(s, "#ada", { at, x, steps, for, with, arms }) goes to x (pixels from where it was put). Feet and floor make the sound. */
const walk = (s, id, o) => {
  const { steps = 6, x, arms = false, sound = ["step1", "step2", "step3"], db = -7 } = o, len = o.for || steps * 0.42, t = s.time(o.at ?? 0), d = len / steps, who = [id, o.with].filter(Boolean).join(",");
  s.tween(who, { x }, { at: t, for: len, ease: "linear" });
  for (let i = 0; i < steps; i++) { const u = t + i * d, a = i % 2 ? "F" : "B", b = i % 2 ? "B" : "F", q = { at: u, for: d, ease: "soft" }; s.tween(`${id} .leg${a}`, { rot: 21 }, q).tween(`${id} .leg${b}`, { rot: -23 }, q).tween(`${id} .shin${a}`, { rot: 14 }, q).tween(`${id} .shin${b}`, { rot: 38 }, { ...q, for: d * 0.5 }).tween(`${id} .shin${b}`, { rot: 3 }, { at: u + d * 0.5, for: d * 0.5, ease: "soft" }).tween(id, { y: -9 }, { at: u, for: d * 0.5, ease: "out" }).tween(id, { y: 0 }, { at: u + d * 0.5, for: d * 0.5, ease: "in" }); if (arms) s.tween(`${id} .armF`, { rot: i % 2 ? -22 : 22 }, q).tween(`${id} .armB`, { rot: i % 2 ? 22 : -22 }, q); if (sound) s.sound(sound, u + d, { db, el: s.$(id) }); }
  const q = { at: t + len, for: 0.3, ease: "out" }; s.tween(`${id} .legF`, { rot: -4 }, q).tween(`${id} .legB`, { rot: 6 }, q).tween(`${id} .shinF,${id} .shinB`, { rot: 0 }, q); return t + len;
};
/* knock(s, "#man", { at, times }) the back hand knocks. Put the person in the pose "knock". */
const knock = (s, id, o) => { const t = s.time(o.at), n = o.times || 3; for (let i = 0; i < n; i++) { const u = t + i * (o.gap || 0.27); s.tween(id + " .foreB", { rot: -88 }, { at: u - 0.13, for: 0.12, ease: "out" }).tween(id + " .foreB", { rot: -58 }, { at: u - 0.01, for: 0.07, ease: "in" }); s.sound(["knock1", "knock2", "knock3"], u + 0.06, { db: (o.db || 0) - (i % 2), el: s.$(id) }); } return s; };
/* openGate(s, "#gate", { at, for }) the two leaves fold back against the wall */
const openGate = (s, id, o = {}) => { const q = { at: o.at, for: o.for || 1.7, ease: "inOut" }; s.tween(id + " .leafL", { scaleX: 0.2, skewY: 9 }, q).tween(id + " .leafR", { scaleX: 0.2, skewY: -9 }, q); s.sound("knock2", s.time(o.at) - 0.05, { db: -3 }).sound("gate-creak", s.time(o.at) + 0.1, { db: -5 }); return s; };
/* dangle(s, "#key", { at, turn }) something was touched and swings until it rests */
const dangle = (s, id, o = {}) => s.tween(id, { rot: [o.turn || 16, 0] }, { at: o.at, for: o.for || 1.8, ease: (p) => 1 - Math.exp(-3.4 * p) * Math.cos(15 * p) * (1 - p) });

/* ---------- pieces of the transitions ---------- */
const cutLine = (x, seed, amp = 26) => { const r = rng(seed); return Array.from({ length: 10 }, (_, i) => [x + (r() - 0.5) * amp * 2, -20 + i * 125]); };
const clipOf = (side, x, seed) => `polygon(${side < 0 ? "-10px -20px," : "1930px -20px,"}${cutLine(x, seed).map((p) => `${f1(p[0])}px ${p[1]}px`).join(",")},${side < 0 ? "-10px 1105px" : "1930px 1105px"})`;
const burn = (r, x = 960, y = 430) => { const q = rng(9); return `polygon(${Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * 6.2832, k = r * (0.96 + q() * 0.08); return `${f1(x + Math.cos(a) * k)}px ${f1(y + Math.sin(a) * k)}px`; }).join(",")})`; };
const drape = (seed) => { const n = 12, w = 2100 / n; let d = "M-90 -60", c = ""; d += `L-90 1010${hemD(-90, 2010, 1010, n)}L2010 -60Z`; for (let i = 0; i < n; i++) { const x = -90 + (i + 0.5) * w; c += hole.petals(x, 930, 46, 8) + hole.leaf(x, 850, 90, 13, -90) + hole.leaf(x - 30, 860, 70, 10, -110) + hole.leaf(x + 30, 860, 70, 10, -70) + hole.dot(x + w / 2, 880, 9) + (i % 2 ? hole.petals(x, 480, 38, 6) : hole.petals(x, 200, 38, 6)) + hole.cut(x + w / 2, -40, x + w / 2 + 8, 780, 7); } return [d, c]; };

world({
  air: "air-night", name: "Shadow theatre",
  googleFonts: ["Stardos+Stencil:wght@400;700"],
  fonts: ["700 60px 'Stardos Stencil'"],
  step: 12,
  css: `
    #stage { background:${INK}; color:${INK}; font-family:'Stardos Stencil',serif; font-weight:700 }
    .shot { background:${INK} }
    #cap .cut { position:absolute; left:120px; right:120px; top:968px; height:96px; display:flex; align-items:center; justify-content:center; text-align:center; font-size:50px; line-height:1.08; letter-spacing:.012em; word-spacing:.06em; color:var(--hot,#ffe6a6) }
    #cap .cut span { opacity:.5 } #cap .cut span.said { opacity:1 }
  `,
  ground: (s) => lamp(s),
  /* on top of everything: the cloth of the screen, the dark corners, the flicker, and the playboard where the caption is cut out */
  over: () => {
    const b = Film.info.board || "lace", r = rng(4); let top = "", c = "";
    if (b === "lace") { top = hemD(1960, -40, 0, 40).replace(/q(-[\d.]+) ([\d.]+)/g, "q$1 -$2"); c = range(40, (i) => hole.leaf(-15 + i * 50, 955, 20, 5, -90)); }
    if (b === "rope") c = range(66, (i) => hole.leaf(-20 + i * 30, 950, 24, 5, -24));
    return `<div id="flick" class="fill" style="background:${INK};opacity:0"></div>
    <canvas id="cloth" width="1920" height="1080" style="position:absolute;left:0;top:0"></canvas>
    <div class="fill" id="board">${svg(1920, 1080, card(`M1960 1100H-40V930H1960`, "") + (top ? `<path d="M1960 931${top}Z" fill="${INK}"/>` : "") + `<path d="${c}" fill="var(--mid)"/>` + (b === "grass" ? at(0, 34, ground(FLOOR, { kind: "grass", seed: 12 })) : ""))}</div>`;
  },
  caption: (words) => `<div class="cut"><p>${words}</p></div>`, captionLetters: 60, captionWords: true,
  /* the lamp flame is never quite still. The caption and the board take the color of the scene's lamp. */
  frame: (t, act) => {
    const k = Math.floor(t * 12) / 12, v = (Kit.noise(k * 1.7, 3) * 0.075 + Kit.noise(k * 5.1, 8) * 0.03).toFixed(3), c = MOOD.lamps[lightOf(act.def).lamp] || MOOD.lamps.calm;
    document.getElementById("flick").style.opacity = v;
    for (const e of [Film.cap, document.getElementById("board")]) { e.style.setProperty("--hot", c[0]); e.style.setProperty("--mid", c[1]); }
    return "f" + v;
  },
  ready: bakeAll,
  enter: "stick", leave: "yank", transition: "crank",
  moves: {
    /* pushed in from the side on a rod, tilts back while it moves and rocks when it stops */
    stick: (s, el, t, o) => { const d = o.for ?? 0.75, k = (o.from || "left") === "left" ? -1 : 1, r = s.actor(el).base.rot; s.tween(el, { x: [k * (o.dist ?? 1100), 0] }, { at: t, for: d, ease: "out" }).tween(el, { rot: [r + k * 6, r + k * 5] }, { at: t, for: d * 0.7, ease: "out" }).tween(el, { rot: r }, { at: t + d * 0.7, for: 0.7, ease: "settle" }); return { contact: t + d * 0.75 }; },
    /* from the lamp to the cloth: huge, pale and blurred, then small, black and sharp */
    near: (s, el, t, o) => { const d = o.for ?? 0.9, z = s.actor(el).base.scale; s.tween(el, { scale: [z * (o.scale ?? 1.9), z], blur: [o.blur ?? 26, 0], opacity: [0.12, 1] }, { at: t, for: d, ease: "out" }); return { contact: t + d * 0.7 }; },
    /* comes up from under the playboard on its rod */
    rise: (s, el, t, o) => { const d = o.for ?? 0.6, r = s.actor(el).base.rot; s.tween(el, { y: [o.dist ?? 620, 0] }, { at: t, for: d, ease: "over" }).tween(el, { rot: [r - 5, r] }, { at: t, for: d + 0.5, ease: "settle" }); return { contact: t + d * 0.75 }; },
    /* let down on a cord, swings and rests */
    hang: (s, el, t, o) => { const d = o.for ?? 0.7, r = s.actor(el).base.rot; s.tween(el, { y: [-(o.dist ?? 760), 0] }, { at: t, for: d, ease: "out" }); s.tween(el, { rot: [r + (o.turn ?? 11), r] }, { at: t + d * 0.6, for: 1.7, ease: "settle" }); return { contact: t + d * 0.9 }; },
    /* a flap of scenery folds up from the floor */
    flap: (s, el, t, o) => { const d = o.for ?? 0.55; s.tween(el, { scaleY: [0, 1] }, { at: t, for: d, ease: "over" }).tween(el, { skewX: [14, 0] }, { at: t, for: d + 0.3, ease: "settle" }); return { contact: t + d * 0.7 }; },
    /* out: pulled off on the rod, back to the lamp, down behind the board */
    yank: (s, el, t, o) => { const d = o.for ?? 0.5, k = (o.to || "right") === "left" ? -1 : 1, r = s.actor(el).base.rot; s.tween(el, { rot: r - k * 5 }, { at: t, for: 0.14, ease: "out" }).tween(el, { x: k * 2000 }, { at: t + 0.1, for: d, ease: "in" }); return { contact: t + 0.1, end: t + d + 0.1 }; },
    away: (s, el, t, o) => { const d = o.for ?? 0.8, z = s.actor(el).base.scale; s.tween(el, { scale: z * 1.8, blur: 24, opacity: 0 }, { at: t, for: d, ease: "in" }); return { contact: t, end: t + d }; },
    sink: (s, el, t, o) => { const d = o.for ?? 0.5; s.tween(el, { y: o.dist ?? 700 }, { at: t, for: d, ease: "in" }); return { contact: t, end: t + d }; },
  },
  transitions: {
    /* the panorama rolls on. Same day, next place. */
    crank: { time: 1.5, sound: [{ id: "crank", at: 0.05, db: -4 }],
      html: () => `<div id="strip" style="position:absolute;left:0;top:0;width:2px;height:2px">${baked(-420, -40, 1560, 1160, `<path d="M-300 -40H1020V1120H-300Z" fill="${MOOD.lamps.calm[2]}"/>` + ground(FLOOR, { kind: "grass", seed: 7 }) + at(20, 912, tree(760, { seed: 3 })) + at(330, 912, tree(620, { kind: "poplar", seed: 2 })) + at(560, 912, tree(830, { seed: 8 })) + at(860, 912, tree(560, { kind: "pine" })) + limb(-240, -60, 78, -236, 1200, 92) + limb(950, -60, 74, 944, 1200, 90), { blur: 2.5 })}</div>`,
      run(x) { const e = { for: 1.5, ease: "inOut" }; x.tween(x.prev, { x: [0, -3250] }, e).tween(x.next, { x: [3250, 0] }, e).tween("#strip", { x: [2230, -1020] }, e); } },
    /* the lamp swings: shadows lean, stretch and sweep. Time passes, or it is somewhere else at the same moment. */
    swing: { time: 1.4, sound: [{ id: "cloth-sweep", at: 0.4, db: -4 }],
      html: () => `<div class="fill dim" style="background:${INK}"></div>`,
      run(x) {
        x.over(x.prev).tween(x.prev, { skewX: [0, -26], scaleX: [1, 1.75], x: [0, 340] }, { for: 0.62, ease: "in" }).hide(x.prev, 0.62);
        x.tween(x.next, { skewX: [26, -5], scaleX: [1.75, 1.14], x: [-340, 30] }, { at: 0.55, for: 0.5, ease: "out" }).tween(x.next, { skewX: 0, scaleX: 1, x: 0 }, { at: 1.05, for: 0.35, ease: "soft" });
        x.tween(".dim", { opacity: [0, 0.97] }, { for: 0.6, ease: "in" }).tween(".dim", { opacity: 0 }, { at: 0.65, for: 0.6, ease: "soft" });
      } },
    /* a hand covers the light. Something is over, or something goes wrong. */
    hand: { time: 1.5, sound: [{ id: "cloth-sweep", at: 0.08, db: -2 }, { id: "cloth-sweep", at: 0.85, db: -5 }],
      html: () => `<div class="hd" style="position:absolute;left:960px;top:560px;width:2px;height:2px">${baked(-560, -640, 1120, 2100, openHand(), { blur: 7 })}</div>`,
      run(x) {
        x.over(x.prev).hide(x.prev, 0.72);
        x.tween(".hd", { y: [1250, 60], x: [420, 0], rot: [26, 4], scale: [0.9, 1.5] }, { for: 0.45, ease: "out" }).tween(".hd", { scale: 9, y: 500 }, { at: 0.42, for: 0.3, ease: "in" });
        x.tween(".hd", { scale: 1.4, y: 80, x: -60, rot: -8 }, { at: 0.8, for: 0.32, ease: "out" }).tween(".hd", { x: -900, y: 1350, rot: -30 }, { at: 1.06, for: 0.44, ease: "in" });
      } },
    /* the tissue is cut and drawn apart. We look behind it, closer to the truth. */
    part: { time: 1.3, sound: [{ id: "card-slide", at: 0.1, db: -2 }, { id: "card-slide", at: 0.42, db: -6 }], copies: { n: 2, clip: (i) => clipOf(i ? 1 : -1, 1000, 5) },
      html: () => [0, 1].map((k) => [-1, 1].map((q) => `<div class="fill sh${k} ${q < 0 ? "lf" : "rt"}" style="clip-path:${clipOf(q, 960 + k * 60, 11 + k)};background:${INK};opacity:${0.42 - k * 0.1}"></div>`).join("")).join(""),
      run(x) { x.tween(x.copy(0), { x: [0, -1160], skewX: [0, 5] }, { for: 0.85, ease: "in" }).tween(x.copy(1), { x: [0, 1160], skewX: [0, -4] }, { for: 0.85, ease: "in" }); [0, 1].forEach((k) => { x.tween(`.sh${k}.lf`, { x: [0, -1250], skewX: [0, 4] }, { at: 0.24 + k * 0.17, for: 0.8, ease: "in" }).tween(`.sh${k}.rt`, { x: [0, 1250], skewX: [0, -4] }, { at: 0.24 + k * 0.17, for: 0.8, ease: "in" }); }); } },
    /* the lace curtain comes down and goes up. A new chapter, a new day of the week. */
    curtain: { time: 1.8, sound: [{ id: "cloth-sweep", at: 0.1, db: -3 }, { id: "cloth-sweep", at: 1.05, db: -4 }],
      html: () => { const [d, c] = drape(3); return `<div class="dr fill">${baked(-90, -300, 2100, 1500, `<path d="${d}M-90 -300H2010V-50H-90Z" fill="${INK}"/><path d="${c}" fill="${MOOD.lamps.calm[1]}"/>`, { shade: 1 })}</div>`; },
      run(x) { x.over(x.prev).hide(x.prev, 0.85); x.tween(".dr", { y: [-1220, 0] }, { for: 0.7, ease: "out" }).tween(".dr", { scaleY: [1.012, 1] }, { at: 0.7, for: 0.25, ease: "out" }).tween(".dr", { y: -1260 }, { at: 1.05, for: 0.72, ease: "inOut" }); } },
    /* the light is snuffed, a match is struck. A fresh start, or the idea. */
    match: { time: 1.6, sound: [{ id: "match", at: 0.78, db: -3 }],
      run(x) { x.over(x.prev).tween(x.prev, { clipPath: [burn(1500), burn(1)] }, { for: 0.5, ease: "out", step: 0 }).hide(x.prev, 0.5); x.tween(x.next, { clipPath: [burn(0), burn(230)] }, { at: 0.8, for: 0.22, ease: "over", step: 12 }).tween(x.next, { clipPath: burn(190) }, { at: 1.02, for: 0.14, step: 12 }).tween(x.next, { clipPath: burn(1500) }, { at: 1.16, for: 0.42, ease: "in" }); } },
    /* somebody walks past, close to the lamp. Meanwhile, another person. */
    passer: { time: 1.4, sound: [{ id: "cloth-sweep", at: 0.2, db: -4 }],
      html: () => `<div class="ps" style="position:absolute;left:0;top:0;width:2px;height:2px">${baked(-900, -160, 1800, 1300, card("M-640 1160C-620 860 -500 660 -210 590C-110 560 -70 520 -66 440L70 440C70 520 110 560 210 590C500 660 620 860 640 1160Z") + at(-10, 560, HATS.top + card(HEAD), 3.5), { blur: 6 })}</div>`,
      run(x) { x.over(x.prev).tween(".ps", { x: [-980, 2900] }, { for: 1.4, ease: "linear" }).tween(x.prev, { clipPath: ["inset(0px 0px 0px -980px)", "inset(0px 0px 0px 2900px)"] }, { for: 1.4, ease: "linear" }); } },
  },
  sounds: { stick: "card-slide", near: "cloth-sweep", rise: ["knock2", "knock3"], hang: ["knock3", "knock2"], flap: "card-slide", yank: "card-slide", away: "cloth-sweep", sink: "card-slide" },
});
