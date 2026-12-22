# Bobbin Derby

[![Make the best kart racer game](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![Rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/MakeFunWithSuuto/best-kart-racer-game-20261222-1600-202612230124/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![Reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/MakeFunWithSuuto/best-kart-racer-game-20261222-1600-202612230124/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

A 3D kart race through a world of cloth, made for [make.fun](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

Every drift sews a seam in your colour along the road. Ride your own seam on the next lap and you go faster. Sew the same line again for a double stitch, then a triple. Rivals who drift across your seam cut it, and you can cut theirs.

![Fourth place at Slipway Selvedge, drifting after two rivals towards a row of item tins](screenshots/1-race.jpg)

## Play

```bash
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game needs no build step and no network.

| Key | What it does |
| --- | --- |
| Arrow keys or W A S D | Drive and steer |
| Space or Shift, held in a bend | Drift. Let go for a boost. |
| E, X or Enter | Use your item |
| C | Look behind |
| P or Esc | Pause |

You can turn on mouse steering from the title screen.

## What is in it

- Twelve tracks in six cloth worlds: gingham meadow, corduroy canyon, denim harbour, lace snow, velvet night and tartan highlands. Each one also runs mirrored.
- Two zip cuts on every track. These shortcuts are slow going unless you boost through them.
- Eight racers with their own speed, grip, zip and weight.
- Ten items, from the Pin Dart to the Steam Iron. Racers at the back draw stronger ones. One hit is one spin, then nothing can touch you for two seconds.
- Three drift tensions, slipstreams, elastic boost pads and a timed launch.
- Four cups, single races, and time trials against your own ghost. Medals and best laps are kept in your browser.

## How the code is laid out

`game/src/race.js` steps the race at 60 ticks a second and knows nothing about drawing. `kart.js`, `seams.js`, `items.js` and `rivals.js` hold its rules, and `course.js` turns the outlines in `tracks.js` into road. Everything in `game/src/view/` reads that state and draws it.

The screenshots are single frames of real races. Open `/?shot=race`, `/?shot=grid`, `/?shot=cut` or `/?shot=finish` to draw them again.

## Hand in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Credits

The game is under the MIT licence. It bundles [three.js](https://threejs.org) 0.180 (MIT, `game/vendor/three.LICENSE.txt`) and the typefaces Bagel Fat One and Gabarito (SIL Open Font License 1.1, `game/fonts/`). All models, textures, tracks, music and sounds are made in code by this project.
