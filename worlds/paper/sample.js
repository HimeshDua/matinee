/* "The letter that went out twice": a fictional sample for the world "Paper desk". */

/* letters that fall over the street: where they land, how big they look, how far away */
const DROPS = [[250, 480, 84, 0], [575, 452, 74, 0.12], [905, 500, 92, 0.2], [1180, 430, 66, 0.05]];

scene({
  id: "street", name: "Twice", enter: "unfold", ground: false, lead: 0.1, tail: 0.8,
  say: [
    "[warm, like the start of a bedtime story] A small dentist app sent {first}everyone a reminder.",
    "[dry] Then it sent {again}everyone the same one.",
  ],
  facts: ["Fictional sample story"],
  look: "again+1.6",
  draw: () =>
    layer(0.12, backdrop(C.ground, 1) + full(put(1530, 210, cut(disc(118, 4), C.gold, { lift: 0.7 })))) +
    layer(0.25, full(`<g id="cloudA">${put(420, 170, cloud(330, C.cloud, 2))}</g><g id="cloudB">${put(1130, 120, cloud(230, C.cloud, 5))}</g>`)) +
    layer(0.45, full(ridge([[-220, 470], [200, 400], [640, 440], [1060, 360], [1500, 420], [2140, 330]], C.far, { seed: 6 }) + put(120, 440, tree(120, C.mid)) + put(745, 440, tree(150, C.mid)) + put(1330, 400, tree(130, C.mid)) + put(1010, 390, tree(96, C.mid)))) +
    layer(0.7, full(
      put(250, 640, house(190, 150, C.paper, { roof: C.hot, door: C.near, seed: 3, lean: -0.1 })) + put(575, 612, house(140, 190, C.gold, { roof: C.near, door: C.hot, seed: 5, roofH: 90 })) + put(905, 650, house(230, 120, shade(C.cloth[0], 0.1), { roof: C.deep, door: C.paper, seed: 8, lean: 0.16 })) + put(1180, 600, house(120, 150, C.paper, { roof: C.mid, door: C.hot, seed: 9, roofH: 110 })) +
      ridge([[-220, 640], [250, 612], [600, 590], [930, 622], [1200, 580], [1600, 610], [2140, 560]], C.mid, { seed: 9 }) + put(420, 640, tree(130, C.near)) + put(760, 650, tree(90, C.near)) + put(1075, 625, tree(110, C.near)))) +
    layer(0.8, full(DROPS.map(([x, y, w], i) => put(x, y + 120, envelope(w, { id: `a${i}`, cls: "one", seed: i + 2 }), { rot: [-7, 5, -3, 8][i] }) + put(x + 26, y + 96, envelope(w, { id: `b${i}`, cls: "two", seed: i + 7 }), { rot: [9, -8, 12, -6][i] })).join(""))) +
    layer(1, full(
      ridge([[-220, 830], [300, 800], [900, 850], [1300, 800], [2140, 760]], C.near, { seed: 13, lift: 1.3 }) +
      `<g id="path">${cut(Kit.smooth([[1500, 930], [1250, 950], [930, 1010], [700, 1130], [1330, 1130], [1560, 1040], [1660, 950]]), shade(C.gold, 0.25), { lift: 0.3 })}</g>` +
      /* the near house, cropped by the frame, with its open door */
      put(1700, 905, cut(edgePath(620, 1000, "", 4), C.paper, { lift: 1.4 }).replace("<g>", `<g transform="translate(-200 -1000)">`) + cut(edgePath(270, 520, "", 6), blend(C.gold, C.paper, 0.35), { lift: 0.2 }).replace("<g>", `<g transform="translate(-160 -500)">`) + `<path d="${poly([[-160, -500], [110, -500], [110, -470], [-128, -470], [-128, 0], [-160, 0]])}" fill="${C.shadow}" opacity=".22"/><path d="${poly([[-160, -96], [110, -110], [110, 0], [-160, 0]])}" fill="${shade(C.gold, -0.3)}"/>` + put(40, -330, cut(edgePath(76, 96, "", 8), C.near, { lift: 0.3 }) + `<path d="${TOOTH}" transform="translate(38 48) scale(.62)" fill="${C.paper}"/>`, { rot: 3 }) + cut(poly([[-260, -640], [180, -640], [180, -560], [-300, -560]]), C.hot, { lift: 1.2 }) + range(4, (i) => `<path d="${poly([[-245 + i * 104, -640], [-193 + i * 104, -640], [-217 + i * 108, -560], [-274 + i * 108, -560]])}" fill="${C.paper}"/>`) + `<path d="${poly([[-290, 0], [180, 0], [180, 44], [-310, 44]])}" fill="${shade(C.paper, -0.3)}"/>` + cut(poly([[-290, -4], [180, -4], [180, 26], [-300, 26]]), shade(C.paper, -0.1), { lift: 0.8 })) +
      put(1480, 910, person({ id: "ada", skin: 1, hair: "bun", hairColor: C.hair[2], coat: C.hot, legs: C.deep, shoes: C.gold, scarf: C.gold, face: "glad", look: -0.9, armL: [38, 72], armR: [-12, -10], holdL: `<g id="got">${envelope(150, { side: "front", seed: 4, turn: 110 })}</g>`.replace("<g id", `<g transform="rotate(-110)"><g id`) + "</g>" }), { scale: 0.98 }) +
      put(1462, 298, `<g id="onhead">${envelope(190, { seed: 9 })}</g>`, { rot: -7 }))) +
    layer(1.25, full(put(330, 935, dogear({ id: "dog", look: 0.6 }), { scale: 1.05 }))) +
    layer(1.6, full(ridge([[-300, 985], [100, 960], [420, 1010], [800, 1090], [1200, 1130], [2200, 1120]], C.deep, { seed: 17, lift: 1.8 }) + put(70, 1040, tree(420, C.deep, { folds: 4 })))),
  play(s) {
    s.camera({ x: 902, y: 530, zoom: 1.07 }, { at: 0, for: 0 }).camera({ x: 990, y: 545, zoom: 1.1 }, { at: "in", for: s.dur - s.T });
    s.sway("#cloudA", { x: 22, period: 17 }).sway("#cloudB", { x: -16, period: 13 });
    alive(s, "ada"); dogTalk(s);
    s.enter(".one", { move: "flutter", at: "first-0.9", stagger: 0.16, dist: 640, wide: 60 });
    s.enter("#got", { move: "flutter", at: "first-0.5", dist: 700, wide: 60, for: 1.4 });
    s.tween("#ada-foreL", { rot: 62 }, { at: "first+0.9", for: 0.15, ease: "out" }).tween("#ada-foreL", { rot: 78 }, { at: "first+1.05", for: 0.4, ease: "settle" });
    s.enter(".two", { move: "flutter", at: "line2-0.5", stagger: 0.13, dist: 640, wide: 80, from: "right" });
    s.enter("#onhead", { move: "flutter", at: "line2", dist: 560, wide: 90, for: 1.5 });
    /* it lands on her: she sinks a little, the brows go up, she looks */
    const hit = s.time("line2") + 1.5;
    s.tween("#ada", { scaleY: 0.965 }, { at: hit, for: 0.1, ease: "out" }).tween("#ada", { scaleY: 1 }, { at: hit + 0.1, for: 0.4, ease: "settle" });
    s.tween("#onhead", { y: 12 }, { at: hit, for: 0.1, ease: "out" }).tween("#onhead", { y: 0 }, { at: hit + 0.1, for: 0.4, ease: "settle" });
    s.tween("#ada-browL", { y: -9, rot: -14 }, { at: hit + 0.1, for: 0.15 }).tween("#ada-browR", { y: -5, rot: 9 }, { at: hit + 0.1, for: 0.15 }).tween("#ada-mouth", { scaleY: 0.25, scaleX: 0.7 }, { at: hit + 0.1, for: 0.1 });
    s.tween("#ada-armR", { rot: -46 }, { at: hit + 0.3, for: 0.4 }).tween("#ada-foreR", { rot: -40 }, { at: hit + 0.3, for: 0.4 });
    s.tween("#dog-head", { rot: 12 }, { at: hit + 0.2, for: 0.35, ease: "over" });
  },
});

/* one opened reminder, big: tooth, words, and a place for the postmark */
const reminder = (k) => svg(860, 1040, sheet(860, 1040, C.paper, { seed: 5, lift: 1.6 }) + `<path d="M0 520H860" stroke="${C.shadow}" stroke-width="3" opacity=".16"/><path d="${poly([[0, 522], [860, 520], [860, 1040], [0, 1040]])}" fill="${C.shadow}" opacity=".045"/>` +
  put(250, 250, `<g id="tooth${k}">${cut(TOOTH.replace(/-?\d+/g, (n) => n * 3.3), C.hot, { lift: 0.6 })}<path d="M-44 -62Q-66 -40 -62 -6" stroke="${C.lip}" stroke-width="13" stroke-linecap="round" fill="none" opacity=".75"/>${mark([[-34, 26], [0, 46], [36, 24]], { color: C.paper, width: 10, amp: 0 })}<circle cx="-30" cy="-8" r="9" fill="${C.paper}"/><circle cx="32" cy="-8" r="9" fill="${C.paper}"/></g>`) +
  `<g font-family="Londrina Solid" fill="${C.ink}" id="words${k}"><text x="78" y="610" font-size="150" class="w${k}">Brush up!</text><text x="80" y="752" font-size="124" class="w${k}">Tuesday</text></g>` +
  put(630, 250, `<g id="post${k}"><g style="mask-image:${Kit.texture("worn", { holes: 700, big: 6 })};mask-size:420px"><circle r="138" fill="none" stroke="${C.near}" stroke-width="12"/><circle r="104" fill="none" stroke="${C.near}" stroke-width="5"/><path d="M-250 -30Q-215 -48 -180 -30T-140 -30M-250 20Q-215 2 -180 20T-140 20" fill="none" stroke="${C.near}" stroke-width="9"/><text y="31" text-anchor="middle" font-family="Londrina Solid" font-size="92" fill="${C.near}">9:00</text></g></g>`, { rot: -12 }));

/* a hand that comes from below and holds a sheet by its edge: the fingers are behind it, only the thumb shows */
const grip = (skin, cloth, flip) => { const sk = C.skin[skin]; return put(0, 0, cut(poly([[-60, 250], [330, 230], [470, 760], [-20, 780]]), cloth, { lift: 1.6 }) + cut(Kit.smooth([[-40, 70], [40, -10], [230, 0], [310, 110], [300, 270], [130, 320], [-20, 280]]), sk, { lift: 0.6 }) + cut(limb([[40, 190, 66], [-40, 60, 60], [-66, -70, 52], [-62, -130, 44]]), shade(sk, -0.05), { lift: 1 }) + `<path d="${Kit.blob(26, 34, { x: -62, y: -128, seed: 4 })}" fill="${shade(sk, 0.45)}"/>` + cut(poly([[-90, 262], [350, 226], [364, 318], [-80, 352]]), shade(cloth, 0.55), { lift: 0.8 }), { flip }); };

scene({
  id: "same", name: "The same letter", enter: "tear", ground: false, tail: 0.5,
  say: ["[puzzled] The same {tooth}tooth. The same {words}words. Even the same {minute}minute."],
  look: "minute+0.7",
  draw: () => {
    const L = grip(1, C.hot, true), R = grip(1, C.hot, false), check = range(9, (i) => `<path d="${edgePath(120, 1500, "", i + 2)}" transform="translate(${-200 + i * 250} -200)" fill="${C.mid}" opacity=".5"/>`) + range(6, (i) => `<path d="${edgePath(2400, 120, "", i + 20)}" transform="translate(-220 ${-140 + i * 250})" fill="${C.mid}" opacity=".5"/>`);
    return layer(0.5, backdrop(C.far, 2) + full(check)) +
      layer(0.7, full(put(1010, -60, cut(disc(150, 5), C.paper, { lift: 1.2 }) + cut(disc(112, 6), shade(C.hot, -0.35), { lift: 0.2 })) + put(1000, 900, toothbrush(620, C.gold), { rot: -83 }))) +
      layer(1, piece(990, 10, 860, 1040, { id: "two", rot: 9 }, reminder("B"))) +
      layer(1.06, piece(120, -80, 860, 1040, { id: "one", rot: -8 }, reminder("A"))) +
      layer(1.15, full(put(150, 850, `<g id="gripL">${L}</g>`, { rot: 24 }) + put(1720, 890, `<g id="gripR">${R}</g>`, { rot: -20 })));
  },
  play(s) {
    s.camera({ x: 930, y: 520, zoom: 1.02 }, { at: 0, for: 0 }).camera({ x: 960, y: 470, zoom: 1.13 }, { at: "in", for: s.dur - s.T });
    s.sway("#one", { rot: 0.7, y: 5, period: 4.7 }).sway("#gripL", { rot: 0.5, y: 5, period: 4.7 }).sway("#two", { rot: -0.8, y: 6, period: 5.6 }).sway("#gripR", { rot: -0.6, y: 6, period: 5.6 });
    s.enter("#toothA", { move: "stick", at: "tooth-0.2" }).enter("#toothB", { move: "stick", at: "tooth+0.12" });
    s.enter(".wA", { move: "wipe", at: "words-0.35", stagger: 0.16, for: 0.4, sound: ["pencil1", "pencil2"] }).enter(".wB", { move: "wipe", at: "words-0.2", stagger: 0.16, for: 0.4, sound: false });
    s.enter("#postA", { move: "stamp", at: "minute-0.1" }).enter("#postB", { move: "stamp", at: "minute+0.22" });
    for (const [q, d] of [["#one", 0], ["#two", 0.32]]) s.tween(q, { scale: 0.985 }, { at: `minute+${d}`, for: 0.08 }).tween(q, { scale: 1 }, { at: `minute+${d + 0.08}`, for: 0.3, ease: "settle" });
  },
});

/* the sorting wall behind the street: shelves with letters */
const pigeon = (x, y, w, h, nx, ny, color, seed) => { const r = rng(seed), a = w / nx, b = h / ny; return put(x, y, cut(edgePath(w + 40, h + 40, "", seed), color, { lift: 1 }).replace("<g>", `<g transform="translate(-20 -20)">`) + range(nx * ny, (i) => { const u = (i % nx) * a, v = Math.floor(i / nx) * b, n = Math.floor(r() * 4); return `<path d="${edgePath(a - 20, b - 20, "", i + 3)}" transform="translate(${f1(u + 10)} ${f1(v + 10)})" fill="${shade(color, -0.5)}"/><path d="${poly([[0, 0], [a - 20, 0], [a - 34, 16], [14, 16], [14, b - 20], [0, b - 20]])}" transform="translate(${f1(u + 10)} ${f1(v + 10)})" fill="${C.shadow}" opacity=".35"/>` + range(n, (k) => put(u + 26 + k * 17, v + b - 14, cut(poly([[0, 0], [2 + r() * 12, -b * (0.45 + r() * 0.2)], [12 + r() * 12, -b * 0.6], [12, 0]]), Kit.pick([C.paper, C.paper, C.gold, C.hot], r), { lift: 0.25 }))); })); };
/* the letter chute: a paper box with a slot. The back is drawn before the letters, the front after them. */
const boxBack = (w) => cut(poly([[-w / 2, 0], [-w / 2 + 46, -56], [w / 2 - 46, -56], [w / 2, 0]]), C.deep, { lift: 0.6 }) + `<path d="${poly([[-w / 2 + 36, -10], [-w / 2 + 66, -44], [w / 2 - 66, -44], [w / 2 - 36, -10]])}" fill="${blend(C.deep, "#000000", 0.45)}"/>`;
const boxFront = (w, h, color) => cut(poly([[-w / 2 - 12, -6], [w / 2 + 12, -8], [w / 2 - 26, h], [-w / 2 + 28, h]]), color, { lift: 1.4 }) + cut(poly([[-w / 2 - 26, -24], [w / 2 + 26, -26], [w / 2 + 22, 34], [-w / 2 - 22, 36]]), shade(color, 0.2), { lift: 0.8 }) + put(0, h * 0.52, cut(disc(w * 0.17, 5), C.paper, { lift: 0.4 }) + `<path d="${TOOTH}" transform="scale(${w * 0.0025})" fill="${color}"/>`);

scene({
  id: "hands", name: "Two hands", enter: "cutout", ground: false, tail: 1.0, lead: 0.1,
  say: [
    "[curious, quiet] Tom followed the {thread}thread back.",
    "[surprised] There were {two}two hands, {drop}dropping the same letter.",
  ],
  facts: ["Fictional sample story"],
  look: "drop+0.3",
  draw: () =>
    layer(0.35, backdrop(C.deep, 3) + full(pigeon(-120, -140, 980, 760, 6, 4, C.near, 5) + pigeon(1130, -170, 980, 760, 6, 4, C.near, 9))) +
    layer(0.6, full(ridge([[-220, 760], [600, 742], [1300, 766], [2140, 745]], C.mid, { seed: 21 }) + put(1800, 800, stack(12, 260, { seed: 3 })) + put(1590, 830, stack(7, 230, { seed: 5 })))) +
    layer(1, full(
      ridge([[-220, 860], [500, 846], [1300, 868], [2140, 850]], shade(C.near, -0.1), { seed: 25, lift: 1.2 }) +
      put(1130, 600, boxBack(560)) +
      /* the thread hangs at the height of Tom's hand, so his hand slides along it */
      `<path d="M-300 690Q300 640 700 628T960 556" fill="none" stroke="${C.shadow}" stroke-width="7" opacity=".3" transform="translate(4 9)"/><path d="M-300 690Q300 640 700 628T960 556" fill="none" stroke="${C.gold}" stroke-width="7"/>` +
      `<g id="fallA">${put(1000, 380, envelope(230, { id: "la", seed: 3 }), { rot: 4 })}</g><g id="fallB">${put(1262, 380, envelope(230, { id: "lb", seed: 3 }), { rot: -4 })}</g>` +
      put(1130, 600, boxFront(560, 300, C.hot)) +
      put(930, 70, `<g id="armA">${hand({ id: "ha", skin: 0, sleeve: C.cloth[2] === C.deep ? C.paper : C.cloth[2], stripes: C.hot, holdY: 268, hold: envelope(230, { seed: 3, turn: 9 }) })}</g>`, { rot: -9 }) +
      put(1335, 70, `<g id="armB">${hand({ id: "hb", skin: 2, sleeve: C.gold, stripes: C.deep, holdY: 268, hold: envelope(230, { seed: 3, turn: -9 }) })}</g>`, { rot: 9, flip: false }) +
      put(455, 905, person({ id: "tom", skin: 0, hair: "short", hairColor: C.hair[1], coat: C.calm, legs: shade(C.deep, 0.25), shoes: C.paper, face: "puzzled", look: 1, armL: [20, -30], armR: [-52, -34], back: "L", scarf: C.gold }), { scale: 0.94 }))) +
    layer(1.2, full(put(770, 925, dogear({ id: "dog", look: 1 }), { scale: 0.78 }))) +
    layer(1.65, full(put(-80, 1130, stack(17, 470, { seed: 12 }), { rot: 3 }) + put(2010, 1150, stack(13, 520, { seed: 15 }), { rot: -4 }))),
  play(s) {
    const two = s.time("two"), drop = s.time("drop");
    s.camera({ x: 560, y: 690, zoom: 1.62 }, { at: 0, for: 0 }).camera({ x: 620, y: 680, zoom: 1.5 }, { at: "in", for: two - s.T - 0.6 }).camera({ x: 960, y: 535, zoom: 1 }, { at: two - 0.55, for: 1.15 });
    walk(s, "tom", { from: -430, at: 0.9, for: 2.3 }); alive(s, "tom"); dogTalk(s, "dog", { wag: 5 });
    s.tween("#dog", { x: [-420, 0] }, { at: 0.7, for: 2.3, ease: "soft" });
    s.tween("#tom-head", { rot: -13 }, { at: two - 0.35, for: 0.35, ease: "over" }).tween("#tom-browL", { y: -10, rot: 4 }, { at: two - 0.2, for: 0.2 }).tween("#tom-browR", { y: -10, rot: -6 }, { at: two - 0.2, for: 0.2 });
    s.tween("#dog-head", { rot: -14 }, { at: two - 0.25, for: 0.4, ease: "over" });
    s.sway("#armA", { y: 7, rot: 0.8, period: 3.9 }).sway("#armB", { y: 8, rot: -0.8, period: 4.4 });
    /* both let go, one just after the other */
    s.tween("#armA", { y: [-620, 0] }, { at: two - 0.4, for: 0.6, ease: "over" }).tween("#armB", { y: [-620, 0] }, { at: two - 0.25, for: 0.6, ease: "over" }).sound("glide", two - 0.35, { db: -4 });
    s.tween("#tom-armR", { rot: -112 }, { at: drop + 0.75, for: 0.3, ease: "out" }).tween("#tom-foreR", { rot: -18 }, { at: drop + 0.75, for: 0.35, ease: "over" });
    for (const [k, h, f, d] of [["ha", "#ha", "#fallA", 0], ["hb", "#hb", "#fallB", 0.16]]) {
      const t = drop + d;
      s.hide(`#${k}-hold`, t); s.hide(f, 0); s.show(f, t);
      s.tween(`#${k}-thumb`, { rot: 22 }, { at: t - 0.05, for: 0.16, ease: "out" });
      [1, 2, 3, 4].forEach((i) => s.tween(`#${k}-f${i}`, { rot: [10, 4, -5, -12][i - 1] }, { at: t - 0.05, for: 0.16, ease: "out" }));
      s.tween(f, { y: 430, x: d ? -70 : 70 }, { at: t, for: 0.52, ease: "fall" }).hide(f, t + 0.54);
      s.sound(["post1", "post2"], t + 0.45, { pan: d ? 0.2 : 0 });
      s.tween(h, { y: -40 }, { at: t + 0.1, for: 0.5, ease: "out" });
    }
  },
});

scene({
  id: "waits", name: "One waits", enter: "popup", ground: false, tail: 1.0,
  say: [
    "[calm] Now one hand {drops}drops it. Up goes the {flag}flag.",
    "[amused] The other one {stop}waits.",
    "[warm] One letter each. And one good {hat}hat.",
  ],
  facts: ["Fictional sample story"],
  look: "stop+0.8",
  draw: () =>
    layer(0.15, backdrop(C.ground, 4) + full(put(70, 170, cut(disc(150, 9), C.gold, { lift: 0.6 }))) + full(`<g id="cloudC">${put(1190, 150, cloud(300, C.cloud, 3))}</g>`)) +
    layer(0.4, full(ridge([[-220, 610], [300, 560], [900, 620], [1500, 540], [2140, 600]], C.far, { seed: 31 }) + put(1760, 580, tree(210, C.mid)) + put(1870, 600, tree(150, C.mid)) + put(60, 610, tree(170, C.mid)) + put(170, 596, house(110, 120, C.paper, { roof: C.hot, door: C.near, seed: 3 })) + put(1400, 575, house(130, 80, C.gold, { roof: C.near, seed: 8 })))) +
    layer(1, full(
      ridge([[-220, 800], [500, 780], [1300, 806], [2140, 770]], C.mid, { seed: 35, lift: 1.2 }) +
      put(905, 560, boxBack(620)) +
      `<g id="fallA">${put(815, 320, envelope(250, { id: "la", seed: 3 }), { rot: 4 })}</g>` +
      put(1236, 640, joint("flag", 0, 0, 0, cut(limb([[0, 20, 13], [0, -120, 12], [0, -262, 11]]), C.deep, { lift: 0.6 }) + cut(poly([[4, -268], [250, -262], [206, -200], [252, -136], [4, -142]]), C.calm, { lift: 1 }) + `<text x="104" y="-170" text-anchor="middle" font-family="Londrina Solid" font-size="86" fill="${C.ink}">SENT</text>`)) +
      put(905, 560, boxFront(620, 330, C.hot)) + pin(1236, 640, 15) +
      put(740, 10, `<g id="armA">${hand({ id: "ha", skin: 0, sleeve: C.paper, stripes: C.hot, holdY: 268, hold: envelope(250, { seed: 3, turn: 8 }) })}</g>`, { rot: -8 }) +
      put(1640, 70, `<g id="armB">${hand({ id: "hb", skin: 2, sleeve: C.gold, stripes: C.deep, holdY: 262, turn: 34, hold: envelope(250, { seed: 3, turn: 34 }) })}</g>`, { rot: 34 }) +
      put(330, 905, person({ id: "tom", skin: 0, hair: "short", hairColor: C.hair[1], coat: C.calm, legs: shade(C.deep, 0.25), shoes: C.paper, face: "proud", look: 0.9, armL: [30, -62], armR: [-34, -70], scarf: C.gold }), { scale: 1.02 }))) +
    layer(1.12, full(put(1560, 915, dogear({ id: "dog", look: -0.8, hat: paperHat("hat") }), { scale: 1.12 }))) +
    layer(1.6, full(ridge([[-300, 1060], [300, 1040], [1000, 1080], [1700, 1050], [2240, 1010]], C.deep, { seed: 41, lift: 1.6 }) + put(1960, 1190, tree(480, C.deep, { folds: 4 })))),
  play(s) {
    const drop = s.time("drops"), flag = s.time("flag"), stop = s.time("stop"), hat = s.time("hat");
    s.camera({ x: 930, y: 590, zoom: 1.08 }, { at: 0, for: 0 }).camera({ x: 960, y: 548, zoom: 1 }, { at: "line2-0.8", for: 1.3 }).camera({ x: 1320, y: 652, zoom: 1.3 }, { at: "line3-0.2", for: 1.6 });
    alive(s, "tom"); dogTalk(s, "dog", { wag: 12 });
    s.sway("#armA", { y: 7, rot: 0.7, period: 4.1 }).sway("#armB", { y: 5, rot: 0.6, period: 3.7 });
    s.hide("#fallA", 0).show("#fallA", drop).hide("#ha-hold", drop);
    s.tween("#ha-thumb", { rot: 22 }, { at: drop - 0.05, for: 0.16, ease: "out" }); [10, 4, -5, -12].forEach((r, i) => s.tween(`#ha-f${i + 1}`, { rot: r }, { at: drop - 0.05, for: 0.16, ease: "out" }));
    s.tween("#fallA", { y: 440, x: 60 }, { at: drop, for: 0.5, ease: "fall" }).hide("#fallA", drop + 0.52).sound(["post1", "post2", "post3"], drop + 0.42);
    s.tween("#armA", { y: -640 }, { at: flag + 0.5, for: 0.8, ease: "in" });
    s.enter("#flag", { move: "hinge", at: flag - 0.1, turn: 112 });
    /* the second hand comes in, sees the flag, recoils */
    s.tween("#armB", { x: [760, 60], y: [-520, -40] }, { at: "line2-0.5", for: 0.9, ease: "out" });
    s.tween("#armB", { x: 170, y: -100, rot: 5 }, { at: stop - 0.05, for: 0.22, ease: "out" }).tween("#armB", { x: 120, y: -70, rot: 0 }, { at: stop + 0.17, for: 0.6, ease: "settle" }).sound("flap2", stop, { db: -6 });
    s.tween("#dog-head", { rot: 10 }, { at: stop, for: 0.3, ease: "over" }).tween("#dog-head", { rot: 0 }, { at: hat - 1, for: 0.3 });
    /* its letter becomes a hat for the dog */
    s.tween("#armB", { x: 105, y: 155, rot: -26 }, { at: hat - 1.1, for: 0.75, ease: "soft" });
    s.hide("#hb-hold", hat - 0.12); s.enter("#hat", { move: "place", at: hat - 0.3, dist: 60, for: 0.24 });
    s.tween("#hb-thumb", { rot: 24 }, { at: hat - 0.1, for: 0.15 }).tween("#armB", { x: 700, y: -560, rot: 0 }, { at: hat + 0.25, for: 0.9, ease: "in" });
    s.tween("#dog-pawR", { rot: -52 }, { at: hat + 0.5, for: 0.2, ease: "out" }).tween("#dog-pawR", { rot: 0 }, { at: hat + 1.1, for: 0.25, ease: "fall" });
  },
});
