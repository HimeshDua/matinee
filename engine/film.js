/* Film: a small stage where every picture is a pure function of time.
   Film.seek(t) draws the film at second t. The preview plays it with a clock, the renderer asks for one frame after another.
   Scenes and worlds never use CSS animations, setTimeout or Date: anything that moves is a tween, a sway or a tick. */
(() => {
  "use strict";
  const W = 1920, H = 1080;
  const Film = (window.Film = { W, H, scenes: [], world: null, info: window.FILM_INFO || {}, voice: window.FILM_VOICE || {}, acts: [], total: 0, problems: [], footage: {} });
  window.scene = (def) => Film.scenes.push(def);
  window.world = (def) => (Film.world = def);
  const LETTERS = 14.4; /* letters a second: the guess for a line that has no recorded voice yet */

  /* ---------- easing: names a script can use ---------- */
  const E = (Film.ease = {
    linear: (p) => p,
    in: (p) => p * p * p,
    out: (p) => 1 - (1 - p) ** 3,
    inOut: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
    soft: (p) => (1 - Math.cos(Math.PI * p)) / 2,
    fall: (p) => p * p,
    over: (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2,
    settle: (p) => (p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(9 * p)),
    bounce: (p) => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; },
  });

  /* ---------- values: numbers, strings with numbers, colors ---------- */
  const isColor = (v) => typeof v === "string" && /^(#|rgb|hsl|oklch|oklab)/.test(v);
  const plain = (v) => String(v).replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi, (_, h) => { if (h.length < 6) h = [...h].map((c) => c + c).join(""); const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2) || "ff", 16)); return `rgba(${n[0]},${n[1]},${n[2]},${+(n[3] / 255).toFixed(3)})`; });
  function mix(a, b, p) {
    if (p === 0) return a;
    if (p === 1) return b;
    if (typeof a === "number" && typeof b === "number") return a + (b - a) * p; /* an ease may go below 0 or above 1: that is the pull back before a throw */
    if (p < 0) return a;
    if (isColor(a) && isColor(b)) return `color-mix(in oklab, ${b} ${(Math.min(1, p) * 100).toFixed(1)}%, ${a})`;
    a = plain(a); b = plain(b);
    const na = a.match(/-?\d*\.?\d+/g) || [], nb = b.match(/-?\d*\.?\d+/g) || [];
    if (na.length !== nb.length) return p < 0.5 ? a : b;
    let i = 0;
    return b.replace(/-?\d*\.?\d+/g, () => { const v = +na[i] + (nb[i] - na[i]) * p; i++; return +v.toFixed(3); });
  }
  const BASE = { x: 0, y: 0, rot: 0, rx: 0, ry: 0, scale: 1, scaleX: 1, scaleY: 1, skewX: 0, skewY: 0, opacity: 1, blur: 0, bright: 1, draw: 1 };
  const MOVE = ["x", "y", "rot", "rx", "ry", "scale", "scaleX", "scaleY", "skewX", "skewY"];

  Film.moment = (marks, e) => { const m = String(e).replace(/\s+/g, "").match(/^([a-zA-Z][\w-]*?)(\.end)?((?:[+-]\d*\.?\d+)*)$/), at = m ? marks[m[1] + (m[2] || "")] : undefined; return at === undefined ? null : (m[3].match(/[+-]\d*\.?\d+/g) || []).reduce((a, q) => a + +q, at); };

  /* how far the eyes are shut (0 to 1) at second u: a short blink at uneven times, about every P seconds */
  const lidAt = (u, P, seed) => { const i = Math.floor(u / P), a = i * P + 0.3 + rng(i * 31 + seed)() * (P - 0.8); return u >= a && u < a + 0.17 ? Math.max(0, Math.min(1, 1 - Math.max(0, Math.abs(u - a - 0.08) - 0.045) / 0.05)) : 0; };

  /* One element and everything that ever happens to it. Times are seconds of the whole film. */
  class Actor {
    constructor(el) {
      this.el = el; this.tracks = {}; this.shown = []; this.adds = [];
      this.base = { ...BASE };
      for (const k of MOVE) if (el.dataset?.[k] !== undefined) this.base[k] = +el.dataset[k];
      if (el.ownerSVGElement) {
        if (!el.style.transformBox) { el.style.transformBox = "fill-box"; el.style.transformOrigin = el.dataset.origin || "50% 50%"; }
        if (el.hasAttribute("transform")) Film.problems.push(`<${el.tagName}${el.id ? ` id="${el.id}"` : ""}> has a transform attribute, and moving it would throw that away. Put the attribute on a <g> around it.`);
      } else { if (el.dataset?.origin) el.style.transformOrigin = el.dataset.origin; if (el.style?.transform && !el.closest(".trans,.copy,#over,#cap") && !Film.settled) Film.problems.push(`<${el.tagName.toLowerCase()}${el.id ? ` id="${el.id}"` : ""}> has "transform: ${el.style.transform.slice(0, 40)}" in its style, and moving it throws that away. Use rot and scale of piece(), or put it on an element around it.`); }
      this.last = "";
    }
    value(key, t) {
      const list = this.tracks[key];
      if (!list) return this.base[key];
      if (this.dirty) this.settle();
      return this.at(key, t, list.length);
    }
    /* each tween starts from where the one before it left the element, whatever order they were written in */
    settle() {
      this.dirty = false;
      for (const key in this.tracks) { const list = this.tracks[key].sort((a, b) => a.t0 - b.t0 || a.n - b.n); list.forEach((s, i) => { if (s.want !== undefined) { s.from = s.want; if (!i) s.first = s.want; } else s.from = i ? this.at(key, s.t0, i) : this.base[key]; }); }
    }
    at(key, t, upTo) {
      const list = this.tracks[key];
      let hit = null;
      for (let i = 0; i < upTo; i++) { if (list[i].t0 <= t + 1e-6) hit = list[i]; else break; }
      if (!hit) return list[0].first !== undefined ? list[0].first : this.base[key];
      const q = hit.step ? Math.floor((t - hit.t0) * hit.step + 1e-4) / hit.step : t - hit.t0;
      const p = hit.len <= 0 ? 1 : Math.min(1, q / hit.len);
      return p >= 1 ? hit.to : mix(hit.from, hit.to, hit.ease(p));
    }
    add(key, seg, from) {
      const list = (this.tracks[key] ||= []);
      if (this.base[key] === undefined) this.base[key] = from !== undefined ? from : key.startsWith("--") ? getComputedStyle(this.el).getPropertyValue(key).trim() || 0 : getComputedStyle(this.el)[key];
      seg.want = from; seg.n = list.length;
      list.push(seg); this.dirty = true;
    }
    visible(t) {
      let on = this.shown.length ? !this.shown[0].on : true;
      for (const s of this.shown) if (s.t <= t + 1e-6) on = s.on; else break;
      return on;
    }
    apply(t) {
      const on = this.visible(t), v = {};
      let css = "", key = on ? "1" : "0";
      if (on) {
        for (const k of MOVE) v[k] = this.value(k, t);
        for (const a of this.adds) if (t >= a.from && t <= a.to) { const q = a.step ? Math.floor(t * a.step) / a.step : t; const d = a.f(q - a.from, t); for (const k in d) v[k] = k.startsWith("scale") ? v[k] * d[k] : v[k] + d[k]; }
        const three = v.rx || v.ry || this.tracks.rx || this.tracks.ry;
        css = `${three ? "perspective(2400px) " : ""}translate(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px)${v.rot ? ` rotate(${v.rot.toFixed(3)}deg)` : ""}${three ? ` rotateX(${v.rx.toFixed(2)}deg) rotateY(${v.ry.toFixed(2)}deg)` : ""}${v.skewX || v.skewY ? ` skew(${v.skewX.toFixed(2)}deg,${v.skewY.toFixed(2)}deg)` : ""}${v.scale * v.scaleX !== 1 || v.scale * v.scaleY !== 1 ? ` scale(${(v.scale * v.scaleX).toFixed(4)},${(v.scale * v.scaleY).toFixed(4)})` : ""}`;
        key += css;
        for (const k in this.tracks) if (!MOVE.includes(k)) { v[k] = this.value(k, t); key += `|${k}${typeof v[k] === "number" ? v[k].toFixed(4) : v[k]}`; }
      }
      if (key === this.last) return key;
      this.last = key;
      const st = this.el.style;
      st.visibility = on ? "" : "hidden";
      if (!on) return key;
      st.transform = css;
      if (this.tracks.opacity) st.opacity = v.opacity;
      if (this.tracks.blur || this.tracks.bright) st.filter = `${v.blur > 0.05 ? `blur(${v.blur.toFixed(2)}px) ` : ""}${v.bright !== undefined && v.bright !== 1 ? `brightness(${v.bright.toFixed(3)})` : ""}`;
      if (this.tracks.draw) {
        const el = this.el, own = (this.own ||= { dash: st.strokeDasharray, shift: st.strokeDashoffset, len: el.getAttribute("pathLength") }), done = v.draw >= 0.9999;
        st.strokeDasharray = done ? own.dash : "1 1.02"; st.strokeDashoffset = done ? own.shift : (1 - v.draw).toFixed(4); st.strokeOpacity = v.draw <= 0.001 ? 0 : "";
        done ? (own.len === null ? el.removeAttribute("pathLength") : el.setAttribute("pathLength", own.len)) : el.setAttribute("pathLength", 1);
      }
      for (const k in this.tracks) if (!MOVE.includes(k) && !["opacity", "blur", "bright", "draw"].includes(k)) k.startsWith("--") ? st.setProperty(k, v[k]) : (st[k] = v[k]);
      return key;
    }
  }

  /* A stretch of time that owns elements: one scene, or one transition. Times given to it are local. */
  class Act {
    constructor(root, t0, def) { Object.assign(this, { root, t0, def, actors: new Map(), ticks: [], cues: [], marks: {}, names: {} }); this.step = Film.world.step || 0; }
    $(q) { return typeof q === "string" ? this.root.querySelector(q) : q; }
    all(q) {
      if (q instanceof Element) return [q];
      if (typeof q !== "string") return [...q];
      const list = [...this.root.querySelectorAll(q)];
      if (!list.length) throw new Error(`Scene "${this.def.id}": nothing matches "${q}"`);
      return list;
    }
    /* "cue", "cue+0.3", "line2", "line2.end-0.1", "in", "end" or plain seconds from the start of the scene */
    time(e) {
      if (typeof e === "number" && !Number.isNaN(e)) return e;
      const at = Film.moment(this.marks, e);
      if (at === null) throw new Error(`Scene "${this.def.id}": no moment called "${e}". It knows: ${Object.keys(this.marks).join(", ")}. A moment may have offsets: "${Object.keys(this.marks).at(-1)}-0.5"`);
      return at;
    }
    actor(el) { if (!this.actors.has(el)) this.actors.set(el, new Actor(el)); return this.actors.get(el); }
    each(q, o, f) { const at = this.time(o.at ?? 0); this.all(q).forEach((el, i) => f(el, at + i * (o.stagger || 0), i)); return this; }

    /* tween("#lid", { rot: -40, y: [0, -30] }, { at: "open", for: 0.6, ease: "out" })   A pair is [from, to]. */
    tween(q, to, o = {}) {
      return this.each(q, o, (el, at, i) => {
        for (const k in to) {
          const val = typeof to[k] === "function" ? to[k](i, el) : to[k], pair = Array.isArray(val);
          this.actor(el).add(k, { t0: this.t0 + at, len: o.for ?? 0.5, to: pair ? val[1] : val, ease: typeof o.ease === "function" ? o.ease : E[o.ease || "inOut"], step: o.step ?? this.step }, pair ? val[0] : undefined);
        }
      });
    }
    set(q, to, o = {}) { return this.tween(q, to, { ...o, for: 0 }); }
    show(q, at = 0) { return this.each(q, { at }, (el, t) => this.flag(el, t, true)); }
    /* one drawing at a time, in any order and as often as you like: s.only([["#calm", 0], ["#shout", "wait"], ["#calm", "wait+1"]]) */
    only(list) { const all = [...new Set(list.map((q) => q[0]))]; for (const q of all) if (q !== list[0][0]) this.hide(q, 0); list.forEach(([q, at], i) => { if (!i) return; if (list[i - 1][0] !== q) { this.hide(list[i - 1][0], at); this.show(q, at); } }); return this; }
    hide(q, at = 0) { return this.each(q, { at }, (el, t) => this.flag(el, t, false)); }
    flag(el, t, on) { const a = this.actor(el); a.shown.push({ t: this.t0 + t, on }); a.shown.sort((p, q) => p.t - q.t); }

    /* enter("#ticket", { move: "fall", at: "nine", stagger: 0.12 })   The element is hidden until its moment. The sound lands on the contact. */
    enter(q, o = {}, ...more) { return this.run(q, o, o?.move || Film.world.enter || "fall", true, ...more); }
    leave(q, o = {}, ...more) { return this.run(q, o, o?.move || Film.world.leave || "drop", false, ...more); }
    run(q, o, name, isIn) {
      if (o === null || typeof o !== "object" || arguments.length > 4) throw new Error(`Scene "${this.def.id}": ${isIn ? "enter" : "leave"}(${JSON.stringify(q)}, ...) takes one object, like { move: "${name}", at: 1.2 }`);
      const f = (Film.world.moves || {})[name] || MOVES[name];
      if (!f) throw new Error(`No move called "${name}". Moves: ${[...new Set([...Object.keys(Film.world.moves || {}), ...Object.keys(MOVES)])].join(", ")}`);
      return this.each(q, o, (el, t, i) => {
        if (isIn) this.flag(el, t, true);
        const r = f(this, el, t, o, i) || {};
        if (!isIn) this.flag(el, r.end ?? t + 0.6, false);
        const id = o.sound === false ? null : o.sound || r.sound || (Film.world.sounds || {})[name];
        if (id) this.sound(id, r.contact ?? t, { el, db: (o.db || 0) - (i ? Math.min(6, i * 1.5) : 0) });
        this.names[name] = (this.names[name] || 0) + 1;
      });
    }
    /* sound("knock", "clock", { db: -3, pan: 0.2 })   A list picks a different take each time. */
    sound(id, at, o = {}) {
      let pan = o.pan;
      if (pan === undefined && o.el) { const b = box(o.el); pan = Math.max(-0.6, Math.min(0.6, ((b.x + b.w / 2) / W) * 1.2 - 0.6)); }
      this.cues.push({ id: Array.isArray(id) ? id[this.cues.length % id.length] : id, at: this.t0 + this.time(at), db: o.db || 0, pan: +(pan || 0).toFixed(2), rate: o.rate || 1 });
      return this;
    }
    /* a raw clip, real footage on top of the drawn scene. The camera does not move it. */
    footage(c) {
      const { m } = c, skin = Film.world.clip || {}, full = !!c.full, w = full ? W : c.w || Math.round(m.w >= m.h ? 700 : 400), h = full ? H : Math.round((w * m.h) / m.w), el = document.createElement("div"), pad = m.cut || c.frame === false ? 0 : skin.border ?? 14, band = !full && c.top;
      el.className = `clip${full ? " full" : ""}`; el.dataset.loose = ""; el.style.cssText = full ? "left:0;top:0" : `left:${c.x ?? W - w - pad * 2 - 90}px;top:${c.y ?? 80}px;padding:${pad}px;${pad ? `background:${skin.color || "#fff"};color:${skin.ink || "#151515"};border-radius:${skin.radius || 0}px;box-shadow:${skin.shadow || "0 14px 34px rgba(0,0,0,.32)"}` : ""}`;
      const say = (q, side) => `<div class="clip-say ${side}" style="font:${skin.font || "800 1px/1.12 system-ui, sans-serif"};font-size:${c.size || (full ? 84 : Math.max(40, Math.round(w / 13)))}px;width:${w}px">${q}</div>`;
      el.innerHTML = `${c.top ? say(c.top, band ? "band" : "top") : ""}<canvas width="${w}" height="${h}"></canvas>${c.bottom ? say(c.bottom, band || !full ? "band" : "bottom") : ""}`; this.root.append(el);
      const x = el.querySelector("canvas").getContext("2d"), [tiny, q] = Kit.canvas(64, 36), alike = Math.abs(m.w / m.h - W / H) < 0.09, fit = full && !c.fill && !alike && !m.cut ? Math.min(W / m.w, H / m.h) : Math.max(w / m.w, h / m.h);
      const paint = (t) => { const im = (Film.footage[c.use] || [])[Math.min(m.n - 1, Math.floor((c.from + Math.max(0, t)) * m.fps + 1e-3))]; if (!im) return; x.clearRect(0, 0, w, h);
        if (full && fit * m.w < W - 2 || full && fit * m.h < H - 2) { const k = Math.max(64 / m.w, 36 / m.h); q.drawImage(im, 32 - (m.w * k) / 2, 18 - (m.h * k) / 2, m.w * k, m.h * k); x.imageSmoothingQuality = "high"; x.drawImage(tiny, -40, -23, W + 80, H + 46); x.fillStyle = "rgba(0,0,0,.45)"; x.fillRect(0, 0, W, H); }
        x.drawImage(im, (w - m.w * fit) / 2, (h - m.h * fit) / 2, m.w * fit, m.h * fit); };
      this.flag(el, c.start, true); this.flag(el, c.start + c.len, false); this.tick(paint, { at: c.start, to: c.start + c.len - 1e-3, step: m.fps });
      if (!full) { this.actor(el).base.rot = c.rot ?? 0; if (c.pop !== false) { this.tween(el, { scale: [0.82, 1], opacity: [0, 1] }, { at: c.start, for: 0.2, ease: "out", step: 0 }); this.tween(el, { scale: 0.9, opacity: 0 }, { at: c.start + c.len - 0.14, for: 0.14, ease: "in", step: 0 }); } }
      if (m.sound && !c.mute) this.cues.push({ id: m.sound, at: this.t0 + c.start, db: c.db ?? (c.over && this.lines.some((l) => c.start < l.at + l.len && c.start + c.len > l.at) ? -9 : 0), pan: 0, rate: 1, clip: c.len, from: c.from });
    }
    /* A living hold: sway("#lamp", { rot: 1.5, y: 4, period: 5 }) */
    sway(q, o = {}) {
      const { period = 5, at = 0, to = Infinity, stagger = 0, ...amount } = o; delete amount.step;
      return this.all(q).forEach((el, i) => this.actor(el).adds.push({ from: this.t0 + this.time(at), to: to === Infinity ? Infinity : this.t0 + this.time(to), step: o.step ?? this.step, f: (t) => { const s = Math.sin(((t + i * stagger) / period) * Math.PI * 2) * Math.min(1, t / 0.6), d = {}; for (const k in amount) d[k] = k.startsWith("scale") ? 1 + amount[k] * s : amount[k] * s; return d; } })), this;
    }
    /* The narrator moves with the loudness of the voice: talk("#fox", { y: -10, scaleY: 0.03 }) */
    talk(q, o = {}) {
      const amount = { y: o.y ?? -8, scaleY: o.scaleY ?? 0.025, rot: o.rot ?? 0 };
      return this.all(q).forEach((el) => this.actor(el).adds.push({ from: this.t0, to: Infinity, step: o.step ?? 12, f: (_, t) => { const v = Film.loud(t); return { y: amount.y * v, scaleY: 1 + amount.scaleY * v, rot: amount.rot * v }; } })), this;
    }
    /* ---- a character drawn in parts ----
       blink("#fox .eye", { every: 3.6 })            eyes squash shut for a moment, at uneven times. With lid: true the element is a lid that comes down (origin at its top edge)
       mouth("#fox .mouth", { shut: 0.12 })          a mouth drawn open: it opens with the voice and is a line in between
       look("#fox", { x: -1, y: 0.3 }, { at, for })  turns the face: each part inside with data-look="14" moves so many pixels at x = 1. "14,8" gives y its own. Nose most, eyes less, ears a little the other way
       walk("#fox", { x: 700 }, { at, for, legs: "#fox .leg", stride: 130, swing: 24, sound: ["step1", "step2"] })   feet follow the distance, so they do not slide */
    blink(q, o = {}) {
      const P = o.every || 3.6, seed = o.seed ?? 5, from = this.time(o.at ?? 0), to = o.to === undefined ? Infinity : this.time(o.to);
      return this.all(q).forEach((el) => this.actor(el).adds.push({ from: this.t0 + from, to: this.t0 + to, step: 0, f: (_, t) => { const c = lidAt(Math.max(0, t), P, seed); return { scaleY: o.lid ? c : 1 - c * 0.92 }; } })), this;
    }
    /* a character that is drawn again for every picture from a list of numbers, so it can climb, fall, grab and turn.
       puppet("#pip", (v, t) => svgString, { x: 300, y: 800, tilt: 0 }, [["in", 0.6, { x: 900 }], ["fright", 0.2, { hop: 80, brow: 1 }, "back"]], { talk: true })
       A key is [when, seconds, { values }, ease]. Numbers, lists of numbers and Cast poses glide, everything else switches. A key may start before the last one has ended.
       The drawing also gets: step (px walked so far), going (0 to 1, on the way), blink, mouth (0 to 1), breath (-1 to 1). In a key: hop = a jump on the way, slide: true = no steps.
       Gives back at(t): the same values for a shadow, a lamp or a friend. */
    puppet(q, draw, start = {}, keys = [], o = {}) {
      const el = this.all(q)[0], mean = (k) => { const e = typeof k === "function" ? k : E[k || "soft"]; if (!e) throw new Error(`Scene "${this.def.id}": puppet does not know the ease "${k}"`); return e; }, own = new Set(["hop", "slide"]);
      const K = keys.map(([at, len, to, ease]) => ({ at: this.time(at), len, to, e: mean(ease) })).sort((a, b) => a.at - b.at), said = o.talk === true ? null : (o.talk || []).map(([a, b]) => [this.time(a), this.time(b)]);
      const glide = (a, b, p, k) => { if (k === "pose" && window.Cast && a) return Cast.mix(a, b, p); if (typeof b === "number") return (typeof a === "number" ? a : 0) + (b - (typeof a === "number" ? a : 0)) * p; if (Array.isArray(b) && typeof b[0] === "number") return b.map((n, i) => (a?.[i] ?? n) + (n - (a?.[i] ?? n)) * p); return b; };
      const at = (t) => {
        const v = { ...start, step: 0, going: 0 }; let x = v.x, y = v.y;
        for (const { at: a, len, to, e } of K) {
          if (t < a) break; const p = len ? Math.min(1, (t - a) / len) : 1, w = e(p), far = to.x !== undefined || to.y !== undefined;
          if (far && !to.slide) { v.step += Math.hypot((to.x ?? x) - x, (to.y ?? y) - y) * w; if (p < 1) v.going = Math.min(1, Math.min(p, 1 - p) * 8); } x = to.x ?? x; y = to.y ?? y;
          for (const k in to) if (!own.has(k)) v[k] = glide(v[k], to[k], w, k); if (to.hop) v.y -= Math.sin(Math.PI * p) * to.hop;
        }
        const T = this.t0 + t; v.blink = Math.max(v.blink || 0, o.blink === false ? 0 : lidAt(Math.max(0, t), o.every || 3.6, o.seed ?? 5)); v.breath = Math.sin(t * 2.1 + (o.seed ?? 0));
        if (!said || said.some(([a, b]) => t >= a && t <= b)) v.mouth = Math.max(v.mouth || 0, Math.min(1, Film.loud(Math.floor(T * 15) / 15) * 1.3)); else v.mouth = v.mouth || 0; return v;
      };
      this.tick((t) => { const u = Math.max(0, t); el.innerHTML = draw(at(u), u); }, { at: "start", step: o.step }); return at;
    }
    mouth(q, o = {}) { const shut = o.shut ?? 0.12, from = this.t0 + this.time(o.at ?? 0), to = o.to === undefined ? Infinity : this.t0 + this.time(o.to); return this.all(q).forEach((el) => this.actor(el).adds.push({ from: -Infinity, to: Infinity, step: 0, f: (_, t) => { const v = t >= from && t <= to ? Math.min(1, Film.loud(Math.floor(t * 15) / 15) * 1.3) : 0; return { scaleY: shut + (1 - shut) * v, scaleX: 1 - 0.12 * v }; } })), this; }
    look(q, to, o = {}) {
      return this.all(q).forEach((el) => { const parts = [...(el.dataset.look ? [el] : []), ...el.querySelectorAll("[data-look]")]; if (!parts.length) throw new Error(`Scene "${this.def.id}": look(${JSON.stringify(q)}) finds no part with data-look="12" in it`); for (const p of parts) { const [dx, dy = dx * 0.6] = p.dataset.look.split(",").map(Number), go = {}; if (to.x !== undefined) go.x = to.x * dx; if (to.y !== undefined) go.y = to.y * dy; this.tween(p, go, { for: 0.35, ease: "soft", ...o }); } }), this;
    }
    walk(q, to, o = {}) {
      const at = this.time(o.at ?? 0), len = o.for ?? 2, el = this.all(q)[0], a = this.actor(el), ease = typeof o.ease === "function" ? o.ease : E[o.ease || "soft"], before = (a.tracks.x || []).filter((s) => s.t0 <= this.t0 + at).sort((m, n) => m.t0 - n.t0).at(-1), x0 = Array.isArray(to.x) ? to.x[0] : before ? before.to : a.base.x, x1 = Array.isArray(to.x) ? to.x[1] : to.x;
      const n = Math.max(1, Math.round(Math.abs(x1 - x0) / (o.stride || 130))), ph = (t) => ease(Math.max(0, Math.min(1, t / len))) * n * Math.PI, span = { from: this.t0 + at, to: this.t0 + at + len, step: o.step ?? this.step }, one = o.legs && this.all(o.legs)[0], sink = o.bob ?? (one ? (one.getBBox ? one.getBBox().height : one.offsetHeight) : 8); /* a leg that swings out is shorter: the body sinks, so the feet stay on the ground */
      this.tween(el, { x: to.x }, { ...o, at, for: len, ease }); a.adds.push({ ...span, f: (t) => ({ y: sink * (1 - Math.cos((((o.swing ?? 24) * Math.PI) / 180) * Math.sin(ph(t)))), rot: o.lean ?? 0 }) });
      if (o.legs) this.all(o.legs).forEach((leg, i) => this.actor(leg).adds.push({ ...span, f: (t) => ({ rot: (o.swing ?? 24) * Math.sin(ph(t)) * (i % 2 ? -1 : 1) }) }));
      if (o.sound) for (let k = 0, u = 0; k < n; k++) { while (u < len && ph(u) < (k + 0.5) * Math.PI) u += 0.01; this.sound(o.sound, at + u, { el, db: o.db ?? -9 }); }
      return this;
    }
    /* tick((t, el) => draw, { at, to, step }) for canvas and particles. t is seconds since "at". Must give the same picture for the same t. */
    tick(f, o = {}) { this.ticks.push({ f, from: this.t0 + this.time(o.at ?? 0), to: o.to === undefined ? Infinity : this.t0 + this.time(o.to), step: o.step ?? this.step, last: null }); return this; }

    /* camera({ x: 1200, y: 500, zoom: 1.6 }, { at: "close", for: 1.4 })   x and y are the point the camera looks at. Always smooth. { for: 0 }: it stands there from the first picture. */
    camera(to, o = {}) { if (o.for === 0) o = { at: -0.05, ...o, for: 0.01 }; const cam = this.root.querySelector(".cam"), b = this.actor(cam).base; b["--cx"] ??= W / 2; b["--cy"] ??= H / 2; b["--cz"] ??= 1; b["--cr"] ??= 0; for (const [k, name] of [["x", "--cx"], ["y", "--cy"], ["zoom", "--cz"], ["rot", "--cr"]]) if (to[k] !== undefined) this.tween(cam, { [name]: to[k] }, { ease: "soft", for: 1.2, ...o, step: 0 }); this.moving = true; return this; }

    apply(t) {
      let sig = "";
      for (const a of this.actors.values()) sig += a.apply(t);
      for (const b of (this.boils ||= [...this.root.querySelectorAll(".boil")].filter((q) => !q.closest(".copy")))) {
        const k = Math.floor(t * b.dataset.fps + 1e-4) % b.children.length;
        if (b._k !== k) { [...b.children].forEach((c, i) => (c.style.visibility = i === k ? "" : "hidden")); b._k = k; }
        if (b.style.visibility !== "hidden") sig += "b" + k;
      }
      for (const k of this.ticks) if (t >= k.from - 1e-6) {
        const q = Math.min(k.to, t) - k.from, s = k.step ? Math.floor(q * k.step + 1e-4) / k.step : q;
        if (s !== k.last) { k.f(s, this.root); k.last = s; }
        sig += "~" + s.toFixed(4);
      } else if (k.last !== null) { k.f(-1, this.root); k.last = null; }
      if (this.moving) for (const l of this.planes) {
        const c = this.actors.get(this.root.querySelector(".cam")), g = (n) => +c.value(n, t);
        const d = +l.dataset.depth, z = 1 + (g("--cz") - 1) * d, x = (g("--cx") - W / 2) * d, y = (g("--cy") - H / 2) * d;
        l.style.transform = `translate(${W / 2}px,${H / 2}px) rotate(${(g("--cr") * d).toFixed(3)}deg) scale(${z.toFixed(5)}) translate(${(-W / 2 - x).toFixed(2)}px,${(-H / 2 - y).toFixed(2)}px)`;
      }
      return sig;
    }
  }
  const box = (el) => { const r = el.getBoundingClientRect(), s = Film.stage.getBoundingClientRect(), k = s.width / W || 1; return { x: (r.x - s.x) / k, y: (r.y - s.y) / k, w: r.width / k, h: r.height / k }; };
  Film.box = box;

  /* ---------- plain moves every world can use or replace ----------
     A move schedules tweens and says when the contact is: { contact, sound, end }. */
  const MOVES = (Film.moves = {
    fall: (s, el, t, o) => { const r = s.actor(el).base.rot, d = o.for ?? 0.42; s.tween(el, { y: [-(o.dist ?? 420), 0], rot: [r + (o.turn ?? 7), r] }, { at: t, for: d, ease: "fall" }); s.tween(el, { scaleY: [0.975, 1] }, { at: t + d, for: 0.22, ease: "out" }); return { contact: t + d }; },
    slide: (s, el, t, o) => { const d = o.for ?? 0.6, side = o.from || "left", k = side === "left" || side === "top" ? -1 : 1, ax = side === "left" || side === "right" ? "x" : "y"; s.tween(el, { [ax]: [k * (o.dist ?? 900), 0] }, { at: t, for: d, ease: "out" }); return { contact: t + 0.05 }; },
    rise: (s, el, t, o) => { const d = o.for ?? 0.55; s.tween(el, { y: [o.dist ?? 500, 0] }, { at: t, for: d, ease: "over" }); return { contact: t + d * 0.7 }; },
    grow: (s, el, t, o) => { s.tween(el, { scale: [0, 1] }, { at: t, for: o.for ?? 0.45, ease: "over" }); return { contact: t + 0.1 }; },
    swing: (s, el, t, o) => { const r = s.actor(el).base.rot; el.style.transformOrigin = o.origin || "50% 0"; s.tween(el, { rot: [r + (o.turn ?? 80), r] }, { at: t, for: o.for ?? 1.1, ease: "settle" }); return { contact: t + 0.2 }; },
    stamp: (s, el, t, o) => { const d = o.for ?? 0.16; s.tween(el, { scale: [o.scale ?? 1.9, 1], opacity: [0.0, 1] }, { at: t, for: d, ease: "in" }); return { contact: t + d }; },
    flip: (s, el, t, o) => { s.tween(el, { ry: [-90, 0] }, { at: t, for: o.for ?? 0.4, ease: "out" }); return { contact: t + 0.2 }; },
    draw: (s, el, t, o) => { const d = o.for ?? 0.8; const list = el.matches("path,line,circle,ellipse,polyline,polygon,rect") ? [el] : [...el.querySelectorAll("path,line,circle,ellipse,polyline,polygon,rect")]; list.forEach((p, i) => s.tween(p, { draw: [0, 1] }, { at: t + (i * d) / list.length, for: d / list.length + 0.05, ease: "soft", step: o.step ?? 0 })); return { contact: t }; },
    wipe: (s, el, t, o) => { if (el instanceof HTMLElement && (el.offsetWidth < 24 || el.offsetHeight < 24) && el.firstElementChild) Film.problems.push(`wipe uncovers the box of a piece, and #${el.id || el.className} is only ${el.offsetWidth} by ${el.offsetHeight}. Give the piece the real width and height of its drawing.`); const f = { left: "inset(-20% 100% -20% -5%)", right: "inset(-20% -5% -20% 100%)", top: "inset(-5% -20% 100% -20%)", bottom: "inset(100% -20% -5% -20%)" }[o.from || "left"]; s.tween(el, { clipPath: [f, o.from === "top" || o.from === "bottom" ? "inset(-5% -20% -5% -20%)" : "inset(-20% -5% -20% -5%)"] }, { at: t, for: o.for ?? 0.6, ease: "soft" }); return { contact: t }; },
    appear: (s, el, t) => ({ contact: t }),
    drop: (s, el, t, o) => { const d = o.for ?? 0.5; s.tween(el, { y: H, rot: s.actor(el).base.rot + (o.turn ?? 14) }, { at: t, for: d, ease: "in" }); return { contact: t, end: t + d }; },
    exit: (s, el, t, o) => { const d = o.for ?? 0.5, side = o.to || "left"; s.tween(el, { [side === "left" || side === "right" ? "x" : "y"]: side === "left" || side === "top" ? -W : W }, { at: t, for: d, ease: "in" }); return { contact: t, end: t + d }; },
    shrink: (s, el, t, o) => { const d = o.for ?? 0.3; s.tween(el, { scale: 0 }, { at: t, for: d, ease: "in" }); return { contact: t, end: t + d }; },
  });

  /* ---------- plain transitions. A world should bring its own; these are the fallback. ---------- */
  const TRANSITIONS = (Film.transitions = {
    cut: { time: 0, run() {} },
    push: { time: 0.9, run(x) { x.tween(x.prev, { x: [0, -W] }, { for: 0.9, step: 0 }); x.tween(x.next, { x: [W, 0] }, { for: 0.9, step: 0 }); } },
    iris: { time: 1, run(x) { x.tween(x.next, { clipPath: ["circle(0px at 960px 540px)", "circle(1120px at 960px 540px)"] }, { for: 1, step: 0 }); } },
    lift: { time: 0.9, run(x) { x.over(x.prev); x.tween(x.prev, { y: [0, -H * 1.15], rot: [0, -3] }, { for: 0.9, ease: "in", step: 0 }); } },
  });

  /* ---------- script lines ---------- */
  /* "[curious] Every order waited {clock}nine minutes." -> words, the cue "clock" on the word nine, and the mood for the voice */
  function parse(raw) {
    const by = (raw.match(/^\s*@([\w-]+)\s/) || [])[1] || ""; if (by) raw = raw.replace(/^\s*@[\w-]+\s+/, ""); /* "@mina [dry] Hello": who says it */
    const mood = (raw.match(/^\s*\[([^\]]+)\]/) || [])[1] || "";
    const words = [], marks = {};
    for (const bit of raw.replace(/\[[^\]]*\]/g, " ").replace(/\{([\w-]+)\}/g, " {$1} ").trim().split(/\s+/)) {
      const m = bit.match(/^\{([\w-]+)\}$/);
      if (m) marks[m[1]] = words.length;
      else if (words.length && /^[.,!?;:…]+$/.test(bit)) words[words.length - 1] += bit;
      else words.push(bit);
    }
    return { raw, by, mood, words, marks, text: words.join(" ") };
  }
  Film.parse = parse;
  /* a film that will never have a voice ("voice": { "tool": "none" }) is timed for reading: slower, with a moment to look at the picture */
  const mute = () => Film.info.voice?.tool === "none";
  const guess = (text) => mute() ? Math.max(1.4, 0.5 + text.length / (Film.info.voice.reading || 16)) : Math.max(0.9, (text.length + (text.match(/\d/g) || []).length * 3) / LETTERS);

  /* ---------- build ---------- */
  /* only: ids of the scenes to draw. The others keep their times and stay empty, so a tool that looks at one scene does not wait for all.
     step(k, n, name) is called before each scene is drawn. */
  Film.build = async function ({ only = null, step = null } = {}) {
    const w = Film.world || (Film.world = {}), stage = (Film.stage = document.getElementById("stage"));
    document.head.insertAdjacentHTML("beforeend", `<style>${w.css || ""}</style>`);
    const trans = { ...TRANSITIONS, ...(w.transitions || {}) };
    let total = 0;
    const seen = {}, drawn = only && new Set(only);
    const wait = Film.world.fonts || []; await Promise.all(wait.map((f) => document.fonts.load(f, "Ag 0123").catch(() => []))); /* letters painted on a canvas need the font now */
    for (const [i, def] of Film.scenes.entries()) {
      if (!def.id) throw new Error(`Scene ${i + 1} has no id`);
      if (seen[def.id]) throw new Error(`Two scenes are called "${def.id}"`);
      seen[def.id] = 1;
      const tr = trans[i ? def.enter || w.transition || "cut" : def.enter && trans[def.enter] && trans[def.enter].first ? def.enter : "cut"];
      if (!tr) throw new Error(`Scene "${def.id}": no transition called "${def.enter}". It can be: ${Object.keys(trans).join(", ")}`);
      const T = tr.time || 0, rec = (Film.voice.scenes || {})[def.id] || [];
      const marks = { start: 0, in: T };
      let at = T + (def.lead ?? 0.25);
      /* raw clips: { use, after: 2 } plays after line 2 and the talk waits for it, { use, at: "word" } plays while the talk goes on */
      const clips = (def.clips || []).map((c, k) => { const m = (Film.info.clips || {})[c.use], who = `Scene "${def.id}", clip ${k + 1}`; if (!m) throw new Error(`${who}: there is no clip called "${c.use}" in this film. It has: ${Object.keys(Film.info.clips || {}).join(", ") || "none"}. Cut one with memes.mjs cut`); if ((c.after === undefined) === (c.at === undefined)) throw new Error(`${who}: give it "after" (a line number, 0 is before the first) or "at" (a moment), one of them`); if (c.after !== undefined && !(Number.isInteger(c.after) && c.after >= 0 && c.after <= (def.say || []).length)) throw new Error(`${who}: after: ${JSON.stringify(c.after)}, but it must be a whole number from 0 to ${(def.say || []).length}, the lines of this scene`); const from = c.from || 0; if (!(from >= 0 && from < m.sec - 0.05)) throw new Error(`${who}: from: ${JSON.stringify(c.from)}, but "${c.use}" is ${m.sec} seconds long`); if (c.for !== undefined && !(c.for > 0)) throw new Error(`${who}: for: ${JSON.stringify(c.for)}, but it must be seconds above 0`); return { ...c, k, m, from, len: Math.min(c.for ?? 1e9, m.sec - from), over: c.after === undefined }; });
      const waitFor = (n) => { for (const c of clips) if (c.after === n) { c.start = at + (c.wait ?? (n ? 0.1 : 0)); marks[`clip${c.k + 1}`] = c.start; marks[`clip${c.k + 1}.end`] = c.start + c.len; at = c.start + c.len + (c.rest ?? 0.6); } };
      waitFor(0);
      const lines = (def.say || []).map((raw, k) => {
        const l = parse(raw), r = rec[k] && rec[k].text === l.text ? rec[k] : null;
        if (rec[k] && !r) Film.problems.push(`Scene "${def.id}", line ${k + 1}: the words changed after the recording. Record this take again.`);
        const len = r ? r.len : guess(l.text), n = l.words.length;
        const letters = l.words.map((x) => x.length + 1), sum = letters.reduce((a, b) => a + b, 0);
        let c = 0;
        l.times = r && r.words.length === n ? r.words : letters.map((q) => { const v = (c / sum) * len; c += q; return v; });
        Object.assign(l, { at, len, recorded: !!r, from: r ? r.from : null, loud: r ? r.loud : null });
        marks[`line${k + 1}`] = at; marks[`line${k + 1}.end`] = at + len;
        for (const m in l.marks) { if (!/^[a-zA-Z]/.test(m) || /-\d/.test(m)) throw new Error(`Scene "${def.id}": a cue cannot be called "${m}". It starts with a letter and has no minus before a digit, because "step-2" means 2 seconds before "step". Write step2.`); if (marks[m] !== undefined || m === "end" || /^clip\d+$/.test(m)) throw new Error(/^(start|in|end|(line|clip)\d+)$/.test(m) ? `Scene "${def.id}": a cue cannot be called "${m}". The engine uses start, in, end, line1, clip1 and so on.` : `Scene "${def.id}": the cue "${m}" is there twice`); marks[m] = at + (l.marks[m] >= n ? len : l.times[l.marks[m]]); }
        at += len + (r ? r.gap : mute() ? 0.45 : 0.32) + ((def.pause || {})[k + 1] || 0);
        waitFor(k + 1);
        return l;
      });
      for (const c of clips) if (c.over) { c.start = typeof c.at === "number" ? c.at : Film.moment(marks, c.at); if (c.start === null) throw new Error(`Scene "${def.id}", clip ${c.k + 1}: no moment called "${c.at}". It knows: ${Object.keys(marks).join(", ")}`); marks[`clip${c.k + 1}`] = c.start; marks[`clip${c.k + 1}.end`] = c.start + c.len; }
      const dur = Math.max(def.min || 0, Math.round((at + (def.tail ?? 0.7)) * 10) / 10, ...clips.map((c) => Math.ceil((c.start + c.len) * 10) / 10));
      marks.end = dur;
      const shot = document.createElement("div");
      shot.className = "shot"; shot.dataset.scene = def.id;
      stage.insertBefore(shot, stage.querySelector("#over"));
      const act = new Act(shot, total, def);
      for (const [wrong, right] of Object.entries({ lines: "say", script: "say", text: "say", voice: "say", words: "say", html: "draw", render: "draw", run: "play", animate: "play", transition: "enter", duration: "min", length: "min", sources: "facts", clip: "clips", memes: "clips" })) if (wrong in def && !(right in def)) Film.problems.push(`Scene "${def.id}": "${wrong}" is not a field of a scene. You probably mean "${right}".`);
      if (!(def.say || []).length && !def.min) Film.problems.push(`Scene "${def.id}" has no words, so it needs a length: min: 4.`);
      Object.assign(act, { index: i, lines, clips, dur, T, tr, marks, planes: [], drawn: !drawn || drawn.has(def.id) });
      Film.acts.push(act);
      total += dur;
      if (!act.drawn) { shot.innerHTML = '<div class="cam"></div>'; shot.style.display = "none"; continue; }
      if (step) await step(i, Film.scenes.length, def.name || def.id);
      const ground = def.ground === false ? "" : (def.ground || w.ground || (() => ""))(act) || "";
      const html = `${ground}${def.draw ? def.draw(act) : ""}`, lost = blockInSvg(html);
      if (lost) Film.problems.push(`Scene "${def.id}": a <${lost[0]}> stands inside an <svg>, so the browser throws away everything after it: ${lost[1]}. Put pieces, layers, signs and texts beside the svg, not in it.`);
      shot.innerHTML = Kit.files(`<div class="cam">${html}</div>`);
      for (const id of ["stage", "over", "cap"]) if (shot.querySelector("#" + id)) Film.problems.push(`Scene "${def.id}": the id "${id}" belongs to the film page. Give your drawing another name.`);
      const twice = {}; shot.querySelectorAll("[id]").forEach((e) => (twice[e.id] = (twice[e.id] || 0) + 1)); const dup = Object.keys(twice).filter((k) => twice[k] > 1 && !shot.querySelector(`#${CSS.escape(k)}`).closest("defs")); if (dup.length) Film.problems.push(`Scene "${def.id}": ${dup.slice(0, 5).map((d) => `#${d} is used ${twice[d]} times`).join(", ")}. Only the first one will move.`);
      /* everything that is not in a layer() of its own goes on the plane at depth 1, so the camera moves it too */
      let plane = null;
      for (const n of [...shot.firstChild.childNodes]) {
        if (n.dataset && n.dataset.depth !== undefined) { plane = null; continue; }
        if (!plane) { plane = document.createElement("div"); plane.className = "layer"; plane.dataset.depth = 1; n.before(plane); }
        plane.append(n);
      }
      act.planes = [...shot.firstChild.children];
      for (const el of shot.querySelectorAll("[data-rot],[data-scale],[data-x],[data-y],[data-skew-x]")) act.actor(el);
    }
    Film.total = total + (Film.info.tail ?? 1.2);
    const over = stage.querySelector("#over");
    over.innerHTML = Kit.files((w.over ? w.over() : "") || "");
    for (const [i, act] of Film.acts.entries()) if (act.drawn) { if (step) await step(i, 0, act.def.name || act.def.id); show(act, true); if (act.def.play) act.def.play(act); if (w.every) w.every(act); act.clips.forEach((c) => act.footage(c)); if (!i || Film.acts[i - 1].drawn) makeTransition(act, i); show(act, false); }
    Film.cap = stage.querySelector("#cap");
    const sizes = Film.info.captions === false || w.caption === false;
    Film.cap.hidden = sizes;
  };
  const show = (act, on) => { act.root.style.display = on ? "" : "none"; };

  /* A transition is an act of its own, on top of the old scene (prev) and the new one (next). */
  function makeTransition(act, i) {
    if (!act.T) return;
    const prev = Film.acts[i - 1];
    const layer = document.createElement("div");
    layer.className = "trans"; layer.style.display = "none";
    Film.stage.insertBefore(layer, Film.stage.querySelector("#over"));
    const x = new Act(layer, act.t0, { id: `transition into ${act.def.id}` });
    Object.assign(x, { step: act.tr.step ?? 0, prev: prev ? prev.root : null, next: act.root, top: layer, T: act.T, marks: { start: 0, end: act.T }, first: !prev, z: [] });
    x.over = (el) => { x.z.push(el); return x; };                 /* put this scene above the other one during the move */
    x.from = prev ? prev.def : null; x.to = act.def;              /* the two scenes as written in scenes.js, with any field of your own */
    x.copy = (k, of = "prev") => `.copy[data-of="${of}"][data-n="${k}"]`;
    if (act.tr.html) layer.innerHTML = act.tr.html(x);
    /* copies: { n, clip(k), of } or a list of them: frozen copies of the old scene ("prev") or of the new one ("next"), each cut to its own shape */
    x.want = [act.tr.copies || []].flat().filter((c) => c.of === "next" || prev);
    for (const { n, clip, of = "prev" } of x.want) for (let k = 0; k < n; k++) layer.insertAdjacentHTML("beforeend", `<div class="copy" data-of="${of}" data-n="${k}" style="clip-path:${clip ? clip(k, x) : "none"}"></div>`);
    const spec = act.tr.sound;
    act.tr.run(x);
    for (const c of [spec || []].flat()) typeof c === "string" ? x.sound(c, 0.05) : x.sound(c.id, c.at || 0, c);
    act.trans = x;
  }
  function freeze(x, prev, act) { /* fill the copies once: the last picture of the old scene, the first full picture of the new one */
    if (x.frozen || !x.want.length) return;
    if (prev) prev.apply(prev.t0 + prev.dur - 1e-3);
    if (x.want.some((w) => w.of === "next")) act.apply(act.t0 + act.T);
    if (Film.world.frame) for (const a of [prev, act]) if (a) Film.world.frame(a === act ? act.t0 + act.T : a.t0 + a.dur - 1e-3, a, null); /* worlds that paint late paint now */
    for (const c of x.top.querySelectorAll(".copy")) {
      const from = c.dataset.of === "next" ? act : prev, k = from.root.cloneNode(true); k.style.display = ""; k.style.transform = k.style.clipPath = k.style.visibility = k.style.opacity = ""; k.removeAttribute("data-scene");
      const a = from.root.querySelectorAll("canvas"), b = k.querySelectorAll("canvas"); a.forEach((q, j) => b[j].getContext("2d").drawImage(q, 0, 0));
      c.prepend(k);
    }
    x.frozen = true;
  }

  /* after a transition nothing of it may stay on the two scenes */
  function leaveTransition(x) {
    x.top.style.display = "none"; x.on = false;
    const roots = [x.prev, x.next].filter(Boolean);
    for (const el of roots) for (const k of ["transform", "clipPath", "visibility", "opacity", "filter", "zIndex"]) el.style[k] = "";
    for (const [el, q] of x.actors) { q.last = ""; if (x.top.contains(el)) continue; for (const k in q.tracks) if (!MOVE.includes(k)) k.startsWith("--") ? el.style.removeProperty(k) : k in el.style && (el.style[k] = ""); if (!roots.includes(el)) { el.style.transform = el.style.visibility = ""; for (const a of Film.acts) if (a.actors.has(el)) a.actors.get(el).last = ""; } }
    for (const k of x.ticks) k.last = null;
  }

  /* ---------- the one function that draws ---------- */
  let shown = [];
  Film.seek = function (t) {
    t = Math.max(0, Math.min(Film.total - 1e-4, t));
    let i = Film.acts.findIndex((a) => t < a.t0 + a.dur); if (i < 0) i = Film.acts.length - 1;
    const act = Film.acts[i], x = act.trans && t < act.t0 + act.T ? act.trans : null, prev = x && i ? Film.acts[i - 1] : null;
    const now = [act, prev].filter(Boolean);
    for (const a of shown) if (!now.includes(a)) show(a, false);
    for (const a of now) if (!shown.includes(a)) show(a, true);
    shown = now;
    if (x) freeze(x, prev, act);
    for (const a of Film.acts) if (a.trans && a.trans !== x && a.trans.on) leaveTransition(a.trans);
    let sig = act.def.id;
    if (prev) sig += prev.apply(Math.min(t, prev.t0 + prev.dur + x.T));
    sig += act.apply(t);
    if (x) {
      if (!x.on) { x.top.style.display = ""; x.on = true; act.root.style.zIndex = 1; for (const el of x.z) el.style.zIndex = 2; x.top.style.zIndex = 3; for (const w of x.want) (w.of === "next" ? act : prev).root.style.opacity = 0; /* not visibility: patterns and clips inside would vanish from the copies too */ }
      for (const [el, q] of x.actors) if (!x.top.contains(el) && el !== x.prev && el !== x.next) q.last = "";
      sig += "X" + x.apply(t);
    }
    sig += caption(act, t);
    if (Film.world.frame) sig += Film.world.frame(t, act, x ? { p: (t - act.t0) / act.T, from: x.from, to: x.to, prev: x.prev, next: x.next } : null) || "";
    Film.t = t;
    return (Film.sig = sig);
  };

  /* ---------- captions: short pieces of the sentence, timed by the words ---------- */
  /* where to break a sentence: best after a full stop, then after a comma, then before a small joining word. Never one word alone. */
  const JOIN = /^(and|but|so|or|because|that|which|who|when|while|until|if|with|to|for|from|in|on|at|by|as|of|than|then)$/i;
  function pieces(l) {
    if (l.pieces) return l.pieces;
    const max = Film.world.captionLetters || 62, W = l.words, n = W.length, best = Array(n + 1).fill(null); best[0] = { c: 0, k: 0 };
    const len = (a, z) => W.slice(a, z).join(" ").length;
    for (let z = 1; z <= n; z++) for (let a = z - 1; a >= 0; a--) {
      const L = len(a, z); if (L > max && z - a > 1) break; if (!best[a]) continue;
      const end = W[z - 1], stop = z === n || /[.!?]["')]*$/.test(end) ? 0 : /[,;:]$/.test(end) ? 3 : JOIN.test(W[z]) && !JOIN.test(end) ? 7 : JOIN.test(end) || /^(the|a|an|its|their|our|his|her|my|your)$/i.test(end) ? 20 : 12;
      const c = best[a].c + 6 + stop + (z - a < 3 && !(/[.!?]$/.test(end) && (a === 0 || /[.!?]$/.test(W[a - 1]))) ? 12 : 0) + 5 * (1 - L / max) ** 2;
      if (!best[z] || c < best[z].c) best[z] = { c, k: a };
    }
    const out = []; for (let z = n; z > 0; z = best[z].k) out.unshift(Array.from({ length: z - best[z].k }, (_, q) => best[z].k + q));
    return (l.pieces = out.map((ix) => ({ at: l.times[ix[0]], words: ix })));
  }
  function blockInSvg(html) { let svg = 0, out = 0; for (const m of html.matchAll(/<(\/?)(svg|foreignObject|div|p|img|span|section|h[1-6]|ul|table)\b[^>]*?(\/?)>/gi)) { const t = m[2].toLowerCase(), d = m[1] ? -1 : m[3] ? 0 : 1; if (t === "svg") { svg += d; continue; } if (t === "foreignobject") { out += d; continue; } if (svg > 0 && out <= 0 && !m[1]) return [t, html.slice(m.index, m.index + 90).replace(/\s+/g, " ")]; } return null; }
  Film.pieces = pieces;
  /* what is said in a clip, in short pieces like a spoken line: { at, text } from the start of the clip */
  function clipLine(c) {
    if (c.said !== undefined) return c.said; const text = String(c.words ?? c.m.words ?? "").trim(); if (!text) return (c.said = null);
    const words = text.split(/\s+/), sum = words.reduce((a, w) => a + w.length + 1, 0); let n = 0; const l = { text, words, len: c.len, times: words.map((w) => { const v = (n / sum) * c.len; n += w.length + 1; return v; }) };
    return (c.said = Object.assign(l, { bits: pieces(l).map((p) => ({ at: p.at, text: p.words.map((k) => words[k]).join(" ") })) }));
  }
  let capKey = "";
  function caption(act, t) {
    if (!Film.cap || Film.cap.hidden) return "";
    const u = t - act.t0, clip = act.clips.find((c) => u >= c.start && u < c.start + c.len && (c.full || !c.over));
    const said = clip && act.def.captions !== false && clipLine(clip); if (said) { const bit = said.bits.findLast((b) => u - clip.start >= b.at) || said.bits[0], k = `clip${act.def.id}${clip.k}/${bit.at}`; if (k !== capKey) { const text = bit.text.split(/\s+/).map((q) => `<span class="said">${q}</span>`).join(" "); Film.cap.style.visibility = ""; Film.cap.innerHTML = Film.world.caption ? Film.world.caption(text, act, said) : `<p>${text}</p>`; capKey = k; } return k; }
    let l = null; for (const q of act.lines) if (u >= q.at - 0.06) l = q;
    if (l && u > l.at + l.len + (act.def.hold?.[act.lines.indexOf(l) + 1] ?? 1.1)) l = null; /* in a long silence the words go, only the picture stays */
    if (l && act.clips.some((c) => !c.over && c.start > l.at && u >= c.start)) l = null; /* the line before a clip is over, it does not come back after it */
    if (!l || clip || act.def.captions === false) { if (capKey !== "") { Film.cap.innerHTML = ""; Film.cap.style.visibility = "hidden"; capKey = ""; } return ""; }
    let p = null; for (const q of pieces(l)) if (u >= l.at + q.at - 0.06) p = q;
    p = p || pieces(l)[0];
    const n = p.words.filter((k) => u >= l.at + l.times[k] - 0.02).length;
    const key = `${act.def.id}/${l.at}/${p.at}`, words = Film.world.captionWords && !mute();
    if (key !== capKey) {
      Film.cap.style.visibility = "";
      const text = p.words.map((k) => `<span>${l.words[k]}</span>`).join(" ");
      Film.cap.innerHTML = Film.world.caption ? Film.world.caption(text, act, l) : `<p>${text}</p>`; if (!Film.capSeen) { Film.capSeen = 1; if (!Film.cap.querySelector("p span, div span")) Film.problems.push("The caption lost its words. Return a <div>, not a <p> with blocks in it: a <div> closes the <p> before it."); const c = [...Film.cap.querySelectorAll("span")].find((q) => !q.querySelector("span")), d = c && getComputedStyle(c.parentElement).display; if (/flex|grid/.test(d || "")) Film.problems.push(`The words of the caption stand directly in a ${d} box, so the spaces between them are gone. Put them in one element of their own: <p>${"${words}"}</p>.`); }
      capKey = key;
    }
    if (mute() && Film.world.captionWords) Film.cap.querySelectorAll("span").forEach((e) => e.classList.add("said"));
    if (words) Film.cap.querySelectorAll("span").forEach((e, k) => e.classList.toggle("said", k < n));
    return `C${key}${words ? n : ""}`;
  }

  /* ---------- the voice: how loud it is at second t, 0 to 1 ---------- */
  Film.loud = function (t) {
    const act = Film.acts.find((a) => t < a.t0 + a.dur); if (!act) return 0;
    const u = t - act.t0, l = act.lines.find((q) => u >= q.at && u < q.at + q.len);
    if (!l) return 0;
    if (l.loud) return (l.loud[Math.floor((u - l.at) * 20)] || 0) / 9;
    return 0.35 + 0.35 * Math.abs(Math.sin((u - l.at) * 9.5));
  };

  /* ---------- what the tools ask for ---------- */
  Film.timeline = () => Film.acts.map((a) => ({ id: a.def.id, name: a.def.name || a.def.id, chapter: a.def.chapter || null, start: +a.t0.toFixed(3), length: +a.dur.toFixed(3), into: a.T, transition: a.T ? a.def.enter || Film.world.transition : "cut", moves: a.names, marks: a.marks, facts: a.def.facts || [], air: a.def.air ?? Film.info.air ?? Film.world.air ?? null, look: a.def.look || null, clips: a.clips.map((c) => ({ use: c.use, at: +(a.t0 + c.start).toFixed(3), len: +c.len.toFixed(3), full: !!c.full, over: c.over, music: !!c.music, sound: !!c.m.sound && !c.mute, words: c.words ?? c.m.words ?? "", pieces: a.def.captions === false || !(c.full || !c.over) || !clipLine(c) ? [] : clipLine(c).bits.map((b) => ({ at: +(a.t0 + c.start + b.at).toFixed(3), text: b.text })) })), lines: a.lines.map((l) => ({ text: l.text, by: l.by, raw: l.raw, mood: l.mood, at: +(a.t0 + l.at).toFixed(3), len: +l.len.toFixed(3), from: l.from, recorded: l.recorded, pieces: pieces(l).map((p) => ({ at: +(a.t0 + l.at + p.at).toFixed(3), text: p.words.map((k) => l.words[k]).join(" ") })) })) }));
  Film.cueSheet = (ids) => Film.acts.filter((a) => !ids || ids.includes(a.def.id)).flatMap((a) => [...a.cues, ...(a.trans ? a.trans.cues : [])]).sort((p, q) => p.at - q.at);
  Film.ready = async function () {
    const fonts = Film.world.fonts || [];
    const got = await Promise.all(fonts.map((f) => document.fonts.load(f, "Ag 0123")));
    fonts.forEach((f, i) => { if (!got[i].length) Film.problems.push(`The font "${f}" did not load`); });
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll("img[data-cut]")].map(Kit.cut));
    await Promise.all([...document.images].map((im) => { im.loading = "eager"; return im.decode().catch(() => Film.problems.push(`The picture ${im.getAttribute("src")?.slice(0, 80)} did not load`)); }));
    /* the pictures of the raw clips that the drawn scenes use */
    for (const a of Film.acts) if (a.drawn) for (const c of a.clips) { const list = (Film.footage[c.use] ||= []), z = Math.min(c.m.n, Math.ceil((c.from + c.len) * c.m.fps) + 1); await Promise.all(Array.from({ length: z }, (_, i) => { if (i < Math.floor(c.from * c.m.fps) || list[i]) return; const im = (list[i] = new Image()), f = `clips/${c.use}/${String(i + 1).padStart(4, "0")}.webp`; im.src = (window.FILM_FILES || {})[f] || f; return im.decode().catch(() => Film.problems.push(`${f} did not load. Cut the clip again: memes.mjs cut`)); })); }
    if (Film.world.ready) await Film.world.ready();
    Film.settled = true; return Film.problems;
  };
})();
