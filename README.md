# Matinee

A skill for Claude Code that turns a week of work, a sprint or a release into a short story film (MP4).

The film has people, trouble, wrong turns and an outcome. It never looks like a website, a slide deck or a screen recording.

![The same notes, made by Claude alone and with the skill](docs/without-and-with.jpg)

## Install

```bash
git clone https://github.com/HimeshDua/matinee.git ~/.claude/skills/matinee
```

Then see what your computer still needs:

```bash
node ~/.claude/skills/matinee/scripts/doctor.mjs
```

You need Node 22 or later, ffmpeg, and Chrome, Chromium or Edge. There are no npm packages. It is made for Linux, macOS and Windows, and tested on Linux so far.

## Use

Open a new Claude Code chat and type:

```
/matinee make a film about our week
```

Claude reads your notes, tickets or pull requests, and asks a few questions. Then it shows you looks and voices to choose from. It asks before it spends money on a voice or music. Without a voice tool, it makes a film with captions and real sounds.

## Styles

Twelve styles come with it, and it can invent a new one for your story.

Three look like today: **bignight** (a cartoon launch show, for people and fun), **loud** (giant moving type, for launches) and **premium** (a dark product film, for a first look).

![The three modern styles](docs/modern-styles.jpg)

Nine look made by hand: paper, shadow, felt, print, chalk, comic, blueprint, pinboard and theatre.

![The nine handmade styles](docs/nine-styles.jpg)

## What is inside

| Folder | What it holds |
|---|---|
| `SKILL.md` | The recipe Claude follows |
| `references/` | Guides for story, humour, look, staging, sound, voice, music and review |
| `worlds/` | The styles |
| `engine/`, `scripts/` | The film engine and the tools that check, mix and render |
| `assets/sounds/` | 198 real recordings, free to use (CC0). Sources are in [CREDITS.md](assets/sounds/CREDITS.md) |
| `assets/memes/` | 1,333 memes sorted by situation, as links, and a list of 50 meme sounds with their popularity. `memes.mjs` finds them, shows them, and cuts a clip so that a film can play it, on a piece of the screen or on all of it. Clips and sounds belong to others: they are fetched to your computer, never stored here, and are for films inside your team only |
| `evals/` | Test stories, all invented |
