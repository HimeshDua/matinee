---
name: matinee
description: Makes a narrated story film (MP4) out of a week, sprint, release or project, with hand-made visuals, a cast voice, real sound effects and composed music. Use it whenever someone asks for a matinee, or wants a weekly demo video, sprint demo, team update video, release or changelog video, product update film, storyboard, recap, launch story, animated explainer, or a funny film for the team with real meme clips, or says things like "show the team what we built", "make a video of this week", "turn these pull requests into a video", even when they do not say the word demo. The film plays like a storyboard about people, trouble and an outcome. It never looks like a website, a slide deck or a screen recording.
compatibility: Needs Node 22 or later, ffmpeg, and Chrome, Chromium or Edge. Made for Linux, macOS and Windows, tested on Linux so far. A voice tool and a music tool make it complete (any connector, an API key, or free local ones).
---

# Matinee

You are making a short film about what people did, not a tour of what software has. A week of work has characters, trouble, wrong turns, help and an outcome. Tell that. A viewer should feel they watched a story by someone with taste, and remember one picture from it the next day.

The common failure is a website that moves: a heading in the middle, three rounded cards sliding up, a mock screen, a progress bar, calm generic music. It happens by default, because that is what most code draws. Everything in this skill pushes away from it.

## What must be true at the end

1. **It is a story.** Someone wants something, something stands in the way, somebody acts, something changes. Good and bad both appear.
2. **Every frame is a place.** Objects with weight, light from one side, something in front and something behind. A feature is a thing people can lift, break or open.
3. **It has its own personality, and it fits who it is about.** Another world, palette, voice and music than the last film here. Chosen because the person and the time of the story ask for it: a young person who works with software today gets a film that looks and sounds like today.
4. **Every fact is true and has a source.** Names, numbers, status. Nothing unreleased is shown as live. No invented people, causes or quotes.
5. **The user chose the look and the voice** by seeing and hearing them, not from a description.
6. **There is room.** After a joke or a surprise nobody speaks and nothing new starts, so that people can laugh. The person who leads is seen leading.
7. **You looked at it.** Frames opened, problems fixed. You cannot hear, so you say so and ask the user to listen.

## Start

```bash
node "<this skill's folder>/scripts/doctor.mjs"
```

Keep the quotes: a home folder can have a space in its name. It lists what is missing and the command to get it. Ask the user before you install anything. Then read [references/engine.md](references/engine.md) once: it is the manual for writing scenes. Read the other files when their step begins.

| Step | Read |
|---|---|
| Finding and writing the story | [references/story.md](references/story.md) |
| Making people laugh, memes, real names and faces | [references/humour.md](references/humour.md) |
| Choosing or inventing the look | [references/worlds.md](references/worlds.md), then the `world.md` of the one you use |
| Staging, movement, showing a product | [references/staging.md](references/staging.md) |
| Sounds | [references/sound.md](references/sound.md) |
| Casting and recording the voice | [references/voice.md](references/voice.md) |
| Music | [references/music.md](references/music.md) |
| Checking and handing over | [references/review.md](references/review.md) |

Work in a folder of its own, for example `demo-films/2031-03-14-doors/`, on a real disk (a temp folder can be a small memory disk). Look at the film folders beside it first: their `film.json` says which world, mood and voice were used. Use none of them again unless the user asks for a series.

## The steps

Keep this order. Each layer is cheap to change only while the next one does not exist yet. The user approves the story, the look and the voice before the expensive parts.

### 1. Collect the facts

Read the real sources: merged changes, tickets, release notes, chat reports, what the user tells you. Fill the table in `story.md`: fact, source, status, person. If the user gives an example ("like when someone could not log in"), it is an example, not a fact: ask or leave it out.

### 2. Ask once

One round, each question with your suggestion first. Skip what you already know, so it is seldom more than four. If the user wants to see something before they decide, go on with your own suggestions through step 4 and ask everything together there: look, voice, and what only they can know.

- What is the film about, and who watches it? (Your reading of the sources, and the one story you would lead with.)
- How long? (Suggest about 60 to 90 seconds for one story, 3 to 5 minutes for a week with several.)
- Who tells it? (Their mascot or character: ask for pictures. Or one you invent for this film. Or only a voice.)
- Is there anything or anyone that must not appear?
- Voice and music: which tool and account, and what they may cost. (Name your estimate, usually under one dollar with a connector, and the free way.) This yes covers samples and takes too.

If nobody can answer ("you pick", "no time for questions"), decide yourself and say what you chose. That does not cover spending: without a budget or an account they named, use a free voice or none, and hand over the music plan. Then you need no three tries: choose the world from the pictures in `worlds/*/look.jpg` or invent one, build one opening shot, and go on when it is good. Say in the last message that look and voice can still be changed.

### 3. Write the story

First fill the card "Who is this about" in story.md: age, year, how they dress and talk, what the people watching look at every day. The look, the voice and the pace are chosen from this card.

Follow story.md: the line that says what is interesting, the beats joined by "but" and "therefore", then the script with word cues. Pick one main story and give it room. Small things share one lively scene.

**Should it be funny?** Read humour.md first. Then show the user the jokes as plain dialogue and ask which one is not funny, before you draw or record anything. A film that looks great and is not funny costs a day. A joke on paper costs a minute.

### 4. Offer three looks and a few voices

**Looks.** Ask first what the film has to do: make people laugh about a person, launch something, or give a first look at a product. "Which look for which film" in worlds.md says where each one starts: a cartoon show, loud type, a premium product film. That one is your recommendation. Then choose three worlds that differ in material, light and mood, and that each pass the time test in worlds.md: would this person hang this picture in their own room today? Say in one sentence why each fits *them*. At least one should be a surprise in its idea, never in its century. Do not describe them only: build the opening shot of *this* film in each (one shot each, rough but real) and show the three pictures side by side (`look.mjs --compare`). If the user already named a style, make three takes on that style.

**Voices.** Always ask, because a voice is taste. Suggest about three that match the narrator's size, age and energy, record the same lines from this script with each (paid tool: only after their yes to the cost), and give one page to compare them by ear. voice.md has the casting card. For a small, childlike character that is a light, bright, slightly boyish voice. For an old lighthouse keeper it is something else.

If no voice tool is there, describe the three in one line each and offer the ways to get them (voice.md, "Nothing at all").

Ask for both choices together. Use the tool for asking questions when you have one. Show the looks as short moving clips with a real voice and music when you can (10 to 20 seconds, the same words in each): energy cannot be judged from a still. Then stop and wait, unless the user said to go on without them. A choice from a list of names is not enough: somebody who picks "miniature painting" or "Lily" in a dialog has not seen or heard the film yet.

### 5. Build the silent storyboard

All scenes, in `scenes.js`, with guessed voice times. Look at every scene (`look.mjs --scene id`) and every transition (`--into id`) while you build. Then open `index.html` for the user, or send it as one page (`build.mjs --one-file`). Say what to look at: the story, the order, who is named, what is missing. Fix, then go on.

### 6. Sounds

Put a real recorded sound on the moments that matter, in the material of the world. See sound.md.

### 7. Voice

Check the facts again, because numbers and status move while you work. Then `voice.mjs script`, record the takes, `voice.mjs cut`. The film re-times itself to the real words. Look at the sheet again: a real voice is often quicker than the guess.

### 8. Music

Plan it like a composer before any prompt: one idea from the story, players with jobs, a curve that follows the chapters. Then make two or three takes, measure, fit to the scenes. See music.md.

### 9. Mix, check, look

```bash
node "<skill>/scripts/mix.mjs"
node "<skill>/scripts/check.mjs"
```

Fix every FIX line. Read every LOOK line and decide. Then a pair of fresh eyes: review.md has the brief for a reviewer who has not seen your work.

### 10. Render and hand over

`render.mjs --draft` for a quick one, then `render.mjs` (60 frames a second; count on 3 to 6 seconds of work for each second of film, start it in the background, it prints the time left). `check.mjs --video` at the end. Give the user the MP4 first, then the page and the captions file. If it will go through a chat or mail, add a small copy: `render.mjs --share 25`. Tell them in two or three lines: length, what it cost, that you could not hear it, and which seconds to listen to. Never lower the quality to save time without saying what gets worse.

## When they want a change

Change the line, scene or file, and run the same tools: only changed takes are recorded again, music refits itself, unchanged parts of the video are kept. Do not start over.

## Money and permission

- **Paying.** Voice and music usually cost a little. Say the expected total and wait for a yes before the first paid call, samples included. Use the account the user names, and never repeat a paid call because you are unsure it worked: check first.
- **Getting things.** Ask before you install or download: ffmpeg, a browser, the sound list (27 MB) and recordings, the meme sounds (3 MB) and clips (about 2 MB each), a local voice model. Respect a site's terms: if they forbid automatic access, give the user the link instead. Fonts from Google are small and come with the first build: say so if the user works offline or under rules.
- **Sending.** Only the script and the music prompt go to these tools, never private notes. Never upload, post or send the film, the page or the captions anywhere without a yes. Giving the files to the user is fine. The one-file page shows the facts and their sources in its side panel: say that before it goes to others.
- **Voices of real people.** Not without their written yes.
