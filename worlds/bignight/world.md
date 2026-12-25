A cartoon launch show in a real hall: a round stage, a curved screen wall that plays along with every word, a crowd with phones, and a host who comes up through the floor.

**Fits:** a film about a person or a team, a friendly roast, an award, a welcome, a week with many wins, anything that should make people laugh.
**Does not fit:** bad news, security incidents, long calm explanations, exact screens, a story without a hero.

## Helpers
Everything is painted on one canvas for each scene: `draw: () => CV("cv-1")`, then `s.tick((t) => Show.render(x, { t, ... }), { at: "start", step: 0 })`. Stage units: 1920 wide, feet on the floor at `y` 640 (back) to 750 (front edge), middle at `x: 960`. The wall is a flat picture of 2200 x 760.

| Helper | What it makes |
|---|---|
| `Show.render(x, { t, cam, shake, tint, led, ledA, hall, grey, floor, wall, wallLight, grow, pools, beams, haze, behind, mid, front, aud, flash, bloom })` | the whole picture. `wall(w)` paints the screen, `mid(z)` the stage, `front(z)` what flies before the lens. `hall: [left, right]` 0 to 1 |
| `...party(t, {...})`, `...silence(t, {...})` | the show in full light; the grey hall where nobody moves. Spread one into `render` and change what you need |
| `cues(s, ["fresh", "name"])` | the seconds of your cues |
| `track(t, [[0, 0, {...}], [when, seconds, {...}, EZ.back]])` | keys for the camera: `d` (dolly, 0 to 2), `zoom`, `px py`, `tx` (sideways, with depth), `roll` |
| `kick(t, [[when, px]])`, `drift(t, a)`, `ring`, `ringc`, `ramp`, `sst`, `EZ` | hits, a hand-held camera, and easing |
| `Show.host(z, "host", { x, y, h, lift, pose, dress, lid, bot, clip })` | the host. `pose`: `arm fore hand wave head lean crouch sy brow` in degrees, up is plus. Without a picture the robot plays the part |
| `Show.bot(z, { x, y, h, mood, look, armL, armR, talk, walk, hold, dress, lamp })` | the robot. `mood`: `calm happy sad sleep wow wink think flat`. h 90 to 150 as crew, about 260 as the host |
| `Show.sprite(z, picture, { x, y, h, rot, sx, sy, bend })` | a second person or a mascot from a picture |
| `Show.thing(z, { x, y, h, lift, rot }, draw)` | any prop you draw yourself, with shadow and reflection. Feet at 0,0, 100 units high |
| `Show.word(w, "Hi", x, y, w, h, o)`, `Show.letters(...)`, `Show.slam(...)` | a word that fills a box; letter by letter; a word that hits on its cue |
| `Show.wash(w, t, a, b, c)`, `Show.rays(w, t)` | moving colour and slow rays for the wall |
| `Show.trap(z, x, y, open)`, `clip: Show.hole`, `Show.dust(z, x, y, since)` | the trapdoor, the clip for the one who jumps out, dust at the landing |
| `Show.confetti(z, since, "back" or "front")` | two cannons. Call it once in `mid` and once in `front` |
| `Show.sweep(t, colours, a, n)`, `ARMS`, `tempo(bpm)` | beams that sweep; phones and hands for `aud.arms`; the crowd hops on your music |

## Moves, transitions, sounds
There are no `s.enter` moves here: every move is a function of `t`. These are the ones that work.

| Move | How | Contact |
|---|---|---|
| Out of the floor | `trap` opens 0.2 s early, `lift` from below 0 to 165, fall, `sy` with `ringc` | the landing |
| The lost spotlight | dark, one beam, `track` over an empty spot, a head in the crowd (`aud.spot`), the middle | the middle |
| The wall answers | each word gets its own picture: split, shutter, slam, count | the cue |
| The dead stop | from `party` to `silence` in one frame, time almost stands, the host looks at us | the cut |

| Transition | Say this with it |
|---|---|
| `cut` | the usual one, on a word |
| `blackout` 0.7 s | next act, or a joke that needs dark |
| `heads` 0.9 s | the crowd jumps up: later the same night |

Sounds: `lamp-clank` (lamps on), `switch1..3` (lamps off), `curtain-run` (doors, a wall that opens), `trap-thud` (landing), `slam1`, `punch1` (words), `place1..6` (things that land), `cloth-sweep` (things that fly off). The crowd: `crowd-roar`, `crowd-roar2` (short), `crowd-woo`, `crowd-clap`, `crowd-laugh1` to `3` (`crowd-laugh1s`, `crowd-laugh2s` are short), `crowd-chuckle`, `crowd-gasp1`, `crowd-gasp2`, `crowd-ooh1`, `crowd-ooh2`, `crowd-aww`, and `snare-roll`, `party-pop`, `needle-scratch`. How to use them: "A live audience" in `references/sound.md`.

## Moods (`"mood"` in film.json)
`sunset` (default): coral, orange, sun yellow, host in teal. `lagoon`: green and blue, host in red. `velvet`: raspberry and pink, host in mustard.

## How software becomes things here
| In the product | On this stage |
|---|---|
| a release | the wall opens like a door |
| many small fixes | things that rain on the stage and pile up |
| a number | a count on the wall, with that many things in front of it |
| agents, background jobs | small robots who carry, sweep and fall asleep |
| a bug | one lamp that flickers, a robot who presses the wrong switch |
| an outage | blackout, one torch |
| customers | the crowd and what their phones show |

## The user's figure
Optional. Three pictures, made as the picture recipe in `references/worlds.md` says ("Pictures from an image model"): **front view** with both arms up and out, **deadpan** in exactly the same pose, position and size, and one **with a prop** that belongs to the story. Whole body, feet on one line, soft light from the front, flat green ground, cut out as PNG. 1200 to 1900 px high is enough.

Put them in `images/` and name them at the top of scenes.js. The names must stand there, so that they get packed:
`figure("host", "images/host.png", { feet, neck, shoulder, elbow, wrist, eyes, eye, brow, cloth })`

Open the picture and measure in its own pixels, each as `[x, y]`:
- `feet`: between the shoes, on the soles. `neck`: middle of the collar. These two are a must.
- `shoulder`, `elbow`, `wrist`: of the arm on the right side of the picture. The other one is mirrored, so the figure must stand straight. Leave them out for a pose with a prop: then the body bends and the arms stay.
- `eyes: [[x, y], [x, y]]` with `eye: [half width, half height]` lets it blink. `brow`: middle of one eyebrow.
- `cloth: "#hex"`: the colour of the clothes now. Then `dress: "#d6336c"` in `Show.host` gives them another colour.

Test with `pose: { arm: 20 }`, `{ arm: -20 }`, `{ head: 10 }`, `{ crouch: 1 }`. A tear at the shoulder means the point sits too far out.

## The stage picture
`images/stage.jpg` (an empty hall, copied by `new.mjs`) gives the balconies and the lamps. Delete it and the hall is painted in code. Your own hall: 1920 x 762, screen from 413,232 to 1512,607, the round stage around 960,696 and 631 x 61, nobody in it. The wall, the floor light and the crowd are always painted, so the colours are yours.

## The sound of it
A tight show band: drums, bass, brass stabs, claps, 104 to 124 a minute. Build up, then full silence for the dry line, music included. The crowd is a sound too: one cheer at the entrance, and later one person who claps alone.

## What makes it look fake
- A figure that slides like a sticker. It needs weight: crouch before, squash after, a shadow, a reflection.
- A wall that shows a finished slide. It must do something on every word.
- Everybody hops all the time. Let the crowd duck, freeze, or look away.
- The host in front of the word that matters. Keep the host about 260 high, or put the word beside it.
- Confetti for everything. Once in a film.

## Make it your own
**Change for each film:** the palette (a mood or your own five colours in `MOODS`), the place (a school hall, a ship's deck, a stadium at noon, a kitchen with a stage: a new `stage.jpg` or a new `paintStage`), the props (draw three things of this story with `Show.thing`), the type (`googleFonts` and `FONT`), the host and the clothes. Then change the entrance as well: down on a rope, through the crowd, late, or asleep on the stage when the lamps go on. Start backstage or in the last row, not with a greeting.
