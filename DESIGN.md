---
name: zaur.app
description: A faded Technicolor film. Somebody in red went on ahead; follow Zaur, a small pixel dinosaur, past real products until you catch up.
colors:
  forest: "#0b2f33"
  pine: "#17525a"
  quiet: "#4a6062"
  cream: "#fdf1da"
  paper: "#fffaf0"
  mist: "#f3e3c6"
  mist-lit: "#ead3ab"
  dawn: "#ffc9a8"
  ember: "#ff5a36"
  poppy: "#d9402a"
  rust: "#bf2f17"
  live: "#1f7a4c"
  accent: "#a8300f"
  scrim: "rgb(6 28 31 / 0.66)"
  line: "rgb(11 47 51 / 0.18)"
  edge-line: "rgb(11 47 51 / 0.45)"
typography:
  greeting:
    fontFamily: "'Roboto Serif Display', 'Roboto Serif Stand-in', Georgia, serif"
    fontSize: "min(19vw, 33svh, 20rem)"
    fontWeight: 900
    fontStyle: italic
    lineHeight: 0.86
    letterSpacing: "-0.035em"
  display:
    fontFamily: "'Roboto Serif Display', 'Roboto Serif Stand-in', Georgia, serif"
    fontSize: "min(7.4vw, 13svh, 7rem)"
    fontWeight: 900
    fontStyle: italic
    lineHeight: 0.98
    letterSpacing: "-0.022em"
  page-title:
    fontFamily: "'Roboto Serif Display', 'Roboto Serif Stand-in', Georgia, serif"
    fontSize: "min(6.2vw, 9.8svh, 5.6rem)"
    fontWeight: 900
    fontStyle: italic
    lineHeight: 0.98
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "'Roboto Serif Display', 'Roboto Serif Stand-in', Georgia, serif"
    fontSize: "clamp(2rem, 4.2vw, 4rem)"
    fontWeight: 900
    fontStyle: italic
    lineHeight: 1.04
    letterSpacing: "-0.022em"
  title:
    fontFamily: "'Inter Tight', 'Inter Tight Stand-in', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  scene-text:
    fontFamily: "'Inter Tight', 'Inter Tight Stand-in', system-ui, sans-serif"
    fontSize: "clamp(1.05rem, min(1.55vw, 2.7svh), 1.65rem)"
    fontWeight: 500
    lineHeight: 1.42
  lede:
    fontFamily: "'Inter Tight', 'Inter Tight Stand-in', system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.3vw, 1.25rem)"
    fontWeight: 500
    lineHeight: 1.5
  body:
    fontFamily: "'Inter Tight', 'Inter Tight Stand-in', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "'Inter Tight', 'Inter Tight Stand-in', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  round: "clamp(1rem, 1.6vw, 1.5rem)"
  nook: "0.7rem"
  pill: "99px"
  frame: "clamp(1.1rem, 2.4vw, 2.4rem)"
spacing:
  bar: "clamp(4.5rem, 10svh, 6.5rem)"
  edge: "clamp(1.25rem, 6.5vw, 10rem)"
  space: "clamp(4rem, 8vw, 8.5rem)"
  rim: "clamp(9px, 1.1vw, 20px)"
components:
  scene-action:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.cream}"
    rounded: "2em"
    padding: "0.95em 1.42em"
  scene-action-hover:
    backgroundColor: "{colors.pine}"
  scene-action-night:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.forest}"
  scene-action-night-hover:
    backgroundColor: "{colors.dawn}"
  scene-action-other:
    textColor: "{colors.cream}"
    rounded: "2em"
    padding: "0.95em 1.42em"
  scene-action-other-hover:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.forest}"
  wind-button:
    backgroundColor: "rgb(11 47 51 / 0.72)"
    textColor: "{colors.cream}"
    rounded: "50%"
    size: "44px"
  wind-button-hover:
    backgroundColor: "{colors.forest}"
  act:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "0 1.15em"
    height: "2.5rem"
  act-hover:
    backgroundColor: "{colors.pine}"
  act-quiet:
    textColor: "{colors.forest}"
    rounded: "{rounded.pill}"
    padding: "0 1.15em"
    height: "2.5rem"
  act-quiet-hover:
    backgroundColor: "{colors.mist}"
  seg-button:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.forest}"
    rounded: "{rounded.pill}"
    padding: "0 0.7em"
    height: "1.875rem"
  seg-button-hover:
    backgroundColor: "{colors.mist-lit}"
  seg-button-pressed:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.cream}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    rounded: "{rounded.nook}"
    padding: "0 0.9rem"
    height: "2.5rem"
  window:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.round}"
---

# Design System: zaur.app

## Overview

**Creative North Star: "Somebody went on ahead"**

The home page is one walk through a lost, faded Technicolor film. Somebody in a red shirt has gone on ahead with a suitcase. Zaur, a small pixel dinosaur, knows the way. You follow him past eight places where they have just been, each with a real product in it, and catch up with them on a bench above the clouds.

The look comes from the owner's own Midjourney board: deep teal skies, sculpted cream clouds, poppy red, film grain, dusk, and things slightly larger or stranger than they should be. Large slanted lettering stands on the sky like the titles of a film. Whatever has to be read or used is set in one plain sans. Only Zaur is made of pixels.

The lines on the walk do not explain. Each states one small true thing and stops there: "Measure twice." "Still warm." "One seat taken." The plain facts wait behind "Look inside". The site never presents itself as a portfolio (see PRODUCT.md).

**Key Characteristics:**
- Ten stills from one film, edge to edge, joined by one footpath.
- One recurring red: the shirt, the flag, the letterbox, the chairs, the frame.
- Fat slanted serif titles in ember on teal; quiet sans for everything else.
- Something happens between any two stops, and at every stop something moves.
- One pixel sprite in a world with no other pixel art.

## The Story

Keep these in order when changing a stop. The titles are in `say.*` and the controls in `trail.*` of `src/lib/messages`.

| Stop | The title | What goes on there | On the way to the next |
|---|---|---|---|
| Opening | Hi. | They walk off past a red flag; the red frame stands round the picture | Poppies pass before the lens; the frame opens |
| Szkoły Jogi | In for four. / Out for six. | A sail over mats; the title itself breathes, four seconds in and six out; their shoes stand there | A knight on a white horse comes the other way |
| FixTar | Measure twice. | A shed in the dusk; a lamp comes on; they are just leaving | Rain, and one stroke of lightning |
| Zaur | The one you never sent. | A house at night, a figure in the lit window, a letterbox | Letters fly out of the box |
| Jobs | Every sign is right. | They stand before too many signposts | Three sheep; Zaur jumps |
| Kompi | Still warm. | Old televisions: snow, Zaur himself on one, colour bars | A raven overtakes him |
| Kruk | Ask about the roof. | The one pale sky. The raven sits on its post | It flies off; a striped balloon goes over |
| Kino | One seat taken. | They sit before an open-air screen: a countdown, then a film with Zaur in it | Fireflies, dusk |
| Friendly Festivals | Not on the poster. | Lanterns go up over a tent | A sea of mist |
| The end | One seat free. | They sit on a bench with room for one more; the red frame closes | |

### After dark
The clock over the raven's hill has stopped. Whoever finds what it takes to start it has the night: the same ten stops, dark, with different things awake. Eight lights later there is something to go up to the bench for.

| | What is found out | What it takes |
|---|---|---|
| By day | The workbench drawer has a key, the desk drawer behind the letterbox a crank, the attic a mirror. The raven on the roof trades for a cog | The clock is wound, and put to the time on the clock in the hall |
| By night | A lamp, a breath, seven valves, a film, nine stars, an organ, a candle. Each lights its stop | What one room gives, another one needs |
| At dawn | Zaur takes the free seat. It is the ninth photograph in the suitcase | All eight lights |

The titles by night are in `night.*`. The person in red is nowhere to be seen until the end, and is not explained there either.

### The house
“The one you never sent” is true. Somebody in the house by the letterbox wrote a letter, tore it up and went ahead. The hall leads to the kitchen, to the writing room, from there to the wireless and up into the tower, and to the attic. Four rooms hold a piece each: beside the cold cup, in the paper ball that missed the basket, between two stations on the wireless, in the birdcage. The kettle steams up the kitchen window, and what a finger drew on it says which two stations. In the tower the pieces make one sheet again. Pressing the letterbox posts it, and the house answers: whoever stood at the window has gone, and every window lights up in turn, two of them for the first time.

It is a story of its own. It can be played before, during or after the game, in any order, and the game never needs anything from it (`letter` in `quest.ts`). In the house Zaur helps with the letter, unless the game leads through there. The letter does not say who wrote it, or to whom.

### Named Rules
**The Nobody Asked Rule.** The game is never announced, advertised or counted. No score, no list of tasks, no “you found”. The walk, the products and the contact details are the same for whoever never notices it.

**The Left-Behind Rule.** A stop has one short, slightly odd title. Leave the space below it for the actions. Project details live behind “Look inside”.

**The Overheard Rule.** A title is something an adult might say in passing: concrete, dry, true of the product or the picture, with the other half left out. "Measure twice." never adds "cut once". No fairy-tale instructions, no riddles, no mood words. "One seat taken." at the cinema and "One seat free." at the end belong together; change both or neither. In other languages write the line that people there would say, not a translation.

**The Red Thread Rule.** The person in red is always seen from behind and never explained. They are the "I" of the page. Do not show their face.

**The Way Back Rule.** Everything that happens between stops follows the scroll, so going back sends it back. Nothing blocks, waits or has to be found.

**The Plain Name Rule.** The button at a stop carries the product's name, and the heading begins with it for screen readers. A visitor in a hurry can reach contact links and Projects on the first screen.

## Colors

Sampled from the film: its teal at the darkest, the worn paper of its postcards, and its poppies. The tokens live in `src/lib/site.css`.

### Primary
- **Forest** (`forest`): text on paper, filled buttons, the footer and the call tape. **Pine** (`pine`) is its hover.

### Secondary: one poppy, three grounds
- **Ember** (`ember`): poppy on a dark sky. Titles and the one filled button of a stop; also the heart, today's point in a chart, the dot of work in progress.
- **Poppy** (`poppy`): poppy as a surface. The film's frame, and the browser's own bar while the frame is there.
- **Rust** (`rust`): poppy as words on paper. Page titles, headlines and the sheet's title on cream, and the raven's title on its pale sky.
- **Dawn** (`dawn`): ember as light. Hover of an ember button, selection, a package's head while the booking passes, a cancelled ticket, a stopped payment on the dark tape.

### Tertiary
- **Live** (`live`): the dot of a site that is running inside a window. Nothing else.
- **Accent** (`accent`): read only by the calendar widget, for small day labels.

### Neutral
- **Cream** (`cream`): the ground of every page, the sheet, the search and the menu; text on dark skies.
- **Paper** (`paper`): inside windows and fields.
- **Mist** (`mist`, `mist-lit` on hover): unpressed choices, row hover, quiet fills.
- **Quiet** (`quiet`): secondary text on cream, paper or mist.
- **Lines** (`line`, `edge-line`): hairlines inside things; the stronger one round controls.
- **Scrim** (`scrim`): behind the sheet and the search.

Each scene has its own `sky` in `src/lib/trail/scenes.ts`: the colour at the very top of its picture. It stands behind the menu, fills the space above the picture on upright screens and colours the browser's bar. Colours inside a scene (lamp light, television snow, lanterns) belong to that picture, in `Place.svelte`, and are used nowhere else.

### Named Rules
**The One Poppy Rule.** Ember on dark skies, rust on paper, poppy as a surface. Never swap them: ember on cream reaches only about 2.8:1.

**The Text on Sky Rule.** Words stand on sky. Text must reach 4.5:1 there and titles 3:1, in all five languages; the longest translation reaches further down and to the right. If a picture is too bright behind the words, grade the picture, not the type.

## Typography

**Lettering:** Roboto Serif at its blackest, slanted, cut to display use (900 italic, self-hosted, SIL Open Font License 1.1). **Text:** Inter Tight (500 and 700, self-hosted). Both have size-matched stand-ins while they load. **One handwriting:** Caveat 600 (self-hosted, SIL Open Font License 1.1), cut to the letters of the five languages, for the letter in the house and for nothing else. If its words change, look at it in all five: German is the longest.

The lettering is for titles: what you would see written over a film. Names, buttons, figures, code and every sentence are Inter Tight. Numbers that change or line up use tabular figures.

### Hierarchy
- **Greeting** (`greeting`): "Hi." and nothing else. It is as large as the word's own length allows in each language.
- **Display** (`display`): the title at a stop, at most 6em wide. Upright screens use `min(13.6vw, 8.6svh, 6rem)`. Ukrainian runs smaller, because its words are longer.
- **Page title** (`page-title`): packages, clients, templates, the missing page.
- **Headline** (`headline`): a part of a page. The sheet's title has the same lettering, `clamp(2rem, 7cqw, 3.6rem)`.
- **Title** (`title`): a package, a group inside the sheet, in Inter Tight. Site names and folds run larger, up to about 2rem.
- **Scene text** (`scene-text`): the one or two lines under a title, at most 41ch.
- **Lede** (`lede`): the line under a headline, at most 58ch.
- **Body** (`body`): 52 to 66ch.
- **Label** (`label`): controls, versions, notes; 0.8125rem at the smallest outside the sky player.

The root size grows above 1600px wide (`clamp(100%, 0.5vw + 0.5rem, 150%)`), and everything in rem grows with it.

### Named Rules
**The Three Files Rule.** Inter Tight 500 and 700, and the lettering at 900 italic. No other weight is loaded, so none may be asked for.

**The Titles Only Rule.** Never set a sentence, a button or a figure in the lettering.

**The Cyrillic Rule.** Declare a Cyrillic file once per weight, never as a `500 700` range: a range makes Chrome drop the Latin letters to the system font.

## Layout

**The trail.** Ten stops, one screen each. The words hang around one height in the sky on the left and never climb into the bar; the place stands on the right; the path crosses the foot. The stage is sticky and the camera follows the scroll. The last picture never leaves: after a rest of 30svh the foot of the page comes up over the grass, the words stay, on a tall phone the picture gives way a little so the bench is seen, and Zaur steps up onto the foot. Neighbouring scenes meet behind a soft edge 34vw wide (60vw on upright screens).

**Upright screens** (`max-aspect-ratio: 1/1`): the words come first, under the bar, and the picture lies below them, fading up into its sky colour.

**Still layout.** With reduced motion, without script, or under 540px of height, the same stops stand one under another as still scenes. Every change to the trail must work there too.

**Other pages.** A scene (`Vista`), then parts on cream. A part (`.part`) has the `space` margin above it and the `edge` margin at its sides. On phones (760px and under) `bar` is 4rem and `edge` is 5.5vw. Grids fold to one column at 900px, the client sites at 700px. The sheet's contents follow the width of the sheet, not of the screen.

### Named Rules
**The Native Scroll Rule.** Scrolling stays the browser's own, one screen to a stop, so hash links, the scrollbar and Back work. Never intercept the wheel or a finger. The one exception is Page Down, Page Up and Space: the browser's own step is an eighth short of a screen and soon leaves the reader between two stops, so on the trail they go exactly one stop on or back.

**The Scene Rule.** Every scene is 1672x941, with calm sky on the left, its place on the right and one footpath crossing the foot.

## Elevation & Depth

Depth comes from the pictures and from whoever passes before the lens. Page surfaces are flat and separated by hairlines and by cream, paper and mist. Only two things that open over a page cast a shadow.

### Shadow Vocabulary
- **Menu** (`box-shadow: 0 10px 40px rgb(11 34 39 / 18%)`): the Projects list.
- **Search** (`box-shadow: 0 24px 80px rgb(9 26 32 / 0.35)`): the search dialog, over the scrim.

The film's frame is drawn as a spread shadow in poppy with a thin dark inner line; that is a border, not elevation. Zaur stands on a small blurred ellipse, so he touches the path.

## Shapes

The frame has the largest corners (`frame`). Windows have large soft corners (`round`), things inside them smaller ones (`nook`), and buttons and choices are pills. The round toggle, the wind button and the status dots are circles. Borders are 1px; the outlined button on a scene has 1.5px. Icons are drawn in a 24-unit box with 2-unit rounded strokes in the text's colour; the heart alone is filled.

## Components

### Zaur
Curious, nerdy, well-meaning, a little clumsy. `Zaur.svelte` draws the original `@nomideusz/zaur-world` frames, 20x18 pixels with crisp edges, in their own colours.
- He is 72 to 118px wide on the trail, 68 to 106px on other pages, 64px on upright screens.
- He walks as the page scrolls. At a stop he looks up at 1.6s, blinks at 2.8s and settles at 5.2s into the scene's `rest`: `sit`, `sleep` or `look_up`.
- He looks up at whatever flies and jumps at thunder and sheep (`mood` in `meetings.ts`).
- Pressed, he hops for 450ms with the surprised frame.
- With reduced motion he stands still. In `late` scenes he is slightly dimmed.

### Trail
`Trail.svelte` moves the camera; the words are in `src/routes/+page.svelte`.
- **Meetings** (`meetings.ts`): cut-outs that cross the view with the scroll, by the stop they come after.
- **Film** (`film/`): the whole walk in one WebGL canvas instead of layers of CSS, with at most two scenes drawn at a time. Each painted picture keeps its look and gains depth from a map (`scripts/relief.mjs`), wind in its grass and slow clouds; what else goes on at a stop is in `plates.ts`. The hill (`hill.ts`) has its raven, the same cut-out on a net that bends, and its room (`loft.ts`). The film is fetched once the page has loaded and is quiet, or at the first movement for whoever saves data, and it is rehearsed unseen, so nothing is drawn for the first time in front of anybody. The pictures stay underneath for whoever has no WebGL, wants no motion, or loses the graphics card, so whatever moves in `Place.svelte` needs its twin here. The wind button stops all of it.
- **Air** (`air.ts`): petals, rain, fireflies and dust on one canvas, thirty times a second, faint behind the words.
- **Places** (`Place.svelte`, `Flag.svelte`): what moves at a stop, laid exactly over its picture.
- **The frame** stands round the first and the last picture and grows out of view as the walk begins.
- **The opening** pairs the greeting with contact links. Leave the path clear. Visitors can scroll or press the flag to start the walk.
- **The scenery stays on site.** A glint catches the eye at each physical entrance. At the workshop, one knock lights the window and startles Zaur. Two knocks anywhere on its scenery take the visitor to the workbench. Keyboard users can enter any room with one press. The house at the letterbox has its own front door: pressing any part of it leads to the hall, and the letterbox still leads there between the shelves. “Look inside” always opens the factual sheet. Only a named link leaves the site.
- **The rooms** (`Room.svelte`, `play/`) are reverse shots on the same film stock. Keep the centre of each photo playable in a portrait crop. A visitor can pull the workshop doors, run a finger around the compass or wind the film back. Use an action that belongs to the object. Leave screen captures to the details sheets.
- **The walk remembers** what the visitor has touched. The marks on a postcard at the tower can turn up on television, on the big screen and inside the suitcase. Festival lanterns reach the summit. Keep these discoveries in memory for the current walk. Keep the named project link available on the trail, and show it quietly in the corner after a discovery.
- **Still scenes** keep the discoveries with motion switched off. With scripting off the named links and the native details sheets remain available.
- **Arriving by a link** puts the focus on the words of that stop, so Tab goes on from there. The language switch and the language links keep the stop too (`here.svelte.ts`).
- **The end is quiet.** One line, two answers and the addresses: no portrait, because whoever is in red stays a mystery, and nothing about being open to work.
- **The wind button** comes first in the order of Tab. At the lower right, it stops everything that moves by itself, and is remembered. Anything new that moves on its own must read `wind.on`.
- A distant link takes him straight there in 1.5s, not past every stop between.
- The pale scene darkens towards the night beside it. The menu changes ink over the sky, each end on its own (`menu.ts`). Where neither ink reads well, a veil of plain sky comes in behind it.
- Only the valley and flag need to load before the walk starts. The first movement brings the next landscape. Preload an interior when someone approaches its entrance with the pointer or keyboard. Pause the weather behind a dialog.

- **The game** (`play/`): what can be done where, what it takes and what comes of it is plain data in `quest.ts`; the visitor's own progress is in `journal.svelte.ts`. Ask Zaur, in the corner of a room, and he looks towards the next thing. There is no text. Everything that is taken, turned or lit works with a finger and with the keyboard, and has a name for screen readers. Nothing depends on sound or on speed: a breath may be short, a wrong valve can be undone.
- **The deep rooms** are painted, with depth from a map and real light (`film/chamber.ts`), and what can be picked up is solid (`film/objects.ts`). Where there is no WebGL the same picture and the same places are there, flat.
- **The letter** is torn along the lines in `play/letter.ts`. In the tower a finger pushes a piece and a tap turns it; the arrow keys and Enter do the same. The house's answer is part of the film (`answer` in `film/plates.ts` and `film/night.ts`), and `House.svelte` shows the same lit windows where there is no film.
- **The night** (`nights.ts`, `film/night.ts`) is a second picture over each stop, with the one light somebody has lit there. Its code and pictures are fetched when it gets dark, never before, and it is made ready while nobody is scrolling. The lever in the clockwork switches between day and night afterwards.

**To add a room:** a picture in `rooms/<id>.webp` with its origin, its depth through `scripts/depth.mjs`, its id in `deep` in `rooms.ts`, a component made of `Chamber`, `Spot` and `Thing` in `play/Scene.svelte`, its way in `quest.ts`, and `door.<id>` in all five languages. By night, a stop's picture goes to `nights/` and its depth through `scripts/nights.mjs`. Run `pnpm test`.

**To add a stop:**
1. A picture that keeps the Scene Rule and the film look, as `src/lib/trail/<name>.webp`, with its origin beside it in `<name>.webp.json` (prompt, source, createdAt).
2. An entry in `scenes.ts`: the colour at the very top, a 24px preview, the road's height at 0, 1/4, 1/2, 3/4 and the full width, and `night`, `late`, `has` or `rest` where needed.
3. Its depth for the film: a depth map of the picture from Depth Anything, the stop's name and road in `scripts/relief.mjs`, and `node scripts/relief.mjs <depth folder>`, which writes `film/<name>-relief.webp`. Without it the scene stays soft. A new `has` also needs its entry in `film/plates.ts`.
4. A line in `itinerary` in `src/routes/+page.svelte`, with the id of a product in `catalog.ts`, and somebody to meet on the way in `meetings.ts`.
5. A matching interior in `src/lib/trail/rooms/<id>.webp` with its origin beside it. Place the entrance in `rooms.ts` as percentages of the landscape. Add the interior's interaction to `play/Scene.svelte` with equivalent keyboard and touch controls.
6. The clue `say.<id>` and the accessible names `door.<id>` and `object.<id>` in all five files of `src/lib/messages`.

### Buttons
- **On a scene:** one filled pill with the product's name, at least 44px high: ember with forest text, or forest on the pale sky. Where it opens a demo it says so, in the lighter weight, and so does the GitHub behind "Just looking". Beside it "Look inside" is only underlined text, and profile links have no underline until hover. The end alone has a second, outlined pill.
- **On a page** (`.act`): a filled pill. `.act.quiet` is the outlined one beside it.
- **States:** colour changes in 160ms. Focus is a 2px outline, 3px away (5px on scenes). On grass and road, where neither ink holds, it is a cream ring on a forest band. A disabled button loses its fill and turns quiet.
- **Touch:** controls grow to 2.75rem on coarse pointers.

### Choices, ranges and fields
`.seg` is a row of small pills, the pressed one filled with forest. `.range` is the browser's slider in forest under its label. `.field` is a paper box with an `edge-line` border and a quiet placeholder.

### Navigation
The heart and zaur.app on the left; Projects, Packages, Clients, search and language on the right. Over scenery it has no background. On a page it turns cream with a hairline as soon as text can pass under it. In the Projects menu a name leads to its place on the trail and the arrow beside it straight to the running product; Tab past its end shuts it. On phones the links move into one menu, and with very large text the heart stands alone for the name. Templates are linked only from the foot of the home page.

### Window
`.window` holds anything that runs or a capture of it: one sheet of paper with a hairline border, divided inside by hairlines. A live site has a bar with its state dot, address, Desktop/Mobile choice and a link out.

### Sheet
"Look inside" opens a cream sheet from the right (at most 64rem wide, 280ms), headed by a closer view of the same place. Here the copy is plain and exact. The title is the site's address, or the product's name where the address says little ("Zaur Mail"; Zaur alone is the dinosaur). Where the product asks for an account first, its demo is the filled button. A link to `#how-<id>` opens it, and opening it puts that address in the history, so Back shuts it. The Close button floats in the corner; on phones it has a bar to itself.

### Search
A cream dialog over the scrim: the question, up to eight rows with a kind, a name and what it is, and a Close button. Only the rows scroll. Products come before packages and templates among equals, and near misses show only when nothing matches outright. From svelte-search's own row on the packages page it opens with its workings on show: the folded query, the trigrams and the scores.

### Signature demos
- **Booking machine:** five packages in one window. Each head lights in dawn as the booking passes, then fades in 0.5s.
- **Tape** (`Tape.svelte`): the real calls, light on forest. Only a refused payment is coloured.
- **Sky** (`Sky.svelte`): the radio and sky player is a world of its own, with its own colours by hour and weather. Do not take its colours elsewhere.

### Outside the page
- **Share picture** (`static/og.jpg`, 1200x630): a shot of the real first scene. Shoot it again when that scene, the greeting or the lettering changes.
- **Icon** (`static/favicon.svg` and its sizes): the raven, the owner's own mark, in its own colours.

## Do's and Don'ts

### Do:
- **Do** make every stretch of the path an event: someone passes, the weather turns, a light goes on.
- **Do** keep the lines short and a little mysterious, and the facts one press away.
- **Do** let one red run through everything.
- **Do** keep Zaur fully pixelated, in his original frames and colours.
- **Do** keep secondary discovery links minimal and slightly ambiguous.
- **Do** keep text on sky at 4.5:1 and titles at 3:1 or better in every language.
- **Do** keep the still layout complete, with every stop, link and sheet.
- **Do** use the tokens in `site.css`, not copies of their values.

### Don't:
- **Don't** write "I built", "I run" or "I made" on the walk, or explain a product there.
- **Don't** make pixel-art scenes, use pixel fonts or turn Zaur into a game-style dinosaur.
- **Don't** give Zaur a heart, a smile, a speech bubble or any hint above him.
- **Don't** call or shape the site as a portfolio.
- **Don't** set ember on cream or rust on teal.
- **Don't** set text in the lettering, or add another weight.
- **Don't** put words over the place, the trees or the path.
- **Don't** let anything move for long that the wind button cannot stop.
- **Don't** take over scrolling.
- **Don't** hint on the trail that there is a game.
