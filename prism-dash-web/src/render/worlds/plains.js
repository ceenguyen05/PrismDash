import { bake, shape, seeded, parallaxLayer } from '../draw.js';

// Prism Plains has four course moods. All of them share the meadow backdrop below.
export const PLAINS_PALETTES = {
  plains: { sky: [0x161739,0x272d58,0x35647d,0x7ab5bf], terrain: 0xffffff, edge: 0x8eead0, glow: 0xa0ffe2 },
  blossom: { sky: [0x29183d,0x57324f,0x68717f,0xd7a398], terrain: 0xf7d2d6, edge: 0xffbbaa, glow: 0xffd4b0 },
  garden: { sky: [0x102638,0x254168,0x326884,0x80c9bc], terrain: 0xc5ffe6, edge: 0xbaf9a5, glow: 0xcaffbc },
  crest: { sky: [0x191834,0x34345c,0x645784,0xae8ad1], terrain: 0xd0c3ff, edge: 0xbbacff, glow: 0xeacbff },
};

function makeRange(scene, key, base, lit, dusk, peaks, variant) {
  bake(scene, key, 1024, 352, g => {
    const spine = [[0, 247], ...peaks, [1024, 247]];
    shape(g, base, [...spine, [1024, 352], [0, 352]]);
    for (let i = 1; i < spine.length - 1; i += 2) {
      const [x, y] = spine[i];
      const [rx, ry] = spine[i + 1];
      const [lx, ly] = spine[i - 1];
      shape(g, lit, [[lx, ly], [x, y], [x + 31, y + 93], [x - 44, 311]], 0.54);
      shape(g, dusk, [[x, y], [rx, ry], [lx + (rx - lx) * 0.74, 352], [x + 31, y + 93]], 0.58);
      if (variant) shape(g, lit, [[x, y], [x + 29, y + 35], [x + 4, y + 30], [x - 25, y + 46]], 0.65);
    }
  });
}

function makeMeadow(scene) {
  bake(scene, 'meadow', 1024, 306, g => {
    const skyline = [[0, 194], [67, 155], [146, 169], [224, 118], [302, 104], [398, 133], [459, 165], [564, 161], [640, 103], [714, 127], [786, 176], [857, 145], [944, 161], [1024, 194]];
    shape(g, 0x146278, [...skyline, [1024, 306], [0, 306]]);
    shape(g, 0x218897, [[0,194],[67,155],[146,169],[224,118],[302,104],[398,133],[324,167],[191,241],[71,232]]);
    shape(g, 0x217e8a, [[459,165],[564,161],[640,103],[714,127],[786,176],[713,232],[590,211]]);
    shape(g, 0x183f67, [[0,270],[156,232],[277,261],[462,204],[620,254],[769,224],[892,192],[1024,270],[1024,306],[0,306]]);
    const random = seeded(83);
    for (let i = 0; i < 31; i += 1) {
      const x = 22 + random() * 980;
      const y = 236 + random() * 67;
      const h = 11 + random() * 28;
      shape(g, i % 5 ? 0x5bb5a7 : 0xa6e1bc, [[x - h * .34, y], [x, y - h], [x + h * .36, y]], 0.45);
    }
  });
}

function makeCrystals(scene) {
  bake(scene, 'distant-prisms', 1024, 223, g => {
    const random = seeded(753);
    for (let i = 0; i < 21; i += 1) {
      const x = 48 + i * 44 + random() * 24;
      const y = 125 + random() * 99;
      const h = 14 + random() * 55;
      const w = h * .29;
      shape(g, 0x4373aa, [[x-w,y],[x-w,y-h*.66],[x+2,y-h],[x+w,y-h*.67],[x+w,y]], 0.70);
      shape(g, i % 2 ? 0x729fc0 : 0x80c5bd, [[x-w,y-h*.66],[x+2,y-h],[x,y]], 0.62);
    }
  });
}

export function bakePlainsBackdrop(scene) {
  makeRange(scene, 'far-ridge', 0x526aa0, 0x89a6cb, 0x465785,
    [[86,175],[182,198],[300,80],[410,204],[510,139],[615,204],[721,101],[820,203],[947,163]], true);
  makeRange(scene, 'middle-ridge', 0x37467f, 0x746ca9, 0x273a73,
    [[88,185],[179,216],[270,121],[390,229],[470,149],[582,218],[660,146],[750,214],[906,141]], false);
  makeMeadow(scene);
  makeCrystals(scene);
  bake(scene, 'pollen', 12, 12, g => {
    g.fillStyle(0x98fada, .17).fillCircle(6,6,6);
    g.fillStyle(0xf5fff1, .95).fillCircle(6,6,1.65);
  });
}

export function plainsLayers(scene) {
  return [
    { image: parallaxLayer(scene, 'far-ridge'), divisor: 352, height: .56, floor: .73, speed: .13 },
    { image: parallaxLayer(scene, 'middle-ridge'), divisor: 352, height: .56, floor: .86, speed: .24, high: true },
    { image: parallaxLayer(scene, 'meadow'), divisor: 306, height: .56, floor: 1, speed: .42 },
    { image: parallaxLayer(scene, 'distant-prisms'), divisor: 223, height: .37, floor: 1, speed: .62, high: true },
  ];
}

/** The pale moon and light streaks behind the Prism Plains courses. */
export function drawPlainsLight(g, w, h) {
  const cx = w * .76;
  const cy = h * .31;
  const r = Math.max(57, Math.min(h, w) * .19);
  g.fillStyle(0xbae8f3, .065).fillCircle(cx, cy, r * 1.45);
  g.fillStyle(0xe2d9ff, .13).fillCircle(cx, cy, r * 1.14);
  g.fillStyle(0xe6edff, .76).fillCircle(cx, cy, r);
  g.fillStyle(0xbdb9ee, .30).fillCircle(cx + r * .12, cy + r * .16, r * .84);
  g.lineStyle(1, 0xe5feff, .38).strokeCircle(cx, cy, r * 1.22);
  for (let i = 0; i < 7; i += 1) {
    const x = w * (.21 + i * .116);
    const y = h * (.2 + (i % 3) * .14);
    g.fillStyle(0xdce7fc, .16).fillRoundedRect(x, y, w * .083 + 25, Math.max(1, h * .004), 3);
  }
}
