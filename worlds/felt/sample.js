/* The sample film of the world "Felt and thread". Fictional: a salon, its owner, and Noor who sews.
   The calendar is a quilt with a button for every visit. The bills are a cloth with a pocket. The thread between them is the new connection. */

const quiltColors = [MOOD.cream, MOOD.soft, tone(MOOD.one, 0.35), MOOD.cream, tone(MOOD.two, 0.3)];
const VISIT = [MOOD.trouble, MOOD.two, MOOD.ink, MOOD.trouble, MOOD.wood];
const calendar = (x, y, o = {}) => hanging(x, y, 640, 590, MOOD.one, flat(satin("VISITS", { x: 176, y: 52, size: 78, color: MOOD.trouble }) + quilt(5, 3, 116, quiltColors, { x: 36, y: 186 }) + [[1, 0], [3, 0], [4, 1], [2, 1], [1, 2], [3, 2], [4, 2]].map(([a, b], i) => button(27, VISIT[i % 5], { x: 36 + a * 116 + 55, y: 186 + b * 116 + 55, seed: i })).join("")), o);
/* .back is drawn first, then what falls in, then .front */
const bills = (x, y, o = {}) => ({ back: hanging(x, y, 640, 590, MOOD.two, satin("BILLS", { x: 90, y: 52, size: 78, color: MOOD.cream }) + pocketBack(430, 330, MOOD.two, { x: 60, y: 210 }), o), front: piece(x + 60, y + 210, 430, 330, { id: o.id && o.id + "-front" }, pocketFront(430, 330, tone(MOOD.two, 0.16)) + button(24, MOOD.one, { x: 215, y: 164 })) });
const owner = (x, y, o = {}) => doll(x, y, { id: "owner", style: "bun", hair: "#b9aea2", skin: SKIN.fair, coat: MOOD.trouble, apron: MOOD.cream, face: "tired", ...o });
const NOOR = { style: "bob", hair: "#33221f", skin: SKIN.tan, coat: MOOD.person, scarf: MOOD.thread, face: "calm" };
const nameTag = (id, words, w, size = 52) => piece(0, 0, 1, 1, { id, origin: "0 0", style: "visibility:hidden" }, tape(w, 96, { x: -w / 2, y: 26, ends: null, k: 2 }) + satin(words, { x: -satinWidth(words, size) / 2, y: 48, size, color: MOOD.ink, k: 2 }) + [w > 300 ? -w / 2 + 34 : -w / 4, w > 300 ? w / 2 - 34 : w / 4].map((q) => svg(1, 1, `<path d="M${q} 44C${q - 22} 40 ${q - 20} -12 ${q} -12C${q + 20} -12 ${q + 22} 40 ${q} 44" fill="none" stroke="rgba(${MOOD.shade},.35)" stroke-width="6" transform="translate(4 6)"/><path d="M${q} 44C${q - 22} 40 ${q - 20} -12 ${q} -12C${q + 20} -12 ${q + 22} 40 ${q} 44" fill="none" stroke="#a7adae" stroke-width="5.5"/><path d="M${q - 14} 30C${q - 18} 10 ${q - 12} -6 ${q} -10" fill="none" stroke="#fff" stroke-width="1.8"/>`, { style: "position:absolute;left:0;top:0" })).join(""));

scene({
  id: "two", name: "Two walls", ground: false, lead: 0.2, tail: 0.4, look: "carry+1.2",
  say: ["[warm] A salon kept visits on one wall, {bills}bills on the other.", "[tired] Every visit was {carry}carried over by hand."],
  facts: ["the salon, its owner and Noor are fictional"],
  draw: () => { const b = bills(1400, 130, { id: "bills" }); return room() + layer(0.55, windowOn(800, 150, 330, 330)) + layer(0.8, plant(1235, 800, 0.95, { id: "plant" }))
    + layer(1, calendar(-84, 130, { id: "cal" }) + b.back + piece(1580, 330, 1, 1, { id: "drop1" }, button(40, MOOD.trouble)) + piece(1690, 330, 1, 1, { id: "drop2" }, button(40, MOOD.one)) + b.front
      + owner(640, 880, { armL: [-14, -98], armR: [14, 98], handR: piece(-46, 0, 1, 1, { id: "held" }, button(46, MOOD.trouble)) }))
    + layer(1.25, pim(330, 893, { size: 1.05 })) + layer(1.4, lamp(1290, 70, 1.25, { id: "lamp", soft: 3 })); },
  play(s) {
    s.sway("#lamp", { rot: 1.1, period: 6 }); s.sway("#plant .leaf", { rot: 1.6, period: 5, stagger: 0.7 }); s.sway("#cal", { rot: 0.25, period: 7 });
    s.sway("#pim-in", { scaleY: 0.012, period: 4 }); s.talk("#pim-in", { y: -6, rot: -1.5 }); s.tween("#pim-arm", { rot: -120 }, { at: "line1", for: 0.4, ease: "over" }); s.tween("#pim-arm", { rot: -62 }, { at: "bills", for: 0.4, ease: "over" }); s.tween("#pim-arm", { rot: -28 }, { at: "line2", for: 0.5 });
    s.hide("#drop1", 0); s.hide("#drop2", 0);
    const give = (n, t) => { s.hide("#held", t); s.show("#drop" + n, t); s.tween("#drop" + n, { x: [-170, -40], y: [230, -70], rot: [0, 120] }, { at: t, for: 0.26, ease: "out" }); s.tween("#drop" + n, { x: 20, y: 210, rot: 250 }, { at: t + 0.26, for: 0.34, ease: "fall" }); s.sound(["button-click1", "button-click2"], t + 0.58, { el: s.$("#drop" + n), db: -3 }); s.tween("#bills-front", { y: [0, 7] }, { at: t + 0.58, for: 0.08, ease: "out" }); s.tween("#bills-front", { y: 0 }, { at: t + 0.66, for: 0.3, ease: "over" }); };
    walk(s, "owner", 660, { at: 0.35, for: 2.3 }); give(1, 2.75); walk(s, "owner", 40, { at: 3.35, for: 1.9 }); s.show("#held", 5.3); s.sound("button-click2", 5.3, { db: -8 });
    s.tween("#owner-head", { rot: [0, -9] }, { at: 5.2, for: 0.3 }); s.tween("#owner-head", { rot: 7, y: 6 }, { at: "carry-0.4", for: 0.5 });
    walk(s, "owner", 770, { at: "carry-0.6", for: 2.2 }); give(2, s.time("carry") + 1.55);
    s.camera({ x: 975, y: 555, zoom: 1.06 }, { at: 0, for: s.dur, ease: "linear" });
  },
});

scene({
  id: "noor", name: "Noor picks up a needle", enter: "turn", ground: false, look: "thread+1.2", lead: 0.2, tail: 0.4,
  say: ["[bright] Then {noor}Noor picked up a needle.", "She ran one {thread}thread from visits to bills."],
  facts: ["Noor is fictional"],
  draw: () => layer(0.4, felt(cutRect(2500, 1300, { x: -290, y: -200, seed: 4 }), tone(MOOD.ground, -0.12), { lift: 0, fuzz: 0, seed: 5 }))
    + layer(0.6, piece(1240, 330, 760, 60, {}, spool(92, 138, MOOD.trouble, { x: 40, y: -138 }) + spool(120, 180, MOOD.one, { x: 160, y: -180 }) + spool(84, 120, MOOD.two, { x: 306, y: -120 }) + spool(110, 160, MOOD.cream, { x: 420, y: -160 }) + spool(96, 190, MOOD.trouble, { x: 556, y: -190 }) + felt(cutRect(860, 40, { seed: 2 }), MOOD.wood, { lift: 2, stitch: null }))
      + piece(120, 60, 1, 1, { id: "pic", rot: -2 }, felt(cutRect(400, 330, { seed: 8 }), MOOD.cream, { stitch: MOOD.trouble, lift: 1.4 }) + `<div class="felt" style="left:200px;top:172px">${satinPath("M0 88C-128 6 -86 -88 0 -30C86 -88 128 6 0 88Z", { width: 34, color: MOOD.trouble, k: 1.5 })}</div>`))
    + layer(0.92, doll(960, 1165, { id: "noor", size: 2, only: "body", ...NOOR }))
    + layer(1, table(700) + piece(-160, 730, 970, 420, { id: "cl", rot: 0.6 }, felt(cutRect(970, 420, { seed: 5, wob: 5 }), MOOD.one, { stitch: MOOD.cream, lift: 1.3 }) + quilt(5, 2, 172, quiltColors, { x: 66, y: 44 }) + button(48, MOOD.trouble, { x: 494, y: 126 }) + button(48, MOOD.ink, { x: 324, y: 128 }))
      + piece(1120, 734, 970, 420, { id: "cr", rot: -0.6 }, felt(cutRect(970, 420, { seed: 6, wob: 5 }), MOOD.two, { stitch: MOOD.cream, lift: 1.3 }) + satin("BILLS", { x: 180, y: 50, size: 104, color: MOOD.cream }))
      + yarn("run", { width: 9 }) + doll(960, 1165, { id: "arms", size: 2, only: "arms", ...NOOR, armL: [30, -70], armR: [-20, -120], handR: piece(4, 84, 1, 1, { id: "nd", rot: 86, origin: "0 0" }, needle(82, 5)) }))
    + layer(1.35, spool(250, 330, MOOD.thread, { x: 80, y: 600, soft: 3 })),
  play(s) {
    const A = [772, 786], B = [1158, 790];
    s.sway("#noor-head", { rot: 1.4, y: 1.5, period: 4.6 }); s.sway("#cl", { rot: 0.12, period: 6 });
    reach(s, "arms", "L", 700, 800, { at: 0, for: 0 }); reach(s, "arms", "R", 1290, 420, { at: 0, for: 0, bend: 1 });
    reach(s, "arms", "R", 1300, 330, { at: "noor", for: 0.5, ease: "over", bend: 1 }); s.sound("needle-pull3", "noor+0.1", { db: -2 }); s.tween("#noor-head", { rot: 8 }, { at: "noor", for: 0.5 });
    reach(s, "arms", "R", A[0] + 74, A[1] - 126, { at: "line2-0.3", for: 0.62, bend: 1 }); s.tween("#noor-head", { rot: -9, y: 8 }, { at: "line2-0.2", for: 0.6 }); s.sound("needle-pull1", "line2+0.32");
    reach(s, "arms", "R", B[0] - 40, B[1] - 118, { at: "thread", for: 0.9, bend: 1 }); s.tween("#noor-head", { rot: 9, y: 8 }, { at: "thread+0.2", for: 0.7 }); s.sound("thread-pull1", "thread"); s.sound("needle-pull2", "thread+0.9");
    reach(s, "arms", "R", 1330, 470, { at: "thread+1.25", for: 0.6, ease: "out", bend: 1 }); s.sound("thread-pull1", "thread+1.3", { db: -2 }); s.tween("#noor-head", { rot: 0, y: 0 }, { at: "thread+1.6", for: 0.6 });
    const t0 = s.time("line2") + 0.32, t1 = s.time("thread") + 0.9, tail = [[200, 1010], [420, 860]];
    strand(s, "#run", (t) => { const p = palmAt(s, "arms", "R", t), h = [p[0] - 6, p[1] + 20], sag = (a, b, q) => slack(a, b, { sag: q }).points; if (t < t0) return `M${p[0] - 6} ${p[1]}C${p[0] + 40} ${p[1] + 160} ${p[0] - 90} ${p[1] + 190} ${p[0] - 30} ${p[1] + 290}`; if (t < t1) return [...sag(A, p, 26 + Math.max(0, 40 - (t - t0) * 20))]; const w = Math.max(0, 1 - (t - t1) / 0.7); return Kit.smooth(sag(A, B, 10 + 46 * w), false) + Kit.smooth(sag(B, p, 8 + 50 * w), false); });
    s.camera({ x: 965, y: 575, zoom: 1.1 }, { at: "line2", for: 2.6 });
  },
});

scene({
  id: "snap", name: "The long name", enter: "hoop", look: "snap+0.2", lead: 0.2, tail: 1.1, pause: { 2: 0.25 },
  say: ["Short names {slid}slid right over.", "[wry] Then a {long}long one. {snap}It snapped.", "[warm] So she {twist}twisted it double. This one {holds}holds."],
  facts: ["the names on the tags are fictional"],
  ground: () => layer(0.6, `<div class="linen" style="position:absolute;left:-300px;top:-300px;width:2520px;height:1680px;background-image:${linen(MOOD.floor)}"></div>`) + layer(0.8, felt(cutRect(620, 470, { x: 760, y: 610, seed: 12 }), tone(MOOD.floor, 0.1), { stitch: tone(MOOD.floor, 0.45), inset: 22, len: 22, gap: 16, tw: 6, lift: 0.6 })),
  draw: () => layer(1, piece(-330, -90, 800, 1260, { id: "left", rot: 1 }, felt(cutRect(800, 1260, { seed: 3, wob: 7 }), MOOD.one, { stitch: MOOD.cream, inset: 24, len: 26, gap: 17, tw: 8, lift: 2.2, k: 1.3 }) + felt(cutRect(400, 380, { x: 330, y: 400, seed: 9 }), MOOD.cream, { stitch: MOOD.trouble, inset: 20, len: 22, gap: 15, tw: 7, k: 1.5 }) + felt(cutRect(400, 380, { x: 330, y: 810, seed: 8 }), MOOD.soft, { stitch: MOOD.cream, inset: 20, len: 22, gap: 15, tw: 7 }) + button(122, MOOD.trouble, { x: 520, y: 590, k: 2 }))
      + piece(1430, -90, 800, 1260, { id: "right", rot: -1 }, felt(cutRect(800, 1260, { seed: 4, wob: 7 }), MOOD.two, { stitch: MOOD.cream, inset: 24, len: 26, gap: 17, tw: 8, lift: 2.2, k: 1.3 }) + pocketBack(560, 720, MOOD.two, { x: 70, y: 400 }))
      + nameTag("t1", "MIA", 200) + nameTag("t2", "LEO", 200) + yarn("one", { width: 10 }) + yarn("half", { width: 10 }) + yarn("tw1", { width: 11 }) + yarn("tw2", { width: 11, color: tone(MOOD.thread, 0.22) }) + yarn("cord", { width: 21, cord: true })
      + pim(900, 898, { size: 1.3, id: "pim", eyes: "up" }) + nameTag("t3", "ANNA-MARGUERITE", 800, 50)
      + piece(1430, -90, 800, 1260, { id: "front", rot: -1 }, pocketFront(560, 720, tone(MOOD.two, 0.12), { x: 70, y: 400, inset: 24, len: 26, gap: 17, tw: 8 }) + satin("BILLS", { x: 152, y: 760, size: 92, color: MOOD.cream })))
    + layer(1.15, piece(1470, 330, 1, 1, { id: "hand", origin: "300px 0", rot: 8 }, hand())),
  play(s) {
    const A = [430, 292], B = [1560, 322], S = (q) => s.time(q), snap = S("snap") + 0.18, twist = S("twist"), hold = S("holds");
    const ez = Film.ease, cl = (v) => Math.max(0, Math.min(1, v));
    /* where each tag is on the line, 0 to 1. null: not there */
    const small = (t, t0) => { const u = (t - t0) / 1.35; return u < 0 || u > 1.25 ? null : u; };
    const g1 = S("slid") - 0.55, g2 = g1 + 0.62, l0 = S("long") - 0.35;
    const W = 0.324, uLong = (t) => -0.06 + 0.56 * ez.out(cl((t - l0) / (snap - l0 + 0.1)));
    const uBack = (t) => 0.45 + 0.25 * ez.inOut(cl((t - hold) / 0.9)), drop = hold + 0.85;
    /* the long tag hangs from two clips: middle and tilt come from the line at both */
    const hang = (t, u) => { const L = line(t), q = (v) => { const p = L.on(cl(v)); return [A[0] + (B[0] - A[0]) * v, p[1]]; }, a = q(u - W), b = q(u + W); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI]; };
    const lift = hold - 0.45;
    const line = (t) => { if (t >= lift) { return slack(A, B, { sag: 14, at: uBack(t), wide: W, load: 46 * cl((t - lift) / 0.3) * (1 - ez.over(cl((t - drop) / 0.4))) }); } if (t >= l0 && t < snap) return slack(A, B, { sag: 22, at: uLong(t), wide: W, load: 150 * ez.inOut(cl((t - l0) / (snap - l0))) + Math.sin(t * 60) * 5 * cl((t - l0) / 0.9) }); const a = small(t, g1), b = small(t, g2), u = b !== null && b < 1 ? b : a; return slack(A, B, { sag: 26, at: cl(u ?? 0.5), load: u !== null && u < 1 ? 26 : 0 }); };
    const put = (id, on, x = 0, y = 0, r = 0) => { const e = s.$(id); e.style.visibility = on ? "visible" : "hidden"; if (on) e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)`; };
    s.tick((t) => { [["#t1", g1], ["#t2", g2]].forEach(([id, t0]) => { const u = small(t, t0); if (u === null) return put(id, false); const L = line(t), p = L.on(Math.min(1, u)), over = Math.max(0, u - 1); put(id, true, p[0] + over * 900, p[1] + 10 + over * over * 2600, 13 * Math.sin(u * 9) * (1 - u * 0.6) - 5); }); }, { at: 0 });
    s.tick((t) => {
      if (t < l0) return put("#t3", false);
      if (t < snap) { const h = hang(t, uLong(t)); return put("#t3", true, h[0] - (1 - cl((t - l0) / 0.4)) * 400, h[1], h[2]); }
      const P = [945, 497];
      if (t < lift) { const q = cl((t - snap) / 0.36), p0 = hang(snap - 0.01, uLong(snap)), h = cl((t - snap - 0.36) / 0.5), b = Math.sin(h * Math.PI) * 26; return put("#t3", true, p0[0] + (P[0] - p0[0]) * q, p0[1] + (P[1] - p0[1]) * q * q - b, -9 * q + Math.sin(h * 9) * 4 * (1 - h)); }
      const k = ez.inOut(cl((t - lift) / 0.4)), h = hang(Math.min(t, drop), uBack(t));
      if (t < drop) return put("#t3", true, P[0] + (h[0] - P[0]) * k, P[1] + (h[1] - P[1]) * k, -9 * (1 - k) + h[2] * k);
      /* lets go, tips over and stands in the pocket */
      const q = cl((t - drop) / 0.5), n = Math.exp(-6 * Math.max(0, t - drop - 0.5)) * Math.sin(Math.max(0, t - drop - 0.5) * 18) * 3; put("#t3", true, h[0] + (1790 - h[0]) * ez.out(q), h[1] + (560 - h[1]) * q * q, h[2] + (80 - h[2]) * ez.inOut(q) + n);
    }, { at: 0 });
    const off = "M-900 -900L-899 -900";
    strand(s, "#one", (t) => { if (t < snap) return line(t).points; if (t > twist - 0.1) return off; const q = t - snap, k = ez.out(cl(q / 0.5)), a = 1.0 - k * 0.85 + Math.exp(-3 * q) * Math.sin(q * 13) * 0.35, L = 470; return Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [A[0] + Math.sin(a * (0.5 + u * 0.6)) * L * u + Math.sin(u * 7 + q * 8) * 26 * u * Math.exp(-2.5 * q), A[1] + Math.cos(a * (0.5 + u * 0.6)) * L * u * (0.4 + 0.6 * k)]; }); });
    strand(s, "#half", (t) => { if (t < snap || t > twist - 0.1) return off; const q = t - snap, k = ez.out(cl(q / 0.5)), a = -1.1 + k * 0.9 + Math.exp(-3 * q) * Math.sin(q * 11) * 0.4, L = 500; return Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [B[0] + Math.sin(a * (0.5 + u * 0.6)) * L * u - Math.sin(u * 8 + q * 9) * 30 * u * Math.exp(-2.5 * q), B[1] + Math.cos(a * (0.5 + u * 0.6)) * L * u * (0.4 + 0.6 * k)]; }); });
    const done = twist + 1.25, two = (f) => (t) => { if (t < twist - 0.1 || t >= done) return off; const q = cl((t - twist + 0.1) / 0.45), v = cl((t - twist - 0.3) / 0.95), n = 2 + v * 11, amp = 46 * (1 - v) ** 0.8 + 7, X = 1440; return Array.from({ length: 60 }, (_, i) => { const u = (i / 59) * ez.out(q); return [A[0] + (X - A[0]) * u, A[1] + (B[1] - A[1]) * u + 22 * 4 * u * (1 - u) + f * amp * Math.sin(u * n * Math.PI + v * 9) * Math.sin(Math.min(1, u * 6) * 1.57)]; }); };
    strand(s, "#tw1", two(1)); strand(s, "#tw2", two(-1)); strand(s, "#cord", (t) => (t < done ? off : line(t).points));
    s.hide("#hand", 0); s.show("#hand", twist - 0.35); s.tween("#hand", { x: [620, 0], y: [-60, 0] }, { at: twist - 0.35, for: 0.4, ease: "out" }); range(4, (i) => { s.tween("#hand", { rot: i % 2 ? 8 : -4 }, { at: twist + 0.3 + i * 0.23, for: 0.23, ease: "soft" }); return ""; }); s.tween("#hand", { x: 1000, y: -120 }, { at: done + 0.02, for: 0.45, ease: "in" });
    s.sway("#left", { x: 2, rot: 0.15, period: 6 }); s.sway("#pim-in", { scaleY: 0.014, period: 3.6 }); s.talk("#pim-in", { y: -5 });
    s.tween("#pim-in", { scaleY: [1, 0.82], scaleX: [1, 1.08] }, { at: snap + 0.34, for: 0.1, ease: "out" }); s.tween("#pim-in", { scaleY: 1, scaleX: 1 }, { at: snap + 0.44, for: 0.5, ease: "settle" });
    s.tween("#pim-arm", { rot: -100 }, { at: "holds", for: 0.4, ease: "over" }); s.tween("#pim", { y: [0, -34] }, { at: hold + 0.5, for: 0.2, ease: "out" }); s.tween("#pim", { y: 0 }, { at: hold + 0.7, for: 0.2, ease: "in" });
    s.sound("needle-pull1", g1 + 0.1, { pan: -0.2, db: -4 }); s.sound("needle-pull2", g2 + 0.1, { pan: 0.1, db: -4 }); s.sound(["felt-pat1", "felt-pat2"], g1 + 1.5, { pan: 0.5, db: -5 }); s.sound("felt-pat2", g2 + 1.5, { pan: 0.5, db: -5 });
    s.sound("thread-pull1", "long", { db: -2 }); s.sound("thread-snap1", snap, { db: 2 }); s.sound("cloth-lay1", snap + 0.36, { db: -2 });
    s.sound("thread-pull1", twist, { pan: 0.3 }); s.sound("thread-pull1", twist + 0.6, { db: -2 }); s.sound("needle-pull1", hold + 0.3); s.sound("felt-pat3", drop + 0.5, { pan: 0.5 });
    s.camera({ x: 950, y: 560, zoom: 1.08 }, { at: "long", for: snap - S("long"), ease: "in" }); s.camera({ x: 960, y: 540, zoom: 1 }, { at: twist, for: 1.2 });
  },
});

scene({
  id: "held", name: "She sits down", enter: "zip", ground: false, look: "sits+1.2", lead: 0.2, tail: 1,
  say: ["[warm] Now each visit finds its {walks}own way.", "And the owner finally {sits}sits down."],
  facts: ["fictional"],
  draw: () => { const b = bills(1500, 104, { id: "bills" }), c = armchair(930, 896, { color: MOOD.two, size: 1.02 }); return room() + layer(0.55, windowOn(790, 215, 330, 330)) + layer(0.8, plant(1330, 815, 1.05, { id: "plant" }))
    + layer(1, calendar(-200, 104, { id: "cal" }) + b.back + yarn("cord", { width: 15, cord: true }) + nameTag("n1", "MIA", 180, 48) + nameTag("n2", "ANNA-MARGUERITE", 640, 40) + nameTag("n3", "LEO", 180, 48) + b.front
      + felt(disc(330, 930, 892, 4, 40), MOOD.trouble, { stitch: MOOD.cream, lift: 0.7, puff: 0.1 }) + c.back
      + doll(620, 866, { id: "noor", ...NOOR, face: "glad", size: 0.86, armL: [14, 8], armR: [-24, 60] })
      + owner(1240, 890, { id: "stand", size: 0.9, face: "calm" }) + owner(930, 888, { id: "seated", size: 1.0, sit: true, face: "shut", armL: [22, -28], armR: [-26, 128], handR: piece(-4, 14, 1, 1, { id: "cup", rot: -102, origin: "0 0" }, felt("M-30 -26L30 -26L23 34L-23 34Z", MOOD.thread, { puff: 0.4, k: 2 }) + felt("M28 -14C58 -18 56 26 24 20L26 10C40 12 42 -4 28 -4Z", MOOD.thread, { puff: 0.3, k: 2, lift: 0.5 })) }) + c.front)
    + layer(1.25, pim(1500, 900, { size: 1.05, flip: true })) + layer(1.4, lamp(1330, 20, 1.25, { id: "lamp", soft: 3, color: MOOD.one })); },
  play(s) {
    const A = [330, 122], B = [1600, 292], cl = (v) => Math.max(0, Math.min(1, v)), sit = s.time("sits");
    const T = [["#n1", s.T + 0.1, 3.2], ["#n2", s.time("walks") - 0.5, 3.4], ["#n3", sit + 0.4, 3.4]];
    s.tick((t) => { const L = slack(A, B, { sag: 22 }); for (const [id, t0, d] of T) {
      const long = id === "#n2", u = (t - t0) / d, end = long ? 0.86 : 1, over = Math.max(0, (u - end) * d), e = s.$(id), p = L.on(cl(Math.min(u, end))), k = cl(over / 0.5), rot = Math.sin(t * 4 + t0) * 2.4 + (0.5 - Math.min(u, end)) * 9;
      e.style.visibility = u > 0 && (long || over < 0.45) ? "visible" : "hidden";
      /* the short ones fall in, the long one tips over and stays in the pocket */
      const x = long ? p[0] + (1690 - p[0]) * k : p[0] + over * 420, y = long ? p[1] + 8 + (388 - p[1]) * k * k : p[1] + 8 + over * over * 1500;
      e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(long ? rot * (1 - k) + 82 * Film.ease.inOut(k) : rot).toFixed(2)}deg) scale(${long ? 0.67 : 1})`; } }, { at: 0 });
    strand(s, "#cord", () => slack(A, B, { sag: 22 }).points);
    T.forEach(([, t0, d], i) => { s.sound(i % 2 ? "needle-pull1" : "needle-pull2", t0 + 0.4, { db: -9 }); if (t0 + d + 0.1 < s.dur) s.sound(["felt-pat1", "felt-pat2"], t0 + d + 0.1, { pan: 0.5, db: -7 }); });
    s.hide("#seated", 0); walk(s, "stand", -300, { at: "line2-0.5", for: sit - s.time("line2") + 0.25 }); s.hide("#stand", sit - 0.1); s.show("#seated", sit - 0.1);
    s.tween("#seated", { y: [-60, 0] }, { at: sit - 0.1, for: 0.24, ease: "in" }); s.tween("#seated", { scaleY: [1, 0.95] }, { at: sit + 0.14, for: 0.1, ease: "out" }); s.tween("#seated", { scaleY: 1 }, { at: sit + 0.24, for: 0.6, ease: "settle" }); s.tween(["#chair-back", "#chair-front"].map((q) => s.$(q)), { scaleY: [1, 0.96] }, { at: sit + 0.14, for: 0.1 }); s.tween(["#chair-back", "#chair-front"].map((q) => s.$(q)), { scaleY: 1 }, { at: sit + 0.26, for: 0.6, ease: "settle" }); s.sound("cloth-lay1", sit + 0.14, { db: 1 });
    s.sway("#seated-head", { rot: 2.4, period: 5 }); s.sway("#noor-head", { rot: 1.6, period: 4.4 }); s.tween("#noor-head", { rot: 8 }, { at: sit, for: 0.6 }); s.sway("#lamp", { rot: 1, period: 6 }); s.sway("#plant .leaf", { rot: 1.6, period: 5, stagger: 0.7 }); s.sway("#pim-in", { scaleY: 0.012, period: 4 }); s.talk("#pim-in", { y: -6, rot: -1.5 }); s.tween("#pim-arm", { rot: -130 }, { at: "walks", for: 0.4, ease: "over" }); s.tween("#pim-arm", { rot: -28 }, { at: "sits", for: 0.5 });
    s.camera({ x: 950, y: 590, zoom: 1.13 }, { at: "line2", for: 3 });
  },
});
