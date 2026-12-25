(()=>{'use strict';
const M=window.BGAMastery,H=M.H,D=window.BGA_HARMONY_DATA,S=window.BGAMasteryStore,A=new window.BGAMasteryAudio(),$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>$(id).value,bpm=()=>+v('rhythmBpm');
const tunes=D.tunings.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');
for(const id of ['rhythmTuning','formTuning']){$(id).innerHTML=tunes;$(id).value=D.tunings.some(t=>t.id===q.get('tuning'))?q.get('tuning'):'open-g';}
$('formKey').innerHTML=M.NAMES.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');$('formKey').value=q.has('key')&&/^\d+$/.test(q.get('key'))&&+q.get('key')<12?q.get('key'):'7';$('formVoice').innerHTML=window.BGAGuitar.VOICES.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('');
let run=null,loading=false,serial=0,frame=0,bar=0,formQ=null,formAnswered=false,formStarted=0;
function drawDiagrams(){for(const [id,feel] of [['straightDiagram','straight'],['shuffleDiagram','shuffle']]){$(id).innerHTML=M.clickSchedule(60,4,feel,true).events.map(e=>'<i class="'+(e.sub?'':'pulse')+'" data-label="'+(e.sub?'&amp;':e.beat+1)+'" style="--pos:'+(e.t/4*100)+'%"></i>').join('');}}
$('rhythmBeats').innerHTML=[1,2,3,4].map(n=>'<div class="rhythm-beat">'+n+'</div>').join('');
const dots=()=>[...$('rhythmBeats').children];
function disable(on){for(const id of ['rhythmBpm','rhythmFeel','rhythmTargets','rhythmBars','rhythmGuide','rhythmTuning'])$(id).disabled=on;$('rhythmStart').disabled=on;$('tapPad').disabled=!run;}
function stop(message='Stopped. Incomplete challenge not saved.'){serial++;loading=false;run=null;cancelAnimationFrame(frame);A.cancel();disable(false);dots().forEach(e=>e.classList.remove('on'));$('rhythmStatus').textContent=message;}
function results(res){$('tapResult').innerHTML=[['Matched',res.hits+' / '+res.targets],['Missed',res.missed],['Extra taps',res.extra],['Mean absolute offset',res.meanAbsMs===null?'—':res.meanAbsMs+' ms'],['Mean signed offset',res.meanSignedMs===null?'—':(res.meanSignedMs>0?'+':'')+res.meanSignedMs+' ms']].map(([name,val])=>'<div class="mastery-metric"><span>'+name+'</span><strong>'+esc(val)+'</strong></div>').join('');}
function finish(){if(!run)return;const r=run,result=M.assessTaps(r.targets,r.taps,r.window);S.add({skill:'tap',tuning:r.tuning,targets:result.targets,hits:result.hits,extra:result.extra,meanAbsMs:result.meanAbsMs,meanSignedMs:result.meanSignedMs});
 stop('Challenge complete · '+result.hits+' matched, '+result.missed+' missed, '+result.extra+' extra. Estimated offsets shown below. Saved to Stage 9 progress.');$('rhythmProgress').style.width='100%';results(result);}
function tick(){if(!run)return;const now=A.time,t=now-run.start,beat=run.beat;
 if(t>=run.duration+run.window){finish();return;}
 if(t<0){const k=Math.floor((now-run.countStart)/beat);dots().forEach((d,i)=>d.classList.toggle('on',i===Math.max(0,k)%4));$('rhythmStatus').textContent='Count-in · '+Math.min(4,Math.max(1,k+1))+' / 4';}
 else{const n=Math.floor(t/beat);dots().forEach((d,i)=>d.classList.toggle('on',i===n%4));$('rhythmProgress').style.width=(M.clamp(t/run.duration,0,1)*100)+'%';$('rhythmStatus').textContent='Bar '+Math.min(run.bars,Math.floor(n/4)+1)+' / '+run.bars+' · beat '+(n%4+1)+' · '+run.taps.length+' taps';}
 frame=requestAnimationFrame(tick);
}
async function start(){
 if(run||loading)return;stop('Preparing timing click…');const id=serial;loading=true;disable(true);
 try{await A.readyClicks();if(id!==serial)return;const beat=60/bpm(),bars=+v('rhythmBars'),feel=v('rhythmFeel'),sub=v('rhythmTargets')==='sub',targets=M.tapTargets(bpm(),bars,feel,sub),shortest=sub?beat*(feel==='shuffle'?1/3:.5):beat,window=Math.min(.18,shortest*.43),countStart=A.time+.08,startTime=countStart+beat*4,duration=bars*4*beat;
  run={start:startTime,countStart,beat,bars,duration,targets,taps:[],window,tuning:v('rhythmTuning')};loading=false;disable(true);$('rhythmProgress').style.width='0%';$('tapResult').innerHTML='';
  for(let n=0;n<4;n++)A.scheduleClick(countStart+n*beat,n===0,0);
  M.clickSchedule(bpm(),bars*4,feel,sub&&$('rhythmGuide').checked).events.forEach(e=>A.scheduleClick(startTime+e.t,e.accent,e.sub));
  $('rhythmStatus').textContent='Count-in · prepare to tap.';$('tapPad').focus();frame=requestAnimationFrame(tick);
 }catch(e){if(id===serial)stop('Cannot play timing cue: '+e.message+'. Try another browser.');}
}
function tap(){if(!run)return;const t=A.time-run.start;if(t< -run.window||t>run.duration+run.window)return;run.taps.push(t);}
$('tapPad').onpointerdown=e=>{if(e.button!==undefined&&e.button!==0)return;e.preventDefault();tap();};
$('tapPad').onkeydown=e=>{if((e.code==='Space'||e.key==='Enter')&&!e.repeat){e.preventDefault();tap();}};
$('tapPad').onclick=e=>{if(e.detail===0)tap();}; // accessibility activation; pointer taps handled on down
$('rhythmStart').onclick=start;$('rhythmStop').onclick=()=>stop();$('rhythmBpm').oninput=()=>{$('rhythmBpmText').textContent=bpm()+' BPM';};
async function compare(feel){stop('Timing challenge stopped.');const id=serial;try{const r=await A.rhythm(bpm(),4,feel,true);if(id===serial&&r)$('compareStatus').textContent='Playing four beats of '+feel+' subdivisions at '+bpm()+' BPM.';}catch(e){if(id===serial)$('compareStatus').textContent=e.message;}}
$('hearStraight').onclick=()=>compare('straight');$('hearShuffle').onclick=()=>compare('shuffle');$('stopCompare').onclick=()=>{stop('Audio stopped.');$('compareStatus').textContent='Stopped.'};
const form=()=>{const f=H.form(v('formType')==='quick');if(v('formEnding')==='resolve')f[11]=0;return f;};
const chords=()=>H.blues(M.NAMES[+v('formKey')],false,true);
function renderForm(reset=true){if(reset){formQ=null;formAnswered=false;$('formQuestion').hidden=true;$('formFeedback').textContent='';$('formGrid').hidden=false;$('formHear').disabled=false;$('formQuiz').textContent='New bar challenge';}
 const f=form(),c=chords();
 $('formGrid').innerHTML=f.map((n,i)=>'<button class="blues-bar '+(n===1?'iv':n===2?'v':'')+'" data-bar="'+i+'" aria-pressed="'+(i===bar)+'"><span>Bar '+(i+1)+' · '+esc(c[n].roman)+'</span><strong>'+esc(c[n].label)+'</strong></button>').join('');
 $('formGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>{bar=+b.dataset.bar;renderForm(false)});
 const chord=c[f[bar]];$('formDetail').textContent='Reference bar '+(bar+1)+' · '+chord.roman+' · '+chord.label+' · '+chord.tones.map(x=>x.name).join(' · ')+'.';
 $('formEarLink').href='ear-training-studio.html?'+new URLSearchParams({mode:'earFunction',key:v('formKey'),tuning:v('formTuning')});const key=+v('formKey'),style=key===2?'slow-d':key===4?'texas-e':key===9?'boogie-a':'shuffle-g';$('formJam').href='backing-band.html?'+new URLSearchParams({key:String(key),tuning:v('formTuning'),style});
}
async function hearChord(tonic=false){if(formQ&&!formAnswered&&!tonic)return;stop('Timing challenge stopped.');const id=serial,idx=tonic?0:form()[bar],p=48+(+v('formKey'))+[0,5,7][idx];try{const r=await A.play(H.QUAL['7'].ints.map(n=>p+n),v('formVoice'),{simultaneous:true});if(id===serial&&r)$('formFeedback').textContent='Playing one isolated '+chords()[idx].label+' chord.';}catch(e){if(id===serial)$('formFeedback').textContent=e.message;}}
function quiz(){if(formQ&&!formAnswered)return;if(run||loading)stop('Timing challenge stopped.');else A.cancel();formQ=M.formQuestion(+v('formKey'),v('formType')==='quick',v('formEnding')==='resolve');formAnswered=false;formStarted=performance.now();$('formGrid').hidden=true;$('formHear').disabled=true;$('formQuiz').disabled=true;$('formQuestion').hidden=false;$('formPrompt').textContent=formQ.prompt;$('formDetail').textContent='Reference chart hidden while the challenge is active.';$('formFeedback').textContent='Choose I7, IV7 or V7.';
 $('formAnswers').innerHTML=formQ.options.map((n,i)=>'<button data-answer="'+i+'">'+n+'</button>').join('');
 $('formAnswers').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(formAnswered)return;formAnswered=true;const ok=formQ.options[+b.dataset.answer]===formQ.answer;S.add({skill:'form',tuning:v('formTuning'),key:+v('formKey'),correct:ok,hint:false,elapsed:Math.max(0,performance.now()-formStarted)});$('formAnswers').querySelectorAll('button').forEach(x=>{x.disabled=true;if(formQ.options[+x.dataset.answer]===formQ.answer)x.classList.add('correct');else if(x===b)x.classList.add('incorrect');});$('formFeedback').textContent=(ok?'Correct. ':'Not quite. ')+formQ.explanation;bar=formQ.bar-1;$('formGrid').hidden=false;$('formHear').disabled=false;$('formQuiz').disabled=false;$('formQuiz').textContent='Another challenge';renderForm(false);});}
$('formHear').onclick=()=>hearChord(false);$('formTonic').onclick=()=>hearChord(true);$('formQuiz').onclick=quiz;
for(const id of ['formKey','formType','formEnding','formTuning'])$(id).onchange=()=>{if(run||loading)stop('Timing challenge stopped.');else A.cancel();$('formQuiz').disabled=false;bar=0;renderForm()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('Paused in background. Incomplete timing challenge not saved.')});
drawDiagrams();renderForm();
})();
