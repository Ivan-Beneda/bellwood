# Bellwood · The Singing Mist

On the first night of frost, the bell of Stillford must fall silent. Žofa rings it to guide her daughter home through the fog. The kitchen clock strikes the same minute nine times.

Play as Mila, Žofa’s granddaughter, in a short illustrated role-playing adventure. Bargain with a water sprite, a fairy and a mountain shepherd. The promises you make change what happens to the river, meadow and flock. When you reach the belfry, decide who will call the dawn.

[Hrať po slovensky](https://ivan-beneda.vezen.chatgpt.site/?p=bellwood&lang=sk) · [Play in English](https://ivan-beneda.vezen.chatgpt.site/?p=bellwood&lang=en) · [Ovládanie a tipy](docs/hranie.md)

![Mila and Grandmother Žofa at the cottage in Stillford](docs/preview.webp)

## A second tale · Twelve Windows

Open **Twelve Windows** from the title or any ending. Carry starlight to twelve cottages. A wooden bridge holds, blue ice cracks and bells swap the open sun and moon ribbons. Each of three keepers can remember a promise from the first tale. Choose a different crossing for each of their questions to discover another last page.

[Rules in English and Slovak](docs/windows.md) · [A crossing on a phone](docs/windows-phone.webp) · [Eight endings and the route solver](src/procession.ts)

![A winter paper theatre in which Mila collects stars and crosses fragile ice](docs/windows.webp)

## A first journey

- Tap the marker above Žofa, or press **E** to walk over and speak. Choose the copper leaf to reveal hidden echoes, or the hare for a quicker step.
- Visit the three keepers in any order. Turn the linked floodgates, weave one continuous thread and answer three melodies. Each puzzle has a hint. Every melody can be read on screen.
- Take a gift back to another place. A dry fern, a torn banner and a silent set of chimes hold clues to the white stag’s request.
- Find a memory of Mila’s mother in each of the six locations. A red thread from the handbell points to the active memory. Two of the four endings depend on optional discoveries.
- Open **Journal → Echoes** to see a new cross-stitched patch for each memory. Collect all six to make the red ribbon that Mother mentioned to Ruža. Swap two patches at a time until the symbols form an unbroken line from sun to star. Listen to the sequence of bell phrases or follow the lit patches with sound muted. Visit the cottage again after you finish.
- Each ending has an illustrated scene. Choose **View scene** to save a postcard, or **Back to the bell** to explore another choice. Starting over keeps the endings in Mila’s journal.

[Conversation](docs/conversation.webp) · [The white stag](docs/forest.webp) · [Touch layout](docs/phone.webp) · [Title screen](docs/title.webp)

![The six hand-drawn cross-stitch patches in the basket ribbon puzzle](docs/ribbon.webp)

[Finished ribbon on a phone](docs/stitched-phone.webp) · [Journal](docs/echoes-phone.webp) · [The completed knot over Žofa’s door](docs/knot.webp) · [Download an example from the game](docs/bellwood-stuha.png)

The **[Valley map](docs/map.webp)** previews a walking route as you focus a location, hover its marker or choose a destination from the list. The red line follows the open paths. The markers still take you straight to a place you have visited, or set a guide for a new one. A small gold sprig marks each recovered memory.

## Controls

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Walk | A / D or ← / → | Tap the path or hold an arrow |
| Run | Hold Shift while walking | Keep an arrow held down |
| Approach or interact | E, W, ↑, Enter or Space | Tap a marker or the action button |
| Follow the current objective | F | Tap the arrow beside the objective |
| Choose a reply | 1–4, or ↑ / ↓ and Enter | Select the reply |
| Listen for an echo | Q | Ring the handbell |
| Map and fast travel | M | Map icon |
| Tasks, skills and echoes | J | Journal icon |
| Choose ribbon pieces | 1–6, H for a hint, Backspace to undo | Select two pictures to exchange them |
| Puzzle hint | H | Hint |
| Hide the field controls for a view of the valley | V, then V to return | Pause → Hide controls, then tap to return |
| Pause and resume | P | Pause icon, then Resume |
| Close a panel or pause in the field | Escape | Close icon or pause icon |

## Local setup

Use Node.js 24 or newer. From a fresh checkout run

```sh
npm ci --ignore-scripts
npm run check
npm test
npm start
```

Open [English](http://127.0.0.1:4173/?lang=en) or [Slovak](http://127.0.0.1:4173/?lang=sk). Set `PORT` to change the local port. Run `npm run build` for the flat static site in `dist/`. All game assets load from relative URLs. Once loaded, play and postcard generation work without a connection.

To test a browser, install Chromium with `npx playwright install chromium`, then run `npm run test:browser`. Set `CHANNEL=msedge` to use an installed Edge browser. The [testing notes](docs/testing.md) explain the embedded route, QA options and test coverage.

## How it works

- [World and progress](src/world.ts) keep walking coordinates, reversible doors, learned abilities, promises and visited locations in one journey. A breadth-first search finds an available route to the current objective.
- [Dialogue](src/story.ts) binds replies to their consequences. The player can switch languages during dialogue. The game replays the selected replies from the conversation checkpoint in the new language.
- [Puzzles](src/trials.ts) use a modular rotation invariant, a search over unfinished paths and a sequence matcher. A hint can recommend undoing a step when a weave reaches a dead end.
- [Canvas renderer](src/view.ts) combines seeded scenery, animated character rigs, weather, foreground plants and individual field effects. The scenery is built in memory. The illustrated postcard is [drawn locally](src/postcard.ts) from the same shapes.
- [Twelve Windows](src/winter.ts) keeps playable branches and progress for a second story. Each page replays its saved sequence against the board, including broken ice and which belfry gates are open. A shortest-path search finds an available move or a useful undo count.
- [Web Audio](src/sound.ts) synthesizes the score, bell partials, footsteps and wind on demand. The final chord follows the player’s promises. Music, sound, volume, motion and the guide arrow can be adjusted independently.

## Design references

- [ÚĽUV’s account of the embroidery sampler from Polomka](https://uluv.sk/casopis-rud/1-2004/vzorkovnik-vysiviek-z-polomky/) describes geometric cross-stitch work. [Slovakia Travel on Čičmany](https://slovakia.travel/en/cicmany) connects painted timber buildings with ornament on cloth. The six [15 × 15 stitch charts](src/fabric.ts) are original illustrations of fictional memories. The setting combines references from different parts of Slovakia.
- [Pentiment’s art direction](https://pentiment.obsidian.net/) provided a useful example of carrying a craft medium across the world and its interface. Bellwood repeats the valley’s ornaments inside the journal and the printed ribbon. [Inkle’s design notes on 80 Days](https://www.inklestudios.com/2014/04/15/so-what-is-eighty-days) informed the decision to let the route preview reflect choices made during conversations. Sources reviewed on 18 December 2026.

## Scope and credits

Bellwood is an original AI-assisted portfolio game. Its setting and characters draw on Slovak mountain folklore, painted timber houses, embroidered textiles and shepherd music. The story, vector artwork, animation and score were created for this game.

The game keeps one journey, the arrangement of the basket ribbon, the paper theatre and preferences in this browser. Completed puzzles and choices persist. Leaving one of the three unfinished keeper puzzles starts that puzzle over. The ribbon survives reload while its undo history stays in the current tab. Starting a new main story resets the ribbon and leaves both the endings gallery and theatre progress intact. There is no account, cloud sync, analytics service or remote game API. If storage is unavailable, the current tab holds the game in memory.

[Alegreya](https://github.com/huertatipografica/Alegreya) and [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) are by their respective project authors. The build bundles the Latin and extended Latin font files from Fontsource with both SIL Open Font License 1.1 notices. TypeScript, esbuild and Playwright are development tools.
