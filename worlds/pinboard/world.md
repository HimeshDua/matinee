# Case board

A detective office at night: one lamp moves over a cork board, and one red string ends where the truth is.

**Fits:** a bug hunt, an outage, a wrong number, an audit, a research question, "who did this?". Any story with clues, a wrong suspect and an answer.
**Does not fit:** a list of new features, a calm how-to, a party, a story with no question in it.

## Helpers
Order in `draw()`: scraps, figures, `thread()`, then `blinds()`, `layer(1.4, ...)` for the front, `lamp()`, and last `layer(0, stub(180, 1012))`. `sample.js` shows it four times. Baking takes a few seconds for each scene, so reuse a `figure` with the same options: it is baked once. A string that arrives later starts with `reach: 0`, or it hangs in the air before its photos are there. Its ends are points of the stage: put them on the pins of sheets that are already in their place, and look at a full-size picture.

| Helper | What it gives |
|---|---|
| `board({ seed, crowd, grain, free: [x,y,w,h], edge })` | for `ground:`; cork with old cases. `free` keeps cork empty, `grain: 1.5` and `edge: 520` for a close camera |
| `scrap(x, y, w, h, { id, stock, torn, zig, folds, ring, holes, notch, age, lift, rot, pin, paint, k }, html)` | a sheet of paper. `stock`: slip manila news index ledger pink blue kraft photo white black. `torn: "br"`, `folds: "v.5 h.3"`, `pin: true`, `[x, y]` or `"tape"` |
| `receipt()`, `cityMap`, `greek(ctx, x, y, w, h, { size, seed })` | prints for a scrap: `{ ...receipt() }`, `{ paint: cityMap }`, unreadable small text |
| `photo(x, y, w, h, painter, { id, rot, cell, pin })` | a halftone print with a white border |
| `figure(x, y, w, h, painter, { id, args, tint, cell, rot, origin, k })` | the same painter cut out with scissors. `tint` prints the main parts in a second ink |
| painters | `person bank clock city street portrait deskLamp mug telephone key padlock suitcase` |
| `person` args | `look` left right front back, `hat` fedora cap, `hair` curls short bob bun bald, `beard`, `glasses`, `wear` coat shirt dress, `stance` stand walk lean, `tone`, `skin` 0 to 255, `arms: [[elbow x, y, hand x, y], [...]]` from each shoulder |
| `clockFace(x, y, size, { id, h, m })` | wall clock; turn `#id-h` and `#id-m` |
| `loupe(x, y, size, { id, rot })`, `desk(y)` | a front layer: magnifying glass, desk top |
| `thread(id, points, { sag, width, reach, pins })` | the string, in stage coordinates. `pins`: true, "mid" or false |
| `pull(s, id, [{ at, for, sag, reach, pluck, start, end }])` | all changes of one string in ONE call. `reach` 0 to 1 lays it, small `sag` pulls it tight, `pluck` lets it hum |
| `headline`, `typed`, `marker` `(x, y, w, text, { size, color, rot, id })` | newspaper, typewriter, felt pen |
| `stamped(x, y, w, h, text, { id, color, plate })`, `ring(x, y, w, h, { id })`, `strike(x, y, points, { id })` | rubber stamp, pen circle, pen line |
| `tape(x, y, { w, rot })`, `pinHead(x, y, { size })` | small hardware |
| `lamp(x, y, { r })`, `blinds({ x, y })` | the light. Move it with `s.tween("#lamp", { x }, { step: 0 })` |
| `stub(x, y, { id, scale, l, r })`, `stubLives(s, id)` | the narrator: an old ticket on matchsticks. `l`, `r` are arm angles; tween `#stub-l`, `#stub-r` |

## Moves
| Move | Use | | Move | Use |
|---|---|---|---|---|
| `pinup` | a scrap is pinned and swings | | `circle` | felt pen, for `ring` and `strike` |
| `slap` | newspaper, folder | | `shove` | a cut-out pushed in, `from: "right"` |
| `flutter` | light slips from above | | `walk` | a figure tips from leg to leg |
| `hang` | swings in on its pin | | `unpin` (out) | a pin gives way, it falls |
| `type` | `typed()` words, key by key | | `snatch` (out) | torn away by a hand |
| `press` | a rubber stamp | | | |

## Transitions
| Name | Means |
|---|---|
| `follow` | the trail leads on (the default) |
| `yank` | that idea was wrong, away with it |
| `flash` | caught, on record |
| `flip` | there is more behind this. Scene field `back: ["ask again", "night 3"]` |
| `folder` | a new chapter. Scene field `folder: "NIGHT TWO"` |
| `lights` | time passed, or a mind changed |
| `shut` | a day later |

## Sounds
`pin1-3` pins, `paper1-3` sheets, `type1-3` keys, `stamp1`, `string1`, `switch1`, `marker1`, `blinds1`. Moves and transitions play them. By hand: `string1` when a string goes tight, `switch1` at rate 1.5 and -15 dB as a clock tick.

## Moods (`"mood"` in film.json)
| Mood | Ground | Ink | Colors and meaning |
|---|---|---|---|
| `lamp` | brown cork, warm lamp | brown black | red: trail and trouble. teal: cleared, paid. brass: tools |
| `rain` | slate felt, cold window | blue black | orange red: trail and trouble. blue: cleared. pale brass: tools |
| `heat` | mustard cork, late sun | dark brown | red: trail and trouble. green: cleared. copper: tools |

## Software things as objects
an error: a front page. A log: a till receipt or a typed strip. A server: a suitcase nobody opened. A bug: a clock with a wrong hand. A database: a folder thick with sheets. A permission: a key, or a padlock. An API call: a telephone. A region: a city map with a pen circle. A pull request: an envelope passed over the desk. A passed test: a teal stamp. A dependency: the string between two pins. A customer: a face in a photo.

## A mascot from the user
Printed in two inks (a dark or strongly colored mascot loses its face, look first): `cutout("images/fox.png", 420, { inks: ["#1e1814", "#e8dcbd"], dots: 7, border: 9, color: "#f3ecda" })`. In its own colors: only `border: 9, color: "#f3ecda"`. Put it where Stub stands (after the lamp), use one narrator, never both. Keep it a paper cut-out: sway on the feet, no bending.

## The sound of it
66 to 84 beats a minute. Double bass, brushes, vibraphone, muted trumpet in the gaps; for `heat` a dry guitar and bongos. Keys, paper and pen already live between 2 and 8 kHz, so no shaker, hi-hat or triangle. Let the bass stop when the string goes tight.

## What makes it look fake
- Scraps in rows, equal sizes, equal angles. Overlap them, crop two at the frame, leave one empty area.
- Everything pinned at once. One scrap, one cause, one sound.
- More than five readable words on the board, or red used for decoration.
- The lamp in the middle of every scene. It lights what the line is about.
- Words behind the caption: keep them above y 900 AFTER the camera zoom.
- A string that moves with no hand or pin behind it.

## Make the next film look different
Change the mood. Start on the desk (`desk(560)`, things lying, a hand of `person` from the side) or on a bare wall (`crowd: 4`). Make one scene a single huge photo. Use the line-up, the clock and "31" of the sample never again. Give Stub another place, another scale, or leave it out and let a `person` seen from behind lead. Write new painters: a grey drawing `(ctx, w, h, seed, args)` is enough, the halftone does the rest.
