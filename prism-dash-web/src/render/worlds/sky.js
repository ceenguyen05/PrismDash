import { platformY, sawPosition } from '../../../logic.js';
import { bake, shape, seeded, parallaxLayer, TAU } from '../draw.js';

const ROCK=0x252a53;
const WHITE=0xeefeff;
const BLUE=0x9ee8fd;
const GOLD=0xffdc98;

export const SKY_PALETTE={
  sky:[0x345691,0x6684b7,0xaeddef,0xf5d8cf],terrain:0xffffff,edge:0xcfedff,glow:0xaddfff,
};

export function bakeSkyBackdrop(scene){
  bake(scene,'stratosphere',1024,384,g=>{
    const random=seeded(4673);
    for(let i=0;i<17;i++){
      const x=45+i*58+random()*24,y=41+random()*222,w=37+random()*77;
      g.fillStyle(0xfff1db,.42).fillEllipse(x,y,w,10+random()*23);
      g.fillStyle(0xe7f5ff,.31).fillEllipse(x-8,y+8,w*.80,11+random()*16);
    }
  });
  bake(scene,'sky-archipelago',1024,338,g=>{
    const islands=[[82,180,90,74],[225,220,83,109],[403,150,185,152],[607,209,108,100],[824,139,170,160],[966,196,80,91]];
    for(const [x,y,w,h] of islands){
      shape(g,0x506b9b,[[x-w/2,y+13],[x-w*.36,y],[x+w*.3,y-10],[x+w/2,y+4],[x+w*.3,y+h*.3],[x+w*.04,y+h],[x-w*.26,y+h*.4]]);
      shape(g,0x6e90b4,[[x-w/2,y+13],[x-w*.36,y],[x+w*.3,y-10],[x+w/2,y+4],[x+w*.17,y+19],[x-w*.33,y+23]]);
      shape(g,0x405b8b,[[x+w*.05,y+23],[x+w/2,y+4],[x+w*.3,y+h*.3],[x+w*.04,y+h]]);
      g.lineStyle(2,0xc2ebf8,.73).lineBetween(x-w*.34,y+4,x+w*.29,y-6);
      if(w>100){
        g.fillStyle(0x9bd7ee,.42).fillRect(x-24,y+14,18,h*.54);
        g.fillStyle(0xc9edf7,.51).fillRect(x-22,y+20,7,h*.5);
      }
    }
  });
  bake(scene,'cloudbanks',1024,274,g=>{
    const random=seeded(1329);
    shape(g,0xa6b9d7,[[0,189],[140,160],[317,206],[425,139],[555,171],[777,147],[934,174],[1024,189],[1024,274],[0,274]],.79);
    for(let i=-1;i<16;i++){
      const x=20+i*70,y=190+random()*52,w=88+random()*158;
      g.fillStyle(0xcee8f5,.59).fillEllipse(x,y,w,35+random()*46);
      g.fillStyle(0xfff3ec,.48).fillEllipse(x+24,y-12,w*.65,27+random()*25);
    }
  });
  bake(scene,'sky-mote',12,12,g=>{
    shape(g,WHITE,[[6,0],[7,4],[12,6],[7,7],[6,12],[5,7],[0,6],[5,5]],.96);
  });
}

export function skyLayers(scene){
  const tile=key=>parallaxLayer(scene,key);
  return [
    { image:tile('stratosphere'), divisor:384, height:.68, floor:.79, speed:.10, high:true },
    { image:tile('sky-archipelago'), divisor:338, height:.65, floor:.84, speed:.21 },
    { image:tile('cloudbanks'), divisor:274, height:.50, floor:1, speed:.42 },
  ];
}

export function drawSkyLight(g,w,h){
  const x=w*.79,y=h*.26,r=Math.min(w,h)*.15;
  for(let i=0;i<12;i++){
    g.fillStyle(0xffe7c8,.045).fillCircle(x,y,r*(2.25-i*.105));
  }
  g.fillStyle(0xfff3dc,.72).fillCircle(x,y,r);
  g.lineStyle(1,0xfffdf4,.58).strokeCircle(x,y,r*1.14);
}

export function bakeSkyCourse(scene){
  bake(scene,'sky-float',126,96,g=>{
    g.fillStyle(0x334369).fillRect(0,0,126,96);
    shape(g,0x59678d,[[0,0],[126,0],[126,30],[105,38],[73,29],[49,49],[0,41]]);
    shape(g,0x435c88,[[0,40],[43,54],[58,86],[12,96],[0,86]]);
    shape(g,0x445586,[[74,44],[116,28],[126,45],[126,68],[96,87],[66,78]]);
    g.lineStyle(2,0x819dcc,.75).lineBetween(0,11,126,11);
    g.lineStyle(2,0x89b7de,.58).lineBetween(8,41,41,51).lineBetween(41,51,55,80);
    g.fillStyle(0xb8e7ef,.83).fillCircle(81,26,2).fillCircle(84,33,1.5);
  });
  bake(scene,'sky-ledge',98,28,g=>{
    shape(g,ROCK,[[0,0],[98,0],[98,23],[72,26],[54,21],[36,28],[13,26],[0,22]]);
    shape(g,0x607f9f,[[0,2],[98,2],[98,14],[64,18],[43,12],[20,16],[0,13]]);
    g.lineStyle(2,BLUE,.96).lineBetween(0,3,98,3);
    g.lineStyle(1,WHITE,.64).lineBetween(13,7,80,7);
  });
  bake(scene,'sky-lift',106,32,g=>{
    shape(g,ROCK,[[0,0],[106,0],[106,21],[87,29],[19,29],[0,21]]);
    g.fillStyle(0x638eab).fillRoundedRect(0,3,106,16,4);
    g.lineStyle(2,BLUE,.83).lineBetween(0,3,106,3);
    for(const x of [10,40,69,97])shape(g,WHITE,[[x-4,12],[x+4,12],[x,7]]);
    g.fillStyle(0x9ce8ff,.75).fillRect(7,21,17,3).fillRect(82,21,17,3);
  });
  bake(scene,'sky-flags',60,37,g=>{
    g.lineStyle(2,0x79c7de,.71).lineBetween(28,36,30,4);
    shape(g,0xece9f2,[[30,6],[49,8],[39,13],[53,16],[30,19]]);
    shape(g,BLUE,[[13,36],[17,26],[21,35],[26,23],[30,36]]);
  });
  bake(scene,'sky-saw',62,62,g=>{
    const points=Array.from({length:36},(_,i)=>{
      const a=i*TAU/36,r=i%3===0?30:i%3===1?22:20;
      return[31+Math.cos(a)*r,31+Math.sin(a)*r];
    });
    shape(g,0x1d203b,points);
    shape(g,0xffbcb1,points.map(([x,y])=>[31+(x-31)*.93,31+(y-31)*.93]));
    g.fillStyle(0x922e55).fillCircle(31,31,17);
    g.lineStyle(2,0xffe5cc,.91).strokeCircle(31,31,16);
    g.fillStyle(0x2c224d).fillCircle(31,31,7);
    g.fillStyle(0xfff5ee).fillCircle(31,31,2);
  });
  bake(scene,'sky-streak',86,12,g=>{
    shape(g,WHITE,[[1,5],[69,5],[65,1],[83,6],[65,11],[70,7],[11,7]],.79);
  });
  bake(scene,'prism-ball',58,58,g=>{
    g.fillStyle(0x212642).fillCircle(29,29,28);
    g.fillStyle(0xffffff).fillCircle(29,28,23);
    g.fillStyle(0x649ebf).fillEllipse(29,36,45,24);
    g.fillStyle(0x173854).fillRoundedRect(14,21,29,15,6);
    g.fillStyle(0xffffff).fillCircle(22,28,2.65).fillCircle(35,28,2.65);
    g.lineStyle(2,0xc3eaf3,.87).strokeCircle(29,28,22);
    g.lineStyle(2,0xffffff,.85).lineBetween(18,14,28,11);
  });
  for(const kind of ['ball','gravity','restore']){
    const color=kind==='ball'?0xe4b0ff:kind==='gravity'?GOLD:BLUE;
    bake(scene,'sky-gate-'+kind,88,135,g=>{
      g.fillStyle(ROCK,.85).fillEllipse(44,67,63,124);
      g.lineStyle(3,color,.89).strokeEllipse(44,67,58,121);
      g.lineStyle(2,WHITE,.78).strokeEllipse(44,67,45,106);
      for(const y of [20,111])shape(g,color,[[38,y],[44,y-7],[50,y],[44,y+7]]);
      if(kind==='ball')g.lineStyle(3,color,1).strokeCircle(44,66,11);
      else{
        const dir=kind==='gravity'?-1:1;
        for(const y of [61,73]){
          shape(g,color,[[35,y-6*dir],[44,y+3*dir],[53,y-6*dir],[53,y-1*dir],[44,y+7*dir],[35,y-1*dir]]);
        }
      }
    });
  }
}

export function makeSkyScenery(scene,level){
  const saws=level.objects.filter(item=>item.type==='saw').map(item=>({
    item,sprite:scene.track(scene.add.image(item.x,item.y,'sky-saw').setDisplaySize(2*item.radius+4,2*item.radius+4)),
  }));
  const gates=level.portals.map(portal=>scene.track(scene.add.image(portal.x,portal.y,'sky-gate-'+portal.kind).setAlpha(.93)));
  const breezes=(level.zones??[]).filter(zone=>zone.kind==='wind').map(zone=>({
    zone,streaks:Array.from({length:7},(_,i)=>scene.track(scene.add.image(zone.x+i*64,282+(i%3)*36,'sky-streak')
      .setDepth(-.9).setFlipX(zone.wind<0).setAlpha(.46))),
  }));
  return {saws,gates,breezes};
}

export function updateSkyScenery(scenery,lifts,run,center,width,reduceMotion,swell){
  for(const {item,sprite} of scenery.saws){
    sprite.setVisible(Math.abs(item.x-center)<width*.6+30);
    if(!sprite.visible)continue;
    const {x,y}=sawPosition(item,Math.max(0,run.tick-1));
    sprite.setPosition(x,y).setRotation(reduceMotion?0:run.tick*.032);
  }
  for(const gate of scenery.gates)gate.setAlpha(.87+swell*.13);
  for(const {zone,streaks} of scenery.breezes){
    const near=center+width*.63>zone.x&&center-width*.63<zone.x+zone.w;
    for(const [i,image] of streaks.entries()){
      image.setVisible(near);
      if(!near)continue;
      const travel=reduceMotion?0:run.tick*Math.sign(zone.wind)*.83;
      const offset=((i*103+travel)%zone.w+zone.w)%zone.w;
      image.setX(zone.x+offset);
    }
  }
  for(const {tile,sprite} of lifts)sprite.setY(platformY(tile,Math.max(0,run.tick-1)));
}
