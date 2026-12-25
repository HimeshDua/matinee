# Worlds: a new personality for every film

Contents: [What a world is](#what-a-world-is) · [The time test](#the-time-test) · [Choosing three](#choosing-three-to-offer) · [Built worlds](#worlds-that-are-built) · [Making it yours](#making-a-built-world-yours) · [Inventing one](#inventing-a-world) · [Color](#color) · [Ideas](#ideas-that-are-not-built) · [Software into things](#software-into-things)

## What a world is

One material, one light, one way of moving, one way of changing the picture, one sound. A viewer should be able to say "the one with the felt mice" or "the one in the lighthouse". The world comes from the story. What was the week like: a hunt, a rescue, a repair, a long road, a party, a mistake? What does the product touch in real life: letters, bread, teeth, trucks, sleep?

Nothing here is the house style: not paper, not pastel colors, not a mascot, not any voice.

## The time test

A look carries an age. Before beauty, ask whose age it is.

1. **When does the story happen, and how old is the person?** Take both from the card in story.md.
2. **Someone young, or work that happens now:** the look comes from now. What do they watch, wear, scroll and open every day? 3D animated films, bold poster design in motion, product films, game worlds, live shows, sharp collage of today's things. Their clothes, phone, earbuds, screens and rooms are from this year.
3. **Old crafts and historic painting** (miniature, engraving, lace shadow play, sepia, parchment, old theatre) are for old stories: history, a founder long ago, an anniversary, a memorial, somebody older who loves that craft, or when the user asks for it. On a young colleague they look like a costume, and the joke turns against the film.
4. **Culture is not a century.** Somebody from Lahore, Kyoto or Lagos lives in this year too. Never reach for the heritage style of a country because of a name or a passport.
5. Three built worlds are from now: `bignight`, `loud` and `premium`. The others lean to handmade and old. For a film about today, take one of those only when the person would pick it, or invent a modern one.

A film once painted a young tech founder as a court miniature. It was careful work, and it got 5 out of 10 at first sight: wrong age, wrong time.

## Choosing three to offer

1. Look at the film folders next to yours. Leave out their worlds, their main colors and their type.
2. Take three that differ in at least four of these: material, light or dark, warm or cold, flat or deep, drawn or built, loud or quiet, close or wide. All three pass the time test.
3. One is the natural choice for the story. One is close to the people who watch. One is a surprise that still fits. For each, one sentence that says why it fits *this* story.
4. Build the opening shot of this film in each: a folder for each try inside the film (`new.mjs my-film/tries/felt --world felt`), one scene. Look at each one full size (`look.mjs --at`), and at its 12 moments (`--scene`) if something moves: a string that hangs in the air too early is only seen there. A weak try is not shown, it is improved or replaced. Three or four rounds are normal.
5. Show the three together: `look.mjs --compare my-film/tries/felt,my-film/tries/board,my-film/tries/match`. One line for each. Say which one you would take.
6. After the choice: `new.mjs my-film --take my-film/tries/match`. It becomes the film's look, and story.md stays.

You may offer built worlds, invented ones, or a mix. A world you invent for the story often wins, because nobody has seen it.

## Worlds that are built

| World | Feels like | Take it for | Not for | Moods |
|---|---|---|---|---|
| `paper` | a children's book cut from colored paper on a desk | things sent, sorted, lost and found, small shops, a kind bug story | threats, dense numbers, night | `day` teal and orange, `night` deep blue, `kraft` brown card and brick red |
| `shadow` | black lace puppets behind a cloth, one old lamp | mysteries, access, waiting, a rescue, one hero | many colors, charts, loud launches | `lantern` amber, `moon` blue-green, `meadow` leaf green |
| `felt` | a kind person's sewing box, wool you could stroke | care, health, food, joining and mending | speed, danger, machines | `hearth` terracotta, `midnight` blue and wine, `orchard` sage and coral |
| `print` | a loud happy press the night before the posters go up | many small fixes, a launch, a jam that got cleared, piles | grief, secrets, soft light | `fluo` pink, blue, yellow, `orchard` tomato and green, `nightmail` grey, orange, mint |
| `chalk` | a good teacher staying late at a worn board | how it really works, numbers that lied, a mistake put right | luxury, photos, exact screens | `school` green, `night` navy, `brick` red brown |
| `comic` | an inked night city with one yellow window awake | outages, races, detective work, someone who says no | calm explainers, long lists | `sodium` blue and yellow, `rain` green harbor, `dawn` mustard and teal |
| `blueprint` | an engineer's drawing that starts to work under a lamp | how it works inside, a process, one wrong part | nature, food, stories without a mechanism | `night` Prussian blue, `linen` cream sheet, `umber` brown and teal |
| `pinboard` | a detective's cork board and one red string | a bug hunt, a wrong number, an audit, who did this | feature lists, parties, no question | `lamp` amber, `rain` cold, `heat` dry |
| `theatre` | a tinted paper toy theatre with footlights | an opening night, work behind the scenes, a rule that falls | serious incidents, step by step tours | `gaslight` red and gold, `frost` blue and bone, `harlequin` green and yellow |
| `bignight` | a cartoon launch show in a real hall, with a crowd and a screen wall that plays along | people, teams, a welcome, a roast, fun | bad news, calm explainers, exact screens | `sunset` coral and orange, `lagoon` green and blue, `velvet` raspberry |
| `loud` | a street poster campaign that moves, letters as big as the frame | launches, facts with speed, jokes, under a minute | sad or soft stories, long sentences | `tomato` red and acid yellow, `pool` blue and yellow, `lime` lime and pink |
| `premium` | a dark product film, one hard lamp over one thing | the first look at a product, one object, a parody of seriousness | many people, long lists | `amber` warm, `steel` cold blue, `dawn` red pink |

Each folder in `worlds/` has `world.md` (how to use it), `look.jpg` (open it), `world.js` (copied into your film by `new.mjs --world <name>`, with the folder `images` if there is one) and `sample.js` (a short film: read it to see how scenes are staged, do not reuse its scenes). They are starting points of good quality, not templates. The film gets its own places, props and people.

## Making a built world yours

The second film in the same world must not look like the first. Change at least four: the mood (`"mood"` in film.json, or your own colors), the place (a felt kitchen or a felt harbour), the time of day, the narrator, the typeface, the transitions you use, how close the camera is, the band. Add helpers for the props of your story to `world.js`.

## Inventing a world

Answer these in `story.md`, short and concrete. Then build the materials, then one shot, then look.

1. **Why this one?** The sentence that ties it to the story.
2. **Material.** What is everything made of? What does its edge look like, close up? How does it reflect light? How does it age?
3. **Three facts about the real thing** that a fan would know (ink that does not line up, hinges that show, chatter marks around a woodcut). Look them up if you can. They make the difference between a filter and a world.
4. **Light.** One source, its direction, its color, what happens to it when the story turns.
5. **Space.** Where does the camera stand? What is near, what is far?
6. **Movement.** Who or what moves things here: hands, strings, wind, gears? In steps or smooth?
7. **Changing the picture.** Three to five ways that only exist here, and what each means.
8. **Words.** How do letters exist here: stamped, sewn, painted, carved? One typeface with character, at most two.
9. **Sound.** Six to ten recordings of the material. Which instruments leave them room?
10. **What would make it fake?** Write it down and keep away.

Bodies, faces, hands, animals and everyday things exist as bare outlines in `Cast` (engine.md). Paint them in your material instead of drawing them from nothing. That leaves your time for what makes the world yours.

Build in this order: ground and light, one material helper (a sheet, a plank, a patch) with the right edge and shadow, one figure, one object of the story, then moves and transitions. Look after each. Stop inventing when one shot makes you want to see the next.

Quality that shows at first sight: edges are never perfect lines, no two copies are the same (use the seed), textures sit on the object and not on the screen, shadows belong to the light, things overlap, and there is one detail nobody asked for.

## Color

Do not start with a palette from memory. The usual ones (four friendly brand colors, pastels, purple with blue, dark blue with neon, cream with terracotta) are what everybody gets.

1. **Take the colors of the material and the place.** Printing ink on grey board. Wet slate and one yellow raincoat. Hand-tinted engravings. Rust, lichen and enamel. Name real things, then find their colors.
2. **Decide roles, few of them:** ground (most of the picture), dark (drawing and depth), light, one color that belongs to the hero or the good, one that belongs to the trouble. Use the last two only for that. So color tells the story.
3. **Set the balance on purpose:** about 70 parts ground, 25 parts second, 5 parts accent. The accent is strong because it is rare.
4. **Shift with the story.** A chapter may turn colder, darker, or lose a color. The outcome brings one that was not there before.
5. **Check:** squint at a small picture. Is the most important thing the strongest contrast? Is every written word at least 4.5 to 1 against what is behind it? Put your frame beside the last film: would someone know they are different films from the colors alone?

If the brand has a color, give it to one important thing. The world does not have to wear it.

## Which look for which film

The owner of this skill saw the same 20 seconds in three looks, with the same voice and music, and chose by the job of the film. Start from this table. It is the first of the three samples you show, and your recommendation.

| The film is for | Start with | What makes it work |
|---|---|---|
| A person, a team, making people laugh | **The big night** (`bignight`): a 3D cartoon figure on a real stage, a crowd with phones, a screen wall that plays along, confetti | The wall and the crowd react to every word, so each joke lands twice. The stage can turn into any place |
| A launch: something is out now | **Loud** (`loud`): giant words that fill the frame, flat strong colors, one cut-out figure who stands on, hides behind and is squeezed by the letters | One word or idea per beat, hard cuts on the voice, no calm moment before the joke. Best under a minute |
| The first look at a product | **Premium** (`premium`): near black, macro shots of the real thing, one hard light that sweeps, thin type, a slow heavy camera with fast cuts | Hide the thing, show parts, then all lights on. Detail is the star, words are few |

Two rules that go with it:
- The look is a starting point, never a template. Every film gets its own palette, place, props, voice and music, or two launches look like one.
- One trick worked in all three: build up with more and more (every colour, crowd, music), then stop everything dead for the dry line, music included.

## Modern looks

For people and work of today. Each needs the same care about material, light and depth as a handmade one.

| Look | Real because | Good for | Watch out for |
|---|---|---|---|
| 3D cartoon film (built: `bignight`) | soft light, knit and skin you can almost touch, squash and stretch, a real set with depth | a portrait, a friendly roast, a launch | a cut-out that slides like a sticker: bend it, give it weight, shadow and reflection |
| Poster in motion (built: `loud`) | one huge typeface, flat fields, daring crops, hard cuts on the beat | speed, jokes, lists of facts | calm corporate motion graphics |
| Product film (built: `premium`) | near black, one hard light, macro shots, heavy slow camera with fast cuts | parody of seriousness, one object or one person | empty gloss with no story |
| Live show (built: `bignight`) or game world | crowd, stage, levels, a boss, score by things and not by numbers | wins, a week with many people | copying a known game or show |

**Pictures from an image model** make a modern 3D look possible. What worked:

- Make one figure first and get the face right (age, hair, clothes of this year). Then make every other pose as an edit of the first picture, or with it as the reference, so it stays one person. Ask for "exactly the same pose, position and size" when only the face changes: scenes that are already built keep working.
- Ask for one flat green background, then cut it out by "greener than red and blue". Keying by color distance makes dark hair and trousers see-through.
- Describe a real person only in general words, without a name or a photo, unless they said yes to more. It stays a friendly cartoon.
- Look at the figure on a loud color before you use it: holes and green edges show there.

## Ideas that are not built

Each is a real craft that flat drawing and textures can do well. Look up the craft for a few minutes first.

| World | Real because | Good for | Its own way to change the picture |
|---|---|---|---|
| Linocut, woodcut | chatter marks near edges, lines that swell and taper, one opaque ink over another | sea, rescue, work songs | the roller inks the frame, the sheet is peeled off |
| Ink and watercolor | hard and soft edges in one shape, pigment that pools, white paper left alone | journeys, nature, care | a wet bloom fills the page, a sketchbook leaf turns |
| Transit map and night train | lines at 45 degrees, enamel signs, even stations, people who want to get somewhere | many teams, hand-overs | a train wipes the frame, we dive into a station |
| Split-flap board in a station hall | letters pass through all others, a click for each, a shadow at the hinge | waiting, deadlines | a wave of flaps |
| Lighthouse in fog | one beam, layers of grey, wet stone | a customer who was stuck | the beam sweeps across |
| Matchbox labels | three flat inks, crude printing, odd animals | small wins, one label each | the box slides open |
| Field guide | plates with numbered insects, pencil notes, pressed leaves | naming strange bugs | a page turns, a glass lens moves |
| Cutaway house or ship | every room visible, people at work in each | parallel teams, a day | the camera climbs to the next floor |
| Weather station | paper charts, brass needles, a storm on the way | incidents, traffic | the front moves over the map |
| Tin toys and wood | painted edges worn off, keys, wheels, strings | machines, helpers, robots | the shelf rolls by |
| Embroidered map, quilt | stitches follow the land | long projects | the cloth is folded |
| Stained glass | lead lines, glass that glows from behind, few movements | one solemn or proud scene | light travels across |
| Neon on a wet street | tubes with supports, dark when off, puddles | one night, one sign | a sign goes out, another starts |
| Kitchen from above | flour, dough, knives, steam, recipes in pencil | mixing, building, shipping | the board is wiped clean |
| Old photo album, collage | corners, captions in white ink, halftone faces | looking back, anniversaries | tissue paper turns over |
| Ice and tents | big white, tiny figures, long shadows, one red flag | long hard builds | snow blows over the frame |

Photographs, filmed hands or generated pictures may be part of a world when they get its treatment (cut out, printed in two inks, pinned up). A generated clip that ignores the world breaks it.

## Software into things

| In the software | In the story |
|---|---|
| A queue | people, parcels or boats that wait |
| A retry | knocking again |
| A limit | a turnstile, a guard who counts |
| A permission | a key, a seal, a gatekeeper with a list |
| A cache | a copy kept in a pocket, which gets old |
| A log | footprints, a diary, a trail of crumbs |
| A bug | a wrong part, a creature, a loose thread, a crossed wire |
| A test | a bridge that one person crosses before the crowd |
| A migration | moving house in one night |
| A merge | two rivers, two halves of a map |
| An integration | two pieces sewn, a bridge from both sides |
| A schedule | a clock that somebody winds |
| An alert | a bell, a flare, a dog that barks |
| A text message | everybody on the pier looks down at the same moment. A bird with a letter. A bell in every pocket |
| Search | a lantern in an archive |
| A release | a ship leaving, a curtain, a bakery opening its door |
| Faster | the same walk, shorter, with a cup that is still hot at the end |
| Switched off for now | a lamp that hangs ready, with the cord in somebody's hand |

A phone or a tablet may be in the film, small, in a hand, next to the face that reads it. When its screen fills the picture for a whole scene, you are back in the website, however well it is drawn.
