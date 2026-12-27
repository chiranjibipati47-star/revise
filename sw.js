// Keeps the whole app on the device. mkipad.py writes V and FILES.
const V='revise-app-a2a8547a9c';
const FILES=["./", "app.js", "cards.js", "fill.js", "fsrs.js", "icon-180.png", "icon-512.png", "index.html", "literata-400.woff2", "literata-500.woff2", "literata-700.woff2", "literata-ext-400.woff2", "literata-ext-500.woff2", "literata-ext-700.woff2", "manifest.webmanifest", "ocr/eng.traineddata", "ocr/hin.traineddata", "ocr/ori.traineddata", "ocr/tesseract-core-lstm.wasm.js", "ocr/tesseract-core-simd-lstm.wasm.js", "ocr/tesseract.min.js", "ocr/worker.min.js", "old.js", "pdf.min.js", "pdf.worker.min.js", "read.js", "sg-400.woff2", "sg-500.woff2", "sg-600.woff2", "sg-ext-400.woff2", "sg-ext-500.woff2", "sg-ext-600.woff2", "srs.js", "web.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('revise-app-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))))});
