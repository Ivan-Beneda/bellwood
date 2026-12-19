# Verification notes

The game uses browser modules built from strict TypeScript. Run the commands from the repository root with Node.js 24 or later.

## Model checks

```sh
npm run check
npm test
```

The [model suite](../tests/model.test.mjs) exercises all six guardian orders, two starting charms, eight combinations of promises and both languages. From each of those 192 journeys it verifies the two regular endings, the two additional unlocks and all four final choices. It also checks return paths, slot ranges, hidden objects, save round trips, rejected input, all reachable gate configurations, loom backtracking and recovery from an incorrect note.

The [ribbon tests](../tests/ribbon.test.mjs) cover all 720 permutations, undo, hint convergence in five or fewer exchanges, both languages, the requirement for six unique memories and the map edges with and without each shortcut.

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

The journey test solves all three instruments, finds six echoes, uses three field gifts, meets the white stag and visits all four endings. It downloads an illustrated postcard, reopens the most recent ending in Slovak and starts again with the ending gallery intact.

Other cases exercise keyboard movement, changes to sound and motion, switching languages during a conversation, pause on loss of focus, touch input, responsive controls starting at 320 pixels, storage refusal and the same-origin frame contract. Playwright touch emulation is the mobile test surface. A physical phone can also be used for a manual pass.

## Static hosting

Copy the flat contents of `dist/` to a web directory. Serve HTML, JavaScript, CSS, WOFF2 and the two font license notices with their matching content types. The local server uses the same files and accepts GET and HEAD requests.

The game starts in English by default. Use `?lang=sk` or `?lang=en` for an explicit language. When embedded, `main#app` has a width-based height to prevent iframe resize loops. The client sets `body.dataset.ready` to `true` after the first frame and reports its rounded height through a same-origin `lab-height` message on load and resize.

The only application storage keys are `bellwood.v1.journey` and `bellwood.v1.options`. The latter contains volume, audio, motion and guide preferences. A journey records positions and quest decisions. The postcard is rendered locally at 1440 × 810 and is downloaded only on request.

## Ribbon and map checks

The full Edge playthrough collects all six memories through normal interactions, switches two patches with the keyboard, undoes the swap and follows the hints to completion. The test checks the local PNG dimensions (1920 × 720) and compares the entire saved journey before and after the puzzle. A second touch test uses a six-memory local fixture at 320 pixels, mutes audio, swaps pieces, downloads a Slovak PNG and travels from a landscape map. The remaining cases exercise the guided search, route preview and direct map markers.

The map and ribbon images in this guide use a local demonstration save with the three voices, six memories and two returned gifts. The PNG comes directly from the game. Mobile layouts are simulated in Edge. Physical touchscreen behaviour and audio latency still depend on the device.

## Manual play checks

- Try both charms. The copper leaf reveals the glints immediately. With the hare, use Q. Check that the ability to collect a memory disappears after that memory enters the journal.
- Enter the loom, make several stitches, pause and resume. The stitches should remain. Exit the loom through the close button and reopen it to start a new pattern.
- Try both outcomes at the mill, meadow and fell across separate playthroughs. Check the scenery after returning and compare the notes in the epilogue.
- Mute audio before visiting the shepherd. Use the score display and visual note highlights. Check the ending card with and without all six memories.
- Open the map and journal in portrait and landscape. Check that controls remain reachable, including in scrollable short-window panels.
