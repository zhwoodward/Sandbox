# Sandbox

Personal test area for phone-first prototypes, served by GitHub Pages at
https://zhwoodward.github.io/sandbox/

- `index.html` — launcher that lists the projects in `projects.json`
- `sw.js` — network-first service worker: always the latest build online, last-opened copy offline
- One folder per project, e.g. `test-bench/`

To add a project: create a folder with its own `index.html`, then add an entry to `projects.json`.
