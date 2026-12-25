A thing, filmed like the most expensive gadget in the world: near black, one hard lamp that sweeps, macro shots of the surface, thin type, a slow heavy camera with fast cuts.

**Fits:** the first look at a product, one object, one feature that deserves a close look, a parody of seriousness.
**Does not fit:** many people, many facts, a warm chat, a long list, a story without one thing to look at.

## Helpers
A scene has `draw: () => lens("l-1")` and in `play`: `film(s, "l-1", (x, t) => {...}, blur)`. The function paints second `t` and returns what the lens does: `{ flash, black, bloom, dust, vig }`. `blur(t)` says how many exposures a frame gets: 1, or 3 for a fast move.

| Helper | What it makes |
|---|---|
| `LK.thing` | the thing of the film, ready to be lit |
| `product("images/thing.png", { width, round, bump, gloss })` | your cut-out gets depth: `round` = how soft its edges curve (20 thin, 90 a ball), `bump` = how much its own light and dark stand out |
| `product(() => sculpt(w, h, (x, y) => ({ z, c, gloss })))` | a thing made in code: height, colour, shine for each pixel, `null` outside |
| `lit(T, { x, y, z, amb, key, rim, rx, ry, sweep, wide })` | the thing under the lamp. Small `z` = raking light that shows every bump. `sweep` 0 to 1 = only a stripe is lit |
| `put(x, picture, px, py, k, sx, sy, rot)` | its point `px, py` stands at `sx, sy`, `k` times as big. Macro: k 2 |
| `placed(T, ...same)`, `neon(x, points, from, to, k)` | its outline as a line of light that draws it. `neon` returns where the pen is |
| `onGlass(x, floor, draw, a)` | stands on black glass, with its image below |
| `land("crust")`, `land("weave")`, `land((x, y) => ({ z, c }))` | its surface as a country. Repeats after 1024 |
| `overLand(x, { x, y, a, h, hor, roll, cut, sun }, (z) => word(...))` | a flight over it, with a word standing behind the near hills |
| `word(x, "bread", X, Y, size, { w, a, align, light })` | thin type. `light` from -0.2 to 1.3 runs a shine through it |
| `measure(x, x0, y0, x1, y1, p)`, `pointer(x, points, p)` | a measuring line; a ring on the thing and a line to its word |
| `tube`, `glow`, `star`, `rake`, `dust` | softbox, light in the air, a glint, a stripe of light over the whole picture |
| `board(x, canvas, cx, cy, w, turn, { light, th })` | a flat thing (card, box, label, phone) that turns in true perspective |
| `rows`, `cols` | bend a picture without a cut |
| `lin smooth outE inE spring ring hit wob` | time |

## Moves, transitions, sounds
| Move | How | Contact |
|---|---|---|
| Line of light | a `tube` grows from a point | the cut to the first macro shot |
| Lamp goes around | `lit` with `x` from -1 to 1 and `sweep` | none, it glides |
| Drawn by light | `neon` along `placed` | the end of the line |
| All lights on | `flash: 0.85 * hit(u, 8)`, tube, rim, the name behind the thing | the cut |
| The humble thing | lights go down, something ordinary slides in and stops | the stop |

The only transition is `cut`, or `black` in the lens. Order of a first look: dark, parts, dark, the line, all lights on, one detail, the dry line.

Sounds: `lamp-clank` (lights on), `switch1..3` (a single lamp), `slam1` (quiet, under a word), `slide-wood1..3`, `glass-clink`, `clunk1..3`. Few, and with space around them.

## Moods (`"mood"` in film.json)
`amber` (default): warm lamp on brown black. `steel`: cold blue lamp. `dawn`: red pink light.
Only the light has a colour. The thing keeps its own.

## How software becomes things here
| In the product | Before this lens |
|---|---|
| a feature | one part of the object, very close |
| speed | the same lamp sweep, shorter |
| hours of work | the lamp that goes once around |
| a number | a measuring line on the real thing |
| a card, a receipt, a report | a `board` that turns in the light |
| simple | a word and a lot of black |

## The user's thing, or figure
Optional: without a picture the loaf plays the part. One sharp picture from the front, soft even light, no shadow on the ground, cut out as PNG, 1200 px wide or more. For a person: a **front view**, a **deadpan** view in the same pose and size, and one **with a prop**; the picture recipe is in `references/worlds.md` ("Pictures from an image model").

Name it at the top of scenes.js: `product("images/thing.png", { round: 40 })`. Nothing has to be measured: the outline and the slopes come from the picture. Two numbers you need for `put`: the point where it touches the ground (`px, py`), and the points of the details for `pointer`. More pictures: `fromPicture(im)` in your own `ready`.
For the macro shots write a `land` that looks like its surface. That is the part people remember.

## The sound of it
One low note, a slow pulse, long rooms, a single piano or cello line, 60 to 80 a minute. A deep hit for "all lights on". Then nothing at all for the dry line.

## Speed
A lit frame costs about 0.4 to 0.7 s, so a film of a minute renders slowly. Keep things under 1400 x 800, use 3 exposures only for moves under half a second, and let the lamp stand still when you can: `lit` keeps the last picture.

## What makes it look fake
- Empty gloss. Every shot shows something true about the thing.
- The whole thing too early. Parts first.
- Even light. If you see everything, it is a catalogue.
- Thick type, or more than two words. A shine on every word.
- No joke. This much seriousness needs one plain line at the end.

## Make it your own
**Change for each film:** the palette (a mood, or your own light in `MOODS`), the place (black glass, wet stone, a dark workshop with one window, deep water: change `onGlass` and the sky in `overLand`), the props (the humble thing at the end, the tool that made it), the type (`googleFonts`, `fonts`, `word`: a thin serif makes a perfume, a mono makes a machine). Then change the first picture: start with a sound in the dark, a drop, a spark or a shadow, not with the line of light again.
