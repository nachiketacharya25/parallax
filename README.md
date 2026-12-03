# PARALLAX

PARALLAX is a top-down portal puzzle game styled as a lost late-90s PC game. You are a test subject in a series of isolated chambers, and you have one tool: two linked portals, blue and orange. Step into one and you come out of the other.

It has 12 handcrafted chambers, from *WAKE UP* to *PARALLAX*. Each one introduces or combines a mechanic: cubes, buttons, doors, momentum, lasers, reflectors and moving platforms. The facility visibly decays as you go deeper.

It's written in plain JavaScript on a 320×240 pixel-art canvas, with no engine, framework or build step.

## Play

Open `index.html` in a browser. There's nothing to install.

| Key | Action |
|---|---|
| W A S D / Arrow keys | Move |
| Q | Fire the blue portal |
| E | Fire the orange portal |
| Space | Pick up / drop a cube, interact |
| R | Restart the chamber |
| Esc | Pause |

Progress is saved in the browser. A CRT scanline filter can be switched on or off in Options.

## How it's built

```
index.html       canvas + CRT overlay, loads the modules in order
js/core.js       shared namespace, constants, helpers
js/world.js      tile map, entities, collision
js/portals.js    portal placement and linked teleporting
js/movement.js   player and cube movement, momentum through portals
js/devices.js    buttons, doors, cubes
js/lasers.js     laser beams, reflection, receivers
js/platforms.js  moving platforms
js/levels.js     the 12 chamber maps
js/render.js     pixel renderer; js/font.js is the bitmap font
js/audio.js      synthesized sound effects (Web Audio)
js/save.js       local progress
js/ui.js, js/game.js   menus, the screen state machine and the main loop
```

## Tests

```bash
node test/run.js
```

The test runs the game logic headlessly in a Node VM and replays a scripted solution for every chamber. Each solution must finish with zero deaths, so a broken map or mechanic fails loudly.

PARALLAX is an original game: its world, art, puzzles and story are not taken from any existing portal game.
