(()=>{'use strict';
const M=window.BGAMastery,D=window.BGA_HARMONY_DATA,S=window.BGAMasteryStore,A=new window.BGAMasteryAudio(),$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>$(id).value,tuning=()=>D.tunings.find(t=>t.id===v('earTuning'));
let question=null,heard=false,answered=false,sessionN=0,sessionCorrect=0,hints=0,serial=0,started=0;
$('earKey').innerHTML=M.NAMES.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');$('earKey').value=q.has('key')&&/^\d+$/.test(q.get('key'))&&+q.get('key')<12?q.get('key'):'7';
$('earTuning').innerHTML=D.tunings.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');$('earTuning').value=D.tunings.some(t=>t.id===q.get('tuning'))?q.get('tuning'):'open-g';
$('earVoice').innerHTML=window.BGAGuitar.VOICES.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('');$('earVoice').value='biscuit';
if(['earInterval','earChord','earFunction','earString','earTechnique','earRhythm'].includes(q.get('mode')))$('earMode').value=q.get('mode');
const guides={earInterval:['Count the distance','Foundation drills use thirds, fourths, fifths and octaves. Advanced drills may ascend, descend or sound together.'],earChord:['Listen for quality','Compare the third and seventh; distinguish major, minor, dominant seventh and other chord qualities.'],earFunction:['Anchor your ear','Use the I7 reference to hear how IV7 and V7 relate to the tonic. The question plays only one isolated chord.'],earString:['Compare register','Hear the named highest open-string reference, then listen for the target open-string pitch. This is a relative/register recognition drill, not a test of perfect pitch.'],earTechnique:['Listen to pitch motion','Notice a steady pitch, a smooth rise or fall, or a small repeating pitch variation.'],earRhythm:['Find the pulse','Listen for equal onbeat-offbeat spacing versus the longer-shorter shuffle timing model.']};
function stats(){const mode=v('earMode'),records=S.read().filter(x=>x.skill===mode),s=S.stats(records);$('earSession').textContent='Session · '+sessionCorrect+' / '+sessionN+' unaided correct · '+hints+' reveals';$('earStats').innerHTML=[['Session accuracy',sessionN?Math.round(sessionCorrect/sessionN*100)+'%':'—'],['Saved attempts',s.attempts],['Saved accuracy',s.attempts?Math.round(s.correct/s.attempts*100)+'%':'—']].map(([k,x])=>'<div class="mastery-metric"><span>'+esc(k)+'</span><strong>'+esc(x)+'</strong></div>').join('');}
function buttons(){ $('earAnswers').innerHTML=question.options.map((x,i)=>'<button data-answer="'+i+'" '+(!heard||answered?'disabled':'')+'>'+esc(x)+'</button>').join('');
 $('earAnswers').querySelectorAll('button').forEach(b=>b.onclick=()=>finish(question.options[+b.dataset.answer]===question.answer,false,+b.dataset.answer));}
function generate(){serial++;A.cancel();heard=false;answered=false;started=performance.now();question=M.earQuestion(v('earMode'),v('earLevel'),+v('earKey'),tuning());$('earQuestion').textContent=question.prompt;$('earRound').textContent='Question '+(sessionN+1);$('earFeedback').className='mastery-feedback';$('earFeedback').textContent='Hear the question before choosing an answer.';$('earAudioStatus').textContent='Ready. Press Hear question.';$('earReference').disabled=!question.reference;$('earNext').disabled=true;$('earReveal').disabled=false;$('earGuide').textContent=guides[question.mode][0];$('earExample').textContent=guides[question.mode][1];buttons();stats();}
async function play(ref=false){const id=++serial;$('earAudioStatus').textContent='Preparing existing audio sample…';try{
 const r=question.mode==='earRhythm'&&!ref?await A.rhythm(80,4,question.feel,true):await A.play(ref?question.reference:question.pitches,v('earVoice'),{simultaneous:ref?question.reference?.length>1:question.simultaneous,technique:ref?'':question.technique});
 if(id!==serial||!r)return;$('earAudioStatus').textContent=ref?'Playing isolated reference.':'Playing the question. Replay or answer when ready.';
 if(!ref&&!answered){heard=true;buttons();}
 }catch(e){if(id===serial){$('earAudioStatus').textContent='Audio could not play: '+e.message+'. Try another voice or browser. You can still reveal and study the answer.';}}
}
function finish(ok,hint,selected=-1){if(answered||(!heard&&!hint))return;answered=true;sessionN++;if(ok&&!hint)sessionCorrect++;if(hint)hints++;
 S.add({skill:question.mode,tuning:tuning().id,key:+v('earKey'),correct:ok,hint,elapsed:Math.max(0,performance.now()-started)});
 $('earAnswers').querySelectorAll('button').forEach((b,i)=>{b.disabled=true;if(question.options[i]===question.answer)b.classList.add('correct');else if(i===selected)b.classList.add('incorrect');});
 $('earFeedback').className='mastery-feedback '+(ok&&!hint?'correct':'incorrect');$('earFeedback').textContent=(hint?'Assisted reveal. ':ok?'Correct. ':'Not quite. Correct answer: '+question.answer+'. ')+question.explanation;
 $('earNext').disabled=false;$('earReveal').disabled=true;stats();}
$('earPlay').onclick=()=>play(false);$('earReference').onclick=()=>play(true);$('earNext').onclick=()=>{if(answered)generate()};$('earReveal').onclick=()=>finish(false,true);$('earStop').onclick=()=>{serial++;A.cancel();$('earAudioStatus').textContent='Stopped.'};
$('earVolume').oninput=()=>{const n=+v('earVolume');A.setVolume(n/100);$('earVolumeText').textContent=n+'%'};
for(const id of ['earMode','earLevel','earKey','earTuning'])$(id).onchange=()=>{sessionN=0;sessionCorrect=0;hints=0;generate()};
$('earVoice').onchange=()=>{serial++;A.cancel();$('earAudioStatus').textContent='Voice changed. Hear the question again.';if(!answered){heard=false;buttons()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){serial++;A.cancel();$('earAudioStatus').textContent='Paused in background.'}});
generate();
})();
