# Two-ink print shop
It feels like standing next to a loud, happy press on the night before the posters go up.

**Fits:** many small fixes, a launch, a deadline, a jam and how it was cleared, numbers that grow into a pile, teams who make things by hand.
**Does not fit:** grief, long quiet talks, secrets in the dark, anything that needs soft light or fine detail. Use another world for those.

## Draw
Everything is `piece(x, y, w, h, {id}, drawing)`. A drawing is `print(w, h, {id}, ...shapes)`. `§` is the paint, the second word is the mix.

| Helper | What it gives |
|---|---|
| `shape(svg with §, mix, {over, size})` | one flat shape. It covers what is below. `over: true` overprints. `size` is the dot distance |
| `inks({knock, light, hot, deep})` | raw plates that multiply. `fill="@40/14"` is 40 percent dots, 14 px apart. Lines: `stroke="currentColor"` |
| `field(points, mix)`, `scenery(...)` | big straight-cut areas, and the full background. Let points leave the stage |
| `fade(w, h, ink, (u, v) => 0..1, {x, y, size, clip})` | the big halftone sun or shadow, baked once. Max two a scene |
| `part(id, x, y, rot, art)` | a hinge inside a drawing. Then `s.tween("#id", {rot})` |
| `person({id, skin 1-4, hair, top, legs, apron, face, pose})` | 520 x 740, feet at y 722, looks right. Hinges: `#id-head -up -armR -foreR -armL -foreL -legR -shinR -legL -shinL` |
| `POSES`, `HAIR`, faces | stand crank reach hold slump cheer think point sit walk; flat bun curls cap long bald; calm worry happy tired |
| `flip(520, person(...))` | the same person looks left |
| `cranks(s, id, [x, y], {speed})`, `ik(...)` | arms that follow a wheel; angles so a hand reaches a point |
| `hand({id, skin, sleeve})` | a big hand from the right, 700 x 460, for close-ups. `#id-fingers`, `#id-thumb` |
| `tack({id, mix, wing})`, `speaks(s, "#tack")` | the narrator bird, 300 x 340, and its breath, voice and beak |
| `press({id})`, `wheel({id})`, `spin(s, q, {speed})` | the machine 1180 x 760, its hand wheel, and turning with weight |
| `sheet(w, h, art, {mix, n})`, `pile(n, w, {id, seed})` | one sheet from above; a stack from the side, each sheet is `.id-s` |
| `flying(mix)`, `hung(w, h, mix, art, {id})` | a sheet in the air; a print on the drying line |
| `crumple(w, h, {cols, rows, ball, seed})` | crushed paper, a strip or a ball |
| `word(text, x, y, {size, mix, align, fit})` | huge type. For tall letters wrap it in `<g transform="translate(x y) scale(1 1.9)">` |
| `put(x, y, k, art, {rot})` | places a prop: `props.door tap drop stool key clock letter lock`, all functions |
| `tin(mix)`, `rays(x, y, {n, r1, r2, from, to})` | an ink tin; marks for squeaks and knocks |
| `rattle(s, q, at, {by})` | the inks jump apart and find each other. For shocks |

Mixes: `paper light hot deep dark warm cool paleHot paleDeep paleLight midDeep midHot sand moss dusk skin1..4`.
The print ends at y 930 (`FLOOR`). The caption lies in the paper margin below. Keep action above 900.

## Move
| Move | Use | Transition | Means |
|---|---|---|---|
| `land` {turn, dist} | a sheet falls on the pile | `sheet` 0.9 s | the next one |
| `feed` {from, dist} | pushed out of a slot in two shoves | `pass` 1.8 s | ink by ink: time passes, or the film opens |
| `inkup` {each} | printed ink after ink | `drum` 1.4 s | cause and effect |
| `press` {scale} | type stamped into the paper | `pull` 1.1 s | done with this one |
| `hop` {hops, high, from} | small animals | `jam` 1.3 s | something goes wrong |
| `walk` {steps, from, dist} | people | `roller` 1.7 s | a clean start |
| `whisk` `peel` `crush` | ways out: aside, up, folded | `squeegee` 1.2 s | the answer |

Use `pass` once or twice, `jam` once. Built-in `slide` and `wipe` also work.

| Sound | For | Sound | For |
|---|---|---|---|
| `sheet-land1..3` | a sheet lands, soft steps at -8 dB | `sheet-pull` | paper moves, squeegee |
| `roll1..3` | rollers, drum, inking | `crumple1` | crush, jam |
| `clunk1..3` | stamp, lever, machine stops | `press-run` | 2 s of machine rhythm, at -8 dB |
| `squeak1`, `drip1` | door, tap | | |

## Moods (`"mood"` in film.json)
| Mood | Paper, hot, deep, light | For |
|---|---|---|
| `fluo` (default) | cream, pink, blue, yellow | launch, speed, fun |
| `orchard` | warm cream, tomato, green, gold | care, growth, a calm good week |
| `nightmail` | cool gray, orange, slate, mint | late work, incidents, rescue |

In each mood: hot is people and trouble, deep is machines and words, light is relief.

## Software things become objects here
A release: the stack. A fix: one sheet. A bug: a jam. An error text: a misprint, pulled and crumpled. A limit: paper that is too short.
A queue: sheets in the hopper. A login: `props.key` and `lock`. An email: `props.letter` on the line. Slow: a stiff wheel. A test: a proof held up by two people.
A setting: a lever or an ink tin. Data: ink in a tin. A rollback: the sheet peeled off again. A schedule: `props.clock`.

## The user's mascot
Printed like the rest: `cutout("images/x.png", 420, { inks: [INK.dark, INK.paper], dots: 9, border: 12, color: INK.paper })`. In its own colors: leave out `inks` and `dots`, keep the border.
For the hard shadow put a second copy below it: `{ flat: INK.deep }`, 9 px right and 9 px down. No blur.
Put it on a `field` in `light` or `deep`, with one printed thing in front of its feet. `rattle` does not work on pictures, use a small `rot` tween.

## The sound of it
Players: upright bass, dry drum kit with brushes or a tight snare, baritone sax, clavinet, muted guitar, hand claps. 96 to 116 BPM, short notes.
The rolls, clunks and paper sit between 3 and 11 kHz: keep hats, shakers and tambourine low there. The sheet landings sit near 1.5 kHz.

## What makes it look fake
- Soft shadows, blur, gradients, opacity below 1 on ink. A tint is dots, never see-through color.
- More than three inks, pure black or white. A slip that changes from shape to shape.
- Thin lines and small type. Under 5 px and 80 px it is a website.
- Sheets in a neat row. Overlap them, turn them, crop them.
- Every scene with the yellow diagonal and the dot sun. That is the sample, not the world.

## Make the next film look different
Change the mood first. Then choose another place: the drying loft seen from below, the ink shelf as a city, the inside of the press, a wall with one torn poster, a delivery bike.
Try a scene in one ink only, a scene that is one giant letter with people on it, a view straight down on the table. Swap the bird colors, give the narrator another perch.
Use `drum`, `roller` and `squeegee`, which the sample does not show.
