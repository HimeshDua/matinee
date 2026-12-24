# Drafting table: an engineer draws a machine at night under a lamp, and the drawing starts to work.

**Fits:** how something works inside, processes with steps, fixing a fault, a tool that saves work, plans that become real, before and after. **Does not fit:** nature, travel, grief, luxury, food, fast chases, a story with no mechanism in it.

Two kinds of things, never mixed. **Drawn** (people, gears, belts): flat line and wash, no shadow. **Real** (Pip, pencil, file, paper list): metal, wood or paper, shadow to the lower right, lamp at the upper left.

## Helpers
Full notes stand above each helper in `world.js`. Put everything of a scene in one `drawing(...)`; later parts lie on top. Weights `w`: 1 hair, 2 medium, 3 heavy, other numbers are pixels. Lines `color`: ink faint red solid stripink. `fill`: wash deep sheet solid redsolid strip none, brass brassD steel steelD wood.

- `table({ x, y, w, h, rot, sheet: 1|2, curl: "tr|br|bl", tapes: ["tl"], props })` the ground: desk and sheet. Desk shows: wide shot. Sheet leaves the frame: closer
- `drawing(inner)` the whole stage as one svg. `at(x, y, inner, { id, rot, scale, cls })` a thing that can move; its hinge is its own 0,0
- `ln(path, { w, color, id })`, `tone(path, fill)`, `shape(path, { w, fill })` line, flat tone, both
- `rule(x1, y1, x2, y2, { w, color, over, dash: "dash"|"chain" })` ruled line that overshoots
- `plate([[x, y], ...], { fill, w, hatch, over })`, `slab(x, y, w, h, o)` corner shapes with crossing corners. `hatch(points, { gap, color, w })`
- `ring(x, y, r, { fill, w })`, `arcPath(x, y, r, { from, part })`, `centre(x, y, r)` compass circle, its path, thin cross
- `dim(x1, y1, x2, y2, "words", { off, color, size })`, `note(x, y, "words", { size, color, rot, id, align })` measure, hand lettering
- `redRing(x, y, rx, ry)`, `redTick(x, y, size)`, `redCross(x, y, size)`, `arrow(x1, y1, x2, y2, { bend, color })` red pencil
- `gear(x, y, r, { id, teeth, depth, spokes, fill, w, long: { tooth, by } })`, `gearPath(r, teeth, depth)` spokes 0 is a disc
- `pipe(points, { d, flanges })`, `hopper(x, y, w, h, { mouth })`, `wall(x, y, w, h)`, `bolts([[x, y]], r)`, `spring(x, y, h, { coils, r })`, `puff(x, y, r, { id })`
- `belt(x, topY, w, { id, r, rolls })`, `lever(x, y, h, { id, rot })`, `basket(x, y, w, h, { part: "back"|"front" })` what falls in goes between the parts
- `worker(x, feetY, { id, h, face: 1|-1, hat, hair, scarf, stripe, mood, near: [shoulder, elbow], far, holds })` parts move by `#id-near #id-far #id-body #id-head #id-scarf`. Shoulder 0 hangs, 90 forward, 180 up; keep forward arms under 90 or they cover the face
- `customer(x, feetY, kind 0-7, { id, h, on: "sheet"|"strip", arms: "down"|"up", mood, mark })` eight different people; same kind twice is a double; `#id-mark` is the tick
- `feel(s, "ines", "glad", "word")` changes a face; draw with `mood: ["worried", "glad"]`. Moods: calm glad worried busy sleep (Pip: calm glad worried)
- `pip(x, y, { id, h, look, open, mood })` the narrator, brass dividers. `pipLives(s)` breath and talk, `pipWalk(s, "pip", { from, dx, at, for })`
- `pencil(x, y, len, { rot, spin })`, `setSquare(x, y, size, { rot })`, `eraser(x, y, { rot })`, `crumbs(x, y, n, { spread, fill })`, `file(len)`, `tape(x, y, w, rot)`, `cup(x, y, r)` real things; in a hand, `spin` is the whole turn
- `strip(w, h, inner, { creases, torn })` the paper list. Draw on it with `on: "strip"`
- `turn(s, "#wheel", [[moment, turns a minute], ...], { ratio })` meshing neighbour: ratio is minus teeth of the first by teeth of the second
- `runBelt(s, "belt", keys, { r })` pixels a second, `ride(s, "#anna", keys, { until })`, `wayAt(s, keys, moment)` place riders so they arrive on a word
- `walk(s, "#anna", { dx, at, for })`, `fling(s, "#anna", { dx, dy, up, spin, at, for })` walked, thrown

## Moves (`s.enter("#x", { move, at, for })`)
| Move | Use | Contact |
|---|---|---|
| `ink` (default) | lines are pulled along their path, tones wash in | pencil at the start |
| `place` | a real thing is laid down by a hand | when it lies |
| `standup` | a figure rises from the sheet | feet on the line |
| `plop` (`dist`, `turn`) | falls in, knees give | landing |
| `mesh` (`dy`, `turn`) | a gear spins in and locks | teeth meet |
| `press` | stamp, straight down | paper |
| `shove` (`from`, `dist`) | pushed over the table, with friction | start |
| `rubout` (leaving) | the eraser takes it away | start |

## Transitions (`enter:` of the new scene)
| Name | Seconds | Means |
|---|---|---|
| `setsquare` (default) | 1.2 | the next step |
| `section` | 1.6 | cut along A to A: we look inside |
| `detail` + scene field `detail: [x, y]` (stage point in the old picture) | 1.6 | look closer |
| `unroll` | 1.5 | new chapter, another day |
| `erase` | 1.6 | that was wrong, once more |
| `pull` | 1.0 | meanwhile, what lay under it |
| `fold` | 1.6 | this is finished |

## Sounds (`assets/sounds/blueprint`)
| Names | For |
|---|---|
| `pencil-line1..3`, `file-stroke1..3`, `gear-click1..3` | drawing, filing, teeth. Rotate them |
| `stamp-thunk`, `brass-tap` | landing or press, Pip's points and small metal |
| `sheet-unroll`, `sheet-fold`, `eraser-rub` | paper and rubber, transitions |

## Moods (`"mood"` in film.json)
`night` (default): Prussian blue, chalk, red pencil, brass, walnut. `linen`: cream sheet, dark blue ink, red pencil, steel, green desk; friendly, daytime. `umber`: brown sheet, cream line, teal pencil (every "red" becomes teal), silver, grey desk; old, warm.

## Software becomes a thing
Customer list: a paper strip with people. Duplicate: a twin. Filter: a wheel or sieve that throws out. Queue: people on a belt. Approval: a stamp worker. Rule or setting: a tooth, a lever. Import: a hopper. Integration: a pipe with bolted flanges. Error: a red ring and an arrow. Log: a long strip that comes out. Schedule: a cam on a shaft. Search: the detail circle. Release: the sheet is unrolled.

## A mascot of the user
Drawn: `cutout("images/fox.png", 420, { inks: [C.sheet, C.ink] })`, no border, no shadow (linen: swap the two). Real: `{ border: 12, color: C.strip }` as a paper figure on the sheet, real colors, shadow to the lower right. It replaces Pip or stands beside a worker, about 400 high. Put it in a `piece`, in its own layer above the `drawing`.

## The sound of it
Marimba in interlocking patterns, bass clarinet, plucked bass, felt piano; 88 to 98 a minute; the pattern stumbles when the machine fails. Pencil, file and paper already fill 3 to 10 kHz: no shakers, brushes or hats. Thunks sit at 80 to 200 Hz: no big kick on them.

## What makes it look fake
A square grid, glowing cyan, perfect corners, everything in one weight, shadows under drawn things, real things without one, gears that turn without touching, a belt faster than its riders, more than one red mark at a time, small lettering, an empty sheet with one thing in the middle, a sheet with no desk in the whole film.

## To make the next film look different
Another mood. One sheet for the whole film that fills up, camera only. A plan from above (`rule`, `dim`, rooms) in place of the cross-section. A tall machine with one long fall. Real tools as the cast, no workers. Start with the finished machine and end with the first line. Name no one Ines, and use no doubles wheel.
