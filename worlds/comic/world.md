# Midnight comic
It feels like a night city torn out of an inked comic: black, wet, loud, and one yellow window still awake.

**Fits:** outages, attacks, races against time, detective work (finding a bug), a person who says no, before and after. **Does not fit:** calm explainers, gentle family stories, long lists of features, anything that needs exact charts or real screens.

## The rules of the hand
- Light comes from the upper left. `form` makes lines thin there and fat at the lower right. Never turn a shape with CSS more than 20 degrees, or its shadow lies.
- Three values per picture: black, one middle color, one bright color. `hot` is for danger or for the hero, never for both in one shot.
- Each scene is a page: 1 to 3 panels on bare paper, never the same size, never square. Let one thing step over a frame (`out`).
- Colors: `C.ink paper night deep light hot skin box`. No others.
- Action above y 900. The narration box sits at the lower left, on the paper.

## Helpers
| Helper | Gives |
|---|---|
| `form(pts, { fill, w, shade:"dots\|hatch\|ink", by, core, seed, line, inside, tone })` | an inked shape; third value 1 in a point = sharp corner; a list of outlines melts into one body |
| `flat(pts, color)`, `brush(pts, { w, color, ends:"both\|in\|out\|none" })` | a silhouette; one brush stroke |
| `limb(points, widths)`, `box4(x, y, w, h, jitter)`, `quad(pts)` | outlines to give to `form` |
| `put(x, y, k, art, { flip, rot, id, cls, origin })`, `art(inner, { id })` | places a drawing; wraps drawings into a full stage picture |
| `tone(color, 1\|2\|3\|"h"\|"x")`, `wash(x, y, w, h, { color, from, to, angle, at })`, `plain(color)` | printed dots or hatching as a fill; dots that grow; a flat ground |
| `panel([4 corners], planes, { id, out, z, fill })`, `plane(depth, html)` | a tilted window; its planes: 0 far, 1 action, 1.5 close |
| `pan(s, "#panel", { x, y, zoom, rot }, { at, for })` | the camera inside a panel; `rot` 2 to 4 makes a nervous shot |
| `sfx(x, y, "KNOCK", { id, size, fill, grow, arc, rot, second })` | a sound word cut by hand (A to Z, 0 to 9, ! ?) |
| `balloon(x, y, w, h, words, { id, tail:[x, y], shout, size })`, `sign(x, y, w, h, words)` | speech; a painted board |
| `burst(x, y, r, { fill })`, `speed(x, y, { r0, n, color })`, `streaks(x, y, w, h, { rot })`, `splat(r)` | a blow; lines that point at one thing; motion; spilled ink |
| `tower(x, base, w, h, { side, pinch, lit, seed, roof:"tank\|mast\|vents" })`, `windows(quad, cols, rows, { lit })` | a building; its lights have the classes `lit0` to `lit5`, so parts of a city can go dark |
| `clockTower(x, base, w, h, { hour, min, id })`, `moon(x, y, r)`, `cloud(x, y, w)`, `steam(x, y, h, { id })` | hands are `#id-h` and `#id-m`; night things |
| `kitchen(x, base, k, { id })`, `planks(x, y, w, h, { boards })` | the shop: `#id-shutter` y 0 open, 154 shut; `#id-glow` its light. A door, close |
| `figure({ pose, shirt, legs, hair, prop, flat, rim })` | poses: stand phone knock offer halt run sit slump cheer. Hair: short bun long cap hood hat. Prop: phone bag bowl. `sit` needs a step or crate about 75 high under it |
| `crowd(x, y, w, { rows, k, phones, rise, id })` | backs of heads, rows `#id-0` and up |
| `rosa({ mood, pose:"door\|arms\|halt", id })`, `face({ mood })` | the hero from the belt up; moods worried firm shout calm tired |
| `phoneHand()`, `palm({ thumb })`, `fist()` | very close hands |
| `blot(x, y, k, { id, pose:"sit\|walk\|point\|sleep", flip, ground })`, `alive(s, "#blot")` | the narrator, a cat with a wet brush for a tail; breath and voice |
| front hand of a `figure`, at scale 1 from its feet | stand 40,-182. phone 66,-276. knock 120,-372. offer 102,-246. halt 138,-336. run 124,-282. sit 72,-116. slump 48,-148. cheer 74,-446 |
| `poses(s, { "#a": 0, "#b": "wait" })` (or `s.only` to go back and forth), `strike(s, "#hand", at, { dx, n, every })`, `shake(s, sel, at, { px, n })` | held drawings that replace each other; a hit on the word; the blow runs through |

`art`, `sign`, `balloon`, `panel`, `plane`, `sfx`, `wash`, `plain`, `steam` and `blot` give blocks: put them side by side, never inside `art(...)` or `put(...)`. The drawing helpers (`put`, `figure`, `face`, `burst`, `ring` and the rest) are SVG and go into `art(...)`.

Dark hair, trousers and coats vanish on dark grounds: give the figure a light patch behind it, or `rim`. A new full panel is never quite straight, so hide the old one 0.2 s after the new one lands.

## Moves
| In | Use | Out | Use |
|---|---|---|---|
| `slam` | a panel or a wall, `from` a side | `snatch` | pulled off the page, `to` a side |
| `thud` | heavy, falls and squashes | `gulp` | swallowed, for small things |
| `pop` | a sound word, not more than half of all | | |
| `snap` / `stepout` / `scrawl` | a balloon / a figure leaves its frame / drawn by a brush | | |

## Transitions
| Name | Seconds | Means |
|---|---|---|
| `slash` | 0.9 | somebody says no, a hard turn |
| `page` | 1.2 | time passes, new chapter |
| `punch` | 1.0 | a blow, crash or alarm |
| `whip` | 0.8 | meanwhile, somewhere else |
| `window` | 1.4 | we go inside. Give the new scene `aim: [x, y]`, a black spot in the old one |
| `strips` | 1.1 | all at once, a plan falls to pieces |
| `tail` | 1.7 | Blot paints it away: new subject |

**Sounds** (all CC0): `knock1` to `3`, `switch1` to `3` (lights), `brush1` to `3` (marker), `slam1`, `punch1`, `splat1`, `slash1`, `page1`. Change `rate` from 0.6 to 1.2 to get more from each.

## Moods (`"mood"` in film.json)
`sodium` blue night, yellow light, red danger (default). `rain` green harbor, for a mystery or slow search. `dawn` mustard sky, teal walls, for the morning after or a win.

## Software becomes a thing
Server: the night kitchen. Request: a knock. Retry: the same hand, harder. Rate limit: a palm, or a doorman. Queue: people along the wall. Outage: the shutter falls, windows go dark. Cache: bowls ready on the counter. Log: wet footprints. Bug: a hole in the fence. Password: a key under a flowerpot. Deploy: new shutter carried in before dawn. Backup: a second kitchen across the street. Message: a paper on a brick.

## A mascot from the user
`cutout("images/x.png", 420, { border: 12, color: C.paper })` keeps its colors and gives it a light rim, like Blot, for dark places. On bare paper use `color: C.ink`. `flat: C.ink` for a silhouette in a window. `inks: [C.ink, C.light], dots: 9` prints it. Use it in place of Blot, on bare paper, with `flat(ring(0, 0, 150, 14, 0.12))` as its shadow. Not all three looks in one film.

## The sound of it
Upright bass, brushes on a snare, muted trumpet, a dry low piano; 88 to 104 beats a minute, or half of that for `rain`. Knocks and brushes fill 1 to 6 kHz and the switches lie above that: keep cymbals, shakers and bright strings out. Leave one second of silence before the biggest word.

## What makes it look fake
Even line width. Equal panels. A sound word on every hit. Dots over everything. Gliding people: they snap in 2 or 3 drawings. White on dark blue text in place of a picture. A face larger than the panel with no hand or prop. More than one `punch` in a minute.

## Make the next film different
1. Change the place: harbor, night train, laundromat, roof garden. Build it from `form`, `planks`, `windows`; do not use `kitchen` again.
2. Change mood, hero (own shirt, hair, prop) and the angle: straight down, from the floor, through a keyhole.
3. Start on a very close shot in place of the city, and end on a different thing than lights.
4. Pick other transitions: the sample uses punch, slash and page. One film needs three or four.
