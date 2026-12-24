/* A town gate stands for the front door of a booking app. The story is made up. */
const ada = (o = {}) => person({ hair: "bun", dress: "coat", lace: "leaf", ...o });
const keeper = (o = {}) => person({ hat: "cap", dress: "jacket", belly: 0.75, beard: "mustache", lace: "diamond", ...o });
const topHat = (o = {}) => person({ hat: "top", dress: "jacket", belly: 0.2, lace: "dot", ...o });
const braids = (o = {}) => person({ hair: "braid", dress: "gown", lace: "leaf", size: 0.94, hold: basket(), ...o });
const child = (o = {}) => person({ size: 0.58, head: 1.35, hair: "curls", dress: "smock", lace: "dot", hold: balloon(), ...o });
const traveller = (o = {}) => person({ hat: "straw", dress: "robe", lace: "stripe", beard: "long", size: 0.98, hold: suitcase(), ...o });

/* wide: the queue in front of the closed gate */
scene({
  id: "gate", name: "Nobody gets in", light: { lamp: "calm", x: 780, y: 480, r: 1250 }, look: 6,
  say: ["On Tuesday, the {door}door of a booking app let nobody in.", "People {knock}knocked. They knocked {again}again."],
  facts: ["Made up for this sample"],
  draw: () =>
    tissue(0.25, 0.14, town({ y: 720, seed: 4, low: 120, high: 330 })) +
    tissue(0.45, 0.26, town({ y: 800, seed: 9, low: 50, high: 170 })) +
    tissue(0.7, 0.42, hills({ y: 850, amp: 22, seed: 3 }) + at(300, 870, tree(620, { seed: 5 })) + at(1090, 880, tree(480, { kind: "poplar", seed: 3 }))) +
    tissue(1, 0.72, wall({ from: 1215, top: 318, seed: 2, stones: 1.6, arch: { x: 1540, y: 905, w: 430, h: 550 } }), { blur: 0 }) +
    put(1540, 904, gate(430, 550), { id: "gate" }) + put(1540, 40, sign(400, "Bookings", { size: 72 }), { id: "sign" }) +
    layer(1, svg(1920, 1080, ground())) +
    put(1215, FLOOR, topHat({ pose: "knock" }), { id: "p1" }) +
    put(985, FLOOR, braids({ pose: "wait" }), { id: "p2" }) +
    put(805, FLOOR, child({ pose: { armF: -130, foreF: -20, head: -10 } }), { id: "p3" }) +
    put(600, FLOOR, traveller({ pose: { ...POSES.tired, body: 7, head: 8 } }), { id: "p4" }) +
    layer(1.4, baked(-300, -200, 1100, 700, at(-230, -30, branch(820, { seed: 3 }), 1, 14), { blur: 4 })) +
    narrator(210),
  play(s) {
    liveKnuckles(s, "#kn"); s.enter("#kn", { move: "rise", at: 0 });
    s.enter("#sign", { move: "hang", at: 0.35 });
    s.enter("#p1", { at: "door-1", for: 0.9 }); s.enter("#p2,#p3,#p4", { at: "door-0.3", stagger: 0.32 });
    knock(s, "#p1", { at: "knock", times: 3 }); knock(s, "#p1", { at: "again", times: 4, db: 2 });
    s.tween("#gate .leafL,#gate .leafR", { skewY: [0, 0.7] }, { at: "again", for: 0.1 }).tween("#gate .leafL,#gate .leafR", { skewY: 0 }, { at: "again+0.1", for: 0.5, ease: "settle" });
    s.tween("#p2 .head", { rot: -8 }, { at: "again", for: 0.4 });
    s.sway("#p2 .head", { rot: 3, period: 4.4 }).sway("#p3 .heldF", { rot: 5, period: 3.6 }).sway("#p4 .body", { rot: 1.6, period: 6 });
    perk(s, "#kn", "again");
    s.camera({ x: 1070, y: 555, zoom: 1.1 }, { at: 1, for: 8 });
  },
});

/* very close: the hand and the two keys */
scene({
  id: "keys", name: "Two keys", enter: "hand", light: { lamp: "trouble", x: 1240, y: 480, r: 1080 }, look: 4.2,
  say: ["The gatekeeper had two keys. They looked the {same}same.", "He picked one. It did not {turn}turn."],
  facts: ["Made up for this sample"],
  draw: () =>
    tissue(0.4, 0.3, at(1700, 1160, gate(1240, 1500)), { blur: 4 }) +
    put(300, 1640, keeper({ size: 2.6, pose: { head: 5, body: 3, armF: 20, foreF: -6 }, rod: false }), { id: "man" }) +
    put(1210, 330, wire("M0 0a46 46 0 1 1 -1 0", 10) + joint("k2", -34, 80, 13, at(-34, 74, key({ len: 235 }), 1.4)) + joint("k1", 34, 80, -13, at(34, 74, key({ len: 235 }), 1.4)), { id: "ring" }) +
    put(1210, 330, pinchHand(), { id: "hand" }) +
    narrator(1720, { flip: true }),
  play(s) {
    liveKnuckles(s, "#kn");
    s.sway("#man .head", { rot: 1.5, period: 5 }).sway("#ring .k1", { rot: 1.6, period: 3.4 }).sway("#ring .k2", { rot: 1.4, period: 2.9 });
    s.sound(["key1", "key2", "key3"], "in", { db: -6 });
    /* one swings in front of the other: the same shape, tooth for tooth */
    s.tween("#ring .k2", { rot: -13, x: 68 }, { at: "same-0.45", for: 0.5, ease: "in" }).tween("#ring .k2", { rot: 12, x: 0 }, { at: "same+0.75", for: 1.2, ease: "settle" }).sound("key2", "same", { db: -2 });
    for (const [i, a] of [-9, 7, -7, 5, 0].entries()) { s.tween("#ring", { rot: a * 1.6 }, { at: s.time("turn") + i * 0.13, for: 0.12 }).tween("#hand", { rot: a * 0.35 }, { at: s.time("turn") + i * 0.13, for: 0.12 }); if (i % 2 === 0) s.sound(["key1", "key3", "key2"], s.time("turn") + i * 0.13, { db: -3 - i }); }
    s.tween("#man .head", { rot: 17 }, { at: "turn+0.6", for: 0.6, ease: "over" });
    perk(s, "#kn", "same");
    s.camera({ x: 1130, y: 560, zoom: 1.12 }, { at: "in", for: 6 });
  },
});

/* medium: Ada in the dark with a lantern */
const HOOKS = [[60, 236, "ring", 2, 170], [235, 262, "heart", 3, 190], [420, 232, "crown", 1, 150], [600, 266, "ring", 4, 215], [775, 240, "heart", 2, 160], [950, 262, "crown", 3, 200], [1310, 240, "ring", 3, 180], [1480, 262, "crown", 2, 215], [1660, 236, "heart", 4, 165], [1840, 262, "ring", 1, 195], [2010, 240, "crown", 4, 170]];
scene({
  id: "wall", name: "Ada walks the wall", enter: "part", light: { lamp: "search", x: 1100, y: 480, r: 1300 }, look: 7,
  say: ["So Ada took a {lantern}lantern and walked the wall.", "There it was: the {old}old key, still hanging.", "She took it {down}down."],
  facts: ["Made up for this sample"],
  draw: () =>
    tissue(0.8, 0.4, wall({ top: -260, teeth: false, seed: 6, stones: 1.7 }), { blur: 0 }) +
    layer(1, svg(1920, 1080, card("M-300 176L700 168L1500 178L2220 170V196L1400 202L600 194L-300 200Z"))) +
    HOOKS.map(([x, y, bow, bit, len], i) => put(x, y, at(0, 0, hook(66)) + at(8, 4, key({ bow, bit, len }), 1.15), { id: "h" + i, cls: "hk" })).join("") +
    put(1160, 246, at(0, 0, hook(66)), {}) + put(1168, 250, key({ len: 235 }), { id: "oldkey", scale: 1.15 }) + put(1096, 200, web(120), { id: "web" }) +
    night(500, 560, { id: "dark", r: 330, shade: 0.4 }) +
    put(250, 1240, ada({ size: 1.5, pose: { body: 3, head: -8, armF: -118, foreF: -24, armB: 14, foreB: -22 }, hold: lantern(), holdBack: `<g id="got">${at(0, 0, key({ len: 235 }), 0.77)}</g>` }), { id: "ada" }) +
    layer(1.6, baked(-300, -200, 2600, 760, at(150, -170, key({ bow: "heart", bit: 3, len: 230 }), 2.3) + at(1690, -230, key({ bow: "crown", len: 210 }), 2.3), { blur: 9, seed: 2 })) +
    narrator(1700, { flip: true }),
  play(s) {
    s.hide("#got", 0);
    walk(s, "#ada", { at: 0.4, x: 610, steps: 9, for: s.time("old") - 0.7, with: "#dark" });
    s.sway("#ada .heldF", { rot: 5, period: 1.7 }).sway("#ada .head", { rot: 2, period: 4 });
    s.sway("#oldkey", { rot: 1.5, period: 4.2 });
    s.enter("#kn", { move: "rise", at: "old-0.5" }); liveKnuckles(s, "#kn"); perk(s, "#kn", "old+0.2");
    s.tween("#ada .head", { rot: -24 }, { at: "old-0.1", for: 0.35, ease: "out" });
    /* the hand goes up, the key comes off, the cobweb lets go */
    pose(s, "#ada", { armF: -79, foreF: -24 }, { at: "old-0.55", for: 0.6, ease: "soft" }).tween("#dark", { y: 60, x: 660, scale: 1.14 }, { at: "old-0.5", for: 0.7, ease: "soft" });
    pose(s, "#ada", { armB: -125, foreB: -10 }, { at: "down-0.9", for: 0.6 });
    s.hide("#oldkey", "down").show("#got", "down").sound("key3", "down", { db: -1 });
    s.tween("#web", { rot: 70, opacity: 0, y: 160 }, { at: "down", for: 0.9, ease: "in" });
    pose(s, "#ada", { armB: -138, foreB: -18 }, { at: "down+0.1", for: 0.7 }).tween("#ada .head", { rot: -30 }, { at: "down+0.2", for: 0.6, ease: "over" });
    s.camera({ x: 860, y: 540, zoom: 1.12 }, { at: 0, for: 0 }).camera({ x: 1080, y: 520, zoom: 1.12 }, { at: 0.4, for: 5.5 });
  },
});

/* wide again, now from inside: the gate opens on the evening */
scene({
  id: "open", name: "The gate stands open", enter: "swing", tail: 1, light: { lamp: "joy", x: 960, y: 600, r: 1150 }, look: 6,
  say: ["By evening, the gate stood {open}open.", "The gatekeeper has {one}one key now."],
  facts: ["Made up for this sample"],
  draw: () =>
    tissue(0.2, 0.13, hills({ y: 640, amp: 60, seed: 8 })) + tissue(0.35, 0.24, town({ y: 760, seed: 14, low: 60, high: 190 })) +
    tissue(0.6, 0.38, hills({ y: 838, amp: 14, seed: 5 }) + at(520, 850, tree(430, { seed: 9 })) + at(1420, 850, tree(400, { kind: "poplar", seed: 4 })) + at(1500, 850, tree(330, { kind: "poplar", seed: 6 }))) +
    layer(0.9, put(150, 872, topHat({ size: 0.62, pose: "walk" }), { id: "p1" }) + put(230, 872, braids({ size: 0.58, pose: "wait" }), { id: "p2" }) + put(30, 872, child({ size: 0.38, pose: { armF: -130, foreF: -20, head: -10 } }), { id: "p3" }), { style: "opacity:.86" }) +
    layer(1, svg(1920, 1080, ground())) +
    put(960, 906, gate(1480, 996), { id: "gate" }) +
    layer(1.05, svg(1920, 1080, card(`M-300 -300H2220V1290H-300Z`, archD(960, 912, 1490, 1004) + [70, 1850].map((x) => hole.petals(x, 330, 78, 8) + hole.petals(x, 620, 52, 6) + hole.leaf(x, 440, 90, 15, 90) + hole.leaf(x, 160, 70, 12, 90)).join("")) + card(`M-300 ${FLOOR + 6}H2220V1290H-300Z`))) +
    put(700, FLOOR, ada({ pose: "stand", size: 0.98, hold: lantern({ on: false }) }), { id: "ada" }) + put(840, FLOOR, cat({ size: 0.72 }), { id: "cat" }) +
    put(1370, FLOOR, keeper({ flip: true, pose: { ...POSES.carry, body: 0 }, hold: key({ len: 235 }) }), { id: "man" }) +
    narrator(490, { size: 0.9 }),
  play(s) {
    openGate(s, "#gate", { at: "open-0.7", for: 1.5 });
    liveKnuckles(s, "#kn");
    s.sway("#cat .tail", { rot: 9, period: 3.1 }).sway("#ada .heldF", { rot: 3, period: 3.3 }).sway("#p3 .heldF", { rot: 5, period: 2.7 }).sway("#man .heldF", { rot: 5, period: 2.6 });
    walk(s, "#p1", { at: "open", x: 900, steps: 12, for: 4.8, sound: false }); walk(s, "#p2", { at: "open+0.2", x: 1400, steps: 16, for: 5.6, sound: false }); walk(s, "#p3", { at: "open+0.1", x: 910, steps: 16, for: 5.2, sound: false });
    /* they come on only when the doors are out of the way: black needs light behind it */
    s.enter("#ada", { at: "open+0.25", from: "left", dist: 760 }).enter("#man", { at: "open+0.4", from: "right", dist: 760 }).enter("#cat", { move: "rise", at: "open+0.9", dist: 260 }).enter("#kn", { move: "rise", at: "open+0.6" });
    s.tween("#ada .head", { rot: -10 }, { at: "one", for: 0.6, ease: "over" });
    pose(s, "#man", { armF: -96, foreF: -34 }, { at: "one-0.35", for: 0.45 }); s.sound("key1", "one", { db: -1 }).tween("#man .head", { rot: -12 }, { at: "one-0.2", for: 0.5, ease: "over" });
    perk(s, "#kn", "one");
    s.camera({ x: 960, y: 560, zoom: 1.1 }, { at: 0, for: 0 }).camera({ x: 960, y: 540, zoom: 1 }, { at: 0.5, for: 6 });
  },
});
