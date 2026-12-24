'use strict';
(()=>{
 const $=s=>document.querySelector(s),all=window.BGA_DATA['data/interactive-lessons.json'],core=window.BGA_DATA['data/lessons.json'];
 const query=new URLSearchParams(location.search),requested=query.get('lesson'),foundation=core.find(x=>x.id===requested);
 const select=$('#lessonSelect'),status=$('#status'),audio=$('#phraseAudio'),tab=$('#tabWrap'),met=$('#tempo'),scrub=$('#seek'),model=$('#guitarVoice'),mode=$('#audioMode');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let lesson=all.find(x=>x.id===requested)||all[0];
 select.innerHTML=all.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join('');
 select.value=lesson.id;const artist=window.BGA_DATA['data/artists.json'].find(x=>x.slug===query.get('artist'));const deckIndex=artist?.riffs.findIndex(r=>r.lessonId===lesson.id)??-1;
 const deckHref=r=>'interactive-lesson.html?lesson='+encodeURIComponent(r.lessonId)+'&artist='+encodeURIComponent(artist.slug)+'&voice='+encodeURIComponent(r.voice||'biscuit');
 select.onchange=()=>{const found=artist?.riffs.find(r=>r.lessonId===select.value);location.href=found?deckHref(found):'interactive-lesson.html?lesson='+encodeURIComponent(select.value)};
 if(!foundation&&deckIndex>=0){const nav=$('#riffContext');nav.hidden=false;nav.innerHTML='<div><strong>'+esc(artist.name)+' · Study '+(deckIndex+1)+' of 8</strong><p class="small"><a href="artist.html?artist='+encodeURIComponent(artist.slug)+'#artist-riffs">Artist’s eight studies</a> · <a href="riff-library.html?artist='+encodeURIComponent(artist.slug)+'">Riff Library</a></p></div><div class="transport">'+(deckIndex>0?'<a class="button secondary" href="'+esc(deckHref(artist.riffs[deckIndex-1]))+'">← Previous</a>':'')+(deckIndex<7?'<a class="button" href="'+esc(deckHref(artist.riffs[deckIndex+1]))+'">Next →</a>':'<a class="button" href="riff-library.html?artist='+encodeURIComponent(artist.slug)+'">Back to library</a>')+'</div>'}
 if(foundation){$('#foundation').hidden=false;$('#foundation').innerHTML='<h1>'+esc(foundation.title)+'</h1><p>'+esc(foundation.detail)+'</p><span class="tag">'+esc(foundation.tuning)+'</span><h2>Step by step</h2><ol>'+foundation.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p><a class="button" href="'+esc(foundation.target)+'">Open practice activity →</a> <a href="courses.html">All lessons</a></p>';if(foundation.relatedTargets){$('#foundation').insertAdjacentHTML('beforeend','<div class="callout"><b>Related interactive tabs (existing Academy exercises)</b><p>These are not transcriptions of the named artist.</p><div class="transport">'+foundation.relatedTargets.map(t=>'<a class="button secondary" href="'+esc(t.href)+'">'+esc(t.title)+'</a>').join('')+'</div><p><a href="artist.html?artist='+encodeURIComponent(foundation.artist)+'">Return to artist profile →</a></p></div>');}$('#player').hidden=true;return;}
 const guitar=window.BGAGuitar, sampler=new guitar.Sampler(), events=guitar.buildTimeline(lesson),total=lesson.lengthBeats;
 let pos=0,tempo=lesson.tempo,active=-1,loop=false,running=false,loading=false,frame=0,timer=0,serial=0,origin=0,anchor=0,index=0,source='silent',samples=null,url=null,volume=.72;
 let glide=.2;
 model.innerHTML=guitar.VOICES.map(v=>'<option value="'+v.id+'">'+esc(v.name)+(guitar.available(v.id)?'':' (local sample required)')+'</option>').join('');
 try{const saved=localStorage.getItem('bga:voice-stage2');if(guitar.VOICES.some(v=>v.id===saved))model.value=saved;}catch{}
 if(guitar.VOICES.some(v=>v.id===lesson.referenceVoice))model.value=lesson.referenceVoice;
 if(guitar.VOICES.some(v=>v.id===query.get('voice')))model.value=query.get('voice');
 const hasDemo=typeof lesson.referenceAudio==='string'&&lesson.referenceAudio.startsWith('assets/audio/riffs/');
 let activeRecording='';
 const recorded=s=>s==='recording'||s==='demo';
 if(hasDemo){
  mode.innerHTML='<option value="demo">Included original phrase audio</option><option value="sample">Sampled guitar · follow tab</option><option value="recording">My matching recording</option><option value="silent">Silent tab practice</option>';
  mode.value='demo';audio.src=lesson.referenceAudio;activeRecording=lesson.referenceAudio;audio.load();
  const box=$('#demoNotice');box.hidden=false;box.innerHTML='<b>New original phrase recording</b><p>Listen to the included Sound-generated phrase and follow the estimated pitch-target cursor. Frets and slide marks are approximate transcriptions, not confirmed fingering. Select Sampled guitar for any of the six existing instrument voices. No artist recording is included.</p><a href="'+esc(lesson.referenceAudio)+'" download>Save this practice phrase</a>';
 }else mode.value='sample';
 if(query.get('mode')==='sample')mode.value='sample';
 const grid=$('#tabGrid'), matrix=[...lesson.stringsLowToHigh].reverse();
 $('#lessonTitle').textContent=lesson.title;$('#lessonDescription').textContent=lesson.description;$('#lessonTuning').textContent=lesson.tuning;
 $('#lessonSource').textContent=lesson.source;$('#tempoValue').textContent=tempo;met.value=tempo;scrub.max=total;
 $('#tips').innerHTML=(lesson.practiceTips||[]).map(t=>'<li>'+esc(t)+'</li>').join('');
 if(lesson.originalTab){$('#originalTab').hidden=false;$('#originalTab').textContent=lesson.originalTab;}
 grid.style.setProperty('--steps',lesson.events.length);
 grid.innerHTML='<div class="tab-row"><div class="tab-string">'+(lesson.recordingAligned?'Time (s)':lesson.approximate?'Step':'Beat')+'</div>'+lesson.events.map((e,i)=>'<div class="bar-number" data-step="'+i+'">'+(lesson.recordingAligned?e.at.toFixed(2):lesson.approximate?i+1:(Math.floor(e.at/4)+1)+':'+(+(e.at%4+1).toFixed(2)))+'</div>').join('')+'</div>'+matrix.map((note,i)=>'<div class="tab-row"><div class="tab-string">'+esc(note)+' · '+(i+1)+'</div>'+lesson.events.map((e,j)=>{const n=e.notes.filter(n=>n.s===i+1);return n.length?'<button type="button" class="tab-note playable" data-step="'+j+'" aria-label="Step '+(j+1)+', string '+(i+1)+', fret '+esc(n.map(n=>n.f).join(' '))+'">'+esc(n.map(n=>n.f+(n.slide?'↗':'')).join(' '))+'</button>':'<span class="tab-note" data-step="'+j+'">—</span>'}).join('')+'</div>').join('');
 const cells=[...grid.querySelectorAll('[data-step]')],playBtn=$('#playBtn');
 function update(p,force=false){
   pos=Math.max(0,Math.min(total,p));scrub.value=pos;$('#progressLabel').textContent=Math.round(pos/total*100)+'%';
   let i=0;while(i<events.length-1&&events[i+1].at<=pos+1e-7)i++;
   if(i===active&&!force)return;active=i;
   cells.forEach(el=>el.classList.toggle('active',Number(el.dataset.step)===i));
   const event=lesson.events[i];$('#currentNote').textContent=(lesson.recordingAligned?'Time '+event.at.toFixed(2)+' s':lesson.approximate?'Step '+(i+1):'Beat '+(+(event.at+1).toFixed(2)))+' · '+(event.notes.length?event.notes.map(n=>'String '+n.s+', fret '+n.f+(n.label?' ('+n.label+')':'')).join(' / '):'Rest or untracked audio');
   const el=grid.querySelector('.bar-number[data-step="'+i+'"]');
   if(el){const rect=el.getBoundingClientRect(),wrap=tab.getBoundingClientRect();tab.scrollLeft=Math.max(0,tab.scrollLeft+rect.left-wrap.left-tab.clientWidth*.42);}
 }
 function showVoice(){
   const v=guitar.VOICES.find(v=>v.id===model.value);
   $('#voiceDescription').textContent=v.detail+' '+(sampler.has(v.id)?sampler.sourceName(v.id)+'.':'No sample yet. Import your own isolated note.');
   $('#customSampleInfo').textContent=sampler.custom.has(v.id)?'Your local sample is active for this voice (this session only).':'Use the included sound, or load a real isolated note you recorded.';
 }
 function clock(){
   if(source==='sample')return origin+Math.max(0,sampler.time-anchor)*tempo/60;
   if(recorded(source))return Number.isFinite(audio.duration)&&audio.duration>0?audio.currentTime/audio.duration*total:pos;
   return origin+Math.max(0,performance.now()-anchor)*tempo/60000;
 }
 function stop(message='Paused.',keepPos=true){
   const wasRunning=running;if(keepPos&&wasRunning)update(clock());
   ++serial;running=false;loading=false;clearInterval(timer);cancelAnimationFrame(frame);timer=0;
   sampler.stopAll();audio.pause();playBtn.disabled=false;status.textContent=message;
 }
 function schedule(){
   if(!running||source!=='sample')return;
   const now=sampler.time,beat=60/tempo;
   while(index<events.length){
     const event=events[index],when=anchor+(event.at-origin)*beat;
     if(when>now+.16)return;
     index++;
     // Never play a burst of missed notes if a backgrounded browser resumes.
     if(when<now-.08)continue;
     sampler.playEvent(samples,event,Math.max(when,now+.006),beat,glide);
   }
 }
 function tick(){
   if(!running)return;
   const p=clock();
   if(p>=total-.0001||(recorded(source)&&audio.ended)){
     update(total,true);window.BGAProgress?.practice(lesson.id);const repeat=loop;stop(repeat?'Repeating study…':'Study complete. Restart or enable loop to practise again.',false);
     if(repeat){update(0,true);start();}
     return;
   }
   update(p);frame=requestAnimationFrame(tick);
 }
 async function start(){
   if(running||loading)return;
   if(pos>=total)update(0,true);
   const token=++serial;loading=true;playBtn.disabled=true;source=mode.value;
   try{
     if(source==='sample'){
       status.textContent='Preparing '+guitar.VOICES.find(v=>v.id===model.value).name+' samples…';
       const prepared=await sampler.prepare(model.value);
       if(token!==serial)return;
       samples=prepared;origin=pos;anchor=sampler.time+.065;
       index=events.findIndex(e=>e.at>=pos-1e-7);if(index<0)index=events.length;
       running=true;loading=false;status.textContent='Playing the selected sampled guitar · '+sampler.sourceName(model.value)+'.';
       schedule();timer=setInterval(schedule,25);
      }else if(recorded(source)){
       const selected=source==='demo'?lesson.referenceAudio:url;
       if(!selected)throw Error('Choose a matching recording, or switch to sampled guitar / silent practice.');
       if(activeRecording!==selected){audio.src=selected;activeRecording=selected;audio.load();}
       if(audio.readyState<1||!Number.isFinite(audio.duration)){
         await new Promise((resolve,reject)=>{
           const done=()=>{clearTimeout(limit);audio.removeEventListener('loadedmetadata',ok);audio.removeEventListener('error',bad);};
           const ok=()=>{done();resolve();},bad=()=>{done();reject(Error('Recording could not be opened.'));};
           const limit=setTimeout(()=>{done();reject(Error('Recording metadata did not load. Switch to sampled or silent mode.'));},7000);
           audio.addEventListener('loadedmetadata',ok);audio.addEventListener('error',bad);
           if(audio.readyState>=1&&Number.isFinite(audio.duration))ok();
         });
       }
       if(token!==serial)return; 
       if(!Number.isFinite(audio.duration)||audio.duration<=0)throw Error('Recording duration is unavailable.');
       audio.currentTime=pos/total*audio.duration;audio.playbackRate=Math.min(4,Math.max(.25,tempo/lesson.tempo));audio.preservesPitch=true;audio.volume=volume;
       await audio.play();if(token!==serial){audio.pause();return;}
       running=true;loading=false;status.textContent=source==='demo'?'Playing included original phrase. Cursor tracks estimated pitch targets.':'Your recording is playing. Cursor alignment is proportional, not score-matched.';
     }else{
       origin=pos;anchor=performance.now();running=true;loading=false;status.textContent='Silent practice — play along on your guitar.';
     }
     playBtn.disabled=false;frame=requestAnimationFrame(tick);
   }catch(e){if(token!==serial)return;loading=false;playBtn.disabled=false;source='silent';status.textContent=e.message+' Visual practice remains available.';}
 }
 async function preview(i){
   if(mode.value!=='sample')return;
   const token=++serial;try{const b=await sampler.prepare(model.value);if(token!==serial||running)return;sampler.stopAll();sampler.playEvent(b,events[i],sampler.time+.015,60/tempo,glide);}catch(e){status.textContent=e.message;}
 }
 function seek(p,audition=false){
   const resume=running;stop('Selected practice position.',false);update(p,true);
   if(resume)start();else if(audition)preview(active);
 }
 grid.querySelectorAll('button').forEach(el=>el.onclick=()=>seek(events[+el.dataset.step].at,true));
 playBtn.onclick=start;$('#pauseBtn').onclick=()=>stop();
 $('#restartBtn').onclick=()=>{stop('Restarted. Press Start practice.',false);update(0,true);if(activeRecording&&audio.readyState)audio.currentTime=0;};
 $('#loopBtn').onclick=()=>{loop=!loop;$('#loopBtn').textContent='Loop: '+(loop?'on':'off');$('#loopBtn').setAttribute('aria-pressed',String(loop));};
 met.oninput=()=>{const resume=running;stop();tempo=+met.value;$('#tempoValue').textContent=tempo;if(resume)start();else status.textContent='Tempo set to '+tempo+' BPM.';};
 scrub.oninput=()=>seek(+scrub.value);
 mode.onchange=()=>{const resume=running;stop('Audio mode changed.');if(resume)start();};
 model.onchange=()=>{const resume=running;stop('Instrument changed.');try{localStorage.setItem('bga:voice-stage2',model.value)}catch{}mode.value='sample';showVoice();if(resume)start();};
 $('#volume').oninput=e=>{volume=+e.target.value/100;sampler.setVolume(volume);audio.volume=volume;$('#volumeValue').textContent=e.target.value+'%';};
 $('#glide').oninput=e=>{glide=+e.target.value/1000;$('#glideValue').textContent=e.target.value+' ms';};
 async function audition(slide){stop(slide?'Auditioning a continuous pitch slide.':'Auditioning a single note.');const token=++serial;try{const b=await sampler.prepare(model.value);if(token!==serial)return;sampler.playNote(b,{pitches:slide?[62,67]:[62],slide},sampler.time+.025,1.4,1,.38);}catch(e){if(token===serial)status.textContent=e.message;}}
 $('#hearNote').onclick=()=>audition(false);$('#hearSlide').onclick=()=>audition(true);
 $('#sampleFile').onchange=async e=>{
   const f=e.target.files[0],id=model.value;if(!f)return;
   stop('Checking your isolated-note sample…');
   try{await sampler.useLocal(id,f,+$('#samplePitch').value);mode.value='sample';showVoice();status.textContent='Your genuine instrument sample is ready; make sure the selected root note is correct.';}
   catch(err){status.textContent=err.message;}e.target.value='';
 };
 $('#resetSample').onclick=()=>{stop('Restored included sample.');sampler.clearLocal(model.value);showVoice();};
 $('#audioFile').onchange=e=>{
   stop();if(url)URL.revokeObjectURL(url);url=null;audio.removeAttribute('src');audio.load();const f=e.target.files[0];
   if(!f){activeRecording='';$('#audioNotice').textContent='No local recording selected.';mode.value=hasDemo?'demo':'sample';return;}
   url=URL.createObjectURL(f);audio.src=url;activeRecording=url;audio.load();mode.value='recording';$('#audioNotice').textContent='Loading your local recording…';
 };
 audio.addEventListener('loadedmetadata',()=>{$('#audioNotice').textContent=activeRecording===lesson.referenceAudio?'Included original phrase ready. Estimated tab timing follows the audio.':'Recording ready. Cursor follows it proportionally; exact note alignment requires a matching take.';});
 audio.addEventListener('error',()=>{$('#audioNotice').textContent='Recording cannot be opened; try MP3, WAV or Ogg. Sampled and silent practice remain available.';});
 audio.addEventListener('ended',()=>{if(running&&recorded(source))tick();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(running||loading))stop('Paused when this tab went into the background.');});
 if(requested&&!all.some(x=>x.id===requested))status.textContent='Unknown lesson; showing the Open G study.';
 showVoice();update(0,true);
})();
