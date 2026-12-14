Attempting to perform the InitializeDefaultDrives operation on the 'FileSystem' provider failed.
# BREAKLINE

[Play BREAKLINE](https://breakline-mako-bay.bengyp12.chatgpt.site) on desktop or mobile.

A two-minute 3D surfing game inspired by Wild Ride! (1996). Carve down the wave to build speed, launch from the lip and land white nose first. Try seven full rotations for a Ridiculous Insane spin.

## Play offline

Download the repository ZIP, extract it and open **game/index.html** in a WebGL-capable browser. Three.js, shaders and audio are embedded. Offline scores stay in your browser.

## Controls

- Use the arrow keys to steer. Hold left or right in the air to spin.
- Hold Space to tuck and spin faster. Tap S near the crest to enter a floater.
- W performs a shove-it. Hold F for Hang Ten. E and R use your rider's special moves.
- Press K for the keyboard diagram, P or Escape to pause and Q while paused to quit.
- On mobile, use the directional pad and tap Tricks during a run to choose a move.

## Development

Edit game/index.html for the client and worker.js for the hosted leaderboard. Run the following from the repository root with Node.js 22 or later.

```sh
node build.mjs
node --check dist/server/index.js
```

The build includes the client and a server-side replay verifier. Hosting requires a Worker-compatible runtime and a dedicated D1 database bound as DB. Apply the numbered SQL migrations in drizzle in order to a fresh database. The first API request clears pre-season scores if the season-seven marker is missing. Never point this build at an existing scores database without a backup. Deployment configuration and live scores are excluded.

## Credits

Inspired by Wild Ride! (1996), originally developed by RUNANDGUN! Inc.

Contains original audio assets from Wild Ride! Copyright © 1996–1997 RUNANDGUN! Inc., used under the [MIT licence](game/THIRD_PARTY_LICENSES.txt). Original sound design by Randy Wilson and narration by Davey Force.

[Wild Ride! source](https://github.com/RunAndGunInc/WildRide) · [Three.js](https://threejs.org/)

Keep game/THIRD_PARTY_LICENSES.txt with distributed builds. The third-party licence applies to the credited materials.
