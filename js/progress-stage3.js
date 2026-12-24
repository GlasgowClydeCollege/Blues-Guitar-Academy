'use strict';
(function(w){
 const K='bga:learning-progress:v3', teach=w.BGA_STAGE3.teaching, d=w.BGA_DATA;
 const modules=new Set(teach.modules.map(x=>x.id)), rubrics=new Set(teach.rubrics.map(x=>x.id)), lessons=new Set([...d['data/lessons.json'],...d['data/interactive-lessons.json']].map(x=>x.id));
 const empty=()=>({version:3,modules:{},lessons:{},checks:{},assessments:{}});
 const stamp=()=>new Date().toISOString();
 const safeDate=v=>typeof v==='string'&&!isNaN(Date.parse(v))?v:stamp();
 const bounded=(v,max)=>Math.max(0,Math.min(max,Number.isFinite(Number(v))?Math.trunc(Number(v)):0));
 const note=v=>String(v??'').slice(0,4000);
 function clean(src){
  const out=empty();if(!src||typeof src!=='object')return out;
  for(const [k,v] of Object.entries(src.modules||{}))if(modules.has(k)&&v&&typeof v==='object')out.modules[k]={score:bounded(v.score,3),practical:v.practical===true,complete:v.complete===true&&bounded(v.score,3)===3&&v.practical===true,notes:note(v.notes),updated:safeDate(v.updated)};
  for(const [k,v] of Object.entries(src.lessons||{}))if(lessons.has(k)&&v&&typeof v==='object')out.lessons[k]={practised:v.practised===true,updated:safeDate(v.updated)};
  for(const [k,v] of Object.entries(src.checks||{}))if(lessons.has(k)&&v&&typeof v==='object')out.checks[k]={score:bounded(v.score,2),updated:safeDate(v.updated)};
  for(const [k,v] of Object.entries(src.assessments||{}))if(rubrics.has(k)&&v&&typeof v==='object'&&Array.isArray(v.ratings)&&v.ratings.length===4)out.assessments[k]={ratings:v.ratings.map(x=>bounded(x,3)),notes:note(v.notes),updated:safeDate(v.updated)};
  return out;
 }
 let memory=empty(),persistent=true;
 try{memory=clean(JSON.parse(localStorage.getItem(K)||'null'))}catch{persistent=false;}
 function get(){try{const s=localStorage.getItem(K);if(s!==null&&persistent)memory=clean(JSON.parse(s));}catch{persistent=false;}return clean(memory)}
 function put(s){memory=clean(s);try{localStorage.setItem(K,JSON.stringify(memory));persistent=true;}catch{persistent=false;}return persistent}
 function mutate(fn){const s=get();fn(s);return put(s)}
 function moduleSave(id,score,practical,notes){if(!modules.has(id))return false;return mutate(s=>{let prev=s.modules[id];let best=Math.max(prev?.score||0,bounded(score,3));let practicalDone=Boolean(prev?.practical||practical);s.modules[id]={score:best,practical:practicalDone,complete:best===3&&practicalDone,notes:note(notes),updated:stamp()}})}
 function practice(id){if(!lessons.has(id))return false;return mutate(s=>s.lessons[id]={practised:true,updated:stamp()})}
 function check(id,score){if(!lessons.has(id))return false;return mutate(s=>s.checks[id]={score:Math.max(s.checks[id]?.score||0,bounded(score,2)),updated:stamp()})}
 function assessment(id,ratings,notes){if(!rubrics.has(id)||ratings.length!==4)return false;return mutate(s=>s.assessments[id]={ratings:ratings.map(x=>bounded(x,3)),notes:note(notes),updated:stamp()})}
 function stats(state=get()){
  const byLevel=['Beginner','Intermediate','Advanced'].map(level=>{const ms=teach.modules.filter(x=>x.level===level);return{level,complete:ms.filter(x=>state.modules[x.id]?.complete).length,total:ms.length}});
  const assessments=Object.values(state.assessments);return {byLevel,completed:byLevel.reduce((n,v)=>n+v.complete,0),practised:Object.values(state.lessons).filter(v=>v.practised).length,checks:Object.values(state.checks).filter(v=>v.score===2).length,assessmentCount:assessments.length};
 }
 function merge(payload){
  if(payload?.version!==3)throw Error('This is not a Stage 3 progress file.');
  const incoming=clean(payload),s=get();
  for(const [k,v] of Object.entries(incoming.modules)){const old=s.modules[k];const best=Math.max(old?.score||0,v.score),practical=!!(old?.practical||v.practical);s.modules[k]={score:best,practical,complete:best===3&&practical,notes:old&&Date.parse(old.updated)>Date.parse(v.updated)?old.notes:v.notes,updated:old&&Date.parse(old.updated)>Date.parse(v.updated)?old.updated:v.updated}}
  for(const kind of ['lessons','checks','assessments'])for(const [k,v] of Object.entries(incoming[kind])){const old=s[kind][k];if(kind==='checks'&&old?.score>v.score)continue;if(kind==='lessons'&&old?.practised&&!v.practised)continue;if(!old||kind==='checks'&&v.score>old.score||Date.parse(v.updated)>=Date.parse(old.updated))s[kind][k]=v}
  return put(s)
 }
 w.BGAProgress={get,stats,moduleSave,practice,check,assessment,merge,reset:()=>put(empty()),persistent:()=>persistent};
})(window);
