# Prism Dash Visual and Audio Direction

A brightly lit, cut-glass obstacle course with translucent facets, thin luminous edges, crisp silhouettes, and soft layered landscapes. Use muted backgrounds, solid mid-tone platforms, and a bright player silhouette. Give each world its own shapes and skyline.

| World | Palette | Scenery and motion | Music direction |
| --- | --- | --- | --- |
| Prism Plains | Mint, lavender, peach | Glass grass, rolling ridgelines, pollen | D major, 116 BPM, plucked keys and brushed percussion |
| Molten Core | Amber, red-orange, plum | Basalt spires, lava channels, cinders | E minor, 140 BPM, gritty bass and tight drums |
| Skyward Isles | Cyan, pale gold, indigo | Floating stones, banners, clouds | A mixolydian, 124 BPM, airy lead and light syncopation |
| Glacier Drift | Frost blue, lilac, midnight teal | Ice shelves, crystalline ridges, snow | F-sharp Dorian, 100 BPM, bell tones and soft pad swells |
| Neon Nebula | Magenta, electric blue, violet | Star fields, grid horizons, neon rings | C minor, 128 BPM, synthwave bass and arpeggios |

Use chamfered square edges, inset face details, and a clear eye line. Animate takeoff and landing with short, restrained squash and stretch. Keep the player silhouette visible through sparks. Draw danger as serrated triangles, toothed discs, or a marked lava crest. Distinguish pads, orbs, portals, checkpoints, and coins by silhouette and interior marks so color is a second cue.

Use short labels, high-contrast HUD panels, system fonts, and safe-area spacing. Make the map a scrolling route through distinct world regions. The skin editor shows changes immediately on the same square used in gameplay. Cover and trailer show an actual level with a readable player, safe footing, and an obvious obstacle ahead.

Bake Phaser Graphics into reusable textures. Keep High glow effects selective. Low removes glow and bloom, reduces ambient particles and parallax layers, and preserves all gameplay signals. Reduce Motion disables camera shake and flashes. Beat-synced geometry accents stay subtle and preserve hazard contrast.

Each level gets a seeded Web Audio variation of its world's tempo and palette with drums, bass, arp, pad, and lead. Introduce layers as progress advances. SFX use short, distinct tones and filtered noise for jump, land, orb, pad, portal, coin, death, checkpoint and UI. Keep practice music continuous across respawns and reset it on normal-mode restart.

## Licensed title music

Use DJVI’s “Back on Track” on the title and world map after a player gesture. Stop it in courses and use procedural in-game music and effects. The player-supplied file was compressed to 128 kbps MP3 while retaining the full recording. Include the artist, source, license, and conversion note in the game’s music attribution. [DJVI’s release](https://www.newgrounds.com/audio/listen/522654) · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)

## Molten Core

Three independently scrolling silhouettes frame the playable route. The near layer is omitted on Low. Warm seams and a thin ivory line mark walkable basalt. Teeth keep their triangular profile and use a light blade edge. Geysers show a vent and a light warning above it before the flame occupies the hazard bounds. Ember flakes drift upward. Lava uses the same surface height as the collision check.

Fractured shelves have a broken outline and change tone while cracking. Ship gates carry a distinct wing shape and cyan double ring, and return gates use a cube silhouette. Ship thrust has a short flame and the action label changes to Thrust on touch. The atlas depicts each region by landscape shape as well as color.

## Skyward Isles

A distant archipelago hangs below a pale dawn. Cloud banks drift at their own parallax speed, and smaller ribbons fade on Low. Platforms use cool mineral faces with a pale landing edge. Cyan wind streaks point in the direction of the current, and the saw keeps a serrated circular silhouette. Floating bridge movement and saw positions use the physics timeline.

Ball gates show a ring. Gravity portals show chevrons that indicate which way the player will fall. The ball shape and Flip action distinguish that mode at a glance. The ceiling has a bright landing edge wherever a route runs upside down.

## Glacier Drift

An aurora band, tall snowbound ridges, and facets of distant ice give the world three distinct shapes and scales. The snowy fall is sparse on Low. Walkable ice has an ivory lip, a slick lane has cyan inlay, and mirror lanes have a magenta border and two opposed arrows at each end.

The icicle shows a fracture and a triangular warning at its fall point. Its silhouette follows the physics until impact, then breaks into a short shard fan. Jump and landing particles follow the active gravity direction, including under ceilings.

## Neon Nebula

A peach ringed planet hangs above a dark starfield, layered mountains and illuminated structures. Cyan chevrons mark the speed lanes. Orbital bridge wheels rotate beneath a stable landing plate. Phase bridges tint pink before losing collision, then leave a faint outline while inactive. The finale uses its own large faceted gate and a complete-campaign finish state.
