# Bobbin Derby

[![Make the best kart racer game](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![Rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/MakeFunWithSuuto/best-kart-racer-game-20261222-1600-202612230124/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![Reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/MakeFunWithSuuto/best-kart-racer-game-20261222-1600-202612230124/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

A 3D kart race through a world of cloth, made for [make.fun](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

Every drift sews a seam in your colour along the road. Ride your own seam on the next lap and you go faster. Sew the same line again for a double stitch, then a triple. Rivals who drift across your seam cut it, and you can cut theirs.

![Second place on the last lap at Boot Gulch, riding your own double seam towards a row of item tins and the finish](screenshots/1-race.jpg)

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

With two players the left half of the screen drives with W A S D, Space and E, and the right half with the arrow keys, right Shift and Enter. Gamepads work for either. You can turn on mouse steering from the title screen.

## What is in it

- 24 tracks in eight cloth worlds. Half are drawn after things you can recognise on the map: a mitten, a cat, a heart, a key. Each one also runs mirrored.
- Draw your own. Chalk one loop with the mouse and the game sews it into a road with hills, zip cuts, item tins and eleven rivals, in one of eight cloths. If the loop crosses itself or gets too tight, it marks the spot. "Copy link" packs the track into a link you can send to a friend.
- Two players on one screen, side by side, against ten rivals. The game keeps score of who has won more races.
- 168 named bends. Hold the chalk line through one and the game pays you up to 16 km/h.
- Two zip cuts on every track. These shortcuts are slow going unless you boost through them, and the game tells you how many seconds each one saved or lost.
- Sixteen racers in eight kart bodies, each with its own speed, grip, zip and weight. Twelve start every race, and you start eighth.
- Fourteen items, from the Pin Dart to the Steam Iron. Racers at the back draw stronger ones. One hit is one spin, then nothing can touch you for two seconds.
- Three drift tensions, slipstreams, elastic boost pads and a timed launch.
- Eight cups, single races, and time trials against your own ghost. Medals and best laps are kept in your browser.

## How the code is laid out

`game/src/race.js` steps the race at 60 ticks a second and knows nothing about drawing. `kart.js`, `seams.js`, `bends.js`, `items.js` and `rivals.js` hold its rules, and `course.js` turns the outlines in `tracks.js` into road. `pattern.js` turns a chalk loop into a track, and `draw.js` is the screen you draw it on. `tally.js` counts the tracks, bends and items from those same tables for the line at the foot of the screen. Everything in `game/src/view/` reads that state and draws it.

The screenshots are single frames of real races. Open `/?shot=race`, `/?shot=duo`, `/?shot=draw` or `/?shot=finish` to draw them again.

## Hand in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Credits

The game is under the MIT licence. It bundles [three.js](https://threejs.org) 0.180 (MIT, `game/vendor/three.LICENSE.txt`) and the typefaces Bagel Fat One and Gabarito (SIL Open Font License 1.1, `game/fonts/`). All models, textures, tracks, music and sounds are made in code by this project.
