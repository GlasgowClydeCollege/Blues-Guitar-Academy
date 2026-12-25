'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),root=path.join(__dirname,'..');
const A=require('../js/accessibility-core-stage12.js'),data=JSON.parse(fs.readFileSync(path.join(root,'data/interactive-lessons.json'))),written=JSON.parse(fs.readFileSync(path.join(root,'data/lessons.json')));
const win={localStorage:{getItem:()=>null,setItem:()=>{}}};
assert.deepEqual(A.prefs({size:200,theme:'dark',compact:true,spacing:true,motion:'reduce'}),{size:200,theme:'dark',compact:true,spacing:true,motion:'reduce'});
assert.deepEqual(A.prefs({size:999,theme:'bad',compact:'true',spacing:1,motion:0}),A.defaults);
const el={dataset:{}};A.apply(el,{size:150,theme:'cream',motion:'reduce'});assert.equal(el.dataset.bgaSize,'150');assert.equal(el.dataset.bgaTheme,'cream');
assert(A.write(win,'x',{}));const bad={get localStorage(){throw Error('blocked')}};assert(!A.write(bad,'x',{}));assert.equal(A.read(bad,'x',42),42);
let events=0;for(const lesson of data){const rows=A.studyRows(lesson);assert.equal(rows.length,lesson.events.length);for(let i=0;i<rows.length;i++){const e=lesson.events[i],r=rows[i];events++;assert(r.position);assert(r.duration);if(lesson.recordingAligned)assert(r.position.includes('seconds'));else if(lesson.approximate)assert(r.position.includes('unmeasured'));else assert(r.position.startsWith('Bar '));if(e.notes.length)for(let j=0;j<e.notes.length;j++){const note=e.notes[j];assert(r.notes[j].startsWith('String '+note.s));assert(r.notes[j].includes('fret '+note.f));assert(r.notes[j].includes(lesson.stringsLowToHigh[6-note.s]));}else assert(r.notes[0].includes('No '));}}
assert.equal(data.length,173);assert.equal(written.length,34);assert(written.every(x=>Array.isArray(x.steps)&&x.steps.length));
const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'js/harmony-data-stage8.js'),'utf8'),sandbox);
const tunings=sandbox.window.BGA_HARMONY_DATA.tunings;
for(const tuning of tunings)for(const skill of ['notes','locations','octaves','intervals','chords','rhythm']){let qs=A.worksheet(tuning,skill);assert.equal(qs.length,8);assert(qs.every(x=>x.question&&x.answer));if(skill==='octaves')assert.equal(qs[0].answer,'Fret 12');if(skill==='locations')assert.equal(qs[0].answer,'Fret 2');}
assert.equal(A.worksheet(tunings.find(x=>x.id==='open-g'),'notes')[0].answer,'D');assert.equal(A.worksheet(tunings.find(x=>x.id==='open-d-minor'),'notes')[3].answer,'A');
for(const minutes of [5,10,20])for(const t of tunings)for(const level of ['beginner','intermediate'])for(const approach of ['read','silent','listen']){const p={minutes,tuning:t.name,level,approach},tasks=A.planTasks(p);assert.equal(tasks.reduce((n,t)=>n+t.minutes,0),minutes);assert(tasks.every(task=>fs.existsSync(path.join(root,task.href.split('?')[0]))));}
const backup={version:1,plan:{settings:{tuning:'Open D',minutes:20,level:'beginner',approach:'read'},done:[0,2,2,5],notes:'Keep relaxed'}};
assert.deepEqual(A.importPlan(backup).done,[0,2]);assert.throws(()=>A.importPlan({version:2,plan:{}}));assert.equal(A.planState({notes:'x'.repeat(5000)}).notes.length,4000);
console.log('Stage 12 core:',data.length,'tab studies,',events,'existing events,',written.length,'written lessons; 288 worksheet questions; 108 study plans; preference and backup validation passed.');
