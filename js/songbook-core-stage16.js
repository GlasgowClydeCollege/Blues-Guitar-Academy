'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BGASongCore16=api})(typeof window==='undefined'?globalThis:window,()=>{
 const TUNINGS={g:{name:'Open G',notes:['D2','G2','D3','G3','B3','D4'],pitches:[38,43,50,55,59,62],root:7},d:{name:'Open D',notes:['D2','A2','D3','F♯3','A3','D4'],pitches:[38,45,50,54,57,62],root:2}};
 const NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],pc=p=>((p%12)+12)%12;
 const note=p=>NAMES[pc(p)]+(Math.floor(p/12)-1);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),eps=1e-5;
 function validate(song){
  if(!song?.id||!song.title||!song.source?.year||song.source.year>1931||!song.bars?.length||!Number.isFinite(song.lengthBeats))throw Error('Invalid historical score.');
  let pos=0,previous=null;
  song.bars.forEach((bar,i)=>{
   if(bar.number!==i+1||Math.abs(bar.start-pos)>eps||!bar.events.length)throw Error('Invalid measure start.');
   const start=pos;
   for(const e of bar.events){
    if(!Number.isFinite(e.duration)||e.duration<=0||Math.abs(e.beat-pos)>eps||e.bar!==bar.number||e.pitch!==null&&(!Number.isInteger(e.pitch)||e.pitch<24||e.pitch>100))throw Error('Invalid score event.');
    if(e.tie&&(!previous||previous.pitch!==e.pitch||e.pitch===null))throw Error('Invalid tie.');
    pos+=e.duration;previous=e;
   }
   if(Math.abs(pos-start-bar.duration)>eps)throw Error('Measure length mismatch.');
  });
  if(Math.abs(song.lengthBeats-pos)>eps)throw Error('Score length mismatch.');
  return song;
 }
 function translate(song,tuning,mode){
  validate(song);const t=TUNINGS[tuning];if(!t||!['easy','slide'].includes(mode))throw Error('Choose tuning and fingering.');
  let delta=(t.root-pc(song.root)+18)%12-6;
  const flat=song.bars.flatMap(b=>b.events),pitches=flat.filter(e=>e.pitch!==null).map(e=>e.pitch+delta);
  // Keep the written intervals and transposed octave consistent across the entire tune.
  // No new melody, fills or harmony are introduced.
  if(Math.max(...pitches)>83)delta-=12;
  if(Math.min(...flat.filter(e=>e.pitch!==null).map(e=>e.pitch+delta))<38)delta+=12;
  let previous=null,previousPitch=null;
  const events=flat.map(e=>{
   if(e.pitch===null){previous=null;previousPitch=null;return {...e,pitch:null,position:null}}
   const pitch=e.pitch+delta;
   const choices=t.pitches.map((p,i)=>({s:6-i,f:pitch-p})).filter(x=>x.f>=0&&x.f<=22);
   if(!choices.length)throw Error('Pitch exceeds the teaching fretboard.');
   const cost=x=>mode==='easy'?x.f*2+(x.s>3?2:0)+(previous?Math.abs(previous.s-x.s)*.3:0):
    (x.f===0?1:0)+(x.f>15?5:0)+x.f*.15+(previous?(previous.s===x.s?Math.abs(previous.f-x.f)*.15:3+Math.abs(previous.f-x.f)*.25):0);
   const position=e.tie&&previous?previous:choices.sort((a,b)=>cost(a)-cost(b)||a.f-b.f||a.s-b.s)[0];
   const slideFrom=e.slur&&previous&&previous.s===position.s&&previousPitch!==null?previousPitch:null;previous=position;previousPitch=pitch;return {...e,pitch,position,slideFrom};
  });
  const joined=[];
  for(const e of events){
   const p=joined.at(-1);
   if(e.tie&&p&&p.pitch===e.pitch&&Math.abs(p.beat+p.duration-e.beat)<eps)p.duration+=e.duration;
   else joined.push({...e});
  }
  const byBar=song.bars.map(b=>({...b,events:events.filter(e=>e.bar===b.number)}));
  const sections=song.sections||[{label:'Whole printed stanza',start:1,end:song.bars.length}];
  return {song,tuning:t,mode,delta,events,joined,bars:byBar,sections,length:song.lengthBeats};
 }
 function range(score,start,end){
  start=Math.round(clamp(Number(start)||1,1,score.bars.length));end=Math.round(clamp(Number(end)||score.bars.length,start,score.bars.length));
  return {start:score.bars[start-1].start,end:score.bars[end-1].start+score.bars[end-1].duration,first:start,last:end};
 }
 function at(score,beat){
  const b=clamp(beat,0,Math.max(0,score.length-eps));let lo=0,hi=score.events.length-1;
  while(lo<hi){const mid=Math.floor((lo+hi+1)/2);if(score.events[mid].beat<=b+eps)lo=mid;else hi=mid-1}
  return {index:lo,event:score.events[lo],bar:score.events[lo].bar};
 }
 function audibleSlice(score,start,end){
  return score.joined.filter(e=>e.pitch!==null&&e.beat+e.duration>start+eps&&e.beat<end-eps).map(e=>({...e,beat:Math.max(start,e.beat),slideFrom:start>e.beat+eps?null:e.slideFrom,duration:Math.min(end,e.beat+e.duration)-Math.max(start,e.beat)})).filter(e=>e.duration>eps);
 }
 function textTab(score){
  let lines=[score.song.title+' — '+score.tuning.name,score.song.source.title,'Vocal melody reduction; ~ = continuation, s = selected source slur on same string, R = rest. Duration shown in quarter-note beats.',''];
  for(const b of score.bars){
   const cols=b.events.map(e=>{const num=e.pitch===null?'R':(e.tie?'~':e.slideFrom!==null&&e.slideFrom!==undefined?'s':'')+e.position.f;return {e,num,width:Math.max(4,num.length+2,String(+e.duration.toFixed(3)).length+1)}});
   lines.push('Bar '+b.number+'  '+b.lyric);
   for(let s=1;s<=6;s++)lines.push(score.tuning.notes[6-s].padStart(3)+' |'+cols.map(({e,num,width})=>('-'+(e.position?.s===s?num:'-')).padEnd(width,'-')).join('')+'|');
   lines.push('beats '+cols.map(({e,width})=>String(+e.duration.toFixed(3)).padEnd(width,' ')).join(''),'');
  }
  return lines.join('\n');
 }
 return {TUNINGS,validate,translate,range,at,audibleSlice,textTab,note,clamp};
});
