# Story: from a list of changes to a film

Contents: [Facts](#1-facts-first) · [Find it](#2-find-the-story) · [Beats](#3-beats-but-and-therefore) · [People](#4-people) · [Good and bad](#5-good-and-bad-honestly) · [Shapes](#6-shapes) · [Openings and endings](#7-openings-and-endings) · [The script](#8-the-script) · [Length](#9-length) · [Gate](#10-gate)

## 1. Facts first

The table in `story.md` holds every claim the film may use:

| Fact | Source | Status | Person |
|---|---|---|---|
| Orders waited nine minutes | support report, 12 March | was true until 14 March | reported by Mina |
| Orders go out at once | pull request 41, release 2.3 | live | built by Tom |

Status is one of: live, built but switched off, merged but not released, being tested, reported. Count things at their source (the repository itself, not a search page), and tie a count to a moment ("by Thursday evening"), so it stays true. Check again right before the voice is recorded. A film must never invent a cause, a quote, a feeling, a struggle or a finish. When you only think you know why, the script says "most likely", or says nothing.

The film is about what happened. What is planned for later stays out unless the user asks for it, also as a side remark or a reason: "not switched on yet" says enough.

Three traps:

- **Sources that do not fit together.** Try to draw each fact. If you cannot picture how it happened ("the screen showed the wrong name", but both had the same name), ask, or tell only the part that is sure.
- **Scenery that claims something.** A name on a box, two people in one room, a clock at midnight: the viewer takes it as true. Use the names from the table or none, and note where a picture goes further than the source.
- **Someone's bad day.** A person's mistake or thrown-away work is told with their name only when the source or the user makes clear that it is fine.

## 2. Find the story

For each update finish this sentence out loud: **"It is a story about X, and what is interesting is Y."** Y is a surprise, not a theme.

- Weak: "We improved the reliability of the report."
- Strong: "The report said Sunday was the best day. The gym is closed on Sundays."

Score each update 0 to 2 on: who felt it, can it be drawn as an action, was there a real obstacle, is the result proven. The highest is the main story and gets a third to a half of the film. A second one gets a chapter when the film is three minutes or longer. Everything else becomes one continuous action of 10 to 20 seconds in which 4 to 8 small wins pass by (lamps lighting along a street, parcels leaving a dock), with one spoken sentence. What does not fit is left out, and you tell the user what you left out.

## 3. Beats: but and therefore

Write the last picture first. Then a table where every row is joined to the one before by **but** or **therefore**. Two "and then" in a row means it is still a list.

| # | Link | What happens | What we see | Fact |
|---|---|---|---|---|
| 1 | | A bakery sells one cake | One box slides out of the door | F1 |
| 2 | but | Its owner gets eleven receipts | Eleven envelopes push through the slot, the pile falls over | F1 |
| 3 | therefore | Mina watches the post for a day | She sits at the slot with a sandwich and a clock | F2 |
| 4 | but | It only happens when the post is slow | The post cart is stuck in snow. Behind it a nervous machine stamps another one | F3 |
| 5 | therefore | It learns to knock once and wait | The machine holds its own stamp hand | F3 |

The column "what we see" is the heart. If you can only write "text appears" or "the feature is shown", you have no scene yet. Find the verb inside the software and give it to an object.

## 4. People

**Who is this about?** When the film has a main person, fill this card first and let the user correct it:

| | |
|---|---|
| Age, and the year of the story | ask, or take it from the user's words, never from a guess about a title such as "founder" |
| How they look and dress today | from a photo or a hint: hair, beard, glasses, what is on their wrist |
| How they talk, what they find funny | dry, loud, quick, memes, football |
| What they and the viewers watch every day | that is the picture language they read fastest |
| The feeling at the end | proud, seen, still laughing |

The look, the voice, the speed and the jokes must all fit this one card.

- Name people for finding, asking, building, testing and fixing, at the moment they do it: "Priya noticed the stamp was backwards." Not as a list at the end. Reporters and testers count.
- Two to four named people in three minutes. Each has one want, one visible trait and one tool, so they are known without a label.
- **Name people for the good. Name things for the bad.** The villain is a gap, a wrong assumption, a trap. It gets a body. "The door trusted every key" is fair. "Tom broke the door" is not.
- A drawn colleague says something about the real one: skin, hair, age, body. Ask for a hint or a photo, or show them by a hand in a glove, a tool, a coat, an animal.
- Never give a real person an invented line, feeling or mistake. Check how names are spelled and spoken.
- The person who leads decides something and carries something in the film. If helpers or tools do everything around them, they look small.
- The narrator watches, helps us see, may be curious or wrong. They do not take credit.

## 5. Good and bad, honestly

A film with only wins is an advert, and the team that made them will not believe it. Show what went wrong with one exact number instead of an apology. The order that works: what people felt, what we believed, why that was wrong, what changed, what is still open. Say status plainly: "It is built. It is not switched on yet." Ask before showing a security problem or a customer by name. If nobody can answer, use the role ("a captain on the Sund line") when the film leaves the company. Inside the team, the name is fine.

Who watches changes what is told. The team wants the wrong turn and who found it. Customers want the day that got better: the wrong turn is told only if it explains the care behind the thing, in one line, and the hand-over says that it is in.

Highlight what matters most with room, silence and scale. A thing that gets the same time as everything else is not a highlight.

## 6. Shapes

Write the beats in plain words first, then see which shape they already have.

| Shape | Fits | What drives it |
|---|---|---|
| Detective case | one strange bug, misleading signs | clue, wrong suspect, the real cause |
| Expedition | a long build, unknown way, maybe unfinished | map, obstacle, camp, next ridge |
| Repair shop | many unrelated fixes | each object comes with an owner and leaves working |
| Relay | work that passed through many hands | the baton is nearly dropped |
| Heist | a migration or release in a short window | plan, crew, the plan breaks, they improvise |
| Rescue | a customer was stuck | signal, search, contact, home |
| Opening night | a launch | what the audience sees, what happens behind the scenery |
| Museum after closing | looking back | one exhibit is in the wrong place |
| A day in one place | a mixed week | morning, noon, night in one street, ship, kitchen |

One picture language for the whole film. If a parcel is a message in scene 1, it is a message in scene 12.

## 7. Openings and endings

Open in motion: one character, one action, one thing going wrong, inside 8 seconds. The title comes after, if at all. Four that work: the odd fact, the small human moment, the success that is false, the strange object. Leave out: greetings with a date, "this week we", counts of tickets, an agenda, a logo.

A short hello by the narrator is fine when the team loves their mascot. Give it a picture that already moves the story.

End on the changed first picture. Or on the person from the opening getting on with their day. Or on one honest open door. Or on a small joke that comes back. Then 2 to 4 seconds of picture, sound and the last chord, with no words. No summary, no "stay tuned".

## 8. The script

It is heard once, by someone who is looking at something.

- One idea in a sentence. 9 to 12 words on average, with some of 3 to 5. Rarely more than 20. Equal lengths sound like a machine.
- The surprising word comes last.
- One number in a sentence, with something to compare it to.
- No ticket numbers, file names or short forms. Say what it does for a person. A version number only when people will look for it.
- **Do not say what we see.** The picture shows what happened, the voice says why it mattered. When the picture shows the result, the voice is quiet and the sound plays.
- Mark the word that brings a thing on stage: `"But the {box}box was empty."`
- Say how it is spoken when it changes: `"[whispering] Nobody had looked under the stage."`

Flat: "This week we fixed an issue where duplicate confirmation emails were sent to customers."

Told:
> The bakery sold one cake. *(one box. Then eleven envelopes.)*
> Its owner got eleven receipts. *(pause)*
> Every time the post was slow, our machine lost its nerve, and sent another.
> Mina spotted it: always at noon.
> Now it knocks once, and waits. *(one envelope. Silence.)*

Read the script alone: does it make sense without pictures? Think the pictures without the script: can you follow who wants what? Delete each line that only names what we see.

## 9. Length

| Film | Words | Scenes | Main story |
|---|---|---|---|
| 1 minute | 110 to 135 | 3 to 5 | one story, nothing else |
| 1 minute, but a whole week | 115 to 135 | 5 to 6 | one story in 40 seconds, one continuous action with the small wins in 12, the first picture again in 5 |
| 90 seconds | 165 to 200 | 5 to 7 | one story, one small extra |
| 3 minutes | 330 to 400 | 9 to 12 | main story, one lively collection, one second story or open question |
| 5 to 6 minutes | 650 to 830 | 15 to 20 | three chapters, each with its own place, light and music |

A funny film needs far fewer words: 100 to 170 in 90 seconds, because the silence after a joke is part of the joke (humour.md).

The narrator's pace counts: a slow old voice says 85 to 100 words in a minute of film, a quick one 140. Count before the script is approved, not after the recording.

Hold the length the user asked for, within a tenth. First cut whole beats, then lines, then words. If it cannot be done without losing somebody's work, show the short film and offer the longer one.

A meme clip counts as silence for the voice: take its seconds out of the word count. Something new to see happens every 3 to 5 seconds, a scene lasts 12 to 25. Never faster than that for more than a few seconds: people need time to see, understand and react. After the key moment, hold one picture for a few seconds. A quiet beat goes right before the biggest reveal.

## 10. Gate

Before you draw anything: trouble within 8 seconds? Every beat joined by but or therefore? One main story? Does a person's action cause the turn? Is every claim in the table, with its true status? Could a stranger follow it? Does the last picture answer the first?
