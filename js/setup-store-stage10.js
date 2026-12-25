/* Bounded local-only records, separate from stages 1–9. */
(function(root){'use strict';
const C=root.BGASetup,KEY='bga:setup-log:v10',MAX=500;
let mem=[],available=true;
const text=(s,n)=>typeof s==='string'&&s.length<=n;
const num=(x,a,b)=>x===null||C.finite(x,a,b);
const id=()=>root.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const validDate=s=>text(s,10)&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
function clean(r){
 if(!r||!text(r.id,120)||!r.id||!C.finite(r.at,0,8640000000000000)||!validDate(r.date)||!text(r.instrument,120)||!r.instrument.trim()||!Object.hasOwn(C.FAMILIES,r.family)||!text(r.notes,2000))return null;
 let x={id:r.id,at:r.at,date:r.date,kind:r.kind,instrument:r.instrument.trim(),family:r.family,notes:r.notes};
 if(r.kind==='setup'){
  if(!Object.hasOwn(C.TUNINGS,r.tuning)||!Object.hasOwn(C.GOALS,r.goal)||!text(r.tuningNote,100)||!text(r.strings,120)||!num(r.scale,300,1000)||!text(r.reference,250)||!num(r.reliefEnd,2,36)||!num(r.reliefFret,2,25)||!C.finite(r.tolerance,1,30)||!r.measures||!r.targets||!Array.isArray(r.pitch)||r.pitch.length!==C.rows(r.family).length)return null;
  if((r.family==='square')!==(r.goal==='lap'))return null;
  if(r.tuning==='custom'&&!r.tuningNote.trim())return null;
  if([r.reliefEnd,r.reliefFret].some(n=>n!==null&&!Number.isInteger(n))||!Number.isInteger(r.tolerance))return null;
  const measures={},targets={};for(const k of Object.keys(C.FIELDS)){const a=r.measures[k],b=r.targets[k];if(!num(a,0,40)||!Array.isArray(b)||b.length!==2||!b.every(n=>num(n,0,40))||(b[0]!==null&&b[1]!==null&&b[0]>b[1]))return null;measures[k]=a;targets[k]=[...b];}
  if(r.reliefEnd!==null&&r.reliefFret!==null&&r.reliefFret>=r.reliefEnd)return null;
  if(r.family==='square'&&(measures.relief!==null||measures.nutLow!==null||measures.nutHigh!==null||r.pitch.some(p=>p&&[p.h,p.f].some(n=>n!==null))||['relief','nutLow','nutHigh'].some(k=>targets[k].some(n=>n!==null))))return null;
  const pitch=[];for(const [i,p] of r.pitch.entries()){if(!p||p.id!==C.rows(r.family)[i].id||!num(p.h,-100,100)||!num(p.f,-100,100)||(p.h===null)!==(p.f===null))return null;pitch.push({id:p.id,h:p.h,f:p.f});}
  if(!Object.values(measures).some(n=>n!==null)&&!pitch.some(p=>p.h!==null&&p.f!==null))return null;
  if(Object.values(targets).some(b=>b[0]!==null||b[1]!==null)&&(!r.reference.trim()||Object.values(targets).some(b=>(b[0]===null)!==(b[1]===null))))return null;
  if(measures.relief!==null&&(r.reliefEnd===null||r.reliefFret===null))return null;
  Object.assign(x,{goal:r.goal,tuning:r.tuning,tuningNote:r.tuningNote,strings:r.strings,scale:r.scale,reference:r.reference,reliefEnd:r.reliefEnd,reliefFret:r.reliefFret,tolerance:r.tolerance,measures,targets,pitch});
 }else if(r.kind==='care'){
  if(!Object.hasOwn(C.CHECKS,r.event)||!Array.isArray(r.checked)||r.checked.some(n=>!Number.isInteger(n)||n<0||n>=C.CHECKS[r.event].length)||!num(r.rh,0,100)||!num(r.temp,-30,60)||!text(r.strings,120)||!text(r.tuningNote,100)||!(r.next===''||validDate(r.next))||!text(r.work,500)||(r.next&&r.next<r.date))return null;
  Object.assign(x,{event:r.event,checked:[...new Set(r.checked)],rh:r.rh,temp:r.temp,strings:r.strings,tuningNote:r.tuningNote,next:r.next,work:r.work});
 }else return null;return x;
}
function dedupe(a){const m=new Map();for(const r of a){const c=clean(r);if(c&&!m.has(c.id))m.set(c.id,c);}return [...m.values()].sort((a,b)=>a.at-b.at).slice(-MAX);}
function read(){try{const raw=localStorage.getItem(KEY);if(raw!==null){const a=JSON.parse(raw);if(Array.isArray(a))mem=dedupe(a);}}catch{available=false;}return mem.slice();}
function write(a){mem=dedupe(a);try{localStorage.setItem(KEY,JSON.stringify(mem));}catch{available=false;}return mem.slice();}
function add(record){const c=clean({...record,id:id(),at:Date.now()});if(!c)throw Error('Check all required fields, numeric limits and reference ranges. Nothing was saved.');write([...read(),c]);return c;}
function remove(id){write(read().filter(x=>x.id!==id));}
function importData(o){if(!o||o.format!=='bga-setup-v10'||!Array.isArray(o.records)||o.records.length>MAX||o.records.some(r=>!clean(r)))throw Error('Invalid Stage 10 backup; no changes made.');const current=read(),ids=new Set(current.map(r=>r.id)),added=new Set(o.records.filter(r=>!ids.has(r.id)).map(r=>r.id)).size;return {added,total:write([...current,...o.records]).length};}
root.BGASetupStore={KEY,MAX,clean,read,add,remove,importData,exportData:()=>({format:'bga-setup-v10',records:read()}),clear:()=>write([]),available:()=>available};
})(typeof window!=='undefined'?window:globalThis);
