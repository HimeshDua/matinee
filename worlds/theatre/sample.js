/* "The way out": opening night for a new feature. Customers can now cancel by themselves. */

scene({
  id: "house", name: "Opening night",
  say: ["[warm, like a doorman] Opening night.", "For the first time, {self}customers can cancel by themselves."],
  facts: ["Customers can cancel by themselves (fictional sample story)"],
  look: "self+1.6", tail: 0.1,
  draw: () => layer(0.9, curtain({ id: "c" }))
    + layer(1, tuppence(620, 778, { s: 0.86, slide: "left" }) + board(860, 372, 560, "The way out", { id: "sign", hang: 700 }))
    + layer(1.12, valance() + proscenium({ name: "Tonight" }) + footlights())
    + layer(1.45, audience({ id: "aud", y: 846 })),
  play(s) {
    s.camera({ x: 960, y: 400, zoom: 1.42 }, { at: 0, for: 0 }); s.camera({ x: 960, y: 540, zoom: 1 }, { at: 0.2, for: 3 });
    s.enter("#tup", { from: "left", at: 0.3, dist: 520 }); tuppenceTalks(s);
    s.enter("#sign", { move: "lower", at: "self-0.7", dist: 620 }); s.sway("#sign", { rot: 0.7, period: 4.6, at: "self+2" });
    s.sway("#c-l", { skewX: 0.35, period: 6 }); s.sway("#c-r", { skewX: -0.35, period: 7 });
    s.sway(".layer > [id^=aud]", { y: 3, rot: 0.6, period: 5, stagger: 1.7 });
    s.tween("#tup-wing", { rot: 48 }, { at: "self", for: 0.35, ease: "over" }); s.tween("#tup-wing", { rot: 0 }, { at: "self+1.8", for: 0.5 });
  },
});

scene({
  id: "back", name: "Behind the scenery", enter: "turn",
  say: ["[hushed] Behind the scenery, the crew is {busy}busy.", "But the {stuck}trapdoor sticks.", "The old rule says, {ask}ask the manager."],
  look: "ask+0.9", tail: 0.4, lead: 0.1,
  ground: () => layer(0.3, `<div class="fill" style="background:${C.house}"></div>`) + layer(0.45, put(-160, 60, plate("glow", 2240, 670, (p) => p.fill(R(0, 0, 2240, 670), C.dawn, { tone: T(0, 0, 0, 720, 0.8, 0.3, 0.05), ang: 0, line: 0 }), { cut: 0, res: 0.8 }))),
  draw: () => layer(0.7, flatBack(-90, 130, 420, 616, { seed: 1, color: C.sea }) + flatBack(372, 40, 300, 706, { seed: 2, color: C.curtain, label: "ACT 2", size: 60 }) + flatBack(720, 200, 520, 546, { seed: 3, shape: `M0 546V150C70 60 130 120 180 60C250 -30 330 40 360 90C430 60 500 120 520 190V546Z`, color: C.leaf }) + flatBack(1290, 90, 330, 656, { seed: 4, color: C.gold }) + flatBack(1660, 150, 420, 596, { seed: 5, color: C.sky, label: "SKY", size: 92 }))
    + layer(0.85, rope(300, -40, 520) + rope(1262, -40, 780) + rope(1300, -40, 780) + sandbag(690, 250, 96, { id: "bag1", rope: 400 }) + sandbag(1650, 180, 110, { id: "bag2", rope: 400 }) + pulley(330, 70, 52, { id: "pul" }) + sun(1130, 130, 74, { id: "psun" }) + cloud(1350, 130, 230, { id: "pcl", seed: 6 }))
    + layer(1, put(-160, 806, plate("below", 2240, 400, (p) => { p.fill(R(0, 0, 2240, 400), C.house, { tone: 0.8, ang: 0, line: 0 }); for (let i = 0; i < 9; i++) p.fill(R(60 + i * 260, 0, 60, 400), C.dark, { tone: T(60 + i * 260, 0, 120 + i * 260, 0, 0.8, 0.4, 0.75), ang: 90 }); }, { cut: 0, res: 0.9 }))
      + rope(368, 70, 330, { id: "haul", w: 18 }) + actor("gus", 250, 744, { pose: "haul", feel: "strain", s: 0.98 })
      + section({ y: 740, gap: [800, 300] }) + trapdoor(804, 742, 292, { id: "trap" })
      + piece(950, 742, 0, 0, { id: "onTrap" }, actor("guest", 0, 0, { pose: "stand", feel: "worry", hold: "case", s: 0.92 }))
      + lever(1270, 744, { id: "lev", rot: 6 }) + actor("ned", 1455, 744, { pose: "push", feel: "strain", flip: true, s: 0.95 })
      + board(888, 780, 310, "Ask the<br>manager", { id: "tag", tag: true, rot: 5, z: 3 }))
    + layer(1.3, tuppence(1760, 990, { s: 1.35, flip: true, slide: "right" }) + rope(150, -60, 1300, { w: 26 })),
  play(s) {
    s.camera({ x: 1000, y: 540, zoom: 1.02 }, { at: 0, for: 0 }); s.camera({ x: 1010, y: 640, zoom: 1.24 }, { at: "stuck-0.3", for: 2.6 });
    tuppenceTalks(s); living(s, "gus", "guest", "ned");
    s.sway("#bag1", { rot: 1.2, period: 5.5 }); s.sway("#bag2", { rot: -0.9, period: 6.4 }); s.sway("#psun", { rot: 1.4, period: 6.8 }); s.sway("#pcl", { rot: -1, period: 7.7 });
    /* Gus hauls: the pulley turns, his arms go down with the rope */
    [0.1, 1.1, 2.1].forEach((d, i) => { s.tween("#gus-arm", { rot: 13 }, { at: `in+${d}`, for: 0.34, ease: "in" }); s.tween("#gus-arm", { rot: 0 }, { at: `in+${d + 0.5}`, for: 0.4 }); s.tween("#pul-wheel", { rot: -70 * (i + 1) }, { at: `in+${d}`, for: 0.4, ease: "out" }); s.sound(["rope-creak1", "rope-creak2", "rope-creak3"][i], `in+${d + 0.2}`, { pan: -0.4 }); });
    /* the lever is pulled twice; the trap only shudders */
    [0, 0.75].forEach((d) => { s.tween("#lev-arm", { rot: -16 }, { at: `stuck+${d}`, for: 0.16, ease: "in" }); s.tween("#lev-arm", { rot: 6 }, { at: `stuck+${d + 0.2}`, for: 0.4, ease: "settle" }); s.tween("#ned", { x: -26, rot: -4 }, { at: `stuck+${d}`, for: 0.16, ease: "in" }); s.tween("#ned", { x: 0, rot: 0 }, { at: `stuck+${d + 0.2}`, for: 0.4 });
      for (const q of ["#trap", "#onTrap"]) { s.tween(q, { y: 7, rot: q === "#trap" ? 1.6 : 1.2 }, { at: `stuck+${d + 0.14}`, for: 0.09 }); s.tween(q, { y: 0, rot: 0 }, { at: `stuck+${d + 0.24}`, for: 0.4, ease: "settle" }); } });
    s.sound("wood-knock3", "stuck+0.16"); s.sound("wood-knock1", "stuck+0.91", { db: -3, rate: 0.94 });
    s.enter("#tag", { move: "swing", at: "ask-0.25", turn: -70, origin: "12% 50%", sound: "wood-knock2" }); s.sway("#tag", { rot: 1.4, period: 3.8, at: "ask+1" });
    s.tween("#guest-head", { rot: 14 }, { at: "ask", for: 0.4, ease: "over" });
  },
});

scene({
  id: "under", name: "Under the stage", enter: "under", spotOut: [1500, 600],
  say: ["[determined] So Bea crawls below with an {oil}oil can.", "One {one}drop. {two}Two drops.", "And the old rule {falls}falls off."],
  facts: ["Bea oils the trap (fictional)"], look: "two", tail: 0.9, lead: 0.1,
  ground: () => understage({ gap: [960, 560] }),
  draw: () => layer(1, svg(1920, 1080, `<g id="light"><path d="M960 -40H1520V120L1760 1080H760L960 120Z" fill="${C.dawn}" opacity=".34"/><path d="M1040 -40H1440V120L1560 1080H920L1040 120Z" fill="${C.paper}" opacity=".3"/></g>`, { style: "position:absolute;left:0;top:0" })
      + put(960, -40, plate("sky-gap", 560, 200, (p) => p.fill(R(0, 0, 560, 200), C.dawn, { tone: T(0, 0, 0, 200, 0.3, 0), ang: 0 }), { cut: 0 }))
      + hatch(960, 90, 560, { rust: true }) + board(1432, 150, 330, "Ask the<br>manager", { id: "tag", tag: true, rot: 8 })
      + ["bea", "bea2"].map((id) => actor("bea", 560, 890, { id, pose: { lean: 58, head: -66, F: [142, 136], B: [20, 6], LF: [34, -66], LB: [-6, -88] }, s: 1.62, feel: id === "bea" ? "strain" : "glad", hold: "oilcan", holdS: 0.95, holdR: -14, behind: true })).join("")
      + svg(60, 80, `<path id="d1" d="${SM([30, 0], [46, 34], [30, 52], [14, 34])}" fill="${C.gold}" stroke="${C.ink}" stroke-width="4"/><path id="d2" d="${SM([30, 0], [46, 34], [30, 52], [14, 34])}" fill="${C.gold}" stroke="${C.ink}" stroke-width="4"/>`, { style: "position:absolute;left:946px;top:206px" })
      + prop("crate", 1190, 912, 130) + prop("lantern", 1180, 628, 112, { id: "lamp" }))
    + layer(1.35, tuppence(1640, 800, { s: 1.0, flip: true, slide: "right" })),
  play(s) {
    s.camera({ x: 900, y: 600, zoom: 1.04 }, { at: 0, for: 0 }); s.camera({ x: 1010, y: 350, zoom: 1.75 }, { at: "one-1.1", for: 1.5 }); s.camera({ x: 1080, y: 520, zoom: 1.12 }, { at: "falls-0.4", for: 1.4 });
    tuppenceTalks(s); s.sway("#bea-head", { rot: 1.6, period: 4.4 }); s.sway("#lamp", { rot: 0.6, period: 5 });
    /* she is pushed in on her slide, shove by shove, the way a crawl goes */
    s.tween("#bea", { x: [-760, -480] }, { at: 0.5, for: 0.5, ease: "soft" }); s.tween("#bea", { x: -230 }, { at: 1.25, for: 0.5, ease: "soft" }); s.tween("#bea", { x: 0 }, { at: 2.0, for: 0.55, ease: "out" });
    [0.7, 1.45, 2.2].forEach((t, i) => { s.tween("#bea", { rot: -2 }, { at: t - 0.2, for: 0.2 }); s.tween("#bea", { rot: 0 }, { at: t + 0.05, for: 0.3 }); s.sound(["slide-wood1", "slide-wood2", "slide-wood3"][i], t, { db: -3, pan: -0.4 + i * 0.15 }); });
    s.tween("#bea-arm", { rot: [26, 0] }, { at: "one-0.9", for: 0.6 });
    for (const [d, c, i] of [["#d1", "one", 0], ["#d2", "two", 1]]) { s.tween("#bea-arm", { rot: -5 }, { at: `${c}-0.15`, for: 0.12 }); s.tween("#bea-arm", { rot: 0 }, { at: `${c}+0.05`, for: 0.25 }); s.show(d, c); s.tween(d, { scale: [0.2, 1.1], y: [-14, 10] }, { at: c, for: 0.34, ease: "out", step: 0 }); s.tween(d, { y: 760 }, { at: `${c}+0.42`, for: 0.5, ease: "fall", step: 0 }); s.hide(d, `${c}+0.92`); s.sound("oil-drip", c, { rate: 1 + i * 0.12 }); }
    /* and a magpie never lets a loose thing go by */
    s.tween("#tag", { rot: 46 }, { at: "falls", for: 0.3, ease: "settle" }); s.tween("#tag", { x: 8, y: 319, rot: 84 }, { at: "falls+0.34", for: 0.46, ease: "fall" }); s.tween("#tag", { rot: 96 }, { at: "falls+0.8", for: 0.9, ease: "settle" }); s.sound("wood-knock2", "falls+0.8"); s.tween("#tup", { rot: -7 }, { at: "falls+0.8", for: 0.5, ease: "settle" });
    s.show("#bea2", "falls+0.5"); s.hide("#bea", "falls+0.5"); s.tween("#bea2-arm", { rot: [0, 46] }, { at: "falls+0.5", for: 0.5 });
    s.tween("#hatch", { rot: 84 }, { at: "falls+0.45", for: 1.1, ease: "settle" }); s.sound("trap-thud", "falls+0.6");
    s.tween("#light", { opacity: [0, 1] }, { at: "falls+0.45", for: 0.5, ease: "out" });
    s.show("#light", "falls+0.45"); s.sway("#bea2-head", { rot: 1.6, period: 4.4 }); s.tween("#bea2-head", { rot: -9 }, { at: "falls+0.6", for: 0.4, ease: "over" });
    s.tween("#tup-wing", { rot: 40 }, { at: "falls+0.6", for: 0.3, ease: "over" });
  },
});

scene({
  id: "show", name: "The curtain goes up", enter: "spot", spotIn: [900, 560],
  say: ["[bright] The {up}curtain goes up, on time.", "He pulls the {lever}lever, and {down}down he goes.", "Nobody had to {ask}ask."],
  look: "down+0.5", tail: 0.8, lead: 0.1,
  draw: () => layer(0.5, backdrop("sea"))
    + layer(0.58, cloud(520, 290, 230, { id: "cl1", seed: 4 }) + sun(790, 410, 88, { id: "sun" }) + cloud(1230, 330, 210, { id: "cl2", seed: 6 }))
    + layer(0.68, waves({ i: 0, y: 590, id: "w0" }) + ship(1200, 380, 270, { id: "ship" }) + waves({ i: 1, y: 640, id: "w1" }))
    + layer(0.86, wing("drape", { s: 0.94, x: 190, y: 150 }) + wing("drape", { side: "right", s: 0.94, x: 1424, y: 150 }) + wing("house", { s: 0.72, x: 420, y: 216, dim: 0.12 }) + wing("rocks", { side: "right", s: 0.72, x: 1290, y: 216, dim: 0.12 }) + wing("trees", { s: 0.88, x: 296, y: 108 }) + wing("trees", { side: "right", s: 0.88, x: 1350, y: 108 }))
    + boards() + tuppence(650, 806, { s: 0.7 })
    + well(960, 772, 220, actor("guest", 0, 0, { id: "g1", pose: "pull", feel: "calm", s: 0.8 }) + actor("guest", 0, 0, { id: "g2", pose: "wave", behind: true, feel: "glad", s: 0.8 }), { id: "well" })
    + lever(1130, 790, { id: "lev", rot: 2 })
    + actor("bea", 1400, 790, { pose: "wave", hold: "oilcan", holdR: -20, behind: true, feel: "glad", s: 0.78, flip: true, slide: "right" })
    + layer(1.06, piece(0, 0, 1920, 1080, { id: "drape" }, curtain({ id: "c" })))
    + layer(1.12, valance() + proscenium({ name: "Tonight" }) + footlights())
    + layer(1.45, range(5, (i) => prop("rose", 620 + i * 170, 770 + (i % 2) * 16, 84, { id: `rose${i}`, rot: [70, -60, 100, -84, 60][i], cls: "rose" })) + audience({ id: "aud", y: 856 })),
  play(s) {
    s.camera({ x: 900, y: 600, zoom: 1.3 }, { at: 0, for: 0 }); s.camera({ x: 960, y: 540, zoom: 1.03 }, { at: "up-0.3", for: 2.0 }); s.camera({ x: 1010, y: 610, zoom: 1.42 }, { at: "lever-0.5", for: 1.5 }); s.camera({ x: 960, y: 560, zoom: 1.0 }, { at: "ask-0.5", for: 1.8 });
    /* three pulls on the rope and the curtain is up */
    [-290, -520, -780].forEach((y, i) => { s.tween("#drape", { y }, { at: `up+${i * 0.42}`, for: 0.34, ease: "out" }); }); s.sound("curtain-run", "up+0.2"); s.sound("pulley", "up+0.5", { db: -4 });
    tuppenceTalks(s); living(s, "g1", "g2", "bea");
    s.enter("#sun", { move: "lower", at: "up+0.5", dist: 420, for: 1.2, turn: 3 }); s.sway("#sun", { rot: 1.2, period: 7 }); s.sway("#cl1", { x: 16, period: 9 }); s.sway("#cl2", { x: -14, period: 11 });
    s.sway("#w0", { x: 26, y: 5, period: 5.2 }); s.sway("#w1", { x: -30, y: 6, period: 4.4 }); s.sway("#ship", { rot: 2.2, y: 6, period: 5.2 }); s.tween("#ship", { x: [10, -230] }, { at: "up", for: 9, ease: "linear" });
    s.sway(".layer > [id^=aud]", { y: 3, rot: 0.6, period: 4.6, stagger: 1.7 });
    s.enter("#bea", { at: "up+1.1", from: "right", dist: 420 });
    /* the lever, the lid, the way out */
    s.tween("#lev-arm", { rot: -28 }, { at: "lever+0.1", for: 0.3, ease: "in" }); s.tween("#g1", { rot: -7 }, { at: "lever+0.1", for: 0.3, ease: "in" }); s.sound("lamp-clank", "lever+0.38");
    s.tween("#well-lid", { scaleY: 0 }, { at: "lever+0.45", for: 0.22, ease: "in" }); s.sound("trap-thud", "lever+0.66", { db: -2 });
    s.show("#g2", "down-0.3"); s.hide("#g1", "down-0.3"); s.sway("#g2-arm", { rot: 13, period: 0.9, at: "down-0.2" });
    s.tween("#g2", { y: 560 }, { at: "down", for: 2.3, ease: "soft" }); s.hide("#g2", "down+2.3"); s.sound("rope-creak2", "down+0.4", { db: -4 });
    range(5, (i) => { s.tween(`#rose${i}`, { y: [330, 0], x: [(i - 2) * -60, 0], rot: [i % 2 ? 260 : -240, [70, -60, 100, -84, 60][i]] }, { at: `ask+${0.2 + i * 0.17}`, for: 0.55, ease: "out" }); s.show(`#rose${i}`, `ask+${0.2 + i * 0.17}`); return ""; }); s.sound("wood-knock3", "ask+0.75", { db: -8, rate: 1.3 });
    s.tween("#tup", { rot: 16 }, { at: "ask+0.5", for: 0.5, ease: "over" }); s.tween("#tup", { rot: 0 }, { at: "ask+1.5", for: 0.6 });
  },
});
