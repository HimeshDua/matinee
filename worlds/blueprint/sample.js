/* Sample film of the world "Drafting table": the machine that cleans a list of customers. All people are invented. */

/* the whole machine, seen from outside with the wall cut away. k scales it */
const cleaner = () =>
  pipe([[1330, 470], [1330, 300], [1560, 300]], { d: 58 }) +
  plate([[690, 470], [1500, 470], [1570, 545], [1570, 830], [620, 830], [620, 545]], { fill: "wash", w: 3 }) +
  plate([[712, 502], [1484, 502], [1536, 560], [1536, 798], [654, 798], [654, 560]], { fill: "deep", w: 2 }) +
  hatch([[690, 470], [1500, 470], [1484, 502], [712, 502]], { gap: 11 }) + hatch([[620, 798], [1570, 798], [1570, 830], [620, 830]], { gap: 11 }) + hatch([[1536, 560], [1570, 545], [1570, 798], [1536, 798]], { gap: 11 }) +
  centre(1290, 625, 175) + gear(985, 612, 62, { id: "g1", teeth: 12, spokes: 0 }) + gear(1105, 584, 46, { id: "g2", teeth: 9, spokes: 0 }) + gear(1290, 625, 104, { id: "g3", teeth: 14 }) +
  worker(800, 736, { id: "w1", h: 128, near: [60, 40] }) + worker(1010, 736, { id: "w2", h: 128, stripe: 1, near: [120, 20], face: -1 }) + worker(1470, 736, { id: "w3", h: 128, stripe: 2, near: [80, 20], face: -1 }) +
  belt(690, 736, 800, { id: "b1", r: 20, rolls: 7 }) + bolts([[650, 575], [650, 780], [1552, 780], [760, 486], [1100, 486], [1440, 486]], 6) +
  slab(700, 830, 60, 44, { fill: "deep" }) + slab(1420, 830, 60, 44, { fill: "deep" });

/* ---------- 1. wide: the desk, the messy list, and the machine that gets drawn ---------- */
scene({
  id: "drew", name: "The messy list",
  lead: 0.5, say: ["[dry] A list of customers is {tidy}never tidy.", "[warm] So Ines {drew}drew a machine to clean it."],
  facts: ["invented story for the sample"],
  look: "drew+3", tail: 1,
  ground: () => table({ x: 150, y: 26, w: 1660, h: 980, rot: -1.1, curl: "tr", tapes: ["tl", "br"], props: cup(1848, 560, 104) }),
  draw: () => drawing(
    `<g transform="translate(-110 -88) scale(1.1)">${customer(706, 296, 3, { id: "first", h: 120, arms: "up", mood: "worried" })}<g id="machine">${rule(560, 874, 1640, 874, { w: 1, over: 40 })}${cleaner()}${dim(620, 830, 1570, 830, "", { off: -78 })}</g>` +
    at(706, 300, hopper(-140, 0, 280, 196, { mouth: 74 }), { id: "hopper" }) + "</g>" +
    `<g transform="translate(-46 40) rotate(7) scale(1.04)"><g id="list">${strip(640, 190,
      customer(80, 176, 4, { id: "p1", on: "strip", h: 138, rot: -14 }) + customer(190, 60, 2, { id: "p2", on: "strip", h: 128, rot: 168, mood: "worried" }) + customer(252, 178, 0, { id: "p3", on: "strip", h: 134, rot: 8 }) + customer(330, 172, 1, { id: "p4", on: "strip", h: 140, rot: -22 }) + customer(386, 176, 1, { id: "p5", on: "strip", h: 140, rot: 16 }) + customer(500, 104, 7, { id: "p6", on: "strip", h: 126, rot: 96, mood: "worried" }) + customer(590, 178, 5, { id: "p7", on: "strip", h: 132, rot: -9 }), { creases: [142, 300, 455], torn: "r", seed: 5 })}</g></g>` +
    worker(360, 900, { id: "ines", h: 400, hat: "none", hair: "bun", scarf: true, near: [58, 34], far: [20, 25], holds: `<g transform="rotate(-84) translate(-196 0)">${pencil(0, 0, 240, { spin: 180 })}</g>` }) +
    pip(1702, 900, { h: 300, look: -1 })) ,
  play(s) {
    s.enter("#list", { move: "shove", from: "left", dist: 760, at: 0.02, sound: "sheet-unroll", db: -3 });
    ["#p1", "#p2", "#p3", "#p4", "#p5", "#p6", "#p7"].forEach((q, i) => s.sway(q, { rot: 4 + (i % 3) * 2, period: 2.1 + (i % 4) * 0.5 }));
    s.enter("#ines", { move: "ink", at: "tidy+0.5", for: 0.9, db: -4 });
    s.enter("#hopper", { move: "ink", at: "drew-0.35", for: 0.7 });
    s.enter("#machine", { move: "ink", at: "drew-0.1", for: 2.2, sound: "pencil-line2" });
    s.sound("pencil-line3", "drew+0.8").sound("pencil-line1", "drew+1.35", { db: -2 });
    s.tween("#ines-near", { rot: -34 }, { at: "drew-0.3", for: 0.5 }).tween("#ines-near", { rot: 16 }, { at: "drew+0.2", for: 0.7 }).tween("#ines-near", { rot: -20 }, { at: "drew+0.9", for: 0.6 }).tween("#ines-near", { rot: 4 }, { at: "drew+1.5", for: 0.6 });
    s.sway("#ines-body", { rot: 1.1, period: 4.3 }).sway("#ines-scarf", { rot: 7, period: 2.7 });
    pipLives(s); pipWalk(s, "pip", { from: 420, dx: -420, at: 0.5, for: 1.9 });
    s.show("#first", "drew+2.25"); s.tween("#first", { x: [-70, -4], y: [-60, 130], rot: [-70, 20] }, { at: "drew+2.25", for: 0.6, ease: "fall" }).hide("#first", "drew+2.85"); s.sound("stamp-thunk", "drew+2.8", { db: -2, pan: -0.3 });
    const run = [["drew+2", 0], ["drew+2.8", 14]];
    turn(s, "#g3", run); turn(s, "#g2", run, { ratio: -14 / 9 }); turn(s, "#g1", run, { ratio: 14 / 12 });
    runBelt(s, "b1", [["drew+2", 0], ["drew+2.8", 90]], { r: 20 });
    s.sound("gear-click2", "drew+2.1", { db: -3 }).sound("gear-click1", "drew+2.8", { db: -7 });
  },
});

/* ---------- 2. medium: inside. Three workers, then the wheel runs away ---------- */
const BELT = [["start", 125], ["fast", 125], ["fast+0.9", 330]], FLOOR = 640;
const OUT = [["fast+0.75", 0], ["fast+1.35", 4], ["fast+1.95", 2], ["fast+2.55", 6], ["fast+3.15", 7]];
scene({
  id: "inside", name: "Three workers and a wheel", enter: "section",
  say: ["[calm] Inside, one {sorts}sorts, one {stamps}stamps, one {throws}throws out the doubles.", "[worried] On the first try, the wheel {fast}ran too fast.", "It threw out {real}real people."],
  facts: ["invented story for the sample"],
  tail: 0.45, look: "real+0.5",
  ground: () => table({ x: -300, y: -200, w: 2760, h: 1620, sheet: 2 }),
  draw: (s) => {
    const put = (kind, where, when, o = {}) => customer(where - wayAt(s, BELT, when), FLOOR, kind, { h: 190, ...o });
    return drawing(
      /* back wall: pipes, small gears, hatched ceiling */
      slab(-400, 96, 3000, 760, { fill: "deep", w: 0 }) + wall(-400, 40, 3000, 56) +
      gear(560, 262, 88, { id: "k1", teeth: 13, w: 1, fill: "sheet" }) + gear(712, 212, 58, { id: "k2", teeth: 9, w: 1, fill: "sheet", spokes: 0 }) +
      pipe([[-200, 180], [330, 180], [330, 380], [440, 380]], { d: 40 }) + pipe([[1010, 96], [1010, 250], [1290, 250], [1290, 96]], { d: 36, flanges: false }) +
      wall(1130, 96, 34, 200, {}) + rule(-300, 430, 2300, 430, { w: 1, color: "faint", dash: "dash" }) + centre(1600, 330, 300) +
      /* the chute people come from */
      plate([[60, 96], [250, 96], [232, 250], [82, 250]], { fill: "wash", w: 3 }) +
      /* the press */
      slab(858, 96, 84, 190, { fill: "wash", w: 3 }) + `<g id="press">${slab(884, 200, 32, 180, { fill: "wash" })}${slab(846, 374, 108, 34, { fill: "solid" })}</g>` + bolts([[876, 116], [924, 116], [876, 264], [924, 264]], 6) +
      basket(1930, 612, 290, 220, { part: "back" }) +
      gear(1600, 316, 186, { id: "wheel", teeth: 10, depth: 58, long: { tooth: 3, by: 46 }, spokes: 5, w: 3, gap: "deep" }) +
      `<g id="lost">${put(1, 1295, "throws", { id: "d2" })}</g>` +
      belt(-330, FLOOR, 2900, { id: "b2", r: 36, rolls: 14 }) +
      put(6, 1220, "in", { id: "c6", mark: 1 }) + put(5, 900, "stamps", { id: "c5", mark: 1 }) + put(3, 232, "sorts", { id: "c3" }) + put(1, 1185, "throws", { id: "d1", mark: 1 }) +
      OUT.map(([t, k], i) => put(k, 1585, t, { id: `calm${i}` }) + put(k, 1585, t, { id: `o${i}`, mood: "worried", arms: "up" })).join("") +
      basket(1930, 612, 290, 220, { part: "front" }) +
      /* workers on the near side of the belt */
      worker(392, 846, { id: "sorter", h: 330, near: [82, 10], far: [66, 14], mood: "busy", face: -1 }) +
      lever(1010, 846, 200, { id: "lever", rot: 22 }) + worker(812, 846, { id: "stamper", h: 330, stripe: 1, near: [78, 12], far: [60, 14], mood: ["calm", "worried"] }) +
      worker(1232, 846, { id: "thrower", h: 330, stripe: 2, near: [86, 12], far: [68, 14], mood: ["calm", "worried"] })
    ) + layer(1.35, drawing(pip(1800, 912, { h: 330, look: -1, mood: "worried" })));
  },
  play(s) {
    s.camera({ x: 640, y: 482, zoom: 1.27 }, { at: 0, for: 0 }); s.camera({ x: 1130, y: 482, zoom: 1.2 }, { at: "sorts+0.3", for: s.time("throws") - s.time("sorts"), ease: "soft" });
    s.camera({ x: 1500, y: 462, zoom: 1.12 }, { at: "fast-0.35", for: 1.1 });
    runBelt(s, "b2", BELT, { r: 36 });
    for (const c of ["#c6", "#c5", "#c3", "#d1"]) ride(s, c, BELT);
    /* sorting: somebody comes out of the chute upside down and gets put on his feet */
    s.show("#c3", "sorts-0.75").tween("#c3", { y: [-470, -60], rot: [200, 172] }, { at: "sorts-0.75", for: 0.4, ease: "fall" }).tween("#c3", { rot: 360, y: 0 }, { at: "sorts-0.2", for: 0.45, ease: "over" });
    s.sound("stamp-thunk", "sorts+0.2", { db: -3, pan: -0.4 });
    s.tween("#sorter-near", { rot: -26 }, { at: "sorts-0.45", for: 0.25 }).tween("#sorter-near", { rot: 24 }, { at: "sorts-0.18", for: 0.35 }).tween("#sorter-near", { rot: 0 }, { at: "sorts+0.5", for: 0.4 });
    s.tween("#sorter-far", { rot: -14 }, { at: "sorts-0.45", for: 0.25 }).tween("#sorter-far", { rot: 26 }, { at: "sorts-0.18", for: 0.35 }).tween("#sorter-far", { rot: 0 }, { at: "sorts+0.6", for: 0.4 });
    /* stamping */
    s.tween("#lever", { rot: 30 }, { at: "stamps-0.12", for: 0.16, ease: "in" }).tween("#lever", { rot: 0 }, { at: "stamps+0.25", for: 0.4 });
    s.tween("#stamper-near", { rot: 16 }, { at: "stamps-0.12", for: 0.16, ease: "in" }).tween("#stamper-near", { rot: 0 }, { at: "stamps+0.25", for: 0.4 });
    s.tween("#press", { y: 66 }, { at: "stamps-0.08", for: 0.12, ease: "in" }).tween("#press", { y: 0 }, { at: "stamps+0.14", for: 0.5 });
    s.tween("#c5", { scaleY: 0.86, scaleX: 1.08 }, { at: "stamps+0.02", for: 0.06 }).tween("#c5", { scaleY: 1, scaleX: 1 }, { at: "stamps+0.16", for: 0.3, ease: "over" });
    s.show("#c5-mark", "stamps+0.04").show("#d1-mark", "start"); s.sound("stamp-thunk", "stamps+0.04", { db: 2 });
    /* a double goes out, as planned */
    const go = wayAt(s, BELT, "throws+0.2"); ride(s, "#d2", BELT, { until: "throws+0.2" });
    s.tween("#thrower-near", { rot: 34 }, { at: "throws-0.15", for: 0.3 }).tween("#thrower-near", { rot: -42 }, { at: "throws+0.15", for: 0.16, ease: "out" }).tween("#thrower-near", { rot: 0 }, { at: "throws+0.7", for: 0.5 });
    s.tween("#thrower-body", { rot: -5 }, { at: "throws-0.15", for: 0.3 }).tween("#thrower-body", { rot: 7 }, { at: "throws+0.15", for: 0.16 }).tween("#thrower-body", { rot: 0 }, { at: "throws+0.7", for: 0.5 });
    fling(s, "#d2", { fromX: go, dx: 150, dy: 330, up: 330, spin: 300, at: "throws+0.2", for: 1.25 }); s.hide("#d2", "throws+1.45");
    s.sound("brass-tap", "throws+0.2", { db: -2 });
    /* the wheel */
    turn(s, "#wheel", [["start", -7], ["fast-0.2", -7], ["fast+0.9", -96]]); turn(s, "#k1", [["start", 8], ["fast", 8], ["fast+0.9", 60]]); turn(s, "#k2", [["start", -11.5], ["fast", -11.5], ["fast+0.9", -86]]);
    ["fast", "fast+0.42", "fast+0.74"].forEach((t, i) => s.sound(["gear-click1", "gear-click2", "gear-click3"], t, { db: i * 0.8, pan: 0.2 }));
    OUT.forEach(([t], i) => { const id = `#o${i}`; ride(s, `#calm${i}`, BELT).hide(`#calm${i}`, s.time("fast+0.2") + i * 0.13).show(id, s.time("fast+0.2") + i * 0.13); ride(s, id, BELT, { until: t }); fling(s, id, { fromX: wayAt(s, BELT, t), dx: [540, 450, 900, 490, 860][i], dy: [30, 20, 60, 30, 40][i], up: [380, 300, 420, 330, 390][i], spin: [500, -380, 620, 420, -520][i], at: t, for: [1.05, 0.95, 1.1, 1, 1.1][i] }); if (i !== 1 && i !== 3) s.hide(id, s.time(t) + [1.02, 0, 1.1, 0, 1.1][i]); s.sound(i % 2 ? "stamp-thunk" : "brass-tap", t, { db: -1, pan: 0.25 }); });
    s.tween("#thrower-near", { rot: -60 }, { at: "fast+0.9", for: 0.3 }).tween("#thrower-far", { rot: -70 }, { at: "fast+1", for: 0.3 }).tween("#thrower-body", { rot: -9 }, { at: "fast+0.9", for: 0.4 });
    s.sway("#thrower-head", { rot: 6, period: 0.9, at: "fast+0.9" }).sway("#sorter-head", { rot: 2, period: 4 }).sway("#stamper-head", { rot: 2, period: 3.4 });
    feel(s, "thrower", "worried", "fast+0.7"); feel(s, "stamper", "worried", "real"); s.tween("#stamper-near", { rot: -40 }, { at: "real-0.1", for: 0.3 });
    pipLives(s); s.enter("#pip", { move: "standup", at: "fast+0.4", sound: "brass-tap", db: -5 }).tween("#pip-head", { rot: -14 }, { at: "real", for: 0.3 });
  },
});

/* ---------- 3. very close: one tooth ---------- */
const TOP = 1900, RIM = 1250;
scene({
  id: "tooth", name: "One tooth", enter: "detail", detail: [1150, 520],
  say: ["[quiet] Ines looked {closer}closer. One {tooth}tooth was too long.", "[pleased] So she {filed}filed it down."],
  facts: ["invented story for the sample"], tail: 1.35, look: "filed",
  ground: () => table({ x: -300, y: -260, w: 2700, h: 1700, rot: -4 }),
  draw: () => {
    const a = 360 / 22, spot = (deg, r) => [900 + Math.sin((deg * Math.PI) / 180) * r, TOP - Math.cos((deg * Math.PI) / 180) * r];
    const [ix, iy] = spot(7.9, RIM), [px, py] = spot(-8.2, RIM), extra = "M-73 0L-64 -170L64 -170L73 0Z";
    return drawing(gear(1640, 40, 330, { id: "far", teeth: 18, w: 2, fill: "sheet", depth: 60 }) + pipe([[-60, 250], [330, 250], [330, -40]], { d: 84 }) + wall(-60, 330, 420, 40)) +
      drawing(ln(arcPath(900, TOP, RIM + 200, { from: -124, part: 0.19 }), { w: 1, color: "faint" }) +
        `<g id="turning" style="transform-box:view-box;transform-origin:900px ${TOP}px">` +
        `<g transform="translate(900 450)"><g id="extra" style="transform-box:view-box;transform-origin:0 0">${tone(extra, "wash")}${ln(extra, { w: 3 })}${hatch([[-73, 0], [-64, -170], [64, -170], [73, 0]], { gap: 25, color: "red", w: 5 })}</g></g>` +
        at(900, TOP, tone(gearPath(RIM, 22, 200), "wash") + ln(gearPath(RIM, 22, 200), { w: 9 }) + ring(0, 0, RIM - 90, { w: 2, color: "faint" }) + ring(0, 0, RIM - 170, { w: 2, fill: "deep" })) + "</g>" +
        `<g id="limit">${ln(arcPath(900, TOP, RIM + 200, { from: -108, part: 0.1 }), { w: 5, color: "red" })}</g>` +
        `<g id="mark">${dim(836, 450, 836, 280, "", { off: 44, color: "red" })}${note(430, 250, "too long", { size: 92, color: "red", rot: -7, id: "words" })}</g>` +
        pip(px - 2, py + 8, { h: 250, look: 1, open: 15, mood: ["worried", "calm", "glad"] }) +
        worker(ix + 34, iy + 2, { id: "ines", h: 440, hat: "none", hair: "bun", scarf: true, face: -1, mood: ["worried", "busy", "glad"], near: [149, 0], far: [98, 4], holds: at(0, 0, file(205), { id: "tool", rot: 239 }) }) +
        range(5, (i) => `<g class="dust">${crumbs(860 + i * 14, 300 + i * 30, 13, { seed: 20 + i, spread: 46, fill: "solid" })}</g>`)) +
      layer(1.3, drawing(eraser(1690, 850, { rot: 14 }) + crumbs(1560, 890, 30, { seed: 4 })));
  },
  play(s) {
    s.camera({ x: 900, y: 500, zoom: 1.02 }, { at: 0, for: 0 }).camera({ x: 930, y: 440, zoom: 1.34 }, { at: "tooth-0.5", for: 2.4 });
    s.enter("#limit", { move: "ink", at: "tooth-0.1", for: 0.6 }); s.enter("#mark", { move: "ink", at: "tooth+0.35", for: 0.7, sound: "pencil-line3" });
    s.sway("#ines-scarf", { rot: 6, period: 2.8 }).sway("#ines-head", { rot: 2, period: 3.8 }); s.tween("#ines-head", { rot: 7 }, { at: "closer-0.2", for: 0.4 }).tween("#ines-head", { rot: 0 }, { at: "filed-0.6", for: 0.4 });
    pipLives(s);
    /* six strokes: the arm pushes, the tooth gets shorter, dust falls */
    const ARM = 112, hold = (deg, tilt, o) => s.tween("#ines-near", { rot: deg }, o).tween("#tool", { rot: tilt - deg }, o); /* the file stays level while the arm comes down */
    hold(ARM, 52, { at: 0, for: 0 }); hold(6, 0, { at: "filed-0.95", for: 0.5, ease: "over" }); feel(s, "ines", "busy", "filed-0.9"); feel(s, "ines", "glad", "filed+2");
    for (let i = 0; i < 6; i++) { const t = s.time("filed-0.35") + i * 0.36, low = [20, 33, 45, 56, 67, 78][i]; hold(low, 0, { at: t, for: 0.17 }); s.tween("#ines-body", { x: 9, rot: -3 }, { at: t, for: 0.17, ease: "out" }).tween("#ines-body", { x: -7, rot: 2 }, { at: t + 0.18, for: 0.17 }); s.tween("#extra", { scaleY: 1 - (i + 1) / 6 }, { at: t + 0.04, for: 0.13 }); s.sound(["file-stroke1", "file-stroke2", "file-stroke3"][i % 3], t + 0.05, { db: i % 2 ? -2 : 0, pan: 0.1 }); }
    s.all(".dust").forEach((e, i) => { const t = s.time("filed-0.25") + i * 0.38; s.show(e, t).tween(e, { y: [0, 640], x: [0, -40 - i * 16] }, { at: t, for: 0.95, ease: "fall" }).hide(e, t + 0.95); });
    s.leave("#mark", { at: "filed+1.5", for: 0.4, sound: false });
    hold(-34, -112, { at: "filed+1.95", for: 0.4, ease: "over" }); s.tween("#ines-body", { x: 0, rot: 0 }, { at: "filed+1.95", for: 0.3 }); feel(s, "pip", "glad", "filed+1.9");
  },
});

/* ---------- 4. wide again: the clean list walks out ---------- */
const CLEAN = [["start", 95]];
scene({
  id: "clean", name: "The clean list", enter: "unroll",
  say: ["[calm] Now the {doubles}doubles go out,", "[warm] and everyone else {stays}stays in."],
  facts: ["invented story for the sample"], tail: 1.1, look: "stays+1",
  ground: () => table({ x: -260, y: -60, w: 1870, h: 1190, rot: 1.2, sheet: 2, tapes: ["tr"], props: "" }),
  draw: (s) => {
    const K = [6, 0, 3, 4, 2, 5, 7, 1, 0], w = 2600;
    return drawing(
      `<g transform="translate(560 226) rotate(2.4)"><g id="tape">${`<g transform="translate(${-w + 900} 0)">${strip(w, 296, K.map((k, i) => customer(w - 150 - i * 232, 276, k, { id: `q${i}`, on: "strip", h: 198, mood: i % 3 ? "glad" : "calm", mark: 1 })).join(""), { torn: "r", seed: 9, creases: [w - 480, w - 960, w - 1440] })}</g>`}</g></g>` +
      `<g id="body">${plate([[-120, 90], [520, 90], [640, 200], [640, 740], [-120, 740]], { fill: "wash", w: 3 })}${plate([[-120, 126], [506, 126], [602, 216], [602, 704], [-120, 704]], { fill: "deep" })}${hatch([[602, 216], [640, 200], [640, 740], [602, 704]], { gap: 13 })}${hatch([[-120, 90], [520, 90], [506, 126], [-120, 126]], { gap: 13 })}${hatch([[-120, 704], [602, 704], [640, 740], [-120, 740]], { gap: 13 })}</g>` +
      pipe([[120, 90], [120, -40]], { d: 70, flanges: false }) + centre(330, 330, 230) + gear(330, 330, 150, { id: "wheel", teeth: 10, depth: 44, w: 3 }) + gear(94, 284, 82, { id: "g4", teeth: 9, spokes: 0 }) +
      basket(140, 742, 250, 160, { part: "back" }) + customer(262, 896, 1, { id: "twin", h: 200, mood: "glad" }) + basket(140, 742, 250, 160, { part: "front" }) +
      worker(500, 700, { id: "thrower", h: 250, stripe: 2, face: -1, mood: "glad", near: [60, 20], far: [40, 20] }) + bolts([[620, 240], [620, 470], [620, 690], [40, 108], [300, 108]], 7) +
      worker(1120, 924, { id: "ines", h: 340, hat: "none", hair: "bun", scarf: true, face: 1, mood: "glad", near: [30, 70], far: [146, 22] }) +
      pip(1380, 922, { h: 300, look: -1, mood: "glad" }) + pencil(1560, 830, 420, { rot: 16 }));
  },
  play(s) {
    s.camera({ x: 900, y: 560, zoom: 1.06 }, { at: 0, for: 0 }).camera({ x: 990, y: 540, zoom: 1.01 }, { at: "in", for: 5 });
    turn(s, "#wheel", [["start", -9]]); turn(s, "#g4", [["start", 10]]);
    const m = motor(s, CLEAN); s.tween("#tape", { x: [-150, -150 + m.total] }, { at: 0, for: m.for, ease: "linear", step: 0 });
    s.enter("#twin", { move: "plop", dist: 420, turn: -160, at: "doubles-0.1", db: 1 }); s.sway("#twin", { rot: 3, period: 2.4, at: "doubles+0.6" });
    s.tween("#thrower-near", { rot: -60 }, { at: "doubles-0.45", for: 0.2 }).tween("#thrower-near", { rot: 0 }, { at: "doubles", for: 0.5 });
    range(9, (i) => (s.sway(`#q${i}`, { rot: 2.2, period: 2 + (i % 3) * 0.4 }), ""));
    s.sway("#ines-far", { rot: 11, period: 1.7 }).sway("#ines-scarf", { rot: 6, period: 2.6 }).sway("#ines-body", { rot: 1.2, period: 4 });
    pipLives(s); s.tween("#pip", { rot: -9 }, { at: "stays+0.5", for: 0.35, ease: "out" }).tween("#pip", { rot: 0 }, { at: "stays+1.2", for: 0.5 });
    ["in", "doubles+0.9", "stays-0.2", "stays+1.1"].forEach((t, i) => s.sound(["gear-click1", "gear-click2", "gear-click3"], t, { db: -8, pan: -0.4 }));
  },
});
