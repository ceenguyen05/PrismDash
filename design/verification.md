# Prism Trail verification

Run the OpenGame validator before simulation and browser checks.

- Reference route reaches the finish and collects all three prisms using ordinary steering and jump inputs.
- The weak route holds right without jumping and hits a hazard. Idle remains at the entrance.
- Browser self-tests cover JSON parity with the simulation snapshot, deterministic replay, variable jump height, coyote time, jump buffering, canvas pixel budget, and control bounds.
- Use the extended playtest at 1920×1080, 1366×768, 2560×1080, 768×1024, 844×390, and 390×844. Exercise two-finger steering and jump on mobile, live rotation, pause, restart, and a death with quick respawn.
- Save browser evidence under `qa/m1/`. Use the owner's subsequent playtest to check movement feel and performance on their hardware.
