# Sound: the material you can hear

Contents: [What to sound](#what-gets-a-sound) · [A material voice](#a-material-voice) · [The air](#the-air-of-a-place) · [A live audience](#a-live-audience) · [Meme sounds](#meme-sounds) · [Get and cut](#get-and-cut) · [Sync](#sync) · [Levels](#levels)

A lamp that clicks, a sheet that lands, a rope that creaks: that is what makes drawn things real. Real recordings, few of them, in the right moment. No whooshes from a presentation, no pops, no clicks and chimes from an app.

## What gets a sound

Rank the moments and stop when it is enough: the thing goes wrong, the thing is fixed, the outcome. Then what people do. Then transitions. Then small decoration, mostly without.

- Of the sounds people notice, 8 to 20 a minute while someone talks. With the small ones that moves bring along, 15 to 40. More in a scene without words. `mix.mjs --list` shows all of them; `sound: false` on a move switches its own off.
- Two things that land together are one sound.
- No sound for words that appear while they are spoken.
- After a failure, leave one small sound alone. Before the biggest moment, nothing.

## A material voice

Each world has its own: paper rustles and tears, felt pats and unzips, a stage creaks. Even a door is heard through the world: a small paper door flaps. Give each person one sound that is theirs (keys, a stool, boots). Things that happen often need three takes or more, so it never sounds like a machine: `["tap1", "tap2", "tap3"]`.

Big things are lower and longer, small things are higher and shorter. Choose by the size it is drawn, not by its name.

## The air of a place

A real room is never silent. Each scene has an air: a quiet background far below everything, so the film never falls into dead silence. The worlds bring one. Change it where the place changes, and scenes with the same air run on without a break:

```js
air: "air-rain"                  // or { id: "air-rain", db: 4 }, or false for none
```

The pack `common` has `air-room`, `air-kitchen` (a fridge), `air-machine`, `air-street`, `air-night` (crickets), `air-rain`, `air-waves`, `air-birds`, `air-fire`. A change of air tells people that we are somewhere else before they see it. Taking it away for a second is the strongest silence there is.

## A live audience

When a crowd is on screen, people expect to hear it. Without it, a show feels like a rehearsal. The pack `bignight` has real recordings: roars, a woo, claps, laughs, a chuckle, gasps, an "ooh", an "aww", a snare roll and a party popper.

- **Choose the feeling, not "laughter".** An idea too big gets an "ooh", a monster a gasp, a poor little waiting button an "aww", a win a roar. A laugh after every joke sounds like an old sitcom: three or four in two minutes is plenty.
- **After the punch line, never on it.** Put it 0.1 to 0.4 seconds after the last word (`"line2.end+0.12"`), and let it fade before the next line begins. If the next line comes soon, cut a shorter take.
- **Leave some jokes dry.** The driest one gets silence, or one small sound.
- **Before the big win:** a quiet snare roll that ends on the word, then the crowd.

## Meme sounds

Fifty famous ones (airhorn, crickets, a sad piano, a record scratch) come with `memes.mjs get` as the pack `memes`. `memes.mjs sounds <situation>` gives the ones for a moment, best known first (humour.md). They belong to others, so only for films that stay inside the team.

## Get and cut

`sound.mjs list` shows what is there. Every built world has its own pack, and any film may use any pack. When two packs have a sound of the same name, the film's own `sounds/` folder comes first, then the pack of its world. To take the other one, copy it into `sounds/` under a new name. `common` holds what every story wants sooner or later: a desk bell, a shop door bell, an old telephone, an alarm bell, a coin, a clap, a camera, a ship's horn, a steam whistle, a glass. For something else (`find` loads a list of 27 MB once, and each `get` a file of about 1 MB, so ask the user first):

```bash
node <skill>/scripts/sound.mjs find "wood knock"
node <skill>/scripts/sound.mjs get 64760 129021
node <skill>/scripts/sound.mjs cut 64760 --as knock1 --from 0.21 --to 0.60
```

`find` searches a public collection and shows only recordings that are free for any use (CC0). `get` shows where the hits are. Prefer single, dry, short ones. For one hit choose a clean moment between others. `--contact 0.18` names the moment of impact if the tool guessed wrong. `--db -4` makes a take softer for good. Credits are written by themselves.

For a background: `find --air "harbour gulls"`, `get`, then `air <id> --as air-harbour`. It takes the calmest stretch.

New sounds land in the film's own `sounds/` folder with their credits in `sounds.json`, and are used by name like all others. You may also cut the user's own recordings. A phone on a table records paper, keys and doors very well. Do not use sounds from places that forbid it in company videos, and not the free plans of sound generators without reading their terms.

## Sync

A sound sits on the contact, not on the start of the move. The engine does this: moves report when they touch, and the tool lines up the loudest point of the recording with it. For your own cues, name the moment of contact. Early sound is noticed at once, a little late is forgiven. If something feels late, the recording has a slow start: cut it closer.

A sound may start before its picture on purpose: we hear the storm while the kitchen is still quiet.

## Levels

`mix.mjs` sets them: sounds are 5 dB softer while someone speaks and spread a little left and right with the place of the thing. Change a single one with `db` on the move or the cue. Listen for these with the numbers it prints: too many a minute, several on the same moment, one sound used again and again (fine when it is the point, like the bell that rings for each order), total silence where none was meant.
