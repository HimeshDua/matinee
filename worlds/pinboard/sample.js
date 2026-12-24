/* THE HOUR THAT WAS MISSING. A sample film in the world "Case board". */
const front = (c, w, h) => { const cw = (w - 84) / 3; for (let i = 0; i < 3; i++) greek(c, 28 + i * (cw + 14), h * 0.5, cw, h, { seed: i + 2, size: 9 }); c.strokeStyle = "rgba(30,20,14,.8)"; c.lineWidth = 3; c.beginPath(); c.moveTo(28, 24); c.lineTo(w - 28, 24); c.moveTo(28, h * 0.475); c.lineTo(w - 28, h * 0.475); c.stroke(); };

scene({
  id: "trouble", name: "The last day", tail: 0.5,
  say: ["[low, dry] A payment {failed}failed.", "[slower] But only on the {last}last day of the month. And only in {city}one city."],
  facts: ["invented sample story"],
  look: "city+0.9",
  ground: () => layer(0.92, board({ seed: 3, crowd: 34, free: [560, 110, 1100, 660] })),
  draw: () => scrap(560, 90, 660, 600, { id: "news", stock: "news", torn: "br", rot: -4, folds: "v.5 h.5", seed: 4, lift: 1.4, pin: [330, 26], paint: front }, headline(30, 44, 620, "PAYMENT<br>FAILED", { size: 122 }))
    + scrap(1300, 60, 300, 330, { id: "day", stock: "white", torn: "t", rough: 5, rot: 5, seed: 8, lift: 1.7, pin: true, paint: (c, w) => { c.fillStyle = M.ink; c.fillRect(0, 0, w, 58); } }, headline(0, 92, 300, "31", { size: 210, align: "center" }))
    + ring(1296, 112, 320, 268, { id: "round", seed: 5, z: 3 })
    + photo(1110, 440, 540, 400, city, { id: "town", rot: -3, cell: 6, lift: 1.7, seed: 4, pin: [462, 22] })
    + thread("trail", [[888, 116], [1590, 116], [1580, 455]], { sag: 60, reach: 0, pins: false, z: 5 })
    + piece(1590, 116, 0, 0, { id: "corner", z: 6 }, pinHead(0, 0))
    + blinds({ x: 960 })
    + layer(1.12, desk(905) + figure(1660, 690, 330, 314, mug, { rot: 3, tint: M.good }) + figure(-300, 210, 640, 823, deskLamp, { tint: M.brass, cell: 8 }))
    + lamp(1000, 400, { r: 820 }) + layer(0, stub(180, 1012, { r: -58 })),
  play(s) {
    stubLives(s); s.camera({ zoom: 1.07, x: 1010, y: 520 }, { at: 0, for: s.marks.end, ease: "soft" });
    s.enter("#corner", { move: "press", at: "last+0.95", sound: "pin2" }).enter("#news", { move: "slap", at: "failed-0.15" }).enter("#day", { at: "last-0.2" }).enter("#round", { move: "circle", at: "last+0.45" }).enter("#town", { at: "city-0.35", side: 60 });
    pull(s, "trail", [{ at: "last+0.6", for: 0.5, reach: 0.52 }, { at: "city+0.35", for: 0.4, reach: 1 }, { at: "city+0.85", for: 0.4, sag: 26, pluck: 9 }]);
    s.sound("string1", "city+1.1", { db: -7 });
    s.tween("#stub-r", { rot: -118 }, { at: "city-0.1", for: 0.4, ease: "over" });
  },
});

scene({
  id: "clues", name: "Three clues", enter: "follow", tail: 0.9,
  say: ["[counting] Three clues. A {receipt}receipt. A {map}map. And a {clock}clock."],
  look: "map+0.5",
  ground: () => layer(1, board({ seed: 11, crowd: 26, grain: 1.5, edge: 520 })),
  draw: () => scrap(120, -90, 470, 980, { id: "bill", rot: -5, seed: 6, lift: 1.8, pin: [235, 130], folds: "h.8", ...receipt() }, typed(0, 640, 470, "NOT PAID", { size: 78, align: "center", color: M.trouble }))
    + scrap(690, 60, 800, 720, { id: "map", stock: "#e2d3a6", rot: 3, seed: 15, lift: 1.5, age: 0.9, folds: "v.33 v.66 h.5", ring: [640, 600, 80], pin: [400, 24], k: 2, paint: cityMap })
    + ring(960, 250, 300, 250, { id: "here", z: 3 })
    + clockFace(1400, 250, 640, { id: "clock", h: 11, rot: 4, k: 2, lift: 2 })
    + thread("trail", [[362, 44], [1105, 370], [1722, 330]], { sag: 70, width: 10 })
    + blinds({ x: 500 })
    + layer(1.55, loupe(1010, 400, 420, { rot: -28 }))
    + lamp(420, 420, { r: 640 }),
  play(s) {
    s.camera({ x: 430, y: 470, zoom: 1.46 }, { at: 0, for: 0 }).camera({ zoom: 1.64 }, { at: 0.6, for: 2 });
    s.camera({ x: 1080, y: 430, zoom: 1.5 }, { at: "map-0.75", for: 0.95, ease: "inOut" });
    s.camera({ x: 1690, y: 540, zoom: 1.42 }, { at: "clock-0.8", for: 0.95, ease: "inOut" });
    s.camera({ x: 960, y: 500, zoom: 1 }, { at: "clock+0.75", for: 1.1, ease: "inOut" });
    s.tween("#lamp", { x: 680 }, { at: "map-0.7", for: 0.9, step: 0 }).tween("#lamp", { x: 1240, y: 100 }, { at: "clock-0.75", for: 0.9, step: 0 }).tween("#lamp", { x: 620, y: 20, scale: 1.4 }, { at: "clock+0.75", for: 1.1, step: 0 });
    s.tween("#loupe", { x: -260, rot: -20 }, { at: "map-0.7", for: 2.2, ease: "soft", step: 0 });
    s.enter("#here", { move: "circle", at: "map+0.1" }).sway("#bill", { rot: 0.5, period: 6 });
    s.sound("paper3", "receipt-0.1", { db: -6, pan: -0.3 });
    for (const [i, a] of [0, 0.5, 1].entries()) s.tween("#clock-m", { rot: 6 * (i + 1) }, { at: `clock+${a + 0.1}`, for: 0.1, ease: "over" }).sound("switch1", `clock+${a + 0.12}`, { db: -15, rate: 1.5 });
  },
});

scene({
  id: "lineup", name: "The first suspect", enter: "flash", tail: 0.6,
  say: ["The first suspect was the {bank}bank.", "[a shrug] The bank was {innocent}innocent."],
  pause: { 1: 0.35 }, look: "innocent+0.6",
  ground: () => layer(0.95, board({ seed: 21, crowd: 22 })),
  draw: () => scrap(130, 40, 1640, 850, { stock: "photo", rot: 0.6, seed: 30, torn: "r", rough: 10, age: 0.8, k: 1, folds: "v.5", paint: (c, w, h) => { c.fillStyle = M.ink; for (let i = 0; i < 9; i++) { c.globalAlpha = i % 2 ? 0.28 : 0.7; c.fillRect(0, 60 + i * 96, w, i % 2 ? 3 : 7); } } }, [6, 5, 4, 3].map((n, i) => headline(34, 82 + i * 192, 120, n, { size: 120 })).join(""))
    + figure(330, 150, 430, 700, person, { id: "s1", args: { hat: "fedora", tone: 92 }, tint: M.trouble, cell: 5.5, seed: 3 })
    + figure(1230, 170, 420, 682, person, { id: "s3", args: { look: "left", hair: "bob", wear: "dress", tone: 140, skin: 205 }, tint: M.good, cell: 5.5, seed: 5 })
    + piece(690, 270, 560, 590, { id: "bank", origin: "50% 100%" }, match(170, 470, 118, 5) + match(390, 470, 118, -5) + piece(0, 0, 560, 485, {}, cutfig(560, 485, bank, { cell: 6 })))
    + ring(650, 235, 640, 600, { id: "round", z: 4, width: 16 })
    + stamped(700, 440, 540, 170, "CLEARED", { id: "ok", color: M.good, z: 5, rot: -11, line: 13, plate: true })
    + blinds({ x: 700 })
    + layer(1.4, figure(1300, 340, 860, 1398, person, { id: "cop", args: { look: "back", hat: "fedora", tone: 30 }, cell: 9, rot: -3, k: 1.2 }))
    + lamp(900, 470, { r: 800 }) + layer(0, stub(180, 1012, { l: 40, r: -30 })),
  play(s) {
    stubLives(s); s.sway("#cop", { rot: 0.5, y: 3, period: 6 }).sway("#bank", { rot: 0.7, period: 3.4 }).sway("#s1", { rot: 0.35, period: 5.1 });
    s.camera({ x: 965, y: 500, zoom: 1.02 }, { at: 0, for: 0 }).camera({ x: 965, y: 545, zoom: 1.12 }, { at: "bank-0.5", for: 1.3 });
    s.tween("#bank", { y: [0, -26] }, { at: "bank-0.1", for: 0.12, ease: "out" }).tween("#bank", { y: 0 }, { at: "bank+0.02", for: 0.14, ease: "fall" });
    s.enter("#round", { move: "circle", at: "bank+0.15", for: 0.7 }).enter("#ok", { move: "press", at: "innocent-0.05" });
    s.tween("#bank", { scaleY: 0.965 }, { at: "innocent+0.08", for: 0.07, ease: "out" }).tween("#bank", { scaleY: 1 }, { at: "innocent+0.15", for: 0.4, ease: "settle" });
    s.tween("#stub-l", { rot: 118 }, { at: "innocent+0.35", for: 0.3, ease: "over" }).tween("#stub-r", { rot: -118 }, { at: "innocent+0.35", for: 0.3, ease: "over" }).tween("#stub-l", { rot: 40 }, { at: "innocent+1.2", for: 0.35 }).tween("#stub-r", { rot: -30 }, { at: "innocent+1.2", for: 0.35 });
  },
});

scene({
  id: "string", name: "One hour", enter: "yank", tail: 1.35,
  say: ["Then Idris {pulled}pulled one red string.", "It {ended}ended at a clock that was {hour}one hour wrong.", "He set it {right}right.", "[warm] On the next last day, every payment {through}went through."],
  pause: { 2: 0.45, 3: 0.35 }, facts: ["invented sample story"], look: "hour+0.8",
  ground: () => layer(1, board({ seed: 27, crowd: 30, free: [620, 60, 560, 640] })),
  draw: () => clockFace(60, 110, 560, { id: "clock", h: 11, k: 2, lift: 1.8 })
    + [[612, 380, 3, 1], [832, 490, -4, 2], [1050, 350, 2, 3]].map(([x, y, r, i]) => scrap(x, y, 206, 390, { id: "r" + i, stock: "white", zig: "tb", rot: r, seed: 50 + i, lift: 1.5, k: 1.8, paint: (c, w, h) => { greek(c, 24, 34, w - 90, h * 0.42, { seed: i, size: 13, lead: 2 }); greek(c, w - 56, 34, 36, h * 0.42, { seed: i + 5, size: 13, lead: 2, ragged: 0 }); } }, stamped(10, 250, 186, 88, "PAID", { id: "p" + i, color: M.good, rot: -10 + i * 4, line: 7, seed: i })))
      .join("")
    + thread("trail", [[282, 290], [880, 190], [1262, 492]], { sag: 150, width: 9, pins: "mid", z: 7 })
    + figure(1250, 120, 760, 1235, person, { id: "idris", origin: "50% 100%", tint: M.brass, cell: 7, seed: 2, lift: 2.6, args: { look: "left", hair: "curls", beard: true, wear: "shirt", tone: 120, skin: 172, arms: [[-80, 150, -190, 60], [60, 170, -40, 250]] } })
    + scrap(690, 350, 430, 210, { id: "wrong", stock: "slip", torn: "l", rot: -5, seed: 61, lift: 2, pin: [380, 24], k: 2 }, marker(20, 58, 400, "one hour!", { size: 128, color: M.trouble }))
    + ring(186, 196, 168, 142, { id: "eleven", z: 8, width: 11, seed: 6 }) + blinds({ x: 380, y: -300 })
    + lamp(1300, 430, { r: 760 }) + layer(0, stub(180, 1012, { l: 30, r: -30 })),
  play(s) {
    stubLives(s); s.sway("#idris", { rot: 0.35, period: 5.6 });
    s.camera({ x: 1240, y: 520, zoom: 1.34 }, { at: 0, for: 0 }).camera({ x: 1200, y: 510, zoom: 1.4 }, { at: 0.05, for: 2 });
    /* he leans back, the string goes tight, the clock at the other end feels it */
    s.tween("#idris", { rot: -1.6 }, { at: "pulled-0.45", for: 0.35, ease: "soft" }).tween("#idris", { rot: 4 }, { at: "pulled-0.05", for: 0.3, ease: "over" });
    pull(s, "trail", [{ at: "pulled-0.45", for: 0.35, end: [-24, 11] }, { at: "pulled-0.05", for: 0.3, sag: 4, end: [60, -26], pluck: 20 }, { at: "right-0.1", for: 0.3, start: [60, -16], pluck: 9 }]);
    s.sound("string1", "pulled+0.2", { db: 1 });
    s.camera({ x: 520, y: 470, zoom: 1.5 }, { at: "ended-0.5", for: 1.3, ease: "inOut" }).tween("#lamp", { x: -880, y: -10 }, { at: "ended-0.5", for: 1.3, step: 0 });
    s.enter("#wrong", { at: "hour-0.3" }).enter("#eleven", { move: "circle", at: "hour+0.35", for: 0.5 });
    s.tween("#clock-h", { rot: 360 }, { at: "right-0.1", for: 0.3, ease: "over" }).tween("#clock", { rot: [0, 1.6] }, { at: "right-0.1", for: 0.1 }).tween("#clock", { rot: 0 }, { at: "right+0.02", for: 0.7, ease: "settle" }).tween("#idris", { rot: 5 }, { at: "right-0.1", for: 0.3, ease: "over" });
    s.sound("switch1", "right+0.15", { db: 0, rate: 0.9 });
    s.leave("#wrong", { at: "right+0.4" }).hide("#eleven", "right-0.1");
    s.camera({ x: 960, y: 530, zoom: 1.02 }, { at: "line4-0.35", for: 1.5, ease: "inOut" }).tween("#lamp", { x: -430, y: 10, scale: 1.5 }, { at: "line4-0.35", for: 1.5, step: 0 });
    [1, 2, 3].forEach((i) => { s.enter("#r" + i, { move: "flutter", at: `line4+${(i - 1) * 0.42}`, side: i % 2 ? 1 : -1, for: 1.15 + i * 0.08 }).enter("#p" + i, { move: "press", at: `through+${(i - 1) * 0.36}`, db: -i }); });
    s.tween("#stub-l", { rot: 128 }, { at: "through+0.9", for: 0.35, ease: "over" }).tween("#stub-r", { rot: -128 }, { at: "through+0.9", for: 0.35, ease: "over" });
  },
});
