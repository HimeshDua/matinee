/* TWO-INK PRINT SHOP
   Everything on the stage is printed: flat shapes in two spot inks (HOT and DEEP) and a help ink (LIGHT) on uncoated paper.
   Where inks lie on top of each other they make the extra color. Every ink sits a few pixels off, always by the same amount.

   How to draw here, in one minute:
     print(w, h, { id }, shape('<circle cx="80" cy="80" r="70" fill="§"/>', "warm"), shape(...))
   "§" is the paint. The second word is the MIX: which inks make this shape (see MIX). Later shapes knock out what is below them.
   Raw plates, when you want real overprint:  inks({ light: "<path .../>", hot: '<path fill="@40"/>', deep: "..." })
   fill="@40" is a 40 percent halftone of that ink. fill="@40/22" has dots 22 px apart. The dots stay locked to the paper when things move. */

/* ---------- moods: film.json -> "mood": "fluo" | "orchard" | "nightmail" ---------- */
const MOODS = {
  /* hot = people, trouble, what matters. deep = machines, floor, words. light = sun, paper goods, relief. */
  fluo: { paper: "#f5efe0", hot: "#ff48b0", deep: "#0075bf", light: "#ffe800" },
  orchard: { paper: "#f8ecd2", hot: "#f2503b", deep: "#00794c", light: "#ffc62e" },
  nightmail: { paper: "#e6ebe4", hot: "#ff7038", deep: "#2b3f52", light: "#7fd6cf",
    /* mint under orange turns to mud, so here skin and "warm" are built from orange and slate */
    mix: { warm: { hot: 100, light: 26 }, skin1: { hot: 20, size: 6 }, skin2: { hot: 50, size: 6 }, skin3: { hot: 88, deep: 44, size: 6 }, skin4: { hot: 80, deep: 72, size: 6 } } },
};
const MOOD = MOODS[(typeof Film !== "undefined" && Film.info.mood) || "fluo"] || MOODS.fluo;
const hex3 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const overprint = (...c) => "#" + [0, 1, 2].map((i) => Math.round(c.reduce((p, q) => (p * hex3(q)[i]) / 255, 255)).toString(16).padStart(2, "0")).join("");
/* INK.dark, INK.warm, INK.cool: the colors two inks make together. Use them for words in HTML, not for shapes. */
const INK = { ...MOOD, dark: overprint(MOOD.hot, MOOD.deep), warm: overprint(MOOD.light, MOOD.hot), cool: overprint(MOOD.light, MOOD.deep) };
/* bare paper inside a drawing. While one print is laid over another ("pass"), it turns white, so that paper on paper does not get darker. */
const BARE = `var(--bare, ${INK.paper})`;
const PLATES = ["light", "hot", "deep"], ANGLE = { light: 0, hot: 75, deep: 45 };
/* the fixed misregistration of this press, in px. Never change it inside a film: a press is off by the same bit on every sheet. */
const SLIP = { light: [-5, 4], hot: [0, 0], deep: [5, -4] };

/* which inks make a shape. A number is a halftone percent, 100 is solid. */
const MIX = {
  paper: {}, light: { light: 100 }, hot: { hot: 100 }, deep: { deep: 100 }, dark: { hot: 100, deep: 100 }, warm: { light: 100, hot: 100 }, cool: { light: 100, deep: 100 },
  paleHot: { hot: 28 }, paleDeep: { deep: 24 }, paleLight: { light: 45 }, midDeep: { deep: 55 }, midHot: { hot: 55 },
  sand: { light: 100, hot: 28 }, moss: { light: 100, deep: 40 }, dusk: { hot: 100, deep: 38 },
  skin1: { light: 40, hot: 22, size: 6 }, skin2: { light: 100, hot: 48, size: 6 }, skin3: { light: 100, hot: 100, deep: 36, size: 6 }, skin4: { light: 100, hot: 100, deep: 60, size: 6 },
  ...(MOOD.mix || {}), // a mood may build some tones in its own way
};

/* ---------- the plates ---------- */
/* one halftone screen. It lives next to the shapes that use it, and frame() keeps it still on the paper. */
const screenOf = (ink, pc, size) => {
  const id = Kit.uid("dt"), f = pc / 100, open = f > 0.62, r = size * Math.sqrt((open ? 1 - f : f) / Math.PI), c = size / 2, hole = `M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return [id, `<pattern id="${id}" class="dt" data-a="${ANGLE[ink]}" patternUnits="userSpaceOnUse" width="${size}" height="${size}" patternTransform="rotate(${ANGLE[ink]})"><path fill="${INK[ink]}" fill-rule="evenodd" d="${open ? `M0 0H${size}V${size}H0Z` : ""}${hole}"/></pattern>`];
};
/* one ink. "blend: false" for the first ink on bare paper: it is cheaper and looks the same. */
const plate = (ink, art, blend = true) => {
  let defs = ""; const made = {};
  art = art.replace(/@(\d+)(?:\/(\d+))?/g, (all, pc, size) => { if (!made[all]) { const [id, p] = screenOf(ink, +pc, +(size || 10)); made[all] = id; defs += p; } return `url(#${made[all]})`; });
  return `<g data-ink="${ink}"${blend ? ' style="mix-blend-mode:multiply"' : ""}><g transform="translate(${SLIP[ink]})" fill="${INK[ink]}" color="${INK[ink]}">${defs}${art}</g></g>`;
};
/* raw plates on top of each other: inks({ knock, light, hot, deep }). knock = bare paper below. Lines: stroke="currentColor". */
const inks = (o) => (o.knock ? `<g data-ink="knock" fill="${BARE}" color="${BARE}">${o.knock}</g>` : "") + PLATES.filter((k) => o[k]).map((k) => plate(k, o[k])).join("");
/* one shape, § is the paint. { over: true } prints on top of what is there and lets it shine through. */
const shape = (art, mix = "deep", o = {}) => {
  const m = typeof mix === "string" ? MIX[mix] : mix; if (!m) throw new Error(`No mix called "${mix}". There is: ${Object.keys(MIX).join(", ")}`);
  let first = !o.over;
  const base = o.over ? "" : `<g data-ink="knock">${art.replaceAll("§", BARE)}</g>`;
  return base + PLATES.filter((k) => m[k]).map((k) => { const g = plate(k, art.replaceAll("§", m[k] >= 100 ? INK[k] : `@${m[k]}${o.size || m.size ? "/" + (o.size || m.size) : ""}`), !first); first = false; return g; }).join("");
};
/* a drawing made of shapes and plates */
const print = (w, h, o, ...parts) => Kit.svg(w, h, parts.flat(9).join(""), { ...o, style: `isolation:isolate;${o.over ? "mix-blend-mode:multiply;" : ""}${o.style || ""}` });
/* a part that turns on a hinge: part("id", x, y, rot, art). x and y are the hinge in the drawing. Then tween "#id" rot. */
const part = (id, x, y, rot, art, cls = "") => `<g ${id ? `id="${id}"` : ""} class="${cls}" ${rot ? `data-rot="${rot}"` : ""} style="transform-box:view-box;transform-origin:${x}px ${y}px">${art}</g>`;

/* the big fade: dots that grow. cover(u, v) gives 0 to 1 for a place in the picture (u, v from 0 to 1). clip: a path that holds the dots. Baked once. */
const fades = {};
const fade = (w, h, ink, cover, o = {}) => {
  const { size = 16, clip, x = 0, y = 0, blend = true } = o, key = [w, h, ink, cover, size, clip].join("|");
  const src = (fades[key] ||= (() => {
    const c = document.createElement("canvas"), k = 1.25; c.width = w * k; c.height = h * k; const g = c.getContext("2d"); g.scale(k, k); if (clip) g.clip(new Path2D(clip)); g.fillStyle = INK[ink];
    const a = (ANGLE[ink] * Math.PI) / 180, R = Math.hypot(w, h), n = Math.ceil(R / size); g.beginPath();
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const px = (i * Math.cos(a) - j * Math.sin(a)) * size, py = (i * Math.sin(a) + j * Math.cos(a)) * size; if (px < -size || py < -size || px > w + size || py > h + size) continue; const f = Math.max(0, Math.min(1, cover(px / w, py / h))); if (f < 0.012) continue; const r = size * (f < 0.7 ? Math.sqrt(f / Math.PI) : 0.472 + (f - 0.7) * 0.86); g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); }
    g.fill(); return c.toDataURL("image/png");
  })());
  return `<g data-ink="${ink}"${blend ? ' style="mix-blend-mode:multiply"' : ""}><image href="${src}" x="${x + SLIP[ink][0]}" y="${y + SLIP[ink][1]}" width="${w}" height="${h}"/></g>`;
};

/* ---------- paper ---------- */
/* what uneven ink looks like: pinholes, clouds and faint roller streaks in the color of the paper. Lies on every sheet, moves with the sheet. */
const inkSkin = () => {
  const c = document.createElement("canvas"); c.width = 1920; c.height = 1080; const x = c.getContext("2d"), r = rng(41), [pr, pg, pb] = hex3(INK.paper);
  const cloud = (w, h, a, seed) => { const q = document.createElement("canvas"); q.width = w; q.height = h; const y = q.getContext("2d"), d = y.createImageData(w, h), s = rng(seed); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = pr; d.data[i + 1] = pg; d.data[i + 2] = pb; d.data[i + 3] = 255 * a * s() ** 2; } y.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(q, 0, 0, 1920, 1080); };
  cloud(24, 14, 0.13, 3); cloud(150, 84, 0.12, 4); cloud(900, 506, 0.2, 5); cloud(1920, 1080, 0.24, 6);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${pr},${pg},${pb},${(r() * 0.07).toFixed(3)})`; x.fillRect(r() * 1920, 0, 2 + r() * 26, 1080); }
  for (let i = 0; i < 5600; i++) { x.fillStyle = `rgba(${pr},${pg},${pb},${(0.35 + r() * 0.65).toFixed(2)})`; const s = 0.5 + r() ** 7 * 2.6; x.beginPath(); x.ellipse(r() * 1920, r() * 1080, s, s * (0.6 + r() * 0.6), r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 1500; i++) { x.strokeStyle = `rgba(70,55,30,${(r() * 0.12).toFixed(3)})`; x.lineWidth = 0.7; const a = r() * 1920, b = r() * 1080, g = r() * 6.3; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * 8, b + Math.sin(g) * 8, a + Math.cos(g + 0.8) * 16, b + Math.sin(g + 0.8) * 16); x.stroke(); }
  return `url(${c.toDataURL("image/png")})`;
};
let SKIN = null;
/* the unprinted edge of the sheet, with the printer's marks. The caption is printed in it. */
const target = (x, y, r = 17) => `<g transform="translate(${x} ${y})" fill="none" stroke-width="2.6"><circle r="${r}" stroke="${INK.deep}"/><path d="M${-r * 1.7} 0H${r * 1.7}M0 ${-r * 1.7}V${r * 1.7}" stroke="${INK.deep}"/><circle cx="3" cy="-2" r="${r * 0.5}" stroke="${INK.hot}"/></g>`;
const FLOOR = 930; /* the print ends here. Keep the action above 900 */
const margin = () => {
  const r = rng(12), top = []; for (let x = 1892; x >= 28; x -= 34) top.push(`${x} ${(FLOOR + (r() - 0.5) * 3).toFixed(1)}`);
  const L = [], R = []; for (let y = 28; y < FLOOR; y += 40) { L.unshift(`${(28 + (r() - 0.5) * 3).toFixed(1)} ${y}`); R.push(`${(1892 + (r() - 0.5) * 3).toFixed(1)} ${y}`); }
  L.unshift(`28 ${FLOOR}`); R.push(`1892 ${FLOOR}`);
  const patch = ["light", "warm", "hot", "dark", "deep", "cool"].map((k, i) => `<circle cx="${1660 + i * 30}" cy="${1006 + (i % 2) * 1.5}" r="13.5" fill="${INK[k]}"/>`).join("");
  return Kit.svg(1920, 1080, `<path fill="${BARE}" fill-rule="evenodd" d="M-9 -9H1929V1089H-9ZM28 28L${R.join("L")}L${top.join("L")}L${L.join("L")}Z"/>${target(108, 1006)}${patch}<path d="M28 948V974M1892 948V974M28 1040V1066M1892 1040V1066" stroke="${INK.deep}" stroke-width="2.4"/>`, { cls: "margin", style: "position:absolute;left:0;top:0;z-index:6" });
};
/* a big flat field: field([[0,300],[1920,80],[1920,1080],[0,1080]], "deep"). Straight cut, bold diagonal. Points may leave the stage. */
const poly = (pts) => "M" + pts.map((p) => p.join(" ")).join("L") + "Z";
const field = (pts, mix, o) => shape(`<path fill="§" d="${typeof pts === "string" ? pts : poly(pts)}"/>`, mix, o);
/* the whole background of a scene as one drawing: scenery({ id }, field(...), fade(...)) */
const scenery = (...parts) => `<div class="fill" style="left:0;top:0">${print(1920, 1080, {}, ...parts)}</div>`;

/* ---------- people ----------
   person({ id: "kofi", skin: 3, hair: "flat", top: "light", legs: "dark", apron: "hot", pose: "stand", face: "calm" })
   face: calm, worry, happy, tired. hair: flat, bun, curls, cap, long, bald. skin: 1 to 4. apron: false for a guest. pose: a name from POSES or your own angles.
   A drawing of 520 x 740, feet at (260, 722). Put it in a piece; flip it with scaleX(-1) on a wrapper: flip(520, html).
   Hinges you can tween (rot): #id-up (waist) #id-head #id-armR #id-foreR (near arm) #id-armL #id-foreL (far arm) #id-legR #id-shinR #id-legL #id-shinL
   All limbs hang straight down at rot 0. Negative rot swings them forward, to the right. */
const POSES = {
  stand: { armR: 10, foreR: -14, armL: -10, foreL: -12, legR: 3, legL: -4 },
  crank: { up: 12, armR: -58, foreR: -34, armL: -74, foreL: -20, legR: 20, shinR: 4, legL: -20, shinL: 10 },
  reach: { up: 16, head: -6, armR: -98, foreR: -8, armL: -112, foreL: -4, legR: 22, shinR: 3, legL: -22, shinL: 14 },
  hold: { up: 2, armR: -84, foreR: -26, armL: -98, foreL: -12, legR: 8, legL: -10 },
  slump: { up: 9, head: 20, armR: 6, foreR: -4, armL: -4, foreL: -4, legR: 4, shinR: 4, legL: -6, shinL: 8 },
  cheer: { up: -4, head: -10, armR: 168, foreR: 14, armL: -164, foreL: -14, legR: 9, legL: -11 },
  think: { up: 3, head: 8, armR: -26, foreR: -142, armL: -4, foreL: -88, legR: 4, legL: -8 },
  point: { up: 4, armR: 14, foreR: -30, armL: -92, foreL: 0, legR: 10, legL: -14 },
  sit: { up: -3, armR: 26, foreR: -22, armL: -26, foreL: -30, legR: -78, shinR: 76, legL: -88, shinL: 80 },
  walk: { up: 5, armR: 30, foreR: -34, armL: -34, foreL: -40, legR: 26, shinR: 16, legL: -26, shinL: 6 },
};
const HAIR = {
  flat: "M219 140L212 64Q284 26 358 54L354 106Q300 92 266 106L258 154Q234 164 219 140Z",
  bun: "M216 150Q196 64 280 54Q350 48 352 104Q306 92 268 112L262 160Q232 176 216 150ZM196 96a38 38 0 1 1 40 -44Z",
  curls: "M214 160a30 30 0 0 1 -4 -50a32 32 0 0 1 28 -46a36 36 0 0 1 58 -22a34 34 0 0 1 58 24a30 30 0 0 1 4 44Q306 88 268 112L262 166Z",
  cap: "M212 118Q206 48 284 46Q352 48 354 98L418 104Q420 118 404 120L212 122Z",
  long: "M206 262Q190 60 280 52Q352 48 354 108Q310 92 270 114Q268 200 276 268Z",
  bald: "",
};
const limb = (x1, y1, x2, y2, w, mix, o) => shape(`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="§" stroke-width="${w}" stroke-linecap="round"/>`, mix, o);
const person = (o = {}) => {
  const { id = "p", skin = 3, hair = "flat", top = "light", legs = "dark", apron = "hot", hairMix = "dark", pose = "stand", face = "calm", shoe = "warm" } = o, sk = MIX["skin" + skin] ? "skin" + skin : skin, P = { ...(typeof pose === "string" ? POSES[pose] : pose) }, n = (k) => `${id}-${k}`;
  const arm = (k, x, y) => part(n("arm" + k), x, y, P["arm" + k], limb(x, y, x, y + 112, 62, sk) + part(n("fore" + k), x, y + 114, P["fore" + k], limb(x, y + 114, x, y + 212, 46, sk) + shape(`<path fill="§" d="M${x - 27} ${y + 214}q-6 44 16 54q24 10 38 -10q10 -20 2 -46l12 -12q8 -12 -6 -14q-16 4 -26 14Z"/>`, sk)) + shape(`<path fill="§" d="M${x - 39} ${y - 6}q40 -40 78 0l-3 98l-72 4Z"/>`, top));
  const leg = (k, x, y) => part(n("leg" + k), x, y, P["leg" + k], part(n("shin" + k), x, y + 116, P["shin" + k], limb(x, y + 116, x, y + 214, 56, legs) + shape(`<path fill="§" d="M${x - 32} ${y + 250}v-42h62q10 18 50 22q16 4 16 20Z"/>`, shoe)) + limb(x, y + 6, x, y + 116, 78, legs));
  const white = `<ellipse data-ink="knock" cx="314" cy="132" rx="14" ry="15" fill="${BARE}"/>`, brow = (d) => `<path data-ink="deep" d="${d}" fill="none" stroke="${INK.dark}" stroke-width="8" stroke-linecap="round"/>`, dot = (x, y) => `<circle data-ink="deep" cx="${x}" cy="${y}" r="7.5" fill="${INK.dark}"/>`;
  const look = { calm: white + dot(319, 132) + brow("M296 106q18 -9 36 -1"), worry: white + dot(317, 137) + brow("M294 112q16 -14 36 -17"), happy: brow("M298 136q15 -17 30 0") + brow("M296 106q18 -11 36 -2"), tired: white + `<path d="M298 132a16 17 0 0 1 32 0Z" fill="${INK.dark}" data-ink="deep"/>` + dot(318, 139) + brow("M296 110q18 -4 36 1") }[face];
  const mouth = { calm: "M300 180q20 10 38 -5", worry: "M306 186q14 -12 32 -3", happy: "M292 172q24 32 50 -3Z", tired: "M306 183h30" }[face];
  return print(520, 740, { id: o.svg }, `<g id="${id}">`,
    leg("L", 292, 470), P.legR < -40 ? "" : leg("R", 218, 470), part(n("up"), 255, 470, P.up, [
      arm("L", 318, 268),
      shape('<path fill="§" d="M174 262Q246 214 332 250L352 468Q256 512 158 470Z"/>', top),
      apron ? shape('<path fill="§" d="M214 262L318 256L352 372L356 500Q262 540 162 500L166 380Z"/>', apron) + inks({ deep: '<path d="M322 262L352 372L356 500Q330 514 304 520L300 380Z" fill="@34"/><path d="M222 412h84v52h-84Z" fill="none" stroke="currentColor" stroke-width="5"/>' }) : inks({ deep: '<path d="M318 246L352 468Q330 482 300 488Z" fill="@34"/>' }),
      part(n("head"), 278, 216, P.head, [
        shape('<path fill="§" d="M246 170L248 256Q284 282 316 250L312 170Z"/>', sk), inks({ deep: '<path d="M262 212Q296 222 314 206V244Q292 248 262 212Z" fill="@60"/>' }),
        shape('<path fill="§" d="M224 122C222 58 346 52 350 122L372 156Q372 164 350 164C352 200 326 218 290 214C248 210 224 178 224 122Z"/>', sk),
        HAIR[hair] ? shape(`<path fill="§" d="${HAIR[hair]}"/>`, hairMix) : "", shape('<path fill="§" d="M238 132a17 19 0 1 0 28 14Q262 128 238 132Z"/>', sk),
        look, `<path data-ink="knock" d="${mouth}" fill="${face === "happy" ? BARE : "none"}" stroke="${BARE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
      ].join("")),
    ].join("")), P.legR < -40 ? leg("R", 218, 470) : "", part(n("up2"), 255, 470, P.up, arm("R", 192, 270)), "</g>");
};
const flip = (w, html) => `<div style="width:${w}px;transform:scaleX(-1);transform-origin:50% 50%">${html}</div>`;
/* two joints that reach a point of the 520 x 740 drawing: ik(192, 270, x, y) gives [arm, fore] in degrees. For cranks and pulling. lean: the rot of the waist */
const ik = (sx, sy, tx, ty, lean = 0, a = 114, b = 124, bend = 1) => {
  const q = (lean * Math.PI) / 180, hx = 255, hy = 470, s = [hx + (sx - hx) * Math.cos(q) - (sy - hy) * Math.sin(q), hy + (sx - hx) * Math.sin(q) + (sy - hy) * Math.cos(q)];
  const dx = tx - s[0], dy = ty - s[1], d = Math.min(a + b - 1, Math.hypot(dx, dy)), to = Math.atan2(-dx, dy), A = Math.acos((a * a + d * d - b * b) / (2 * a * d)), B = Math.acos((a * a + b * b - d * d) / (2 * a * b));
  return [((to + bend * A) * 180) / Math.PI - lean, (-bend * (Math.PI - B) * 180) / Math.PI];
};

/* somebody turns a wheel. at: the middle of the wheel in the 520 x 740 drawing of the person. speed: turns a second, must be the same as spin() */
const cranks = (s, id, at, o = {}) => { const { speed = 0.5, r = 56, lean = 14, from = 0, to = "end" } = o, el = (k) => s.root.querySelector(`#${id}-${k}`), turn = (k, a) => (el(k).style.transform = `rotate(${a.toFixed(2)}deg)`); return s.tick((t) => { const w = Math.max(0, t) * speed * Math.PI * 2, up = lean + Math.sin(w + 0.6) * 5, x = at[0] + Math.cos(w) * r, y = at[1] + Math.sin(w) * r, a = ik(192, 270, x, y, up), b = ik(318, 268, x + 4, y + 4, up); turn("up", up); turn("up2", up); turn("armR", a[0]); turn("foreR", a[1]); turn("armL", b[0]); turn("foreL", b[1]); }, { at: from, to }); };

/* a big hand for close-ups, 700 x 460, the arm comes in from the right. grip 0 is open, 1 is closed. #id-thumb and #id-fingers turn. */
const hand = (o = {}) => { const { id = "hand", skin = 3, sleeve = "light" } = o, sk = "skin" + skin; return print(700, 460, {}, `<g id="${id}">`,
  part(id + "-thumb", 330, 300, 0, shape('<path fill="§" d="M392 252Q300 262 214 316Q150 350 128 330Q104 300 150 268Q240 200 372 176Z" transform="translate(0 74)"/>', sk)),
  shape('<path fill="§" d="M330 120Q420 80 520 120L760 60V420L520 372Q400 410 340 340Q300 220 330 120Z"/>', sk),
  part(id + "-fingers", 380, 150, 0, [0, 1, 2, 3].map((i) => shape(`<path fill="§" d="M${396 + i * 10} ${96 + i * 46}Q${250 + i * 16} ${70 + i * 50} ${120 + i * 22} ${118 + i * 52}Q${84 + i * 22} ${142 + i * 52} ${116 + i * 22} ${166 + i * 50}Q${240 + i * 16} ${148 + i * 48} ${392 + i * 8} ${168 + i * 44}Z"/>`, sk)).join("") + `<g data-ink="knock" fill="${BARE}">${[0, 1, 2, 3].map((i) => `<path d="M${118 + i * 22} ${124 + i * 52}q-26 16 -8 34q24 -2 32 -22q-4 -16 -24 -12Z"/>`).join("")}</g>`),
  shape('<path fill="§" d="M560 84L760 24V460L560 398Q536 240 560 84Z"/>', sleeve), inks({ deep: '<path d="M566 330L760 380V460L560 398Z" fill="@40"/><path d="M596 74Q574 240 596 408" fill="none" stroke="currentColor" stroke-width="7"/>' }), "</g>"); };

/* ---------- Tack, the narrator ----------
   A bird pressed from one drop of ink. 300 x 340, feet at (150, 330). tack({ id: "tack" })
   #tack is the whole bird, #tack-body hops, #tack-beak opens (talk), #tack-wing turns on its shoulder, #tack-eye.
   When it is upset its inks slide apart: rattle(s, "#tack", "jam"). When all is well they line up again: that is its face. */
const tack = (o = {}) => { const { id = "tack", mix = "hot", wing = "deep", beak = "light" } = o; return print(300, 340, {}, `<g id="${id}">`,
  inks({ deep: '<path d="M128 262L118 326M118 328l-30 2M118 328l24 6M172 262L182 326M182 328l-22 4M182 328l34 4" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' }),
  part(id + "-body", 150, 280, 0, [
    shape('<path fill="§" d="M34 214L-14 252L-6 206L-28 182L40 172Z"/>', wing),
    part(id + "-beak", 214, 122, 0, shape('<path fill="§" d="M200 116Q250 128 276 146Q240 158 202 146Z"/>', "warm")),
    shape('<path fill="§" d="M122 40L104 2L138 26L150 -10L166 26L192 6L184 44Z"/>', wing),
    shape('<path fill="§" d="M150 32C206 32 236 74 234 118C262 190 236 282 150 284C62 284 16 214 38 160C52 124 80 122 84 92C90 52 116 32 150 32Z"/>', mix),
    inks({ deep: '<path d="M234 118C262 190 236 282 150 284C120 284 96 276 78 264C160 262 214 212 206 120Z" fill="@32"/>' }),
    shape('<path fill="§" d="M206 98Q262 92 302 124Q258 136 208 128Z"/>', beak),
    part(id + "-wing", 92, 168, 0, shape('<path fill="§" d="M74 150Q140 138 168 186Q160 236 92 246Q38 252 -4 226Q50 212 74 150Z"/>', wing)),
    `<g id="${id}-eye"><circle data-ink="knock" cx="178" cy="92" r="19" fill="${BARE}"/><circle data-ink="deep" cx="183" cy="92" r="9.5" fill="${INK.dark}"/></g>`,
  ].join("")), "</g>"); };
/* the narrator is on: breath, voice, beak */
const speaks = (s, q = "#tack") => { s.sway(q + "-body", { rot: 1.4, period: 4.6 }); s.talk(q + "-body", { y: -7, scaleY: 0.03, rot: -1.5 }); s.talk(q + "-beak", { y: 2, scaleY: 0, rot: 26 }); return s; };
/* the inks of a thing jump apart and find each other again. keep: how long they stay apart */
const rattle = (s, q, at, o = {}) => { const { by = 13, keep = 0.8 } = o, t = s.time(at); for (const [k, x, y] of [["light", -1, 0.6], ["deep", 1, -0.5]]) { const l = s.root.querySelectorAll(`${q} [data-ink="${k}"]`); if (!l.length) continue; s.tween(l, { x: by * x, y: by * y }, { at: t, for: 0.09, ease: "out" }); s.tween(l, { x: by * x * 0.6, y: by * y * 1.2 }, { at: t + 0.17, for: 0.09 }); s.tween(l, { x: 0, y: 0 }, { at: t + keep, for: 0.5, ease: "settle" }); } return s; };

/* ---------- the shop ---------- */
/* the press, 1180 x 760, stands on y = 750. #id-drum turns around its own middle (560, 410). Sheets leave at (1010, 473). The axle for a wheel ends at (150, 520). */
const press = (o = {}) => { const { id = "press" } = o; return print(1180, 760, {},
  shape('<path fill="§" d="M236 660H424V750H196ZM780 660H960L1000 750H790Z"/>', "dark"),
  [0, 1, 2, 3, 4].map((i) => shape(`<path fill="§" d="M${262 + i * 34} ${84 - i * 13}l${26} -4l14 160h-30Z"/>`, i % 2 ? "paleDeep" : "paper")).join(""), shape('<path fill="§" d="M226 128L470 84L486 226L246 250Z"/>', "warm"), inks({ deep: '<path fill="@40" d="M420 93L470 84L486 226L436 232Z"/>' }),
  shape('<path fill="§" d="M236 220L840 118L968 262L1006 690H206Z"/>', "dark"),
  shape('<path fill="§" d="M840 118L968 262L1006 690H884L852 300Z"/>', "deep"), inks({ hot: '<path fill="@44" d="M840 118L968 262L1006 690H884L852 300Z"/>' }),
  shape('<circle cx="560" cy="410" r="246" fill="§"/>', "deep"),
  part(id + "-drum", 560, 410, 0, [shape('<circle cx="560" cy="410" r="218" fill="§"/>', "hot"), inks({ light: '<path d="M560 410L560 192A218 218 0 0 1 749 301ZM560 410L749 519A218 218 0 0 1 560 628ZM560 410L371 519A218 218 0 0 1 371 301Z"/>' }), shape('<circle cx="560" cy="410" r="78" fill="§"/>', "paper"), shape('<path fill="§" d="M560 356a54 54 0 1 1 -1 0ZM548 300h24v44h-24ZM470 446l20 -12l22 38l-20 12ZM628 484l-20 -12l22 -38l20 12Z"/>', "deep")].join("")),
  inks({ deep: '<path fill="@34" d="M714 256A218 218 0 0 1 560 628A218 218 0 0 1 452 599A236 236 0 0 0 714 256Z"/>' }),
  shape('<circle cx="838" cy="250" r="74" fill="§"/>', "light"), shape('<circle cx="838" cy="250" r="30" fill="§"/>', "dark"),
  shape('<path fill="§" d="M806 430H1010V452H806ZM806 494H1010V516H806Z"/>', "deep"), shape('<circle cx="826" cy="472" r="52" fill="§"/>', "warm"), shape('<circle cx="826" cy="472" r="18" fill="§"/>', "paper"),
  shape('<path fill="§" d="M300 640H470V676H300Z"/>', "light"),
  shape('<path fill="§" d="M178 504H320V536H178Z"/>', "dark")); };
/* the hand wheel, 260 x 260. #id-turn turns around the middle, the handle is 56 px from it. Put it after the person, so the knob covers the hand. Its place on the press: 20, 390 */
const wheel = (o = {}) => { const { id = "wheel" } = o; return print(260, 260, {}, part(id + "-turn", 130, 130, 0, [shape('<path fill="none" stroke="§" stroke-width="28" d="M130 24a106 106 0 1 1 -1 0Z"/>', "warm"), shape('<path fill="none" stroke="§" stroke-width="22" d="M130 30V230M30 130H230"/>', "warm"), shape('<circle cx="130" cy="130" r="26" fill="§"/>', "dark"), shape('<circle cx="186" cy="130" r="25" fill="§"/>', "light")].join(""))); };
/* turning things: spin(s, "#press-drum", { at, to, speed }) in turns a second. It starts and stops with weight. */
const spin = (s, q, o = {}) => { const { at = 0, to = "end", speed = 0.5, ease = 0.5 } = o, a = s.time(at), z = s.time(to), full = 360 * speed; s.tween(q, { rot: [0, (full * ease) / 2] }, { at: a, for: ease, ease: (p) => p * p }); s.tween(q, { rot: (full * ease) / 2 + full * (z - a - 2 * ease) }, { at: a + ease, for: Math.max(0.01, z - a - 2 * ease), ease: "linear" }); s.tween(q, { rot: full * (z - a - ease) }, { at: z - ease, for: ease, ease: (p) => 1 - (1 - p) ** 2 }); return s; };

/* a printed sheet seen from above. art: shapes in a w x h drawing. mix: the color of the stock. n: its number, stamped in the corner. */
const sheet = (w, h, art, o = {}) => { const { mix = "paper", n, seed = 3, shade = true } = o, out = Kit.outline(w, h, { seed, amp: 2.4, step: 160 }); return print(w, h, { id: o.id },
  shade ? `<g transform="translate(16 20)" data-ink="deep" style="mix-blend-mode:multiply"><path d="${out}" fill="${overprint(INK.deep, INK.deep)}" fill-opacity=".42"/></g>` : "",
  `<path data-ink="knock" d="${out}" fill="${BARE}"/>`, mix === "paper" ? "" : shape(`<path fill="§" d="M22 22H${w - 22}V${h - 22}H22Z"/>`, mix), art, n ? word(n, w - 34, h - 40, { size: 92, mix: "deep", align: "end" }) : "",
  `<path d="${out}" fill="none" stroke="${INK.deep}" stroke-width="1.6" stroke-opacity=".5"/>`); };
/* chunky printed words inside a drawing. mix as for shapes. align: start, middle, end. fit: squeeze to this width */
const word = (t, x, y, o = {}) => { const { size = 160, mix = "deep", align = "start", fit, over } = o; return shape(`<text x="${x}" y="${y}" font-family="Bowlby One" font-size="${size}" text-anchor="${align}" ${fit ? `textLength="${fit}" lengthAdjust="spacingAndGlyphs"` : ""} fill="§">${t}</text>`, mix, { over }); };

/* a pile of sheets seen from the side, one print for each. pile(11, 420, { id }) : .id-s are the sheets from the bottom up, 17 px each. Height: n * 17 + 90 */
const pile = (n, w, o = {}) => { const { id = "pile", seed = 5, colors = ["hot", "light", "deep", "warm", "paper"] } = o, r = rng(seed), H = n * 17 + 90; return print(w, H, {}, Array.from({ length: n }, (_, i) => { const y = H - 80 - i * 17, j = (r() - 0.5) * 26, k = (r() - 0.5) * 9, top = `M${20 + j} ${y + k}L${w * 0.27 + j} ${y - 62}L${w - 12 + j} ${y - 54 - k}L${w * 0.74 + j} ${y + 16}Z`, c = colors[i % colors.length]; return `<g class="${id}-s"><path data-ink="deep" transform="translate(5 10)" d="${top}" fill="${INK.dark}" fill-opacity=".9"/>${shape(`<path fill="§" d="${top}"/>`, "paper")}${c === "paper" ? "" : shape(`<path fill="§" d="M${w * 0.16 + j} ${y - 6 + k}L${w * 0.31 + j} ${y - 50}L${w * 0.84 + j} ${y - 44 - k}L${w * 0.7 + j} ${y + 4}Z"/>`, c)}</g>`; }).join("")); };
/* paper that was crushed: facets in four tones, light from the top left. A strip w x h with ragged sides, or a ball: crumple(220, 200, { ball: true }) */
const crumple = (w, h, o = {}) => { const { cols = Math.max(4, Math.round(w / 130)), rows = Math.max(3, Math.round(h / 75)), seed = 7, ball } = o, r = rng(seed), P = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => { let u = i / cols, v = j / rows; const a = (r() - 0.5) * 0.8 / cols, b = (r() - 0.5) * 0.85 / rows; if (ball) { const x = u * 2 - 1, y = v * 2 - 1, k = Math.max(Math.abs(x), Math.abs(y)) / (Math.hypot(x, y) || 1); u = 0.5 + x * k * 0.5 * (0.9 + r() * 0.16); v = 0.5 + y * k * 0.5 * (0.9 + r() * 0.16); } return [(u + a) * w, (v + b) * h, r()]; }));
  const tones = [[], [], [], []], tri = (a, b, c) => { const g = ((b[2] - a[2]) * 1.2 + (c[2] - a[2]) * 0.9) + r() * 0.35; tones[g > 0.5 ? 3 : g > 0.05 ? 2 : g > -0.42 ? 1 : 0].push(`M${[a, b, c].map((p) => `${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join("L")}Z`); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const [a, b, c, d] = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]; if ((i + j) % 2) { tri(a, b, c); tri(a, c, d); } else { tri(b, c, d); tri(b, d, a); } }
  const all = tones.flat().join(""), t = (i, pc) => `<path fill="@${pc}/8" d="${tones[i].join("")}"/>`; return inks({ knock: `<path d="${all}" stroke="currentColor" stroke-width="3"/>`, deep: t(1, 14) + t(2, 34) + t(3, 62) + `<path d="${tones[2].join("") + tones[3].join("")}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>` }); };
/* one sheet in the air, 340 x 190, bent by the wind */
const flying = (mix = "hot", o = {}) => print(340, 190, { id: o.id }, shape('<path fill="§" d="M4 62Q92 -10 184 38T336 22L318 142Q236 176 150 130T-8 160Z"/>', "paper"), inks({ deep: '<path fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" d="M4 62Q92 -10 184 38T336 22L318 142Q236 176 150 130T-8 160Z"/>' }), shape('<path fill="§" d="M48 66Q100 28 178 62T292 60L282 124Q226 142 158 106T40 128Z"/>', mix), inks({ deep: '<path fill="@30" d="M184 38Q262 72 336 22L318 142Q236 176 150 130Z"/>' }));
/* a tin of ink, 200 x 230 */
const tin = (mix = "hot", o = {}) => print(200, 230, { id: o.id }, shape('<path fill="§" d="M8 40H192V206Q100 246 8 206Z"/>', "deep"), shape('<path fill="§" d="M8 84Q100 116 192 84V176Q100 210 8 176Z"/>', "paper"), shape('<path fill="§" d="M100 110q30 34 0 60q-30 -26 0 -60Z"/>', mix), shape('<ellipse cx="100" cy="40" rx="94" ry="27" fill="§"/>', "dark"), shape('<path fill="§" d="M18 38Q100 6 182 38Q170 62 150 58Q146 96 134 58Q60 66 18 38Z"/>', mix), inks({ deep: '<path fill="@36" d="M146 44H192V206Q172 218 146 222Z"/>' }));
/* a mark that shakes, for squeaks, knocks and stops: rays({ n, r1, r2, from, to }) in degrees, around 0,0 */
const rays = (x, y, o = {}) => { const { n = 5, r1 = 60, r2 = 130, from = -60, to = 60, w = 14, mix = "deep", id } = o; return `<g transform="translate(${x} ${y})"><g ${id ? `id="${id}"` : ""} style="transform-box:view-box;transform-origin:0 0">${shape(Array.from({ length: n }, (_, i) => { const a = ((from + ((to - from) * i) / Math.max(1, n - 1)) * Math.PI) / 180, k = i % 2 ? 0.8 : 1; return `<path d="M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}L${(Math.cos(a) * r2 * k).toFixed(1)} ${(Math.sin(a) * r2 * k).toFixed(1)}" stroke="§" stroke-width="${w}" fill="none"/>`; }).join(""), mix)}</g></g>`; };

/* a print that hangs from the drying line, w x h, pegged at the top. Give it s.sway("#id", { rot: 2 }) */
const hung = (w, h, mix, art = "", o = {}) => print(w, h, {}, part(o.id, w / 2, 0, o.rot || 0, shape(`<path fill="§" d="M0 6Q${w / 2} 20 ${w} 0L${w - 6} ${h}Q${w * 0.6} ${h - 16} 8 ${h + 8}Z"/>`, "paper") + shape(`<path fill="§" d="M16 26Q${w / 2} 36 ${w - 16} 20L${w - 22} ${h - 20}Q${w * 0.6} ${h - 32} 22 ${h - 10}Z"/>`, mix) + art + shape(`<path fill="§" d="M${w * 0.2} -20h15v44h-15ZM${w * 0.76} -22h15v44h-15Z"/>`, "warm")));

/* ---------- things that stand for software things. Each is a group for print() or for a sheet. x, y: where its top left goes, k: size ---------- */
const put = (x, y, k, art, o = {}) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${o.rot || 0})">${art}</g>`;
const props = {
  /* 420 x 640. #id-leaf swings: tween scaleX 1 (shut) to 0.4 (open) */
  door: (id = "door", leaf = "hot", hole = "dark") => shape('<path fill="§" d="M0 0H420V640H360V60H60V640H0Z"/>', "deep") + shape('<path fill="§" d="M60 60H360V640H60Z"/>', hole) + `<g id="${id}-leaf" style="transform-box:view-box;transform-origin:62px 350px">${shape('<path fill="§" d="M62 60H360V640H62Z"/>', leaf)}${shape('<path fill="§" d="M104 108H316V290H104ZM104 342H316V590H104Z"/>', "paper")}${inks({ deep: '<path d="M104 108H316V290H104ZM104 342H316V590H104Z" fill="@30"/>' })}${shape('<circle cx="334" cy="332" r="17" fill="§"/>', "light")}</g>`,
  /* 620 x 420, the mouth of the tap is at (520, 330). #id-top turns */
  tap: (id = "tap", mix = "deep") => shape('<path fill="§" d="M-60 120H70V260H-60Z"/>', "dark") + shape('<path fill="§" d="M60 136H380Q580 136 580 330H460Q460 250 380 250H60Z"/>', mix) + inks({ hot: '<path fill="@55" d="M60 206H390Q520 206 520 330H460Q460 250 380 250H60Z"/>' }) + shape('<path fill="§" d="M446 318H594V356H446Z"/>', "dark") + shape('<path fill="§" d="M226 64H290V146H226Z"/>', "dark") + part(id + "-top", 258, 50, 0, shape('<path fill="§" d="M110 22Q258 -8 406 22V78Q258 104 110 78Z"/>', "hot")),
  /* 90 x 130, hangs from its tip */
  drop: (mix = "deep") => shape('<path fill="§" d="M45 0Q96 70 84 98Q70 130 45 130Q20 130 6 98Q-6 70 45 0Z"/>', mix) + `<path data-ink="knock" d="M26 84q2 20 18 24" stroke="${BARE}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  /* 460 x 520. #id rocks on its long leg: tween rot 0 to 7 */
  stool: (id = "stool", seat = "light", leg = "dark") => part(id, 366, 516, 0, shape('<path fill="§" d="M96 90L150 98L84 484L34 476ZM312 98L366 90L428 516L374 520ZM206 98H258V430H206Z"/>', leg) + shape('<path fill="§" d="M80 300H392V336H74Z"/>', leg) + shape('<path fill="§" d="M10 40Q230 -24 452 40V92Q230 140 10 92Z"/>', seat) + inks({ deep: '<path fill="@32" d="M10 66Q230 112 452 66V92Q230 140 10 92Z"/>' })),
  /* 520 x 220. Turn it with rot */
  key: (mix = "light") => shape('<path fill="§" fill-rule="evenodd" d="M110 0A110 110 0 1 1 109 0ZM110 58A52 52 0 1 0 111 58ZM206 84H512V136H484V204H436V136H400V184H352V136H206Z"/>', mix),
  /* 300 x 300 clock. #id-hand turns */
  clock: (id = "clock", mix = "paper") => shape('<circle cx="150" cy="150" r="150" fill="§"/>', "dark") + shape('<circle cx="150" cy="150" r="122" fill="§"/>', mix) + shape('<path fill="§" d="M142 44h16v34h-16ZM142 222h16v34h-16ZM44 142h34v16h-34ZM222 142h34v16h-34Z"/>', "deep") + part(id + "-hand", 150, 150, 0, shape('<path fill="§" d="M140 170L145 58H155L160 170Z"/>', "hot")) + shape('<circle cx="150" cy="150" r="14" fill="§"/>', "dark"),
  /* 420 x 280 letter. #id-flap opens: scaleY 1 to -1 */
  letter: (id = "letter", mix = "paper") => shape('<path fill="§" d="M0 0H420V280H0Z"/>', mix) + inks({ deep: '<path d="M0 280L170 130M420 280L250 130" stroke="currentColor" stroke-width="7" fill="none"/>' }) + `<g id="${id}-flap" style="transform-box:view-box;transform-origin:210px 0px">${shape('<path fill="§" d="M0 0H420L210 176Z"/>', "hot")}</g>`,
  /* 330 x 250 padlock, #id-bow lifts: y -40 */
  lock: (id = "lock", mix = "warm") => `<g id="${id}-bow">${shape('<path fill="none" stroke="§" stroke-width="40" d="M85 130V60a80 80 0 0 1 160 0V130"/>', "deep")}</g>` + shape('<path fill="§" d="M0 110H330V350H0Z"/>', mix) + shape('<path fill="§" d="M165 180a32 32 0 0 1 18 58l14 60h-64l14 -60a32 32 0 0 1 18 -58Z"/>', "dark"),
};

/* ---------- what happens on every frame ---------- */
/* halftone screens belong to the paper: however a thing moves or turns, its dots stay where they are on the sheet */
const lockDots = (root) => {
  const list = (root._dots ||= [...root.querySelectorAll("pattern.dt")].map((p) => ({ p, g: p.parentNode, last: "" }))), ref = root.querySelector(".dotref"); if (!ref) return;
  const R = ref.getScreenCTM(); if (!R) return; const inv = R.inverse();
  const todo = list.map((d) => { const m = d.g.getScreenCTM(); if (!m || !(m.a * m.d - m.b * m.c)) return null; const q = inv.multiply(m).inverse(), a = (d.p.dataset.a * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [d, `matrix(${[q.a * c + q.c * s, q.b * c + q.d * s, q.c * c - q.a * s, q.d * c - q.b * s, q.e, q.f].map((v) => v.toFixed(3)).join(" ")})`]; });
  for (const x of todo) if (x && x[0].last !== x[1]) { x[0].p.setAttribute("patternTransform", x[1]); x[0].last = x[1]; }
};
/* "pass": ink after ink is replaced along the line of the roller. from, to: when each ink runs, as parts of the transition */
const PASS = { light: [0.02, 0.36], hot: [0.32, 0.67], deep: [0.62, 0.98] };
const passInks = (root, u, arriving) => {
  for (const el of root.querySelectorAll("[data-ink]")) {
    const k = el.dataset.ink, [a, z] = PASS[k] || PASS.deep, edge = -140 + 2200 * Math.max(0, Math.min(1, (u - a) / (z - a))), b = Film.box(el), p = Math.max(0, Math.min(1, (edge - b.x) / (b.w || 1))) * 100;
    el.style.clipPath = arriving ? (p >= 100 ? "" : `inset(-9% ${(100 - p).toFixed(1)}% -9% -9%)`) : `inset(-9% -9% -9% ${p.toFixed(1)}%)`;
  }
  root._pass = true;
};
const unpass = (root) => { if (!root._pass) return; for (const el of root.querySelectorAll("[data-ink]")) el.style.clipPath = ""; root._pass = false; };

/* gives anything that lies outside a scene (the html of a transition) the same uneven ink */
const grained = (w, h, html) => `<div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden">${html}<div class="skin" style="width:${w}px;height:${h}px;background-image:${(SKIN ||= inkSkin())}"></div></div>`;
/* a long rubber roller standing across the picture, for wipes */
const longRoller = (w, mix) => print(w, 1240, {}, shape(`<path fill="§" d="M${w / 2 - 16} 0h32v1240h-32Z"/>`, "dark"), shape(`<path fill="§" d="M0 40H${w}V1200H0Z"/>`, mix), inks({ deep: `<path fill="@34/14" d="M${w * 0.62} 40H${w}V1200H${w * 0.62}Z"/>` }), `<path data-ink="knock" d="M${w * 0.16} 70V1170" stroke="${BARE}" stroke-width="${w * 0.07}" stroke-linecap="round"/>`);
/* a hand roller (brayer) seen from above, 420 x 560. The drum is at the top. */
const brayer = (mix = "warm") => print(420, 560, {}, shape('<path fill="none" stroke="§" stroke-width="24" d="M392 70H408V250H210V330"/>', "deep"), shape('<path fill="§" d="M176 316H244L252 540Q210 566 168 540Z"/>', "hot"), shape('<path fill="§" d="M6 0H392V140H6Z"/>', mix), inks({ deep: '<path fill="@44" d="M6 92H392V140H6Z"/>' }), `<path data-ink="knock" d="M34 28H350" stroke="${BARE}" stroke-width="11" stroke-linecap="round"/>`);

/* the hard shadow of a whole sheet that is in the air */
const HARD = (x, y) => `${x}px ${y}px 0px 0px rgba(${hex3(INK.deep).join(", ")}, 0.55)`;
world({
  air: "air-machine", name: "Two-ink print shop",
  googleFonts: ["Bowlby One", "Familjen Grotesk:wght@700"],
  fonts: ["400 80px 'Bowlby One'", "700 46px 'Familjen Grotesk'"],
  step: 12,
  css: `
    #stage { background:${INK.paper}; color:${INK.dark}; font-family:'Bowlby One',sans-serif }
    #stage .shot { background:${INK.paper}; isolation:isolate } /* isolate, or the skin and margin of the old sheet lie on the new one */
    #stage .skin { position:absolute; left:0; top:0; width:1920px; height:1080px; z-index:5 }
    #stage .dt path { visibility:visible } /* a hidden scene must not switch off the dots of its frozen copies */
    #stage .tx { font-family:'Bowlby One',sans-serif; line-height:.95 }
    #cap p { position:absolute; left:210px; width:1400px; top:952px; height:100px; display:flex; align-items:center; font:700 47px/1.08 'Familjen Grotesk',sans-serif; letter-spacing:-.4px; color:${INK.deep} }
    #cap p span.said { color:${INK.dark} }
    #cap p i { font-style:normal }
  `,
  /* behind every scene that brings no ground of its own: bare paper and one big diagonal that changes from scene to scene */
  ground: (s) => layer(0.3, scenery(field([[[-200, 700], [2120, 330], [2120, 1280], [-200, 1280]], [[-200, -200], [1100, -200], [420, 1280], [-200, 1280]], [[900, -200], [2120, -200], [2120, 1280], [1500, 1280]]][s.index % 3], ["light", "paleHot", "paleDeep"][s.index % 3]))),
  caption: (words) => `<p><i>${words}</i></p>`, captionLetters: 62, captionWords: true,
  enter: "land", leave: "whisk", transition: "sheet",
  moves: {
    /* a sheet falls flat on the pile */
    land: (s, el, t, o) => { const d = o.for ?? 0.46, r = s.actor(el).base.rot; s.tween(el, { y: [-(o.dist ?? 1100), 0], scale: [1.18, 1], rot: [r + (o.turn ?? 9), r] }, { at: t, for: d, ease: "fall" }); s.tween(el, { y: 0 }, { at: t + d, for: 0.1 }); return { contact: t + d }; },
    /* pushed out of a slot by rollers: two shoves, then it lies still. from: left or right */
    feed: (s, el, t, o) => { const d = o.for ?? 0.8, k = o.from === "right" ? 1 : -1, D = o.dist ?? 1300; s.tween(el, { x: [k * D, k * D * 0.42] }, { at: t, for: d * 0.45, ease: "inOut" }); s.tween(el, { x: 0 }, { at: t + d * 0.52, for: d * 0.48, ease: "out" }); return { contact: t + 0.05 }; },
    /* printed in front of our eyes: light, then hot, then deep. each: seconds between the inks */
    inkup: (s, el, t, o) => { const each = o.each ?? 0.22; ["knock", ...PLATES].forEach((k, i) => { const l = [...el.querySelectorAll(`[data-ink="${k}"]`)]; if (!l.length) return; const at = t + Math.max(0, i - 1) * each; s.tween(l, { opacity: [0, 1] }, { at, for: 0.01 }); if (i) s.tween(l, { x: [i % 2 ? 22 : -22, 0] }, { at, for: 0.2, ease: "out" }); }); return { contact: t }; },
    /* type and stamps: pressed into the paper, a little too deep, then it gives back */
    press: (s, el, t, o) => { const d = o.for ?? 0.15; s.tween(el, { scale: [o.scale ?? 1.35, 0.97] }, { at: t, for: d, ease: "in" }); s.tween(el, { scale: 1 }, { at: t + d + 0.08, for: 0.2, ease: "out" }); return { contact: t + d }; },
    /* small ones arrive in hops. from: left or right, hops, high */
    hop: (s, el, t, o) => { const n = o.hops ?? 3, d = o.for ?? n * 0.3, k = o.from === "right" ? 1 : -1; s.tween(el, { x: [k * (o.dist ?? 520), 0] }, { at: t, for: d, ease: "linear" }); s.tween(el, { y: [-(o.high ?? 90), 0] }, { at: t, for: d, ease: (p) => 1 - Math.abs(Math.sin(Math.PI * n * p)) * (1 - p * 0.35) }); s.tween(el, { scaleY: [0.9, 1] }, { at: t + d, for: 0.22, ease: "out" }); return { contact: t + d / n }; },
    /* people walk in with weight in every step. from: left or right, steps */
    walk: (s, el, t, o) => { const n = o.steps ?? 4, d = o.for ?? n * 0.36, k = o.from === "right" ? 1 : -1; s.tween(el, { x: [k * (o.dist ?? 760), 0] }, { at: t, for: d, ease: "linear" }); s.tween(el, { y: [-16, 0], rot: [k * -1.6, 0] }, { at: t, for: d, ease: (p) => 1 - Math.abs(Math.sin(Math.PI * n * p)) }); return { contact: t + d / n }; },
    /* out: pulled away flat to the side. to: left or right */
    whisk: (s, el, t, o) => { const d = o.for ?? 0.42, k = o.to === "left" ? -1 : 1; s.tween(el, { x: k * 2100, y: -120, rot: k * 11 }, { at: t, for: d, ease: "in" }); return { contact: t, end: t + d }; },
    /* out: a corner is lifted and the sheet goes up and away */
    peel: (s, el, t, o) => { const d = o.for ?? 0.7; s.tween(el, { rot: -4, skewX: 7, y: -46 }, { at: t, for: d * 0.4, ease: "out" }); s.tween(el, { y: -1500, x: 260, rot: -19 }, { at: t + d * 0.4, for: d * 0.6, ease: "in" }); return { contact: t, end: t + d }; },
    /* out: folded together by the rollers, then gone */
    crush: (s, el, t, o) => { const d = o.for ?? 0.5; s.tween(el, { scaleY: 0.5, skewX: 9 }, { at: t, for: d * 0.4, ease: "out" }); s.tween(el, { scaleY: 0.08, skewX: -12, y: 60 }, { at: t + d * 0.5, for: d * 0.5, ease: "in" }); return { contact: t, end: t + d }; },
  },
  transitions: {
    /* the next one. The work goes on: a new sheet falls on the pile */
    sheet: { time: 0.9, sound: [{ id: "sheet-pull", at: 0.02, db: -5 }, { id: "sheet-land1", at: 0.52 }], run(x) {
      x.tween(x.next, { y: [-1240, 0], x: [300, 0], rot: [-8, 0], scale: [1.12, 1] }, { for: 0.52, ease: (p) => p ** 1.7 }); x.tween(x.next, { boxShadow: [HARD(-70, 110), HARD(0, 0)] }, { for: 0.52, ease: (p) => p ** 1.7 });
      x.tween(x.prev, { y: 9, rot: 0.3 }, { at: 0.52, for: 0.05 }); x.tween(x.next, { y: 7 }, { at: 0.52, for: 0.05 }); x.tween(x.next, { y: 0 }, { at: 0.58, for: 0.2, ease: "out" }); } },
    /* ink by ink: light changes first, then hot, then deep. Time passes in the same place, or a memory. Also good as the very first picture */
    pass: { time: 1.8, first: true, sound: [{ id: "roll1", at: 0.03, db: -4 }, { id: "roll2", at: 0.58, db: -3 }, { id: "roll3", at: 1.12, db: -2 }],
      html: () => PLATES.map((k) => piece(0, -80, 110, 1240, { cls: "bar-" + k }, grained(110, 1240, longRoller(110, k)))).join(""),
      run(x) { for (const k of PLATES) { const [a, z] = PASS[k]; x.enter(`.bar-${k}`, { move: "appear", at: a * x.T, sound: false }); x.tween(`.bar-${k}`, { x: [-150, 2050] }, { at: a * x.T, for: (z - a) * x.T, ease: "linear" }); x.hide(`.bar-${k}`, z * x.T); } } },
    /* one heavy drum carries the next picture across. Cause and effect: this led to that */
    drum: { time: 1.4, sound: { id: ["roll1", "roll2", "roll3"], at: 0.05 },
      html: () => piece(0, -80, 330, 1240, { id: "drum" }, `<div style="position:absolute;inset:0;overflow:hidden">${longRoller(330, "warm")}</div><div class="marks" style="position:absolute;left:0;top:40px;width:330px;height:1160px;overflow:hidden"><div id="turning" style="position:absolute;left:0;top:0">${print(990, 1160, {}, shape(range(4, (i) => `<path fill="§" d="M${i * 330 + 40} 140h90v230h-90ZM${i * 330 + 120} 620h70v330h-70Z"/>`), "light", { over: true }))}</div></div>${grained(330, 1240, "")}`),
      run(x) { const e = (p) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2), o = { for: 1.36, ease: e }; x.tween("#drum", { x: [-370, 1960] }, o); x.tween("#turning", { x: [-660, 0] }, { for: 1.36, ease: (p) => (e(p) * 3.4) % 0.999 }); x.tween(x.next, { clipPath: ["inset(0px 2125px 0px 0px)", "inset(0px -205px 0px 0px)"] }, o); } },
    /* done with this one: the sheet is pulled off the press, and what lies below was there all the time */
    pull: { time: 1.1, sound: { id: "sheet-pull", at: 0.14 }, run(x) { x.over(x.prev); x.tween(x.prev, { x: -26, rot: 0.5 }, { for: 0.22, ease: "out" }); x.tween(x.prev, { x: -2250, y: -330, rot: -13 }, { at: 0.22, for: 0.8, ease: (p) => p ** 2.2 }); x.tween(x.prev, { boxShadow: [HARD(14, 16), HARD(46, 60)] }, { for: 1 }); } },
    /* something goes wrong: the old sheet folds up in the rollers and drops out */
    jam: { time: 1.3, sound: [{ id: "crumple1", at: 0.05 }, { id: "clunk1", at: 0.5 }], copies: { n: 6, clip: (i) => `polygon(-5% ${i * 16.67}%, 105% ${i * 16.67 + 2}%, 105% ${i * 16.67 + 19}%, -5% ${i * 16.67 + 16.9}%)` },
      run(x) { for (let i = 0; i < 6; i++) { const c = x.copy(i), k = i % 2 ? 1 : -1; x.tween(c, { y: -i * 62, skewX: k * 5, rot: k * 0.7 }, { for: 0.2, ease: "out" }); x.tween(c, { y: -i * 118 + 40, skewX: -k * 9, x: k * 26, rot: k * 2.2 }, { at: 0.24, for: 0.24, ease: "inOut" }); x.tween(c, { x: k * 18, y: -i * 126 + 48 }, { at: 0.5, for: 0.06 }); x.tween(c, { y: 1500 - i * 60, rot: k * 9 + 4, skewX: k * 14 }, { at: 0.68 + (5 - i) * 0.03, for: 0.46, ease: "fall" }); } } },
    /* a clean start: a hand roller covers everything in three strokes, and the new picture is under the ink */
    roller: { time: 1.7, sound: [{ id: "roll1", at: 0 }, { id: "roll2", at: 0.3 }, { id: "roll3", at: 0.6 }],
      html: () => `<div style="position:absolute;left:-240px;top:-330px;width:2500px;height:1800px;transform:rotate(-9deg)">${[0, 1, 2].map((i) => `<div class="swath" style="position:absolute;left:0;top:${i * 560}px;width:2500px;height:600px;overflow:visible">${grained(2500, 600, print(2500, 600, {}, shape(`<path fill="§" d="${Kit.outline(2500, 580, { torn: "tb", rough: 12, seed: i + 4 })}"/>`, "warm")))}</div>`).join("")}${[0, 1, 2].map((i) => `<div class="pc brayer" style="left:0;top:${i * 560 + 88}px;width:420px;height:560px"><div style="transform:rotate(90deg);transform-origin:210px 210px">${brayer("warm")}</div></div>`).join("")}</div>`,
      run(x) { x.over(x.prev); [0, 1, 2].forEach((i) => { const d = i * 0.27, left = i % 2 === 0, el = x.all(".swath")[i], b = x.all(".brayer")[i], shut = left ? "inset(-5% 100% -5% 0%)" : "inset(-5% 0% -5% 100%)"; x.tween(el, { clipPath: [shut, "inset(-5% 0% -5% 0%)"] }, { at: d, for: 0.42, ease: "linear" }); x.tween(b, { x: left ? [-420, 2500] : [2300, -700] }, { at: d, for: 0.45, ease: "linear" }); x.tween(b, { scaleX: left ? 1 : -1 }, { for: 0 }); x.tween(el, { clipPath: left ? "inset(-5% 0% -5% 100%)" : "inset(-5% 100% -5% 0%)" }, { at: 0.99 + i * 0.13, for: 0.4, ease: "in" }); }); x.tween(x.prev, { opacity: 0 }, { at: 0.98, for: 0 }); } },
    /* the answer: a squeegee is drawn down the screen and leaves the picture behind */
    squeegee: { time: 1.2, sound: { id: "sheet-pull", at: 0.08 },
      html: () => piece(-60, -230, 2040, 210, { id: "blade" }, grained(1980, 210, print(2040, 210, {}, shape('<path fill="§" d="M20 150H2020L2010 206Q1500 188 1010 204T30 200Z"/>', "hot"), shape('<path fill="§" d="M0 104H2040V160H0Z"/>', "dark"), shape('<path fill="§" d="M0 0H2040V112H0Z"/>', "warm"), inks({ deep: '<path fill="@36" d="M0 66H2040V112H0Z"/>' })))),
      run(x) { const e = (p) => (p < 0.18 ? p * 0.35 : 0.063 + ((p - 0.18) / 0.82) ** 1.25 * 0.937), o = { for: 1.16, ease: e }; x.tween("#blade", { y: [0, 1330] }, o); x.tween(x.next, { clipPath: ["inset(0px 0px 1130px 0px)", "inset(0px 0px -200px 0px)"] }, o); } },
  },
  sounds: { land: ["sheet-land1", "sheet-land2", "sheet-land3"], feed: ["roll1", "roll2", "roll3"], inkup: ["roll1", "roll2", "roll3"], press: ["clunk1", "clunk2", "clunk3"], hop: ["sheet-land2", "sheet-land3"], walk: ["sheet-land1", "sheet-land2", "sheet-land3"], whisk: "sheet-pull", peel: "sheet-pull", crush: "crumple1" },
  every: (s) => { s.root.insertAdjacentHTML("beforeend", `<div class="skin" style="background-image:${(SKIN ||= inkSkin())}"></div>${margin()}<svg class="dotref" width="1" height="1" style="position:absolute;left:0;top:0"></svg>`); },
  frame: (t, act) => {
    const into = act.trans && t < act.t0 + act.T, prev = into && act.trans.prev;
    if (into && act.tr === Film.world.transitions.pass) { const u = (t - act.t0) / act.T; passInks(act.root, u, true); if (prev) passInks(prev, u, false); act.root.style.background = "none"; act.root.style.mixBlendMode = prev ? "multiply" : ""; act.root.style.setProperty("--bare", prev ? "#fff" : INK.paper); }
    else for (const a of Film.acts) if (a.root._pass) { unpass(a.root); a.root.style.background = a.root.style.mixBlendMode = ""; a.root.style.removeProperty("--bare"); }
    lockDots(act.root); if (prev) lockDots(prev);
    return "";
  },
});
