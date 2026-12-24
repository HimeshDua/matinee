/* Midnight comic: an inked night comic. Black shapes, brush lines that swell away from the light, flat color, printed dots.
   Light comes from the upper left, always. Every helper returns a string of HTML or SVG, so they nest.
   Two kinds of helpers: ART (SVG inside, put it in an svg() or art()) and THINGS (whole pieces with an id, ready for moves).
   People, towers and hands are ART in their own small coordinates: place them with put(x, y, scale, art). */

/* ---------- moods: choose with "mood" in film.json ----------
   ink: line and shadow. paper: gutters, page, narration. night: sky and open air. deep: walls and distance.
   light: a lamp, an answer, hope. hot: danger, noise, the thing that matters. skin: people. */
const MOODS = {
  sodium: { ink: "#0a0c17", paper: "#f3ead6", night: "#2f559c", deep: "#172a55", light: "#ffc62e", hot: "#e63f28", skin: "#e59c66", box: "#ffe08a" }, /* street lamps on blue: trouble at night */
  rain: { ink: "#06110f", paper: "#eef0de", night: "#2a8f82", deep: "#0f4243", light: "#f6ec9a", hot: "#ff7430", skin: "#dba07c", box: "#dff0c8" }, /* wet green harbor light: mystery, a slow search */
  dawn: { ink: "#1a0f0c", paper: "#fbf1dd", night: "#eda83f", deep: "#1f5358", light: "#fff3c4", hot: "#d2331f", skin: "#d98d5c", box: "#fbd9a0" }, /* mustard sky, teal walls: the morning after, a win, heat */
};
const C = MOODS[(window.Film && Film.info.mood) || "sodium"] || MOODS.sodium;

/* ========== 1. the hand: curves, brush, inked forms ========== */
const f1 = (n) => n.toFixed(1);
/* Points are [x, y]. Add a third value 1 for a sharp corner: [x, y, 1]. All other points are passed in a soft curve. */
function sample(pts, closed = true, every = 9) {
  const n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]), out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), e = c[2] ? c : at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(b[2] && c[2] ? 1 : 4, Math.min(26, Math.round(L / every)));
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t3))); }
  }
  if (!closed) out.push(at(n - 1).slice(0, 2));
  return out;
}
const poly = (p, close = true) => `M${p.map((q) => `${f1(q[0])} ${f1(q[1])}`).join("L")}${close ? "Z" : ""}`;
const wob = (seed) => { const r = rng(seed), a = [r() * 6, r() * 6, r() * 6]; return (d) => 0.5 + 0.28 * Math.sin(d / 47 + a[0]) + 0.22 * Math.sin(d / 19 + a[1]); };
/* the outside of an inked line: thin toward the light, fat away from it. A line that is not ink is an edge of light, so it swells the other way. */
function outer(p, w, seed, lit) {
  let area = 0; const n = p.length, wo = wob(seed); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1; let d = 0;
  return p.map((q, i) => { const a = p[(i - 1 + n) % n], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (sg * (b[1] - a[1])) / l, ny = (-sg * (b[0] - a[0])) / l; d += Math.hypot(q[0] - a[0], q[1] - a[1]); const k = w * (0.32 + 0.68 * Math.pow(((lit ? -1 : 1) * (nx * 0.6 + ny * 0.8) + 1) / 2, 1.2)) * (0.72 + 0.56 * wo(d)); return [q[0] + nx * k, q[1] + ny * k]; });
}
const many = (p) => (Array.isArray(p[0][0]) ? p : [p]);
/* all outlines run the same way round, so overlapping parts melt together and never punch holes */
const turn = (p) => (p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0) < 0 ? [...p].reverse() : p);
/* form(points, { fill, w, shade, by, core, seed }): one inked shape. Give a list of point lists to melt several into one body.
   w: line weight. shade: "dots" "hatch" "ink" or none, a crescent on the side away from the light. by: its width. core: how much of it is solid black (0 to 1). */
function form(pts, o = {}) {
  const { fill = C.paper, w = 8, shade, by = 26, core = 0.45, seed = 1, line = C.ink, inside = "", tone: tn = 2, every } = o, S = many(pts).filter((p) => p.length > 2).map((p) => turn(sample(p, true, every)));
  const I = S.map((p) => poly(p)).join(""), O = w ? S.map((p, i) => poly(outer(p, w, seed + i * 7, line !== C.ink))).join("") : "";
  let s = w ? `<path d="${O}" fill="${line}"/>` : "";
  if (!shade && !inside) return s + `<path d="${I}" fill="${fill}"/>`;
  const id = Kit.uid("cl"), sh = (d) => `<g transform="translate(${f1(-0.6 * d)} ${f1(-0.8 * d)})"><path d="${I}" fill="${fill}"/></g>`;
  s += `<clipPath id="${id}"><path visibility="visible" d="${I}"/></clipPath><path d="${I}" fill="${shade ? C.ink : fill}"/><g clip-path="url(#${id})">`;
  if (shade === "ink") s += sh(by); else if (shade) { const d1 = by * core; s += `<g transform="translate(${f1(-0.6 * d1)} ${f1(-0.8 * d1)})"><path d="${I}" fill="${fill}"/></g><g clip-path="url(#${id})"><g transform="translate(${f1(-0.6 * d1)} ${f1(-0.8 * d1)})"><path d="${I}" fill="${shade === "hatch" ? tone("ink", "h") : tone("ink", tn)}"/></g></g>` + sh(by); }
  return s + inside + `</g>`;
}
/* (clip paths say visibility="visible" because the engine hides the original scene while its frozen copies are shown) */
/* flat(points, color): a shape with no line, for silhouettes and shadows */
const flat = (pts, color = C.ink) => `<path d="${many(pts).filter((p) => p.length > 2).map((p) => poly(turn(sample(p)))).join("")}" fill="${color}"/>`;
/* brush(points, { w, color, ends, seed }): one stroke of a loaded brush. ends: "both" "in" "out" "none" say where it gets thin. */
function brush(pts, o = {}) {
  const { w = 10, color = C.ink, ends = "both", seed = 1, even } = o, p = sample(pts, false, 8), n = p.length, wo = wob(seed), L = [], R = []; let d = 0;
  p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (n - 1 || 1), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; d += Math.hypot(q[0] - a[0], q[1] - a[1]); const pr = ends === "both" ? Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)) ** 0.7 : ends === "in" ? Math.min(1, u * 1.1 + 0.04) ** 0.8 : ends === "out" ? Math.min(1, (1 - u) * 1.1 + 0.02) ** 0.8 : 1, k = (w / 2) * pr * (even ? 0.9 + 0.2 * wo(d / 5) : 0.75 + 0.5 * wo(d)); L.push([q[0] + nx * k, q[1] + ny * k]); R.unshift([q[0] - nx * k, q[1] - ny * k]); });
  return `<path d="${poly([...L, ...R])}" fill="${color}"/>`;
}
/* limb([[x,y],...], [widths]): the outline of an arm, finger, tail or sleeve, for form() */
function limb(p, w) {
  const n = p.length, L = [], R = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, k = (w[i] ?? w.at(-1)) / 2; L.push([q[0] + nx * k, q[1] + ny * k]); R.unshift([q[0] - nx * k, q[1] - ny * k]); if (i === n - 1) L.push([q[0] + ((b[0] - a[0]) / l) * k * 0.9, q[1] + ((b[1] - a[1]) / l) * k * 0.9]); }); return [...L, ...R];
}
/* put(x, y, scale, art, { flip, rot, id, cls }): places ART. Moves go on the id. */
const put = (x, y, k, art, o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${o.flip ? -k : k} ${k})"><g ${o.id ? `id="${o.id}"` : ""} ${o.cls ? `class="${o.cls}"` : ""} ${o.origin ? `style="transform-box:view-box;transform-origin:${o.origin}"` : ""}>${art}</g></g>`;
/* art(html, { id }): a full stage drawing. Its coordinates are stage coordinates. */
const art = (inner, o = {}) => svg(1920, 1080, inner, { ...o, style: `position:absolute;left:0;top:0;${o.style || ""}` });
const box4 = (x, y, w, h, j = 0, seed = 1) => { const r = rng(seed), q = () => (r() - 0.5) * 2 * j; return [[x + q(), y + q(), 1], [x + w + q(), y + q(), 1], [x + w + q(), y + h + q(), 1], [x + q(), y + h + q(), 1]]; };
const quad = (pts) => pts.map((p) => [p[0], p[1], 1]);

/* ========== 2. printed tone ========== */
/* tone("ink", 2): a fill of printed dots. Levels 1 light, 2 half, 3 dense. "h" is hatching, "x" is cross hatching. Colors: ink paper light hot night deep. */
const tone = (color = "ink", level = 2) => `url(#t-${color}-${level})`;
function toneDefs() {
  let s = ""; const g = 13;
  for (const k of ["ink", "paper", "light", "hot", "night", "deep"]) {
    [2.3, 3.6, 5].forEach((q, i) => (s += `<pattern id="t-${k}-${i + 1}" patternUnits="userSpaceOnUse" width="${g}" height="${g}" patternTransform="rotate(38)"><circle cx="${g / 2}" cy="${g / 2}" r="${q}" fill="${C[k]}"/></pattern>`));
    s += `<pattern id="t-${k}-h" patternUnits="userSpaceOnUse" width="60" height="15" patternTransform="rotate(-52)"><path d="M0 5Q15 2.6 30 5T60 5V9Q45 10.6 30 9T0 9Z" fill="${C[k]}"/></pattern><pattern id="t-${k}-x" patternUnits="userSpaceOnUse" width="16" height="16" patternTransform="rotate(-50)"><path d="M0 6H16V9.4H0ZM6 0H8.6V16H6Z" fill="${C[k]}"/></pattern>`;
  }
  return s;
}
/* fade(w, h, { color, from, to, angle, at, size }): dots that grow from one side to the other, baked once. from and to: how full, 0 to 1. at: [x, y, r] makes it round. Returns a url(...) */
const fades = {};
function fade(w, h, o = {}) {
  const key = JSON.stringify([w, h, o]); if (fades[key]) return fades[key];
  const { color = C.ink, from = 0, to = 1, angle = 90, at, size = 15 } = o, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), a = (angle * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), len = Math.abs(ux) * w + Math.abs(uy) * h, th = 0.66, cs = Math.cos(th), sn = Math.sin(th), R = Math.hypot(w, h);
  x.fillStyle = color; x.beginPath();
  for (let i = -R; i < R; i += size) for (let j = -R; j < R; j += size) { const px = i * cs - j * sn + w / 2, py = i * sn + j * cs + h / 2; if (px < -size || py < -size || px > w + size || py > h + size) continue; const u = at ? Math.hypot(px - at[0], py - at[1]) / at[2] : ((px - w / 2) * ux + (py - h / 2) * uy) / len + 0.5, v = from + (to - from) * Math.max(0, Math.min(1, u)); if (v < 0.03) continue; const q = size * 0.78 * Math.sqrt(v); x.moveTo(px + q, py); x.arc(px, py, q, 0, 6.3); }
  x.fill(); return (fades[key] = `url(${c.toDataURL("image/png")})`);
}
/* wash(x, y, w, h, fadeOptions): a rectangle of growing dots, as HTML */
const wash = (x, y, w, h, o = {}) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:${fade(w, h, o)}"></div>`;
const plain = (color) => `<div style="position:absolute;left:-300px;top:-300px;width:2520px;height:1680px;background:${color}"></div>`;

/* ========== 3. noise and force ========== */
/* burst(cx, cy, r, { n, deep, fill, w, seed, squash }): a jagged star behind a blow */
const burstPts = (cx, cy, r, o = {}) => { const { n = 15, deep = 0.55, seed = 1, squash = 1 } = o, q = rng(seed); return Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.2832 + (q() - 0.5) * 0.14, k = i % 2 ? deep * (0.85 + q() * 0.3) : 0.72 + q() * 0.45; return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * squash, 1]; }); };
const burst = (cx, cy, r, o = {}) => form(burstPts(cx, cy, r, o), { fill: o.fill || C.paper, w: o.w ?? 10, seed: o.seed, shade: o.shade, by: o.by });
/* speed(cx, cy, { r0, r1, n, color, a0, a1 }): wedges that all point at one place. Use for a shock or a stare. */
const speed = (cx, cy, o = {}) => { const { r0 = 420, r1 = 1500, n = 70, color = C.ink, seed = 1, w = 0.022, a0 = 0, a1 = 6.2832 } = o, q = rng(seed); return `<path fill="${color}" d="${range(n, (i) => { const a = a0 + ((i + q() * 0.9) / n) * (a1 - a0), s = r0 * (0.85 + q() * 0.6), k = w * (0.3 + q() * 1.2); return `M${f1(cx + Math.cos(a) * s)} ${f1(cy + Math.sin(a) * s)}L${f1(cx + Math.cos(a - k) * r1)} ${f1(cy + Math.sin(a - k) * r1)}L${f1(cx + Math.cos(a + k) * r1)} ${f1(cy + Math.sin(a + k) * r1)}Z`; })}"/>`; };
/* streaks(x, y, w, h, { n, color, thick, rot }): drawn motion lines, thin at both ends */
const streaks = (x, y, w, h, o = {}) => { const { n = 24, color = C.ink, thick = 12, seed = 1 } = o, q = rng(seed); return `<g transform="rotate(${o.rot || 0} ${x + w / 2} ${y + h / 2})"><path fill="${color}" d="${range(n, () => { const l = w * (0.25 + q() * 0.75), a = x + q() * (w - l), b = y + q() * h, t = thick * (0.25 + q() * 0.9); return `M${f1(a)} ${f1(b)}Q${f1(a + l * 0.5)} ${f1(b - t)} ${f1(a + l)} ${f1(b)}Q${f1(a + l * 0.5)} ${f1(b + t)} ${f1(a)} ${f1(b)}Z`; })}"/></g>`; };
/* splat(r, { seed, arms, drops }): a punch of ink around 0,0 */
function splat(r, o = {}) {
  const { seed = 1, arms = 17, drops = 22, color = C.ink } = o, q = rng(seed), P = [];
  for (let i = 0; i < arms; i++) { const a = (i / arms) * 6.2832 + (q() - 0.5) * 0.2, L = r * (1 + q() * q() * 0.8), k = 0.1 + q() * 0.05, b = r * 0.74; P.push([Math.cos(a - k * 1.8) * b, Math.sin(a - k * 1.8) * b], [Math.cos(a - k * 0.5) * L * 0.9, Math.sin(a - k * 0.5) * L * 0.9], [Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + k * 0.5) * L * 0.9, Math.sin(a + k * 0.5) * L * 0.9]); }
  return `<path fill="${color}" d="${poly(sample(P, true, r / 14))}${range(drops, () => { const a = q() * 6.2832, L = r * (1.15 + q() * 0.8), s = r * (0.015 + q() * q() * 0.07); return poly(sample([[Math.cos(a) * L + s, Math.sin(a) * L], [Math.cos(a) * L, Math.sin(a) * L + s], [Math.cos(a) * L - s * 1.1, Math.sin(a) * L], [Math.cos(a) * L, Math.sin(a) * L - s]], true, 6)); })}"/>`;
}

/* ========== 4. sound words: letters cut by hand, no font ========== */
const GLYPH = { A: "0,14 4,0 8,14|2,9.5 6.5,9.5", B: "0,14 0,0 6,2 5,6 0,7 7,9.5 6,13 0,14", C: "8,3 4,0 0,4 0,10 4,14 8,11", D: "0,14 0,0 6,2.5 7.4,8 5,12.6 0,14", E: "7,0 0,0 0,14 7.5,14|0,7 6,7", F: "7.5,0 0,0 0,14|0,7 6,7", G: "8,3 4,0 0,4 0,10 4,14 8,12 8,7.6 4.6,7.6", H: "0,0 0,14|7.5,0 7.5,14|0,7 7.5,7", I: "0,0 0,14", J: "6,0 6,11 3,14 0,11", K: "0,0 0,14|7.5,0 0.8,7.5 8,14", L: "0,0 0,14 7,14", M: "0,14 1,0 5,9 9,0 10,14", N: "0,14 0,0 7.5,14 7.5,0", O: "4,0 0,4 0.3,10 4,14 8,10 7.7,4 4,0", P: "0,14 0,0 6.5,2 6.5,6 0,8", Q: "4,0 0,4 0.3,10 4,14 8,10 7.7,4 4,0|5,10 8.6,15", R: "0,14 0,0 6.5,2 6,6 0,7.6 7.5,14", S: "8,2.4 4,0 0,3 1,6 7,8 8,11 4,14 0,12", T: "0,0 8.5,0|4.2,0 4.2,14", U: "0,0 0,10 4,14 8,10 8,0", V: "0,0 4,14 8,0", W: "0,0 2,14 5,5 8,14 10,0", X: "0,0 8,14|8,0 0,14", Y: "0,0 4,7 8,0|4,7 4,14", Z: "0,0 8,0 0,14 8,14", "!": "0.6,0 0.3,9|0.2,13 0.2,14", "?": "0,3 3.5,0 7,3 3.5,7 3.5,9.5|3.4,13 3.4,14", ".": "0,13 0.2,14", "'": "0,0 0,3", "-": "0,7 5,7", 0: "4,0 0,4 0.3,10 4,14 8,10 7.7,4 4,0", 1: "0,3 3.4,0 3.4,14", 2: "0,3 4,0 7.6,3 7,6.4 0,14 8,14", 3: "0,1 4,0 7,3 3,6.6 7.6,10 4,14 0,12.6", 4: "5.6,14 5.6,0 0,9.6 8,9.6", 5: "7.6,0 1,0 0.4,6 5,5.6 7.6,9.6 4.4,14 0,12.6", 6: "6.6,0 1.4,5 0,10 4,14 7.8,10.4 4,7 0.6,9", 7: "0,0 8,0 3,14", 8: "4,0 0.6,3 7.4,10 4,14 0.4,10 7,3 4,0", 9: "7.4,5 3.6,7.4 0,3.6 4,0 7.8,4 6.4,10 2,14" };
/* sfx(x, y, "KNOCK", { id, size, fill, grow, arc, rot, deep, line, seed }): a sound as a big solid shape. x, y is its middle.
   grow: letters swell from left to right (1.6) or shrink (0.6). arc: they climb over a hill. deep: length of the black block behind them. rim: the paper edge that lifts the word off a dark picture (false: none). */
function sfx(x, y, word, o = {}) {
  const { size = 200, fill = C.light, grow = 1.25, arc = 0.25, rot = -6, deep = 0.13, line = 0.075, seed = 3, tight = 0.62, second, rim = C.paper } = o, r = rng(seed), P = [], n = word.length; let cx = 0;
  [...word.toUpperCase()].forEach((ch, i) => {
    if (ch === " ") { cx += size * 0.35; return; }
    const g = GLYPH[ch]; if (!g) return; const u = n > 1 ? i / (n - 1) : 0.5, k = (size / 14) * (1 + (grow - 1) * u) * (0.95 + r() * 0.1), tilt = (r() - 0.5) * 0.16, lift = -Math.sin(u * Math.PI) * size * arc + (r() - 0.5) * size * 0.06, polys = []; let wide = 0;
    for (const s of g.split("|")) { const p = s.split(" ").map((q) => q.split(",").map(Number)); p.forEach((q) => (wide = Math.max(wide, q[0]))); for (let j = 1; j < p.length; j++) { const [a, b] = [p[j - 1], p[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, wt = 2.5 + 1.25 * Math.abs(uy), w1 = (wt * (0.9 + r() * 0.24)) / 2, w2 = (wt * (0.9 + r() * 0.24)) / 2, e = wt * 0.36; polys.push([[a[0] - ux * e - uy * w1, a[1] - uy * e + ux * w1], [b[0] + ux * e - uy * w2, b[1] + uy * e + ux * w2], [b[0] + ux * e + uy * w2, b[1] + uy * e - ux * w2], [a[0] - ux * e + uy * w1, a[1] - uy * e - ux * w1]]); } }
    cx += k * 1.7; P.push(polys.map((q) => q.map(([a, b]) => { const yy = (b - 14) * k, xx = a * k; return [cx + xx - yy * 0.1 + yy * tilt, yy + xx * tilt + lift]; }))); cx += k * (wide + 1.7 + tight);
  });
  const all = P.flat(2), mx = (Math.min(...all.map((q) => q[0])) + Math.max(...all.map((q) => q[0]))) / 2, my = (Math.min(...all.map((q) => q[1])) + Math.max(...all.map((q) => q[1]))) / 2, D = P.map((l) => l.map((q) => poly(q)).join("")), d = D.join(""), L = size * line, dp = size * deep;
  return piece(x, y, 0, 0, { id: o.id, rot, cls: o.cls, z: o.z }, svg(1, 1, `<g transform="translate(${f1(-mx)} ${f1(-my)})" stroke-linejoin="miter" stroke-miterlimit="3">${rim ? `<path d="${d}" fill="${rim}" stroke="${rim}" stroke-width="${f1(L * 2 + size * 0.07)}"/><path d="${d}" transform="translate(${f1(dp)} ${f1(dp * 1.1)})" fill="${rim}" stroke="${rim}" stroke-width="${f1(L * 2 + size * 0.07)}"/>` : ""}${range(Math.ceil(dp / 2), (i) => `<path d="${d}" transform="translate(${f1(dp - i * 2)} ${f1((dp - i * 2) * 1.1)})" fill="${C.ink}" stroke="${C.ink}" stroke-width="${f1(L * 2)}"/>`)}<path d="${d}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${f1(L * 2)}"/><path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="2"/>${second ? `<path d="${d}" fill="${tone(second, 2)}"/>` : ""}</g>`));
}

/* ========== 5. the page: panels, boxes, balloons ========== */
/* plane(depth, html): a plane inside a panel, moved by pan(). 0 stays, 1 is the action, 1.5 is close to the lens. */
const plane = (depth, html, o = {}) => `<div class="fill pl ${o.cls || ""}" ${o.id ? `id="${o.id}"` : ""} data-d="${depth}" style="transform-origin:960px 540px">${html}</div>`;
/* panel([[x,y] x4], html, { id, out, line, gutter }): a slanted window in the page. Everything inside uses stage coordinates and is cut by the frame.
   out: html drawn over the frame, for a figure that steps out of it. */
function panel(q, html, o = {}) {
  const { id, out = "", line = 11, gutter = 20, seed = 4 } = o, cx = q.reduce((a, p) => a + p[0], 0) / q.length, cy = q.reduce((a, p) => a + p[1], 0) / q.length, r = rng(seed), grown = q.map((p) => { const l = Math.hypot(p[0] - cx, p[1] - cy); return [p[0] + ((p[0] - cx) / l) * gutter * 1.35, p[1] + ((p[1] - cy) / l) * gutter * 1.35]; });
  const edge = q.map((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, e = 4 + r() * 5, m = (r() - 0.5) * 3; return brush([[a[0] - ux * e, a[1] - uy * e], [(a[0] + b[0]) / 2 - uy * m, (a[1] + b[1]) / 2 + ux * m], [b[0] + ux * e, b[1] + uy * e]], { w: line * (0.95 + r() * 0.45), ends: "none", even: true, seed: seed + i }); }).join("");
  return `<div class="pc panel" ${id ? `id="${id}"` : ""} style="left:0;top:0;width:1920px;height:1080px;transform-origin:${f1(cx)}px ${f1(cy)}px;${o.z ? `z-index:${o.z}` : ""}">${gutter ? art(`<path d="${poly(grown)}" fill="${C.paper}"/>`) : ""}<div class="fill cut" style="clip-path:polygon(${q.map((p) => `${f1(p[0])}px ${f1(p[1])}px`).join(",")});background:${o.fill || C.night}">${html}</div>${art(edge)}${out}</div>`;
}
/* pan(s, "#panel", { x, y, zoom, rot }, { at, for }): the camera inside one panel. rot tilts the picture, for a crooked, nervous shot. x, y is the point of the stage it looks at. */
function pan(s, sel, to, o = {}) { s.all(`${sel} .pl`).forEach((el) => { const d = +el.dataset.d, z = 1 + ((to.zoom ?? 1) - 1) * d; s.tween(el, { x: -z * ((to.x ?? 960) - 960) * d, y: -z * ((to.y ?? 540) - 540) * d, scale: z, ...(to.rot === undefined ? {} : { rot: to.rot }) }, { ease: "soft", for: 1.2, ...o, step: 0 }); }); }
/* balloon(x, y, w, h, "words", { id, tail: [x, y], shout, size, fill }): speech. x, y is its middle. shout gives it teeth. */
function balloon(x, y, w, h, words, o = {}) {
  const { tail = [0, h], shout = false, size = 64, fill = C.paper, seed = 2 } = o, a = Math.atan2(tail[1] / h, tail[0] / w), q = rng(seed), n = shout ? 30 : 14, P = [];
  for (let i = 0; i < n; i++) { const g = a + 0.2 + ((6.2832 - 0.4) * i) / (n - 1), k = shout ? (i % 2 ? 0.92 : 1.14 + q() * 0.14) : 1 + (q() - 0.5) * 0.05; P.push([Math.cos(g) * (w / 2) * k, Math.sin(g) * (h / 2) * k, shout ? 1 : i === 0 || i === n - 1 ? 1 : 0]); }
  P.push([tail[0], tail[1], 1]);
  return piece(x, y, 0, 0, { id: o.id, rot: o.rot, origin: `${tail[0]}px ${tail[1]}px`, cls: "balloon" }, svg(1, 1, form(P, { fill, w: 9, seed })) + `<div class="say" style="left:${-w / 2}px;top:${-h / 2}px;width:${w}px;height:${h}px;font-size:${size}px;color:${o.color || C.ink}"><span>${words}</span></div>`);
}
/* sign(x, y, w, h, "words", { id, size, fill }): a painted board with a few big letters, part of the place */
const sign = (x, y, w, h, words, o = {}) => piece(x, y, w, h, { id: o.id, rot: o.rot }, svg(w, h, form(box4(0, 0, w, h, 5, o.seed || 3), { fill: o.fill || C.paper, w: 9, shade: "dots", by: 16, core: 0.2 })) + `<div class="say" style="left:0;top:0;width:${w}px;height:${h}px;font-size:${o.size || 56}px;color:${o.color || C.ink}"><span>${words}</span></div>`);

/* ========== 6. the city ========== */
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const onQuad = (q, u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);
const cell = (q, u0, v0, u1, v1) => [onQuad(q, u0, v0), onQuad(q, u1, v0), onQuad(q, u1, v1), onQuad(q, u0, v1)];
/* windows on any four-cornered wall. Lit ones come in groups: class "lit" and "lit0" to "lit5", so whole parts of the city can go dark. */
function windows(q, cols, rows, o = {}) {
  const { lit = 0.45, seed = 1, groups = 6, off = C.ink, on = C.light, people = 0.3, gap = 0.24, group } = o, r = rng(seed); let dark = ""; const G = Array.from({ length: groups }, () => ["", ""]);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const u0 = (i + gap) / cols, u1 = (i + 1 - gap) / cols, v0 = (j + 0.24) / rows, v1 = (j + 0.8) / rows, c = cell(q, u0, v0, u1, v1), g = Math.floor(r() * groups), isLit = r() < lit; dark += poly(c); const who = r() < people, a = 0.3 + r() * 0.4;
    if (isLit) { G[group ?? g][0] += poly(cell(q, u0 + (u1 - u0) * 0.1, v0 + (v1 - v0) * 0.08, u1, v1)); if (who) { const [x, y] = onQuad(c, a, 0.52), h = Math.hypot(c[3][0] - c[0][0], c[3][1] - c[0][1]), k = h * 0.15; G[group ?? g][1] += poly([[x - k * 2, y + h * 0.48], [x - k * 1.7, y + k * 1.5], [x - k * 0.5, y + k], [x + k * 0.5, y + k], [x + k * 1.7, y + k * 1.5], [x + k * 2, y + h * 0.48]]) + `M${f1(x - k)} ${f1(y)}a${f1(k)} ${f1(k * 1.15)} 0 1 0 ${f1(k * 2)} 0a${f1(k)} ${f1(k * 1.15)} 0 1 0 ${f1(-k * 2)} 0Z`; } else G[group ?? g][1] += poly(cell(c, 0.47, 0, 0.55, 1)); }
  }
  return `<path d="${dark}" fill="${off}"/>` + G.map((g, i) => (g[0] ? `<g class="lit lit${i}"><path d="${g[0]}" fill="${on}"/><path d="${g[1]}" fill="${C.ink}"/></g>` : "")).join("");
}
/* tower(x, base, w, h, { side, vx, pinch, cols, rows, lit, seed, fill, roof }): a building with one lit wall and one black wall.
   side: width of the black wall. vx and pinch lean it toward a point: 0.8 for a view from the street, 1.25 for a view from a roof. roof: "tank" "mast" "vents" */
function tower(x, base, w, h, o = {}) {
  const { side = w * 0.4, vx = 960, pinch = 0.92, cols = 4, rows = Math.round(h / 80), seed = 1, fill = C.deep, roof, line = 9 } = o, t = base - h, px = (v) => vx + (v - vx) * pinch, F = [[px(x), t], [px(x + w), t], [x + w, base], [x, base]], S = [[px(x + w), t], [px(x + w + side), t + side * 0.42], [x + w + side, base], [x + w, base]], mx = (F[0][0] + F[1][0]) / 2; let s = "";
  if (roof === "tank") s += [-32, 0, 32].map((d) => brush([[mx + d, t + 4], [mx + d * 0.8, t - 50]], { w: 9, ends: "none" })).join("") + form(quad([[mx - 46, t - 46], [mx - 44, t - 118], [mx + 44, t - 118], [mx + 46, t - 46]]), { fill, w: 7, shade: "ink", by: 40 }) + form(quad([[mx - 54, t - 116], [mx, t - 160], [mx + 54, t - 116]]), { fill: C.ink, w: 3 });
  if (roof === "mast") s += brush([[mx, t + 4], [mx + 3, t - 170]], { w: 13, ends: "out" }) + brush([[mx - 34, t - 70], [mx + 34, t - 76]], { w: 7 }) + brush([[mx - 22, t - 112], [mx + 24, t - 116]], { w: 6 });
  if (roof === "vents") s += form(box4(F[0][0] + 14, t - 36, w * 0.3, 40, 2), { fill, w: 6, shade: "ink", by: 20 }) + form(box4(F[0][0] + w * 0.55, t - 58, w * 0.2, 60, 2), { fill, w: 6, shade: "ink", by: 18 });
  s += form(quad(S), { fill: C.ink, w: line, seed }) + form(quad(F), { fill, w: line, seed: seed + 1 }) + windows(cell(F, 0.06, 0.05, 0.94, 0.98), cols, rows, { seed: seed + 5, ...o });
  s += windows(cell(S, 0.1, 0.06, 0.9, 0.97), 2, rows, { ...o, lit: (o.lit ?? 0.45) * 0.45, seed: seed + 9, off: C.ink, people: 0 });
  return s + form(quad([[F[0][0] - 7, t - 9], [F[1][0] + 4, t - 9], [F[1][0] + 4, t + 9], [F[0][0] - 7, t + 9]]), { fill, w: 6, seed }) + brush([[F[1][0], t], [S[1][0] + 6, S[1][1] - 2]], { w: 12, ends: "out" });
}
/* clockTower(x, base, w, h, { hour, min, id }): x is its middle. The hands are "#id-h" and "#id-m", standing at 12, so rot = the time in degrees. */
function clockTower(x, base, w, h, o = {}) {
  const { hour = 2, min = 0, id = "clock", fill = C.deep } = o, t = base - h, R = w * 0.4, cy = t + w * 0.62;
  return form(quad([[x - w * 0.46, base], [x - w * 0.42, t + w * 1.3], [x + w * 0.42, t + w * 1.3], [x + w * 0.46, base]]), { fill, w: 10, shade: "ink", by: w * 0.55 }) + form(quad([[x - w * 0.56, t + w * 1.3], [x - w * 0.54, t], [x, t - w * 0.95], [x + w * 0.54, t], [x + w * 0.56, t + w * 1.3]]), { fill, w: 12, shade: "dots", by: w * 0.42, core: 0.6 }) + brush([[x - w * 0.62, t], [x + w * 0.62, t + 2]], { w: 22, ends: "none" }) + brush([[x, t - w * 0.9], [x + 2, t - w * 1.35]], { w: 14, ends: "out" }) +
    form(sample([[x - R, cy], [x, cy - R], [x + R, cy], [x, cy + R]].flatMap((p, i, a) => { const g = Math.PI + (i * Math.PI) / 2; return [0, 1, 2].map((k) => [x + Math.cos(g + (k * Math.PI) / 6) * R, cy + Math.sin(g + (k * Math.PI) / 6) * R]); }), true, 14), { fill: C.light, w: 16 }) + range(12, (i) => { const a = (i * Math.PI) / 6, k = i % 3 ? 0.84 : 0.74; return brush([[x + Math.sin(a) * R * k, cy - Math.cos(a) * R * k], [x + Math.sin(a) * R * 0.93, cy - Math.cos(a) * R * 0.93]], { w: i % 3 ? R * 0.05 : R * 0.1, ends: "none" }); }) +
    `<g transform="rotate(${hour * 30 + min / 2} ${x} ${cy})"><g id="${id}-h" style="transform-box:view-box;transform-origin:${x}px ${cy}px">${flat(quad([[x - R * 0.075, cy + R * 0.12], [x - R * 0.1, cy - R * 0.4], [x, cy - R * 0.56], [x + R * 0.1, cy - R * 0.4], [x + R * 0.075, cy + R * 0.12]]))}</g></g><g transform="rotate(${min * 6} ${x} ${cy})"><g id="${id}-m" style="transform-box:view-box;transform-origin:${x}px ${cy}px">${flat(quad([[x - R * 0.045, cy + R * 0.16], [x - R * 0.06, cy - R * 0.6], [x, cy - R * 0.86], [x + R * 0.06, cy - R * 0.6], [x + R * 0.045, cy + R * 0.16]]))}</g></g>`;
}
/* moon(x, y, r): paper white, with printed craters */
const ring = (x, y, r, n = 14, sq = 1) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r * sq]);
const moon = (x, y, r, o = {}) => form(ring(x, y, r), { fill: o.fill || C.paper, w: o.w ?? 0, shade: "dots", by: r * 0.34, core: 0, tone: 1, inside: [[-0.35, -0.2, 0.2], [0.18, 0.32, 0.27], [0.3, -0.42, 0.13], [-0.2, 0.5, 0.11]].map(([a, b, c]) => `<path d="${poly(sample(ring(x + a * r, y + b * r, c * r, 9)))}" fill="${tone("night", 2)}"/>`).join("") });
/* cloud(x, y, w): a flat ink cloud, dragged with a wide brush */
const cloud = (x, y, w, o = {}) => { const r = rng(o.seed || 1), c = o.color || C.ink; return range(o.n || 4, (i) => { const l = w * (0.45 + r() * 0.55), a = x + r() * (w - l), b = y + i * w * 0.045; return brush([[a, b], [a + l * 0.4, b - w * 0.02], [a + l, b + w * 0.012]], { w: w * (0.035 + r() * 0.045), color: c, seed: i + 3 }); }); };
/* steam(x, y, h, { id, color }): three curls, for food, breath and engines. Redraws itself by hand. */
const steam = (x, y, h, o = {}) => piece(x, y, 0, 0, { id: o.id }, Kit.boil(3, (k) => svg(1, 1, range(o.n || 3, (i) => { const q = (i - 1) * h * 0.22, a = h * 0.09 * (k - 2); return brush([[q, 0], [q + h * 0.1 + a, -h * 0.28], [q - h * 0.09 - a, -h * 0.6], [q + h * 0.07 + a, -h * (0.9 + 0.1 * i)]], { w: h * 0.075, color: o.color || C.paper, seed: k + i }); })), { fps: 4 }));
/* planks(x, y, w, h, { color, boards, seed }): a wooden door or wall, very close */
function planks(x, y, w, h, o = {}) {
  const { color = C.hot, boards = 5, seed = 2 } = o, r = rng(seed), b = w / boards; let s = "";
  for (let i = 0; i < boards; i++) { const a = x + i * b; s += form(box4(a + 3, y, b - 6, h, 3, seed + i), { fill: color, w: 9, seed: seed + i, shade: "ink", by: 12 }); for (let k = 0; k < 7; k++) { const u = a + b * (0.15 + r() * 0.7), v = y + r() * h * 0.9, l = 80 + r() * 260; s += brush([[u, v], [u + (r() - 0.5) * 16, v + l * 0.5], [u + (r() - 0.5) * 10, v + l]], { w: 4 + r() * 6, seed: i * 9 + k }); } if (r() > 0.3) { const u = a + b * 0.5, v = y + h * (0.15 + r() * 0.7); s += `<path d="${poly(sample(ring(u, v, 17, 8, 1.7)))}" fill="${C.ink}"/>` + brush([[u - 26, v + 40], [u - 32, v], [u - 14, v - 46], [u + 16, v - 44], [u + 32, v], [u + 24, v + 42]], { w: 6 }); } }
  return s;
}
/* kitchen(x, base, k, { id, open }): the night kitchen, about 560 wide. It is the app: one door, one hatch, many orders.
   Parts: "#id-shutter" (rolled up; y: 0 to 150 closes it), "#id-glow" (everything that shines). */
function kitchen(x, base, k, o = {}) {
  const { id = "kitchen" } = o, H = [-250, -262, 330, 150], cp = Kit.uid("cl"); let s = "";
  s += form(quad([[270, 0], [270, -372], [372, -330], [372, 0]]), { fill: C.ink, w: 9 }) + form(quad([[-280, 0], [-280, -372], [270, -372], [270, 0]]), { fill: C.deep, w: 11, shade: "dots", by: 40, core: 0.3 });
  s += range(9, (i) => brush([[-262 + (i % 3) * 170, -40 - i * 9], [-222 + (i % 3) * 170, -41 - i * 9]], { w: 5, ends: "both", seed: i }));
  /* the hatch, with a cook inside */
  s += `<path d="${poly(box4(H[0] - 12, H[1] - 12, H[2] + 24, H[3] + 24))}" fill="${C.ink}"/><clipPath id="${cp}"><path visibility="visible" d="${poly(box4(...H))}"/></clipPath><g clip-path="url(#${cp})"><rect x="${H[0]}" y="${H[1]}" width="${H[2]}" height="${H[3]}" fill="${C.ink}"/><g id="${id}-glow"><rect x="${H[0]}" y="${H[1]}" width="${H[2]}" height="${H[3]}" fill="${C.light}"/><rect x="${H[0]}" y="${H[1]}" width="${H[2]}" height="46" fill="${tone("hot", 2)}"/>${[0, 1, 2, 3].map((i) => brush([[-226 + i * 34, -262], [-226 + i * 34, -226]], { w: 5, ends: "none" }) + flat(ring(-226 + i * 34, -214, 13, 8, 0.8))).join("")}${flat([[-60, -100], [-54, -170], [-26, -186], [8, -186], [34, -168], [42, -100]])}${flat(ring(-8, -208, 24, 10))}${flat([[-32, -222], [-40, -250], [-8, -262], [26, -250], [16, -222]])}</g><g id="${id}-shutter" style="transform-box:view-box"><g><rect x="${H[0] - 4}" y="${H[1] - 154}" width="${H[2] + 8}" height="154" fill="${C.hot}"/>${range(9, (i) => brush([[H[0], H[1] - 150 + i * 17], [H[0] + H[2], H[1] - 150 + i * 17]], { w: 7, ends: "none", seed: i }))}</g></g></g>`;
  s += form(box4(H[0] - 22, -110, H[2] + 44, 20, 2), { fill: C.paper, w: 7 });
  /* the door */
  s += form(quad([[118, 0], [118, -262], [240, -262], [240, 0]]), { fill: C.hot, w: 10, shade: "ink", by: 12 }) + brush([[158, -8], [158, -254]], { w: 5, ends: "none" }) + brush([[199, -8], [199, -254]], { w: 5, ends: "none" }) + flat(ring(222, -128, 8, 8));
  /* the awning */
  const n = 9, aw = 590 / n; for (let i = 0; i < n; i++) { const a = -300 + i * aw; s += form([[a + 8, -372, 1], [a + aw * 0.97, -372, 1], [a + aw + 2, -296, 1], [a + aw / 2, -272], [a - 2, -296, 1]], { fill: i % 2 ? C.paper : C.hot, w: 6, seed: i, shade: "ink", by: 9 }); }
  /* the sign on the roof: a bowl */
  s += brush([[-90, -372], [-84, -430]], { w: 10, ends: "none" }) + brush([[70, -372], [64, -430]], { w: 10, ends: "none" }) + brush([[20, -500], [150, -600]], { w: 12, ends: "in" }) + brush([[48, -500], [176, -578]], { w: 12, ends: "in" }) + form([[-130, -500, 1], [118, -500, 1], [96, -440], [40, -412], [-52, -412], [-108, -440]], { fill: C.hot, w: 11, shade: "dots", by: 26 }) + form(ring(-6, -502, 124, 14, 0.17), { fill: C.light, w: 8 });
  return put(x, base, k, s, { id });
}

/* ========== 7. people ========== */
/* figure({ pose, shirt, legs, hair, prop, flat, w }): a whole person, about 400 high, feet at 0,0, looking right. put(..., { flip: true }) turns it.
   pose: stand phone knock offer halt run sit slump cheer. hair: short bun long cap hood hat. prop: phone bag bowl. flat: "#..." makes a silhouette, rim: "#..." gives that silhouette a thin edge of light. */
const POSES = {
  stand: { n: [2, -318], h: [0, -180], eb: [-26, -245], hb: [-14, -172], ef: [22, -248], hf: [40, -182], kb: [-14, -92], fb: [-22, 0], kf: [14, -92], ff: [20, 0] },
  phone: { n: [4, -312], h: [-4, -178], eb: [-30, -240], hb: [-8, -178], ef: [26, -236], hf: [66, -276], kb: [-16, -90], fb: [-24, 0], kf: [12, -92], ff: [18, 0], hd: 12 },
  knock: { n: [26, -314], h: [-8, -180], eb: [-22, -250], hb: [10, -200], ef: [72, -318], hf: [120, -372], kb: [-34, -96], fb: [-64, 0], kf: [28, -96], ff: [34, 0], hd: -8 },
  offer: { n: [10, -314], h: [-4, -180], eb: [14, -240], hb: [84, -236], ef: [38, -236], hf: [102, -246], kb: [-18, -92], fb: [-30, 0], kf: [18, -94], ff: [28, 0], hd: 8 },
  halt: { n: [-2, -318], h: [-4, -180], eb: [-40, -252], hb: [-62, -190], ef: [66, -318], hf: [138, -336], kb: [-34, -94], fb: [-54, 0], kf: [30, -94], ff: [46, 0], hd: 0 },
  run: { n: [46, -300], h: [0, -176], eb: [-6, -240], hb: [-58, -222], ef: [84, -236], hf: [124, -282], kb: [-20, -96], fb: [-98, -62], kf: [66, -122], ff: [78, -20], hd: 6 },
  sit: { n: [2, -208], h: [-6, -74], eb: [-24, -140], hb: [20, -92], ef: [34, -136], hf: [72, -116], kb: [58, -100], fb: [54, 0], kf: [72, -104], ff: [78, 0], hd: 8 },
  slump: { n: [30, -292], h: [-6, -178], eb: [8, -218], hb: [22, -146], ef: [40, -222], hf: [48, -148], kb: [-14, -90], fb: [-24, 0], kf: [14, -92], ff: [20, 0], hd: 34 },
  cheer: { n: [0, -320], h: [0, -180], eb: [-52, -360], hb: [-66, -440], ef: [52, -366], hf: [74, -446], kb: [-22, -92], fb: [-36, 0], kf: [20, -94], ff: [34, 0], hd: -14 },
};
function figure(o = {}) {
  const { pose = "stand", shirt = C.hot, legs = C.ink, hair = "short", prop, w = 6, seed = 1, skin = C.skin } = o, p = POSES[pose], F = o.flat, sh = F ? undefined : "ink", c = (v) => F || v, W = F && !o.rim ? 0 : w, part = (pts, fill, by = 9) => form(pts, { fill: c(fill), w: W, line: o.rim || C.ink, shade: sh, by, seed });
  const mid = (a, b, dx, dy) => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy], hand = (q) => part(ring(q[0], q[1], 14, 8), skin, 5) + (F ? "" : brush([[q[0] - 4, q[1] - 5], [q[0] + 10, q[1] - 4]], { w: 3 }) + brush([[q[0] - 4, q[1] + 2], [q[0] + 10, q[1] + 3]], { w: 3 })), arm = (e, h) => part(limb([[p.n[0], p.n[1] + 26], e, h], [34, 30, 22]), shirt, 8) + hand(h), leg = (k, f) => part(limb([p.h, k, [f[0], f[1] - 10]], [44, 34, 25]), legs, 8) + part([[f[0] - 13, f[1] - 18, 1], [f[0] + 12, f[1] - 18], [f[0] + 38, f[1] - 4], [f[0] + 38, f[1], 1], [f[0] - 14, f[1], 1]], C.ink, 0);
  const x = p.n[0], y = p.n[1]; let s = arm(p.eb, p.hb) + leg(p.kb, p.fb) + leg(p.kf, p.ff);
  s += part([[x - 34, y + 14], [x, y - 2], [x + 32, y + 16], ...[mid([x + 34, y], p.h, 20, 10)], [p.h[0] + 34, p.h[1] + 14, 1], [p.h[0] - 34, p.h[1] + 14, 1], mid([x - 34, y], p.h, -18, 10)], shirt, 14);
  let hd = part(limb([[0, 8], [2, -16]], [22, 20]), skin, 3) + part([[-32, -46], [-20, -80], [12, -84], [30, -64], [32, -50], [44, -38], [30, -30], [26, -12], [4, -4], [-22, -16]], skin, 5) + (F ? "" : flat(ring(21, -48, 4.6, 7, 1.5)));
  if (hair === "short") hd += part([[-36, -30], [-42, -70], [-16, -100], [22, -98], [38, -74], [14, -72], [-6, -58], [-14, -34]], C.ink, 0);
  if (hair === "bun") hd += part([ring(-40, -92, 22, 9), [[-34, -28], [-42, -66], [-16, -98], [20, -98], [36, -74], [10, -70], [-8, -54], [-16, -30]]], C.ink, 0) + (F ? "" : part([[-38, -70], [-8, -94], [34, -84], [36, -72], [-4, -78], [-34, -54]], C.hot, 0));
  if (hair === "long") hd += part([[-34, 20], [-50, -30], [-42, -78], [-12, -100], [24, -98], [38, -72], [12, -70], [-6, -50], [-4, 0], [-12, 28]], C.ink, 0);
  if (hair === "cap") hd += part([[-38, -58], [-30, -92], [2, -102], [30, -88], [34, -72, 1], [66, -62], [64, -54, 1], [20, -62], [-36, -50]], shirt, 10);
  if (hair === "hat") hd += part([[-30, -76, 1], [-24, -124], [0, -118], [22, -126], [30, -78, 1]], C.ink, 0) + part([[-58, -66], [0, -84], [58, -72], [54, -62], [0, -68], [-52, -56]], C.ink, 0);
  if (hair === "hood") hd += part([[-40, 14], [-50, -40], [-34, -92], [6, -106], [30, -88], [6, -74], [-4, -40], [6, 4]], shirt, 12);
  s += `<g transform="translate(${x} ${y}) rotate(${p.hd || 0})">${hd}</g>`; let pr = "";
  if (prop === "phone") pr = `<g transform="translate(${p.hf[0] + 6} ${p.hf[1] - 14}) rotate(14)">${form(quad([[-9, -30], [15, -30], [15, 22], [-9, 22]]), { fill: C.light, w: 5 })}</g>`;
  if (prop === "bag") pr = `<g transform="translate(${p.hf[0] + 4} ${p.hf[1] - 4})">${form(quad([[-32, 4], [36, 4], [30, 70], [-26, 70]]), { fill: C.paper, w: 6, shade: "ink", by: 12 })}${brush([[-14, 4], [2, -18], [18, 4]], { w: 6, ends: "none" })}</g>`;
  if (prop === "bowl") pr = `<g transform="translate(${p.hf[0] + 14} ${p.hf[1] - 10})">${form([[-40, -6, 1], [40, -6, 1], [24, 26], [-24, 26]], { fill: C.paper, w: 6, shade: "ink", by: 10 })}${form(ring(0, -7, 39, 10, 0.22), { fill: C.light, w: 4 })}</g>`;
  return s + pr + arm(p.ef, p.hf);
}
/* crowd(x, y, w, { rows, k, seed, phones, back, front }): people from behind, row behind row. y is the bottom of the nearest row. phones: how many hold one up, 0 to 1.
   Rows are "#id-0" (farthest) and up, so they can press forward one after another. */
function crowd(x, y, w, o = {}) {
  const { rows = 3, k = 1, seed = 1, phones = 0.4, back = C.deep, front = C.ink, id = "crowd", rise = 95, rim = C.night } = o, r = rng(seed); let s = "";
  for (let j = 0; j < rows; j++) {
    const z = k * (0.62 + (0.62 * (j + 1)) / rows), step = 150 * z, col = j === rows - 1 ? front : back; let row = "";
    for (let a = x - step * r(); a < x + w; a += step * (0.85 + r() * 0.4)) {
      const t = Math.floor(r() * 5), dy = (r() - 0.5) * 60 * z, up = r() < phones, sd = r() < 0.5 ? -1 : 1, B = [[[-92, 260, 1], [-88, 62], [-54, 30], [-22, 20], [22, 20], [54, 30], [88, 62], [92, 260, 1]]];
      if (t === 0) B.push(ring(0, -30, 46, 12, 1.14)); if (t === 1) B.push(ring(0, -28, 46, 12, 1.1), ring(4, -92, 25, 9)); if (t === 2) B.push([[-60, 40], [-62, -30], [-34, -86], [0, -96], [34, -86], [62, -30], [60, 40]]); if (t === 3) B.push(ring(0, -24, 44, 12, 1.1), [[-34, -42], [-40, -88], [0, -98], [40, -88], [36, -42]], [[-78, -40], [0, -56], [78, -40], [70, -28], [0, -36], [-70, -28]]); if (t === 4) B.push(Kit.pick([0], r) === 0 ? Array.from({ length: 18 }, (_, i) => { const g = (i / 18) * 6.2832, q = i % 2 ? 66 : 54; return [Math.cos(g) * q, -36 + Math.sin(g) * q]; }) : []);
      let g = "";
      if (up) { B.push(limb([[sd * 70, 70], [sd * 104, -20], [sd * 92, -120]], [48, 42, 32])); g = `<g transform="translate(${sd * 90} -158) rotate(${(r() - 0.5) * 34})">${form(quad([[-25, -46], [25, -46], [25, 42], [-25, 42]]), { fill: C.light, w: 7 })}${flat(limb([[-34, 26], [-8, 16]], [17, 15]))}${flat(limb([[34, 30], [6, 34]], [17, 15]))}</g>`; }
      row += `<g transform="translate(${f1(a)} ${f1(y - (rows - 1 - j) * rise * k + dy - 150 * z)}) scale(${z.toFixed(2)})">${form(B, { fill: col, w: 7, line: j === rows - 1 ? rim : C.ink, seed: Math.floor(a) })}${g}</g>`;
    }
    s += `<g id="${id}-${j}" class="${id}-row">${row}</g>`;
  }
  return s;
}
/* phoneHand({ skin, sleeve }): a hand that knocks with a phone. 0,0 is the corner that hits. The arm goes out to the lower right. About 700 wide. */
function phoneHand(o = {}) {
  const { skin = C.skin, sleeve = C.deep } = o, sl = { fill: skin, w: 11, shade: "dots", by: 24, core: 0.5 };
  return `<g transform="rotate(16)">` + form(limb([[430, 40], [640, 190], [1100, 520]], [250, 300, 420]), { fill: sleeve, w: 14, shade: "hatch", by: 90, core: 0.4 }) + form(limb([[330, 20], [470, 90], [560, 150]], [250, 210, 190]), { ...sl, by: 50 }) + form(limb([[470, 60], [610, 160]], [262, 290]), { fill: C.paper, w: 13, shade: "ink", by: 40 }) +
    form(quad([[0, -112], [18, -126], [452, -122], [456, 108], [18, 118], [0, 100]]), { fill: C.ink, w: 14 }) + form(quad([[24, -98], [428, -96], [430, 84], [26, 90]]), { fill: C.light, w: 0 }) + `<path d="M150 -98L250 -97L130 88L40 89Z" fill="${C.paper}"/>` +
    [[176, 0], [242, 1], [306, 2], [366, 3]].map(([x, i]) => form(limb([[x + 26, 150], [x + 6, 108], [x - 4, 44 + i * 5]], [66, 62, 50]), { ...sl, seed: i }) + brush([[x - 20, 62 + i * 5], [x - 2, 52 + i * 5], [x + 16, 64 + i * 5]], { w: 5 })).join("") + form(limb([[420, -60], [350, -140], [250, -74], [206, -40]], [96, 76, 62, 46]), { ...sl, seed: 9 }) + brush([[226, -66], [208, -46], [220, -28]], { w: 6 }) + `</g>`;
}
/* palm({ skin, thumb }): an open hand toward us. The wrist is at 0,0, the fingers go up about 450. thumb: "left" or "right" as we see it. It says stop, or hello. */
function palm(o = {}) {
  const { skin = C.skin, w = 13, thumb = "left" } = o, k = thumb === "right" ? -1 : 1, m = (p) => p.map((q) => [q[0] * k, ...q.slice(1)]);
  return form([m([[-74, 20], [-84, -60], [-104, -150], [-84, -232], [0, -246], [88, -226], [104, -140], [78, -50], [66, 20]]), ...[[[[-56, -200], [-84, -330], [-98, -412]], [62, 56, 44]], [[[-14, -220], [-22, -366], [-26, -456]], [62, 58, 46]], [[[32, -216], [48, -350], [56, -432]], [62, 56, 44]], [[[70, -190], [104, -296], [124, -366]], [56, 50, 38]], [[[-56, -60], [-140, -140], [-196, -232]], [96, 70, 48]]].map(([p, q]) => limb(m(p), q))], { fill: skin, w, shade: "dots", by: 30, core: 0.45, tone: 2 }) +
    brush(m([[-70, -66], [-34, -100], [-24, -160], [-52, -196]]), { w: 11 }) + brush(m([[-78, -178], [-10, -160], [66, -186]]), { w: 9 }) + brush(m([[-30, -130], [30, -128], [84, -150]]), { w: 7 }) + [[-90, -322, 24], [-24, -350, 25], [46, -338, 24], [100, -290, 20]].map(([x, y, q], i) => brush(m([[x - q, y + 3], [x, y - 3], [x + q, y + 5]]), { w: 6, seed: i })).join("");
}
/* face({ look, mood }): Rosa's head, three quarters, about 340 high around 0,0. mood: "worried" "firm" "shout" "calm" "tired". scarf: color. */
function face(o = {}) {
  const { mood = "firm", scarf = C.hot, skin = C.skin } = o, hi = (p, w) => brush(p, { w, color: C.night });
  const jaw = [[-98, -70], [-104, -8], [-92, 50], [-64, 108], [-18, 146], [22, 140], [72, 96], [100, 20], [100, -80], [0, -120]];
  let s = form([ring(96, -176, 78, 11), [[-112, -40], [-120, -110], [-70, -168], [10, -184], [100, -150], [142, -70], [138, 20], [110, 74], [84, 40]]], { fill: C.ink, w: 6 }) + [[[60, -214], [96, -232], [140, -206]], [[72, -180], [104, -196], [142, -172]], [[118, -60], [128, -10], [112, 44]]].map((p) => hi(p, 9)).join("");
  s += form([[86, -10], [112, -24], [120, 8], [98, 40]], { fill: skin, w: 9, shade: "ink", by: 12 });
  /* the face, with one big shadow that follows the cheek */
  s += form(jaw, { fill: skin, w: 12, inside: `<path d="${poly(sample([[104, -130, 1], [30, -110, 1], [44, -62], [26, -30, 1], [52, -4], [58, 40], [34, 84, 1], [44, 112], [20, 160, 1], [120, 150, 1]]))}" fill="${C.ink}"/><path d="${poly(sample([[34, -112, 1], [10, -100, 1], [22, -62], [6, -28, 1], [30, 0], [36, 38], [12, 82, 1], [20, 112], [-4, 160, 1], [60, 150, 1], [70, 0, 1]]))}" fill="${tone("ink", 2)}"/>` });
  /* scarf and hair line */
  s += form([[-112, -72], [-104, -122], [-50, -162], [30, -168], [104, -130], [122, -80], [70, -106], [0, -112], [-60, -98]], { fill: scarf, w: 10, shade: "ink", by: 14 }) + form([[-96, -168], [-128, -214], [-84, -206], [-62, -230], [-48, -186], [-60, -154]], { fill: scarf, w: 9, shade: "ink", by: 12 }) + form([[-108, -78], [-84, -100], [-40, -112], [-66, -84], [-96, -40]], { fill: C.ink, w: 0 });
  s += form([[-104, -84, 1], [-122, -40], [-112, 6], [-132, 44, 1], [-98, 22], [-94, -28], [-78, -92, 1]], { fill: C.ink, w: 4 }) + form(ring(112, 66, 15, 9), { fill: C.light, w: 7 });
  const eye = (x, y, k, open) => (open ? flat(ring(x, y, 9 * k, 10, 1.7 * open)) + brush([[x - 24 * k, y - 8 * open], [x - 2, y - 20 * open], [x + 24 * k, y - 8 * open]], { w: 10 * k, ends: "both" }) : brush([[x - 24 * k, y], [x, y + 9], [x + 24 * k, y]], { w: 9 * k }));
  const E = { worried: [1.1, [[-86, -46], [-60, -66], [-32, -76]], [[8, -76], [34, -64], [56, -44]]], firm: [0.8, [[-92, -58], [-62, -56], [-26, -40]], [[4, -40], [34, -56], [62, -56]]], shout: [1.1, [[-92, -66], [-62, -62], [-26, -42]], [[4, -42], [34, -62], [62, -64]]], calm: [0.9, [[-88, -58], [-60, -68], [-32, -60]], [[6, -60], [32, -68], [58, -56]]], tired: [0, [[-88, -48], [-60, -58], [-32, -52]], [[6, -52], [32, -58], [58, -46]]] }[mood];
  const onDark = `<g>`; s += eye(-58, -10, 1, E[0]) + `${onDark}<path d="${poly(sample(ring(30, -10, 22, 10, 1.05)))}" fill="${skin}"/>${eye(30, -10, 0.9, E[0])}</g>` + brush(E[1], { w: 15 }) + brush(E[2], { w: 14 });
  s += brush([[-24, -22], [-36, 16], [-44, 34], [-22, 40]], { w: 9, ends: "in" }) + flat([[-40, 38], [-20, 42], [-6, 36], [-14, 46], [-30, 48]]);
  s += { worried: brush([[-50, 88], [-26, 80], [2, 90]], { w: 10 }), firm: brush([[-54, 80], [-26, 82], [6, 76]], { w: 12 }) + brush([[-36, 100], [-22, 103], [-8, 99]], { w: 7 }), calm: brush([[-58, 74], [-28, 88], [8, 70]], { w: 11 }) + brush([[-38, 104], [-24, 107], [-10, 103]], { w: 6 }), tired: brush([[-46, 84], [-24, 82], [0, 86]], { w: 9 }), shout: form([[-58, 70], [-26, 60], [10, 68], [4, 106], [-24, 122], [-50, 104]], { fill: C.ink, w: 4, inside: `<path d="M-52 72Q-24 64 4 70L2 80Q-24 74 -50 82Z" fill="${C.paper}"/>` }) }[mood];
  return s;
}
/* fist(tool): a closed hand around something upright, about 90 wide, middle at 0,0 */
const fist = (o = {}) => form([[-44, -34], [0, -46], [44, -34], [48, 20], [26, 46], [-30, 46], [-50, 14]], { fill: o.skin || C.skin, w: 11, shade: "dots", by: 14 }) + [-20, 2, 24].map((y, i) => brush([[-44, y - 4], [-14, y], [4, y - 6]], { w: 7, ends: "out", seed: i })).join("") + form(limb([[40, -22], [16, -44], [-22, -40]], [30, 28, 22]), { fill: o.skin || C.skin, w: 9, shade: "ink", by: 7 });
/* rosa({ mood, pose, id }): the cook, from the belt up. The neck is at 0,0; about 900 high with her arm up. pose: "door" (hand on the frame) "halt" (arm out, palm toward us) "arms" (crossed). Head: "#id-head" */
function rosa(o = {}) {
  const { mood = "firm", pose = "arms", id = "rosa", shirt = C.paper, apron = C.hot } = o, sk = { fill: C.skin, w: 12, shade: "dots", by: 26 }, sl = { fill: shirt, w: 13, shade: "ink", by: 24 };
  const torso = form([[-70, 26], [-170, 60], [-214, 130], [-190, 330], [-176, 620, 1], [190, 620, 1], [200, 330], [218, 130], [160, 56], [66, 22]], { fill: shirt, w: 14, shade: "ink", by: 76 }) + form(quad([[-112, 200], [96, 196], [124, 330], [172, 420], [180, 640], [-172, 640], [-166, 420], [-128, 330]]), { fill: apron, w: 12, shade: "dots", by: 70, core: 0.55 }) + brush([[-108, 204], [-96, 110], [-70, 40]], { w: 22, ends: "none", color: apron }) + brush([[-122, 204], [-110, 110], [-82, 40]], { w: 7, ends: "none" }) + brush([[92, 200], [90, 110], [70, 40]], { w: 24, ends: "none", color: C.ink }) + brush([[-150, 430], [0, 446], [160, 426]], { w: 16, ends: "none" }) + form(quad([[-40, 250], [40, 248], [38, 320], [0, 340], [-38, 322]]), { fill: C.paper, w: 7, shade: "ink", by: 9 });
  const neck = form(limb([[4, 60], [4, -50]], [104, 96]), { ...sk, shade: "ink", by: 60 }) + form([[-84, 14], [-40, 46], [0, 86, 1], [-50, 100], [-110, 44]], { fill: shirt, w: 9 }) + form([[84, 10], [44, 46], [4, 86, 1], [56, 104], [112, 40]], { fill: C.paper, w: 9, shade: "ink", by: 26 });
  let back = "", front = "";
  if (pose === "door") { back = form(limb([[180, 110], [300, 20], [330, -130]], [110, 104, 80]), sl) + form(limb([[322, -90], [338, -200]], [70, 58]), sk) + form([[298, -190], [292, -250], [320, -290], [366, -284], [380, -230], [366, -184]], sk) + [0, 1, 2, 3].map((i) => form(limb([[340, -292 + i * 30], [394, -304 + i * 32], [420, -284 + i * 32]], [32, 31, 27]), { ...sk, w: 9, by: 8, seed: i })).join("") + form(limb([[318, -200], [300, -262], [326, -312]], [40, 36, 28]), { ...sk, w: 9, by: 9 }); front = form(limb([[-176, 120], [-232, 290], [-190, 440]], [116, 108, 84]), sl) + form(limb([[-204, 400], [-180, 470], [-150, 520]], [76, 62, 58]), sk) + brush([[-152, 660], [-138, 540], [-104, 330]], { w: 26, ends: "none" }) + form([[-150, 330, 1], [-56, 330, 1], [-66, 288], [-104, 270], [-140, 290]], { fill: C.night, w: 11, shade: "ink", by: 18 }) + `<g transform="translate(-138 540) rotate(12)">${fist()}</g>`; }
  if (pose === "arms") front = form(limb([[186, 130], [226, 290], [130, 370]], [118, 112, 92]), sl) + form(limb([[180, 350], [20, 372], [-130, 330]], [82, 74, 62]), sk) + form(limb([[-184, 130], [-226, 290], [-120, 340]], [118, 112, 92]), sl) + form(limb([[-170, 330], [-30, 306], [96, 326]], [84, 76, 70]), sk) + [0, 1, 2, 3].map((i) => form(limb([[104, 300 + i * 23], [160, 292 + i * 25], [196, 300 + i * 26]], [30, 28, 24]), { ...sk, w: 8, by: 8, seed: i })).join("") + form(limb([[90, 306], [118, 268], [150, 252]], [38, 32, 26]), { ...sk, w: 9, by: 8 });
  if (pose === "halt") { back = form(limb([[186, 120], [270, 270], [214, 420]], [116, 110, 88]), sl) + form(limb([[230, 380], [170, 480], [130, 520]], [76, 66, 62]), sk); front = form(limb([[-150, 130], [-300, 210], [-420, 130]], [130, 150, 150]), { ...sl, by: 50 }) + form(limb([[-390, 160], [-452, 70], [-470, 20]], [140, 136, 140]), { ...sk, w: 14, by: 40 }) + `<g transform="translate(-476 40) rotate(-9) scale(1.12)">${palm({ thumb: "right" })}</g>`; }
  return back + torso + neck + `<g id="${id}-head" style="transform-box:view-box;transform-origin:4px 0px">` + `<g transform="translate(-4 -152)">${face({ mood })}</g></g>` + front;
}

/* ========== 8. Blot, the narrator: an alley cat made of one drop of ink. His tail is a wet brush. ========== */
/* blot(x, y, k, { id, pose, flip, look }): x, y is where he sits. pose: "sit" "walk" "point" "sleep". ground: true gives him a floor and a shadow when he sits on bare paper. About 260 high at k = 1.
   alive(s, "#blot") makes him breathe, wave his tail and move with the voice. Give him the edge of a panel to sit on. */
function catHead(o = {}) {
  const { shut = false } = o;
  return form([[-62, -8], [-66, -62, 1], [-28, -44], [22, -46], [60, -70, 1], [62, -14], [56, 22], [18, 44], [-22, 44], [-56, 24]], { fill: C.ink, w: 6, line: C.paper }) + (shut ? brush([[-44, 0], [-28, 9], [-12, 0]], { w: 7, color: C.light }) + brush([[10, 0], [26, 9], [42, 0]], { w: 7, color: C.light }) : flat(ring(-27, -3, 15, 10, 1.05), C.light) + flat(ring(25, -4, 15, 10, 1.05), C.light) + `<g class="pupils">${flat(ring(-31, -2, 5.5, 8, 1.8))}${flat(ring(21, -3, 5.5, 8, 1.8))}</g>`) + flat([[-9, 17], [5, 17], [-2, 25]], C.paper) + brush([[-40, 22], [-84, 16]], { w: 4, color: C.paper, ends: "out" }) + brush([[-40, 29], [-80, 34]], { w: 4, color: C.paper, ends: "out" }) + brush([[36, 22], [82, 14]], { w: 4, color: C.paper, ends: "out" }) + brush([[36, 29], [78, 34]], { w: 4, color: C.paper, ends: "out" });
}
function catTail(p) { /* a line of points; the last stretch is the brush */
  const n = p.length, a = p[n - 2], b = p[n - 1], g = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return form(limb(p, [26, 22, 20, 18, 18]), { fill: C.ink, w: 5, line: C.paper }) + `<g transform="translate(${b[0]} ${b[1]}) rotate(${g})">${form([[0, -17, 1], [30, -27], [66, -14], [98, 6, 1], [60, 22], [28, 26], [0, 17, 1]], { fill: C.hot, w: 5, line: C.ink })}${brush([[10, 8], [48, 10], [82, 7]], { w: 6 })}${brush([[12, -8], [40, -10]], { w: 5 })}${form(quad([[-16, -16], [8, -18], [8, 18], [-16, 16]]), { fill: C.light, w: 5 })}</g>`;
}
function blot(x, y, k, o = {}) {
  const { id = "blot", pose = "sit", flip, z, ground } = o, I = { fill: C.ink, w: 6, line: C.paper }, T = (p, ox, oy) => `<g class="b-tail" style="transform-box:view-box;transform-origin:${ox}px ${oy}px">${catTail(p)}</g>`, Hd = (hx, hy, a = 0, shut) => `<g transform="translate(${hx} ${hy}) rotate(${a})"><g class="b-head" style="transform-box:view-box;transform-origin:0px 40px">${catHead({ shut })}</g></g>`, nib = (a, b) => form([[a - 9, b - 4, 1], [a + 9, b - 4, 1], [a + 7, b + 12], [a, b + 28, 1], [a - 7, b + 12]], { fill: C.light, w: 4 }); let s = "";
  if (pose === "sit") s = T([[70, -16], [134, -20], [168, -66], [150, -120], [170, -164]], 70, -16) + form([[[-52, 0, 1], [-50, -70], [-44, -130], [-8, -160], [30, -140], [78, -72], [92, -22], [74, 0, 1]], limb([[-34, -60], [-46, -12]], [40, 34])], I) + brush([[36, -8], [22, -44], [44, -76]], { w: 5, color: C.paper }) + Hd(-14, -190) + nib(-22, -142);
  if (pose === "walk") s = T([[96, -96], [140, -126], [150, -180], [122, -220], [140, -262]], 96, -96) + form([[[-96, -130], [-40, -128], [40, -126], [100, -118], [112, -80], [60, -58], [-60, -58], [-106, -84]], limb([[-80, -84], [-104, -40], [-124, -6]], [44, 30, 26]), limb([[-60, -80], [-52, -40], [-34, -6]], [42, 28, 26]), limb([[84, -84], [96, -44], [122, -6]], [50, 30, 26]), limb([[70, -80], [58, -44], [36, -6]], [48, 30, 26])], I) + Hd(-116, -158) + nib(-112, -110);
  if (pose === "point") s = T([[70, -16], [134, -20], [168, -66], [150, -120], [170, -164]], 70, -16) + form([[[-52, 0, 1], [-50, -70], [-44, -130], [-8, -160], [30, -140], [78, -72], [92, -22], [74, 0, 1]], limb([[-34, -104], [-104, -120], [-160, -152]], [42, 34, 30]), limb([[-20, -60], [-26, -12]], [40, 34])], I) + Hd(-14, -190, -8) + nib(-22, -142);
  if (pose === "sleep") s = form([[-120, 0, 1], [-122, -46], [-60, -96], [30, -104], [104, -70], [122, 0, 1]], I) + T([[104, -20], [60, 2], [0, -10], [-60, -8]], 104, -20) + Hd(-86, -52, 12, true);
  if (ground) s = `<path d="${poly(sample([[-70, 2], [40, -8], [190, 4], [260, 20], [120, 30], [-50, 18]]))}" fill="${tone("ink", 2)}"/>` + brush([[-120, 4], [60, 2], [230, 8]], { w: 7 }) + s;
  return piece(x, y, 0, 0, { id, z, cls: "blot" }, svg(1, 1, `<g transform="scale(${flip ? -k : k} ${k})">${s}</g>`));
}
/* alive(s, "#blot"): breath, tail and voice for Blot */
function alive(s, sel, o = {}) { s.sway(`${sel} .b-tail`, { rot: 7, period: 3.4, step: 8 }); s.talk(`${sel} .b-head`, { y: -9, rot: o.rot ?? 5, scaleY: 0.03, step: 10 }); s.sway(`${sel} .b-head`, { rot: 2.5, period: 6.1, step: 6 }); }

/* ========== 9. held drawings ==========
   poses(s, { "#a": 0, "#b": "wait" }): shows one drawing at a time. Each stays until the next. That is how people move here: no tweened arms. */
function poses(s, map) { const l = Object.entries(map); l.forEach(([sel, at], i) => { s.show(sel, at); if (i + 1 < l.length) s.hide(sel, l[i + 1][1]); }); }
/* shake(s, sel, at, { px, n }): a blow runs through a thing, in held jerks that die out */
function shake(s, sel, at, o = {}) { const { px = 22, n = 5, seed = 1 } = o, r = rng(seed), t = s.time(at); for (let i = 0; i < n; i++) { const k = (px * (n - i)) / n; s.set(sel, { x: (i % 2 ? 1 : -1) * k, y: (r() - 0.5) * k }, { at: t + i * 0.07 }); } s.set(sel, { x: 0, y: 0 }, { at: t + n * 0.07 }); }

/* ========== 10. how one picture becomes the next ==========
   A scene can name the spot a "window" transition dives into: aim: [x, y]. */
const HELD = 12; /* drawings a second */
const page = (x) => Film.scenes.find((d) => d.id === x.next.dataset.scene) || {};
const pts4 = (p) => `polygon(${p.map((q) => `${f1(q[0])}px ${f1(q[1])}px`).join(",")})`;
/* a sheet of ink with a hole in it */
const holed = (h) => `polygon(evenodd,${[[-20, -20], [1940, -20], [1940, 1100], [-20, 1100], [-20, -20], ...h, h[0], [-20, -20]].map((q) => `${f1(q[0])}px ${f1(q[1])}px`).join(",")})`;
const star = (r, seed) => burstPts(960, 520, Math.max(0.1, r), { n: 13, seed, squash: 0.75 });
/* the fold of a turning page: everything is a straight mix of numbers, so it can be tweened */
const FOLD = { a: 190 };
function foldAt(f) { const { a } = FOLD, A = [f + a, 0], B = [f - a, 1080], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy, mir = ([x, y]) => { const t = ((x - A[0]) * dx + (y - A[1]) * dy) / L, px = A[0] + t * dx, py = A[1] + t * dy; return [2 * px - x, 2 * py - y]; }; return { keep: pts4([[-20, 0], A, B, [-20, 1080]]), flap: pts4([A, mir([2130, 0]), mir([1750, 1080]), B]), shade: pts4([[A[0] + 0, 0], [A[0] + 120, 0], [B[0] + 210, 1080], [B[0], 1080]]) }; }

const TRANS = {
  /* a gutter is slashed through the picture and the halves fly apart: a hard turn, somebody says no */
  slash: {
    time: 0.9, sound: [{ id: "slash1", at: 0.02, db: -2 }, { id: "page1", at: 0.36, db: -7 }],
    copies: { n: 3, clip: (i) => (i === 2 ? "none" : i ? pts4([[1306, 0], [1920, 0], [1920, 1080], [696, 1080]]) : pts4([[0, 0], [1234, 0], [624, 1080], [0, 1080]])) },
    html: () => [0, 1].map((i) => `<div class="fill half${i}">${art(`<path d="${poly(i ? [[1240, -20], [1330, -20], [710, 1100], [620, 1100]] : [[1210, -20], [1300, -20], [680, 1100], [590, 1100]])}" fill="${C.paper}"/>` + brush(i ? [[1306, -20], [686, 1100]] : [[1254, -20], [634, 1100]], { w: 15, ends: "none", even: true }))}</div>`).join(""),
    run(x) {
      /* copy 2 is the sliver over the gutter: it is wiped off from top to bottom, and that is the cut */
      x.tween(x.copy(2), { clipPath: [pts4([[1234, 0], [1306, 0], [696, 1080], [624, 1080]]), pts4([[624, 1080], [696, 1080], [696, 1080], [624, 1080]])] }, { for: 0.14, ease: "in" });
      for (const i of [0, 1]) { const g = `.half${i}`, k = i ? 1 : -1; x.tween(x.copy(i), { x: k * 10, y: k * 6 }, { at: 0.14, for: 0.02 }); x.tween(g, { x: k * 10, y: k * 6 }, { at: 0.14, for: 0.02 }); for (const q of [g, x.copy(i)]) x.tween(q, { x: k * 1500, y: k * 620, rot: k * 5 }, { at: 0.34, for: 0.54, ease: "in" }); }
    },
  },
  /* the page turns: time passes, a new chapter */
  page: {
    time: 1.2, sound: { id: "page1", at: 0.08, db: 0 },
    html: () => `<div class="fill fshade" style="background-image:${Kit.texture("dots", { size: 13, fill: 0.5, color: C.ink })}"></div><div class="fill flap" style="left:-1920px;width:5760px;background:${C.paper}"><div class="fill" style="width:5760px;background-image:${Kit.texture("dots", { size: 13, fill: 0.13, color: C.ink })}"></div></div>${art(brush([[960 + FOLD.a, -30], [960 - FOLD.a, 1110]], { w: 12, ends: "none", even: true }), { id: "fold" })}`,
    run(x) {
      const A = foldAt(2130), B = foldAt(-420), sh = (p) => p.replace(/(-?[\d.]+)px (-?[\d.]+)px/g, (_, a, b) => `${f1(+a + 1920)}px ${b}px`), o = { for: 1.2, ease: "soft", step: 0 };
      x.over(x.prev); x.tween(x.prev, { clipPath: [A.keep, B.keep] }, o); x.tween(".flap", { clipPath: [sh(A.flap), sh(B.flap)] }, o); x.tween(".fshade", { clipPath: [A.shade, B.shade] }, o); x.tween("#fold", { x: [2130 - 960, -420 - 960] }, o);
    },
  },
  /* a punch of ink fills the frame, the next picture bursts out of it: a blow, a crash, an alarm */
  punch: {
    time: 1, sound: [{ id: "punch1", at: 0.0, db: 1 }, { id: "splat1", at: 0.12, db: -4 }],
    html: () => [0, 1, 2].map((i) => `<div class="fill hit${i}">${art(put(960, 520, 1, splat([190, 520, 1250][i], { seed: 5 + i, arms: 15 + i * 3 })) + (i ? "" : speed(960, 520, { r0: 330, n: 46 })))}</div>`).join("") + `<div class="fill hit3" style="background:${C.ink}"></div>`,
    run(x) {
      [0, 0.09, 0.18].forEach((t, i) => { x.show(`.hit${i}`, t); x.hide(`.hit${i}`, [0.09, 0.18, 0.28][i]); }); x.show(".hit3", 0.28);
      x.over(x.prev); x.hide(x.prev, 0.28); x.set(".hit3", { clipPath: holed(star(0, 3)) }, { at: 0 }); [230, 620, 1050, 1500, 2700].forEach((r, i) => x.set(".hit3", { clipPath: holed(star(r, 3 + i)) }, { at: 0.4 + i / HELD }));
    },
  },
  /* the camera whips round, the world is only streaks: meanwhile, somewhere else */
  whip: {
    time: 0.8, sound: [{ id: "slash1", at: 0.22, db: -1 }, { id: "slash1", at: 0.42, db: -6, rate: 0.8 }],
    html: () => `<div class="fill st" style="left:1920px;width:2700px">${svg(2700, 1080, `<path d="M160 -10H2540L2380 1090H0Z" fill="${C.night}"/>` + streaks(60, 0, 2500, 1080, { n: 60, thick: 34, seed: 2 }) + streaks(60, 0, 2500, 1080, { n: 26, thick: 18, color: C.light, seed: 6 }) + streaks(60, 0, 2500, 1080, { n: 18, thick: 14, color: C.paper, seed: 9 }))}</div>`,
    run(x) { const o = { for: 0.8, ease: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2) }; x.tween(x.prev, { x: [0, -4300] }, o); x.tween(".st", { x: [-60, -4360] }, o); x.tween(x.next, { x: [4300, 0] }, o); },
  },
  /* push into a black window: we go inside, into the machine, into a thought. The scene says where: aim: [x, y] */
  window: {
    time: 1.4, sound: [{ id: "slash1", at: 0.5, db: -5, rate: 0.6 }, { id: "punch1", at: 0.75, db: -5 }],
    html: () => `<div class="fill hole">${art(flat(quad([[908, 462], [1014, 456], [1010, 624], [912, 620]])))}</div><div class="fill dark" style="background:${C.ink}"></div>`,
    run(x) {
      const [ax, ay] = page(x).aim || [960, 540], S = 15, o = { for: 0.75, ease: "in" }; x.tween(x.prev, { scale: S, x: -(ax - 960) * S, y: -(ay - 540) * S }, o); x.tween(".hole", { scale: [0.55, S + 5], x: [ax - 960, 0], y: [ay - 540, 0] }, o); x.hide(".hole", 0.75); x.show(".dark", 0.75); x.over(x.prev); x.hide(x.prev, 0.75);
      const w = (k) => holed([[960 - 52 * k, 540 - 78 * k], [960 + 54 * k, 540 - 84 * k], [960 + 50 * k, 540 + 84 * k], [960 - 48 * k, 540 + 80 * k]]); x.set(".dark", { clipPath: w(0) }, { at: 0 }); x.tween(".dark", { clipPath: [w(0.4), w(24)] }, { at: 0.84, for: 0.56, ease: "in" }); x.tween(x.next, { scale: [0.8, 1] }, { at: 0.84, for: 0.56, ease: "in" });
    },
  },
  /* the picture is cut in slanted strips that shoot out up and down: everything at once, a plan falls to pieces */
  strips: {
    time: 1.1, sound: [{ id: "slash1", at: 0.06, db: -4 }, { id: "slash1", at: 0.22, db: -6, rate: 1.12 }, { id: "slash1", at: 0.38, db: -6, rate: 0.9 }],
    copies: { n: 4, clip: (i) => { const a = [-200, 560, 1000, 1480, 2200]; return pts4([[a[i] + 110, 0], [a[i + 1] + 110, 0], [a[i + 1] - 110, 1080], [a[i] - 110, 1080]]); } },
    run(x) { [1, 3, 0, 2].forEach((i, n) => { const t = 0.06 + n * 0.15, k = i % 2 ? 1 : -1; x.tween(x.copy(i), { y: -k * 34, x: k * 7 }, { at: t, for: 0.12, ease: "out" }); x.tween(x.copy(i), { y: k * 1240, x: -k * 252 }, { at: t + 0.12, for: 0.42, ease: "in" }); }); },
  },
  /* Blot's tail paints the picture away: the narrator changes the subject. Soft, use it between stories */
  tail: {
    time: 1.7, sound: [{ id: "brush1", at: 0.05, db: 0 }, { id: "brush2", at: 0.42, db: -1 }, { id: "brush3", at: 0.95, db: -2 }],
    html: () => art([[[-420, 200], [900, 110], [2380, 180]], [[2380, 560], [1000, 500], [-420, 590]], [[-420, 930], [900, 870], [2380, 950]]].map((p, i) => { const r = rng(i + 5); return range(17, (j) => { const e = j === 0 || j === 16, dy = (j - 8) * 26 + (r() - 0.5) * 8, k = (r() - 0.5) * 520 - Math.abs(j - 8) * 16 * (i % 2 ? -1 : 1); return `<path class="s${i}" pathLength="1" d="${poly(sample(p.map((q) => [q[0] + k, q[1] + dy]), false), false)}" fill="none" stroke="${C.ink}" stroke-width="${f1(e ? 13 : 38 + r() * 10)}" stroke-linecap="round" stroke-dasharray="1 1.3"/>`; }); }).join("")),
    run(x) { [0, 1, 2].forEach((i) => { x.tween(`.s${i}`, { strokeDashoffset: [1.02, 0] }, { at: i * 0.24, for: 0.32, ease: "soft" }); x.tween(`.s${i}`, { strokeDashoffset: -1.15 }, { at: 0.86 + i * 0.22, for: 0.38, ease: "soft" }); }); x.over(x.prev); x.set(x.prev, { opacity: 0 }, { at: 0.83 }); },
  },
};

/* ========== 11. how things arrive ========== Most are 2 or 3 held drawings, not a glide. */
const held = (s, el, t, list, every = 1 / HELD) => list.forEach((k, i) => s.set(el, k, { at: t + i * every }));
const INK_MOVES = {
  slam: (s, el, t, o) => { const side = o.from || "right", k = side === "left" || side === "top" ? -1 : 1, ax = side === "top" || side === "bottom" ? "y" : "x", d = o.for ?? 0.2; s.tween(el, { [ax]: [k * 2000, 0], rot: [k * 5, 0] }, { at: t, for: d, ease: "in", step: 0 }); shake(s, el, t + d, { px: o.px ?? 16, n: 4 }); return { contact: t + d }; },
  pop: (s, el, t, o) => { const r = s.actor(el).base.rot; held(s, el, t, [{ scale: 0.35, rot: r + 14 }, { scale: 1.3, rot: r - 5 }, { scale: 0.93, rot: r + 2 }, { scale: 1, rot: r }]); return { contact: t + 0.08 }; },
  snap: (s, el, t, o) => { const k = o.from === "right" ? 1 : -1, r = s.actor(el).base.rot; held(s, el, t, [{ x: k * 170, skewX: k * -16, scaleX: 1.18 }, { x: k * -16, skewX: k * 4, scaleX: 0.98 }, { x: 0, skewX: 0, scaleX: 1 }]); return { contact: t + 0.08 }; },
  stepout: (s, el, t, o) => { held(s, el, t, [{ y: 190, scale: 0.8 }, { y: 70, scale: 0.92 }, { y: -26, scale: 1.05 }, { y: 0, scale: 1 }], 0.1); return { contact: t + 0.3 }; },
  thud: (s, el, t, o) => { const d = o.for ?? 0.26; s.tween(el, { y: [-(o.dist ?? 700), 0] }, { at: t, for: d, ease: "fall" }); held(s, el, t + d, [{ scaleY: 0.86, scaleX: 1.08 }, { scaleY: 1.04, scaleX: 0.98 }, { scaleY: 1, scaleX: 1 }]); return { contact: t + d }; },
  scrawl: (s, el, t, o) => { s.tween(el, { clipPath: ["polygon(-20% -20%,-20% -20%,-40% 120%,-20% 120%)", "polygon(-20% -20%,140% -20%,120% 120%,-20% 120%)"] }, { at: t, for: o.for ?? 0.5, ease: "linear", step: 10 }); return { contact: t }; },
  /* out */
  snatch: (s, el, t, o) => { const k = o.to === "right" ? 1 : -1; held(s, el, t, [{ x: -k * 40, skewX: k * 5 }]); s.tween(el, { x: k * 2200, skewX: k * -14 }, { at: t + 0.08, for: 0.22, ease: "in", step: 0 }); return { contact: t + 0.08, end: t + 0.3 }; },
  gulp: (s, el, t) => { held(s, el, t, [{ scale: 1.12 }, { scale: 0.6, rot: 12 }, { scale: 0.2, rot: 30 }]); return { contact: t, end: t + 0.25 }; },
};
/* strike(s, sel, at, { dx, dy, n, every, sound, db }): a thing on stage hits something n times: pulls back, hits, rebounds. The hit is on "at". */
function strike(s, sel, at, o = {}) { const { dx = 90, dy = 0, n = 1, every = 0.4, sound = SND.strike, db = 0 } = o, t0 = s.time(at); for (let i = 0; i < n; i++) { const t = t0 + i * every; s.set(sel, { x: dx, y: dy }, { at: t - 0.17 }); s.set(sel, { x: dx * 1.3, y: dy * 1.3 }, { at: t - 0.085 }); s.set(sel, { x: 0, y: 0 }, { at: t }); s.set(sel, { x: dx * 0.22, y: dy * 0.22 }, { at: t + 0.1 }); if (sound) s.sound(sound, t, { db: db + i * 0.7, pan: o.pan }); } }

const SND = { slam: "slam1", pop: "splat1", snap: "brush2", stepout: "slash1", thud: "punch1", scrawl: ["brush1", "brush2", "brush3"], snatch: "slash1", gulp: "brush3", strike: ["knock1", "knock2", "knock3"] };

world({
  air: "air-street", name: "Midnight comic",
  googleFonts: ["Walter Turncoat"],
  fonts: ["60px 'Walter Turncoat'"],
  step: 12,
  css: `
    #stage { background:${C.paper}; color:${C.ink}; font-family:'Walter Turncoat' }
    .say { position:absolute; display:flex; align-items:center; justify-content:center; text-align:center; text-transform:uppercase; line-height:1.04; -webkit-text-stroke:2.2px currentColor }
    #cap .nar { position:absolute; left:84px; bottom:40px; max-width:1330px; padding:17px 38px 15px 34px; font-size:46px; line-height:1.12; text-transform:uppercase; transform:rotate(-.7deg); color:${C.ink}; -webkit-text-stroke:1.5px ${C.ink} }
    #cap .nar::before, #cap .nar::after { content:""; position:absolute; z-index:-1; inset:0 }
    #cap .nar::before { inset:-7px -13px -14px -7px; background:${C.ink}; clip-path:polygon(0 5%,99% 0,100% 97%,.6% 100%) }
    #cap .nar::after { background:${C.box}; clip-path:polygon(0 3%,99.6% 0,99.2% 98%,.4% 100%) }
  `,
  ground: () => layer(0.5, plain(C.paper) + `<div style="position:absolute;left:-300px;top:-300px;width:2520px;height:1680px;background-image:${Kit.texture("paper", { fibre: "90,60,20", light: 16, dark: 9 })}"></div>`),
  over: () => `<svg width="0" height="0" style="position:absolute"><defs>${toneDefs()}</defs></svg><div class="fill" style="background-image:${Kit.texture("grain", { size: 420, light: 13, dark: 10 })}"></div>`,
  caption: (words) => `<p class="nar">${words}</p>`, captionLetters: 66,
  enter: "slam", leave: "snatch", transition: "slash",
  moves: INK_MOVES, transitions: TRANS, sounds: SND,
});
