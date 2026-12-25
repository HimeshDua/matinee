# Humour: jokes with room to laugh

Contents: [Jokes on paper first](#jokes-on-paper-first) · [Room](#room) · [Why it is funny](#why-it-is-funny) · [Whose joke is it](#whose-joke-is-it) · [Faces and names](#faces-and-names) · [The meme library](#the-meme-library) · [Show the real clip](#show-the-real-clip) · [What to show when](#what-to-show-when) · [Never](#never)

Read this for every film that should make people laugh. It was written after a film that looked good and was not funny: it talked 79% of the time, something new happened every second, the camera shook on every hit, and the leader it was about was carried through his own story by robots. The people who watched had no second to think, so they did not laugh.

## Jokes on paper first

A joke that does not work as plain text will not work as a drawing. So, before any look or voice:

1. Write three times as many jokes as you need. Throw away each one that needs an explanation, and each one that sounds like a clever sentence instead of a person.
2. If you can start other agents, let two or three write alone, each with another kind of humour (dry, "this is exactly us", a mess that grows), and let one more choose only what makes a tired colleague in the back row laugh. "Smile" means no.
3. **Show the user the jokes as a short dialogue and ask which one is not funny.** Humour is taste, like a voice. Give three to five spare jokes, so a line can be swapped.
4. Only then offer looks.

## Room

Forty-seven well known meme clips were measured. 40 never cut to another picture. Half of them are shorter than 5 seconds. One face, one camera that stands still, one idea.

- **One joke:** a setup, a short stop (about 1.5 seconds), the punch line, then 1.5 to 3 seconds without words. In that silence one small thing moves: a blink, a sip of tea, a head that turns. In `say`, give the lines of a joke each their own entry and set `pause: { 2: 2.2 }` after the punch line.
- **Nothing else starts in the silence.** No new picture, no music sting, no next line. The music may stop.
- **Few jokes.** 7 to 9 in 90 seconds. 65 to 115 words for a minute of film, talking 35 to 60% of the time. Set `"pace": "comedy"` in film.json and `check.mjs` measures it.
- **The camera stands still under a joke.** Plain cuts. A shake at most twice in a film, for the biggest hits.
- **The funny word is the last word.** Cut everything after it.
- **One second.** Somebody whose second language this is must get it in one second. Short words, exact numbers ("forty one", not "many").
- A shape that brings its own room: a fake serious documentary, with people on a chair who look back on something tiny as if it were history.

## Why it is funny

Why a known meme works, so that your own jokes and the clips you choose do the same.

| Mechanism | How to play it | A known one |
|---|---|---|
| Too much confidence | a calm promise, then the confession | "10 minute mein aaya bhai" |
| Small cause, giant drama | court, war or cinema music for a tiny thing | "Tarikh par tarikh" |
| Giant mess, calm voice | everything burns, one person smiles | Two men shaking hands in fire |
| The watcher knows first | we see what the person does not | Laughs at the bug, then sees his own name on it |
| The exact number | a clerk's precision about a feeling | "50 rupya kaat overacting ka" |
| Honest answer | the thing everybody thinks, said politely | "Samajh nahi aaya par sun ke achha laga" |
| Wrong pride | world champion joy for the smallest win | Success Kid |
| It comes back | the same words three times, and the third time they mean something else | the running gag |
| Freeze on the mistake | stop right after the confident error | "Directed by Robert B. Weide" |

## Whose joke is it

- **The person who leads must lead.** For each scene ask: what did they decide, what did they take on, what changed because of them? If tools, helpers or luck do it, the film makes them small, however kind the words are. Give a leader few and calm words and let them move the first table.
- Each person is the owner of their joke. It is about a habit of the job, their confidence or the situation. Never about looks, accent, family, faith, money, health or skill. Nobody is stupid and nobody is blamed.
- The one who asks for the film may take the biggest mistake on themselves. That makes it safe for all others.
- Real names say lines you made up? Then every person sees their own line before the others do. Say that to the user once, plainly.
- One warm moment near the end that is not a joke. Then the last joke.

## Faces and names

People laugh more when they know the face.

- Take a likeness only from a photo that the user gives, or from their words ("beard, round glasses, always a cap"). One group photo is enough for everybody. Draw them in the style of the film, never as a real looking picture.
- Never guess from a name how somebody looks, or whether it is a man or a woman.
- Names come from the user or from a source they point to. Use names and jobs, nothing else from there.
- Show one finished face first and ask whether it is really them.

## The meme library

1,333 memes sorted by situation, most of them from Indian and Pakistani timelines, and 50 famous sounds. For the clips it also knows what is seen, what is said, the best seconds, and how well known it is.

```bash
node <skill>/scripts/memes.mjs moods                       # all moods
node <skill>/scripts/memes.mjs find waiting --video        # clips for a mood
node <skill>/scripts/memes.mjs find "small change"         # or words, pictures too
node <skill>/scripts/memes.mjs look 43328                  # one sheet with 12 moments and what is said
node <skill>/scripts/memes.mjs sounds awkward              # sounds: situation first, then popularity
```

**Choose by situation first, then by popularity.** The search does it in that order. A famous clip at the wrong moment is noise. A fitting clip that nobody knows is only a strange video. `known 4` or `5` means most of the team has seen it: then it needs no explanation, and that is the whole point. Look at the sheet before you use one, every time.

## Show the real clip

A meme works because people recognize it. So play the raw clip, with its own sound. A redrawn meme loses the face, the voice and the grain that people laugh at. Redraw one only when the joke is that one of your own characters does it, once in a film, seldom twice.

```bash
node <skill>/scripts/memes.mjs cut 43328 --as wall --from 0.5 --for 3 --words "What is said, in the language of the film"
```

```js
scene({
  id: "promise",
  say: ["The client asked for one {small}small change.", "I said: five minutes."],
  clips: [
    { use: "wall", at: "small", mute: true, top: "Me, explaining the scope", rot: -2 },   // on a piece of the screen, the film goes on
    { use: "stare", after: 2, full: true },                                                // the whole screen, everything waits
  ],
```

| | Overlay | Full screen (`full: true`) |
|---|---|---|
| Use it for | a comment on what we see: our character is still there and seems to react to it | the punch line itself, a time jump, the biggest reaction |
| Length | 2 to 4 seconds | 1.5 to 4 seconds |
| Place | on a calm part of the picture: `x`, `y`, `w`. Never on the face that is talking, never on the caption | cut in hard and cut out hard, no transition |

- `after: 2` starts when line 2 is over, and the voice waits for the clip. This is the normal way: setup by your film, punch line by the clip, then `rest` seconds of quiet (0.6, give a big one 1.2). `at: "word"` plays while the voice goes on. Use it only for clips without talk, or with `mute: true`.
- The music stops by itself while a clip with sound plays, and comes back after it. The clip is as loud as the voice.
- `top: "When the build is green"` is the line that ties the clip to your story. On an overlay it stands on a strip, full screen it stands on the picture. Under 7 words. Many clips need none, because the scene before said it.
- `words` is shown as the caption while the clip plays, so people who do not know Hindi or have no sound still get it. Translate the sense.
- Cut to the moment. Without `--from` and `--for` the tool takes the best seconds the library knows, and the English meaning as the caption. Look at the sheet and trim it further. Leave the face half a second after the line. Nobody needs the walk into the room.
- `--key green` takes the green away from a green screen clip, so the cat stands in your scene without a frame. `fill: true` lets an old square clip fill the screen, otherwise its sides are a dark blur of itself. `--crop` removes black bars and other people's logos.
- A user may bring clips of their own: `cut my-file.mp4 --as name`.
- About one clip in 20 seconds, in different ways: two full, two small, one sound. The film stays the film.

**Sounds.** The famous ones play on their own too: `s.sound("meme-fahh", "line2.end+0.2")`. Put it after the punch line, never on it, and not together with a clip that has its own sound. Two or three in a film.

**Rights.** Clips and meme sounds belong to films, shows and people. They are fine for a film that stays inside the team. Not for a public page, an ad or a customer film: say this to the user, and use your own drawing and the free sounds there. `check.mjs` lists what is not yours. The clips stay on the computer in `~/.local/share/matinee/clips` and are never part of this skill. Before the first download ask the user (about 2 MB for a clip, 3 MB for all sounds: `fetch <ids>`, `get`).

Never put a colleague's name on the person in a clip in a way that makes one of them look bad. Put a job or a situation there: "Sales", "Friday, 5 pm".

Every clip was looked at in six moments, the still pictures only by their title. Nobody has listened to the clips: what is said comes from a machine and from knowing the scene. So ask the user to play each clip you chose once, with sound. A line that starts with `careful:` says what to watch for. `check` in the file means that nobody has looked at that one yet. Politicians, religious signs and lines not for work stay hidden without `--all`, and there they should stay for a mixed room.

**More clips, by hand.** memes.co.in has about 3,500 clips. Its terms forbid automatic access and public use, so never read it with a script. Give the user the page and let them pick and save: [funny](https://memes.co.in/category/video/funny-memes), [dank](https://memes.co.in/category/video/dank-memes), [laughing](https://memes.co.in/category/video/laughing-memes-), [troll faces](https://memes.co.in/category/video/troll-faces-memes), [cats](https://memes.co.in/category/video/cat-memes), [templates](https://memes.co.in/category/video/meme-templates), [popular](https://memes.co.in/category/video/popular-memes-).

## What to show when

| The moment | Search | What works | Clips to look at first | Sound |
|---|---|---|---|---|
| Angry | `angry` | someone tries to stay calm and loses, over something tiny | tarikh par tarikh 42033, Magnus hits the table 42712, dhai kilo ka haath 42025 | `meme-boom` |
| Roast | `roast` | a gentle, fatherly voice says the hard thing | entry achhi hai lekin 35526, nikal gayi hawa 18782, emotional damage 24042 | `meme-rimshot` |
| Troll | `savage-reply`, `troll` | an impossible question gets an equally impossible answer, seriously | kaisa laga mera mazak 20544, no one cares 25895 | `meme-hehe-boy` |
| Happy, a win | `celebration`, `proud` | far too much joy for a small win | coach goes wild 16498, here comes the money 23816, dil garden garden 22705 | `meme-airhorn`, `meme-crowd-cheer` |
| Sad | `sad`, `heartbreak` | great tragedy for a small loss, one tear, a slow walk away | Ronaldo in tears 42118, Pedro Pascal laughs, then cries 17709 | `meme-sad-piano`, `meme-crowd-aww` |
| Fail | `fail`, `regret` | freeze right after the confident mistake | directed by Robert B. Weide 29009, tehelka omelette 42206, facepalm 13738 | `meme-fahh`, `meme-scratch-wut` |
| Shock | `shock`, `disbelief` | a slow turn of the head, a slow push in | kehna kya chahte ho 11545, asambhav 35100, Vince McMahon 24080 | `meme-dun-dun-dun` |
| Awkward | `awkward`, `embarrassed` | nobody answers, and we stay too long | gajab bejjati hai 21963, two people avoid a look 44102 | `meme-crickets` |
| Waiting, a deadline | `waiting` | "five minutes", then the clock | Mr Bean 42288, a few moments later 28797, skeletons 26810 | `meme-clock` |
| Explaining | `explaining`, `ignore` | long, wise words, and nobody listens | talking to a brick wall 43328, two cats 35993, tu samjha nahi 35117 | silence |
| Meetings | `work`, `plan` | a meeting about the meeting | meeting meeting 34607, sharks plan something 22534, mast plan hai 35474 | `meme-bruh` |
| The boss arrives | `boss`, `dramatic-entry` | everybody types at the same moment | your father is here 19928, bhool to nahi gaye 34922 | `meme-open-up` |
| Excuses | `excuse`, `lying` | an apology that explains nothing | win hai ya learn hai 41918, this is business 35435 | `meme-pc-error` |
| Suspicious | `suspicious` | two people look at each other, the cake is gone | khao maa kasam 34768, Doakes stares 43335 | `meme-suspicious` |
| Tired, Friday evening | `tired`, `exit` | a person shuts down like a computer | Cillian Murphy 16481, walks off with headphones 24476 | `meme-pc-off` |
| Dank, absurd | `dank`, `absurd` | perfect logic, crazy result, nobody comments on it | chin tapak dum dum 34702, why are you running 18450 | `meme-boing`, `meme-quack` |

The numbers are for `memes.mjs look`. They are a start, not a list to copy: the same five clips in every film are a tired joke. Search, and take the one that fits this story.

## Never

- **Religion of any kind:** gods, holy people, prayers, festivals, places, clothes.
- **Abusive or dirty words** in any language, also bleeped, shortened or only hinted at.
- Sex, violence that hurts (a light film slap is fine), guns pointed at people, drugs, war, real deaths, politics, caste, skin colour, body, disability, one country against another.
- When you add a meme, check the picture, the sound and the words for all of these. If you are not sure, leave it out.
