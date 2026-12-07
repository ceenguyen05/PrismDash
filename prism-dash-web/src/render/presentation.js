import { bake, seeded, TAU } from './draw.js';
import { paintCube } from './hero.js';
import { bakeCourseTextures } from './course-art.js';
import { PLAINS_PALETTES, bakePlainsBackdrop, plainsLayers, drawPlainsLight } from './worlds/plains.js';
import { MOLTEN_PALETTE, bakeMoltenBackdrop, moltenLayers, drawFurnace, bakeMoltenCourse,
  makeMoltenScenery, updateMoltenScenery, updateCrumbleSprites } from './worlds/molten.js';
import { SKY_PALETTE, bakeSkyBackdrop, skyLayers, drawSkyLight, bakeSkyCourse,
  makeSkyScenery, updateSkyScenery } from './worlds/sky.js';
import { ICE_PALETTE, bakeIceBackdrop, iceLayers, drawIceLight, bakeIceCourse,
  makeIceScenery, updateIceScenery } from './worlds/glacier.js';
import { NEBULA_PALETTE, bakeNebulaBackdrop, nebulaLayers, drawNebulaLight, bakeNebulaCourse,
  makeNebulaScenery, updateNebulaScenery } from './worlds/nebula.js';

const Phaser = window.Phaser;
const VIEW_HEIGHT = 540;
const MAX_WORLD_WIDTH = 1120;
const THEMES = {
  ...PLAINS_PALETTES,
  molten: MOLTEN_PALETTE,
  skyward: SKY_PALETTE,
  glacier: ICE_PALETTE,
  nebula: NEBULA_PALETTE,
};
// Backdrop art per world. The four Prism Plains themes (plains, blossom, garden, crest) share the plains scenery.
const SCENERY = {
  plains: { light: drawPlainsLight, mote: 'pollen' },
  molten: { light: drawFurnace, mote: 'molten-motes' },
  skyward: { light: drawSkyLight, mote: 'sky-mote' },
  glacier: { light: drawIceLight, mote: 'glacier-snow' },
  nebula: { light: drawNebulaLight, mote: 'nebula-spark' },
};
const sceneryOf = theme => (theme in SCENERY ? theme : 'plains');

class Backdrop extends Phaser.Scene {
  constructor(model) {
    super({ key: 'prism-backdrop' });
    this.model = model;
  }

  create() {
    this.sky = this.add.graphics();
    this.planet = this.add.graphics();
    bakePlainsBackdrop(this);
    bakeMoltenBackdrop(this);
    bakeSkyBackdrop(this);
    bakeIceBackdrop(this);
    bakeNebulaBackdrop(this);
    const layers = { plains: plainsLayers, molten: moltenLayers, skyward: skyLayers, glacier: iceLayers, nebula: nebulaLayers };
    this.layers = Object.entries(layers).flatMap(([scenery, make]) => make(this).map(layer => ({ ...layer, scenery })));
    const random = seeded(134);
    this.motes = Array.from({length: 40}, () => ({
      image: this.add.image(0, 0, 'pollen'),
      x: random(), y: random(), scale: .55 + random() * .77, speed: 5 + random() * 7,
    }));
    this.resize();
    this.scale.on('resize', this.resize, this);
    this.scene.launch('prism-course');
  }

  resize() {
    const w = this.scale.width;
    const h = this.scale.height;
    const theme = this.model.level.theme;
    const scenery = SCENERY[sceneryOf(theme)];
    this.lastTheme = theme;
    this.sky.clear().fillGradientStyle(...(THEMES[theme] ?? THEMES.plains).sky, 1).fillRect(0, 0, w, h);
    this.planet.clear();
    scenery.light(this.planet, w, h);
    for (const mote of this.motes) mote.image.setTexture(scenery.mote);
    for (const layer of this.layers) {
      const height = Math.ceil(h * layer.height);
      const scale = height / layer.divisor;
      layer.image.setPosition(0, Math.ceil(h * layer.floor) - height).setSize(w, height).setTileScale(scale, scale);
    }
  }

  update(time) {
    const { quality, reduceMotion, cameraX, screen, level } = this.model;
    this.cameras.main.visible = screen !== 'map' && screen !== 'skins';
    if (!this.cameras.main.visible) return;
    if (this.lastTheme !== level.theme) this.resize();
    const w = this.scale.width;
    const h = this.scale.height;
    const scenery = sceneryOf(level.theme);
    const rising = scenery === 'molten' || scenery === 'glacier';
    for (const layer of this.layers) {
      const visible = layer.scenery === scenery && (!layer.high || quality === 'high');
      if (layer.image.visible !== visible) layer.image.setVisible(visible);
      if (visible) layer.image.tilePositionX = cameraX * layer.speed;
    }
    for (let i = 0; i < this.motes.length; i += 1) {
      const mote = this.motes[i];
      const visible = i < (quality === 'high' ? 40 : 15);
      mote.image.setVisible(visible);
      if (!visible) continue;
      const drift = reduceMotion ? 0 : time * mote.speed / 1000;
      const bob = ((mote.y + drift * (scenery === 'glacier' ? 1 : -1) / 140) % 1 + 1) % 1;
      const height = rising ? h * (.10 + bob * .85) : h * (.08 + .78 * mote.y);
      mote.image.setPosition(((mote.x * w + drift - cameraX * .19) % w + w) % w, height)
        .setScale(mote.scale).setAlpha(.34 + mote.y * .56);
    }
  }
}

class Course extends Phaser.Scene {
  constructor(model, callbacks) {
    super({ key: 'prism-course' });
    this.model = model;
    this.callbacks = callbacks;
    this.centerX = 0;
    this.lastQuality = '';
    this.lastAttempt = 0;
  }

  create() {
    bakeCourseTextures(this);
    bakeMoltenCourse(this);
    bakeSkyCourse(this);
    bakeIceCourse(this);
    bakeNebulaCourse(this);
    const level = this.model.level;
    this.rebuildCourse();
    this.chips = this.add.particles(0, 0, 'chip', {
      emitting: false, speed: { min: 34, max: 180 }, angle: { min: 0, max: 360 },
      scale: { start: .64, end: 0 }, alpha: { start: .94, end: .14 }, lifespan: 350, gravityY: 160,
      tint: [0xc3ffe9,0x9eddf1,0xffadce,0xc6b2ff], maxParticles: 75,
    });
    const trailOptions = {
      emitting: false, speed: { min: 9, max: 31 }, angle: { min: 152, max: 208 },
      scale: { start: .39, end: 0 }, alpha: { start: .80, end: 0 }, lifespan: 220, maxParticles: 24,
    };
    this.trails = {
      sparkle: this.add.particles(0,0,'chip',{...trailOptions,tint:[0xa3ffe0,0xbcacfb,0x8adee7]}),
      rainbow: this.add.particles(0,0,'chip',{...trailOptions,lifespan:280,tint:[0xff91b8,0xffbf86,0xffe696,0xa9ffd7,0xa1d9ff,0xcbd0ff]}),
      pixel: this.add.particles(0,0,'pixel-chip',{...trailOptions,angle:{min:170,max:190},tint:[0xe5fff2,0xb1d5fb,0xbcb3ff]}),
    };
    this.trailTick = -1;
    this.impactRing = this.add.image(0, 0, 'impact-ring').setVisible(false);
    this.checkpointSprite = this.add.image(0, 0, 'checkpoint').setOrigin(.5,1).setVisible(false);
    this.hero = this.add.image(level.spawn.x, level.spawn.y, 'prism-cube').setDisplaySize(42,42);
    this.wake = this.add.image(0,0,'engine-wake').setDisplaySize(24,9).setVisible(false);
    this.ship = this.add.image(0,0,'prism-ship').setDisplaySize(52,37).setVisible(false);
    this.ball = this.add.image(0,0,'prism-ball').setDisplaySize(40,40).setVisible(false);
    this.resize();
    this.scale.on('resize', this.resize, this);
    this.drawPose(true);
    this.callbacks.ready();
  }

  applySkin(skin) {
    if (!this.hero) return undefined;
    const key = ['prism-skin',skin.primary.slice(1),skin.secondary.slice(1),skin.face].join('-');
    if (this.customKey !== key) {
      if (!this.textures.exists(key)) bake(this,key,64,64,g=>paintCube(g,skin));
      const previous = this.customKey;
      this.hero.setTexture(key).setDisplaySize(42,42);
      const primary=Number.parseInt(skin.primary.slice(1),16);
      this.ship.setTint(primary);
      this.ball.setTint(primary);
      this.customKey = key;
      if (previous) this.textures.remove(previous);
    }
    const image = this.textures.get(key).getSourceImage();
    return image?.toDataURL?.('image/png');
  }

  track(piece) {
    this.pieces.push(piece);
    return piece.setDepth(-1);
  }

  rebuildCourse() {
    for (const piece of this.pieces ?? []) piece.destroy();
    this.pieces = [];
    this.signs = [];
    this.signsVisible = undefined;
    this.beaconsVisible = undefined;
    this.signMode = undefined;
    this.boosters = [];
    const level = this.model.level;
    const theme = THEMES[level.theme] ?? THEMES.plains;
    const molten=level.theme==='molten';
    const skyward=level.theme==='skyward';
    const glacier=level.theme==='glacier';
    this.molten = molten?makeMoltenScenery(this,level):null;
    this.skyward = skyward?makeSkyScenery(this,level):null;
    this.crumbling=[];
    this.lifts=[];
    this.glacier=null;
    const nebula=level.theme==='nebula';
    this.nebula=null;
    this.orbiters=[];
    this.phaseBridges=[];
    const random = seeded(level.musicSeed);
    for (const tile of level.tiles) {
      const isFloor = tile.h > 40;
      let texture=isFloor?'glass-floor':'terrace';
      if(molten)texture=tile.delay?'basalt-crack':isFloor?'basalt':'basalt-shelf';
      if(skyward)texture=tile.motion?'sky-lift':isFloor?'sky-float':'sky-ledge';
      if(glacier)texture=tile.motion?'ice-lift':isFloor?'frozen-wall':'ice-ledge';
      if(nebula)texture=isFloor?'nebula-floor':'nebula-shelf';
      const sprite=this.track(this.add.tileSprite(tile.x,tile.y,tile.w,tile.h,texture).setOrigin(0).setTint(theme.terrain));
      if(tile.delay) this.crumbling.push({sprite,tile});
      if(tile.motion) this.lifts.push({sprite,tile});
      if(nebula&&tile.phase)this.phaseBridges.push({sprite,tile});
      if(nebula&&tile.motion?.spin){
        const wheel=this.track(this.add.image(tile.x+tile.w/2,tile.y+22,'nebula-wheel').setDisplaySize(40,40)).setDepth(-1.1);
        this.orbiters.push({sprite,tile,wheel});
      }
      if((skyward||nebula)&&tile.y<230)this.track(this.add.rectangle(tile.x,tile.y+tile.h-3,tile.w,3,0xb8e8f8).setOrigin(0));
      if (isFloor) {
        this.track(this.add.rectangle(tile.x, tile.y, tile.w, 4, theme.edge).setOrigin(0));
        this.track(this.add.rectangle(tile.x, tile.y + 4, tile.w, 2, molten?0xc46751:0x4aafa9, .75).setOrigin(0));
        for (let x = tile.x + 23; x < tile.x + tile.w - 18; x += 73 + random() * 44) {
          if (level.objects.some(o => x > o.x - 25 && x < o.x + (o.w || 0) + 25)) continue;
          this.track(this.add.image(x,tile.y+2,molten?'obsidian-tuft':skyward?'sky-flags':glacier?'ice-fronds':nebula?'nebula-beacon':'sprig')
            .setOrigin(.5,1).setScale(.53+random()*.26).setAlpha(.77));
        }
      }
    }
    for (const item of level.objects) {
      if (item.type === 'spikes') {
        const w = item.w / item.count;
        for (let i = 0; i < item.count; i += 1) {
          this.track(this.add.image(item.x + (i + .5) * w, item.y + item.h, molten?'ember-spike':'spike').setOrigin(.5, 1).setDisplaySize(w + 2, item.h));
        }
      } else if (item.type === 'pad') {
        const sprite = this.track(this.add.image(item.x + item.w / 2, item.y+item.h, 'pad-' + item.color).setOrigin(.5,1).setDisplaySize(49,18));
        this.boosters.push({ sprite, item });
      } else if (item.type === 'orb') {
        const sprite = this.track(this.add.image(item.x, item.y, 'orb-' + item.color).setScale(.78));
        this.boosters.push({ sprite, item });
      }
    }
    if(glacier)this.glacier=makeIceScenery(this,level);
    if(nebula)this.nebula=makeNebulaScenery(this,level);
    this.beacons = level.checkpoints.map(beacon => this.track(this.add.image(beacon.x,beacon.y + 15,'checkpoint').setOrigin(.5,1).setAlpha(.58).setVisible(false)));
    this.portal = this.track(this.add.image(level.goal.x + level.goal.w / 2, level.goal.y + level.goal.h,level.id==='20-prism-finale'?'nebula-finish':'portal').setOrigin(.5,1).setScale(.84));
    this.coinSprites = level.coins.map(coin => this.track(this.add.image(coin.x,coin.y,'coin-prism').setScale(.72)));
    for (const sign of level.signs) this.sign(sign);
    if (this.hero) this.drawPose(true);
  }

  sign(sign) {
    const font = 'Trebuchet MS, Arial, sans-serif';
    // Render sign text above 1x so it stays sharp when the camera zooms the 540 px view up to the screen.
    const resolution = 3;
    const card = this.add.graphics().setVisible(false);
    const heading = this.add.text(sign.x, 0, sign.label, { fontFamily: font, fontStyle: 'bold', fontSize: '15px', color: '#f0fff6', align: 'center', resolution })
      .setOrigin(.5, 0).setVisible(false);
    const text = this.add.text(sign.x, 0, '', { fontFamily: font, fontSize: '12px', color: '#dcdcf1', align: 'center', lineSpacing: 2, resolution })
      .setOrigin(.5, 0).setVisible(false);
    const entry = { sign, card, heading, text };
    this.layoutSign(entry, this.model.touch ? sign.touch : sign.desktop);
    for (const piece of [card, heading, text]) this.track(piece);
    this.signs.push(entry);
  }

  // Size the sign bubble from its measured text, so any label or hint (desktop or touch) stays inside it.
  layoutSign(entry, body) {
    const { sign, card, heading, text } = entry;
    const anchorY = 341;
    const padX = 18;
    const padY = 9;
    const gap = 4;
    const radius = 12;
    // Long hints wrap at the heading width or a readable line length, whichever is wider.
    const wrap = Math.max(heading.width, 300);
    text.setWordWrapWidth(wrap, true).setText(body);
    const contentW = Math.max(heading.width, text.width);
    const contentH = heading.height + gap + text.height;
    const w = Math.ceil(contentW + padX * 2);
    const h = Math.ceil(contentH + padY * 2);
    const left = sign.x - w / 2;
    const top = anchorY - h / 2;
    heading.setPosition(sign.x, top + padY);
    text.setPosition(sign.x, top + padY + heading.height + gap);
    card.clear();
    card.fillStyle(0x17213f, .88).fillRoundedRect(left, top, w, h, radius);
    card.lineStyle(1, 0x8bacc4, .58).strokeRoundedRect(left, top, w, h, radius);
    entry.bounds = { left, top, w, h };
  }

  resize() {
    const w = this.scale.width;
    const h = this.scale.height;
    const zoom = h / VIEW_HEIGHT;
    const playable = Math.min(w, Math.round(MAX_WORLD_WIDTH * zoom));
    const cam = this.cameras.main;
    cam.setViewport(Math.round((w - playable) / 2), 0, playable, h).setZoom(zoom);
    this.worldWidth = playable / zoom;
    this.drawPose(true);
  }

  effect(type, run) {
    const low = this.model.quality === 'low';
    if (type === 'crumble') this.chips.explode(low?3:8,run.x,run.y+15);
    else if (type === 'death') {
      this.chips.explode(low ? 14 : 31, run.x, run.y);
      if (!this.model.reduceMotion) this.cameras.main.shake(160, .0045);
    } else if (type === 'coin') this.chips.explode(low ? 6 : 14, run.x, run.y);
    else if (type === 'jump' || type === 'land') this.chips.explode(low ? 2 : 5, run.x, run.y + 16 * run.gravityDir);
    else if (type === 'finish') this.chips.explode(low ? 13 : 32, run.x, run.y);
    else if (['pad','orb','checkpoint','portal','flip'].includes(type)) {
      this.chips.explode(low ? 7 : 17, run.x, run.y + (type === 'pad' ? 13 : 0));
      if (!this.model.reduceMotion) {
        const ring = this.impactRing;
        this.tweens.killTweensOf(ring);
        ring.setPosition(run.x,run.y).setScale(.36).setAlpha(.65).setVisible(true);
        this.tweens.add({targets:ring,scale:1.13,alpha:0,duration:260,onComplete:()=>ring.setVisible(false)});
      }
    }
  }

  drawPose(snap = false, delta = 17) {
    if (!this.hero) return;
    const m = this.model;
    const { run, level } = m;
    const visible = this.worldWidth;
    const direction = run.vx / 276;
    const portrait = this.scale.height > this.scale.width;
    const onTitle = m.screen.startsWith('home');
    const lookAhead = Math.min(91, visible * .22);
    const follow = Phaser.Math.Clamp(run.x + Phaser.Math.Clamp(direction, -1, 1) * lookAhead, visible / 2, level.width - visible / 2);
    const target = onTitle
      ? Phaser.Math.Clamp(portrait ? 700 : 540, visible / 2, level.width - visible / 2)
      : follow;
    this.centerX = snap || m.reduceMotion ? target : Phaser.Math.Linear(this.centerX, target, 1 - Math.exp(-delta / 106));
    this.cameras.main.centerOn(this.centerX, 306);
    m.cameraX = this.centerX;
    m.cameraWidth = visible;
    const decorativeX = portrait ? 680 : 730;
    const idleY = 431 - (m.reduceMotion ? 0 : Math.sin(m.visualTime / 660) * 13);
    const displayRun = !onTitle;
    const moved = m.previous && !snap && !run.result;
    const x = moved ? Phaser.Math.Linear(m.previous.x, run.x, m.interpolation) : run.x;
    const y = moved ? Phaser.Math.Linear(m.previous.y, run.y, m.interpolation) : run.y;
    this.hero.setPosition(displayRun ? x : Math.max(decorativeX, this.centerX + visible * .24), displayRun ? y - 2 * run.gravityDir : idleY);
    const flying=displayRun&&run.mode==='ship'&&run.result!=='loss';
    const rolling=displayRun&&run.mode==='ball'&&run.result!=='loss';
    this.hero.setVisible(!displayRun||(run.result!=='loss'&&!flying&&!rolling));
    this.hero.setFlipY(displayRun&&run.gravityDir<0);
    this.ship.setVisible(flying);
    this.ball.setVisible(rolling);
    if(rolling) this.ball.setPosition(x,y).setRotation((run.gravityDir<0?Math.PI:0)+(m.reduceMotion?0:x/24%TAU));
    this.wake.setVisible(flying&&run.jumpHeld);
    if(flying){
      const angle=m.reduceMotion?0:Phaser.Math.Clamp(run.vy/770,-.32,.32);
      this.ship.setPosition(x,y-2).setFlipX(run.facing<0).setRotation(angle*run.facing);
      this.wake.setPosition(x-run.facing*28,y+5).setFlipX(run.facing<0).setRotation(angle*run.facing);
    }
    const tilt = displayRun ? (run.grounded || m.reduceMotion ? 0 : run.vx * .0005) : -.13;
    this.hero.rotation = snap ? tilt : Phaser.Math.Linear(this.hero.rotation, tilt, 1 - Math.exp(-delta / 57));
    this.hero.setFlipX(displayRun && run.facing < 0);
    this.model.cameraZoom = this.cameras.main.zoom;
  }

  update(time, delta) {
    const m = this.model;
    this.callbacks.frame(delta, this.game.loop.rawDelta || delta);
    this.cameras.main.visible = m.screen !== 'map' && m.screen !== 'skins';
    if (!this.cameras.main.visible) return;
    if (m.attempt !== this.lastAttempt) {
      this.lastAttempt = m.attempt;
      this.drawPose(true);
    } else this.drawPose(false, delta);
    const trailInterval = m.quality === 'high' ? 5 : 10;
    const tick = m.run.tick;
    if (!m.reduceMotion && m.screen === 'playing' && !m.run.result && Math.abs(m.run.vx) > 52
        && tick !== this.trailTick && tick % trailInterval <= 1) {
      this.trailTick = tick;
      this.trails[m.skin?.trail]?.explode(1, this.hero.x - 15 * m.run.facing, this.hero.y + 5);
    }
    if (m.quality !== this.lastQuality) {
      this.lastQuality = m.quality;
      if (m.quality === 'high' && !this.glow) {
        this.hero.enableFilters();
        this.glow = this.hero.filters.internal.addGlow(0x73f9d3, 1.6, 0, 1);
      }
      this.glow?.setActive(m.quality === 'high');
    }
    const signsVisible = m.screen === 'playing' && (!m.touch || this.scale.width >= this.scale.height);
    if (this.signsVisible !== signsVisible) {
      this.signsVisible = signsVisible;
      for (const { card, heading, text } of this.signs) {
        card.setVisible(signsVisible);
        heading.setVisible(signsVisible);
        text.setVisible(signsVisible);
      }
    }
    if (this.signMode !== m.touch) {
      this.signMode = m.touch;
      for (const entry of this.signs) this.layoutSign(entry, m.touch ? entry.sign.touch : entry.sign.desktop);
    }
    const beat = m.run.tick / 120 * m.level.bpm / 60;
    const swell = m.reduceMotion ? 0 : (1 + Math.cos(beat * TAU)) / 2;
    if(this.molten){
      updateMoltenScenery(this.molten,m.level,m.run,this.worldWidth,this.centerX,m.reduceMotion,swell);
      updateCrumbleSprites(this.crumbling,m.run,swell);
    }
    if(this.skyward)updateSkyScenery(this.skyward,this.lifts,m.run,this.centerX,this.worldWidth,m.reduceMotion,swell);
    if(this.glacier)updateIceScenery(this.glacier,this.lifts,m.run,this.centerX,this.worldWidth,m.reduceMotion,swell);
    if(this.nebula)updateNebulaScenery(this.nebula,this.orbiters,this.phaseBridges,m.run,m.reduceMotion,swell);
    this.portal.setAlpha(.88 + swell * .12);
    for (const { sprite, item } of this.boosters) {
      const used = item.type === 'orb' && m.run.usedOrbs.includes(item.id);
      sprite.setAlpha(used ? .28 : .83 + .17 * swell);
      if (item.type === 'orb') sprite.setScale(.73 + swell * .07);
    }
    if (this.beaconsVisible !== m.practice) {
      this.beaconsVisible = m.practice;
      for (const beacon of this.beacons) beacon.setVisible(m.practice);
    }
    const checkpoint = m.checkpoints.at(-1);
    this.checkpointSprite.setVisible(Boolean(checkpoint && m.practice));
    if (checkpoint) this.checkpointSprite.setPosition(checkpoint.x,checkpoint.y + 15);
    for (let i = 0; i < this.coinSprites.length; i += 1) {
      const item = this.coinSprites[i];
      const coin = m.level.coins[i];
      item.setVisible(!m.run.coins.includes(coin.id));
      if (m.reduceMotion) item.setPosition(coin.x, coin.y).setScale(.72);
      else {
        item.setPosition(coin.x, coin.y + Math.sin(time / 384 + i) * 4);
        item.setScale(.72 * (.72 + .28 * Math.cos(time / 480 + i)), .72);
      }
    }
  }
}

export function createPresentation(model, callbacks) {
  const backdrop = new Backdrop(model);
  const course = new Course(model, callbacks);
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    transparent: true,
    parent: 'surface',
    banner: false,
    autoFocus: false,
    render: { antialias: true, antialiasGL: false, powerPreference: 'low-power' },
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    fps: { target: 60 },
    scene: [backdrop, course],
  });
  return { game, course };
}
