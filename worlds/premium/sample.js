/* "One loaf": the first look at a bakery's bread, filmed like a gadget. Hide it, show parts of it, then all lights on. No pictures needed: loaf and crust are made in code. */

/* a pat of butter, 200 x 120, standing on y = 0, x = 0 in its middle */
const butter = (x) => { const f = (c, ...p) => { x.fillStyle = c; x.beginPath(); p.forEach((q) => x.lineTo(...q)); x.closePath(); x.fill(); }, g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, "#f7d777"); g.addColorStop(1, "#c08a2c"); f(g, [-90, -78], [58, -78], [58, 0], [-90, 0]); f("#7e5418", [58, -78], [100, -108], [100, -26], [58, 0]); f("#ffefb0", [-90, -78], [-44, -108], [100, -108], [58, -78]); };

function CRUST(x, t, c) {
  /* 1. a line of light in the dark, then the land */
  if (t < c.flour - 0.1) { fill(x, BLACK); const p = outE(t, 0, c.flour - 0.1, 2); tube(x, 960, 540, 300 + 1700 * p, 2 + 3 * p, 0.55 + 0.45 * p); return { vig: 0.6, dust: 0.3 }; }
  if (t < c.dark) {
    const u = t - c.flour + 0.1, H = [c.flour, c.water, c.salt], n = t < H[1] ? 0 : t < H[2] ? 1 : 2, q = Math.max(0, t - H[n]), jolt = H.reduce((s, h, i) => s + (8 + 6 * i) * ring(t - h, 34, 9), 0), y = 150 * u + H.reduce((s, h) => s + 80 * outE(t, h, h + 0.6), 0), a = 0.62 + 0.1 * Math.sin(u * 0.7);
    overLand(x, { a, x: 180 + y * Math.sin(a), y: 60 + y * Math.cos(a), h: 226 - 14 * smooth(u, 0, 1.4), hor: 300 + jolt + 70 * (1 - outE(u, 0, 0.8)), roll: 0.08 * (1 - outE(u, 0, 1.2, 2)) - 0.02 * Math.sin(u), cut: 460 - 40 * q, sun: 1250 - 90 * Math.sin(u * 0.8) },
      (z) => word(z, ["Flour", "Water", "Salt"][n], [760, 1120, 900][n], 640 + jolt, [440, 440, 560][n] * mix(0.8, 1, spring(q, 15, 8)) * (1 + 0.05 * q), { a: clamp(q * 12), light: mix(-0.2, 1.25, lin(q, 0, 0.9)) }));
    return { flash: 0.5 * hit(u, 9) + 0.32 * hit(t - H[n], 11), black: inE(t, c.dark - 0.2, c.dark, 2), dust: 1 };
  }
  /* 2. parts of the thing: the lamp goes once around, as nineteen hours do */
  const u = t - c.dark, p = lin(t, c.dark, c.end), im = lit(LK.thing, { x: mix(-1, 1, p), y: -0.55 - 0.35 * Math.sin(Math.PI * p), z: 0.3, amb: 0.012, key: 1.25, rim: 0.35, sweep: mix(0.12, 0.98, p), wide: 0.2 });
  fill(x, BLACK); put(x, im, mix(610, 790, p), 330 + 8 * wob(t, 3), 2.05 - 0.1 * p, 960, 690, -0.1 + 0.05 * p);
  const h = 19 * smooth(t, c.dark + 0.1, c.hours + 0.25); word(x, String(Math.round(h)), 250, 330, 230, { align: "left", w: 100, a: smooth(t, c.dark, c.dark + 0.3), light: p * 1.3 }); word(x, "hours", 505, 330, 92, { align: "left", a: smooth(t, c.hours - 0.05, c.hours + 0.35) });
  return { flash: 0.12 * hit(u, 9), black: Math.max(1 - lin(u, 0, 0.25), inE(t, c.end - 0.3, c.end, 2)), dust: 1 };
}

scene({
  id: "crust", name: "Nineteen hours", lead: 0.7, tail: 0.9, look: "salt+0.5",
  say: ["{flour}Flour. {water}Water. {salt}Salt.", "And {nineteen}nineteen {hours}hours."],
  facts: ["The dough rests nineteen hours (fictional sample story)"],
  draw: () => lens("l-crust"),
  play(s) {
    const c = Object.fromEntries(["flour", "water", "salt", "nineteen", "hours"].map((k) => [k, s.time(k)])); c.dark = c.nineteen - 0.35; c.end = s.time("hours+1.35");
    film(s, "l-crust", (x, t) => CRUST(x, t, c), (t) => (t > c.flour - 0.1 && t < c.flour + 0.15 ? 3 : 1));
    s.sound("lamp-clank", "flour-0.1", { db: 1 }); s.sound("slam1", "salt", { db: -7 }); s.sound("switch2", c.dark + 0.05, { db: -4 });
  },
});

function REVEAL(x, t, c) {
  const T = LK.thing, F = 830, away = smooth(t, c.butter - 0.75, c.butter - 0.05), slow = 1 + 0.03 * lin(t, c.on, c.butter) - 0.02, k = 0.82 * slow, sx = mix(960, 860, away), at = [700, 716, k, sx, F];
  fill(x, BLACK);
  /* 3. a line of light draws it */
  if (t < c.on) { const p = smooth(t, 0.1, c.on - 0.12), P = placed(T, ...at), e = neon(x, P, 0, p, 1); if (e && p < 1) { glow(x, e[0], e[1], 190, 190, 0.8); star(x, e[0], e[1], 90, 0.9, t * 2); } return { dust: 0.5, vig: 0.6, black: 0 }; }
  /* 4. all lights on */
  const u = t - c.on, warm = smooth(t, c.warm - 0.1, c.warm + 0.7), down = away;
  tube(x, 960, 150 - 30 * outE(u, 0, 1.2), 1500, 9, 0.95 * (1 - 0.75 * down)); glow(x, 960, F - 60, 1250, 330, 0.3 * (1 - 0.7 * down));
  word(x, "bread", 960, 560, 640 * mix(1.12, 1, outE(u, 0, 0.7, 4)), { w: 100, a: 0.95 * lin(u, 0, 0.1) * (1 - smooth(t, c.warm - 0.35, c.warm - 0.05)), light: mix(-0.2, 1.3, lin(u, 0, 1.3)) });
  const im = lit(T, { x: mix(-0.9, 0.35, outE(u, 0, 2.6, 2)), y: -0.85, z: 0.5, amb: 0.05 + 0.03 * warm, key: mix(1.25, 0.8, down), rim: mix(1.1, 0.5, down), rx: 0.3 });
  onGlass(x, F, (z) => put(z, im, ...at), 0.16);
  /* warm air over it, and one pointer */
  for (let i = 0; i < 7; i++) { const q = ((t * 0.28 + i / 7) % 1), X = 640 + i * 105 + 26 * Math.sin(t * 1.3 + i * 2) + (sx - 960); glow(x, X, 440 - 260 * q, 60 + 70 * q, 150, 0.1 * warm * (1 - down) * Math.sin(Math.PI * q), M.core, 0.2 * Math.sin(t + i)); }
  const pa = 1 - smooth(t, c.butter - 0.8, c.butter - 0.5); pointer(x, [[1190, 420], [1370, 270], [1470, 270]], outE(t, c.warm - 0.1, c.warm + 0.35), pa); word(x, "warm", 1490, 296, 84, { align: "left", a: pa * smooth(t, c.warm + 0.1, c.warm + 0.4) });
  /* 5. and the dry line: a pat of butter slides in and stops */
  if (t > c.butter - 0.3) { const q = outE(t, c.butter - 0.3, c.butter + 0.12, 3), X = mix(2150, 1540, q) - 14 * ring(t - c.butter - 0.1, 14, 7); x.save(); onGlass(x, F, (z) => { z.save(); z.translate(X, F); z.rotate(-0.05 * ring(t - c.butter - 0.05, 16, 6)); butter(z); z.restore(); }, 0.25); x.restore(); star(x, X + 58, F - 78, 90, hit(t - c.butter - 0.5, 3) * lin(t, c.butter + 0.4, c.butter + 0.5), 0.3); }
  return { flash: 0.85 * hit(u, 8), dust: 0.9, bloom: 1 - 0.3 * down };
}

scene({
  id: "bread", name: "All lights on", enter: "cut", lead: 0.6, tail: 1.5, look: "bread+0.8",
  say: ["This is {bread}bread.", "It is {warm}warm.", "It goes with {butter}butter."],
  draw: () => lens("l-bread"),
  play(s) {
    const c = Object.fromEntries(["bread", "warm", "butter"].map((k) => [k, s.time(k)])); c.on = c.bread - 0.06;
    film(s, "l-bread", (x, t) => REVEAL(x, t, c), (t) => (Math.abs(t - c.butter + 0.1) < 0.2 ? 3 : 1));
    s.sound("switch1", 0.1, { db: -4 }); s.sound("lamp-clank", c.on, { db: 3 }); s.sound("slide-wood1", "butter-0.3", { db: -5 }); s.sound("glass-clink", "butter+0.45", { db: -9 });
  },
});
