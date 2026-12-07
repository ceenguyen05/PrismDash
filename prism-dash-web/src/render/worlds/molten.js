import { lavaSurface, geyserState, crumbleState } from '../../../logic.js';
import { bake, shape, seeded, parallaxLayer } from '../draw.js';

const INK = 0x1a1028;
const EMBER = 0xff9254;
const CORE = 0xffd58a;
const AMBER = 0xffb35c;

export const MOLTEN_PALETTE = {
  sky: [0x210f2c,0x2e122d,0x824039,0xba5133],
  terrain: 0xffffff, edge: 0xffae69, glow: 0xffb778,
};

export function bakeMoltenBackdrop(scene) {
  bake(scene, 'molten-vault', 1024, 352, g => {
    const ledge = [[0,123],[88,103],[184,146],[245,138],[307,240],[380,92],[476,72],
      [563,106],[621,187],[674,208],[728,107],[822,126],[891,101],[946,111],[1024,123]];
    shape(g, 0x2f1832, [[0,0],[1024,0],...ledge.slice().reverse()]);
    for (let i=1; i<ledge.length-1; i+=2) {
      const [x,y]=ledge[i];
      const [rx,ry]=ledge[i+1];
      shape(g,0x4a243b,[[x-49,0],[x+31,y*.58],[rx,ry],[x,y],[x-26,62]]);
    }
    const random=seeded(4657);
    for(let i=0;i<19;i++) {
      const x=30+i*52;
      const y=15+random()*57;
      g.lineStyle(2,0x764347,.45).lineBetween(x,y,x+18+random()*19,y+36+random()*27);
    }
  });
  bake(scene, 'molten-spires', 1024, 352, g => {
    const ridge = [[0,260],[63,235],[109,177],[152,193],[207,63],[246,48],[275,118],[308,138],
      [353,246],[424,262],[493,179],[537,159],[581,88],[606,125],[652,134],
      [717,231],[783,260],[882,131],[925,109],[956,179],[1024,260]];
    shape(g, 0x462337, [...ridge,[1024,352],[0,352]]);
    for (const [x,y,foot] of [[207,63,322],[581,88,716],[925,109,1014]]) {
      const left=x-68;
      shape(g,0x63333e,[[left,253],[x,y],[x+13,y+48],[x+24,230],[foot,352],[left-8,352]]);
      const vein=[[x+7,y+45],[x+26,y+93],[x+6,y+135],[x+46,y+178],[x+54,y+224]];
      for(let i=1;i<vein.length;i++){
        g.lineStyle(7,0x9e4942,.75).lineBetween(...vein[i-1],...vein[i]);
        g.lineStyle(2,0xf37b49,.86).lineBetween(...vein[i-1],...vein[i]);
      }
    }
  });
  bake(scene, 'molten-columns', 1024, 297, g => {
    const random=seeded(1195);
    shape(g,0x2d182c,[[0,231],[112,207],[236,239],[367,213],[497,233],[589,180],[722,238],[838,195],[1024,231],[1024,297],[0,297]]);
    for(let i=0;i<14;i++){
      const x=22+i*72+random()*25, h=31+random()*82, w=16+random()*37;
      const y=275+random()*18;
      shape(g,0x392032,[[x-w,y],[x-w,y-h+12],[x-7,y-h],[x+w,y-h+8],[x+w,y]]);
      shape(g,0x65323b,[[x-w,y-h+12],[x-7,y-h],[x+6,y-h+12],[x+5,y],[x-w,y]]);
      g.lineStyle(2,0x9d5146,.67).lineBetween(x-w,y-h+13,x-7,y-h);
    }
  });
  bake(scene, 'molten-motes', 12, 12, g => {
    g.fillStyle(0xff642d,.23).fillCircle(6,6,5);
    shape(g,CORE,[[6,2],[8,5],[7,8],[4,10],[4,6]]);
  });
}

export function moltenLayers(scene) {
  const tile=key=>parallaxLayer(scene,key);
  return [
    { image:tile('molten-vault'), divisor:352, height:.51, floor:.51, speed:.16 },
    { image:tile('molten-spires'), divisor:352, height:.72, floor:.98, speed:.25 },
    { image:tile('molten-columns'), divisor:297, height:.53, floor:1, speed:.44, high:true },
  ];
}

export function drawFurnace(g, w, h) {
  const x=w*.73, y=h*.49;
  const radius=Math.min(w,h)*.31;
  for(let layer=0;layer<18;layer++){
    const scale=1-layer/20;
    g.fillStyle(layer<10?0xff915c:0xffba75,.035)
      .fillEllipse(x+radius*(1-scale)*.18,y+radius*(1-scale)*.25,radius*(.70+scale*2.40),radius*(.18+scale*1.65));
  }
}

export function bakeMoltenCourse(scene) {
  bake(scene,'basalt',144,112,g=>{
    g.fillStyle(0x2d1b31).fillRect(0,0,144,112);
    const joints=[[0,16],[27,20],[49,13],[79,20],[121,12],[144,16]];
    shape(g,0x654051,[[0,0],[144,0],...joints.slice().reverse()]);
    for(const [x,y,w,h] of [[0,21,46,45],[47,19,52,84],[101,18,42,59],[-9,77,60,43],[98,81,52,47]]){
      shape(g,0x3c2539,[[x,y+7],[x+w*.62,y],[x+w,y+9],[x+w-8,y+h],[x+8,y+h+4]]);
      shape(g,0x513344,[[x,y+7],[x+w*.62,y],[x+w*.71,y+7],[x+11,y+h],[x+8,y+h+4]]);
      g.lineStyle(1,0x8f524d,.68).lineBetween(x+5,y+7,x+w*.62,y+1);
    }
    g.lineStyle(2,0xb85c4f,.65).lineBetween(46,17,56,42).lineBetween(56,42,48,61);
  });
  bake(scene,'basalt-shelf',91,32,g=>{
    shape(g,INK,[[0,0],[91,0],[91,24],[75,30],[53,25],[28,32],[0,23]]);
    shape(g,0x58313d,[[0,2],[91,2],[91,15],[71,19],[45,16],[25,23],[0,18]]);
    g.lineStyle(2,AMBER,.8).lineBetween(0,3,91,3);
    g.lineStyle(1,0xffe9ad,.45).lineBetween(13,7,61,7);
  });
  bake(scene,'basalt-crack',120,32,g=>{
    g.fillStyle(0x2c1a2b).fillRect(0,0,120,32);
    for(let i=0;i<5;i++){
      const x=i*24;
      shape(g,0x78475a,[[x,2],[x+17,2],[x+23,8],[x+17,15],[x+23,29],[x+7,31],[x+1,22],[x+6,14]]);
      g.lineStyle(2,i%2?0xfaa567:0xfcc988,.85).lineBetween(x+1,1,x+21,1);
    }
  });
  bake(scene,'ember-spike',44,42,g=>{
    shape(g,INK,[[1,42],[22,0],[43,42]]);
    shape(g,0xe15b58,[[4,39],[22,3],[39,39]]);
    shape(g,CORE,[[20,6],[24,6],[15,31],[8,35]]);
    shape(g,0xa03e48,[[24,11],[36,39],[19,39]]);
    g.lineStyle(1,0xff9983,.9).lineBetween(5,39,38,39);
  });
  bake(scene,'obsidian-tuft',57,41,g=>{
    for(const [x,y,w,h] of [[19,36,10,30],[36,38,8,20],[45,39,5,15]]){
      shape(g,INK,[[x-w,y],[x-7,y-h*.65],[x+2,y-h],[x+w,y-11],[x+w,y]]);
      shape(g,0x9d5753,[[x-7,y-h*.65],[x+2,y-h],[x+5,y-5],[x-1,y-9]]);
      shape(g,AMBER,[[x+2,y-h],[x+4,y-h+5],[x+1,y-h+9]],.81);
    }
  });
  bake(scene,'lava-sheet',256,180,g=>{
    g.fillGradientStyle(0xe0522a,0xe0522a,0x5c2035,0x5c2035,1).fillRect(0,0,256,180);
    g.fillStyle(0xffa053,.82).fillRect(0,0,256,9);
    g.fillStyle(0xffd78b,.85).fillRect(0,0,256,2);
    const random=seeded(681);
    for(let i=0;i<28;i++){
      const x=9+random()*228, y=4+random()*120;
      const w=Math.min(256-x,6+random()*44);
      g.fillStyle(i%3?0xffa458:0xffedb5,.13+random()*.38).fillEllipse(x+w/2,y,w,1+random()*3);
    }
  });
  bake(scene,'geyser-nozzle',48,26,g=>{
    shape(g,0x291b2b,[[1,25],[5,14],[12,4],[35,4],[44,14],[47,25]]);
    shape(g,0x7c4355,[[5,22],[9,14],[15,6],[33,6],[40,15],[43,22]]);
    g.fillStyle(0x241727).fillEllipse(24,12,22,8);
    g.lineStyle(2,CORE,.96).lineBetween(16,17,32,17);
  });
  bake(scene,'geyser-jet',56,114,g=>{
    shape(g,0xe76948,[[13,114],[3,84],[11,56],[9,42],[20,12],[27,1],[38,12],[46,40],[43,60],[53,85],[43,114]],.83);
    shape(g,0xffa35b,[[18,114],[13,85],[22,57],[16,41],[27,8],[37,21],[38,51],[34,64],[44,94],[38,114]]);
    shape(g,0xffedb3,[[24,114],[20,86],[29,66],[24,38],[28,19],[34,42],[32,75],[36,105],[33,114]]);
  });
  for(const mode of ['ship','cube']){
    const color=mode==='ship'?0x8be7ff:0xc4ffae;
    bake(scene,'gate-'+mode,84,136,g=>{
      g.fillStyle(0x181933,.83).fillEllipse(42,68,62,129);
      g.lineStyle(4,color,.33).strokeEllipse(42,68,69,128);
      g.lineStyle(3,color,.91).strokeEllipse(42,68,52,117);
      g.lineStyle(1,0xf8ffff,.85).strokeEllipse(42,68,44,103);
      for(const y of [20,116])shape(g,color,[[32,y],[42,y-7],[52,y],[42,y+7]]);
      if(mode==='ship')shape(g,color,[[26,76],[38,58],[57,61],[51,69],[38,71],[34,77]]);
      else g.lineStyle(2,color,.92).strokeRoundedRect(33,58,18,19,3);
    });
  }
  bake(scene,'prism-ship',78,56,g=>{
    shape(g,0x12162c,[[4,48],[22,32],[34,7],[56,7],[76,26],[72,39],[55,49],[44,46],[27,54]]);
    shape(g,0xffffff,[[8,46],[25,32],[37,10],[55,10],[72,26],[69,36],[55,45],[44,41],[27,49]]);
    shape(g,0x99d3de,[[25,33],[41,32],[49,38],[44,43],[26,49],[9,46]]);
    shape(g,0x25364c,[[37,29],[46,15],[55,15],[63,25],[55,29]]);
    g.lineStyle(2,0xf6fffa,.85).lineBetween(51,17,56,19);
    g.fillStyle(0x234357).fillRoundedRect(17,42,12,4,2);
  });
  bake(scene,'engine-wake',34,14,g=>{
    shape(g,0x91d7f3,[[0,7],[21,0],[34,4],[34,11],[19,14]],.76);
    shape(g,0xfffbe0,[[13,7],[25,3],[34,6],[34,9],[25,11]]);
  });
}

export function makeMoltenScenery(scene, level) {
  const lava = scene.track(scene.add.tileSprite(0,0,32,180,'lava-sheet').setOrigin(0)).setDepth(-2);
  const vents = level.objects.filter(item=>item.type==='geyser').map(item=>({
    item,
    nozzle:scene.track(scene.add.image(item.x,item.y,'geyser-nozzle').setOrigin(.5,1)),
    jet:scene.track(scene.add.image(item.x,item.y,'geyser-jet').setOrigin(.5,1).setVisible(false)),
    warning:scene.track(scene.add.image(item.x,item.y-39,'pollen').setTint(0xfeb575).setVisible(false)),
  }));
  const gates = level.portals.map(portal =>
    scene.track(scene.add.image(portal.x,portal.y,'gate-'+portal.mode).setAlpha(.90))
  );
  return { lava, vents, gates };
}

export function updateMoltenScenery(scenery, level, run, width, center, reduceMotion, swell) {
  const { lava, vents, gates }=scenery;
  const left=Math.max(0,Math.floor(center-width/2)-8);
  lava.setPosition(left,lavaSurface(level,run.tick)).setSize(Math.ceil(width)+24,180);
  lava.tilePositionX=left+(reduceMotion?0:run.tick*.28);
  for(const {item,nozzle,jet,warning} of vents){
    const nearby=Math.abs(item.x-center)<width*.6+40;
    const state=geyserState(item,run.tick);
    nozzle.setVisible(nearby).setTint(state.warning?0xffbd81:0xffffff);
    warning.setVisible(nearby&&state.warning).setScale(1.36).setAlpha(.8+swell*.2);
    jet.setVisible(nearby&&state.active).setDisplaySize(item.w+6,state.height).setAlpha(.86+swell*.14);
  }
  for(const gate of gates)gate.setAlpha(.83+swell*.17);
}

export function updateCrumbleSprites(crumbling, run, swell) {
  for (const {sprite,tile} of crumbling) {
    const state=crumbleState(tile,run.tick,run.crumbleAt);
    sprite.setVisible(state!=='fallen');
    sprite.setTint(state==='cracking'?(swell>.45?0xffa380:0xf2d0c4):0xffffff);
  }
}
