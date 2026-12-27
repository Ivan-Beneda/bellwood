# Dvanásť okien · Twelve Windows

*Bellwood 1.1 · 27 December 2026*

![Mila on a snowy crossing with a footbridge, a moon ribbon and a belfry](windows.webp)

## Papierové divadlo

V hlavnej ponuke otvor **Dvanásť okien** alebo sem príď po svitaní. Milin ďalší príbeh sa dá hrať aj samostatne. Ak si už niektorému strážcovi niečo sľúbil, spomenie si na to, keď sa budete rozhodovať o ďalšej ceste.

- Ťukni na susedný ostrov alebo použi šípky či **WASD**. Pozbieraj všetky hviezdy a vojdi do domu.
- Drevenú lávku môžeš prejsť aj viackrát. Modrý ľad sa po prvom prechode zlomí. Konce ostanú označené krížikom.
- Zvonica pri každom vstupe prehodí slnko a mesiac. Na stuhu sa dá vstúpiť len vtedy, keď jej značka nie je prečiarknutá. Zvuk si pokojne vypni.
- **H** označí jeden krok po najkratšej ceste. Ak si odrezaný, povie ti, koľko krokov treba vrátiť. **Backspace** vráti jeden. **R** začne scénu odznova.
- **P** pozastaví hru. V nastaveniach zväčšíš text príbehu, obmedzíš pohyb alebo zapneš úspornejšiu grafiku.
- V každom dejstve sa po troch scénach rozhodneš, komu pomôcť. **M** otvorí Knihu okien. Na dvanásť okien pripadá pätnásť máp, lebo pri oknách 4, 8 a 12 existujú dve cesty. Vyber inú vetvu a prejdi jej mapu. Predošlé výsledky sa zachovajú. Všetky tri voľby ovplyvňujú poslednú stranu.

![Ruža asks Mila where to take the light](where.webp)

## A pocketful of stars

Start from **Twelve Windows** on the title screen or after any original ending. This is a separate story with its own progress. A keeper remembers a promise made in the current valley journey. Meeting that keeper for the first time also works.

| Input | Effect |
| --- | --- |
| Tap a neighbouring island, arrows or WASD | Cross a bridge, pick up a star or ring a bell |
| H | Point to the next shortest step, or report how many undos are needed |
| Backspace | Undo the last step, restoring broken ice and the previous light |
| R | Replay just this scene |
| M | Open the Book of windows |
| P or Escape | Pause or close a page |

Collect all the stars to unlock the cottage. You can use wooden bridges repeatedly. Blue ice breaks as soon as you cross it. Entering a belfry swaps the active sun or moon ribbons. Symbols and a strike-through show which ones are available even if sound is off.

Each act has three common scenes and a fourth chosen by you. The book keeps a draft and a best route for each of the fifteen scenes. The number beside a finished page compares the length of your best route with the mathematical minimum. Pick the other branch at 4, 8 or 12 to try a different path. After lighting all twelve windows, open **Story ending** to see how the three choices fit together. A previously completed branch can be selected again without replaying it.

A page holds up to 128 crossings. Reaching that limit leaves Undo, Hint and Reset available. All maps have a solution in sixteen or fewer moves. There is no timer, and hints do not change a score.

## Why these pieces fit

The [V&A’s paper theatres](https://www.vam.ac.uk/articles/paper-peepshows) suggested a layered picture that folds flat. [Tunnel scenery](../src/tunnel.ts) draws the sky, snow, conifers, distant hamlet and cut foreground onto two reusable plates. The active bridge plan and Mila stay legible in front of the scenery. The glowing windows, folding pages and actor movements are procedural Canvas and CSS work. No museum image is in the game.

[Failbetter’s discussion of player choices](https://www.failbettergames.com/news/narrative-snippets-agency-and-choices) and [Emily Short’s notes on state-based storytelling](https://emshort.blog/2017/05/25/mailbag-high-agency-narrative-systems/) informed the three short decisions. [The text](../src/twelve.ts) looks up a remembered promise, then offers two different stops. The branch chooses a playable route. The ending combines the three choices without requiring a second copy of every intervening scene.

[Redundant cues](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) and [captions](https://learn.microsoft.com/en-gb/xbox/accessibility/xbox-accessibility-guidelines/104) informed the crossed-out gates, directional labels, belfry status and visible results of each ice break. No action requires identifying pitch by ear. Keyboard controls and touch emulation were checked in Edge. No physical phone, screen reader or gamepad was tested. The references were reviewed on 27 December 2026.

The story, illustrated assets and implementation in this release were developed with Codex assistance. The game uses its existing original Web Audio score and adds synthesized page and ice effects. The [project credits](../README.md#scope-and-credits) cover typography and tools.
