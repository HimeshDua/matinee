/* The big night: a cartoon launch show on a real stage.
   One stage, cut into planes (hall, live wall, floor, actors, audience), painted on one canvas for every picture.
   Units: the stage is 1920 wide. Feet stand on the floor at y 640 (back) to 750 (front edge). The camera can dolly (d), zoom, pan, roll. */
const MOODS = {
  sunset: { main: "#ff6a55", hot: "#ff3f46", second: "#ff9a3c", light: "#ffc648", cream: "#fff3e2", ink: "#1b1719", still: "#2a52a6", dress: "#1f8a83", tint: [1.15, 0.88, 0.74], led: "#ffc08a" },
  lagoon: { main: "#12a594", hot: "#0b6e8a", second: "#7fd36b", light: "#ffe27a", cream: "#f6fbef", ink: "#10201f", still: "#e4572e", dress: "#e4572e", tint: [0.8, 1.05, 1.0], led: "#a8f0dc" },
  velvet: { main: "#d6336c", hot: "#8f1d4f", second: "#f783ac", light: "#ffd8a8", cream: "#fff0f3", ink: "#22101a", still: "#5c7c2e", dress: "#e09f1f", tint: [1.12, 0.8, 0.95], led: "#ffb3cd" },
};
const C = MOODS[Film.info.mood] || MOODS.sunset;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, p) => a + (b - a) * p, sst = (a, b, v) => { const p = cl((v - a) / (b - a)); return p * p * (3 - 2 * p); };
const EZ = { out: (p) => 1 - (1 - p) ** 3, out5: (p) => 1 - (1 - p) ** 5, in: (p) => p * p * p, soft: (p) => p * p * (3 - 2 * p), lin: (p) => p, back: (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2 };
const ramp = (t, a, dur, e = EZ.out) => e(cl((t - a) / dur));
const ring = (t, a, f = 22, k = 7) => (t < a ? 0 : Math.exp(-k * (t - a)) * Math.sin(f * (t - a)));          /* a swing that dies away, starts at 0 */
const ringc = (t, a, f = 22, k = 7) => (t < a ? 0 : Math.exp(-k * (t - a)) * Math.cos(f * (t - a)));         /* the same, starts at 1 */
let BEAT = 60 / 116; const tempo = (bpm) => (BEAT = 60 / bpm);          /* tempo(104) at the top of scenes.js: crowd and hops follow the music */
/* keys: [[when, seconds, {values}, ease]], the first is the start */
const track = (t, keys) => { const v = { ...keys[0][2] }; for (const [a, dur, to, e] of keys.slice(1)) { if (t < a) continue; const p = dur ? (e || EZ.soft)(cl((t - a) / dur)) : 1; for (const k in to) v[k] = mix(v[k], to[k], p); } return v; };
const FONT = "800 200px 'Bricolage Grotesque'";

/* ---------- pictures from the user. None are needed: without them a small robot is the host ----------
   figure("host", "images/host.png", { feet: [741, 1757], neck: [741, 520], shoulder: [913, 590], elbow: [1115, 483], wrist: [1236, 393], eyes: [[704, 354], [801, 358]], eye: [32, 22], brow: [800, 323], cloth: "#2a52a6" })
   Measured in pixels of the picture. world.md says which pictures to make and where to measure. */
const FIGURES = {}; const figure = (name, file, rig = {}) => { FIGURES[name] = { file, rig }; };

const Show = {
  VX: 960, VY: 432, im: {}, ready: false,
  async load() {
    const get = async (f) => { const at = (window.FILM_FILES || {})[f]; if (!at) return null; const i = new Image(); i.src = at; await i.decode(); return i; };
    this.im.stage = (await get("images/stage.jpg")) || this.paintStage();
    this.prep(); this.gl(); for (const [k, F] of Object.entries(FIGURES)) { const i = await get(F.file); if (i) { this.im[k] = i; if (F.rig.feet) this.mesh(k, i, F.rig); } }
    this.ready = true;
  },
  cv(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; },
  /* the empty hall, for a film without images/stage.jpg: 1920 x 762, the same places as in the picture */
  paintStage() {
    const [c, x] = this.cv(1920, 762), lg = (a, b, d, e, ...s) => { const q = x.createLinearGradient(a, b, d, e); s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v)); return q; }, r = rng(12);
    x.fillStyle = lg(0, 0, 0, 700, "#15131a", "#26242c", "#1a181e"); x.fillRect(0, 0, 1920, 762);
    x.strokeStyle = "rgba(255,240,230,.035)"; x.lineWidth = 2; for (let i = 0; i < 22; i++) { x.beginPath(); x.moveTo(380 + i * 55, 0); x.lineTo(380 + i * 55, 640); x.stroke(); }
    for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(1920, 0); x.scale(-1, 1); }
      /* three balconies, each with its own dark opening, a soft lit lip and a rail */
      for (const [y, w, h] of [[-120, 190, 330], [170, 250, 300], [400, 255, 330]]) { x.fillStyle = lg(0, y, w, y + 60, "#4a3230", "#2b2329"); x.beginPath(); x.roundRect(-80, y, w + 80, h, [0, 70, 0, 0]); x.fill(); x.fillStyle = lg(0, y + 80, 0, y + h, "#0d0c10", "#19171d"); x.beginPath(); x.roundRect(-80, y + 92, w - 10, h - 80, [0, 60, 0, 0]); x.fill(); x.strokeStyle = "rgba(255,170,130,.28)"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, y + 2); x.lineTo(w - 70, y + 2); x.arc(w - 70, y + 72, 70, -Math.PI / 2, 0); x.stroke();
        x.strokeStyle = "rgba(200,130,105,.42)"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, y - 44); x.lineTo(w - 90, y - 34); for (let i = 0; i < 9; i++) { x.moveTo(i * (w - 90) / 9, y - 42 + i); x.lineTo((i + 0.5) * (w - 90) / 9, y); x.lineTo((i + 1) * (w - 90) / 9, y - 40 + i); } x.stroke(); }
      /* a tower, and a bar with two lamps */
      const truss = (x0, y0, x1, y1, w, n) => { const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * w, ny = (x1 - x0) / L * w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.moveTo(x0 + nx, y0 + ny); x.lineTo(x1 + nx, y1 + ny); for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, o = i % 2; x.moveTo(mix(x0, x1, p) + nx * o, mix(y0, y1, p) + ny * o); x.lineTo(mix(x0, x1, q) + nx * (1 - o), mix(y0, y1, q) + ny * (1 - o)); } x.stroke(); };
      x.strokeStyle = "#4b4650"; x.lineWidth = 5; truss(392, 0, 392, 650, 42, 15); x.strokeStyle = "#5d4a48"; x.lineWidth = 4; truss(20, -20, 280, 96, 30, 9);
      for (const [a, b] of [[74, 44], [182, 96]]) { x.save(); x.translate(a, b); x.rotate(0.55); x.fillStyle = lg(0, -16, 0, 18, "#4c474d", "#121014"); x.beginPath(); x.roundRect(-26, -16, 50, 32, 7); x.fill(); x.fillStyle = "#c98f6d"; x.beginPath(); x.ellipse(24, 0, 6, 14, 0, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = "#17151a"; x.fillRect(196, 676, 150, 90); x.fillStyle = "#ffcfa0"; x.shadowColor = "#ff9a5c"; x.shadowBlur = 14; x.fillRect(196, 674, 140, 4); x.shadowBlur = 0; x.restore(); }
    x.strokeStyle = "#3c3740"; x.lineWidth = 7; for (const d of [0, 22]) { x.beginPath(); x.moveTo(640, 6 + d); x.quadraticCurveTo(960, 34 + d, 1280, 6 + d); x.stroke(); }
    /* the floor: polished, with marks of many shows */
    x.save(); x.beginPath(); x.ellipse(960, 696, 631, 61, 0, 0, 7); x.fillStyle = lg(0, 635, 0, 757, "#4e4b52", "#98949a"); x.fill(); x.clip(); for (let i = 0; i < 520; i++) { const X = 330 + r() * 1260, w = 20 + r() * 130, near = 1 - Math.abs(X - 960) / 640; x.fillStyle = r() < 0.6 ? `rgba(255,250,245,${(0.02 + r() * 0.07) * near + 0.01})` : `rgba(12,10,14,${0.03 + r() * 0.08})`; x.beginPath(); x.ellipse(X, 636 + r() * 122, w, 1.5 + r() * 6, (r() - 0.5) * 0.06, 0, 7); x.fill(); }
      const q = x.createRadialGradient(960, 690, 20, 960, 690, 420); q.addColorStop(0, "rgba(255,255,255,.4)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.save(); x.translate(960, 690); x.scale(1, 0.11); x.translate(-960, -690); x.fillStyle = q; x.fillRect(500, 200, 920, 980); x.restore(); x.restore();
    return c;
  },
  /* one row of the audience, from behind: [x, y of the head, size, hair]. Lit by the stage from the front, so only edges glow */
  crowd(list, seed) {
    const [c, x] = this.cv(1960, 520), q = rng(seed), lg = (a, b, d, e, ...s) => { const w = x.createLinearGradient(a, b, d, e); s.forEach((v, i) => w.addColorStop(i / (s.length - 1), v)); return w; };
    for (const [X, Y, R, hair] of list) { x.save(); x.translate(X, Y); x.scale(R / 50, R / 50); const w = 84 + q() * 16, edge = q() < 0.5 ? -1 : 1, H = ["#2a1713", "#1c1213", "#3a2018", "#241a1c"][Math.floor(q() * 4)], top = ["#5a2f28", "#3c2a33", "#57402f", "#2f3338"][Math.floor(q() * 4)];
      const body = () => { x.beginPath(); x.moveTo(-w - 14, 460); x.bezierCurveTo(-w - 12, 150, -w, 84, -44, 66); x.quadraticCurveTo(0, 54, 44, 66); x.bezierCurveTo(w, 84, w + 12, 150, w + 14, 460); x.closePath(); };
      x.fillStyle = "#4a2519"; x.beginPath(); x.roundRect(-20, 30, 40, 50, 12); x.fill(); body(); x.fillStyle = lg(0, 58, 0, 230, top, "#0e090b"); x.fill(); x.save(); x.clip(); x.lineWidth = 8; x.strokeStyle = "rgba(255,150,112,.36)"; x.filter = "blur(3px)"; body(); x.stroke(); x.restore();
      for (const s of [-1, 1]) { x.fillStyle = s === edge ? "#a85a41" : "#5a2c20"; x.beginPath(); x.ellipse(s * 45, 8, 8, 13, s * 0.15, 0, 7); x.fill(); }
      const skull = () => { x.beginPath(); if (hair === 1) { x.ellipse(0, 0, 47, 50, 0, 0, 7); x.moveTo(22, -56); x.ellipse(0, -56, 22, 20, 0, 0, 7); } else if (hair === 2) { x.moveTo(-50, 74); x.bezierCurveTo(-64, -30, -46, -56, 0, -56); x.bezierCurveTo(46, -56, 64, -30, 50, 74); x.quadraticCurveTo(0, 96, -50, 74); } else if (hair === 3) { for (let i = 0; i <= 104; i++) { const a = i / 104 * 6.2832, R = 47 + 9 * Math.abs(Math.sin(a * 6.5)); x.lineTo(Math.cos(a) * R, Math.sin(a) * R - 6); } } else if (hair === 4) { x.moveTo(-49, 2); x.bezierCurveTo(-54, -64, 54, -64, 49, 2); x.lineTo(46, 12); x.quadraticCurveTo(0, 22, -46, 12); } else { x.moveTo(-46, 6); x.bezierCurveTo(-58, -56, -20, -62, 6, -58); x.bezierCurveTo(48, -56, 54, -18, 45, 10); x.bezierCurveTo(40, 48, -38, 50, -46, 6); } };
      if (hair === 4) { x.fillStyle = "#4a2519"; x.beginPath(); x.ellipse(0, 4, 44, 46, 0, 0, 7); x.fill(); }
      const g = x.createRadialGradient(edge * 14, -34, 4, 0, 0, 72); g.addColorStop(0, hair === 4 ? C.hot : "#6b3d2e"); g.addColorStop(0.45, H); g.addColorStop(1, "#0a0607"); skull(); x.fillStyle = g; x.fill(); x.save(); skull(); x.clip(); x.lineWidth = 7; x.filter = "blur(2.5px)"; x.strokeStyle = "rgba(255,158,118,.62)"; x.translate(-edge * 1.5, 2); skull(); x.stroke(); x.restore(); x.restore(); }
    x.globalCompositeOperation = "source-atop"; x.fillStyle = lg(0, 180, 0, 520, "rgba(7,5,7,0)", "rgba(7,5,7,.86)"); x.fillRect(0, 0, 1960, 520); x.globalCompositeOperation = "source-over";
    const [d, z] = this.cv(1960, 520); z.drawImage(c, 0, 0); z.globalCompositeOperation = "source-atop"; z.fillStyle = "#070608"; z.fillRect(0, 0, 1960, 520); return { lit: c, dark: d };
  },
  prep() {
    const st = this.im.stage, K = 1920 / st.width, H = 1080;
    /* hall: colour and grey, each with a left and a right half that light up alone */
    const half = (grey, side) => { const [c, x] = this.cv(1920, H); x.filter = grey ? "saturate(0.12)" : "none"; x.drawImage(st, 0, 0, 1920, st.height * K); x.filter = "none";
      /* the wall in the picture goes: ours hangs there */ x.filter = "blur(10px)"; x.fillStyle = "#121014"; x.beginPath(); x.moveTo(396, 216); x.quadraticCurveTo(962, 280, 1530, 216); x.lineTo(1530, 622); x.lineTo(396, 622); x.fill(); x.filter = "none"; { x.filter = "blur(4px)"; x.fillStyle = "#0f0d10"; x.beginPath(); x.ellipse(961, 694, 652, 84, 0, 0, 7); x.fill(); x.filter = "none"; const q = x.createLinearGradient(0, 690, 0, 740); q.addColorStop(0, "rgba(13,11,14,0)"); q.addColorStop(1, "#0d0b0e"); x.fillStyle = q; x.fillRect(0, 690, 1920, 400); }
      x.globalCompositeOperation = "destination-in"; const g = x.createLinearGradient(620, 0, 1300, 0); g.addColorStop(0, side ? "transparent" : "#000"); g.addColorStop(1, side ? "#000" : "transparent"); x.fillStyle = g; x.fillRect(0, 0, 1920, H); return c; };
    this.hall = [half(0, 0), half(0, 1)]; this.hallG = [half(1, 0), half(1, 1)];
    /* floor: grey, cut to the round stage, with the front face below it. Origin 300,600 */
    { const [c, x] = this.cv(1320, 480); x.filter = "saturate(0) contrast(1.15) brightness(0.5)"; x.drawImage(st, -300 - 960 * 0.11, -600, 1920 * 1.11, st.height * K); x.filter = "none";
      const face = x.createLinearGradient(0, 170, 0, 420); face.addColorStop(0, "rgba(26,24,28,0)"); face.addColorStop(0.12, "#17161a"); face.addColorStop(1, "#0b0b0d"); x.fillStyle = face; x.fillRect(0, 168, 1320, 312);
      x.globalCompositeOperation = "destination-in"; const [m, y] = this.cv(1320, 480); y.fillStyle = "#000"; y.beginPath(); y.filter = "blur(0.8px)"; y.ellipse(660, 96, 631, 61, 0, 0, 7); y.fill(); x.drawImage(m, 0, 0); this.floor = c; this.floorM = m; }

    /* audience: a back row, and five big ones in front who hop on their own */
    { const q = rng(7), row = []; for (let i = 0; i < 17; i++) row.push([40 + i * 118 + (q() - 0.5) * 34, 152 + q() * 38 - 26 * Math.abs(i - 8) / 8, 38 + q() * 6, [0, 3, 2, 0, 1, 4, 3, 0, 2, 1, 0, 3, 0, 4, 2, 0, 3][i]]); this.audB = this.crowd(row, 3); }
    this.audF = [[60, 300, 66, 0], [420, 318, 72, 2], [820, 346, 70, 1], [1160, 330, 74, 3], [1560, 312, 72, 4]].map((p, i) => this.crowd([p, ...(i === 4 ? [[1890, 316, 66, 0]] : [])], 20 + i));
    /* soft light sprites */
    { const [c, x] = this.cv(420, 1000), d = x.createImageData(420, 1000); for (let y = 0; y < 1000; y++) { const w = 8 + y * 0.17, a = 255 * Math.pow(1 - y / 1000, 1.25) * Math.min(1, y / 14); for (let i = 0; i < 420; i++) { const u = (i - 210) / w, q = (y * 420 + i) * 4; d.data[q] = d.data[q + 1] = d.data[q + 2] = 255; d.data[q + 3] = a * Math.exp(-u * u * 1.6) * 0.8; } } x.putImageData(d, 0, 0); this.beamS = c; }
    { const [c, x] = this.cv(256, 256), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${((1 - i / 10) ** 2 * (1 + i / 5)).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); this.glow = c; }
    { const [c, x] = this.cv(256, 256), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(0,0,0,${((1 - i / 10) ** 2 * (1 + i / 5)).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); this.shade = c; }
    { const [c, x] = this.cv(8, 8); x.fillStyle = "rgba(0,0,0,0.045)"; x.fillRect(0, 7, 8, 1); x.fillRect(7, 0, 1, 8); this.dots = c; }
    { const [c, x] = this.cv(1920, 1080), g = x.createRadialGradient(960, 520, 560, 960, 540, 1180); g.addColorStop(0, "rgba(8,5,8,0)"); g.addColorStop(1, "rgba(8,5,8,0.62)"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080); this.vig = c; }
    [this.W, this.w] = this.cv(2200, 760); [this.M, this.m] = this.cv(48, 17); [this.M2, this.m2] = this.cv(18, 6); [this.M3, this.m3] = this.cv(6, 2); [this.F, this.f] = this.cv(1320, 480); [this.B, this.b] = this.cv(240, 135); [this.A, this.a] = this.cv(96, 54); [this.L, this.l] = this.cv(1960, 520); [this.R, this.r] = this.cv(1000, 520); [this.PH, this.ph] = this.cv(320, 180);
  },

  /* ---------- a figure: a picture on a soft mesh that can bend, squash and wave. Painted by hand, triangle by triangle, so it needs no graphics card ---------- */
  gl() { this.NX = 58; this.NY = 72; [this.G, this.g] = this.cv(1700, 1760); this.tex = {}; },
  mesh(k, im, rig) {
    const { NX, NY } = this, lv = []; let src = im, w = im.width, h = im.height;
    for (let l = 0; l < 4; l++) { const [c, x] = this.cv(w, h); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; d[i] *= a; d[i + 1] *= a; d[i + 2] *= a; } lv.push({ w, h, d }); src = c; w = Math.round(w / 2); h = Math.round(h / 2); }
    const full = [], L = lv[3]; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let on = false; for (let y = Math.max(0, Math.floor(j / NY * L.h) - 1); y <= Math.min(L.h - 1, Math.ceil((j + 1) / NY * L.h) + 1) && !on; y++) for (let x = Math.max(0, Math.floor(i / NX * L.w) - 1); x <= Math.min(L.w - 1, Math.ceil((i + 1) / NX * L.w) + 1); x++) if (L.d[(y * L.w + x) * 4 + 3] > 2) { on = true; break; } full.push(on); }
    let top = 0; { const q = lv[2]; find: for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (q.d[(y * q.w + x) * 4 + 3] > 40) { top = y * 4; break find; } }
    /* from here on a figure is 785 units high from the feet to the hair, whatever the size of the picture */
    const f = 785 / (rig.feet[1] - top), U = (p) => p && [p[0] * f, p[1] * f], foot = U(rig.feet); this.tex[k] = { lv, full, col: {}, UW: w0(im) * f, UH: im.height * f, foot, neck: U(rig.neck) || [foot[0], foot[1] - 592], shoulder: U(rig.shoulder), elbow: U(rig.elbow), wrist: U(rig.wrist), eyes: (rig.eyes || []).map(U), eye: U(rig.eye) || [15.5, 11], brow: U(rig.brow), cloth: rig.cloth, headW: (rig.head || 0) * f / 2 || 88 };
    function w0(i) { return i.width; }
  },
  rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; },
  /* the same picture with its clothes in another colour. rig.cloth is the colour they have now */
  dyed(key, l, hex) { const T = this.tex[key], L = T.lv[l]; if (!hex || !T.cloth) return L.d; return (T.col[hex + l] ||= (() => { const s = L.d, d = new Uint8ClampedArray(s), c = this.rgb(hex).map((v) => v * 255), from = this.rgb(T.cloth), S = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, hue = (r, g, b) => Math.atan2(1.732 * (g - b), 2 * r - g - b) * 57.2958, h0 = hue(...from), lum = (r, g, b) => r * 0.22 + g * 0.48 + b * 0.3, l0 = lum(...from);
      for (let i = 0; i < s.length; i += 4) { const A = s[i + 3]; if (A < 3) continue; const r = s[i] / A, g = s[i + 1] / A, b = s[i + 2] / A, mx = Math.max(r, g, b), sat = (mx - Math.min(r, g, b)) / (mx + 0.02); let dh = Math.abs(hue(r, g, b) - h0); if (dh > 180) dh = 360 - dh; const m = S(0.16, 0.34, sat) * (1 - S(20, 42, dh)); if (m <= 0) continue; const Lm = lum(r, g, b) / l0, hi = S(1, 2, Lm) * 0.35; for (let k = 0; k < 3; k++) { const z = Math.min(255, c[k] * Lm) * (1 - hi) + 255 * hi; d[i + k] = s[i + k] * (1 - m) + z * m * A / 255; } } return d; })()); },
  /* eyelids: skin from just under the eye comes down over it, with a dark lash line */
  lids(key, l, d, lid) { const L = this.tex[key].lv[l], o = new Uint8ClampedArray(d), T = this.tex[key], k = L.w / T.UW, [ew, eh] = T.eye; for (const [ex, ey] of T.eyes) for (let y = Math.floor((ey - eh - 2) * k); y < (ey + eh + 2) * k; y++) for (let x = Math.floor((ex - ew - 2) * k); x < (ex + ew + 2) * k; x++) { const rx = (x / k - ex) / ew, ry = (y / k - ey) / eh, r = Math.hypot(rx, ry); if (r > 1) continue; const m = 1 - sst(0.82, 1, r), yy = mix(-1.1, 0.7, lid), on = m * (1 - sst(yy - 0.1, yy + 0.05, ry)), q = (y * L.w + x) * 4, p = (Math.round((ey + eh * 1.55 + ry * 2) * k) * L.w + x) * 4, sh = 0.9 + 0.08 * ry, ln = m * (1 - sst(0.06, 0.22, Math.abs(ry - yy))) * 0.9, dk = [34, 18, 13]; for (let c = 0; c < 3; c++) { const v = d[q + c] * (1 - on) + d[p + c] * sh * on; o[q + c] = v * (1 - ln) + dk[c] * ln; } } return o; },
  /* paints one picture through a bend f(x, y) into the canvas G. */
  bend(key, f, q, o = {}) {
    const T = this.tex[key], NX = this.NX, NY = this.NY, { UW, UH } = T, ox = 150 * q, oy = 130 * q, W = Math.ceil(Math.min(1700, (UW + 300) * q)), H = Math.ceil(Math.min(1760, (UH + 200) * q));
    const per = T.lv[0].w / UW / q, l = per > 5.6 ? 3 : per > 2.8 ? 2 : per > 1.4 ? 1 : 0, L = T.lv[l], tw = L.w, th = L.h; let one = this.dyed(key, l, o.dress); if (o.lid > 0) one = this.lids(key, l, one, o.lid);
    const img = this.g.createImageData(W, H), out = img.data, n = NX + 1, px = new Float32Array(n * (NY + 1)), py = new Float32Array(px.length); for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const p = f(i / NX * UW, j / NY * UH); px[j * n + i] = ox + p[0] * q; py[j * n + i] = oy + p[1] * q; }
    const [lr, lg, lb] = o.light || [1, 1, 1], fl = o.flash || 0;
    const tri = (a, b, c, ua, va, ub, vb, uc, vc) => {
      const ax = px[a], ay = py[a], bx = px[b], by = py[b], cx = px[c], cy = py[c], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-6) return;
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy) - 0.5) - 1), dudx = ((ub - ua) * (cy - ay) - (uc - ua) * (by - ay)) / ar, dudy = ((uc - ua) * (bx - ax) - (ub - ua) * (cx - ax)) / ar, dvdx = ((vb - va) * (cy - ay) - (vc - va) * (by - ay)) / ar, dvdy = ((vc - va) * (bx - ax) - (vb - va) * (cx - ax)) / ar;
      for (let y = y0; y <= y1; y++) { const Y = y + 0.5; let lo = 1e9, hi = -1e9; const e = (x0, yy0, x1, yy1) => { if ((yy0 <= Y) === (yy1 <= Y)) return; const X = yy0 < yy1 ? x0 + (Y - yy0) * (x1 - x0) / (yy1 - yy0) : x1 + (Y - yy1) * (x0 - x1) / (yy0 - yy1); if (X < lo) lo = X; if (X > hi) hi = X; }; e(ax, ay, bx, by); e(bx, by, cx, cy); e(cx, cy, ax, ay); if (hi <= lo) continue;
        const x0 = Math.max(0, Math.ceil(lo - 0.5)), x1 = Math.min(W - 1, Math.ceil(hi - 0.5) - 1); let u = ua + (x0 + 0.5 - ax) * dudx + (Y - ay) * dudy - 0.5, v = va + (x0 + 0.5 - ax) * dvdx + (Y - ay) * dvdy - 0.5, k = (y * W + x0) * 4;
        for (let x = x0; x <= x1; x++, u += dudx, v += dvdx, k += 4) { const U = u < 0 ? 0 : u > tw - 1.01 ? tw - 1.01 : u, V = v < 0 ? 0 : v > th - 1.01 ? th - 1.01 : v, iu = U | 0, iv = V | 0, fu = U - iu, fv = V - iv, p = (iv * tw + iu) * 4, r = p + tw * 4, w0 = (1 - fu) * (1 - fv), w1 = fu * (1 - fv), w2 = (1 - fu) * fv, w3 = fu * fv, d = one;
          const A = d[p + 3] * w0 + d[p + 7] * w1 + d[r + 3] * w2 + d[r + 7] * w3; if (A < 1) continue; let R = (d[p] * w0 + d[p + 4] * w1 + d[r] * w2 + d[r + 4] * w3) * lr, Gg = (d[p + 1] * w0 + d[p + 5] * w1 + d[r + 1] * w2 + d[r + 5] * w3) * lg, B = (d[p + 2] * w0 + d[p + 6] * w1 + d[r + 2] * w2 + d[r + 6] * w3) * lb; if (fl) { R += (A - R) * fl; Gg += (A * 0.95 - Gg) * fl; B += (A * 0.88 - B) * fl; }
          const iA = 1 - A / 255; out[k] = (R > A ? A : R) + out[k] * iA; out[k + 1] = (Gg > A ? A : Gg) + out[k + 1] * iA; out[k + 2] = (B > A ? A : B) + out[k + 2] * iA; out[k + 3] = A + out[k + 3] * iA; } } };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (!T.full[j * NX + i]) continue; const a = j * n + i, u0 = i / NX * tw, u1 = (i + 1) / NX * tw, v0 = j / NY * th, v1 = (j + 1) / NY * th; tri(a, a + 1, a + n, u0, v0, u1, v0, u0, v1); tri(a + 1, a + n + 1, a + n, u1, v0, u1, v1, u0, v1); }
    for (let i = 0; i < out.length; i += 4) { const A = out[i + 3]; if (A && A < 255) { const k = 255 / A; out[i] *= k; out[i + 1] *= k; out[i + 2] *= k; } }
    this.g.clearRect(0, 0, 1700, 1760); this.g.putImageData(img, 0, 0); return { q, ox, oy, w: W, h: H };
  },
  /* the bend itself. crouch 0..1, sy (squash), lean, head, hy, arm, fore, hand, wave (degrees, up is plus), brow (units up) */
  front(key, v) { const T = this.tex[key], R = Math.PI / 180, turn = (p, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - cx, y = p[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; };
    const [fx, fy] = T.foot, [nx, ny] = T.neck, S = T.shoulder, E = T.elbow, H = T.wrist, arms = S && E && H, A = (v.arm || 0) * R, Fa = (v.fore || 0) * R, Hd = (v.hand || 0) * R, sy = v.sy ?? 1, sx = v.sx ?? 1 / Math.sqrt(sy), D = (v.crouch || 0) * 130;
    return (x, y) => { let p = [x, y];
      if (arms) for (const s of [1, -1]) { const u = s > 0 ? x : 2 * fx - x, wy = 1 - sst(S[1] + 57, S[1] + 112, y), wa = sst(S[0] - 18, S[0] + 36, u) * wy; if (wa <= 0) continue; /* the right arm of the picture, and the left one mirrored */
        const cx = (c) => (s > 0 ? c : 2 * fx - c), wave = (v.wave || 0) * (s > 0 ? 1 : v.wave2 ?? -1) * R, wh = sst(H[0] - 16, H[0] + 14, u), wf = sst(E[0] - 25, E[0] + 30, u);
        p = turn(p, cx(H[0]), H[1], -s * (Hd + wave * 1.4) * wh); p = turn(p, cx(E[0]), E[1], -s * (Fa + wave) * wf); p = turn(p, cx(S[0]), S[1], -s * A * wa); }
      if (v.brow && T.brow) { const bx = (x - T.brow[0]) / 21, by = (y - T.brow[1]) / 13; p[1] -= v.brow * Math.exp(-bx * bx - by * by); }
      const hw = (1 - sst(ny - 18, ny + 20, y)) * (1 - sst(T.headW - 12, T.headW + 12, Math.abs(x - nx))); if (hw > 0) { const h = turn([p[0], p[1] + (v.hy || 0)], nx, ny, (v.head || 0) * R); p = [mix(p[0], h[0], hw), mix(p[1], h[1], hw)]; }
      if (D) { p[1] += D * (1 - cl((y - fy + 328) / 270)); if (y > fy - 358 && y < fy - 28) p[0] += (x < fx ? -1 : 1) * D * 0.42 * Math.sin(Math.PI * cl((y - fy + 338) / 290)) * sst(2, 40, Math.abs(x - fx)); }
      const h = fy - p[1]; p[1] = fy - h * sy; p[0] = fx + (p[0] - fx) * sx + (v.lean || 0) * R * h * Math.abs(h / 785) ** 0.5 * 1.1; return p; }; },

  /* ---------- space ---------- */
  cam: { d: 0, zoom: 1, px: 960, py: 540, roll: 0, tx: 0 },
  k(Z) { return Z / (Z - this.cam.d); },
  P(x, y, Z) { const k = this.k(Z); return [this.VX + (x - this.VX) * k - this.cam.tx * k * 6 / Z, this.VY + (y - this.VY) * k, k]; },
  floorZ(y) { return 1624 / (y - this.VY); },
  floorY(Z) { return this.VY + 1624 / Z; },
  lens(x, sh = [0, 0]) { const c = this.cam; x.setTransform(1, 0, 0, 1, 0, 0); x.translate(960 + sh[0], 540 + sh[1]); x.rotate(c.roll * Math.PI / 180); x.scale(c.zoom, c.zoom); x.translate(-c.px, -c.py); },
  img(x, im, X, Y, w, h, Z) { const a = this.P(X, Y, Z), k = a[2]; x.drawImage(im, a[0], a[1], w * k, h * k); },
  cap(x, s) { const m = x.measureText(s); return [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent]; },
  /* a word that fills a box, letters get tall or wide with it */
  word(x, s, X, Y, W, H, o = {}) { x.save(); x.font = FONT; x.textAlign = "left"; x.textBaseline = "alphabetic"; const c = this.cap(x, s), w = c[0] + c[1], h = c[2] + (o.desc ? c[3] : 0), sx = W / w, sy = H ? H / h : sx; x.translate(X + W / 2, Y + (H || h * sx) / 2); if (o.rot) x.rotate(o.rot * Math.PI / 180); x.scale((o.sx ?? 1) * (o.s ?? 1), (o.sy ?? 1) * (o.s ?? 1)); x.scale(sx, sy); x.fillStyle = o.color || C.cream; x.globalAlpha = o.a ?? 1; x.fillText(s, c[0] - w / 2, c[2] - h / 2); x.restore(); },
  /* the same, letter by letter: f(i) gives { y, rot, sx, sy } in shares of the height */
  letters(x, s, X, Y, W, H, f, o = {}) { x.save(); x.font = FONT; const n = [...s], c = this.cap(x, s), w = c[0] + c[1], h = c[2], sx = W / w, sy = H / h; for (let i = 0; i < n.length; i++) { const v = f(i); if (!v) continue; const off = x.measureText(s.slice(0, i)).width + c[0], lw = x.measureText(n[i]).width; x.save(); x.translate(X + (off + lw / 2) * sx, Y + H + (v.y || 0) * H); x.rotate((v.rot || 0) * Math.PI / 180); x.scale(sx * (v.sx ?? 1), sy * (v.sy ?? 1)); x.fillStyle = v.color || o.color || C.cream; x.fillText(n[i], -lw / 2, 0); x.restore(); } x.restore(); },
  /* moving colour for the wall */
  wash(x, t, a, b, c) { const g = x.createLinearGradient(0, 0, 2200, 300); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 2200, 760); x.save(); const r = [[0.3, 0.2, 0.5, 700], [0.7, 0.9, 0.37, 800], [0.5, 0.4, 0.8, 600]]; r.forEach(([u, v, s, R], i) => { const X = 2200 * (u + 0.22 * Math.sin(t * s * 2 + i * 2)), Y = 760 * (v + 0.4 * Math.cos(t * s * 1.6 + i)), q = x.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, i === 1 ? a : c); q.addColorStop(1, (i === 1 ? a : c) + "00"); x.globalAlpha = 0.75; x.fillStyle = q; x.fillRect(0, 0, 2200, 760); }); x.restore(); },

  /* ---------- the stage ---------- */
  render(x, S) {
    const c = (this.cam = { d: 0, zoom: 1, px: 960, py: 540, roll: 0, tx: 0, ...S.cam }), sh = S.shake || [0, 0], w = this.w, tint = S.tint || [1, 1, 1], hall = S.grey ? this.hallG : this.hall;
    this.face = null;
    /* the wall as a flat picture first, and a tiny copy for all the light it throws */
    w.setTransform(1, 0, 0, 1, 0, 0); w.globalAlpha = 1; w.fillStyle = "#0c0a0c"; w.fillRect(0, 0, 2200, 760); w.save(); S.wall && S.wall(w); w.restore(); w.setTransform(1, 0, 0, 1, 0, 0); w.fillStyle = w.createPattern(this.dots, "repeat"); w.fillRect(0, 0, 2200, 760);
    this.m.drawImage(this.W, 0, 0, 48, 17); this.m2.drawImage(this.M, 0, 0, 18, 6); this.m3.drawImage(this.M2, 0, 0, 6, 2); const on = S.wallLight ?? 1;
    this.lens(x, sh); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.fillStyle = "#070608"; x.fillRect(-900, -900, 3800, 3000);
    /* hall */
    x.globalCompositeOperation = "lighter"; const [hl, hr] = S.hall || [1, 1]; for (const [i, a] of [[0, hl], [1, hr]]) if (a > 0.003) { x.globalAlpha = Math.min(1, a); this.img(x, hall[i], -40, -22, 2000, 1125, 11); }
    const a = this.a; a.globalCompositeOperation = "source-over"; a.clearRect(0, 0, 96, 54); a.drawImage(this.M3, 12, 6, 72, 34); a.globalCompositeOperation = "destination-in"; a.drawImage(this.glow, -20, -26, 136, 104); x.globalAlpha = 0.34 * on; this.img(x, this.A, -200, -150, 2320, 1300, 9);
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    S.behind && S.behind(x);
    /* wall, strip by strip along its curve */
    const g = S.grow || 0, N = 240; for (let i = 0; i < N; i++) { const s0 = -1 + 2 * i / N, s1 = -1 + 2 * (i + 1) / N, u = (s) => 0.5 + 0.5 * Math.asin(s * 0.62) / Math.asin(0.62), Z = 8 - 1.2 * s0 * s0, gg = 1 + g, X0 = 962.5 + 552 * s0 * gg, X1 = 962.5 + 552 * s1 * gg, bul = g * 60 * (1 - s0 * s0), top = 263 - 32 * s0 * s0 - 170 * g - bul, bot = 597 + 11 * s0 * s0 + 30 * g, A = this.P(X0, top, Z), B = this.P(X1, bot, Z); x.drawImage(this.W, u(s0) * 2200, 0, (u(s1) - u(s0)) * 2200, 760, A[0], A[1], B[0] - A[0] + 0.8, B[1] - A[1]); }
    /* floor: tinted, with the wall mirrored in it */
    const f = this.f; f.globalCompositeOperation = "source-over"; f.globalAlpha = 1; f.clearRect(0, 0, 1320, 480); f.drawImage(this.floor, 0, 0); f.globalCompositeOperation = "multiply"; const fl = S.floor ?? 1, tc = (v) => Math.round(255 * cl(v)); f.fillStyle = `rgb(${tc(tint[0] * fl)},${tc(tint[1] * fl)},${tc(tint[2] * fl)})`; f.fillRect(0, 0, 1320, 480);
    f.globalCompositeOperation = "lighter"; f.globalAlpha = 0.5 * on; f.save(); f.beginPath(); f.ellipse(660, 95, 632, 62, 0, 0, 7); f.clip(); f.save(); f.translate(0, 186); f.scale(1, -1); f.drawImage(this.M2, 40, 0, 1240, 158); f.restore(); f.globalAlpha = 1; if (S.pools) for (const p of S.pools) { f.globalAlpha = p.a * 0.55; f.drawImage(this.glow, p.x - 300 - p.r, p.y - 600 - p.r * 0.2, p.r * 2, p.r * 0.4); } f.restore(); f.globalAlpha = 1;
    f.strokeStyle = S.led || "#ffb37a"; for (const [lw, al] of [[9, 0.25], [3, 1]]) { f.globalAlpha = al * (S.ledA ?? 1); f.lineWidth = lw; f.beginPath(); f.ellipse(660, 98, 633, 62, 0, 0, Math.PI); f.stroke(); }
    f.globalAlpha = 1; f.globalCompositeOperation = "destination-in"; f.drawImage(this.floorM, 0, 0);
    { /* the front of the round stage */ x.beginPath(); for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40, wy = 696 + 61 * Math.sin(a), p = this.P(960 + 631 * Math.cos(a), wy, this.floorZ(wy)); x.lineTo(p[0], p[1]); } const e = this.P(329, 1010, 6), h = this.P(1591, 1010, 6); x.lineTo(e[0], e[1]); x.lineTo(h[0], h[1]); const p0 = this.P(960, 757, 5)[1], p1 = this.P(960, 960, 5)[1], g2 = x.createLinearGradient(0, p0, 0, p1); g2.addColorStop(0, `rgb(${tc(tint[0] * 0.075 * fl)},${tc(tint[1] * 0.066 * fl)},${tc(tint[2] * 0.075 * fl)})`); g2.addColorStop(1, "#0b090b"); x.fillStyle = g2; x.fill(); }
    let y = 632; while (y < 762) { const h = 2, A = this.P(300, y, this.floorZ(y)), B = this.P(1620, y + h, this.floorZ(y + h)); x.drawImage(this.F, 0, y - 600, 1320, h, A[0], A[1], B[0] - A[0], B[1] - A[1] + 0.8); y += h; }
    /* light in the air */
    const beams = (l) => { x.globalCompositeOperation = "lighter"; for (const b of l || []) { if (b.a <= 0.004) continue; const A = this.P(b.x, b.y ?? -60, b.Z || 8.5), T = this.P(b.to[0], b.to[1], b.Z2 || 6), dx = T[0] - A[0], dy = T[1] - A[1], L = Math.hypot(dx, dy) * (b.long || 1.15); x.save(); x.translate(A[0], A[1]); x.rotate(Math.atan2(dy, dx) - Math.PI / 2); x.globalAlpha = b.a; const im = b.color ? this.tinted(b.color) : this.beamS; x.drawImage(im, -210 * (b.w || 1), 0, 420 * (b.w || 1), L); x.restore(); } x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; };
    beams(S.beams);
    S.mid && S.mid(x);
    beams(S.beamsFront);
    /* haze over the floor */
    if (S.haze) { x.globalCompositeOperation = "lighter"; const q = rng(4); for (let i = 0; i < 9; i++) { const X = 960 + 420 * Math.sin(q() * 6 + S.t * (0.1 + q() * 0.2)), Y = 660 + q() * 90, r = 160 + q() * 160; x.globalAlpha = S.haze * (0.05 + q() * 0.05); this.img(x, this.glow, X - r, Y - r * 0.35, r * 2, r * 0.7, 5.5); } x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
    /* audience */
    if (S.aud) this.audience(x, S.aud, S.t);
    S.front && S.front(x);
    /* bloom, vignette */
    x.setTransform(1, 0, 0, 1, 0, 0); const bl = S.bloom ?? 0.2; if (bl) { this.b.globalCompositeOperation = "source-over"; this.b.globalAlpha = 1; this.b.drawImage(x.canvas, 0, 0, 240, 135); this.b.globalCompositeOperation = "multiply"; this.b.drawImage(this.B, 0, 0); x.globalCompositeOperation = "lighter"; x.globalAlpha = bl; x.imageSmoothingQuality = "high"; x.drawImage(this.B, 0, 0, 1920, 1080); x.imageSmoothingQuality = "low"; x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
    x.drawImage(this.vig, 0, 0); if (S.flash > 0.003) { x.globalAlpha = S.flash; x.fillStyle = C.cream; x.fillRect(0, 0, 1920, 1080); x.globalAlpha = 1; }
  },
  tinted(c) { return ((this.tb ||= {})[c] ||= (() => { const [q, x] = this.cv(420, 1000); x.drawImage(this.beamS, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = c; x.fillRect(0, 0, 420, 1000); return q; })()); },
  audience(x, o, t) {
    if (this.cam.d > 2.4) return; if (o.arms) { this.ph.setTransform(1, 0, 0, 1, 0, 0); this.ph.drawImage(x.canvas, 480, 150, 960, 540, 0, 0, 320, 180); } /* the phones show the show */
    const Zb = 3.6, Zf = 3.1, hop = (ph, a) => -a * Math.abs(Math.sin(Math.PI * (t / BEAT / (o.half ? 2 : 1) + ph))) * (o.hop ?? 1), lay = (s, X, Y, Z) => { this.img(x, s.dark, X, Y, 2235, 593, Z); if (o.level > 0.003) { x.globalAlpha = cl(o.level); this.img(x, s.lit, X, Y, 2235, 593, Z); if (o.level > 1) { x.globalCompositeOperation = "lighter"; x.globalAlpha = cl(o.level - 1); this.img(x, s.lit, X, Y, 2235, 593, Z); x.globalCompositeOperation = "source-over"; } x.globalAlpha = 1; } };
    const down = o.down || 0, yB = 625 + down; lay(this.audB, -157, yB + hop(0.1, 7), Zb);
    /* arms with phones that show the real show */
    (o.arms || []).forEach((m) => { if (m.up <= 0.01) return; const Y = 1075 + down + (1 - m.up) * 330 + hop(m.ph || 0, 9), A = this.P(m.x, Y, Zf), k = A[2] * (m.s || 1); x.save(); x.translate(A[0], A[1]); x.scale(k, k); x.rotate((m.rot || 0) * Math.PI / 180 + 0.03 * Math.sin(t * 3 + m.x)); const h = m.h || 250;
      x.lineCap = "round"; const g = x.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, "#0d090a"); g.addColorStop(0.7, "#1c0f0d"); g.addColorStop(1, "#5e2a1e"); x.fillStyle = g; x.beginPath(); x.moveTo(-30, 60); x.lineTo(-19, -h + 66); x.quadraticCurveTo(0, -h + 48, 19, -h + 66); x.lineTo(32, 60); x.fill();
      x.fillStyle = "#2a1410"; x.beginPath(); x.ellipse(0, -h + 46, 21, 27, 0, 0, 7); x.fill();
      if (m.phone) { x.save(); x.translate(0, -h + 8); x.rotate(-0.05); x.fillStyle = "#0a0a0c"; x.beginPath(); x.roundRect(-52, -32, 104, 62, 9); x.fill(); x.drawImage(this.PH, 0, 0, 320, 180, -46, -27, 92, 52); x.restore(); for (let i = 0; i < 4; i++) { x.fillStyle = "#371a13"; x.beginPath(); x.ellipse(-20 + i * 12, -h + 33, 7, 12, 0, 0, 7); x.fill(); } }
      else for (let i = 0; i < 5; i++) { x.save(); x.translate(0, -h + 40); x.rotate(-0.75 + i * 0.36); x.fillStyle = i ? "#2a1410" : "#2c1510"; x.beginPath(); x.roundRect(-6, -52 + (i === 0 || i === 4 ? 10 : 0), 12, 44, 6); x.fill(); x.restore(); }
      x.restore(); });
    this.audF.forEach((s, i) => lay(s, -157, yB + hop([0.55, 0.3, 0.6, 0.2, 0.45][i], [13, 9, 14, 11, 12][i]), Zf + 0.3));
    if (o.spot) { const l = this.l, s = o.spot; l.globalCompositeOperation = "source-over"; l.clearRect(0, 0, 1960, 520); l.drawImage(this.audB.lit, 0, 0); l.globalCompositeOperation = "destination-in"; l.drawImage(this.glow, (s.x + 157) / 1.14 - s.r, (s.y - 625) / 1.14 - s.r, s.r * 2, s.r * 2); x.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { x.globalAlpha = s.a; this.img(x, this.L, -157, yB, 2235, 593, Zb); } x.globalAlpha = s.a * 0.14; this.img(x, this.glow, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2, Zb); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
  },
  /* the host, or any figure() with a rig. o: x, y (feet), h (height), lift, pose: {...} as in front(), dress (colour), lid (0..1), light, flash, flip, mirror, clip.
     Without its picture the robot plays the part, with the same pose */
  host(x, name, o) {
    const T = this.tex[name], v = o.pose || {}; if (!T) { const up = v.arm !== undefined || v.wave ? 118 + (v.arm || 0) : 12; return this.bot(x, { mood: "happy", ...o, rot: v.lean || 0, head: v.head || 0, sy: (v.sy ?? 1) * (1 - 0.18 * (v.crouch || 0)), sx: 1 / Math.sqrt(v.sy ?? 1), armR: up + (v.wave || 0), armL: up + (v.wave || 0) * (v.wave2 ?? -1), ...o.bot }); }
    const Z = this.floorZ(o.y), [X, Y, k] = this.P(o.x, o.y, Z), u = o.h * k / 785, q = Math.min(cl(u * this.cam.zoom * 1.15, 0.3, 1.6), 1700 / (T.UW + 300)), r = this.bend(name, this.front(name, v), q, o), s = u / r.q, lift = (o.lift || 0) * k, near = cl(1 - (o.lift || 0) / 260);
    if (o.shadow !== false && near > 0) { const sw = (o.sw || o.h * 0.28) * k * (0.8 + 0.3 * near); x.save(); x.globalAlpha = 0.8 * near; x.drawImage(this.shade, X - sw, Y - sw * 0.13, sw * 2, sw * 0.3); x.globalAlpha = 0.45 * near; x.drawImage(this.shade, X - sw * 1.7, Y - sw * 0.2, sw * 3.4, sw * 0.5); x.restore(); }
    const put = (sy) => { x.save(); x.translate(X, Y + (sy > 0 ? -lift : lift * 0.7)); x.scale(s * (o.flip || 1), s * sy); x.drawImage(this.G, 0, 0, r.w, r.h, -(r.ox + T.foot[0] * r.q), -(r.oy + T.foot[1] * r.q), r.w, r.h); x.restore(); };
    this.mirrored(x, o, Y, () => put(-0.55)); x.save(); if (o.clip) o.clip(x, X, Y, k); put(1); x.restore();
    this.face = [X + (T.neck[0] - T.foot[0]) * u, Y - lift + (T.neck[1] - 88 - T.foot[1]) * u, 92 * u];
  },
  /* the floor shines: what stands on it is seen again, upside down and faint */
  mirrored(x, o, Y, put) { if (o.mirror === 0 || o.mirror === false || (o.lift || 0) < -5) return; const e = this.P(960, 698, this.floorZ(698)), b = this.P(960, 757, this.floorZ(757)); x.save(); x.beginPath(); x.ellipse(e[0], e[1], 630 * e[2], b[1] - e[1], 0, 0, Math.PI); x.lineTo(e[0] - 700 * e[2], Y); x.lineTo(e[0] + 700 * e[2], Y); x.clip(); x.globalAlpha = (typeof o.mirror === "number" ? o.mirror : 0.22) * (o.a ?? 1); put(); x.restore(); },
  /* any thing you draw yourself, standing on the stage. draw(x) works in units: feet at 0,0, 100 units = o.h, up is minus.
     o: x, y, h, lift, rot (around its middle), sx, sy, flip, sw (shadow, in units), shadow, mirror, a, clip, Z */
  thing(x, o, draw) {
    const Z = o.Z || this.floorZ(o.y), [X, Y, k] = this.P(o.x, o.y, Z), u = o.h * k / 100, near = cl(1 - (o.lift || 0) / 200), sw = (o.sw || 34) * u;
    if (o.shadow !== false && near > 0) { x.save(); x.globalAlpha = 0.8 * near * (o.a ?? 1); x.drawImage(this.shade, X - sw, Y - sw * 0.14, sw * 2, sw * 0.32); x.restore(); }
    const put = (up) => { x.save(); x.translate(X, Y - (up > 0 ? 1 : -0.7) * (o.lift || 0) * k); x.scale(u * (o.flip || 1) * (o.sx ?? 1), u * (o.sy ?? 1) * up); if (o.rot) { x.translate(0, -50); x.rotate(o.rot * Math.PI / 180); x.translate(0, 50); } draw(x); x.restore(); };
    this.mirrored(x, o, Y, () => put(-0.55)); x.save(); x.globalAlpha = o.a ?? 1; if (o.clip) o.clip(x, X, Y, k); put(1); x.restore();
  },
  /* a round trapdoor in the floor: open 0..1, light comes out of it. Draw it before the one who jumps out, and give that one clip: Show.hole */
  trap(x, X, Y, open, w = 112) { if (open <= 0.01) return; const p = this.P(X, Y, this.floorZ(Y)), k = p[2]; x.save(); x.fillStyle = "#050304"; x.beginPath(); x.ellipse(p[0], p[1], w * k * open, w * 0.134 * k * open, 0, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = C.led; x.stroke(); x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.9 * open; x.translate(p[0], p[1]); x.scale(1, -1); x.drawImage(this.tinted(C.light), -w * 1.34, -10, w * 2.68, 460); x.restore(); },
  hole(x, X, Y, k) { x.beginPath(); x.rect(X - 900, Y - 2000, 1800, 2000); x.ellipse(X, Y, 112 * k, 14 * k, 0, 0, Math.PI); x.clip(); },
  /* a ring of dust where somebody lands. since: seconds after */
  dust(x, X, Y, since) { if (since <= 0 || since > 0.7) return; const p = this.P(X, Y, this.floorZ(Y)), w = since / 0.7; x.save(); x.globalCompositeOperation = "lighter"; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, R = (70 + 260 * EZ.out(w)) * p[2], q = (26 + 60 * w) * p[2]; x.globalAlpha = 0.34 * (1 - w); x.drawImage(this.glow, p[0] + Math.cos(a) * R - q, p[1] + Math.sin(a) * R * 0.16 - q * 0.6 - 20 * w, q * 2, q * 1.1); } x.restore(); },
  /* rays that turn slowly on the wall, behind a name */
  rays(w, t, col = C.cream, a = 0.13) { w.save(); w.globalAlpha = a; w.translate(1100, 700); w.rotate(t * 0.25); w.fillStyle = col; for (let i = 0; i < 14; i++) { w.rotate(Math.PI / 7); w.beginPath(); w.moveTo(0, 0); w.lineTo(1700, -150); w.lineTo(1700, 150); w.fill(); } w.restore(); },
  /* a word that hits the wall on its cue */
  slam(w, t, at, str, X, Y, W, H, o = {}) { const u = t - at + 0.04; if (u <= 0) return; const p = cl(u / 0.13); this.word(w, str, X, Y, W, H, { s: 1 + 1.3 * (1 - EZ.out(p)) - 0.05 * ring(t, at + 0.09, 30, 9), a: cl(p * 2), rot: (o.tilt || 0) * (1 - p), ...o }); },
  /* six or so beams that sweep on their own */
  sweep(t, cols, a = 0.4, n = 6) { return Array.from({ length: n }, (_, i) => ({ x: 180 + i * 1560 / (n - 1), to: [960 + (i - (n - 1) / 2) * 280 + 260 * Math.sin(t * (1.1 + i * 0.23) + i * 2.1), 760], a, w: 0.7, color: cols[i % cols.length] })); },
  /* paper from two cannons. since: seconds after the shot. side: "back" or "front" of the host */
  confetti(x, since, side, o = {}) {
    if (since < 0) return; const r = rng(o.seed || 11), n = o.n || 190, cols = o.cols || [C.main, C.second, C.cream, C.hot, C.light, "#ffb3a0"], G = 330, D = 1.7;
    for (let i = 0; i < n; i++) { const left = i % 2, Z = 3.4 + r() * 4.4, a = r(), b = r(), c = r(), d = r(), e = r(), g = r(), col = cols[Math.floor(r() * cols.length)], late = c * 0.22; if ((Z > 5.8) !== (side === "back")) continue; const t = since - late; if (t < 0) continue;
      const x0 = o.x ?? (left ? 330 : 1590), y0 = o.y ?? 690, vx = o.x ? (a - 0.5) * 1500 : (left ? 1 : -1) * (250 + a * 1250), vy = -(700 + b * 1500) * (o.power || 1), term = G / D * (0.55 + g * 0.6), q = (1 - Math.exp(-D * t)) / D;
      let X = x0 + vx * q + Math.sin(t * (2 + d * 3) + e * 9) * 16, Y = y0 + (vy - term) * q + term * t, fy = this.floorY(Z), spin = t * (4 + d * 9) + e * 6, down = Y > fy && Z > 4.95; if (down) { Y = fy; spin = e * 6; } if (Y > 1200) continue;
      const p = this.P(X, Y, Z); if (this.cam.d > Z - 0.8) continue; if (this.face && Math.hypot(p[0] - this.face[0], (p[1] - this.face[1]) * 0.85) < this.face[2]) continue; /* never over the face */ const s = (5.5 + c * 5) * p[2] * (Z < 4.4 ? 1.5 : 1), tilt = down ? 0.32 : Math.cos(spin); x.save(); x.translate(p[0], p[1]); x.rotate(e * 6 + (down ? 0 : t * (d - 0.5) * 5)); x.scale(1, Math.abs(tilt) < 0.08 ? 0.08 : tilt); x.fillStyle = col; if (g > 0.75) { x.beginPath(); x.arc(0, 0, s * 0.75, 0, 7); x.fill(); } else x.fillRect(-s, -s * 0.62, s * 2, s * 1.24); if (tilt < 0) { x.fillStyle = "rgba(40,10,10,0.3)"; x.fillRect(-s, -s * 0.62, s * 2, s * 1.24); } x.restore(); }
  },
};

world({
  name: "The big night",
  googleFonts: ["Bricolage Grotesque:wght@500;800"],
  fonts: ["800 60px 'Bricolage Grotesque'", "500 60px 'Bricolage Grotesque'"],
  step: 0,
  css: `#stage { background:#070608; color:${C.cream}; font-family:'Bricolage Grotesque',sans-serif; font-weight:800 } #stage canvas.show { position:absolute; left:0; top:0; width:1920px; height:1080px }
    #cap .line { position:absolute; left:200px; right:200px; bottom:44px; text-align:center; font-size:46px; line-height:1.2; font-weight:500; color:${C.cream}; text-shadow:0 0 6px #070608, 0 0 14px #070608, 0 2px 26px #070608, 0 0 40px #070608 }`,
  ground: () => "",
  over: () => "",
  caption: (w) => `<div class="line">${w}</div>`, captionLetters: 58,
  enter: "appear", leave: "exit", transition: "cut",
  moves: {}, sounds: {},
  transitions: {
    /* all lamps out, all lamps on */
    blackout: { time: 0.7, sound: { id: "lamp-clank", at: 0.42, db: -2 }, html: () => `<div id="bo" class="fill" style="background:#050405"></div>`, run(x) { x.over(x.prev); x.tween("#bo", { opacity: [0, 1] }, { for: 0.14 }); x.hide(x.prev, 0.3); x.tween("#bo", { opacity: 0 }, { at: 0.42, for: 0.2 }); } },
    /* the crowd jumps up in front of the lens */
    heads: { time: 0.9, sound: { id: "cloth-sweep", at: 0.1, db: -4 }, html: () => `<div id="hd" style="position:absolute;left:-60px;top:0;width:2040px;height:2300px"><img src="${Show.headsPicture()}" style="position:absolute;left:0;top:0;width:2040px"></div>`, run(x) { x.over(x.prev); x.tween("#hd", { y: [1100, -560] }, { for: 0.45, ease: "out" }); x.hide(x.prev, 0.45); x.tween("#hd", { y: 1150 }, { at: 0.5, for: 0.4, ease: "in" }); } },
  },
  ready: () => Show.load(),
});

/* ---------- shared by all scenes ---------- */
const CV = (id) => `<canvas class="show" id="${id}" width="1920" height="1080"></canvas>`;
const cues = (s, list) => Object.fromEntries(list.map((c) => [c, s.time(c)]));
const drift = (t, a = 1) => [a * (2.2 * Math.sin(t * 1.7) + 1.3 * Math.sin(t * 3.1 + 1)), a * (1.8 * Math.sin(t * 2.1 + 2) + 1.1 * Math.sin(t * 3.7))];
const kick = (t, list) => list.reduce((v, [a, p]) => { if (t < a) return v; const u = t - a, e = Math.exp(-u * 8) * p; return [v[0] + e * Math.sin(u * 61), v[1] + e * Math.cos(u * 73)]; }, [0, 0]);
const beatHop = (t) => Math.abs(Math.sin(Math.PI * t / BEAT));
const ARMS = [{ x: 330, h: 260, rot: 6, phone: 1, ph: 0.2 }, { x: 610, h: 215, rot: -7, ph: 0.6 }, { x: 905, h: 170, rot: 5, phone: 1, ph: 0.4, s: 0.9 }, { x: 1235, h: 205, rot: -4, ph: 0.1 }, { x: 1500, h: 270, rot: -8, phone: 1, ph: 0.5 }, { x: 95, h: 250, rot: 10, ph: 0.8 }, { x: 1790, h: 240, rot: -10, ph: 0.3 }];
/* everything about one moment that most scenes want: a show in full light. Spread it into Show.render and change what you need */
const party = (t, o = {}) => ({ t, tint: C.tint, led: C.led, hall: [0.9, 0.9], haze: 0.8, bloom: 0.2, beams: Show.sweep(t, [C.main, C.light], 0.34), aud: { level: 1, hop: 1.4, arms: ARMS.map((m, i) => ({ ...m, up: 0.92 + 0.08 * Math.sin(t * 6 + i) })) }, ...o });
/* the same hall when the joke needs silence: grey, no beams, nobody moves, only the phones stay up */
const silence = (t, o = {}) => ({ t, grey: true, tint: [0.86, 0.84, 0.82], led: "#f3efe8", hall: [0.8, 0.8], haze: 0.15, bloom: 0.08, beams: [], aud: { level: 0.5, hop: 0, arms: ARMS.map((m) => ({ ...m, up: m.phone ? 0.8 : 0 })) }, ...o });
/* a full wall of black heads for the "heads" transition */
Show.headsPicture = function () { return Kit.bake("bignight-heads", 1020, 1150, (x) => { const q = rng(5); x.fillStyle = "#0a0709"; x.fillRect(0, 330, 1020, 820); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const X = i * 170 + q() * 40 - 10 + r * 80, Y = 150 + r * 130 + q() * 50, R = 74 + q() * 14; x.fillStyle = r ? "#0a0709" : "#160d0f"; x.beginPath(); x.ellipse(X, Y, R * 0.9, R, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(X, Y + 220, R * 1.9, 170, 0, 0, 7); x.fill(); } }); };

/* A picture that stands on the stage: a person, a mascot, a prop. Bends, squashes, throws a shadow and a mirror image like the host does.
   im: a picture or canvas, or the name of a figure(). o: x, y (feet on the floor, y 640 to 750), h (height in stage pixels), lift, rot (degrees, around the feet), sx, sy, bend (pixels the top leans, soft), wag [pixels, waves, phase], flip (-1), sw (shadow width), mirror, a (see-through), tone [color, 0..1], anchor [0..1, 0..1] */
Show.mip = function (im, h) { const m = (this.mips ||= new Map()); let L = m.get(im); if (!L) { L = [im]; let w = im.width, q = im.height; while (q > 220) { w = Math.round(w / 2); q = Math.round(q / 2); const [c, y] = this.cv(w, q); y.imageSmoothingQuality = "high"; y.drawImage(L.at(-1), 0, 0, w, q); L.push(c); } m.set(im, L); } let i = 0; while (i + 1 < L.length && L[i + 1].height >= h) i++; return L[i]; };
Show.toned = function (im, col, a) { const n = Math.round(a * 20), m = (this.tones ||= new Map()); if (!n) return im; let q = m.get(im); if (!q) m.set(im, q = {}); return (q[col + n] ||= (() => { const [c, y] = this.cv(im.width, im.height); y.drawImage(im, 0, 0); y.globalCompositeOperation = "source-atop"; y.globalAlpha = n / 20; y.fillStyle = col; y.fillRect(0, 0, im.width, im.height); return c; })()); };
Show.sprite = function (x, im, o) {
  if (typeof im === "string") { im = this.im[im]; if (!im) return this.bot(x, o); }
  const Z = o.Z || this.floorZ(o.y), [X, Y, k] = this.P(o.x, o.y, Z), H = o.h * k, W = H * im.width / im.height, [ax, ay] = o.anchor || [0.5, 0.985], pic0 = this.mip(im, H * this.cam.zoom), pic = o.tone ? this.toned(pic0, o.tone[0], o.tone[1]) : pic0, lift = (o.lift || 0) * k, near = cl(1 - (o.lift || 0) / 260), N = o.bend || o.wag ? 40 : 1;
  if (o.shadow !== false && near > 0) { const sw = (o.sw || o.h * 0.32) * k * (0.8 + 0.3 * near); x.save(); x.globalAlpha = 0.8 * near * (o.a ?? 1); x.drawImage(this.shade, X - sw, Y - sw * 0.13, sw * 2, sw * 0.3); x.globalAlpha = 0.4 * near * (o.a ?? 1); x.drawImage(this.shade, X - sw * 1.7, Y - sw * 0.2, sw * 3.4, sw * 0.5); x.restore(); }
  const put = (up) => { x.save(); x.translate(X, Y + (up > 0 ? -lift : lift * 0.7)); x.scale((o.flip || 1) * (o.sx ?? 1 / Math.sqrt(o.sy ?? 1)), (o.sy ?? 1) * up); if (o.rot) x.rotate(o.rot * Math.PI / 180); for (let i = 0; i < N; i++) { const v = i / N, q = 1 - (i + 0.5) / N, dx = ((o.bend || 0) * q * q + (o.wag ? o.wag[0] * q * Math.sin(q * Math.PI * o.wag[1] + (o.wag[2] || 0)) : 0)) * k; x.drawImage(pic, 0, v * pic.height, pic.width, pic.height / N, -W * ax + dx, -H * ay + v * H, W, H / N + (N > 1 ? 0.7 : 0)); } x.restore(); };
  this.mirrored(x, o, Y, () => put(-0.55));
  x.save(); x.globalAlpha = o.a ?? 1; if (o.clip) o.clip(x, X, Y, k); put(1); x.restore();
};

/* The robot: host when there is no picture, crew when there is one. Knit pullover, face on a small screen. Feet at x, y on the floor, h about 90 to 150, 300 and more as the host.
   look and pose: look [-1..1, -1..1], mood ("calm" "happy" "sad" "sleep" "wow" "wink" "think" "flat"), dress (colour of the pullover), lid (0..1 closed), armL, armR (degrees: 0 hangs down, 90 straight out, 170 up), walk (phase, 1 = one step pair), head (degrees), lift, rot, sx, sy, flip, lamp (color of the light on top), glow (0..1, for dark scenes), talk (0..1, use Film.loud), hold: (x) => {} draws something in the right hand (hand at 0,0, 100 units = the robot's height), shadow, mirror, a */
Show.bot = function (x, o) {
  const D = Math.PI / 180, dress = o.dress || C.dress, dye = (k) => (Show.shades[dress + k] ||= (() => { const c = Show.rgb(dress).map((v) => Math.round(255 * (k < 0 ? v * (1 + k) : v + (1 - v) * k))); return `rgb(${c})`; })());
  const g = (x0, y0, x1, y1, ...c) => { const q = x.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; }, rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  const paint = () => {
    const w = (o.walk || 0) * Math.PI * 2, on = o.walk ? 1 : 0, bob = on * Math.abs(Math.sin(w)) * 3, lamp = o.lamp || C.light, gl = o.glow || 0;
    for (const s of [-1, 1]) { const st = on * Math.sin(w + (s > 0 ? Math.PI : 0)); x.fillStyle = g(0, -10, 0, 0, "#4a4550", "#1d1a20"); rr(s * 10 - 9 + st * 7, -9 - Math.max(0, on * Math.cos(w + (s > 0 ? Math.PI : 0))) * 5, 19, 9, [6, 6, 3, 3]); x.fill(); }
    x.save(); x.translate(0, -bob);
    const arm = (s, deg, front) => { x.save(); x.translate(s * 19, -40); x.rotate(-s * (deg || 0) * D); x.fillStyle = g(-6, 0, 6, 0, s < 0 ? dye(0.18) : dress, s < 0 ? dress : dye(-0.35)); rr(-6, -4, 12, 24, 6); x.fill(); x.fillStyle = g(-6, 16, 6, 28, "#fffaf0", "#cbbfae"); x.beginPath(); x.arc(0, 23, 6.6, 0, 7); x.fill(); if (o.hold && s > 0) { x.save(); x.translate(0, 23); x.rotate(s * (deg || 0) * D); o.hold(x); x.restore(); } x.restore(); };
    arm(-1, o.armL ?? 12);
    /* the pullover: knit, collar, zip */
    x.fillStyle = g(-22, -48, 22, -8, dye(0.24), dress, dye(-0.38)); rr(-21, -48, 42, 42, [14, 14, 12, 12]); x.fill(); x.save(); x.clip(); x.globalAlpha = 0.16; x.strokeStyle = "#fff"; x.lineWidth = 0.7; for (let i = -20; i <= 20; i += 3.2) { x.beginPath(); x.moveTo(i, -48); x.lineTo(i, -5); x.stroke(); } x.globalAlpha = 0.35; x.fillStyle = dye(-0.55); x.fillRect(-22, -11, 44, 6); x.restore();
    x.fillStyle = "#fff6e8"; x.beginPath(); x.moveTo(-5, -48); x.lineTo(5, -48); x.lineTo(0, -37); x.fill(); x.strokeStyle = "#dfe6f2"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(0, -37); x.lineTo(0, -28); x.stroke(); x.fillStyle = "#eef2f8"; rr(-1.4, -28, 2.8, 4.4, 1); x.fill();
    /* head */
    x.save(); x.translate(0, -47); x.rotate((o.head || 0) * D); x.translate(0, 47);
    x.strokeStyle = "#8f8794"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, -97); x.quadraticCurveTo(1, -102, 4, -104); x.stroke(); x.fillStyle = lamp; x.beginPath(); x.arc(5, -106, 4, 0, 7); x.fill(); x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.45 + 0.5 * gl; x.drawImage(Show.tintedGlow(lamp), 5 - 16, -106 - 16, 32, 32); x.restore();
    for (const s of [-1, 1]) { x.fillStyle = g(0, -80, 0, -62, "#ffb36a", "#d9702a"); rr(s * 34 - 4, -80, 8, 18, 4); x.fill(); }
    x.fillStyle = g(-30, -98, 26, -46, "#ffffff", "#f6eadb", "#c9b9a6"); rr(-34, -97, 68, 50, 23); x.fill(); x.fillStyle = "rgba(255,255,255,0.75)"; x.beginPath(); x.ellipse(-14, -91, 13, 3, -0.15, 0, 7); x.fill();
    x.fillStyle = g(0, -90, 0, -54, "#2b2430", "#120e14"); rr(-26, -88, 52, 34, 15); x.fill();
    const [lx, ly] = o.look || [0, 0], m = o.mood || "calm", ec = "#ffe7b0", eye = (s) => { x.save(); x.translate(s * 11 + lx * 5, -71 + ly * 4); x.fillStyle = ec; x.strokeStyle = ec; x.lineCap = "round"; x.lineWidth = 3.4; const lid = m === "sleep" ? 1 : o.lid || 0; if (m === "happy" || (m === "wink" && s > 0)) { x.beginPath(); x.arc(0, 2.5, 5, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } else if (lid > 0.85) { x.beginPath(); x.moveTo(-4.5, 1); x.lineTo(4.5, 1); x.stroke(); } else { const r = m === "wow" ? 1.35 : 1; x.beginPath(); x.ellipse(0, 0, 4.2 * r, 6.6 * r * (1 - lid), 0, 0, 7); x.fill(); if (m === "sad" || m === "think") { x.fillStyle = "#1c171e"; x.save(); x.rotate(m === "sad" ? s * 0.45 : -0.2); x.fillRect(-6.5, -10.5, 13, 6); x.restore(); } } x.restore(); };
    x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.28 + 0.4 * gl; x.drawImage(Show.tintedGlow(ec), -30 + lx * 5, -92 + ly * 4, 60, 44); x.restore(); eye(-1); eye(1);
    x.strokeStyle = ec; x.lineWidth = 2; x.lineCap = "round"; x.beginPath(); if (m === "flat") { x.moveTo(lx * 5 - 4.5, -59); x.lineTo(lx * 5 + 4.5, -59); } else if (m === "sad") x.arc(lx * 5, -57, 3.4, Math.PI * 1.15, Math.PI * 1.85); else if (o.talk > 0.05) x.ellipse(lx * 5, -60, 3.4, 0.8 + 3.4 * o.talk, 0, 0, 7); else if (m === "wow") x.ellipse(lx * 5, -60, 2.4, 3, 0, 0, 7); else if (m !== "sleep") x.arc(lx * 5, -63.5, 3.6, Math.PI * 0.15, Math.PI * 0.85); x.stroke();
    x.restore();
    arm(1, o.armR ?? 12); x.restore();
  };
  Show.thing(x, { mirror: 0.2, ...o }, paint); const [X, Y, k] = Show.P(o.x, o.y, o.Z || Show.floorZ(o.y)), u = o.h * k / 100; if (o.h > 240) this.face = [X, Y - (o.lift || 0) * k - 70 * u, 40 * u];
};
Show.shades = {};
Show.tintedGlow = function (c) { return ((this.tg ||= {})[c] ||= (() => { const [q, y] = this.cv(128, 128); y.drawImage(this.glow, 0, 0, 128, 128); y.globalCompositeOperation = "source-in"; y.fillStyle = c; y.fillRect(0, 0, 128, 128); return q; })()); };
