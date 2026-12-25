/* "Loud": a street poster campaign that moves. Everything is painted on one canvas per scene, as a pure function of the scene's time.
   A shot is a function (x, t) with t in seconds of the scene. A scene has draw: poster and shots: (s) => [[start, (x, t) => {...}], ...]. Shots change by a hard cut. */
const MOODS = {
  tomato: { main: "#ff3d1f", cream: "#f7ecd9", black: "#15110e", pop: "#d9ff3c", paper: "#fffaf0", cloth: "#2a55b4" },
  pool: { main: "#1f4bff", cream: "#eaf2f4", black: "#0c1030", pop: "#ffd21f", paper: "#fbfdfb", cloth: "#ff5a3c" },
  lime: { main: "#b7e800", cream: "#f3f0ff", black: "#1d0f33", pop: "#ff4fa0", paper: "#ffffff", cloth: "#5b2bd9" },
};
const INK = MOODS[Film.info.mood] || MOODS.tomato;
const FACE = "'Gasoek One'";

/* ---- time ---- */
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, p) => a + (b - a) * p;
const prog = (t, at, d) => cl((t - at) / d), outE = (p) => 1 - (1 - p) ** 4, inE = (p) => p * p * p, ioE = (p) => p * p * (3 - 2 * p);
const backE = (p, s = 1.9) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
const ring = (t, at, f = 5, d = 7) => (t < at ? 0 : Math.exp(-d * (t - at)) * Math.sin((t - at) * f * Math.PI * 2));          /* 0, swings, 0 */
const land = (t, at, f = 4, d = 9) => (t < at ? 0 : Math.exp(-d * (t - at)) * Math.cos((t - at) * f * Math.PI * 2));          /* 1 at contact, then rings out */
const shake = (x, t, hits) => { let a = 0; for (const [at, k] of hits) if (t >= at) a += k * Math.exp(-11 * (t - at)); x.translate(Kit.noise(t * 26, 3) * a, Kit.noise(t * 26, 9) * a); x.rotate(Kit.noise(t * 20, 5) * a * 0.0004); };
const cam = (x, z, fx = 960, fy = 540, rot = 0) => { x.translate(fx, fy); x.rotate((rot * Math.PI) / 180); x.scale(z, z); x.translate(-fx, -fy); };
const field = (x, c) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = c; x.fillRect(0, 0, 1920, 1080); x.restore(); };

/* ---- letters: every one is an object with its own box, filled edge to edge ---- */
const inkOf = {}, scratchX = document.createElement("canvas").getContext("2d");
const glyph = (ch) => (inkOf[ch] ||= (() => { scratchX.font = `400px ${FACE}`; const m = scratchX.measureText(ch); return { l: m.actualBoundingBoxLeft, a: m.actualBoundingBoxAscent, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent }; })());
const boxes = (str, X, Y, W, H, gap = 14) => { const g = [...str].map((c) => (c === "'" ? 90 : c === "!" ? 120 : glyph(c).w)), sum = g.reduce((a, b) => a + b, 0), k = (W - gap * (g.length - 1)) / sum; let at = X; return g.map((w, i) => { const b = { ch: str[i], x: at, y: Y, w: w * k, h: H, i }; at += w * k + gap; return b; }); };
/* o: rim (px of paper around it), sx sy (from the bottom), rot, dx dy, bend (px the top goes sideways, the foot stays) */
function letter(x, b, col, o = {}) {
  const g = glyph(b.ch), quote = b.ch === "'", H = quote ? b.h * 0.36 : b.h, foot = quote ? b.y + H : b.y + b.h;
  x.save(); x.translate(b.x + b.w / 2 + (o.dx || 0), foot + (o.dy || 0)); if (o.rot) x.rotate((o.rot * Math.PI) / 180); x.scale(o.sx ?? 1, o.sy ?? 1);
  const put = (y) => { y.fillStyle = col; y.font = `400px ${FACE}`; y.scale(b.w / g.w, H / g.h); if (o.rim) { y.strokeStyle = INK.paper; y.lineJoin = 'round'; y.lineWidth = (o.rim * 4) / (b.w / g.w + H / g.h); y.strokeText(b.ch, g.l, g.a - g.h); } y.fillText(b.ch, g.l, g.a - g.h); };
  if (!o.bend) { x.translate(-b.w / 2, 0); put(x); }
  else { /* painted flat, then moved row by row on whole pixels, so no hairline shows */
    const m = 30, side = Math.ceil(Math.abs(o.bend)) + m, W = Math.ceil(b.w) + side * 2, T = Math.ceil(H) + m * 2, [c, y] = pad("flat", W, T), [d, z] = pad("bent", W, T); y.save(); y.translate(side, m + H); put(y); y.restore();
    for (let i = 0; i < T; i += 2) { const u = cl((m + H - i) / H, 0, 1.05); z.drawImage(c, 0, i, W, 2, o.bend * u * u, i, W, 2); }
    x.drawImage(d, -b.w / 2 - side, -m - H); }
  x.restore();
}
const word = (x, str, X, Y, W, H, col, f, gap) => boxes(str, X, Y, W, H, gap).forEach((b) => { const o = f ? f(b.i, b) : {}; if (o) letter(x, b, o.col || col, o); });
/* small type, set as it is */
const small = (x, str, X, Y, size, col, align = "left") => { x.fillStyle = col; x.font = `${size}px ${FACE}`; x.textAlign = align; x.fillText(str, X, Y); x.textAlign = "left"; };

/* ---- hand-cut shapes and halftone ---- */
function burst(x, X, Y, r, col, { n = 14, inner = 0.68, seed = 3, rot = 0 } = {}) { const q = rng(seed); x.save(); x.translate(X, Y); x.rotate(rot); x.fillStyle = col; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + (q() - 0.5) * 0.1, d = r * (i % 2 ? inner * (0.92 + q() * 0.16) : 0.9 + q() * 0.18); x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); x.fill(); x.restore(); }
function dots(x, X, Y, R, col, { step = 34, max = 0.62, pow = 1 } = {}) { x.fillStyle = col; x.beginPath(); const c = Math.cos(0.42), s = Math.sin(0.42), n = Math.ceil(R / step); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = Math.hypot(i, j) * step; if (d > R) continue; const r = step * max * (1 - d / R) ** pow; if (r < 1.2) continue; const px = X + (i * c - j * s) * step, py = Y + (i * s + j * c) * step; x.moveTo(px + r, py); x.arc(px, py, r, 0, 7); } x.fill(); }
/* scraps of paper thrown from a point: they fly, turn and fall */
function scraps(x, t, at, X, Y, cols, { n = 26, seed = 5, power = 1500, up = 0.5 } = {}) { if (t < at) return; const q = rng(seed), u = t - at; for (let i = 0; i < n; i++) { const a = -Math.PI * (up - 0.5 + q()), v = power * (0.45 + q() * 0.8), w = 24 + q() * 62, h = 18 + q() * 40, sp = (q() - 0.5) * 16, c = cols[i % cols.length], k = (1 - Math.exp(-2.2 * u)) / 2.2; const px = X + Math.cos(a) * v * k, py = Y + Math.sin(a) * v * k + 900 * u * u * 0.6; const e = [q(), q(), q(), q()]; x.save(); x.translate(px, py); x.rotate(sp * u + i); x.scale(1, Math.cos(u * (5 + e[0] * 7) + i) * 0.75 + 0.25); x.fillStyle = c; x.beginPath(); x.moveTo(-w / 2, -h / 2 + e[0] * 12); x.lineTo(w / 2 - e[1] * 14, -h / 2); x.lineTo(w / 2, h / 2 - e[2] * 12); x.lineTo(-w / 2 + e[3] * 16, h / 2); x.fill(); x.restore(); } }

/* ---- the figure: a cut-out that bends. Columns move the arms, rows bend the body, so there is never a seam ----
   Your own:      figure("host", "images/host.png", { cx: 741, feet: 1757, neck: 520, arm: [553, 931, 1000], brows: [[668, 746, 336, 324, 300], [768, 838, 322, 346, 300]] })
   From the Cast: person("host", { pose: "cheer", wear: "apron", hair: "bun" })     printed in three inks, for a film without pictures
   Call them at the top of scenes.js, one name for each pose. Measured in pixels of the picture: cx = between the feet, feet = the soles, neck = the collar,
   arm = [where the left arm leaves the body, where the right one does, how low the hands may hang], brows = for each eyebrow [from x, to x, height at from, height at to, top edge]. */
const PIC = {}, TINTED = {}, FIG = {};
const figure = (name, file, m = {}) => { FIG[name] = { cx: 741, feet: 1757, neck: 520, ...m, file }; };
const person = (name, o = {}, m = {}) => { FIG[name] = { cx: 741, feet: 1757, neck: 520, ...m, cast: { turn: "front", ...o } }; };
/* a Cast figure as a print: flat inks, one coarse halftone for the shadow side, a fat uneven outline. 1482 x 1842 */
function printFigure(o, cloth = INK.cloth) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), S = 2.62, w = (c.width = 1482), h = (c.height = 1842), ink = { skin: "#c97a4a", hair: INK.black, top: cloth, "top-dark": INK.black, legs: INK.black, shoes: INK.main, light: INK.paper, dark: INK.black, metal: INK.pop, accent: INK.pop, ...o.ink };
  const parts = Cast.person(o); x.lineJoin = x.lineCap = "round"; x.translate(741, 1757); x.scale(S, S);
  for (const p of parts) { const d = new Path2D(p.d); if (p.kind === "line") { x.strokeStyle = ink[p.role] || INK.black; x.lineWidth = 5; x.stroke(d); continue; }
    x.fillStyle = ink[p.role] || INK.black; if (/head|body|arm|leg|apron|hair|sleeve|hand|neck/.test(p.name)) { x.strokeStyle = INK.black; x.lineWidth = 6; x.stroke(d); } x.fill(d);
    if (/^(skin|top|light|accent|legs)$/.test(p.role) && !/eye|collar|neck|head|ear/.test(p.name)) { x.save(); x.clip(d); x.fillStyle = p.role === "legs" ? "rgba(255,250,240,.2)" : p.role === "light" ? INK.main : INK.black; const a = 9; for (let i = -40; i < 40; i++) for (let j = -76; j < 4; j++) { const X = (i + (j % 2) / 2) * a, Y = j * a * 0.87, r = (cl((X + 26) / 150) + cl((Y + 330) / 900)) * a * 0.62 - 0.6, m = p.role === "skin" ? 2.7 : 4.1; if (r > 0.5) { x.beginPath(); x.arc(X, Y, Math.min(m, r), 0, 7); x.fill(); } } x.restore(); } }
  return c;
}
/* another colour of clothes. A Cast figure is printed again; your picture needs m.cloth: a second picture of the same size with only the clothes, in light grey */
function dyed(name, col) {
  const key = name + col, D = FIG[name]; if (TINTED[key]) return TINTED[key]; if (D.cast) return (TINTED[key] = printFigure(D.cast, col)); const im = PIC[name], kn = PIC[name + "+cloth"]; if (!kn) return im;
  const w = im.width, h = im.height, c = document.createElement("canvas"), y = c.getContext("2d"), [d, z] = pad("dye", w, h); c.width = w; c.height = h; z.drawImage(kn, 0, 0); z.globalCompositeOperation = "multiply"; z.fillStyle = col; z.fillRect(0, 0, w, h); z.globalCompositeOperation = "destination-in"; z.drawImage(kn, 0, 0); y.drawImage(im, 0, 0); y.drawImage(d, 0, 0); return (TINTED[key] = c);
}
const pads = {}; const pad = (k, w, h) => { const c = (pads[k] ||= document.createElement("canvas")); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const y = c.getContext("2d"); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = "source-over"; y.clearRect(0, 0, w, h); return [c, y]; };
/* paper-white rim: the shape printed twice around itself */
function rimmed(x, c, w, h, line, col = INK.paper) {
  const f = 0.5, W = Math.ceil((w + line * 4) * f), H = Math.ceil((h + line * 4) * f), [a, ax] = pad("rimA", W, H), [b, bx] = pad("rimB", W, H);
  ax.drawImage(c, line * 2 * f, line * 2 * f, w * f, h * f); ax.globalCompositeOperation = "source-in"; ax.fillStyle = col; ax.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const q = (i / 12) * Math.PI * 2; bx.drawImage(a, Math.cos(q) * line * f * 0.62, Math.sin(q) * line * f * 0.62); }
  const [e, ex] = pad("rimC", W, H); for (let i = 0; i < 12; i++) { const q = ((i + 0.5) / 12) * Math.PI * 2; ex.drawImage(b, Math.cos(q) * line * f * 0.38, Math.sin(q) * line * f * 0.38); } ex.drawImage(b, 0, 0);
  x.drawImage(e, -line * 2, -line * 2, W / f, H / f); x.drawImage(c, 0, 0);
}
/* host(x, "host", { X, Y: where the feet stand, k: size (1 = as big as the picture), sx, sy, rot, lean, head (px sideways), arms: [left, right] (px up), brows: [left, right] (px up), tint, line (px of white rim), flip, crop }) */
function host(x, name, o) {
  const D = FIG[name], src = o.tint ? dyed(name, o.tint) : PIC[name], w = src.width, h = src.height, q = Math.min(1, o.k * 1.25), W = Math.ceil(w * q), Hh = Math.ceil(h * q);
  let cur = src; const tall = D.feet * 0.91, reach = tall * 0.294;
  if (o.brows && D.brows) { const [c, y] = pad("brow", w, h); y.drawImage(src, 0, 0); D.brows.forEach(([a, b, y0, y1, top], i) => { const up = o.brows[i]; if (!up) return; for (let X = a; X < b; X += 1) { const u = (X - a) / (b - a), e = up * Math.sin(Math.PI * u) ** 0.6, bot = Math.round(mix(y0, y1, u)) + 1, hair = D.hair ?? top - 60; y.drawImage(src, X, hair, 1, top - 4 - hair, X, hair, 1, top - 4 - hair - e); y.drawImage(src, X, top - 4, 1, bot - top + 4, X, top - 4 - e, 1, bot - top + 4); if (e > 0) { y.drawImage(src, X, bot, 1, 3, X, bot - e, 1, 3 + e); if (D.skin) { const k = Math.sin(Math.PI * u); for (let j = 0; j < e; j++) { y.globalAlpha = 0.72 * k * (1 - (j / e) * 0.75); y.drawImage(src, X, D.skin, 1, 2, X, bot - e + j, 1, 1); } y.globalAlpha = 0.26 * k; y.fillStyle = '#5a2412'; y.fillRect(X, bot - e, 1, e); y.globalAlpha = 1; } } } }); cur = c; }
  if (o.arms && D.arm) { const [c, y] = pad("arm", w, h), [L, R, low] = D.arm; y.drawImage(cur, L, 0, R - L, low, L, 0, R - L, low); y.drawImage(cur, 0, low, w, h - low, 0, low, w, h - low); const s = 3; for (let X = L; X > 0; X -= s) { const u = (L - X + s / 2) / reach; y.drawImage(cur, X - s, 0, s, low, X - s, -o.arms[0] * u ** 1.5, s, low); } for (let X = R; X < w; X += s) { const u = (X - R + s / 2) / reach; y.drawImage(cur, X, 0, s, low, X, -o.arms[1] * u ** 1.5, s, low); } cur = c; }
  const marg = Math.ceil(170 * q), [c, y] = pad("bend", W + marg * 2, Hh), lean = (o.lean || 0) * q, head = (o.head || 0) * q, s = 4;
  if (!lean && !head) y.drawImage(cur, marg, 0, W, Hh);
  else for (let r = 0; r < Hh; r += s) { const Y = r / q, u = cl((D.feet - Y) / tall), dx = lean * u * u + head * ioE(cl((D.neck + tall * 0.0375 - Y) / (tall * 0.1625))); const sh = Math.min(s, Hh - r) / q;
    y.drawImage(cur, 0, Y, w, sh, marg + dx, r, W, Math.min(s, Hh - r)); }
  if (o.crop) { const [a, b, cw, ch] = o.crop.map((v) => v * q); y.globalCompositeOperation = "destination-in"; y.fillStyle = "#000"; y.fillRect(a + marg, b, cw, ch); }
  x.save(); x.translate(o.X, o.Y); if (o.rot) x.rotate((o.rot * Math.PI) / 180); x.scale((o.sx ?? 1) * (o.flip ? -1 : 1), o.sy ?? 1); x.scale(o.k / q, o.k / q); x.translate(-(D.cx * q + marg), -D.feet * q); rimmed(x, c, c.width, c.height, ((o.line ?? 11) * q) / o.k); x.restore();
}
const shade = (x, X, Y, r, a = 1, col = "rgba(21,17,14,.9)") => { x.fillStyle = col; x.beginPath(); x.ellipse(X, Y, r * a, r * 0.075 * a, 0, 0, 7); x.fill(); };

/* a thing of your own as the same kind of cut-out: draw(y) paints it on a pad of w x h, the foot is the middle of the lower edge */
function thing(x, w, h, draw, o) { const [c, y] = pad("thing", w, h); y.save(); draw(y); y.restore(); x.save(); x.translate(o.X, o.Y); if (o.rot) x.rotate((o.rot * Math.PI) / 180); x.scale((o.sx ?? 1) * (o.k ?? 1), (o.sy ?? 1) * (o.k ?? 1)); x.translate(-w / 2, -h); rimmed(x, c, w, h, (o.line ?? 11) / (o.k ?? 1)); x.restore(); }

/* ---- the print: ink that does not cover everywhere ---- */
let PRINT = null;
const printed = (x, seed = 0) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const q = rng(seed + 11), a = -Math.floor(q() * 500), b = -Math.floor(q() * 500); for (let i = a; i < 1920; i += 768) for (let j = b; j < 1080; j += 768) x.drawImage(PRINT, i, j); x.restore(); };
const shot = (list, x, t) => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0] - 1e-4) i++; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.save(); list[i][1](x, t); x.restore(); printed(x, i); };

const poster = () => `<canvas class="poster" width="1920" height="1080"></canvas>`;

world({
  name: "Loud",
  googleFonts: ["Gasoek One"],
  fonts: ["400 60px 'Gasoek One'"],
  step: 0,
  /* the words are the picture, so most films switch captions off. When they stay on, they are a strip of tape at the foot of the poster */
  css: `#stage { background:${INK.main}; color:${INK.black}; font-family:${FACE},sans-serif } .poster { position:absolute; left:0; top:0; width:1920px; height:1080px }
    #cap .tape { position:absolute; left:0; right:0; bottom:34px; text-align:center } #cap .tape p { display:inline-block; margin:0; padding:9px 30px 13px; background:${INK.black}; color:${INK.paper}; font-size:38px; line-height:1.2; transform:rotate(-.6deg) }`,
  caption: (w) => `<div class="tape"><p>${w}</p></div>`, captionLetters: 52,
  ground: () => "",
  over: () => "",
  enter: "appear", leave: "exit", transition: "cut",
  moves: {}, transitions: {}, sounds: {},
  frame: (t, s) => { const c = s.root.querySelector(".poster"); if (!PRINT || !c) return ""; shot((s.shots ||= s.def.shots(s)), c.getContext("2d"), t - s.t0); return "p" + t.toFixed(3); },
  ready: async () => {
    const get = async (f) => { const at = (window.FILM_FILES || {})[f]; if (!at) return null; const im = new Image(); im.src = at; await im.decode(); const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); return c; };
    for (const [k, D] of Object.entries(FIG)) { const im = D.file && (await get(D.file)); if (!im) D.cast ||= { turn: "front", pose: "wave" }; PIC[k] = im || printFigure(D.cast); if (im && D.cloth) PIC[k + "+cloth"] = await get(D.cloth); }
    const c = document.createElement("canvas"), x = c.getContext("2d"), r = rng(41); c.width = c.height = 768;
    for (let i = 0; i < 26000; i++) { const d = r() < 0.5; x.fillStyle = d ? `rgba(20,10,5,${r() * 0.16})` : `rgba(255,248,232,${r() * 0.15})`; const s = 0.7 + r() * 1.5; x.fillRect(r() * 768, r() * 768, s, s); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,248,232,${0.12 + r() * 0.22})`; x.beginPath(); x.arc(r() * 768, r() * 768, 0.6 + r() * 1.6, 0, 7); x.fill(); }
    PRINT = c;
  },
});
