// Shared helpers for the procedural art. Every texture in the game is drawn with Phaser Graphics and baked once.

export const TAU = Math.PI * 2;

/** Small deterministic LCG so scenery looks identical on every load. */
export function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Fill a closed polygon given as [[x, y], ...]. */
export function shape(g, color, xy, alpha = 1) {
  g.fillStyle(color, alpha).fillPoints(xy.map(([x, y]) => ({ x, y })), true);
}

/** Draw with a temporary Graphics object and store the result as a reusable texture. */
export function bake(scene, key, width, height, draw) {
  const g = scene.add.graphics();
  draw(g);
  g.generateTexture(key, width, height);
  g.destroy();
}

/** Linear blend between two 0xRRGGBB colors. */
export function mix(a, b, t) {
  let result = 0;
  for (const shift of [16, 8, 0]) {
    const n = Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
    result |= n << shift;
  }
  return result;
}

/** A hidden tiling sprite used for one parallax layer of a world backdrop. */
export function parallaxLayer(scene, key) {
  return scene.add.tileSprite(0, 0, 5, 5, key).setOrigin(0).setVisible(false);
}
