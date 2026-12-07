'use strict';

// Bump on every deploy. Players keep the cached build until a new service worker with a new version installs.
const CACHE_VERSION = 'v1.0.0';
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = 'prism-dash:' + SCOPE.href + ':';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const INDEX = SCOPE.href;
const INDEX_FILE = new URL('index.html', SCOPE).href;
const TITLE_TRACK = new URL('assets/audio/title-theme.mp3', SCOPE).href;
const PRECACHE = new Set([
  'index.html', 'manifest.json', 'tuning.json', 'logic.js',
  'styles/main.css', 'styles/atlas.css', 'styles/skins.css',
  'src/main.js', 'src/pwa.js',
  'src/game/progression.js',
  'src/audio/sfx.js', 'src/audio/soundtrack.js',
  'src/ui/atlas.js', 'src/ui/skins.js',
  'src/render/presentation.js', 'src/render/draw.js', 'src/render/hero.js', 'src/render/course-art.js',
  'src/render/worlds/plains.js', 'src/render/worlds/molten.js', 'src/render/worlds/sky.js',
  'src/render/worlds/glacier.js', 'src/render/worlds/nebula.js',
  'vendor/phaser.min.js',
  'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/audio/title-theme.mp3', 'licenses/title-music.html',
  'levels/01-prism-trail.json',
  'levels/02-bloom-circuit.json',
  'levels/03-shard-gardens.json',
  'levels/04-prism-crest.json',
  'levels/05-cinder-walk.json',
  'levels/06-basalt-basin.json',
  'levels/07-magma-flight.json',
  'levels/08-heart-of-fire.json',
  'levels/09-cloudline.json',
  'levels/10-kite-strand.json',
  'levels/11-upside-isle.json',
  'levels/12-highwind.json',
  'levels/13-frostglass.json',
  'levels/14-whiteout.json',
  'levels/15-echo-shelf.json',
  'levels/16-crystal-chasm.json',
  'levels/17-night-orbit.json',
  'levels/18-comet-chain.json',
  'levels/19-stellar-rift.json',
  'levels/20-prism-finale.json',
].map(path => new URL(path, SCOPE).href));
PRECACHE.add(INDEX);
PRECACHE.delete(INDEX_FILE);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(Array.from(PRECACHE, url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const obsolete = names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    await Promise.all(obsolete.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function audioRange(request, complete) {
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range')?.trim() || '');
  if (!range || (!range[1] && !range[2])) return complete;

  const ifRange = request.headers.get('If-Range');
  if (ifRange && ifRange !== complete.headers.get('ETag') && ifRange !== complete.headers.get('Last-Modified')) {
    return complete;
  }

  const audio = await complete.blob();
  const size = BigInt(audio.size);
  const lastByte = size - 1n;
  let start;
  let end;
  if (range[1]) {
    start = BigInt(range[1]);
    end = range[2] ? BigInt(range[2]) : lastByte;
  } else {
    const suffix = BigInt(range[2]);
    start = suffix >= size ? 0n : size - suffix;
    end = lastByte;
  }
  if (end > lastByte) end = lastByte;

  if (start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Accept-Ranges': 'bytes', 'Content-Range': 'bytes */' + size },
    });
  }

  return new Response(audio.slice(Number(start), Number(end + 1n)), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Type': audio.type || 'audio/mpeg',
      'Content-Length': String(end - start + 1n),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    },
  });
}

async function serveAppFile(request, key) {
  const cache = await caches.open(CACHE_NAME);
  const complete = await cache.match(key);
  if (!complete) return fetch(request);
  if (key === TITLE_TRACK && complete.status === 200 && request.headers.has('Range')) {
    return audioRange(request, complete);
  }
  return complete;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin) return;
  const isAppNavigation = request.mode === 'navigate'
    && (url.pathname === SCOPE.pathname || url.pathname === new URL(INDEX_FILE).pathname);
  const key = isAppNavigation ? INDEX : url.href;
  if (PRECACHE.has(key)) event.respondWith(serveAppFile(request, key));
});
