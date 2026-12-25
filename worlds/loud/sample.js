/* "New bread": a bakery launch in ten seconds. One word or idea for each shot, hard cuts on the voice, then a dry stop. No pictures needed: the baker is a Cast figure in three inks. */
person("cheer", { pose: "cheer", wear: "apron", hair: "bun", mood: "glad" }, { arm: [600, 882, 900] });
person("look", { pose: "stand", wear: "apron", hair: "bun", mood: "surprised" });
person("flat", { pose: "wait", wear: "apron", hair: "bun", mood: "tired" });

/* the loaf, 620 x 380, foot in the middle of the lower edge */
const loaf = (y) => { y.fillStyle = "#e08a2e"; y.beginPath(); y.moveTo(60, 366); y.bezierCurveTo(-20, 350, -10, 20, 310, 20); y.bezierCurveTo(630, 20, 640, 350, 560, 366); y.closePath(); y.fill(); y.save(); y.clip(); dots(y, 560, 400, 420, INK.black, { step: 20, max: 0.6 }); y.lineCap = "round"; for (const X of [170, 310, 450]) { y.strokeStyle = INK.paper; y.lineWidth = 40; y.beginPath(); y.moveTo(X - 44, 190); y.quadraticCurveTo(X - 26, 90, X + 44, 60); y.stroke(); } y.restore(); };

scene({
  id: "out", name: "Out today", lead: 0.1, tail: 0.5, captions: false, air: false, look: "today+0.9",
  say: ["{new}New {bread}bread!", "{out}Out {today}today!"],
  draw: poster,
  shots(s) {
    const n = s.time("new"), b = s.time("bread"), o = s.time("out"), d = s.time("today"), C = INK;
    return [
      /* NEW drops onto the poster */
      [0, (x, t) => { field(x, C.main); shake(x, t, [[n + 0.06, 34]]); const p = inE(prog(t, n - 0.14, 0.2)); cam(x, mix(2.6, 1, p) * (1 + 0.04 * prog(t, n, 0.6)), 960, 540, mix(-9, 0, p)); dots(x, 1750, 120, 620, C.cream, { step: 40, max: 0.6 }); word(x, "NEW", 34, 34, 1852, 1010, C.black, (i) => ({ sy: 1 - 0.13 * land(t, n + 0.06 + i * 0.02) }), 18); }],
      /* BREAD rises like dough, and the baker looks over it */
      [b - 0.04, (x, t) => {
        field(x, C.cream); shake(x, t, [[b + 0.05, 14]]); cam(x, 1 + 0.05 * prog(t, b, 1)); dots(x, 250, 240, 540, C.main, { step: 44, max: 0.58 });
        const up = backE(prog(t, b + 0.16, 0.28), 1.8), side = ioE(prog(t, b + 0.5, 0.22)); host(x, "look", { X: 960 + side * 130, Y: mix(3700, 2690, up), k: 1.55, rot: mix(-2, 3, side), line: 18 });
        word(x, "BREAD!", 60, 520, 1800, 520, C.main, (i) => { const p = prog(t, b - 0.06 + i * 0.03, 0.3), q = backE(p, 2.4); return { sy: Math.max(0.02, q), sx: 1 + 0.12 * Math.sin(Math.PI * p) + 0.02 * Math.sin(t * 7 + i) }; }, 12);
      }],
      /* OUT, and TODAY shoves it out of the frame */
      [o - 0.03, (x, t) => {
        field(x, C.black); shake(x, t, [[o + 0.06, 24], [d + 0.12, 34]]); cam(x, mix(1.5, 1, outE(prog(t, o - 0.03, 0.14)))); const p = 1960 * inE(prog(t, d - 0.05, 0.18));
        word(x, "OUT", p + 30, 30, Math.max(30, 1860 - p), 1020, C.pop, (i) => ({ sy: 1 - 0.1 * land(t, o + 0.06 + i * 0.02, 5, 9) }), 16);
        if (p > 0) { x.fillStyle = C.main; x.fillRect(p - 2400, -200, 2400, 1500); word(x, "TODAY", p - 1930, 30, 1860, 1020, C.cream, (i) => ({ sx: 1 - 0.09 * land(t, d + 0.13, 4, 8), bend: -70 * ring(t, d + 0.1 + i * 0.015, 3.4, 8) || 0.01 }), 16); }
      }],
      /* everything at once: the baker lands on the word with a loaf in the air */
      [d + 0.42, (x, t) => {
        const a = d + 0.42, hit = a + 0.2, p = prog(t, a, 0.2), sq = land(t, hit, 3.4, 7), hop = Math.abs(Math.sin((t - hit) * 6.6)) * prog(t, hit + 0.3, 0.2);
        field(x, C.main); shake(x, t, [[hit, 30]]); cam(x, 1.04 + 0.05 * prog(t, a, 1.6)); burst(x, 960, 430, 900 * backE(prog(t, a - 0.02, 0.24), 1.6), C.pop, { n: 16, inner: 0.7, rot: t * 0.25 }); dots(x, 960, 430, 560, C.cream, { step: 38, max: 0.5 });
        word(x, "TODAY", 26, 726, 1868, 328, C.black, (i) => ({ sy: 1 - (i === 2 ? 0.26 : 0.1) * sq, rot: [-2, 1, 0, -1, 2][i] * sq }), 12);
        scraps(x, t, hit, 960, 700, [C.cream, C.black, C.cloth, C.paper], { n: 40, power: 1900 });
        const Y = mix(-60, 740, inE(p)) + 16 * sq - 22 * hop; thing(x, 620, 380, loaf, { X: 960 + 40 * ring(t, hit, 2.4, 3), Y: Y - 476 + 40 * sq - 22 * hop, k: 0.56, rot: 14 * ring(t, hit + 0.05, 2.4, 3), line: 12 });
        host(x, "cheer", { X: 960, Y, k: 0.275, sy: 1 - 0.16 * sq, sx: 1 + 0.12 * sq, lean: 40 * ring(t, hit, 2.4, 3), arms: [90 * hop, 90 * hop], line: 11 });
      }],
    ];
  },
  play(s) { s.sound("slam1", "new", { db: -2 }); s.sound("slash1", "today-0.04", { db: -2 }); s.sound("trap-thud", "today+0.62", { db: 1 }); },
});

scene({
  id: "sorry", name: "Gone by nine", enter: "cut", lead: 0.1, tail: 1.6, captions: false, air: false, look: "four+0.6",
  say: ["It {rises}rises at {four}four.", "It's {gone}gone by {nine}nine.", "{sorry}Sorry."],
  facts: ["Bread is ready at four and sold out by nine (fictional sample story)"],
  draw: poster,
  shots(s) {
    const r = s.time("rises"), f = s.time("four"), g = s.time("gone"), n = s.time("nine"), z = s.time("sorry"), C = INK;
    return [
      [0, (x, t) => { field(x, C.black); cam(x, 1 + 0.05 * prog(t, 0, 1.4)); dots(x, 960, 1180, 1100, C.cloth, { step: 46, max: 0.6 }); word(x, "RISES", 30, 30, 1860, 1020, C.cream, (i) => { const p = prog(t, r - 0.2 + i * 0.05, 0.42); return { sy: Math.max(0.05, backE(p, 1.3)) * (0.97 + 0.03 * Math.sin(t * 6 + i)), sx: 1 + 0.1 * Math.sin(Math.PI * p) }; }, 14); }],
      /* the baker is awake at four. Almost */
      [f - 0.04, (x, t) => { field(x, C.cloth); shake(x, t, [[f + 0.05, 22]]); cam(x, 1 + 0.06 * prog(t, f, 1.2)); x.fillStyle = C.black; x.fillRect(-100, 960, 2200, 300); word(x, "4AM", 60, 60, 1120, 900, C.pop, (i) => ({ sy: 1 - 0.12 * land(t, f + 0.05 + i * 0.03) }), 14); const nod = ioE(cl((t - f - 0.3) / 0.5)); host(x, "flat", { X: 1530, Y: 965, k: 0.5, rot: 2 * nod, head: 60 * nod, lean: 50 * nod, line: 11 }); }],
      /* the letters are sold one by one */
      [g - 0.06, (x, t) => { field(x, C.main); cam(x, 1 + 0.04 * prog(t, g, 1)); word(x, "GONE", 30, 30, 1860, 1020, C.cream, (i) => { const at = g + 0.16 + [2, 0, 3, 1][i] * 0.1, q = inE(prog(t, at, 0.2)); return q >= 1 ? null : { dy: -1300 * q, sy: 1 + 0.5 * q - 0.12 * land(t, g - 0.02, 4, 9), sx: 1 - 0.3 * q }; }, 16); }],
      [n - 0.05, (x, t) => { field(x, C.pop); shake(x, t, [[n + 0.05, 26]]); const q = inE(prog(t, z - 0.34, 0.3)); word(x, "9AM", 60, 40, 1800, 1000, C.black, (i) => ({ sy: 1 - 0.12 * land(t, n + 0.05 + i * 0.03), dy: 1300 * q, rot: [-8, 4, 9][i] * q }), 18); }],
      /* and stop: flat colour, one small figure, one small word */
      [z - 0.06, (x, t) => { const u = t - z; field(x, C.cream); shade(x, 960, 846, 120); host(x, "flat", { X: 960, Y: 846, k: 0.27, head: 34 * ioE(prog(t, z + 0.75, 0.16)) - 34 * ioE(prog(t, z + 1.5, 0.2)), line: 9 }); if (u > -0.02) small(x, "Sorry.", 960, 966, 64, C.black, "center"); }],
    ];
  },
  play(s) { s.sound("slam1", "four", { db: -5 }); s.sound("rip1", "gone+0.16", { db: -4 }); s.sound("switch1", "sorry-0.06", { db: 1 }); },
});
