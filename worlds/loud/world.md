A street poster campaign that moves: giant letters that fill the frame, flat strong inks, hard cuts on the voice, and one paper cut-out who has to live between the letters.

**Fits:** a launch ("out now"), a release, a list of facts, a dare, a joke with speed. Best under a minute.
**Does not fit:** soft or sad stories, long sentences, how it works inside, a film where people must read captions all the time.

## Helpers
A scene has `draw: poster` and `shots: (s) => [[start, (x, t) => {...}], ...]`. Each shot paints the whole picture until the next one starts. `t` and `start` are seconds of the scene, `s.time("cue")` gives them.

| Helper | What it makes |
|---|---|
| `field(x, colour)` | the flat ground. First line of every shot |
| `word(x, "BREAD", X, Y, W, H, colour, (i) => ({ sx, sy, rot, dx, dy, bend, rim, col }), gap)` | a word that fills the box edge to edge, each letter an object that stands on its foot. Return `null` and the letter is gone |
| `small(x, "Sorry.", X, Y, size, colour, "center")` | small type, for the dry line |
| `cam(x, zoom, fx, fy, rot)`, `shake(x, t, [[when, px]])` | camera and hits |
| `dots(x, X, Y, R, colour, { step, max })`, `burst(x, X, Y, r, colour, { n, rot })` | coarse halftone; a hand-cut star |
| `scraps(x, t, at, X, Y, colours, { n, power })` | thrown paper |
| `person("cheer", { pose, wear, hair, mood, build })` | a figure from the Cast, printed in three inks. One name for each pose, at the top of scenes.js |
| `figure("host", "images/host.png", {...})` | your own cut-out instead |
| `host(x, name, { X, Y, k, rot, lean, head, arms, brows, sx, sy, tint, flip, line })` | puts it on the poster. `X, Y` = the feet, `k` = size, `tint` = another colour of clothes |
| `thing(x, w, h, draw, { X, Y, k, rot, line })` | a prop of your own with the same white rim |
| `shade(x, X, Y, r)` | a flat shadow under the feet |
| `prog inE outE ioE backE ring land mix` | time. `land` is 1 at the contact and rings out |

## Moves, transitions, sounds
| Move | How | Contact |
|---|---|---|
| Drop | `cam` from 2.6 to 1 with `inE`, letters squash with `land` | the end of the zoom |
| Shove | one field pushes the other out, the word in it gets narrow | the frame edge |
| Rise | `sy` from 0 with `backE`, one letter after the other | the last letter |
| Shutter | letters fall from above, 0.02 s apart | the floor |
| Sold out | letters fly off one by one, return `null` after that | each letter |
| Stand on it | the host lands on a letter, that letter gives way most | the feet |

The only transition is `cut`. Cut on the first sound of the word, about 0.04 s early. No shot longer than 1.5 s, except the stop.

Sounds: `slam1`, `punch1`, `stamp1..3` (letters), `slash1`, `rip1..3`, `sheet-land1..3` (paper), `trap-thud` (a landing), `switch1` (the stop). One sound for each scene change is enough: the voice and the drums do the rest.

## Moods (`"mood"` in film.json)
`tomato` (default): red, cream, black, acid yellow, blue clothes. `pool`: blue, yellow, orange clothes. `lime`: lime, pink, violet clothes.
In every mood `INK.pop` is for the one word that counts.

Set `"captions": false` in film.json (or `captions: false` in a scene) when all words stand on the poster, and `"pace": "lively"`. When captions stay on they are a strip of tape at the foot: keep small words above y 960.

## How software becomes things here
| In the product | On this poster |
|---|---|
| a release | the word itself lands |
| faster | the letters lean, the shots get shorter |
| many fixes | one word printed again and again until it covers the wall |
| something removed | a letter is torn off, the word still works |
| a limit | the word does not fit in the frame |
| a customer | the cut-out who looks over the letters |

## The user's figure
Optional. Three pictures as in the picture recipe of `references/worlds.md` ("Pictures from an image model"): **front view** with the arms up, **deadpan** in exactly the same pose and size, and one **with a prop**. Whole body, cut out as PNG, about 1500 x 1850. Then, in its pixels:
`figure("host", "images/host.png", { cx: 741, feet: 1757, neck: 520, arm: [553, 931, 1000], brows: [[668, 746, 336, 324, 300], [768, 838, 322, 346, 300]] })`
- `cx` middle between the feet, `feet` the soles, `neck` the collar.
- `arm`: x where the left arm leaves the body, x where the right one does, y under which nothing belongs to the arms. Now `arms: [80, 80]` lifts both hands.
- `brows`: for each eyebrow from x, to x, its height at both ends, and its top edge. `brows: [15, 0]` lifts one.
- `cloth: "images/host-cloth.png"`: the same picture with only the clothes, in light grey. Then `tint` works.

## The sound of it
Drums first: a dry kit, claps, a fat bass, one stab for each big word, 110 to 128 a minute. The kick sits where the letters land. Stop everything for the small word, music included.

## What makes it look fake
- Letters that float in and fade. They drop, shove, fall over, get squeezed.
- Words with air around them. Fill the frame, or be very small. Nothing in between.
- More than two words in a shot, or more than three inks.
- Soft shadows, gradients, glows. This is ink on paper.
- A figure that only stands beside the word. It stands on it, hides behind it, holds it up.

## Make it your own
**Change for each film:** the palette (a mood, or six inks in `MOODS`), the place (a poster wall, a ticket, a shop window, a bus side: put its edge or its paste-up seams into `field`), the props (two or three things of this story with `thing`), the type (`googleFonts`, `fonts` and `FACE`: one very heavy face with character; a condensed one, a round one or a slab gives another film). Then pick other moves than the last film did, and another last picture than one small figure on cream.
