# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/keigorou1999-arch-ai/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/keigorou1999-arch-ai/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lamplighter of Gull Stair** is a point and click adventure in three painted scenes. Fog is coming in over a fishing town, the boat *Petrel* is still at sea, and Ines, the new lamplighter, has three lights to light: the quay lamp, the stair lamp and the beacon on the hill. The town starts in near-darkness, and every lamp she lights brings its part of the painting back into view.

- **Puzzles you solve from the story.** Maren, mending nets on the quay, remembers that old Tobiah hid his spare wicks "under the step that sings", so you listen for the step that sings when you walk over it. At the top of the hill a match blows out in the wind, so you do what Tobiah did and carry the flame up in a lantern. The beacon gets the Petrel close, but she can only get past the rocks on the leading lights, the quay lamp seen directly under the stair lamp. Tobiah's logbook and Maren both tell you so.
- **People who remember.** Maren and Pell the baker haven't spoken in thirty years, and Ines carries a loaf and a jar of oil between them. They remember the order you lit the lamps in, whether you rang the lifeboat bell, and whether you bit the corner off the loaf. What you tell Pell changes the ending, and the closing card lists what you actually did.
- **Controls.** Left-click to walk and use, right-click to look. Click an item to pick it up, then click something to use it there, or click Ines herself. The cursor changes shape for each action (talk, use, take, look, exit, or the item you're holding) and names what a click will do. Hold H to mark everything you can use. Keys 1–7 pick up items, Space skips a line, M mutes. The game saves itself after every action.
- **Made from scratch.** Every picture is painted in code on a canvas, and every sound (the swell, the match, the singing step, the tide bell, a six-note air) is made with Web Audio. No libraries, no asset files, no network requests.

Code layout: `game/src/scenes/` (one file per scene: painting, hotspots, moving parts), `story.js` (every puzzle and look line), `dialogue.js` (Maren and Pell), `lighting.js` (the dusk veil and lamp light), `walker.js`, `items.js`, `ui.js`, `audio.js`, `save.js`, `shots.js` (screenshot scenes), `main.js`.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
node tools/playtest.mjs  # plays title to closing card in headless Chrome
node tools/shoot.mjs     # retakes screenshots/ from the ?shot= scenes
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=az2f4pjc&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
