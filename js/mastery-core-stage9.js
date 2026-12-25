/* Stage 9 — untimed fretboard and isolated listening drills. All pitches are theory/drill targets. */
(function(root){
'use strict';
const H=root.BGAHarmony,mod=H.mod,NAMES=H.NAMES;
const INTERVALS=['Unison','Minor second','Major second','Minor third','Major third','Perfect fourth','Tritone','Perfect fifth','Minor sixth','Major sixth','Minor seventh','Major seventh','Octave'];
const SKILLS={find:'Find notes',name:'Name notes',octave:'Octave relationships',interval:'Interval positions',chord:'Chord tones',scale:'Scale membership',earInterval:'Hear intervals',earChord:'Hear chord quality',earFunction:'Hear I / IV / V',earTechnique:'Hear pitch movement',earRhythm:'Hear straight / shuffle',earString:'Hear open strings',form:'12-bar reference',tap:'Timing taps'};
const shuffle=(a,rng=Math.random)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const pick=(a,rng=Math.random)=>a[Math.floor(rng()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const midiName=n=>NAMES[mod(n)]+(Math.floor(n/12)-1);
const keyOf=p=>p.string+':'+p.fret;
function positions(tuning,from=0,to=24){
 from=clamp(Math.round(from),0,24);to=clamp(Math.round(to),from,24);
 const out=[];for(let s=6;s>=1;s--)for(let f=from;f<=to;f++){const midi=tuning.midi[6-s]+f;out.push({string:s,fret:f,midi,pc:mod(midi),name:midiName(midi),id:s+':'+f});}return out;
}
function rangePositions(tuning,range){return positions(tuning,range[0],range[1]);}
function targetSet(tuning,range,pc){return rangePositions(tuning,range).filter(p=>p.pc===mod(pc));}
function octaves(tuning,range,anchor){return rangePositions(tuning,range).filter(p=>Math.abs(p.midi-anchor.midi)===12);}
function overlay(tuning,range,key,kind,quality){
 const tonic=NAMES[mod(key)],sc=kind==='chromatic'?null:(kind==='arpeggio'?H.chord(tonic,quality||'maj').tones:H.scale(tonic,kind==='allNotes'?'major':kind));
 return rangePositions(tuning,range).map(p=>{const tone=sc?.find(n=>n.pc===p.pc);return {...p,shown:!sc||!!tone,root:p.pc===key,degree:tone?.degree||H.DEGREES[mod(p.pc-key)],spelling:tone?.name||NAMES[p.pc]};});
}
function choice(answer,distractors,rng=Math.random,limit=4){return shuffle([answer,...shuffle([...new Set(distractors.filter(x=>x!==answer))],rng).slice(0,limit-1)],rng);}
function weakTarget(list,stats,rng=Math.random){
 // Laplace-smoothed error rate plus exploration. Never excludes unattempted notes.
 const weights=list.map(n=>{const s=stats?.[n]||{attempts:0,correct:0};return 0.65+2*(s.attempts-s.correct+1)/(s.attempts+2)+1/(s.attempts+1);});
 let x=rng()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){x-=weights[i];if(x<0)return list[i];}return list.at(-1);
}
function fretQuestion({mode,tuning,range,key,quality='maj',scale='blues',targetPc=null,stats={},adaptive=false},rng=Math.random){
 const all=rangePositions(tuning,range),pcs=[...new Set(all.map(p=>p.pc))];if(!all.length)return null;
 const pc=targetPc!==null&&pcs.includes(targetPc)?targetPc:adaptive?weakTarget(pcs,stats,rng):pick(pcs,rng);
 let anchor,targets,interval,chord,tones;
 switch(mode){
 case 'name':
  anchor=pick(all.filter(p=>p.pc===pc),rng);return {mode,anchor,answer:pc,options:choice(pc,Array.from({length:12},(_,i)=>i),rng),targetPc:pc,prompt:'Name the marked note (pitch class).',explanation:`String ${anchor.string}, fret ${anchor.fret} sounds ${anchor.name}. Enharmonic equivalents share the same pitch class.`};
 case 'octave':{
  const eligible=all.filter(p=>octaves(tuning,range,p).length);if(!eligible.length)return null;anchor=pick(eligible,rng);targets=octaves(tuning,range,anchor);return {mode,anchor,targets:targets.map(keyOf),targetPc:anchor.pc,prompt:'Select a note exactly one octave above or below the marked note.',explanation:`An octave is 12 semitones. ${anchor.name} → ${targets.map(p=>'S'+p.string+' F'+p.fret+' '+p.name).join(' / ')}.`};}
 case 'interval':{
  interval=pick([2,3,4,5,6,7,10,12],rng);
  const eligible=all.filter(p=>all.some(n=>n.midi===p.midi+interval));if(!eligible.length)return null;anchor=pick(eligible,rng);targets=all.filter(p=>p.midi===anchor.midi+interval);return {mode,anchor,targets:targets.map(keyOf),targetPc:targets[0].pc,prompt:'Find a '+INTERVALS[interval].toLowerCase()+' above the marked note (exact pitch).',explanation:INTERVALS[interval]+' = '+interval+' semitones; target '+targets[0].name+'.'};}
 case 'chord':
  chord=H.chord(NAMES[key],quality);tones=chord.tones.filter(n=>pcs.includes(n.pc));if(!tones.length)return null;
  const tone=pick(tones,rng);targets=all.filter(n=>n.pc===tone.pc);return {mode,targets:targets.map(keyOf),targetPc:tone.pc,prompt:'Find the '+tone.degree+' of '+chord.label+'.',explanation:tone.name+' is chord degree '+tone.degree+' of '+chord.label+'. All marked locations contain that pitch class.'};
 case 'scale':{
  const sc=H.scale(NAMES[key],scale),tone=pick(sc.filter(n=>pcs.includes(n.pc)),rng);if(!tone)return null;targets=all.filter(n=>n.pc===tone.pc);return {mode,targets:targets.map(keyOf),targetPc:tone.pc,prompt:'Locate scale degree '+tone.degree+' of '+NAMES[key]+' '+({minorPent:'minor pentatonic',majorPent:'major pentatonic',blues:'minor blues',major:'major',minor:'natural minor',harmonic:'harmonic minor'}[scale]||scale)+'.',explanation:tone.name+' is degree '+tone.degree+'; every marked position is an acceptable octave.'};}
 default: targets=all.filter(p=>p.pc===pc);return {mode:'find',targets:targets.map(keyOf),targetPc:pc,prompt:'Find '+NAMES[pc]+' anywhere in the selected fret range.',explanation:targets.length+' position'+(targets.length===1?'':'s')+' contain '+NAMES[pc]+'. Choose any octave.'};
 }
}
const ROOT_NAMES=H.NAMES;
function earQuestion(mode,level,key,tuning,rng=Math.random){
 const base=pick([48,50,52,55,57,59],rng);
 if(mode==='earInterval'){
  const ints=level==='advanced'?[1,2,3,4,5,6,7,8,9,10,11,12]:[3,4,5,7,12];
  const int=pick(ints,rng),direction=level==='advanced'?pick([1,-1,0],rng):1;
  const start=direction===-1?base+12:base,pitches=direction===0?[base,base+int]:[start,start+direction*int];
  return {mode,answer:INTERVALS[int],options:choice(INTERVALS[int],ints.map(n=>INTERVALS[n]),rng),pitches,simultaneous:direction===0,prompt:'Which interval do you hear?'+(direction===0?' (Notes sound together.)':direction<0?' (Descending.)':' (Ascending.)'),reference:[pitches[0]],explanation:INTERVALS[int]+' spans '+int+' semitones. Notes: '+pitches.map(midiName).join(' → ')+'.'};
 }
 if(mode==='earChord'){
  const qualities=level==='advanced'?['maj','min','dim','7','maj7','min7']:['maj','min','7','min7'];
  const quality=pick(qualities,rng),q=H.QUAL[quality],root=base;
  return {mode,answer:q.name,options:choice(q.name,qualities.map(k=>H.QUAL[k].name),rng),pitches:q.ints.map(n=>root+n),simultaneous:true,prompt:'Identify the quality of this isolated chord.',reference:[root],explanation:q.name+' contains '+q.ints.map(n=>midiName(root+n)).join(', ')+'. It is a close-position sampled drill, not a recorded guitar strum.'};
 }
 if(mode==='earFunction'){
  const ch=H.blues(NAMES[key],false,true),n=pick([0,1,2],rng),r=48+key,x=ch[n],root=r+[0,5,7][n];
  return {mode,answer:x.roman,options:['I7','IV7','V7'],pitches:H.QUAL['7'].ints.map(n=>root+n),simultaneous:true,reference:H.QUAL['7'].ints.map(n=>r+n),prompt:'Which isolated chord function in '+NAMES[key]+' blues did you hear? Hear the I7 reference if needed.',explanation:x.label+' is '+x.roman+' in '+NAMES[key]+' blues. The root is '+[0,5,7][n]+' semitones above the tonic.'};
 }
 if(mode==='earTechnique'){
  const techniques=['Steady note','Ascending slide','Descending slide','Vibrato'],tech=pick(techniques,rng);
  return {mode,answer:tech,options:shuffle(techniques,rng),pitches:tech==='Ascending slide'?[base,base+4]:tech==='Descending slide'?[base+4,base]:[base],technique:tech,prompt:'Identify the pitch movement in the isolated sampled note.',reference:[base],explanation:tech+'. The sample-rate motion approximates this technique; it is not an actual artist technique recording.'};
 }
 if(mode==='earRhythm'){
  const feel=pick(['Straight','Shuffle'],rng);return {mode,answer:feel,options:['Straight','Shuffle'],feel:feel.toLowerCase(),prompt:'Are the mechanical clicks evenly divided, or long–short?',explanation:feel==='Straight'?'Straight subdivisions divide a beat equally (1:1).':'A simple shuffle timing model places the offbeat at two thirds of the beat (2:1). Real swing ratios vary.'};
 }
 // Recognise a sounding open-string note by hearing a named reference and comparing.
 const s=pick([1,2,3,4,5,6],rng),p=tuning.midi[6-s],notes=[...new Set(tuning.midi.map(midiName))],answer=midiName(p);
 return {mode:'earString',answer,options:choice(answer,notes,rng),pitches:[p],reference:[tuning.midi[5]],prompt:'Name the sounding open-string pitch in '+tuning.name+'. The reference is string 1 ('+midiName(tuning.midi[5])+').',explanation:'The target is '+answer+'. String '+s+' has that pitch in '+tuning.name+'. Other open strings may share a note name in another octave.'};
}
function clickSchedule(bpm,beatCount,feel='straight',subdivide=true){
 const beat=60/clamp(+bpm||80,35,220),out=[];for(let i=0;i<beatCount;i++){out.push({t:i*beat,accent:i%4===0,beat:i,sub:0});if(subdivide)out.push({t:(i+(feel==='shuffle'?2/3:.5))*beat,accent:false,beat:i,sub:1});}return {events:out,duration:beatCount*beat,beat};
}
function tapTargets(bpm,bars,feel,subdivide){return clickSchedule(bpm,bars*4,feel,subdivide).events.map(e=>e.t);}
function assessTaps(targets,taps,windowSec=.18){
 const candidates=[];targets.forEach((t,i)=>taps.forEach((x,j)=>{const offset=x-t;if(Math.abs(offset)<=windowSec)candidates.push({i,j,offset});}));
 candidates.sort((a,b)=>Math.abs(a.offset)-Math.abs(b.offset));const usedT=new Set(),usedP=new Set(),hits=[];
 for(const c of candidates)if(!usedT.has(c.i)&&!usedP.has(c.j)){usedT.add(c.i);usedP.add(c.j);hits.push(c);}
 return {targets:targets.length,hits:hits.length,missed:targets.length-hits.length,extra:taps.length-hits.length,meanAbsMs:hits.length?Math.round(hits.reduce((a,c)=>a+Math.abs(c.offset),0)/hits.length*1000):null,meanSignedMs:hits.length?Math.round(hits.reduce((a,c)=>a+c.offset,0)/hits.length*1000):null};
}
function formQuestion(key,quick,resolve,rng=Math.random){
 const f=H.form(quick);if(resolve)f[11]=0;const b=pick(Array.from({length:12},(_,i)=>i),rng);const c=H.blues(NAMES[key],false,true),ch=c[f[b]];
 return {mode:'form',bar:b+1,prompt:'In this '+(quick?'quick-change':'common')+' 12-bar reference, which function belongs in bar '+(b+1)+'?',answer:ch.roman,options:['I7','IV7','V7'],explanation:'Reference bar '+(b+1)+' is '+ch.roman+' ('+ch.label+'). Other blues forms and actual backing recordings may differ.'};
}
root.BGAMastery={H,NAMES,INTERVALS,SKILLS,shuffle,pick,choice,mod,clamp,midiName,keyOf,positions,rangePositions,targetSet,octaves,overlay,weakTarget,fretQuestion,earQuestion,clickSchedule,tapTargets,assessTaps,formQuestion};
})(typeof window!=='undefined'?window:globalThis);
