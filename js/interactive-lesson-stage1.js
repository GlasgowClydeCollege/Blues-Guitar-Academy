'use strict';
(()=>{
 const $=s=>document.querySelector(s), all=window.BGA_DATA['data/interactive-lessons.json'], core=window.BGA_DATA['data/lessons.json'];
 const q=new URLSearchParams(location.search), requested=q.get('lesson'), foundation=core.find(x=>x.id===requested);
 const selector=$('#lessonSelect'), status=$('#status'), audio=$('#phraseAudio'), tab=$('#tabWrap'), met=$('#tempo'), scrub=$('#seek');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let lesson=all.find(x=>x.id===requested)||all[0], pos=0, tempo=lesson.tempo, running=false, frame=0, stamp=0, origin=0, active=-1, loop=false,url=null, usingAudio=false;
 selector.innerHTML=all.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join('');
 selector.value=lesson.id;
 selector.onchange=()=>{location.href='interactive-lesson.html?lesson='+encodeURIComponent(selector.value)};
 if(requested&&!foundation&&!all.some(x=>x.id===requested)) status.textContent='Unknown lesson; showing the Open G study.';
 if(foundation){$('#foundation').hidden=false;$('#foundation').innerHTML='<h1>'+esc(foundation.title)+'</h1><p>'+esc(foundation.detail)+'</p><span class="tag">'+esc(foundation.tuning)+'</span><h2>Step by step</h2><ol>'+foundation.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p><a class="button" href="'+esc(foundation.target)+'">Open practice activity →</a> <a href="courses.html">All lessons</a></p>';$('#player').hidden=true;return}
 $('#lessonTitle').textContent=lesson.title;$('#lessonDescription').textContent=lesson.description;$('#lessonTuning').textContent=lesson.tuning;
 $('#lessonSource').textContent=lesson.source; $('#tempoValue').textContent=tempo;met.value=tempo;
 $('#tips').innerHTML=(lesson.practiceTips||[]).map(t=>'<li>'+esc(t)+'</li>').join('');
 if(lesson.originalTab){$('#originalTab').hidden=false;$('#originalTab').textContent=lesson.originalTab;}
 const grid=$('#tabGrid'), events=lesson.events, total=lesson.lengthBeats;
 scrub.max=total; const matrix=[...lesson.stringsLowToHigh].reverse();
 grid.style.setProperty('--steps',events.length);
 grid.innerHTML='<div class="tab-row"><div class="tab-string">'+(lesson.approximate?'Step':'Beat')+'</div>'+events.map((e,i)=>'<div class="bar-number" data-step="'+i+'">'+(lesson.approximate?i+1:(Math.floor(e.at/4)+1)+':'+(+(e.at%4+1).toFixed(2)))+'</div>').join('')+'</div>'+matrix.map((note,i)=>'<div class="tab-row"><div class="tab-string">'+esc(note)+' · '+(i+1)+'</div>'+events.map((e,j)=>{let n=e.notes.filter(n=>n.s===i+1);return n.length?'<button type="button" class="tab-note playable" data-step="'+j+'" aria-label="Step '+(j+1)+', string '+(i+1)+', fret '+esc(n.map(n=>n.f).join(' '))+'">'+esc(n.map(n=>n.f+(n.slide?'↗':'')).join(' '))+'</button>':'<span class="tab-note" data-step="'+j+'">—</span>'}).join('')+'</div>').join('');
 const cells=[...grid.querySelectorAll('[data-step]')];
 function update(p,force=false){pos=Math.max(0,Math.min(total,p));scrub.value=pos;$('#progressLabel').textContent=Math.round(pos/total*100)+'%';let i=0;while(i<events.length-1&&events[i+1].at<=pos+1e-7)i++;if(i===active&&!force)return;active=i;cells.forEach(el=>el.classList.toggle('active',Number(el.dataset.step)===i));let event=events[i];$('#currentNote').textContent=(lesson.approximate?'Step '+(i+1):'Beat '+(+(event.at+1).toFixed(2)))+' · '+event.notes.map(n=>'String '+n.s+', fret '+n.f+(n.label?' ('+n.label+')':'')).join(' / ');let el=grid.querySelector('.bar-number[data-step="'+i+'"]');if(el){let x=el.offsetLeft-grid.offsetLeft;tab.scrollLeft=Math.max(0,x-tab.clientWidth*.42)}}
 function pause(message='Paused.'){running=false;cancelAnimationFrame(frame);audio.pause();status.textContent=message;}
 function finish(){if(loop){pos=0;origin=0;stamp=performance.now();if(usingAudio&&Number.isFinite(audio.duration)){audio.currentTime=0;audio.play().catch(()=>{usingAudio=false;});}update(0,true);frame=requestAnimationFrame(tick)}else{update(total);pause('Study complete. Restart or enable loop to practise again.')}}
 function tick(now){if(!running)return;let p=usingAudio&&Number.isFinite(audio.duration)?audio.currentTime/audio.duration*total:origin+(now-stamp)*tempo/60000;if(p>=total-.0001||(usingAudio&&audio.ended)){finish();return;}update(p);frame=requestAnimationFrame(tick)}
 function start(){if(running)return;if(pos>=total)update(0,true);running=true;origin=pos;stamp=performance.now();usingAudio=Boolean(url&&audio.readyState>=1&&Number.isFinite(audio.duration)&&audio.duration>0);if(usingAudio){audio.currentTime=pos/total*audio.duration;audio.playbackRate=Math.min(4,Math.max(.25,tempo/lesson.tempo));audio.preservesPitch=true;audio.play().catch(()=>{usingAudio=false;origin=pos;stamp=performance.now();status.textContent='Audio could not play; visual practice continues.'});status.textContent='Following your recording (proportional guide; use a matching take).'}else status.textContent='Visual practice running — play along on your guitar.';frame=requestAnimationFrame(tick)}
 function seek(p){let resume=running;pause('Selected practice position.');update(p,true);if(resume)start();}
 grid.querySelectorAll('button').forEach(el=>el.onclick=()=>seek(events[+el.dataset.step].at));
 $('#playBtn').onclick=start;$('#pauseBtn').onclick=()=>pause();$('#restartBtn').onclick=()=>{pause('Restarted. Press Start practice.');update(0,true);if(url&&audio.readyState)audio.currentTime=0;};
 $('#loopBtn').onclick=()=>{loop=!loop;$('#loopBtn').textContent='Loop: '+(loop?'on':'off');$('#loopBtn').setAttribute('aria-pressed',String(loop))};
 met.oninput=()=>{let resume=running;pause();tempo=+met.value;$('#tempoValue').textContent=tempo;if(resume)start();else status.textContent='Tempo set to '+tempo+' BPM.';};
 scrub.oninput=()=>seek(+scrub.value);
 $('#audioFile').onchange=e=>{pause();if(url)URL.revokeObjectURL(url);url=null;audio.removeAttribute('src');audio.load();const f=e.target.files[0];if(!f){$('#audioNotice').textContent='No recording selected.';return;}url=URL.createObjectURL(f);audio.src=url;audio.load();$('#audioNotice').textContent='Loading your local recording…';};
 audio.addEventListener('loadedmetadata',()=>{$('#audioNotice').textContent='Recording ready. The practice cursor follows the recording proportionally; exact note synchronisation requires a recording matching the displayed study.';});
 audio.addEventListener('error',()=>{$('#audioNotice').textContent='Recording cannot be opened. Try a supported MP3, WAV or Ogg file; visual practice still works.';});
 audio.addEventListener('pause',()=>{if(running&&usingAudio&&!audio.ended)pause('Recording paused.');});
 audio.addEventListener('ended',()=>{if(running&&usingAudio)finish()});
 update(0,true);
})();
