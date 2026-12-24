/* Sample film of the world "print": eleven small fixes, one jam, and Friday. */
const PRINT_NAME = "OKONKWO-FEATHERSTONE";

scene({
  id: "press", name: "The press runs", enter: "pass", lead: 0.2, tail: 0.5, look: "press+0.4",
  say: ["[warm] Eleven small {fixes}fixes went to {press}press this week."],
  facts: ["eleven fixes in one week (made-up story)"],
  draw: () => layer(0.35, scenery(
      field([[-200, -200], [2120, -200], [2120, 1280], [-200, 1280]], "light"),
      field([[1130, -200], [2320, -200], [2320, 420], [1330, 600]], "paper"),
      fade(980, 980, "hot", (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5) * 2; return r > 1 ? 0 : 0.16 + v * 0.8; }, { x: 40, y: 20, size: 20 }),
      field([[-200, 806], [2120, 716], [2120, 1280], [-200, 1280]], "deep"),
      fade(2320, 300, "hot", (u, v) => Math.max(0, v * 1.1 - 0.25) * (0.4 + u * 0.6), { x: -200, y: 760, size: 15 })))
    + layer(0.7, `<div class="fill">${print(1920, 1080, {}, inks({ deep: '<path d="M1150 -30Q1500 170 2060 60" fill="none" stroke="currentColor" stroke-width="7"/>' }))}</div>`
      + piece(1318, 62, 150, 190, { rot: 5, origin: "50% 0" }, hung(150, 190, "deep", "", { id: "hang1" })) + piece(1520, 104, 200, 255, {}, hung(200, 255, "warm", put(48, 34, 0.28, props.door("mini")), { id: "hang2" })) + piece(1764, 98, 260, 330, { rot: -3, origin: "50% 0" }, hung(260, 330, "hot", "", { id: "hang3" })))
    + piece(1470, 600, 460, 294, { id: "pile" }, pile(12, 430))
    + range(5, (i) => piece(1330, 520, 340, 190, { cls: "fly" }, flying(["hot", "light", "deep", "warm", "hot"][i])))
    + piece(420, 150, 1180, 760, {}, press())
    + piece(222, 196, 520, 740, {}, person({ id: "kofi", pose: "crank" }))
    + piece(440, 540, 260, 260, {}, wheel())
    + piece(985, 44, 230, 260, { id: "bird" }, `<div style="transform:scale(.7);transform-origin:0 0">${tack()}</div>`)
    + layer(1.4, piece(1190, 640, 300, 345, {}, `<div style="transform:scale(1.25);transform-origin:0 0">${tin("light")}</div>`)),
  play(s) {
    spin(s, "#press-drum", { speed: 0.35, to: s.dur + 2 }); spin(s, "#wheel-turn", { speed: 0.5, ease: 0.01, to: s.dur + 2 });
    cranks(s, "kofi", [348, 474], { speed: 0.5, to: s.dur + 2 }); speaks(s);
    s.sway("#hang1", { rot: 2.2, period: 4.1 }); s.sway("#hang2", { rot: 1.6, period: 5 }); s.sway("#hang3", { rot: 1.2, period: 6.2 });
    s.camera({ x: 1010, y: 520, zoom: 1.05 }, { at: 0, for: s.dur, ease: "soft" });
    s.hide(".pile-s", 0);
    s.all(".pile-s").forEach((el, i) => i < 5 && s.show(el, 0.001));
    /* sheet after sheet: out of the slot, up on its own wind, down on the pile */
    s.all(".fly").forEach((el, i) => { const t = 1.75 + i * 0.72, d = 0.62; s.show(el, t); s.tween(el, { x: [-60, 150], rot: [-6, 5] }, { at: t, for: d, ease: "linear" }); s.tween(el, { y: [30, -170] }, { at: t, for: d * 0.5, ease: "out" }); s.tween(el, { y: 150 - i * 17 }, { at: t + d * 0.5, for: d * 0.5, ease: "fall" }); s.tween(el, { scaleY: [1, 0.55] }, { at: t + d * 0.55, for: d * 0.45, ease: "in" }); s.hide(el, t + d); s.show(s.all(".pile-s")[5 + i], t + d); s.sound(["sheet-land1", "sheet-land2", "sheet-land3"], t + d, { db: -7, pan: 0.5 }); });
    s.sound("press-run", 1.7, { db: -8 });
  },
});

scene({
  id: "sheets", name: "Things that annoy", enter: "sheet", lead: 0.1, tail: 0.35, look: "tap+0.5",
  say: ["[amused] A {door}door that squeaked. A {tap}tap that dripped. A {stool}stool that never sat still.", "Each one used to {annoy}annoy somebody."],
  facts: [],
  draw: () => layer(0.4, scenery(field([[-200, -200], [2120, -200], [2120, 1280], [-200, 1280]], "deep"), fade(2320, 1480, "hot", (u, v) => 0.75 - (1 - u) * 0.7 - v * 0.3, { x: -200, y: -200, size: 24 })))
    + piece(520, 20, 1260, 850, { rot: 11 }, sheet(1260, 850, put(330, 130, 2, props.clock("clock")), { mix: "warm", seed: 8 }))
    + piece(500, 40, 1260, 850, { id: "s1", rot: -6 }, sheet(1260, 850, [put(520, 100, 1.08, props.door()), put(560, 210, 1, rays(0, 0, { from: 130, to: 235, r1: 60, r2: 210, w: 20, mix: "dark", id: "squeak" }))].flat().join(""), { mix: "light", seed: 2 }))
    + piece(480, 30, 1260, 850, { id: "s2", rot: 5 }, sheet(1260, 850, [put(310, 110, 1.15, props.tap()), `<g transform="translate(866 520)"><g id="drip">${props.drop("hot")}</g></g>`, shape('<path fill="none" stroke="§" stroke-width="13" d="M700 770q210 -60 420 0M770 740q140 -34 280 0"/>', "deep")].join(""), { seed: 5 }))
    + piece(500, 30, 1260, 850, { id: "s3", rot: -4 }, sheet(1260, 850, [put(350, 150, 1.2, props.stool("stool"))].join(""), { mix: "hot", seed: 6 }))
    + piece(1330, 236, 780, 1110, { id: "her" }, `<div style="transform:scale(1.5);transform-origin:0 0">${flip(520, person({ id: "ada", skin: 2, hair: "bun", top: "light", apron: false, legs: "deep", face: "tired", pose: "think" }))}</div>`)
    + layer(1.25, piece(40, 390, 480, 540, { id: "bird" }, `<div style="transform:scale(1.55);transform-origin:0 0">${tack({ wing: "dark" })}</div>`)),
  play(s) {
    speaks(s); s.tween("#clock-hand", { rot: [0, 900] }, { at: 0, for: 6, ease: "linear" });
    [["#s1", "door-0.5"], ["#s2", "tap-0.45"], ["#s3", "stool-0.45"]].forEach(([q, at], i) => { s.enter(q, { move: "land", at, turn: i % 2 ? -12 : 10 }); const c = s.time(at) + 0.46; s.tween("#bird", { y: -70 }, { at: c, for: 0.14, ease: "out" }); s.tween("#bird", { y: 0 }, { at: c + 0.14, for: 0.2, ease: "fall" }); rattle(s, "#tack", c, { by: 9, keep: 0.3 }); });
    s.tween("#door-leaf", { scaleX: [1, 0.5], skewY: [0, 9] }, { at: "door+0.1", for: 0.7, ease: "inOut" }); s.enter("#squeak", { move: "press", at: "door+0.25", scale: 0.6, sound: "squeak1" }); s.sway("#squeak", { rot: 5, period: 0.5 });
    for (let i = 0; i < 2; i++) { const t = s.time("tap") + 0.15 + i * 0.62; s.tween("#drip", { y: [0, 190], scaleY: [0.7, 1.15] }, { at: t, for: 0.36, ease: "fall" }); s.hide("#drip", t + 0.36); s.show("#drip", t + 0.5); s.sound("drip1", t + 0.36, { pan: 0.1 }); }
    s.hide("#drip", "stool");
    for (let i = 0; i < 4; i++) { const t = s.time("stool") + 0.1 + i * 0.36; s.tween("#stool", { rot: i % 2 ? 0 : 7 - i }, { at: t, for: 0.2, ease: "fall" }); s.sound(["sheet-land1", "sheet-land2", "sheet-land3"], t + 0.2, { db: -4 }); }
    s.tween("#stool", { rot: 5 }, { at: "annoy", for: 0.3 });
    s.enter("#her", { move: "walk", at: "line2-0.5", from: "right", steps: 3 }); s.sway("#ada-head", { rot: 2.4, period: 3.2 });
    s.camera({ x: 1000, y: 520, zoom: 1.04 }, { at: "line2", for: 2 });
  },
});

scene({
  id: "jam", name: "Sheet nine", enter: "jam", lead: 0, tail: 0.6, look: "names+0.3",
  say: ["[worried] Then sheet {nine}nine jammed.", "The paper was too {short}short for people with long {names}names."],
  facts: ["sheet nine was the wrong size for long names (made-up story)"],
  draw: () => layer(0.5, scenery(field([[-200, -200], [2120, -200], [2120, 1280], [-200, 1280]], "dark"), field([[1500, -200], [2320, -200], [2320, 1280], [1240, 1280]], "deep"), fade(900, 1480, "hot", (u, v) => u * 0.7 - 0.05, { x: 1320, y: -200, size: 18 })))
    /* the rest of the name, printed on the machine */
    + `<div class="fill" id="rest">${print(1920, 1080, {}, put(0, 0, 1, `<g transform="translate(96 806) rotate(-3) scale(1 1.95)">${word(PRINT_NAME, 0, 0, { size: 140, mix: "hot", fit: 1720 })}</g>`))}</div>`
    + piece(-120, 250, 1320, 900, { id: "nine", origin: "50% 0" }, `<div style="position:absolute;inset:0;overflow:hidden;clip-path:polygon(0 0,97% 0,100% 100%,0 100%)">${print(1320, 900, {}, shape('<path fill="§" d="M0 0H1320V900H0Z"/>', "paper"), inks({ deep: '<path fill="@16/14" d="M0 0H1320V190L0 260Z"/>' }), `<g id="name"><g transform="translate(216 556) rotate(-3) scale(1 1.95)">${word(PRINT_NAME, 0, 0, { size: 140, mix: "dark", fit: 1720 })}</g></g>`)}</div>`)
    + piece(-160, 280, 1420, 190, { id: "folds", origin: "50% 0" }, print(1420, 190, {}, crumple(1420, 190, { cols: 13, rows: 4, seed: 21 })))
    + piece(-200, 290, 2320, 46, {}, print(2320, 46, { over: true }, inks({ deep: '<path fill="@50/8" d="M0 0H2320V46H0Z"/>' })))
    + piece(-200, -60, 2320, 200, { id: "roll-a" }, print(2320, 200, {}, shape('<path fill="§" d="M0 0H2320V200H0Z"/>', "deep"), inks({ hot: '<path fill="@50" d="M0 110H2320V200H0Z"/>' })))
    + piece(-200, 104, 2320, 200, { id: "roll-b" }, print(2320, 200, {}, shape('<path fill="§" d="M0 0H2320V200H0Z"/>', "warm"), `<g id="nubs">${shape(range(4, (i) => `<path fill="§" d="M${i * 700 - 300} 0h230l-120 200h-230Z"/>`), "light")}</g>`, inks({ deep: '<path fill="@52" d="M0 128H2320V200H0Z"/>' })))
    + layer(1.3, piece(1090, 120, 1000, 660, { id: "grab" }, `<div style="transform:scale(1.35);transform-origin:0 0">${hand({ id: "hand" })}</div>`)),
  play(s) {
    s.camera({ x: 860, y: 330, zoom: 1.85 }, { at: 0, for: 0.01 }); s.camera({ x: 900, y: 335, zoom: 1.95 }, { at: 0.1, for: s.time("short-1.1"), ease: "linear" });
    s.camera({ x: 1060, y: 570, zoom: 1.06 }, { at: "short-1", for: 0.95 }); 
    /* the name comes down like a stamp: half on the paper, half on the machine */
    s.hide("#rest,#name", 0); s.show("#rest,#name", "short"); s.tween("#rest,#name", { y: [-16, 0] }, { at: "short", for: 0.12, ease: "fall" }); s.sound("clunk2", "short+0.1", { db: 2 });
    /* three tries, each one shorter, then it is stuck */
    [0, 0.42, 0.78].forEach((d, i) => { const t = s.time("nine-0.35") + d, k = 1 - i * 0.28; s.tween("#nine", { y: 26 * k, rot: 0.7 * k * (i % 2 ? -1 : 1) }, { at: t, for: 0.1, ease: "out" }); s.tween("#nine", { y: 6 * i }, { at: t + 0.12, for: 0.16 }); s.tween("#folds", { scaleY: 1 + 0.09 * (i + 1), skewX: (i % 2 ? -1 : 1) * 2.5 }, { at: t, for: 0.12, ease: "out" }); s.tween("#nubs", { x: 70 * (i + 1) }, { at: t, for: 0.14, ease: "out" }); s.sound(["clunk1", "clunk2", "clunk3"], t + 0.08, { db: -i * 2 }); });
    s.sway("#folds", { skewX: 0.5, period: 3 });
    s.enter("#grab", { move: "slide", from: "right", at: "end-1.5", dist: 1200, for: 0.7, sound: false }); s.tween("#hand-fingers", { rot: [14, -3] }, { at: "end-0.8", for: 0.2, ease: "in" }); s.tween("#hand-thumb", { rot: [-16, 2] }, { at: "end-0.8", for: 0.2, ease: "in" }); s.sound("crumple1", "end-0.68", { db: -4 });
  },
});

scene({
  id: "friday", name: "Friday", enter: "pull", lead: 0.1, tail: 0.9, look: "longer+0.6",
  say: ["[proud] Kofi {cleared}cleared the press, and cut a {longer}longer sheet.", "By {friday}Friday, the {stack}stack was dry.", "And nobody has to {think}think about it again."],
  facts: ["Kofi cleared the press (made-up story)", "done by Friday (made-up story)"],
  draw: () => layer(0.35, scenery(field([[-200, -200], [2120, -200], [2120, 1280], [-200, 1280]], "paper"), field([[640, -200], [1560, -200], [1190, 1280], [270, 1280]], "light"),
      fade(1000, 1000, "hot", (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5) * 2; return r > 1 ? 0 : 0.85 - v * 0.75; }, { x: 460, y: 170, size: 20 }), field([[-200, 850], [2120, 770], [2120, 1280], [-200, 1280]], "deep")))
    + `<div class="fill" id="eleven" style="transform-origin:960px 400px">${print(1920, 1080, {}, `<g transform="translate(960 560) scale(1 1.12)">${word("11", 0, 0, { size: 560, mix: "dark", align: "middle" })}</g>`)}</div>`
    + piece(560, 560, 800, 294, { id: "pile" }, pile(11, 800, { seed: 9 }))
    + piece(40, 176, 520, 740, { id: "kofi-all" }, person({ id: "kofi", pose: { ...POSES.hold, armR: -30, foreR: -60 }, face: "happy" }))
    + piece(1360, 176, 520, 740, { id: "ada-off" }, person({ id: "ada2", skin: 2, hair: "bun", top: "hot", apron: false, legs: "dark", face: "happy", pose: "walk" }))
    + piece(1360, 176, 520, 740, { id: "ada-all" }, flip(520, person({ id: "ada", skin: 2, hair: "bun", top: "hot", apron: false, legs: "dark", face: "happy", pose: "hold" })))
    + piece(430, 260, 1060, 270, { id: "long" }, print(1080, 270, {}, inks({ deep: '<path d="M14 34Q270 74 540 40T1092 40V264Q800 302 548 264T14 264Z" fill="@40"/>' }), shape('<path fill="§" d="M0 10Q270 50 540 16T1080 16V236Q800 274 540 238T0 238Z"/>', "paper"), inks({ deep: '<path fill="none" stroke="currentColor" stroke-width="5" d="M0 10Q270 50 540 16T1080 16V236Q800 274 540 238T0 238Z"/>' }), `<g transform="translate(34 186) scale(1 1.8)">${word(PRINT_NAME, 0, 0, { size: 82, mix: "dark", fit: 1012 })}</g>`))
    + piece(400, 270, 190, 180, { id: "ball" }, print(190, 180, {}, crumple(190, 180, { ball: true, cols: 5, rows: 5, seed: 12 })))
    + piece(850, 352, 230, 260, { id: "bird" }, `<div style="transform:scale(.76);transform-origin:0 0">${tack()}</div>`),
  play(s) {
    speaks(s);
    s.hide(".pile-s", 0); s.all(".pile-s").forEach((el, i) => i < 8 && s.show(el, 0.001));
    /* the crumpled one flies over his shoulder, close on Kofi first, then the room opens */
    s.camera({ x: 560, y: 450, zoom: 1.34 }, { at: 0, for: 0.01 }); s.camera({ x: 960, y: 540, zoom: 1 }, { at: "longer-0.8", for: 1.3 });
    s.tween("#ball", { y: 24 }, { at: "cleared-0.3", for: 0.2 }); s.tween("#kofi-armR", { rot: -20 }, { at: "cleared-0.3", for: 0.2 }); s.tween("#kofi-armR", { rot: -150 }, { at: "cleared", for: 0.22, ease: "in" }); s.tween("#kofi-foreR", { rot: -30 }, { at: "cleared", for: 0.22, ease: "in" });
    s.tween("#ball", { x: -760, rot: -420 }, { at: "cleared+0.1", for: 0.75, ease: "linear" }); s.tween("#ball", { y: -330 }, { at: "cleared+0.1", for: 0.36, ease: "out" }); s.tween("#ball", { y: 520 }, { at: "cleared+0.46", for: 0.4, ease: "fall" }); s.sound("crumple1", "cleared", { db: -4 }); s.hide("#ball", "cleared+0.86");
    s.tween("#kofi-armR", { rot: -84 }, { at: "longer-0.7", for: 0.3 }); s.tween("#kofi-foreR", { rot: -26 }, { at: "longer-0.7", for: 0.3 });
    s.enter("#ada-all", { move: "walk", from: "right", at: "longer-0.9", steps: 3, dist: 640 });
    s.enter("#long", { move: "wipe", at: "longer-0.45", for: 0.7, sound: "sheet-pull" }); s.sway("#long", { rot: 0.4, y: 3, period: 4 });
    s.sway("#kofi-head", { rot: 1.6, period: 4.4 }); s.sway("#ada-head", { rot: 1.5, period: 5 });
    /* they let go: the long sheet comes down on the pile, two more behind it, eleven */
    const t = s.time("friday-0.35");
    for (const [q, r] of [["armR", -14], ["foreR", -18], ["armL", -26], ["foreL", -30]]) { s.tween("#kofi-" + q, { rot: r }, { at: t, for: 0.3, ease: "in" }); s.tween("#ada-" + q, { rot: r }, { at: t + 0.05, for: 0.3, ease: "in" }); }
    s.tween("#long", { y: 300, scaleX: 0.66, scaleY: 0.34 }, { at: t, for: 0.42, ease: "fall" }); s.hide("#long", t + 0.42); s.show(s.all(".pile-s")[8], t + 0.42); s.sound("sheet-land1", t + 0.42, { db: 1 });
    [9, 10].forEach((n, i) => { s.show(s.all(".pile-s")[n], t + 0.75 + i * 0.3); s.tween(s.all(".pile-s")[n], { y: [-260, 0], x: [i ? 120 : -120, 0] }, { at: t + 0.45 + i * 0.3, for: 0.3, ease: "fall" }); s.sound(["sheet-land2", "sheet-land3"], t + 0.75 + i * 0.3); });
    s.enter("#eleven", { move: "press", at: "stack-0.1" });
    s.enter("#bird", { move: "hop", at: "line2.end-0.2", from: "left", dist: 420, hops: 2, high: 170 });
    /* she goes back to her day */
    s.tween("#kofi-armR", { rot: 168 }, { at: "think-0.3", for: 0.35, ease: "over" }); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => s.tween("#kofi-foreR", { rot: i % 2 ? -22 : 24 }, { at: s.time("think") + 0.1 + i * 0.3, for: 0.28, ease: "soft" }));
    const go = s.time("think-0.35"); s.hide("#ada-all", go); s.show("#ada-off", go); s.tween("#ada-off", { x: 640 }, { at: go, for: 1.9, ease: "linear" }); s.tween("#ada-off", { y: [-14, 0] }, { at: go, for: 1.9, ease: (p) => 1 - Math.abs(Math.sin(Math.PI * 5 * p)) });
    for (let i = 0; i < 5; i++) { const k = i % 2 ? 1 : -1, w = { at: go + i * 0.38, for: 0.36, ease: "soft" }; s.tween("#ada2-legR", { rot: k * 26 }, w); s.tween("#ada2-legL", { rot: -k * 26 }, w); s.tween("#ada2-armR", { rot: -k * 30 }, w); s.tween("#ada2-armL", { rot: k * 30 }, w); s.sound(["sheet-land1", "sheet-land2", "sheet-land3"], go + i * 0.38 + 0.3, { db: -8, pan: 0.5 }); }
  },
});
