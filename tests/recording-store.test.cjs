'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),C=require('../js/recording-core-stage14.js');
const code=fs.readFileSync(path.join(__dirname,'../js/recording-store-stage14.js'),'utf8'),maps=new Map();let failWrites=false;
function makeRequest(fn){const r={};queueMicrotask(()=>{try{r.result=fn();r.onsuccess?.()}catch(e){r.error=e;r.onerror?.()}});return r}
const db={createObjectStore(name){maps.set(name,new Map())},transaction(names,mode){const tx={objectStore(name){const store=maps.get(name);assert(store);return {getAll:()=>makeRequest(()=>[...store.values()]),get:id=>makeRequest(()=>store.get(id)),put:row=>{if(!failWrites)store.set(row.id,row)},delete:id=>{if(!failWrites)store.delete(id)}}}};if(mode==='readwrite')queueMicrotask(()=>{if(failWrites){tx.error=Error('Quota exceeded');tx.onabort?.()}else tx.oncomplete?.()});return tx},close(){}};
const idb={open(){const r={result:db};queueMicrotask(()=>{if(!maps.size)r.onupgradeneeded?.();r.onsuccess?.()});return r}};
const w={indexedDB:idb,BGARecord14:C};vm.runInNewContext(code,{window:w});const S=w.BGARecordStore14;
(async()=>{
 const p=C.blank();p.title='Local take';p.tracks=[C.newTrack('Test numeric fixture',[Float32Array.of(0,.2,0)])];const bytes=C.pack(p);
 await S.save(p,bytes);assert.equal((await S.list()).length,1);assert.deepEqual(C.unpack(await S.get(p.id)),C.validate(p));p.title='Updated title';await S.save(p,C.pack(p));assert.equal((await S.list()).length,1);assert.equal((await S.list())[0].title,'Updated title');failWrites=true;await assert.rejects(()=>S.save(p,C.pack(p)),/Quota/);failWrites=false;await S.remove(p.id);assert.equal((await S.list()).length,0);await assert.rejects(()=>S.get(p.id),/not found/);
 const no={BGARecord14:C};vm.runInNewContext(code,{window:no});await assert.rejects(()=>no.BGARecordStore14.list(),/unavailable/);
 console.log('Stage 14 project store: metadata-only list, binary save/retrieve/update/delete, missing project, quota failure and unavailable-storage path passed (mock IndexedDB).');
})().catch(e=>{console.error(e);process.exitCode=1});
