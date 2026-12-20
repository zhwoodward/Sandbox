# Glow Frog Golf — complete game source

Open `index.html` in a browser to play locally. For hosting, upload the whole `glow-frog-golf/` folder with file names unchanged.

- `index.html`: page, menus, controls, styling
- `game.js`: worlds, levels, rendering, physics, interactions
- `mp-rules.js`: multiplayer rules (turn order, frog limits, co-op wins), shared by every multiplayer mode
- `multiplayer.js`: pass-and-play setup and pass screen
- `audio/`: sound effects and music
- `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`: app icons
- `manifest.webmanifest`: installable web app metadata
- `docs/`: design rules (levels, visuals, gameplay and scoring) and design notes

The build stamp is `const BUILD` in `game.js`. Every world on the map has a four-hole round, and there's a hidden space round (swim north off the island). All gameplay art is drawn in JavaScript; there are no external image or library dependencies.
