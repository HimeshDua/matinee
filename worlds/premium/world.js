/* "Premium": any thing, filmed like the most expensive gadget in the world.
   Everything is painted on one 2D canvas per scene, as a pure function of time. Near black, one hard warm lamp, a slow heavy camera, fast cuts. */
const MOODS = { /* glow: light in the air. core: the lamp itself. line: thin drawn lines. ink: words. fog: far away on the land */
  amber: { glow: "255,176,96", core: "255,232,204", line: "255,184,104", ink: "244,236,224", black: "#0b0806", fog: [40, 24, 12] },
  steel: { glow: "120,170,255", core: "226,238,255", line: "150,192,255", ink: "232,238,246", black: "#06080b", fog: [12, 22, 40] },
  dawn: { glow: "255,128,120", core: "255,226,218", line: "255,160,146", ink: "248,236,232", black: "#0c0709", fog: [44, 18, 24] },
};
const M = MOODS[Film.info.mood] || MOODS.amber, BLACK = M.black, WARM = M.core.split(",").map(Number);
const LK = {};                                    /* all baked pictures live here after ready() */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, p) => a + (b - a) * p;
const lin = (t, a, b) => clamp((t - a) / (b - a)), smooth = (t, a, b) => { const p = lin(t, a, b); return p * p * (3 - 2 * p); };
const outE = (t, a, b, n = 3) => 1 - Math.pow(1 - lin(t, a, b), n), inE = (t, a, b, n = 3) => Math.pow(lin(t, a, b), n);
const spring = (t, w = 16, d = 6) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(w * t));          /* 0 to 1, too far, back */
const ring = (t, w = 18, d = 5) => (t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(w * t));                 /* a hit that dies away */
const hit = (t, d = 7) => (t < 0 ? 0 : Math.exp(-d * t));
const wob = (t, s = 1) => (Kit.noise(t, s) - 0.5) * 2;

/* ---------- pixels ---------- */
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.x = c.getContext("2d", { willReadFrequently: true }); return c; };
const load = async (f) => { const at = (window.FILM_FILES || {})[f]; if (!at) return null; const im = new Image(); im.src = at; await im.decode(); return im; };
const paint = (im, sx, sy, sw, sh, w = sw, h = sh) => { const c = cv(w, h); c.x.imageSmoothingQuality = "high"; c.x.drawImage(im, sx, sy, sw, sh, 0, 0, w, h); return c; };
const pixels = (c, f) => { const d = c.x.getImageData(0, 0, c.width, c.height); f(d.data, c.width, c.height); c.x.putImageData(d, 0, 0); return c; };
const copy = (c) => { const k = cv(c.width, c.height); k.x.drawImage(c, 0, 0); return k; };
/* soft uneven stuff that repeats after n cells, for skins and lands. x and y in cells */
const TABLE = (() => { const r = rng(5), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r(); return a; })();
const per = (x, y, n, s = 0) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = (p, q) => TABLE[((((p % n) + n) % n) * 73 + (((q % n) + n) % n) * 179 + s * 31) & 4095], u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return mix(mix(f(i, j), f(i + 1, j), u), mix(f(i, j + 1), f(i + 1, j + 1), u), v); };
const fbm = (x, y, s = 0, o = 4) => { let v = 0, a = 0.5; for (let i = 0; i < o; i++) { v += a * per(x, y, 4096, s + i * 7); [x, y] = [1.62 * x + 1.21 * y + 5.3, 1.62 * y - 1.21 * x + 9.1]; a *= 0.5; } return v; };

/* ---------- a thing with depth: every pixel knows its slope, so the lamp can move over it live ----------
   sculpt(w, h, (x, y) => null | { z: height in px, c: [r, g, b], gloss: 0..1 })   a thing made in code
   fromPicture(im, { round, bump })                                                 your cut-out: round from its outline, bumps from its own light and dark */
function sculpt(w, h, f) {
  const n = w * h, Z = new Float32Array(n).fill(-1), T = { w, h, c: new Uint8ClampedArray(n * 3), a: new Uint8ClampedArray(n), g: new Float32Array(n), Z };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = f(x, y), i = y * w + x; if (!p) continue; Z[i] = Math.max(0, p.z); T.a[i] = 255 * (p.a ?? 1); T.g[i] = p.gloss ?? 0.2; T.c.set(p.c, i * 3); }
  return slopes(T);
}
function fromPicture(im, { width = 1200, round = 60, bump = 0.5, gloss = 0.25 } = {}) {
  const w = Math.min(width, im.width), h = Math.round((w * im.height) / im.width), c = paint(im, 0, 0, im.width, im.height, w, h), d = c.x.getImageData(0, 0, w, h).data, q = 4, soft = cv(Math.ceil(w / q), Math.ceil(h / q)), n = w * h, T = { w, h, c: new Uint8ClampedArray(n * 3), a: new Uint8ClampedArray(n), g: new Float32Array(n).fill(gloss), Z: new Float32Array(n) };
  soft.x.filter = `blur(${round / q}px)`; soft.x.drawImage(c, 0, 0, soft.width, soft.height); const e = cv(w, h); e.x.imageSmoothingQuality = "high"; e.x.drawImage(soft, 0, 0, w, h); const E = e.x.getImageData(0, 0, w, h).data;
  for (let i = 0; i < n; i++) { T.a[i] = d[i * 4 + 3]; for (let k = 0; k < 3; k++) T.c[i * 3 + k] = d[i * 4 + k]; const l = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765, v = E[i * 4 + 3] / 255; T.Z[i] = T.a[i] ? round * 2.4 * Math.sqrt(clamp((v - 0.35) / 0.65)) + l * 12 * bump : -1; }
  return slopes(T);
}
function slopes(T) {
  const { w, h, Z, a } = T, n = w * h; T.nx = new Float32Array(n); T.ny = new Float32Array(n); T.nz = new Float32Array(n); T.rim = new Float32Array(n);
  const at = (x, y, z) => { const v = x < 0 || y < 0 || x >= w || y >= h ? -1 : Z[y * w + x]; return v < 0 ? z - 14 : v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!a[i]) continue; const z = Z[i], dx = (at(x + 1, y, z) - at(x - 1, y, z)) / 2, dy = (at(x, y + 1, z) - at(x, y - 1, z)) / 2, k = 1 / Math.hypot(dx, dy, 1); T.nx[i] = -dx * k; T.ny[i] = -dy * k; T.nz[i] = k; T.rim[i] = Math.pow(1 - k, 2.2); }
  T.out = cv(w, h); T.im = T.out.x.createImageData(w, h); T.line = outline(T); return T;
}
/* the lamp. x, y: where it stands (-1 left/top to 1), z: how far in front (small = raking, shows every bump). amb, key, rim (light from behind), sweep: only a stripe is lit, 0 = left edge, 1 = right edge, wide */
function lit(T, { x = -0.6, y = -0.7, z = 0.45, amb = 0.06, key = 1.15, rim = 0.9, rx = 0.6, ry = -0.7, sweep = null, wide = 0.22 } = {}) {
  const id = [x, y, z, amb, key, rim, rx, ry, sweep, wide].map((v) => (v === null ? "-" : v.toFixed(3))).join(); if (T.last === id) return T.out; T.last = id;
  const k = 1 / Math.hypot(x, y, z), X = x * k, Y = y * k, Zz = z * k, hl = 1 / Math.hypot(X, Y, Zz + 1), hx = X * hl, hy = Y * hl, hz = (Zz + 1) * hl, d = T.im.data, { w, h, a, c, g, nx, ny, nz } = T, [wr, wg, wb] = WARM;
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) { const o = i * 4; if (!a[i]) { d[o + 3] = 0; continue; }
    let f = 1; if (sweep !== null) { const u = (q / w + (j / h - 0.5) * 0.25 - sweep) / wide; f = Math.exp(-u * u); }
    const l = Math.max(0, nx[i] * X + ny[i] * Y + nz[i] * Zz), sp = Math.max(0, nx[i] * hx + ny[i] * hy + nz[i] * hz), s = amb + key * l * f, sh = g[i] * 190 * (sp > 0.8 ? Math.pow(sp, 26) : 0) * f * key, r = T.rim[i] * rim * Math.max(0, 0.15 + nx[i] * rx + ny[i] * ry) * 1.5;
    d[o] = c[i * 3] * s + (sh + 255 * r) * wr / 255; d[o + 1] = c[i * 3 + 1] * s + (sh + 255 * r) * wg / 255; d[o + 2] = c[i * 3 + 2] * s + (sh + 255 * r) * wb / 255; d[o + 3] = a[i]; }
  T.out.x.putImageData(T.im, 0, 0); return T.out;
}
/* walks around the thing once, clockwise from its highest point, for the line of light that draws it. 360 points in its own pixels */
function outline(T) {
  const q = 3, w = Math.ceil(T.w / q) + 2, h = Math.ceil(T.h / q) + 2, on = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1 && T.a[Math.min(T.h - 1, (y - 1) * q) * T.w + Math.min(T.w - 1, (x - 1) * q)] > 110; let sx = -1, sy = -1; for (let y = 1; y < h && sx < 0; y++) for (let x = 1; x < w; x++) if (on(x, y)) { sx = x; sy = y; break; }
  if (sx < 0) return [[0, 0], [1, 1]]; const N = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]], P = []; let x = sx, y = sy, d = 2; for (let i = 0; i < 20000; i++) { P.push([(x - 1) * q, (y - 1) * q]); let k = 0; for (; k < 8; k++) { const e = (d + 6 + k) % 8; if (on(x + N[e][0], y + N[e][1])) { d = e; x += N[e][0]; y += N[e][1]; break; } } if (k === 8 || (x === sx && y === sy && i > 2)) break; }
  const n = P.length, R = []; for (let i = 0; i <= 360; i++) { let a = 0, b = 0; for (let k = -4; k <= 4; k++) { const p = P[(((Math.round((i / 360) * n) + k) % n) + n) % n]; a += p[0]; b += p[1]; } R.push([a / 9, b / 9]); } return R;
}
/* the thing of the film. product("images/thing.png", { width, round, bump, gloss }) or product(() => sculpt(...)) at the top of scenes.js. Without it, or without its picture: a loaf */
let MAKE = null; const product = (what, o = {}) => { MAKE = { what, o }; };
/* the stand-in: a crusty loaf with three cuts, 1400 x 800 */
const loaf = () => sculpt(1400, 800, (x, y) => {
  const u = (x - 700) / 660, v = (y - 440) / 385, wob = 1 + 0.05 * (fbm(u * 2 + 9, v * 2 + 9, 3, 2) - 0.4), r2 = Math.abs(u * wob) ** 2.5 + (v < 0 ? Math.abs(v * wob) ** 2.1 : Math.abs(v * 1.28) ** 3.4); if (r2 >= 1) return null;
  let z = 300 * Math.sqrt(1 - r2), cut = 0, lip = 0; const n1 = fbm(u * 5 + 20, v * 4 + 20, 11), n2 = fbm(u * 22 + v * 9, v * 15 - u * 12, 23, 4);
  for (const m of [-0.52, 0, 0.52]) { const a = v + 0.3, d = (u - m) * 0.9 + a * 0.36 + 0.06 * Math.sin(a * 5 + m * 4), len = clamp(1 - (a / 0.62) ** 2), wd = 0.13 * len ** 0.75 + 0.0001, e = d / wd; if (len <= 0) continue; if (Math.abs(e) < 1) cut = Math.max(cut, Math.sqrt(1 - e * e) * Math.min(1, len * 3)); lip = Math.max(lip, Math.exp(-(((e - 1.12) / 0.2) ** 2)) * Math.min(1, len * 2.5)); }
  const strand = fbm(u * 60 + v * 14, v * 7 + 4, 41, 3); z += 26 * (n1 - 0.45) + 13 * (n2 - 0.45) + 20 * lip - 26 * cut + cut * 9 * (strand - 0.45) + (1 - cut) * 7 * smooth(fbm(u * 38 + v * 16, v * 26 - u * 22, 77, 2) * 1.35, 0.6, 1);
  const bake = clamp(0.35 + n1 * 0.9 - 0.35 * v), base = [mix(206, 122, bake), mix(128, 58, bake), mix(56, 20, bake)], crumb = [238 - 46 * strand, 196 - 62 * strand, 132 - 60 * strand], k = smooth(cut, 0.1, 0.55), fl = clamp((fbm(u * 9 + 3, v * 7 + 1, 61, 4) - 0.44) * 4.2) * (1 - k) * clamp(0.9 - v * 0.6) * 0.62, burn = 1 - 0.55 * lip;
  return { z, a: clamp((1 - r2) * 60), gloss: 0.1 * (1 - k) * (1 - fl), c: [0, 1, 2].map((i) => mix(mix(base[i], crumb[i], k), [242, 228, 206][i], fl) * burn) };
});

/* ---------- the surface of the thing as a land: a height map that repeats after 1024, lit once by a low lamp far ahead ----------
   land((x, y) => ({ z: 0..160, c: [r, g, b] })) at the top of scenes.js makes your own: knit, leather, brushed metal, skin of a fruit. LANDS has two */
const LANDS = {
  crust: (x, y) => { const X = x / 1024, Y = y / 1024, big = per(X * 2, Y * 2, 2, 3), mid = per(X * 6, Y * 6, 6, 21), wx = 0.35 * per(X * 9, Y * 9, 9, 5), r = 1 - Math.abs(2 * per(X * 5 + wx, Y * 5 - wx, 5, 60) - 1), r2 = 1 - Math.abs(2 * per(X * 13 + wx, Y * 13 + wx, 13, 90) - 1), crack = Math.pow(r, 14), fine = Math.pow(r2, 12), blister = per(X * 34, Y * 34, 34, 7), dustN = per(X * 90, Y * 90, 90, 33), grit = per(X * 340, Y * 340, 340, 44);
    const z = 104 * big + 38 * mid + 13 * blister + 3.5 * dustN + 2.2 * grit - 34 * crack - 9 * fine, fl = clamp((0.62 * per(X * 7, Y * 7, 7, 70) + 0.4 * dustN + 0.25 * grit - 0.62) * 3) * (1 - crack) * 0.8, k = clamp(crack * 1.3 + fine * 0.25), b = blister * 0.5 + mid * 0.5; return { z, c: [0, 1, 2].map((i) => mix(mix([150, 76, 26][i], [232, 150, 66][i], b) * 1, [236, 190, 122][i], k) * (1 - fl) + [255, 240, 216][i] * fl) }; },
  weave: (x, y) => { const a = (x / 32) % 2, b = (y / 32) % 2, fx = (x / 32) % 1, fy = (y / 32) % 1, over = (Math.floor(a) + Math.floor(b)) % 2, t = over ? Math.sqrt(Math.max(0, 1 - (2 * fy - 1) ** 2)) * (0.6 + 0.4 * Math.sin(Math.PI * fx)) : Math.sqrt(Math.max(0, 1 - (2 * fx - 1) ** 2)) * (0.6 + 0.4 * Math.sin(Math.PI * fy)), n = per(x / 8, y / 8, 128, 4); return { z: 96 * per(x / 512, y / 512, 2, 3) + 24 * per(x / 170.67, y / 170.67, 6, 9) + 15 * t + 2.5 * n, c: [150, 156, 176].map((v) => v * (0.7 + 0.3 * n)) }; },
};
let LAND = LANDS.crust; const land = (f) => { LAND = typeof f === "string" ? LANDS[f] : f; };
function bakeLand() {
  const N = 1024, H = new Float32Array(N * N), A = new Float32Array(N * N * 3); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = LAND(x, y), i = y * N + x; H[i] = p.z; A[i * 3] = p.c[0]; A[i * 3 + 1] = p.c[1]; A[i * 3 + 2] = p.c[2]; }
  const C = new Uint8Array(N * N * 3), at = (x, y) => H[((y & 1023) << 10) + (x & 1023)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const h = at(x, y), dx = at(x + 2, y) - at(x - 2, y), dy = at(x, y + 2) - at(x, y - 2), n = 1 / Math.hypot(dx, dy, 5); let sh = 1; /* the lamp: low, far ahead (+y), a little to the right (+x) */
    for (let s = 3; s < 90; s += 4 + s * 0.12) { const o = at(x + s * 0.45, y + s * 0.9) - h - s * 0.42; if (o > 0) sh = Math.min(sh, clamp(1 - o / 9)); }
    const l = clamp((-dx * 0.42 - dy * 0.84 + 5 * 0.36) * n) * sh, i = ((y << 10) + x) * 3, s = 0.05 + 0.05 * clamp(5 * n) + 1.05 * l * l + 0.16 * l; for (let k = 0; k < 3; k++) C[i + k] = clamp(A[i + k] * s * (0.7 + 0.3 * WARM[k] / 255), 0, 255); }
  return { N, H, C };
}

const TW = 1440, TH = 810;
/* front to back, column by column. from z0 to z1; y = the lowest free row of every column */
function flight(cam, z0, z1, buf, Y, first) {
  const { H, C } = LK.map, D = buf.px32, sn = Math.sin(cam.a), cs = Math.cos(cam.a), F = cam.f; if (first) Y.fill(TH);
  for (let z = z0; z < z1; z *= z < 120 ? 1.0036 : 1.0056) {
    const k = z / F, fog = clamp(1 - Math.exp(-Math.pow(z / 900, 1.7) * 2.1)), near = z < 260, inv = F / z, fr = M.fog[0] * fog, fg = M.fog[1] * fog, fb = M.fog[2] * fog, kk = 1 - fog;
    for (let c = 0; c < TW; c++) { const u = (c - TW / 2) * k, X = cam.x + u * cs + z * sn, Z = cam.y - u * sn + z * cs; let h, i;
      const ix = Math.floor(X), iy = Math.floor(Z), x0 = ix & 1023, y0 = iy & 1023; i = (y0 << 10) + x0;
      if (near) { const a = X - ix, b = Z - iy, x1 = (x0 + 1) & 1023, y1 = ((y0 + 1) & 1023) << 10, p = H[i], q = H[(y0 << 10) + x1], r = H[y1 + x0], s = H[y1 + x1]; h = p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; } else h = H[i];
      const top = Math.max(0, Math.round((cam.h - h) * inv + cam.hor + (c - TW / 2) * cam.roll)), lim = Y[c]; if (top >= lim) continue;
      const j = i * 3; let r = C[j], g = C[j + 1], b = C[j + 2]; if (near) { const a = X - ix, q = Z - iy, x1 = (x0 + 1) & 1023, y1 = ((y0 + 1) & 1023) << 10, j1 = ((y0 << 10) + x1) * 3, j2 = (y1 + x0) * 3, j3 = (y1 + x1) * 3, A = (1 - a) * (1 - q), B = a * (1 - q), E = (1 - a) * q, G = a * q; r = r * A + C[j1] * B + C[j2] * E + C[j3] * G; g = g * A + C[j1 + 1] * B + C[j2 + 1] * E + C[j3 + 1] * G; b = b * A + C[j1 + 2] * B + C[j2 + 2] * E + C[j3 + 2] * G; }
      const col = 0xff000000 | (Math.min(255, b * kk + fb) << 16) | (Math.min(255, g * kk + fg) << 8) | Math.min(255, r * kk + fr);
      for (let y = top, p = top * TW + c; y < lim; y++, p += TW) D[p] = col; Y[c] = top; }
  }
}
const buffer = () => { const c = cv(TW, TH); c.im = c.x.createImageData(TW, TH); c.px32 = new Uint32Array(c.im.data.buffer); c.done = () => c.x.putImageData(c.im, 0, 0); return c; };

/* ---------- drawing on the frame ---------- */
const cam = (x, v) => { v = { x: 960, y: 540, z: 1, r: 0, ...v }; return (d = 1) => { const z = 1 + (v.z - 1) * d; x.setTransform(1, 0, 0, 1, 960, 540); x.rotate(v.r * d); x.scale(z, z); x.translate(-960 - (v.x - 960) * d, -540 - (v.y - 540) * d); }; };
const flat = (x) => x.setTransform(1, 0, 0, 1, 0, 0);
const fill = (x, c) => { x.save(); flat(x); x.fillStyle = c; x.fillRect(0, 0, 1920, 1080); x.restore(); };
/* soft light: a round glow that can be stretched */
const glow = (x, cx, cy, rx, ry, a, col = M.glow, rot = 0) => { if (a <= 0.003) return; x.save(); x.globalCompositeOperation = "lighter"; x.translate(cx, cy); x.rotate(rot); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [p, k] of [[0, 1], [0.25, 0.62], [0.5, 0.26], [0.75, 0.07], [1, 0]]) g.addColorStop(p, `rgba(${col},${(a * k).toFixed(4)})`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
/* a tube of light, like the softboxes in a product studio */
const tube = (x, cx, cy, len, w, a, rot = 0, col = M.glow) => { if (a <= 0.003) return; glow(x, cx, cy, len * 0.72, w * 26, a * 0.32, col, rot); x.save(); x.globalCompositeOperation = "lighter"; x.translate(cx, cy); x.rotate(rot); const g = x.createLinearGradient(-len / 2, 0, len / 2, 0); g.addColorStop(0, `rgba(${M.core},0)`); g.addColorStop(0.12, `rgba(${M.core},${a})`); g.addColorStop(0.88, `rgba(${M.core},${a})`); g.addColorStop(1, `rgba(${M.core},0)`); x.fillStyle = g; x.fillRect(-len / 2, -w / 2, len, w); x.restore(); };
/* words: thin and huge. fill can be a gradient with a light that runs through */
const word = (x, s, cx, cy, size, { a = 1, w = 200, align = "center", track = 0, light = null, col = M.ink } = {}) => {
  if (a <= 0.003) return 0; x.save(); x.font = `${w} ${size}px Outfit`; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fontKerning = "normal"; x.letterSpacing = track + "px"; const m = x.measureText(s).width - track, x0 = align === "center" ? cx - m / 2 : align === "right" ? cx - m : cx;
  if (light === null) x.fillStyle = `rgba(${col},${a})`; else { const g = x.createLinearGradient(x0, 0, x0 + m, size * 0.25), p = light; for (const [o, k] of [[-0.3, 0.86], [-0.1, 0.92], [0, 1], [0.1, 0.92], [0.3, 0.86]]) g.addColorStop(clamp(p + o), `rgba(${o === 0 ? M.core : col},${a * k})`); x.fillStyle = g; }
  x.fillText(s, x0, cy); x.restore(); return m;
};
/* a measuring line with two end marks, drawn from the middle */
const measure = (x, x0, y0, x1, y1, p, a = 1) => { if (p <= 0) return; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ax = mix(mx, x0, p), ay = mix(my, y0, p), bx = mix(mx, x1, p), by = mix(my, y1, p), l = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / l) * 17, ny = ((x1 - x0) / l) * 17; x.save(); x.strokeStyle = `rgba(${M.line},${a})`; x.lineWidth = 2.6; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); for (const [u, v] of [[ax, ay], [bx, by]]) { x.moveTo(u - nx, v - ny); x.lineTo(u + nx, v + ny); } x.stroke(); x.restore(); };
/* a pointer: a small ring on the thing, a line to the words */
const pointer = (x, pts, p, a = 1) => { if (p <= 0) return; let L = 0; const seg = pts.slice(1).map((q, i) => { const l = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]); L += l; return l; }); let left = L * p; x.save(); x.strokeStyle = `rgba(${M.line},${a})`; x.lineWidth = 2.6; x.beginPath(); x.arc(pts[0][0], pts[0][1], 11, 0, 7); x.moveTo(...pts[0]); for (let i = 0; i < seg.length && left > 0; i++) { const k = Math.min(1, left / seg[i]); x.lineTo(mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)); left -= seg[i]; } x.stroke(); x.restore(); };
const star = (x, cx, cy, r, a, rot = 0) => { if (a <= 0.01) return; glow(x, cx, cy, r * 0.5, r * 0.5, a * 0.8, M.glow); x.save(); x.globalCompositeOperation = "lighter"; x.translate(cx, cy); x.rotate(rot); for (const [l, w] of [[r, 0.05], [r * 0.62, 0.05]]) { x.fillStyle = `rgba(${M.core},${a})`; x.beginPath(); for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2; x.lineTo(Math.cos(t) * l, Math.sin(t) * l); x.lineTo(Math.cos(t + 0.785) * l * w, Math.sin(t + 0.785) * l * w); } x.closePath(); x.fill(); x.rotate(0.785); } x.restore(); };
const dust = (x, t, a, n = 46, seed = 3, col = M.core) => { const r = rng(seed); x.save(); flat(x); x.globalCompositeOperation = "lighter"; for (let i = 0; i < n; i++) { const z = 0.3 + r() * 1.7, px = (((r() * 2200 + t * (14 + 26 * r()) * z) % 2200) + 2200) % 2200 - 140, py = (((r() * 1300 - t * (10 + 24 * r()) * z) % 1300) + 1300) % 1300 - 110, s = z > 1.5 ? 9 + r() * 16 : 1.4 + r() * 2.2, k = (z > 1.5 ? 0.07 : 0.5) * a * (0.55 + 0.45 * Math.sin(t * (1 + r()) + r() * 9)); x.fillStyle = `rgba(${col},${clamp(k).toFixed(3)})`; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } x.restore(); };
/* a flight over the land, with something standing behind the near hills.
   v: { x, y: where we are, a: direction, h: height above 0 (hills reach about 160), hor: horizon in rows of 810, roll, f, cut: how far away the thing stands }. between(x) paints it */
function overLand(x, v, between) {
  const C = { x: 0, y: 0, a: 0.6, f: 880, h: 214, hor: 268, roll: 0, cut: 420, sun: 1200, ...v }, hy = (C.hor / TH) * 1080, g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, BLACK); g.addColorStop(1, `rgb(${M.fog.map((q) => Math.round(q * 1.7))})`); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
  glow(x, C.sun, hy - 30, 1000, 330, 0.55); tube(x, C.sun, hy - 74, 900, 7, 0.95); LK.near.px32.fill(0); LK.far.px32.fill(0); flight(C, 14, C.cut, LK.near, LK.Y, true); flight(C, C.cut, 2100, LK.far, LK.Y, false); LK.near.done(); LK.far.done();
  x.imageSmoothingQuality = "high"; x.drawImage(LK.far, 0, 0, 1920, 1080); between && between(x); x.filter = "blur(0.9px)"; x.drawImage(LK.near, 0, 0, 1920, 1080); x.filter = "none";
}

/* a picture drawn in thin rows: lean, stretch and nod without any cut */
const rows = (x, im, dx, dy, w, h, f, st = 3) => { const n = Math.ceil(h / st), k = im.height / h; let y = 0; for (let i = 0; i < n; i++) { const v0 = (i * st) / h, v1 = Math.min(1, ((i + 1) * st) / h), a = f(v0), b = f(v1); x.drawImage(im, 0, v0 * im.height, im.width, (v1 - v0) * im.height + 0.6, dx + a[0], dy + v0 * h + a[1], w, (v1 - v0) * h + (b[1] - a[1]) + 0.8); } };
/* any canvas or picture (a card, a box lid, a label, a phone) that turns around its upright axis, in true perspective, with a side */
function board(x, im, cx, cy, w, ry, { rot = 0, th = 46, light = -1, a = 1, f = 2300, edge = ["#121110", "#4a4540"] } = {}) {
  const h = (w * im.height) / im.width, c = Math.cos(ry), s = Math.sin(ry), P = (u, z) => { const X = u * w * c + z * s, Z = u * w * s - z * c + 0, k = f / (f + Z); return [X * k, k]; };
  x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha *= a; x.imageSmoothingQuality = "medium";
  const e = s > 0 ? -0.5 : 0.5, [f0, k0] = P(e, 0), [b0, k1] = P(e, -th); { const g = x.createLinearGradient(b0, 0, f0, 0); g.addColorStop(0, edge[0]); g.addColorStop(1, edge[1]); x.fillStyle = g; x.beginPath(); x.moveTo(f0, -h / 2 * k0); x.lineTo(b0, -h / 2 * k1); x.lineTo(b0, h / 2 * k1); x.lineTo(f0, h / 2 * k0); x.fill(); }
  const [l] = P(-0.5, 0), [r] = P(0.5, 0), A = Math.min(l, r), B = Math.max(l, r); if (c > 0.02) for (let q = A; q < B; q += 2) { const u = (z) => (z * f) / (w * (f * c - z * s)), u0 = u(q), u1 = u(q + 2), k = f / (f + u0 * w * s), sx = clamp(u0 + 0.5) * im.width, sw = Math.max(0.5, clamp(u1 + 0.5) * im.width - sx); x.drawImage(im, sx, 0, sw, im.height, q, (-h / 2) * k, 2.6, h * k); }
  const [, kl] = P(-0.5, 0), [, kr] = P(0.5, 0); x.beginPath(); x.moveTo(l, (-h / 2) * kl); x.lineTo(r, (-h / 2) * kr); x.lineTo(r, (h / 2) * kr); x.lineTo(l, (h / 2) * kl); x.closePath(); x.save(); x.clip();
  x.fillStyle = `rgba(8,5,3,${clamp(0.18 + Math.abs(s) * 0.75)})`; x.fillRect(A, -h, B - A, 2 * h);
  if (light > -0.6 && light < 1.6) { x.globalCompositeOperation = "lighter"; const m = mix(A, B, light), W = w * 0.2, g = x.createLinearGradient(m - W, -W * 0.35, m + W, W * 0.35); g.addColorStop(0, `rgba(${M.core},0)`); g.addColorStop(0.46, `rgba(${M.core},.16)`); g.addColorStop(0.5, `rgba(${M.core},.62)`); g.addColorStop(0.56, `rgba(${M.core},.2)`); g.addColorStop(1, `rgba(${M.core},0)`); x.fillStyle = g; x.fillRect(A, -h, B - A, 2 * h); }
  x.restore(); x.restore();
}

/* ---------- a finished frame: motion blur, bloom, dust, grain ---------- */
function shoot(out, F, t, n = 1, span = 0.014) {
  const A = LK.acc, B = LK.buf; let post = {};
  if (n === 1) { B.x.save(); post = F(B.x, t) || {}; B.x.restore(); flat(B.x); A.x.globalAlpha = 1; A.x.drawImage(B, 0, 0); }
  else for (let i = 0; i < n; i++) { B.x.save(); const p = F(B.x, t + ((i + 0.5) / n - 0.5) * span) || {}; B.x.restore(); flat(B.x); B.x.globalAlpha = 1; B.x.globalCompositeOperation = "source-over"; if (i === (n >> 1)) post = p; A.x.globalAlpha = 1 / (i + 1); A.x.drawImage(B, 0, 0); A.x.globalAlpha = 1; }
  const x = out.x; x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.drawImage(A, 0, 0);
  /* bloom: only what is bright, spread wide */
  const b0 = LK.b0, b1 = LK.b1, b2 = LK.b2; b0.x.globalCompositeOperation = "copy"; b0.x.drawImage(A, 0, 0, 480, 270); b0.x.globalCompositeOperation = "multiply"; b0.x.drawImage(b0, 0, 0); b0.x.drawImage(b0, 0, 0);
  b1.x.globalCompositeOperation = "copy"; b1.x.drawImage(b0, 0, 0, 120, 68); b2.x.globalCompositeOperation = "copy"; b2.x.filter = "blur(2px)"; b2.x.drawImage(b1, 0, 0, 60, 34); b1.x.filter = "blur(2px)"; b1.x.globalCompositeOperation = "copy"; b1.x.drawImage(b0, 0, 0, 120, 68); b1.x.filter = "none";
  x.imageSmoothingQuality = "high"; x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.34 * (post.bloom ?? 1); x.drawImage(b1, 0, 0, 1920, 1080); x.globalAlpha = 0.5 * (post.bloom ?? 1); x.drawImage(b2, 0, 0, 1920, 1080); x.globalAlpha = 1;
  if (post.dust !== 0) dust(x, t, post.dust ?? 0.8);
  if (post.flash > 0.004) { const f = clamp(post.flash); x.globalCompositeOperation = "lighter"; x.globalAlpha = Math.min(1, f * 1.5); x.drawImage(A, 0, 0); x.globalAlpha = Math.min(1, f * 1.2); x.drawImage(b2, 0, 0, 1920, 1080); x.globalAlpha = 1; x.fillStyle = `rgba(${M.glow},${(f * f * 0.7).toFixed(3)})`; x.fillRect(0, 0, 1920, 1080); }
  x.globalCompositeOperation = "source-over"; if (post.vig !== 0) { x.globalAlpha = post.vig ?? 1; x.drawImage(LK.vig, 0, 0); x.globalAlpha = 1; }
  if (post.black > 0.004) { x.fillStyle = `rgba(6,4,3,${clamp(post.black)})`; x.fillRect(0, 0, 1920, 1080); }
  const k = Math.floor(t * 24 + 1e-3), r = rng(100 + k); x.globalCompositeOperation = "overlay"; x.fillStyle = LK.grain; const gx = Math.floor(r() * 256), gy = Math.floor(r() * 256); x.save(); x.translate(-gx, -gy); x.fillRect(gx, gy, 1920, 1080); x.restore(); x.globalCompositeOperation = "source-over";
}
const polyline = (x, P, a, b) => { x.beginPath(); const n = P.length - 1, i0 = clamp(a) * n, i1 = clamp(b) * n, at = (i) => { const j = Math.min(n - 1, Math.floor(i)), k = i - j; return [mix(P[j][0], P[j + 1][0], k), mix(P[j][1], P[j + 1][1], k)]; }; x.moveTo(...at(i0)); for (let i = Math.ceil(i0); i < i1; i++) x.lineTo(...P[i]); x.lineTo(...at(i1)); return at(i1); };
const neon = (x, P, a, b, k) => { if (b - a < 0.002 || k <= 0) return null; let e; x.save(); x.globalCompositeOperation = "lighter"; x.lineJoin = x.lineCap = "round"; for (const [w, o] of [[44, 0.03], [22, 0.06], [9, 0.16], [3.2, 0.95]]) { x.lineWidth = w; x.strokeStyle = w < 4 ? `rgba(${M.core},${o * k})` : `rgba(${M.glow},${o * k})`; e = polyline(x, P, a, b); x.stroke(); } x.restore(); return e; };
/* what stands on black glass: its image upside down, and the dark line where it touches. draw(x) paints the thing standing on y = floor */
const onGlass = (x, floor, draw, a = 0.2) => { x.save(); x.beginPath(); x.rect(-2000, floor, 6000, 2000); x.clip(); x.translate(0, floor * 2); x.scale(1, -1); x.globalAlpha *= a; x.filter = "blur(5px)"; draw(x); x.filter = "none"; x.restore(); draw(x); };
/* everything is dark but one stripe of light. m: where the stripe is, from the middle. w: how wide the fall-off */
const rake = (x, m, w, dark, rot = 0.42) => { x.save(); flat(x); x.translate(960, 540); x.rotate(rot); const g = x.createLinearGradient(m - w, 0, m + w, 0); for (const [p, a] of [[0, dark], [0.3, dark * 0.62], [0.47, 0], [0.56, 0], [0.75, dark * 0.7], [1, dark]]) g.addColorStop(p, `rgba(7,5,4,${a})`); x.fillStyle = g; x.fillRect(-1500, -1300, 3000, 2600); x.restore(); };
/* a lit thing: its point px,py stands at sx,sy, k times as big */
const put = (x, im, px, py, k, sx, sy, rot = 0) => { x.save(); x.translate(sx, sy); x.rotate(rot); x.scale(k, k); x.imageSmoothingQuality = "high"; x.drawImage(im, -px, -py); x.restore(); };
/* the outline of a thing, moved to where put() places it */
const placed = (T, px, py, k, sx, sy) => T.line.map(([a, b]) => [sx + (a - px) * k, sy + (b - py) * k]);

async function bakeAll() {
  LK.acc = cv(1920, 1080); LK.buf = cv(1920, 1080); LK.b0 = cv(480, 270); LK.b1 = cv(120, 68); LK.b2 = cv(60, 34);
  { const g = cv(256, 256), r = rng(77); pixels(g, (d) => { for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() + r() - 1) * 74; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 46; } }); LK.grain = LK.buf.x.createPattern(g, "repeat"); }
  { const g = LK.vig = cv(1920, 1080), q = g.x.createRadialGradient(960, 520, 420, 960, 540, 1180); q.addColorStop(0, "rgba(6,4,3,0)"); q.addColorStop(0.6, "rgba(6,4,3,.22)"); q.addColorStop(1, "rgba(6,4,3,.72)"); g.x.fillStyle = q; g.x.fillRect(0, 0, 1920, 1080); }
  LK.map = bakeLand(); LK.near = buffer(); LK.far = buffer(); LK.Y = new Int32Array(TW);
  const im = MAKE && typeof MAKE.what === "string" && (await load(MAKE.what)); LK.thing = im ? fromPicture(im, MAKE.o) : MAKE && typeof MAKE.what === "function" ? MAKE.what() : loaf();
}

world({
  name: "Premium",
  googleFonts: ["Outfit:wght@100;200;300"],
  fonts: ["200 60px Outfit", "100 60px Outfit", "300 60px Outfit"],
  step: 0,
  css: `#stage { background:${BLACK}; color:rgb(${M.ink}); font-family:Outfit,sans-serif } .lens { position:absolute; left:0; top:0; width:1920px; height:1080px }
    #cap .low { position:absolute; left:240px; right:240px; bottom:46px; text-align:center; font-size:34px; font-weight:300; line-height:1.3; letter-spacing:.02em; color:rgb(${M.ink}); text-shadow:0 0 18px ${BLACK}, 0 0 6px ${BLACK} }`,
  caption: (w) => `<div class="low">${w}</div>`, captionLetters: 64,
  ground: false,
  enter: "appear", leave: "shrink", transition: "cut",
  moves: {}, transitions: {}, sounds: {},
  ready: bakeAll,
});
/* one canvas per scene. F(x, t) paints second t and returns what the lens should do; blur(t) says how many exposures a frame gets */
const lens = (id) => `<canvas class="lens" id="${id}" width="1920" height="1080"></canvas>`;
const film = (s, id, F, blur = () => 1) => { const c = s.$("#" + id); c.x = c.getContext("2d", { willReadFrequently: true }); s.tick((t) => { if (LK.thing) shoot(c, F, Math.max(0, t), blur(t)); }, { at: "start", step: 0 }); };
