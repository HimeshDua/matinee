# Shadow theatre
It feels like an old lamp behind a cloth: black jointed card puppets, lace cut with small scissors, tissue scenery that gets lighter with distance, and one lamp color per scene.
**Fits:** a mystery, a search, a rescue, a mix-up, a quiet repair, a story with one hero and a clear before and after. Night work, security, anything about doors, keys, messages and waiting.
**Does not fit:** stories that need many colors or real screens, long lists of features, numbers and charts, fast loud launches.

## How a scene is built
Give each scene a lamp: `light: { lamp: "calm" | "trouble" | "search" | "joy", x, y, r }`. x and y are where the light is brightest: put the main shape there. Go from back to front: two or three `tissue(...)`, `layer(1, svg(1920, 1080, ground()))`, puppets with `put(...)`, one blurred thing at the edge with `layer(1.4, baked(...))`, then `narrator(x)`. Feet stand on `FLOOR` (900). The black playboard with the caption starts at 928.

## Helpers
| Helper | Gives |
|---|---|
| `put(x, y, drawing, {id, cls, scale, rot, flip})` | a movable thing. 0,0 of the drawing is its foot, or its hook if it hangs. It is a block: beside `svg(...)` in the layer, not inside |
| `at(x, y, drawing, scale, rot)` | places a drawing inside another drawing |
| `joint(cls, x, y, rot, drawing)` | a part that turns at a pin: `s.tween("#id .cls", { rot })` |
| `card(outline, holes)` | black card with cut holes. `hole.dot leaf diamond petals slot cut`. Two holes must not overlap: they fill each other |
| `limb(x1, y1, r1, x2, y2, r2)`, `bones([[x, y, r], ...])`, `wire(d, w)`, `gel(d)`, `lit(d)` | an arm shape, a bent one, a thin line, colored film (rare), a lit spot |
| `tissue(depth, shade, drawing, {blur, seed, id})` | a far plane. depth 0.2 to 1 for the camera, shade 0.12 (far) to 0.75 (near) |
| `baked(x, y, w, h, drawing, {blur, shade, seed})` | one soft still picture. No text and no `var()` inside |
| `hills({y, amp, seed})`, `town({y, low, high, seed})`, `ground(y, {kind, seed})` | land, roofs, floor: `cobble`, `grass`, `plank`, `plain` |
| `tree(h, {kind, seed})`, `branch(len, {seed})`, `moon(r)`, `cloud(w, seed)` | `lace`, `bare`, `poplar`, `pine` |
| `wall({from, top, teeth, stones, seed, arch})`, `archD(x, y, w, h)`, `gate(w, h)` | a town wall, an arch as a hole, a two-leaf lace gate (parts `.leafL .leafR`) |
| `person({size, flip, hair, hat, dress, lace, belly, beard, head, pose, hold, holdBack, rod})` | a puppet, 480 high. `head: 1.35` with a small size is a child |
| its choices | hair `bun braid short curls none`, hat `cap top straw hood scarf crown none`, dress `coat gown robe jacket smock`, lace `leaf dot diamond stripe none`, beard `mustache long none` |
| `POSES` | `stand walk wait tired knock reach carry point cheer bow think shrug`, or your own angles: 0 hangs down, -90 points forward, -170 up |
| puppet parts | `.head .body .armF .foreF .armB .foreB .legF .shinF .legB .shinB .heldF .heldB .braid` |
| `openHand()`, `pinchHand()` | very large hands for close shots |
| `narrator(x, {flip, size, id})`, `liveKnuckles(s, "#kn")`, `perk(s, "#kn", when)` | Knuckles, a dog made by a hand: breathes, talks with the voice, pricks an ear |
| `cat() bird()`, `key({bow, bit, len}) lantern({on}) letter(w) basket() suitcase() balloon() kiteTail(n)` | animals, things to hold. bow: `clover heart ring crown` |
| `sign(w, words, {size, cord}) lampPost(h) ladder(h) trunk() bell() hourglass() web(r) hook(cord)` | things that stand or hang |
| `night(x, y, {id, r, shade})` | darkness with a round of light in it. Move it with the lantern |

Actions: `pose(s, id, "reach", {at, for})`, `walk(s, id, {at, x, steps, for, with, arms, sound})`, `knock(s, id, {at, times, gap})`, `openGate(s, id, {at, for})`, `dangle(s, id, {at, turn, for})`. Use `pose` to turn arms: it also keeps held things hanging straight. After a walk, `x` is counted from the first place.

## Moves
| In | Looks like | Out | Looks like |
|---|---|---|---|
| `stick` (default) | pushed in on a rod, rocks. `from`, `dist` | `yank` (default) | pulled off on the rod. `to` |
| `near` | huge and pale at the lamp, then small and sharp | `away` | back to the lamp |
| `rise` | up from behind the board | `sink` | down behind it |
| `hang` | let down on a cord, swings | | |
| `flap` | scenery folds up from the floor | | |

## Transitions
| Name | Time | Means |
|---|---|---|
| `crank` (default) | 1.5 | the panorama rolls: same day, next place |
| `swing` | 1.4 | the lamp swings: time passes, or somewhere else |
| `hand` | 1.5 | a hand covers the light: it ends or goes wrong |
| `part` | 1.3 | tissue drawn apart: we look behind it |
| `curtain` | 1.8 | a new day, a new chapter |
| `match` | 1.6 | dark, then a match: a fresh start, the idea |
| `passer` | 1.4 | someone walks past: meanwhile, another person |

Sounds: `knock1 knock2 knock3`, `step1 step2 step3`, `key1 key2 key3`, `card-slide`, `cloth-sweep`, `gate-creak`, `crank`, `match`. Moves and actions already play theirs. In a crowd let one person have steps, the others `sound: false`.

## Moods (`"mood"` in film.json)
`lantern` (default): oil lamp, amber, ember red, bottle green, gold. `moon`: blue-green night, pond green, steel blue, peach dawn. `meadow`: leaf green, ochre, teal, rose. The playboard edge is `"board": "lace" | "rope" | "grass" | "plain"`.

## Software becomes a thing
Login: a gate. Password or token: a key. Server: a watchman's hut or mill. Database: a trunk or a wall of hooks. Message: a letter carried by a bird. Error: a door that will not turn, a cut rope. Queue: people in line. Old data: a cobweb. Timeout: an hourglass. Alert: a bell. Release: the curtain goes up. Search: a lantern along a wall. Copy: two keys with the same teeth. Bug: a moth at the lamp.

## A mascot of the user
`cutout("images/x.png", 420, { flat: INK })` makes it a black shadow. INK is the card color, so it belongs at once. Choose a pose from the side with ears, arms or tail free of the body: only the outline is left. If people must know its colors, show it once in color with `{ border: 8, color: INK }`, like a painted slide, then as a shadow. Do not use `inks` or `dots` here.

## Sound and music
Small and close: clarinet, bassoon, plucked cello, celesta or music box, harmonium, soft frame drum. 66 to 76 beats a minute, up to 90 for a happy chapter. Keys, the match and the crank fill 5 to 10 kHz: no shakers, hats or bright bells there. Knocks and steps sit near 1 to 3 kHz: leave gaps for them.

## What makes it look fake
Grey instead of black in front. Two black things touching, so nobody can read either. Faces from the front. White eyes. Color on the puppets. Limbs that bend like rubber. All planes equally sharp. A puppet in front of a dark wall: black needs light behind it. Bare light with no scenery.

## Make the next film different
Change at least four: the mood, the playboard, the place (harbour, forest, rooftops, kitchen, inside a clock), the floor, how close the camera is, the narrator (draw a hand bird or a paper moon instead of Knuckles), the transitions, the lace. Do not use a gate, a queue at a door or a wall of keys again. Try one scene with only hands, and one with a tiny figure under a huge tree.
