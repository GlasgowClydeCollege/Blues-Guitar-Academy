/* Independent browser-local collections: user compositions and tone presets. */
(function(root){'use strict';
const T=root.BGATone,C=root.BGAComposer,id=()=>root.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(s);
const validTime=t=>Number.isFinite(t)&&t>=0&&t<=8640000000000000;
function make(key,max,format,clean){
 let memory=[],supported=true;
 function checked(r){try{return clean(r);}catch{return null;}}
 function normalize(a){const m=new Map();for(const r of a){const x=checked(r);if(x&&!m.has(x.id))m.set(x.id,x);}return [...m.values()].sort((a,b)=>a.updated-b.updated).slice(-max);}
 function read(){if(supported)try{const raw=localStorage.getItem(key);if(raw!==null){const a=JSON.parse(raw);if(Array.isArray(a))memory=normalize(a);}}catch{supported=false;}return memory.slice();}
 function write(a){memory=normalize(a);if(supported)try{localStorage.setItem(key,JSON.stringify(memory));}catch{supported=false;}return memory.slice();}
 function save(body,existing=''){const a=read(),prior=a.find(x=>x.id===existing),r=checked({...body,id:prior?.id||id(),created:prior?.created||Date.now(),updated:Date.now()});if(!r)throw Error('Invalid data. Nothing was saved.');if(!prior&&a.length>=max)throw Error('Local collection is full. Export a backup and delete an unused item before saving.');write([...a.filter(x=>x.id!==r.id),r]);return r;}
 function merge(o){if(!o||o.format!==format||!Array.isArray(o.records)||o.records.length>max||o.records.some(r=>!checked(r)))throw Error('Invalid backup. Nothing imported.');const a=read(),ids=new Set(a.map(x=>x.id)),newRecords=[];for(const x of o.records){if(!ids.has(x.id)){ids.add(x.id);newRecords.push(x);}}if(a.length+newRecords.length>max)throw Error('Collection capacity exceeded; export and free space first. Nothing imported.');return {added:newRecords.length,total:write([...a,...newRecords]).length};}
 return {key,max,format,read,save,merge,remove:rid=>write(read().filter(x=>x.id!==rid)),clear:()=>write([]),backup:()=>({format,records:read()}),available:()=>supported,validate:checked};
}
function meta(r){return r&&validId(r.id)&&validTime(r.created)&&validTime(r.updated)&&r.updated>=r.created?{id:r.id,created:r.created,updated:r.updated}:null;}
function tone(r){const m=meta(r);if(!m||typeof r.name!=='string'||!r.name.trim()||r.name.length>80)return null;return {...m,name:r.name.trim(),config:T.sanitize(r.config,true)};}
function compose(r){const m=meta(r),p=C.clean(r?.project);return m&&p?{...m,project:p}:null;}
root.BGAStudioStore={tones:make('bga:tones:v11',30,'bga-tone-presets-v11',tone),projects:make('bga:compositions:v11',C.MAXPROJECTS,'bga-compositions-v11',compose)};
})(typeof window!=='undefined'?window:globalThis);
