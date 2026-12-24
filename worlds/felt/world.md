It feels like a sewing box that belongs to somebody kind: wool you could stroke, and every fix is a stitch you can see.

**Fits:** care, health, food, crafts, schools, small shops, family money; stories about joining, mending, holding, keeping things together. **Does not fit:** speed, danger, large machines, night chases, anything cold or exact. For numbers use a few buttons to count, never a chart.

## Helpers
Everything is a string for `draw`. x, y is the top left unless a line says otherwise. Colors come from `MOOD`: ground, floor, deep, ink, cream, one, two, soft, trouble, person, thread, wood. `thread` is the loud one: keep it for the thing the film is about.

| Helper | What you get |
|---|---|
| `felt(path, color, { stitch, inset, len, gap, tw, sew, puff, lift, fuzz, seed, k, x, y, soft })` | one piece of cut wool. stitch: a color. sew: true for `sewOn`. puff 0 to 0.8 stuffs it, lift is the shadow, soft blurs it (foreground) |
| `cutRect(w, h, { round, seed, wob, x, y })`, `disc(r, x, y, seed, r2)`, `strip(w, l, w2)` | paths for felt: a cut square, a round, an arm or strap |
| `satin("WORD", { size, color, width, live, id })`, `satinWidth(word, size)` | fat sewn capitals and digits, `size` high; its length |
| `satinPath(path, { width, color })`, `seam(path, { color, w, len, gap, live, id })`, `handStitches([[a, b], ...])` | a filled band (heart, arrow), a running stitch, single stitches |
| `sew(s, "#id", { at, for, unpick, quiet })` | sews a `live: true` satin or seam with a needle in front. One or two at a time |
| `yarn("id", { width, color, cord })`, `strand(s, "#id", (t) => points, { at, to })` | a free thread or a thick cord, and its shape at every moment |
| `slack(a, b, { sag, at, load, wide })` | `{ points, on(u) }`: a line with a weight on it, for `strand` and for what hangs on it |
| `button(r, color, { x, y, holes, thread })`, `pin(color, { x, y, len, turn })`, `needle(len)` | middle at x, y; the pin sticks in at x, y; the needle has its tip at 0,0 |
| `spool(w, h, color, { x, y, soft })`, `tape(w, h, { color, ends })`, `hoop(r)`, `scissors(size, { open })` | reel; woven tape for labels; embroidery hoop and scissors around 0,0 |
| `zipLine(length, { open })`, `zipPull({ x, y })` | half a zip and its slider |
| `pocketBack(w, h, color)`, `pocketFront(w, h, color)` | draw what falls in between the two |
| `hanging(x, y, w, h, color, html, { id })`, `quilt(cols, rows, size, colors, { x, y })` | a cloth on a rail; a patchwork |
| `room({ wall, floor, line })`, `table(top)`, `windowOn(x, y, w, h)`, `lamp(x, y, size, { id, soft })`, `plant(x, y, size, { id })`, `armchair(x, y, { color, size })` | sets. armchair gives `.back` and `.front`: draw the person between them |
| `pim(x, y, { size, id, flip, eyes })` | Pim, the teller, a hedgehog pincushion, feet at x, y. `s.talk("#pim-in")`, `s.sway("#pim-in")`, point with `#pim-arm` |
| `dog(x, y, size, {kind, colors, tag, tilt, id})` | `hound` or `terrier`, feet at x, y. The pattern for other animals: same order, other outlines |
| `doll(x, y, { id, size, coat, skin, hair, style, face, armL, armR, apron, scarf, sit, only, handL, handR })` | a person, 560 high, feet at x, y. Skins in `SKIN`. style: bun, bob, curls, short, scarf, cap. face: calm, glad, worry, tired, shut |
| `reach(s, id, "R", x, y, { at, for, bend })`, `walk(s, id, dx, { at, for })`, `palmAt(s, id, "R", t)` | the hand goes to a point; steps to dx from where it was drawn; where the palm is |
| `hand({ skin, sleeve })` | a big hand for close shots, pinching at 0,0, from the right |
| `flat(html)`, `tone(color, -1 to 1)`, `linen(color)` | many still pieces as one picture (faster); darker or lighter; the weave as a css background |

In `lamp`, `plant`, `armchair`, `pim`, `dog` and `doll` the size is a factor: 1 is normal, 1.25 a quarter larger. In `satin`, `scissors` and `quilt` it is pixels.

A person at a table: `doll(.., { only: "body" })`, then `table()`, then the same place with another id and `only: "arms"`.

## Moves, transitions, sounds
| Move | Use | Contact |
|---|---|---|
| `lay` (usual way in) | let go, lands flat, is patted | 0.36 s |
| `sewOn` | a needle runs round the edge. Felt needs `stitch` and `sew: true` | 0.26 s, done at 1.6 s |
| `press` | button or pin pushed in | 0.2 s |
| `dangle` / `unroll` / `tuck` | down on a thread / tape runs out / slides from behind (`from`) | 0.45 / 0.05 / 0.08 s |
| `pullAway` (usual way out), `unpick` | a thread takes it; the stitches go, one side drops, it falls | ends at 0.7, 1.5 s |

| Transition | Time | Says |
|---|---|---|
| `zip` | 1.5 | it was there all the time: a reveal, a solution |
| `patches` (usual) | 1.6 | many small parts make a new whole: next topic |
| `pull` | 1.6 | because of this, that: one thing brings the next |
| `turn` | 1.4 | the other side of the story: but, then |
| `ribbons` | 1.8 | curtain: a new chapter |
| `hoop` | 1.7 | look closely: into a detail |

| Sound | Is |
|---|---|
| `needle-pull1 to 3`, `thread-pull1` | a stitch, a thing sliding on a line; a long thread drawn through |
| `thread-snap1`, `button-click1, 2`, `hoop-tap1`, `zip-open1` | the break; a button; wood; the zip |
| `felt-pat1 to 3`, `cloth-lay1`, `cloth-swish1` | something soft lands; a cloth lands; a cloth moves |

## Moods (`"mood"` in film.json)
`hearth` (first): terracotta, mustard, bottle green, turquoise thread. `midnight`: deep blue, ochre, wine, orange thread, for worry, evening, quiet. `orchard`: sage, butter, coral, cerise thread, for spring, children, food. Use `MOOD.x`, never a fixed color, and all three work.

## Software things as objects
1. calendar: a quilt, a button for every visit. 2. invoices, a database: a cloth with a deep pocket. 3. a connection: a thread between two cloths; a sturdy one: a cord. 4. a record: a name tag clipped on that thread. 5. a bug: the thread snaps, a seam opens. 6. a fix: a darning made of `handStitches`. 7. login: a button that fits one hole. 8. a filter: a hoop held over the cloth. 9. a new feature: a patch sewn on. 10. deleting: `unpick`. 11. a backup: the same patch on the back of the cloth (`turn`). 12. waiting jobs: spools on a shelf. 13. settings: pins moved on a pincushion.

## A mascot of the user
Make it an iron-on patch: `cutout("images/fox.png", 420, { border: 16, color: MOOD.cream })` on a felt `disc` or cloth with `stitch: MOOD.thread`, brought in by `sewOn` on the felt. No `inks` or `dots`: wool is not printed. Let it stand in place of Pim, or on Pim's cloth, with `s.talk` and `s.sway`.

## Sound of it
Ukulele, glockenspiel, soft clarinet, brushed drums, tuba, 92 to 100 beats; for `midnight` felt piano and low clarinet, 70 to 80. Needles, swishes and the zip already live between 3 and 6 kHz: no shakers, no hi-hat, keep the glockenspiel under them. Buttons are tiny, so leave a gap for the one that matters.

## What makes it look fake
Text set in a font on felt (use satin; only the caption tape is type). Stitches on every edge: leave a third plain. Straight edges and equal gaps. Light from the right. Felt that changes size a lot: fibres must stay the same length, so draw it at its final size. Pieces lying in a row like cards: overlap, crop, turn by 1 to 3 degrees. A thread that is straight and stiff. The loud thread color on ordinary things. More than about 60 loose pieces moving: use `flat`.

## Make the next film look different
Take another mood. Stay on a table seen from above (the usual ground) for a whole film, with hands and tools and no people. Or inside a coat: lining, pockets, labels. Or one long scarf that the camera follows. Tell it with `hand` only, or with Pim very close. Replace the salon wall: do not reuse the quilt left, pocket right picture. Let the thread be something else: a river, a road, a phone line, smoke. Begin with `ribbons`, or with an empty cloth on which the first word is sewn with `sew`.
