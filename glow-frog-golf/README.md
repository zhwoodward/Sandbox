# Glow Frog Golf — complete game source

Open `index.html` in a browser to play locally. For hosting, upload the whole `glow-frog-golf/` folder with file names unchanged.

- `index.html`: page, menus, controls, styling
- `game.js`: worlds, levels, rendering, physics, interactions
- `audio/`: sound effects and music
- `icon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`: app icons
- `manifest.webmanifest`: installable web app metadata
- `docs/`: design rules (levels, visuals, gameplay and scoring) and design notes

The build stamp is `const BUILD` in `game.js`. Playable worlds so far are Tiki Island and Dune Desert; the other worlds on the map are placeholders. All gameplay art is drawn in JavaScript; there are no external image or library dependencies.
