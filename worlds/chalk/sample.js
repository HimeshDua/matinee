/* The sample film of the world "Chalk wall": the gym that was busiest on the day it is closed. Fictional. */
const FLOOR = 790, DAYS = ["M", "T", "W", "T", "F", "S", "S"], WEEK = [3, 4, 3, 5, 4, 4], dayX = (i) => 178 + i * 138;
const stackOf = (c, x, y, n, o = {}) => { const r = rng(x + n); for (let i = 0; i < n; i++) Chalk.plate(c, { x: x + (r() - 0.5) * 12, y: y - i * (o.h ?? 34), w: o.w ?? 112, h: o.h ?? 34, ...o }); };

scene({
  id: "best", name: "The best day",
  say: ["The report said {sunday}Sunday was the {best}best day of the week.", "Which was odd. {gym}The gym is {closed}closed on Sundays."],
  facts: ["Fictional sample story"],
  tail: 0.15, look: "sunday+2.6",
  draw: () =>
    chalk(-60, 0, 2400, 900, { id: "street" }, (c) => { c.shade([[1010, 40], [2390, 10], [2390, 330], [1240, 300]], { color: M.calm, w: 60, gap: 46, press: 0.24, angle: -14 }); Chalk.moon(c, { x: 1180, y: 150, r: 78 }); for (const [x, y, r] of [[1370, 90, 13], [1010, 90, 10], [1690, 60, 11], [1060, 250, 9]]) Chalk.star(c, { x, y, r }); Chalk.floor(c, { y: FLOOR, depth: 0 }); }) +
    chalk(0, 420, 1100, 480, { id: "week" }, (c) => WEEK.forEach((n, i) => { stackOf(c, dayX(i), FLOOR - 420, n); c.text(DAYS[i], dayX(i), FLOOR - 340, 50, { align: "center", w: 7 }); })) +
    chalk(dayX(6) - 60, FLOOR + 20, 120, 80, { id: "sun-letter" }, (c) => c.text("S", 60, 60, 58, { align: "center", color: M.hero, w: 9 })) +
    range(11, (i) => chalk(dayX(6) - 80 + ((i * 7) % 5) - 2, FLOOR - 48 - i * 34, 160, 60, { id: `p${i}`, cls: "pl", seed: i + 2 }, (c) => Chalk.plate(c, { x: 80, y: 48, w: 122, h: 34, color: M.hero, press: 0.8 }))) +
    chalk(dayX(6) - 90, FLOOR - 374 - 142, 180, 150, { id: "cup" }, (c) => Chalk.cup(c, { x: 90, y: 143, s: 132 })) +
    chalk(150, 90, 860, 420, { id: "cheer" }, (c) => { c.text("BEST DAY!", 20, 170, 118, { color: M.hero, w: 15 }); Chalk.arrow(c, [[560, 215], [600, 290], [690, 300], [766, 262]], { color: M.hero, w: 11 }); }) +
    chalk(1230, 130, 1060, 680, { id: "gym", res: 1.5 }, (c) => {
      const F = [[30, 190], [1060, 136], [1060, 664], [30, 660]]; c.hide(F, { round: false }); c.shade(F, { round: false, w: 54, gap: 44, press: 0.2, angle: 82 }); c.line([[30, 664], [30, 190], [1060, 136]], { straight: true, w: 11 }); c.line([[10, 176], [1060, 120]], { w: 9 });
      for (const [x, y] of [[70, 300], [130, 330], [62, 480], [90, 560], [700, 330], [650, 540], [710, 580]]) c.rect(x, y, 54, 24, { w: 4, press: 0.6 });
      const S = [[196, 26], [566, 6], [570, 156], [198, 170]]; c.hide(S, { round: false }); c.fill(S, { round: false, color: M.bad, w: 20, press: 0.72 }); c.poly(S, { w: 9 }); c.cut([[236, 44], [530, 30], [530, 138], [236, 150]], { round: false }); c.text("GYM", 258, 134, 90, { w: 14 });
      const D = [[220, 280], [540, 270], [540, 662], [220, 660]]; c.cut(D, { round: false }); c.shade(D, { round: false, w: 40, gap: 52, press: 0.4, angle: 0 }); c.poly(D, { w: 9 }); for (let i = 1; i < 9; i++) c.line([[222, 278 + i * 43], [538, 272 + i * 43]], { w: 5 }); c.line([[190, 664], [575, 660]], { w: 12 });
      Chalk.padlock(c, { x: 380, y: 566, s: 88 }); }) +
    chalk(1470, 425, 290, 210, { id: "closed", origin: "50% 6px", res: 1.5 }, (c) => { c.line([[60, 74], [145, 10], [228, 72]], { straight: true, w: 5 }); const B = [[12, 74], [276, 66], [280, 168], [14, 176]]; c.hide(B, { round: false }); c.poly(B, { w: 8, color: M.hero }); c.text("CLOSED", 146, 150, 50, { align: "center", w: 8.5 }); }) +
    stub(1752, 1014, { s: 0.72, vars: { arm2: 40, look: -0.8 } }) + layer(1.3, duster(-70, 910, { rot: -3 }) + stick(208, 985, { color: M.bad, rot: 4 })),
  play(s) {
    s.enter("#street", { at: 0.05, for: 1.5 }).enter("#week", { at: 0.5, for: 1.9, sound: false }).enter("#sun-letter", { at: "sunday-0.1", for: 0.35, sound: false });
    s.enter(".pl", { move: "clank", at: "sunday", stagger: 0.12, dust: false, turn: 9 }).enter("#cheer", { at: "best-0.2", for: 1 }).enter("#cup", { move: "clank", at: "sunday+1.75", dist: 300, turn: -14 });
    s.tween("#stub", { "--arm2": 140, "--wide": 1.4 }, { at: "sunday+0.2", for: 0.4 }).tween("#stub", { "--arm2": 60, "--tilt": -9, "--wide": 0 }, { at: "line2", for: 0.5 });
    s.enter("#gym", { at: "line2-0.9", for: 1.5 }).enter("#closed", { move: "hang", at: "closed-0.1", for: 2 });
    s.camera({ x: 1430, y: 604, zoom: 1.24 }, { at: "gym-0.1", for: 1.7 });
    /* the narrator walks along with the camera */
    walkBy(s, "#stub", { at: "gym-0.1", dx: 280, for: 1.6 });
  },
});

const RING = [858, 640, 128, 92];
scene({
  id: "numbers", name: "Lena looks", enter: "travel", board: 1,
  say: ["Lena stood in front of the {numbers}numbers until her tea went cold.", "{saw}Then she saw it."],
  facts: ["Fictional sample story"], pause: { 1: 0.15 }, tail: 0.8, look: "saw+1.1",
  draw: () =>
    chalk(620, -40, 1500, 960, { id: "hours" }, (c) => { Chalk.lamp(c, { x: 560, y: 120, cone: 0 }); [[9, 12], [10, 8], [11, 14], [12, 18], [1, 7]].forEach(([h, n], i) => { const y = 300 + i * 138; c.text(String(h), 330, y, 92, { align: "right", w: 12 }); Chalk.tally(c, { x: 440, y, n, s: 86, color: h === 12 ? M.bad : M.ink }); }); }) +
    chalk(RING[0] - 170, RING[1] - 140, 340, 280, { id: "ring" }, (c) => c.circle(170, 140, RING[2], { ry: RING[3], w: 12, color: M.hero, press: 0.96, from: 180, turn: 400 })) +
    chalk(-40, 10, 1060, 1090, { id: "lena", boil: true, live: true, z: 3, vars: { hx: 560, hy: 420, go: 0, lean: 2, head: 5, wide: 0, sx: 0, cup: 26, cup2: 92 }, origin: "50% 100%" }, (c, k) => { const a = rad(180 + 400 * soft(k.go)), on = k.go > 0 && k.go < 1, tip = on ? [RING[0] + 40 - k.sx + Math.cos(a) * RING[2] - 40, RING[1] - 10 + Math.sin(a) * RING[3] + 52] : [k.hx, k.hy];
      Chalk.person(c, { x: 420, y: 1150, h: 1010, face: 1, reach: tip, arm2: [k.cup, k.cup2], lean: k.lean, head: k.head, hair: "bun", hairColor: M.bad, color: M.hero, mood: k.wide > 0.5 ? "wide" : "open", brow: k.wide > 0.5 ? -0.8 : 0.2, mouth: k.wide > 0.5 ? 0.9 : -0.4,
        hold: (p) => p.line([[14, -26], [46, -60]], { w: 24, color: M.ink, press: 0.98, taper: 0 }),
        hold2: (p) => { const P = [[-26, -58], [70, -60], [62, 30], [-16, 30]]; p.hide(P, { round: false }); p.fill(P, { round: false, color: M.calm, w: 14, press: 0.88 }); p.poly(P, { w: 7 }); const warm = clamp(0.62 - k.t * 0.085); if (warm > 0.06) for (const x of [4, 42]) p.line([0, 1, 2, 3].map((i) => [x + Math.sin(i * 1.7 + k.t * 1.6 + x) * 9, -78 - i * 24]), { w: 8, press: warm }); } }); }) +
    stub(1772, 1014, { s: 0.72, vars: { arm: 24, arm2: 34, look: -0.8 } }) +
    layer(1.4, jar(-60, 740, { rot: -4 })),
  play(s) {
    s.enter("#hours", { at: 0.2, for: 2.5 });
    s.sway("#lena", { rot: 0.4, period: 5.2 });
    s.tween("#lena", { "--head": 11 }, { at: "numbers", for: 0.8 }).tween("#lena", { "--head": -3, "--lean": 13, "--wide": 1, "--cup": -62, "--cup2": 16 }, { at: "saw-0.1", for: 0.4 });
    s.tween("#lena", { x: 230, "--sx": 230 }, { at: "saw", for: 0.5, ease: "inOut" }).tween("#lena", { y: [0, -22] }, { at: "saw", for: 0.25, ease: "out" }).tween("#lena", { y: 0 }, { at: "saw+0.25", for: 0.25, ease: "in" }).sound("chalk-tap2", "saw+0.5", { db: -6 });
    s.tween("#lena", { "--hx": 505, "--hy": 680 }, { at: "saw+0.1", for: 0.45, ease: "over" }).tween("#lena", { "--go": [0, 1] }, { at: "saw+0.6", for: 0.9, ease: "linear" }).tween("#lena", { "--hx": 560, "--hy": 540 }, { at: "saw+1.5", for: 0.4 });
    s.enter("#ring", { at: "saw+0.6", for: 0.9 });
    s.tween("#stub", { "--arm": 40, "--tilt": 7, "--look": 0 }, { at: "numbers+0.8", for: 0.6 }).tween("#stub", { "--arm": 150, "--arm2": 150, "--tilt": 0, "--look": -0.8, "--wide": 1.6 }, { at: "saw+0.1", for: 0.3 });
    s.camera({ x: 985, y: 590, zoom: 1.12 }, { at: "numbers+0.5", for: 3.4 });
  },
});

/* the late crowd: people who are still lifting at midnight */
const late = (c) => { const y = 770;
  Chalk.person(c, { x: 230, y, h: 470, face: -1, hair: "bald", top: "tee", wide: 1.25, color: M.calm, reach: [296, 286], reach2: [156, 292], step: 0.5, mouth: -0.6 }); Chalk.barbell(c, { x: 226, y: 286, w: 350, r: 62, rot: -3 });
  Chalk.person(c, { x: 420, y: y + 10, h: 410, face: -1, hair: "pony", hairColor: M.hero, top: "tee", color: M.ink, arm: [50, 60], arm2: [-20, 14], step: 0.35, lean: 4 });
  Chalk.person(c, { x: 580, y, h: 440, face: 1, hair: "curls", top: "tee", color: M.calm, legs: M.calm, arm: [8, 12], arm2: [100, 60], step: 0.2, hold: (p) => { const B = [[-50, 6], [44, 2], [58, 74], [-60, 78]]; p.hide(B); p.fill(B, { color: M.hero, w: 12, press: 0.8 }); p.line(B, { closed: true, w: 5 }); } }); };

scene({
  id: "line", name: "The line", enter: "circle", circleAt: [818, 596], circleR: 150, board: 2, ledge: false,
  say: ["{midnight}Midnight belonged to the wrong day.", "So she {rub}rubbed out one line.", "And drew one line {again}again."],
  facts: ["Fictional sample story"], pause: { 1: 0.1, 2: 0.35 }, tail: 0.75, look: "again+0.9",
  draw: () =>
    chalk(-60, -20, 2400, 1140, { id: "room" }, (c) => { c.shade([[-10, 806], [2390, 786], [2390, 1140], [-10, 1140]], { round: false, w: 60, gap: 60, press: 0.13, angle: -6 }); c.line([[-20, 800], [1000, 806], [2390, 786]], { w: 9 }); c.text("SAT", 250, 420, 172, { w: 25 }); c.text("SUN", 1652, 420, 172, { w: 25, color: M.calm }); }) +
    chalk(1130, 10, 330, 300, { id: "clock", vars: { m: -8 } }, (c, k) => { c.line([[165, -20], [165, 40]], { w: 7 }); Chalk.clock(c, { x: 165, y: 160, r: 118, h: 12, m: k.m }); }) +
    chalk(850, 20, 780, 820, { id: "late", boil: true, res: 1.25, origin: "50% 96%" }, late) +
    chalk(640, -20, 260, 980, { id: "old" }, (c) => c.line([[170, 0], [160, 410], [164, 826], [70, 980]], { w: 26, color: M.bad, press: 0.96 })) +
    chalk(1420, -20, 260, 980, { id: "new" }, (c) => c.line([[120, 0], [130, 410], [124, 822], [30, 980]], { w: 28, color: M.hero, press: 0.97 })) +
    `<div id="wiper">${cloth(0, 0, { id: "rag", rot: 12 })}${chalk(0, 0, 1000, 1700, { id: "hand1", boil: true, z: 9 }, (c) => Chalk.hand(c, { x: 190, y: 190, rot: 58, arm: 1700, flat: true }))}</div>`.replace('id="hand1"', 'id="hand1" data-grip="190 190"') +
    `<div id="writer">${chalk(0, 0, 1000, 1700, { id: "hand2", boil: true, z: 10 }, (c) => Chalk.hand(c, { x: 200, y: 200, rot: 54, arm: 1700 }))}${stub(0, 0, { id: "stub", s: 1.15, res: 1.4, z: 9, rot: -36, origin: "202px 134px", vars: { arm: 118, arm2: 100, look: -0.7, wide: 1 } })}</div>`.replace('id="hand2"', 'id="hand2" data-grip="108 84"').replace('id="stub"', 'id="stub" data-grip="202 134"'),
  play(s) {
    s.camera({ x: 1290, y: 320, zoom: 1.7 }, { at: 0, for: 0 }).camera({ x: 960, y: 540, zoom: 1 }, { at: "midnight+0.2", for: 1.9 });
    s.tween("#clock", { "--m": 0 }, { at: "midnight-0.1", for: 0.3, ease: "over" }).sound("chalk-tap1", "midnight+0.05");
    s.sway("#late", { rot: 0.5, period: 4.1 });
    s.camera({ x: 830, y: 320, zoom: 1.62 }, { at: "rub-0.8", for: 0.9 }).camera({ x: 850, y: 560, zoom: 1.5 }, { at: "rub+0.15", for: 1.4 });
    s.show("#wiper", "rub-0.75").tween("#wiper", { x: [700, 0], y: [900, 0] }, { at: "rub-0.75", for: 0.7, ease: "out" }).leave("#old", { at: "rub", for: 1.5, with: "#rag, #hand1" }).tween("#wiper", { x: 900, y: 900 }, { at: "rub+1.55", for: 0.6, ease: "in" });
    s.show("#writer", "again-1.5").tween("#writer", { x: [600, 0], y: [1000, 0] }, { at: "again-1.5", for: 0.75, ease: "out" }).enter("#new", { at: "again-0.6", for: 1.5, with: "#hand2, #stub" }).tween("#writer", { x: 700, y: 900 }, { at: "again+1.15", for: 0.7, ease: "in" });
    s.camera({ x: 1400, y: 340, zoom: 1.45 }, { at: "again-1.55", for: 0.95 }).camera({ x: 1400, y: 500, zoom: 1.36 }, { at: "again-0.5", for: 1.3 }).camera({ x: 960, y: 540, zoom: 1 }, { at: "again+0.85", for: 1.2 });
  },
});

const PW = 196, PH = 46, SATX = 860, SUNX = 1290;
scene({
  id: "rest", name: "Sunday sleeps", enter: "cloth", board: 0,
  say: ["Now {saturday}Saturday has its crowd back.", "And Sunday can finally {sleep}sleep."],
  facts: ["Fictional sample story"], tail: 1.0, look: "sleep+1.5",
  draw: () =>
    chalk(-60, -40, 2400, 940, { id: "night" }, (c) => { c.shade([[1060, 60], [2390, 0], [2390, 470], [1330, 560]], { color: M.calm, w: 64, gap: 50, press: 0.24, angle: -14 }); Chalk.moon(c, { x: 1470, y: 220, r: 104 }); for (const [x, y, r] of [[1240, 130, 13], [1660, 130, 12], [1330, 390, 9], [1000, 100, 9]]) Chalk.star(c, { x, y, r }); Chalk.floor(c, { y: 830, depth: 0 }); stackOf(c, SATX + 60, 830, 3, { w: PW, h: PH }); c.text("SAT", SATX + 60, 908, 56, { align: "center", w: 9 }); c.text("SUN", SUNX + 60, 908, 56, { align: "center", w: 9, color: M.calm }); }) +
    chalk(1580, 150, 640, 660, { id: "door" }, (c) => { const F = [[40, 60], [640, 0], [640, 640], [40, 642]]; c.hide(F, { round: false }); c.shade(F, { round: false, w: 54, gap: 44, press: 0.2, angle: 82 }); c.line([[40, 644], [40, 60], [640, 0]], { straight: true, w: 11 }); const D = [[120, 210], [640, 194], [640, 640], [120, 642]]; c.cut(D, { round: false }); for (let i = 0; i < 10; i++) c.line([[122, 212 + i * 44], [640, 200 + i * 44]], { w: 5 }); c.line([[120, 642], [120, 210], [640, 194]], { straight: true, w: 9 }); Chalk.padlock(c, { x: 330, y: 520, s: 104 }); }) +
    chalk(130, 150, 560, 680, { id: "lena", boil: true, z: 3, vars: { arm: 12, elbow: 14, head: 0 }, origin: "50% 100%" }, (c, k) => Chalk.person(c, { x: 270, y: 640, h: 590, arm: [k.arm, k.elbow], arm2: [30, 100], head: k.head, hair: "bun", hairColor: M.bad, mouth: 0.9 })) +
    range(8, (i) => chalk(SUNX - 130 + ((i * 5) % 7) - 3, 790 - 70 - i * PH, 260, 80, { id: `q${i}`, cls: "pq", seed: i + 5, z: 2 }, (c) => Chalk.plate(c, { x: 130, y: 70, w: PW, h: PH, color: M.hero, press: 0.8 }))) +
    chalk(SUNX - 190, 590, 400, 220, { id: "cat", live: true, z: 2 }, (c, k) => Chalk.cat(c, { x: 190, y: 180, s: 300, t: k.t })) +
    ["Z", "Z", "Z"].map((z, i) => chalk(SUNX - 150 - i * 34, 560 - i * 86, 90 + i * 14, 100, { id: `z${i}`, cls: "zz" }, (c) => c.text(z, 16, 80, 40 + i * 14, { color: M.calm, w: 8 }))).join("") +
    stub(400, 1014, { s: 0.72, vars: { arm: 60, look: 0.9 } }) + layer(1.3, duster(1560, 905, { rot: 2 })),
  play(s) {
    for (let j = 0; j < 8; j++) { const from = 7 - j, up = 3 + j, t = s.time("saturday-0.35") + j * 0.17, dy = -(up - from) * PH, top = -330 - (up > from ? (up - from) * PH : 0); s.tween(`#q${from}`, { x: SATX - SUNX }, { at: t, for: 0.42, ease: "linear" }).tween(`#q${from}`, { y: top }, { at: t, for: 0.21, ease: "out" }).tween(`#q${from}`, { y: dy }, { at: t + 0.21, for: 0.21, ease: "fall" }).tween(`#q${from}`, { rot: [0, -360 * 0] }, { at: t, for: 0.42 }).sound(["chalk-clank1", "chalk-clank2", "chalk-clank3"], t + 0.42, { db: -5 }); }
    s.enter("#cat", { at: "sleep-0.9", for: 0.9 }).enter(".zz", { at: "sleep+0.35", stagger: 0.42, for: 0.3, sound: false }).sway(".zz", { x: 7, rot: 4, period: 4.4, stagger: 0.8 });
    s.sway("#lena", { rot: 0.4, period: 5 }).tween("#lena", { "--head": 9, "--arm": 26 }, { at: "sleep", for: 0.7 });
    s.tween("#stub", { "--arm": 160, "--arm2": 150, "--wide": 1.2 }, { at: "saturday", for: 0.35 }).tween("#stub", { "--arm": 34, "--arm2": 24, "--wide": 0 }, { at: "line2", for: 0.5 }).tween("#stub", { "--tilt": 13, "--blink": [0, 1] }, { at: "sleep+0.7", for: 0.8 });
    s.camera({ x: 1050, y: 610, zoom: 1.14 }, { at: "sleep-1.2", for: 3 });
  },
});
