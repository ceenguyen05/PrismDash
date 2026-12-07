import { shape, mix } from './draw.js';

function tinyStar(g, x, y) {
  const vertices = Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 5 - .5) * Math.PI;
    const radius = i % 2 ? 2.6 : 5.7;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
  });
  shape(g, 0xfff4a4, vertices);
}

/** Paint the 64×64 player cube for a skin ({ primary, secondary, face }). Used in courses and the skin editor. */
export function paintCube(g, skin) {
  const a=parseInt(skin.primary.slice(1),16);
  const b=parseInt(skin.secondary.slice(1),16);
  const pale=0xeafff5;
  shape(g,0x121536,[[14,5],[50,5],[60,15],[60,49],[49,60],[14,60],[4,50],[4,15]]);
  shape(g,a,[[14,8],[49,8],[56,16],[56,47],[47,55],[14,55],[8,48],[8,16]]);
  shape(g,mix(a,0xffffff,.60),[[14,8],[49,8],[55,16],[14,22],[8,16]]);
  shape(g,mix(b,0x101536,.47),[[8,42],[16,48],[48,48],[56,38],[56,47],[47,55],[14,55],[8,48]]);
  shape(g,b,[[56,16],[56,45],[48,52],[48,21]]);
  g.fillStyle(0x193452).fillRoundedRect(15,24,33,18,7);
  const eye=(x,y=27,w=6,h=8)=>g.fillStyle(pale).fillRoundedRect(x,y,w,h,2);
  const line=(x1,y1,x2,y2,color=pale)=>g.lineStyle(2,color,1).lineBetween(x1,y1,x2,y2);
  switch(skin.face) {
    case 'shades':
      g.fillStyle(0x101329).fillRoundedRect(19,27,11,7,2).fillRoundedRect(34,27,11,7,2);
      line(29,29,35,29,0x101329);line(20,28,25,28,b);line(35,28,40,28,b);break;
    case 'sleepy': line(21,32,27,32);line(36,32,42,32);g.fillStyle(b).fillCircle(32,36,2.6);break;
    case 'robot':
      g.fillStyle(a).fillRect(20,28,8,6).fillRect(36,28,8,6).fillRect(30,36,5,2);
      g.fillStyle(pale).fillRect(24,29,2,2).fillRect(39,29,2,2);break;
    case 'cat':
      line(21,32,24,28);line(24,28,27,32);line(36,32,39,28);line(39,28,42,32);
      shape(g,0xffb3c9,[[29,34],[35,34],[32,37]]);line(16,36,22,37,b);line(42,37,48,36,b);break;
    case 'wink': eye(21);line(36,31,42,31);line(28,36,35,37,a);break;
    case 'angry': eye(21,30,7,5);eye(36,30,7,5);line(20,26,28,29,0xffb4aa);line(43,26,36,29,0xffb4aa);line(28,38,36,38,b);break;
    case 'star': tinyStar(g,24,31);tinyStar(g,40,31);line(29,38,35,38,a);break;
    case 'determined': eye(21,28,8,6);eye(36,28,7,6);line(19,26,28,27,a);line(44,26,36,27,a);line(29,37,34,37,b);break;
    case 'derp': eye(19,26,10,9);eye(38,31,5,5);g.fillStyle(0x193452).fillCircle(23,30,2);g.fillStyle(0xff9bcc).fillRoundedRect(29,35,6,4,2);break;
    case 'glitch':
      g.fillStyle(a).fillRect(20,27,8,3).fillRect(23,32,7,2);
      g.fillStyle(0xffb6ed).fillRect(34,27,10,3).fillRect(36,32,5,3);line(27,37,36,37,pale);break;
    case 'grin':
      eye(21,27,6,6);eye(36,27,6,6);
      g.fillStyle(pale).fillRoundedRect(26,34,13,5,2);
      line(29,35,29,38,0x547087);line(35,35,35,38,0x547087);break;
    default: eye(21);eye(36);line(29,37,34,37,a);
  }
  g.fillStyle(0xffaba9,.83).fillCircle(19,37,1.55).fillCircle(44,37,1.55);
  g.fillStyle(0xffffff,.78).fillRoundedRect(19,11,18,2,1);
}
