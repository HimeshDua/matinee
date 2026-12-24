A Victorian paper toy theatre, engraved and tinted by hand: warm light from the footlights, everything flat, everything pushed, pulled or hung by somebody.

**Fits:** launches ("opening night"), a rule or a barrier that goes away, work behind the scenes, a team that saves the day, before and after, seasons and time.
**Does not fit:** dense numbers, step by step product tours, security incidents with a serious tone, anything where people must see the real screen.

## Helpers
All sizes are stage pixels. `id` gives you something to tween. Put 5 to 7 planes in `layer(depth, ...)`: drop 0.5, sky things 0.58, waves 0.68, wings 0.86, actors 1, front 1.12, audience 1.45.

| Helper | What it makes |
|---|---|
| `proscenium({ name, size, id })`, `valance()` | the gilt arch with a word in its crest; the short cloth under it |
| `curtain({ id, w, h, x, y })` | two halves, `#id-l` and `#id-r`. Wrap it in a piece to haul it up |
| `footlights({ n, x, w, y })`, `boards({ y, h, vx, dim })` | the row of shell lamps; the stage floor (`vx` = vanishing point) |
| `audience({ y, n, seed, id })` | dark heads from behind, for the nearest plane |
| `backdrop(kind, { x, y, id, rope })` | painted drop: `sea`, `town`, `hills`, `night` |
| `wing(kind, { side, x, y, s, dim, id })` | side flat: `trees`, `rocks`, `house`, `drape`. Always put `drape` behind, or the edge shows |
| `waves({ i, y, h, x, w, rail, big, id })` | a cut row of sea on its rail. Use 2 or 3, moving against each other |
| `sun(x, y, r, { id, moon, str })`, `cloud(x, y, w, { id, seed, str })`, `ship(x, y, w, { id })` | hung things. `str: false` takes the strings away |
| `flatBack(x, y, w, h, { label, seed, color, shape, dim, size })` | the back of scenery: canvas on a wooden frame |
| `rope(x, y, len, { w, id })`, `sandbag(x, y, w, { id, rope })` | rigging |
| `pulley(x, y, r, { id })`, `lever(x, y, { id, rot })` | turn `#id-wheel`; pull `#id-arm` |
| `section({ y, gap: [x, w] })`, `trapdoor(x, y, w, { id })` | the stage floor cut through; the red trap that fits in its gap |
| `well(x, y, w, inside, { id })` | trap seen from the front. `inside` sinks out of sight; close it with `#id-lid` |
| `understage({ gap })`, `hatch(x, y, w, { id, rust })` | the room below (use as `ground`); the trap from below, turns on its hinge |
| `board(x, y, w, words, { id, tag, hang, rot, h, size, color, ink, z })` | a sign (`hang` = string length) or a luggage tag. Text fits itself; `<br>` for a new line |
| `prop(name, x, y, size, o)` | `oilcan lantern hammer case key letter crate bucket lock bell rose ladder` |
| `actor(who, x, y, { id, pose, feel, s, flip, hold, holdS, holdR, behind, slide, rod, rot, z })` | `x, y` = the feet. Who: `bea gus ned guest dame`. Pose: `stand walk wave haul push pull point shrug think bow crawl kneel sit`, or your own angles. Feel: `calm glad worry strain shut`. Move `#id-head`, `#id-arm`. `behind: true` when an arm would cross the face |
| `tuppence(x, y, { id, s, flip, slide, rod })`, `tuppenceTalks(s)` | the narrator, a magpie in a top hat. Has `#tup-head`, `-beak`, `-wing` |
| `living(s, ...ids)` | breath for actors |
| `plate(key, w, h, draw, o)`, `put(x, y, plate, o)` | the print shop: `draw(p)` uses `p.fill(path, color, { tone, ang, line })`, `p.line(path, width)`. `tone` 0 to 1 is cut into lines, cross-hatched above 0.46. The key must be new for each picture |

## Moves, transitions, sounds
| Move | It is | Contact |
|---|---|---|
| `slideOn` (`from`, `dist`) | two shoves with a stick, then a rock | second shove |
| `lower` (`dist`, `turn`) | let down on strings, dips, swings | when the string is tight |
| `hoist` (`dist`) | three pulls on a rope | first pull |
| `popUp` | up through a trap with a hop | landing |
| `tipUp` | a flat claps upright | upright |
| `nail` | knocked in with one blow | the blow |
| `slideOff`, `flyOut`, `sink`, `cutLoose` | pushed off, hauled up, lowered away, string cut | start; `cutLoose`: the floor |

| Transition | Say this with it |
|---|---|
| `curtain` 1.8 s | an act ends, a new one starts |
| `flies` 1.4 s | the same company, a new place |
| `wings` 1.3 s | meanwhile; the next in a row |
| `turn` 1.6 s | the other side of the story: how it really works |
| `spot` 1.6 s | suspense, one thing matters. `spotOut: [x, y]` on the old scene, `spotIn: [x, y]` on the new one |
| `under` 1.3 s | go down to the cause |
| `tide` 1.8 s | time passes |

Sounds: `slide-wood1..3` (shoves), `rope-creak1..3` (hauling, weight), `wood-knock1..3` (nail, tap, stuck), `pulley` (up, down), `curtain-run` (rings on a rail), `trap-thud` (a lid, a landing), `lamp-clank` (lever, lamp), `oil-drip`.

## Moods (`"mood"` in film.json)
`gaslight` (default): red cloth, gold, sea green. Warm, a premiere. `frost`: blue cloth, bone, pale gold. A winter night, calm or serious. `harlequin`: green cloth, yellow, peach sky. A spring comedy.
In every mood `C.alarm` (orange) is the trouble and `C.gold` is the good thing.

## How software becomes things here
| In the product | On this stage |
|---|---|
| a new feature | opening night, a new sign let down on strings |
| a blocked step | a trapdoor that sticks |
| an old policy | a luggage tag tied to the machine |
| a bug fix | two drops of oil on a rusty hinge |
| an integration | a rope over a pulley: pull here, it moves there |
| background jobs | the crew behind the scenery |
| permissions | a key on a hook, a lock on a wing |
| a notification | the prompter's bell |
| import, migration | crates slid from one wing to the other |
| users | the guest on stage, the heads in the dark |

## The user's mascot
Make it one more card actor: `cutout("images/x.png", 380, { border: 9, color: C.paper })` in a `piece` with a short slide under the feet, and `s.sway` of 1 degree or less. To make it belong, print it: `{ border: 9, color: C.paper, inks: [C.ink, C.paper] }`, and no `dots`. In the audience: `flat: C.house`. The shadow falls up and behind, because light comes from below. Let the mascot replace Tuppence; two narrators fight.

## The sound of it
Small pit band: upright piano, clarinet, pizzicato strings, tuba or bass, brushes; a music box for `frost`. Tempo 92 to 112, or a waltz near 140. Leave room for the wood. `curtain-run` sits near 5 kHz, `pulley` near 4 kHz and `lamp-clank` from 2.5 to 4 kHz, so keep cymbals, shakers and glockenspiel quiet there. Slides and creaks live from 0.5 to 2.5 kHz, under the voice: keep them short.

## What makes it look fake
- An actor that floats, bends or walks by itself. It moves on a slide, rod or string, and somebody or something pushes it.
- Shadows that fall down. A sun that glows. Smooth gradients in place of cut lines. A naked edge of a drop or wing, or a stage with nothing in front of the actors.
- More than six words on stage. A sign that hangs perfectly still. All things breathing at the same speed.
- Too many frontal wide shots: with the arch in every scene it becomes a border, not a place.

## Make the next film look different
- Never show the arch: play it all backstage, under the floor, up in the flies between ropes and sandbags, or from the back row.
- Change the drop and the wings: `night` with `house`, `hills` with `rocks`; a moon in place of the sun; another mood.
- Change the company: `dame` as the lead, Gus as narrator, or an empty stage where only machinery acts.
- Begin in the dark with `spot`, or with the stage half built and flats that `tipUp`. End on an empty stage and one lantern. Draw a new `flatBack` shape or a new prop with `plate()` for the one object the story is about.
