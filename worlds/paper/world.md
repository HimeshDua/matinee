# Paper desk

**Feels like:** a children's book cut from colored paper, on a desk by a window, with warm hands just out of frame.

**Fits:** things sent, sorted, booked, lost and found. Small business stories, kind explanations, a bug with a happy end.
**Does not fit:** speed records, security threats, dense numbers, long lists of features, anything that must look like metal or night traffic.

## Helpers
Colors come from `C` by meaning: `ground far mid near deep` (back to front), `paper ink`, `hot` (the subject), `gold` (warmth, thread), `calm` (solved), `cloud skin[] hair[] cloth[]`.
- `cut(path, color, { lift, turn, fib, lip, core, id })` any closed path as paper. lift 0 flat, 0.5 glued, 1 loose, 2.5 in the air. turn = angle it gets later, so its shadow stays right.
- `edgePath(w, h, "tb", seed)` hand cut rectangle, torn on named sides. `sheet(w, h, color, { torn, seed, lift, id })` the same as a finished sheet.
- `ridge([[x, y], ...], color, { seed, lift })` torn hill or horizon. `backdrop(color, seed)` the sheet at the very back.
- `poly(points)` scissor cuts. `disc(r, seed)` a circle by hand. `limb([[x, y, r], ...])` arm, tail, thread, branch. `mark(points, { color, width, id })` a pencil line.
- `put(x, y, inner, { rot, scale, flip })` place in a drawing. Move the thing inside, never this group.
- `joint(id, x, y, rest, inner)` a part that turns around x, y. `full(inner)` a stage-sized drawing. `art(x, y, w, h, inner, o)` one drawing that moves alone.
- `tape(x, y, w, rot, color)`, `pin(x, y, r)`, `tab(x, y, "9:00", color, { rot, size, id })`, `stamped("PAID", { size, color, id })`.
- `letters(x, y, "TWICE", { size, colors, seed })` each letter on its own scrap, class `ch`.
- `envelope(w, { side: "back" | "front", seal, color, id, turn })`, `stack(n, w, { seed })`, `house(w, h, color, { roof, door, lit, chimney, roofH, doorX, lean, seed })` (`lit`: true all windows, false none, left out a mix), `tree(h, color, { folds })`, `cloud(w, color, seed)`.
- `hand({ id, skin, sleeve, stripes, hold })` a big hand from above. Parts `-thumb -f1..-f4 -hold`.
- `person({ id, skin, hair, coat, face, look, armL: [shoulder, elbow], armR, holdL, scarf })` a jointed puppet, 560 high. Then `alive(s, id)` and `walk(s, id, { from, at, for })`.
- `dogear({ id, look, hat })` the narrator, a folded dog. `dogTalk(s, id, { wag })`: ears follow the voice.
- `ripped(x, y, w, h, html, { id })` with `ripOff(s, id, at)` a sheet that rips inside a scene. `blend(a, b, k)`, `shade(c, k)` flat colors.

Blocks, side by side in the scene: `art`, `ripped`, `full`, `backdrop`. The others are SVG and go inside `art(...)`, `full(...)` or `svg(...)`.

## Moves (contact = when the sound hits)
| in | what | contact | | out | what | contact |
|---|---|---|---|---|---|---|
| `place` | laid down by a hand | 0.30 | | `peel` | corner lifts, pulled off | 0.10 |
| `flutter` | loose sheet sinks, left and right | 1.50 | | `post` | down into a slot | 0.30 |
| `popup` | stands up from its fold | 0.33 | | `flick` | one finger, gone | 0.05 |
| `stick` | tape, seal, tag pressed on | 0.15 | | | | |
| `stamp` | ink is there at the hit | 0.10 | | | | |
| `hinge` | flag or flap swings up | 0.17 | | | | |

## Transitions
| name | s | use it when |
|---|---|---|
| `unfold` | 1.6 | the story opens (works as the first one) |
| `turn` | 1.25 | next page, the usual one |
| `tear` | 1.4 | something breaks |
| `slide` | 1.05 | meanwhile, the other side |
| `crumple` | 1.8 | a bad idea goes in the bin |
| `fold` | 1.4 | done, put away |
| `strips` | 1.3 | many hands, many parts |
| `popup` | 1.2 | it works now, a place comes alive |
| `plane` | 1.8 | sent, shipped |
| `cutout` | 1.8 | look inside, look behind |

## Sounds (all CC0, `assets/sounds/paper`)
| group | for |
|---|---|
| `place1-6 letter brush brush2 flip open open2 unfold turn1-3 slide glide flutter riffle` | sheets that land, lift, slide, turn |
| `rip1-3 tear crease crumple snip1-2 toss` | damage, scissors, throwing |
| `post1-3 stamp1-3 flap1-3 land1-3 step1-3 tick1-3 pencil1-2` | slot, stamp, small flap, soft landing, feet, tape, writing |

## Moods (`"mood"` in film.json)
`day` teal hills, orange, sun yellow. `night` deep blue, cream paper, one orange. `kraft` brown card, brick red, black: the one without pastel.

## Software things as paper
email = envelope. Queue = pile of letters. Retry = the same letter again. Log = a thread from place to place. Lock = a flag on the box. Database = wall of pigeonholes. Server = a hand from above. Settings = brass pins. Release = a paper plane. Rollback = the page folded back. Test = a pencil tick. Permission = a rubber stamp. Cache = a copy under the elbow. Delete = a crumpled ball.

## The user's mascot
`cutout("images/x.png", 420, { border: 14, color: C.paper })`: a white scissor edge makes it a sticker. Place it with `stick` or `popup`, let it sway by 1 degree, put it in the layer of the people. Do not add another shadow direction.

## The sound of it
Felt piano, nylon guitar, upright bass with the fingers, brushes, glockenspiel in single notes. 84 to 104 beats a minute. Paper lives at 2 to 9 kHz, so no shakers, hi-hats or bright strings there, and leave a gap for `rip` and `snip`.

## What makes it look fake
- One flat rectangle in the middle. Overlap, crop at the frame, let something stand in front.
- Straight type on a straight card. Turn sheets by 3 to 9 degrees, put few words on them.
- `lift` the same everywhere: far things 0.3, the subject 1, things in the air 2.
- Shadows on a turned piece without `turn`. Fades, blur, glow, gradients: paper has none.
- Every torn edge at once. One or two torn lines per picture, the rest cut with scissors.

## Make the next film look different from the sample
- No hills and houses: a kitchen table from above, a harbour of paper boats, one long street seen from the side, the inside of a drawer.
- Another mood, and another subject color. Another narrator: a folded crane, a paper fish, a pair of scissors.
- Shoot closer: one scene that is only an ear, a thumb, a corner of a letter. Use `ripped`, `letters` or `flutter`, which the sample does not show.
- Other transitions: the sample uses `unfold tear cutout popup`.
