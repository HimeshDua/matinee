# The engine: how a film is written

Contents: [Files](#files) · [The one rule](#the-one-rule) · [A scene](#a-scene) · [Lines and cues](#lines-and-cues) · [Drawing](#drawing) · [Moving](#moving) · [Moves](#moves) · [Camera](#camera-and-depth) · [Sounds](#sounds) · [Transitions](#transitions) · [A world](#a-world) · [Cast](#cast-bodies-faces-hands-and-props) · [A mascot from the user](#a-mascot-from-the-user) · [A mascot you invent](#a-mascot-you-invent) · [Tools](#tools) · [Speed](#speed)

The engine is plain JavaScript that runs in a browser page. There is nothing to install and nothing to import. `Kit`, `piece`, `layer`, `svg`, `text`, `cutout`, `rng`, `range` and `Cast` are global.

## Files

```
my-film/
  film.json      title, voice settings, music chapters
  story.md       facts with sources, the idea, the beats
  world.js       the look: materials, moves, transitions, captions
  scenes.js      the scenes, in order
  images/        pictures from the user. Name them "images/fox.png" in the code; they get packed into the page
  voice/ music/ sounds/     see voice.md, music.md, sound.md
  fonts/         fetched by the first build. Keep it: after that the film needs no internet
  index.html     made by build.mjs. Open it in a browser to watch, scrub and jump between scenes
  out/           pictures to look at, the sound, the MP4
```

Start with `node <skill>/scripts/new.mjs my-film --world paper --title "..."`. `--world blank` gives an empty world to fill.

Fields of `film.json`: `title`, `world`, `mood`, `voice`, `music`, `air` (for every scene without its own), `captions: false` (none in the picture, `out/captions.srt` is still written), `tail` (seconds after the last word, 1.2), `fps` (60), `lufs` (loudness, -15), `pace` (`"comedy"`: few words and a silence after each joke, see humour.md. `"lively"`: a loud film. Left out: a calm one. `check.mjs` measures each differently).

## The one rule

Every picture is a pure function of time. The preview, the tools and the renderer all ask "how does second 41.3 look?" and must get the same answer, in any order, on any computer. So: no CSS transitions or animations, no `setTimeout`, no `Date`, no `Math.random` (use `rng(7)()`), nothing that remembers the last frame. All motion goes through the functions below.

The stage is 1920 x 1080. All sizes are in its pixels.

## A scene

```js
scene({
  id: "queue",                       // short and unique
  name: "Nine minutes",              // shown in the preview
  enter: "tear",                     // how this scene arrives. Left out: the world's usual one
  say: [
    "[curious] Every order waited {clock}nine minutes.",
    "Mina {finds}found out why.",
  ],
  facts: ["nine minutes (support report, 12 March)", "Mina found it (pull request 41)"],
  draw: (s) => shelf() + piece(760, 300, 300, 300, { id: "clock" }, clockArt()) + mina(1300, 420),
  play(s) {
    s.enter("#clock", { move: "fall", at: "clock" });
    s.tween("#hand", { rot: 360 * 9 }, { at: "clock+0.4", for: 1.8, ease: "inOut" });
    s.enter("#mina", { move: "slide", from: "right", at: "finds-0.4" });
  },
});
```

Other fields: `lead` (seconds before the first word, 0.25), `tail` (seconds after the last word, 0.7), `min` (shortest length), `pause: { 1: 0.8 }` (extra silence after line 1), `ground: false` or a function (instead of the world's ground), `captions: false`, `air: "air-rain"` (the background sound of the place, see sound.md), `look: "clock+1"` (the moment `look.mjs` shows). Any other field is yours: a world may read `s.def.light`, a transition `x.to.light`.

`clips: [{ use: "wall", after: 2, full: true }]` plays a raw video clip in the scene: after line 2 (the voice waits), or `at: "word"` (the voice goes on). First cut it for the film with `memes.mjs cut`. All fields: `x`, `y`, `w`, `rot` (an overlay, by default top right), `full`, `fill`, `from`, `for`, `top`, `bottom` (words on it), `words` (the caption while it plays), `rest` (silence after it, 0.6), `wait`, `mute`, `db`, `music: true` (the music goes on), `frame: false`, `pop: false`. Each clip makes the moments `clip1` and `clip1.end`, so the scene can react to it. A world gives the frame its own look with `clip: { border, color, ink, radius, shadow, font }`. More in humour.md.

A scene without `say` needs `min`. Use it for a beat where only pictures and sounds tell the story.

## Lines and cues

- `[curious]` at the start of a line is how to say it. It goes to the voice tool, never on screen.
- `@mina [dry] Hello.` is said by somebody else. Without a name it is the narrator. In film.json `"voice": { "cast": { "mina": "<voice>" } }` says who is who, and `voice.mjs script` gives every speaker takes of their own. The caption function of a world gets the line with `line.by`.
- `{clock}` marks the word that follows. The cue is the moment that word is spoken. Before the voice exists it is a good guess, after `voice.mjs cut` it is exact. Pictures then follow the voice on their own, also when a line is recorded again.
- A moment can be: a cue `"clock"`, a cue with an offset `"clock+0.3"`, a line `"line2"`, its end `"line2.end"`, `"in"` (the transition is over), `"start"`, `"end"`, or plain seconds from the start of the scene. Offsets add up: `"clock-0.9+0.3"`.
- `s.time("clock")` gives a moment as a number, also inside `draw`: for placing people so that they arrive on a word. `s.dur` is the length of the scene.
- A cue starts with a letter and has no minus before a digit: `step-2` means 2 seconds before `step`. It cannot be called `start`, `in`, `end` or `line1`.

Show a thing on its word or a touch before it. Never give the answer seconds before the voice does.

## Drawing

`draw` gives a string of HTML and SVG.

| Call | Gives |
|---|---|
| `piece(x, y, w, h, { id, rot, scale, z, cls, origin, style }, html)` | one thing on the stage. `rot` and `scale` here are its resting pose, so moves can start from them |
| `layer(depth, html, { id, style })` | a plane in space for the camera. Everything outside a layer sits at depth 1 |
| `svg(w, h, inner, { id, box, style })` | an SVG drawing. It may paint outside its box |
| `text(x, y, w, "words", { size, align, color, rot, cls, id })` | words. 44 px is the smallest that reads on a phone |
| `cutout("images/x.png", w, {...})` | a character of the user, see below |
| `Kit.boil(3, (seed) => svg(...), { fps: 6 })` | the same drawing by a slightly different hand, three times in turn, so the line lives |
| `Kit.outline(w, h, { torn: "tb", rough: 7, amp: 1.6, seed })` | path of a hand-cut rectangle, ragged on the named sides (t r b l) |
| `Kit.blob(rx, ry, { bumps, amp, seed, x, y })` | path of a hand-made round shape |
| `Kit.smooth(points, closed)`, `Kit.line(points, { amp, seed })`, `Kit.stroke(points, { width, thin, seed, root })` | a soft curve, a hand-drawn line, a brush stroke that swells. `root: true` is a tail: thick at the start, thin at its tip |
| `Kit.texture("paper", {...})` | a CSS `url(...)` made once: `grain`, `paper`, `wood`, `felt`, `cloth`, `dots`, `worn`, `chalk`, `metal`, `stain` |
| `Kit.pattern(id, "felt", {...}, size)` | the same as an SVG pattern for `fill="url(#id)"` |
| `Kit.canvas(w, h)`, `Kit.bake(key, w, h, (x) => {...}, { res, type })` | a canvas to paint on, and a painting kept as a picture address for `<img src>`. The best road for art by hand: clip to a shape, then hundreds of small strokes (gouge cuts, wool, brush, scratches). Painted once, so it costs nothing later |
| `rng(seed)`, `Kit.pick(list, r)`, `Kit.noise(x, seed)` | seeded chance, smooth noise |
| `range(n, i => "...")` | n pieces of drawing joined into one string (not a list) |

**Names.** An `id` is used once in a scene. `stage`, `over` and `cap` belong to the page. The build tells you when a name is taken.

**An `<svg>` holds only SVG.** `piece`, `layer`, `text`, `cutout` and `svg()` itself give HTML blocks, and so do some helpers of the worlds (signs, balloons, boards). Put them beside the drawing, never inside it: the browser drops everything after them. The build reports it as a PROBLEM.

**Order.** Things in one layer lie on each other in the order you write them.

Set `transform` on a `<g>` around a thing, not on the thing that moves: a move replaces it. For an SVG part that turns, name its hinge: `data-origin="50% 100%"` (its own box) or `style="transform-box:view-box;transform-origin:320px 90px"` (points of the drawing). `data-rot="20"` on an SVG group is its resting angle.

Make a new `rng(seed)` inside every function that draws. One that lives outside gives other numbers when scenes are drawn in another order.

## Moving

Every call takes a CSS selector inside the scene. All calls can be chained.

```js
s.tween("#lid", { rot: -40, y: [0, -30] }, { at: "open", for: 0.6, ease: "out" });   // a pair is [from, to]
s.tween(".leaf", { y: (i) => 60 * i }, { at: "wind", stagger: 0.08 });
s.set("#lamp", { opacity: 0.2 }, { at: "dark" });
s.show("#after", "fixed");  s.hide("#before", "fixed");
s.only([["#calm", 0], ["#shout", "wait"], ["#calm", "wait+1"]]);     // one drawing at a time, back and forth
s.sway("#lamp", { rot: 2, y: 3, period: 5 });                       // breathing. Give living things one
s.talk("#fox-head", { y: -8, rot: 2 });                             // moves with the loudness of the voice
s.tick((t) => drawSmoke(t), { at: "fire", to: "end", step: 0 });    // your own drawing for canvas or attributes
```

`tick` gets the seconds since `at`, and -1 when the film stands before it. After `to` the last drawing stays: hide the thing yourself if it should go.

A pair shows its first value from the start of the scene on, before the tween begins. If the thing must stand still until then, give only the end value. A second plain argument (`s.enter("#a", 0.3)`) stops with an error: it is always one object, `{ at: 0.3 }`.

Keys: `x y rot rx ry scale scaleX scaleY skewX skewY opacity blur bright draw` (draw 0 to 1 pulls a line out of the pen) and any CSS property or `--variable`. Numbers, colors and strings with the same count of numbers can be tweened.

Eases: `linear in out inOut soft fall over settle bounce`, or a function. `fall` is gravity, `over` goes a little too far, `settle` swings and comes to rest. An ease of your own may go below 0, for the pull back before a throw: `ease: (p) => p * p * (2.7 * p - 1.7)`.
- `s.talk` moves things even when you name nothing: `y: -8` and `scaleY: 0.025`. Set them to 0 if only the head should nod.
- `s.sway` and `s.talk` work on `x y rot rx ry scale scaleX scaleY skewX skewY`. For opacity, blur, brightness, `draw` or a `--variable` use a tween or `s.tick`. A `--variable` needs a start value in the style.
- An arm that turns takes along what hangs from the hand. Turn the held thing back by the same angle in the same call time.
- One `tick` for one attribute. Two that write the same one fight when the film is scrubbed.

**Steps.** `step: 12` in the world makes things move 12 times a second, like hand-made animation. `step: 0` on one call makes that call smooth. Camera moves and transitions are always smooth: a stepping camera looks like a broken video.

## Moves

`s.enter(sel, { move, at, stagger, for, from, sound, db })` hides the thing until its moment, brings it in, and puts the sound on the moment of contact. `s.leave(...)` is the way out.

Built in, in: `fall slide rise grow swing stamp flip draw wipe appear`. Out: `drop exit shrink appear`. A world adds its own and may replace these. Use the ones that fit the weight: a sheet falls, a crate thuds, a lamp swings, an idea is drawn.

They also take `dist` (px), `turn` (degrees), `scale` and `origin`, `exit` takes `to`, and `from` is `left`, `right`, `top` or `bottom`.

`sound: false` mutes one. `sound: "knock"` picks another. Things that arrive together get quieter on their own.

## Camera and depth

```js
draw: () => layer(0.15, sky()) + layer(0.5, hills()) + house() + layer(1.5, branchInFront()),
play(s) { s.camera({ x: 1300, y: 520, zoom: 1.5 }, { at: "window", for: 1.6 }); }
```

`x` and `y` are the point of the stage the camera looks at. 960, 540, zoom 1 is the full picture. `rot` tilts it. `s.camera({...}, { for: 0 })` is where it stands from the first picture on. Layers move by their depth: 0 stays, 1 is where the story happens, more than 1 is close to the lens. Draw grounds 200 px wider than the stage on every side, 500 when the camera zooms in near an edge, or the edge shows. Only layers that stand directly in `draw` or `ground` follow the camera on their own: a layer inside a piece moves with the piece. A narrator who must stay put goes in `layer(0, ...)`.

The caption lies above everything, outside the camera and the light, at the bottom (from about y 900). Keep faces, hands and words out of that strip, also after a zoom.

## Sounds

Moves bring their own sound through the world's `sounds` table. For anything else: `s.sound("knock1", "door", { db: -3, pan: 0.2 })`. A list picks the next take each time: `s.sound(["tap1", "tap2", "tap3"], ...)`. See sound.md.

## Transitions

A world has several, and a scene picks one by meaning: `enter: "tear"`. The engine itself knows `cut`, `push`, `iris` and `lift`. One is an object:

```js
transitions: {
  tear: {
    time: 1.2,                                             // seconds. The new scene's clock starts with the transition, its voice after it
    sound: { id: "rip1", at: 0.2, db: 0 },                 // or a name, or a list
    copies: { n: 2, clip: (i, x) => i ? RIGHT : LEFT },    // frozen copies of the old scene, each cut to a CSS clip-path
    html: (x) => `<svg ...>the torn edge</svg>`,           // extra things on top, optional
    run(x) {                                               // x has tween, enter, sound and so on, with x.prev, x.next, x.copy(i)
      x.tween(x.copy(0), { x: -1100, rot: -8 }, { for: 1.2, ease: "in" });
      x.tween(x.copy(1), { x: 1100, rot: 7 }, { for: 1.2, ease: "in" });
    },
  },
}
```

Without `copies`, `x.prev` is the old scene and `x.next` the new one, and `x.over(x.prev)` puts the old one on top. With `copies` the old scene is hidden and its copies are shown. `of: "next"` copies the new scene instead (strips, a page that pops up), and a list `[{ n: 1 }, { n: 5, of: "next" }]` gives both: `x.copy(3, "next")`.

- The new scene lies on top from the first moment. If the old one should be seen first, move `x.next` in, or `x.show(x.next, 0.5)`.
- `x.from` and `x.to` are the two scenes as you wrote them, so a scene can hand something over: `aim: [900, 400]`.
- The very first scene uses a transition only if that says `first: true`. Then `x.prev` is null.
- What you tween on `x.prev`, `x.next` or something inside them is taken off again afterwards.
- Do not call one `cut`: that name is the plain cut.
- A `clip` on a copy moves with the copy. Scaling `x.next` below 1 shows its edge.
- Give `.shot` `isolation: isolate` when things in it have a z-index or blend, or the old scene shines through the new one.

## A world

`world.js` holds one call. Helper functions for the material (a sheet, a stamp, a door) stand above it as plain functions, so scenes can use them.

```js
world({
  name: "Night post office",
  googleFonts: ["Fraunces:opsz,wght@9..144,400;9..144,700"],   // fetched once and kept in fonts/
  fonts: ["700 80px Fraunces"],                                // loaded before the first frame
  step: 12,
  css: `#stage { background: #1d2430; color: #f0e2c4; font-family: Fraunces } ...`,
  ground: (s) => layer(0.3, wall()) + layer(1, table()),       // behind every scene. s.index and s.def are there to vary it
  over: () => `<div class="fill" style="background-image:${Kit.texture("grain")}"></div>`,   // on top of everything
  caption: (words, s, line) => `<div class="ticket"><p>${words}</p></div>`, captionLetters: 62, captionWords: true,   // words get the class "said" when spoken
  enter: "fall", leave: "drop", transition: "sort", air: "air-room",   // the usual ones
  moves: { post: (s, el, t, o) => { s.tween(el, {...}, { at: t, for: 0.4 }); return { contact: t + 0.4, sound: "post1" }; } },
  transitions: { ... },
  sounds: { fall: ["land1", "land2"], post: "post1" },         // move name to sound names (sound.mjs list)
  every: (s) => {},                                            // after each scene's play: things all scenes share. s.root is the scene's element
  frame: (t, s, turn) => "",                                   // after every picture. turn is null or { p, from, to } during a transition. Return what changed as text
  ready: async () => {},                                       // once, after fonts and pictures are loaded: paint canvases here
});
```

- `googleFonts` are fetched from Google once. No internet, no wish to download, or the user's own typeface: write `fonts/own.css` in the film folder with an `@font-face` for each file. It is packed into the page. Embed the font (`src: url(data:font/woff2;base64,...)`), or the film looks different on the next computer.
- Read the mood like this: `const M = MOODS[Film.info.mood] || MOODS.day`, and take every color from `M`.
- `transform` in the style of a thing that also moves gets lost. Use `rot` and `scale` of `piece`, or put it on an element around it. The build tells you.
- `mix-blend-mode` only mixes with things in the same `layer` or `piece`. In a layer of its own it covers the scene like a painted board. For light over a whole scene use a picture with transparency (`Kit.bake` with a gradient), or blend in `over`.
- `over` lies above scenes and transitions, below the caption, and stays. `caption` is drawn again for every piece of a sentence: a plate that should stay belongs in `over`, a picture on it in the CSS background. Return a `<div>`, never a `<p>` with blocks in it. Keep the words in one element of their own: directly in a flex box they lose their spaces. Every word comes in a `<span>` of its own, so do not style `span` in your CSS: give your own parts a class.
- Put only the readable words on canvases if you must: words in HTML or SVG stay sharp when the camera comes close.

A leaving move returns `{ end }`, the moment the thing is gone. `Film.info.captions` (in film.json) switches captions for the whole film.

## Cast: bodies, faces, hands and props

`Cast` gives outlines and no material. Do not draw a body, a hand or a boat from nothing: take the outline and paint it the way your world is made. Every call returns parts in painting order. `Cast.paint(parts, style)` asks `style(part)` for attributes, or for your own SVG string, and joins them. Choose by `part.role`: skin, hair, top, top-dark, legs, shoes, light, dark, metal, accent. A part is a `fill` or a `line`. Stroke `part.edge || part.d`, so a thumb gets no seam. `part.pts` holds the points for worlds that shake or cut a line.

Feet or the resting point are at 0,0. Figures look right; `flip: true` turns them.

| Call | What you get |
|---|---|
| `Cast.person({ pose, wear, hair, build, turn, look, mood, hold, reach })` | A figure 600 high. Names are in `Cast.poses`, `Cast.names` and `Cast.moods` (calm, glad, worried, angry, tired, surprised, asleep). `hold` takes the name of a prop. `turn` and `look`: front, side, back or degrees. `reach: { F: [x, y] }` puts the near hand on a point |
| `Cast.face({ mood, view, hair, beard, glasses, age, blink, talk, gaze })` | A head 400 high. `blink` and `talk` run from 0 to 1 |
| `Cast.hand(name)` | open, wave, fist, point, press, pinch, write, hold. `paint(..., { inside: phoneSvg })` puts a thing between fingers and thumb |
| `Cast.animal(name, { pose })` | dog, cat, bird, fish, mouse, two poses each |
| `Cast.prop(name, { size })` | 22 props. Loose pieces are groups: `.handle`, `.leaf`, `.hour`, `.minute`, `.sail`, `.handset` (phone), `.flap` (letter), `.shade` (lamp), `.clapper` (bell), `.pennant` (boat), `.wheelB .wheelF` (cart), `.crown` (tree), `.canopy` (umbrella) |

Move in one of two ways:

- **Draw again** (best for bodies): mix poses in `s.tick`. `Cast.mix(a, b, 0.4)`, `Cast.walk(p)` and `Cast.run(p)` give poses.
- **Turn a joint**: `split: true`, then `s.tween("#ann .foreB", { rot: 24 })`. F is the near limb, B the far one.

```js
// above the scenes. In draw(): svg(1920, 1080, `<g id="ann"></g>`)
const COLORS = { skin: "#c98d6b", hair: "#3a241c", top: "#41689c", "top-dark": "#335482", legs: "#333a45", shoes: "#1b1b1f", light: "#fff", dark: "#222", metal: "#9aa0a6", accent: "#d8483a" };
const ink = (p) => p.kind === "line" ? `stroke="#222" stroke-width="3"` : `fill="${COLORS[p.role]}" stroke="#222" stroke-width="5"`;
// in play(s): 600 px to the right in 3 s, feet do not slide
s.tick((t) => {
  const x = 200 * Math.max(0, Math.min(t, 3));
  s.$("#ann").innerHTML = `<g transform="translate(${200 + x} 900)">` + Cast.paint(Cast.person({ pose: Cast.walk(x / Cast.stride.walk), wear: "coat", turn: "side" }), ink) + "</g>";
});
```

Look at the result as a black shape first. If the pose does not read, change the pose, then the paint. Flat fill with an even outline is the plain default and looks like clip art: give it your grain, your cut, your line.

You never need to open `engine/cast.js`: it is a long list of points.

## A mascot from the user

`cutout("images/fox-wave.png", 420, { border: 14, color: "#fffdf6" })` brings a transparent PNG into the material of the world:

| Option | Does |
|---|---|
| `border`, `color` | the rim that scissors, a sticker or a woodcut leaves |
| `flat: "#111"` | a silhouette, for shadow worlds |
| `inks: ["#1b2a4a", "#ffe9c7"]` | printed in a dark and a light ink |
| `dots: 9` | with `inks`: printed as dots of this size |

**Or redraw it in the material.** A cut-out always looks a little like a sticker. That is right for paper, a pinboard or a comic. In felt, chalk, print or a woodcut, a mascot built from the world's own helpers belongs far more. Look at the picture closely, note its box and the points of its outline, and draw the parts as paths. Keep the five or six marks people know it by (glasses, brows, the pattern of a shell), its proportions and its main colors. Put your drawing beside the original and compare before you go on. Tell the user it is redrawn, and show it: it is their character.

Give it a soft contact shadow, `s.sway` for breath, and `s.talk` so it moves with the voice. Put several poses at the same place and switch with `s.show` and `s.hide` on a word. Keep its real colors when people must know it at once.

### A character that lives

Draw it in parts, each in its own `<g>` with a class, and say where it turns with `data-origin="50% 90%"`. Then:

```js
s.blink("#fox .eye");                                   // at uneven times. { lid: true }: the element is a lid that comes down
s.mouth("#fox .mouth");                                 // a mouth drawn open. It is a line until the voice speaks
s.look("#fox", { x: -1, y: 0.3 }, { at: "noise" });     // turns the face. x: 0 looks at us again
s.walk("#fox", { x: 700 }, { at: "go", for: 2, legs: "#fox .leg", stride: 130, sound: ["step1", "step2"] });
s.tween("#fox .head", { rot: -8 }, { at: "sad" });      // everything else is a tween: head, brows, arms, tail
```

`look` moves every part with `data-look="14"`: so many pixels at `x: 1` (`"14,8"` gives up and down its own). The nose gets most, eyes less, ears a little the other way (`-6`). Parts inside parts add up. That small difference is what makes a flat head turn.

More: `blink` takes `every` (seconds) and `seed`, `mouth` takes `shut` (how open it stays), `walk` takes `swing` (24 degrees), `bob`, `lean` and `db`.

`Film.loud(t)` gives the loudness of the voice at a second of the film, 0 to 1, for your own `tick`: `s.tick((t) => draw(Film.loud(s.t0 + t)))`. Only the one who speaks moves the mouth. As long as nothing is recorded it makes up a rhythm while a line is on screen, so mouths move in a film without a voice too.

Give each feeling a pose, not only a face: head down and arms close, or tall and wide. Move the eyes first, then the head, then the body, about 0.1 s apart.

### A mascot you invent

A drawing in parts nods and walks. A character who climbs, grabs, falls or loses its tail is drawn again for every picture, from a list of numbers. Write one function that turns the numbers into SVG, then say when they change. In short (the whole of it, ready to run, is in [mascot-example.js](mascot-example.js); `body`, `head` and `FUR` stand there):

```js
const ROSCO = { x: 300, y: 860, lean: 0, hand: [70, -120], brow: 0, tail: 0 };      // 0,0 is the ground under him
const rosco = (v) => {
  const bone = (l, w, c) => `<path d="${l.d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const foot = (k) => { const p = (v.step / 150 + k) % 1; return p < 0.5 ? [(0.25 - p) * 150 * v.going, 0] : [(p - 0.75) * 150 * v.going, -34 * v.going * Math.sin((p - 0.5) * 2 * Math.PI)]; };   // on the ground it stays, then it swings
  const leg = (x, k) => { const f = foot(k); return bone(Kit.limb([x, -92], [x + f[0], -14 + f[1]], 41, 41, -1), 34, FUR.dark); };
  const tail = Kit.stroke(Kit.chain(-46, -96, 170, { angle: 205, curl: 95 + v.tail, wag: v.breath * 0.4 }), { width: 58, root: true });
  return `<g transform="translate(${v.x} ${v.y}) rotate(${v.lean})"><path d="${tail}" fill="${FUR.mid}"/>${leg(-24, 0.5)}${body()}${leg(22, 0)}
    ${head({ blink: v.blink, mouth: v.mouth, brow: v.brow })}${bone(Kit.limb([12, -170], v.hand, 66, 62, 1), 26, FUR.mid)}</g>`;
};
// in play(s), with svg(1920, 1080, `<g id="rosco"></g>`) in draw
s.puppet("#rosco", rosco, ROSCO, [
  ["walk", 2.0, { x: 1130 }],                                        // [when, seconds, values, ease]
  ["reach", 0.5, { hand: [128, -292], lean: 4 }],
  ["pull", 0.18, { hand: [176, -262], lean: 9 }, "in"],
  ["pull+0.3", 0.35, { hop: 120, x: 1040, slide: true, brow: -1, tail: -70 }],
], { talk: true });
```

- **`s.puppet(selector, draw, start, keys, { talk, every, seed, step })`.** Numbers and lists of numbers glide, anything else switches. A key may begin before the last one is over, the movement stays smooth. `hop` is a jump on the way, `slide: true` moves without steps. `talk: true` moves the mouth with every line, `talk: [["fox", "fox+2"]]` only then.
- **What the drawing gets on top:** `step` (px walked so far), `going` (0 to 1), `blink`, `mouth` (0 to 1), `breath` (-1 to 1). It gives back `at(t)`, for a shadow or a light that follows.
- **`Kit.limb(from, to, a, b, side)`** is an arm or leg that reaches a point: `d`, `knee`, `end`, `angle`. **`Kit.chain(x, y, length, { angle, curl, wag })`** gives the points of a tail, an ear, a rope.
- People from the Cast act the same way: a value called `pose` glides from one to the next: `{ pose: "wave" }`. Draw them with `Cast.person({ pose: v.going ? Cast.mix(v.pose, Cast.walk(v.step / Cast.stride.walk), v.going) : v.pose })` and they walk on the way, too.
- Give the character one part that shows what it feels, and use it in every scene: a tail, ears, a lamp, a hat. Paint it in the material of your world, not in flat fills. Look at a strip (`look.mjs --scene`) as black shapes before you paint.

## Tools

Run them inside the film folder, or add `--film <folder>`.

| Command | Use |
|---|---|
| `look.mjs` | one picture per scene on a sheet. `--scene id` 12 moments of one scene, `--from 10 --to 12 --n 12` a stretch, `--into id` 12 moments of a transition, `--at open:box+0.4` or `--at 12.5` one full picture, `--every 1` the whole film, `--compare a,b --out x.jpg` the openings of several looks side by side, `--speed` the time a frame takes |
| `check.mjs` | small text, bare stretches, website smells, missing sounds, pace. `--times` lists start and length of every scene and line, `--video` checks the MP4 |
| `voice.mjs` | `samples`, `script`, `record`, `cut` |
| `sound.mjs` | `list`, `find`, `get`, `cut`, `air` |
| `music.mjs` | `measure`, `fit` |
| `mix.mjs` | voice, sounds and music in one track. `--list` names every sound with its time. `--no-music`, `--no-sounds`, `--no-air` leave one out |
| `render.mjs` | the MP4. `--draft` is quick and writes `<film>-draft.mp4`. After a change only the scenes that changed are drawn again. `--scenes a,b` draws those ahead and makes no MP4. `--share 25` a small copy of 25 MB. `--crf 14` for an archive, `--jobs 1` when memory is short |
| `build.mjs --one-file` | `out/film-page.html`: one page with pictures and sound inside, for the user. It shows facts and sources, so it goes to others only with their yes |

**Look at the pictures.** You wrote code, the viewer sees frames. Open the sheet after every scene, and a full-size picture (`--at`) before you call a scene done.

## Speed

A frame takes 0.1 to 0.25 seconds to draw. A frame that looks the same as the one before is not drawn again, so holds and steps are free. `look.mjs --speed` shows what each scene costs. Over 0.35 is worth fixing:

- Still things: paint them once with `Kit.bake` and show an `<img>`. Many `<canvas>` elements are several times slower than pictures.
- `mix-blend-mode`, `filter: blur()` or an SVG filter over a large area, and wide soft `box-shadow`s. Bake the blur into the picture.
- SVG patterns (`fill="url(#...)"`) on hundreds of paths. Use flat colors and one texture picture on top.
- Baking costs loading time: about 0.1 seconds for each large picture. Type `"jpeg"` for opaque ones, resolution 1 for things that stay small, one key for things that look alike.
- `getPointAtLength` and `getBoundingClientRect` in a loop make a page start slowly.

Words that are part of the scenery, cut or many on purpose, get `data-loose`, so `check.mjs` leaves them alone. So do real boxes in a row and real round things, like doors or a phone.
