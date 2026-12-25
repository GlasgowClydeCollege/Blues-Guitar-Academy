(()=>{'use strict';
const M=window.BGAMastery,H=M.H,D=window.BGA_HARMONY_DATA,S=window.BGAMasteryStore,A=new window.BGAMasteryAudio(),$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>$(id).value,range=()=>v('fretRange').split(',').map(Number),key=()=>+v('fretKey'),tuning=()=>D.tunings.find(t=>t.id===v('fretTuning'));
let mode='explore',selected=null,question=null,answered=false,correct=false,wrongId=null,sessionN=0,sessionCorrect=0,deck=[],roundSize=12,started=0,challengeDone=false,request=0;
$('fretTuning').innerHTML=D.tunings.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');$('fretTuning').value=D.tunings.some(t=>t.id===q.get('tuning'))?q.get('tuning'):'open-g';
$('fretKey').innerHTML=M.NAMES.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');$('fretKey').value=q.has('key')&&/^\d+$/.test(q.get('key'))&&+q.get('key')<12?q.get('key'):'7';
const qualities=Object.entries(H.QUAL).map(([k,x])=>'<option value="'+k+'">'+esc(x.name)+'</option>').join('');$('fretChordQuality').innerHTML=qualities;$('fretDrillChord').innerHTML=qualities;$('fretChordQuality').value='maj';$('fretDrillChord').value='maj';
$('fretVoice').innerHTML=window.BGAGuitar.VOICES.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('');$('fretVoice').value='biscuit';
function updateContext(){const t=tuning();$('fretTuningSummary').innerHTML='<strong>'+esc(t.name)+'</strong> · strings 6 → 1: '+esc(t.midi.map(M.midiName).join(' · '));const k=H.keyFor(key(),false);$('fretHarmony').href='harmony-lab.html?'+new URLSearchParams({fifths:String(k.fifths),mode:'major',tuning:t.id});}
function showHeat(){const stats=S.noteStats(tuning().id);$('fretHeat').innerHTML=M.NAMES.map((n,i)=>{const x=stats[i],pct=x?.attempts?Math.round(x.correct/x.attempts*100):null;return '<div class="note-heat '+(pct===null?'':pct>=80?'good':pct>=50?'mid':'weak')+'"><strong>'+esc(n)+'</strong><span>'+(pct===null?'Not yet tried':pct+'% · '+x.attempts+' tries')+'</span></div>';}).join('');}
function renderBoard(focusId=null){
 const t=tuning(),[lo,hi]=range(),width=hi-lo+1,map=M.overlay(t,[lo,hi],key(),v('fretOverlay'),v('fretChordQuality'));
 const targets=new Set(question?.targets||[]),octaveIds=new Set(mode==='explore'&&selected?M.octaves(t,[lo,hi],selected).map(p=>p.id):[]);if(question?.mode==='name'&&answered)targets.add(question.anchor.id);
 $('fretStringLabels').innerHTML='<div>Fret</div>'+t.midi.slice().reverse().map((n,i)=>'<div>'+esc(M.midiName(n))+' '+(i+1)+'</div>').join('');
 const frets=Array.from({length:width},(_,i)=>lo+i);
 let html=frets.map(f=>'<div class="mastery-fret-number '+([3,5,7,9,12,15,17,19,21,24].includes(f)?'inlay':'')+'">'+(f===0?'Open':f)+'</div>').join('');
 for(let s=1;s<=6;s++)for(const f of frets){const p=map.find(x=>x.string===s&&x.fret===f),active=mode==='explore'?selected?.id===p.id:question?.anchor?.id===p.id,solved=mode==='quiz'&&answered&&targets.has(p.id),wrong=mode==='quiz'&&answered&&p.id===wrongId;
 const visible=mode==='explore'||solved||wrong||(mode==='quiz'&&answered&&active),inScale=p.shown,lab=v('fretLabels'),label=visible?(mode==='explore'?(lab==='degrees'?p.degree:lab==='both'?esc(p.spelling)+'<small>'+esc(p.degree)+'</small>':p.spelling):M.NAMES[p.pc]):(active?'●':'·');
 let cls=mode==='explore'?(p.root?'root':inScale?'scale':'outside'):'unknown';if(active)cls+=' anchor';if(octaveIds.has(p.id))cls+=' octave-map';if(solved)cls+=' right';if(wrong)cls+=' wrong';
 const aria='String '+s+', fret '+f+(visible?', '+p.name:'')+(active?', marked note':'')+(solved?', correct location':'');
 html+='<div class="mastery-fret-cell '+(s>=4?'wound ':'')+(f===0?'nut':'')+'"><button type="button" class="'+cls+'" data-pos="'+p.id+'" aria-label="'+esc(aria)+'" '+(mode==='quiz'&&answered?'aria-disabled="true"':'')+'>'+label+'</button></div>';}
 const g=$('fretMap');g.style.gridTemplateColumns='repeat('+width+', minmax(50px, 1fr))';g.style.width=Math.max(0,50*width)+'px';g.innerHTML=html;
 const buttons=[...g.querySelectorAll('button')];buttons.forEach(b=>{
  b.onclick=()=>clickPosition(b.dataset.pos);
  b.onkeydown=e=>{const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!d)return;e.preventDefault();const [s,f]=b.dataset.pos.split(':').map(Number),id=M.clamp(s+d[0],1,6)+':'+M.clamp(f+d[1],lo,hi);buttons.find(x=>x.dataset.pos===id)?.focus();};
 });
 if(focusId)buttons.find(b=>b.dataset.pos===focusId)?.focus();
 $('fretHear').disabled=!selected||mode==='quiz'&&!answered;
}
function detail(p){const t=tuning(),oct=M.octaves(t,range(),p);$('fretDetail').textContent='String '+p.string+' · fret '+p.fret+' · '+p.name+' · degree '+H.DEGREES[M.mod(p.pc-key())]+' of '+M.NAMES[key()]+'. Exact octave locations in this range: '+(oct.length?oct.map(n=>'S'+n.string+'/F'+n.fret+' ('+n.name+')').join(', '):'none')+'.';}
async function hear(){if(!selected||mode==='quiz'&&!answered)return;const token=++request;try{const res=await A.play([selected.midi],v('fretVoice'),{simultaneous:true});if(res&&request===token)$('fretDetail').textContent+=' · Sample audition.';}catch(e){if(token===request)$('fretDetail').textContent='Audio unavailable: '+e.message+'. The visual pitch map is still available.';}}
function clickPosition(id){
 const p=M.rangePositions(tuning(),range()).find(x=>x.id===id);if(!p)return;
 if(mode==='explore'){selected=p;renderBoard(id);detail(p);if($('fretListen').checked)hear();return;}
 if(!question||answered||question.mode==='name')return;
 selected=p;wrongId=question.targets.includes(id)?null:id;finish(question.targets.includes(id),false,id);
}
function newRound(){
 A.cancel();question=null;answered=false;challengeDone=false;wrongId=null;selected=null;sessionN=0;sessionCorrect=0;deck=[];if(v('fretExercise')==='all12'){deck=M.shuffle([...new Set(M.rangePositions(tuning(),range()).map(p=>p.pc))]);roundSize=deck.length;}newQuestion();
}
function newQuestion(){
 if(challengeDone){newRound();return;}if(question&&!answered)return;
 A.cancel();selected=null;correct=false;wrongId=null;answered=false;
 const ex=v('fretExercise'),target=ex==='all12'?deck.shift():null;
 question=M.fretQuestion({mode:ex==='all12'?'find':ex,tuning:tuning(),range:range(),key:key(),quality:v('fretDrillChord'),scale:v('fretScale'),targetPc:target??null,adaptive:$('fretAdaptive').checked,stats:S.noteStats(tuning().id)});
 if(!question){$('fretQuestion').textContent='No suitable note exists in this range. Try a wider fret range.';$('fretFeedback').textContent='Choose another range or mode.';$('fretNext').disabled=false;$('fretHint').disabled=true;renderBoard();return;}
 started=performance.now();selected=question.anchor||null;
 $('fretQuestion').textContent=question.prompt;$('fretRound').textContent=ex==='all12'?'12-note challenge · '+(sessionN+1)+' of '+roundSize:'Session · '+sessionCorrect+' / '+sessionN+' unaided correct';
 $('fretFeedback').className='mastery-feedback';$('fretFeedback').textContent='Choose the answer. Revealing a position counts as assisted practice.';$('fretDetail').textContent='Note labels are hidden while this question is active.';
 $('fretNext').disabled=true;$('fretNext').textContent='Next question →';$('fretHint').disabled=false;
 $('fretAnswers').innerHTML=question.mode==='name'?question.options.map(n=>'<button data-answer="'+n+'">'+esc(M.NAMES[n])+'</button>').join(''):'';
 $('fretAnswers').querySelectorAll('button').forEach(b=>b.onclick=()=>finish(+b.dataset.answer===question.answer,false));
 renderBoard();
}
function finish(ok,hint,focusId=null){
 if(!question||answered)return;answered=true;correct=ok&&!hint;sessionN++;if(correct)sessionCorrect++;
 S.add({skill:question.mode,tuning:tuning().id,key:key(),targetPc:question.targetPc,correct:ok,hint,elapsed:Math.max(0,performance.now()-started)});
 $('fretFeedback').className='mastery-feedback '+(correct?'correct':'incorrect');$('fretFeedback').textContent=(hint?'Assisted reveal. ':ok?'Correct. ':'Not quite. ')+question.explanation;
 $('fretAnswers').querySelectorAll('button').forEach(b=>{b.disabled=true;if(+b.dataset.answer===question.answer)b.classList.add('correct');});
 if(!selected||!ok)selected=question.anchor||M.rangePositions(tuning(),range()).find(p=>(question.targets||[]).includes(p.id));
 $('fretNext').disabled=false;$('fretHint').disabled=true;$('fretRound').textContent='Session · '+sessionCorrect+' / '+sessionN+' unaided correct';
 if(v('fretExercise')==='all12'&&!deck.length){challengeDone=true;$('fretNext').textContent='Start another challenge →';$('fretRound').textContent='Challenge complete · '+sessionCorrect+' / '+roundSize+' unaided correct';}
 renderBoard(focusId);if(selected)detail(selected);showHeat();
}
function switchMode(to){mode=to;A.cancel();$('exploreMode').setAttribute('aria-pressed',String(to==='explore'));$('quizMode').setAttribute('aria-pressed',String(to==='quiz'));$('exploreMode').className=to==='explore'?'':'secondary';$('quizMode').className=to==='quiz'?'':'secondary';$('exploreControls').hidden=to!=='explore';$('trainerControls').hidden=to!=='quiz';
 if(to==='quiz')newRound();else{selected=null;question=null;answered=false;$('fretDetail').textContent='Select a position to inspect the note and exact octave relationships.';renderBoard();}}
function update(){A.cancel();selected=null;updateContext();if(mode==='quiz')newRound();else renderBoard();showHeat();}
for(const id of ['fretTuning','fretKey','fretRange'])$(id).onchange=update;
for(const id of ['fretOverlay','fretChordQuality','fretLabels'])$(id).onchange=()=>{renderBoard();if(selected)detail(selected)};
for(const id of ['fretExercise','fretScale','fretDrillChord','fretAdaptive'])$(id).onchange=()=>{if(mode==='quiz')newRound()};
$('fretG').onclick=()=>{$('fretTuning').value='open-g';$('fretKey').value='7';update()};$('fretD').onclick=()=>{$('fretTuning').value='open-d';$('fretKey').value='2';update()};
$('exploreMode').onclick=()=>switchMode('explore');$('quizMode').onclick=()=>switchMode('quiz');$('fretNext').onclick=newQuestion;$('fretHint').onclick=()=>finish(false,true);$('fretHear').onclick=hear;$('fretStop').onclick=()=>{request++;A.cancel()};
$('fretVoice').onchange=()=>A.cancel();document.addEventListener('visibilitychange',()=>{if(document.hidden){request++;A.cancel()}});
update();if(q.get('review')==='1'){switchMode('quiz');}
})();
