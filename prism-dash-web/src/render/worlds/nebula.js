import { phaseState, platformX, platformY } from '../../../logic.js';
import { bake, shape, seeded, parallaxLayer, TAU } from '../draw.js';

const MAGENTA=0xff91ce;
const CYAN=0x91f7ff;
const INK=0x181630;
const RIBBON=0xca9cff;

export const NEBULA_PALETTE={
  sky:[0x101331,0x251346,0x2d2864,0x773d7d],terrain:0xffffff,edge:0xadfbff,glow:0xaf96ff,
};

export function bakeNebulaBackdrop(scene){
  bake(scene,'nebula-stars',1024,421,g=>{
    const r=seeded(621);
    for(let i=0;i<125;i++){
      const x=r()*1024,y=r()*422;
      const z=.5+r()*1.9;
      const color=i%7===0?0xffbbda:i%3?0xdde7ff:0xb1ceff;
      g.fillStyle(color,.23+r()*.66).fillCircle(x,y,z);
      if(i%13===0){
        g.lineStyle(1,color,.61).lineBetween(x-3,y,x+3,y).lineBetween(x,y-4,x,y+4);
      }
      if(i%22===0&&x<912&&x>30){
        g.lineStyle(1,color,.16).lineBetween(x,y,x+54,y-19).lineBetween(x+54,y-19,x+81,y+9);
        g.fillStyle(color,.35).fillCircle(x+54,y-19,1.5).fillCircle(x+81,y+9,1.5);
      }
    }
  });
  bake(scene,'nebula-horizon',1024,335,g=>{
    const peaks=[[0,169],[62,138],[160,157],[208,95],[286,171],[373,140],[433,191],[543,37],
      [637,141],[701,175],[774,143],[862,137],[937,186],[1024,169]];
    shape(g,0x373178,[...peaks,[1024,335],[0,335]],.85);
    for(const [x,y,w] of [[208,95,87],[543,37,163],[774,143,81]]){
      shape(g,0x6357a0,[[x-w,y+w*.89],[x,y],[x+24,y+w*.52],[x+36,y+w*.84],[x-5,248],[x-w*.58,250]],.82);
      shape(g,0x484682,[[x,y],[x+w,y+w*.98],[x+w*.54,261],[x+36,y+w*.84]]);
      g.lineStyle(2,CYAN,.51).lineBetween(x-14,y+17,x,y).lineBetween(x,y,x+32,y+38);
    }
  });
  bake(scene,'nebula-routes',1024,266,g=>{
    const r=seeded(9201);
    for(let i=0;i<18;i++){
      const x=i*63+r()*34,y=226+r()*35,w=30+r()*65,h=25+r()*100;
      shape(g,0x25275d,[[x-w/2,y],[x-w/2,y-h],[x+w*.21,y-h-13],[x+w/2,y-h],[x+w/2,y]]);
      shape(g,0x3d3878,[[x-w/2,y-h],[x+w*.21,y-h-13],[x+w*.22,y],[x-w/2,y]],.78);
      for(let n=0;n<3;n++){
        const y1=y-h+8+n*13;
        if(y1<y-10)g.lineStyle(1.5,i%2?MAGENTA:CYAN,.28).lineBetween(x-w*.37,y1,x+w*.16,y1-4);
      }
    }
  });
  bake(scene,'nebula-spark',16,16,g=>{
    shape(g,CYAN,[[8,0],[9,6],[16,8],[9,9],[8,16],[6,9],[0,8],[6,6]],.76);
    g.fillStyle(0xffffff).fillCircle(8,8,2);
  });
}

export function nebulaLayers(scene){
  const add=key=>parallaxLayer(scene,key);
  return [
    {image:add('nebula-stars'),divisor:421,height:.84,floor:.90,speed:.065},
    {image:add('nebula-horizon'),divisor:335,height:.56,floor:.94,speed:.22},
    {image:add('nebula-routes'),divisor:266,height:.43,floor:1,speed:.47,high:true},
  ];
}

export function drawNebulaLight(g,w,h){
  const x=w*.77,y=h*.32,r=Math.min(w,h)*.20;
  for(let i=0;i<15;i++){
    g.fillStyle(i>7?0xffa7d1:0xa061e9,.031).fillCircle(x,y,r*(1.95-i*.062));
  }
  g.fillStyle(0xef8cad,.92).fillCircle(x,y,r);
  g.fillStyle(0xffd1b6,.61).fillCircle(x-r*.12,y-r*.11,r*.82);
  g.fillStyle(0xc16cc1,.47).fillEllipse(x+r*.15,y+r*.49,r*1.38,r*.67);
  const ring=[];
  for(let i=0;i<=42;i++){
    const a=i/42*TAU,u=Math.cos(a)*r*1.70,v=Math.sin(a)*r*.37;
    ring.push([x+u*.93+v*.37,y-u*.37+v*.93]);
  }
  for(let i=1;i<ring.length;i++){
    const front=i>21;
    g.lineStyle(front?2.5:1,front?0xfcc7ea:0xc897e8,front?.81:.35).lineBetween(...ring[i-1],...ring[i]);
  }
}

export function bakeNebulaCourse(scene){
  bake(scene,'nebula-floor',145,106,g=>{
    g.fillGradientStyle(0x31386c,0x31386c,0x191c45,0x191c45,1).fillRect(0,0,145,106);
    for(const x of [0,73]){
      shape(g,0x222759,[[x,15],[x+59,15],[x+68,31],[x+54,44],[x+16,43],[x,31]]);
      shape(g,0x3c4881,[[x,15],[x+59,15],[x+68,31],[x+10,30]]);
      g.lineStyle(1.5,CYAN,.61).lineBetween(x+17,23,x+46,23);
      g.lineStyle(2,RIBBON,.46).lineBetween(x+8,66,x+46,66).lineBetween(x+46,66,x+60,81);
    }
    g.lineStyle(1,0x6476c5,.75).lineBetween(0,54,145,54).lineBetween(0,89,145,89);
  });
  bake(scene,'nebula-shelf',118,30,g=>{
    shape(g,INK,[[0,0],[118,0],[118,21],[101,29],[19,29],[0,21]]);
    g.fillStyle(0x485395).fillRoundedRect(0,3,118,15,5);
    g.lineStyle(2,CYAN,.93).lineBetween(0,4,118,4);
    g.fillStyle(RIBBON,.76).fillRoundedRect(9,20,27,3,1).fillRoundedRect(82,20,27,3,1);
  });
  bake(scene,'nebula-beacon',64,58,g=>{
    shape(g,INK,[[23,55],[23,27],[32,19],[41,27],[41,55]]);
    shape(g,0x737bbf,[[27,51],[28,28],[32,24],[36,28],[37,51]]);
    g.lineStyle(1.5,CYAN,.81).strokeCircle(32,20,14);
    shape(g,MAGENTA,[[32,6],[40,19],[32,30],[24,19]]);
    g.fillStyle(0xffffff,.82).fillCircle(32,19,2.3);
  });
  bake(scene,'nebula-wheel',55,55,g=>{
    g.fillStyle(0x30265e).fillCircle(27.5,27.5,25);
    g.lineStyle(2.4,RIBBON,.85).strokeCircle(27.5,27.5,24);
    for(let i=0;i<8;i++){
      const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a);
      g.lineStyle(2,i%2?CYAN:MAGENTA,.87).lineBetween(27.5+c*9,27.5+s*9,27.5+c*20,27.5+s*20);
    }
    g.fillStyle(CYAN,.81).fillCircle(27.5,27.5,5);
  });
  bake(scene,'nebula-speed-arrow',63,25,g=>{
    for(const k of [0,16,32]){
      shape(g,k===0?RIBBON:CYAN,[[k+4,3],[k+16,3],[k+30,12],[k+16,22],[k+4,22],[k+17,12]],.85);
    }
  });
  bake(scene,'nebula-finish',146,171,g=>{
    g.fillStyle(INK,.94).fillEllipse(73,84,91,145);
    g.lineStyle(5,RIBBON,.43).strokeEllipse(73,83,114,148);
    g.lineStyle(2,CYAN,.83).strokeEllipse(73,83,114,149);
    g.lineStyle(3,MAGENTA,.91).strokeEllipse(73,83,95,135);
    shape(g,0xcabbff,[[73,26],[110,79],[73,136],[35,79]]);
    shape(g,0xa1f4fa,[[73,26],[73,82],[35,79]]);
    shape(g,0xf1b4fa,[[73,26],[110,79],[73,82]]);
    shape(g,0x869ce2,[[35,79],[73,82],[73,136]]);
    shape(g,0xa781e3,[[73,82],[110,79],[73,136]]);
    shape(g,0xffffff,[[73,66],[83,81],[73,96],[63,81]],.82);
  });
}

export function makeNebulaScenery(scene,level){
  const gates=level.portals.map(portal=>{
    const key=portal.kind?'sky-gate-'+portal.kind:'gate-'+portal.mode;
    return scene.track(scene.add.image(portal.x,portal.y,key).setAlpha(.92));
  });
  for(const zone of level.zones??[]){
    if(zone.kind!=='speed')continue;
    for(let x=zone.x+43;x<zone.x+zone.w;x+=86){
      scene.track(scene.add.image(x,441,'nebula-speed-arrow').setAlpha(.68).setScale(.70));
    }
  }
  return gates;
}

export function updateNebulaScenery(gates,movers,bridges,run,reduceMotion,swell){
  const tick=Math.max(0,run.tick-1);
  for(const gate of gates)gate.setAlpha(.86+swell*.14);
  for(const {tile,sprite,wheel} of movers){
    const x=platformX(tile,tick),y=platformY(tile,tick);
    sprite.setPosition(x,y);
    wheel.setPosition(x+tile.w/2,y+22).setRotation(reduceMotion?0:tick/33);
  }
  for(const {tile,sprite} of bridges){
    const state=phaseState(tile,tick);
    sprite.setAlpha(state==='off' ? .16 : state==='warning' ? .58+swell*.25 : 1);
    sprite.setTint(state==='warning'?MAGENTA:state==='off'?RIBBON:0xffffff);
  }
}
