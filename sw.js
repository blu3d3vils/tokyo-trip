// shortcut: รูปและไอคอนถูกจำไว้ถาวร ถ้าเปลี่ยนรูปโดยใช้ชื่อไฟล์เดิม ต้องเพิ่มเลขเวอร์ชันนี้ด้วย
const CACHE = 'tokyo-trip-v3';
const FONTS = 'https://fonts.googleapis.com/css2?family=Itim&family=Sarabun:wght@400;600&display=swap';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'images/arrive.jpg',
  'images/disneysea.jpg',
  'images/gala.jpg',
  'images/gotokuji.jpg',
  'images/hakone.jpg',
  'images/hero.jpg',
  'images/hitachi.jpg',
  'images/home.jpg',
  'images/kamakura.jpg',
  'images/kawagoe.jpg',
  'images/nikko.jpg',
  'images/tower.jpg',
  'images/ueno.jpg',
  'images/yokohama.jpg',
];

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, {cache: 'reload'})));
  try { // ไม่มีฟอนต์ก็ยังอ่านได้ จึงไม่ให้ทำให้การติดตั้งล้มเหลว
    await cache.add(FONTS);
    const css = await (await cache.match(FONTS, {ignoreVary: true})).text();
    await cache.addAll(css.match(/https:[^)]+/g));
  } catch {}
  self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('tokyo-trip-') && k !== CACHE) await caches.delete(k);
  await clients.claim();
})()));

// หน้าเว็บ: เอาของใหม่ก่อน ถ้าเน็ตช้าเกิน 3 วินาทีหรือไม่มีเน็ต ใช้ของที่จำไว้
async function page(e) {
  const cache = await caches.open(CACHE), old = await cache.match('./');
  const fresh = fetch(e.request).then(async r => { if (r.ok) await cache.put('./', r.clone()); return r.ok || !old ? r : old; });
  e.waitUntil(fresh.catch(() => {}));
  if (!old) return fresh;
  return Promise.race([fresh, new Promise(ok => setTimeout(ok, 3000, old))]).catch(() => old);
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname, home = new URL('./', self.location).pathname;
  if (e.request.mode === 'navigate') {
    if (path === home || path === home + 'index.html') e.respondWith(page(e));
  } else e.respondWith(caches.match(e.request, {ignoreVary: true}).then(r => r || fetch(e.request)));
});
