/* TOY THEATRE. A Victorian paper stage: hand-tinted engravings on card, moved by slides, rods, strings and stagehands.
   How it is made: plate() is the print shop. You draw shapes with a color and a TONE (0 = bare paper, 1 = nearly black),
   and it cuts the tone into swelling engraved lines, lays the tint a little off register, and cuts the card out with a cream rim.
   Every plate is made once and kept, so use as many as you like. Everything is lit from below by the footlights:
   shadows fall UP on what stands behind, and tops are darker than bottoms. */

/* ---------- moods. film.json: "mood": "frost". The first one is the default ---------- */
const MOODS = {
  /* house: the dark room. curtain: the show, the company. gold: the good, the hero. alarm: the trouble. sky and sea: the world outside, the customers */
  gaslight: { house: "#1c1310", ink: "#2b1912", paper: "#f3e4c4", edge: "#a98352", curtain: "#b3352b", gold: "#dea63f", alarm: "#d4602b", sky: "#a5c9bd", dawn: "#f3cf93", sea: "#3d8288", leaf: "#7c9150", wood: "#a4723f", dark: "#5d3d27", cloth: "#e9d3a6" },
  frost: { house: "#101820", ink: "#152532", paper: "#eeebdf", edge: "#8b9188", curtain: "#2c5875", gold: "#e4c277", alarm: "#cc5a34", sky: "#b9cfd6", dawn: "#e8e2cf", sea: "#5688a0", leaf: "#6b8d88", wood: "#94806a", dark: "#46484a", cloth: "#d9dcd2" },
  harlequin: { house: "#111c16", ink: "#1d2a1e", paper: "#f7ecca", edge: "#a99a55", curtain: "#2e6f4d", gold: "#ecba3e", alarm: "#de5f45", sky: "#f4d3a0", dawn: "#f6b98c", sea: "#3f9a90", leaf: "#93a548", wood: "#b07d45", dark: "#5a4a2c", cloth: "#f0ddaa" },
};
const C = MOODS[Film.info.mood] || Object.values(MOODS)[0];
const SKIN = ["#edbd94", "#c98b5f", "#8f5c3d", "#f3cfae"];

/* ---------- the print shop ---------- */
/* tones: T(x0,y0,x1,y1, a, b, ...) runs along a line, TR(x,y,r, a, b, ...) from a middle. A stop may be [tone, bow]: bow bends the engraved lines round a body */
const T = (x0, y0, x1, y1, ...s) => ({ g: [x0, y0, x1, y1], s }), TR = (x, y, r, ...s) => ({ r: [x, y, r], s });
const round = (x0, x1, dark = 0.75) => T(x0, 0, x1, 0, [dark, 0.24], [dark * 0.35, 0.09], [0.04, 0.02], [0.03, 0], [dark * 0.4, 0.05], [dark * 0.95, 0.22]); /* an upright round thing. Use with ang 0 */
const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, EL = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const PO = (...p) => "M" + p.map((q) => q.join(" ")).join("L") + "Z", SM = (...p) => Kit.smooth(p, true);
/* a limb through points, with a width at each */
const limb = (pts, ws) => { const L = [], Q = [], n = pts.length; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l, w = ws[i] / 2; L.push([p[0] + x * w, p[1] + y * w]); Q.unshift([p[0] - x * w, p[1] - y * w]); }); return Kit.smooth([...L, ...Q], true); };
const mixc = (a, b, k) => { const h = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), p = h(a), q = h(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

const _plates = {}, _noise = (() => { const r = rng(77), n = 64, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = r(); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, g = (p, q) => a[(q & 63) * 64 + (p & 63)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }; })();
/* a short address for a picture: the page stays small and the browser unpacks each plate once */
const short = (u) => { const [h, b] = u.split(","), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([a], { type: h.slice(5, -7) })); };
/* plate(key, w, h, (p) => {...}, { cut, gap, res, dim }) gives { src, shade, w, h, pad }.
   p.fill(path, color, { tone, ang, line })   p.line(path, width)   p.ink(points, width) a swelling stroke   p.at(x, y, { r, sx, sy }, () => ...)   p.hole(path)
   cut: width of the cream rim (0: none). gap: distance between engraved lines. dim: 0 to 1, sinks the whole plate into the dark */
function plate(key, w, h, draw, o = {}) {
  key += `|${w}x${h}`; if (_plates[key]) return _plates[key];
  const { cut = 7, gap = 5, res = w * h > 9e5 ? 1.15 : 1.5, thick = cut ? 4 : 0, dim = 0, tint = 0.9, stain = 1 } = o, pad = cut + 8, W = Math.ceil((w + pad * 2) * res), H = Math.ceil((h + pad * 2) * res);
  const mk = (read) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.setTransform(res, 0, 0, res, pad * res, pad * res); x.lineJoin = x.lineCap = "round"; return [c, x]; };
  const [cc, cx] = mk(1), [tc, tx] = mk(1), [lc, lx] = mk(1), all = [cx, tx, lx];
  const code = (s, ang) => { const [t, b] = Array.isArray(s) ? s : [s, 0]; return `rgb(${Math.round(Math.max(0, Math.min(1, t)) * 255)},${Math.round((((ang % 180) + 180) % 180) / 180 * 255)},${Math.round(b * 255)})`; };
  const p = {
    fill(d, color, q = {}) {
      const P = new Path2D(d), t = q.tone ?? 0.12, ang = q.ang ?? 28;
      cx.fillStyle = C.paper; cx.fill(P);
      if (color) { cx.save(); cx.clip(P); cx.globalAlpha = q.tint ?? tint; if (q.line !== 0) cx.translate(1.6, -1.2); cx.fillStyle = Array.isArray(color) ? (() => { const g = cx.createLinearGradient(...color[0]); color.slice(1).forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c)); return g; })() : color; cx.fill(P); cx.restore(); }
      if (typeof t === "number") tx.fillStyle = code(t, ang); else { const g = t.g ? tx.createLinearGradient(...t.g) : tx.createRadialGradient(t.r[0], t.r[1], 0, t.r[0], t.r[1], t.r[2]); t.s.forEach((s, i) => g.addColorStop(i / (t.s.length - 1), code(s, ang))); tx.fillStyle = g; }
      tx.fill(P); lx.save(); lx.globalCompositeOperation = "destination-out"; lx.fill(P); lx.restore();
      if (q.line !== 0) p.line(d, q.line ?? 2.6);
    },
    /* only tint, or only tone, on top of what is there */
    wash(d, color, a = 0.5) { cx.save(); cx.globalCompositeOperation = "source-atop"; cx.globalAlpha = a; cx.fillStyle = color; cx.fill(new Path2D(d)); cx.restore(); },
    shade(d, t, ang = 60) { const P = new Path2D(d); tx.save(); tx.globalCompositeOperation = "source-atop"; tx.fillStyle = code(t, ang); tx.fill(P); tx.restore(); },
    line(d, w = 2.4, color = C.ink) { const P = new Path2D(d); lx.strokeStyle = color; lx.lineWidth = w; lx.stroke(P); lx.save(); lx.translate(0.9, 0.5); lx.lineWidth = w * 0.55; lx.stroke(P); lx.restore(); },
    ink(pts, w = 6, color = C.ink) { lx.fillStyle = color; lx.fill(new Path2D(Kit.stroke(pts, { width: w, thin: 0.12 }))); },
    dot(x, y, r, color = C.ink) { lx.fillStyle = color; lx.beginPath(); lx.ellipse(x, y, r, r, 0, 0, 7); lx.fill(); },
    hole(d) { const P = new Path2D(d); for (const x of all) { x.save(); x.globalCompositeOperation = "destination-out"; x.fill(P); x.restore(); } },
    at(x, y, q, f) { for (const c of all) { c.save(); c.translate(x, y); if (q.r) c.rotate((q.r * Math.PI) / 180); c.scale(q.sx ?? q.s ?? 1, q.sy ?? q.s ?? 1); } f(); for (const c of all) c.restore(); },
    clip(d, f) { const P = new Path2D(d); for (const c of all) { c.save(); c.clip(P); } f(); for (const c of all) c.restore(); },
  };
  draw(p);
  /* cut the tones into lines */
  const src = tx.getImageData(0, 0, W, H).data, im = new ImageData(W, H), dst = im.data, G = gap * res, ink = [1, 3, 5].map((i) => parseInt(C.ink.slice(i, i + 2), 16)), sn = new Float32Array(256), cs = new Float32Array(256);
  for (let i = 0; i < 256; i++) { sn[i] = Math.sin((i / 255) * Math.PI); cs[i] = Math.cos((i / 255) * Math.PI); }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    if (src[i + 3] < 100) continue; let t = src[i] / 255; if (t < 0.03) continue;
    const a = src[i + 1], n = _noise(x / 34, y / 34), m = _noise(x / 9 + 20, y / 9); t *= 0.82 + n * 0.3;
    const u = (y * cs[a] - x * sn[a]) / G + (src[i + 2] / 255) * 14 + n * 0.5, f = Math.abs(u - Math.floor(u) - 0.5) * 2, wd = Math.min(0.9, t * 0.86 + (m - 0.5) * 0.12);
    let k = Math.max(0, Math.min(1, ((wd - f) * G) / 2 + 0.45)); if (t < 0.12) k *= t / 0.12;
    if (t > 0.46) { const b = (a + 78) & 255, v = (y * cs[b] - x * sn[b]) / G + n * 0.4, g = Math.abs(v - Math.floor(v) - 0.5) * 2; k = Math.max(k, Math.max(0, Math.min(1, (((t - 0.42) * 1.15 - g) * G) / 2 + 0.4))); }
    if (k <= 0) continue; dst[i] = ink[0]; dst[i + 1] = ink[1]; dst[i + 2] = ink[2]; dst[i + 3] = k * 222;
  }
  const [ic, ix] = mk(); ix.putImageData(im, 0, 0);
  const [out, x] = mk(); x.setTransform(1, 0, 0, 1, 0, 0);
  const flat = (from, color, grow) => { const [c, q] = mk(); q.setTransform(1, 0, 0, 1, 0, 0); if (grow) { const n = 30, r = rng(9); for (let i = 0; i < n; i++) { const g = (i / n) * 6.2832, l = grow * res * (0.9 + r() * 0.14); q.drawImage(from, Math.cos(g) * l, Math.sin(g) * l); } } q.drawImage(from, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = color; q.fillRect(0, 0, W, H); return c; };
  let sil = cc;
  if (cut) { sil = flat(cc, C.paper, cut); const e = flat(sil, mixc(C.edge, C.ink, 0.35), 0); for (let i = 3; i > 0; i--) x.drawImage(e, (i * thick * res * 0.5) / 3, (i * thick * res) / 3); x.drawImage(sil, 0, 0); }
  x.drawImage(cc, 0, 0);
  /* the tint dried unevenly, and the paper is old */
  x.globalCompositeOperation = "source-atop"; const r = rng(key.length * 7 + w);
  if (stain) for (let i = 0; i < Math.min(60, 8 + (w * h) / 30000); i++) { const a = r() * W, b = r() * H, q = Math.min(160, 14 + Math.min(w, h) * 0.32) * (0.4 + r()) * res, g = x.createRadialGradient(a, b, 0, a, b, q), up = r() > 0.6, c = up ? "255,246,220" : "110,62,24"; g.addColorStop(0, `rgba(${c},${up ? 0.1 : 0.09})`); g.addColorStop(0.8, `rgba(${c},${up ? 0.06 : 0.07})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2); }
  x.drawImage(ic, 0, 0); x.globalCompositeOperation = "source-over"; x.drawImage(lc, 0, 0);
  if (dim) { x.globalCompositeOperation = "source-atop"; x.globalAlpha = dim; x.fillStyle = C.house; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  /* its shadow, small and soft */
  const sc = document.createElement("canvas"); sc.width = Math.ceil(W / 5); sc.height = Math.ceil(H / 5); const sx = sc.getContext("2d", { willReadFrequently: true }); if (cut) { sx.filter = "blur(1.4px)"; sx.drawImage(flat(sil, C.house, 0), 0, 0, sc.width, sc.height); }
  return (_plates[key] = { src: short(out.toDataURL("image/webp", 0.93)), shade: cut ? short(sc.toDataURL("image/png")) : "", w, h, pad });
}
/* put a plate on the stage. o: id, rot, z, origin, style, flip, shadow [x, y, strength] (false: none), extra (html on top, moves along) */
function put(x, y, P, o = {}) {
  const im = (src, dx, dy, st = "") => `<img src="${src}" alt="" style="position:absolute;left:${-P.pad + dx}px;top:${-P.pad + dy}px;width:${P.w + P.pad * 2}px;height:${P.h + P.pad * 2}px;${st}">`, s = o.shadow === undefined ? [5, -15, 0.42] : o.shadow;
  const f = o.flip ? "transform:scaleX(-1);" : "";
  return piece(x, y, P.w, P.h, o, (s && P.shade ? im(P.shade, s[0], s[1], `opacity:${s[2]};${f}`) : "") + im(P.src, 0, 0, f) + (o.extra || ""));
}

/* ---------- the house ---------- */
/* opening of the arch: x 310 to 1610, y 176 to 830. Actors stand on y 800 */
function proscenium(o = {}) {
  const P = plate("arch", 2240, 1200, (p) => {
    const X = 160, Y = 40, W = 2240, gold = C.gold, body = C.cloth, red = C.curtain;
    p.fill(R(0, 0, W, 1200), mixc(C.dark, C.curtain, 0.35), { tone: T(0, 0, 0, 1200, 0.95, 0.78, 0.6), ang: 90, line: 0 });
    /* side boxes of the house */
    for (const s of [0, 1]) p.at(s ? W - 0 : 0, 0, { sx: s ? -1 : 1 }, () => {
      for (const y of [150, 520]) { p.fill(`M10 ${y + 270}V${y + 70}C10 ${y - 10} 230 ${y - 10} 230 ${y + 70}V${y + 270}Z`, C.house, { tone: 0.85, ang: 20 }); p.fill(`M-10 ${y - 14}H240V${y + 100}C200 ${y + 20} 150 ${y + 90} 120 ${y + 36}C90 ${y + 90} 40 ${y + 20} -10 ${y + 100}Z`, red, { tone: T(0, y, 0, y + 90, 0.7, 0.15), ang: 84 }); p.fill(`M-10 ${y + 210}H246V${y + 300}C200 ${y + 322} 40 ${y + 322} -10 ${y + 300}Z`, body, { tone: T(0, y + 210, 0, y + 310, 0.5, 0.08), ang: 0 }); for (let i = 0; i < 4; i++) p.fill(EL(28 + i * 62, y + 262, 20, 26), gold, { tone: TR(28 + i * 62, y + 270, 30, 0, 0.5), ang: 40, line: 2 }); }
    });
    /* the big frame */
    p.fill(`M250 1200V120H${W - 250}V1200Z`, body, { tone: T(0, 100, 0, 1000, 0.5, 0.22, 0.1), ang: 0 });
    for (const s of [0, 1]) p.at(s ? W : 0, 0, { sx: s ? -1 : 1 }, () => {
      /* pilaster behind, column in front */
      p.fill(R(410, 200, 56, 700), red, { tone: T(410, 0, 466, 0, 0.2, 0.75), ang: 0 });
      for (let i = 0; i < 7; i++) p.fill(`M438 ${240 + i * 94}l20 34l-20 34l-20 -34Z`, gold, { tone: T(0, 240 + i * 94, 0, 308 + i * 94, 0.5, 0), ang: 30, line: 2 });
      p.fill(R(276, 860, 170, 110), body, { tone: T(0, 860, 0, 970, 0.42, 0.05), ang: 0 }); p.fill(R(292, 880, 138, 70), red, { tone: T(0, 880, 0, 950, 0.6, 0.1), ang: 90 }); p.fill(SM([361, 890], [378, 908], [402, 914], [380, 924], [361, 944], [342, 924], [320, 914], [344, 908]), gold, { tone: 0.12, line: 2 });
      p.fill(`M290 330C300 500 300 660 292 826H428C420 660 420 500 412 330Z`, body, { tone: round(292, 428, 0.72), ang: 0 });
      for (let i = 0; i < 5; i++) p.line(`M${310 + i * 25} 344C${314 + i * 23} 500 ${314 + i * 23} 660 ${309 + i * 26} 820`, 1.8);
      /* a garland climbs the column, in front, then behind */
      for (let k = 0; k < 3; k++) { const y = 800 - k * 158, v = [[298, y], [330, y - 34], [380, y - 62], [420, y - 78]]; p.line(Kit.smooth(v, false), 8); p.line(Kit.smooth(v, false), 4, C.leaf); for (let i = 0; i < 6; i++) { const u = i / 5, x = 300 + u * 118, yy = y - 4 - u * 74; for (const q of [-1, 1]) p.at(x, yy, { r: -30 + q * 62 }, () => { p.fill("M0 0C6 -14 22 -18 38 -4C24 8 8 10 0 0Z", C.leaf, { tone: T(0, -14, 0, 8, 0.6, 0.02), ang: 90, line: 2 }); }); if (i % 2) p.fill(EL(x + 4, yy, 11), i === 3 ? C.gold : C.alarm, { tone: TR(x, yy + 4, 14, 0, 0.6), ang: 30, line: 2 }); } }
      p.fill(`M280 822H440V862H280Z`, gold, { tone: round(280, 440, 0.6), ang: 0 }); p.fill(`M272 844H448V866H272Z`, body, { tone: 0.12, ang: 0 });
      /* capital */
      p.fill(`M288 334H414L444 246H258Z`, gold, { tone: T(0, 246, 0, 334, 0.55, 0.12), ang: 90 });
      for (let i = 0; i < 4; i++) p.fill(SM([286 + i * 43, 334], [270 + i * 47, 290], [284 + i * 44, 262], [304 + i * 43, 288]), C.gold, { tone: T(0, 262, 0, 334, 0.65, 0), ang: 90, line: 2 });
      for (const q of [262, 440]) { p.fill(EL(q, 252, 24), body, { tone: TR(q, 258, 26, 0, 0.6), ang: 20 }); p.line(`M${q - 12} 254a12 12 0 1 1 12 12a7 7 0 1 1 6 -10`, 2.6); }
      p.fill(R(250, 206, 204, 26), body, { tone: 0.3, ang: 0 });
    });
    /* the beam on top */
    p.fill(`M226 60H${W - 226}V212H${W - 226}L226 212Z`, body, { tone: T(0, 60, 0, 212, 0.62, 0.16), ang: 0 });
    p.fill(R(250, 92, W - 500, 84), red, { tone: T(0, 92, 0, 176, 0.72, 0.25), ang: 90 });
    /* acanthus scrolls run along it */
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) p.at(W / 2 + s * (290 + i * 128), 134, { sx: s, sy: i % 2 ? -1 : 1 }, () => { p.fill("M-62 24C-30 40 6 34 14 8C20 -14 -8 -26 -16 -8C-20 4 -6 10 0 2C-2 18 -24 18 -30 2C-38 -24 0 -42 24 -24C40 -12 44 10 66 8C46 30 26 30 12 34C-14 44 -44 42 -62 24Z", gold, { tone: T(0, -34, 0, 36, 0.55, 0.05), ang: 50, line: 2.2 }); });
    p.fill(R(218, 36, W - 436, 30), gold, { tone: T(0, 36, 0, 66, 0.6, 0.1), ang: 90 }); p.fill(R(236, 196, W - 472, 22), gold, { tone: 0.3, ang: 90 });
    for (let i = 0; i < 62; i++) p.fill(R(252 + i * 28.2, 218, 15, 16), body, { tone: 0.35, ang: 0, line: 1.8 });
    /* the middle: a shell with two masks and a place for a name */
    p.at(W / 2, 120, {}, () => {
      p.fill("M-214 34C-190 -80 -90 -112 0 -112C90 -112 190 -80 214 34C200 116 90 128 0 128C-90 128 -200 116 -214 34Z", gold, { tone: TR(0, 40, 230, 0.05, 0.2, 0.7), ang: 0 });
      for (let i = -5; i <= 5; i++) p.ink([[i * 13, 40], [i * 24, -30], [i * 34, -96 + Math.abs(i) * 11]], 5);
      p.fill("M-176 22C-120 -14 120 -14 176 22C168 100 90 106 0 106C-90 106 -168 100 -176 22Z", C.paper, { tone: 0.04, ang: 0 });
      p.line("M-162 28C-112 0 112 0 162 28C152 92 86 96 0 96C-86 96 -152 92 -162 28Z", 1.8);
    });
    /* the hole you look through, with a gilded lip */
    const hole = `M470 990V330C470 262 520 234 600 234H${W - 600}C${W - 520} 234 ${W - 470} 262 ${W - 470} 330V990Z`;
    p.line(hole, 24); p.line(hole, 17, gold); p.line(hole, 3); p.hole(hole);
  }, { cut: 0, gap: 5.4, res: 1.2 });
  return put(-160, -40, P, { id: o.id, extra: o.name ? `<div class="sign" style="left:${1120 - 160}px;top:138px;width:320px;font-size:${o.size || 50}px;color:${C.ink}">${o.name}</div>` : "" });
}
const folds = (p, w, h, n, color, o = {}) => { /* hanging cloth: n folds, lit from below */
  const r = rng(o.seed || 4), xs = [0]; for (let i = 1; i <= n; i++) xs.push((i / n) * w + (i < n ? (r() - 0.5) * (w / n) * 0.5 : 0));
  for (let i = 0; i < n; i++) { const a = xs[i], b = xs[i + 1], m = o.gather || 0, k = (x, y) => x + (w / 2 - x) * m * Math.sin(Math.min(1, y / h) * Math.PI), hem = h - 10 + (i % 2) * 14; p.fill(`M${a} 0H${b + 2}C${k(b + 2, h * 0.3)} ${h * 0.3} ${k(b + 2, h * 0.7)} ${h * 0.7} ${b + 2} ${hem}Q${(a + b) / 2} ${hem + 16} ${a} ${hem}C${k(a, h * 0.7)} ${h * 0.7} ${k(a, h * 0.3)} ${h * 0.3} ${a} 0Z`, color, { tone: T(a, 0, b, 0, [0.92, 0.2], [0.4, 0.07], [0.06, 0.01], [0.16, 0.02], [0.8, 0.18]), ang: 0, line: 2.4 }); }
  for (let i = 0; i < n; i++) p.ink([[xs[i], 0], [xs[i] + 3, h * 0.4], [xs[i], h - 10]], 9);
};
/* house curtain, two halves with ids id-l and id-r. Pull them with s.tween("#c-l", { x: -700, scaleX: 0.35 }) or the moves of curtains below */
function curtain(o = {}) {
  const { id = "cur", w = 700, h = 700, x = 300, y = 160 } = o, P = plate("curtain", w, h, (p) => { folds(p, w, h, 9, C.curtain); for (const [d, k] of [[70, 12], [48, 5]]) p.fill(`M0 ${h - d - k}H${w}V${h - d}H0Z`, C.gold, { tone: T(0, 0, w, 0, 0.5, 0, 0.4, 0, 0.5, 0, 0.4, 0, 0.5, 0, 0.4), ang: 90, line: 2 }); for (let i = 0; i < w / 14; i++) p.fill(`M${i * 14} ${h - 24}h12l-2 32h-8Z`, C.gold, { tone: T(0, h - 24, 0, h + 8, 0.6, 0), ang: 90, line: 1.6 }); }, { cut: 0, gap: 5.6 });
  return put(x, y, P, { id: id + "-l", origin: "0 0", shadow: false }) + put(x + 1320 - w, y, P, { id: id + "-r", origin: "100% 0", flip: true, shadow: false });
}
/* the short swagged cloth along the top of the opening */
function valance(o = {}) {
  const P = plate("valance", 1360, 190, (p) => { const n = 5, s = 1360 / n; for (let i = 0; i < n; i++) { const a = i * s; p.fill(`M${a} 0H${a + s}V60C${a + s * 0.8} 176 ${a + s * 0.2} 176 ${a} 60Z`, C.curtain, { tone: T(0, 0, 0, 150, [0.95, 0], [0.5, 0.1], [0.12, 0.2]), ang: 0 }); for (let k = 1; k < 4; k++) p.ink([[a + 6, 10 + k * 12], [a + s / 2, 30 + k * 36], [a + s - 6, 10 + k * 12]], 6); p.line(`M${a} 66C${a + s * 0.2} 182 ${a + s * 0.8} 182 ${a + s} 66`, 15); p.line(`M${a} 66C${a + s * 0.2} 182 ${a + s * 0.8} 182 ${a + s} 66`, 9, C.gold); } for (let i = 0; i <= n; i++) { const x = Math.max(24, Math.min(1336, i * s)); p.fill(`M${x - 26} 0H${x + 26}L${x + 20} 120H${x - 20}Z`, C.curtain, { tone: round(x - 24, x + 24, 0.9), ang: 0 }); p.fill(`M${x - 13} 112H${x + 13}L${x + 20} 172H${x - 20}Z`, C.gold, { tone: T(0, 112, 0, 172, 0.6, 0.1), ang: 90 }); p.fill(EL(x, 110, 15, 12), C.gold, { tone: 0.3 }); } }, { cut: 0 });
  return put(280, 168, P, { id: o.id });
}
/* the front edge of the stage with its row of tin lamps. The flames live */
function footlights(o = {}) {
  const { n = 9, x = 330, w = 1260, y = 838 } = o;
  const shell = plate("shell", 104, 70, (p) => { p.fill("M4 64C4 20 30 4 52 4C74 4 100 20 100 64Z", C.gold, { tone: TR(52, 66, 62, 0.1, 0.45, 0.85), ang: 90 }); for (let i = -3; i <= 3; i++) p.ink([[52 + i * 6, 62], [52 + i * 11, 34], [52 + i * 13, 14 + Math.abs(i) * 5]], 4); p.fill(R(0, 58, 104, 12), C.wood, { tone: 0.35, ang: 0 }); }, { cut: 0 });
  const front = plate("apron", 2240, 270, (p) => { p.fill(R(0, 0, 2240, 26), C.wood, { tone: 0.12, ang: 0 }); p.fill(R(0, 26, 2240, 244), C.dark, { tone: T(0, 26, 0, 270, 0.45, 0.7, 0.95), ang: 90 }); for (let i = 0; i < 12; i++) { p.fill(R(30 + i * 186, 50, 150, 150), C.curtain, { tone: T(0, 50, 0, 200, 0.4, 0.8), ang: 45 }); p.fill(`M${105 + i * 186} 66l58 58l-58 58l-58 -58Z`, C.gold, { tone: T(0, 60, 0, 190, 0.15, 0.7), ang: 0 }); } }, { cut: 0 });
  const flame = (q) => svg(40, 60, `<path d="${SM([20, 2 + (q % 3) * 4], [30 + (q % 2) * 2, 30], [28, 50], [20, 57], [12, 50], [9 - (q % 2), 32])}" fill="${C.gold}" stroke="${C.ink}" stroke-width="2.4"/><path d="${SM([20, 24 + (q % 3) * 3], [25, 42], [20, 53], [15, 42])}" fill="${C.paper}"/>`);
  return put(-160, y + 14, front, { id: o.id }) + range(n, (i) => piece(x + (i * (w - 104)) / (n - 1), y - 44, 104, 70, {}, `<div style="position:absolute;left:32px;top:-34px">${Kit.boil(3, (q) => flame(q + i), { fps: 5, seed: i })}</div>` + put(0, 0, shell)));
}
/* boards of the stage, seen from a little above, with the grooves for the slides */
function boards(o = {}) {
  const { y = 700, h = 170, vx = 960, dim = 0 } = o, P = plate(`boards${vx}|${dim}`, 2240, h, (p) => { const n = 26; for (let i = 0; i < n; i++) { const a = (i - n / 2) * 78, f = 1.75; p.fill(PO([vx + 160 + a, 0], [vx + 160 + a + 78, 0], [vx + 160 + (a + 78) * f, h], [vx + 160 + a * f, h]), i % 3 ? C.wood : mixc(C.wood, C.cloth, 0.3), { tone: T(0, 0, 0, h, 0.62, 0.3, 0.12), ang: 90 + (i - n / 2) * -1.4, line: 2.2 }); } for (const q of [0.2, 0.5, 0.82]) { p.line(`M0 ${h * q}H2240`, 9); p.line(`M0 ${h * q + 4}H2240`, 2, C.gold); } }, { cut: 0, dim });
  return put(-160, y, P, { id: o.id });
}
/* backs of heads and hats in the first row. Dark, so the stage stays bright */
function audience(o = {}) {
  const { y = 850, n = 9, seed = 3 } = o, r = rng(seed); let out = "";
  for (let i = 0; i < n; i++) { const k = Math.floor(r() * 5), P = plate("aud" + k, 260, 300, (p) => { const c = mixc(C.house, C.dark, 0.6), t = (a, b) => T(0, a, 0, b, 0.35, 0.95); p.fill("M0 300C6 190 60 170 100 160H160C206 170 254 190 260 300Z", c, { tone: t(160, 300), ang: 70 }); p.fill(EL(130, 116, 46, 54), mixc(C.house, SKIN[k % 4], 0.35), { tone: t(60, 180), ang: 10 });
      if (k === 0) { p.fill("M84 86L90 0H170L176 86Z", c, { tone: t(0, 90), ang: 90 }); p.fill(EL(130, 86, 72, 13), c, { tone: 0.5, ang: 0 }); }
      if (k === 1) { p.fill(EL(130, 100, 54, 56), c, { tone: t(44, 160), ang: 40 }); p.fill(EL(130, 42, 30, 27), c, { tone: t(16, 70), ang: 20 }); p.fill(SM([162, 40], [214, -8], [206, 34], [176, 54]), C.alarm, { tone: 0.4 }); }
      if (k === 2) { p.fill("M80 92C80 30 180 30 180 92Z", c, { tone: t(40, 92), ang: 0 }); p.fill(EL(130, 92, 68, 11), c, { tone: 0.55, ang: 0 }); }
      if (k === 3) { p.fill(SM([80, 120], [76, 70], [130, 52], [184, 70], [180, 120], [130, 150]), c, { tone: 0.6, ang: 60 }); p.fill(SM([130, 58], [80, 20], [92, 70]), C.curtain, { tone: 0.5 }); p.fill(SM([130, 58], [180, 20], [168, 70]), C.curtain, { tone: 0.5 }); }
      if (k === 4) p.fill(SM([84, 122], [80, 76], [130, 58], [180, 76], [176, 122], [130, 96]), c, { tone: 0.5, ang: 80 }); }, { cut: 0, dim: 0.35 });
    out += put(-60 + (i * 1960) / (n - 1) - 60 + r() * 40, y + r() * 26, P, { id: o.id ? `${o.id}${i}` : "", flip: r() > 0.5 }); }
  return out;
}

/* ---------- scenery ---------- */
const cloudPath = (w, h, seed) => { const r = rng(seed), n = 7, p = [[0, h]]; for (let i = 0; i <= n; i++) { const u = i / n; p.push([u * w, h - Math.sin(Math.PI * (0.08 + u * 0.84)) * h * (0.7 + r() * 0.35)]); } let d = `M0 ${h}`; const q = p.slice(1); d += `L${q[0].join(" ")}`; for (let i = 1; i < q.length; i++) { const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) * 0.56; d += `A${l} ${l} 0 0 1 ${q[i].join(" ")}`; } return d + `L${w} ${h}Z`; };
const drawCloud = (p, w, h, seed, c = C.paper) => { p.fill(cloudPath(w, h, seed), c, { tone: T(0, 0, 0, h, 0.32, 0.08, 0), ang: 0 }); const r = rng(seed + 5); for (let i = 0; i < 5; i++) { const a = w * (0.14 + i * 0.17), b = h * (0.62 + r() * 0.2), l = w * 0.07; p.line(`M${a - l} ${b}a${l} ${l * 0.9} 0 0 1 ${l * 1.8} ${-l * 0.2}`, 2.4); p.shade(EL(a + l * 0.4, b + 8, l, l * 0.4), 0.3, 0); } };
/* backdrop("sea" | "town" | "hills" | "night"): a painted cloth on a roller, x 250 to 1670. Give it rope: true when it hangs free */
function backdrop(kind = "sea", o = {}) {
  const w = 1460, h = 620, P = plate(`drop-${kind}`, w, h, (p) => {
    const night = kind === "night", top = night ? mixc(C.sea, C.house, 0.6) : C.sky, low = night ? C.sea : C.dawn;
    p.fill(R(0, 0, w, h), [[0, 0, 0, h * 0.8], top, mixc(top, low, 0.5), low], { tone: T(0, 0, 0, h, night ? 0.85 : 0.5, night ? 0.5 : 0.2, 0.03), ang: 0 });
    if (night) { const r = rng(5); for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h * 0.55, s = 3 + r() * 7; p.fill(PO([x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]), C.paper, { tone: 0, line: 0, tint: 0 }); } }
    else { /* engraved rays */ for (let i = 0; i < 15; i++) { const a = Math.PI + (i + 0.5) * (Math.PI / 15), q = 900; p.wash(PO([730, 420], [730 + Math.cos(a - 0.05) * q, 420 + Math.sin(a - 0.05) * q], [730 + Math.cos(a + 0.05) * q, 420 + Math.sin(a + 0.05) * q]), C.paper, 0.35); p.shade(PO([730, 420], [730 + Math.cos(a - 0.05) * q, 420 + Math.sin(a - 0.05) * q], [730 + Math.cos(a + 0.05) * q, 420 + Math.sin(a + 0.05) * q]), 0, 0); } }
    for (const [x, y, a, b, s] of [[90, 170, 330, 90, 3], [980, 130, 400, 110, 8], [560, 250, 240, 56, 5]]) p.at(x, y, {}, () => drawCloud(p, a, b, s, night ? mixc(C.sea, C.paper, 0.3) : C.paper));
    const hill = (d, c, t, ang) => p.fill(d, c, { tone: t, ang });
    if (kind === "sea") { hill(`M0 430C120 380 210 400 300 372C380 350 470 400 560 430Z`, mixc(C.leaf, C.sky, 0.45), T(0, 350, 0, 430, 0.5, 0.15), 70); p.fill(R(0, 428, w, 200), [[0, 428, 0, h], mixc(C.sea, C.paper, 0.4), C.sea], { tone: T(0, 428, 0, h, 0.12, 0.55), ang: 0 });
      p.fill("M250 392h40l8 -128h-56Z", C.paper, { tone: round(244, 296, 0.6), ang: 0 }); p.fill("M238 264h64v-10h-64Z", C.dark, { tone: 0.4 }); p.fill("M252 254V222H288V254Z", C.gold, { tone: 0.1 }); p.fill("M246 222Q270 186 294 222Z", C.alarm, { tone: 0.3 }); for (const y of [300, 350]) p.fill(`M${246 - (y - 300) * 0.05} ${y}h${50}v20h-50Z`, C.alarm, { tone: round(246, 296, 0.6), ang: 0, line: 2 }); }
    if (kind === "hills") { hill(`M0 440C200 300 380 330 560 400C760 300 980 280 1200 380C1320 350 1400 340 ${w} 360V${h}H0Z`, mixc(C.leaf, C.sky, 0.5), T(0, 300, 0, 480, 0.5, 0.15), 60); hill(`M0 520C260 420 520 470 760 520C1000 440 1240 430 ${w} 500V${h}H0Z`, C.leaf, T(0, 430, 0, h, 0.2, 0.6), 110); p.fill("M640 640C700 560 860 540 800 500C770 486 740 480 730 470C760 480 850 484 880 506C940 556 860 580 900 640Z", C.dawn, { tone: 0.08 }); }
    if (kind === "town" || night) { const r = rng(12); for (const [base, c, k] of [[470, mixc(C.sky, C.edge, night ? 0.3 : 0.5), 0.35], [560, night ? C.dark : C.wood, 0.5]]) for (let x = -20; x < w; ) { const a = 80 + r() * 90, b = 90 + r() * 130, t = Math.floor(r() * 3), y = base - b + 60; p.fill(R(x, y, a, h - y), mixc(c, r() > 0.5 ? C.cloth : C.alarm, 0.25), { tone: T(x, 0, x + a, 0, k * 0.4, k * 0.5, k * 1.5), ang: 0 }); if (t === 0) p.fill(PO([x - 8, y], [x + a / 2, y - 60], [x + a + 8, y]), C.alarm, { tone: 0.5, ang: 60 }); if (t === 1) p.fill(PO([x - 6, y], [x + 18, y - 40], [x + a - 18, y - 40], [x + a + 6, y]), C.dark, { tone: 0.55, ang: 80 }); if (t === 2) { p.fill(R(x - 6, y - 10, a + 12, 12), C.cloth, { tone: 0.3 }); p.fill(R(x + a * 0.6, y - 50, 24, 42), C.dark, { tone: 0.5 }); } for (let yy = y + 26; yy < base + 40; yy += 52) for (let xx = x + 16; xx < x + a - 24; xx += 36) p.fill(R(xx, yy, 18, 28), night && r() > 0.4 ? C.gold : C.dark, { tone: night ? 0.05 : 0.6, line: 1.8 }); x += a + 2; } }
    p.fill(R(-14, h - 16, w + 28, 22), C.wood, { tone: T(0, h - 16, 0, h + 6, 0.6, 0.05), ang: 0 });
  }, { cut: 4, gap: 5.6 });
  const rp = o.rope ? rope(200, -900, 900) + rope(1240, -900, 900) : "";
  return put(o.x ?? 230, o.y ?? 150, P, { id: o.id, shadow: false, extra: rp });
}
/* wing("trees" | "rocks" | "house" | "drape", { side, x, y, s, dim }): a side flat with a cut inner edge. s scales it: smaller and higher is farther away */
function wing(kind = "trees", o = {}) {
  const { side = "left", s = 1, dim = 0 } = o, w = 330, h = 700, P = plate(`wing-${kind}-${s}-${dim}`, w * s, h * s, (p) => p.at(0, 0, { s }, () => {
    if (kind === "trees") {
      p.fill("M60 700C112 560 100 420 92 250L70 120H170L156 250C158 420 168 560 232 700Z", C.wood, { tone: T(76, 0, 190, 0, 0.85, 0.3, 0.05, 0.45), ang: 96 }); p.fill("M140 330C180 290 210 280 236 236L252 250C232 310 190 340 150 372Z", C.wood, { tone: 0.35, ang: 40 });
      const r = rng(8), put1 = (a, b, q, k) => p.at(a - q * 1.25, b - q * 0.8, {}, () => p.fill(cloudPath(q * 2.5, q * 1.5, k + 3) , mixc(C.leaf, k % 3 ? C.gold : C.sea, 0.2), { tone: T(0, 0, 0, q * 1.5, 0.8, 0.02), ang: 20 + (k % 4) * 25, line: 2.2 }));
      for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const b = 20 + j * 46, lim = [300, 310, 290, 300, 262, 250, 120][j]; put1(-10 + (i / 4) * lim + (r() - 0.5) * 24, b + r() * 20, 40 + r() * 16, j * 5 + i); }
      for (let i = 0; i < 6; i++) put1(10 + i * 48, 676 + (i % 2) * 12, 38, i + 40); }
    if (kind === "rocks") { p.fill("M0 700V60L90 90L120 210L200 260L190 380L260 440L250 560L320 620L330 700Z", C.wood, { tone: T(0, 60, 0, 700, 0.75, 0.2), ang: 40 }); for (const [d, t] of [["M0 60L90 90L120 210L60 260L0 200Z", 0.15], ["M120 210L200 260L190 380L110 340L60 260Z", 0.5], ["M190 380L260 440L250 560L150 520L110 340Z", 0.2], ["M250 560L320 620L330 700H180L150 520Z", 0.42], ["M0 200L60 260L110 340L150 520L40 560L0 420Z", 0.62], ["M40 560L150 520L180 700H0V420Z", 0.12]]) p.fill(d, mixc(C.wood, C.cloth, 0.35), { tone: t, ang: 30 + t * 120 }); }
    if (kind === "house") { p.fill(R(0, 0, 270, 700), C.cloth, { tone: T(0, 0, 0, 700, 0.55, 0.12), ang: 0 }); p.fill(PO([-0, 0], [330, 0], [300, 70], [0, 70]), C.alarm, { tone: T(0, 0, 0, 70, 0.8, 0.3), ang: 90 }); for (const y of [130, 330]) { p.fill(R(84, y, 100, 130), C.sea, { tone: T(0, y, 0, y + 130, 0.8, 0.2), ang: 45 }); p.line(`M134 ${y}V${y + 130}M84 ${y + 60}H184`, 6); for (const x of [40, 184]) p.fill(R(x, y - 4, 44, 138), C.leaf, { tone: 0.4, ang: 0 }); p.fill(R(74, y + 130, 120, 16), C.wood, { tone: 0.2 }); } p.fill("M70 700V560C70 500 200 500 200 560V700Z", C.dark, { tone: T(70, 0, 200, 0, 0.8, 0.3), ang: 90 }); }
    if (kind === "drape") folds(p, 260, 700, 5, C.curtain, { gather: 0.25, seed: 6 });
  }), { cut: kind === "drape" ? 0 : 7, dim });
  return put(o.x ?? (side === "left" ? 300 : 1620 - w * s), o.y ?? 120, P, { id: o.id, flip: side === "right", shadow: [side === "left" ? 14 : -14, -14, 0.45] });
}
/* waves({ i, y, id }): a row of card waves on a wooden rail. Sway or tween x: the plate is 500 px too wide */
function waves(o = {}) {
  const { i = 0, y = 660, h = 150, x = -100, w = 2120, rail = true, big = 1 } = o, P = plate(`waves${i}|${rail}|${big}`, w, h, (p) => {
    const s = 118 * big, n = Math.ceil(w / s) + 1, t = 46 * big; let d = `M0 ${h}V${t + 10}`; for (let k = 0; k < n; k++) { const a = k * s; d += `C${a + s * 0.34} ${t + 14} ${a + s * 0.4} ${8} ${a + s * 0.78} ${6}C${a + s * 1.02} ${8} ${a + s * 1.0} ${t * 0.75} ${a + s * 0.8} ${t * 0.62}C${a + s * 0.8} ${t * 0.95} ${a + s * 0.94} ${t + 10} ${a + s} ${t + 10}`; }
    p.clip(R(-4, -4, w + 8, h + 8), () => { const c = [C.sea, mixc(C.sea, C.sky, 0.45), mixc(C.sea, C.house, 0.25)][i % 3]; p.fill(d + `V${h}Z`, c, { tone: T(0, 0, 0, h, 0.12, 0.35, 0.7), ang: 0 });
      for (let k = 0; k < n; k++) { const a = k * s; p.ink([[a + s * 0.1, t + 22], [a + s * 0.42, t * 0.8], [a + s * 0.7, 16 * big]], 5); p.ink([[a + s * 0.3, t + 30], [a + s * 0.55, t * 0.95], [a + s * 0.78, t * 0.5]], 4); p.fill(SM([a + s * 0.62, 8], [a + s * 0.86, 6], [a + s * 0.98, t * 0.5], [a + s * 0.82, t * 0.62], [a + s * 0.86, t * 0.36], [a + s * 0.74, t * 0.3]), C.paper, { tone: 0, line: 2 }); } });
    if (rail) { p.fill(R(0, h - 26, w, 24), C.wood, { tone: T(0, h - 26, 0, h, 0.4, 0.05), ang: 0 }); for (let k = 0; k < w / 240; k++) p.dot(60 + k * 240, h - 14, 5); }
  }, { cut: 5 });
  return put(x - i * 37, y, P, { id: o.id, shadow: [4, -16, 0.4] });
}
/* things that hang. str: length of the strings above */
const strings = (w, len = 900) => svg(w, 10, `<path d="M${w * 0.3} 6V${-len}M${w * 0.7} 6V${-len}" stroke="${C.ink}" stroke-width="2.6"/><path d="M${w * 0.3 + 2} 6V${-len}M${w * 0.7 + 2} 6V${-len}" stroke="${C.cloth}" stroke-width="1.6"/>`, { style: "position:absolute;left:0;top:0" });
function cloud(x, y, w, o = {}) { const h = w * 0.36, P = plate(`cloud${o.seed || 2}|${w}`, w, h, (p) => drawCloud(p, w, h, o.seed || 2)); return piece(x, y, w, h, { id: o.id, origin: "50% -300px" }, (o.str === false ? "" : `<div style="position:absolute;top:${h * 0.4}px">${strings(w)}</div>`) + put(0, 0, P)); }
function sun(x, y, r, o = {}) { /* o.moon: a moon. A quiet face with closed eyes */
  const s = r * 3.1, P = plate(`sun${r}|${!!o.moon}`, s, s, (p) => p.at(s / 2, s / 2, { s: r / 100 }, () => {
    if (!o.moon) for (let i = 0; i < 24; i++) p.at(0, 0, { r: i * 15 }, () => i % 2 ? p.fill("M-9 -98C-14 -122 10 -128 0 -150C18 -132 -2 -120 9 -98Z", C.alarm, { tone: 0.12, line: 2.4 }) : p.fill("M-14 -96L0 -152L14 -96Z", C.gold, { tone: T(-14, 0, 14, 0, 0.05, 0.55), ang: 90, line: 2.4 }));
    p.fill(EL(0, 0, 100), o.moon ? C.paper : C.gold, { tone: TR(0, 34, 140, 0, 0.12, 0.6), ang: 24 });
    for (const q of [-1, 1]) { p.ink([[q * 50, -14], [q * 34, -4], [q * 18, -14]], 8); p.ink([[q * 56, -36], [q * 36, -46], [q * 14, -36]], 6); p.wash(EL(q * 48, 24, 17, 12), C.alarm, 0.4); } p.ink([[2, -14], [10, 16], [-6, 20]], 5); p.ink([[-26, 42], [0, 56], [26, 42]], 8);
  })); return piece(x - s / 2, y - s / 2, s, s, { id: o.id, origin: "50% -200px" }, (o.str === false ? "" : `<div style="position:absolute;top:${s * 0.22}px">${strings(s, o.str || 900)}</div>`) + put(0, 0, P)); }
/* a ship on a slide. Its rail is under it */
function ship(x, y, w, o = {}) { const P = plate(`ship${w}`, 420, 380, (p) => { p.line("M200 270V20M110 270V90M300 270V80", 9); p.line("M200 270V20M110 270V90M300 270V80", 4, C.wood); for (const [a, b, c, d] of [[204, 34, 96, 100], [204, 142, 112, 104], [114, 100, 70, 130], [304, 92, 72, 140]]) p.fill(`M${a} ${b}C${a + c * 0.5} ${b + 6} ${a + c * 0.8} ${b} ${a + c * 0.86} ${b - 4}C${a + c * 1.15} ${b + d * 0.4} ${a + c * 1.1} ${b + d * 0.8} ${a + c * 0.9} ${b + d}C${a + c * 0.6} ${b + d * 0.92} ${a + c * 0.2} ${b + d} ${a - 4} ${b + d}C${a + c * 0.18} ${b + d * 0.6} ${a + c * 0.16} ${b + d * 0.3} ${a} ${b}Z`, C.paper, { tone: T(a, 0, a + c, 0, [0.5, 0], [0.12, 0.05], [0.02, 0.07], [0.35, 0.02]), ang: 90 }); p.fill("M200 18l54 14l-54 14Z", C.alarm, { tone: 0.2 }); p.fill("M26 262C40 330 70 362 110 370H330C370 356 396 306 404 250L330 268H90Z", C.dark, { tone: T(0, 250, 0, 370, 0.5, 0.15), ang: 0 }); p.fill("M34 292C140 306 280 306 394 284L390 300C280 322 140 322 40 308Z", C.gold, { tone: 0.1 }); for (let i = 0; i < 6; i++) p.dot(110 + i * 42, 338, 7); }); const k = w / 420; return piece(x, y, w, 380 * k, { id: o.id, origin: "50% 90%" }, `<div style="transform:scale(${k});transform-origin:0 0;position:absolute">${put(0, 0, P)}</div>`); }

/* ---------- backstage ---------- */
/* flatBack(x, y, w, h, { label: "SEA 2", seed, color, shape, dim }): scenery from behind: raw cloth, a wooden frame, a stencilled word. Give each a seed of its own */
function flatBack(x, y, w, h, o = {}) { const P = plate(`back${o.seed || 1}|${o.dim || 0}`, w, h, (p) => { p.fill(o.shape ? o.shape : R(0, 0, w, h), mixc(C.cloth, o.color || C.cloth, 0.45), { tone: T(0, 0, 0, h, 0.55, 0.28, 0.12), ang: 82 }); const b = 34, bat = (d, a) => p.fill(d, C.wood, { tone: 0.3, ang: a }); bat(R(14, 10, b, h - 20), 90); bat(R(w - 14 - b, 10, b, h - 20), 90); bat(R(14, 10, w - 28, b), 0); bat(R(14, h * 0.56, w - 28, b), 0); bat(R(14, h - 44, w - 28, b), 0); bat(PO([48, h * 0.56], [48, h * 0.56 - 44], [w - 48, 44], [w - 48, 88]), 20); for (const [a, c] of [[30, 26], [w - 30, 26], [30, h * 0.56 + 16], [w - 30, h * 0.56 + 16], [30, h - 28], [w - 30, h - 28]]) { p.dot(a - 7, c - 4, 4); p.dot(a + 7, c + 5, 4); } }, { dim: o.dim }); return put(x, y, P, { id: o.id, rot: o.rot, origin: o.origin || "50% 100%", extra: o.label ? `<div class="stencil" style="left:0;top:${h * 0.7}px;width:${w}px;font-size:${o.size || 64}px">${o.label}</div>` : "" }); }
/* rope(x, y, length, { w }): a twisted rope, hanging */
function rope(x, y, len, o = {}) { const { w = 14 } = o, P = plate(`rope${w}`, w, 60, (p) => { p.fill(R(0, -10, w, 80), C.cloth, { tone: 0.1, line: 0 }); for (let i = -1; i < 6; i++) p.ink([[0, i * 15 + 12], [w / 2, i * 15 + 3], [w, i * 15 - 4]], 5); p.line(`M0.8 -10V70M${w - 0.8} -10V70`, 2.6); }, { cut: 0, res: 2 }), t = w + 16; return `<div class="pc" ${o.id ? `id="${o.id}"` : ""} style="left:${x - w / 2}px;top:${y}px;width:${w}px;height:${len}px;transform-origin:50% 0;overflow:hidden"><div style="position:absolute;left:-8px;top:-8px;width:${t}px;height:${len + 16}px;background:url(${P.src}) 0 0/${t}px 76px;clip-path:none"></div></div>`; }
function pulley(x, y, r, o = {}) { /* tween #id-wheel */ const s = r * 2.4, id = o.id || "pulley", A = plate(`pulley-a${r}`, s, s * 1.3, (p) => p.at(s / 2, s * 0.75, { s: r / 50 }, () => { p.fill("M-18 -88H18L26 6Q0 26 -26 6Z", C.dark, { tone: 0.5, ang: 90 }); p.dot(0, 0, 8, C.edge); })), B = plate(`pulley-b${r}`, s, s, (p) => p.at(s / 2, s / 2, { s: r / 50 }, () => { p.fill(EL(0, 0, 50), C.wood, { tone: TR(0, 16, 60, 0.05, 0.3, 0.75), ang: 0 }); p.line(EL(0, 0, 38), 4); for (let i = 0; i < 5; i++) p.at(0, 0, { r: i * 72 }, () => p.fill(EL(0, -23, 9), C.dark, { tone: 0.8 })); p.fill(EL(0, 0, 10), C.gold, { tone: 0.1 }); }));
  return put(x - s / 2, y - s * 0.75, A, { id }) + put(x - s / 2, y - s / 2, B, { id: id + "-wheel", origin: "50% 50%" }); }
function sandbag(x, y, w = 90, o = {}) { const h = w * 1.35, P = plate(`bag${w}`, w, h, (p) => p.at(0, 0, { s: w / 90 }, () => { p.fill("M36 0H54V24H36Z", C.cloth, { tone: 0.3 }); p.fill("M34 20C38 34 20 40 10 62C-6 100 6 122 45 121C84 122 96 100 80 62C70 40 52 34 56 20Z", C.edge, { tone: TR(48, 96, 74, 0.02, 0.25, 0.7), ang: 25 }); p.line("M30 26H60M32 32H58", 4); p.ink([[40, 40], [34, 62], [36, 84]], 5); p.ink([[52, 40], [62, 60], [62, 78]], 5); })); return piece(x - w / 2, y, w, h, { id: o.id, origin: `50% ${-(o.rope || 700)}px` }, (o.rope === 0 ? "" : rope(w / 2, -(o.rope || 700), (o.rope || 700) + 8)) + put(0, 0, P)); }
/* section({ y }): the stage floor cut open, so we see what is under it. gap: [x, w] leaves room for a trapdoor */
function section(o = {}) { const { y = 740, gap } = o, P = plate(`section${gap || ""}`, 2240, 76, (p) => { const part = (a, b) => { p.fill(R(a, 0, b - a, 30), C.wood, { tone: 0.12, ang: 0 }); for (let i = Math.ceil(a / 190); i * 190 < b - 20; i++) p.line(`M${i * 190} 0V30`, 3); for (let i = Math.ceil(a / 150); i * 150 + 56 < b; i++) if (i * 150 > a) { p.fill(R(i * 150, 30, 56, 44), C.dark, { tone: TR(i * 150 + 28, 80, 60, 0.1, 0.6), ang: 45 }); p.line(EL(i * 150 + 28, 52, 13, 9) + EL(i * 150 + 28, 52, 5, 3), 2); } }; if (gap) { part(0, gap[0] + 160); part(gap[0] + gap[1] + 160, 2240); } else part(0, 2240); }, { cut: 0 }); return put(-160, y, P, { id: o.id }); }
/* trapdoor(x, y, w): the board that fills the gap. Hinge on its left: tween rot to open it */
function trapdoor(x, y, w, o = {}) { const P = plate(`trap${w}`, w, 34, (p) => { p.fill(R(0, 0, w, 30), C.alarm, { tone: T(0, 0, 0, 30, 0.1, 0.45), ang: 0 }); for (let i = 1; i < 4; i++) p.line(`M${(w * i) / 4} 0V30`, 3); p.fill(EL(14, 26, 12), C.dark, { tone: 0.4 }); p.fill(R(w - 34, 18, 26, 14), C.gold, { tone: 0.2 }); }, { cut: 3 }); return put(x, y, P, { id: o.id, origin: "14px 26px", shadow: false }); }
/* lever(x, y, { id }): y is the floor. The handle is #id-arm: tween its rot from -28 to 28 */
function lever(x, y, o = {}) { const id = o.id || "lever", B = plate("lever-b", 120, 74, (p) => { p.fill("M6 74V56C6 10 114 10 114 56V74Z", C.dark, { tone: TR(60, 74, 74, 0.1, 0.7), ang: 0 }); p.fill("M46 22H74V60H46Z", C.house, { tone: 0.8 }); for (const q of [20, 100]) p.fill(EL(q, 60, 7), C.gold, { tone: 0.1, line: 2 }); }), A = plate("lever-a", 60, 210, (p) => { p.fill(limb([[30, 206], [30, 120], [30, 44]], [16, 14, 12]), C.edge, { tone: T(20, 0, 42, 0, 0.1, 0.6), ang: 90 }); p.fill(EL(30, 28, 25), C.alarm, { tone: TR(30, 40, 34, 0, 0.7), ang: 30 }); }); return put(x - 30, y - 232, A, { id: id + "-arm", rot: o.rot ?? -28, origin: "50% 96%" }) + put(x - 60, y - 74, B, { id }); }
/* board(x, y, w, "ASK THE MANAGER", { hang }): a wooden or painted sign. Words are HTML, so keep them few */
function board(x, y, w, words, o = {}) { const { h = w * 0.42, size = Math.min(h * 0.43, (w * (o.tag ? 0.6 : 0.78)) / (Math.max(...words.split("<br>").map((q) => q.length)) * 0.5)), id, color = C.paper } = o, P = plate(`board${color}${o.tag ? 1 : 0}`, w, h, (p) => { if (o.tag) { p.fill(PO([h * 0.3, 0], [w, 0], [w, h], [h * 0.3, h], [0, h * 0.66], [0, h * 0.34]), color, { tone: T(0, 0, 0, h, 0.34, 0.02), ang: 0 }); p.fill(EL(h * 0.22, h / 2, h * 0.09), C.dark, { tone: 0.9 }); } else { p.fill(R(0, 0, w, h), color, { tone: T(0, 0, 0, h, 0.34, 0.02), ang: 0 }); p.line(R(10, 10, w - 20, h - 20), 5); p.line(R(18, 18, w - 36, h - 36), 1.8); for (const [a, b] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) p.dot(a, b, 4); } }); return piece(x, y, w, h, { id, rot: o.rot, origin: o.origin || (o.tag ? "12% 50%" : "50% 0"), z: o.z }, (o.hang ? strings(w, o.hang) : "") + put(0, 0, P) + `<div class="sign" style="left:${o.tag ? h * 0.3 : 0}px;width:${o.tag ? w - h * 0.34 : w}px;top:50%;transform:translateY(-52%);font-size:${size}px;color:${o.ink || C.ink}">${words}</div>`); }

/* well(x, y, w, inside, { id }): a square hole in the boards with a lid. What you put inside is cut off at the floor, so an actor can sink into it.
   #id-lid: tween scaleY 1 to 0 to open. x, y: the middle of the hole, w: its width. Inside, 0,0 is that same middle */
function well(x, y, w, inside, o = {}) { const { id = "well" } = o, h = w * 0.2, P = plate(`pit${w}`, w * 1.2, h, (p) => { p.fill(PO([w * 0.13, 0], [w * 1.07, 0], [w * 1.2, h], [0, h]), C.house, { tone: 0.9, ang: 0, line: 5 }); p.line(PO([w * 0.13, 0], [w * 1.07, 0], [w * 1.2, h], [0, h]), 3, C.gold); }, { cut: 0 }), L = plate(`lid${w}`, w * 1.2, h, (p) => { p.fill(PO([w * 0.13, 0], [w * 1.07, 0], [w * 1.2, h], [0, h]), C.alarm, { tone: T(0, 0, 0, h, 0.4, 0.1), ang: 0, line: 4 }); for (let i = 1; i < 4; i++) p.line(`M${w * (0.13 + 0.235 * i)} 0L${w * 0.3 * i} ${h}`, 3); }, { cut: 0 });
  return put(x - w * 0.6, y - h / 2, P, { id }) + put(x - w * 0.6, y - h / 2, L, { id: id + "-lid", origin: "50% 0" }) + piece(x - w * 2, y - 900, w * 4, 900 + h * 0.22, { style: "overflow:hidden" }, piece(w * 2, 900, 0, 0, {}, inside)); }
/* understage(): the dark timber room below the boards: back wall, posts, joists. gap [x, w] in the ceiling is where the big hatch(x, 90, w) hangs */
function understage(o = {}) { const { gap = [980, 500] } = o;
  const wall = plate("under-wall", 2300, 1180, (p) => { p.fill(R(0, 0, 2300, 1180), C.dark, { tone: T(0, 0, 0, 1180, 0.95, 0.72, 0.42), ang: 0, line: 0 }); for (let i = 0; i < 13; i++) p.fill(R(i * 180, 100, 172, 1100), mixc(C.dark, C.wood, 0.22), { tone: T(0, 100, 0, 1180, 0.9, 0.62, 0.32), ang: 90, line: 3 }); for (const [a, b] of [[80, 820], [900, 1640], [1720, 2260]]) { p.fill(PO([a, 1100], [a + 60, 1100], [b, 200], [b - 60, 200]), C.dark, { tone: T(0, 200, 0, 1100, 0.8, 0.35), ang: 130 }); p.fill(PO([b - 60, 1100], [b, 1100], [a + 60, 200], [a, 200]), C.dark, { tone: T(0, 200, 0, 1100, 0.75, 0.25), ang: 50 }); } p.fill(R(0, 960, 2300, 220), C.wood, { tone: T(0, 960, 0, 1180, 0.6, 0.2), ang: 0 }); for (let i = 0; i < 12; i++) p.line(`M${i * 210 + 40} 960L${i * 260 - 160} 1180`, 3); }, { cut: 0, dim: 0.12, res: 1 });
  const post = plate("under-post", 500, 1000, (p) => p.at(190, 0, {}, () => { p.fill(R(10, 0, 100, 1000), C.wood, { tone: T(10, 0, 110, 0, 0.75, 0.25, 0.05, 0.55), ang: 92 }); p.fill(PO([14, 370], [14, 296], [-130, 90], [-186, 90]), C.wood, { tone: 0.55, ang: 50 }); p.fill(PO([106, 370], [106, 296], [250, 90], [306, 90]), C.wood, { tone: 0.3, ang: 130 }); for (const y of [420, 800]) { p.fill(R(4, y, 112, 30), C.house, { tone: 0.6 }); p.dot(30, y + 15, 6, C.edge); p.dot(90, y + 15, 6, C.edge); } }), { cut: 5 });
  const ceil = (w, k) => plate(`under-ceil${w}`, w, 230, (p) => { p.fill(R(0, 0, w, 62), C.wood, { tone: T(0, 0, 0, 62, 0.9, 0.5), ang: 0 }); p.at(0, 60, {}, () => { p.fill(R(0, 0, w, 74), C.wood, { tone: T(0, 0, 0, 74, 0.75, 0.3), ang: 0 }); p.fill(R(0, 74, w, 78), C.dark, { tone: T(0, 74, 0, 152, 0.75, 0.2), ang: 0 }); for (let i = 0; i < w / 260; i++) p.fill(R(70 + i * 260 + k * 30, 58, 110, 104), C.wood, { tone: TR(125 + i * 260 + k * 30, 170, 130, 0, 0.7), ang: 45 }); }); }, { cut: 0 });
  return layer(0.6, put(-190, -60, wall)) + layer(0.85, put(110, 60, post, { shadow: [30, -20, 0.5] }) + put(1450, 60, post, { shadow: [30, -20, 0.5] })) + layer(1, put(-200, -30, ceil(gap[0] + 200, 0)) + put(gap[0] + gap[1], -30, ceil(2120 - gap[0] - gap[1], 1)));
}
/* hatch(x, y, w, { id }): the big trapdoor from below with an iron strap hinge on its left. #id turns on the pin: tween rot to 78 to open. rust: true for a stuck one */
function hatch(x, y, w, o = {}) { const { id = "hatch", rust } = o, h = 78, iron = rust ? mixc(C.dark, C.alarm, 0.55) : mixc(C.dark, C.sea, 0.35), P = plate(`hatch${w}${rust}`, w, h + 60, (p) => { p.fill(R(0, 0, w, h), C.wood, { tone: T(0, 0, 0, h, 0.5, 0.08), ang: 0 }); for (let i = 1; i < 4; i++) p.line(`M${(w * i) / 4} 0V${h}`, 4); p.fill(`M34 ${h - 26}H${w * 0.56}C${w * 0.6} ${h - 40} ${w * 0.66} ${h - 30} ${w * 0.68} ${h - 10}C${w * 0.66} ${h + 14} ${w * 0.6} ${h + 22} ${w * 0.56} ${h + 6}H34Z`, iron, { tone: T(0, h - 30, 0, h + 16, 0.5, 0.05), ang: rust ? 40 : 0 }); for (const q of [0.2, 0.36, 0.52]) p.fill(EL(w * q, h - 10, 9), C.edge, { tone: 0.2, line: 2.4 }); p.fill(`M${w - 70} ${h - 6}h44v34c0 26 -44 26 -44 0Z`, iron, { tone: 0.3 }); }, { cut: 0 }), K = plate(`knuckle${rust}`, 150, 96, (p) => { p.fill("M0 26H74V62H0Z", iron, { tone: 0.4, ang: 0 }); for (const q of [16, 46]) p.fill(EL(q, 44, 7), C.edge, { tone: 0.2, line: 2.2 }); p.fill(EL(98, 48, 42), iron, { tone: TR(98, 62, 52, 0, 0.25, 0.8), ang: 20 }); p.fill(EL(98, 48, 17), C.gold, { tone: TR(98, 54, 20, 0, 0.6), ang: 60 }); if (rust) { const r = rng(4); for (let i = 0; i < 12; i++) p.dot(98 + (r() - 0.5) * 68, 48 + (r() - 0.5) * 68, 2 + r() * 2.5); } }, { cut: 5 });
  return put(x, y, P, { id, origin: `14px ${h - 8}px`, shadow: false }) + put(x + 14 - 98, y + h - 8 - 48, K, { id: id + "-pin", shadow: [4, -10, 0.4] }); }

/* ---------- small props. Draw them with prop("crate", x, y, size) or put them in a hand with hold: "lantern" ---------- */
const PROPS = { /* each is about 100 units wide around 0,0. In a hand, 0,0 is the grip */
  oilcan: (p) => { p.ink([[18, 22], [60, -26], [104, -62]], 13); p.fill("M16 34L22 8L100 -66L106 -60L38 26Z", C.gold, { tone: T(20, 0, 60, 40, 0.05, 0.5), ang: 135 }); p.fill("M-34 62L-20 6H20L34 62Z", C.gold, { tone: round(-34, 34, 0.7), ang: 0 }); p.fill("M-20 8Q0 -12 20 8Z", C.edge, { tone: 0.3 }); p.fill(R(-38, 56, 76, 12), C.edge, { tone: 0.3 }); p.line("M-24 14C-62 0 -66 52 -34 50", 11); p.line("M-24 14C-62 0 -66 52 -34 50", 5, C.gold); },
  lantern: (p) => { p.line("M-22 34C-24 -8 24 -8 22 34", 5); p.fill("M-26 48L-16 30H16L26 48Z", C.dark, { tone: 0.5 }); p.fill(R(-24, 48, 48, 60), C.paper, { tone: 0, tint: 0 }); p.fill(SM([0, 58], [10, 82], [0, 102], [-10, 82]), C.gold, { tone: 0 }); p.line("M-24 48V108M24 48V108M0 48V56", 5); p.fill(R(-30, 106, 60, 14), C.dark, { tone: 0.4 }); },
  hammer: (p) => { p.fill(R(-6, -90, 12, 110), C.wood, { tone: 0.3, ang: 90 }); p.fill("M-34 -112H26L38 -100L26 -86H-34Z", C.dark, { tone: 0.4, ang: 0 }); },
  case: (p) => { p.line("M-20 14V0H20V14", 9); p.fill(R(-56, 14, 112, 76), C.alarm, { tone: T(0, 14, 0, 90, 0.45, 0.05), ang: 30 }); for (const x of [-36, 22]) p.fill(R(x, 14, 14, 76), C.dark, { tone: 0.3 }); p.fill(R(-6, 26, 12, 12), C.gold, { tone: 0 }); },
  key: (p) => { p.line(EL(0, -26, 22), 15); p.line(EL(0, -26, 22), 9, C.gold); p.fill("M-6 -4H6V74H30V60H20V50H30V36H6Z", C.gold, { tone: 0.2 }); },
  letter: (p) => { p.fill(R(-52, -34, 104, 68), C.paper, { tone: T(0, -34, 0, 34, 0.25, 0), ang: 0 }); p.line("M-52 -34L0 8L52 -34", 3); p.fill(EL(0, 10, 13), C.alarm, { tone: 0.3 }); },
  crate: (p) => { p.fill(R(-70, -110, 140, 110), C.wood, { tone: 0.15, ang: 0 }); for (const y of [-110, -28]) p.fill(R(-70, y, 140, 28), C.wood, { tone: 0.35, ang: 0 }); p.fill(PO([-70, -30], [-50, -30], [70, -82], [50, -82]), C.wood, { tone: 0.5, ang: 150 }); },
  bucket: (p) => { p.line("M-44 -70C-40 -124 40 -124 44 -70", 4); p.fill("M-46 -72H46L34 0H-34Z", C.wood, { tone: round(-46, 46, 0.7), ang: 0 }); p.fill("M-45 -56H45L43 -44H-43Z", C.dark, { tone: 0.3 }); p.fill("M-37 -18H37L35 -8H-35Z", C.dark, { tone: 0.3 }); },
  lock: (p) => { p.line("M-26 -66V-92C-26 -130 26 -130 26 -92V-66", 20); p.line("M-26 -66V-92C-26 -130 26 -130 26 -92V-66", 12, C.edge); p.fill("M-48 -70H48V-14Q0 14 -48 -14Z", C.gold, { tone: round(-48, 48, 0.7), ang: 0 }); p.fill("M0 -50a10 10 0 0 1 6 18l5 20h-22l5 -20a10 10 0 0 1 6 -18Z", C.house, { tone: 0.9 }); },
  bell: (p) => { p.fill("M-8 -96H8V-76H-8Z", C.wood, { tone: 0.3 }); p.fill("M-44 -8C-28 -24 -34 -78 0 -78C34 -78 28 -24 44 -8Z", C.gold, { tone: round(-40, 40, 0.75), ang: 0 }); p.fill(EL(0, -2, 10), C.dark, { tone: 0.5 }); },
  rose: (p) => { p.ink([[0, 0], [8, 30], [-4, 70]], 9, C.leaf); p.fill("M4 34C20 14 38 22 44 30C32 42 16 44 4 34Z", C.leaf, { tone: 0.3, line: 2 }); p.fill(SM([-24, -14], [-10, -36], [14, -36], [26, -14], [12, 8], [-12, 8]), C.curtain, { tone: TR(0, 0, 40, 0, 0.6), ang: 30 }); p.line("M-10 -14a10 10 0 1 1 14 10a16 16 0 0 1 -20 -18", 3); },
  ladder: (p) => { for (let i = 0; i < 7; i++) p.fill(R(-34, -330 + i * 48, 68, 12), C.wood, { tone: 0.4 }); for (const x of [-46, 34]) p.fill(R(x, -350, 13, 350), C.wood, { tone: 0.2, ang: 90 }); },
};
function prop(name, x, y, s = 100, o = {}) { const k = s / 100, w = 260 * k, h = 480 * k, P = plate(`prop-${name}`, w, h, (p) => p.at(w / 2, 370 * k, { s: k }, () => PROPS[name](p))); return put(x - w / 2, y - 370 * k, P, { origin: "50% 77%", ...o }); }

/* ---------- people. A printed figure, cut out and pinned at neck and shoulder ---------- */
/* angles: 0 hangs down, 90 points forward, 180 points up. [upper, lower] */
const POSES = {
  stand: { lean: 2, head: 0, F: [14, 34], B: [-16, 4], LF: [7, 2], LB: [-9, -8] },
  walk: { lean: 7, head: 0, F: [-20, 8], B: [28, 58], LF: [28, 6], LB: [-22, -40] },
  wave: { lean: -3, head: -6, F: [118, 152], B: [-14, 10], LF: [7, 0], LB: [-10, -8] },
  haul: { lean: -20, head: -26, F: [146, 170], B: [122, 158], LF: [38, 4], LB: [-6, -32] },
  push: { lean: 34, head: -6, F: [66, 84], B: [58, 92], LF: [36, -14], LB: [-36, -44] },
  pull: { lean: -24, head: 8, F: [62, 92], B: [70, 96], LF: [44, 16], LB: [10, -30] },
  point: { lean: 4, head: -4, F: [84, 92], B: [-24, 26], LF: [10, 2], LB: [-12, -10] },
  shrug: { lean: -4, head: 12, F: [42, 118], B: [-42, -118], LF: [8, 2], LB: [-10, -8] },
  think: { lean: 6, head: 8, F: [32, 142], B: [10, 74], LF: [7, 2], LB: [-9, -8] },
  bow: { lean: 48, head: -2, F: [52, 20], B: [-60, -30], LF: [4, 0], LB: [-6, -8] },
  crawl: { lean: 72, head: -76, F: [92, 112], B: [16, 4], LF: [22, -78], LB: [-14, -92] },
  kneel: { lean: 14, head: -8, F: [70, 104], B: [40, 76], LF: [88, 0], LB: [4, -88] },
  sit: { lean: 4, head: 0, F: [30, 70], B: [10, 56], LF: [84, 4], LB: [76, -6] },
};
/* the company. Add your own: PEOPLE.sam = { shirt, legs, ... }. vest, apron, coat, skirt, braces are colors or nothing */
const PEOPLE = {
  bea: { shirt: C.paper, legs: C.sea, braces: C.alarm, apron: C.gold, hair: "#6b2f1c", do: "bun", hat: "scarf", skin: SKIN[0], hatc: C.alarm, sleeves: true },
  gus: { shirt: C.alarm, legs: C.dark, vest: C.dark, hair: "#3a2a20", do: "short", hat: "cap", hatc: C.edge, skin: SKIN[1], beard: true, wide: 1.28 },
  ned: { shirt: C.sky, legs: C.wood, braces: C.dark, hair: "#2a1c16", do: "curly", skin: SKIN[2], sleeves: true },
  guest: { shirt: C.paper, legs: C.dark, coat: C.sea, hair: "#5a4632", do: "short", hat: "bowler", hatc: C.dark, skin: SKIN[3], tash: true },
  dame: { shirt: C.curtain, legs: C.dark, skirt: C.curtain, hair: "#d8cdb8", do: "bun", hat: "boater", hatc: C.gold, skin: SKIN[0] },
};
/* actor("bea", x, y, { id, pose, s, feel, hold, flip, slide, rod, str })   x, y: the point between the feet.
   Parts you can move: #id (all), #id-head, #id-arm (pinned at the shoulder), #id-arm rests in the pose, so rot is added to it.
   behind: true puts the arm behind the head, for reaching up.  feel: calm glad worry strain shut.  slide: "left" or "right", the stick that pushes it.  rod: a wire from above.  s: size, 1 is about 470 px tall */
function actor(who, x, y, o = {}) {
  const f = typeof who === "string" ? PEOPLE[who] : who, name = typeof who === "string" ? who : f.name || JSON.stringify(f).length, { id = name, pose = "stand", s = 1, feel = "calm", hold } = o, q = typeof pose === "string" ? POSES[pose] : pose, tag = typeof pose === "string" ? pose : JSON.stringify(pose);
  const S = 660, ox = 310, oy = 340, wd = f.wide || 1, dir = (a, l) => [Math.sin((a * Math.PI) / 180) * l, Math.cos((a * Math.PI) / 180) * l], add = (a, b) => [a[0] + b[0], a[1] + b[1]], hip = [0, 0], neck = [Math.sin((q.lean * Math.PI) / 180) * 128, -Math.cos((q.lean * Math.PI) / 180) * 128], at = (u, v) => { const a = (q.lean * Math.PI) / 180; return [Math.sin(a) * u + Math.cos(a) * v, -Math.cos(a) * u + Math.sin(a) * v]; };
  const shF = at(108, -4), shB = at(110, 12), leg = (a) => { const h = add(hip, [0, 2]), k = add(h, dir(a[0], 102)), t = add(k, dir(a[1], 98)); return [h, k, t]; }, arm = (o0, a) => { const e = add(o0, dir(a[0], 74)), h = add(e, dir(a[1], 66)); return [o0, e, h]; }, lF = leg(q.LF), lB = leg(q.LB), aF = arm(shF, q.F), aB = arm(shB, q.B);
  const down = (a) => (a[1] > -60 ? 0 : 1), foot = Math.max(...[lF, lB].map((l, i) => Math.max(l[2][1] + 22, l[1][1] + 20)));
  const boot = (p, l, a) => p.at(l[2][0], l[2][1], { r: a < -50 ? -a - 12 : 0 }, () => p.fill("M-17 -14H15C15 0 30 4 44 8C52 12 52 22 46 22H-16C-22 12 -20 0 -17 -14Z", C.dark, { tone: T(0, -14, 0, 22, 0.75, 0.2), ang: 0 }));
  const legp = (p, l, a, dk) => { boot(p, l, a); p.fill(limb(l, [48 * wd, 40 * wd, 31]), f.legs, { tone: T(l[0][0] - 24, 0, l[0][0] + 28, 0, dk, 0.1, dk * 0.7), ang: 10 }); p.ink([add(l[1], [-13, -8]), add(l[1], [2, 0]), add(l[1], [12, -3])], 4); };
  const hand = (p, h, a) => p.at(h[0], h[1], { r: -a }, () => { p.fill(SM([-10, -6], [10, -8], [14, 8], [8, 22], [-6, 22], [-13, 8]), f.skin, { tone: 0.08, line: 2.2 }); p.line("M12 4L20 12", 5); });
  const armp = (p, l, a, dk, h) => { if (h === "under") return; hand(p, l[2], a[1]); const c = f.coat || f.shirt; if (f.sleeves) { p.fill(limb([l[1], l[2]], [23, 17]), f.skin, { tone: T(0, l[1][1] - 20, 0, l[1][1] + 60, 0.35, 0.05), ang: 30 }); p.fill(limb([l[0], add(l[0], dir(a[0], 40)), add(l[1], dir(a[0], 4))], [38 * wd, 36 * wd, 34]), c, { tone: T(0, l[0][1] - 20, 0, l[1][1] + 20, dk, 0.08), ang: 20 }); } else { p.fill(limb(l, [38 * wd, 33 * wd, 24]), c, { tone: T(0, l[0][1] - 20, 0, l[2][1] + 20, dk, 0.08), ang: 20 }); p.ink([add(l[1], [-12, 4]), add(l[1], [2, -2]), add(l[1], [12, 2])], 4); } };
  const hatchT = T(0, neck[1] - 10, 0, 10, 0.55, 0.22, 0.06), sz = S * s, opt = { cut: 7, res: s > 1.3 ? 1.25 : 1.6 };
  const body = plate(`body-${name}-${tag}`, sz, sz, (p) => p.at(ox * s, oy * s, { s }, () => {
    armp(p, aB, q.B, 0.7); legp(p, lB, q.LB[1], 0.75); legp(p, lF, q.LF[1], 0.5);
    if (f.skirt) p.fill(SM(at(20, -30), at(20, 30), [48, 90], [70, foot - 14], [0, foot - 4], [-72, foot - 14], [-46, 90]), f.skirt, { tone: T(-70, 0, 70, 0, 0.7, 0.15, 0.05, 0.4, 0.1, 0.6), ang: 86 });
    p.fill(limb([at(112, 0), at(150, 2)], [28, 26]), f.skin, { tone: 0.5 });
    const w = wd; p.fill(SM(at(128, 0), at(116, 30 * w), at(76, 37 * w), at(34, 32 * w), at(-14, 31 * w), at(-20, 0), at(-14, -31 * w), at(34, -30 * w), at(80, -36 * w), at(118, -28 * w)), f.vest || f.coat || f.shirt, { tone: hatchT, ang: 24 - q.lean });
    if (f.vest) { p.fill(PO(at(126, 6), at(126, 26), at(60, 30), at(74, 22)), f.shirt, { tone: 0.05 }); for (let i = 0; i < 3; i++) p.fill(EL(...at(52 - i * 20, 26), 5), C.gold, { tone: 0, line: 1.8 }); }
    if (f.coat) { p.fill(PO(at(124, 4), at(122, 28), at(50, 32)), f.shirt, { tone: 0 }); p.fill(PO(at(116, 16), at(122, 26), at(108, 27), at(102, 18)), C.alarm, { tone: 0.1 }); if (q.lean < 40) p.fill(PO(at(8, -32), at(4, 30), [26, 74], [-6, 60], [-44, 84]), f.coat, { tone: T(0, 0, 0, 80, 0.5, 0.15), ang: 70 }); for (let i = 0; i < 2; i++) p.fill(EL(...at(38 - i * 22, 24), 5), C.gold, { tone: 0, line: 1.8 }); }
    if (f.braces) for (const v of [-16, 20]) { p.line(`M${at(118, v)}L${at(-6, v)}`, 11); p.line(`M${at(118, v)}L${at(-6, v)}`, 6, f.braces); }
    if (f.apron) { p.fill(PO(at(84, 4), at(84, 34), at(20, 36), at(20, -10)), f.apron, { tone: 0.12, ang: 24 }); if (q.lean < 40) p.fill(PO(at(22, -24), at(22, 37), [54, 88], [-10, 92]), f.apron, { tone: T(0, -20, 0, 90, 0.35, 0.03), ang: 80 }); p.fill(PO(at(26, -33), at(26, 37), at(14, 37), at(14, -33)), mixc(f.apron, C.ink, 0.25), { tone: 0.2 }); }
    p.fill(PO(at(134, -14), at(136, 18), at(118, 26), at(114, -18)), f.shirt, { tone: 0.02, line: 2.2 });
  }), opt);
  const HW = 250, head = plate(`head-${name}-${feel}`, HW * s, HW * s, (p) => p.at(116 * s, 140 * s, { s: s * 1.12 }, () => drawHead(p, f, feel)), opt);
  const armPl = plate(`arm-${name}-${tag}-${hold || ""}`, sz, sz, (p) => p.at(ox * s, oy * s, { s }, () => { if (hold) p.at(aF[2][0], aF[2][1], { s: o.holdS || 0.85, r: o.holdR || 0 }, () => PROPS[hold](p)); armp(p, aF, q.F, 0.45); p.fill(EL(...shF, 7), C.gold, { tone: 0.1, line: 2.2 }); }), opt);
  const hx = add(at(150, 4), [0, 0]), pct = (v) => `${(v * s).toFixed(1)}px`, flip = o.flip ? "scale:-1 1;" : "", k = S * s, base = foot * s;
  const stick = o.slide ? put(o.slide === "left" ? -1500 : -34, base - 4, plate("stick", 1580, 20, (p) => { p.fill(R(0, 0, 1580, 18), C.wood, { tone: T(0, 0, 0, 18, 0.5, 0.05), ang: 0 }); }, { cut: 0 })) + put(-62, base - 12, plate("foot", 124, 30, (p) => p.fill(PO([10, 0], [114, 0], [124, 28], [0, 28]), C.wood, { tone: T(0, 0, 0, 28, 0.5, 0.1), ang: 0 }), { cut: 0 })) : "";
  const wire = o.rod ? svg(10, 10, `<path d="M0 ${neck[1] * s - 40}V-1400" stroke="${C.ink}" stroke-width="6"/><path d="M-1 ${neck[1] * s - 40}V-1400" stroke="${C.edge}" stroke-width="2.4"/>`) : "";
  const armH = piece(-ox * s, -oy * s, k, k, { id: id + "-arm", origin: `${pct(ox + shF[0])} ${pct(oy + shF[1])}` }, put(0, 0, armPl, { shadow: [2, -7, 0.35] }));
  return piece(x, y - base, 0, 0, { id, origin: `0 ${base}px`, z: o.z, rot: o.rot }, stick + `<div style="position:absolute;left:0;top:0;${flip}transform-origin:0 0">${wire}` + put(-ox * s, -oy * s, body) + (o.behind ? armH : "") + piece(-116 * s, -140 * s, HW * s, HW * s, { style: `translate:${pct(hx[0] + Math.sin(((q.lean * 0.4 + q.head * 0.4) * Math.PI) / 180) * 38)} ${pct(hx[1] - 26)};rotate:${(q.lean * 0.9 + q.head).toFixed(1)}deg;transform-origin:${pct(104)} ${pct(186)}` }, piece(0, 0, HW * s, HW * s, { id: id + "-head", origin: `${pct(104)} ${pct(186)}` }, put(0, 0, head, { shadow: false }))) + (o.behind ? "" : armH) + `</div>`);
}
function drawHead(p, f, feel) {
  const h = f.hair, ht = T(0, -56, 0, 40, 0.7, 0.2);
  if (f.do === "bun") { p.fill(EL(-46, -30, 21, 19), h, { tone: TR(-46, -24, 26, 0.1, 0.8), ang: 30 }); }
  if (f.do === "curly") for (let i = 0; i < 9; i++) { const a = 2.6 + i * 0.36; p.fill(EL(-2 + Math.cos(a) * 46, -10 + Math.sin(a) * 44, 18), h, { tone: 0.6, ang: i * 30 }); }
  p.fill("M-38 -10C-42 -50 34 -56 38 -14C39 -7 40 -4 43 0C47 6 56 10 54 16C52 21 45 20 42 20C44 26 43 30 38 34C36 46 14 52 -4 46C-26 42 -36 18 -38 -10Z", f.skin, { tone: T(-40, 0, 40, 0, 0.42, 0.06, 0, 0), ang: 60 });
  p.wash(EL(20, 20, 13, 10), C.alarm, 0.35);
  p.fill(EL(-12, 6, 8, 11), f.skin, { tone: 0.15, line: 2.2 }); p.line("M-14 2q6 2 3 9", 1.8);
  if (f.do !== "none") p.fill(f.do === "bun" ? "M-41 4C-50 -58 40 -66 38 -18C16 -20 4 -34 0 -38C-4 -18 -18 -10 -26 -2C-30 4 -34 10 -41 4Z" : "M-40 12C-52 -58 40 -66 38 -20C20 -22 8 -26 2 -32C-2 -20 -14 -14 -18 -4L-24 14C-30 26 -38 24 -40 12Z", h, { tone: ht, ang: 100 });
  const e = { calm: [0, -1], glad: [-3, 1], worry: [-7, 0], strain: [6, 0], shut: [0, 1] }[feel] || [0, 0];
  if (feel === "glad" || feel === "shut" || feel === "strain") p.ink(feel === "glad" ? [[17, 1], [24, -6], [31, 1]] : [[16, -2], [24, 3], [32, -3]], 6); else { p.at(24, -2, { sy: 1.35 }, () => p.dot(0, 0, 4.6)); }
  p.ink([[12, -15 + (feel === "worry" ? 3 : 0)], [23, -20 + e[0] * 0.4], [34, -16 + e[0]]], 6);
  if (f.beard) p.fill(SM([-22, 14], [-8, 30], [16, 26], [40, 24], [44, 40], [26, 62], [0, 60], [-20, 40]), h, { tone: 0.5, ang: 95 });
  if (f.tash) { p.fill(SM([44, 22], [30, 22], [12, 34], [2, 28], [14, 40], [34, 36], [50, 30]), h, { tone: 0.5 }); }
  else p.ink({ glad: [[14, 27], [28, 38], [42, 25]], worry: [[20, 36], [30, 29], [40, 33]], strain: [[20, 32], [30, 30], [41, 32]] }[feel] || [[22, 32], [32, 34], [41, 31]], f.beard ? 7 : 5, f.beard ? C.paper : C.ink);
  const c = f.hatc || C.dark, t = T(0, -100, 0, -30, 0.7, 0.12);
  if (f.hat === "cap") { p.fill("M-46 -26C-50 -72 20 -82 42 -34Z", c, { tone: t, ang: 60 }); p.fill("M20 -40C44 -42 66 -34 70 -24C52 -28 34 -26 18 -26Z", c, { tone: 0.4 }); }
  if (f.hat === "bowler") { p.fill("M-38 -32C-42 -92 38 -96 38 -36Z", c, { tone: t, ang: 0 }); p.fill("M-39 -42L38 -46V-34L-38 -30Z", C.alarm, { tone: 0.2 }); p.fill("M-60 -32C-30 -26 30 -30 60 -40C56 -20 -46 -16 -60 -32Z", c, { tone: 0.4 }); }
  if (f.hat === "top") { p.fill("M-36 -34L-42 -120C-20 -128 24 -130 44 -124L36 -38Z", c, { tone: round(-42, 44, 0.8), ang: 0 }); p.fill("M-37 -50L37 -54V-38L-36 -34Z", C.alarm, { tone: 0.2 }); p.fill("M-58 -34C-30 -28 30 -32 58 -42C54 -22 -44 -18 -58 -34Z", c, { tone: 0.4 }); }
  if (f.hat === "boater") { p.fill("M-34 -32L-34 -62H36L36 -36Z", c, { tone: 0.2, ang: 0 }); p.fill("M-34 -46H36V-34H-34Z", C.curtain, { tone: 0.3 }); p.fill("M-64 -30C-20 -24 30 -28 66 -36L66 -30C30 -18 -30 -18 -64 -24Z", c, { tone: 0.3 }); }
  if (f.hat === "scarf") { p.fill("M-43 -12C-48 -62 30 -76 38 -26C14 -44 -14 -36 -43 -12Z", c, { tone: T(0, -64, 0, -14, 0.5, 0.05), ang: 30 }); for (const [x, y] of [[-22, -42], [-4, -52], [16, -50], [-32, -26]]) p.dot(x, y, 4, C.paper); p.fill(SM([4, -56], [-14, -84], [4, -80], [12, -62]), c, { tone: 0.2 }); p.fill(SM([10, -58], [24, -86], [34, -74], [18, -58]), c, { tone: 0.3 }); }
}

/* ---------- Tuppence, the prompter: a small magpie in a top hat. Our narrator ---------- */
/* tuppence(x, y, { id, s, flip, slide, rod }): y is where the feet are. Parts: #id, #id-head, #id-beak (opens with the voice), #id-wing.
   In play(): tuppenceTalks(s) gives breath, nods and the beak */
function tuppence(x, y, o = {}) {
  const { id = "tup", s = 1 } = o, opt = { cut: 6, res: 1.8, gap: 4.4 }, blk = mixc(C.ink, C.sea, 0.22);
  const body = plate("tup-body", 380 * s, 330 * s, (p) => p.at(190 * s, 60 * s, { s }, () => {
    p.fill("M-60 110C-100 150 -150 190 -186 246L-160 250C-120 226 -70 190 -34 160Z", blk, { tone: T(-180, 250, -40, 120, 0.2, 0.7), ang: 130 }); p.ink([[-60, 134], [-110, 186], [-166, 240]], 6, C.sea);
    for (const q of [2, 30]) { p.line(`M${q} 186L${q + 4} 238M${q + 4} 238l22 8M${q + 4} 238l4 12M${q + 4} 238l-18 8`, 7); }
    p.fill("M10 16C60 20 84 70 78 116C72 164 40 194 4 194C-44 192 -76 150 -66 100C-58 56 -30 14 10 16Z", blk, { tone: T(0, 20, 0, 190, 0.75, 0.35), ang: 40 });
    p.fill("M40 44C76 70 82 116 66 150C50 184 14 192 0 184C-6 150 6 80 40 44Z", C.paper, { tone: T(0, 40, 70, 160, 0.3, 0.02), ang: 60 });
    p.fill("M2 28L46 22L58 44L24 66L-6 50Z", C.paper, { tone: 0.02 }); p.fill("M30 46L64 34V66Z", C.curtain, { tone: 0.2 }); p.fill("M30 46L0 38L4 68Z", C.curtain, { tone: 0.35 }); p.fill(EL(30, 47, 7), C.curtain, { tone: 0.1 });
  }), opt);
  const wing = plate("tup-wing", 200 * s, 170 * s, (p) => p.at(150 * s, 26 * s, { s }, () => { p.fill("M8 -6C-20 -18 -56 10 -78 48C-96 78 -118 104 -140 116C-96 124 -40 112 -6 80C16 58 24 16 8 -6Z", C.sea, { tone: T(0, -10, -90, 110, 0.55, 0.12), ang: 140 }); p.fill("M8 -6C-14 -14 -34 6 -42 28C-20 38 6 30 14 14Z", C.paper, { tone: 0.06 }); for (let i = 0; i < 4; i++) p.ink([[-20 - i * 14, 40 + i * 6], [-50 - i * 14, 70 + i * 8], [-88 - i * 10, 100 + i * 4]], 5); p.fill(EL(-2, 8, 6), C.gold, { tone: 0.1, line: 2 }); }), opt);
  const head = plate("tup-head", 230 * s, 230 * s, (p) => p.at(90 * s, 150 * s, { s }, () => { p.fill("M44 -14C70 -14 98 -4 116 10C94 12 66 14 44 10Z", C.gold, { tone: T(0, -14, 0, 12, 0.55, 0.1), ang: 0 }); p.fill(EL(8, 0, 48, 44), blk, { tone: T(0, -44, 0, 44, 0.8, 0.35), ang: 30 }); p.fill(EL(24, -6, 14), C.paper, { tone: 0, line: 2 }); p.dot(27, -5, 7.5); p.dot(29.5, -8, 2.4, C.paper); p.at(2, -30, { r: -8 }, () => { p.fill("M-32 0L-38 -78C-14 -86 20 -86 40 -80L32 -2Z", C.curtain, { tone: round(-38, 40, 0.8), ang: 0 }); p.fill("M-33 -18L34 -20V-4L-32 0Z", C.gold, { tone: 0.1 }); p.fill("M-54 2C-26 8 26 4 54 -6C50 14 -40 18 -54 2Z", C.curtain, { tone: 0.35 }); }); }), opt);
  const beak = plate("tup-beak", 90 * s, 40 * s, (p) => p.at(8 * s, 8 * s, { s }, () => p.fill("M0 0C24 2 46 2 66 2C48 14 20 20 0 14Z", C.gold, { tone: 0.35, ang: 0 })), { ...opt, cut: 2 });
  const h = 310 * s, stick = o.slide ? put(o.slide === "left" ? -1500 : -34, h - 12 * s, plate("stick", 1580, 20, (p) => p.fill(R(0, 0, 1580, 18), C.wood, { tone: T(0, 0, 0, 18, 0.5, 0.05), ang: 0 }), { cut: 0 })) : "";
  return piece(x, y - h, 0, 0, { id, origin: `0 ${h}px`, z: o.z }, stick + `<div style="position:absolute;left:0;top:0;${o.flip ? "scale:-1 1;" : ""}">${o.rod ? svg(9, 9, `<path d="M4 90V-1300" stroke="${C.ink}" stroke-width="5"/><path d="M3 90V-1300" stroke="${C.edge}" stroke-width="2"/>`) : ""}` + put(-190 * s, 0, body) + piece(-74 * s, -110 * s, 230 * s, 230 * s, { id: id + "-head", origin: `${90 * s}px ${190 * s}px` }, put(126 * s, 153 * s, beak, { id: id + "-beak", origin: `${8 * s}px ${10 * s}px`, shadow: false }) + put(0, 0, head, { shadow: false })) + put(-160 * s, 96 * s, wing, { id: id + "-wing", origin: `${148 * s}px ${34 * s}px`, shadow: [2, -5, 0.3] }) + `</div>`);
}
function tuppenceTalks(s, id = "tup") { s.talk(`#${id}-beak`, { y: 0, scaleY: 0, rot: 26 }); s.talk(`#${id}-head`, { y: -5, scaleY: 0, rot: -3 }); s.sway(`#${id}-head`, { rot: 2.2, period: 4.3 }); s.sway(`#${id}`, { rot: 0.8, period: 6.1 }); s.sway(`#${id}-wing`, { rot: 2.5, period: 5 }); }
/* breath for a crowd of actors: living(s, "bea", "gus") */
function living(s, ...ids) { ids.forEach((id, i) => { s.sway(`#${id}`, { rot: 0.7, period: 5 + i * 0.9 }); s.sway(`#${id}-head`, { rot: 2, period: 4.1 + i * 0.7 }); }); }

/* ---------- transitions need a few big cards of their own ---------- */
const SPOT = (x, side) => { const id = (side === "in" ? x.next : x.prev)?.dataset.scene, d = Film.scenes.find((q) => q.id === id) || {}; return d[side === "in" ? "spotIn" : "spotOut"] || [960, 560]; };
const bigCurtain = () => plate("bigcurtain", 1010, 1130, (p) => { folds(p, 1010, 1130, 10, C.curtain, { seed: 9 }); for (const [d, k] of [[120, 22], [84, 8]]) { p.fill(R(0, 1130 - d - k, 1010, k), C.gold, { tone: T(0, 0, 1010, 0, 0.5, 0, 0.4, 0, 0.5, 0, 0.4, 0, 0.5), ang: 90, line: 2.4 }); } }, { cut: 0, gap: 6.4 });
const slipcase = () => plate("caption", 1500, 122, (p) => { /* the printed slip under the stage */ p.fill(PO([22, 0], [1478, 0], [1500, 22], [1500, 100], [1478, 122], [22, 122], [0, 100], [0, 22]), C.paper, { tone: 0, line: 0, tint: 0 }); p.line(PO([32, 10], [1468, 10], [1490, 32], [1490, 90], [1468, 112], [32, 112], [10, 90], [10, 32]), 3); p.line(PO([36, 17], [1464, 17], [1483, 36], [1483, 86], [1464, 105], [36, 105], [17, 86], [17, 36]), 1.4); for (const s of [0, 1]) p.at(s ? 1500 : 0, 61, { sx: s ? -1 : 1 }, () => { for (const q of [-1, 1]) p.fill(`M44 0C54 ${q * 30} 84 ${q * 34} 104 ${q * 22}C96 ${q * 14} 78 ${q * 6} 44 0Z`, C.leaf, { tone: T(0, -30, 0, 30, 0.5, 0.05), ang: 60, line: 2 }); p.fill(PO([36, 0], [52, -13], [100, 0], [52, 13]), C.curtain, { tone: T(0, -13, 0, 13, 0.5, 0), ang: 0, line: 2.2 }); }); }, { cut: 5, res: 1.5, stain: 0 });

world({
  air: "air-room", name: "Toy theatre",
  googleFonts: ["IM+Fell+DW+Pica", "Abril+Fatface", "Stardos+Stencil:wght@700"],
  fonts: ["48px 'IM Fell DW Pica'", "60px 'Abril Fatface'", "700 60px 'Stardos Stencil'"],
  step: 12,
  css: `
    #stage { background:${C.house}; color:${C.ink}; font-family:'IM Fell DW Pica',serif }
    .sign { position:absolute; font-family:'Abril Fatface',serif; line-height:.98; text-align:center }
    .stencil { position:absolute; font-family:'Stardos Stencil',serif; font-weight:700; text-align:center; color:${C.ink}; opacity:.72; letter-spacing:.04em }
    #cap p { position:absolute; left:${210 - 13}px; bottom:${24 - 13}px; width:${1500 + 26}px; height:${122 + 26}px; box-sizing:border-box; padding:0 130px 6px; margin:0; display:flex; align-items:center; justify-content:center; text-align:center; font-size:47px; line-height:1.02; color:${C.ink}; background:url(${slipcase().src}) 0 0/100% 100% }
    #cap p b { font-weight:400 }
    #cap span { opacity:.5 } #cap span.said { opacity:1 }
  `,
  /* the dark behind everything: the brick wall of the house */
  ground: () => layer(0.3, `<div class="fill" style="background:${C.house}"></div>`),
  /* gaslight falls off towards the top corners, and old paper is never clean */
  over: () => `<div class="fill" style="background:radial-gradient(125% 125% at 50% 88%, transparent 62%, ${C.house}a0 100%)"></div><div class="fill" style="background-image:${Kit.texture("grain", { light: 9, dark: 11 })}"></div>`,
  caption: (words) => `<p><b>${words}</b></p>`, captionLetters: 58, captionWords: true,
  enter: "slideOn", leave: "slideOff", transition: "curtain",
  moves: {
    /* pushed on by a stick, in two shoves, and it rocks when the hand stops */
    slideOn: (s, el, t, o) => { const k = (o.from || "left") === "left" ? -1 : 1, D = o.dist ?? 900, d = o.for ?? 1, r = s.actor(el).base.rot; s.tween(el, { x: [k * D, k * D * 0.4] }, { at: t, for: d * 0.42, ease: "soft" }); s.tween(el, { x: 0 }, { at: t + d * 0.5, for: d * 0.5, ease: "out" }); s.tween(el, { rot: [r + k * 3, r] }, { at: t + d * 0.86, for: 0.7, ease: "settle" }); return { contact: t + d * 0.6 }; },
    /* let down from the flies on strings: comes to a stop, dips, and swings a little */
    lower: (s, el, t, o) => { const d = o.for ?? 1.1, r = s.actor(el).base.rot; s.tween(el, { y: [-(o.dist ?? 800), 14] }, { at: t, for: d, ease: "inOut" }); s.tween(el, { y: 0 }, { at: t + d, for: 0.4, ease: "soft" }); s.tween(el, { rot: [r + (o.turn ?? 5), r] }, { at: t + d * 0.6, for: 1.5, ease: "settle" }); return { contact: t + d }; },
    /* hauled up by a rope, three pulls with a rest between */
    hoist: (s, el, t, o) => { const D = o.dist ?? 600, d = o.for ?? 1.5; [0.62, 0.28, 0].forEach((q, i) => s.tween(el, { y: i ? D * q : [D, D * q] }, { at: t + (i * d) / 3, for: (d / 3) * 0.72, ease: "out" })); return { contact: t + 0.1 }; },
    /* up through the trapdoor, fast, with a hop at the top */
    popUp: (s, el, t, o) => { const d = o.for ?? 0.34; s.tween(el, { y: [o.dist ?? 460, -26] }, { at: t, for: d, ease: "out" }); s.tween(el, { y: 0 }, { at: t + d, for: 0.16, ease: "fall" }); return { contact: t + d + 0.16 }; },
    /* a flat that lay on the boards is tipped up on its bottom edge and claps upright */
    tipUp: (s, el, t, o) => { const d = o.for ?? 0.5; el.style.transformOrigin = "50% 100%"; s.tween(el, { rx: [88, 0] }, { at: t, for: d, ease: "in" }); s.tween(el, { rx: [-7, 0] }, { at: t + d, for: 0.5, ease: "settle" }); return { contact: t + d }; },
    /* a sign is held up and knocked in with one blow, a bit crooked, then it hangs */
    nail: (s, el, t, o) => { const r = s.actor(el).base.rot; s.tween(el, { rot: [r - 9, r - 6], scale: [1.14, 1] }, { at: t, for: 0.17, ease: "in" }); s.tween(el, { rot: r }, { at: t + 0.17, for: 0.9, ease: "settle" }); return { contact: t + 0.17 }; },
    /* off again */
    slideOff: (s, el, t, o) => { const k = (o.to || "left") === "left" ? -1 : 1, d = o.for ?? 0.8, D = o.dist ?? 1300; s.tween(el, { rot: s.actor(el).base.rot - k * 3 }, { at: t, for: 0.15 }); s.tween(el, { x: k * D }, { at: t + 0.1, for: d, ease: "in" }); return { contact: t + 0.1, end: t + d + 0.1 }; },
    flyOut: (s, el, t, o) => { const d = o.for ?? 0.9; s.tween(el, { y: 20 }, { at: t, for: 0.18, ease: "soft" }); s.tween(el, { y: -(o.dist ?? 1100) }, { at: t + 0.18, for: d, ease: "in" }); return { contact: t + 0.18, end: t + d + 0.18 }; },
    sink: (s, el, t, o) => { const d = o.for ?? 1.1; s.tween(el, { y: o.dist ?? 520 }, { at: t, for: d, ease: "soft" }); return { contact: t, end: t + d }; },
    /* a cut string: hangs by one corner for a moment, then goes */
    cutLoose: (s, el, t, o) => { const r = s.actor(el).base.rot; s.tween(el, { rot: r + (o.turn ?? 38) }, { at: t, for: 0.32, ease: "settle" }); s.tween(el, { y: o.dist ?? 700, rot: r + (o.turn ?? 38) * 1.9 }, { at: t + 0.36, for: 0.5, ease: "fall" }); return { contact: t + 0.86, end: t + (o.stay ? 9e3 : 0.9) }; },
  },
  transitions: {
    /* the house curtain closes on the old scene and opens on the new one */
    curtain: { time: 1.8, sound: [{ id: "curtain-run", at: 0.35 }, { id: "curtain-run", at: 1.35, db: -3 }], html: () => put(-40, -20, bigCurtain(), { id: "tl", origin: "0 0" }) + put(950, -20, bigCurtain(), { id: "tr", flip: true, origin: "100% 0" }),
      run(x) { for (const [q, k] of [["#tl", -1], ["#tr", 1]]) { x.tween(q, { x: [k * 1080, 0], skewX: [k * 5, 0] }, { for: 0.72, ease: "out" }); x.tween(q, { x: k * 1080, skewX: k * -6 }, { at: 0.98, for: 0.82, ease: "in" }); } x.show(x.next, 0.84); x.hide(x.prev, 0.84); } },
    /* the next place is let down from the flies, roller first */
    flies: { time: 1.4, sound: [{ id: "pulley", at: 0.15, db: -2 }, { id: "trap-thud", at: 1.02 }], html: () => put(-60, 1056, plate("roller", 2040, 44, (p) => p.fill(R(0, 0, 2040, 40), C.wood, { tone: T(0, 0, 0, 40, 0.6, 0.02, 0.4), ang: 0 }), { cut: 0 }), { id: "roll" }),
      run(x) { x.tween(x.next, { y: [-1090, 0] }, { for: 1.0, ease: "fall" }); x.tween(x.next, { y: -26 }, { at: 1.0, for: 0.12, ease: "out" }); x.tween(x.next, { y: 0 }, { at: 1.12, for: 0.14, ease: "fall" }); x.tween("#roll", { y: [-1090, 0] }, { for: 1.0, ease: "fall" }); x.tween("#roll", { y: 60 }, { at: 1.12, for: 0.26, ease: "in" }); } },
    /* side wings slide out of their grooves, left ones to the left and right ones to the right */
    wings: { time: 1.3, sound: [{ id: "slide-wood1", at: 0.12 }, { id: "slide-wood2", at: 0.45, db: -3 }], copies: { n: 6, clip: (i) => `inset(0 ${100 - ((i + 1) * 100) / 6 - 0.05}% 0 ${(i * 100) / 6}%)` }, html: () => range(6, (i) => `<div id="e${i}" style="position:absolute;top:0;height:1080px;width:12px;background:${C.cloth};border-right:4px solid ${C.ink};left:${i < 3 ? (i + 1) * 320 - 8 : i * 320 - 6}px"></div>`),
      run(x) { for (let i = 0; i < 6; i++) { const L = i < 3, n = L ? i : 5 - i, o = { at: (2 - n) * 0.17, for: 0.92, ease: "inOut" }, d = (L ? -1 : 1) * ((n + 1) * 320 + 60); x.tween(x.copy(i), { x: d }, o); x.tween(`#e${i}`, { x: d }, o); } } },
    /* the whole stage turns on its pin to show the other side */
    turn: { time: 1.6, sound: [{ id: "rope-creak2", at: 0.45, rate: 0.72 }, { id: "trap-thud", at: 1.5, db: -6 }], html: () => put(910, -20, plate("spine", 100, 1120, (p) => { p.fill(R(0, 0, 100, 1120), C.wood, { tone: T(0, 0, 100, 0, 0.6, 0.2, 0.05, 0.5), ang: 90 }); for (let i = 0; i < 9; i++) p.fill(R(16, 40 + i * 124, 68, 26), C.dark, { tone: 0.5, ang: 0 }); }, { cut: 0 }), { id: "spine" }),
      run(x) { x.tween(x.prev, { ry: [0, 90], scale: [1, 0.9] }, { for: 0.78, ease: "in" }); x.hide(x.prev, 0.78); x.show(x.next, 0.82); x.tween(x.next, { ry: [-90, 0], scale: [0.9, 1] }, { at: 0.82, for: 0.78, ease: "out" }); x.show("#spine", 0.74); x.tween("#spine", { scaleX: [0.3, 1] }, { at: 0.74, for: 0.05, ease: "out" }); x.tween("#spine", { scaleX: 0.2 }, { at: 0.81, for: 0.05, ease: "in" }); x.hide("#spine", 0.87); } },
    /* lights out but for one lamp, which finds the next thing. Put spotOut: [x, y] on the old scene and spotIn: [x, y] on the new one */
    spot: { time: 1.6, sound: [{ id: "lamp-clank", at: 0.42 }, { id: "lamp-clank", at: 0.95, db: -4 }], html: () => `<div id="blk" style="display:none;background:${C.house}"></div>`,
      run(x) { const c = (r, p) => `circle(${r}px at ${p[0]}px ${p[1]}px)`, a = SPOT(x, "out"), b = SPOT(x, "in"); x.tween(x.prev, { clipPath: [c(2100, a), c(210, a)] }, { for: 0.4, ease: "out" }); x.hide(x.prev, 0.74); x.show(x.next, 0.95); x.tween(x.next, { clipPath: [c(200, b), c(215, b)] }, { at: 0.95, for: 0.35, ease: "soft" }); x.tween(x.next, { clipPath: c(2100, b) }, { at: 1.3, for: 0.3, ease: "in" }); } },
    /* we go down through the floor: the boards rise past the lens */
    under: { time: 1.3, sound: [{ id: "trap-thud", at: 0.2 }, { id: "slide-wood3", at: 0.7, db: -4 }], html: () => put(-160, 1080, plate("slab", 2240, 130, (p) => { p.fill(R(0, 0, 2240, 44), C.wood, { tone: 0.12, ang: 0 }); for (let i = 1; i < 9; i++) p.line(`M${i * 250} 0V44`, 4); p.fill(R(0, 44, 2240, 86), C.dark, { tone: T(0, 44, 0, 130, 0.4, 0.95), ang: 0 }); for (let i = 0; i < 9; i++) p.fill(R(60 + i * 250, 44, 90, 70), C.wood, { tone: TR(105 + i * 250, 124, 100, 0, 0.75), ang: 45 }); }, { cut: 0 }), { id: "slab" }),
      run(x) { x.tween(x.prev, { y: [0, -1210] }, { for: 1.3, ease: "inOut" }); x.tween("#slab", { y: [0, -1210] }, { for: 1.3, ease: "inOut" }); x.tween(x.next, { y: [1210, 0] }, { for: 1.3, ease: "inOut" }); } },
    /* the sea comes up on its rails, covers all, and goes down again: days pass */
    tide: { time: 1.8, sound: [{ id: "slide-wood1", at: 0.2 }, { id: "slide-wood3", at: 1.2, db: -3 }], html: () => range(4, (i) => waves({ i, y: -130 + i * 270, h: 460, big: 1.7, rail: false, x: -140, w: 2300, id: `sea${i}` })),
      run(x) { x.show(x.next, 0.96); x.hide(x.prev, 0.96); for (let i = 0; i < 4; i++) { const k = i % 2 ? 1 : -1, d = (3 - i) * 0.09; x.tween(`#sea${i}`, { y: [1300 - i * 180, 0] }, { at: d, for: 0.66, ease: "out" }); x.tween(`#sea${i}`, { y: 1300 - i * 180 }, { at: 1.02 + i * 0.03, for: 0.68, ease: "in" }); x.tween(`#sea${i}`, { x: [k * 110, -k * 110] }, { for: 1.8, ease: "soft" }); } } },
  },
  sounds: {
    slideOn: ["slide-wood1", "slide-wood2", "slide-wood3"], slideOff: ["slide-wood2", "slide-wood3", "slide-wood1"], lower: "pulley", hoist: ["rope-creak1", "rope-creak2", "rope-creak3"], flyOut: "pulley",
    popUp: "trap-thud", sink: "rope-creak2", tipUp: "trap-thud", nail: ["wood-knock1", "wood-knock2", "wood-knock3"], cutLoose: "wood-knock2", fall: "trap-thud",
  },
});
