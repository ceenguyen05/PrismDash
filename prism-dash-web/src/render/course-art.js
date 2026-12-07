import { bake, shape } from './draw.js';
import { paintCube } from './hero.js';

const BOOST_COLORS = { yellow: 0xffda76, pink: 0xff9bcf, blue: 0x8decff };

/** Bake the textures every course shares: Prism Plains terrain, hazards, pickups, the goal and effects. */
export function bakeCourseTextures(scene) {
  bake(scene, 'glass-floor', 108, 84, g => {
    g.fillStyle(0x132943).fillRect(0, 0, 108, 84);
    g.fillStyle(0x21485a).fillRect(0, 2, 108, 32);
    shape(g, 0x376c75, [[0,3],[62,3],[39,43],[10,60],[0,29]]);
    shape(g, 0x2a5e6d, [[62,3],[108,3],[108,36],[77,61],[39,43]]);
    shape(g, 0x1d3853, [[39,43],[77,61],[108,36],[108,84],[13,84],[10,60]]);
    g.lineStyle(1, 0x59989a, .43).lineBetween(62,3,39,43).lineBetween(39,43,77,61);
    g.lineStyle(1, 0x263a5e, .9).lineBetween(8,68,8,82);
  });
  bake(scene, 'terrace', 77, 24, g => {
    g.fillStyle(0x182344).fillRoundedRect(0, 0, 77, 24, 3);
    shape(g, 0x395b75, [[0,4],[77,4],[77,12],[39,21],[0,14]]);
    shape(g, 0x567187, [[0,4],[38,4],[24,15],[0,13]]);
    g.fillStyle(0x8ce3cf).fillRect(0, 0, 77, 3);
    g.fillStyle(0xadaaff).fillRect(4, 3, 20, 1);
  });
  bake(scene, 'spike', 42, 40, g => {
    shape(g, 0x291d37, [[1,39],[20,0],[42,39]]);
    shape(g, 0xff9e92, [[4,36],[20,4],[23,35]]);
    shape(g, 0xd9547b, [[20,4],[37,36],[23,35]]);
    shape(g, 0xffd1a6, [[10,24],[20,4],[19,24]]);
    g.lineStyle(2, 0x712e54).lineBetween(1,39,41,39);
  });
  bake(scene, 'coin-prism', 44, 48, g => {
    shape(g, 0xe9b273, [[22,1],[42,24],[22,47],[2,24]]);
    shape(g, 0xffefb9, [[22,4],[22,24],[5,24]]);
    shape(g, 0xffc777, [[22,4],[39,24],[22,24]]);
    shape(g, 0xf4819d, [[22,24],[39,24],[22,44]]);
    shape(g, 0x9b70cb, [[5,24],[22,24],[22,44]]);
    g.lineStyle(1, 0xffedbe, .88).lineBetween(22,5,22,43).lineBetween(5,24,39,24);
    g.fillStyle(0xffffff, .85).fillCircle(22, 12, 2);
  });
  bake(scene, 'prism-cube', 64, 64, g => paintCube(g, { primary:'#8affd8', secondary:'#52bac3', face:'smile' }));
  bake(scene, 'sprig', 42, 49, g => {
    shape(g, 0x123a56, [[0,45],[10,38],[22,41],[27,25],[39,37],[42,48],[0,48]]);
    shape(g, 0x208b85, [[20,47],[6,21],[15,25],[23,45]]);
    shape(g, 0x6dcba4, [[20,45],[26,16],[31,25],[25,46]]);
    shape(g, 0x68bca7, [[22,45],[38,29],[37,40],[26,48]]);
    shape(g, 0xd2aaf5, [[26,22],[19,10],[24,3],[31,8],[31,18]]);
    shape(g, 0x9bd8e9, [[24,3],[31,8],[26,22]]);
  });
  bake(scene, 'portal', 122, 140, g => {
    shape(g, 0x162a58, [[5,130],[5,37],[28,8],[94,8],[117,35],[117,130]]);
    shape(g, 0x72eee0, [[10,130],[10,38],[32,15],[90,15],[110,36],[110,130],[96,130],[96,47],[82,31],[40,31],[26,46],[26,130]]);
    shape(g, 0xc6fff1, [[10,38],[32,15],[90,15],[110,36],[96,47],[82,31],[40,31],[26,46]]);
    shape(g, 0x8a77d5, [[5,93],[26,111],[26,130],[5,130]]);
    shape(g, 0x8a77d5, [[96,112],[117,93],[117,130],[96,130]]);
    g.fillStyle(0x77ded9, .35).fillRoundedRect(31,48,60,76,15);
    g.lineStyle(2, 0xe8fefe, .84).strokeRoundedRect(37,54,48,63,12);
    shape(g, 0xe3ffef, [[61,63],[77,85],[61,106],[45,85]]);
    shape(g, 0x5fd1dc, [[61,63],[77,85],[61,106],[61,85]]);
    g.fillStyle(0x13324d).fillRoundedRect(0,126,122,11,4);
    g.fillStyle(0xb1ffe9).fillRect(8,128,106,2);
  });
  for (const [color, tint] of Object.entries(BOOST_COLORS)) {
    bake(scene, 'pad-' + color, 56, 20, g => {
      shape(g, 0x23304a, [[0,19],[4,5],[52,5],[56,19]]);
      shape(g, tint, [[5,15],[9,8],[47,8],[51,15]]);
      shape(g, 0xfffbef, [[21,12],[28,4],[35,12],[31,12],[28,8],[25,12]]);
      g.lineStyle(2,tint,.6).lineBetween(7,18,49,18);
    });
    bake(scene, 'orb-' + color, 58, 58, g => {
      g.fillStyle(tint,.11).fillCircle(29,29,27);
      g.lineStyle(2,tint,.60).strokeCircle(29,29,24);
      g.fillStyle(0x20334e,.94).fillCircle(29,29,18);
      g.lineStyle(3,tint,1).strokeCircle(29,29,17);
      shape(g,tint,[[19,32],[29,19],[39,32],[33,32],[29,26],[25,32]]);
      g.fillStyle(0xffffff,.8).fillCircle(36,21,2.5);
    });
  }
  bake(scene, 'checkpoint', 36, 47, g => {
    g.fillStyle(0xbaffba,.11).fillCircle(18,17,16);
    shape(g,0x173751,[[18,1],[34,18],[18,35],[2,18]]);
    shape(g,0xa4ffd1,[[18,4],[31,18],[18,31],[5,18]]);
    shape(g,0xedfff4,[[18,6],[26,16],[18,16],[10,16]]);
    g.lineStyle(2,0x9ee7bf,.84).lineBetween(18,33,18,46);
  });
  bake(scene, 'impact-ring', 70, 70, g => {
    g.lineStyle(2,0xebfff8,.82).strokeCircle(35,35,30);
    g.lineStyle(1,0xd9fff5,.47).strokeCircle(35,35,26);
  });
  bake(scene, 'pixel-chip', 12, 12, g => g.fillStyle(0xffffff).fillRect(2,2,8,8));
  bake(scene, 'chip', 12, 12, g => {
    shape(g, 0xf3fffb, [[6,0],[12,6],[6,12],[0,6]]);
  });
}
