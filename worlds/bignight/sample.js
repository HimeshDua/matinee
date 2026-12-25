/* "Opening night at the bakery": the robot is the host, no picture of anybody is needed. */

/* a cartoon loaf, 100 units high, feet at 0,0 */
const loaf = (x) => {
  const g = x.createLinearGradient(0, -100, 0, 0); g.addColorStop(0, "#ffcf85"); g.addColorStop(0.45, "#d98a3a"); g.addColorStop(1, "#7c3d16");
  x.fillStyle = g; x.beginPath(); x.moveTo(-82, 0); x.bezierCurveTo(-112, -8, -104, -100, 0, -100); x.bezierCurveTo(104, -100, 112, -8, 82, 0); x.closePath(); x.fill();
  x.save(); x.clip(); x.lineCap = "round"; for (const X of [-46, 0, 46]) { x.strokeStyle = "#8a4517"; x.lineWidth = 17; x.beginPath(); x.moveTo(X - 13, -47); x.quadraticCurveTo(X - 7, -78, X + 15, -88); x.stroke(); x.strokeStyle = "#ffe9bd"; x.lineWidth = 11; x.beginPath(); x.moveTo(X - 11, -46); x.quadraticCurveTo(X - 5, -75, X + 16, -85); x.stroke(); }
  x.strokeStyle = "rgba(255,214,150,.55)"; x.lineWidth = 6; x.beginPath(); x.moveTo(-88, -34); x.bezierCurveTo(-84, -76, -50, -93, -8, -95); x.stroke(); x.restore();
};

scene({
  id: "doors", name: "Doors open", lead: 0.2, tail: 0.5,
  say: ["{fresh}Fresh {news}news, {street}neighbours!", "On {monday}Monday, a bakery {opens}opens its doors.", "{room}Make room for... {name}bread!"],
  facts: ["The bakery opens on Monday (fictional sample story)"], look: "name+1.1",
  draw: () => CV("cv-doors"),
  play(s) {
    const c = cues(s, ["fresh", "news", "street", "monday", "opens", "room", "name"]), x = s.$("#cv-doors").getContext("2d"), off = c.room - 0.02, jump = c.name - 0.05, land = jump + 0.62;
    /* what plays on the wall */
    const wall = (w, t) => {
      if (t < c.monday - 0.05) {
        const a = ramp(t, c.fresh - 0.03, 0.1), b = ramp(t, c.news - 0.03, 0.1);
        if (t < c.street - 0.06) { w.globalAlpha = a; w.fillStyle = C.main; w.fillRect(0, 0, 1100, 760); if (a) Show.word(w, "Fresh", 110, 130, 880, 520, { color: C.cream, s: 1 + 0.5 * (1 - EZ.back(a)) }); w.globalAlpha = b; w.fillStyle = C.cream; w.fillRect(1100, 0, 1100, 760); if (b) Show.word(w, "news,", 1190, 200, 920, 400, { color: C.hot, s: 1 + 0.4 * (1 - b), desc: 1 }); return; }
        Show.wash(w, t, C.main, C.second, "#ffd0a8"); const u = t - c.street; return Show.letters(w, "neighbours!", 90, 170, 2020, 380, (i) => { const p = EZ.back(cl((u + 0.06 - i * 0.02) / 0.24)), d = Math.max(0, u - 0.3 - i * 0.035), h = Math.exp(-d * 3) * Math.abs(Math.sin(d * 11)); return p <= 0 ? null : { y: (1 - p) * 0.9 - h * 0.2, sy: 0.4 + 0.6 * p + h * 0.12 }; });
      }
      if (t < off) { /* two doors, and the oven light behind them */
        const o = ramp(t, c.opens - 0.03, 0.5, EZ.back), p = ramp(t, c.monday - 0.05, 0.22, EZ.out5); Show.wash(w, t, C.light, "#ffe6a8", C.second); Show.rays(w, t, "#ffffff", 0.35); if (o > 0) Show.word(w, "OPEN", 600, 190, 1000, 390, { color: C.hot, s: 0.6 + 0.4 * o });
        for (const d of [-1, 1]) { w.save(); w.translate(d < 0 ? 0 : 2200, 0); w.scale(-d * (1 - o * 0.78), 1); w.fillStyle = C.ink; w.fillRect(0, 0, 1100, 760); w.fillStyle = "#33282a"; w.fillRect(70, 60, 960, 290); w.fillRect(70, 410, 960, 290); w.fillStyle = C.light; w.beginPath(); w.arc(1010, 380, 30, 0, 7); w.fill(); w.restore(); }
        if (o <= 0) Show.word(w, "Monday,", 160 - 700 * (1 - p), 150, 1880, 460, { color: C.second, desc: 1 }); return;
      }
      if (t > c.name - 0.09) { const u = t - c.name + 0.05; Show.wash(w, t, C.hot, C.second, C.light); Show.rays(w, t);
        Show.letters(w, "BREAD!", 50, 45, 2100, 470, (i) => { const g = u - 0.02 - Math.abs(i - 2.5) * 0.035, p = EZ.back(cl(g / 0.2)), l = t - land - Math.abs(i - 2.5) * 0.03, h = l > 0 ? Math.exp(-l * 4.5) * Math.abs(Math.sin(l * 10)) * 0.2 : 0; return g <= 0 ? null : { y: (1 - p) * 1.1 - h, sy: 0.5 + 0.5 * p + h * 0.5, rot: (1 - p) * (i - 2.5) * 8 }; }); }
    };
    const V = (a) => a - 0.05, keys = [[0, 0, { d: 0, zoom: 1.03, py: 545, tx: -26 }], [V(c.fresh), 0.3, { zoom: 1.06 }, EZ.out5], [V(c.news), 0.3, { zoom: 1.1 }, EZ.out5], [V(c.street), 0.4, { d: 0.1, zoom: 1.12, tx: 0 }, EZ.out5], [c.monday, 2.2, { d: 0.6, tx: 22 }], [off, 0.6, { d: 0.1, zoom: 1.14, py: 600 }, EZ.soft], [jump, 0.26, { d: 0.5, zoom: 1.12, py: 520 }, EZ.out5], [land, 0.24, { d: 0.85, zoom: 1.24, py: 556 }, EZ.back], [land + 0.3, 1.8, { d: 1.05, tx: 20 }]];
    s.tick((t) => {
      const on = (a) => ramp(t, a - 0.04, 0.07), dark = t >= off && t < jump, after = t >= jump, L = dark ? 0 : on(c.fresh), R = dark ? 0 : on(c.news), all = dark ? 0 : on(c.street), u = t - jump, q = t - land, dr = drift(t, 1.4), k = kick(t, [[c.fresh, 16], [c.news, 16], [c.street, 22], [jump, 14], [land, 34]]);
      /* the spotlight looks for the host: left, a head in row one, then the middle */
      const sp = track(t, [[0, 0, { x: 300, y: 735 }], [off + 0.02, 0.2, { x: 590, y: 722 }, EZ.back], [off + 0.27, 0.17, { x: 1385, y: 880 }, EZ.back], [c.name - 0.2, 0.13, { x: 960, y: 716 }, EZ.out]]), lit = dark ? ramp(t, off + 0.02, 0.05) : 0, crowd = sst(765, 830, sp.y);
      const beams = dark ? [{ x: 960, y: -90, to: [sp.x, sp.y], a: 0.95 * lit, w: 0.95, long: 1.02, Z2: crowd > 0.5 ? 3.6 : 5.6 }] : [{ x: 700, to: [760, 700], a: 0.4 * L, w: 1.35 }, { x: 1215, to: [1160, 700], a: 0.4 * R, w: 1.35 }, ...Show.sweep(t, [C.main, C.second], (after ? 0.4 : 0.24) * all)];
      const host = (z) => {
        Show.trap(z, 960, 712, t < jump + 0.3 ? ramp(t, jump - 0.22, 0.2) : 1 - ramp(t, jump + 0.32, 0.2)); if (!after) return;
        const lift = u < 0.3 ? mix(-340, 165, EZ.out(u / 0.3)) : q < 0 ? 165 * (1 - ((u - 0.3) / 0.32) ** 2) : 0, sq = q < 0 ? 0 : ringc(t, land, 12.5, 5.5), up = q < 0 ? 0 : EZ.back(cl(q / 0.3));
        Show.host(z, "host", { x: 960, y: 712, h: 262, lift, bot: { mood: "happy", look: [0, -0.2] }, pose: { sy: q < 0 ? 1.12 : 1 - 0.2 * sq, arm: mix(46, 10, up), fore: 20 * (1 - up), wave: q > 0.4 ? 12 * Math.sin(q * 13) : 0, head: 6 * ring(t, land, 13, 4.5), lean: q > 0.5 ? 2.4 * Math.sin(Math.PI * t / BEAT) : 0 }, clip: u < 0.34 ? Show.hole : null });
        Show.dust(z, 960, 712, q);
      };
      Show.render(x, { t, cam: track(t, keys), shake: [k[0] + dr[0], k[1] + dr[1]], tint: C.tint, led: C.led, ledA: 0.25 + 0.75 * all, hall: [0.07 + 0.9 * L, 0.07 + 0.9 * R], floor: 0.1 + 0.9 * (L + R) / 2 * (0.55 + 0.45 * all), wall: (w) => wall(w, t), beams, haze: dark ? 0.25 : 0.6 + 0.6 * all,
        pools: dark ? [{ x: sp.x, y: sp.y, r: 150, a: lit * (1 - crowd) }] : [{ x: 760, y: 700, r: 260, a: 0.32 * L }, { x: 1160, y: 700, r: 260, a: 0.32 * R }],
        mid: (z) => { Show.confetti(z, u - 0.02, "back"); host(z); }, front: (z) => Show.confetti(z, u - 0.02, "front"),
        aud: { level: dark ? 0.1 : 0.2 + 0.7 * all, hop: all * (after ? 1.9 : 1), arms: ARMS.map((m, i) => ({ ...m, up: Math.max(ramp(t, c.street, 0.35, EZ.back) * (1 - ramp(t, off, 0.25)) * (m.phone ? 0.75 : 0.6), ramp(t, jump + 0.12, 0.35, EZ.back)) + 0.04 * Math.sin(t * 7 + i) })), spot: dark && crowd > 0.02 ? { x: sp.x, y: sp.y - 20, r: 150, a: crowd * lit } : null },
        flash: (t > c.fresh - 0.04 ? 0.5 * Math.exp(-(t - c.fresh + 0.04) * 16) : 0) + (after ? 0.14 * Math.exp(-u * 13) : 0) });
    }, { at: "start", step: 0 });
    s.sound("lamp-clank", "fresh-0.06", { db: 2 }); s.sound("lamp-clank", "news-0.04", { db: 2 }); s.sound("slam1", "street", { db: -4 }); s.sound("curtain-run", "opens-0.05", { db: -5 }); s.sound("switch1", "room-0.02"); s.sound("trap-thud", land, { db: 2 });
  },
});

scene({
  id: "loaves", name: "Forty loaves", enter: "heads", lead: 0.3, tail: 1.1,
  say: ["At {six}six, there are {forty}forty loaves!", "At {ten}ten past six, there is {one}one.", "And the host is {holding}holding it."],
  facts: ["Forty loaves at six, one at ten past (fictional sample story)"],
  look: "holding+0.8",
  draw: () => CV("cv-loaves"),
  play(s) {
    const c = cues(s, ["six", "forty", "ten", "one", "holding"]), x = s.$("#cv-loaves").getContext("2d"), stop = c.one - 0.04, gone = c.ten - 0.1;
    /* forty places on the stage, back rows first */
    const r = rng(8), spots = Array.from({ length: 40 }, (_, i) => { const row = Math.floor(i / 8), k = i % 8; return { x: 960 + (k < 4 ? -1 : 1) * (170 + (k % 4) * 100 + r() * 34) * (0.82 + row * 0.05), y: 654 + row * 21 + r() * 5, at: r() * 0.75, rot: (r() - 0.5) * 16, h: 50 + r() * 14, out: r() }; }).sort((a, b) => a.y - b.y);
    const count = (w, n, o) => { const d = String(Math.max(1, n)), W = d.length > 1 ? 760 : 330; Show.word(w, d, 1100 - W / 2, 40, W, 440, o); };
    s.tick((t) => {
      const still = t >= stop, T = still ? stop + (t - stop) * 0.02 : t, u = t - stop, dr = still ? [0, 0] : drift(t, 1.6), k = kick(t, [[c.six, 12], [c.forty, 26], [stop, 20]]);
      const wall = (w) => {
        if (still) { w.fillStyle = "#77716c"; w.fillRect(0, 0, 2200, 760); return count(w, 1, { color: "#4c4743" }); }
        Show.wash(w, t, C.second, C.main, C.light); Show.rays(w, t); if (t < gone) { const p = EZ.out(cl((t - c.forty + 0.7) / 0.75)); if (t > c.six - 0.05) count(w, Math.round(40 * p), { color: C.cream, s: 1 + 0.06 * ringc(t, c.forty, 26, 7) }); }
        else count(w, Math.round(40 * (1 - EZ.soft(cl((t - gone) / (stop - gone - 0.05))))), { color: C.hot });
      };
      const mid = (z) => {
        const host = () => Show.host(z, "host", { x: 960, y: 716, h: 262, bot: still ? { mood: "flat", look: [u > 0.9 ? -0.9 * sst(0.9, 1.1, u) * (1 - sst(1.7, 1.85, u)) : 0, 0], lid: u > 0.45 && u < 0.6 ? 1 : 0, armL: 62, armR: 62, hold: (y) => { y.save(); y.translate(-39, 12); y.scale(0.36, 0.36); loaf(y); y.restore(); } } : { mood: "happy" }, pose: still ? { head: 0 } : { arm: 14 * Math.sin(t * 7), wave: 6 * Math.sin(t * 13), sy: 1 - 0.05 * beatHop(t), lean: 3 * Math.sin(Math.PI * t / BEAT) } });
        let stood = false; for (const p of spots) { if (!stood && p.y > 716) { host(); stood = true; }
          const a = c.six - 0.1 + p.at * (c.forty - c.six + 0.35), f = t - a, away = gone + p.out * (stop - gone - 0.32), g = t - away; if (f < 0 || g > 0.28) continue; const drop = cl(f / 0.3), b = f > 0.3 ? Math.exp(-(f - 0.3) * 7) * Math.cos((f - 0.3) * 24) : 0;
          Show.thing(z, { x: p.x, y: p.y, h: p.h, sw: 100, lift: 620 * (1 - drop * drop) + (g > 0 ? 900 * EZ.in(g / 0.28) : 0), rot: p.rot + 160 * (1 - drop) * (p.out - 0.5), sy: 1 - 0.3 * b + (g > 0 ? 0.6 : 0), sx: 1 + 0.2 * b, mirror: 0 }, loaf); }
        if (!stood) host();
      };
      const cam = track(t, [[0, 0, { d: 0.5, zoom: 1.06, py: 560, tx: 18 }], [c.six, 1.4, { d: 0.9, tx: -14 }], [c.forty, 0.24, { d: 1.0, zoom: 1.2, py: 570 }, EZ.back], [gone, 0.7, { zoom: 1.1, roll: -1 }, EZ.soft], [stop - 0.02, 0.06, { d: 0.5, zoom: 1.12, roll: 0, tx: 0, py: 560 }], [c.holding - 0.1, 0.5, { d: 1.7, zoom: 1.36, py: 560 }, EZ.soft]]);
      Show.render(x, (still ? silence : party)(T, { cam, shake: [k[0] + dr[0], k[1] + dr[1]], wall, mid, pools: [{ x: 960, y: 706, r: 420, a: still ? 0.5 : 0.35 }] }));
    }, { at: "start", step: 0 });
    range(3, (i) => s.sound(["place1", "place2", "place3"][i % 3], c.six + 0.15 + i * (c.forty - c.six) / 2.5, { db: -4, pan: i % 2 ? 0.4 : -0.4 })); s.sound("slam1", "forty", { db: -5 }); s.sound("cloth-sweep", "ten", { db: -3 }); s.sound("lamp-clank", stop, { db: 3 });
  },
});
