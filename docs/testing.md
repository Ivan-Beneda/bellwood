# Verification notes

The game uses browser modules built from strict TypeScript. Run the commands from the repository root with Node.js 24 or later.

## Model checks

```sh
npm run check
npm test
```

The [model suite](../tests/model.test.mjs) exercises all six guardian orders, two starting charms, eight combinations of promises and both languages. From each of those 192 journeys it verifies the two regular endings, the two additional unlocks and all four final choices. It also checks return paths, slot ranges, hidden objects, save round trips, rejected input, all reachable gate configurations, loom backtracking and recovery from an incorrect note.

The [ribbon tests](../tests/ribbon.test.mjs) cover all 720 permutations, undo, hint convergence in five or fewer exchanges, both languages, the requirement for six unique memories and the map edges with and without each shortcut.

The [theatre suite](../tests/procession.test.mjs) independently models the available bridges as sets. It walks 8,697 reachable configurations across fifteen boards and works backwards from the open houses. It checks every legal move, compares shortest distances and exercises hints on trapped routes. Of those states, 1,315 need an undo. All eight ending combinations survive a storage round trip.

## Browser checks

```sh
npm run test:browser
```

With no additional options the [browser suite](../tests/browser.mjs) builds the game, serves it on a temporary loopback port and starts Chromium through Playwright. The suite uses real button presses, path traversal and puzzle inputs. It runs with GPU acceleration disabled and keeps the normal simulation clock.

On Windows with Edge installed, use PowerShell

```powershell
$env:CHANNEL = 'msedge'
npm.cmd run test:browser
```

| Variable | Purpose |
| --- | --- |
| `CHANNEL` | Select an installed Playwright browser channel such as `msedge` |
| `QA_BASE` | Supply a portfolio origin. The suite appends `/play/bellwood/` and skips the local server |
| `CAPTURE_DIR` | Optional directory for named WebP captures and an exported postcard |

An additional fast-turn case uses the browser's default rendering settings and full motion at 1920 × 1080. It follows twelve pages in sequence using arrow keys, checks the canvas pixels at each turn, returns to the valley and fails if a visible canvas loses its drawing buffer. Run just this case in PowerShell with

```powershell
$env:CHANNEL = 'msedge'
$env:FAST_TURN = '1'
node --test --test-name-pattern "rapid page turns" tests/browser.mjs
```

The game reuses two winter scenery plates and a cast layer. The scenery caches request software backing for repeated reads on Chromium. A [lost canvas](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/contextlost_event) can still occur on a constrained device. On [restoration](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/contextrestored_event), the game invalidates the artwork and redraws from game state.

The journey test solves all three instruments, finds six echoes, uses three field gifts, meets the white stag and visits all four endings. It downloads an illustrated postcard, reopens the most recent ending in Slovak and starts again with the ending gallery intact.

Other cases exercise keyboard movement, changes to sound and motion, switching languages during a conversation, pause on loss of focus, touch input, responsive controls starting at 320 pixels, storage refusal and the same-origin frame contract. Playwright touch emulation is the mobile test surface. A physical phone can also be used for a manual pass.

The two theatre cases play all fifteen boards from the normal menu. One takes both roads using Slovak and keyboard movement. The other chooses the alternate road in English with tap events, starts at 320 × 590, rotates to 844 × 390 and later uses 390 × 844. They reload a partially played page, exercise the hint, undo, settings and book, and check that every target centre can be tapped. The embedded test changes language while the theatre is paused with storage unavailable. Two rows of buttons or a longer translated hint can change the height of the cloth, so the canvas positions are recalculated after the shelf text changes.

## Static hosting

Copy the flat contents of `dist/` to a web directory. Serve HTML, JavaScript, CSS, WOFF2 and the two font license notices with their matching content types. The local server uses the same files and accepts GET and HEAD requests.

The game starts in English by default. Use `?lang=sk` or `?lang=en` for an explicit language. When embedded, `main#app` has a width-based height to prevent iframe resize loops. The client sets `body.dataset.ready` to `true` after the first frame and reports its rounded height through a same-origin `lab-height` message on load and resize.

The browser stores the following four keys locally.

| Key | Contents |
| --- | --- |
| `bellwood.v1.journey` | Position, charm, promises, visited places, voice, echo and ending progress |
| `bellwood.v1.options` | Sound, music and ambience, volume, motion, guide, larger story text and low-power graphics |
| `bellwood.v1.ribbon` | Six-piece order, restored only after collecting all six echoes |
| `bellwood.v1.windows` | Active page, three choices, last pages seen and each board’s current and shortest successful paths |

Theatre progress is separate from the valley journey. Low-power graphics caps the valley canvas at 1280 × 720, uses a lower animation update target and omits the theatre snow. The postcard is rendered locally at 1440 × 810 and is downloaded only on request.

## Ribbon and map checks

The full Edge playthrough collects all six memories through normal interactions, switches two patches with the keyboard, undoes the swap and follows the hints to completion. The test checks the local PNG dimensions (1920 × 720) and compares the entire saved journey before and after the puzzle. A second touch test uses a six-memory local fixture at 320 pixels, mutes audio, swaps pieces, downloads a Slovak PNG and travels from a landscape map. The remaining cases exercise the guided search, route preview and direct map markers.

The map, ribbon, journal, finished knot and phone-sized ribbon captures come from the full browser playthrough. The downloadable ribbon PNG comes directly from the game. Mobile layouts are simulated in Edge. Physical touchscreen behaviour and audio latency still depend on the device.

## Manual play checks

- Try both charms. The copper leaf reveals the glints immediately. With the hare, use Q. Check that the ability to collect a memory disappears after that memory enters the journal.
- Enter the loom, make several stitches, pause and resume. The stitches should remain. Exit the loom through the close button and reopen it to start a new pattern.
- Try both outcomes at the mill, meadow and fell across separate playthroughs. Check the scenery after returning and compare the notes in the epilogue.
- Mute audio before visiting the shepherd. Use the score display and visual note highlights. Check the ending card with and without all six memories.
- Open the map and journal in portrait and landscape. Check that controls remain reachable, including in scrollable short-window panels.
