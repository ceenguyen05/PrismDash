# Prism Dash

![Prism Dash key art featuring three customizable cubes across five worlds](media/prism-dash-thumbnail.png)

**Prism Dash** is a single-player browser platformer with 20 courses across five worlds. Run and jump as a Cube, fly as a Ship, and flip gravity as a Ball. Clear courses to advance across the world map, collect prisms to unlock faces and trails, and use Practice checkpoints to replay tricky sections. It runs on desktop and mobile and works offline after the first visit.

**Version 1.0.0** · [Watch the trailer](media/prism-dash-trailer.mp4)

## Worlds and courses

| World | Courses | What to expect |
| --- | --- | --- |
| **Prism Plains** | Prism Trail, Bloom Circuit, Shard Gardens, Prism Crest | Learn to time your jumps, launch from pads, and jump again at midair orbs. |
| **Molten Core** | Cinder Walk, Basalt Basin, Magma Flight, Heart of Fire | Cross rising lava, crumbling basalt, and timed geysers. Learn to steer the Ship. |
| **Skyward Isles** | Cloudline, Kite Strand, Upside Isle, Highwind | Ride wind currents and moving platforms, then flip gravity and travel along ceilings. |
| **Glacier Drift** | Frostglass, Whiteout, Echo Shelf, Crystal Chasm | Manage slippery landings, dodge falling icicles, and adapt to mirror lanes that reverse steering. |
| **Neon Nebula** | Night Orbit, Comet Chain, Stellar Rift, Prism Finale | Navigate low gravity, speed lanes, and disappearing platforms. Use all three forms in the finale. |

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Move or steer | **A / D** or **← / →** |
| Jump, thrust, or flip gravity | **Space**, **W**, **↑**, or **left click** in the play area |
| Pause or resume | **Esc** |
| Restart the course | **R** |
| Add or remove a Practice checkpoint | **Z** to add, **X** to remove |

Hold the action in Ship form to rise and release it to descend. Phones and tablets play in landscape (portrait shows a prompt to rotate) with on-screen **←**, **→**, and **↑** buttons plus a pause button. Practice adds touch buttons for checkpoints.

## Run locally

With Node.js installed, run this from the repository root, then open [http://localhost:3000](http://localhost:3000).

```sh
npx --yes serve prism-dash-web --listen tcp://127.0.0.1:3000
```

There is no build step. The game is plain JavaScript modules, Phaser 4 (vendored), and Web Audio. Any static file host can serve `prism-dash-web/`. See [RELEASE.md](RELEASE.md) for deployment.

## Project structure

```text
prism-dash-web/
├── index.html          Page shell, menus, and overlays
├── logic.js            Deterministic 120 Hz physics, collisions, hazards, and level audits
├── sw.js               Offline cache (bump CACHE_VERSION on every deploy)
├── manifest.json       Installable web app metadata
├── tuning.json         Movement feel values (read by OpenGame's live tuner)
├── levels/             20 course files (tiles, hazards, prisms, checkpoints, reference route)
├── src/
│   ├── main.js         Screens, input, saves, audio, and the fixed-step game loop
│   ├── game/           World list, unlocks, and save records
│   ├── ui/             World map and skin editor
│   ├── audio/          Sound effects and the procedural course soundtrack
│   └── render/         Phaser scenes, shared drawing helpers, and one module per world
├── styles/             Menu, map, and skin editor styles
├── assets/             Icons, cover image, and title music
├── vendor/             Phaser 4 (MIT)
└── licenses/           Title music license page
```

`logic.js` stays at the web root and embeds the level data because OpenGame's simulator loads it as a single module with no imports. The in-game self-tests (`window.__omGame.runSelfTests()`) check that the embedded copy matches `levels/`, so update both when you edit a level.

## Credits

Design, code, and art direction by **Casey Nguyen**.

DJVI’s original **“Back on Track”** plays in the menus and scores the trailer. Courses use a procedural soundtrack that changes by world and adds layers as you progress. [Original track](https://www.newgrounds.com/audio/listen/522654) · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/) · [Trailer credits](media/README.md)

Built with [Phaser 4](https://phaser.io/) and Web Audio. Authored, playtested, and trailered with OpenGame.

## License

The game code and original art are released under the [MIT License](LICENSE). The title music is licensed separately under CC BY-NC-SA 3.0 (non-commercial), and Phaser keeps its own MIT license.
