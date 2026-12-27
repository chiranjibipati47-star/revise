// Keeps the whole app on the device. mkipad.py writes V and FILES (each file with its SHA-256).
const V='revise-app-5061f75daf';
const FILES={
"app.js": "6495ae6a1a4ca6a3dee25d9d84a0f0c20ef2daf6b7a128d8159700130eb0afed",
"cards.js": "f7e1b8b67903c792aa8bc3ef6063e98ded43fbbe1dd7aab438d9849bda98649d",
"fill.js": "443954e3a44faa7017e54cfe20e98b057d3ad4c96455ae0757c76ab8e1e79f68",
"fsrs.js": "fc0bc92e10835f84cc8b67ea22e113f664c0f30ff35d9c7afedea2b0116297cc",
"icon-180.png": "81245acfcddabab95ad75cc35d16c924a92ea38e0248af1c3ee23e6626970ba1",
"icon-512.png": "b06202db2132a2caa0abd0ef7fc46dba20274aedb4892eb41016fd55c92603c6",
"index.html": "bad76e6c9f6878355e1e4f4fb2769e8ac91daff669f4f39d66a456be4eec3a9f",
"literata-400.woff2": "79631fb1698299d55f74e4ea391392cc803c1f81edf9a9cd15462897d1c8e251",
"literata-500.woff2": "8326a725ef6af12323ea551ea84bcf3d0ca9bf6f91aa7b376605e8b8deb94d6c",
"literata-700.woff2": "b92ac73813f3ab6aee77eeeaac47543ce428ca4a4b7c7b16573b1d89c3fb7914",
"literata-ext-400.woff2": "5e00a322f0081d481bbf4612e5c303a5ad732e423fa8e1748c5403537df42508",
"literata-ext-500.woff2": "ff5feced586d120c40582706e608c47f80219399ec96149f6bdc8af0eaa7df35",
"literata-ext-700.woff2": "b213fe16cb2c13ce252ac9bf82e06c9e0fc53d2c91c1847ea8c78f188b22645f",
"manifest.webmanifest": "d60667494afd84e7b8c3fb3905c08782829631e94bba9085e304c8984f307f82",
"ocr/eng.traineddata": "5dc5d8d640a212c9d6184921ba103b186f50e0fed9ee716c53e6b312b400d747",
"ocr/hin.traineddata": "187d00e09ac523b0e7c8c3edf93050ffc1caa8083674fd637f6a493178c5caff",
"ocr/ori.traineddata": "6e5b38cd5100dd480259a99714a48b1cc7c5540438caef1488da39a8a8729637",
"ocr/tesseract-core-lstm.wasm.js": "897cf7b67066e0885fa67680a49b87cdce590191683b6255e9d77fa066ff2ed5",
"ocr/tesseract-core-simd-lstm.wasm.js": "ca438bd1d87e17e4e490f71c0ad48567589778d16ed2e116801beae096505678",
"ocr/tesseract.min.js": "8668d935054a2554784fdf60478593e9d7606d14b1349c0b37d9ae96d2daeac5",
"ocr/worker.min.js": "6f9b99a4c3eb1962d5d392649400e6f61d0c1e5e10b283700efe5e75381e5b00",
"old.js": "9e7c043161190d68ef68b71a0cfb459be9e073dbb55d4692110810a868e2dd78",
"pdf.min.js": "253950272548f31ce174a01a2665ecdffc0dd2d6d0affdb40026c1d365ca8011",
"pdf.worker.min.js": "930305e8c8cb2b4c64b5de08b367d0638afcdbb7bbb8f2c7aec2aa0bcdad6ef8",
"read.js": "2b6098bb782560e6100570a62a86ae2052936f97cd7de02c8c90349ca6e48d2c",
"sg-400.woff2": "304538012b52341026ac5453c56ad17c59ef7c8f1d5fd83d48591abea8765d8f",
"sg-500.woff2": "7efd21880a195448ee48e986ee1dd0f14623695df86976b942e46161cca7b098",
"sg-600.woff2": "95974856fbf10e1c6364fde669566e00ddf89546cca4b5d0c3beae709fce200b",
"sg-ext-400.woff2": "73b232726d899c78daf1650a9d80ac37da261c96f6bff39260dfbd761c142b77",
"sg-ext-500.woff2": "c46c5ea020f4d7f52719e4db9efed96ef12bf6eec5902431955966dad22773bd",
"sg-ext-600.woff2": "b5ca4183ab09f4f822e58ab6d64d9398f4d328d57f990e87b28159690ca8e0ba",
"srs.js": "8d600804719140bd8a0c392ceb70046634e87ec1dded4bbe13f26ebfe3bf5906",
"web.js": "1357242f6a328cc5eecc456817cbdf1d9b99ad82e3ecdb9105289bd91f57bed2",
"./": "bad76e6c9f6878355e1e4f4fb2769e8ac91daff669f4f39d66a456be4eec3a9f"
};
// Files that did not change are taken from the version already on the device. A file that does not match its hash stops the update, so versions never mix.
async function save(){
  const c=await caches.open(V);let old,had={};
  for(const k of await caches.keys())if(k.startsWith('revise-app-')&&k!==V){const o=await caches.open(k),l=await o.match('files.json');if(l){old=o;had=await l.json()}}
  await Promise.all(Object.keys(FILES).map(async f=>{
    if(had[f]===FILES[f]){const r=await old.match(f);if(r)return c.put(f,r)}
    const r=await fetch(f,{cache:'reload'});if(!r.ok)throw Error(f);
    const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
    if(h!==FILES[f])throw Error('old copy of '+f);
    return c.put(f,r)}));
  await c.put('files.json',new Response(JSON.stringify(FILES)));
}
self.addEventListener('install',e=>e.waitUntil(save().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('revise-app-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/phone\.html$|\.apk$/.test(u.pathname))return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))))});
