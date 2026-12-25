# The voice: cast, record, cut

Contents: [Cast](#1-cast-by-character) · [Let them choose](#2-let-the-user-choose-by-ear) · [Direct](#3-direct) · [Record](#4-record) · [Tools](#5-which-tool) · [Cut](#6-cut-and-retime) · [Rules](#7-rules)

The voice leads. It is recorded before the last polish, and the pictures follow it word by word.

## 1. Cast by character

Look at the narrator and the world, and fill this card before you listen to anything:

| About the narrator | Ask for |
|---|---|
| Size, tiny to huge | light and forward, to deep and round |
| Age, child to elder | bright and quick, to rough and slow |
| Energy | pace, how much the pitch moves, how long the pauses are |
| Role: guide, hero, joker, witness | warm and direct, eager, dry, hushed |
| World: paper, felt, ink, noir, stone | crisp, soft, close and low, gravelly |
| Never | for example "never a radio advert" |

Examples of the thinking, not a list to pick from: a small fluffy mascot gets a light, boyish or girlish adult voice, about 175 to 240 Hz. A gatekeeper made of shadow gets a low one, close to the microphone. A chalk teacher gets a dry, amused one. A crew of felt mice may get a grandmother.

**Energy first.** Decide it from the purpose, not from the genre you had in mind. A film that should cheer people up needs a voice that is happy to be there.

| Purpose | Words a minute | Talking | Read |
|---|---|---|---|
| cheer up, launch, roast, party | 150 to 180 | 75 percent of the film or more | big pitch moves, real shouting on the name, dry only on the punch line |
| story of a week | 120 to 145 | 60 to 75 percent | warm, curious |
| night, mystery, memory | 85 to 115 | about half | close and low |

A whispered or hushed voice for a whole film is a risk: it sounds like no excitement at all. Use it for one scene, as a contrast.

Take an adult voice that sits high for a childlike character. Real children's voices are not needed, and cloned ones are out of the question.

Do not take the voice of the last film again, unless it is the same narrator in a series. Do not take the most famous stock voice because you know its name.

## 2. Let the user choose by ear

**Always ask.** Suggest about three voices, very different within the card, and say in one line why each fits.

1. Take 4 to 6 lines from the real script, 25 to 40 seconds (many tools charge for each 1,000 letters begun: then record the whole first take with each voice for the same money, and the winner is already finished): the opening, a worried line, a turn, one with a name and a number, the ending. One happy greeting hides how a voice sounds in the calm parts.
2. Same text, same settings for every voice. Save them as `voice/samples/<name>.mp3`.
3. `voice.mjs samples --picture images/fox.png` makes them equally loud (the louder one always seems better) and writes one page with all players and the narrator's picture.
4. Ask: which one *is* this character? Give your own favourite and the reason.

**If nobody can listen** ("pick one yourself"): choose by the description the tool gives for each voice (age, accent, texture, what it is used for) and by what others say about it. `samples` prints pitch, movement and length. That rules out a wrong one, it does not find the right one. Say plainly in the hand-over that the choice was made without ears, what another voice would cost, and that the pictures follow a new voice by themselves.

If they already named a voice, use it, and offer one other only if it truly does not fit.

## 3. Direct

- Say how a line is spoken in square brackets at its start: `[curious]`, `[whispering]`, `[relieved]`, `[dry, amused]`. Plain words, about the voice and not about the face. One tag holds until the next. A tag every two or three lines is enough. Set `"tags": false` in film.json when the tool reads them out loud.
- Names: `"say": { "Siobhan": "/ʃɪˈvɔːn/", "2.4.1": "two point four point one" }` in film.json. It changes what is sent, never what is shown. Newer ElevenLabs models read IPA between slashes. For others, spell it like it sounds.
- Pauses for effect belong in the scene (`pause: { 2: 0.9 }`), not in the text.
- If it sounds flat, change the words first: shorter, more concrete, a question.

## 4. Record

`voice.mjs script` groups the scenes into takes of up to 950 letters (`voice.take` in film.json) and writes `voice/takes/01.txt` and so on. Long takes keep the energy even. One request per line makes it jump. When one line changes later, only its take is new. The old recording is kept beside it.

Record the text of each file and save it as `voice/takes/01.mp3` (or wav). If you can get word times, save them as `voice/takes/01.json` in whatever form the tool gives: a list with a word and a start time is found inside.

Then check each take by its transcript: are names and numbers right?

**Several speakers.** Write `@mina` before a line and name the voices in film.json (`voice.cast`). Each speaker gets takes of their own, recorded in one go, so everybody keeps one mood. Voices that talk to each other must differ in height and pace. For a real person never pick the voice from the name: ask the user who sounds how.

## 5. Which tool

Use what this session has, in this order. Say the price and get a yes before the first paid call, samples included.

**A voice connector.** Any tool that turns text into speech works.

- *Marzigo*: `media_voice` with `voice`, `quality: "best"`, the text, a `folder`, and an `idempotency_key` for each take so nothing is paid twice. Then `media_jobs` until it is done, download the file, and `media_transcribe` with `format: "words"` for the word times (its answer names a `words_item_id`: get that file with `library_get`, it is the JSON you need). If the account has several businesses, ask which one pays and pass it as `org` on every call. It charges for each 1,000 letters begun, so takes just under 1,000 are the cheapest. Ask `usage_estimate` for the price first.
- *ElevenLabs*: list the voices, never take an id from memory. Their old default voices (Sarah, George, Charlie, Harry, Callum, Liam, Bill, Will, River and the others) end on 31 December 2026, and other services that pass them on lose them too. For a mascot that returns every week, take a voice that stays. Pick from the library, or design a voice from the casting card.

**An ElevenLabs key.** Set `ELEVENLABS_API_KEY`, then `voice.mjs record --voice <id>`. It saves audio and word times together.

**Free, on this computer.** Kokoro is small and free also for companies, and has about 50 voices. It knows no tags, so set `"tags": false`. It needs Python 3.10 to 3.12 and downloads about 0.4 GB, so ask first:

```bash
uv run --python 3.12 --with kokoro-onnx --with soundfile python say.py
```

`say.py` loads `kokoro-v1.0.onnx` and `voices-v1.0.bin` (from the releases of github.com/thewh1teagle/kokoro-onnx), calls `Kokoro(...).create(text, voice="af_heart", speed=1.0)` for each take and writes the wav. The authors of this skill have not tried this road, so test one take first. No word times are needed.

**Nothing at all.** For the choice, describe three voices in a line each (size, age, pace, one habit) and offer the ways to hear them: a key or connector they already have, the free program above, or a person who reads the lines into a phone. Never ask them to paste a key into the chat. For the film, put `"voice": { "tool": "none" }` in film.json. It is then timed for reading, not for speaking (`"reading": 16` letters a second, plus a moment to look). Count on 70 words for 45 seconds, 95 for a minute, and look where the seconds go with `check.mjs --times`. Nobody hears a word fall, so time moves by seconds or by the start of a line instead of by a word inside it. Write even shorter lines, let the pictures and sounds carry more, and pick a world that is loud on paper, like a comic. If a voice comes later, take the setting out again. Deliver this silent storyboard with captions and sounds, and offer the script for a person to read into a phone, one file for each take. A real teammate's voice is often the best choice anyway.

## 6. Cut and retime

`voice.mjs cut` evens the loudness, finds every line and word, and writes `voice/voice.json`. The film then has its real length, and every cue sits on its word. It works without a transcript too: it finds lines by their pauses, and words by their letters (usually within 0.1 s).

- **Names in the transcript are the best check you have without ears.** A name can come back as an ordinary word with one voice and be right with another. Send the name as IPA between slashes and check it again for each voice.
- A loud line and a whisper in one take can be 18 dB apart. Bring the lines closer together, or the quiet punch line is lost under the music. Measure each line against the music: 12 dB or more, also for the soft ones.
- `LISTEN` lines were heard differently than written. Names often are. Play those seconds, or ask the user to.
- Look at the whole sheet again. Scenes are shorter or longer now. Cut a scene where the picture waits for nothing.
- Long version still too long? Cut words, never speed up the voice.

## 7. Rules

Stock or designed voices only, or the user's own, or a person who said yes in writing. Never imitate a known person or a colleague. Free plans of some tools do not allow company use: check. A line "Narration: AI voice" in the credits is a good habit, and some countries ask for it.
