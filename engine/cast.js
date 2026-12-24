/* Cast: outlines of people, faces, hands, animals and props. Only shapes, no material: your world paints them.
   Everything returns a list of parts in painting order:
     { name, role, kind: "fill" | "line", d, edge, pivot: [x, y], depth, group, pts }
   role   what it is, to choose a color by: skin hair top top-dark legs shoes light dark metal accent
   d      the path. Fill it. For kind "line" stroke it
   edge   where an outline should run, when it is not all of d. A thumb has no line where it grows out of the hand
   depth  below 0 lies behind a held thing, above 0 in front of it
   group  the joints it hangs on, "body/armF/foreF". F is the limb near us, B the far one
   pts    the points behind d, and rim the points behind edge, for worlds that shake, cut or hatch along them: Cast.path(points, closed)
   Feet, or the point a thing rests on, are at 0,0. Up is minus. A standing adult is 600 high and looks right. */
(() => {
  "use strict";
  const Cast = (window.Cast = {}), D = Math.PI / 180, sin = (a) => Math.sin(a * D), cos = (a) => Math.cos(a * D), { hypot, min, max, abs } = Math;
  /* points as text: "x,y x,y! ..." A ! makes a sharp corner */
  const q = (s) => s.trim().split(/\s+/).map((v) => { const [x, y] = v.split(","); return y.endsWith("!") ? [+x, +y.slice(0, -1), 1] : [+x, +y]; });
  const lerp = (a, b, t) => a + (b - a) * t, mid = (a, b, t = 0.5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const turn = ([x, y, c], a, [ox, oy] = [0, 0]) => { const C = cos(a), S = sin(a), r = [ox + (x - ox) * C - (y - oy) * S, oy + (x - ox) * S + (y - oy) * C]; if (c) r.push(c); return r; };
  const ring = (x, y, rx, ry = rx, a = 0) => [0, 45, 90, 135, 180, 225, 270, 315].map((g) => turn([x + cos(g) * rx, y + sin(g) * ry], a, [x, y]));

  /* ---------- from points to a path: soft through every point, sharp where a point has a corner ---------- */
  const f1 = (v) => +v.toFixed(1), at = (p) => `${f1(p[0])} ${f1(p[1])}`;
  const path = (p, closed) => {
    const n = p.length, get = (i) => (closed ? p[(i + n) % n] : p[i]), dist = (a, b) => hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
    const tan = (i) => { const a = get(i - 1), b = get(i), c = get(i + 1); if (b[2] || !a || !c) return null; const u = dist(a, b), v = dist(b, c), x = ((b[0] - a[0]) / u) * v + ((c[0] - b[0]) / v) * u, y = ((b[1] - a[1]) / u) * v + ((c[1] - b[1]) / v) * u, l = hypot(x, y) || 1; return [x / l, y / l]; };
    let d = "M" + at(p[0]);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = get(i), b = get(i + 1), s = tan(i), e = tan(closed ? (i + 1) % n : i + 1), l = dist(a, b) * 0.35; d += !s && !e ? "L" + at(b) : `C${at(s ? [a[0] + s[0] * l, a[1] + s[1] * l] : mid(a, b, 0.3))} ${at(e ? [b[0] - e[0] * l, b[1] - e[1] * l] : mid(a, b, 0.7))} ${at(b)}`; }
    return d + (closed ? "Z" : "");
  };
  Cast.path = path;
  const lists = (s) => (typeof s === "string" ? [q(s)] : typeof s[0] === "string" || Array.isArray(s[0][0]) ? s.map((v) => (typeof v === "string" ? q(v) : v)) : [s]);
  const make = (p) => { p.d = p.pts.map((l) => path(l, p.kind === "fill")).join(""); if (p.rim) p.edge = p.rim.map((l) => path(l, false)).join(""); return p; };
  /* one part. shape: text, points, or a list of them. o: line, edge, depth, pivot, in (its joints) */
  const part = (name, role, shape, o = {}) => make({ name, role, kind: o.line ? "line" : "fill", pts: lists(shape), ...(o.edge ? { rim: lists(o.edge) } : {}), pivot: o.pivot || [0, 0], depth: o.depth || 0, group: o.in || "" });
  const line = (name, shape, o) => part(name, "dark", shape, { ...o, line: true });
  const move = (parts, f, g = f) => { const r = parts.map((p) => make({ ...p, pts: p.pts.map((l) => l.map(f)), ...(p.rim ? { rim: p.rim.map((l) => l.map(f)) } : {}), pivot: f(p.pivot).slice(0, 2) })); for (const k of ["joints", "at"]) if (parts[k]) r[k] = Object.fromEntries(Object.entries(parts[k]).map(([n, v]) => [n, g(v).slice(0, 2)])); return r; };

  /* Cast.place(parts, { x, y, scale, rot, flip }): the same parts somewhere else. Lines keep their width, because only the points move. */
  Cast.place = (parts, { x = 0, y = 0, scale = 1, rot = 0, flip } = {}) => move(parts, ([a, b, c]) => { const r = turn([a * scale * (flip ? -1 : 1), b * scale], rot); return c ? [r[0] + x, r[1] + y, c] : [r[0] + x, r[1] + y]; });

  /* tube(joints, widths, { root, tip }): a bent limb as one outline. widths: for each piece a list of [how far, half width, half width on the other side].
     The outside of a joint is round, the inside makes a crease. Gives { pts, edge, L, R }: edge leaves the root open. */
  const tube = (J, W, o = {}) => {
    const n = J.length - 1, seg = J.slice(1).map((b, i) => { const a = J[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 0.01, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, d, n: [-d[1], d[0]] }; }), L = [], R = [];
    const bend = seg.slice(1).map((s, i) => { const p = seg[i], g = Math.atan2(p.d[0] * s.d[1] - p.d[1] * s.d[0], p.d[0] * s.d[0] + p.d[1] * s.d[1]); return { g: abs(g) / D, side: g > 0 ? 1 : -1, h: abs(g) / 2 }; });
    seg.forEach((s, i) => {
      const near = [bend[i - 1], bend[i]], w = W[i];
      for (const [t, l, r = l] of w) for (const [side, k, out] of [[1, l, L], [-1, r, R]]) {
        if ((t === 0 && i) || (t === 1 && i < n - 1)) continue;
        const skip = near.some((b, j) => b && b.side === side && (j ? 1 - t : t) * s.l < min(k * Math.tan(b.h) + 2, s.l * 0.62)); if (skip) continue;
        out.push([s.a[0] + s.d[0] * s.l * t + s.n[0] * k * side, s.a[1] + s.d[1] * s.l * t + s.n[1] * k * side]);
      }
      const b = bend[i]; if (!b) return; const z = seg[i + 1], [, rl, rr = rl] = w.at(-1), m = [s.n[0] + z.n[0], s.n[1] + z.n[1]], ml = hypot(...m) || 1;
      for (const [side, k, out] of [[1, rl, L], [-1, rr, R]]) {
        const pt = (v, c) => { const p = [s.b[0] + v[0] * c * side, s.b[1] + v[1] * c * side]; return p; }, u = [m[0] / ml, m[1] / ml];
        if (b.side === side) { const p = pt(u, min(k / Math.cos(b.h), k * 1.5)); if (b.g > 55) p.push(1); out.push(p); }
        else if (b.g > 32) out.push(pt(s.n, k), pt(u, k * (o.bone || 1.05)), pt(z.n, k)); else out.push(pt(u, k));
      }
    });
    const end = seg[n - 1], [, r] = W[n - 1].at(-1), first = seg[0], r0 = W[0][0][1], cap = (s, p, r, k) => [[0.72, 0.7], [0, 1], [-0.72, 0.7]].map(([a, b]) => [p[0] + s.n[0] * r * a + s.d[0] * r * b * k, p[1] + s.n[1] * r * a + s.d[1] * r * b * k]);
    const tip = o.tip === false ? [] : cap(end, end.b, r, o.long || 1), root = o.root === false ? [] : cap(first, first.a, r0, -1).reverse(), back = [...R].reverse(), cut = o.cut ?? 1;
    if (o.tip === false) { L.at(-1)[2] = 1; back[0][2] = 1; }
    return { L, R, tip, pts: [...root, ...L, ...tip, ...back], edge: [...L.slice(cut), ...tip, ...back.slice(0, back.length - cut)] };
  };

  /* ---------- hands ---------- */
  const F3 = (w) => [[[0.2, w * 0.98], [0.55, w * 0.95], [1, w * 1.03]], [[0.5, w * 0.92], [1, w * 0.96]], [[0.5, w * 0.94], [1, w * 0.74]]];
  const T3 = (w) => [[[0, w * 1.3], [0.55, w * 1.12], [1, w * 1.06]], [[0.5, w * 0.9], [1, w]], [[0.45, w * 1.02], [1, w * 0.7]]];
  /* three bones from a base point: angle of the first one (0 is up), lengths, and how much each joint bends */
  const bones = ([x, y], a, len, bend = [0, 0]) => { const J = [[x, y]]; len.forEach((l, i) => { if (i) a += bend[i - 1]; const p = J.at(-1); J.push([p[0] + sin(a) * l, p[1] - cos(a) * l]); }); return J; };
  const up = (t) => [...t.R, ...[...t.tip].reverse(), ...[...t.L].reverse()];
  const across = (J, i, r, k = 0.7) => { const a = J[i - 1], b = J[i], c = J[i + 1] || b, dx = c[0] - a[0], dy = c[1] - a[1], l = hypot(dx, dy), n = [-dy / l, dx / l], e = [dx / l, dy / l]; return [[b[0] + n[0] * r * k, b[1] + n[1] * r * k], [b[0] - e[0] * r * 0.14, b[1] - e[1] * r * 0.14], [b[0] - n[0] * r * k, b[1] - n[1] * r * k]]; };
  const nail = (J, r, s = 0) => { const a = J.at(-2), b = J.at(-1), l = hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-e[1], e[0]], p = (u, v) => [b[0] + n[0] * r * (u + s) + e[0] * r * v, b[1] + n[1] * r * (u + s) + e[1] * r * v]; return [p(0.46, 0.5), p(0.5, -0.35), p(0, -0.72), p(-0.5, -0.35), p(-0.46, 0.5)]; };
  /* a finger folded into a fist, seen from the palm side */
  const roll = (x, top, bot, w, k = 0) => { const h = bot - top; return [[x - w, top + 24], [x - w * 0.66, top + 5], [x, top], [x + w * 0.66, top + 5], [x + w, top + 24], [x + w * 1.02 + k * 0.5, top + h * 0.55], [x + w * 0.86 + k, bot - 14], [x + w * 0.3 + k, bot], [x - w * 0.4 + k, bot - 1], [x - w * 0.9 + k, bot - 16], [x - w * 1.02 + k * 0.5, top + h * 0.5]]; };
  const FOLD = [[-61, -222, -112, 23], [-17, -236, -104, 23.5], [27, -228, -106, 22], [66, -204, -116, 19]];
  const folded = (list) => list.flatMap((i) => { const [x, t, b, w] = FOLD[i], n = ["index", "middle", "ring", "little"][i]; return [part(n, "skin", roll(x, t, b, w, -4), { depth: 1 }), line(n + "-crease", [[x - w * 0.66 - 3, b - 40], [x - 2, b - 35], [x + w * 0.62 - 3, b - 41]], { depth: 1 })]; });
  /* a thumb over the hand. Its outer line runs down to the wrist, its inner one fades into the palm */
  const thumbOver = (J, w, s = 0, wrist = "-50,40! -51,8", end = "-6,-20!", fade = 2) => { const t = tube(J, T3(w), { root: false }), o = [...q(wrist), ...t.R.slice(1), ...[...t.tip].reverse(), ...[...t.L].reverse().slice(0, -fade || 9)]; return [part("thumb", "skin", [...o, ...q(end)], { edge: o, depth: 1 }), line("thumb-nail", nail(J, w * 0.76, s), { depth: 1 }), line("thumb-crease", across(J, 2, w, 0.55), { depth: 1 })]; };
  const flatHand = (o) => {
    const f = [[-60, -212, -6, [76, 50, 42], 22], [-16, -226, -1, [84, 55, 44], 22.5], [29, -219, 4, [78, 52, 43], 21.5], [69, -192, 11, [58, 38, 36], 18.5]].map(([x, y, a, l, w]) => { const J = bones([x, y], a * o.spread + (o.lean || 0), l, o.bend || [1, 1]); return { J, w, t: tube(J, F3(w), { root: false, long: 1.05 }) }; });
    const TJ = o.thumb, T = tube(TJ, T3(27), { root: false }), web = (a, b) => { const p = a.t.L[0], r = b.t.R[0]; return [(p[0] + r[0]) / 2, max(p[1], r[1]) + 5]; };
    const pts = [...q("-50,130! -50,50 -48,6 -62,-30"), ...up({ ...T, R: T.R.slice(1), L: T.L.slice(2) }), ...q(o.web), ...f.flatMap((v, i) => [...up(v.t), ...(f[i + 1] ? [web(v, f[i + 1])] : [])]), ...q("93,-140 92,-92 74,-36 54,6 52,50 54,130!")];
    return [part("hand", "skin", pts, { edge: pts }), line("crease-thumb", "-78,-168 -34,-156 -8,-116 -10,-66 -22,-24"), line("crease-head", "-72,-164 -20,-142 36,-124 66,-96"), line("crease-heart", "88,-146 50,-164 10,-168 -22,-196"), line("creases", [...f.flatMap((v) => [across(v.J, 1, v.w), across(v.J, 2, v.w, 0.62)]), across(TJ, 2, 25, 0.6)])];
  };
  /* the hand from the thumb's side: back of the hand on the right, fingers bend to the left */
  const sideHand = (index, thumb, others, o = {}) => {
    const I = tube(index, F3(24), { root: false }), body = [...q("-42,130! -42,50 -40,4 -30,-40 -30,-110"), ...(o.crotch || q("-22,-158")), ...up(I), ...q("54,-168 50,-100 42,-30 38,6 42,50 44,130!")];
    return [...others.map(([n, J, w]) => part(n, "skin", tube(J, F3(w)).pts, { depth: -1 })), ...others.map(([n, J, w]) => line(n + "-crease", across(J, 2, w, 0.6), { depth: -1 })), part("hand", "skin", body, { edge: body }), line("knuckle", [across(index, 1, 24, 0.62), across(index, 2, 23, 0.5)]), ...(o.inside || []), ...thumbOver(thumb, 26, 0.22, "-42,44! -42,12", undefined, 0)];
  };
  const HANDS = {
    open: () => flatHand({ spread: 1.25, web: "-83,-172", thumb: q("-44,-52 -104,-128 -140,-190 -160,-250") }),
    wave: () => Cast.place(flatHand({ spread: 2.1, web: "-86,-158", lean: 1, bend: [3, 4], thumb: q("-44,-52 -112,-120 -166,-168 -204,-216") }), { rot: 12 }),
    fist: () => { const b = q("-48,130! -50,50 -48,6 -46,-36 -70,-110 -86,-180 -66,-206 0,-212 60,-196 88,-160 90,-110 78,-46 54,4 50,50 52,130!"); return [part("hand", "skin", b, { edge: b }), ...folded([3, 2, 1, 0]), line("crease-heel", "74,-92 52,-66 40,-30", { depth: 1 }), ...thumbOver(q("-56,-34 -84,-104 -30,-142 30,-140"), 27)]; },
    point: () => { const J = bones([-60, -196], -2, [88, 60, 48], [1, 1]), t = tube(J, F3(23), { root: false }), b = [...q("-48,130! -50,50 -48,6 -46,-36 -66,-110 -86,-160"), ...up(t), ...q("0,-206 60,-192 88,-160 90,-110 78,-46 54,4 50,50 52,130!")]; return [part("hand", "skin", b, { edge: b }), line("creases", [across(J, 1, 23), across(J, 2, 22, 0.62)]), ...folded([3, 2, 1]), line("crease-heel", "74,-92 52,-66 40,-30", { depth: 1 }), ...thumbOver(q("-56,-34 -88,-108 -44,-156 14,-164"), 27)]; },
    press: () => sideHand(q("26,-190 14,-284 -8,-344 -14,-392"), q("-14,-50 -62,-124 -74,-190 -62,-246"), [["middle", q("14,-184 -14,-262 -70,-226 -44,-172"), 23]]),
    pinch: () => sideHand(q("28,-192 26,-290 -26,-352 -78,-330"), q("-14,-50 -72,-128 -110,-212 -98,-292"), [["little", q("44,-160 104,-232 126,-292 128,-342"), 18], ["ring", q("42,-172 84,-270 90,-342 76,-396"), 20.5], ["middle", q("36,-184 58,-290 40,-364 4,-408"), 22]]),
    write: () => Cast.place(sideHand(q("28,-192 44,-288 -8,-350 -70,-368"), q("-14,-50 -70,-122 -98,-206 -76,-284"), [["ring", q("36,-172 24,-240 -34,-268 -84,-226"), 21], ["middle", q("36,-184 38,-270 -18,-318 -84,-318"), 22]], { inside: [part("pen", "accent", "-140,-377! -122,-393! 118,-108! 128,-84 104,-94!"), part("pen-tip", "metal", "-140,-377! -122,-393! -162,-424!")] }), { rot: -112 }),
    hold: () => { const b = q("-50,130! -52,50 -48,6 -48,-34 -74,-100 -92,-200 -60,-250 40,-250 92,-190 96,-120 76,-44 54,6 52,50 54,130!"), tips = [[-344, 21], [-298, 22], [-252, 21.5], [-210, 19]]; return [part("hand", "skin", b, { edge: b, depth: -1 }), ...tips.flatMap(([y, w], i) => [part(["index", "middle", "ring", "little"][i], "skin", tube([[106, y + 4], [84, y], [62 + i * 3, y - 2]], [[[0, w], [1, w]], [[0.4, w * 0.96], [1, w * 0.76]]]).pts, { depth: 1 })]).reverse(), ...thumbOver(q("-70,-70 -102,-172 -78,-250 -34,-304"), 28, 0, "-51,40! -52,8", "-66,-96! -6,-50!")]; },
  };
  /* Cast.hand(name, { sleeve, rot, flip, scale, x, y }): one large hand, 400 high, fingers up, the wrist at 0,0.
     open (palm to us), wave, fist, point, press (one finger, from the side), pinch, write (with a pen, lies on its side), hold.
     hold and fist wrap around things: paint your thing with { inside } in Cast.paint. A phone of 150 x 310 with its middle at 14,-262 fits hold, a bar at y -165 fits fist. */
  Cast.hand = (name = "open", o = {}) => {
    const h = (HANDS[name] || HANDS.open)(), r = { wave: 12, write: -112 }[name] || 0, back = [part("sleeve", "top", "-74,92! 0,98 78,92! 96,190! 0,198 -92,190!", { depth: -2 }), part("cuff", "light", "-60,66! 0,72 64,66! 68,104! 0,110 -64,104!", { depth: -1 })];
    if (o.sleeve !== false) h.push(...Cast.place([back[1], back[0]], { rot: r }).map((p) => ({ ...p, depth: 0 })));
    h.at = { write: { tip: turn([-160, -424], -112) }, point: { tip: [-66, -404] }, press: { tip: [-16, -410] }, pinch: { tip: [-104, -312] }, hold: { middle: [14, -262] } }[name] || {};
    return Cast.place(h, o);
  };

  /* ---------- heads ----------
     One head, drawn from the front, three quarters and the side with the same points, so it can turn. Its neck starts at 0,0, the crown is at -400. */
  const SKULL = ["0,-400 62,-386 104,-342 119,-286 117,-242 116,-198 106,-158 94,-126 76,-96 46,-70 0,-62 -46,-70 -84,-106 -110,-176 -122,-256 -108,-338 -62,-386",
    "-12,-400 56,-390 99,-350 109,-300 101,-262 110,-214 105,-176 97,-140 88,-108 68,-74 34,-62 -14,-80 -62,-120 -98,-182 -140,-258 -130,-340 -80,-388",
    "-16,-400 58,-388 102,-350 113,-302 103,-262 141,-208 113,-187 119,-158 105,-130 111,-92 76,-63 14,-84 -30,-122 -76,-166 -142,-236 -146,-326 -94,-386"].map(q);
  const key = (k, y) => { const t = min(1.999, y / 45), i = t | 0; return Array.isArray(k[0]) ? k[i].map((p, j) => [...mid(p, k[i + 1][j], t - i), ...(p[2] ? [1] : [])]) : lerp(k[i], k[i + 1], t - i); };
  const keys = (a, b, c) => [a, b, c].map(q);
  /* brow: inner end up, outer end up. eye: how open. low: upper lid pulled down. smile, gap (mouth open), wide */
  const MOODS = {
    calm: { inner: 0, outer: 0, eye: 1, smile: 0.3, gap: 0, wide: 1 }, glad: { inner: 6, outer: 4, eye: 0.82, smile: 1, gap: 0.5, wide: 1.25, cheek: 1 }, worried: { inner: 22, outer: -8, eye: 1.05, smile: -0.6, gap: 0, wide: 0.8 },
    angry: { inner: -20, outer: 12, eye: 0.7, smile: -0.8, gap: 0, wide: 1 }, tired: { inner: 6, outer: -10, eye: 0.42, smile: -0.25, gap: 0, wide: 0.85, bags: 1 }, surprised: { inner: 24, outer: 22, eye: 1.35, smile: 0, gap: 1.1, wide: 0.62 }, asleep: { inner: 4, outer: -6, eye: 0, smile: 0.15, gap: 0.12, wide: 0.7 },
  };
  const HAIRLINE = keys("-124,-206 -116,-202 -112,-226 -108,-252 -104,-270 -92,-312 -36,-350 50,-344 98,-306 113,-236", "-128,-176 -78,-158 -70,-212 -74,-252 -46,-232 -34,-302 6,-346 62,-350 96,-334 106,-306", "-112,-160 -56,-130 -40,-196 -28,-256 6,-226 18,-296 44,-338 78,-352 94,-350 108,-334");
  const TOP = keys("122,-288 106,-346 62,-390 0,-406 -62,-390 -110,-342 -126,-262", "110,-322 100,-354 54,-396 -12,-408 -82,-394 -134,-342 -144,-262", "110,-344 100,-360 54,-396 -18,-408 -98,-392 -150,-328 -148,-240");
  /* hairstyles: puff (thickness of the hair), then what hangs behind the head and what lies on it */
  const HAIR = {
    short: { puff: 0.09 }, crop: { puff: 0.03 }, bun: { puff: 0.05, knot: 1 }, pony: { puff: 0.05, tail: 1 }, bob: { puff: 0.12, side: -92, back: -80 }, long: { puff: 0.11, side: -40, back: 40 }, curls: { puff: 0.2, curl: 1 }, bald: { bald: 1 }, none: {}, cap: { puff: 0.03, hat: 1 }, hat: { puff: 0.03, hat: 1 }, beanie: { puff: 0.03, hat: 1 }, scarf: { hat: 1 },
  };
  const bumps = (p, k) => p.flatMap((a, i) => { const b = p[i + 1]; if (!b) return [a]; const m = mid(a, b), l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [[...a.slice(0, 2), 1], [m[0] - ((b[1] - a[1]) / l) * k, m[1] + ((b[0] - a[0]) / l) * k]]; });
  /* head parts. small: the few marks that read on a whole figure */
  const headParts = (o = {}) => {
    const y0 = max(-90, min(90, o.turn ?? 40)), y = abs(y0), small = o.small, m = { ...MOODS.calm, ...(typeof o.mood === "object" ? o.mood : MOODS[o.mood]) }, old = o.age === "old", kid = o.age === "child", st = HAIR[o.hair || "short"] || HAIR.short, K = (a, b, c) => key(keys(a, b, c), y), n = (a, b, c) => key([a, b, c], y);
    const blink = o.blink || 0, talk = o.talk || 0, gaze = o.gaze || [0, 0], dy = kid ? 18 : 0, ek = (kid ? 1.22 : 1) * (small ? 1.05 : 1), out = [], P = (...a) => out.push(part(...a)), Ln = (...a) => out.push(line(...a));
    let sk = key(SKULL, y).map((p, i) => { let [a, b] = p; if (o.jaw && i > 6 && i < 14) a = n(0, 30, 40) + (a - n(0, 30, 40)) * o.jaw; if (kid && i > 5 && i < 13) { a *= 1.06; b += 8; } if (i === 5 && y > 45) a += ((o.nose ?? 1) * (kid ? 0.55 : 1) - 1) * 32 * ((y - 45) / 45); if (talk && i > 7 && i < 12) b += talk * 12; return [a, b]; });
    const cen = [n(0, -12, -18), -262], puff = (p, k) => [cen[0] + (p[0] - cen[0]) * (1 + k), cen[1] + (p[1] - cen[1]) * (1 + k)];
    /* behind: long hair, bun, tail */
    if (o.view !== "back" && st.back !== undefined) P("hair-back", "hair", K(`-134,-280 0,-392 134,-280 138,-160 ${st.back > 0 ? "150,-40 132" : "134,-110 108"},${st.back} 40,${st.back + 14} -40,${st.back + 14} ${st.back > 0 ? "-132" : "-108"},${st.back} ${st.back > 0 ? "-150,-40" : "-134,-110"} -138,-160`, `-156,-280 -20,-392 90,-300 84,-190 ${st.back > 0 ? "64,-70 50" : "60,-120 44"},${st.back} 0,${st.back + 14} -80,${st.back + 14} ${st.back > 0 ? "-168" : "-140"},${st.back} ${st.back > 0 ? "-178,-40" : "-160,-110"} -164,-170`, `-164,-280 -30,-392 40,-300 20,-190 ${st.back > 0 ? "0,-70 -16" : "6,-120 -8"},${st.back} -50,${st.back + 14} -110,${st.back + 14} ${st.back > 0 ? "-186" : "-150"},${st.back} ${st.back > 0 ? "-192,-40" : "-172,-110"} -172,-170`), { depth: -1 });
    if (st.tail) P("hair-tail", "hair", K("40,-392 96,-420 140,-370 150,-260 128,-170 112,-250 84,-330", "-104,-372 -168,-392 -214,-330 -222,-220 -186,-120 -178,-220 -150,-300", "-116,-352 -180,-376 -232,-316 -244,-200 -210,-96 -198,-200 -164,-280"), { depth: -1 });
    if (st.knot) P("hair-knot", "hair", ring(n(0, -86, -118), n(-430, -424, -396), 52, 48), { depth: -1 });
    P("neck", "skin", [...K("-52,-110! -50,-40 -62,14!", "-74,-140! -62,-50 -72,14!", "-86,-160! -66,-60 -74,14!"), [n(0, -6, -14), 30], ...K("62,14! 50,-40 52,-110!", "56,14! 40,-46 40,-84!", "44,14! 30,-46 34,-84!")]);
    const nk0 = out.at(-1); nk0.rim = [nk0.pts[0].slice(0, 3), nk0.pts[0].slice(4)]; make(nk0);
    const N0 = out.length;
    if (o.view === "back") {
      P("ears", "skin", [ring(-120, -218, 20, 32), ring(120, -218, 20, 32)]); P("head", "skin", key(SKULL, 0));
      if (st.bald) P("hair", "hair", "-124,-270 -60,-250 0,-246 60,-250 124,-270 122,-190 80,-126 0,-112 -80,-126 -122,-190"); else if (o.hair !== "none") P("hair", "hair", st.back > 0 ? "0,-412 74,-398 124,-350 140,-262 146,-120 138,40 60,56 0,48 -60,56 -138,40 -146,-120 -140,-262 -124,-350 -74,-398" : `0,-412 74,-398 124,-350 134,-262 ${st.back ? "136,-140 116,-78 0,-64 -116,-78 -136,-140" : "124,-180 74,-116 0,-104 -74,-116 -124,-180"} -134,-262 -124,-350 -74,-398`);
      if (st.knot) P("hair-knot", "hair", ring(0, -400, 56, 50)); if (st.tail) P("hair-tail", "hair", "-22,-350 0,-364 22,-350 44,-240 30,-110 0,-60 -30,-110 -44,-240"); if (!small && !st.bald) Ln("hair-lines", ["-60,-370 -84,-280 -70,-170", "0,-390 6,-280 0,-150", "60,-370 86,-280 70,-170"]);
    } else {
      const ex = n(-120, -58, -22), ear = (x, w, nm) => { P(nm, "skin", [[x - w, -236 + dy], [x - w * 0.2, -254 + dy], [x + w, -238 + dy], [x + w * 0.8, -206 + dy], [x + w * 0.1, -182 + dy], [x - w * 0.8, -200 + dy]]); if (!small) Ln(nm + "-line", [[x - w * 0.4, -232 + dy], [x + w * 0.3, -238 + dy], [x + w * 0.3, -214 + dy], [x - w * 0.1, -204 + dy]]); };
      const lobes = !(o.hair === "scarf" || (st.side !== undefined && y < 30)); if (y < 40 && lobes) ear(n(120, 98, 0), 22, "ear-far"); if (y < 22 && lobes) ear(ex, 22, "ear");
      P("head", "skin", sk); if (y >= 22 && lobes) ear(ex, 26, "ear");
      /* beard before the mouth */
      const mc = [n(0, 58, 96), -126], mw = n(38, 32, 24) * m.wide;
      if (o.beard === "full" || o.beard === "long") { const lo = o.beard === "long" ? 70 : 10, jaw = [sk[13], sk[12], sk[11], sk[10], sk[9], sk[8]].map((p, i) => [mc[0] + (p[0] - mc[0]) * 1.06, p[1] + [0, 6, lo * 0.6, lo, lo * 0.8, 6][i]]); P("beard", "hair", [[n(-116, -50, -8), -232], ...(y < 22 ? [] : [[n(-112, -58, -20), -170]]), ...jaw.slice(y < 22 ? 0 : 1), ...(y < 22 ? [[116, -232], [100, -186]] : [sk[7], [n(104, 99, 113), -174]]), [mc[0] + mw * 0.7, -164], [mc[0], -166], [mc[0] - mw * 1.3, -158], [mc[0] - mw * 1.9, -140], [n(-92, -26, 22), -190]]); }
      /* mouth */
      const s = m.smile * 13, g = (m.gap * 22 + talk * 26) * (small ? 1.1 : 1), L = [mc[0] - mw, mc[1] - s], R = [mc[0] + mw * n(1, 0.86, 0.6), mc[1] - s - n(0, 1, 5)], O = { in: "mouth", pivot: mc };
      if (g > 4) { const up2 = [mc[0], mc[1] + s * 0.35 - g * 0.12], lo2 = [mc[0], mc[1] + s * 0.5 + g]; P("mouth", "dark", [[...L, 1], mid(L, up2, 0.55), up2, mid(R, up2, 0.55), [...R, 1], [lerp(R[0], lo2[0], 0.35), lerp(R[1], lo2[1], 0.75)], lo2, [lerp(L[0], lo2[0], 0.35), lerp(L[1], lo2[1], 0.75)]], O); if (!small && g > 9) { const t = min(7, g * 0.35); P("teeth", "light", [[lerp(L[0], mc[0], 0.25), lerp(L[1], up2[1], 0.5) + 2, 1], [mc[0], up2[1] + 1], [lerp(R[0], mc[0], 0.25), lerp(R[1], up2[1], 0.5) + 2, 1], [lerp(R[0], mc[0], 0.3), up2[1] + t, 1], [mc[0], up2[1] + t + 2], [lerp(L[0], mc[0], 0.3), up2[1] + t, 1]], O); } }
      else Ln("mouth", [L, [mc[0] - mw * 0.4, mc[1] + s * 0.6], [mc[0] + mw * 0.35, mc[1] + s * 0.6], R], O);
      if (!small) { Ln("lip", [[mc[0] - mw * 0.35, mc[1] + 21 + g], [mc[0], mc[1] + 24 + g], [mc[0] + mw * 0.3, mc[1] + 21 + g]], O); if (m.cheek || old) Ln("cheeks", [[[mc[0] - mw - 16, -178], [mc[0] - mw - 25, -156], [mc[0] - mw - 19, -132]], ...(y < 25 ? [[[mc[0] + mw + n(16, 7, 0), -178], [mc[0] + mw + n(25, 13, 0), -156], [mc[0] + mw + n(19, 9, 0), -134]]] : [])]); }
      /* nose: a line from the front, an outline from the side */
      const nk = (o.nose ?? 1) * (kid ? 0.6 : 1), nx = n(0, 54, 116), nl = K("-4,-222 -14,-190 -10,-178 2,-174 14,-179 17,-190", "46,-250 60,-222 80,-194 74,-180 58,-177 46,-184", "112,-198 114,-190 106,-180 96,-178 90,-184 90,-192").map(([a, b]) => [nx + (a - nx) * nk, -184 + (b + 184) * nk + dy * 0.4]);
      Ln("nose", small ? (y < 25 ? nl.slice(1) : y < 70 ? nl.slice(1, 5) : nl.slice(2)) : y < 25 ? nl.slice(1) : nl);
      /* eyes, each in its own group so it can blink: scale it flat, or redraw with blink 0 to 1 */
      for (const [nm, x, w] of [["eyeN", n(-50, -4, 66), n(25, 24, 17)], ["eyeR", n(50, 76, 104), n(25, 17, 3)]]) {
        if (nm === "eyeR" && y > 64) continue; const ey = -238 + dy, h = max(0, m.eye * (1 - blink)) * (small ? 14 : 18) * ek, W = w * ek, O = { in: nm, pivot: [x, ey] }, bw = W * 1.3, side = nm === "eyeN" ? 1 : -1, inn = -274 - m.inner - (kid ? 2 : 0) + dy, ot = -274 - m.outer + dy;
        if (h < 3) Ln(nm + "-lid", [[x - W, ey - 1], [x - W * 0.4, ey + 6], [x + W * 0.4, ey + 6], [x + W, ey - 1]], O);
        else if (small) P(nm + "-pupil", "dark", ring(x + gaze[0] * 8, ey + gaze[1] * 5, max(6, 10.5 * min(1, w / 20)), max(5, h * 1.02)), O);
        else { const almond = [[x - W, ey + 2, 1], [x - W * 0.45, ey - h], [x + W * 0.35, ey - h * 1.02], [x + W, ey + 1, 1], [x + W * 0.4, ey + h * 0.82], [x - W * 0.4, ey + h * 0.86]], r = min(11 * ek, W * 0.6), px = x + n(0, 3, 6) + gaze[0] * W * 0.42, py = ey + gaze[1] * h * 0.4, top = ey - h * 0.97, bot = ey + h * 0.84; P(nm + "-white", "light", almond, O); P(nm + "-pupil", "dark", [[px - r, max(top + 1, py - 1)], [px - r * 0.6, max(top, py - r * 0.85)], [px + r * 0.6, max(top, py - r * 0.85)], [px + r, max(top + 1, py - 1)], [px + r * 0.7, min(bot, py + r * 0.8)], [px, min(bot, py + r)], [px - r * 0.7, min(bot, py + r * 0.8)]], O); if (h > 8) P(nm + "-shine", "light", ring(px + r * 0.35, max(top + 4, py - r * 0.4), 3.2 * ek), O); Ln(nm + "-lid", [[x - W - 4, ey + 3], [x - W * 0.45, ey - h - 1], [x + W * 0.35, ey - h * 1.02 - 1], [x + W + 3, ey + 1]], O); if (m.bags || old) Ln(nm + "-bag", [[x - W * 0.7, ey + 20], [x, ey + 25], [x + W * 0.6, ey + 20]]); }
        const B = side > 0 ? [[x - bw, ot], [x, lerp(ot, inn, 0.5) - 7], [x + bw, inn]] : [[x - bw, inn], [x, lerp(ot, inn, 0.5) - 7], [x + bw * n(1, 0.85, 1), ot]], t = old ? 7 : 5.5;
        if (small) Ln("brow" + nm.slice(3), B.map(([a, b]) => [a, b - 10]), { pivot: [x, -284 + dy] }); else P("brow" + nm.slice(3), "hair", [[B[0][0], B[0][1] + t * 0.4], [B[1][0], B[1][1] - t], [B[2][0], B[2][1] - t * 0.6], [B[2][0], B[2][1] + t * 0.7], [B[1][0], B[1][1] + t * 0.6], [B[0][0], B[0][1] + t]], { pivot: [x, -274 + dy] });
      }
      if (old && !small) Ln("forehead", [[[n(-50, -10, 46), -316], [n(0, 30, 74), -322], [n(50, 74, 98), -314]], [[n(-34, 6, 58), -334], [n(0, 36, 76), -339], [n(36, 64, 92), -333]]]);
      if (o.beard && o.beard !== "none" && (o.beard !== "stubble")) P("mustache", "hair", [[mc[0], -164], [mc[0] + mw * 0.7, -160], [mc[0] + mw * n(1.35, 1, 0.7), -136], [mc[0] + mw * 0.6, -142], [mc[0], -146], [mc[0] - mw * 0.6, -142], [mc[0] - mw * 1.4, -134], [mc[0] - mw * 0.8, -160]]);
      /* hair: one shape from temple to nape, then what hangs beside the face */
      const top = key(TOP, y), lin = key(HAIRLINE, y);
      if (st.bald) { P("hair", "hair", [...K("-120,-290 -130,-262 -130,-224 -122,-188 -112,-194 -106,-222 -104,-256 -110,-290", "-146,-290 -150,-220 -120,-160 -80,-164 -72,-240 -46,-246 -44,-284 -90,-300", "-150,-290 -150,-210 -112,-156 -56,-140 -40,-236 0,-236 4,-280 -50,-300")]); if (y < 30) P("hair-far", "hair", K("124,-290 128,-240 120,-190 110,-196 106,-250 112,-290", "106,-290 110,-240 108,-200 104,-200 102,-250 104,-290", "106,-290 110,-240 108,-200 104,-200 102,-250 104,-290")); }
      else if (st.puff) {
        let ou = top.map((p) => puff(p, st.puff * (small ? 1.15 : 1))); if (st.curl) ou = bumps([lin[9], ...ou, lin[0]], small ? 26 : 22).slice(1, -1);
        if (st.side !== undefined) { const e = st.side, a = n(-138, -152, -158), b = n(-100, -52, -34); P("hair", "hair", [...ou, [a, -190], [a, e - 40], [a + 12, e, 1], [b - n(4, 12, 16), e + 4, 1], [b + 4, -180], [b - 2, -256], ...lin.slice(5)]); if (y < 58) P("hair-far", "hair", K(`100,-316 134,-280 142,-190 138,${e}! 104,${e + 4}! 100,-180 102,-256`, `98,-324 114,-296 116,-240 110,${min(e, -130)} 100,${min(e, -126)} 103,-200 100,-270`, "100,-330 110,-320 110,-300 108,-290 104,-290 102,-300 100,-310")), out.at(-1).rim = [[...out.at(-1).pts[0].slice(1), out.at(-1).pts[0][0]]], make(out.at(-1)); }
        else P("hair", "hair", [...ou, ...lin]);
        if (!small && !st.hat) Ln("hair-lines", [K("40,-356 20,-384 -20,-394", "66,-362 36,-388 -10,-396", "80,-362 40,-388 -10,-396"), K("-60,-346 -92,-338 -108,-290", "-20,-340 -70,-352 -112,-320", "20,-330 -50,-352 -112,-316")]);
      }
      if (o.glasses) { const gx = [n(-50, -2, 72), n(50, 78, 104)], r = [n(35, 33, 25), n(35, 24, 6)], gy = -236 + dy; Ln("glasses", [...gx.slice(0, y > 64 ? 1 : 2).map((x, i) => [...ring(x, gy, r[i], 31), ring(x, gy, r[i], 31)[0]]), ...(y > 64 ? [] : [[[gx[0] + r[0], gy - 6], [(gx[0] + r[0] + gx[1] - r[1]) / 2, gy - 12], [gx[1] - r[1], gy - 6]]]), [[gx[0] - r[0], gy - 4], [ex + 12, -240 + dy]]]); }
    }
    /* hats go on every view */
    if (o.view === "back" || st.hat) { const b = o.view === "back", yy = b ? 0 : y, k3 = (a, c, d) => key(keys(a, c, d), yy);
      if (o.hair === "cap") { P("hat", "top", k3("-128,-306 -122,-372 -70,-424 0,-434 70,-424 122,-372 128,-306 60,-322 0,-326 -60,-322", "-152,-292 -146,-372 -90,-424 -14,-436 60,-420 108,-366 116,-318 40,-334 -30,-326 -90,-304", "-158,-276 -154,-364 -100,-420 -22,-436 56,-420 104,-370 116,-324 40,-318 -30,-306 -90,-288")); if (!b) P("visor", "top-dark", k3("-116,-318 0,-334 116,-318 104,-290 0,-300 -104,-290", "8,-336 70,-336 118,-322 164,-292 110,-296 40,-306", "40,-330 90,-334 120,-326 206,-296 150,-292 60,-306")); }
      if (o.hair === "hat") { P("hat", "top", k3("-104,-332! -96,-452 -50,-470 0,-456 50,-470 96,-452 104,-332!", "-128,-326! -116,-448 -66,-470 -14,-454 40,-470 86,-450 98,-338!", "-132,-318! -122,-446 -70,-470 -18,-456 40,-470 84,-450 98,-334!")); P("hat-band", "top-dark", k3("-106,-328! -102,-366! 0,-374 102,-366! 106,-328! 0,-334", "-130,-322! -126,-360! -14,-372 96,-370! 100,-332! -14,-332", "-134,-316! -130,-354! -16,-368 95,-366! 100,-330! -16,-326")); P("brim", "top", k3("-176,-318 -90,-338 0,-342 90,-338 176,-318 90,-306 0,-302 -90,-306", "-190,-296 -110,-326 -14,-340 90,-342 168,-338 100,-316 0,-304 -100,-290", "-196,-288 -110,-320 -16,-338 90,-342 190,-326 100,-310 0,-300 -100,-288")); }
      if (o.hair === "beanie") { P("hat", "top", k3("-126,-310! -122,-388 -66,-438 0,-450 66,-438 122,-388 126,-310!", "-154,-300! -146,-378 -84,-434 -12,-450 62,-430 108,-378 114,-328!", "-160,-280! -152,-370 -96,-432 -20,-450 58,-430 104,-376 116,-328!")); P("hat-band", "top-dark", k3("-132,-338 0,-350 132,-338! 130,-292! 0,-304 -130,-292!", "-158,-320! -20,-350 116,-352! 118,-308! -20,-306 -152,-270!", "-164,-304! -30,-344 114,-354! 120,-310! -20,-300 -156,-256!")); }
      if (o.hair === "scarf") { P("hat", "top", b ? "0,-414 80,-396 128,-340 134,-240 112,-120 60,-50 90,10 0,30 -90,10 -60,-50 -112,-120 -134,-240 -128,-340 -80,-396" : [...K("2,-36! 56,-46 104,-104 130,-190 132,-290 112,-366 62,-404 0,-414 -62,-404 -112,-366 -132,-290 -130,-190 -104,-104 -56,-46 -2,-36!", "46,-34! 72,-46 98,-104 114,-190 118,-290 104,-360 56,-404 -12,-416 -84,-402 -140,-350 -156,-280 -146,-180 -100,-96 -40,-44 44,-34!", "104,-322! 106,-328 108,-334 109,-340 108,-350 98,-372 56,-406 -16,-418 -94,-402 -146,-348 -162,-270 -146,-170 -90,-90 -20,-40 70,-38!"), ...K("-2,-72! -38,-80 -78,-118 -100,-190 -98,-270 -62,-330 0,-346 62,-330 98,-270 100,-190 78,-118 38,-80 2,-72!", "44,-72! 14,-84 -22,-124 -44,-190 -42,-262 -14,-322 36,-348 84,-336 102,-280 102,-190 92,-116 72,-76 46,-70!", "84,-66! 50,-76 14,-122 -8,-190 -2,-262 20,-310 60,-336 92,-340 96,-336 98,-332 100,-330 102,-326 103,-324!")]); if (!b) P("scarf-knot", "top-dark", K("-20,-46 0,-56 20,-46 44,30 16,40 0,6 -18,40 -44,28", "20,-46 44,-56 60,-44 88,30 58,40 42,6 22,38 -2,24", "44,-52 66,-60 80,-46 104,26 76,38 62,4 40,34 18,20")); }
    }
    out.slice(N0).concat(out.slice(0, N0 - 1)).forEach((p) => (p.group = p.group ? "head/" + p.group : "head"));
    let r = out; if (y0 < 0 && o.view !== "back") r = move(out, ([a, b, c]) => (c ? [-a, b, c] : [-a, b]));
    r.joints = { head: [0, 0] }; for (const p of r) { const g = p.group.split("/")[1]; if (g) r.joints[g] = p.pivot; }
    return r;
  };
  /* Cast.face({ mood, view, turn, age, hair, beard, glasses, blink, talk, gaze, nose, jaw, shoulders }): a head for close shots, 400 high, the neck at 0,0.
     mood: calm glad worried angry tired surprised asleep, or numbers from Cast.mix. view: front three side back, or turn: -90 to 90 degrees (minus looks left).
     blink and talk run from 0 to 1. gaze: [x, y] from -1 to 1. age: child adult old. hair: short crop bun pony bob long curls bald none cap hat beanie scarf. beard: mustache full long.
     nose and jaw: 1 is usual, 1.4 bigger. shoulders: true adds a chest to stand on. Groups to move: .head .eyeN .eyeR .mouth */
  const VIEW = { front: 0, three: 42, side: 90, back: 0 };
  Cast.face = (o = {}) => {
    const r = headParts({ ...o, turn: o.turn ?? VIEW[o.view || "three"] });
    if (o.shoulders) { const i = r.findIndex((p) => p.name === "neck") + 1, t = part("chest", "top", "-66,2 0,34 60,2 120,34 214,70 262,150 280,300! -290,300! -270,150 -220,70 -130,34"); r.splice(i, 0, t, part("collar", "top-dark", "-72,-14 -30,24 0,34 34,24 64,-14 74,16 0,62 -84,16")); }
    return r;
  };
  Cast.moods = MOODS;
  /* Cast.mix(a, b, 0.4): between two poses or two moods, by name or as objects of numbers. */
  const named = (v) => (typeof v === "string" ? (Cast.poses[v] || MOODS[v] || {}) : v || {});
  Cast.mix = (a, b, t) => { a = named(a); b = named(b); const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const u = a[k], v = b[k], n = (w) => typeof w === "number" || w === undefined; r[k] = n(u) && n(v) ? lerp(u ?? 0, v ?? 0, t) : t < 0.5 ? u : v; } return r; };

  /* ---------- people ----------
     A pose is a list of angles in degrees, measured the way rot is: minus swings a limb forward and up, plus swings it back. 0 hangs straight down.
     body leans, chest bends the upper back, head nods. armF, foreF, handF: near arm, forearm, hand. legF, shinF: near leg. B is the far side. Each angle is measured from the part above it.
     footF is measured from the ground: plus lifts the heel. up: how far the feet are off the ground. gripF: the shape of the hand (rest fist point flat open). */
  Cast.poses = {
    stand: { body: 0, chest: 2, armF: 8, foreF: -18, armB: -6, foreB: -14, legF: 4, legB: -5 },
    wait: { body: -2, chest: 5, head: 8, armF: 16, foreF: -92, armB: -4, foreB: -22, legF: 5, legB: -12, shinB: 8, gripF: "fist" },
    walkA: { body: 4, chest: 3, head: -4, armF: 26, foreF: -18, armB: -30, foreB: -26, legF: -27, shinF: 5, footF: -16, legB: 20, shinB: 18, footB: 30 },
    walkB: { body: 3, chest: 3, head: -3, armF: 2, foreF: -18, armB: -4, foreB: -20, legF: 2, shinF: 2, legB: -20, shinB: 58, footB: 30 },
    walkC: { body: 4, chest: 3, head: -4, armF: -32, foreF: -28, armB: 26, foreB: -16, legF: 20, shinF: 18, footF: 30, legB: -27, shinB: 5, footB: -16 },
    walkD: { body: 3, chest: 3, head: -3, armF: -4, foreF: -20, armB: 2, foreB: -18, legF: -20, shinF: 58, footF: 30, legB: 2, shinB: 2 },
    runA: { body: 16, chest: 6, head: -14, armF: 48, foreF: -92, armB: -58, foreB: -88, legF: -64, shinF: 62, footF: -8, legB: 34, shinB: 46, footB: 74, up: 34, gripF: "fist", gripB: "fist" },
    runB: { body: 14, chest: 6, head: -12, armF: -52, foreF: -88, armB: 46, foreB: -92, legF: 6, shinF: 22, footF: 12, legB: -34, shinB: 104, footB: 66, gripF: "fist", gripB: "fist" },
    point: { body: -2, chest: 0, head: -2, armF: 14, foreF: -34, armB: -88, foreB: -4, legF: 7, legB: -8, gripB: "point" },
    reach: { body: 5, chest: 2, head: -20, armB: -152, foreB: -10, armF: 16, foreF: -20, legF: 7, footF: 22, shinF: 6, legB: -7, footB: 18, gripB: "flat" },
    carry: { body: -7, chest: 2, head: 2, armF: -30, foreF: -62, armB: -34, foreB: -58, legF: -8, shinF: 12, legB: 7, shinB: 8, footB: 6, gripF: "flat", gripB: "flat" },
    push: { body: 24, chest: 0, head: -12, armF: -88, foreF: -20, armB: -100, foreB: -8, legF: 36, shinF: 8, footF: 28, legB: -26, shinB: 44, gripF: "flat", gripB: "flat" },
    sit: { body: 2, chest: 6, head: -2, armF: -12, foreF: -58, handF: 22, armB: -16, foreB: -50, handB: 20, legF: -86, shinF: 84, legB: -83, shinB: 90 },
    think: { body: 3, chest: 7, head: 8, armF: -34, foreF: -141, armB: -4, foreB: -26, legF: 5, legB: -9, shinB: 5, gripF: "fist" },
    slump: { body: 8, chest: 26, head: 24, armF: -22, foreF: -4, armB: -28, foreB: -4, legF: 2, shinF: 6, legB: -8, shinB: 12 },
    cheer: { body: -5, chest: -6, head: -12, armF: -196, foreF: 22, armB: -140, foreB: -26, legF: 14, legB: -14, gripF: "open", gripB: "open" },
    phone: { body: 0, chest: 4, head: 10, armF: -44, foreF: -156, handF: 14, armB: -4, foreB: -24, legF: 4, legB: -10, shinB: 6, gripF: "fist" },
    read: { body: 1, chest: 7, head: 16, armF: -26, foreF: -84, armB: -34, foreB: -72, legF: 4, legB: -8, shinB: 5, gripF: "fist", gripB: "fist" },
    bow: { body: 44, chest: 16, head: 14, armF: -52, foreF: -58, armB: 6, foreB: -34, legF: 3, legB: -3, gripF: "flat" },
    lookUp: { body: -4, chest: -6, head: -26, armF: 10, foreF: -14, armB: -6, foreB: -16, legF: 7, legB: -7 },
    wave: { body: -2, chest: 0, head: -4, armF: 12, foreF: -16, armB: -142, foreB: -22, legF: 5, legB: -7, gripB: "open" },
    kneel: { body: 8, chest: 6, head: 12, armF: -14, foreF: -46, handF: 16, armB: -44, foreB: -34, handB: 24, legF: 6, shinF: 84, footF: 80, legB: -84, shinB: 84 },
  };
  Object.assign(Cast.poses, { walk: Cast.poses.walkA, run: Cast.poses.runA });
  /* Cast.walk(0.3), Cast.run(0.3): the pose at that point of one full stride (two steps), 0 to 1. The near foot leads at 0. */
  const cycle = (list) => (p) => { p = (((p % 1) + 1) % 1) * list.length; const i = p | 0, t = p - i; return Cast.mix(list[i], list[(i + 1) % list.length], t * t * (3 - 2 * t) * 0.5 + t * 0.5); };
  const swap = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k.replace(/[FB]$/, (c) => (c === "F" ? "B" : "F")), v]));
  Cast.walk = cycle(["walkA", "walkB", "walkC", "walkD"]); Cast.run = cycle([Cast.poses.runA, Cast.poses.runB, swap(Cast.poses.runA), swap(Cast.poses.runB)]);
  /* how far one full stride carries a usual adult, so that the feet do not slide: x = stride * strides * scale */
  Cast.stride = { walk: 500, run: 860 };
  /* Cast.turns(poseA, poseB): how far each joint turns from one pose to the other, as { armF: -40, ... }. For tweening the groups of a figure painted once: s.tween("." + k, { rot }) */
  Cast.turns = (a, b) => { a = named(a); b = named(b); const v = (p, k) => p[k] || 0, r = {}; for (const k of ["head", "armF", "foreF", "handF", "armB", "foreB", "handB", "legF", "shinF", "legB", "shinB"]) { const t = v(b, k) - v(a, k); if (t) r[k] = t; } const w = v(b, "body") + v(b, "chest") - v(a, "body") - v(a, "chest"); if (w) r.body = w; for (const s of "FB") { const t = v(b, "foot" + s) - v(a, "foot" + s) - (r["leg" + s] || 0) - (r["shin" + s] || 0); if (t) r["foot" + s] = t; } return r; };

  /* k: all lengths, w: thickness, belly, head: size of the head, bend: a back bent by age */
  const BUILD = { usual: {}, tall: { k: 1.1, w: 0.98, head: 1.02 }, thin: { k: 1.02, w: 0.8 }, round: { k: 0.96, w: 1.16, belly: 1 }, small: { k: 0.84, w: 0.92, head: 0.94 }, strong: { k: 1.04, w: 1.2, head: 0.96, chest: 1 }, child: { k: 0.56, w: 0.7, head: 0.92 }, old: { k: 0.92, w: 0.94, bend: 1 } };
  /* small hands hang down from the wrist, thumb to the front */
  const PAWS = {
    rest: ["-10,-8! -13,8 -13,24 -10,38 -3,49 4,46 6,34 8,24! 11,33 16,35 18,27 15,12 10,-8!", ["8,24 6,14"]],
    fist: ["-10,-8! -14,6 -16,20 -11,33 2,36 13,31 17,18 14,4 10,-8!", ["15,12 4,18 0,28", "-14,20 -5,21"]],
    point: ["-10,-8! -14,6 -16,20 -11,32 -2,35 3,33! 5,48 8,60 13,60 14,46 13,32 18,18 14,4 10,-8!", ["15,15 5,18 1,27", "-14,20 -6,21"]],
    flat: ["-10,-8! -12,8 -11,26 -8,44 -2,53 4,50 7,36 9,22! 16,30 22,30 21,22 15,8 10,-8!", ["9,22 7,14"]],
    open: ["-10,-8! -13,6 -14,16 -25,30 -27,37 -21,38 -10,28! -13,46 -11,54 -5,53 -2,32! 0,52 5,58 10,54 8,30! 14,44 20,47 23,41 17,22! 29,20 34,13 29,8 16,8 10,-8!", []],
  };
  const LEG = { shirt: 0, tee: 0, apron: 0, jacket: 0.34, coat: 0.86, dress: 1.05, robe: 1.62 };
  /* Cast.person({ pose, wear, hair, build, turn, look, flip, face, mood, beard, glasses, age, hold, holdB, reach, blink, talk, split }): a whole figure, feet at 0,0, about 600 high, looking right.
     pose: a name from Cast.poses, or angles. wear: shirt tee jacket coat dress robe apron. build: usual tall thin round strong small child old, or numbers.
     turn: front, three (usual), side, back, or 0 to 90. look: the same for the head alone, also minus: it looks back over the shoulder. face: false leaves the face empty.
     hold, holdB: a prop by name or a list of parts, in the near or far hand. reach: { F: [x, y], B: [x, y] } puts a hand exactly there.
     split: true cuts limbs at the elbow and knee, so .foreF and .shinF can be tweened too. Without it an arm is one smooth shape, and new poses are drawn again.
     The list also has .at: handF handB head hip footF footB seat, points to put things on. */
  Cast.person = (o = {}) => {
    const age = o.age || (o.build === "old" ? "old" : o.build === "child" ? "child" : "adult"), B = { k: 1, w: 1, belly: 0, head: 1, bend: 0, chest: 0, ...(typeof o.build === "object" ? o.build : BUILD[o.build] || {}) }; if (age === "old") B.bend ||= 1; if (age === "child" && !o.build) Object.assign(B, BUILD.child);
    const base = Cast.poses[o.pose] || (typeof o.pose === "object" ? o.pose : Cast.poses.stand), p = (k) => (k === "foreB" && o.holdB === "umbrella" ? min(base[k] || 0, -84) : base[k] || 0) + (k === "chest" ? B.bend * 18 : k === "head" ? B.bend * -10 : k === "body" ? B.bend * 5 : /^shin/.test(k) ? B.bend * 7 : /^leg/.test(k) ? B.bend * -3 : 0);
    const back = o.turn === "back", yaw = typeof o.turn === "number" ? o.turn : VIEW[o.turn || "three"], C = cos(yaw), S = sin(yaw), k = B.k, w = B.w, wear = o.wear || "shirt", out = [], J = {};
    /* the skeleton */
    const from = ([x, y], a, l) => [x - sin(a) * l, y + cos(a) * l], hw = (f, d) => hypot(f * C, d * S) * w, hipY = 0, P0 = [0, hipY], a0 = p("body"), a1 = a0 + p("chest"), W = from(P0, a0, -98 * k), N = from(W, a1, -92 * k), onChest = (x, y) => turn([N[0] + x, N[1] + y], a1, N), onHip = (x, y) => turn([x, y], a0, P0), onWaist = (x, y) => turn([W[0] + x, W[1] + y], (a0 + a1) / 2, W);
    const leg = (s) => { const h = [(s === "F" ? -1 : 1) * 21 * C * w, 0], a = p("leg" + s), kn = from(h, a, 146 * k), b = a + p("shin" + s), an = from(kn, b, 134 * k); return { h, kn, an, a, b, foot: p("foot" + s) }; }, LG = { F: leg("F"), B: leg("B") };
    const sole = "-20,-2 -23,16 -22,27 -2,28 24,28 50,28 54,20 46,10 26,4 14,-6", shoe = (l, s) => q(s).map((v) => { const r = turn([v[0] * w ** 0.5 * k ** 0.6 * lerp(0.72, 1, S), v[1] * k ** 0.6], l.foot); return [l.an[0] + r[0], l.an[1] + r[1], ...v.slice(2)]; });
    const floor = max(...["F", "B"].map((s) => max(...shoe(LG[s], sole).map((v) => v[1])))), dy = -floor - p("up") * k, sh = (v) => [v[0], v[1] + dy, ...v.slice(2)];
    const arm = (s) => { const at0 = onChest((s === "F" ? -1 : 1) * 51 * C * w + (s === "F" ? 1 : 3) * S, 36 * k), l1 = 106 * k, l2 = 98 * k; let a = a1 + p("arm" + s), b = a + p("fore" + s); const to = o.reach?.[s];
      if (to) { const dx = to[0] * (o.flip ? -1 : 1) - at0[0], dyy = to[1] - dy - at0[1], L = min(l1 + l2 - 1, max(20, hypot(dx, dyy))), g = Math.atan2(-dx, dyy) / D, u = Math.acos(max(-1, min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)))) / D; a = g + u; const e = from(at0, a, l1), t = from(at0, g, L); b = Math.atan2(-(t[0] - e[0]), t[1] - e[1]) / D; }
      const el = from(at0, a, l1), wr = from(el, b, l2); return { s: at0, el, wr, a, b, h: b + p("hand" + s) }; }, AR = { F: arm("F") }, held = (h) => (typeof h === "string" ? Cast.prop(h, HELD[h] ? { size: HELD[h] } : {}) : h), hF = held(o.hold), hB = held(o.holdB);
    /* a box needs both hands */
    if (hF?.at?.gripB && !hB && !o.reach?.B) { const g = add(AR.F.wr, turn([4, 20], AR.F.h)), u = hF.at; o = { ...o, reach: { ...o.reach, B: [(g[0] + u.gripB[0] - u.grip[0] - 14 * k) * (o.flip ? -1 : 1), g[1] + dy + u.gripB[1] - u.grip[1] - 4] } }; } AR.B = arm("B");
    const put = (name, role, shape, g, piv, x = {}) => { const all = lists(shape).map((l) => l.map(sh)); out.push(part(name, role, all, { ...x, ...(x.edge ? { edge: lists(x.edge).map((l) => l.map(sh)) } : {}), in: g, pivot: sh(piv).slice(0, 2) })); };
    /* an arm's outline is open where the near shoulder grows out of the body */
    const open = (t, s) => (s === "B" ? [...t.pts, t.pts[0]] : AR.F.a - a1 > -60 ? [mid(t.pts[0], t.pts[1]), ...t.pts.slice(1, 3), ...t.L, ...t.tip, ...[...t.R].reverse().slice(0, -1)] : [...t.L.slice(1), ...t.tip, ...[...t.R].reverse(), t.pts[0], t.pts[1], mid(t.pts[1], t.pts[2])]);
    /* one arm: sleeve in one piece, cuff, hand */
    const bare = wear === "tee" || wear === "apron" || wear === "dress", drawArm = (s, hold) => {
      const A = AR[s], g = "body/arm" + s, r = w * k ** 0.7 * (B.chest ? 1.12 : 1), loose = wear === "coat" || wear === "robe" ? 1.16 : 1, W1 = [[0, 21, 21], [0.3, 21.5, 20], [0.7, 18, 18], [1, 16.5]].map((v) => v.map((x, i) => (i ? x * r * loose : x))), W2 = [[0.25, 17, 17], [0.6, 14.5, 15], [1, wear === "robe" ? 21 : 12.5]].map((v) => v.map((x, i) => (i ? x * r * loose : x))), role = bare ? "skin" : "top", F = g + "/fore" + s;
      J["arm" + s] = A.s; J["fore" + s] = A.el; J["hand" + s] = A.wr;
      const paw = PAWS[o["grip" + s] || (hold ? "fist" : base["grip" + s] || "rest")] || PAWS.rest, hs = r ** 0.6 * 1.05, onHand = (v) => { const t = turn([v[0] * hs, v[1] * hs], A.h); return [A.wr[0] + t[0], A.wr[1] + t[1], ...v.slice(2)]; };
      const hand = () => { put("hand" + s, "skin", q(paw[0]).map(onHand), F + "/hand" + s, A.wr); const pts = out.at(-1).pts[0]; out.at(-1).rim = [pts]; make(out.at(-1)); if (paw[1].length) put("fingers" + s, "dark", paw[1].map((l) => q(l).map(onHand)), F + "/hand" + s, A.wr, { line: true }); };
      const carry = () => { if (!hold) return; const list = hold, grip = list.at?.grip || [0, 0], c = onHand([4, 20]); for (const q0 of Cast.place(list, { x: c[0] - grip[0], y: c[1] - grip[1] + dy })) out.push({ ...q0, name: "held-" + q0.name, group: F + "/hand" + s + "/held" + s, pivot: [c[0], c[1] + dy] }); J["held" + s] = c; };
      if (hold) carry(); else hand();
      if (o.split) { const u = tube([A.s, A.el], [W1], {}), f = tube([A.el, A.wr], [[[0, W1[3][1]], ...W2]], { tip: false, cut: 0 }); put("fore" + s, role, f.pts, F, A.el, { edge: f.edge }); put("arm" + s, role, u.pts, g, A.s, { edge: s === "B" ? [[...u.pts.slice(0, 3).reverse(), ...u.R], u.L] : [[mid(u.pts[0], u.pts[1]), ...u.pts.slice(1, 3), ...u.L], u.R.slice(1)] }); }
      else { const t = tube([A.s, A.el, A.wr], [W1, W2], { tip: false }); put("arm" + s, role, t.pts, g, A.s, { edge: open(t, s) }); }
      const d = [(A.wr[0] - A.el[0]) / (98 * k), (A.wr[1] - A.el[1]) / (98 * k)], n = [-d[1], d[0]], band = (org, ax, t0, t1, r0, r1) => [[r0, t0], [r1, t1], [-r1, t1], [-r0, t0]].map(([a, t]) => [org[0] + ax[0] * t + -ax[1] * a, org[1] + ax[1] * t + ax[0] * a, 1]);
      if (!bare) put("cuff" + s, "top-dark", band(A.wr, d, -9 * k, 5 * k, (wear === "robe" ? 23 : 15) * r * loose, (wear === "robe" ? 26 : 15.5) * r * loose), F, A.wr);
      else { const e = [(A.el[0] - A.s[0]) / (106 * k), (A.el[1] - A.s[1]) / (106 * k)], sl = tube([A.s, [A.s[0] + e[0] * 62 * k, A.s[1] + e[1] * 62 * k]], [[[0, 22 * r], [0.5, 23 * r], [1, 23.5 * r]]], { tip: false }); put("sleeve" + s, "top", sl.pts, g, A.s, { edge: open(sl, s) }); }
      if (hold) hand();
    };
    const skirt = LEG[wear] ?? 0, drawLeg = (s) => {
      const L = LG[s], g = "leg" + s, G = g + "/shin" + s, r = w * k ** 0.7, thin = wear === "dress" ? 0.74 : 1; J["leg" + s] = L.h; J["shin" + s] = L.kn; J["foot" + s] = L.an;
      put("shoe" + s, "shoes", shoe(L, sole), G + "/foot" + s, L.an); put("sole" + s, "dark", shoe(L, "-23,20 0,21 30,21 54,20! 51,29! 20,29 -22,29!"), G + "/foot" + s, L.an);
      const X = (v) => v.map((x, i) => (i ? x * r * thin : x)), W1 = [[0, 34, 32], [0.4, 31, 31], [0.8, 25, 26], [1, 23.5]].map(X), W2 = [[0.3, 25.5, 21.5], [0.65, 21, 19], [1, wear === "dress" ? 14 : 20.5]].map(X), role = wear === "dress" ? "skin" : "legs", end = wear === "dress" ? L.an : from(L.kn, L.b, 124 * k);
      if (o.split) { const f = tube([L.kn, end], [[[0, W1[3][1]], ...W2]], { tip: false, cut: 0 }), u = tube([L.h, L.kn], [W1]); put("shin" + s, role, f.pts, G, L.kn, { edge: f.edge }); put("leg" + s, role, u.pts, g, L.h, { edge: [u.L, u.R] }); }
      else put("leg" + s, role, tube([L.h, L.kn, end], [W1, W2], { tip: false }).pts, g, L.h);
      if (role === "legs") { const a = from(L.kn, L.b, 114 * k), n = [cos(L.b), sin(L.b)], q0 = 20.3 * r; put("hem" + s, "dark", [[a[0] - n[0] * q0, a[1] - n[1] * q0], [a[0] + n[0] * q0, a[1] + n[1] * q0]], G, L.an, { line: true }); }
    };
    drawLeg("B"); drawLeg("F");
    J.body = P0; drawArm("B", hB);
    /* the head, small, on the neck */
    const hk = 0.268 * B.head, HN = onChest(4 * S, 2), ha = a1 * 0.45 + p("head"), look = typeof o.look === "number" ? o.look : o.look ? VIEW[o.look] : yaw, hd = headParts({ ...o, ...(o.face === false ? { face: 0 } : {}), age, small: true, turn: look, view: back || o.look === "back" ? "back" : "" }), blank = (n) => o.face === false && /eye|brow|mouth|nose|lip/.test(n);
    const headPts = hd.filter((q0) => !blank(q0.name)).map((q0) => { const f = (v) => { const t = turn([v[0] * hk, v[1] * hk], q0.name === "neck" ? a1 * 0.6 : ha); return [HN[0] + t[0], HN[1] + t[1] + dy, ...v.slice(2)]; }, r = make({ ...q0, pts: q0.pts.map((l) => l.map(f)), ...(q0.rim ? { rim: q0.rim.map((l) => l.map(f)) } : {}), pivot: f(q0.pivot).slice(0, 2), depth: 0 }); r.group = "body" + (q0.group ? "/" + q0.group : ""); return [q0, r]; });
    J.head = HN; for (const [q0, r] of headPts) { const g = q0.group.split("/")[1]; if (g) J[g] = [r.pivot[0], r.pivot[1] - dy]; }
    const behind = headPts.filter(([a]) => a.depth < 0 && !back).map((v) => v[1]), neck = headPts.filter(([a]) => a.name === "neck").map((v) => v[1]), front = headPts.filter(([a]) => (a.depth >= 0 || back) && a.name !== "neck").map((v) => v[1]);
    out.push(...behind, ...neck);
    /* the body: from neck to hem in one shape. Under the waist it follows the legs */
    const fat = B.belly * 24 * k, KK = k, sF = 10 * S, L = [], R = [], push = (f, y, wl, wr) => { L.push(f(-wl, y)); R.push(f(wr, y)); }, big = B.chest ? 1.1 : 1;
    push(onChest, 3 * KK, hw(17, 16), hw(17, 16) + 2 * S); push(onChest, 13 * KK, hw(44, 24) * big, hw(44, 22) * big); push(onChest, 28 * KK, hw(65, 33) * big, hw(63, 30) * big); push(onChest, 62 * KK, hw(60, 36) * big, hw(60, 34) * big + sF * 0.6 + fat * 0.3); push(onWaist, 8 * KK, hw(50, 27), hw(50, 29) + sF * 0.3 + fat * 1.05);
    const loose = skirt ? 1.05 : 1; push(onHip, -28 * KK, hw(52, 35) * loose, hw(51, 28) * loose + sF * 0.3 + fat * 1.05);
    if (!skirt) push(onHip, 12 * KK, hw(54, 38), hw(53, 31) + fat * 0.7);
    else { /* skirt or coat tail: the back edge follows the leg that is farther back, the front edge the other */
      const two = [LG.F, LG.B].sort((a, b) => b.kn[0] - a.kn[0]), fr = two[0], bk = two[1], fl = { jacket: 1.1, coat: 1.32, dress: 1.75, robe: 1.35 }[wear], edge = (lg, t, r, side) => { const u = min(t, 1), a = from(lg.h, lg.a, 146 * k * u), c = t > 1 ? from(lg.kn, lerp(lg.a, lg.b, 0.75), 134 * k * (t - 1)) : a, an = t > 1 ? lerp(lg.a, lg.b, 0.75) : lg.a; return [c[0] + cos(an) * r * side, c[1] + sin(an) * r * side]; };
      if (max(LG.F.a, LG.B.a) < -45) { L.push([-hw(50, 40), 12 * k], [-hw(14, 20), 44 * k]); } const n = skirt > 1 ? [0.3, 0.75, skirt] : skirt > 0.5 ? [0.34, skirt] : [skirt]; for (const t of n) { const r = (hw(38, 37) + 34 * (fl - 1) * t * 1.5) * k ** 0.3 * min(1.25, lerp(1, fl, t)); L.push(edge(bk, t, r + 2, -1)); R.push(edge(fr, t, r + fat * (1 - min(1, t)), 1)); }
    }
    L.at(-1)[2] = 1; R.at(-1)[2] = 1; const hemA = L.at(-1), hemB = R.at(-1), drop = skirt > 0.5 ? 9 : 6, hemL = hypot(hemB[0] - hemA[0], hemB[1] - hemA[1]) || 1, hn = [-(hemB[1] - hemA[1]) / hemL, (hemB[0] - hemA[0]) / hemL], hemM = [0.25, 0.5, 0.75].map((t, i) => { const m = mid(hemA, hemB, t), c = drop * (skirt > 0.5 ? [1.2, 0.7, 1.3][i] : [0.8, 1, 0.8][i]); return [m[0] + hn[0] * c, m[1] + hn[1] * c]; });
    const role = "top", body = [...L, ...hemM, ...[...R].reverse()], O = (x) => ({ ...x }); put("body", role, body, "body", P0);
    /* cloth marks: opening, collar, buttons, belt */
    const cx = (r) => r * S, opens = !back && { jacket: 1, coat: 1, robe: 1 }[wear], fx = (f, y, d) => f(cx(d), y), F1 = [fx(onChest, 40 * k, 26 * w), fx(onChest, 66 * k, 31 * w + fat * 0.3), fx(onWaist, 8 * k, 27 * w + fat), fx(onHip, -26 * k, 27 * w + fat)];
    if (opens) { const hm = mid(hemA, hemB, 0.5 + 0.2 * S); put("opening", "dark", [...F1, ...(skirt > 0.5 ? [mid(F1[3], hm, 0.5)] : []), [hm[0] + hn[0] * drop, hm[1] + hn[1] * drop]], "body", P0, { line: true }); const nl = [...onChest(5 * S - 18 * C * w, 0), 1], nr = [...onChest(hw(16, 18), 0), 1], vb = [...F1[0], 1]; put("shirt", "light", [nl, vb, nr, onChest(cx(6), 5)], "body", P0); put("lapels", "top-dark", [[nl, [...onChest(5 * S - 29 * C * w, 10 * k), 1], [...onChest(cx(12) - 25 * C * w, 27 * k), 1], vb], [nr, [...onChest(hw(25, 27), 9 * k), 1], [...onChest(cx(34) + 17 * C * w, 27 * k), 1], vb]], "body", P0); const bt = wear === "robe" ? [] : [0.3, 0.62, 0.95].map((t) => { const m = t < 0.5 ? mid(F1[1], F1[2], t * 2) : mid(F1[2], F1[3], (t - 0.5) * 2); return ring(m[0] - 9 * w, m[1], 3.4, 3.4); }); if (bt.length) put("buttons", "light", bt, "body", P0); }
    else if (!back) put("collar", wear === "shirt" || wear === "apron" ? "light" : "top-dark", wear === "shirt" || wear === "apron" ? [[onChest(-hw(17, 15), -1), onChest(-hw(24, 12), 13 * k), [...onChest(cx(8) - 13 * C, 26 * k), 1], [...onChest(cx(18), 10 * k), 1]], [onChest(hw(16, 17), -1), onChest(hw(25, 25), 12 * k), [...onChest(cx(26) + 12 * C, 26 * k), 1], [...onChest(cx(18), 10 * k), 1]]].map((l) => (l[0].push(1), l)) : [[...onChest(-hw(18, 16), 0), 1], onChest(cx(6), 14 * k), [...onChest(hw(18, 18), 0), 1], onChest(hw(23, 23), 7 * k), onChest(cx(7), 22 * k), onChest(-hw(23, 20), 6 * k)], "body", P0);
    if (wear === "coat" || wear === "robe" || wear === "dress") { const a = onWaist(-hw(51, 28), 4 * k), b = onWaist(hw(51, 30) + sF * 0.3 + fat, 4 * k), c = onWaist(hw(52, 31) + sF * 0.3 + fat, 18 * k), d = onWaist(-hw(52, 29), 18 * k); if (wear !== "coat") put("belt", wear === "dress" ? "top-dark" : "accent", [[...a, 1], mid(add(a, [0, 5]), add(b, [0, 5])), [...b, 1], [...c, 1], mid(add(d, [0, 5]), add(c, [0, 5])), [...d, 1]], "body", P0); }
    if (skirt > 0.5 && wear !== "robe") put("folds", "dark", [0.2, 0.78].map((t) => { const e = mid(hemA, hemB, t), s = mid(L[5], R[5], lerp(0.5, t, 0.7)); return [mid(s, e, 0.45), mid(s, e, 0.9)]; }), "body", P0, { line: true });
    if (wear === "jacket" || wear === "coat") put("pocket", "dark", [[onHip(-hw(34, 8), -4 * k), onHip(-hw(34, 8) + 24 * w, 0)]], "body", P0, { line: true });
    if (wear === "apron" && !back) { const x0 = cx(16) - 30 * C * w, x1 = cx(32) + 30 * C * w + fat * 0.4, lo = (t) => mid(LG.F.h, mid(LG.F.kn, LG.B.kn), t); const m = lo(0.72); put("apron", "light", [[...onChest(x0, 48 * k), 1], [...onChest(x1 - 4, 46 * k), 1], onWaist(cx(33) + 34 * C * w + fat, 4 * k), onHip(cx(36) + 40 * C * w + fat, -6 * k), [...R.at(-1).slice(0, 2)].map((v, i) => (i ? m[1] : v + m[0] * 0.8)).concat(1), [m[0] - 40 * C * w - 8 * S, m[1] + 5, 1], onHip(-44 * C * w - 6 * S, -4 * k), onWaist(-38 * C * w - 2, 4 * k)], "body", P0); put("straps", "dark", [[onChest(x0 + 2, 50 * k), onChest(-hw(15, 8), 2)], [onChest(x1 - 5, 48 * k), onChest(hw(16, 14), 2)], [onWaist(-38 * C * w - 2, 6 * k), onWaist(-hw(50, 27), 12 * k)]], "body", P0, { line: true }); }
    out.push(...front); drawArm("F", hF);
    const r = o.flip ? move(out, ([a, b, c]) => (c ? [-a, b, c] : [-a, b])) : out, X = o.flip ? -1 : 1, spot = (v) => [v[0] * X, v[1] + dy], palm = (A) => spot(add(A.wr, turn([3, 22], A.h)));
    r.joints = Object.fromEntries(Object.entries(J).map(([n, v]) => [n, spot(v)])); r.at = { handF: palm(AR.F), handB: palm(AR.B), head: spot(add(HN, turn([0, -230 * hk], ha))), hip: spot(P0), footF: spot(LG.F.an), footB: spot(LG.B.an), seat: spot([-10, 34 * w]) }; return r;
  };

  /* ---------- animals: they look right, their feet are at 0,0 ---------- */
  /* a soft bent bar through points [x, y, half width] */
  const rope = (P) => { for (let n = 0; n < 2; n++) P = [P[0], ...P.slice(1).flatMap((b, i) => [0.25, 0.75].map((t) => P[i].map((v, j) => lerp(v, b[j], t)))), P.at(-1)]; return tube(P.map((p) => [p[0], p[1]]), P.slice(1).map((b, i) => [[0, P[i][2]], [1, b[2]]])).pts; };
  const legs4 = (list) => list.map(([n, s, r, depth]) => { const J = q(s), W = J.slice(1).map((_, i) => [[i ? 0.3 : 0, r[i]], [0.6, lerp(r[i], r[i + 1], 0.6)], [1, r[i + 1]]]), t = tube(J, W, { cut: 0 }); return [n, "hair", t.pts, { edge: depth ? undefined : t.edge, pivot: J[0], in: n }]; });
  const paw = (n, x, y, w = 20) => [n, "hair", [[x - w * 0.7, y, 1], [x - w * 0.75, y - w * 0.5], [x, y - w * 0.8], [x + w * 0.8, y - w * 0.55], [x + w, y, 1]], { in: n.replace("paw", "leg") }];
  const tail = (s, r) => { return ["tail", "hair", rope(q(s).map((p, i) => [...p, r[i]])), { pivot: q(s)[0], in: "tail" }]; };
  const L = (n, s, o) => [n, "dark", s, { ...o, line: true }], shift = (list, x, y, a = 0) => list.map(([n, r, s, o]) => [n, r, lists(s).map((l) => l.map((p) => { const t = turn(p, a, [0, -200]); return [t[0] + x, t[1] + y, ...p.slice(2)]; })), { ...o, in: "head", pivot: [x + 10, y - 200] }]);
  const DOGHEAD = [["head", "hair", "-8,-232 0,-268 30,-288 60,-280 78,-256 110,-250 124,-236 118,-214 90,-200 50,-192 14,-200"], ["muzzle", "light", "78,-240 108,-248 122,-236 118,-214 90,-201 66,-206 62,-224"], ["nose", "dark", "108,-256 124,-252 128,-240 118,-234 108,-242"], L("mouth", "118,-222 100,-214 82,-220"), ["eye", "dark", ring(62, -256, 5.5, 6.5)], ["ear", "hair", "14,-280 -10,-286 -34,-256 -40,-214 -26,-196 -6,-212 12,-246"]];
  const CATHEAD = [["ear-far", "hair", "40,-262 58,-306! 72,-254"], ["head", "hair", "-20,-222 -22,-250 -18,-272 -14,-308! 14,-282 38,-282 62,-268 74,-246 80,-226 66,-206 36,-194 4,-198"], ["ear-in", "skin", "-10,-276 -8,-296! 6,-280"], ["muzzle", "light", "52,-228 74,-232 80,-224 66,-207 44,-206 42,-218"], ["nose", "dark", "72,-238 82,-236 77,-228"], L("mouth", "77,-227 72,-218 60,-216"), ["eye", "accent", "38,-248! 48,-256 58,-248! 48,-241"], ["pupil", "dark", ring(50, -248.5, 2.8, 6.5)], L("whiskers", ["62,-222 90,-212 112,-212", "62,-218 86,-202 104,-198"])];
  const ANIMALS = {
    dog: {
      sit: () => [tail("-84,-18 -132,-26 -166,-74", [13, 11, 5]), ["body", "hair", "-94,0! -108,-28 -96,-74 -60,-124 -26,-168 -10,-216 56,-212 80,-172 92,-130 84,-84 76,-40 78,-18 98,-10 100,0! 44,0! 42,-30 36,-62 22,-30 20,0!"], ["chest", "light", "62,-190 82,-164 91,-130 84,-92 72,-70 58,-110 54,-150"], L("haunch", "24,-10 16,-56 -14,-80 -44,-70"), L("leg-line", "44,-44 48,-86 40,-112"), paw("paw", 0, 0, 34), ["collar", "accent", "-14,-206! 12,-192 48,-186 74,-194! 82,-176 50,-166 8,-172 -22,-188!"], ...shift(DOGHEAD, 0, 0)],
      run: () => [tail("-122,-168 -170,-196 -196,-240", [12, 10, 4]), ...legs4([["legB1", "66,-136 118,-96 168,-58", [22, 13, 9], 1], ["legB2", "-100,-138 -132,-84 -176,-74 -204,-34", [28, 15, 9, 8], 1]]), ["body", "hair", "-132,-150 -116,-184 -60,-194 10,-184 60,-206 90,-236 128,-212 130,-164 104,-122 60,-110 0,-124 -60,-134 -104,-118"], ...legs4([["legF1", "84,-140 114,-84 160,-34", [26, 14, 9]], ["legF2", "-98,-146 -90,-86 -136,-62 -152,-14", [32, 17, 10, 8]]]), ["collar", "accent", "60,-216! 84,-196 112,-190 134,-200! 138,-182 110,-172 78,-180 50,-200!"], ...shift(DOGHEAD, 78, -8, 6)],
    },
    cat: {
      sit: () => [["body", "hair", "-66,0! -84,-26 -80,-70 -52,-112 -32,-150 -20,-204 50,-204 62,-168 62,-120 54,-70 52,-22 68,-10 70,0! 24,0! 26,-20 20,-54 8,-20 10,0!"], ["chest", "light", "44,-194 60,-164 60,-126 52,-92 38,-124 34,-160"], L("haunch", "12,-8 8,-50 -16,-72 -42,-62"), L("leg-line", "27,-34 32,-76"), tail("-64,-10 -20,-2 40,-4 84,-22", [11, 12, 11, 7]), ...shift(CATHEAD, 0, 0)],
      walk: () => [tail("-122,-140 -168,-176 -160,-236 -190,-268", [11, 10, 9, 6]), ...legs4([["legB1", "56,-104 40,-54 26,-6", [18, 11, 9], 1], ["legB2", "-86,-104 -72,-54 -84,-6", [22, 12, 9], 1]]), paw("pawB1", 28, 0, 15), paw("pawB2", -82, 0, 15), ["body", "hair", "-128,-124 -112,-152 -60,-152 0,-144 52,-156 90,-178 118,-160 112,-116 82,-88 20,-84 -50,-88 -104,-88"], L("stripes", ["-70,-150 -64,-128", "-40,-148 -36,-128", "-10,-144 -8,-126"]), ...legs4([["legF1", "80,-116 92,-60 106,-8", [22, 12, 9]], ["legF2", "-98,-112 -106,-56 -130,-10", [28, 13, 9]]]), paw("pawF1", 110, 0, 16), paw("pawF2", -126, 0, 16), ...shift(CATHEAD, 88, 36)],
    },
    bird: {
      perch: () => [["tail", "hair", "-56,-46 -132,-14! -142,-32 -124,-50! -60,-74", { in: "tail", pivot: [-58, -58] }], L("legs", ["-4,-24 -2,0 18,0", "14,-22 20,0 38,0", "-2,0 -14,0"]), ["body", "hair", "-70,-60 -36,-100 0,-130 24,-160 54,-166 78,-148 80,-122 70,-86 48,-40 6,-18 -40,-30"], ["belly", "light", "76,-116 68,-82 48,-41 8,-20 -14,-24 22,-56 46,-96"], ["beak", "accent", "77,-142! 108,-130! 78,-122!", { in: "beak", pivot: [78, -132] }], ["eye", "dark", ring(58, -142, 5, 5.5)], ["wing", "hair", "-6,-108 -44,-92 -78,-52 -100,-22! -52,-30 -8,-44 18,-78", { in: "wing", pivot: [0, -98] }], L("feathers", ["-72,-42 -30,-58 0,-66", "-48,-36 -18,-46 4,-54"], { in: "wing", pivot: [0, -98] })],
      fly: () => [["wing-far", "hair", "10,-126 24,-190 58,-246 96,-276! 98,-216 76,-150 44,-108", { in: "wingB", pivot: [28, -120] }], ["tail", "hair", "-70,-94 -146,-100! -136,-82 -150,-66! -72,-70", { in: "tail", pivot: [-70, -82] }], ["body", "hair", "-84,-84 -40,-112 20,-124 60,-142 92,-138 106,-118 98,-94 56,-66 0,-56 -50,-64"], ["belly", "light", "100,-100 58,-67 0,-57 -48,-64 10,-78 60,-92"], ["beak", "accent", "104,-128! 134,-114! 102,-104!", { in: "beak", pivot: [104, -116] }], ["eye", "dark", ring(84, -122, 5, 5.5)], ["wing", "hair", "36,-110 10,-170 -30,-226 -84,-268! -78,-236 -96,-226! -74,-196 -82,-182! -50,-150 -48,-134! -20,-100 10,-92", { in: "wing", pivot: [10, -104] }], L("feathers", ["-66,-232 -30,-184 -4,-140", "-58,-190 -30,-156 -10,-126"], { in: "wing", pivot: [10, -104] })],
    },
    fish: {
      swim: () => [["tail", "accent", "-92,-60 -128,-96 -164,-112! -150,-62 -166,-14! -126,-26", { in: "tail", pivot: [-94, -60] }], ["fin-top", "accent", "-40,-104 -14,-142 34,-138! 30,-108"], ["body", "top", "-104,-60 -50,-98 16,-116 80,-98 124,-62 82,-24 16,-8 -50,-24"], ["belly", "light", "116,-52 82,-24 16,-8 -50,-24 -92,-52 -30,-42 50,-36"], L("gill", "66,-94 52,-62 64,-30"), L("scales", ["26,-92 14,-78 26,-64", "-6,-86 -18,-72 -6,-58", "10,-66 -2,-54 10,-44", "-36,-76 -48,-64 -36,-54"]), ["eye", "light", ring(90, -68, 9)], ["pupil", "dark", ring(92, -68, 4.5)], L("mouth", "122,-58 108,-50"), ["fin", "accent", "34,-50 4,-44 -14,-20! 26,-26", { in: "fin", pivot: [32, -40] }]],
      leap: () => [["tail", "accent", "-92,-40 -146,-44! -122,-14 -128,24! -92,8 -74,-14", { in: "tail", pivot: [-86, -28] }], ["fin-top", "accent", "-40,-122 -30,-168 18,-184! 26,-150"], ["body", "top", "-92,-20 -78,-76 -36,-128 26,-150 84,-134 118,-90 92,-70 40,-66 -8,-54 -48,-30 -74,-12"], ["belly", "light", "116,-88 92,-70 40,-66 -8,-54 -48,-30 -78,-14 -40,-62 20,-92 80,-96"], L("gill", "54,-142 58,-108 48,-72"), L("scales", ["18,-128 14,-112 26,-100", "-14,-114 -16,-98 -4,-88", "-40,-92 -40,-76 -28,-68"]), ["eye", "light", ring(84, -112, 9)], ["pupil", "dark", ring(86, -111, 4.5)], L("mouth", "116,-90 102,-86"), ["fin", "accent", "24,-86 0,-72 -8,-44! 24,-60", { in: "fin", pivot: [22, -78] }], L("drops", ["-150,-70 -160,-84", "-140,40 -152,52", "-60,20 -58,36"])],
    },
    mouse: {
      sit: () => [L("tail", "-44,-8 -96,-2 -126,-22 -112,-50 -140,-72", { in: "tail", pivot: [-44, -8] }), ["ear-far", "hair", ring(34, -142, 22, 24)], ["body", "hair", "-52,0! -66,-30 -56,-72 -24,-100 -4,-120 20,-134 50,-120 84,-96! 66,-84 40,-78 42,-44 34,0!"], ["belly", "light", "36,-78 42,-44 34,-4 6,-8 8,-44 18,-70"], ["ear", "hair", ring(2, -140, 26, 28)], ["ear-in", "skin", ring(3, -138, 15, 17)], ["eye", "dark", ring(44, -108, 5, 6)], ["nose", "accent", ring(83, -96, 6, 5)], L("whiskers", ["66,-92 88,-78", "64,-88 80,-70"]), L("haunch", "-4,-6 0,-36 -22,-50"), ["paw", "skin", "20,-66 44,-70 58,-62 54,-52 36,-52 22,-54"], ["foot", "skin", "-6,0! 48,0! 50,-8 26,-13 0,-10"]],
      run: () => [L("tail", "-76,-34 -124,-52 -160,-36 -196,-58", { in: "tail", pivot: [-76, -34] }), ["foot-far", "skin", "-60,-14 -96,0! -100,-10 -76,-26"], ["paw-far", "skin", "54,-16 84,-2! 88,-12 66,-26"], ["ear-far", "hair", ring(56, -76, 18, 20)], ["body", "hair", "-80,-26 -64,-62 -20,-80 30,-74 66,-66 116,-30! 84,-16 30,-8 -40,-8"], ["ear", "hair", ring(34, -78, 21, 23)], ["ear-in", "skin", ring(35, -76, 12, 14)], ["eye", "dark", ring(76, -46, 5, 6)], ["nose", "accent", ring(115, -31, 6, 5)], L("whiskers", ["98,-28 116,-14", "94,-24 106,-8"]), ["foot", "skin", "-46,-10 -28,0! -4,0! -12,-10 -32,-16"], ["paw", "skin", "34,-10 52,0! 72,0! 64,-10 46,-15"]],
    },
  };
  const build = (list, o) => { const r = list.filter(Boolean).map(([n, role, s, x = {}]) => part(n, role, s, x)); r.joints = {}; for (const p of r) if (p.group) r.joints[p.group] = p.pivot; return Object.assign(r, o ? { at: o } : {}); };
  /* Cast.animal(name, { pose, x, y, scale, flip }): dog (sit run), cat (sit walk), bird (perch fly), fish (swim leap), mouse (sit run). 120 to 320 high. Groups to move: .tail .head .wing .legF1 ... */
  Cast.animal = (name, o = {}) => { const a = ANIMALS[name] || ANIMALS.dog; return Cast.place(build((a[o.pose] || Object.values(a)[0])()), o); };

  /* ---------- props: [height, parts, points] ---------- */
  const hole = (...a) => ring(...a).reverse(), bar = (x0, y0, x1, y1, r) => { const l = hypot(x1 - x0, y1 - y0), a = ((y1 - y0) / l) * r, b = ((x1 - x0) / l) * r; return [[x0 - a, y0 + b, 1], [x1 - a, y1 + b, 1], [x1 + a, y1 - b, 1], [x0 + a, y0 - b, 1]]; },
    /* a rectangle with round corners */
    round = (x, y, w, h, r) => [[x + w, y, 1, 0], [x + w, y + h, 0, 1], [x, y + h, -1, 0], [x, y, 0, -1]].flatMap(([a, b, u, v]) => [[r + 9, 0], [r, 0], [r * 0.29, r * 0.29], [0, r], [0, r + 9]].map(([m, n]) => [a - u * m - v * n, b - v * m + u * n])), wheel = (n, x, y, r) => [[n, "dark", [ring(x, y, r), hole(x, y, r * 0.8)], { in: n, pivot: [x, y] }], [n + "-spokes", "metal", [0, 45, 90, 135].map((a) => bar(x - cos(a) * r * 0.84, y - sin(a) * r * 0.84, x + cos(a) * r * 0.84, y + sin(a) * r * 0.84, r * 0.045)), { in: n, pivot: [x, y] }], [n + "-hub", "accent", ring(x, y, r * 0.17), { in: n, pivot: [x, y] }]];
  const HANDSET = "-122,-128! -128,-160 -104,-182 -50,-190 0,-192 50,-190 104,-182 128,-160 122,-128! 74,-126! 70,-150 40,-160 0,-162 -40,-160 -70,-150 -74,-126!";
  const PROPS = {
    phone: [192, () => [L("cord", "-104,-20 -140,-8 -160,-26 -146,-40 -138,-22 -166,-10 -190,-30 -176,-60 -150,-100 -120,-126"), ["cradle", "metal", ["-78,-104! -84,-140! -62,-140! -58,-104!", "78,-104! 84,-140! 62,-140! 58,-104!"]], ["base", "top", "-116,0! -112,-22 -72,-78 -60,-116 0,-122 60,-116 72,-78 112,-22 116,0!"], ["dial", "light", ring(0, -62, 43, 40)], ["holes", "dark", range(9, (i) => ring(sin(i * 34 - 150) * 30, -62 - cos(i * 34 - 150) * 28, 5.5))], ["hub", "accent", ring(0, -62, 12)], ["foot", "top-dark", "-120,0! -116,-13! 116,-13! 120,0!"], ["handset", "top-dark", HANDSET, { in: "handset", pivot: [0, -170] }]], { handset: [0, -176] }],
    handset: [260, () => [["handset", "top-dark", lists(HANDSET)[0].map(([x, y, c]) => [-y - 176, x - 130, ...(c ? [1] : [])]).map(([x, y, ...c]) => [-x, y, ...c])]], { grip: [0, -130] }],
    mobile: [180, () => [["case", "dark", round(-46, -180, 92, 180, 13)], ["screen", "light", "-38,-22! 38,-22! 38,-162! -38,-162!"], ["button", "metal", ring(0, -11, 6)], ["speaker", "metal", bar(-10, -171, 10, -171, 2.5)]], { grip: [0, -60], screen: [0, -92] }],
    letter: [150, () => [["back", "light", "-115,0! 115,0! 115,-150! -115,-150!"], L("folds", ["-115,0! -14,-84!", "115,0! 14,-84!"]), ["flap", "light", "-115,-150! 115,-150! 12,-62 -12,-62", { in: "flap", pivot: [0, -150] }], ["seal", "accent", ring(0, -72, 17), { in: "flap", pivot: [0, -150] }]], { grip: [-90, -40] }],
    key: [220, () => [["key", "metal", [...["-10,-126! 10,-126! 10,0! -10,0!"], ring(0, -170, 48, 50), hole(0, -174, 26, 27)].map((v) => (typeof v === "string" ? q(v) : v))], ["teeth", "metal", "10,-6! 44,-6! 44,-26! 30,-26! 30,-36! 44,-36! 44,-54! 10,-54!"], ["collar", "metal", "-18,-128! 18,-128! 18,-112! -18,-112!"]], { grip: [0, -170], tip: [0, 0] }],
    lamp: [330, () => [["stand", "metal", [bar(0, -16, -46, -150, 7), bar(-46, -150, 32, -266, 7)]], ["knuckle", "accent", ring(-46, -150, 13)], ["base", "top-dark", "-74,0! -70,-14 -30,-26 30,-26 70,-14 74,0!"], ["bulb", "light", ring(104, -198, 22, 22), { in: "shade", pivot: [34, -268] }], ["shade", "top", "18,-300 40,-312 64,-300 140,-222! 60,-186! 22,-268", { in: "shade", pivot: [34, -268] }], ["cap", "top-dark", "14,-292 28,-314 46,-310 30,-272", { in: "shade", pivot: [34, -268] }]], { light: [104, -204] }],
    cup: [110, () => [["handle", "light", [q("44,-86 84,-90 96,-60 80,-28 38,-24"), q("42,-40 68,-42 78,-60 70,-74 44,-72")]], ["cup", "light", "-54,-104! -53,-60 -42,-14 -30,0! 30,0! 42,-14 53,-60 54,-104!"], ["rim", "light", ring(0, -104, 54, 11)], ["drink", "hair", ring(0, -102, 45, 7.5)], ["band", "accent", "-52,-70! 0,-62 52,-70! 49,-52! 0,-44 -49,-52!"]], { grip: [70, -58], steam: [0, -116] }],
    box: [170, () => [["side", "top-dark", "70,0! 130,-34! 130,-166! 70,-140!"], ["front", "accent", "-110,0! 70,0! 70,-140! -110,-140!"], ["top", "light", "-110,-140! 70,-140! 130,-166! -44,-166!"], ["tape", "light", "-34,-140! -6,-140! -6,-96! -34,-96!"], L("label", ["-90,-34 -50,-34", "-90,-20 -64,-20"])], { grip: [-70, -4], gripB: [100, -20] }],
    bag: [190, () => [["handle", "top-dark", [q("-44,-118 -40,-168 0,-190 40,-168 44,-118"), q("30,-118 28,-160 0,-176 -28,-160 -30,-118")]], ["bag", "top", "-70,-124! 70,-124! 90,-30 80,-8 66,0! -66,0! -80,-8 -90,-30"], ["flap", "top-dark", "-72,-126! 72,-126! 74,-84 40,-62 0,-56 -40,-62 -74,-84"], ["clasp", "metal", "-11,-70! 11,-70! 11,-44! -11,-44!"]], { grip: [0, -182] }],
    lever: [300, () => [["rod", "metal", bar(0, -44, 0, -262, 9), { in: "handle", pivot: [0, -44] }], ["knob", "accent", ring(0, -276, 25), { in: "handle", pivot: [0, -44] }], ["base", "top-dark", "-90,0! -84,-30 -44,-66 0,-74 44,-66 84,-30 90,0!"], ["slot", "dark", "-50,-46 0,-60 50,-46 48,-38 0,-50 -48,-38"], ["bolts", "metal", [ring(-62, -14, 7), ring(62, -14, 7)]]], { knob: [0, -276], hinge: [0, -44] }],
    bell: [210, () => [["clapper", "dark", [q("-5,-90! 5,-90! 5,-14 -5,-14"), ring(0, -12, 17, 15)], { in: "clapper", pivot: [0, -150] }], ["bell", "accent", "-92,-22! -70,-44 -58,-100 -48,-150 -20,-176 20,-176 48,-150 58,-100 70,-44 92,-22! 0,-12"], ["band", "metal", "-65,-66! 0,-54 65,-66! 68,-50! 0,-38 -68,-50!"], ["ring", "metal", [ring(0, -190, 20), hole(0, -192, 9)]]], { hang: [0, -205] }],
    clock: [260, () => [["feet", "metal", ["-78,-34! -92,0! -76,0! -52,-20!", "78,-34! 92,0! 76,0! 52,-20!"]], ["bells", "accent", ["-104,-196 -92,-240 -52,-254 -22,-230! ", "104,-196 92,-240 52,-254 22,-230!"]], ["hammer", "metal", [[...bar(0, -220, 0, -250, 5)], ring(0, -252, 11, 9)]], ["case", "top", ring(0, -122, 112)], ["face", "light", ring(0, -122, 91)], ["marks", "dark", range(12, (i) => bar(sin(i * 30) * 80, -122 - cos(i * 30) * 80, sin(i * 30) * (i % 3 ? 72 : 64), -122 - cos(i * 30) * (i % 3 ? 72 : 64), i % 3 ? 2 : 4))], ["hour", "dark", "-6,-108! -7,-150 0,-172! 7,-150 6,-108!", { in: "hour", pivot: [0, -122] }], ["minute", "dark", "-4,-104! -5,-160 0,-196! 5,-160 4,-104!", { in: "minute", pivot: [0, -122] }], ["pin", "accent", ring(0, -122, 8)]], { middle: [0, -122] }],
    boat: [430, () => [["mast", "hair", bar(-20, -40, -20, -416, 7), { depth: -1 }], ["sail", "light", "-6,-404! 60,-300 118,-128! 50,-116 -6,-124!", { in: "sail", pivot: [-12, -120], depth: -1 }], ["jib", "accent", "-34,-380! -70,-250 -140,-118! -80,-110 -34,-120!", { in: "sail", pivot: [-12, -120], depth: -1 }], ["pennant", "top", "-14,-430! 40,-416! -14,-402!", { in: "pennant", pivot: [-14, -416], depth: -1 }], ["inside", "dark", "-196,-84! 0,-74 214,-96! 190,-60! -170,-56!", { depth: -1 }], ["hull", "top", "-204,-86! -100,-68 60,-66 222,-100! 190,-40 130,0! -120,0! -176,-34", { depth: 1 }], ["rail", "top-dark", "-208,-90! -100,-72 60,-70 226,-104! 222,-84! 60,-52 -100,-54 -202,-70!", { depth: 1 }], L("planks", ["-190,-46 -80,-32 80,-32 200,-52", "-168,-22 -60,-14 70,-14 176,-28"], { depth: 1 })], { seat: [70, -60] }],
    cart: [230, () => [["inside", "dark", "-150,-160! 130,-160! 118,-140! -138,-140!", { depth: -1 }], ["handle", "metal", rope([[-136, -120, 7], [-190, -178, 7], [-232, -184, 7]]), { depth: 1 }], ["bed", "accent", "-154,-162! 134,-162! 112,-66! -128,-66!", { depth: 1 }], L("boards", ["-146,-130 126,-130", "-138,-98 119,-98"], { depth: 1 }), ...[...wheel("wheelB", -72, -48, 48), ...wheel("wheelF", 72, -48, 48)].map(([a, b, c, d]) => [a, b, c, { ...d, depth: 1 }])], { handle: [-222, -184] }],
    ladder: [520, () => [["rungs", "hair", range(8, (i) => bar(-50 + i * 1.4, -44 - i * 60, 50 - i * 1.4, -44 - i * 60, 6))], ["rails", "accent", ["-66,0! -50,0! -36,-520! -48,-520!", "66,0! 50,0! 36,-520! 48,-520!"]]]],
    tree: [640, () => [["crown-back", "top-dark", "-150,-300 -196,-360 -176,-430 -120,-470 -40,-440 40,-450 130,-470 190,-410 184,-340 130,-300 0,-296 -90,-288"], ["trunk", "hair", "-48,0! -27,-60 -24,-160 -40,-236 -98,-340! -58,-340! 0,-264 54,-340! 92,-340! 36,-230 26,-150 30,-60 56,0! 20,-9 -10,-3"], ["crown", "top", "-150,-338 -166,-400 -140,-460 -112,-470 -120,-540 -66,-600 -10,-600 24,-640 90,-620 112,-566 160,-540 176,-480 150,-430 160,-380 118,-336 60,-346 20,-316 -40,-346 -92,-318", { in: "crown", pivot: [0, -300] }], L("leaves", ["-90,-420 -70,-440 -48,-424", "0,-500 22,-520 44,-502", "70,-420 92,-440 112,-422", "-40,-540 -20,-558 2,-544"], { in: "crown", pivot: [0, -300] }), L("bark", ["-8,-50 -4,-120 -10,-180", "12,-80 10,-140"])], { branch: [80, -326] }],
    door: [640, () => [["frame", "hair", "-170,0! -170,-640! 170,-640! 170,0!"], ["opening", "dark", "-140,0! -140,-610! 140,-610! 140,0!"], ["leaf", "top", "-140,0! -140,-610! 140,-610! 140,0!", { in: "leaf", pivot: [-140, -305] }], ["panels", "top-dark", ["-104,-330! -104,-570! -14,-570! -14,-330!", "14,-330! 14,-570! 104,-570! 104,-330!", "-104,-50! -104,-270! -14,-270! -14,-50!", "14,-50! 14,-270! 104,-270! 104,-50!"], { in: "leaf", pivot: [-140, -305] }], ["knob", "accent", ring(120, -300, 12), { in: "leaf", pivot: [-140, -305] }]], { knob: [120, -300] }],
    window: [360, () => [["frame", "hair", "-150,-20! -150,-360! 150,-360! 150,-20!"], ["glass", "light", "-126,-44! -126,-336! 126,-336! 126,-44!"], L("shine", ["-104,-250 -50,-306", "-104,-214 -30,-290"]), ["bars", "hair", ["-7,-44! -7,-336! 7,-336! 7,-44!", "-126,-188! -126,-202! 126,-202! 126,-188!"]], ["sill", "top-dark", "-172,0! -172,-22! 172,-22! 172,0!"]], { sill: [0, -22] }],
    chair: [310, () => [["leg-far", "hair", ["-40,-120! -30,-120! -34,0! -44,0!", "56,-120! 66,-120! 72,0! 62,0!"], { depth: -1 }], ["back", "hair", "-64,-116! -84,-296! -76,-310 -62,-298! -44,-116!", { depth: -1 }], ["seat", "top", "-70,-112! -72,-128 -40,-134 60,-134 80,-126 78,-112!"], ["leg", "hair", ["-66,-112! -48,-112! -62,0! -76,0!", "60,-112! 78,-112! 92,0! 78,0!"]], L("rung", "-66,-50 84,-50")], { seat: [0, -132] }],
    table: [240, () => [["legs", "hair", ["-160,-214! -136,-214! -142,0! -154,0!", "160,-214! 136,-214! 142,0! 154,0!"]], ["apron", "hair", "-164,-214! 164,-214! 156,-186! -156,-186!"], ["top", "accent", "-196,-216! -196,-240! 196,-240! 196,-216!"]], { top: [0, -240] }],
    umbrella: [420, () => [["shaft", "metal", bar(0, -30, 0, -404, 4.5)], ["hook", "hair", rope([[0, -90, 7], [0, -8, 7], [-40, 6, 7], [-42, -30, 7]])], ["canopy", "top", "-190,-226! -170,-310 -100,-378 0,-404 100,-378 170,-310 190,-226! 128,-250 66,-226! 0,-250 -66,-226! -128,-250", { in: "canopy", pivot: [0, -404] }], L("ribs", ["-66,-226 -48,-320 0,-404", "66,-226 48,-320 0,-404"], { in: "canopy", pivot: [0, -404] }), ["tip", "metal", "-5,-400! 0,-426! 5,-400!"]], { grip: [0, -62] }],
    book: [130, () => [["cover", "top-dark", "-120,-8! -112,-124! 0,-110! 112,-124! 120,-8! 0,4!"], ["pages", "light", ["0,-4! 0,-112 -50,-128 -106,-118! -112,-16! -54,-22", "0,-4! 0,-112 50,-128 106,-118! 112,-16! 54,-22"]], L("words", ["-90,-96 -20,-96", "-92,-76 -20,-74", "-94,-54 -20,-52", "20,-96 90,-96", "20,-74 92,-76", "20,-52 70,-53"])], { grip: [-60, -10] }],
  };
  function range(n, f) { return Array.from({ length: n }, (_, i) => f(i)); }
  /* how high a prop is in the hand of a person of 600 */
  const HELD = { phone: 60, handset: 92, mobile: 48, letter: 46, key: 44, lamp: 110, cup: 36, box: 120, bag: 120, bell: 60, clock: 80, umbrella: 420, book: 58 };
  /* Cast.prop(name, { size, x, y, rot, flip, scale }): phone handset mobile letter key lamp cup box bag lever bell clock boat cart ladder tree door window chair table umbrella book.
     size sets the height. Big things have their true size beside a person of 600. What moves is a group: .handset .flap .shade .handle .clapper .hour .minute .sail .wheelF .crown .leaf .canopy
     Boat, cart and chair have parts behind and in front (depth), so somebody can sit in them. .at has points such as grip, seat, knob. */
  Cast.prop = (name, o = {}) => { const [h, f, at0] = PROPS[name] || PROPS.box; return Cast.place(build(f(), at0), { ...o, scale: (o.scale || 1) * (o.size ? o.size / h : 1) }); };
  Cast.names = { hands: Object.keys(HANDS), animals: ANIMALS, props: Object.keys(PROPS), hair: Object.keys(HAIR), wear: Object.keys(LEG), builds: Object.keys(BUILD) };

  /* Cast.paint(parts, style, { group, inside }): the parts as SVG. style(part) gives the attributes, 'fill="#c33" stroke="#111"', or a whole SVG string, or nothing to leave it out.
     group (true): every joint gets its own <g class="armF"> with its hinge, ready for s.tween(".armF", { rot: -40 }). inside: SVG that goes between what lies behind and what lies in front (depth above 0). */
  Cast.paint = (parts, style, { group = true, inside = "" } = {}) => {
    let out = "", open = [];
    const go = (to) => { let k = 0; while (k < open.length && open[k] === to[k]) k++; out += "</g>".repeat(open.length - k); for (const j of to.slice(k)) { const p = (parts.joints || {})[j] || [0, 0]; out += `<g class="${j}" style="transform-box:view-box;transform-origin:${f1(p[0])}px ${f1(p[1])}px">`; } open = to; };
    for (const p of parts) {
      if (inside && p.depth > 0) { out += inside; inside = ""; }
      if (group) go(p.group ? p.group.split("/") : []);
      const a = style(p); if (!a) continue;
      if (a[0] === "<") out += a; else if (p.kind === "line") out += `<path d="${p.d}" fill="none" ${a}/>`; else if (p.edge && /stroke=/.test(a)) out += `<path d="${p.d}" stroke="none" ${a}/><path d="${p.edge}" fill="none" ${a}/>`; else out += `<path d="${p.d}" ${a}/>`;
    }
    go([]); return out + inside;
  };
})();
