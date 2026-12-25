# Music: compose first, then prompt

Contents: [Plan](#1-the-plan) · [Worlds and bands](#2-a-band-for-the-world) · [Prompt](#3-the-prompt) · [Make and measure](#4-make-and-measure) · [Fit](#5-fit-to-the-film) · [Tools](#6-which-tool) · [Ask](#7-the-users-ear)

"Calm upbeat background music" gives you the music of every advert. What works is a plan like a composer's: one idea, players with jobs, a curve. The model gets a score in words, not a mood.

## 1. The plan

Write it into `music/plan.md` before any prompt, and after the voice is cut: only then the film has its real length.

1. **What the film needs.** Chapters with start and length (`check.mjs --times` prints them), mood, who speaks, where it is silent, which sounds the world makes. Music leaves those frequencies free: no shakers and brushes over paper, no glockenspiel over glass, no deep drones under stamps and thuds.
2. **One idea from the story.** A small thing the ear can follow. "Someone asks a question of three notes. Each time another instrument answers. At the end all answer together." Or: "The clock is one beat late, until she fixes it."
3. **Players and their jobs.** 4 to 6. For each: the sound, what exactly it plays, how loud compared with the others. Drums are the quietest player under a voice, if there are any.
4. **The curve.** Each chapter changes who plays, not the tempo or the key. Problem: fewer players, darker chords, the idea broken off. Work: pulse. Outcome: the idea complete. Silence before the biggest moment is allowed, and strong.
5. **The end.** Drums stop, one chord, struck once, left to ring. It lands on the last word.

Under a voice: short notes, rests, low and middle warmth. Keep melody for the gaps. Avoid lead synths, saxophone, busy guitar and choirs while someone talks.

## 2. A band for the world

Starting points, to be changed by the story. Never use the band of the last film.

| World feels like | Tempo | Players |
|---|---|---|
| Paper, desk, handmade | 84 to 92 | electric piano, upright bass, muted guitar, soft kick and side stick |
| Shadows, lamp, fable | 66 to 76 | solo clarinet, plucked strings, frame drum, low cello |
| Wool, kitchen, care | 92 to 100 | ukulele, glockenspiel, brushed drums, whistling, tuba |
| Print shop, poster | 100 to 112 | dry funk drums, bass guitar, clavinet, baritone sax in the gaps |
| Chalk, school, thinking | 76 to 88 | upright piano, bass clarinet, woodblock |
| Night, comic, chase | 112 to 126 | surf guitar, bongos, walking bass, brass stabs |
| Workshop, machine | 92 to 100 | marimba in interlocking patterns, ticking percussion, bass clarinet |
| Detective, rain | 66 to 76 | double bass, brushes, vibraphone, muted trumpet in the gaps |
| Stage, curtain | 88 to 96, three beats to a bar | small theatre orchestra, accordion, celesta |
| Sea, rescue | 70 to 84 | low strings, concertina, hand drum, solo fiddle |
| Space, deep water | 70 to 84 | warm analog arpeggio, soft pads, single piano notes |

## 3. The prompt

One prompt for each chapter (a model holds two minutes better than six), with the same band, key and tempo. The order that worked:

```
<Genre, and one or two it is blended with>. Steady <N> BPM in 4/4 from the first bar to the last. <Key>.
Exactly <m> minutes <s> seconds long. <Three mood words>, like <the band in the place of the film>.
Background score for a <world> film: simple, lots of space, every part stays in the background. Instrumental only.

Players and their jobs:
1. <Instrument, its tone>: <the idea, exactly>, then a rest.
2. <Instrument>: <job>. It carries the groove.
3. ...
5. <Drums>, the quietest player of all: only <which drums exist>.

[0:00 - 0:10] <a word for the moment>: <who plays, who is silent>.
[0:10 - 0:40] <chords by name>, <what changes>.
...
[1:56 - 1:59] The drums stop and one <key> chord rings out.

Sound: <room, tape or clean, how bright>, even volume.
```

Say what you want, not a list of what you do not want. Name only the drums that may exist. Never name an artist or a song. Ask for 10 to 20 seconds more than you need, so there are bars to cut.

## 4. Make and measure

You cannot hear, so measure:

```bash
node <skill>/scripts/music.mjs measure music/*.mp3 --bpm 88
```

| What | Good under a voice | If not |
|---|---|---|
| Tempo | within 3% of what you asked | fine, the tool uses the real one. Far off: new take |
| Drums and hits | 15 to 35% of the sound | above 40% it fights the voice. Say "drums are the quietest player", name fewer |
| Level curve | soft start, then even within about 4 dB, falls away at the end | a loud first second or a wild curve: new take |
| Last chord | there is one, followed by a fading tail | ask for it again in the last line of the timeline |

Make two or three takes of the first chapter (the yes to the cost covers them), throw out what fails, let the user choose between two. Then make the others in the same words. Models often miss the length and sometimes the tempo by a few percent. Do not fight that with more takes: the next step fixes it.

## 5. Fit to the film

```json
"music": { "chapters": [
  { "from": "open",  "file": "music/one.mp3", "bpm": 88 },
  { "from": "storm", "file": "music/two.mp3", "bpm": 88, "db": -2 },
  { "from": "dark",  "file": "" },
  { "from": "dawn",  "file": "music/three.mp3", "bpm": 88 }
] }
```

`mix.mjs` does it (or `music.mjs fit` alone). It adds or takes out whole bars where two moments sound the same, joins them on a beat, and lands the last chord on the last word. `match` below about 0.8 is a clean join. Over 1: listen to it, or use another take. `"land": "home:asleep"` puts the last chord on a moment instead of the last word: the lamp that goes out, the eyes that close. An empty file is silence on purpose. When scenes change later, it fits again without a new song.

Levels are built in: the voice at -17 LUFS, music 9 dB under it between lines and about 17 under it while someone talks (`"dip"` in the music part of film.json), a little louder at the start and the end.

### The music is part of the joke

In a funny film the best tool of the music is to stop. It runs along at full energy, the punch line comes, and it is gone. That works because the ear had got used to it. `holes` puts that exactly on a word, and it moves along when a line is recorded again:

```json
"music": { "chapters": [ ... ], "holes": [
  { "from": "calls:even", "to": "visit:start", "how": "phone" },
  { "from": "visit:meetings", "to": "mill:start", "how": "tape" },
  { "from": "mill:nobody", "how": "cut" }
] }
```

`cut` is a dead stop, `tape` slows down and dies, `phone` is thin like music on hold, `door` is dull like a party next door. Use a different one each time: the same trick three times in a row is no surprise. Keep something tiny in the hole, a clock, a creak, a step, or it feels broken. Let the music come back on the first word of the next scene, not in the middle of a sentence.

For a big moment, turn it round: make a song that starts almost alone and bursts open, measure the second of the burst, and pin it to the word: `{ "from": "small:monday", "file": "music/finale.mp3", "in": 8.31, "on": "small:ready" }`. A chapter can start in the middle of a scene (`"from": "small:ready"`), and `"out": 0.05` ends it with a cut.

## 6. Which tool

- **A connector that makes music.** *Marzigo*: `media_music` with `length: "full_song"` for a chapter, `"clip_30s"` for a sketch, `instrumental` left as it is, and an `idempotency_key`. Ask `usage_estimate` for the price first. *ElevenLabs*, *Higgsfield* and others work too. In ElevenLabs, a composition plan with a length for each section fits this way of working.
- **Free.** A track the user owns. Or one with a clear license (YouTube Audio Library for YouTube, Incompetech with credit). ACE-Step can run on a computer with a good graphics chip. Measure and fit it the same way. Then cut the film to the music's sections.
- **None here, but the user has a browser.** Finish plan and prompts and hand them over as `music/prompts.md`: one prompt for each chapter, the length to ask for, the file name to save it under, and one line that says where such a tool is found (Suno, Udio, ElevenLabs and others; free plans often do not allow use at work, so the user should read the terms). When the files are in `music/`, the fit takes a minute.
- **None at all.** Sounds, the air of a place and silence can carry a film. Give the sounds a pulse: a clock, a machine, steps, waves that come on the cut. One or two tones made with the material (a bell on each good turn, a low hum before the bad one) are fine as a sound. Do not program a melody and call it music. Say in the hand-over that music is missing, and add `music/prompts.md`.

Write down in the hand-over which tool made it and under which terms. Google's music models put a hidden mark in the sound.

## 7. The user's ear

Say clearly that you measured and could not listen. Point to the two or three places that matter: the first ten seconds, a join (the tool prints the times), the last chord.
