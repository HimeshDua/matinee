/* Kit: seeded randomness, hand-made outlines, textures and small builders. Everything here gives the same picture every time. */
(() => {
  "use strict";
  const W = 1920, H = 1080, Kit = (window.Kit = {});
  let ids = 0;
  const uid = (Kit.uid = (p = "k") => `${p}${++ids}`);

  /* rng(7)() gives the same numbers on every computer. Never use Math.random in a film. */
  const rng = (Kit.rng = (seed = 1) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  Kit.pick = (list, r) => list[Math.floor(r() * list.length)];
  Kit.range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  /* smooth noise from 0 to 1 along one line, for drifting smoke, hand-held cameras, flames */
  Kit.noise = (x, seed = 1) => { const h = (n) => rng(n * 7.13 + seed * 91)(), i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };

  /* ---------- outlines ----------
     outline(w, h, { torn: "tb", amp: 1.4, rough: 7, step: 60, seed: 3, round: 0 })
     A rectangle cut by hand. Sides named in "torn" (t r b l) get a ragged edge. */
  Kit.outline = (w, h, o = {}) => {
    const { torn = "", amp = 1.6, rough = 7, step = 70, seed = 1, grow = 0 } = o, r = rng(seed), pts = [];
    const side = (key, len, at) => { const rag = torn.includes(key), st = rag ? Math.max(5, rough * 1.3) : step; let drift = 0; for (let d = 0; d < len; d += st) { drift = drift * 0.7 + (r() - 0.5) * (rag ? rough : amp); pts.push(at(d, rag ? drift + (r() - 0.5) * rough * 0.45 + grow : (r() - 0.5) * amp + grow)); } };
    side("t", w, (d, j) => [d, -j]); side("r", h, (d, j) => [w + j, d]); side("b", w, (d, j) => [w - d, h + j]); side("l", h, (d, j) => [-j, h - d]);
    return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;
  };
  /* smooth(points, closed) turns points into a soft curve. blob(rx, ry, {bumps, amp, seed}) is a hand-made round shape around 0,0. */
  const smooth = (Kit.smooth = (p, closed = true) => {
    const n = p.length, g = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
    return d + (closed ? "Z" : "");
  });
  Kit.blob = (rx, ry = rx, o = {}) => { const { bumps = 9, amp = 0.06, seed = 1, x = 0, y = 0 } = o, r = rng(seed); return smooth(Array.from({ length: bumps }, (_, i) => { const a = (i / bumps) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * amp; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; })); };
  /* a hand-drawn line through points: line([[0,0],[200,40]], {amp: 3, seed: 2}) */
  Kit.line = (pts, o = {}) => { const { amp = 3, seed = 1, every = 60 } = o, r = rng(seed), out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / every)); for (let k = 1; k <= n; k++) out.push(k === n ? b : [a[0] + ((b[0] - a[0]) * k) / n + (r() - 0.5) * amp * 2, a[1] + ((b[1] - a[1]) * k) / n + (r() - 0.5) * amp * 2]); } return smooth(out, false); };
  /* a brush stroke with a swelling width, as one filled shape. root: true is a tail: thick where it starts, thin at its tip */
  Kit.stroke = (pts, o = {}) => { const { width = 18, thin = 0.25, seed = 1, root } = o, r = rng(seed), n = pts.length, L = [], R = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = n < 2 ? 0 : i / (n - 1), k = (width / 2) * (thin + (1 - thin) * (root ? 1 - u ** 1.6 : Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)))) * (0.85 + r() * 0.3), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([p[0] + nx * k, p[1] + ny * k]); R.unshift([p[0] - nx * k, p[1] - ny * k]); }); return smooth([...L, ...R]); };

  /* ---------- builders ---------- */
  /* an arm or leg that reaches a point. from, to: [x, y]; a, b: the length of its two bones; side 1 or -1: which way the knee goes. Too far away: it stretches as far as it can.
     gives { knee, end, angle (of the lower bone, degrees), pts, d } */
  Kit.limb = (from, to, a, b, side = 1) => {
    const dx = to[0] - from[0], dy = to[1] - from[1], far = Math.hypot(dx, dy) || 1, m = Math.max(Math.abs(a - b) + 0.5, Math.min(far, a + b - 0.5)), g = Math.atan2(dy, dx) + side * Math.acos(Math.max(-1, Math.min(1, (a * a + m * m - b * b) / (2 * a * m)))), n = (v) => +v.toFixed(1);
    const knee = [n(from[0] + Math.cos(g) * a), n(from[1] + Math.sin(g) * a)], end = [n(from[0] + (dx / far) * m), n(from[1] + (dy / far) * m)], pts = [from.map(n), knee, end];
    return { knee, end, pts, angle: (Math.atan2(end[1] - knee[1], end[0] - knee[0]) * 180) / Math.PI, d: "M" + pts.map((p) => p.join(" ")).join("L") };
  };
  /* a tail, an ear, a rope, a lock of hair: points along a bending line. Paint it with Kit.stroke(points, { width, thin }) or Kit.smooth(points, false).
     angle: where it starts to go (90 is down), curl: how far it bends on the way (degrees), wag -1 to 1: a wave that runs along it */
  Kit.chain = (x, y, len, o = {}) => { const { angle = 90, curl = 0, wag = 0, n = 10 } = o, p = [[x, y]]; let a = (angle * Math.PI) / 180; for (let i = 0; i < n; i++) { a += ((curl * Math.PI) / 180) * ((0.5 + i / n) / n) + Math.sin(i * 0.7) * wag * 0.16; x += (Math.cos(a) * len) / n; y += (Math.sin(a) * len) / n; p.push([+x.toFixed(1), +y.toFixed(1)]); } return p; };
  Kit.svg = (w, h, inner, o = {}) => `<svg class="${o.cls || "art"}" viewBox="${o.box || `0 0 ${w} ${h}`}" width="${w}" height="${h}" ${o.id ? `id="${o.id}"` : ""} style="overflow:visible;${o.style || ""}" aria-hidden="true">${inner}</svg>`;
  /* piece(x, y, w, h, { id, rot, z, cls, origin }, html): one thing on the stage. x and y are its top left corner. */
  Kit.piece = (x, y, w, h, o = {}, inner = "") => `<div class="pc ${o.cls || ""}" ${o.id ? `id="${o.id}"` : ""} ${o.rot ? `data-rot="${o.rot}"` : ""} ${o.scale ? `data-scale="${o.scale}"` : ""} ${o.origin ? `data-origin="${o.origin}"` : ""} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${o.z ? `z-index:${o.z};` : ""}${o.style || ""}">${inner}</div>`;
  /* layer(0.5, html): a plane that the camera moves half as much. 0 stays still, 1 is the action, 1.4 is close to the lens. */
  Kit.layer = (depth, html, o = {}) => `<div class="layer ${o.cls || ""}" ${o.id ? `id="${o.id}"` : ""} data-depth="${depth}" style="${o.style || ""}">${html}</div>`;
  Kit.text = (x, y, w, text, o = {}) => `<div class="tx ${o.cls || ""}" ${o.id ? `id="${o.id}"` : ""} ${o.rot ? `data-rot="${o.rot}"` : ""} style="left:${x}px;top:${y}px;width:${w}px;font-size:${o.size || 64}px;text-align:${o.align || "left"};${o.color ? `color:${o.color};` : ""}${o.style || ""}">${text}</div>`;
  Kit.image = (src, w, o = {}) => `<img src="${src}" width="${w}" ${o.id ? `id="${o.id}"` : ""} class="${o.cls || ""}" style="${o.style || ""}" alt="">`;
  /* pictures in images/ are packed into the page; this puts them in */
  Kit.files = (html) => String(html).replace(/images\/[\w./-]+?\.(?:png|jpe?g|webp|svg|gif)/g, (f) => (window.FILM_FILES || {})[f] || f);
  /* cutout("images/fox-wave.png", 420, { border: 14, color: "#fffdf6" }): a character of the user, brought into the material of this world.
     border and color: the rim left by scissors. flat: "#111" makes a silhouette. inks: ["#1b2a4a", "#ffe9c7"] prints it in two inks, dark and light. dots: 9 prints the inks as dots. */
  Kit.cutout = (src, w, o = {}) => { const { id, cls, style, ...cut } = o; return `<img src="${src}" width="${w}" data-cut='${JSON.stringify({ w, ...cut })}' ${id ? `id="${id}"` : ""} class="${cls || ""}" style="${style || ""}" alt="">`; };
  Kit.cut = async (im) => {
    const o = JSON.parse(im.dataset.cut); await im.decode(); const k = 1.5, b = (o.border || 0) * k, w = o.w * k, h = (w * im.naturalHeight) / im.naturalWidth, [c, x] = sheet(Math.ceil(w), Math.ceil(h)), [a, y] = sheet(c.width, c.height);
    const iw = w - b * 2, ih = h - (b * 2 * h) / w; y.drawImage(im, b, (h - ih) / 2, iw, ih);
    if (o.inks || o.flat) { const d = y.getImageData(0, 0, a.width, a.height), q = d.data, hex = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), dark = hex(o.flat || o.inks[0]), light = hex(o.flat || o.inks[1]); for (let i = 0; i < q.length; i += 4) { let l = (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11) / 255; if (o.dots) { const n = (i / 4) % a.width, m = Math.floor(i / 4 / a.width), s = o.dots * k, u = ((n + m) / s) % 1, v = ((n - m + 1e4 * s) / s) % 1; l = Math.hypot(u - 0.5, v - 0.5) < Math.sqrt(Math.max(0, 1 - l)) * 0.72 ? 0 : 1; } for (let j = 0; j < 3; j++) q[i + j] = dark[j] + (light[j] - dark[j]) * l; } y.putImageData(d, 0, 0); }
    if (b) { const [s, z] = sheet(a.width, a.height); z.drawImage(a, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = o.color || "#fffdf6"; z.fillRect(0, 0, a.width, a.height); const r = rng(o.seed || 3); for (let i = 0; i < 40; i++) { const g = (i / 40) * 6.2832, l = b * (0.86 + r() * 0.12); x.drawImage(s, Math.cos(g) * l, Math.sin(g) * l); } }
    x.drawImage(a, 0, 0); im.removeAttribute("data-cut"); im.src = c.toDataURL("image/png"); im.width = o.w;
  };
  /* boil(3, (seed) => svg): the same drawing made n times by a slightly different hand. The engine shows them in turn, so the line lives. */
  Kit.boil = (n, f, o = {}) => `<div class="boil" data-fps="${o.fps || 6}" ${o.id ? `id="${o.id}"` : ""} style="${o.style || ""}">${Kit.range(n, (i) => `<div class="cel">${f(i + 1 + (o.seed || 0) * 10)}</div>`)}</div>`;

  /* ---------- textures: drawn once on a canvas, used as a CSS url() ---------- */
  const made = {};
  Kit.texture = (name, o = {}) => { const key = name + JSON.stringify(o); return (made[key] ||= `url(${TEX[name](o).toDataURL("image/png")})`); };
  const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const TEX = {
    /* fine speckle, half light and half dark. The least you can do against flat vector surfaces. */
    grain({ size = 300, light = 20, dark = 14, seed = 5 }) { const [c, x] = sheet(size, size), r = rng(seed), d = x.createImageData(size, size); for (let i = 0; i < d.data.length; i += 4) { const up = r() > 0.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = up ? 255 : 0; d.data[i + 3] = r() * (up ? light : dark); } x.putImageData(d, 0, 0); return c; },
    /* paper: speckle and short curled fibres */
    paper({ size = 420, seed = 5, fibre = "15,55,70", light = 20, dark = 11 }) { const c = TEX.grain({ size, light, dark, seed }), x = c.getContext("2d"), r = rng(seed + 9); x.lineWidth = 0.8; for (let i = 0; i < size / 3.2; i++) { const a = r() * size, b = r() * size, g = r() * 6.3; x.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.28)" : `rgba(${fibre},.09)`; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * 10, b + Math.sin(g) * 10, a + Math.cos(g + 0.7) * 19, b + Math.sin(g + 0.7) * 19); x.stroke(); } return c; },
    /* wood: long wavering grain lines with a few knots. dir "x" runs left to right */
    wood({ w = 900, h = 900, color = "#b98552", dark = "60,30,12", light = "255,226,180", seed = 3, lines = 150 }) { const [c, x] = sheet(w, h), r = rng(seed); x.fillStyle = color; x.fillRect(0, 0, w, h); const knots = Array.from({ length: 3 }, () => [r() * w, r() * h, 14 + r() * 26]); for (let i = 0; i < lines; i++) { const y0 = (i / lines) * h + r() * 6, up = r() > 0.62; x.strokeStyle = `rgba(${up ? light : dark},${(0.05 + r() * (up ? 0.12 : 0.2)).toFixed(3)})`; x.lineWidth = 0.6 + r() * 3.2; x.beginPath(); for (let a = -20; a <= w + 20; a += 18) { let y = y0 + Math.sin(a / 160 + seed + i * 0.05) * 7 + Math.sin(a / 47 + i) * 1.6; for (const [kx, ky, kr] of knots) { const dx = a - kx, dy = y0 - ky, k = Math.exp(-(dx * dx) / (kr * kr * 9)) * Math.exp(-(dy * dy) / (kr * kr * 5)); y += Math.sign(dy || 1) * k * kr * 1.1; } a < 0 ? x.moveTo(a, y) : x.lineTo(a, y); } x.stroke(); } for (const [a, b, k] of knots) { x.fillStyle = `rgba(${dark},.34)`; x.beginPath(); x.ellipse(a, b, k * 0.8, k * 0.42, 0, 0, 7); x.fill(); } return c; },
    /* felt: thousands of short soft hairs */
    felt({ size = 420, color = "#c8553d", seed = 4, hairs = 9000 }) { const [c, x] = sheet(size, size), r = rng(seed); x.fillStyle = color; x.fillRect(0, 0, size, size); x.lineCap = "round"; for (let i = 0; i < hairs; i++) { const a = r() * size, b = r() * size, g = r() * 6.3, l = 4 + r() * 12; x.strokeStyle = r() > 0.52 ? `rgba(255,255,255,${(r() * 0.13).toFixed(3)})` : `rgba(0,0,0,${(r() * 0.15).toFixed(3)})`; x.lineWidth = 0.6 + r() * 0.9; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * l * 0.5 + r() * 4, b + Math.sin(g) * l * 0.5, a + Math.cos(g) * l, b + Math.sin(g) * l + r() * 4); x.stroke(); } return c; },
    /* woven cloth, canvas or linen */
    cloth({ size = 240, color = "#d9ccb4", thread = 5, seed = 2, dark = 0.16, light = 0.2 }) { const [c, x] = sheet(size, size), r = rng(seed); x.fillStyle = color; x.fillRect(0, 0, size, size); for (let j = 0; j < size; j += thread) for (let i = 0; i < size; i += thread) { const over = ((i + j) / thread) % 2 === 0; x.fillStyle = `rgba(0,0,0,${(dark * (0.5 + r() * 0.8) * (over ? 0.35 : 1)).toFixed(3)})`; over ? x.fillRect(i, j + thread - 1.4, thread, 1.4) : x.fillRect(i + thread - 1.4, j, 1.4, thread); x.fillStyle = `rgba(255,255,255,${(light * r() * (over ? 1 : 0.5)).toFixed(3)})`; x.fillRect(i, j, over ? thread : 1.5, over ? 1.5 : thread); } return c; },
    /* printed dots. size is the distance between dots, fill from 0 to 1 */
    dots({ size = 12, fill = 0.4, color = "#000", angle = 45 }) { const k = 4, s = Math.round(size * Math.SQRT2 * k), [c, x] = sheet(s, s); x.fillStyle = color; const q = Math.sqrt(fill / Math.PI) * size * k; for (const [a, b] of angle === 45 ? [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]] : [[s / 2, s / 2]]) { x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); } const [d, y] = sheet(s / k, s / k); y.drawImage(c, 0, 0, s / k, s / k); return d; },
    /* worn ink: mostly solid with small holes. Use as a mask on stamps and prints. */
    worn({ size = 600, seed = 8, holes = 900, big = 7 }) { const [c, x] = sheet(size, size), r = rng(seed); x.fillStyle = "#000"; x.fillRect(0, 0, size, size); x.globalCompositeOperation = "destination-out"; for (let i = 0; i < holes; i++) { x.globalAlpha = 0.25 + r() * 0.75; x.beginPath(); x.ellipse(r() * size, r() * size, r() * r() * big + 0.4, r() * r() * big * 0.7 + 0.4, r() * 3, 0, 7); x.fill(); } return c; },
    /* chalk or dry brush: streaky mask */
    chalk({ size = 500, seed = 6, dust = 26000 }) { const [c, x] = sheet(size, size), r = rng(seed); x.fillStyle = "rgba(0,0,0,.9)"; x.fillRect(0, 0, size, size); x.globalCompositeOperation = "destination-out"; for (let i = 0; i < dust; i++) { x.globalAlpha = r() * 0.8; x.fillRect(r() * size, r() * size, 0.6 + r() * 1.8, 0.6 + r() * 1.4); } return c; },
    /* brushed metal */
    metal({ w = 600, h = 300, color = "#b08d4f", seed = 9 }) { const [c, x] = sheet(w, h), r = rng(seed); x.fillStyle = color; x.fillRect(0, 0, w, h); for (let i = 0; i < h * 3; i++) { x.fillStyle = r() > 0.5 ? `rgba(255,255,255,${(r() * 0.12).toFixed(3)})` : `rgba(0,0,0,${(r() * 0.13).toFixed(3)})`; x.fillRect(r() * w - 60, r() * h, 60 + r() * w, 0.5 + r()); } return c; },
    /* soft uneven stain, for watercolor, old walls and clouds. Color comes from the caller. */
    stain({ w = 700, h = 700, color = "#5b86a8", seed = 3, blobs = 46 }) { const [c, x] = sheet(w, h), r = rng(seed); for (let i = 0; i < blobs; i++) { const a = r() * w, b = r() * h, q = 40 + r() * w * 0.26, g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, color); g.addColorStop(1, "transparent"); x.globalAlpha = 0.05 + r() * 0.16; x.fillStyle = g; x.fillRect(0, 0, w, h); } return c; },
  };
  Kit.textures = TEX;
  /* canvas(w, h) gives [canvas, context]. bake("moss-3", w, h, (x) => paint, { res, type }) paints once and gives an address for <img src> or url().
     One <img> is several times quicker to show than one <canvas>. The key must name everything the picture depends on.
     type "jpeg" is quickest to save and has no transparency, "png" keeps it. res 1.5 stays sharp when the camera comes closer. */
  Kit.canvas = sheet;
  const baked = {};
  Kit.bake = (key, w, h, paint, { res = 1, type = "png", quality = 0.92 } = {}) => (baked[key] ||= (() => { const [c, x] = sheet(Math.ceil(w * res), Math.ceil(h * res)); x.scale(res, res); paint(x); return c.toDataURL("image/" + type, quality); })());
  /* SVG pattern made from a texture: defs go in the svg, then fill="url(#id)" */
  Kit.pattern = (id, name, o = {}, size) => { const c = TEX[name](o); return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size || c.width}" height="${size || c.height}"><image href="${c.toDataURL("image/png")}" width="${size || c.width}" height="${size || c.height}"/></pattern>`; };
  Object.assign(window, { piece: Kit.piece, layer: Kit.layer, svg: Kit.svg, text: Kit.text, cutout: Kit.cutout, rng, range: Kit.range });
})();
