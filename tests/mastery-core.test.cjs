'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../js/harmony-core-stage8.js');require('../js/harmony-data-stage8.js');require('../js/mastery-core-stage9.js');
const M=BGAMastery,H=BGAHarmony,D=BGA_HARMONY_DATA;
let seed=791019;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const ranges=[[0,12],[0,5],[5,9],[7,12],[10,15],[12,17],[0,24]],modes=['find','name','octave','interval','chord','scale'],earModes=['earInterval','earChord','earFunction','earString','earTechnique','earRhythm'];
let checks=0,earChecks=0,overlayChecks=0;
for(const tuning of D.tunings){
 const all=M.positions(tuning);assert.equal(all.length,150);assert.equal(new Set(all.map(x=>x.id)).size,150);all.forEach(p=>{assert.equal(p.midi,tuning.midi[6-p.string]+p.fret);assert.equal(p.pc,p.midi%12);});
 for(const range of ranges){
  const pos=M.rangePositions(tuning,range),index=new Map(pos.map(p=>[p.id,p]));assert.equal(new Set(pos.map(p=>p.pc)).size,12);
  for(let key=0;key<12;key++){
   for(const scale of Object.keys(H.SCALES)){
    const overlay=M.overlay(tuning,range,key,scale,'maj'),tone=new Set(H.SCALES[scale].map(x=>(key+x)%12));assert(overlay.every(p=>p.shown===tone.has(p.pc)));overlayChecks++;
   }
   for(const quality of Object.keys(H.QUAL)){
    const overlay=M.overlay(tuning,range,key,'arpeggio',quality),tone=new Set(H.QUAL[quality].ints.map(x=>(key+x)%12));assert(overlay.every(p=>p.shown===tone.has(p.pc)));overlayChecks++;
   }
   for(const mode of modes){
    const q=M.fretQuestion({mode,tuning,range,key,targetPc:key,quality:'7',scale:'blues'},rng);
    assert(q,mode+' '+tuning.id+' '+range);if(mode==='name'){assert(q.options.includes(q.answer));assert.equal(q.answer,q.anchor.pc)}else{
     assert(q.targets.length);const targets=q.targets.map(x=>index.get(x));assert(targets.every(p=>p&&p.pc===q.targetPc));
     if(mode==='find')assert.equal(q.targetPc,key);
     if(mode==='octave')assert(targets.every(p=>Math.abs(p.midi-q.anchor.midi)===12));
     if(mode==='interval')assert(targets.every(p=>p.midi>q.anchor.midi&&q.prompt.includes(M.INTERVALS[p.midi-q.anchor.midi].toLowerCase())));
     if(mode==='chord')assert(H.QUAL['7'].ints.includes((q.targetPc-key+12)%12));
     if(mode==='scale')assert(H.SCALES.blues.includes((q.targetPc-key+12)%12));
    }checks++;
   }
  }
 }
 for(let key=0;key<12;key++)for(const level of ['foundation','advanced'])for(const mode of earModes)for(let i=0;i<8;i++){
  const q=M.earQuestion(mode,level,key,tuning,rng);assert(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);
  if(mode==='earInterval')assert.equal(M.INTERVALS[Math.abs(q.pitches[0]-q.pitches[1])],q.answer);
  if(mode==='earChord')assert(Object.values(H.QUAL).some(x=>x.name===q.answer&&String(x.ints)===String(q.pitches.map(p=>p-q.pitches[0]))));
  if(mode==='earFunction')assert.equal(q.answer,['I7','IV7','V7'][[0,5,7].indexOf(q.pitches[0]-48-key)]);
  if(mode==='earString')assert(tuning.midi.includes(q.pitches[0])&&q.answer===M.midiName(q.pitches[0]));
  if(mode==='earRhythm')assert.equal(q.answer.toLowerCase(),q.feel);
  if(mode==='earTechnique')assert(q.technique===q.answer);
  earChecks++;
 }
}
for(let key=0;key<12;key++)for(const quick of [true,false])for(const resolve of [true,false])for(let i=0;i<12;i++){
 const q=M.formQuestion(key,quick,resolve,()=>i/12+.001),f=H.form(quick);if(resolve)f[11]=0;assert.equal(q.bar,i+1);assert.equal(q.answer,['I7','IV7','V7'][f[i]]);
}
assert.equal(M.clickSchedule(60,4,'straight').events[1].t,.5);assert.equal(M.clickSchedule(60,4,'shuffle').events[1].t,2/3);
assert.equal(M.tapTargets(80,8,'shuffle',true).length,64);assert.equal(M.tapTargets(80,8,'straight',false).length,32);
assert.deepEqual(M.assessTaps([0,1,2],[.04,1.08,1.12,3],.18),{targets:3,hits:2,missed:1,extra:2,meanAbsMs:60,meanSignedMs:60});
assert.equal(M.assessTaps([0,.1],[.04],.1).hits,1);
assert.equal(M.assessTaps([0],[],.1).meanAbsMs,null);
const mem=new Map([['other-progress','keep']]);global.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};require('../js/mastery-storage-stage9.js');const S=BGAMasteryStore;
assert(S.add({skill:'find',tuning:'open-d',targetPc:2,key:2,correct:true,hint:false}));
assert(S.add({skill:'find',tuning:'open-d',targetPc:2,key:2,correct:false,hint:true}));
assert(S.add({skill:'tap',tuning:'open-d',hits:8,targets:10,extra:1,meanAbsMs:60}));
assert.deepEqual(S.noteStats('open-d')[2],{attempts:2,correct:1,hints:1});
const s=S.stats();assert.equal(s.attempts,2);assert.equal(s.correct,1);assert.equal(s.hints,1);assert.equal(s.hits,8);assert.equal(s.target,10);
const backup=S.exportData();assert.equal(S.importData(backup).added,0);assert.throws(()=>S.importData({...backup,records:[{...backup.records[0],tuning:'bad'}]}));assert.equal(S.read().length,3);
S.clear();assert.equal(S.read().length,0);assert.equal(S.importData({...backup,records:[...backup.records,backup.records[0]]}).added,3);assert.equal(S.read().length,3);assert.equal(mem.get('other-progress'),'keep');
console.log('Passed: 900 exact fret positions, '+overlayChecks+' scale/arpeggio maps, '+checks+' fret questions, '+earChecks+' listening questions, 576 form cases, rhythm matching and storage/backup.');
