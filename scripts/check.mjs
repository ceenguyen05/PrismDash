// Release checks for Prism Dash. Run from the repository root: node scripts/check.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const WEB = 'prism-dash-web';
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const read = path => readFileSync(join(WEB, path), 'utf8');
const walk = dir => readdirSync(join(WEB, dir)).flatMap(name => {
  const path = dir + '/' + name;
  return statSync(join(WEB, path)).isDirectory() ? walk(path) : [path];
});

// 1. Every JSON file parses.
const jsonFiles = ['manifest.json', 'tuning.json', ...walk('levels').filter(f => f.endsWith('.json'))];
for (const file of jsonFiles) {
  try { JSON.parse(read(file)); } catch (error) { check(false, `${file}: invalid JSON (${error.message})`); }
}

// 2. The service worker precaches files that exist, and every source file is precached.
const sw = read('sw.js');
const precache = [...sw.match(/const PRECACHE = new Set\(\[([\s\S]*?)\]\.map/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
for (const file of precache) check(existsSync(join(WEB, file)), `sw.js PRECACHE lists a missing file: ${file}`);
for (const file of [...walk('src'), ...walk('styles'), ...walk('levels')]) {
  check(precache.includes(file), `sw.js PRECACHE is missing ${file}`);
}

// 3. The version shown in the game matches the service worker cache version.
const version = sw.match(/const CACHE_VERSION = '([^']+)'/)[1];
const shown = [...read('index.html').matchAll(/\bv\d+\.\d+\.\d+\b/g)].map(m => m[0]);
check(shown.length >= 2 && shown.every(v => v === version), `index.html versions ${shown.join(', ')} do not match CACHE_VERSION ${version}`);

// 4. The level data embedded in logic.js matches levels/, and every level passes its audit.
const logic = await import(pathToFileURL(join(WEB, 'logic.js')).href);
const levelFiles = walk('levels').filter(f => f.endsWith('.json')).sort();
check(logic.SIMULATION_LEVELS.length === levelFiles.length, `logic.js embeds ${logic.SIMULATION_LEVELS.length} levels but levels/ has ${levelFiles.length}`);
levelFiles.forEach((file, index) => {
  const level = JSON.parse(read(file));
  check(JSON.stringify(logic.SIMULATION_LEVELS[index]) === JSON.stringify(level), `logic.js embedded data differs from ${file}`);
  const failed = Object.entries(logic.auditLevel(level, index === 0)).filter(([, result]) => !result.pass).map(([name]) => name);
  check(!failed.length, `${file} failed audit: ${failed.join(', ')}`);
});

if (failures.length) {
  for (const message of failures) console.error('✗ ' + message);
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log(`✓ ${jsonFiles.length} JSON files, ${precache.length} precached files, version ${version}, ${levelFiles.length} levels audited.`);
