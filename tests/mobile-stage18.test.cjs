'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),exists=f=>fs.existsSync(path.join(root,f));
const manifest=JSON.parse(read('manifest.json'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./index.html');assert.equal(manifest.scope,'./');assert.equal(manifest.id,'./');
for(const icon of manifest.icons){assert(exists(icon.src));const data=fs.readFileSync(path.join(root,icon.src));const size=icon.sizes.split('x').map(Number);assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],size);}
assert(manifest.icons.some(i=>i.purpose==='maskable'));for(const shortcut of manifest.shortcuts)assert(exists(shortcut.url));
const offline=JSON.parse(read('js/offline-manifest-stage12.js').replace(/^window.BGAOffline12=/,'').replace(/;\s*$/,''));
const worker=read('service-worker.js'),full=JSON.parse(worker.match(/const FILES=(\[.*?\]);/)[1]),core=JSON.parse(worker.match(/const CORE=(\[.*?\]);/)[1]);
assert.deepEqual(full,offline.files);assert.deepEqual(core,offline.core);assert(worker.includes(offline.version));assert.equal(new Set(full).size,full.length);
for(const f of full)assert(exists(f),f);for(const f of core)assert(full.includes(f));assert(core.length<full.length);assert(core.includes('./js/mobile-stage18.js'));assert(core.includes('./css/mobile-stage18.css'));assert(core.includes('./assets/audio/sample-bank-stage2.js'));
function navLinks(markup){return [...markup.matchAll(/href=["']([^"']+)["']/g)].map(m=>m[1])}
const pages=fs.readdirSync(root).filter(f=>f.endsWith('.html'));
for(const f of pages){
 const s=read(f);assert.equal((s.match(/id="mobile18Menu"/g)||[]).length,1);assert.equal((s.match(/id="mobile18Nav"/g)||[]).length,1);assert(s.includes('aria-controls="mobile18Nav"'));assert(s.includes('css/mobile-stage18.css'));assert(s.includes('js/mobile-stage18.js'));
 const legacy=[...s.matchAll(/<nav\b[^>]*id="bga(?:Main|Learn)Nav"[^>]*>(.*?)<\/nav>/gs)].flatMap(m=>navLinks(m[1]));
 const mobile=navLinks(s.match(/<nav id="mobile18Nav"[^>]*>(.*?)<\/nav>/s)[1]);assert(legacy.length>=30);
 for(const link of legacy)assert(mobile.includes(link),f+' missing '+link);
 for(const link of mobile)assert(exists(link.split(/[?#]/)[0]),link);
}
const home=read('index.html');assert(home.indexOf('class="mobile18-quick"')<home.indexOf('Academy updates and release history'));
assert(read('offline-learning.html').includes('id="mobile18CacheAll"'));assert(read('offline-learning.html').includes('id="mobile18Install"'));
console.log('Stage 18 static integrity:',pages.length,'pages and mobile navigation coverage, manifest and PNG sizes,',core.length,'core /',full.length,'full cached resources, homepage and offline controls passed.');
