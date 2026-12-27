// يحفظ نسخة من البرنامج ليعمل دون اتصال، ويحدّثها في الخلفية عند توفر الإنترنت
const CACHE = 'shawahid-v37';
const FILES = ['./', './index.html', './pdfjs/pdf.min.mjs', './pdfjs/pdf.worker.min.mjs', './fonts/plex-400-ar.woff2', './fonts/plex-400-la.woff2', './fonts/plex-500-ar.woff2', './fonts/plex-500-la.woff2', './fonts/plex-600-ar.woff2', './fonts/plex-600-la.woff2', './fonts/plex-700-ar.woff2', './fonts/plex-700-la.woff2'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== 'shawahid-share').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  // ملفات وصلت من «مشاركة» في الجوال: تُحفظ مؤقتًا ثم يفتح البرنامج ويربطها بالبند
  if (req.method === 'POST' && new URL(req.url).origin === location.origin && new URL(req.url).pathname.endsWith('/share')) {
    e.respondWith((async () => {
      try { const f = (await req.formData()).getAll('files').filter((x) => x && x.size).slice(0, 30), c = await caches.open('shawahid-share');
        await Promise.all(f.map((x, i) => c.put('./__share/' + Date.now() + '-' + i, new Response(x, { headers: { 'Content-Type': x.type || 'application/octet-stream', 'X-Name': encodeURIComponent(x.name || 'مرفق') } }))));
      } catch (err) { /* يفتح البرنامج على أي حال */ }
      return Response.redirect('./#shared', 303);
    })()); return;
  }
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // رقم آخر إصدار يُقرأ من الشبكة دائمًا، لا من النسخة المحفوظة
  if (new URL(req.url).pathname.endsWith('/version.json')) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: 'no-cache' }).then((r) => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || c.match('./index.html');
  }));
});
