'use strict';
const assert=require('node:assert/strict');
global.window=global;const C=require('../js/setup-core-stage10.js');
let n=0;for(const x of [0,.05,.1,.25,1,2.5,12,25.4,40,635,1000]){assert(Math.abs(C.mm(C.fromMM(x,'in'),'in')-x)<1e-10);n++;}
assert.equal(C.mm(null,'in'),null);assert.equal(C.parseNumber('',0,40),null);assert.equal(C.parseNumber('0',0,40),0);assert.equal(C.parseNumber('NaN',0,40),null);
for(const [value,lo,hi,expected] of [[null,null,null,'missing'],[2,null,null,'unrated'],[2,3,4,'below'],[5,3,4,'above'],[3,3,4,'within'],[4,3,4,'within'],[3,5,2,'invalid']])assert.equal(C.compare(value,lo,hi).state,expected);
assert.equal(C.cents(-3,9),12);assert.equal(C.cents(4,-6),-10);assert.equal(C.cents(null,5),null);assert.equal(C.pitchStatus(5,5),'Within your comparison tolerance');assert(C.pitchStatus(-6,5).includes('flat'));assert(C.pitchStatus(6,5).includes('sharp'));
assert.deepEqual(C.rows('twelve').map(p=>p.id),['6A','6B','5A','5B','4A','4B','3A','3B','2A','2B','1A','1B']);
let diagnoses=0;for(const f of Object.keys(C.FAMILIES)){
 assert.equal(C.rows(f).length,f==='twelve'?12:6);
 for(const sym of Object.keys(C.sym)){let r=C.diagnose(f,sym,false);assert.equal(r.level,'inspect');assert(r.reason&&r.checks.length&&r.refer&&r.family);r=C.diagnose(f,sym,true);assert.equal(r.level,'stop');assert(r.checks.some(x=>x.includes('Do not retune')));diagnoses+=2;}
}
assert(C.diagnose('square','pitch',false).reason.includes('not appropriate'));assert(C.diagnose('acoustic','rattle',false).reason.includes('not a resonator'));
assert.equal(C.QUIZ.length,8);for(const q of C.QUIZ)assert(q[1][+q[2]]);
const mem=new Map([['bga:mastery-history:v9','untouched']]);global.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};require('../js/setup-store-stage10.js');const S=BGASetupStore;
function record(family='biscuit'){return {kind:'setup',date:'2026-12-24',instrument:'My guitar',family,notes:'test',goal:family==='square'?'lap':'hybrid',tuning:'open-g',tuningNote:'',strings:'approved set',scale:635,reference:'Documented ranges',reliefEnd:null,reliefFret:null,tolerance:5,measures:{low:2.5,high:2,relief:null,nutLow:null,nutHigh:null},targets:{low:[2,3],high:[1.5,2.5],relief:[null,null],nutLow:[null,null],nutHigh:[null,null]},pitch:C.rows(family).map(p=>({id:p.id,h:null,f:null}))};}
for(const family of Object.keys(C.FAMILIES)){const r=record(family);if(family!=='square'){r.pitch[0].h=0;r.pitch[0].f=6;}assert(S.add(r));}
const r=record();const b=S.add(r);assert(C.compatible(r,b));assert(C.compatible(r,{...b,scale:635.00001}));assert(!C.compatible(r,{...b,tuning:'open-d'}));assert(!C.compatible(r,{...b,strings:'different'}));assert(!C.compatible(r,{...b,instrument:'different'}));
assert.throws(()=>S.add({...r,targets:{...r.targets,low:[4,2]}}));assert.throws(()=>S.add({...r,reference:''}));assert.throws(()=>S.add({...r,goal:'lap'}));assert.throws(()=>S.add({...r,tuning:'custom'}));assert.throws(()=>S.add({...r,measures:{...r.measures,relief:.2}}));assert.throws(()=>S.add({...r,reliefEnd:2,reliefFret:3}));assert.throws(()=>S.add({...record('square'),goal:'hybrid'}));assert.throws(()=>S.add({...record('square'),measures:{...r.measures,relief:.2},reliefEnd:17,reliefFret:8}));
assert.throws(()=>S.add({...r,pitch:r.pitch.map((p,i)=>i? p:{...p,h:3})}));
const care={kind:'care',instrument:'My guitar',family:'biscuit',date:'2026-12-24',notes:'notes',event:'strings',checked:[0,1,1],rh:50,temp:21,strings:'set',tuningNote:'G',next:'2027-01-01',work:'test'};
assert.equal(S.add(care).checked.length,2);assert.throws(()=>S.add({...care,date:'2026-02-30'}));assert.throws(()=>S.add({...care,checked:[99]}));assert.throws(()=>S.add({...care,next:'2026-12-01'}));assert.throws(()=>S.add({...care,rh:101}));
const backup=S.exportData();assert.equal(backup.records.length,10);assert.equal(S.importData(backup).added,0);assert.throws(()=>S.importData({...backup,records:[{...backup.records[0],family:'other'}]}));assert.equal(S.read().length,10);S.remove(b.id);assert.equal(S.read().length,9);assert.equal(S.importData(backup).added,1);S.clear();assert.equal(S.read().length,0);assert.equal(S.importData({...backup,records:[...backup.records,backup.records[0]]}).added,10);assert.equal(mem.get('bga:mastery-history:v9'),'untouched');
console.log('Stage 10 core: '+n+' unit round trips, range/cents checks, eight families, '+diagnoses+' normal/urgent diagnostics, eight quiz items, setup/care validation, backup, deduplication, removal and isolation passed.');
