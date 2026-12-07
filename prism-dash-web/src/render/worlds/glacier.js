import { icicleState, platformY } from '../../../logic.js';
import { bake, shape, seeded, parallaxLayer } from '../draw.js';

const SNOW=0xe4faff;
const MINT=0xbafcf3;
const DEEP=0x243954;
const ROSE=0xffaddc;

export const ICE_PALETTE={
  sky:[0x1b2950,0x343566,0x598eab,0x7cacca],terrain:0xffffff,edge:0xe1fcff,glow:0xc3fff8,
};

export function bakeIceBackdrop(scene){
  bake(scene,'glacier-aurora',1024,270,g=>{
    const sweep=[[0,137],[108,120],[238,57],[365,50],[477,101],[602,130],[739,88],[875,40],[1024,137]];
    for(let i=0;i<12;i++){
      const rib=sweep.map(([x,y],n)=>[x,y+i*3+(n%3-1)*i*1.1]);
      shape(g,i<7?0x97ffc9:0xaeb5ff,[...rib,...[...rib].reverse().map(([x,y])=>[x,y+7])],i<7?.12:.09);
    }
    const r=seeded(826);
    for(let i=0;i<28;i++){
      const x=r()*1024,y=r()*250,s=1+r()*2;
      g.fillStyle(0xcdf0ff,.55+r()*.3).fillCircle(x,y,s*.68);
    }
  });
  bake(scene,'glacier-peaks',1024,350,g=>{
    const skyline=[[0,234],[84,138],[157,141],[222,46],[257,42],[307,106],[359,178],[420,214],
      [496,101],[531,86],[583,129],[681,223],[720,168],[761,69],[793,83],[876,161],[924,154],[1024,234]];
    shape(g,0x38466d,[...skyline,[1024,350],[0,350]]);
    for(const [x,y,w] of [[222,46,133],[496,101,128],[761,69,143],[924,154,100]]){
      shape(g,0x697fa1,[[x-w*.64,260],[x,y],[x+37,y-4],[x+21,y+75],[x+39,y+197],[x+w*.58,350],[x-w*.43,350]]);
      shape(g,0xc3dce9,[[x,y],[x+35,y-4],[x+66,y+33],[x+19,y+27],[x+6,y+51],[x-49,y+70]]);
      shape(g,0x99c9d9,[[x+19,y+28],[x+51,y+78],[x+27,y+164],[x+14,y+71]],.57);
      g.lineStyle(1,0xc6eff1,.54).lineBetween(x+21,y+72,x+16,y+146);
    }
  });
  bake(scene,'glacier-glass',1024,297,g=>{
    shape(g,0x3e728d,[[0,238],[114,188],[232,211],[359,185],[531,220],[659,179],[821,224],[944,209],[1024,238],[1024,297],[0,297]],.79);
    const r=seeded(1777);
    for(let i=0;i<21;i++){
      const x=i*49+r()*23,y=247+r()*49,h=20+r()*135,w=h*.17;
      shape(g,0x509cb8,[[x-w,y],[x-w,y-h*.68],[x,y-h],[x+w,y-h*.78],[x+w,y]],.89);
      shape(g,0xc0f4fa,[[x-w,y-h*.68],[x,y-h],[x+3,y-h*.46],[x-w*.21,y]],.69);
      shape(g,0x6ed3e1,[[x,y-h],[x+w,y-h*.78],[x+w,y],[x+3,y-h*.46]],.53);
    }
  });
  bake(scene,'glacier-snow',16,16,g=>{
    const core=0xe9ffff;
    g.fillStyle(core,.25).fillCircle(8,8,5);
    g.fillStyle(core,.94).fillCircle(8,8,2.2);
    g.lineStyle(1,core,.78).lineBetween(8,2,8,14).lineBetween(3,5,13,11).lineBetween(3,11,13,5);
  });
}

export function iceLayers(scene){
  const tile=key=>parallaxLayer(scene,key);
  return [
    {image:tile('glacier-aurora'),divisor:270,height:.54,floor:.56,speed:.08},
    {image:tile('glacier-peaks'),divisor:350,height:.70,floor:.95,speed:.22},
    {image:tile('glacier-glass'),divisor:297,height:.47,floor:1,speed:.39,high:true},
  ];
}

export function drawIceLight(g,w,h){
  const x=w*.8,y=h*.27,r=Math.min(w,h)*.115;
  g.fillStyle(0xb8e3fb,.11).fillCircle(x,y,r*1.5);
  g.fillStyle(0xb8e3fb,.37).fillCircle(x,y,r*1.12);
  g.fillStyle(0xcde9fc,.77).fillCircle(x,y,r);
  g.fillStyle(0x94bcdf,.41).fillCircle(x+r*.14,y+r*.1,r*.73);
}

export function bakeIceCourse(scene){
  bake(scene,'frozen-wall',154,105,g=>{
    g.fillGradientStyle(0x4690a9,0x4690a9,0x264364,0x264364,1).fillRect(0,0,154,105);
    shape(g,0x82c4ca,[[0,0],[154,0],[154,20],[115,19],[96,25],[59,16],[38,30],[10,27],[0,15]]);
    shape(g,0x80caca,[[8,27],[47,26],[46,49],[29,76],[11,105],[4,79]],.57);
    shape(g,0x4686a7,[[71,19],[111,26],[110,57],[92,90],[70,105],[55,47]],.76);
    shape(g,0x8ccfe0,[[118,28],[135,26],[154,22],[154,77],[134,104],[121,90]],.74);
    g.lineStyle(2,SNOW,.59).lineBetween(4,18,37,26).lineBetween(46,49,11,105).lineBetween(118,30,121,59).lineBetween(121,59,134,104);
  });
  bake(scene,'ice-ledge',95,28,g=>{
    shape(g,DEEP,[[0,0],[95,0],[95,18],[77,23],[59,19],[40,27],[20,25],[0,18]]);
    shape(g,0x5fadc0,[[0,2],[95,2],[95,13],[71,18],[52,15],[32,21],[2,16]]);
    g.lineStyle(2,SNOW,.95).lineBetween(0,3,95,3);
  });
  bake(scene,'ice-lift',106,32,g=>{
    shape(g,DEEP,[[0,0],[106,0],[106,19],[92,27],[17,28],[0,19]]);
    g.fillStyle(0x64b5c4).fillRoundedRect(0,3,106,18,5);
    for(const x of [14,53,91])shape(g,MINT,[[x-7,10],[x,5],[x+7,10],[x,16]]);
    g.lineStyle(2,SNOW,.92).lineBetween(0,3,106,3);
  });
  bake(scene,'ice-fronds',65,54,g=>{
    for(const [x,w,h] of [[16,7,34],[33,10,49],[53,6,22]]){
      shape(g,0x477b9d,[[x-w,54],[x-w,54-h*.68],[x+1,54-h],[x+w,54-h*.73],[x+w,54]]);
      shape(g,SNOW,[[x-w,54-h*.68],[x+1,54-h],[x+4,54-h*.4],[x,54]],.8);
    }
  });
  bake(scene,'ice-shard',46,108,g=>{
    shape(g,DEEP,[[5,3],[31,1],[42,14],[36,48],[24,104],[11,69],[4,42]]);
    shape(g,0x9ed6e8,[[8,6],[31,4],[39,15],[31,46],[24,101],[13,64],[7,43]]);
    shape(g,SNOW,[[10,7],[31,4],[25,32],[23,93],[16,50]]);
    shape(g,0x61a2c3,[[34,14],[30,43],[24,92],[27,34]]);
    g.lineStyle(2,DEEP,.82).lineBetween(14,37,22,42).lineBetween(22,42,17,49).lineBetween(17,49,23,61);
  });
  bake(scene,'ice-shatter',79,29,g=>{
    for(const [x,y,w,h] of [[6,17,10,9],[20,10,8,9],[31,18,10,12],[47,1,8,10],[57,14,10,8],[68,21,9,6]]){
      shape(g,MINT,[[x,y+h],[x+w*.25,y],[x+w,y+h*.53]],.81);
    }
  });
  bake(scene,'ice-warning',40,22,g=>{
    shape(g,0x243751,[[1,21],[20,0],[39,21]]);
    shape(g,ROSE,[[5,19],[20,3],[35,19]]);
    g.fillStyle(DEEP).fillRoundedRect(18,8,4,7,1).fillCircle(20,17,1.7);
  });
  bake(scene,'ice-mirror-frame',57,139,g=>{
    g.fillStyle(0x252243,.82).fillRoundedRect(8,1,40,137,8);
    g.lineStyle(2,ROSE,.91).strokeRoundedRect(10,3,36,132,7);
    for(const y of [8,24,99,115])shape(g,0xcaa5ff,[[11,y+13],[46,y],[46,y+8],[11,y+21]],.67);
    for(const [direction,y] of [[-1,52],[1,79]]){
      shape(g,SNOW,[[28+direction*14,y],[28,y-9],[28,y-4],[28-direction*11,y-4],[28-direction*11,y+4],[28,y+4],[28,y+9]]);
    }
  });
}

export function makeIceScenery(scene,level){
  const points=level.objects.filter(item=>item.type==='icicle').map(item=>({
    item,shard:scene.track(scene.add.image(item.x,item.y,'ice-shard').setOrigin(.5,0).setDisplaySize(item.w,item.h)),
    burst:scene.track(scene.add.image(item.x,item.floor-2,'ice-shatter').setOrigin(.5,1).setVisible(false)),
    warning:scene.track(scene.add.image(item.x,item.floor-3,'ice-warning').setOrigin(.5,1).setScale(.8).setVisible(false)),
  }));
  for(const zone of level.zones??[]){
    if(zone.kind==='mirror'){
      for(const x of [zone.x,zone.x+zone.w])scene.track(scene.add.image(x,476,'ice-mirror-frame').setOrigin(.5,1));
    }
    for(const floor of level.tiles){
      if(floor.y!==476||floor.h<40)continue;
      const start=Math.max(zone.x,floor.x),end=Math.min(zone.x+zone.w,floor.x+floor.w);
      if(end<=start)continue;
      scene.track(scene.add.rectangle(start,477,end-start,9,zone.kind==='mirror'?0xed9be6:0xc5f8fb,.87).setOrigin(0));
      scene.track(scene.add.rectangle(start,487,end-start,3,zone.kind==='mirror'?0xf1c4fc:0x9bd9e9,.55).setOrigin(0));
    }
  }
  return points;
}

export function updateIceScenery(points,lifts,run,center,width,reduced,swell){
  const tick=Math.max(0,run.tick-1);
  for(const {item,shard,burst,warning} of points){
    const near=Math.abs(item.x-center)<width*.62+50;
    if(!near){shard.setVisible(false);burst.setVisible(false);warning.setVisible(false);continue;}
    const state=icicleState(item,tick);
    const shake=state.warning&&!reduced?Math.sin(run.tick*.58)*1.85:0;
    const spent=state.top>item.y&&!state.falling;
    shard.setPosition(item.x+shake,state.top).setTint(state.warning?ROSE:0xffffff).setVisible(!spent);
    burst.setVisible(state.shattering).setAlpha(.57+swell*.26);
    warning.setVisible(state.warning||state.falling).setAlpha(.83+swell*.17);
  }
  for(const {tile,sprite} of lifts)sprite.setY(platformY(tile,tick));
}
