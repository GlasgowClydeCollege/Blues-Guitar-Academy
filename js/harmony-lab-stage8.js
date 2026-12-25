(()=>{'use strict';
const H=window.BGAHarmony,D=window.BGA_HARMONY_DATA,$=s=>document.getElementById(s),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>$(id).value,keys=H.NAMES.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');
const OPEN={'open-g':[7,false],'open-d':[2,false],'open-d-minor':[2,true],'open-e':[4,false],'open-a':[9,false]};
let fifths=q.has('fifths')&&/^-?\d+$/.test(q.get('fifths'))?H.keyInfo(+q.get('fifths')).fifths:1,system=['major-blues','minor-blues','major','minor','harmonic'].includes(q.get('system'))?q.get('system'):q.get('mode')==='minor'?'minor-blues':'major-blues',minor=system.includes('minor')||system==='harmonic',selectedChord=null,shapes=[],shapeIndex=0,currentKey=null,tuning=null,sampler=new window.BGAGuitar.Sampler(),token=0;
const sysMinor=s=>s==='minor-blues'||s==='minor'||s==='harmonic',sysScale=s=>s==='harmonic'?'harmonic':sysMinor(s)?'minor':'major';
$('labSystem').value=system;if(q.get('quality')==='3')$('labQuality').value='3';$('labTuning').innerHTML=D.tunings.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');
$('labTuning').value=D.tunings.some(t=>t.id===q.get('tuning'))?q.get('tuning'):'open-g';
for(const id of ['exploreRoot','transposeFrom','transposeTo','capoTarget'])$(id).innerHTML=keys;
$('exploreQuality').innerHTML=Object.entries(H.QUAL).map(([k,x])=>'<option value="'+esc(k)+'">'+esc(x.name)+'</option>').join('');
$('harmonyVoice').innerHTML=BGAGuitar.VOICES.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('');
$('harmonyVoice').value='biscuit';$('transposeTo').value='2';$('transposeSpelling').value='sharp';
function syncLinks(){const p=new URLSearchParams({fifths:String(fifths),mode:minor?'minor':'major',tuning:tuning.id});$('labCircle').href='circle-of-fifths.html?'+p;$('labQuiz').href='harmony-practice.html?'+p;
 const style=minor?'minor-d':currentKey.pc===2?'slow-d':currentKey.pc===4?'texas-e':currentKey.pc===9?'boogie-a':'shuffle-g';
 $('labJam').href='backing-band.html?'+new URLSearchParams({tuning:tuning.id,key:String(currentKey.pc),style});$('labRiffs').href='riff-library.html?'+new URLSearchParams({tuning:tuning.id==='standard'?'Standard':tuning.name});
 try{p.set('system',system);p.set('quality',v('labQuality'));history.replaceState(null,'','harmony-lab.html?'+p);}catch{}
}
function mainChords(){const seventh=v('labQuality')==='7';return system.endsWith('blues')?H.blues(currentKey.tonic,minor,seventh):H.diatonic(currentKey.tonic,sysScale(system),seventh);}
function card(c,i){return '<button type="button" data-chord="'+i+'" aria-pressed="'+(selectedChord?.pc===c.pc&&selectedChord?.quality===c.quality)+'"><small>'+esc(c.roman)+'</small><strong>'+esc(c.label)+'</strong><small>'+esc(c.tones.map(n=>n.name).join(' · '))+'</small></button>';}
function pitchStrip(scale){return scale.map(n=>'<span>'+esc(n.name)+'<small>'+esc(n.degree)+'</small></span>').join('');}
function renderMain(resetChord=true){
 minor=sysMinor(system);currentKey=H.keyInfo(fifths,minor);tuning=D.tunings.find(t=>t.id===v('labTuning'))||D.tunings[1];
 $('labKey').innerHTML=H.MAJOR.map((_,i)=>{const x=H.keyInfo(i-7,minor);return '<option value="'+x.fifths+'">'+esc(x.tonic+(minor?' minor':' major')+' · '+x.signatureText)+'</option>'}).join('');$('labKey').value=String(fifths);
 $('labSignature').textContent=currentKey.signatureText+(currentKey.signature.length?' · '+currentKey.signature.join(' '):'');$('labStrings').textContent=tuning.strings.join(' – ');
 $('labOpen').textContent=OPEN[tuning.id]?H.NAMES[OPEN[tuning.id][0]]+(OPEN[tuning.id][1]?' minor':' major'):'E–A–D–G–B–E';
 $('labScale').innerHTML=pitchStrip(H.scale(currentKey.tonic,sysScale(system)));
 $('labSystemNote').textContent=system==='major-blues'?'Major blues uses major triads or dominant sevenths. I7 and IV7 are borrowed relative to the diatonic major scale; they contain a flat seventh.':system==='minor-blues'?'Common minor blues uses minor i/iv and a major or dominant V. The V introduces the raised seventh of harmonic minor.':system==='harmonic'?'Harmonic minor raises scale degree 7 by a semitone, creating a major dominant and a diminished leading-tone chord. Its key signature is still the natural minor signature.':'Diatonic chords are built by stacking alternate notes from the selected scale. Roman numerals identify scale degree and chord quality.';
 const chords=mainChords();if(resetChord||!selectedChord){selectedChord=chords[0];shapeIndex=0;}
 $('labChords').innerHTML=chords.map(card).join('');$('labChords').querySelectorAll('button').forEach(b=>b.onclick=()=>{chooseChord(chords[+b.dataset.chord]);});
 renderExplorer();renderForm();renderCapo();renderTransposeFunctions();syncLinks();
}
function chooseChord(ch){selectedChord=ch;shapeIndex=0;renderExplorer();$('labChords').innerHTML=mainChords().map(card).join('');$('labChords').querySelectorAll('button').forEach(b=>b.onclick=()=>chooseChord(mainChords()[+b.dataset.chord]));}
function diagram(s){
 const f=s.frets,sounding=f.filter(x=>x>0),low=sounding.length?Math.min(...sounding):1,high=sounding.length?Math.max(...sounding):1,from=low<=1?1:low,rows=Math.max(3,high-from+1);
 let out='<div class="chord-diagram"><div></div>'+tuning.strings.map((n,i)=>'<div class="diagram-label">'+(6-i)+'<br>'+esc(n)+'</div>').join('');
 out+='<div class="diagram-label">open</div>'+f.map(x=>'<div class="diagram-fret open '+(x<0?'mute':x===0?'on':'')+'">'+(x<0?'×':x===0?'○':'')+'</div>').join('');
 for(let j=0;j<rows;j++){const fret=from+j;out+='<div class="diagram-label">'+fret+'</div>'+f.map(x=>'<div class="diagram-fret '+(fret===1?'nut ':'')+(s.slide&&x===fret?'barre':'')+'">'+(x===fret?'<i></i>':'')+'</div>').join('');}return out+'</div>';
}
function renderExplorer(){
 token++;sampler.stopAll();const ch=selectedChord;$('exploreRoot').value=String(ch.pc);$('exploreQuality').value=ch.quality;$('exploreTitle').textContent=ch.label+' · '+H.QUAL[ch.quality].name;$('exploreTones').innerHTML=ch.tones.map(n=>'<span>'+esc(n.name)+' · '+esc(n.degree)+'</span>').join('');
 shapes=H.findShapes(tuning,ch,D,5);shapeIndex=Math.min(shapeIndex,Math.max(0,shapes.length-1));
 $('voicingGrid').innerHTML=shapes.length?shapes.map((s,i)=>'<article class="voicing-card '+(i===shapeIndex?'chosen':'')+'"><h4>'+ (s.slide?(s.barreFret===0?'Open strings':'Straight slide · fret '+s.barreFret):'Fretted voicing')+'</h4>'+diagram(s)+'<p class="voicing-text">'+s.frets.map(x=>x<0?'x':x).join(' · ')+'</p><p class="voicing-note">Bass: '+esc(s.bass.name)+' · '+(s.inversion===0?'root position':s.inversion===1?'first inversion':s.inversion===2?'second inversion':'third inversion')+'<br>'+esc(s.pitches.map(n=>n.name).join(' · '))+'</p><button data-voicing="'+i+'" class="'+(i===shapeIndex?'':'secondary')+'" aria-pressed="'+(i===shapeIndex)+'">'+(i===shapeIndex?'Selected':'Select shape')+'</button></article>').join(''):'<p>No compact complete voicing was found in the search range.</p>';
 $('voicingGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>{shapeIndex=+b.dataset.voicing;renderExplorer()});
 $('hearChord').disabled=!shapes.length;$('voicingNote').textContent='All displayed voicings contain every chord pitch class. x means mute or omit; 0 means open. Straight slide means all selected sounding strings share one fret; skip every muted string. Fretted shapes are theoretical compact voicings, not a guarantee of comfortable fingering.';
 $('chordStatus').textContent='Select a shape, then hear one isolated chord through the existing sample engine (not a real multi-string recording).';
 $('moreChords').hidden=!D.qualities.some(x=>x.id===ch.quality);$('moreChords').href='chord-reference.html?'+new URLSearchParams({tuning:tuning.id,root:String(ch.pc),quality:ch.quality});
 renderFretboard();
}
function renderFretboard(){
 const ch=selectedChord,shape=shapes[shapeIndex],sc=H.scale(currentKey.tonic,v('harmonyScaleType')==='key'?sysScale(system):v('harmonyScaleType')),overlay=v('harmonyOverlay'),degrees=$('harmonyDegrees').checked;
 let html=Array.from({length:25},(_,i)=>'<div class="harmony-fret-num '+([3,5,7,9,12,15,17,19,21,24].includes(i)?'inlay':'')+'">'+(i===0?'Open':i)+'</div>').join('');
 $('harmonyFretLabels').innerHTML='<div>Fret</div>'+tuning.strings.slice().reverse().map((n,i)=>'<div>'+esc(n)+' · '+(i+1)+'</div>').join('');
 for(let s=5;s>=0;s--)for(let f=0;f<=24;f++){const pitch=H.mod(tuning.midi[s]+f),ct=ch.tones.find(n=>n.pc===pitch),st=sc.find(n=>n.pc===pitch),active=shape?.frets[s]===f,hasChord=ct&&overlay!=='scale',hasScale=st&&overlay!=='chord',name=ct&&hasChord?ct.name:st&&hasScale?st.name:H.NAMES[pitch],label=degrees?(hasChord?ct.degree:hasScale?st.degree:name):name;
 html+='<div class="harmony-fret-cell '+(s<=2?'wound ':'')+(f===0?'nut':'')+'"><button type="button" class="'+(hasScale?'scale ':'')+(hasChord?'chord ':'')+(pitch===ch.pc&&overlay!=='scale'||pitch===currentKey.pc&&overlay!=='chord'?'root ':'')+(active?'voicing':'')+'" data-string="'+s+'" data-fret="'+f+'" aria-label="'+esc('String '+(6-s)+', fret '+f+', '+name+(ct?', chord '+ct.degree:'')+(st?', scale '+st.degree:''))+'">'+esc(label)+'</button></div>';}
 $('harmonyFretboard').innerHTML=html;$('harmonyFretboard').querySelectorAll('button').forEach(b=>b.onclick=()=>{const s=+b.dataset.string,f=+b.dataset.fret,n=H.mod(tuning.midi[s]+f),ct=ch.tones.find(x=>x.pc===n),st=sc.find(x=>x.pc===n);$('harmonyFretInfo').textContent='String '+(6-s)+' · fret '+f+' · sounding '+(ct?.name||st?.name||H.NAMES[n])+(ct?' · chord degree '+ct.degree:'')+(st?' · scale degree '+st.degree:'');});
}
function renderForm(){
 const ch=H.blues(currentKey.tonic,minor,v('labQuality')==='7'),bars=H.form(v('bluesForm')==='quick');if(v('bluesEnding')==='resolve')bars[11]=0;
 $('bluesChart').innerHTML=bars.map((b,i)=>'<button class="blues-bar '+(b===1?'iv':b===2?'v':'')+'" data-bar="'+b+'" aria-label="'+esc('Reference bar '+(i+1)+', '+ch[b].label+', inspect chord')+'"><span>Bar '+(i+1)+' · '+esc(ch[b].roman)+'</span><strong>'+esc(ch[b].label)+'</strong></button>').join('');
 $('bluesChart').querySelectorAll('button').forEach(b=>b.onclick=()=>{chooseChord(ch[+b.dataset.bar]);$('chordExplorer').scrollIntoView({block:'start',behavior:'smooth'});});
 $('bluesChartNote').textContent=(minor?'One possible minor-blues reference: i / iv with major V. Many minor blues forms differ, including a ♭VI or other turnaround.':'A frequently used major-blues reference. The quick change places IV in the second bar.')+' Select a bar to inspect its chord; the chart is not a timed player.';
 const open=OPEN[tuning.id];
 $('slidePositions').innerHTML=open?ch.map(c=>{const f=H.mod(c.pc-open[0]),has=c.quality===(open[1]?'min':'maj');return '<div><span>'+esc(c.roman+' · '+c.label)+'</span><strong>Fret '+f+'</strong><span>'+esc(H.NAMES[c.pc]+(open[1]?' minor':' major')+' open-tuning triad'+(has?'':' (not full '+c.label+')'))+'</span></div>'}).join(''):'<div><span>Standard tuning</span><strong>Use shapes</strong><span>No automatic full straight-across I–IV–V triads.</span></div>';
 $('slideNote').textContent=open?'Fret numbers refer to the original nut, with no capo. A full straight slide in '+tuning.name+' yields a '+(open[1]?'minor':'major')+' triad only (unless selected strings omit a tone); seventh chords and different qualities need additional fretted or selectively picked notes.':'Use a root-position or inversion shape in the chord explorer. For slide, select only strings containing the intended chord tones.';
}
function renderCapo(){
 const open=OPEN[tuning.id],target=+v('capoTarget');
 if(!open){$('capoOutput').innerHTML='<strong>Standard tuning</strong>Choose an open tuning to calculate the capo fret for a matching open chord.';return;}
 const n=H.capo(open[0],target),name=H.NAMES[target]+(open[1]?' minor':' major');
 $('capoOutput').innerHTML='<strong>'+ (n===0?'No capo needed':'Capo at fret '+n)+'</strong>'+esc(tuning.name+' → sounding '+name)+'<br><span class="small">Relative I / IV / V positions: 0 / 5 / 7. Physical fret wires: '+n+' / '+(n+5)+' / '+(n+7)+'.'+(n>5?' Consider a different tuning or fretted voicings to preserve fret range.':'')+'</span>';
}
function renderTransposeFunctions(){
 const k=H.keyFor(+v('transposeTo'),minor),ch=H.blues(k.tonic,minor,v('labQuality')==='7');$('transposeFunctions').innerHTML=ch.map(c=>'<article><small>'+esc(c.roman)+'</small><strong>'+esc(c.label)+'</strong><small>'+esc(c.tones.map(n=>n.name).join(' · '))+'</small></article>').join('');
}
function transposition(){const r=H.transpose(v('transposeInput'),+v('transposeFrom'),+v('transposeTo'),v('transposeSpelling')==='flat');$('transposeOutput').textContent=r.result?(r.result+(r.unknown.length?' · Not recognized (left unchanged): '+r.unknown.join(', '):'')):'Enter at least one chord symbol.';}
function setTargetDefaults(){const k=H.keyInfo(fifths,sysMinor(system));$('transposeFrom').value=String(k.pc);$('capoTarget').value=String(k.pc);}
$('labSystem').onchange=()=>{const old=H.keyInfo(fifths,minor);system=v('labSystem');const n=H.keyFor(old.pc,sysMinor(system),old.tonic);fifths=n.fifths;setTargetDefaults();renderMain();};
$('labKey').onchange=()=>{fifths=+v('labKey');setTargetDefaults();renderMain();};$('labTuning').onchange=()=>renderMain(false);$('labQuality').onchange=()=>renderMain();
function preset(f,t){fifths=f;system='major-blues';$('labSystem').value=system;$('labTuning').value=t;setTargetDefaults();renderMain();}
$('labG').onclick=()=>preset(1,'open-g');$('labD').onclick=()=>preset(2,'open-d');
function customChord(){const name=H.NAMES[+v('exploreRoot')],ch=H.chord(name,v('exploreQuality'));if(ch)chooseChord(ch);}
$('exploreRoot').onchange=customChord;$('exploreQuality').onchange=customChord;
for(const id of ['harmonyOverlay','harmonyScaleType','harmonyDegrees'])$(id).onchange=renderFretboard;
$('bluesForm').onchange=renderForm;$('bluesEnding').onchange=renderForm;$('capoTarget').onchange=renderCapo;$('transposeTo').onchange=()=>{renderTransposeFunctions();if(v('transposeInput'))transposition();};$('transposeFrom').onchange=()=>{if(v('transposeInput'))transposition();};$('transposeSpelling').onchange=()=>{if(v('transposeInput'))transposition();};$('transposeBtn').onclick=transposition;
$('hearChord').onclick=async()=>{const current=++token,shape=shapes[shapeIndex],voice=v('harmonyVoice');if(!shape)return;sampler.stopAll();$('chordStatus').textContent='Loading existing guitar sample…';try{const buffer=await sampler.prepare(voice);if(current!==token)return;const time=sampler.time+.04,volume=1/Math.sqrt(shape.pitches.length);for(const n of shape.pitches)sampler.playNote(buffer,{pitches:[n.midi]},time,1.4,volume);$('chordStatus').textContent='Playing '+selectedChord.label+' once · '+sampler.sourceName(voice)+'.';}catch(e){$('chordStatus').textContent=e.message+' Visual chord reference remains available.';}};
$('stopChord').onclick=()=>{token++;sampler.stopAll();$('chordStatus').textContent='Stopped.';};$('harmonyVoice').onchange=()=>{token++;sampler.stopAll();};document.addEventListener('visibilitychange',()=>{if(document.hidden){token++;sampler.stopAll();}});
setTargetDefaults();renderMain();
})();
