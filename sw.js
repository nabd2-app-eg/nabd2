const CACHE_NAME = 'nabd2-pwa-v3';
const ASSETS = [
 "./",
 "./index.html",
 "./manifest.json",
 "./prayer.js",
 "./azan.mp3",
 "./icon-192.png",
 "./icon-512.png",
 "./apple-touch-icon.png",
 "./data/bag.js",
 "./data/surah/001.json",
 "./data/surah/002.json",
 "./data/surah/003.json",
 "./data/surah/004.json",
 "./data/surah/005.json",
 "./data/surah/006.json",
 "./data/surah/007.json",
 "./data/surah/008.json",
 "./data/surah/009.json",
 "./data/surah/010.json",
 "./data/surah/011.json",
 "./data/surah/012.json",
 "./data/surah/013.json",
 "./data/surah/014.json",
 "./data/surah/015.json",
 "./data/surah/016.json",
 "./data/surah/017.json",
 "./data/surah/018.json",
 "./data/surah/019.json",
 "./data/surah/020.json",
 "./data/surah/021.json",
 "./data/surah/022.json",
 "./data/surah/023.json",
 "./data/surah/024.json",
 "./data/surah/025.json",
 "./data/surah/026.json",
 "./data/surah/027.json",
 "./data/surah/028.json",
 "./data/surah/029.json",
 "./data/surah/030.json",
 "./data/surah/031.json",
 "./data/surah/032.json",
 "./data/surah/033.json",
 "./data/surah/034.json",
 "./data/surah/035.json",
 "./data/surah/036.json",
 "./data/surah/037.json",
 "./data/surah/038.json",
 "./data/surah/039.json",
 "./data/surah/040.json",
 "./data/surah/041.json",
 "./data/surah/042.json",
 "./data/surah/043.json",
 "./data/surah/044.json",
 "./data/surah/045.json",
 "./data/surah/046.json",
 "./data/surah/047.json",
 "./data/surah/048.json",
 "./data/surah/049.json",
 "./data/surah/050.json",
 "./data/surah/051.json",
 "./data/surah/052.json",
 "./data/surah/053.json",
 "./data/surah/054.json",
 "./data/surah/055.json",
 "./data/surah/056.json",
 "./data/surah/057.json",
 "./data/surah/058.json",
 "./data/surah/059.json",
 "./data/surah/060.json",
 "./data/surah/061.json",
 "./data/surah/062.json",
 "./data/surah/063.json",
 "./data/surah/064.json",
 "./data/surah/065.json",
 "./data/surah/066.json",
 "./data/surah/067.json",
 "./data/surah/068.json",
 "./data/surah/069.json",
 "./data/surah/070.json",
 "./data/surah/071.json",
 "./data/surah/072.json",
 "./data/surah/073.json",
 "./data/surah/074.json",
 "./data/surah/075.json",
 "./data/surah/076.json",
 "./data/surah/077.json",
 "./data/surah/078.json",
 "./data/surah/079.json",
 "./data/surah/080.json",
 "./data/surah/081.json",
 "./data/surah/082.json",
 "./data/surah/083.json",
 "./data/surah/084.json",
 "./data/surah/085.json",
 "./data/surah/086.json",
 "./data/surah/087.json",
 "./data/surah/088.json",
 "./data/surah/089.json",
 "./data/surah/090.json",
 "./data/surah/091.json",
 "./data/surah/092.json",
 "./data/surah/093.json",
 "./data/surah/094.json",
 "./data/surah/095.json",
 "./data/surah/096.json",
 "./data/surah/097.json",
 "./data/surah/098.json",
 "./data/surah/099.json",
 "./data/surah/100.json",
 "./data/surah/101.json",
 "./data/surah/102.json",
 "./data/surah/103.json",
 "./data/surah/104.json",
 "./data/surah/105.json",
 "./data/surah/106.json",
 "./data/surah/107.json",
 "./data/surah/108.json",
 "./data/surah/109.json",
 "./data/surah/110.json",
 "./data/surah/111.json",
 "./data/surah/112.json",
 "./data/surah/113.json",
 "./data/surah/114.json",
 "./data/surahs.json"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const range = e.request.headers.get('range');
  if (range) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(async (hit) => {
      if (!hit) return fetch(e.request);
      const buf = await hit.arrayBuffer();
      const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
      const start = m[1] ? parseInt(m[1], 10) : 0;
      const end = m[2] ? Math.min(parseInt(m[2], 10), buf.byteLength - 1) : buf.byteLength - 1;
      return new Response(buf.slice(start, end + 1), { status: 206, headers: {
        'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
        'Content-Length': String(end - start + 1) } });
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => {
    if (hit) return hit;
    return fetch(e.request).then((res) => {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html'));
  }));
});
