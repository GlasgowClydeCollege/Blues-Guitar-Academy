'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),C=require('../js/songbook-core-stage16.js'),D=require('../data/songbook-stage16.json'),A=require('../js/assessment-core-stage15.js');
assert.equal(D.songs.length,12);let count=0;for(const song of D.songs){
 assert(song.printed&&song.source.title&&song.source.year<=1931);assert(song.bars.some(b=>b.lyric));if(song.source.file)assert(fs.existsSync(path.join(__dirname,'..',song.source.file)));
 for(const tuning of ['g','d'])for(const mode of ['easy','slide']){
  const r=C.translate(song,tuning,mode);assert.equal(r.length,song.lengthBeats);const all=song.bars.flatMap(b=>b.events);
  assert.equal(r.events.length,all.length);assert(r.events.every((e,i)=>e.beat===all[i].beat&&e.duration===all[i].duration&&e.tie===all[i].tie&&e.pitch===(all[i].pitch===null?null:all[i].pitch+r.delta)));
  for(const e of r.events)if(e.pitch!==null){assert.equal(r.tuning.pitches[6-e.position.s]+e.position.f,e.pitch);assert(e.position.f>=0&&e.position.f<=22)}
  for(const e of r.events)assert.equal(C.at(r,e.beat).event.beat,e.beat);
  const full=C.range(r,1,r.bars.length);assert.equal(full.start,0);assert(Math.abs(full.end-r.length)<.00001);
  const from=r.bars[Math.min(1,r.bars.length-1)].start,to=full.end;const slice=C.audibleSlice(r,from,to);assert(slice.every(e=>e.pitch!==null&&e.beat>=from&&e.beat+e.duration<=to+.00001));
  const tie=r.events.find(e=>e.tie);if(tie)assert(r.joined.every(e=>!e.tie));assert(C.textTab(r).includes(song.title));assert(C.textTab(r).includes('Bar '+r.bars.length));count++;
 }
}
const data={'data/songs.json':require('../data/songs.json'),'data/interactive-lessons.json':require('../data/interactive-lessons.json'),'data/lessons.json':require('../data/lessons.json')},window={BGASongbook16:D,BGA_DATA:data};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/songbook-catalogue-stage16.js'),'utf8'),{window});
const ctx=A.context(require('../data/teaching-stage3.json'),data);assert.equal(ctx.catalogue.size,237);for(const song of D.songs){const entry=ctx.catalogue.get('catalogue:'+song.id);assert.equal(entry.type,'Playable historical song');assert(entry.href.includes(song.id))}
const s=structuredClone(D.songs[0]);s.bars[0].events[0].tie=true;assert.throws(()=>C.validate(s));
console.log('12 historical song editions × 2 tunings × 2 fingerings = '+count+' note-preserving variants; source note/rest durations, fret pitches, seek, tie consolidation, range clipping and repertoire integration passed.');
