/* Music-theory reference calculations. No melody, timed arrangement, or new music is generated. */
(function(root){
'use strict';
const mod=(n,m=12)=>(n%m+m)%m, LET=['C','D','E','F','G','A','B'], NAT=[0,2,4,5,7,9,11], NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const MAJOR=['C♭','G♭','D♭','A♭','E♭','B♭','F','C','G','D','A','E','B','F♯','C♯'];
const CIRCLE=[0,1,2,3,4,5,6,-5,-4,-3,-2,-1];
const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],harmonic:[0,2,3,5,7,8,11],majorPent:[0,2,4,7,9],minorPent:[0,3,5,7,10],blues:[0,3,5,6,7,10]};
const QUAL={
 maj:{name:'Major',suffix:'',ints:[0,4,7]},min:{name:'Minor',suffix:'m',ints:[0,3,7]},'7':{name:'Dominant seventh',suffix:'7',ints:[0,4,7,10]},maj7:{name:'Major seventh',suffix:'maj7',ints:[0,4,7,11]},min7:{name:'Minor seventh',suffix:'m7',ints:[0,3,7,10]},dim:{name:'Diminished',suffix:'dim',ints:[0,3,6]},aug:{name:'Augmented',suffix:'aug',ints:[0,4,8]},sus2:{name:'Suspended second',suffix:'sus2',ints:[0,2,7]},sus4:{name:'Suspended fourth',suffix:'sus4',ints:[0,5,7]},'5':{name:'Power chord',suffix:'5',ints:[0,7]},m7b5:{name:'Half-diminished seventh',suffix:'m7♭5',ints:[0,3,6,10]},dim7:{name:'Diminished seventh',suffix:'dim7',ints:[0,3,6,9]},minMaj7:{name:'Minor-major seventh',suffix:'m(maj7)',ints:[0,3,7,11]},augMaj7:{name:'Augmented major seventh',suffix:'maj7♯5',ints:[0,4,8,11]}
};
const ROMAN=['I','II','III','IV','V','VI','VII'],DEGREES=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const pc=s=>{const m=String(s).trim().match(/^([A-Ga-g])([#♯b♭𝄪𝄫x]*)$/u);if(!m)return null;let n=NAT[LET.indexOf(m[1].toUpperCase())];for(const a of m[2])n+=a==='#'||a==='♯'?1:a==='b'||a==='♭'?-1:a==='x'||a==='𝄪'?2:-2;return mod(n)};
function spell(p,letter){const i=typeof letter==='number'?mod(letter,7):LET.indexOf(letter);if(i<0)return NAMES[mod(p)];const d=mod(p-NAT[i]+6)-6;return LET[i]+(d>0?'♯'.repeat(d):'♭'.repeat(-d));}
function degreeSpell(tonic,interval,degree){return spell(pc(tonic)+interval,LET.indexOf(tonic[0])+degree);}
function scale(tonic,kind='major'){
 const ints=SCALES[kind]||SCALES.major;const steps=({majorPent:[0,1,2,4,5],minorPent:[0,2,3,4,6],blues:[0,2,3,4,4,6]})[kind]||[0,1,2,3,4,5,6];
 // The blue note is spelled as a flattened fifth, not a raised fourth.
 return ints.map((n,i)=>({name:degreeSpell(tonic,n,steps[i]),pc:mod(pc(tonic)+n),degree:DEGREES[n],interval:n}));
}
function keyInfo(fifths,minor=false){
 fifths=Math.max(-7,Math.min(7,Number.isFinite(+fifths)?Math.round(+fifths):0));const major=MAJOR[fifths+7],rel=scale(major)[5].name,tonic=minor?rel:major;
 const sig=fifths>0?['F','C','G','D','A','E','B'].slice(0,fifths).map(n=>n+'♯'):['B','E','A','D','G','C','F'].slice(0,-fifths).map(n=>n+'♭');
 return {fifths,major,relativeMinor:rel,tonic,pc:pc(tonic),minor,signature:sig,signatureText:fifths?Math.abs(fifths)+(fifths>0?' sharp':' flat')+(Math.abs(fifths)===1?'':'s'):'No sharps or flats',scale:scale(tonic,minor?'minor':'major')};
}
function keyFor(p,minor=false,prefer){const choices=MAJOR.map((_,i)=>keyInfo(i-7,minor)).filter(k=>k.pc===mod(p));return choices.find(k=>k.tonic===prefer)||choices.sort((a,b)=>Math.abs(a.fifths)-Math.abs(b.fifths))[0];}
function rels(key){
 const fourth=key.scale[3].name,fifth=key.scale[4].name;return {relative:keyInfo(key.fifths,!key.minor),parallel:keyFor(key.pc,!key.minor,key.tonic),fourth:keyFor(pc(fourth),key.minor,fourth),fifth:keyFor(pc(fifth),key.minor,fifth),fourthName:fourth,fifthName:fifth};
}
function chord(tonic,quality,roman=''){
 const q=QUAL[quality];if(!q)return null;const letterSteps=quality==='sus2'?[0,1,4]:quality==='sus4'?[0,3,4]:quality==='5'?[0,4]:[0,2,4,6];
 return {root:tonic,pc:pc(tonic),quality,roman,label:tonic+q.suffix,tones:q.ints.map((n,i)=>({name:degreeSpell(tonic,n,letterSteps[i]),pc:mod(pc(tonic)+n),interval:n,degree:DEGREES[n]}))};
}
function diatonic(tonic,kind='major',seventh=false){
 const s=scale(tonic,kind),out=[];
 for(let i=0;i<7;i++){const indices=seventh?[0,2,4,6]:[0,2,4],notes=indices.map(n=>s[(i+n)%7]),ints=notes.map(n=>mod(n.pc-notes[0].pc));const qual=Object.keys(QUAL).find(k=>String(QUAL[k].ints)===String(ints));if(!qual)throw Error('Unrecognized harmony: '+ints);
  let r=ROMAN[i],q=qual;if(['min','min7','minMaj7','dim','dim7','m7b5'].includes(q))r=r.toLowerCase();if(q==='dim')r+='°';else if(q==='dim7')r+='°7';else if(q==='m7b5')r+='ø7';else if(q==='aug')r+='+';else if(q==='augMaj7')r+='+maj7';else if(q==='7'||q==='min7')r+='7';else if(q==='maj7')r+='maj7';else if(q==='minMaj7')r+='(maj7)';
  out.push(chord(notes[0].name,q,r));
 }return out;
}
function blues(tonic,minor=false,sevenths=true){return [chord(tonic,minor?(sevenths?'min7':'min'):(sevenths?'7':'maj'),minor?(sevenths?'i7':'i'):(sevenths?'I7':'I')),chord(degreeSpell(tonic,5,3),minor?(sevenths?'min7':'min'):(sevenths?'7':'maj'),minor?(sevenths?'iv7':'iv'):(sevenths?'IV7':'IV')),chord(degreeSpell(tonic,7,4),sevenths?'7':'maj',sevenths?'V7':'V')];}
function form(quick=false){return [0,quick?1:0,0,0,1,1,0,0,2,1,0,2];}
function matches(shape,tuning,ch){const f=shape.frets;if(!Array.isArray(f)||f.length!==6||f.some(x=>!Number.isInteger(x)||x< -1||x>24))return false;const want=new Set(ch.tones.map(n=>n.pc)),p=new Set(f.flatMap((x,i)=>x===-1?[]:[mod(tuning.midi[i]+x)]));return p.size===want.size&&[...p].every(x=>want.has(x));}
function shapeDetails(shape,tuning,ch){
 const pitches=shape.frets.flatMap((f,i)=>f<0?[]:[{string:6-i,fret:f,midi:tuning.midi[i]+f,name:ch.tones.find(n=>n.pc===mod(tuning.midi[i]+f))?.name||NAMES[mod(tuning.midi[i]+f)]}]);
 const bass=pitches.slice().sort((a,b)=>a.midi-b.midi)[0],inversion=ch.tones.findIndex(n=>n.pc===mod(bass.midi));const sound=shape.frets.filter(f=>f>=0),slide=sound.every(f=>f===sound[0]);
 return {...shape,pitches,bass,inversion,slide,barreFret:slide?sound[0]:null};
}
function findShapes(tuning,ch,library,limit=5){
 const stored=(library.chords[tuning.id+':'+ch.pc+':'+ch.quality]||[]).filter(s=>matches(s,tuning,ch)),seen=new Set(),out=[];
 const add=s=>{const k=s.frets.join(',');if(!seen.has(k)&&matches(s,tuning,ch)){seen.add(k);out.push(shapeDetails(s,tuning,ch));}};
 // Prefer verified preexisting voicings, also include a complete straight-across shape if present.
 for(let f=0;f<=12;f++){const allowed=new Set(ch.tones.map(t=>t.pc)),frets=tuning.midi.map(p=>allowed.has(mod(p+f))?f:-1);add({frets});}
 stored.forEach(add);
 if(out.length<3){
  const candidates=[],wanted=new Set(ch.tones.map(n=>n.pc));const options=tuning.midi.map(p=>[-1,...Array.from({length:13},(_,i)=>i).filter(f=>wanted.has(mod(p+f)))]);
  function rec(i,fs,lo,hi){if(i===6){if(!matches({frets:fs},tuning,ch))return;const sounding=fs.flatMap((f,j)=>f>=0?[tuning.midi[j]+f]:[]),first=Math.min(...sounding),count=sounding.length;
    const score=(mod(first)===ch.pc?0:7)+(hi===-1?0:hi-lo)*2+(6-count)*1.3+(lo===99?0:lo)*.35+(hi===-1?0:hi)*.05;
    candidates.push({frets:fs.slice(),score});return;}
   for(const f of options[i]){const l=f>0?Math.min(lo,f):lo,h=f>0?Math.max(hi,f):hi;if(l!==99&&h-l>4)continue;fs.push(f);rec(i+1,fs,l,h);fs.pop();}
  }rec(0,[],99,-1);candidates.sort((a,b)=>a.score-b.score);candidates.slice(0,20).forEach(add);
 }
 return out.sort((a,b)=>Number(b.slide)-Number(a.slide)||Number(a.inversion!==0)-Number(b.inversion!==0)||Math.max(...a.frets)-Math.max(...b.frets)).slice(0,limit);
}
function transpose(chordText,from,to,flats=false){
 const source=String(chordText).trim(),delta=mod(to-from);if(!source)return {result:'',unknown:[]};const unknown=[];
 // Accept chord symbols only (not melody or notation). Preserve separators and suffixes.
 const result=source.split(/([\s,|;]+)/).map(tok=>{if(!tok||/^[\s,|;]+$/.test(tok))return tok;
  const m=tok.match(/^([A-G](?:[#♯b♭])?)(m\(maj7\)|maj7[#♯]5|maj7|min7|m7[b♭]5|dim7|dim|aug|sus2|sus4|add9|m7|m|7|9|11|13|6|5)?(?:\/([A-G](?:[#♯b♭])?))?$/u);if(!m){unknown.push(tok);return tok;}
  const names=flats?['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  return names[mod(pc(m[1])+delta)]+(m[2]||'')+(m[3]?'/'+names[mod(pc(m[3])+delta)]:'');
 }).join('');return {result,unknown};
}
function capo(tuningPc,targetPc){return mod(targetPc-tuningPc);}
root.BGAHarmony={mod,LET,NAMES,MAJOR,CIRCLE,SCALES,QUAL,ROMAN,DEGREES,pc,spell,degreeSpell,scale,keyInfo,keyFor,rels,chord,diatonic,blues,form,matches,shapeDetails,findShapes,transpose,capo};
})(typeof window!=='undefined'?window:globalThis);
