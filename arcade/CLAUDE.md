# Probably Playable
Read this before changing the arcade. Work only inside arcade/ unless the owner explicitly requests edits to another game. Never change classroom projects.
For a new browser game, put its complete static build under games/zach/slug/ or games/wes/slug/ with index.html and relative asset paths. For an already published game, link to its existing URL instead. Keep secrets out of public files.
Append one object to games.js following the existing example. Use a unique stable lowercase hyphenated id, author Zach or Wes, title, genre, description, controls, url and cover image path relative to arcade/index.html or a public HTTPS URL. Preserve existing games and IDs. Do not add mock games. Never overwrite another author's work.
Test the hub, launch URL, cover and mobile layout via a local HTTP server. Check the diff. Commit the game and catalog together. Publish only when requested, without force pushing. Report the live link and any unverified steps.
