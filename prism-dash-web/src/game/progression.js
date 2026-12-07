export const SAVE_KEY = 'prismdash.save.v1';

export const WORLDS = [
  { id: 'plains', name: 'Prism Plains', note: 'Meadows, launch pads and jump orbs', courses: [
    { id: '01-prism-trail', name: 'Prism Trail', note: 'Find your footing on the meadow trail.' },
    { id: '02-bloom-circuit', name: 'Bloom Circuit', note: 'Launch pads carry you across the streams.' },
    { id: '03-shard-gardens', name: 'Shard Gardens', note: 'Jump again at an orb to cross the wider gaps.' },
    { id: '04-prism-crest', name: 'Prism Crest', note: 'Link pads and orbs on the climb to the crest.' },
  ] },
  { id: 'molten', name: 'Molten Core', note: 'Basalt shelves and ember-lit caverns', courses: [
    { id: '05-cinder-walk', name: 'Cinder Walk', note: 'Leap the lava shelves and watch for warning vents.' }, { id: '06-basalt-basin', name: 'Basalt Basin', note: 'Keep moving as basalt platforms crack underfoot.' },
    { id: '07-magma-flight', name: 'Magma Flight', note: 'Hold Jump to rise in Ship form, then release to descend.' }, { id: '08-heart-of-fire', name: 'Heart of Fire', note: 'Link crumbling shelves, geysers, and flights through the caldera.' },
  ] },
  { id: 'skyward', name: 'Skyward Isles', note: 'Cloud banks and drifting stone', courses: [
    { id: '09-cloudline', name: 'Cloudline', note: 'Ride tailwinds and cross the first floating bridges.' }, { id: '10-kite-strand', name: 'Kite Strand', note: 'Watch the moving platforms and stay clear of hanging saws.' },
    { id: '11-upside-isle', name: 'Upside Isle', note: 'Flip gravity in Ball form and ride along the underside of the island.' }, { id: '12-highwind', name: 'Highwind', note: 'Mix wind currents, moving bridges and gravity gates.' },
  ] },
  { id: 'glacier', name: 'Glacier Drift', note: 'Snowfall, mirror ice and frozen ridges', courses: [
    { id: '13-frostglass', name: 'Frostglass', note: 'Glide across the ice and allow more room to stop.' }, { id: '14-whiteout', name: 'Whiteout', note: 'Watch the trembling icicles and run after they shatter.' },
    { id: '15-echo-shelf', name: 'Echo Shelf', note: 'Cross mirror lanes where left and right are reversed.' }, { id: '16-crystal-chasm', name: 'Crystal Chasm', note: 'Link frozen platforms, slick banks, and mirror lanes.' },
  ] },
  { id: 'nebula', name: 'Neon Nebula', note: 'Starfields and a low-gravity horizon', courses: [
    { id: '17-night-orbit', name: 'Night Orbit', note: 'Float through low gravity and watch platforms phase out.' }, { id: '18-comet-chain', name: 'Comet Chain', note: 'Chain speed lanes, orbital bridges, and a short Ship flight.' },
    { id: '19-stellar-rift', name: 'Stellar Rift', note: 'Flip gravity, steer the ship, and time the phasing bridges.' }, { id: '20-prism-finale', name: 'Prism Finale', note: 'Put every form together on the way to the prism gate.' },
  ] },
];
export const COURSES = WORLDS.flatMap(world => world.courses);
export function parseSave(raw) {
  try {
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
}
export function readSave() {
  try { return parseSave(localStorage.getItem(SAVE_KEY)); } catch { return {}; }
}
export function writeSave(value) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(value)); } catch {}
}
export function recordAt(save, id) {
  const item = save.records?.[id] ?? {};
  return {
    cleared: item.cleared === true,
    progress: Number.isFinite(item.progress) ? Math.max(0, Math.min(100, item.progress)) : 0,
    bestTicks: Number.isInteger(item.bestTicks) && item.bestTicks > 0 ? item.bestTicks : null,
    coins: Array.isArray(item.coins) ? [...new Set(item.coins.filter(coin => typeof coin === 'string'))].slice(0, 3) : [],
  };
}
export function isOpen(save, id) {
  const index = COURSES.findIndex(course => course.id === id);
  return index >= 0 && COURSES.slice(0, index).every(course => recordAt(save, course.id).cleared);
}
export function suggestCourse(save) {
  return COURSES.find(course => isOpen(save, course.id) && !recordAt(save, course.id).cleared)?.id
    ?? COURSES.filter(course => isOpen(save, course.id)).at(-1)?.id ?? COURSES[0].id;
}
export function recordResult(save, level, run) {
  const old = recordAt(save, level.id);
  const clear = run.result === 'win';
  const declared = level.coins.map(coin => coin.id);
  const coins = declared.filter(id => old.coins.includes(id) || (clear && run.coins.includes(id)));
  const bestTicks = clear ? Math.min(old.bestTicks ?? Infinity, run.tick) : old.bestTicks;
  const next = { cleared: old.cleared || clear, progress: Math.max(old.progress, Math.floor(run.peak)), bestTicks, coins };
  return { ...save, records: { ...save.records, [level.id]: next } };
}
export function formatTime(ticks) {
  if (!ticks) return '—';
  const seconds = Math.floor(ticks / 120);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
export function checkProgression(levels) {
  const [first, second] = levels;
  const initial = parseSave('{"settings":{"hand":true}}');
  const partial = recordResult(initial, first, { result: 'loss', peak: 62, tick: 1500, coins: [] });
  const won = recordResult(partial, first, { result: 'win', peak: 100, tick: 7800, coins: [first.coins[0].id] });
  const slower = recordResult(won, first, { result: 'win', peak: 100, tick: 8900, coins: first.coins.slice(1).map(c => c.id) });
  const restored = parseSave(JSON.stringify(slower));
  return {
    levelOrder: { pass: isOpen(initial, first.id) && !isOpen(partial, second.id) && isOpen(won, second.id) && !isOpen(won, levels[2].id) },
    saveRoundTrip: { pass: restored.settings.hand && restored.records[first.id].bestTicks === 7800 && restored.records[first.id].coins.length === 3 && partial.records[first.id].progress === 62 },
    laterWorldsRequireClears: { pass: !isOpen(restored, '17-night-orbit') && !isOpen(restored, '20-prism-finale') },
    corruptSaveRecovery: { pass: Object.keys(parseSave('{invalid')).length === 0 },
  };
}
