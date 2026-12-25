/* Stage 9 local-only attempt history; separate from the existing Academy data. */
(function(root){
'use strict';
const KEY='bga:mastery-history:v9',M=root.BGAMastery,MAX=3000;
let memory=[],supported=true;
const validTunings=['standard','open-g','open-d','open-d-minor','open-e','open-a'];
const finite=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
function clean(r){
 if(!r||typeof r!=='object'||typeof r.id!=='string'||r.id.length>100||!r.id||!Object.hasOwn(M.SKILLS,r.skill)||!finite(r.at,0,8640000000000000)||!validTunings.includes(r.tuning))return null;
 const out={id:r.id,at:r.at,skill:r.skill,tuning:r.tuning,key:finite(r.key,0,11)?Math.floor(r.key):null,targetPc:finite(r.targetPc,0,11)?Math.floor(r.targetPc):null};
 if(r.skill==='tap'){if(!finite(r.targets,1,128)||!finite(r.hits,0,r.targets)||!finite(r.extra,0,1000))return null;Object.assign(out,{targets:Math.floor(r.targets),hits:Math.floor(r.hits),extra:Math.floor(r.extra),meanAbsMs:finite(r.meanAbsMs,0,2000)?r.meanAbsMs:null,meanSignedMs:finite(r.meanSignedMs,-2000,2000)?r.meanSignedMs:null});}
 else {if(typeof r.correct!=='boolean')return null;out.correct=r.correct;out.hint=!!r.hint;out.elapsed=finite(r.elapsed,0,3600000)?Math.round(r.elapsed):null;}
 return out;
}
function dedupe(arr){const m=new Map();for(const r of arr){const c=clean(r);if(c&&!m.has(c.id))m.set(c.id,c);}return [...m.values()].sort((a,b)=>a.at-b.at).slice(-MAX);}
function read(){try{const raw=localStorage.getItem(KEY);if(raw!==null){const a=JSON.parse(raw);if(Array.isArray(a))memory=dedupe(a);} }catch{supported=false;}return memory.slice();}
function write(arr){memory=dedupe(arr);try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{supported=false;}return memory.slice();}
function add(rec){const id=(root.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));const r=clean({...rec,id,at:Date.now()});if(!r)return false;write([...read(),r]);return true;}
function exportData(){return {format:'bga-mastery-v9',records:read()};}
function importData(o){if(!o||o.format!=='bga-mastery-v9'||!Array.isArray(o.records)||o.records.length>MAX||o.records.some(r=>!clean(r)))throw Error('Invalid Stage 9 mastery backup. No changes made.');const before=read(),ids=new Set(before.map(r=>r.id)),added=new Set(o.records.filter(r=>!ids.has(r.id)).map(r=>r.id)).size;write([...before,...o.records]);return {added,total:read().length};}
function noteStats(tuning){const out={};for(const r of read())if(r.tuning===tuning&&r.targetPc!==null&&['find','name','octave','interval','chord','scale'].includes(r.skill)){const x=out[r.targetPc]||{attempts:0,correct:0,hints:0};x.attempts++;if(r.correct&&!r.hint)x.correct++;if(r.hint)x.hints++;out[r.targetPc]=x;}return out;}
function stats(records=read()){const skills={};let attempts=0,correct=0,hints=0,taps=0,target=0,hits=0,extra=0;for(const r of records){const s=skills[r.skill]||{attempts:0,correct:0,hints:0,targets:0,hits:0,extra:0};s.attempts++;if(r.skill==='tap'){taps++;target+=r.targets;hits+=r.hits;extra+=r.extra;s.targets+=r.targets;s.hits+=r.hits;s.extra+=r.extra;}else{attempts++;if(r.correct&&!r.hint){correct++;s.correct++;}if(r.hint){hints++;s.hints++;}}skills[r.skill]=s;}return {attempts,correct,hints,taps,target,hits,extra,skills};}
root.BGAMasteryStore={KEY,MAX,read,add,exportData,importData,noteStats,stats,clear:()=>write([]),available:()=>supported};
})(typeof window!=='undefined'?window:globalThis);
