/* CHALK WALL. Everything is drawn with one brush: soft pressure stamps along a path, cut by the grain of the board.
   chalk(x, y, w, h, { id }, (c, k) => { c.line(...); c.fill(...); c.text(...) })   makes a drawing. c is the pen, k holds the pose values.
   s.enter("#id", { move: "draw", for: 1.2 }) draws it stroke by stroke. s.leave("#id", { move: "rub" }) rubs it out and leaves a ghost.
   s.tween("#id", { "--arm": 120 }, {...}) changes a pose value: k.arm. See world.md. */

/* ---------- moods: film.json "mood". hero = who or what matters, bad = trouble, calm = night, rest, background ---------- */
const MOODS = {
  school: { ground: "#25342f", deep: "#17231f", ink: "#f3eee0", hero: "#f2c65a", bad: "#ee8264", calm: "#8cc0cc", wood: "#8d6038", wall: "#5d5444", cloth: "#b9c3bb" },
  night:  { ground: "#1d2b45", deep: "#121b2e", ink: "#eef1ee", hero: "#ffd98a", bad: "#ff9078", calm: "#83cdb2", wood: "#6c5140", wall: "#39404d", cloth: "#c9b9a0" },
  brick:  { ground: "#54291f", deep: "#381811", ink: "#fbeedb", hero: "#f4b942", bad: "#ff9f8f", calm: "#8fd0c6", wood: "#a9743d", wall: "#75604a", cloth: "#9fb5b0" },
};
const M = MOODS[Film.info.mood] || MOODS.school;
const rad = (d) => (d * Math.PI) / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (p) => (1 - Math.cos(Math.PI * clamp(p))) / 2;
const sheetOf = (w, h, read) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext("2d", read ? { willReadFrequently: true } : undefined)]; };

/* ---------- the tooth of the board: 512 x 512, spread evenly from 0 to 255, so pressure 0.4 covers 40 percent ---------- */
const TOOTH = (() => {
  const n = 512, r = rng(41), raw = new Float32Array(n * n), a = new Float32Array(n * n), b = new Float32Array(n * n), cell = (s, seed) => { const m = n / s, q = rng(seed), g = Float32Array.from({ length: m * m }, () => q()); return (x, y) => { const i = Math.floor(x / s), j = Math.floor(y / s), u = x / s - i, v = y / s - j, f = (p, o) => g[(p % m) + (o % m) * m]; return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v; }; };
  for (let i = 0; i < n * n; i++) raw[i] = r();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let k = -1; k <= 1; k++) for (let l = -1; l <= 1; l++) s += raw[((x + k + n) % n) + ((y + l + n) % n) * n] * (k || l ? 0.6 : 1.6); a[x + y * n] = s / 6.4; }
  const c4 = cell(4, 3), c16 = cell(16, 5), c64 = cell(64, 9); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) b[x + y * n] = a[x + y * n] * 1.0 + c4(x, y) * 0.34 + c16(x, y) * 0.14 + c64(x, y) * 0.1;
  const order = Array.from(b.keys()).sort((p, q) => b[p] - b[q]), out = new Uint8Array(n * n); order.forEach((p, i) => (out[p] = Math.floor((i / (n * n)) * 256))); return out;
})();
/* pressure in, chalk out: only the high spots of the board take chalk */
function bite(x, w, h) {
  const im = x.getImageData(0, 0, w, h), d = im.data;
  for (let y = 0, i = 3; y < h; y++) { const row = (y & 511) << 9; for (let q = 0; q < w; q++, i += 4) { const a = d[i]; if (a) { const g = TOOTH[row | (q & 511)], v = (a * 1.14 - g * 0.92 - 4) * 5.2; d[i] = v <= 0 ? 0 : (v > 255 ? 255 : v) * (0.97 - g * 0.0011); } } }
  return im;
}
const SPOTS = {};
const spot = (color) => (SPOTS[color] ||= (() => { const [c, x] = sheetOf(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); x.fillStyle = color; g.addColorStop(0, color); g.addColorStop(0.62, color); g.addColorStop(1, color + "00"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());

/* ---------- hand lettering: one-stroke capitals and digits on a box of 10 x 14. l = straight, c = curved ---------- */
const O = "c5 0 1.4 2.2 0 7 1.6 12 5 14 8.6 12 10 7 8.6 2 4.6 -.2";
const GLYPH = { A: [10, "l0 14 5 0 10 14", "l2 9.4 8.2 9"], B: [9, "l0 0 0 14", "c-.5 .2 5.5 0 7.4 3.4 5 6.6 0 7", "c0 7 6.6 7 8.8 10.4 6 13.8 -.5 14"], C: [9, "c9 2.6 6 0 2 1.6 0 7 2 12.6 6 14 9.2 11.4"], D: [9.5, "l0 0 0 14", "c-.5 0 5.4 .6 9.4 5 8.4 10.6 4.4 13.6 -.5 14"], E: [8, "l8 0 0 .2 0 14 8.4 13.8", "l0 7 6.4 6.8"], F: [8, "l8.4 0 0 .2 0 14", "l0 7 6.4 6.8"], G: [9.6, "c9 2.6 6 0 2 1.6 0 7 2 12.6 6 14 9 12 9.2 8", "l5.4 8 9.8 7.8"], H: [9, "l0 0 0 14", "l9 0 9 14", "l0 7 9 6.8"], I: [1, "l.5 0 .5 14"], J: [6.6, "c6.4 0 6.4 9.6 4 14 0 12"], K: [9, "l0 0 0 14", "l8.4 0 0 8.4", "l2.8 6 9.2 14"], L: [7.6, "l0 0 0 14 7.8 13.8"], M: [11.6, "l0 14 1 0 5.8 9 10.6 0 11.6 14"], N: [9.4, "l0 14 0 0 9.4 14 9.4 0"], O: [10, O], P: [8.4, "l0 14 0 0", "c-.5 .2 6 0 8.4 3.8 5.6 7.6 0 8"], Q: [10, O, "l6 10 10.6 15"], R: [9, "l0 14 0 0", "c-.5 .2 6 0 8.4 3.6 5.6 7.2 0 7.8", "l4 8 9.2 14"], S: [8.8, "c8.4 2 5 0 1 1.6 1.4 5.6 6 7.6 8.6 10.6 5.4 14 0 12"], T: [10, "l0 .2 10 0", "l5 0 5 14"], U: [9, "c0 0 .1 9 4.5 14 8.9 9 9 0"], V: [10, "l0 0 5 14 10 0"], W: [13.4, "l0 0 3.2 14 6.7 4 10.2 14 13.4 0"], X: [9, "l0 0 9 14", "l9 0 0 14"], Y: [9.4, "l0 0 4.8 7 9.4 0", "l4.8 7 4.8 14"], Z: [9, "l0 0 9 0 0 14 9.2 14"],
  0: [9, "c4.5 0 1 2.4 0 7 1.2 11.8 4.5 14 8 11.8 9 7 8 2.2 4.2 -.2"], 1: [4, "l0 3 3.4 0 3.4 14"], 2: [8.6, "c.4 3.4 4 0 8 2.6 6.4 7.4 0 14", "l0 14 8.8 13.8"], 3: [8.4, "c.4 1.8 4.4 -.2 7.8 2.8 6.4 6 3 6.8", "c3 6.8 7.4 7.4 8.2 10.8 5 14 0 12.4"], 4: [9, "l6.4 14 6.4 0 0 9.6 9.4 9.4"], 5: [8.4, "l7.8 0 1.2 .2 .6 6.4", "c.6 6.4 5 5.2 8.4 8.8 6 13.4 0 12.8"], 6: [8.6, "c7.4 .4 2.6 3.6 .2 9 2 13.6 6 13.8 8.6 10.4 6 7 1 9"], 7: [8.8, "l0 .2 8.8 0 3 14"], 8: [8.6, "c7.6 2 4 0 1 2.4 3.4 6.4 7.6 9 7 13 3.4 14 .2 11.4 2.6 7.4 7.6 4 7.4 1.8"], 9: [8.6, "c8.2 4 5 0 .6 2.6 1.4 7 5.4 7.4 8.2 3.6", "l8.4 2.6 7 14"],
  ".": [1, "l.4 13.4 .6 14"], ",": [1.6, "l1 13 .2 16"], "!": [1, "l.6 0 .4 9.6", "l.4 13.2 .5 14"], "?": [7, "c0 2.6 3.4 0 7 2.8 4 6.6 3.4 9.8", "l3.4 13.2 3.5 14"], ":": [1, "l.4 4.4 .5 5.2", "l.4 11.4 .5 12.2"], "'": [1, "l.6 0 .4 3"], "-": [5, "l0 7.6 5 7.4"], "+": [7, "l0 7.4 7 7.2", "l3.5 4 3.5 11"], "=": [7, "l0 5.6 7 5.4", "l0 9.6 7 9.4"], "/": [6, "l6 0 0 14"], "%": [10, "c2 0 0 2 2 4.4 4 2 1.8 0", "l9.4 0 .6 14", "c8 9.6 6 11.6 8 14 10 11.6 7.8 9.6"], "&": [10, "c9.6 14 2 4 3.4 .2 6 2 1 8.6 1.6 13.4 6 13 9.6 8"] };

/* ---------- the pen. All sizes in px of the drawing. Options shared by its calls: { w: width, color, press: 0 to 1, wob: how shaky } ---------- */
class Pen {
  constructor(seed = 1, wob = 1) { this.ops = []; this.seed = seed; this.n = 0; this.wobble = wob; this.m = [1, 0, 0, 1, 0, 0]; }
  /* at(x, y, { s, sx, rot }, () => ...) : draw a part in its own place and size. sx -1 mirrors it. Line widths stay as they are */
  at(x, y, o, f) { const keep = this.m, [a, b, c, d, e, g] = keep, s = o.s ?? 1, sx = s * (o.sx ?? 1), sy = s * (o.sy ?? 1), q = rad(o.rot || 0), C = Math.cos(q), S = Math.sin(q), n = [C * sx, S * sx, -S * sy, C * sy]; this.m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * x + c * y + e, b * x + d * y + g]; f(this); this.m = keep; return this; }
  p([x, y]) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  /* line([[x, y], ...], o): a soft curve through the points. straight: true keeps the corners, closed: true comes back to the start */
  line(pts, o = {}) { return this.trace(this.bend(pts, o).map((q) => this.p(q)), o); }
  bend(pts, o = {}) {
    if (o.closed) pts = [...pts, pts[0]]; if (o.straight || pts.length < 3) return pts;
    const n = pts.length, out = [], g = (i) => (o.closed ? pts[(i + n - 1) % (n - 1)] : pts[clamp(i, 0, n - 1)]);
    for (let i = 0; i < n - 1; i++) { const a = g(i - 1), b = pts[i], c = pts[i + 1], e = g(i + 2); for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3); out.push([f(0), f(1)]); } }
    out.push(pts[n - 1]); return out;
  }
  trace(P, o = {}) {
    const w = o.w ?? 7, press = o.press ?? 0.86, amp = (o.wob ?? 1) * this.wobble * Math.min(2.6, 0.9 + w * 0.09), step = Math.max(0.9, w * 0.2), r = rng(this.seed * 131 + ++this.n * 17), len = P.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0), 0), n = Math.max(2, Math.ceil(len / step)), X = new Float32Array(n), Y = new Float32Array(n), R = new Float32Array(n), A = new Float32Array(n);
    const knots = Math.ceil(len / 46) + 3, jx = Array.from({ length: knots }, () => (r() - 0.5) * 2 * amp), jy = Array.from({ length: knots }, () => (r() - 0.5) * 2 * amp), jp = Array.from({ length: knots }, () => r()), wave = (l, d) => { const u = d / 46, i = Math.floor(u), f = soft(u - i); return l[i] * (1 - f) + l[i + 1] * f; };
    let seg = 1, sd = 0, sl = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) || 1e-6; const taper = o.taper ?? 0.35, one = 1 - (1 - clamp(press, 0, 0.985)) ** 0.22;
    for (let i = 0; i < n; i++) { const d = (i / (n - 1)) * len; while (d > sd + sl && seg < P.length - 1) { sd += sl; seg++; sl = Math.hypot(P[seg][0] - P[seg - 1][0], P[seg][1] - P[seg - 1][1]) || 1e-6; } const u = clamp((d - sd) / sl), f = i / (n - 1), lift = 1 - taper * clamp((f - 0.72) / 0.28) ** 2, v = wave(jp, d); X[i] = P[seg - 1][0] + (P[seg][0] - P[seg - 1][0]) * u + wave(jx, d) + (r() - 0.5) * w * 0.1; Y[i] = P[seg - 1][1] + (P[seg][1] - P[seg - 1][1]) * u + wave(jy, d) + (r() - 0.5) * w * 0.1; R[i] = (w / 2) * 1.22 * (0.78 + v * 0.34) * lift; A[i] = clamp(one * (0.62 + v * 0.55 + (i < 4 ? 0.3 : 0)) * lift, 0, 1); }
    this.ops.push({ X, Y, R, A, n, color: o.color || M.ink, cost: o.quick ? len ** 0.62 * 0.5 : len ** 0.72 + 12 }); return this;
  }
  circle(x, y, r, o = {}) { const ry = o.ry ?? r, a0 = o.from ?? -100, turn = o.turn ?? 372, n = 22; return this.line(Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + (turn * i) / n), g = 1 + (o.gap ?? 0.012) * (i / n) * 2; return [x + Math.cos(a) * r * g, y + Math.sin(a) * ry * g]; }), o); }
  /* rect: four strokes that miss each other a little, like a quick hand */
  rect(x, y, w, h, o = {}) { const e = o.over ?? 5; this.line([[x - e, y], [x + w + e, y]], o); this.line([[x + w, y - e], [x + w, y + h + e]], o); this.line([[x + w + e, y + h], [x - e, y + h]], o); return this.line([[x, y + h + e], [x, y - e]], o); }
  poly(pts, o = {}) { return this.line(pts, { straight: true, closed: true, ...o }); }
  /* fill(points, { gap, angle }): a scribble that stays inside the shape. shade(...) is the side of the chalk: wide and pale. round: false keeps corners */
  fill(pts, o = {}) {
    const P = this.bend(pts, { closed: true, straight: o.round === false }).map((q) => this.p(q)), a = rad(o.angle ?? -52), C = Math.cos(a), S = Math.sin(a), Q = P.map(([x, y]) => [x * C + y * S, -x * S + y * C]), ys = Q.map((q) => q[1]), w = o.w ?? 13, gap = o.gap ?? w * 0.72, r = rng(this.seed * 71 + this.n * 29 + 5), lo = Math.min(...ys), hi = Math.max(...ys), runs = [];
    let k = 0, open = []; for (let y = lo + gap * 0.5; y < hi; y += gap * (0.86 + r() * 0.28)) { const hit = []; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length]; if ((p[1] <= y) !== (q[1] <= y)) hit.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); } hit.sort((x, z) => x - z); const now = []; for (let i = 0; i + 1 < hit.length; i += 2) { const z = w * 0.4, x0 = hit[i] + z - r() * w * 0.3, x1 = hit[i + 1] - z + r() * w * 0.3; if (x1 < x0) continue; const old = open.find((q) => q.i === i && x0 < q.b && x1 > q.a), run = old ? old.run : []; if (!old) runs.push(run); k % 2 ? run.push([x1, y], [x0, y + gap * 0.3]) : run.push([x0, y], [x1, y + gap * 0.3]); now.push({ i, a: x0, b: x1, run }); } open = now; k++; }
    for (const run of runs) if (run.length > 1) this.trace(run.map(([x, y]) => [x * C - y * S, x * S + y * C]), { press: 0.62, taper: 0.1, wob: 0.8, quick: true, ...o, w });
    return this;
  }
  shade(pts, o = {}) { return this.fill(pts, { w: 44, gap: 30, press: 0.3, ...o }); }
  /* cut: takes away chalk that this drawing has there already, so a near thing covers a far one.  hide: also covers what lies behind this drawing (other pieces) */
  cut(pts, o = {}) { this.ops.push({ cut: this.bend(pts, { closed: true, straight: o.round === false }).map((q) => this.p(q)), cost: 0 }); return this; }
  hide(pts, o = {}) { this.ops.push({ hide: this.bend(pts, { closed: true, straight: o.round === false }).map((q) => this.p(q)), color: o.color, cost: 0 }); return this.cut(pts, o); }
  /* solid((x) => ...): a real thing (not chalk) painted on top with the canvas context x, in the place of the pen */
  solid(f) { this.ops.push({ solid: f, m: this.m, cost: 0 }); return this; }
  /* text("SUNDAY", x, y, size): x is the left end, y the foot of the letters, size their height. align: "center" or "right" */
  text(words, x, y, size = 100, o = {}) {
    const k = size / 14, sp = (o.space ?? 3.2) * k, chars = String(words).toUpperCase().split(""), wide = (ch) => (ch === " " ? 6 : (GLYPH[ch] || GLYPH["?"])[0]) * k, all = chars.reduce((s, ch) => s + wide(ch) + sp, -sp), r = rng(7 + words.length * 3 + Math.round(x)); let X = x - (o.align === "center" ? all / 2 : o.align === "right" ? all : 0);
    for (const ch of chars) { if (ch !== " ") { const g = GLYPH[ch] || GLYPH["?"], dy = (r() - 0.5) * size * 0.05, tilt = (r() - 0.5) * 0.05; for (const s of g.slice(1)) { const v = s.slice(1).trim().split(/\s+/).map(Number), P = []; for (let i = 0; i < v.length; i += 2) P.push([X + v[i] * k + (14 - v[i + 1]) * k * tilt, y - size + v[i + 1] * k + dy]); this.line(P, { w: Math.max(5, size * 0.11), press: 0.92, wob: 0.7, taper: 0.2, ...o, straight: s[0] === "l", closed: false }); } } X += wide(ch) + sp; }
    this.end = X - sp; return this;
  }
  /* limb: a sleeve or a leg, thick chalk with a clean edge line. pts are the joints */
  limb(pts, w, o = {}) {
    const P = this.bend(pts, {}), L = [], R = [], u = Math.hypot(this.m[0], this.m[1]); P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (w / 2) * (1 - (o.thin ?? 0.22) * (i / (P.length - 1))); L.push([q[0] - ((b[1] - a[1]) / l) * t, q[1] + ((b[0] - a[0]) / l) * t]); R.push([q[0] + ((b[1] - a[1]) / l) * t, q[1] - ((b[0] - a[0]) / l) * t]); });
    const shape = [...L, ...[...R].reverse()]; (o.hide === false ? this.cut : this.hide).call(this, shape, { round: false });
    if (o.color) this.fill(shape, { round: false, color: o.color, w: o.fw ?? Math.max(7, w * u * 0.3), press: o.press ?? 0.66, angle: o.angle });
    return this.line(L, { w: o.line ?? 5, straight: true, color: o.edge }).line(R, { w: o.line ?? 5, straight: true, color: o.edge });
  }
}

/* ---------- from a pen to pixels ---------- */
const layPath = (x, pts) => { x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); };
/* puts the first part of a drawing on the pressure sheet x. st remembers how far it is, so the next moment only adds */
function press(x, pen, p, st) {
  const all = pen.all ??= pen.ops.reduce((s, o) => { o.t0 = s; return s + o.cost; }, 0), now = p >= 1 ? Infinity : p * all;
  while (st.i < pen.ops.length) {
    const o = pen.ops[st.i]; if (o.t0 > now) break;
    if (o.cut) { x.globalAlpha = 1; x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; layPath(x, o.cut); x.fill(); x.globalCompositeOperation = "source-over"; }
    else if (o.n) { const im = spot(o.color), m = now === Infinity ? o.n : Math.floor(o.n * soft((now - o.t0) / o.cost)); for (; st.k < m; st.k++) { const k = st.k, q = o.R[k]; x.globalAlpha = o.A[k]; x.drawImage(im, o.X[k] - q, o.Y[k] - q, q * 2, q * 2); } if (st.k) st.tip = [o.X[st.k - 1], o.Y[st.k - 1]]; if (st.k < o.n) break; }
    st.i++; st.k = 0;
  }
  x.globalAlpha = 1; return now;
}
function compose(x, w, h, res, raw, pen, now) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, w, h); x.save(); x.scale(res, res);
  for (const o of pen.ops) if (o.hide && o.t0 <= now) { x.fillStyle = o.color || M.ground; layPath(x, o.hide); x.fill(); }
  x.restore(); const [t, y] = SCRATCH(w, h, 1); y.putImageData(bite(raw, w, h), 0, 0); x.drawImage(t, 0, 0, w, h, 0, 0, w, h);
  for (const o of pen.ops) if (o.solid && o.t0 <= now) { x.save(); x.scale(res, res); x.transform(...o.m); o.solid(x); x.restore(); }
}
/* two spare sheets that all drawings share */
const spare = {}; function SCRATCH(w, h, n) { const s = spare[n]; if (s && s[0].width >= w && s[0].height >= h) { s[1].setTransform(1, 0, 0, 1, 0, 0); s[1].globalAlpha = 1; s[1].globalCompositeOperation = "source-over"; s[1].clearRect(0, 0, s[0].width, s[0].height); return s; } return (spare[n] = sheetOf(Math.max(w, s ? s[0].width : 0), Math.max(h, s ? s[0].height : 0), true)); }
/* a finished drawing as a canvas, for baking into other things */
function bakeChalk(w, h, art, seed = 1, k = {}) { const pen = new Pen(seed), [r, x] = sheetOf(w, h, true), [c, y] = sheetOf(w, h); art(pen, k); const now = press(x, pen, 1, { i: 0, k: 0 }); compose(y, w, h, 1, x, pen, now); return c; }

/* ---------- a drawing on the stage ----------
   chalk(x, y, w, h, { id, boil, vars, seed, res, rot, z, origin, live, wob }, (c, k) => ...)
   boil: true makes the line live (people, animals, fire). vars: { arm: 20 } are the pose values with their start.
   res: 1.5 for a drawing that the camera comes close to. live: true when the art uses k.t (seconds of the scene). k.loud is the voice, 0 to 1. */
const DRAWN = [];
function chalk(x, y, w, h, o, art) {
  const n = DRAWN.push({ w, h, art, o, res: o.res || 1 }) - 1;
  return piece(x, y, w, h, { ...o, style: Object.entries(o.vars || {}).map(([k, v]) => `--${k}:${v};`).join("") + (o.style || ""), cls: "chalk " + (o.cls || "") }, `<canvas class="ck" data-k="${n}" width="1" height="1" style="width:${w}px;height:${h}px"></canvas>`);
}
function paint(cv, act, t) {
  const d = DRAWN[cv.dataset.k], el = cv.parentElement, a = act.actor(el), u = t - act.t0, get = (key, or) => (a.tracks["--" + key] ? +a.value("--" + key, t) : or), k = { t: d.o.live ? u : 0, loud: d.o.talk ? Math.round(Film.loud(t) * 5) / 5 : 0 };
  for (const key in d.o.vars || {}) k[key] = Math.round(get(key, d.o.vars[key]) * 100) / 100;
  const boil = d.o.boil ? Math.floor(u * 5 + 1e-4) % 3 : 0, p = clamp(get("draw", 1)), rub = clamp(get("rub", 0)), shape = JSON.stringify(k) + boil, key = `${shape}|${p}|${rub}`;
  if (cv._key === key) return; cv._key = key;
  if (cv._rubWith && rub <= 0) follow(cv, d, rubPath(d)[0][0], cv._rubWith);
  const w = Math.round(d.w * d.res), h = Math.round(d.h * d.res); if (cv.width !== w) { cv.width = w; cv.height = h; } const x = cv.getContext("2d");
  if (p <= 0) { x.clearRect(0, 0, w, h); if (cv._with) follow(cv, d, null); return; }
  let q = cv._s; if (!q || q.shape !== shape) { const pen = new Pen((d.o.seed || 1) + boil * 31, d.o.wob ?? 1); d.art(pen, k); q = cv._s = { shape, pen }; }
  if (rub > 0 && q.full) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.drawImage(q.full, 0, 0); return wear(x, w, h, d, cv, rub); }
  if (!q.raw || p < q.p) { q.st = { i: 0, k: 0 }; if (p < 1) { const s = sheetOf(w, h, true); q.raw = s[1]; } else q.raw = SCRATCH(w, h, 0)[1]; q.raw.setTransform(d.res, 0, 0, d.res, 0, 0); }
  const now = press(q.raw, q.pen, p, q.st); q.p = p; compose(x, w, h, d.res, q.raw, q.pen, now);
  if (rub > 0) { q.full = sheetOf(w, h)[0]; q.full.getContext("2d").drawImage(cv, 0, 0); }
  if (rub > 0) wear(x, w, h, d, cv, rub); else if (cv._with) follow(cv, d, q.st.tip);
  if (p >= 1) q.raw = null; /* the finished picture is in the canvas; the sheet is free again */
}
/* rubbing out: a cloth goes to and fro, takes most of the chalk and drags the rest sideways */
function rubPath(d) { const b = d.o.rubBox || [0, 0, d.w, d.h], tall = b[3] > b[2] * 1.6, r = Math.min(110, Math.max(46, (tall ? b[2] : b[3]) * 0.34)), n = Math.max(2, Math.ceil((tall ? b[3] : b[3]) / (r * 1.15))), out = []; for (let i = 0; i <= n; i++) { const y = b[1] + (b[3] * i) / n; out.push(i % 2 ? [b[0] + b[2] - r * 0.3, y] : [b[0] + r * 0.3, y]); } return [out, r]; }
function wear(x, w, h, d, cv, p) {
  const [P, r] = rubPath(d), [m, y] = SCRATCH(w, h, 2), im = spot("#ffffff"), len = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), all = len.reduce((a, b) => a + b, 0), upto = all * p; let at = 0, tip = P[0]; y.save(); y.scale(d.res, d.res); y.globalAlpha = 0.5;
  for (let i = 0; i < len.length && at < upto; i++) { const n = Math.ceil(len[i] / 14); for (let k = 0; k <= n && at + (len[i] * k) / n <= upto; k++) { tip = [P[i][0] + ((P[i + 1][0] - P[i][0]) * k) / n, P[i][1] + ((P[i + 1][1] - P[i][1]) * k) / n]; y.drawImage(im, tip[0] - r, tip[1] - r, r * 2, r * 2); } at += len[i]; }
  if (p >= 1) { y.globalAlpha = 1; y.fillRect(-9, -9, d.w + 18, d.h + 18); } y.restore();
  const [g, z] = SCRATCH(w, h, 3); for (let i = 0; i < 9; i++) { z.globalAlpha = 0.075 * (1 - i * 0.07); z.drawImage(x.canvas, (i % 2 ? -1 : 1) * i * 7 * d.res, i * 1.2); } z.globalAlpha = 1; z.globalCompositeOperation = "destination-in"; z.drawImage(m, 0, 0);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-out"; x.globalAlpha = 0.945; x.drawImage(m, 0, 0, w, h, 0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.globalAlpha = 0.34; x.drawImage(g, 0, 0, w, h, 0, 0, w, h); x.globalAlpha = 1;
  if (cv._rubWith) follow(cv, d, tip, cv._rubWith);
}
/* the thing that holds the chalk or the cloth goes with the tip. data-grip="x y" is the point of it that touches the board */
function follow(cv, d, tip, list = cv._with) { if (!tip) tip = cv._tip0 ||= (() => { const p = new Pen(d.o.seed || 1); d.art(p, { ...(d.o.vars || {}), t: 0, loud: 0 }); const o = p.ops.find((q) => q.n); return o ? [o.X[0], o.Y[0]] : [0, 0]; })(); const el = cv.parentElement; for (const q of list) { const [gx, gy] = (q.dataset.grip || "0 0").split(" ").map(Number); q.style.translate = `${(el.offsetLeft + tip[0] - q.offsetLeft - gx).toFixed(1)}px ${(el.offsetTop + tip[1] - q.offsetTop - gy).toFixed(1)}px`; } }

/* ---------- the board itself ---------- */
const GHOSTS = [
  (c) => { c.text("7 X 8 = 56", 0, 90, 80); c.line([[0, 120], [420, 112]]); }, (c) => { c.circle(150, 150, 140); c.line([[150, 150], [280, 90]]); c.line([[150, 150], [150, 10]]); c.text("R", 190, 90, 40); },
  (c) => { for (let i = 0; i < 5; i++) c.line([[0, i * 26], [520, i * 26 + 8]], { w: 4 }); [60, 170, 260, 390].forEach((x, i) => { c.circle(x, 60 + (i % 3) * 26, 13); c.line([[x + 13, 60 + (i % 3) * 26], [x + 13, -20 + (i % 3) * 20]]); }); },
  (c) => { c.poly([[0, 120], [120, 0], [240, 120], [240, 280], [0, 280]]); c.rect(90, 180, 60, 100); }, (c) => { c.line([[0, 200], [90, 60], [210, 150], [330, 10], [470, 90]]); c.line([[0, 240], [500, 240]]); },
  (c) => { c.text("MILK", 0, 70, 70); c.text("CALL SAM", 0, 170, 60); c.line([[-10, 150], [330, 130]]); }, (c) => { c.circle(90, 90, 86); c.circle(330, 90, 86); c.line([[90, 90], [170, -40], [290, -40], [330, 90], [200, 90], [170, -40]], { straight: true }); },
];
const BOARDS = {};
/* a worn board, 350 px wider and 200 px higher than the stage on each side, made once per seed. The light comes from a window at the upper left */
function boardImage(seed = 0) {
  return (BOARDS[seed] ||= (() => {
    const W = 2620, H = 1480, [c, x] = sheetOf(W, H), r = rng(seed * 13 + 5), hex = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).join(","), ink = hex(M.ink), deep = hex(M.deep); x.fillStyle = M.ground; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) { const a = r() * W, b = r() * H, q = 260 + r() * 420, g = x.createRadialGradient(a, b, 0, a, b, q), up = r() > 0.5; g.addColorStop(0, `rgba(${up ? ink : deep},${up ? 0.045 : 0.26})`); g.addColorStop(1, `rgba(${up ? ink : deep},0)`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    /* old drawings that nobody wiped off well */
    for (let i = 0; i < 7; i++) { const g = bakeChalk(640, 420, (p) => p.at(40, 60, { s: 0.75 + r() * 0.4, rot: (r() - 0.5) * 12 }, GHOSTS[(i + seed * 3) % GHOSTS.length]), i + seed), a = 180 + ((i % 4) + r() * 0.5) * 520, b = 210 + Math.floor(i / 4) * 470 + r() * 150; for (let k = 0; k < 5; k++) { x.globalAlpha = 0.034 - k * 0.004; x.drawImage(g, a + k * 9, b + k * 2); } } x.globalAlpha = 1;
    /* tracks of the cloth: bundles of thin pale lines on wide arcs */
    x.lineCap = "round"; for (let i = 0; i < 46; i++) { const a = r() * W, b = r() * H, rr = 260 + r() * 700, g0 = r() * 6.3, turn = 0.4 + r() * 1.1, wide = 46 + r() * 70; for (let k = 0; k < 16; k++) { x.strokeStyle = `rgba(${r() > 0.24 ? ink : deep},${(0.006 + r() * 0.026).toFixed(3)})`; x.lineWidth = 1 + r() * 7; x.beginPath(); x.ellipse(a, b, rr + (k / 16) * wide, (rr + (k / 16) * wide) * 0.6, -0.35, g0 + r() * 0.08, g0 + turn + r() * 0.12); x.stroke(); } }
    /* scratches, chips and old dust */
    for (let i = 0; i < 26; i++) { const a = r() * W, b = r() * H, g = r() * 6.3, l = 30 + r() * 160; x.strokeStyle = `rgba(${r() > 0.5 ? deep : ink},${0.1 + r() * 0.16})`; x.lineWidth = 0.8 + r(); x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * l * 0.5 + 6, b + Math.sin(g) * l * 0.5, a + Math.cos(g) * l, b + Math.sin(g) * l); x.stroke(); }
    const im = x.getImageData(0, 0, W, H), d = im.data; for (let y = 0, i = 0; y < H; y++) for (let q = 0; q < W; q++, i += 4) { const g = TOOTH[((y & 511) << 9) | (q & 511)] - 128, v = g * 0.055 + (g < -122 ? 13 : 0); d[i] += v; d[i + 1] += v; d[i + 2] += v; } x.putImageData(im, 0, 0);
    /* window light, falling across from the upper left */
    x.save(); x.filter = "blur(26px)"; x.globalCompositeOperation = "soft-light"; x.fillStyle = "rgba(255,240,205,.34)"; for (const [a, b] of [[390, 300], [750, 300]]) { layPath(x, [[a, 60], [a + b, 60], [a + b + 760, H], [a + 760, H]]); x.fill(); } x.restore();
    const v = x.createRadialGradient(W * 0.42, H * 0.42, 560, W * 0.5, H * 0.5, 1420); v.addColorStop(0, `rgba(${deep},0)`); v.addColorStop(1, `rgba(${deep},.78)`); x.fillStyle = v; x.fillRect(0, 0, W, H);
    return `url(${c.toDataURL("image/jpeg", 0.9)})`;
  })());
}
const board = (seed = 0) => `<div style="position:absolute;left:-350px;top:-200px;width:2620px;height:1480px;background:${boardImage(seed)}"></div>`;

/* ---------- real things around the board ---------- */
const THINGS = {};
/* thing(name, w, h, paint): a real object, painted once on a canvas and used as a picture */
const thing = (name, w, h, f) => (THINGS[name] ||= (() => { const [c, x] = sheetOf(w * 1.5, h * 1.5); x.scale(1.5, 1.5); f(x, w, h); return `<img src="${c.toDataURL("image/png")}" width="${w}" height="${h}" alt="" style="display:block">`; })());
const woodFill = (x, w, h, o) => { const t = Kit.textures.wood({ w: Math.min(2700, Math.round(w)), h: Math.max(60, Math.round(h)), color: M.wood, ...o }); for (let a = 0; a < w; a += t.width) x.drawImage(t, a, 0); };
const rubGrain = (x, w, h, n, seed, color = "255,255,255", a = 0.4) => { const r = rng(seed); for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${color},${(r() * a).toFixed(3)})`; x.fillRect(r() * w, r() * h, 0.6 + r() * 2, 0.6 + r() * 1.4); } };
/* the ledge under the board: y 996 to 1100, with old dust on it */
const ledge = (o = {}) => piece(-350, o.y ?? 990, 2620, 130, { id: o.id, z: o.z ?? 4 }, thing("ledge", 2620, 130, (x, w, h) => {
  x.save(); x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 26; x.shadowOffsetY = -6; x.fillStyle = "#000"; x.fillRect(0, 22, w, h); x.restore(); x.save(); x.beginPath(); x.rect(0, 12, w, h); x.clip(); x.translate(0, 12); woodFill(x, w, 118, { lines: 34, seed: 5 }); x.restore();
  x.fillStyle = "rgba(255,240,214,.20)"; x.fillRect(0, 12, w, 25); x.fillStyle = "rgba(255,246,226,.5)"; x.fillRect(0, 36, w, 2.4); x.fillStyle = "rgba(0,0,0,.36)"; x.fillRect(0, 12, w, 3); const g = x.createLinearGradient(0, 38, 0, h); g.addColorStop(0, "rgba(0,0,0,.12)"); g.addColorStop(1, "rgba(0,0,0,.55)"); x.fillStyle = g; x.fillRect(0, 38, w, h);
  const r = rng(8); for (let i = 0; i < 5200; i++) { const a = r() * w, k = 0.5 + 0.5 * Math.sin(a / 190 + 2) * Math.sin(a / 73); x.fillStyle = `rgba(255,252,244,${(r() * 0.62 * k).toFixed(3)})`; x.beginPath(); x.ellipse(a, 15 + r() * 22, 0.6 + r() * 2.4, 0.5 + r(), 0, 0, 7); x.fill(); } }));
const castOnBoard = (x, f, a = 0.5) => { x.save(); x.shadowColor = `rgba(0,0,0,${a})`; x.shadowBlur = 14; x.shadowOffsetX = 14; x.shadowOffsetY = 9; x.fillStyle = "#222"; f(); x.fill(); x.restore(); };
/* stick(x, y, { len, color, rot, id, grip }): a stick of chalk */
const stick = (x, y, o = {}) => { const len = o.len ?? 130, color = o.color || M.ink, w = len + 60; return piece(x, y, w, 64, { id: o.id, rot: o.rot, z: o.z ?? 5, origin: "20px 32px" }, thing(`stick${len}${color}`, w, 64, (c) => {
  const body = () => { c.beginPath(); c.moveTo(22, 24); c.lineTo(20 + len - 8, 18); c.quadraticCurveTo(24 + len, 19, 24 + len, 32); c.quadraticCurveTo(24 + len, 45, 20 + len - 8, 45); c.lineTo(28, 41); c.quadraticCurveTo(16, 34, 22, 24); c.closePath(); };
  castOnBoard(c, body, 0.55); body(); c.fillStyle = color; c.fill(); c.save(); body(); c.clip(); const g = c.createLinearGradient(0, 18, 0, 46); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(20,14,10,.46)"); c.fillStyle = g; c.fillRect(0, 0, w, 64); rubGrain(c, w, 64, 700, len, "60,45,35", 0.16); c.restore(); })).replace('class="pc ', `data-grip="22 33" class="pc `); };
/* cloth(x, y, { id }): the wet cloth, crumpled. grip in the middle */
const clothArt = (w = 330, h = 230) => thing("cloth" + w, w, h, (c) => {
  const k = w / 330; c.scale(k, k); const r = rng(5), path = (P, closed) => { const p = new Pen().bend(P, { closed }); layPath(c, p); }, open = (P) => { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
  /* a towel pressed flat under a palm: one loose lower layer, one folded layer on it, hems at both ends */
  const low = [[26, 58], [96, 36], [180, 46], [262, 30], [312, 62], [300, 122], [316, 186], [236, 208], [150, 196], [70, 212], [20, 176], [36, 116]], up = [[44, 30], [130, 22], [226, 34], [288, 26], [296, 84], [286, 158], [206, 166], [120, 156], [50, 170], [38, 100]];
  const layer1 = (P, dark, hem) => { castOnBoard(c, () => path(P, true), dark ? 0.6 : 0.4); c.save(); path(P, true); c.clip(); c.drawImage(Kit.textures.cloth({ size: 340, color: dark ? "#b9b3a6" : "#e4ddcc", thread: 4, dark: 0.22 }), 0, 0);
    c.lineCap = "round"; c.strokeStyle = M.bad; for (const [o, lw] of [[0, 15], [23, 5]]) { c.globalAlpha = dark ? 0.6 : 0.84; c.lineWidth = lw; const wavy = (x) => Array.from({ length: 9 }, (_, i) => [x + Math.sin(i * 0.9 + hem) * 5, i * 30 - 4]); open(wavy(68 + o)); open(wavy(268 - o)); } c.globalAlpha = 1;
    /* soft creases go across, pushed up by the hand */
    for (let i = 0; i < 7; i++) { const y = 34 + i * 24 + r() * 12, x0 = 20 + r() * 90, len = 90 + r() * 130, bow = (r() - 0.5) * 26, P2 = (o) => Array.from({ length: 12 }, (_, j) => [x0 + (len * j) / 11, y + Math.sin((j / 11) * 3.14) * bow + o * Math.sin((j / 11) * 3.14)]); for (const [o, col, lw] of [[7, "rgba(30,28,30,.10)", 16], [4, "rgba(30,28,30,.16)", 7], [2, "rgba(24,22,26,.26)", 2.4], [-5, "rgba(255,255,255,.30)", 6]]) { c.strokeStyle = col; c.lineWidth = lw; open(P2(o)); } }
    const g = c.createLinearGradient(20, 10, 190, 230); g.addColorStop(0, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(10,14,20,.42)"); c.fillStyle = g; c.fillRect(0, 0, 330, 230); rubGrain(c, 330, 230, 900, 6, "255,255,255", 0.35); c.restore(); path(P, true); c.strokeStyle = "rgba(20,20,24,.35)"; c.lineWidth = 1.6; c.stroke(); };
  layer1(low, true, 1); layer1(up, false, 0); });
const cloth = (x, y, o = {}) => piece(x, y, 330, 230, { z: 6, ...o }, clothArt()).replace('class="pc ', `data-grip="165 115" class="pc `);
/* duster(x, y, { id, rot }): felt block with a wooden back */
const dusterArt = () => thing("duster", 300, 150, (c) => { const box = () => { c.beginPath(); c.roundRect(20, 24, 250, 96, 9); }; castOnBoard(c, box, 0.6); c.save(); box(); c.clip(); woodFill(c, 300, 74, { lines: 26, seed: 11 }); c.fillStyle = "rgba(255,244,220,.22)"; c.fillRect(0, 24, 300, 7); c.drawImage(Kit.textures.felt({ size: 300, color: "#6d6a63", hairs: 5000 }), 0, 74); rubGrain(c, 300, 60, 0, 1); const r = rng(4); for (let i = 0; i < 1800; i++) { c.fillStyle = `rgba(255,252,244,${r() * 0.5})`; c.fillRect(r() * 300, 80 + r() ** 0.5 * 40, 1 + r() * 3, 1 + r() * 2); } c.fillStyle = "rgba(0,0,0,.34)"; c.fillRect(0, 72, 300, 5); c.restore(); });
const duster = (x, y, o = {}) => piece(x, y, 300, 150, { z: 5, ...o }, dusterArt());
/* jar(x, y, { id, scale }): an enamel cup full of chalk ends, for the foreground */
const jar = (x, y, o = {}) => piece(x, y, 300, 420, { z: 7, ...o }, thing("jar", 300, 420, (c) => {
  const r = rng(12), cols = [M.ink, M.hero, M.bad, M.calm, M.ink]; for (let i = 0; i < 7; i++) { c.save(); c.translate(76 + i * 24, 190); c.rotate((i - 3) * 0.11 + (r() - 0.5) * 0.1); const h = 70 + r() * 80; c.fillStyle = cols[i % 5]; c.beginPath(); c.roundRect(-13, -h, 26, h + 40, [9, 9, 0, 0]); c.fill(); const g = c.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.45)"); c.fillStyle = g; c.fill(); c.restore(); }
  const cup = () => { c.beginPath(); c.moveTo(38, 176); c.lineTo(58, 392); c.quadraticCurveTo(140, 412, 222, 392); c.lineTo(242, 176); c.quadraticCurveTo(140, 200, 38, 176); c.closePath(); }; castOnBoard(c, cup, 0.6); cup(); c.fillStyle = "#ddd6c6"; c.fill(); c.save(); cup(); c.clip(); const g = c.createLinearGradient(38, 0, 242, 0); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(0.3, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(18,16,20,.62)"); c.fillStyle = g; c.fillRect(0, 0, 300, 420); rubGrain(c, 300, 420, 900, 3, "40,34,30", 0.2); c.fillStyle = "#2b3a4a"; for (const [a, b, q] of [[86, 352, 9], [98, 362, 6], [196, 300, 5]]) { c.beginPath(); c.ellipse(a, b, q, q * 0.7, 0.4, 0, 7); c.fill(); } c.restore();
  c.strokeStyle = "#2b3a4a"; c.lineWidth = 7; c.beginPath(); c.moveTo(38, 177); c.quadraticCurveTo(140, 201, 242, 177); c.stroke(); }));
/* post(x): an upright of the wooden frame */
const post = (x, o = {}) => piece(x, -220, o.w ?? 150, 1520, { z: 5, ...o }, thing("post" + (o.w ?? 150), o.w ?? 150, 1520, (c, w, h) => { c.save(); c.translate(w, 0); c.rotate(Math.PI / 2); woodFill(c, h, w, { lines: 40, seed: 7 }); c.restore(); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(255,240,214,.36)"); g.addColorStop(0.1, "rgba(255,240,214,.05)"); g.addColorStop(0.86, "rgba(0,0,0,.2)"); g.addColorStop(1, "rgba(0,0,0,.62)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }));
/* dust(x, y, { id, n, w, color }): specks that fall when "--go" runs from 0 to 1. The moves use it on their own */
const dust = (x, y, o = {}) => { const w = o.w ?? 300, r0 = o.seed ?? 3; return chalk(x - w / 2 - 80, y - 120, w + 160, 300, { id: o.id, cls: "puff", vars: { go: 0 }, z: o.z ?? 6 }, (c, k) => { if (k.go <= 0 || k.go >= 1) return; c.solid((g) => { const r = rng(r0); g.fillStyle = o.color || M.ink; for (let i = 0; i < (o.n ?? 70); i++) { const side = (r() - 0.5) * 2, v = 0.3 + r(), p = k.go, X = w / 2 + 80 + side * w * 0.42 + side * v * 70 * (1 - (1 - p) ** 2), Y = 120 - v * 60 * p * (1 - p) * 2.4 + r() * 8 + 130 * p * p * v; g.globalAlpha = clamp((1 - p) * (0.25 + r() * 0.75)); const q = 0.8 + r() * 2.6; g.fillRect(X, Y, q, q * (0.6 + r() * 0.5)); } g.globalAlpha = 1; }); }); };

/* ---------- things to draw with the pen. Call them inside a drawing: Chalk.person(c, { x, y, h, ... }) ---------- */
const Chalk = {
  /* person: x, y = between the feet, h = height in px, face 1 looks right, -1 left.
     reach, reach2: [x, y] puts a hand on that point of the drawing (use it to draw, hold, knock).
     angles in degrees, 0 hangs down, 90 points forward, 180 up: arm: [shoulder, elbow], arm2 the far one. lean, head: tilt forward. step: length of the stride (0 to 1).
     hair: bun bob short cap curls bald pony. top: coat tee dress. color, hairColor, legs: chalk colors. back: true turns the back. mood: eyes "open" "closed" "wide". mouth -1 to 1. sit: true */
  person(c, o) {
    const { x, y, h = 500, face = 1, lean = 0, head = 0, arm = [12, 18], arm2 = [-10, 12], step = 0.16, color = M.hero, hair = "bob", hairColor = M.ink, legs, top = "coat", back, reach, reach2, mood = "open", mouth = 0.2, wide = 1, loud = 0 } = o, ln = o.line ?? Math.max(4, h * 0.0098), u = h / 100;
    c.at(x, y, { s: u, sx: face }, () => {
      const rot = (px, py, a, ox, oy) => { const q = rad(a), C = Math.cos(q), S = Math.sin(q); return [ox + px * C - py * S, oy + px * S + py * C]; }, hip = [0, -43], up = (px, py) => rot(px, py, lean, hip[0], hip[1]), S = up(0, -31), HC = (() => { const n = up(0, -33); return rot(1.4, -13, lean * 0.6 + head, n[0], n[1]); })(), dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
      const joint = (from, [a, b]) => { const d = dir(a - lean * 0.3), e = [from[0] + d[0] * 16, from[1] + d[1] * 16], f = dir(a + b), g = [e[0] + f[0] * 15, e[1] + f[1] * 15]; return [from, e, g]; }, W = 7.4 * wide;
      /* reach: [x, y] in px of the drawing puts a hand exactly there, as far as the arm goes */
      const toward = (from, [tx, ty]) => { const q = [((tx - x) / u) * face, (ty - y) / u], dx = q[0] - from[0], dy = q[1] - from[1], L = Math.min(30.9, Math.hypot(dx, dy)), g = Math.atan2(dy, dx), b = Math.acos(clamp((256 + L * L - 225) / (32 * L), -1, 1)), e = [from[0] + Math.cos(g + b) * 16, from[1] + Math.sin(g + b) * 16]; return [from, e, [from[0] + Math.cos(g) * L, from[1] + Math.sin(g) * L]]; };
      const hand = (p) => { const [q] = [p]; const ring = Array.from({ length: 8 }, (_, i) => [q[0] + Math.cos(i * 0.785) * 3.3, q[1] + Math.sin(i * 0.785) * 3.3]); c.hide(ring); c.fill(ring, { w: Math.max(5, u * 1.6), press: 0.8 }); c.line(ring, { closed: true, w: ln * 0.85 }); };
      const A2 = reach2 ? toward(up(3.4, -28), reach2) : joint(up(3.4, -28), arm2), A1 = reach ? toward(up(-2.4, -28), reach) : joint(up(-2.4, -28), arm); c.limb(A2, W, { color, line: ln * 0.9, press: 0.44 }); hand(A2[2]);
      const leg = (dx, lift = 0) => { const f = [dx, -2.6 - lift], kn = [dx * 0.5 + 2.2, -22 - lift * 0.4]; c.limb([[dx * 0.16, -40], kn, f], 8 * wide, { line: ln * 0.9, thin: 0.35, color: legs, press: 0.5 }); const sh = [[f[0] - 3.4, 0.2], [f[0] - 3, -4.4], [f[0] + 2, -4.6], [f[0] + 8, -1.8], [f[0] + 8.4, 0.2]]; c.hide(sh, { round: false }); c.fill(sh, { round: false, w: Math.max(5, u * 1.7), press: 0.85, angle: 0 }); };
      leg(-26 * step - 3); leg(26 * step + 4, 0);
      const hem = top === "dress" ? -20 : top === "coat" ? -29 : -39, fl = (top === "dress" ? 15 : top === "coat" ? 12.4 : 9.6) * wide, body = [up(-7.4 * wide, -29.6), up(0, -32.4), up(7.2 * wide, -29.4), up(9.2 * wide, -14), [fl + lean * 0.05, hem], [0, hem + 1.6], [-fl, hem], up(-9.4 * wide, -14)];
      c.hide(body); c.fill(body, { color, w: Math.max(8, u * 2.5), press: 0.72, angle: -58 }); c.line(body, { closed: true, w: ln });
      if (!back) { c.line([up(-2, -31), up(3.6, -24), up(4.4, -13), [5, hem]], { w: ln * 0.8 }); if (top === "coat") { c.circle(...up(7, -16), 0.7, { w: ln * 0.9 }); c.circle(...up(7.4, -8), 0.7, { w: ln * 0.9 }); } }
      c.at(HC[0], HC[1], { rot: lean * 0.4 + head }, () => {
        const H = Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236) * 9.6, Math.sin(i * 0.5236) * 10.6]), neck = [[-3, 7], [3, 7], [3.4, 14], [-3.6, 14]]; c.hide(neck, { round: false }); c.line([[-3, 8], [-3.4, 13]], { w: ln * 0.8 }).line([[3, 9], [3.4, 13]], { w: ln * 0.8 });
        if (hair === "bun") { const b = [[-13, -10], [-9, -15], [-3, -14], [-4, -8], [-10, -6]]; c.hide(b); c.fill(b, { color: hairColor, w: u * 2, press: 0.86 }); c.line(b, { closed: true, w: ln * 0.7, color: hairColor }); } if (hair === "pony") { const b = [[-9, -6], [-17, -2], [-18, 9], [-13, 13], [-10, 3]]; c.hide(b); c.fill(b, { color: hairColor, w: u * 2, press: 0.86, angle: 70 }); }
        c.hide(H); if (!back) c.shade([[-9, -2], [-3, 3], [3, 9], [-3, 10], [-8, 6]], { w: u * 3, gap: u * 2, press: 0.3 }); c.line(back ? H : [[9.4, -3], [9.7, -0.4], [11.6, 2], [9.2, 3.4], [7.6, 8], [2, 10.8], [-5, 9.4], [-9, 4]], { w: ln, closed: !!back });
        const capShape = { bun: [[-9.8, 3], [-10.4, -5], [-5, -11.4], [3, -11.6], [9.2, -6.4], [8.4, -3.4], [2, -6.6], [-4, -3]], bob: [[-11, 11], [-11.6, -4], [-6, -11.6], [3, -12], [9.8, -6.6], [9, -2.6], [2.4, -6.4], [-3, -1], [-3.6, 10]], pony: [[-9.8, 3], [-10.4, -5], [-5, -11.4], [3, -11.6], [9.4, -6], [3, -7], [-4, -3]], short: [[-9.8, 0], [-10.4, -6], [-4, -12], [4, -12.4], [9.8, -7.6], [8, -5.4], [0, -6.4], [-6, -2]], curls: [[-11.6, 5], [-13, -4], [-8, -13], [1, -15], [9.6, -10.6], [9, -4], [2, -7], [-4, -2], [-6, 6]], cap: [[-9.8, -1], [-9.6, -7], [-3, -12.2], [5, -11.4], [9, -5.4], [16, -3.6], [9, -2.4], [0, -4]] }[hair];
        if (back && capShape) { const b = H.map(([a, b]) => [a * 1.06, b * 1.04]); c.fill(b, { color: hairColor, w: u * 2.3, press: 0.86, angle: 80 }); } else if (capShape) { c.cut(capShape); c.fill(capShape, { color: hairColor, w: Math.max(6, u * 1.9), press: 0.88, angle: hair === "bob" ? 80 : -20 }); c.line(capShape, { closed: true, w: ln * 0.8, color: hairColor }); if (hair === "curls") [[-11, 2], [-11, -7], [-4, -13], [4, -13], [9, -8]].forEach(([a, b]) => c.circle(a, b, 3.4, { w: ln * 0.9, color: hairColor })); }
        if (!back) { for (const ex of [2.3, 7.6]) mood === "closed" ? c.line([[ex - 1.5, 0], [ex, 0.9], [ex + 1.4, 0]], { w: ln * 0.9 }) : mood === "wide" ? c.line([[ex, -1.6], [ex + 0.1, 0.9]], { w: ln * 2.3, taper: 0, press: 0.97 }) : c.line([[ex, -1], [ex + 0.1, 0.5]], { w: ln * 1.6, taper: 0 }); c.line([[4.2 - (loud > 0.2 ? 0.4 : 0), 5.6 - mouth * 0.6], [5.6, 5.8 + mouth * 0.7 + loud * 1.4], [7.2, 5.4 - mouth * 0.6]], { w: ln * 0.85 }); if (o.brow !== undefined) c.line([[1, -3.6 - o.brow], [3.6, -4 + o.brow]], { w: ln * 0.8 }).line([[6.4, -4 + o.brow], [9, -3.6 - o.brow]], { w: ln * 0.8 }); }
      });
      c.limb(A1, W, { color, line: ln * 0.95, press: 0.8, angle: 30 }); hand(A1[2]); this.last = { hand: c.p(A1[2]), hand2: c.p(A2[2]), head: c.p(HC) }; if (o.hold) c.at(A1[2][0], A1[2][1], { s: 1 / u, sx: face }, () => o.hold(c)); if (o.hold2) c.at(A2[2][0], A2[2][1], { s: 1 / u, sx: face }, () => o.hold2(c));
    }); return this.last;
  },
  /* cat asleep, curled up. x, y = under the belly, s = width. Give it a live drawing and it breathes with k.t */
  cat(c, { x, y, s = 200, color = M.calm, t = 0, wake = 0 }) { const b = Math.sin((t / 3.4) * 6.283) * 0.025; c.at(x, y, { s: s / 100 }, () => { const B = [[-46, -2], [-48, -20], [-34, -38 - b * 200], [-4, -47 - b * 260], [28, -40 - b * 200], [47, -20], [44, -2], [0, 1]]; c.hide(B); c.fill(B, { color, w: s * 0.05, press: 0.7, angle: -30 }); c.line(B, { closed: true, w: 5 }); const T = [[44, -8], [58, -3], [30, 5], [-6, 4], [-22, 1]]; c.line(T, { w: s * 0.06, color, press: 0.95 }); c.at(-32, -17 + b * 40, { rot: -8 - wake * 10 }, () => { const H = [[-19, 4], [-20, -8], [-19, -22], [-10, -14], [0, -14], [9, -21], [12, -7], [11, 5], [-4, 12]]; c.hide(H); c.fill(H, { color, w: s * 0.045, press: 0.72, angle: 40 }); c.line(H, { closed: true, w: 5, wob: 0.7 }); c.line([[-15, -4], [-11.5, -1], [-7, -3.6]], { w: 8, color: M.deep, press: 0.98 }).line([[0, -4], [3.5, -1], [8, -3.6]], { w: 8, color: M.deep, press: 0.98 }).line([[-6, 2], [-3.6, 4], [-1, 2]], { w: 7, color: M.deep, press: 0.98 }); }); }); return this; },
  moon(c, { x, y, r = 80, color = M.ink }) { const arc = (cx, cy, q, a0, a1) => Array.from({ length: 15 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / 14); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }), P = [...arc(x, y, r, -52, -310), ...arc(x + r * 0.42, y - r * 0.06, r * 0.74, 78, 283)]; c.cut(P); c.fill(P, { round: false, color, w: r * 0.15, press: 0.8, angle: -30 }); c.poly(P, { w: Math.max(5, r * 0.07), color }); return this; },
  star(c, { x, y, r = 14, color = M.ink }) { c.line([[x - r, y], [x + r, y]], { w: 4, color }).line([[x, y - r], [x, y + r]], { w: 4, color }); return this; },
  /* clock: h and m move its hands */
  clock(c, { x, y, r = 120, h = 12, m = 0, color = M.bad }) { const R = Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * 0.3927) * r, y + Math.sin(i * 0.3927) * r]); c.hide(R); c.circle(x, y, r, { w: 11 }); c.circle(x, y, r * 0.9, { w: 4, press: 0.5 }); for (let i = 0; i < 12; i++) { const a = rad(i * 30), q = i % 3 ? 0.78 : 0.68; c.line([[x + Math.sin(a) * r * 0.85, y - Math.cos(a) * r * 0.85], [x + Math.sin(a) * r * q, y - Math.cos(a) * r * q]], { w: i % 3 ? 5 : 8 }); } const hd = (a, l, w) => c.line([[x - Math.sin(rad(a)) * r * 0.12, y + Math.cos(rad(a)) * r * 0.12], [x + Math.sin(rad(a)) * r * l, y - Math.cos(rad(a)) * r * l]], { w, color, press: 0.98, taper: 0, wob: 0.4 }); hd(h * 30 + m / 2, 0.44, 13); hd(m * 6, 0.68, 9); return this; },
  /* padlock: open 0 to 1 lifts the bow */
  padlock(c, { x, y, s = 100, color = M.bad, open = 0 }) { c.at(x, y, { s: s / 100 }, () => { const o = open * 22; c.line([[-26, -2], [-27, -38 - o], [0, -64 - o], [27, -38 - o], [26, open ? -20 - o : -2]], { w: Math.max(6, s * 0.12), color: M.ink }); const B = [[-40, 0], [40, -2], [42, 62], [-41, 64]]; c.hide(B, { round: false }); c.fill(B, { round: false, color, w: s * 0.13, press: 0.85 }); c.poly(B, { w: Math.max(5, s * 0.055) }); c.cut([[-7, 20], [0, 14], [7, 20], [4, 30], [7, 46], [-7, 46], [-4, 30]]); }); return this; },
  key(c, { x, y, s = 160, color = M.hero, rot = 0 }) { c.at(x, y, { s: s / 100, rot }, () => { c.circle(0, 0, 20, { w: s * 0.075, color }); c.line([[20, 0], [92, 1]], { w: s * 0.08, color, taper: 0 }).line([[74, 0], [74, 17]], { w: s * 0.07, color, taper: 0 }).line([[88, 0], [88, 22]], { w: s * 0.07, color, taper: 0 }); }); return this; },
  /* plate: a barbell plate seen from the side, lying flat. Stack them to show an amount */
  plate(c, { x, y, w = 110, h = 28, color = M.ink, press = 0.6 }) { const e = h * 0.3, P = [[x - w / 2, y - h + e], [x - w / 2 + e, y - h], [x + w / 2 - e, y - h], [x + w / 2, y - h + e], [x + w / 2, y - e], [x + w / 2 - e, y], [x - w / 2 + e, y], [x - w / 2, y - e]]; c.hide(P, { round: false }); c.fill(P, { round: false, color, w: 9, press, angle: -40 }); c.poly(P, { w: 5 }); c.line([[x - w * 0.36, y - h * 0.62], [x + w * 0.1, y - h * 0.64]], { w: 3.4 }); return this; },
  barbell(c, { x, y, w = 360, r = 60, color = M.calm, rot = 0 }) { c.at(x, y, { rot }, () => { c.line([[-w / 2, 0], [w / 2, 0]], { w: 9, taper: 0 }); for (const s of [-1, 1]) [[0.34, 1], [0.41, 0.72]].forEach(([p, k]) => { const a = s * w * p, P = [[a - 9, -r * k], [a + 9, -r * k], [a + 9, r * k], [a - 9, r * k]]; c.hide(P, { round: false }); c.fill(P, { round: false, color, w: 9, press: 0.8 }); c.poly(P, { w: 5 }); }); }); return this; },
  /* cup: a prize cup. x, y = under its foot */
  cup(c, { x, y, s = 120, color = M.hero }) { c.at(x, y, { s: s / 100 }, () => { const B = [[-28, -94], [28, -94], [25, -56], [10, -38], [-10, -38], [-25, -56]]; c.line([[-27, -86], [-46, -84], [-44, -62], [-22, -56]], { w: 6, color }).line([[27, -86], [46, -84], [44, -62], [22, -56]], { w: 6, color }); c.hide(B); c.fill(B, { color, w: s * 0.1, press: 0.88 }); c.line(B, { closed: true, w: 5 }); c.line([[0, -38], [0, -14]], { w: 9, color, taper: 0 }); c.fill([[-24, -14], [24, -14], [28, 0], [-28, 0]], { round: false, color, w: 9, press: 0.88 }); c.poly([[-24, -14], [24, -14], [28, 0], [-28, 0]], { w: 5 }); }); return this; },
  /* tally: n visitors, orders or errors as strokes in fives. Returns where it ended */
  tally(c, { x, y, n = 5, s = 60, color = M.ink, gap = 0.3 }) { const g = s * gap; for (let i = 0; i < n; i++) { const q = Math.floor(i / 5), X = x + q * g * 6.2 + (i % 5) * g; if (i % 5 === 4) c.line([[x + q * g * 6.2 - g * 0.6, y - s * 0.24], [X - g * 0.4, y - s * 0.8]], { w: s * 0.11, color }); else c.line([[X + s * 0.04, y - s], [X - s * 0.02, y]], { w: s * 0.11, color }); } return x + Math.ceil(n / 5) * g * 6.2; },
  lamp(c, { x, y, r = 90, cone = 0, wide = 420, color = M.hero }) { c.line([[x, -30], [x, y - r * 0.7]], { w: 5 }); if (cone) c.shade([[x - r * 0.9, y + 8], [x + r * 0.9, y + 8], [x + wide, y + cone], [x - wide, y + cone]], { round: false, color, w: 64, gap: 52, press: 0.12, angle: 80 }); const P = [[x - r, y], [x - r * 0.62, y - r * 0.56], [x, y - r * 0.76], [x + r * 0.62, y - r * 0.56], [x + r, y]]; c.hide(P); c.fill(P, { color, w: 13, press: 0.8 }); c.line(P, { w: 7 }).line([[x + r, y], [x - r, y + 2]], { w: 7 }); return this; },
  /* ground line with the side of the chalk under it */
  floor(c, { x0 = -40, x1 = 2400, y = 850, depth = 46, color = M.ink }) { if (depth) c.shade([[x0, y + 8], [x1, y + 4], [x1, y + depth], [x0, y + depth]], { round: false, w: 40, gap: 30, press: 0.2, angle: -8, color }); c.line([[x0, y], [(x0 + x1) / 2, y + 3], [x1, y - 2]], { w: 9 }); return this; },
  arrow(c, pts, o = {}) { c.line(pts, { w: 9, color: M.bad, ...o }); const n = pts.length, [a, b] = [pts[n - 2], pts[n - 1]], g = Math.atan2(b[1] - a[1], b[0] - a[0]), l = o.head ?? 36; c.line([[b[0] - Math.cos(g - 0.55) * l, b[1] - Math.sin(g - 0.55) * l], b, [b[0] - Math.cos(g + 0.6) * l, b[1] - Math.sin(g + 0.6) * l]], { w: 9, color: M.bad, ...o, straight: true }); return this; },
  /* hand: a big hand for close shots. The finger tips meet at x, y and the arm leaves towards angle rot (0 = to the right). s = 1 is about 430 px of hand */
  hand(c, { x, y, s = 1, rot = 35, flip = 1, sleeve = M.hero, arm = 900, flat }) { c.at(x, y, { s, rot, sy: flip }, () => {
    c.limb([[250, 6], [520, 0], [arm, -10]], 190, { thin: -0.25, color: sleeve, line: 9, fw: 26, press: 0.74 });
    const skin = (p, w) => { c.limb(p, w, { line: 8, thin: 0.12, color: M.ink, fw: 22, press: 0.36, angle: 60 }); const e = p[p.length - 1], q = p[p.length - 2], g = Math.atan2(e[1] - q[1], e[0] - q[0]), tip = [-90, -45, 0, 45, 90].map((a) => [e[0] + Math.cos(g + rad(a)) * w * 0.44, e[1] + Math.sin(g + rad(a)) * w * 0.44]); c.hide(tip); c.line(tip, { w: 8 }); c.shade([...p.map(([a, b]) => [a, b + w * 0.05]), ...[...p].reverse().map(([a, b]) => [a, b + w * 0.42])], { w: 15, gap: 11, press: 0.34 }); };
    const palm = [[130, -92], [220, -104], [292, -74], [292, 74], [220, 104], [130, 92], [104, 0]]; c.hide(palm); c.shade(palm, { w: 30, gap: 19, press: 0.42 }); c.line(palm, { closed: true, w: 9 });
    if (flat) { skin([[214, 96], [120, 132], [40, 130]], 50); for (const [i, l] of [[3, 96], [2, 132], [1, 146], [0, 116]]) skin([[190, -68 + i * 45], [60, -78 + i * 47], [60 - l, -66 + i * 44]], 48); }
    else { skin([[200, 76], [140, 92], [88, 78]], 44); skin([[204, 34], [120, 40], [56, 44]], 48); skin([[204, -14], [104, -22], [28, 10]], 50); skin([[206, -62], [100, -84], [8, -24]], 52); skin([[236, 84], [130, 118], [30, 62]], 54); }
    const K = [[262, -84], [318, -92], [322, 92], [262, 82]]; c.hide(K, { round: false }); c.fill(K, { round: false, w: 20, press: 0.8, angle: 86 }); c.poly(K, { w: 8 }); }); return this; },
};

/* ---------- Stub, the narrator: the end of a stick of chalk in its paper sleeve, with drawn arms and legs ----------
   stub(x, y, { id, s, vars: { arm, arm2, tilt, look, legs } })   x, y = where the feet stand. arm angles as for people: 0 down, 90 out, 180 up. look -1 to 1.
   He talks on his own. Move him with s.tween("#stub", { "--arm": 150 }) */
const stub = (x, y, o = {}) => { const s = o.s ?? 1, w = 320 * s, h = 330 * s; return chalk(x - w / 2, y - h + 16 * s, w, h, { id: "stub", boil: true, talk: true, z: 6, origin: "50% 95%", res: o.res, ...o, vars: { arm: 28, arm2: 24, tilt: 0, look: 0.3, blink: 0, wide: 0, ...(o.vars || {}) } }, (c, k) => c.at(w / 2, h - 16 * s, { s }, () => {
  const top = -58, lw = 6.4 * Math.sqrt(s), q = rad(k.tilt), T = (px, py) => [px * Math.cos(q) - (py - top) * Math.sin(q), top + px * Math.sin(q) + (py - top) * Math.cos(q)], limb = (sx, a) => { const p = T(sx * 36, -112), d = rad(a), e = [p[0] + sx * Math.sin(d) * 34, p[1] + Math.cos(d) * 34], f = rad(a + 26), g = [e[0] + sx * Math.sin(f) * 32, e[1] + Math.cos(f) * 32]; c.line([p, e, g], { w: lw }); c.circle(g[0], g[1], 5, { w: lw * 1.1 }); };
  c.line([[-16, top + 6], [-19, -28], [-20, -3], [-36, -1]], { w: lw }).line([[17, top + 6], [19, -28], [19, -3], [36, -1]], { w: lw }); limb(-1, k.arm2); limb(1, k.arm);
  c.solid((x) => { x.translate(0, top); x.rotate(q); x.translate(0, -top); const body = () => { x.beginPath(); x.moveTo(-39, top); x.lineTo(-38, -178); x.quadraticCurveTo(-36, -190, -22, -194); x.lineTo(26, -214); x.quadraticCurveTo(37, -215, 38, -204); x.lineTo(39, top); x.quadraticCurveTo(0, top + 13, -39, top); x.closePath(); };
    x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 12 * s; x.shadowOffsetX = 13 * s; x.shadowOffsetY = 7 * s; x.fillStyle = "#333"; body(); x.fill(); x.restore(); body(); x.fillStyle = "#f6f1e6"; x.fill(); x.save(); body(); x.clip();
    x.fillStyle = "#fffdf6"; x.beginPath(); x.moveTo(-40, -188); x.lineTo(40, -222); x.lineTo(40, -200); x.quadraticCurveTo(0, -176, -40, -170); x.closePath(); x.fill(); x.fillStyle = "rgba(90,74,60,.14)"; x.beginPath(); x.moveTo(-40, -172); x.quadraticCurveTo(0, -178, 40, -202); x.lineTo(40, -196); x.quadraticCurveTo(0, -172, -40, -166); x.fill();
    const r = rng(5); x.fillStyle = M.hero; x.beginPath(); x.moveTo(-42, -98); for (let i = 0; i <= 14; i++) x.lineTo(-42 + i * 6, -98 + Math.sin(i / 14 * 3.14) * 7 + (r() - 0.5) * 6); x.lineTo(42, top + 20); x.lineTo(-42, top + 20); x.fill(); x.fillStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.moveTo(-42, -80); x.quadraticCurveTo(0, -70, 42, -80); x.lineTo(42, -74); x.quadraticCurveTo(0, -64, -42, -74); x.fill();
    const g = x.createLinearGradient(-39, 0, 39, 0); g.addColorStop(0, "rgba(255,255,255,.25)"); g.addColorStop(0.42, "rgba(60,44,30,0)"); g.addColorStop(1, "rgba(48,34,26,.46)"); x.fillStyle = g; x.fillRect(-42, -220, 84, 190); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(80,64,50,${(r() * 0.2).toFixed(3)})`; x.fillRect(-40 + r() * 80, -214 + r() * 165, 0.8 + r() * 1.8, 0.8 + r()); } x.restore();
    const lx = k.look * 9; x.fillStyle = "#2b2724"; x.strokeStyle = "#2b2724"; x.lineWidth = 3.4; x.lineCap = "round"; for (const e of [-12, 13]) { x.beginPath(); if (k.blink > 0.5) { x.moveTo(e + lx - 5, -146); x.quadraticCurveTo(e + lx, -142, e + lx + 5, -146); x.stroke(); } else { x.ellipse(e + lx, -147, 4.4 + k.wide, 5.6 + k.wide * 1.4, 0, 0, 7); x.fill(); } } x.beginPath(); if (k.loud > 0.15) { x.ellipse(lx * 1.1 + 1, -126, 6, 2 + k.loud * 8, 0, 0, 7); x.fill(); } else { x.moveTo(lx * 1.1 - 6, -128); x.quadraticCurveTo(lx * 1.1 + 1, -123, lx * 1.1 + 8, -129); x.stroke(); } });
})); };

/* ---------- transitions need the next scene's wishes, for example circleAt: [x, y] ---------- */
const wish = (x) => Film.scenes.find((q) => q.id === x.next.dataset.scene) || {};
const rag = (n, amp, seed) => { const r = rng(seed); let v = 0; return Array.from({ length: n }, () => (v = v * 0.6 + (r() - 0.5) * amp)); };
const SWATH = () => thing("swath", 2300, 470, (c, w, h) => { const r = rng(9); c.lineCap = "round"; for (let i = 0; i < 150; i++) { const y = 40 + r() * (h - 80), e = Math.abs(y / h - 0.5) * 2, a = r() * 1900 - 100, l = 260 + r() * 900, z = Math.min(w - 10, a + l), lift = -34 - r() * 26, white = r() > 0.8; c.strokeStyle = white ? `rgba(240,240,232,${(0.03 + r() * 0.07).toFixed(3)})` : `rgba(8,14,14,${(0.05 + r() * 0.15 * (1 - e * 0.5)).toFixed(3)})`; c.lineWidth = white ? 3 + r() * 8 : 14 + r() * 46; c.beginPath(); c.moveTo(Math.max(10, a), y + 14); c.quadraticCurveTo((a + z) / 2, y + lift, z, y + 16); c.stroke(); } });
const CLOUD = (n) => thing("cloud" + n, 900, 900, (c) => { const r = rng(n * 7 + 2); for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 210, q = 120 + r() * 170, X = 450 + Math.cos(a) * d, Y = 450 + Math.sin(a) * d, g = c.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, M.ink + "66"); g.addColorStop(0.6, M.ink + "2c"); g.addColorStop(1, M.ink + "00"); c.fillStyle = g; c.fillRect(0, 0, 900, 900); } for (let i = 0; i < 2600; i++) { const a = r() * 6.3, d = r() ** 0.7 * 430; c.fillStyle = r() > 0.6 ? "rgba(255,255,255,.55)" : `rgba(30,34,34,${r() * 0.16})`; c.fillRect(450 + Math.cos(a) * d, 450 + Math.sin(a) * d, 1 + r() * 2.4, 1 + r() * 2); } });

/* a circle of chalk that grows or closes, drawn with the clip on the same beat */
const ring = (x, el, at, radius) => { const cv = x.top.querySelector("canvas"), g = cv.getContext("2d"); x.tick((t) => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080); if (t < 0) return; const { r, turn } = radius(t); el.style.clipPath = turn < 1 ? "circle(0px at 0px 0px)" : `circle(${Math.max(0, r - 4).toFixed(1)}px at ${at[0]}px ${at[1]}px)`; if (r < 3 || r > 2150) return;
  const pen = new Pen(3 + Math.floor(t * 8) % 3), [s, y] = SCRATCH(1920, 1080, 0); pen.circle(at[0], at[1], r, { w: 15 + r * 0.012, color: M.ink, press: 0.95, turn: 376 * turn + 0.5, wob: 1.6, gap: 0.004 }); press(y, pen, 1, { i: 0, k: 0 }); const [q, z] = SCRATCH(1920, 1080, 1); z.putImageData(bite(y, 1920, 1080), 0, 0); g.drawImage(q, 0, 0, 1920, 1080, 0, 0, 1920, 1080); }, { step: 24 }); };

/* a place wiped with a damp cloth: dark loose streaks with open ends, for words that must be easy to read */
const wiped = (w, h) => thing(`wiped${w}`, w, h, (c) => { const r = rng(21); c.lineCap = "round"; for (let i = 0; i < 46; i++) { const y = 16 + (i / 46) * (h - 32), e = Math.abs(y / h - 0.5) * 2, a = 14 + r() * (60 + 150 * e), z = w - 14 - r() * (60 + 170 * e), lift = (1 - e * 0.5) * 9; c.strokeStyle = M.deep; c.globalAlpha = (0.34 + r() * 0.36) * (1 - e * 0.45); c.lineWidth = 3 + r() * 14; c.beginPath(); c.moveTo(a, y + lift * 0.5); c.quadraticCurveTo(w * 0.45, y - lift, z, y - lift * 0.3 + (r() - 0.5) * 8); c.stroke(); } });

/* rows of a wipe: the cloth goes right, left, right. Returns where it is at p, 0 to 1 */
const WAVY = rag(60, 34, 12), ROWS = [[-30, 380], [330, 740], [690, 1110]];

world({
  air: "air-room", name: "Chalk wall",
  googleFonts: ["Patrick Hand"],
  fonts: ["400 50px 'Patrick Hand'"],
  step: 12,
  css: `
    #stage { background:${M.wall}; color:${M.ink}; font-family:'Patrick Hand',cursive }
    #stage canvas.ck { display:block; position:absolute; left:0; top:0 }
    #cap .said, #cap span { transition:none }
    #cap .patch { position:absolute; top:872px; height:128px }
    #cap p { position:absolute; left:290px; width:1340px; top:900px; text-align:center; font-size:52px; line-height:68px; letter-spacing:.4px; color:${M.ink}; -webkit-mask-image:${Kit.texture("chalk", { dust: 9000, size: 420 })} }
    #cap span { opacity:.6 } #cap span.said { opacity:1 }
  `,
  /* a scene can say: board: 2 (another worn board), ledge: false (close shots) */
  ground: (s) => layer(1, board(s.def.board ?? s.index % 3)) + (s.def.ledge === false ? "" : layer(1.06, ledge())),
  /* a wiped place on the board, with the words written on it */
  caption: (words) => { const n = words.replace(/<[^>]+>/g, "").length, w = [620, 860, 1100, 1340, 1560].find((v) => v > n * 22 + 190) || 1560; return `<div class="patch" style="left:${960 - w / 2}px;width:${w}px">${wiped(w, 128)}</div><p>${words}</p>`; },
  captionLetters: 58, captionWords: true,
  enter: "draw", leave: "rub", transition: "travel",

  moves: {
    /* drawn stroke by stroke. with: "#hand" makes that thing go with the tip, stick: true lets a stick of chalk do it (color too) */
    draw: (s, el, t, o) => { const list = [...el.querySelectorAll("canvas.ck")], d = o.for ?? 0.9; if (!list.length) return Film.moves.draw(s, el, t, o); if (o.stick) { el.insertAdjacentHTML("afterend", stick(0, 0, { id: Kit.uid("st"), rot: -38, z: 8, color: o.stick === true ? M.ink : o.stick })); const q = el.nextElementSibling; for (const c of list) (c._with ||= []).push(q); s.show(q, t - 0.02).hide(q, t + d + 0.12); } if (o.with) for (const c of list) (c._with ||= []).push(...s.all(o.with)); s.tween(list.map((c) => c.parentElement), { "--draw": [0, 1] }, { at: t, for: d, ease: "linear", step: 0 }); return { contact: t, sound: d > 1.1 ? SOUND.write : SOUND.line }; },
    /* a quick angry or happy scribble */
    scrawl: (s, el, t, o) => { const d = o.for ?? 0.36; s.tween([...el.querySelectorAll("canvas.ck")].map((c) => c.parentElement), { "--draw": [0, 1] }, { at: t, for: d, ease: "out", step: 0 }); s.tween(el, { rot: [s.actor(el).base.rot - 1.4, s.actor(el).base.rot] }, { at: t, for: d, ease: "settle" }); return { contact: t }; },
    /* heavy: falls, lands with a small squash and throws dust */
    clank: (s, el, t, o) => { const d = o.for ?? 0.3, r = s.actor(el).base.rot; s.tween(el, { y: [-(o.dist ?? 520), 0], rot: [r + (o.turn ?? 4), r] }, { at: t, for: d, ease: "fall" }); s.tween(el, { scaleY: [0.93, 1] }, { at: t + d, for: 0.2, ease: "out" }); puffAt(s, el, t + d, o); return { contact: t + d }; },
    /* hangs on a nail and swings out */
    hang: (s, el, t, o) => { const r = s.actor(el).base.rot; el.style.transformOrigin = o.origin || "50% 0"; s.tween(el, { rot: [r + (o.turn ?? 26), r] }, { at: t, for: o.for ?? 1.7, ease: (p) => (p >= 1 ? 1 : 1 - Math.exp(-4.4 * p) * Math.cos(15 * p)) }); return { contact: t + 0.05 }; },
    /* jumps in from one side in a bow. from: "left" or "right", dist */
    hop: (s, el, t, o) => { const d = o.for ?? 0.5, k = o.from === "right" ? 1 : -1, w = o.dist ?? 300; s.tween(el, { x: [k * w, 0] }, { at: t, for: d, ease: "linear" }); s.tween(el, { y: [0, -(o.high ?? 120)] }, { at: t, for: d / 2, ease: (p) => 1 - (1 - p) ** 2 }).tween(el, { y: [-(o.high ?? 120), 0] }, { at: t + d / 2, for: d / 2, ease: "fall" }); s.tween(el, { scaleY: [0.9, 1], scaleX: [1.06, 1] }, { at: t + d, for: 0.22, ease: "out" }); return { contact: t + d }; },
    /* tapped on the board: there at once, a little too big, with dust */
    tap: (s, el, t, o) => { s.tween(el, { scale: [1.14, 1] }, { at: t, for: 0.14, ease: "out" }); puffAt(s, el, t, { n: 34, ...o }); return { contact: t }; },
    /* walks in with small steps. from, dist, steps */
    walk: (s, el, t, o) => { const d = o.for ?? 1.4, n = o.steps ?? 4, k = o.from === "right" ? 1 : -1, r = s.actor(el).base.rot; s.tween(el, { x: [k * (o.dist ?? 700), 0] }, { at: t, for: d, ease: "linear" }); for (let i = 0; i < n; i++) { const q = d / n; s.tween(el, { y: [0, -16], rot: [r, r - 2 * (i % 2 ? 1 : -1)] }, { at: t + i * q, for: q / 2, ease: "out" }).tween(el, { y: [-16, 0], rot: r }, { at: t + i * q + q / 2, for: q / 2, ease: "in" }); if (i) s.sound(SOUND.step[i % SOUND.step.length], t + i * q, { el, db: -9 }); } return { contact: t + d }; },
    /* out: rubbed away by the cloth, a ghost stays. with: "#hand" goes along, cloth: false shows no cloth */
    rub: (s, el, t, o) => { const d = o.for ?? 0.9, list = [...el.querySelectorAll("canvas.ck")]; if (o.with) for (const c of list) (c._rubWith ||= []).push(...s.all(o.with)); else if (o.cloth !== false) { el.insertAdjacentHTML("afterend", cloth(0, 0, { id: Kit.uid("cl"), z: 8 })); const q = el.nextElementSibling; for (const c of list) (c._rubWith ||= []).push(q); s.show(q, t).hide(q, t + d + 0.1); } s.tween(list.map((c) => c.parentElement), { "--rub": [0, 1] }, { at: t, for: d, ease: "soft", step: 0 }); return { contact: t, end: 1e6 }; },
    /* out: goes to dust and falls */
    crumble: (s, el, t, o) => { const d = o.for ?? 0.5; s.tween(el, { scaleY: [1, 0.12], opacity: [1, 0] }, { at: t, for: d, ease: "in" }); el.style.transformOrigin = "50% 100%"; puffAt(s, el, t + d * 0.35, { n: 160, for: 1.1, ...o }); return { contact: t + 0.1, end: t + d }; },
  },

  transitions: {
    /* the camera goes along the wall to the next board: same story, next moment */
    travel: { time: 1.4, sound: { id: "chalk-roll", at: 0.05, db: -8 }, html: () => `<div id="tpost">${post(-150, { w: 150 })}</div>`, run(x) { const o = { for: 1.4, step: 0, ease: "inOut" }; x.tween(x.prev, { x: [0, -2070] }, o).tween(x.next, { x: [2070, 0] }, o).tween("#tpost", { x: [2070, 0] }, o); } },
    /* the wet cloth wipes in three passes and the new drawing is there: that is over, now this */
    cloth: { time: 1.6, sound: [{ id: "chalk-wipe1", at: 0.05 }, { id: "chalk-wipe2", at: 0.5 }, { id: "chalk-wipe3", at: 0.94 }], html: () => range(3, (i) => `<div class="pc sw" style="left:-180px;top:${ROWS[i][0] - 30}px">${SWATH()}</div>`) + piece(-300, -300, 620, 430, { id: "bigcloth" }, clothArt(620, 432)),
      run(x) { x.over(x.prev); const sw = [...x.top.querySelectorAll(".sw")], cl = x.$("#bigcloth"), e = [0, 1, 2].map((i) => rag(12, 46, i + 4)); x.tick((t) => {
        const q = clamp(t / 1.32) * 3, row = Math.min(2, Math.floor(q)), p = soft(q - row), go = row % 2 ? 1 - p : p, X = -260 + go * 2440, pts = [];
        if (q >= 3) x.prev.style.clipPath = "inset(0 0 100% 0)"; else { const y0 = row ? ROWS[row - 1][1] - 26 : -20, y1 = ROWS[row][1] - 26, side = e[row]; const edge = side.map((v, i) => [X + v, y0 + ((y1 - y0) * i) / 11]), wave = (y, a, b) => WAVY.map((v, i) => [a + ((b - a) * i) / (WAVY.length - 1), y + v]).filter((v) => (a < b ? v[0] < b - 40 : v[0] > b + 40)); const top = (x0, x1) => (row ? wave(y0, x0, x1) : [[x0, y0]]); if (row % 2) pts.push(...top(-20, X), ...edge, ...wave(y1, X, 1940), [1940, y1], [1940, 1100], [-20, 1100]); else pts.push(...top(1940, X), ...edge, ...wave(y1, X, -20), [-20, y1], [-20, 1100], [1940, 1100]); x.prev.style.clipPath = `polygon(${pts.map((v) => `${v[0].toFixed(0)}px ${v[1].toFixed(0)}px`).join(",")})`; }
        sw.forEach((el, i) => { const u = clamp(q - i), k = -180 + 2300, a = -260 + (i % 2 ? 1 - soft(u) : soft(u)) * 2440 + 180; el.style.clipPath = i % 2 ? `inset(0 0 0 ${clamp(a, 0, k)}px)` : `inset(0 ${clamp(2300 - a, 0, 2300)}px 0 0)`; el.style.opacity = u <= 0 ? 0 : (1 - clamp((t - (i + 1) * 0.44) / (1.52 - (i + 1) * 0.44)) ** 1.5).toFixed(3); });
        cl.style.transform = `translate(${(X - 20).toFixed(0)}px,${((ROWS[row][0] + ROWS[row][1]) / 2 + 100 + Math.sin(p * 9) * 14).toFixed(0)}px) rotate(${(row % 2 ? 9 : -8) + Math.sin(p * 7) * 4}deg)`; cl.style.opacity = q >= 3 ? 0 : 1; }, { step: 0 }); } },
    /* the board goes up on its rails and another one is below: a new chapter */
    rails: { time: 1.3, sound: [{ id: "chalk-roll", at: 0.05, db: -3 }, { id: "chalk-thud", at: 1.0, db: -4 }], html: () => `<div id="gap">${piece(-200, 1080, 2320, 130, {}, ledge({ y: 0 }))}</div>` + post(-96, { w: 150 }) + post(1866, { w: 150 }), run(x) { const o = { for: 1.12, step: 0, ease: (p) => (p < 0.86 ? 0.5 * (1 - Math.cos((Math.PI * p) / 0.86)) * 1.012 : 1.012 - 0.012 * soft((p - 0.86) / 0.14)) }; x.tween(x.prev, { y: [0, -1180] }, o).tween(x.next, { y: [1180, 0] }, o).tween("#gap", { y: [0, -1180] }, o); for (const p of x.top.querySelectorAll(":scope > .pc")) { const r = p.offsetLeft > 900; x.tween(p, { x: [r ? 150 : -150, 0] }, { for: 0.22, step: 0, ease: "out" }).tween(p, { x: r ? 150 : -150 }, { at: 1.08, for: 0.22, step: 0, ease: "in" }); } } },
    /* a sleeve drags over the drawing: a mistake, a mess, somebody in a hurry */
    smear: { time: 1.1, sound: { id: "chalk-wipe3", at: 0.12 }, copies: { n: 5 }, html: () => chalk(0, 0, 1000, 1500, { id: "sleeve", seed: 4 }, (c) => Chalk.hand(c, { x: 460, y: 250, s: 1.7, rot: 80, arm: 1500, sleeve: M.calm })),
      run(x) { const sl = x.$("#sleeve"), cp = [0, 1, 2, 3, 4].map((i) => x.$(x.copy(i))), e = rag(14, 90, 8); paint(sl.querySelector("canvas"), x, x.t0); cp.forEach((c) => x.top.append(c)); x.top.append(sl); x.tick((t) => { const p = soft(t / 0.92), X = -520 + p * 3000, fade = clamp((t - 0.55) / 0.5); cp.forEach((c, i) => { const edge = (dx, k) => e.map((v, j) => [X + v * k + dx - (j - 7) * 16, -20 + (j * 1120) / 13]), poly = i ? [...edge(120, 1), ...edge(-560 - i * 170, 2.4).reverse()] : [...edge(120, 1), [2600, 1100], [2600, -20]]; c.style.transform = `translate(${i * 74}px,${i * 9}px)`; c.style.opacity = i ? ((0.5 - i * 0.08) * (1 - fade)).toFixed(3) : 1; c.style.clipPath = `polygon(${poly.map((v) => `${(v[0] - (i * 74)).toFixed(0)}px ${v[1].toFixed(0)}px`).join(",")})`; }); sl.style.transform = `translate(${(X - 330).toFixed(0)}px,${(20 - Math.sin(p * 3.1) * 60).toFixed(0)}px) rotate(${(-10 + p * 18).toFixed(2)}deg)`; }, { step: 0 }); } },
    /* a circle is drawn round one spot and opens into the next scene: look closer. The next scene says circleAt: [x, y], circleR: 130 */
    circle: { time: 1.5, sound: [{ id: "chalk-line1", at: 0.05 }, { id: "chalk-wipe2", at: 0.66, db: -8 }], html: () => `<canvas width="1920" height="1080"></canvas>`, run(x) { const w = wish(x), at = w.circleAt || [960, 480], r0 = w.circleR ?? 130; ring(x, x.next, at, (t) => ({ turn: soft(t / 0.55), r: t < 0.68 ? r0 : r0 + (2160 - r0) * ((t - 0.68) / 0.8) ** 2.2 })); } },
    /* the circle closes on one last thing and the clean board is behind it: the end, or a thought put away. closeAt: [x, y] of the old scene */
    close: { time: 1.4, sound: [{ id: "chalk-wipe1", at: 0.05, db: -7 }, { id: "chalk-tap2", at: 1.12 }], html: () => `<canvas width="1920" height="1080"></canvas>`, run(x) { x.over(x.prev); ring(x, x.prev, wish(x).closeAt || [960, 480], (t) => ({ turn: 1, r: t < 0.75 ? 2160 - 1980 * (1 - (1 - t / 0.75) ** 2.4) : t < 0.98 ? 180 : 180 * (1 - ((t - 0.98) / 0.2) ** 2) })); } },
    /* the board turns over on its pivots: the other side of the story */
    turn: { time: 1.3, sound: [{ id: "chalk-roll", at: 0.02, db: -6 }, { id: "chalk-thud", at: 1.08, db: -7 }], run(x) { x.tween(x.prev, { rx: [0, 90], scale: [1, 0.93], bright: [1, 0.55] }, { for: 0.6, ease: "in", step: 0 }).hide(x.prev, 0.6).show(x.next, 0.6).tween(x.next, { rx: [-90, 0], scale: [0.93, 1], bright: [1.25, 1] }, { at: 0.6, for: 0.66, ease: (p) => 1 - Math.exp(-5.2 * p) * Math.cos(7 * p) * (1 - p), step: 0 }); } },
    /* two dusters clap, the cloud takes the picture and settles: time goes by */
    clap: { time: 1.8, sound: [{ id: "chalk-thud", at: 0.34, db: -2 }, { id: "chalk-wipe2", at: 0.4, db: -6 }], html: () => range(12, (i) => `<div class="pc cl" style="left:${-250 + (i % 4) * 480}px;top:${-260 + Math.floor(i / 4) * 330}px">${CLOUD(i % 3)}</div>`) + piece(520, 330, 300, 150, { id: "da", style: "zoom:1.8" }, dusterArt()) + piece(270, 360, 300, 150, { id: "db", style: "zoom:1.8" }, dusterArt()), run(x) { x.$("#da").style.cssText = x.$("#db").style.cssText = "left:0;top:0;width:300px;height:150px;transform-origin:150px 116px"; x.show(x.next, 0.78).hide(x.prev, 0.78);
      const cl = [...x.top.querySelectorAll(".cl")], a = x.$("#da"), b = x.$("#db"), r = rng(6), v = cl.map(() => [r(), r() - 0.5, r()]); x.tick((t) => { const h = t < 0.34 ? 1 - (t / 0.34) ** 2 : clamp((t - 0.42) / 0.36) ** 2 * 1.9, sh = t > 0.34 && t < 0.46 ? 1 : 0; a.style.transform = `translate(${(810 + h * 1250).toFixed(0)}px,${(370 - h * 160).toFixed(0)}px) rotate(${90 + h * 26}deg) scale(1.9)`; b.style.transform = `translate(${(560 - h * 1250).toFixed(0)}px,${(376 - h * 120 + sh * 4).toFixed(0)}px) rotate(${-90 - h * 24}deg) scale(1.9)`;
        cl.forEach((el, i) => { const g = clamp((t - 0.34) / 0.4), out = clamp((t - 0.82 - v[i][2] * 0.2) / 0.76), cx = -250 + (i % 4) * 480 + 450, cy = -260 + Math.floor(i / 4) * 330 + 450, k = 1 - (1 - g) ** 3; el.style.transform = `translate(${((960 - cx) * (1 - k) + v[i][1] * 120 * out).toFixed(0)}px,${((450 - cy) * (1 - k) + out * out * 260).toFixed(0)}px) scale(${(0.15 + k * 1.15 + out * 0.2).toFixed(3)}) rotate(${(v[i][0] * 360).toFixed(0)}deg)`; el.style.opacity = g <= 0 ? 0 : (1 - soft(out)).toFixed(3); }); }, { step: 0 }); } },
  },

  sounds: { draw: ["chalk-line1", "chalk-line2", "chalk-line3"], scrawl: "chalk-line3", clank: ["chalk-clank1", "chalk-clank2", "chalk-clank3"], hang: "chalk-clank2", hop: ["chalk-tap1", "chalk-tap2", "chalk-tap3"], tap: ["chalk-tap1", "chalk-tap2", "chalk-tap3"], walk: "chalk-tap2", rub: ["chalk-wipe1", "chalk-wipe2", "chalk-wipe3"], crumble: "chalk-wipe2" },

  /* every drawing gets its brush here, after the scene has said what happens */
  every(s) { for (const cv of s.root.querySelectorAll("canvas.ck")) { const d = DRAWN[cv.dataset.k], a = s.actor(cv.parentElement), ends = Object.entries(a.tracks).filter(([k]) => k.startsWith("--")).flatMap(([, l]) => l.map((q) => q.t0 - s.t0 + q.len)), live = d.o.boil || d.o.live || d.o.talk, quick = !live && (a.tracks["--draw"] || a.tracks["--rub"] || a.tracks["--go"]); s.tick((t) => t >= 0 && paint(cv, s, s.t0 + t), { at: 0, to: live ? s.dur + 3 : ends.length ? Math.max(...ends) + 0.1 : 0.05, step: quick ? 24 : 12 }); } },
  /* gives back the memory of scenes that are over, so a long film stays light */
  frame(t, act) { for (const a of Film.acts) { if (Math.abs(a.index - act.index) < 2 || !a.root._used) { if (a === act) a.root._used = true; continue; } a.root._used = false; for (const cv of a.root.querySelectorAll("canvas.ck")) { cv.width = cv.height = 1; cv._key = cv._s = null; } for (const k of a.ticks) k.last = null; if (a.trans && a.trans.frozen) { a.trans.top.querySelectorAll(".copy > .shot").forEach((q) => q.remove()); a.trans.frozen = false; } } return ""; },
});
const SOUND = { line: ["chalk-line1", "chalk-line2", "chalk-line3"], write: ["chalk-line3", "chalk-line1"], step: ["chalk-tap1", "chalk-tap3", "chalk-tap2"] };
/* dust under a thing at the moment it lands */
function puffAt(s, el, t, o = {}) { if (o.dust === false) return; const h = el.offsetHeight, y = el.offsetTop + h; el.insertAdjacentHTML("afterend", dust(el.offsetLeft + el.offsetWidth / 2, y - (o.up ?? 8), { w: el.offsetWidth, n: o.n ?? 60, seed: Math.round(t * 50) + 3, color: o.color })); s.tween(el.nextElementSibling, { "--go": [0, 1] }, { at: t, for: o.for && o.n ? o.for : 0.8, ease: "out", step: 0 }); }
/* mascot(picture, x, y, w, h, { id, rim, flat }): a user's transparent picture as a coloured chalk drawing. The grain of the board shows through it.
   flat: true gives one ink and a dark ground, like a drawing in white chalk. w and h are the size of the picture on the stage */
const mascotGrain = () => (THINGS._grain ||= (() => { const [c, x] = sheetOf(512, 512), d = x.createImageData(512, 512); for (let i = 0; i < 262144; i++) { const v = TOOTH[i] / 255; d.data[i * 4 + 3] = 255 * clamp((0.9 - v) / 0.12); } x.putImageData(d, 0, 0); return `url(${c.toDataURL("image/png")})`; })());
const mascot = (src, x, y, w, h, o = {}) => piece(x, y, w, h, { origin: "50% 100%", z: 3, ...o }, `<div style="position:absolute;inset:-14px;padding:14px;-webkit-mask:${mascotGrain()} 0 0/420px;mask:${mascotGrain()} 0 0/420px">${cutout(src, w, { border: o.rim ?? 9, color: M.ink, ...(o.flat ? { inks: [M.ground, M.ink] } : {}) })}</div>`);

/* somebody who is already on the board walks dx pixels further: walkBy(s, "#stub", { at: "word", dx: 280, for: 1.4, from: 0 }) */
function walkBy(s, sel, { at = 0, dx = 300, for: d = 1.4, from = 0, steps = 4, db = -9 } = {}) { const t = s.time(at), el = s.$(sel); s.tween(el, { x: [from, from + dx] }, { at: t, for: d, ease: "inOut" }); for (let i = 0; i < steps; i++) { const q = d / steps; s.tween(el, { y: [0, -14] }, { at: t + i * q, for: q / 2, ease: "out" }).tween(el, { y: [-14, 0] }, { at: t + i * q + q / 2, for: q / 2, ease: "in" }); s.sound(SOUND.step[i % 3], t + (i + 1) * q, { db }); } }
