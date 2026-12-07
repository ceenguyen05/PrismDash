// Prism Dash entry point: screens, input, audio, saves and the fixed-step game loop.
// logic.js stays at the web root because OpenGame's simulator loads it as a standalone module.
import { STEP, FEEL, TUNING_LIMITS, newRun, stepWorld, progressFor, auditLevel, SIMULATION_LEVEL, checkpointFrom, respawnRun } from '../logic.js';
import { COURSES, readSave, writeSave, isOpen, suggestCourse, recordAt, recordResult, formatTime, checkProgression } from './game/progression.js';
import { createAtlas } from './ui/atlas.js';
import { checkSkins, createSkinEditor, normalizeSkin, prismCount } from './ui/skins.js';
import { createSoundtrack } from './audio/soundtrack.js';
import { playEffect } from './audio/sfx.js';

const $ = id => document.getElementById(id);
const coarse = matchMedia('(pointer: coarse)');
const portrait = matchMedia('(orientation: portrait)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const touchDefault = coarse.matches || navigator.maxTouchPoints > 0;
let save = readSave();

const old = save.settings ?? {};
const settings = {
  quality: ['auto', 'high', 'low'].includes(old.quality) ? old.quality : 'auto',
  motion: typeof old.motion === 'boolean' ? old.motion : motion.matches,
  hand: Boolean(old.hand),
  muted: Boolean(old.muted),
  sfx: Number.isFinite(old.sfx) ? Math.max(0, Math.min(1, old.sfx)) : (old.sound === false ? 0 : .82),
  courseMusic: Number.isFinite(old.courseMusic) ? Math.max(0, Math.min(1, old.courseMusic)) : .58,
  music: Number.isFinite(old.music) ? Math.max(0, Math.min(1, old.music)) : .48,
  opacity: Number.isFinite(old.opacity) ? Math.max(.35, Math.min(1, old.opacity)) : .85,
  buttonSize: Number.isFinite(old.buttonSize) ? Math.max(48, Math.min(72, old.buttonSize)) : 58,
};

const model = {
  level: null, levels: [], practice: false, checkpoints: [], skin: normalizeSkin(save.skin, prismCount(save)), run: newRun(SIMULATION_LEVEL), previous: null, interpolation: 0,
  screen: 'home', quality: touchDefault ? 'low' : 'high', reduceMotion: settings.motion,
  touch: touchDefault, cameraX: 0, cameraWidth: 0, cameraZoom: 1, visualTime: 0,
  attempt: 1, bestPercent: 0, fps: 60, ready: false,
};

let presentation;
let accumulator = 0;
let respawnDelay = 0;
let frames = 0;
let elapsedFrames = 0;
let audio;
let soundBus;
let soundtrack;
let skinFrame = 0;
let musicUnlocked = false;
let cachedCourseChecks;
const autoSeen = new Set();
const titleTheme = $('title-theme');
let lastUI = '';
let lastDirection = 0;
let markedJump = false;
const tuning = { ...FEEL };
const active = new Map();
const ui = {
  game: $('game'), start: $('start'), touch: $('touch'), hud: $('hud'),
  home: $('home'), rotate: $('rotate'), pause: $('pause-menu'),
  settings: $('settings'), credits: $('credits'), atlas: $('atlas'), skins: $('skin-editor'), finish: $('finish'), fill: $('progress-fill'),
  percent: $('percent'), coin: $('coins'), attempt: $('attempt'),
};


const atlas = createAtlas({ currentSave: () => save, onPlay: startCourse });
const skinEditor = createSkinEditor({ current: () => model.skin, record: () => save, onChange: chooseSkin });

function refreshSkinPreview() {
  skinEditor.preview(presentation?.course.applySkin(model.skin));
}

function chooseSkin(picked) {
  model.skin = normalizeSkin(picked, prismCount(save));
  if (skinFrame) return;
  skinFrame = requestAnimationFrame(() => {
    skinFrame = 0;
    refreshSkinPreview();
    persistSkin();
  });
}

function persistSkin() {
  save = { ...loadLatestSave(), skin: model.skin };
  writeSave(save);
}

function showSkins() {
  clearInputs();
  save = loadLatestSave();
  model.skin = normalizeSkin(save.skin, prismCount(save));
  skinEditor.refresh();
  refreshSkinPreview();
  model.screen = 'skins';
  syncUI();
  $('skins-back').focus({ preventScroll: true });
}

function loadLatestSave() {
  const latest = readSave();
  return { ...save, ...latest, records: { ...save.records, ...latest.records } };
}

function persist() {
  save = { ...loadLatestSave(), settings };
  writeSave(save);
}

function titleShouldPlay() {
  return musicUnlocked && !settings.muted && settings.music > 0 && !document.hidden
    && ['home','home-settings','home-credits','map','skins'].includes(model.screen);
}

function needsRotation() {
  return portrait.matches && model.touch;
}

function syncMusic() {
  titleTheme.volume = settings.music;
  if (titleShouldPlay()) {
    if (titleTheme.paused) titleTheme.play().catch(() => {});
  } else titleTheme.pause();
  if (soundtrack && model.level && model.screen === 'playing' && !needsRotation() && !document.hidden
      && !settings.muted && settings.courseMusic > 0) soundtrack.play(model.level);
  else soundtrack?.pause();
}

function openAudio() {
  if (!musicUnlocked) {
    musicUnlocked = true;
    updateMusicButton();
  }
  syncMusic();
  if (settings.muted || (!settings.sfx && !settings.courseMusic)) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    if (!audio) {
      audio = new Audio();
      soundBus = audio.createGain();
      soundBus.gain.value = .34 * settings.sfx;
      soundBus.connect(audio.destination);
      soundtrack = createSoundtrack(audio);
      soundtrack.setVolume(settings.courseMusic);
    }
    if (audio.state !== 'running' && audio.state !== 'closed') audio.resume().then(syncMusic).catch(() => {});
    syncMusic();
  } catch {}
}

function playSound(name) {
  if (!audio || audio.state !== 'running' || settings.muted || !settings.sfx || document.hidden) return;
  playEffect(audio, soundBus, name);
}

function mode() {
  // Prism Dash is landscape-only on touch devices: portrait shows the rotate prompt on every screen.
  if (needsRotation()) return 'rotate';
  if (!model.ready && model.screen === 'home') return 'loading';
  if (model.screen.endsWith('-settings')) return 'settings';
  if (model.screen === 'home-credits') return 'credits';
  if (model.screen === 'playing' && model.run.result === 'loss') return 'loss';
  return model.screen === 'home' ? 'ready' : model.screen;
}

function syncUI() {
  const phase = mode();
  const signature = [phase, model.screen, model.touch, model.attempt, model.practice, model.level?.id].join('/');
  if (lastUI === signature) return;
  lastUI = signature;
  ui.game.dataset.phase = phase;
  ui.game.dataset.input = model.touch ? 'touch' : 'desktop';
  const rotating = phase === 'rotate';
  ui.home.hidden = rotating || model.screen !== 'home';
  ui.atlas.hidden = rotating || model.screen !== 'map';
  ui.skins.hidden = rotating || model.screen !== 'skins';
  ui.rotate.hidden = phase !== 'rotate';
  ui.pause.hidden = phase !== 'paused';
  ui.settings.hidden = phase !== 'settings';
  ui.credits.hidden = phase !== 'credits';
  ui.finish.hidden = phase !== 'win';
  ui.hud.hidden = model.screen !== 'playing' || phase === 'rotate';
  ui.touch.hidden = phase !== 'playing' || !model.touch;
  $('course-name').textContent = model.level?.name ?? 'Prism Trail';
  const world = model.level?.world ?? 'Prism Plains';
  $('home-world').textContent = world;
  $('surface').setAttribute('aria-label', world + ' playfield');
  $('practice-controls').hidden = !model.practice;
  ui.attempt.textContent = (model.practice ? 'Practice · ' : '') + 'Attempt ' + model.attempt;
  syncMusic();
}

function updateHUD() {
  const form=model.run.mode;
  const verb=form==='ship'?'Thrust':form==='ball'?'Flip':'Jump';
  if($('touch-jump').getAttribute('aria-label')!==verb)$('touch-jump').setAttribute('aria-label',verb);
  const progress = model.run.result === 'win' ? 100 : Math.floor(progressFor(model.run.x, model.level));
  const value = progress + '%';
  if (ui.percent.textContent !== value) {
    ui.fill.style.transform = 'scaleX(' + progress / 100 + ')';
    ui.percent.textContent = value;
    $('progress').setAttribute('aria-valuenow', progress);
  }
  const coins = model.run.coins.length + '/' + model.level.coins.length;
  if (ui.coin.textContent !== coins) ui.coin.textContent = coins;
}

function down(source, control) {
  if (active.has(source)) return;
  if (control === 'jump' && !Array.from(active.values()).includes('jump')) markedJump = true;
  active.set(source, control);
  if (control === 'left' || control === 'right') lastDirection = control === 'left' ? -1 : 1;
  reflectTouches();
}

function up(source) {
  if (active.delete(source)) reflectTouches();
}

function reflectTouches() {
  const values = [...active.values()];
  for (const button of ui.touch.querySelectorAll('[data-touch]')) button.setAttribute('aria-pressed', values.includes(button.dataset.touch));
}

function clearInputs() {
  active.clear();
  markedJump = false;
  lastDirection = 0;
  accumulator = 0;
  reflectTouches();
}

function readInput() {
  const values = [...active.values()];
  const left = values.includes('left');
  const right = values.includes('right');
  const jump = markedJump || values.includes('jump');
  markedJump = false;
  return { direction: left && right ? lastDirection : Number(right) - Number(left), jump };
}

function setTouch(isTouch) {
  if (model.touch === isTouch) return;
  model.touch = isTouch;
  syncUI();
}

function updateMusicButton() {
  const button = $('music-toggle');
  const on = musicUnlocked && settings.music > 0 && !settings.muted;
  button.disabled = settings.muted;
  button.textContent = settings.muted ? 'Audio muted' : on ? 'Music on' : settings.music && !musicUnlocked ? 'Play music' : 'Music off';
  button.setAttribute('aria-pressed', String(on));
}

let autoQuality = model.quality;
function updateSettings() {
  model.reduceMotion = settings.motion;
  model.quality = settings.quality === 'auto' ? autoQuality : settings.quality;
  ui.game.style.setProperty('--touch-opacity', settings.opacity);
  ui.game.style.setProperty('--touch-size', settings.buttonSize + 'px');
  ui.touch.dataset.hand = settings.hand ? 'left' : 'right';
  $('quality').value = settings.quality;
  $('motion').checked = settings.motion;
  $('mute-all').checked = settings.muted;
  $('sfx-level').value = settings.sfx;
  $('course-music').value = settings.courseMusic;
  soundtrack?.setVolume(settings.muted ? 0 : settings.courseMusic);
  $('music').value = settings.music;
  updateMusicButton();
  ui.game.dataset.motion = settings.motion ? 'reduced' : 'full';
  syncMusic();
  $('hand').checked = settings.hand;
  $('opacity').value = settings.opacity;
  $('button-size').value = settings.buttonSize;
  if (soundBus && audio) soundBus.gain.setTargetAtTime(settings.muted ? 0 : .34 * settings.sfx, audio.currentTime, .02);
  frames = 0;
  elapsedFrames = 0;
}
updateSettings();


function storeRun() {
  if (model.practice || !model.level || (!model.run.peak && model.run.result !== 'win')) return;
  save = recordResult(loadLatestSave(), model.level, model.run);
  writeSave(save);
}

function clearCheckpoints() {
  model.checkpoints = [];
  autoSeen.clear();
}

function startRun(resetCount, checkpoint = null) {
  if (!model.ready) return;
  if (!checkpoint) storeRun();
  const previous = model.run;
  clearInputs();
  model.attempt = resetCount ? 1 : model.attempt + 1;
  model.bestPercent = resetCount ? 0 : model.bestPercent;
  if (resetCount || !checkpoint) clearCheckpoints();
  model.run = respawnRun(model.level, checkpoint, previous);
  model.previous = null;
  model.interpolation = 0;
  model.screen = 'playing';
  respawnDelay = 0;
  if ((resetCount || !model.practice) && soundtrack && !needsRotation() && !settings.muted && settings.courseMusic > 0) {
    soundtrack.play(model.level, true);
  }
  updateHUD();
  syncUI();
  focusPlayfield();
}

function focusPlayfield() {
  $(needsRotation() ? 'rotate-title' : 'surface').focus({ preventScroll: true });
}

function startCourse(id, practice) {
  const level = model.levels.find(course => course.id === id);
  if (!level || !isOpen(save, id)) return;
  openAudio();
  const changed = model.level?.id !== id;
  if (model.screen === 'playing' || model.screen === 'paused') storeRun();
  model.level = level;
  model.practice = Boolean(practice);
  model.run = newRun(level);
  if (changed) presentation?.course.rebuildCourse();
  startRun(true);
}

function goHome() {
  clearInputs();
  model.screen = 'home';
  syncUI();
  if (model.ready) ui.start.focus({ preventScroll: true });
}

function goMap() {
  if (!model.ready) return;
  if (['playing','paused','pause-settings'].includes(model.screen)) storeRun();
  clearInputs();
  save = loadLatestSave();
  const selected = model.screen === 'win' ? suggestCourse(save) : model.screen === 'home' ? null : model.level.id;
  model.screen = 'map';
  syncUI();
  atlas.show(selected);
  $('map-play').focus({ preventScroll: true });
}

function addCheckpoint(beacon) {
  if (!model.practice || mode() !== 'playing') return;
  const last = model.checkpoints.at(-1);
  if (!beacon && last && Math.abs(last.x - model.run.x) < 28) return;
  const id = beacon?.id ?? 'manual-' + model.run.tick;
  const checkpoint = checkpointFrom(model.run, id);
  if (!checkpoint) return;
  if (beacon) autoSeen.add(id);
  model.checkpoints = [...model.checkpoints.slice(-7), checkpoint];
  playSound('checkpoint');
  presentation.course.effect('checkpoint', model.run);
}

function removeCheckpoint() {
  if (model.practice && mode() === 'playing') model.checkpoints = model.checkpoints.slice(0, -1);
}

function pause() {
  if (model.screen !== 'playing') return;
  clearInputs();
  model.screen = 'paused';
  syncUI();
  $('resume').focus({ preventScroll: true });
}

function resume() {
  if (model.screen !== 'paused') return;
  clearInputs();
  model.screen = 'playing';
  openAudio();
  syncUI();
  focusPlayfield();
}


function finish() {
  clearInputs();
  const firstWin = !recordAt(loadLatestSave(), model.level.id).cleared;
  storeRun();
  model.screen = 'win';
  const current = COURSES.findIndex(course => course.id === model.level.id);
  const next = COURSES[current + 1];
  const worldClear = !model.practice && firstWin && (current + 1) % 4 === 0;
  const finale = current === COURSES.length - 1;
  $('finish-title').textContent = model.practice ? 'Practice complete' : finale ? 'Prism Dash complete' : 'Course cleared';
  const celebration = $('world-celebration');
  celebration.textContent = finale ? 'All five worlds cleared' : model.level.world + ' complete';
  celebration.hidden = !worldClear;
  document.querySelector('.finish-card').dataset.worldClear = String(worldClear && !settings.motion);
  $('finish-time').textContent = formatTime(model.run.tick);
  $('finish-coins').textContent = model.run.coins.length + '/' + model.level.coins.length;
  $('finish-attempts').textContent = String(model.attempt);
  const nextButton = $('next-course');
  nextButton.hidden = !next || !isOpen(save, next.id);
  nextButton.dataset.course = next?.id ?? '';
  syncUI();
  (nextButton.hidden ? $('replay') : nextButton).focus({ preventScroll: true });
}

function settingsMenu(from) {
  clearInputs();
  model.screen = from + '-settings';
  syncUI();
  $('quality').focus({ preventScroll: true });
}

function closeSettings() {
  const fromHome = model.screen === 'home-settings';
  model.screen = fromHome ? 'home' : 'paused';
  syncUI();
  $(fromHome ? 'home-settings' : 'pause-settings').focus({ preventScroll: true });
}

function showCredits() {
  clearInputs();
  model.screen = 'home-credits';
  syncUI();
  $('credits-back').focus({ preventScroll: true });
}

function closeCredits() {
  model.screen = 'home';
  syncUI();
  $('home-credits').focus({ preventScroll: true });
}

$('start').addEventListener('click', () => { openAudio(); goMap(); });
$('map-back').addEventListener('click', goHome);
$('home-skins').addEventListener('click', showSkins);
$('skins-back').addEventListener('click', goHome);
$('next-course').addEventListener('click', event => startCourse(event.currentTarget.dataset.course, model.practice));
$('pause').addEventListener('click', pause);
$('resume').addEventListener('click', resume);
$('restart').addEventListener('click', () => startRun(false));
$('replay').addEventListener('click', () => startRun(true));
for (const id of ['pause-home','finish-home']) $(id).addEventListener('click', goMap);
$('touch-checkpoint').addEventListener('click', () => addCheckpoint());
$('touch-remove').addEventListener('click', removeCheckpoint);
$('music-toggle').addEventListener('click', () => {
  if (settings.music > 0 && musicUnlocked) settings.music = 0;
  else settings.music = settings.music || .48;
  updateSettings();
  openAudio();
  persist();
});
$('home-settings').addEventListener('click', () => settingsMenu('home'));
$('pause-settings').addEventListener('click', () => settingsMenu('pause'));
$('settings-back').addEventListener('click', closeSettings);
$('home-credits').addEventListener('click', showCredits);
$('credits-back').addEventListener('click', closeCredits);

const settingInputs = [
  ['quality','quality','value'],['motion','motion','checked'],['mute-all','muted','checked'],['sfx-level','sfx','valueAsNumber'],['course-music','courseMusic','valueAsNumber'],['hand','hand','checked'],
  ['music','music','valueAsNumber'],['opacity','opacity','valueAsNumber'],['button-size','buttonSize','valueAsNumber'],
];
for (const [id, key, attribute] of settingInputs) $(id).addEventListener('change', event => {
  settings[key] = event.currentTarget[attribute];
  updateSettings();
  persist();
  if (!settings.muted) openAudio();
});
if (document.fullscreenEnabled && typeof document.documentElement.requestFullscreen === 'function' && !/iPhone|iPod/.test(navigator.userAgent)) {
  $('fullscreen').hidden = false;
  $('fullscreen').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen();
        await screen.orientation?.lock?.('landscape').catch(() => {});
      }
    } catch {}
  });
  document.addEventListener('fullscreenchange', () => {
    $('fullscreen').textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
  });
}

const keys = new Map([
  ['KeyA','left'],['ArrowLeft','left'],['KeyD','right'],['ArrowRight','right'],
  ['Space','jump'],['KeyW','jump'],['ArrowUp','jump'],
]);

window.addEventListener('keydown', event => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const focused = event.target instanceof HTMLElement ? event.target.tagName : '';
  if (event.code === 'Escape' && !event.repeat) {
    if (model.screen.endsWith('-settings')) closeSettings();
    else if (model.screen === 'home-credits') closeCredits();
    else if (model.screen === 'paused') resume();
    else if (model.screen === 'map' || model.screen === 'skins') goHome();
    else if (model.screen === 'win') goMap();
    else pause();
    return;
  }
  if (model.screen !== 'playing' || focused === 'SELECT' || focused === 'INPUT') return;
  if (event.code === 'Space' && focused === 'BUTTON') return;
  const control = keys.get(event.code);
  if (control) {
    event.preventDefault();
    setTouch(false);
    if (!event.repeat) openAudio();
    down('key:' + event.code, control);
  } else if (event.code === 'KeyR' && !event.repeat) startRun(false);
  else if (event.code === 'KeyZ' && !event.repeat) addCheckpoint();
  else if (event.code === 'KeyX' && !event.repeat) removeCheckpoint();
});
window.addEventListener('keyup', event => up('key:' + event.code));
for (const button of ui.touch.querySelectorAll('[data-touch]')) {
  button.addEventListener('pointerdown', event => {
    if (mode() !== 'playing' || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    setTouch(true);
    openAudio();
    button.setPointerCapture(event.pointerId);
    down('pointer:' + event.pointerId, button.dataset.touch);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    button.addEventListener(type, event => up('pointer:' + event.pointerId));
  }
}
$('surface').addEventListener('pointerdown', event => {
  if (mode() !== 'playing' || event.pointerType !== 'mouse' || event.button !== 0) return;
  setTouch(false);
  openAudio();
  $('surface').setPointerCapture(event.pointerId);
  down('pointer:' + event.pointerId, 'jump');
});
for (const type of ['pointerup','pointercancel','lostpointercapture']) {
  $('surface').addEventListener(type, event => up('pointer:' + event.pointerId));
}
window.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') setTouch(true);
  if (event.target !== $('music-toggle') && !musicUnlocked && model.ready) openAudio();
}, { passive: true });
portrait.addEventListener('change', () => {
  clearInputs();
  syncUI();
  if (model.screen === 'playing') focusPlayfield();
});
function suspend() {
  if (skinFrame) persistSkin();
  if (['playing', 'paused', 'pause-settings'].includes(model.screen)) storeRun();
  clearInputs();
  pause();
  titleTheme.pause();
  soundtrack?.pause();
  if (audio?.state === 'running') audio.suspend().catch(() => {});
}
window.addEventListener('blur', suspend);
window.addEventListener('pagehide', suspend);
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); else syncMusic(); });
window.addEventListener('focus', syncMusic);

function frame(delta, elapsed = delta) {
  if (!model.ready) return;
  if (!model.reduceMotion) model.visualTime += delta;
  if (model.screen !== 'playing' || needsRotation() || document.hidden) return;
  frames += 1;
  elapsedFrames += elapsed;
  if (elapsedFrames >= 3000) {
    model.fps = Math.round(1000 * frames / elapsedFrames);
    if (settings.quality === 'auto' && model.fps < 50) {
      autoQuality = 'low';
      model.quality = autoQuality;
    }
    frames = 0;
    elapsedFrames = 0;
  }
  if (model.run.result === 'loss') {
    respawnDelay -= elapsed;
    if (respawnDelay <= 0) startRun(false, model.practice ? model.checkpoints.at(-1) : null);
    return;
  }
  accumulator += Math.min(elapsed / 1000, .10);
  while (accumulator >= STEP) {
    accumulator -= STEP;
    model.previous = model.run;
    model.run = stepWorld(model.run, readInput(), model.level, tuning);
    for (const event of model.run.events) {
      playSound(event);
      presentation.course.effect(event, model.run);
    }
    if (model.practice && model.run.grounded && !model.run.result) {
      const beacon = model.level.checkpoints.find(item => !autoSeen.has(item.id) && Math.abs(model.run.x - item.x) < 25 && Math.abs(model.run.y - item.y) < 20);
      if (beacon) addCheckpoint(beacon);
    }
    if (model.run.result) {
      model.bestPercent = Math.max(model.bestPercent, model.run.peak);
      if (model.run.result === 'loss') {
        respawnDelay = 210;
        clearInputs();
        syncUI();
      } else finish();
      break;
    }
  }
  model.interpolation = accumulator / STEP;
  model.bestPercent = Math.max(model.bestPercent, model.run.peak);
  soundtrack?.progress(progressFor(model.run.x, model.level));
  updateHUD();
}

function snapshot() {
  const run = model.run;
  return {
    selfId: 'player-1',
    players: { 'player-1': { connected: true, x: run.x, y: run.y, z: 0, vx: run.vx, vy: run.vy, grounded: run.grounded } },
    phase: mode(), result: run.result, tick: run.tick, attempt: model.attempt, level: model.level?.id,
    practice: model.practice, checkpointCount: model.checkpoints.length, musicPlaying: !titleTheme.paused, titleMusicSeconds: Number.isFinite(titleTheme.duration) ? titleTheme.duration : null,
    courseMusicPlaying: Boolean(soundtrack?.playing), form: run.mode, gravity: run.gravityDir, skin: { ...model.skin },
    progress: model.level ? Math.floor(progressFor(run.x, model.level)) : 0,
    bestPercent: Math.floor(model.bestPercent), coins: [...run.coins],
    viewport: { width: innerWidth, height: innerHeight, worldWidth: Math.round(model.cameraWidth), worldHeight: 540 },
    input: model.touch ? 'touch' : 'desktop', quality: model.quality,
  };
}

function assignTuning(id, value) {
  const limits = TUNING_LIMITS[id];
  if (limits && Number.isFinite(value)) tuning[id] = Math.max(limits[0], Math.min(limits[1], value));
}

window.__omGame = {
  getState: snapshot,
  getStats() {
    const renderer = presentation?.game.renderer;
    const canvas = presentation?.game.canvas;
    return { fps: model.fps, drawCalls: renderer?.drawCount ?? 0, triangles: 0,
      entities: model.level ? 2 + model.level.tiles.length + model.level.coins.length + model.level.objects.length : 0,
      tick: model.run.tick, renderer: renderer?.gl ? 'webgl' : 'loading',
      pixelRatio: canvas?.clientWidth ? canvas.width / canvas.clientWidth : 1 };
  },
  sendAction(action) {
    if (!action || typeof action !== 'object') return false;
    if (action.type === 'start') {
      if (model.screen === 'map') startCourse(suggestCourse(save), false);
      else if (model.screen === 'home') goMap();
    }
    else if (action.type === 'pause') pause();
    else if (action.type === 'resume') resume();
    else if (action.type === 'restart') startRun(false);
    else if (action.type === 'home') goHome();
    else if (action.type === 'map') goMap();
    else if (action.type === 'input' && ['left','right','jump'].includes(action.control)) {
      if (action.pressed === true) down('script:' + action.control, action.control);
      else if (action.pressed === false) up('script:' + action.control);
      else return false;
    } else return false;
    return true;
  },
  runSelfTests() {
    if (!model.level) return { loaded: { pass: false } };
    if (!cachedCourseChecks) {
      cachedCourseChecks = Object.assign({}, ...model.levels.map((level, index) => {
        const audited = auditLevel(level, index === 0);
        return Object.fromEntries(Object.entries(audited).map(([name, value]) => [level.id + '.' + name, value]));
      }), checkProgression(model.levels), checkSkins());
    }
    const tests = { ...cachedCourseChecks };
    const canvas = presentation?.game.canvas;
    Object.assign(tests, {
      webgl: { pass: Boolean(presentation?.game.renderer?.gl) },
      layout: { pass: document.documentElement.scrollWidth <= innerWidth + 1 && model.cameraWidth <= 1121 },
      pixelBudget: { pass: Boolean(canvas?.clientWidth) && canvas.width / canvas.clientWidth <= 2.01 },
      touchTargets: { pass: ui.touch.hidden || [...ui.touch.querySelectorAll('button')].filter(button => !button.closest('[hidden]')).every(button => {
        const rect = button.getBoundingClientRect();
        return rect.width >= 48 && rect.height >= 48 && rect.left >= 0 && rect.right <= innerWidth;
      }) },
    });
    return tests;
  },
  tuning: { get: () => ({ ...tuning }), set: assignTuning },
};

function showBootError(message) {
  $('boot-error').textContent = message;
  $('boot-error').hidden = false;
  ui.start.textContent = 'Course unavailable';
}

async function boot() {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!window.Phaser || !gl) {
    showBootError('Prism Dash needs WebGL to run.');
    return;
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  try {
    model.levels = await Promise.all(COURSES.map(async course => {
      const url = './levels/' + course.id + '.json';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Level ' + response.status);
      return response.json();
    }));
    model.level = model.levels[0];
    model.run = newRun(model.level);
    const { createPresentation } = await import('./render/presentation.js');
    presentation = createPresentation(model, {
      frame,
      ready() {
        model.ready = true;
        ui.start.disabled = false;
        $('home-skins').disabled = false;
        ui.start.textContent = 'Play';
        refreshSkinPreview();
        updateHUD();
        syncUI();
      },
    });
  } catch {
    showBootError('The Prism Trail course could not load. Reload to try again.');
  }
  fetch('./tuning.json').then(response => response.ok ? response.json() : null).then(data => {
    for (const entry of data?.values ?? []) assignTuning(entry.id, entry.value);
  }).catch(() => {});
}
syncUI();
void boot();
