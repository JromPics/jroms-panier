// Nach dem Vite-Build alle lokalen Assets mit Versionshash in den Offline-Cache aufnehmen.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
async function walk(dir,prefix=''){let result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const rel=prefix+entry.name;if(entry.isDirectory())result.push(...await walk(`${dir}/${entry.name}`,rel+'/'));else if(entry.name!=='sw.js')result.push(rel)}return result}
const files=(await walk('dist')).sort();const hash=createHash('sha256');for(const file of files)hash.update(await readFile(`dist/${file}`));const cache='mon-panier-'+hash.digest('hex').slice(0,12)
await writeFile('dist/sw.js',`const CACHE=${JSON.stringify(cache)};const FILES=${JSON.stringify(['./',...files.map(f=>'./'+f)])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mon-panier-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return;}e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));});`)
