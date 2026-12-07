# Prism Dash

A single-player, free-move platformer for short browser sessions. Players steer a square through colorful obstacle courses, collect optional prism coins, and try again immediately after a miss. Music and scenery share a beat. Obstacles can be approached at the player's pace.

## M1 playtest

Build one original Prism Plains test course with a safe practice area, a ledge, a spike gap, room to stop and reverse, three coins, and a goal. The course should make it easy to repeat a jump and compare short taps with held jumps. Ship keyboard, mouse, landscape touch controls, the portrait rotation prompt, pause, restart, attempts, and progress from the first milestone. Pause at the end of M1 for the owner's playtest and tuning decisions.

## Runtime and controls

- Use locally vendored Phaser 4 with WebGL, plain ES modules, relative paths, and no build step. Phaser handles rendering, scene lifecycle, input, cameras, particles, and filters.
- Keep collision, input buffering, mode changes, hazards, checkpoints, and progression in pure deterministic `logic.js` at 120 Hz. Use custom AABB collision with resolved movement and slightly inset hazard hitboxes. Run the same step function from the browser and OpenGame's simulation adapter. One harness tick can process two fixed substeps to fit a 120-second route within the simulation tick limit.
- Give the cube about 80 ms of coyote time and about 100 ms of jump buffering. Jump release shortens ascent. Start with snappy acceleration and braking, moderate air control, and forgiving jump timing. Tune the exact values with the owner during M1.
- Use `Phaser.Scale.RESIZE`, a fixed vertical gameplay span, bounded horizontal visibility, and velocity-based look-ahead. Extend decorative scenery to the edges on wide displays. Resize and rotate while retaining the run and clearing held inputs.
- Support the specified keyboard, mouse, and multitouch controls. Give touch buttons 48–56 px minimum targets, safe-area spacing and settings for hand, opacity, and size. Suspend input, gameplay time, and audio on blur or backgrounding. Overlay a landscape prompt only in gameplay.
- Expose `window.__omGame.getState`, `getStats`, `sendAction`, and `runSelfTests`. Keep layout and input assertions in the browser harness, and verify fixed-step repeatability, buffered jumps, collision, restart, and route reachability.

## Progression

| World | Levels | Progression |
| --- | --- | --- |
| Prism Plains | 1–4 | Movement and spikes, pads, orbs, then a combined route |
| Molten Core | 5–8 | Rising lava, crumbling platforms, geysers, Ship from level 7 |
| Skyward Isles | 9–12 | Wind, moving platforms, Ball and gravity portals |
| Glacier Drift | 13–16 | Ice, falling icicles and mirrored routes |
| Neon Nebula | 17–20 | Low gravity, mixed modes and a three-mode finale |

Author levels in `levels/*.json` with solids, objects, checkpoints, three prism coins, a theme and music seed. Give full levels a 60–120 second target and an introduction, safe practice, twist, breather, and finale. Each level has an input-only winning route, a weak route that dies, idle that never wins, and routes that prove all coins reachable.

Normal mode returns to the level entrance on death, increments attempts, and records the best completion percentage and time. Practice uses automatic and player-managed checkpoints with a sub-300 ms respawn target. The five-region map unlocks one node at a time and celebrates world clears. Store progress, settings, and skins under `prismdash.save.v1` with graceful handling when storage is unavailable.

## Milestones

| Milestone | Delivery |
| --- | --- |
| M1 | Cube physics, one responsive test course, owner playtest gate |
| M2 | Four Prism Plains levels, world map, saves |
| M3 | Title, pause and completion menus, skin editor, progression unlocks, procedural music and SFX |
| M4 | Four batches of four levels, with the new terrain, modes, and objects for each world |
| M5 | Touch tuning, performance and accessibility polish, offline PWA, OpenGame cover and trailer, standalone export |

## Verification and export

Run OpenGame validate, simulate, then playtest after each batch. Check 1920×1080, 1366×768, 2560×1080, 768×1024, 844×390 and 390×844. Exercise real keyboard inputs and emulated multitouch, portrait UI, live resize, focus loss, pause, restart, and the final control on every scrollable screen. Require clear console output and save screenshots and a report under `qa/<milestone>/`.

Use the locally extended OpenGame MCP playtest for custom viewport dimensions, independent touch contacts, and live resize. The source regression test confirms two simultaneous trusted touch contacts and a landscape-to-portrait resize in headless Chrome.

Default to Low on touch devices, cap DPR at 2, and use a sustained three-second FPS average below 50 to step down to Low. Profile the integrated GPU and phones independently from headless browser runs. Keep the standalone artifact under 8 MiB and 100 files. Verify offline reuse and serve `prism-dash-web/index.html` from a normal static server with no build step.
