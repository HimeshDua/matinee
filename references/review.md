# Review: before anyone else sees it

Contents: [Your own pass](#your-own-pass) · [Fresh eyes](#fresh-eyes) · [Facts](#facts) · [The file](#the-file) · [Hand over](#hand-over)

## Your own pass

Before anything else, the ten second question: **would the person it is about, at their age and in this year, be proud to post this?** If the look or the voice belongs to another time or another mood, stop. No repair of details helps then.

1. `check.mjs`. Each FIX gets fixed. Each LOOK gets a decision.
2. `look.mjs --every 0.83`, and open all sheets (a round second hits the same beat again and again). Then `--from 41 --to 43` for each hit, stamp and flight: a thing cut by the edge at the wrong moment is only seen there. Go through them like a stranger who sees the film with the sound off.
   - Where are we, who do we look at, what changed? For each scene.
   - Could any frame be a website, a slide or an app? (The table in staging.md.)
   - Does an answer appear before the voice gives it? Is a thing on screen that the words deny?
   - Bare stretches, things covered by the caption, things cut by accident, hands without arms, floating objects without a shadow.
   - Do two scenes look the same? Change the shot, the light or the place of one.
3. `look.mjs --into <scene>` for each transition. Look for one frame with an empty stage, a black moment longer than about 0.2 s, or a jump at the end.
4. Read the script out loud in your head at speaking speed against the sheet.

## Fresh eyes

You know what you meant. Somebody else sees what is there. If you can start another agent, give one of them this brief, with the sheets, two or three of those close strips, five full-size frames and the script, and nothing about how it was made:

> You are the hardest film critic among illustrators. These are frames of a short film, a little under a second apart, with its script. Things happen between them: say "I did not see it" when you are not sure. You have not seen it before. (1) Tell the story back in three sentences, only from the pictures, then compare it with the script. (2) Name the best frame and why. (3) List every frame that looks like a website, a slide, an app or clip art. (4) List every frame that is ugly, empty, crowded, unreadable, or drawn wrong: say where, what you see, and what would fix it. (5) Which picture will I remember tomorrow? If none, say so. Give the time of each frame. Do not be kind, do not invent.

For a film about a real person or shown to a whole company, give a second agent this brief too. The first one judges the film, this one protects the people:

> You watch this film as two people. First as the person it is about: would I laugh, share it, feel respected in front of my team? Then as a quiet colleague who has worked there for years: do I feel seen, is a joke at my cost, is anything untrue? Check every spoken line and every word in the picture against the fact table: a joke may exaggerate, but it must not state something false or show an unfinished feature as finished. Look at every dark shape and outline as a stranger would: what could it look like to someone in this room? Say which lines the person should confirm before the film is shown.

It finds what a critic walks past. A pullover under a dark cloth, meant as a covered surprise, looked like a person in a cloak, right after a picture of colleagues with headscarves. Two tufts of hair pulled up by a robot looked like devil horns. Cover things with a bright cloth over a square shape, and keep points away from heads.

For a funny film, ask both of them one more thing: "Mark each joke: laugh, smile or nothing. Where did you have no time to react? Who leads in this film, and how do you see it?" A joke with two times "nothing" goes out.

Fix what is true. Hold each finding against the fact table first: a good idea for a picture can claim something that was never built. One round is usually enough, a second one after big changes. If you cannot start another agent, wait until the sheet is rendered, close the code, and answer the same questions yourself, in writing.

## Facts

Go through the script once more, line by line, against the fact table and the sources as they are now: names and spelling, numbers and the moment they were counted, status, who did what. This is the last cheap moment. A second agent with only the script and the sources finds more than you will.

## The file

Scenes you rebuild after the review get the same look again: full size, and the moments before and after. "Nothing to complain about" from `check.mjs` says nothing about beauty: it cannot see a hand that looks like a fork or a dark boat on dark water.

After `render.mjs`: `check.mjs --video`, then open four or five frames of the MP4 itself (`ffmpeg -ss 42 -i film.mp4 -frames:v 1 f.png`), among them the first and the last. They must look like the page.

## Hand over

1. The MP4 (`out/<name>.mp4`).
2. `out/captions.srt` for sites that show their own, and `out/credits.md`.
3. The page, if they want to look through scenes or change something: `build.mjs --one-file` makes one file. It contains the scene list and the facts, so read it before it goes outside the team.

Say in a few lines: how long, what is not in it yet (voice, music) and how it can be added, what it cost, which facts you left out or were not sure about, what you could not check (you cannot hear), which seconds to listen to. Then one question at most.
