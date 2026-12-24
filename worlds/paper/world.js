/* Paper desk: a stage made of cut and torn colored paper.
   Light comes from the top left, always. Every shape goes through cut(), so it gets a pale lip, fibres and its shadows.
   Pick a mood in film.json: "mood": "day" | "night" | "kraft". Colors come from C, by what they mean. */

const MOODS = {
  /* ground: the farthest sheet. far, mid, near: layers toward the lens. deep: the darkest sheet, for frames and holes.
     ink: written on paper. chalk: written on dark sheets. hot: the one thing to look at. gold: light, warmth. calm: solved. cloud: what drifts in the sky. */
  day:   { ground: "#CFE8E4", far: "#9DCFCC", mid: "#5CA7A3", near: "#2C7A78", deep: "#164650", desk: "#C89B62", ink: "#12343B", chalk: "#FFF6E2", paper: "#FFFBF0", cloud: "#FFFBF0", hot: "#F0592F", gold: "#F8C44A", calm: "#8CC26E", lip: "#FFFFFF", shadow: "#0B2E38",
           skin: ["#F4C9A4", "#C6865A", "#85543A"], hair: ["#3A2A2A", "#B5522B", "#E8DCCB"], dog: "#F8C44A", dogDark: "#D98E2B", cloth: ["#F0592F", "#FFFBF0", "#164650", "#F8C44A"] },
  night: { ground: "#22325F", far: "#2E4378", mid: "#3D5690", near: "#1A2549", deep: "#0E1530", desk: "#0E1530", ink: "#141C3A", chalk: "#F4E9D2", paper: "#F1E7D3", cloud: "#4A65A3", hot: "#FF6636", gold: "#E8C88C", calm: "#7FB0B5", lip: "#DCE3F2", shadow: "#050919",
           skin: ["#E9BFA0", "#B97C5A", "#7B5142"], hair: ["#0E1530", "#7C4A3E", "#C9CFDF"], dog: "#E8C88C", dogDark: "#B98F58", cloth: ["#5B78B5", "#F1E7D3", "#0E1530", "#8FA6D2"] },
  kraft: { ground: "#D9B684", far: "#C49A62", mid: "#A2743F", near: "#5E3F27", deep: "#211B18", desk: "#8A6236", ink: "#211B18", chalk: "#F8EEDC", paper: "#F8EEDC", cloud: "#EED9B4", hot: "#B8361F", gold: "#EDBD5E", calm: "#75804C", lip: "#FFF4DD", shadow: "#2A1608",
           skin: ["#EDC39B", "#BD8055", "#784C33"], hair: ["#211B18", "#8C3B20", "#EFE4CF"], dog: "#F8EEDC", dogDark: "#CDB48D", cloth: ["#B8361F", "#F8EEDC", "#211B18", "#EDBD5E"] },
};
const MOOD = MOODS[Film.info.mood] ? Film.info.mood : "day";
const C = MOODS[MOOD];

/* ---------- small math ---------- */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/* blend("#fff", "#000", 0.2): one flat color between two */
const blend = (a, b, k) => { const p = hex(a), q = hex(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const shade = (c, k) => (k < 0 ? blend(c, C.shadow, -k) : blend(c, C.lip, k));   /* -0.2 darker, 0.2 paler */
const f1 = (n) => +n.toFixed(1);
/* put(x, y, inner, { rot, scale, flip }): places a drawing inside a drawing. Move the thing inside, never this group. */
const put = (x, y, inner, o = {}) => `<g transform="translate(${f1(x)} ${f1(y)})${o.rot ? ` rotate(${o.rot})` : ""}${o.scale || o.flip ? ` scale(${(o.scale || 1) * (o.flip ? -1 : 1)} ${o.scale || 1})` : ""}">${inner}</g>`;
/* joint(id, x, y, rest, inner): a part that turns around the point x, y of its drawing. rest is its angle when nothing happens. */
const joint = (id, x, y, rest, inner) => `<g ${id ? `id="${id}"` : ""} data-rot="${rest || 0}" style="transform-box:view-box;transform-origin:${f1(x)}px ${f1(y)}px">${inner}</g>`;
/* full(inner, id): a drawing as big as the stage, in stage pixels. It may paint outside. */
const full = (inner, id) => svg(1920, 1080, inner, { id, style: "position:absolute;left:0;top:0" });
/* art(x, y, w, h, inner, o): one drawing as a thing that moves by itself. The drawing's 0,0 is its top left corner. */
const art = (x, y, w, h, inner, o = {}) => piece(x, y, w, h, o, svg(w, h, inner));

/* ---------- the material ----------
   cut(path, color, { lift, turn, fib, lip, core, id }): any closed path as a piece of paper.
   lift: how far it is above the sheet below. 0 flat, 0.5 glued, 1 a loose sheet, 2.5 in the air.
   turn: the angle the piece will be turned by, so its shadow still falls down and right.
   core: a second path, drawn white under the piece: the torn edge. */
function cut(d, color, o = {}) {
  const { lift = 1, turn = 0, fib = 1, core } = o, a = (-turn * Math.PI) / 180, v = (x, y) => `translate(${f1(x * Math.cos(a) - y * Math.sin(a))} ${f1(x * Math.sin(a) + y * Math.cos(a))})`, base = core || d;
  /* the shadow: five faint copies, each further from the light. Fills only: soft strokes look the same and take three times as long to draw. */
  const sh = lift ? `<g fill="${C.shadow}">${(lift < 0.45 ? [[4, 0.1]] : [[17, 0.035], [13, 0.045], [9.5, 0.055], [6.5, 0.07]]).map(([k, a]) => `<path d="${base}" transform="${v(k * 0.52 * lift, k * lift)}" fill-opacity="${a}"/>`).join("")}<path d="${base}" transform="${v(2 + 1.2 * lift, 2.5 + 2.6 * lift)}" fill-opacity=".2"/></g>` : "";
  const edge = lift ? `<path d="${d}" transform="${v(1.3, 1.9)}" fill="${blend(color, C.shadow, 0.34)}"/>${core ? "" : `<path d="${d}" transform="${v(-1.3, -1.7)}" fill="${o.lip || blend(color, C.lip, 0.62)}"/>`}` : "";
  return `<g${o.id ? ` id="${o.id}"` : ""}>${sh}${core ? `<path d="${core}" fill="${o.lip || blend(C.lip, color, 0.06)}"/>` : edge}<path d="${d}" fill="${color}"/>${fib ? fibres(d, color, o.seed) : ""}</g>`;
}
/* the fibres of one piece: short curled hairs that lie inside its path and travel with it. Two paths, so they cost almost nothing. */
const pen = document.createElement("canvas").getContext("2d");
function fibres(d, color, seed = 1) {
  const q = d.match(/-?\d+\.?\d*/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i + 1 < q.length; i += 2) { a = Math.min(a, q[i]); c = Math.max(c, q[i]); b = Math.min(b, q[i + 1]); e = Math.max(e, q[i + 1]); }
  a = Math.max(a, -260); b = Math.max(b, -1100); c = Math.min(c, 2200); e = Math.min(e, 1250); const w = c - a, h = e - b, n = Math.min(230, Math.round((w * h) / 7500)); if (n < 2) return "";
  const r = rng(seed * 13 + d.length), P = new Path2D(d), out = ["", ""], dark = hex(color)[1] < 110; for (let i = 0; i < n; i++) { const x = a + r() * w, y = b + r() * h, g = r() * 6.3, l = 9 + r() * 12, u = x + Math.cos(g + 0.6) * l * 1.7, v = y + Math.sin(g + 0.6) * l * 1.7, k = r() > 0.5 ? 1 : 0; if (pen.isPointInPath(P, x, y) && pen.isPointInPath(P, u, v)) out[k] += `M${f1(x)} ${f1(y)}Q${f1(x + Math.cos(g) * l)} ${f1(y + Math.sin(g) * l)} ${f1(u)} ${f1(v)}`; }
  return (out[0] ? `<path d="${out[0]}" fill="none" stroke="${C.lip}" stroke-width="1.5" stroke-opacity="${dark ? 0.17 : 0.36}"/>` : "") + (out[1] ? `<path d="${out[1]}" fill="none" stroke="${C.shadow}" stroke-width="1.3" stroke-opacity="${dark ? 0.2 : 0.11}"/>` : "");
}
/* edgePath(w, h, torn, seed, grow): a hand cut rectangle, torn on the named sides (t r b l) */
function edgePath(w, h, torn = "", seed = 1, grow = 0) {
  const r = rng(seed), g = rng(seed + 77), pts = [];
  const side = (key, len, at) => { const rag = torn.includes(key), step = rag ? 11 : 110; let drift = 0, wob = 0; for (let d = 0; d < len; d += step) { drift = drift * 0.78 + (r() - 0.5) * 9; wob = wob * 0.6 + (g() - 0.4) * 5; const j = rag ? drift + (r() - 0.5) * 4 + (grow ? grow + wob : 0) : (r() - 0.5) * 2.4; pts.push(at(d, j)); } };
  side("t", w, (d, j) => [d, -j]); side("r", h, (d, j) => [w + j, d]); side("b", w, (d, j) => [w - d, h + j]); side("l", h, (d, j) => [-j, h - d]);
  return `M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`;
}
/* sheet(w, h, color, { torn: "tb", seed, lift, turn, id }): a sheet as SVG. 0,0 is its top left corner. */
const sheet = (w, h, color = C.paper, o = {}) => cut(edgePath(w, h, o.torn, o.seed), color, { ...o, core: o.torn ? edgePath(w, h, o.torn, o.seed, o.core || 8) : null });
/* ridge(points, color, o): a torn hill or horizon. points are its top line from left to right, it is closed far below. */
function ridge(points, color, o = {}) {
  const r = rng(o.seed || 4), g = rng((o.seed || 4) + 50), top = [], lip = []; let d = 0, e = 0;
  for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]], p = points[i - 2] || a, q = points[i + 1] || b, n = Math.ceil((b[0] - a[0]) / 13); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, y = 0.5 * (2 * a[1] + (b[1] - p[1]) * t + (2 * p[1] - 5 * a[1] + 4 * b[1] - q[1]) * t2 + (3 * a[1] - p[1] - 3 * b[1] + q[1]) * t3); d = d * 0.75 + (r() - 0.5) * 9; e = e * 0.6 + (g() - 0.35) * 6; const x = a[0] + (b[0] - a[0]) * t; top.push([x, y + d]); lip.push([x, y + d - (o.core || 9) - e]); } }
  const L = points[0][0], R = points[points.length - 1][0], end = (l) => `M${l.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}L${R} ${o.bottom || 1400}L${L} ${o.bottom || 1400}Z`;
  return cut(end(top), color, { lift: 0.9, ...o, core: end(lip) });
}
/* limb([[x, y, r], ...]): the path of an arm, a leg, a finger, a tail: a strip that follows the points, r is half its width there */
function limb(p) {
  const n = p.length, dir = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), L = [], R = [];
  p.forEach(([x, y, r], i) => { const [u, v] = dir[i]; L.push([x + v * r, y - u * r]); R.unshift([x - v * r, y + u * r]); });
  const [e, [eu, ev]] = [p[n - 1], dir[n - 1]], [s, [su, sv]] = [p[0], dir[0]], cap = (q, u, v, k) => [q[0] + u * q[2] * k, q[1] + v * q[2] * k];
  return Kit.smooth([...L, cap(e, eu, ev, 0.95), ...R, cap(s, -su, -sv, 0.95)]);
}
/* poly([[x, y], ...]): straight scissor cuts */
const poly = (p) => `M${p.map((q) => `${f1(q[0])} ${f1(q[1])}`).join("L")}Z`;
const disc = (r, seed = 1, x = 0, y = 0) => Kit.blob(r, r, { bumps: 14, amp: 0.018, seed, x, y });
/* mark(points, { color, width, id }): a pencil or ink line on paper */
const mark = (pts, o = {}) => `<path ${o.id ? `id="${o.id}"` : ""} d="${Kit.line(pts, { amp: o.amp ?? 2, seed: o.seed || 2 })}" fill="none" stroke="${o.color || C.ink}" stroke-width="${o.width || 6}" stroke-linecap="round" stroke-linejoin="round"${o.style ? ` style="${o.style}"` : ""}/>`;
/* tape(x, y, w, rot, color): see-through tape with saw-tooth ends. x, y is its middle. */
const tape = (x, y, w = 130, rot = -5, color = C.gold) => { const h = 40, z = Array.from({ length: 5 }, (_, i) => i), p = [...z.map((i) => [-w / 2 + (i % 2 ? 7 : 0), -h / 2 + i * (h / 4)]).reverse(), ...z.map((i) => [w / 2 - (i % 2 ? 7 : 0), -h / 2 + i * (h / 4)])]; return put(x, y, `<path d="${poly(p)}" fill="${C.shadow}" opacity=".13" transform="translate(2 4)"/><path d="${poly(p)}" fill="${color}" opacity=".72"/><path d="M${-w / 2 + 8} ${-h / 2 + 3}H${w / 2 - 8}" stroke="${C.lip}" stroke-width="3" opacity=".45"/>`, { rot }); };
/* pin(x, y, r, color): a brass paper fastener, the joint of a paper puppet */
const pin = (x, y, r = 9, color = C.gold) => `<circle cx="${f1(x + 1.5)}" cy="${f1(y + 2.5)}" r="${r}" fill="${C.shadow}" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${shade(color, -0.12)}"/><circle cx="${f1(x - r * 0.18)}" cy="${f1(y - r * 0.22)}" r="${f1(r * 0.66)}" fill="${shade(color, 0.35)}"/>`;
/* tab(x, y, "9:00", color, { rot, size, id }): a folded paper tab with a word on it. x, y is its left top corner. */
const tab = (x, y, words, color = C.gold, o = {}) => { const s = o.size || 50, w = o.w || words.length * s * 0.5 + 56, h = s * 1.42; return put(x, y, `<g ${o.id ? `id="${o.id}"` : ""}>${cut(poly([[0, 2], [w, 0], [w - 1, h], [1, h - 2]]), color, { lift: 0.7 })}${cut(poly([[w - 26, 0], [w, 0], [w - 1, 25]]), shade(color, -0.22), { lift: 0.3 })}<text x="${w / 2 - 2}" y="${h * 0.73}" text-anchor="middle" font-family="Londrina Solid" font-size="${s}" fill="${o.ink || C.ink}">${words}</text></g>`, { rot: o.rot || 0 }); };
/* letters(x, y, "TWICE", { size, colors, ink, seed, cls }): each letter cut out of its own scrap, so they can fall one by one (class "ch") */
const letters = (x, y, words, o = {}) => { const { size = 150, colors = [C.paper], ink = C.ink, seed = 5, gap = 0.05, cls = "ch" } = o, r = rng(seed), wide = { I: 0.42, M: 0.86, W: 0.92, "1": 0.46, " ": 0.4, ":": 0.36, i: 0.4, l: 0.4 }; let a = 0; return put(x, y, [...words].map((c) => { const w = size * (wide[c] || 0.62), q = a; a += w + size * gap; if (c === " ") return ""; const col = Kit.pick(colors, r), j = () => (r() - 0.5) * size * 0.08; return put(q + w / 2, 0, `<g class="${cls}">${cut(poly([[-w / 2 + j(), -size * 0.52 + j()], [w / 2 + j(), -size * 0.52 + j()], [w / 2 + j(), size * 0.5 + j()], [-w / 2 + j(), size * 0.5 + j()]]), col, { lift: 0.7, turn: 0 })}<text y="${size * 0.33}" text-anchor="middle" font-family="Londrina Solid" font-size="${size * 0.96}" fill="${ink}">${c}</text></g>`, { rot: f1((r() - 0.5) * 9) }); }).join("")); };
/* stamped(words, { size, color, id }): rubber stamp ink, worn, around 0,0. Bring it in with move "stamp". */
const stamped = (words, o = {}) => { const s = o.size || 90, w = words.length * s * 0.47 + s * 0.7, h = s * 1.32; return `<g ${o.id ? `id="${o.id}"` : ""} style="mask-image:${Kit.texture("worn", { holes: 700, big: 6 })};mask-size:420px" opacity=".92"><path d="${edgePath(w, h, "", 3)}" transform="translate(${-w / 2} ${-h / 2})" fill="none" stroke="${o.color || C.hot}" stroke-width="${s * 0.09}"/><text y="${s * 0.35}" text-anchor="middle" font-family="Londrina Solid" font-size="${s}" fill="${o.color || C.hot}">${words}</text></g>`; };

/* ---------- things ---------- */
const TOOTH = "M-34 -34C-26 -48 -10 -44 0 -37C10 -44 26 -48 34 -34C42 -18 34 0 29 14C25 30 23 46 14 47C5 48 8 22 0 22C-8 22 -5 48 -14 47C-23 46 -25 30 -29 14C-34 0 -42 -18 -34 -34Z";
/* envelope(w, { side: "back" | "front", seal, color, id }): around its middle. The back has a flap and a seal, the front a stamp and an address. */
function envelope(w = 300, o = {}) {
  const h = w * 0.64, c = o.color || C.paper, s = o.seed || 3, k = w / 300, X = w / 2, Y = h / 2, seal = o.seal || C.hot, turn = o.turn || 0, lift = o.lift ?? 1;
  const body = cut(edgePath(w, h, "", s), c, { lift, turn }), inner = o.side === "front"
    ? put(w * 0.84, h * 0.24, cut(edgePath(46 * k, 54 * k, "", s + 2), seal, { lift: 0.25 }), {}).replace("<g transform", `<g opacity="1" transform`).replace(`translate(${f1(w * 0.84)} ${f1(h * 0.24)})`, `translate(${f1(w * 0.84 - 23 * k)} ${f1(h * 0.24 - 27 * k)})`) + `<path d="${TOOTH}" transform="translate(${f1(w * 0.84)} ${f1(h * 0.24)}) scale(${0.36 * k})" fill="${C.paper}"/>` + [0, 1, 2].map((i) => mark([[w * 0.2, h * (0.5 + i * 0.14)], [w * (0.62 - i * 0.09), h * (0.5 + i * 0.14)]], { width: 6 * k, color: blend(c, C.ink, 0.62), seed: s + i })).join("")
    : cut(poly([[3 * k, h - 3 * k], [X, h * 0.47], [w - 3 * k, h - 3 * k]]), shade(c, -0.05), { lift: 0.22 }) + cut(poly([[2 * k, 2 * k], [w - 2 * k, 2 * k], [X + 12 * k, h * 0.6], [X - 12 * k, h * 0.6]]), c, { lift: 0.4 }) + put(X, h * 0.57, cut(disc(33 * k, s + 4), seal, { lift: 0.3 }) + `<path d="${TOOTH}" transform="scale(${0.44 * k})" fill="${C.paper}"/>`);
  return `<g ${o.id ? `id="${o.id}"` : ""} ${o.cls ? `class="${o.cls}"` : ""}><g transform="translate(${-X} ${-Y})">${body}${inner}</g></g>`;
}
/* house(w, h, color, { roof, door, lit, chimney, seed }): 0,0 is the middle of its foot. Give each one another width and height. */
function house(w, h, color, o = {}) {
  const r = rng(o.seed || 2), rh = o.roofH || w * 0.42, roof = o.roof || shade(color, -0.35), X = w / 2, win = (x, y, s, on) => put(x, y, cut(edgePath(s, s * 1.25, "", 3), on ? C.gold : shade(color, -0.45), { lift: 0.18 }) + `<path d="M${s / 2} 0V${s * 1.25}M0 ${s * 0.6}H${s}" stroke="${shade(color, 0.3)}" stroke-width="${f1(s * 0.1)}"/>`), s = w * 0.17, dw = w * 0.24, dh = h * 0.42, lamp = (p) => { const by = r() > p; return o.lit ?? by; }; /* lit: true all windows, false none, left out a mix */
  return (o.chimney === false ? "" : put(X * 0.36, -h - rh * 0.98, cut(edgePath(w * 0.13, rh * 0.8, "", 4), shade(roof, -0.12), { lift: 0.5 }))) + put(-X, -h, cut(edgePath(w, h + 30, "", o.seed || 2), color, { lift: 0.8 })) + win(-X + w * 0.13, -h * 0.8, s, lamp(0.25)) + win(X - w * 0.13 - s, -h * 0.8, s, lamp(0.35))
    + put(-dw / 2 + (o.doorX || 0) * w, -dh, cut(edgePath(dw, dh + 26, "", 6), o.door || C.hot, { lift: 0.3 }) + `<path d="M${dw * 0.26} ${dh * 0.42}H${dw * 0.74}" stroke="${C.deep}" stroke-width="${f1(dw * 0.09)}"/>`) + cut(poly([[-X - w * 0.09, -h + 4], [(o.lean || 0) * w, -h - rh], [X + w * 0.09, -h + 2]]), roof, { lift: 0.8 });
}
/* tree(h, color, { folds }): a folded paper fir. 0,0 is its foot. */
const tree = (h, color, o = {}) => { const n = o.folds || 3, w = h * 0.46; return cut(poly([[-h * 0.03, 10], [-h * 0.03, -h * 0.3], [h * 0.03, -h * 0.3], [h * 0.03, 10]]), shade(color, -0.4), { lift: 0.4 }) + range(n, (i) => { const k = 1 - i * (0.62 / n), y = -h * (0.14 + i * (0.62 / n)), t = y - h * 0.38 * k; return cut(poly([[-w * k * 0.62, y], [0, t], [w * k * 0.62, y]]), color, { lift: 0.6 }) + `<path d="${poly([[0, t], [w * k * 0.62, y], [w * k * 0.06, y - 6]])}" fill="${C.shadow}" opacity=".16"/>`; }); };
/* cloud(w, color): 0,0 is its middle */
const cloud = (w, color = C.cloud, seed = 1) => cut(Kit.smooth([[-0.5, 0.12], [-0.42, -0.08], [-0.24, -0.1], [-0.12, -0.26], [0.1, -0.24], [0.2, -0.08], [0.4, -0.1], [0.5, 0.1], [0.3, 0.17], [-0.3, 0.18]].map(([x, y], i) => [x * w, y * w * (1 + 0.1 * Math.sin(i * seed))])), color, { lift: 1.3 });
/* stack(n, w, { seed }): letters in a pile. 0,0 is the middle of its foot. */
const stack = (n, w = 240, o = {}) => { const r = rng(o.seed || 6); return range(n, (i) => put((r() - 0.5) * 26, -i * 13, cut(poly([[-w / 2, 0], [-w / 2 + 40, -34], [w / 2 + 30, -34], [w / 2, 0], [w / 2, 9], [-w / 2, 9]]), i % 4 === 3 ? shade(C.paper, -0.16) : shade(C.paper, -r() * 0.09), { lift: 0.35 }), { rot: f1((r() - 0.5) * 5) })); };

/* ---------- a hand, big enough to fill the frame ----------
   hand({ id, skin, sleeve, stripes, hold }): the arm comes from above, the wrist is at 0,0, the fingers point down.
   hold: a drawing that the fingers pinch, 0,0 is its middle. It gets the id "<id>-hold". Turn the whole thing with put(). Parts: -thumb, -f1 to -f4. */
function hand(o = {}) {
  const id = o.id || Kit.uid("hand"), sk = C.skin[o.skin || 0], dk = shade(sk, -0.16), t = o.turn || 0, sl = o.sleeve || C.hot, stripe = o.stripes || shade(sl, 0.55), up = o.long || 900;
  const fing = [[-50, 62, 146, 25, 5], [-14, 74, 172, 27, 2], [25, 70, 164, 26, -3], [60, 54, 132, 22, -9]].map(([x, y, l, r, a], i) => joint(`${id}-f${i + 1}`, x, y, 0, put(x, y, cut(limb([[0, -10, r], [0, l * 0.45, r * 1.03], [2, l, r * 0.84]]), i % 2 ? sk : shade(sk, -0.05), { lift: 0.4, turn: t + a }) + `<path d="${Kit.blob(r * 0.5, r * 0.62, { x: 2, y: l * 0.98, seed: 3 })}" fill="${shade(sk, 0.45)}"/>`, { rot: a }))).join("");
  const palm = cut(Kit.smooth([[-64, -20], [-78, 40], [-70, 104], [-20, 122], [40, 118], [82, 92], [80, 30], [58, -24], [0, -34]]), sk, { lift: 0.5, turn: t });
  const thumb = joint(`${id}-thumb`, -62, 40, 0, cut(limb([[-56, 26, 30], [-66, 96, 29], [-34, 158, 25], [-8, 196, 21]]), dk, { lift: 0.7, turn: t }) + `<path d="${Kit.blob(12, 15, { x: -14, y: 184, seed: 4 })}" fill="${shade(sk, 0.4)}"/>`);
  const wrist = cut(poly([[-52, -90], [54, -90], [60, 20], [-60, 20]]), dk, { lift: 0.4, turn: t }), arm = cut(poly([[-96, -up], [96, -up], [80, -66], [-80, -62]]), sl, { lift: 1.4, turn: t }) + range(Math.floor(up / 92), (i) => `<path d="${poly([[-82 - i * 1.6, -150 - i * 92], [82 + i * 1.6, -156 - i * 92], [83 + i * 1.6, -190 - i * 92], [-83 - i * 1.6, -184 - i * 92]])}" fill="${stripe}"/>`) + cut(edgePath(184, 52, "", 5).replace(/M/, "M"), stripe, { lift: 0.5, turn: t }).replace("<g>", `<g transform="translate(-92 -104)">`);
  return `<g id="${id}">${wrist}${fing}${palm}${o.hold ? `<g transform="translate(0 ${o.holdY || 262})"><g id="${id}-hold">${o.hold}</g></g>` : ""}${thumb}${arm}</g>`;
}

/* ---------- people: paper puppets with joints ----------
   person({ id, skin, hair: "short" | "bun" | "bob" | "curly" | "bald", hairColor, coat, legs, shoes, face, look, armL, armR, legL, legR, holdL, holdR, scarf, apron })
   0,0 is between the feet, the figure is about 560 high. L and R are the sides of the picture.
   armL: [shoulder, elbow] in degrees. Left arm out and up is plus, right arm out and up is minus. 0 hangs down.
   face: glad, calm, puzzled, worried, amazed, proud. look: -1 left to 1 right.
   Joints: -armL -foreL -armR -foreR -legL -legR -head -eyes -browL -browR. holdL and holdR are drawings held by the hands. */
function person(o = {}) {
  const id = o.id, sk = C.skin[o.skin || 0], coat = o.coat || C.near, leg = o.legs || C.deep, shoe = o.shoes || C.hot, hc = o.hairColor || C.hair[0], lk = (o.look ?? 0.3) * 15, [aL, eL] = o.armL || [8, 4], [aR, eR] = o.armR || [-8, -4];
  const arm = (S, x, a, e, hold) => { const y = -372, m = S === "L" ? -1 : 1; return joint(`${id}-arm${S}`, x, y, a, cut(limb([[x, y - 4, 28], [x + m * 3, y + 60, 27], [x + m * 4, y + 112, 24]]), shade(coat, 0.08), { lift: 0.5, turn: a }) + joint(`${id}-fore${S}`, x + m * 4, y + 108, e, (hold ? put(x + m * 5, y + 226, hold) : "") + cut(Kit.smooth([[x - 17, y + 190], [x - 22, y + 214], [x - 12, y + 238], [x + 12, y + 238], [x + 23, y + 214], [x + 18, y + 190]]), sk, { lift: 0.4, turn: a + e }) + cut(limb([[x - m * 12 * 0.2, y + 206, 11], [x - m * 24, y + 224, 9]]), shade(sk, -0.08), { lift: 0.25, turn: a + e }) + cut(limb([[x + m * 4, y + 104, 24], [x + m * 3, y + 150, 22], [x + m * 2, y + 194, 20]]), shade(coat, 0.08), { lift: 0.5, turn: a + e }) + `<path d="M${x - 20} ${y + 188}L${x + 24} ${y + 188}" stroke="${shade(coat, 0.5)}" stroke-width="9"/>`) + pin(x + m * 4, y + 108, 7) + pin(x, y + 4, 8)); };
  const legs = [["L", -30, o.legL || 0], ["R", 30, o.legR || 0]].map(([S, x, a]) => joint(`${id}-leg${S}`, x, -190, a, cut(limb([[x, -196, 29], [x, -100, 25], [x, -20, 22]]), leg, { lift: 0.4, turn: a }) + cut(Kit.smooth([[x - 26, -26], [x + 22, -28], [x + 48, -8], [x + 48, 6], [x - 28, 6]]), shoe, { lift: 0.5, turn: a }))).join("");
  const body = cut(Kit.smooth([[-64, -392], [-26, -410], [26, -410], [64, -392], [78, -300], [88, -196], [92, -166], [0, -156], [-92, -166], [-88, -196], [-78, -300]]), coat, { lift: 0.8 }) + `<path d="M4 -404L8 -162" stroke="${shade(coat, -0.4)}" stroke-width="4" opacity=".7"/>` + [0, 1, 2].map((i) => `<circle cx="22" cy="${-352 + i * 58}" r="7" fill="${shade(coat, 0.7)}"/>`).join("") + (o.apron ? cut(poly([[-52, -340], [52, -340], [70, -176], [-70, -176]]), o.apron, { lift: 0.4 }) : "");
  const F = { glad: [0, 0, "M-17 24Q0 44 19 22"], calm: [2, -2, "M-13 28Q0 35 14 27"], puzzled: [-13, 10, "M-10 33Q4 25 16 31"], worried: [-14, 14, "M-13 36Q0 23 14 36"], amazed: [6, -6, ""], proud: [5, -5, "M-22 20Q0 48 24 18"] }[o.face || "calm"], up = o.face === "amazed" ? -10 : 0, brow = shade(hc, hc === C.hair[2] ? -0.35 : 0);
  const B = -466, hairBack = { bob: cut(Kit.smooth([[-70, B - 22], [-54, B - 74], [0, B - 92], [54, B - 74], [72, B - 20], [78, B + 58], [40, B + 66], [-42, B + 66], [-78, B + 58]]), hc, { lift: 0.5 }), bun: cut(disc(34, 5, -6, B - 92), hc, { lift: 0.5 }), curly: range(9, (i) => { const g = Math.PI * (0.92 + (i / 8) * 1.16); return cut(disc(27, i + 2, Math.cos(g) * 64, B - 16 + Math.sin(g) * 60), i % 2 ? hc : shade(hc, 0.1), { lift: 0.35 }); }) }[o.hair] || "";
  const top = { short: [[-62, B - 4], [-66, B - 44], [-38, B - 82], [16, B - 88], [58, B - 58], [64, B - 12], [44, B - 34], [2, B - 46], [-34, B - 36]], bun: [[-61, B + 2], [-64, B - 42], [-34, B - 74], [16, B - 76], [56, B - 48], [62, B], [40, B - 36], [-4, B - 48], [-40, B - 34]], bob: [[-64, B + 20], [-66, B - 40], [-36, B - 78], [18, B - 80], [60, B - 48], [66, B + 18], [44, B - 26], [20, B - 38], [-20, B - 22], [-46, B - 14]], curly: [[-58, B - 20], [-50, B - 62], [0, B - 78], [50, B - 62], [58, B - 20], [22, B - 44], [-22, B - 42]] }[o.hair ?? "short"];
  const head = joint(`${id}-head`, 0, -404, o.tilt || 0, hairBack + cut(limb([[0, -440, 21], [0, -398, 23]]), shade(sk, -0.16), { lift: 0.3 }) + cut(disc(16, 3, -58 - lk * 0.3, B + 8), shade(sk, -0.1), { lift: 0.3 }) + cut(disc(16, 3, 58 - lk * 0.3, B + 8), shade(sk, -0.1), { lift: 0.3 }) + cut(Kit.smooth([[-58, B - 22], [-34, B - 62], [0, B - 70], [34, B - 62], [58, B - 22], [55, B + 24], [30, B + 58], [0, B + 66], [-30, B + 58], [-55, B + 24]]), sk, { lift: 0.6 })
    + (top ? cut(Kit.smooth(top), hc, { lift: 0.45 }) : "") + put(lk, B, `<g id="${id}-eyes"><ellipse cx="-23" cy="0" rx="6.500" ry="${up ? 10 : 8}" fill="${C.ink}"/><ellipse cx="25" cy="0" rx="6.500" ry="${up ? 10 : 8}" fill="${C.ink}"/></g><circle cx="-37" cy="24" r="12" fill="${C.hot}" opacity=".22"/><circle cx="39" cy="24" r="12" fill="${C.hot}" opacity=".22"/>` + put(-24, -25 + up, joint(`${id}-browL`, 0, 0, F[0], `<path d="M-14 1Q0 -7 14 0" stroke="${brow}" stroke-width="7" fill="none"/>`)) + put(26, -25 + up, joint(`${id}-browR`, 0, 0, F[1], `<path d="M-14 0Q0 -7 14 1" stroke="${brow}" stroke-width="7" fill="none"/>`)) + cut(poly([[0, -2], [lk > 0 ? 15 : -15, 17], [0, 19]]), shade(sk, -0.2), { lift: 0.12 }) + `<g transform="translate(${f1(lk * 0.15)} 6)"><g id="${id}-mouth">${F[2] ? `<path d="${F[2]}" stroke="${shade(C.ink, 0)}" stroke-width="6" stroke-linecap="round" fill="none"/>` : `<ellipse cx="2" cy="32" rx="9" ry="12" fill="${C.ink}"/>`}</g></g>`) + (o.hat || ""));
  const scarf = o.scarf ? cut(Kit.smooth([[-46, -412], [0, -400], [46, -414], [52, -388], [0, -372], [-52, -386]]), o.scarf, { lift: 0.5 }) + cut(poly([[-34, -388], [-8, -382], [-14, -296], [-46, -302]]), shade(o.scarf, -0.08), { lift: 0.5 }) : "";
  const A = arm("L", -66, aL, eL, o.holdL), Z = arm("R", 66, aR, eR, o.holdR);
  return `<g id="${id}">${legs}${o.back === "R" ? Z : ""}${o.back === "L" ? A : ""}${body}${head}${scarf}${o.back === "L" ? "" : A}${o.back === "R" ? "" : Z}</g>`;
}
/* walk(s, "tom", { from: -400, at: 0, for: 2, steps: 6 }): a paper puppet walks to its place. Every foot has a sound. */
function walk(s, id, o = {}) {
  const at = s.time(o.at ?? 0), len = o.for ?? 2, n = o.steps || Math.round(len / 0.34), d = len / n, a = o.swing || 24;
  s.tween(`#${id}`, { x: o.to !== undefined ? [o.from ?? 0, o.to] : [o.from ?? -600, 0] }, { at, for: len, ease: "linear" });
  for (let i = 0; i < n; i++) { const g = i % 2 ? 1 : -1, last = i === n - 1, L = s.actor(s.$(`#${id}-legL`)).base.rot, R = s.actor(s.$(`#${id}-legR`)).base.rot; s.tween(`#${id}-legL`, { rot: last ? L : g * a }, { at: at + i * d, for: d, ease: "soft" }); s.tween(`#${id}-legR`, { rot: last ? R : -g * a }, { at: at + i * d, for: d, ease: "soft" }); s.tween(`#${id}`, { y: -12 }, { at: at + i * d, for: d / 2, ease: "out" }); s.tween(`#${id}`, { y: 0 }, { at: at + (i + 0.5) * d, for: d / 2, ease: "fall" }); s.sound(["step1", "step2", "step3"], at + (i + 1) * d, { db: -7, pan: 0 }); }
  return s;
}
/* alive(s, "tom"): breath, a small look around and two blinks, so a standing person is never frozen. Call it once per person. */
function alive(s, id, o = {}) {
  const p = o.period || 4.6; s.sway(`#${id}`, { rot: 0.5, scaleY: 0.004, period: p }); s.sway(`#${id}-head`, { rot: 1.6, period: p * 1.37 });
  for (let t = 1.3 + (id.length % 3) * 0.5; t < s.dur - 0.3; t += 3.1 + (id.length % 2) * 0.7) { s.tween(`#${id}-eyes`, { scaleY: 0.1 }, { at: t, for: 0 }); s.tween(`#${id}-eyes`, { scaleY: 1 }, { at: t + 0.17, for: 0 }); }
  return s;
}

/* ---------- the narrator: Dogear, a folded paper dog ----------
   dogear({ id, look, hat, mouth, hold }): sits, about 330 high, 0,0 is the middle of its foot. Joints: -head -earL -earR -tail -pawR -eyes.
   In play: dogTalk(s, "dog"). The ears flap with the loudness of the voice. */
function dogear(o = {}) {
  const id = o.id || "dog", c = C.dog, d = C.dogDark, m = blend(c, d, 0.4), k = C.ink, fold = (p, col, lift = 0.35) => cut(poly(p), col, { lift });
  return `<g id="${id}">${joint(`${id}-tail`, -70, -24, 0, fold([[-64, -14], [-84, -44], [-168, -112], [-122, -34]], d, 0.6))}${fold([[-92, 0], [-70, -120], [-22, -190], [40, -186], [70, -90], [84, 0]], c, 0.9)}${fold([[-92, 0], [-70, -120], [-22, -190], [-14, -70], [-30, 0]], m)}${fold([[-20, 0], [-14, -84], [10, -96], [18, 0]], shade(c, 0.12))}${joint(`${id}-pawR`, 48, -92, 0, fold([[32, 2], [36, -88], [60, -92], [70, 2]], shade(c, 0.12)))}<path d="M-14 -186L18 -120L46 -184Z" fill="${C.hot}"/><path d="M-14 -186L18 -120L18 -186Z" fill="${shade(C.hot, -0.18)}"/>`
    + joint(`${id}-head`, 10, -180, o.tilt || 0, fold([[-74, -306], [94, -306], [84, -214], [10, -150], [-64, -214]], c, 0.8) + `<path d="${poly([[10, -306], [94, -306], [84, -214], [10, -150]])}" fill="${C.shadow}" opacity=".07"/>` + fold([[-28, -206], [10, -228], [48, -206], [10, -150]], shade(c, 0.35), 0.3) + fold([[-10, -212], [30, -212], [10, -190]], k, 0.2)
      + `<g id="${id}-eyes"><ellipse cx="${-26 + (o.look || 0) * 7}" cy="-252" rx="8" ry="11" fill="${k}"/><ellipse cx="${46 + (o.look || 0) * 7}" cy="-252" rx="8" ry="11" fill="${k}"/></g>` + (o.hat || "")
      + joint(`${id}-earL`, -60, -304, 0, fold([[-78, -308], [-14, -310], [-70, -222], [-112, -226]], d, 0.7) + `<path d="${poly([[-78, -308], [-14, -310], [-70, -222]])}" fill="${C.lip}" opacity=".14"/>`) + joint(`${id}-earR`, 80, -304, 0, fold([[98, -308], [34, -310], [90, -222], [132, -226]], d, 0.7) + `<path d="${poly([[98, -308], [34, -310], [90, -222]])}" fill="${C.shadow}" opacity=".12"/>`)) + (o.hold || "") + "</g>";
}
/* toothbrush(len, color): 0,0 is the end of the handle, it points right. An example of a small thing made of three cuts. */
const toothbrush = (len = 520, color = C.hot) => cut(limb([[0, 0, 20], [len * 0.4, 6, 24], [len * 0.72, 0, 13], [len, 0, 19]]), color, { lift: 0.8 }) + range(7, (i) => cut(edgePath(13, 52, "", i + 2), i % 2 ? C.paper : shade(C.paper, -0.12), { lift: 0.3 }).replace("<g>", `<g transform="translate(${f1(len * 0.79 + i * 16)} -66)">`));
/* a hat folded from a letter, for dogear({ hat: paperHat() }) */
const paperHat = (id = "hat") => `<g id="${id}">${cut(poly([[-52, -300], [10, -392], [72, -300]]), C.paper, { lift: 0.6 })}<path d="${poly([[10, -392], [72, -300], [20, -302]])}" fill="${C.shadow}" opacity=".1"/>${cut(poly([[-70, -302], [90, -302], [82, -274], [-62, -274]]), shade(C.paper, -0.06), { lift: 0.4 })}<circle cx="10" cy="-334" r="15" fill="${C.hot}"/><path d="${TOOTH}" transform="translate(10 -334) scale(.2)" fill="${C.paper}"/></g>`;
function dogTalk(s, id = "dog", o = {}) {
  s.sway(`#${id}`, { scaleY: 0.012, period: 3.7 }); s.sway(`#${id}-tail`, { rot: o.wag ?? 7, period: o.wag > 10 ? 0.7 : 2.3 }); s.sway(`#${id}-head`, { rot: 2.2, period: 5.3 });
  s.talk(`#${id}-head`, { y: -9, rot: 2, scaleY: 0.02 }); s.talk(`#${id}-earL`, { y: 0, scaleY: 0, rot: 20 }); s.talk(`#${id}-earR`, { y: 0, scaleY: 0, rot: -20 });
  for (let t = 0.9; t < s.dur - 0.3; t += 2.7) { s.tween(`#${id}-eyes`, { scaleY: 0.1 }, { at: t, for: 0 }); s.tween(`#${id}-eyes`, { scaleY: 1 }, { at: t + 0.17, for: 0 }); }
  return s;
}

/* ---------- a sheet that rips in two inside a scene ----------
   ripped(x, y, w, h, before, { id, color, rot }): before is HTML on the sheet. Put what is under it first. Then ripOff(s, id, at). */
function ripLine(w, h, seed, slant = 0.06) { const r = rng(seed), line = [], a = [], b = []; let d = 0; for (let y = -20; y <= h + 20; y += 14) { d = d * 0.8 + (r() - 0.5) * 20; const x = w / 2 + d - (y - h / 2) * slant; line.push([x, y]); a.push([x + 6 + r() * 9, y]); b.push([x - 6 - r() * 9, y]); } const P = (l, e, g = 0) => `polygon(${[[e, -20 + g], ...l.map(([x, y]) => [x + g, y + g]), [e, h + 20 + g]].map((p) => `${f1(p[0])}px ${f1(p[1])}px`).join(",")})`; return { left: P(line, -60), leftLip: P(a, -60), right: P(line, w + 60), rightLip: P(b, w + 60) }; }
function ripped(x, y, w, h, before, o = {}) {
  const L = ripLine(w, h, o.seed || 12), page = svg(w, h, sheet(w, h, o.color || C.paper, { seed: o.seed || 3 })), half = (k, c, l) => piece(0, 0, w, h, { id: `${o.id}-${k}`, origin: k === "l" ? "20% 100%" : "80% 100%" }, `<div style="position:absolute;inset:0;background:${C.lip};clip-path:${l}"></div><div style="position:absolute;inset:0;clip-path:${c}">${page}${before}</div>`);
  return piece(x, y, w, h, { id: o.id, rot: o.rot }, half("l", L.left, L.leftLip) + half("r", L.right, L.rightLip));
}
function ripOff(s, id, at) { const t = s.time(at); s.sound(["rip1", "rip2", "rip3"], t); for (const [k, g] of [["l", -1], ["r", 1]]) { s.tween(`#${id}-${k}`, { x: g * 14, rot: g * 3 }, { at: t, for: 0.35, ease: "out" }); s.tween(`#${id}-${k}`, { x: g * 700, y: 900, rot: g * 24 }, { at: t + 0.35, for: 0.7, ease: "in" }); s.hide(`#${id}-${k}`, t + 1.06); } return s; }

/* ---------- places ---------- */
/* backdrop(color, seed): a sheet that fills the frame, with a second one glued over a part of it. For layer(0.1 to 0.4). */
const backdrop = (color = C.ground, seed = 1) => full(cut(poly([[-220, -220], [2140, -220], [2140, 1300], [-220, 1300]]), color, { lift: 0, seed }));

/* ---------- transitions ----------
   Pictures of both scenes are taken once, at the start of the transition. still("prev" | "next", n, css) is a holder for one. */
const still = (who, o = {}) => `<div class="still ${o.cls || ""}" ${o.id ? `id="${o.id}"` : ""} ${o.origin ? `data-origin="${o.origin}"` : ""}>${o.lip ? `<div class="fill" style="background:${o.back || C.lip};clip-path:${o.lip}"></div>` : ""}<div class="fill" data-still="${who}" style="${o.clip ? `clip-path:${o.clip}` : ""}"></div>${o.top || ""}</div>`;
function takeStills(x, hidePrev, hideNext) {
  if (hidePrev && x.prev) x.hide(x.prev, 0); if (hideNext) x.hide(x.next, 0);
  let done = false;
  x.tick(() => {
    if (done) return; done = true;
    for (const who of ["prev", "next"]) { /* the old scene as it ended, the new one as it looks when the transition is over */
      const holders = x.top.querySelectorAll(`[data-still="${who}"]`), root = x[who]; if (!holders.length || !root) continue;
      const a = Film.acts.find((q) => q.root === root), end = who === "prev" ? a.t0 + a.dur - 1e-3 : a.t0 + x.T; a.apply(end);
      for (const h of holders) { const k = root.cloneNode(true), p = root.querySelectorAll("canvas"), q = k.querySelectorAll("canvas"); k.removeAttribute("data-scene"); k.style.cssText = ""; p.forEach((c, i) => q[i].getContext("2d").drawImage(c, 0, 0)); h.append(k); }
      if (who === "next") a.apply(a.t0);
    }
  }, { step: 0 });
}
const ring = (pts, n) => { const seg = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])]; }), len = seg.reduce((a, s) => a + s[2], 0); return Array.from({ length: n }, (_, k) => { let d = (k / n) * len; for (const [p, q, l] of seg) { if (d <= l) return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l]; d -= l; } return pts[0]; }); };
const clipPoly = (p) => `polygon(${p.map((q) => `${f1(q[0])}px ${f1(q[1])}px`).join(",")})`;
const RECT = [[0, 0], [1920, 0], [1920, 1080], [0, 1080]];
const shadeDiv = (id, css = "") => `<div class="fill" id="${id}" style="background:${C.shadow};${css}"></div>`;
/* the blank back of a page that is folded in half: its upper half, with the crease at the bottom, a pale lip, and the shadow it throws */
const halfBack = (color = C.paper) => full([44, 28, 14].map((k) => `<rect x="${-k / 3}" y="0" width="1960" height="${540 + k}" fill="${C.shadow}" opacity=".07"/>`).join("") + `<rect x="-20" y="-20" width="1960" height="566" fill="${shade(color, 0.7)}"/><rect x="-20" y="-20" width="1960" height="559" fill="${color}"/>` + fibres("M0 0L1920 0L1920 530L0 530Z", color, 4) + `<path d="M480 0V539M1440 0V539" stroke="${C.shadow}" stroke-width="3" opacity=".09"/>`);
/* creased paper: light and dark facets, for the crumpled ball */
let creased; const creases = () => (creased ||= (() => { const c = document.createElement("canvas"); c.width = 960; c.height = 540; const x = c.getContext("2d"), r = rng(12), nx = 13, ny = 8, p = [], [sr, sg, sb] = hex(C.shadow); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) p.push([(i + (r() - 0.5) * 0.9) * (960 / nx), (j + (r() - 0.5) * 0.9) * (540 / ny)]); const tri = (a, b, d) => { const v = r(); x.fillStyle = v > 0.45 ? `rgba(255,255,255,${(0.35 + r() * 0.6).toFixed(2)})` : `rgba(${sr},${sg},${sb},${(0.1 + r() * 0.26).toFixed(2)})`; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...d); x.fill(); }; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; tri(p[k], p[k + 1], p[k + nx + 1]); tri(p[k + 1], p[k + nx + 2], p[k + nx + 1]); } return `url(${c.toDataURL("image/png")})`; })());
const RIP = ripLine(1920, 1080, 41, 0.09);
const HOLE = (() => { const r = rng(8), n = 44; return Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (i % n / n) * Math.PI * 2, q = 300 * (0.985 + (i % n ? r() : 0.5) * 0.03); return [960 + Math.cos(a) * q, 510 + Math.sin(a) * q]; }); })();

const TRANSITIONS = {
  /* a new story opens: a folded sheet lands and opens. The only one that can also start the film. */
  unfold: { time: 1.6, first: true, sound: [{ id: "place4", at: 0.36, db: -2 }, { id: "unfold", at: 0.75 }],
    html: () => still("next", { id: "uTop", clip: "inset(0 0 50% 0)" }) + `<div class="still" id="uBack">${halfBack(shade(C.paper, -0.05))}</div>` + still("next", { id: "uLow", clip: "inset(50% 0 0 0)", top: shadeDiv("uShade", "clip-path:inset(50% 0 0 0)") }),
    run(x) { takeStills(x, false, true); const half = 0.98;
      x.tween("#uTop", { y: [-700, 0] }, { for: 0.4, ease: "out" }); x.tween("#uBack", { y: [-700, 0] }, { for: 0.4, ease: "out" });
      x.tween("#uBack", { rx: [0, -90] }, { at: 0.5, for: half - 0.5, ease: "in" }); x.hide("#uBack", half);
      x.hide("#uLow", 0); x.show("#uLow", half); x.tween("#uLow", { rx: [90, 0] }, { at: half, for: 1.6 - half, ease: "out" }); x.tween("#uShade", { opacity: [0.4, 0] }, { at: half, for: 0.6, ease: "out" }); } },
  /* next: the page lifts at the right edge and turns to the left */
  turn: { time: 1.25, sound: { id: "turn1", at: 0.1 }, html: () => shadeDiv("tUnder") + still("prev", { id: "tPage", origin: "0% 50%", top: shadeDiv("tShade") + `<div class="fill" style="left:1920px;width:9px;background:${C.lip}"></div>${[60, 36, 16].map((k) => `<div class="fill" style="left:1929px;width:${k}px;background:${C.shadow};opacity:.08"></div>`).join("")}` }),
    run(x) { takeStills(x, true); x.tween("#tUnder", { opacity: [0.34, 0] }, { for: 1.15, ease: "in" }); x.tween("#tShade", { opacity: [0, 0.22] }, { for: 0.9 }); x.tween("#tPage", { ry: [0, -52], skewY: [0, -3] }, { for: 0.62, ease: "in" }); x.tween("#tPage", { ry: -112, skewY: 0 }, { at: 0.62, for: 0.63, ease: "out" }); } },
  /* something breaks: the page rips down the middle, both halves fall */
  tear: { time: 1.4, sound: [{ id: "rip2", at: 0.05 }, { id: "tear", at: 0.3 }], html: () => still("prev", { id: "ripL", origin: "20% 100%", clip: RIP.left, lip: RIP.leftLip }) + still("prev", { id: "ripR", origin: "80% 100%", clip: RIP.right, lip: RIP.rightLip }),
    run(x) { takeStills(x, true); for (const [q, g] of [["#ripL", -1], ["#ripR", 1]]) { x.tween(q, { x: g * 24, rot: g * 2.4 }, { for: 0.5, ease: "out" }); x.tween(q, { x: g * 1330, y: 460, rot: g * 19 }, { at: 0.5, for: 0.9, ease: "in" }); } } },
  /* meanwhile: a new sheet slides over the old one */
  slide: { time: 1.05, sound: { id: "slide", at: 0.35 }, html: () => shadeDiv("sDim") + `<div class="still" id="sPage"><div class="fill" style="left:-34px;background:${C.shadow};opacity:.2"></div><div class="fill" style="left:-14px;background:${C.shadow};opacity:.24"></div><div class="fill" style="left:-4px;background:${C.lip}"></div><div class="fill" data-still="next"></div></div>`,
    run(x) { takeStills(x, false, true); x.tween("#sDim", { opacity: [0, 0.2] }, { for: 0.8 }); x.tween("#sPage", { x: [2050, 0], y: [-90, 0], rot: [7, 0] }, { for: 1.05, ease: "out" }); } },
  /* a bad idea goes: the page is crumpled into a ball and thrown away */
  crumple: { time: 1.8, sound: [{ id: "crumple", at: 0.1 }, { id: "toss", at: 1.05 }], html: () => still("prev", { id: "ball", top: `<div class="fill" id="folds" style="background:${creases()} 0 0/100% 100%"></div>` }),
    run(x) { takeStills(x, true); const r = rng(77), n = 50, a = ring(RECT, n), m = a.map(([u, v]) => [960 + (u - 960) * (0.66 + r() * 0.26), 540 + (v - 540) * (0.7 + r() * 0.28)]), b = a.map((_, k) => { const g = -2.63 + (k / n) * Math.PI * 2, q = 450 + r() * 80; return [960 + Math.cos(g) * q, 540 + Math.sin(g) * q]; });
      x.tween("#ball", { clipPath: [clipPoly(a), clipPoly(m)] }, { for: 0.5 }); x.tween("#ball", { clipPath: clipPoly(b) }, { at: 0.5, for: 0.45 }); x.tween("#folds", { opacity: [0, 0.75] }, { for: 0.5 }); x.tween("#folds", { opacity: 0.94 }, { at: 0.5, for: 0.45 });
      x.tween("#ball", { scale: [1, 0.82], rot: [0, -4] }, { for: 0.5 }); x.tween("#ball", { scale: 0.34, rot: 14 }, { at: 0.5, for: 0.45 }); x.tween("#ball", { x: 480, y: -300, scale: 0.28, rot: 120 }, { at: 1, for: 0.35, ease: "out" }); x.tween("#ball", { x: 1330, y: 420, scale: 0.22, rot: 300 }, { at: 1.35, for: 0.45, ease: "in" }); } },
  /* done, put away: the page folds in half and leaves at the top */
  fold: { time: 1.4, sound: [{ id: "crease", at: 0.45 }, { id: "glide", at: 0.95, db: -4 }], html: () => `<div class="still" id="fAll">${still("prev", { id: "fTop", clip: "inset(0 0 50% 0)" })}${still("prev", { id: "fLow", clip: "inset(50% 0 0 0)", top: shadeDiv("fShade", "clip-path:inset(50% 0 0 0)") })}<div class="still" id="fBack">${halfBack(shade(C.paper, -0.05))}</div></div>`,
    run(x) { takeStills(x, true); x.tween("#fLow", { rx: [0, 90] }, { for: 0.4, ease: "in" }); x.tween("#fShade", { opacity: [0, 0.4] }, { for: 0.4 }); x.hide("#fLow", 0.4); x.hide("#fBack", 0); x.show("#fBack", 0.4); x.tween("#fBack", { rx: [-90, 0] }, { at: 0.4, for: 0.38, ease: "out" }); x.tween("#fAll", { y: -760, rot: -4 }, { at: 0.86, for: 0.54, ease: "in" }); } },
  /* many hands, many parts: the new page arrives in five strips */
  strips: { time: 1.3, sound: [{ id: "place1", at: 0.5 }, { id: "place2", at: 0.62 }, { id: "place3", at: 0.74 }, { id: "place5", at: 0.86 }, { id: "place6", at: 0.98 }], html: () => range(5, (k) => { const a = k * 384, e = 1920 - (k + 1) * 384 - (k < 4 ? 1 : 0); return `<div class="still strip"><div class="fill" style="background:${C.shadow};opacity:.24;clip-path:inset(0 ${e - 16}px 0 ${a - 4}px)"></div><div class="fill" style="background:${C.lip};clip-path:inset(0 ${e - 5}px 0 ${a}px)"></div><div class="fill" data-still="next" style="clip-path:inset(0 ${e}px 0 ${a}px)"></div></div>`; }),
    run(x) { takeStills(x, false, true); x.all(".strip").forEach((el, k) => x.tween(el, { y: [k % 2 ? 1130 : -1130, 0] }, { at: k * 0.1, for: 0.86, ease: "out" })); } },
  /* it works now: the new page stands up like a pop-up book */
  popup: { time: 1.2, sound: [{ id: "open", at: 0.12 }, { id: "flip", at: 0.75, db: -3 }], html: () => shadeDiv("pDim") + still("next", { id: "pPage", origin: "50% 100%", top: shadeDiv("pShade") }),
    run(x) { takeStills(x, false, true); x.tween("#pDim", { opacity: [0, 0.3] }, { for: 1 }); x.tween("#pShade", { opacity: [0.35, 0] }, { for: 1 }); x.tween("#pPage", { rx: [-90, 0] }, { for: 1.15, ease: "out" }); } },
  /* sent, shipped: the page folds into a plane and flies off */
  plane: { time: 1.8, sound: [{ id: "crease", at: 0.35 }, { id: "glide", at: 1.05 }], html: () => still("prev", { id: "jet", top: `<div class="fill" id="wings">${svg(1920, 1080, `<path d="M0 0H1920V1080H0Z" fill="${C.paper}"/><path d="M1695 195L660 660 840 900Z" fill="${blend(C.paper, C.mid, 0.4)}"/><path d="M1695 195L660 660 630 960Z" fill="${blend(C.paper, C.mid, 0.75)}"/><path d="M1695 195L240 495 660 660Z" fill="${C.paper}"/><path d="M1695 195L840 705 1200 960Z" fill="${blend(C.paper, C.mid, 0.16)}"/><path d="M1695 195L240 495M1695 195L660 660M1695 195L840 705" stroke="${C.shadow}" stroke-width="3" opacity=".3"/>`)}</div>` }),
    run(x) { takeStills(x, true); const a = clipPoly(ring(RECT, 50)), b = clipPoly(ring([[240, 495], [1695, 195], [1200, 960], [840, 705], [630, 960], [660, 660]], 50)); x.tween("#jet", { clipPath: [a, b] }, { for: 0.75 }); x.tween("#wings", { opacity: [0, 1] }, { for: 0.6 }); x.tween("#jet", { scale: [1, 0.46], rot: [0, 4] }, { for: 0.78 }); x.tween("#jet", { x: -190, y: 90, scale: 0.4, rot: 8 }, { at: 0.8, for: 0.28, ease: "soft" }); x.tween("#jet", { x: 1430, y: -660, scale: 0.26, rot: -10 }, { at: 1.08, for: 0.72, ease: "in" }); } },
  /* look inside, look behind: a circle is cut out of the page, falls away, and we go through the hole. Not called "cut": that name is the plain cut of the engine. */
  cutout: { time: 1.8, sound: [{ id: "snip1", at: 0.08 }, { id: "snip2", at: 0.38 }, { id: "snip1", at: 0.66 }, { id: "toss", at: 0.95, db: -3 }],
    html: () => `<div class="still" id="cPage" data-origin="960px 510px"><div class="fill" data-still="prev" style="clip-path:polygon(evenodd,${[[0, 0], [1920, 0], [1920, 1080], [0, 1080], [0, 0], ...HOLE].map((p) => `${f1(p[0])}px ${f1(p[1])}px`).join(",")})"></div>${full(`<path d="${poly(HOLE)}" fill="none" stroke="${C.lip}" stroke-width="9"/><path d="M${HOLE.slice(28).concat(HOLE.slice(1, 8)).map((p) => `${f1(p[0] + 8)} ${f1(p[1] + 12)}`).join("L")}" fill="none" stroke="${C.shadow}" stroke-width="18" opacity=".2"/>`)}</div>` + still("prev", { id: "cDisc", clip: clipPoly(HOLE.slice(0, -1)) }) + `<div id="cLine">${full(`<path d="${poly(HOLE)}" fill="none" stroke="${C.lip}" stroke-width="10"/><path d="${poly(HOLE)}" fill="none" stroke="${C.shadow}" stroke-width="4" opacity=".6"/>`)}</div>`,
    run(x) { takeStills(x, true); x.tween("#cLine path", { draw: [0, 1] }, { for: 0.85, ease: "linear" }); x.hide("#cLine", 0.86); x.tween("#cDisc", { rot: 9, y: 26, x: 8 }, { at: 0.86, for: 0.14, ease: "out" }); x.tween("#cDisc", { rot: 38, y: 1050, x: 70 }, { at: 1, for: 0.45, ease: "in" }); x.tween("#cPage", { scale: 4.2 }, { at: 1.02, for: 0.78, ease: "in" }); } },
};

world({
  air: "air-room", name: "Paper desk",
  googleFonts: ["Londrina Solid:wght@400;900", "Averia Serif Libre:wght@400;700"],
  fonts: ["400 60px 'Londrina Solid'", "700 48px 'Averia Serif Libre'"],
  step: 12,
  css: `
    #stage { background:${C.desk}; color:${C.ink}; font-family:'Londrina Solid',sans-serif }
    #stage .still { position:absolute; left:0; top:0; width:1920px; height:1080px }
    #stage .still .shot { z-index:auto }
    #cap .strip { position:absolute; bottom:34px; height:98px }
    #cap .strip svg { position:absolute; left:0; top:0; overflow:visible }
    #cap .strip p { position:absolute; inset:0; font:700 46px/98px 'Averia Serif Libre',serif; text-align:center; white-space:nowrap; color:${blend(C.paper, C.ink, 0.56)} }
    #cap .strip span.said { color:${C.ink} }
  `,
  /* the usual ground: a sheet and a torn one over it. Real places are better: draw them in layers and set ground: false. */
  ground: (s) => layer(0.2, backdrop(C.ground, s.index)) + layer(0.45, full(ridge([[-220, 640 + (s.index % 3) * 60], [500, 560], [1200, 660], [2140, 540 + (s.index % 2) * 90]], C.far, { seed: 20 + s.index }))),
  /* one fine grain over everything: the tooth of the paper. The larger fibres belong to each sheet, see fibres(). */
  over: () => `<div class="fill" style="background-image:${Kit.texture("grain", { size: 512, light: 24, dark: 16, seed: 5 })}"></div>`,
  /* the words stand on a torn strip that lies on the desk. Each strip is torn again and lies a little differently. */
  caption: (words, s, line) => {
    const plain = words.replace(/<[^>]+>/g, ""), x = (Film._pen ||= document.createElement("canvas").getContext("2d")); x.font = "700 46px 'Averia Serif Libre'";
    const w = Math.min(1800, Math.ceil(x.measureText(plain).width) + 130), n = plain.length + line.text.length;
    return `<div class="strip" style="left:${Math.round(960 - w / 2 + ((n % 5) - 2) * 9)}px;width:${w}px;transform:rotate(${(((n % 7) - 3) * 0.14).toFixed(2)}deg)">${svg(w, 98, sheet(w, 98, C.paper, { torn: n % 2 ? "lr" : "tblr", seed: 30 + (n % 9), lift: 0.8 }))}<p>${words}</p></div>`;
  },
  captionLetters: 56, captionWords: true,
  enter: "place", leave: "peel", transition: "turn",
  moves: {
    /* laid down by a hand: comes from close to the lens and lands flat */
    place: (s, el, t, o) => { const d = o.for ?? 0.3, r = s.actor(el).base.rot; s.tween(el, { scale: [1.16 * s.actor(el).base.scale, s.actor(el).base.scale], y: [-(o.dist ?? 70), 0], rot: [r + (o.turn ?? 5), r] }, { at: t, for: d, ease: "in" }); return { contact: t + d }; },
    /* a loose sheet comes down through the air, left and right, and lands */
    flutter: (s, el, t, o) => { const d = o.for ?? 1.5, r = s.actor(el).base.rot, w = o.wide ?? 90, g = o.from === "right" ? -1 : 1, n = 4; s.tween(el, { y: [-(o.dist ?? 900), 0] }, { at: t, for: d, ease: (p) => p + 0.045 * Math.sin(p * Math.PI * 2 * n / 2) }); const k = [g * w, -g * w * 0.8, g * w * 0.5, 0], q = [g * 24, -g * 20, g * 12, 0]; s.tween(el, { x: [-g * w, k[0]], rot: [r - g * 18, r + q[0]] }, { at: t, for: d / n, ease: "soft" }); for (let i = 1; i < n; i++) s.tween(el, { x: k[i], rot: r + q[i] }, { at: t + (i * d) / n, for: d / n, ease: "soft" }); return { contact: t + d }; },
    /* stands up from the fold at its foot, like a pop-up book */
    popup: (s, el, t, o) => { const d = o.for ?? 0.5, b = s.actor(el).base; if (!el.dataset.origin && !el.style.transformBox.includes("view")) el.style.transformOrigin = "50% 100%"; s.tween(el, { scaleY: [0.02, 1.07], skewX: [o.lean ?? 16, -3] }, { at: t, for: d * 0.7, ease: "out" }); s.tween(el, { scaleY: b.scaleY, skewX: b.skewX }, { at: t + d * 0.7, for: d * 0.4, ease: "soft" }); return { contact: t + d * 0.65 }; },
    /* slapped on and pressed: for tape, tags, seals */
    stick: (s, el, t, o) => { const r = s.actor(el).base.rot, b = s.actor(el).base.scale; s.tween(el, { scale: [b * 1.5, b * 0.96], rot: [r + (o.turn ?? -10), r] }, { at: t, for: 0.16, ease: "in" }); s.tween(el, { scale: b }, { at: t + 0.16, for: 0.18, ease: "out" }); return { contact: t + 0.15 }; },
    /* a rubber stamp comes down: ink is there at the contact, never before */
    stamp: (s, el, t, o) => { const b = s.actor(el).base.scale; s.tween(el, { opacity: [0, 0] }, { at: t, for: 0 }); s.tween(el, { opacity: 1, scale: [b * 1.06, b] }, { at: t + 0.1, for: 0.08, ease: "out" }); return { contact: t + 0.1 }; },
    /* a pop of the fold: a flap or a flag swings up on its hinge and rests */
    hinge: (s, el, t, o) => { const r = s.actor(el).base.rot; s.tween(el, { rot: [r + (o.turn ?? 90), r] }, { at: t, for: o.for ?? 0.7, ease: "settle" }); return { contact: t + 0.17 }; },
    /* out: one corner lifts, then the sheet is pulled off to the top right */
    peel: (s, el, t, o) => { const r = s.actor(el).base.rot; s.tween(el, { skewX: -7, scaleY: 0.96, rot: r + 3 }, { at: t, for: 0.2, ease: "out" }); s.tween(el, { x: o.x ?? 700, y: o.y ?? -900, rot: r + 28 }, { at: t + 0.2, for: 0.45, ease: "in" }); return { contact: t + 0.1, end: t + 0.66 }; },
    /* out: down into a slot. Draw the front of the box after the letter, it hides the rest. */
    post: (s, el, t, o) => { const d = o.for ?? 0.4; s.tween(el, { y: o.dist ?? 420 }, { at: t, for: d, ease: "fall" }); return { contact: t + d * 0.75, end: t + d }; },
    /* out: flicked away with one finger */
    flick: (s, el, t, o) => { const g = o.to === "left" ? -1 : 1; s.tween(el, { x: g * 1700, y: -260, rot: g * 260 }, { at: t, for: o.for ?? 0.55, ease: "in" }); return { contact: t + 0.05, end: t + (o.for ?? 0.55) }; },
  },
  transitions: TRANSITIONS,
  sounds: {
    place: ["place1", "place2", "place3", "place5", "place6"], fall: ["place1", "place2", "place3"], flutter: ["land1", "land2", "land3"], popup: ["flip", "open2"], stick: ["tick1", "tick2", "tick3"], stamp: ["stamp1", "stamp2", "stamp3"],
    hinge: ["flap1", "flap2", "flap3"], slide: ["brush", "brush2"], rise: "slide", grow: "open2", swing: "flip", flip: "flip", draw: ["pencil1", "pencil2"], wipe: "brush", peel: "letter", post: ["post1", "post2", "post3"], flick: "toss", drop: "toss", exit: "slide", shrink: "crumple",
  },
});
