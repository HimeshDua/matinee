# Chalk wall
Feels like a good teacher staying late: a worn board, a hand that draws while it talks, and nothing that cannot be rubbed out.

**Fits:** a mistake found and put right, before and after, "how it really works", numbers that lied, plans, rules, time, school, sport, kitchens, workshops. **Does not fit:** luxury, food you must want to eat, product close-ups, anything where people must see a real screen or a photo.

## Drawing
All chalk is drawn in a pen function `(c, k) => ...`. `M.ink` white, `M.hero` who or what matters, `M.bad` trouble, `M.calm` night, rest, background. Never use a colour for decoration.

| Helper | What it gives |
|---|---|
| `chalk(x, y, w, h, { id, boil, live, vars, res, z, origin, rot }, (c, k) => ...)` | one drawing on the board. `boil: true` for living things. `live: true` gives `k.t` (seconds). `vars: { arm: 10 }` gives `k.arm`, move it with `s.tween("#id", { "--arm": 90 })`. `res: 1.5` when the camera goes near |
| `c.line(points, { w, color, press, taper, straight, closed })`, `c.circle(x, y, r, { ry, turn })`, `c.rect`, `c.poly` | lines in the order you write them; that is the order they appear. `w` 5 to 12, 25 for a very thick one. `press` 0.2 faint to 1 |
| `c.fill(points, { color, w, press, round })`, `c.shade(points, { w, gap, press, angle })` | scribbled fill; the side of the chalk, for walls and night |
| `c.hide(points)`, `c.cut(points)` | hide what is behind (do this before each body); rub a hole in this drawing |
| `c.text("BEST DAY!", x, y, size, { align, color, w })` | capitals, digits and `.,!?:'-+=/%&` made of strokes. 50 or larger |
| `c.at(x, y, { s, rot }, () => ...)`, `c.solid(ctx => ...)` | move the pen's zero point; paint something that is not chalk |
| `Chalk.person(c, { x, y, h, face, hair, hairColor, top, color, arm, arm2, reach, reach2, lean, head, step, mood, mouth, brow, hold, hold2, back, wide })` | y is the feet. `hair` bun bob short cap curls pony bald; `top` coat tee dress; `mood` open wide closed; `arm: [shoulder, elbow]` in degrees, 0 hangs down; `reach: [x, y]` puts the hand there; `hold: (p) => ...` draws at the hand |
| `Chalk.cat moon star clock padlock key plate barbell cup tally lamp floor arrow` | `(c, { x, y, s or r, color, ... })`. clock `h, m`; padlock `open` 0 to 1; tally `n`; star is for r under 20; arrow `(c, points, { color, w })` |
| `Chalk.hand(c, { x, y, rot, arm, sleeve, flat })` | the big hand of the person who draws; x, y is the grip. `rot` 58 comes from low right, 80 from below |
| `stub(x, 1014, { s, vars: { arm, arm2, tilt, look, blink, wide } })` | Stub, the narrator: a used piece of chalk in a paper sleeve. Talks and breathes by himself. `look` -1 left to 1 right, `wide` 1.4 surprised |
| `mascot(picture, x, y, w, h, { id, rim, flat })` | the user's picture, with the board grain showing through |
| `ledge()`, `duster(x, y)`, `stick(x, y, { color, rot })`, `cloth(x, y)`, `jar(x, y)`, `post(x)`, `dust(x, y)` | real things with shadows. Put one in front: `layer(1.3, duster(-70, 910))` |
| `walkBy(s, "#stub", { at, dx, for })` | somebody walks on, with steps |

Scene wishes: `board: 0, 1, 2` other ghosts and light; `ledge: false`; `circleAt: [x, y]`, `circleR` for `circle`; `closeAt: [x, y]` for `close`. The board is 350 px wider than the stage on each side, so a camera at zoom 1.24 may look at x 420 to 1500.

## Moves
| Move | Use, time | Contact |
|---|---|---|
| `draw` (default) | drawn along its lines, `for` 0.9. `stick: true` shows the chalk; `with: "#hand"` a hand follows (needs `data-grip="x y"`) | start |
| `scrawl` | written in anger or a hurry, 0.36 | start |
| `clank` | falls and lands heavy, 0.3, `dist`, `turn` | landing |
| `hang` | swings on its string, 1.7 | start |
| `hop`, `walk` | arrives on foot, 0.5 and 1.4, `from: "right"` | last step |
| `tap` | hit onto the board with dust, 0.14 | start |
| leave `rub` (default) | cloth goes over it, ghost stays, 0.9, `with: "#rag, #hand"` | start |
| leave `crumble` | falls to dust, 0.5 | start |

## Transitions
| Name | Means |
|---|---|
| `travel` 1.4 | next moment, same story: along the wall, past a post |
| `cloth` 1.6 | that is over: three wet passes and the new drawing is there |
| `rails` 1.3 | new chapter: the board slides up, another hangs below |
| `smear` 1.1 | a mess, somebody careless: a sleeve drags the drawing |
| `circle` 1.5 | look closer: a ring opens into the next scene |
| `close` 1.4 | a last thing, put away |
| `turn` 1.3 | the other side of the story: the board turns over |
| `clap` 1.8 | time goes by: two dusters, a white cloud |

## Sounds
| Name | Is |
|---|---|
| `chalk-line1` to `3` | strokes, 0.8, 0.9 and 1.2 s (3 is a scribble) |
| `chalk-tap1` to `3` | chalk touches the board, steps |
| `chalk-wipe1` to `3` | cloth over the board |
| `chalk-clank1` to `3` | metal plates, landing |
| `chalk-roll`, `chalk-thud` | board on its rails, wood stops |

## Moods (`"mood"` in film.json)
`school` green board, warm and awake (default). `night` navy, quiet, for worry and late hours. `brick` red brown, for food, craft, sport.

## Software becomes a thing
Report: stacks of gym plates, one per day. Row count: tally marks. Bug in time: a line drawn in the wrong place. Fix: rub it out, draw it again. Login: key and padlock. Outage: the lamp goes out, only Stub is lit by the board. Old data: the ghost of a wiped drawing. Duplicate: the same figure drawn twice, one rubbed out. Queue: people at a counter. Deploy: the board slides up. Sync: two boards, one hand copying. Permission: a chalk line on the floor nobody steps over. Search: the drawn ring. Cache: a note left in the corner. Scheduled job: a clock with a cat asleep under it.

## A user's mascot
Use `mascot(...)`. It calls `cutout` with `border: 9, color: M.ink` and lets the grain through. `flat: true` adds `inks: [M.ground, M.ink]`, a drawing in white chalk; best when the picture's colours fight the board. No `dots`: that is print. Stand it on a floor line, give it `s.sway` and `s.talk`, and leave Stub out of its scenes, so one narrator speaks.

## Sound of it
Upright piano, plucked double bass, brushes, clarinet, a soft hand clap. 88 to 104 beats a minute, dry and close. Chalk and cloth live at 3 to 10 kHz: no shaker, hi-hat or bright strings there. Taps already keep a rhythm, so keep drums thin.

## What makes it look fake
Lines that fade in. Perfect circles, straight rules, even gaps. A colour everywhere. White at full press on everything: far things need `press` under 0.4. A body without `c.hide`. A mug or hand that covers the number the voice names. Dust on every landing. Moving wood or cloth that boils: only chalk boils. Words under 50 px. Glow.

## Make the next film different
Another mood and other `board` seeds. Open very close on a hand, or on the ledge, not on a wide board. Draw the place from inside (a kitchen, a bus, a bed) and not a street on a floor line. One big drawing for a whole scene, revealed by the camera. Change who holds the chalk: a child, a left hand. Use `rails`, `turn` and `clap` in place of `travel`, `circle` and `cloth`. Leave out plates, the yellow coat, the cat and the rubbed line: they belong to the sample.
