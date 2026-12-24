/* Midnight comic, sample: "Everybody wait". A night kitchen is the app, knocking is a retry, a queue is a queue. */
scene({
  id: "quiet", name: "Two in the morning", lead: 0.4, tail: 0.5, look: 7,
  say: ["[low, close] Two in the {two}morning. Half the {half}city is hungry.", "[flat] And the {app}delivery app {stops}stops answering."],
  facts: ["A made-up story about a made-up food delivery app"],
  draw: () => panel([[36, 34], [1886, 58], [1880, 888], [44, 946]],
    plane(0.12, plain(C.night) + wash(-200, -200, 2320, 900, { from: 1, to: 0.02 }) + art(moon(420, 300, 172) + cloud(120, 380, 620, { seed: 4 }) + cloud(1180, 190, 640, { seed: 7 })))
    + plane(0.35, art(range(13, (i) => { const r = rng(i + 40), h = 220 + r() * 260; return form(box4(-160 + i * 175, 880 - h, 150 + r() * 60, h + 60, 6, i), { fill: C.deep, w: 6 }) + windows(quad([[-140 + i * 175, 900 - h], [-30 + i * 175, 900 - h], [-30 + i * 175, 880], [-140 + i * 175, 880]]), 3, 6, { lit: 0.35, seed: i, off: C.ink, people: 0 }); })))
    + plane(0.7, art(tower(-70, 900, 250, 560, { roof: "tank", seed: 3, pinch: 0.94, side: 110, lit: 0.6 }) + tower(300, 900, 210, 400, { seed: 8, roof: "vents", pinch: 0.94, side: 100, lit: 0.5 }) + tower(1420, 900, 230, 520, { seed: 5, pinch: 0.94, side: -10, roof: "mast", lit: 0.6 }) + tower(1690, 900, 240, 420, { seed: 9, pinch: 0.94, side: 90, roof: "tank", lit: 0.5 }) + clockTower(745, 900, 176, 640, { hour: 2, min: 0 })))
    + plane(1, art(`<path d="M-300 826L2300 800V1200H-300Z" fill="${C.ink}"/><g id="pool"><path d="M880 838L1210 832L1330 960L760 990Z" fill="${C.light}"/><path d="M880 838L1210 832L1330 960L760 990Z" fill="${tone("ink", 2)}"/></g>` + kitchen(1130, 850, 0.9)))
    + plane(1.35, art(form(quad([[-200, 1200], [-200, 700], [380, 742], [396, 1200]]), { fill: C.ink, w: 7, line: C.night }) + form(box4(110, 610, 90, 120, 4), { fill: C.ink, w: 7, line: C.night }) + form(quad([[1480, 1200], [1500, 716], [2200, 676], [2200, 1200]]), { fill: C.ink, w: 7, line: C.night }) + brush([[1790, 700], [1792, 520]], { w: 14, ends: "none" }) + brush([[1730, 560], [1856, 540]], { w: 10 })) + blot(1640, 712, 0.92, { flip: false })),
    { id: "p1", out: sfx(410, 700, "CLUNK!", { id: "clunk", size: 205, fill: C.light, grow: 0.8 }) }),
  play(s) {
    pan(s, "#p1", { x: 760, y: 330, zoom: 1.75, rot: -3 }, { at: 0, for: 0 });
    pan(s, "#p1", { x: 960, y: 540, zoom: 1.02, rot: -1 }, { at: "half-0.5", for: 1.7 });
    pan(s, "#p1", { x: 1040, y: 640, zoom: 1.3, rot: 2.5 }, { at: "app-0.3", for: 1.1 });
    s.tween("#clock-m", { rot: [-6, 0] }, { at: "two-0.35", for: 0.12, ease: "over", step: 0 }).sound("switch3", "two-0.3");
    s.tween("#kitchen-shutter", { y: [0, 154] }, { at: "stops-0.05", for: 0.16, ease: "fall", step: 0 });
    s.enter("#clunk", { move: "thud", at: "stops-0.1", sound: "slam1", db: 2 }); s.hide("#pool", "stops+0.1");
    shake(s, "#p1", "stops+0.11", { px: 20 });
    [3, 1, 5, 0, 4, 2].forEach((g, i) => s.hide(`.lit${g}`, `stops+${(0.45 + i * 0.13).toFixed(2)}`)); s.sound("switch1", "stops+0.45", { db: -4 }).sound("switch2", "stops+0.84", { db: -6 });
    s.set(".pupils", { x: 7 }, { at: "app" }); s.set(".pupils", { x: -5, y: 4 }, { at: "stops+0.2" });
    alive(s, "#blot");
  },
});

scene({
  id: "knock", name: "Knock harder", enter: "punch", tail: 0.4, look: "line2.end",
  say: ["[faster] A phone that gets no answer {knock}knocks again. {harder}Harder.", "[quiet, amazed] Nobody means harm. But the {crowd}crowd at the door {attack}is the attack."],
  draw: () => {
    const f = (o) => figure({ ...o, w: 7 });
    return panel([[34, 30], [1262, 52], [980, 948], [40, 918]], plane(1, art(planks(-60, -40, 660, 1100, { boards: 4, seed: 3 }) + `<rect x="604" y="-60" width="900" height="1200" fill="${C.night}"/>`) + wash(604, -60, 800, 1140, { from: 0.05, to: 0.9, angle: 60 }) + art(streaks(640, 60, 900, 800, { n: 22, thick: 16, rot: 16, color: C.paper, seed: 8 }))) + `<div class="fill" id="bang">${art(burst(470, 420, 330, { fill: C.light, seed: 6, w: 13 }) + burst(470, 420, 190, { fill: C.paper, seed: 9, w: 0 }))}</div>` + art(put(476, 410, 1.12, phoneHand(), { id: "hand" })), { id: "a", out: sfx(850, 170, "KNOCK", { id: "k1", size: 170, fill: C.light, rot: 4, grow: 1.4 }) })
    + blot(1600, 850, 1.95, { flip: true, ground: true })
    + panel([[1322, 52], [1888, 30], [1884, 940], [1046, 948]], plane(1, plain(C.hot) + art(speed(1250, 560, { r0: 330, n: 60, color: C.ink, w: 0.03 }) + form(quad([[930, 200], [1236, 190], [1180, 1100], [900, 1100]]), { fill: C.deep, w: 12, shade: "ink", by: 60 }) + put(1740, 1120, 1.9, f({ pose: "knock", prop: "phone", hair: "hood", shirt: C.night }), { flip: true, id: "f2" }) + put(1490, 1170, 1.9, f({ pose: "knock", prop: "phone", hair: "cap", shirt: C.light }), { flip: true, id: "f1" }))), { id: "b", out: sfx(1600, 168, "BAM!", { id: "k2", size: 170, fill: C.light, rot: -8 }) })
    + panel([[30, 60], [1892, 26], [1886, 900], [36, 950]],
      plane(0.4, `<div class="fill" id="calm">${plain(C.night)}${wash(-100, -60, 2120, 760, { from: 0.95, to: 0.05 })}</div><div class="fill" id="rage">${plain(C.hot)}${art(speed(1010, 330, { r0: 300, n: 90, w: 0.03, r1: 1700 }))}</div>`)
      + plane(0.7, art(kitchen(1010, 640, 1.06, { id: "k" })))
      + plane(1, art(crowd(-80, 960, 2100, { rows: 4, k: 0.92, seed: 5, phones: 0.62, rise: 88 }))),
      { id: "c", out: sfx(350, 215, "KNOCK", { id: "k3", size: 125, fill: C.light, rot: -14 }) + sfx(1520, 165, "KNOCK", { id: "k4", size: 130, fill: C.paper, rot: 9 }) + sfx(1640, 420, "BAM", { id: "k5", size: 160, fill: C.light, rot: -6 }) });
  },
  play(s) {
    s.set("#k-shutter", { y: 154 }, { at: 0 });
    for (const [i, t] of [[0, s.time("knock-0.95")], [1, s.time("knock")]]) { strike(s, "#hand", t, { dx: 120, dy: 46, db: i * 2 }); s.show("#bang", t); s.hide("#bang", t + 0.3); shake(s, "#a .cut", t, { px: 10 + i * 8, n: 3 }); }
    s.enter("#k1", { move: "pop", at: "knock", sound: false });
    alive(s, "#blot"); s.set(".pupils", { x: 6, y: 1 }, { at: 0 }); s.set("#blot", { y: 10, scaleY: 0.92 }, { at: "knock" }); s.set("#blot", { y: 0, scaleY: 1 }, { at: "knock+0.17" }); s.leave("#blot", { move: "snatch", to: "right", at: "harder-0.36", sound: false });
    s.enter("#b", { move: "slam", at: "harder-0.25", db: -2 }); s.enter("#k2", { move: "pop", at: "harder+0.08", sound: false });
    strike(s, "#f1", "harder+0.1", { dx: 60, n: 3, every: 0.42, db: 2 }); strike(s, "#f2", "harder+0.28", { dx: 44, n: 3, every: 0.46, db: -2 });
    s.enter("#c", { move: "slam", from: "bottom", at: "line2+0.35", db: 1 }); s.hide("#a", "line2+0.6"); s.hide("#b", "line2+0.6");
    pan(s, "#c", { x: 1010, y: 500, zoom: 1.02, rot: 3 }, { at: 0, for: 0 }); pan(s, "#c", { x: 1010, y: 430, zoom: 1.16, rot: -2 }, { at: "line2+0.6", for: 3.4 });
    range(4, (i) => { s.sway(`#crowd-${i}`, { y: 9, x: 5, period: 0.9 + i * 0.23, step: 12 }); return ""; });
    s.show("#rage", "attack-0.1"); s.sound("punch1", "attack-0.1", { db: 1 }); shake(s, "#c", "attack-0.1", { px: 26, n: 7 });
    s.enter("#k3", { move: "pop", at: "crowd", sound: "knock1", db: 2 }); s.enter("#k4", { move: "pop", at: "crowd+0.35", sound: "knock2", db: 3 }); s.enter("#k5", { move: "slam", at: "attack-0.2", sound: "knock3", db: 4 });
  },
});

scene({
  id: "wait", name: "She tells them to wait", enter: "slash", tail: 0.5, look: 7.6,
  say: ["[tense] \"Let us {shout}in!\" they shout.", "[steady] Rosa does the thing nobody {expects}expects.", "[calm, firm] She tells them all to {wait}wait."],
  facts: ["Rosa is made up"],
  draw: () => panel([[250, 30], [1890, 52], [1882, 900], [36, 950]],
    plane(0.8, plain(C.ink) + art(form(quad([[640, -80], [1500, -80], [1520, 1200], [620, 1200]]), { fill: C.light, w: 0 }) + `<g>${range(4, (i) => brush([[760 + i * 74, -40], [760 + i * 74, 110 + (i % 2) * 40]], { w: 9, ends: "none" }) + flat(ring(760 + i * 74, 150 + (i % 2) * 40, 34, 10, 0.8)))}</g>`) + wash(640, -60, 870, 1140, { color: C.hot, from: 0, to: 0.62, angle: 20 }) + `<div class="fill" id="force">${art(speed(1010, 330, { r0: 420, n: 80, color: C.paper, w: 0.026 }))}</div>` + art(form(quad([[1490, -100], [1640, -100], [1660, 1200], [1510, 1200]]), { fill: C.hot, w: 16, shade: "ink", by: 40 }) + form(quad([[520, -100], [650, -100], [636, 1200], [500, 1200]]), { fill: C.deep, w: 14, shade: "ink", by: 30 }) + planks(1660, -60, 420, 1240, { boards: 3, seed: 6 }))),
    { id: "p", fill: C.ink, out: art(`<clipPath id="under"><path d="M-50 -400H2000V906L1882 902L36 952L-50 955Z"/></clipPath><g clip-path="url(#under)">` + put(1120, 440, 0.94, rosa({ pose: "door", mood: "worried", id: "r1" }), { id: "rA" }) + put(1120, 440, 0.94, rosa({ pose: "arms", mood: "calm", id: "r2" }), { id: "rB" }) + put(1140, 482, 0.98, rosa({ pose: "halt", mood: "firm", id: "r3" }), { id: "rC" }) + `<g id="loud">${crowd(120, 1010, 1900, { rows: 2, k: 0.95, seed: 12, phones: 0.75, id: "cl", back: C.ink })}</g><g id="hush">${crowd(120, 1080, 1900, { rows: 2, k: 0.95, seed: 12, phones: 0, id: "ch", back: C.ink })}</g></g>`) })
    + balloon(420, 220, 520, 230, "Let us in!", { id: "b1", shout: true, size: 78, tail: [60, 330], rot: -5 }) + balloon(1640, 190, 360, 190, "Open up!", { id: "b2", shout: true, size: 58, tail: [-40, 330], rot: 5, fill: C.light })
    + sfx(405, 640, "WAIT", { id: "w", size: 205, fill: C.hot, rot: -9, grow: 1.12, arc: 0.12 }) ,
  play(s) {
    poses(s, { "#rA": 0, "#rB": "expects-0.35", "#rC": "wait-0.06" }); poses(s, { "#loud": 0, "#hush": "wait+0.16" });
    s.enter("#b1", { move: "pop", at: "line1+0.05" }); s.enter("#b2", { move: "snap", from: "right", at: "shout+0.35" }); s.leave("#b1", { move: "gulp", at: "expects-0.3" }); s.leave("#b2", { move: "gulp", at: "expects-0.2", sound: false });
    range(2, (i) => { s.sway(`#cl-${i}`, { y: 14, x: 6, period: 0.62 + i * 0.13, step: 12 }); return ""; }); s.sway("#ch-1", { y: 3, period: 4 });
    s.sound(["knock1", "knock2", "knock3"], "line1+0.4", { db: -3 }).sound(["knock2"], "line1+0.8", { db: -4 }).sound("knock3", "line1+1.3", { db: -3 });
    s.sway("#r2-head", { rot: 1.6, period: 4 }); s.sway("#r3-head", { rot: 1.2, period: 5 }); s.set("#r1-head", { rot: -7 }, { at: "shout" }); s.set("#r1-head", { rot: 5 }, { at: "shout+0.5" });
    s.show("#force", "wait-0.06"); s.enter("#w", { move: "stepout", at: "wait-0.12", sound: "slam1", db: 2 }); s.sound("slash1", "wait-0.1", { db: -4 });
    shake(s, "#p .cut", "wait", { px: 18 });
  },
});

scene({
  id: "lights", name: "One by one", enter: "page", tail: 1.1, look: 9,
  say: ["[soft] In the quiet, the kitchen {catches}catches up.", "[warm] One by {one}one, the {lights}lights come back."],
  draw: () => panel([[34, 60], [1888, 30], [1884, 890], [40, 946]],
    plane(0.15, plain(C.night) + wash(-200, -160, 2320, 760, { from: 0.9, to: 0 }) + art(moon(1010, 190, 120)))
    + plane(0.5, art([[-120, 300, 560, "tank", 3], [270, 250, 440, "vents", 6], [600, 230, 620, "mast", 11], [1500, 330, 660, "tank", 15]].map(([x, w, h, roof, seed]) => tower(x, 850, w, h, { roof, seed, side: 90, lit: 0.62, vx: 900, pinch: 0.86, cols: 4, rows: Math.round(h / 95) })).join("")))
    + plane(1, art(`<path d="M-300 806L2300 788V1200H-300Z" fill="${C.ink}"/><path d="M-300 828L2300 810V1200H-300Z" fill="${C.night}"/><path d="M-300 828L2300 810V1200H-300Z" fill="${tone("ink", 2)}"/>` + `<g id="spill"><path d="M1090 838L1560 830L1500 1010L640 1010Z" fill="${C.light}"/><path d="M1090 838L1560 830L1500 1010L640 1010Z" fill="${tone("ink", 1)}"/></g>` + kitchen(1420, 838, 1.16, { id: "kt" })
      + [["phone", "cap", C.hot], ["stand", "long", C.night], ["stand", "hat", C.paper], ["sit", "hood", C.hot], ["stand", "short", C.light], ].map(([pose, hair, shirt], i) => { const x = 120 + i * 150; return `<path d="M${x - 24} 868L${x + 30} 868L${x - 110} 960L${x - 210} 960Z" fill="${C.ink}"/>` + put(x, 872 - (i % 2) * 8, 0.92 + (i % 3) * 0.05, figure({ pose, hair, shirt, prop: pose === "phone" ? "phone" : undefined, seed: i }), { id: `q${i}` }); }).join("")
      + put(1112, 886, 1.06, figure({ pose: "offer", hair: "bun", shirt: C.paper, prop: "bowl", legs: C.hot }), { flip: true, id: "ro" }) + put(1112, 886, 1.06, figure({ pose: "stand", hair: "bun", shirt: C.paper, legs: C.hot }), { flip: true, id: "ro2" })
      + `<path d="M880 868L950 868L790 966L680 966Z" fill="${C.ink}"/>` + put(906, 880, 0.98, figure({ pose: "stand", hair: "bun", shirt: C.night }), { id: "g1" }) + put(906, 880, 0.98, figure({ pose: "offer", hair: "bun", shirt: C.night, prop: "bowl" }), { id: "g2" })) + steam(1350, 560, 190, { color: C.paper }))
    + plane(1.4, art(put(1790, 1130, 1.75, figure({ pose: "sit", hair: "hat", prop: "bowl", flat: C.ink, rim: C.light, w: 4 }), { flip: true }))),
    { id: "p", out: blot(1690, 412, 0.8, { pose: "sit" }) + blot(1690, 412, 0.8, { pose: "sleep", id: "zz" }) }),
  play(s) {
    pan(s, "#p", { x: 1180, y: 640, zoom: 1.3 }, { at: 0, for: 0 }); pan(s, "#p", { x: 960, y: 540, zoom: 1.0 }, { at: "one-0.9", for: 2 });
    poses(s, { "#g1": 0, "#g2": "catches+0.1" }); poses(s, { "#ro": 0, "#ro2": "catches+0.1" }); s.sound("switch3", "catches+0.1", { db: -4 });
    [2, 0, 4, 1, 5, 3].forEach((g, i) => { s.show(`.lit${g}`, s.time("lights-0.1") + i * 0.36); s.sound(["switch1", "switch2", "switch3"], s.time("lights-0.1") + i * 0.36, { db: -5 - i * 0.6, pan: -0.5 + i * 0.2 }); });
    range(5, (i) => { s.sway(`#q${i}`, { rot: 0.9, period: 3.2 + i * 0.4, step: 8 }); return ""; }); s.sway("#ro", { rot: 1.1, period: 3 });
    alive(s, "#blot"); s.hide("#blot", "end-1.6"); s.show("#zz", "end-1.6"); s.sway("#zz .b-tail", { rot: 3, period: 4 });
  },
});
