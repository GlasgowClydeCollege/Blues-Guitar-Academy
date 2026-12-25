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
 let pos=0,tempo=lesson.tempo,active=-1,loop=false,running=false,loading=false,frame=0,timer=0,serial=0,source='silent',samples=null,url=null,volume=.72;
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
 const C=window.BGAStudioCore,grid=$('#tabGrid'),matrix=[...lesson.stringsLowToHigh].reverse(),strings=guitar.openMidi(lesson.stringsLowToHigh);
 const kind=C.mode(lesson),meter=lesson.beatsPerBar||4,groups=C.groups(lesson),playBtn=$('#playBtn'),root=$('#rootKey');
 const val=id=>$(id).value,checked=id=>$(id).checked,clamp=C.clamp;
 let geometry,zoom=1,follow=true,loopA=0,loopB=total,cycles=[],completed=0,lastPulse=-1,markerNodes=[],lastFret=-1,clickBuffer=null,clickPromise=null,clickNodes=new Set(),previewFrame=0,countAnchor=0,countEnd=0,countScheduled=0,startingRecording=false;
 const measured=kind==='meter',seconds=kind==='seconds';
 $('#lessonTitle').textContent=lesson.title;$('#lessonDescription').textContent=lesson.description;$('#lessonTuning').textContent=lesson.tuning;$('#lessonSource').textContent=lesson.source;
 $('#tips').innerHTML=(lesson.practiceTips||[]).map(t=>'<li>'+esc(t)+'</li>').join('');
 if(lesson.originalTab){$('#originalTab').hidden=false;$('#originalTab').textContent=lesson.originalTab;}
 $('#timingKind').textContent=measured?'Metered practice study':seconds?'Estimated recording alignment':'Approximate guide rhythm';
 $('#timingNote').textContent=measured?meter+' beats per measure · existing exercise rhythm':seconds?'Seconds in source clip · not a measured score':'Guide groups · not measured bars';
 scrub.max=total;scrub.step='.01';met.min=Math.max(10,Math.floor(lesson.tempo*.25));met.max=Math.max(160,Math.ceil(lesson.tempo*1.25));
 root.innerHTML=C.NAMES.map(n=>'<option>'+esc(n)+'</option>').join('');root.value=C.rootKey(lesson);
 $('#measureSelect').innerHTML=groups.map((g,i)=>'<option value="'+i+'">'+esc(g.label)+'</option>').join('');$('#measureSelect').value='0';
 $('#beatDots').innerHTML=Array.from({length:meter},(_,i)=>'<span class="beat-dot" title="Pulse '+(i+1)+'"></span>').join('');
 const beatDots=[...$('#beatDots').children];
 const displayPos=p=>seconds?p.toFixed(2)+' s':(kind==='guide'?'Guide ':'Beat ')+(p+1).toFixed(2).replace(/\.00$/,'');
 const labelRange=(a,b)=>seconds?a.toFixed(2)+"–"+b.toFixed(2)+" s":displayPos(a)+" → "+displayPos(b)+" (end boundary)";
 const loopRange=()=>C.bounds(lesson,loop,val('#loopMode'),+val('#measureSelect'),loopA,loopB);
 function setTempo(n){tempo=clamp(Math.round(n),+met.min,+met.max);met.value=tempo;$('#tempoValue').textContent=tempo;$('#speedValue').textContent='· '+Math.round(tempo/lesson.tempo*100)+'%';jamLink();}
 function showVoice(){try{const v=guitar.VOICES.find(v=>v.id===model.value)||guitar.VOICES[0];$('#voiceDescription').textContent=v.detail+' · '+sampler.sourceName(v.id);$('#customSampleInfo').textContent=sampler.custom.has(v.id)?'Local recording loaded for '+v.name+'.':'';}catch(e){$('#voiceDescription').textContent=e.message;}}
 function jamLink(){
   const key=val('#rootKey')||C.rootKey(lesson),t=C.tuningID(lesson),minor=lesson.tuning.toLowerCase().includes('minor'),style=minor?'minor-d':key==='D'?'slow-d':key==='E'?'texas-e':key==='A'?'boogie-a':'shuffle-g';
   const q=new URLSearchParams({key:String(C.NAMES.indexOf(key)),tempo:String(tempo),tuning:t,style});$('#jamLink').href='backing-band.html?'+q.toString();
   $('#jamNote').textContent='Opens a suggested '+key+' '+(minor?'minor ':'')+'groove at '+tempo+' BPM (within the backing studio’s tempo range); recording form and exact note alignment are not verified. Use this as a separate jam session, not an automatically score-synchronised backing.';
 }
 function makeTab(){
   geometry=C.layout(lesson.events,total,zoom);
   $('#tabLabels').innerHTML='<div class="tab-label">'+(seconds?'Time':kind==='guide'?'Guide':'Beat')+'</div>'+matrix.map((n,i)=>'<div class="tab-label">'+esc(n)+' <span>'+ (i+1)+'</span></div>').join('');
   grid.style.width=geometry.width+'px';grid.style.minWidth=geometry.width+'px';
   const y=s=>46+(s-.5)*43;
   let html='<div id="loopFill" class="studio-loop-fill" hidden></div>';
   for(let i=1;i<=6;i++)html+='<div class="wire '+(i>=4?'wound':'')+'" style="top:'+y(i)+'px"></div>';
   for(const g of groups){html+='<div class="studio-barline" style="left:'+geometry.x(g.a)+'px"></div><div class="studio-barlabel" style="left:'+geometry.x(g.a)+'px">'+esc(seconds?g.a+'s':kind==='guide'?'Group '+(groups.indexOf(g)+1):'Bar '+(groups.indexOf(g)+1))+'</div>';}
   html+='<div class="studio-barline" style="left:'+geometry.x(total)+'px"></div>';
   lesson.events.forEach((e,i)=>{
     const x=geometry.x(e.at);
     const tick=seconds?e.at.toFixed(2):kind==='guide'?i+1:((Math.floor(e.at/meter)+1)+':'+(+(e.at%meter+1).toFixed(2)));
     html+='<span class="studio-tick" style="left:'+x+'px">'+esc(tick)+'</span>';
     if(!e.notes.length)html+='<span class="studio-rest" style="left:'+x+'px" title="Rest or untracked audio">·</span>';
     const byString=new Map();for(const n of e.notes){const ns=byString.get(n.s)||[];ns.push(n);byString.set(n.s,ns);}
     for(const [s,notes] of byString){const tokens=notes.map(n=>C.token(n,events[i].notes.find(p=>p.s===n.s&&String(p.f)===String(n.f))));html+='<button class="studio-note-btn '+(notes.some(n=>n.slide||/[/\\]/.test(String(n.f)))?'slide':'')+'" style="left:'+x+'px;top:'+y(s)+'px" data-step="'+i+'" aria-label="'+esc('Event '+(i+1)+', string '+s+', '+tokens.join(' '))+'">'+esc(tokens.join(' '))+'</button>';}
   });
   grid.innerHTML=html+'<div id="playCursor" class="studio-cursor"></div>';
   grid.querySelectorAll('[data-step]').forEach(b=>b.onclick=e=>{e.stopPropagation();seek(events[+b.dataset.step].at,true);});
   grid.onclick=e=>{const x=e.clientX-grid.getBoundingClientRect().left;seek(geometry.timeAt(x),false);};
   refreshLoop();update(pos,true);
 }
 function makeFretboard(){
   $('#fretLabels').innerHTML='<div class="fret-label">Fret</div>'+matrix.map((n,i)=>'<div class="fret-label">'+esc(n)+' '+(i+1)+'</div>').join('');
   const alternate=val('#fretTuning'),fretStrings=alternate==='study'?strings:guitar.openMidi({standard:['E','A','D','G','B','E'],'open-g':['D','G','D','G','B','D'],'open-d':['D','A','D','F#','A','D'],'open-d-minor':['D','A','D','F','A','D'],'open-e':['E','B','E','G#','B','E'],'open-a':['E','A','E','A','C#','E']}[alternate]);
   const labels=alternate==='study'?matrix:fretStrings.map(n=>C.NAMES[C.mod(n)]);$('#fretLabels').innerHTML='<div class="fret-label">Fret</div>'+labels.map((n,i)=>'<div class="fret-label">'+esc(n)+' '+(i+1)+'</div>').join('');
   const idx=C.NAMES.indexOf(root.value),scale=val('#scaleOverlay'),chord=val('#chordOverlay'),degrees=checked('#showDegrees'),show=checked('#rootOverlay');
   let html='';for(let f=0;f<=24;f++)html+='<div class="fret-num '+([3,5,7,9,12,15,17,19,21,24].includes(f)?'inlay':'')+'">'+(f===0?'Open':f)+'</div>';
   fretStrings.forEach((s,i)=>{for(let f=0;f<=24;f++){const n=C.pitchInfo(s,f,idx,scale,chord),mark=n.scale||n.chord||n.root&&show;html+='<div class="fret-cell '+(f===0?'nut ':'')+(i>=3?'wound ':'')+(n.chord?'chord ':'')+(n.root&&show?'root':'')+'" title="'+esc('String '+(i+1)+' fret '+f+' · '+n.name+' · '+n.label)+'">'+(mark?'<span>'+esc(degrees?n.label:n.name)+'</span>':'')+'</div>';}});
   html+=Array.from({length:6},(_,i)=>'<div class="fret-marker" data-fret-marker="'+i+'" hidden></div>').join('');
   $('#fretGrid').innerHTML=html;markerNodes=[...$('#fretGrid').querySelectorAll('[data-fret-marker]')];lastFret=-1;drawFret(pos,active,true);
 }
 function drawFret(p,i,force=false){
   if(val('#fretTuning')!=='study'){markerNodes.forEach(m=>m.hidden=true);$('#fretReadout').textContent='Exploration tuning: lesson markers hidden. Select Study tuning to restore synchronized playback.';return;}
   const e=events[i],notes=e?.notes||[],board=$('#fretGrid'),view=$('#fretScroll'),unit=(board.clientWidth-14)/25||1022/25;
   if(i!==lastFret||force){markerNodes.forEach(m=>m.hidden=true);lastFret=i;$('#fretReadout').textContent=e&&notes.length?notes.map(n=>'String '+n.s+' · '+C.token(n,n)+' · '+C.NAMES[C.mod(n.pitches.at(-1))]).join('  |  '):(e?'Rest or untracked audio':'No active note');}
   if(e){
     const elapsed=Math.max(0,(p-e.at)*60/tempo),duration=e.duration*60/tempo*.94;
     let target=null;
     for(const n of notes){const marker=markerNodes[n.s-1];if(!marker)continue;let fret=C.glideAt(n,elapsed,duration,glide);if(!Number.isFinite(fret))continue;
       // Slight pitch movement only when the source explicitly marks vibrato.
       if(n.vibrato&&running&&elapsed>glide)fret+=Math.sin(elapsed*2*Math.PI*5.6)*.10;
       const x=fret<=0?unit*.5:unit*(fret+1)-2;
       marker.hidden=false;marker.style.left=x+'px';marker.style.top=(30+(n.s-.5)*36)+'px';marker.classList.toggle('slide-mark',!!n.slide);marker.textContent=Math.round(fret*10)/10;target=x;
     }
     if(target!==null&&checked('#fretFollow')&&(force||target<view.scrollLeft+20||target>view.scrollLeft+view.clientWidth-35))view.scrollLeft=Math.max(0,target-view.clientWidth*.5);
   }
 }
 function pulse(i){if(i===lastPulse)return;lastPulse=i;beatDots.forEach((d,j)=>d.classList.toggle('pulse',i===j));}
 function update(p,force=false){
   pos=clamp(p,0,total);scrub.value=pos;$('#progressLabel').textContent=Math.round(pos/total*100)+'%';$('#positionLabel').textContent=pos>=total?'End of study':displayPos(pos);
   const i=C.eventIndex(events,pos),changed=i!==active;active=i;
   if(changed||force){grid.querySelectorAll('[data-step]').forEach(b=>b.classList.toggle('active',+b.dataset.step===i));const e=lesson.events[i];$('#currentNote').textContent=e?(displayPos(e.at)+' · '+(e.notes.length?e.notes.map(n=>'String '+n.s+', '+C.token(n,events[i].notes.find(p=>p.s===n.s))+(n.label?' ('+n.label+')':'')).join(' / '):'Rest or untracked audio')):pos>=total?'End of study':'Rest / lead-in';}
   if(geometry){const cursor=$('#playCursor');cursor.style.left=geometry.x(pos)+'px';if(follow&&(running||force)){const x=geometry.x(pos);if(force||x>tab.scrollLeft+tab.clientWidth*.8||x<tab.scrollLeft+25)tab.scrollLeft=Math.max(0,x-tab.clientWidth*.37);}}
   drawFret(pos,active,force);
   if(running&&!seconds&&!countEnd)pulse(Math.floor(pos+1e-5)%meter);else if(!running||seconds)pulse(-1);
 }
 function refreshLoop(){
   const r=loopRange(),fill=$('#loopFill');
   if(fill){fill.hidden=!loop;fill.style.left=geometry.x(r.a)+'px';fill.style.width=Math.max(0,geometry.x(r.b)-geometry.x(r.a))+'px';}
   $('#loopBtn').textContent='Loop: '+(loop?'on':'off');$('#loopBtn').setAttribute('aria-pressed',String(loop));
   $('#loopReadout').textContent=(loop?'Repeating ':'Range: ')+labelRange(r.a,r.b)+' · A '+displayPos(loopA)+' / B '+displayPos(loopB);
   $('#measureSelect').disabled=val('#loopMode')!=='measure';
 }
 function trainerConfig(){const start=clamp(+val('#trainerStart')||50,25,100),target=clamp(+val('#trainerTarget')||100,start,125);return {start,step:clamp(+val('#trainerStep')||5,1,25),repeats:clamp(+val('#trainerRepeats')||3,1,12),target};}
 function trainerOn(){return checked('#trainer')&&loop&&!recorded(mode.value);}
 function plannedTempo(n){if(!trainerOn())return tempo;const t=trainerConfig();return C.trainerTempo(lesson.tempo,t.start,t.step,t.repeats,t.target,n);}
 function reportTrainer(){const pct=Math.round(tempo/lesson.tempo*100);$('#trainerStatus').textContent=checked('#trainer')?(trainerOn()?'Completed repeats: '+completed+' · '+pct+'% · advances by completed repeats, not measured accuracy.':'Speed trainer needs loop enabled and sampled or silent mode.'):'Trainer off · choose a range, enable loop and set a target.';}
 async function prepareClick(){if(clickBuffer)return clickBuffer;if(!window.BGA_METRO_CLICK)return null;
   if(!clickPromise){clickPromise=(async()=>{const bytes=Uint8Array.from(atob(window.BGA_METRO_CLICK),c=>c.charCodeAt(0));return await sampler.ctx.decodeAudioData(bytes.buffer);})();}
   try{return clickBuffer=await clickPromise;}catch(e){clickPromise=null;return null;}
 }
 function click(when,accent=false){if(!clickBuffer||!checked('#metro'))return;const ctx=sampler.ctx,src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=clickBuffer;g.gain.value=(+val('#metroVolume')/100)*(accent?1:.58);src.connect(g).connect(ctx.destination);src.start(when);clickNodes.add(src);src.onended=()=>{clickNodes.delete(src);try{src.disconnect();g.disconnect();}catch{}};}
 function stopClicks(){for(const s of clickNodes)try{s.stop();}catch{}clickNodes.clear();}
 function stop(message='Paused.',keepPos=true){
   ++serial;running=false;loading=false;startingRecording=false;clearInterval(timer);cancelAnimationFrame(frame);cancelAnimationFrame(previewFrame);timer=0;cycles=[];countEnd=0;sampler.stopAll();stopClicks();audio.pause();playBtn.disabled=false;status.textContent=message;pulse(-1);
   if(!keepPos)pos=0;
 }
 function makeCycle(a,b,start,n,bpm){return {a,b,start,end:start+(b-a)*60/bpm,bpm,n,index:Math.max(0,events.findIndex(e=>e.at>=a-1e-6)),beat:Math.ceil(a-1e-6)};}
 function schedule(){
   if(!running)return;const now=sampler.time,look=now+.15;
   if(countEnd&&checked('#metro')&&!seconds){while(countScheduled<meter&&countAnchor+countScheduled*60/tempo<=look){const t=countAnchor+countScheduled*60/tempo;if(t>=now-.03)click(Math.max(now+.003,t),countScheduled===0);countScheduled++;}}
   if(recorded(source))return; // Recording has proportional, not score-matched timing. No click over it.
   if(!cycles.length)return;
   const r=loopRange(),last=cycles.at(-1);
   if(loop&&last.end<=look&&cycles.length<3){const n=last.n+1;cycles.push(makeCycle(r.a,r.b,last.end,n,plannedTempo(n)));}
   for(const cycle of cycles){
     const beatSec=60/cycle.bpm;
     while(cycle.index<events.length){const e=events[cycle.index];if(e.at<cycle.a-1e-6){cycle.index++;continue;}if(e.at>=cycle.b-1e-6)break;const when=cycle.start+(e.at-cycle.a)*beatSec;if(when>look)break;cycle.index++;if(source==='sample'&&when>=now-.07)sampler.playEvent(samples,{...e,duration:Math.min(e.duration,cycle.b-e.at)},Math.max(when,now+.004),beatSec,glide);}
     if(!seconds)while(cycle.beat<cycle.b-1e-6){const when=cycle.start+(cycle.beat-cycle.a)*beatSec;if(when>look)break;if(when>=now-.03)click(Math.max(when,now+.002),cycle.beat%meter===0);cycle.beat++;}
   }
 }
 async function startRecording(){
   if(startingRecording||!running)return;startingRecording=true;const token=serial;
   try{await audio.play();if(token!==serial){audio.pause();return;}status.textContent='Playing recording · cursor alignment '+(source==='demo'?'estimated from pitch targets.':'proportional only.');}
   catch(err){if(token===serial)stop('Recording playback was blocked: '+err.message+' · press Play or switch to sampled mode.');}
 }
 async function tick(){
   if(!running)return;const now=sampler.time;
   if(countEnd&&now<countEnd){const i=Math.max(0,Math.floor((now-countAnchor)/(60/tempo)));pulse(i%meter);status.textContent='Count-in · '+Math.min(meter,i+1)+' / '+meter;frame=requestAnimationFrame(tick);return;}
   if(countEnd){countEnd=0;if(!recorded(source))status.textContent=source==='sample'?'Playing · '+sampler.sourceName(model.value):'Silent practice · play along.';}
   if(recorded(source)){
     if(!startingRecording){startRecording();frame=requestAnimationFrame(tick);return;}
     if(audio.paused&&!audio.ended){frame=requestAnimationFrame(tick);return;}
     const r=loopRange(),p=audio.currentTime/audio.duration*total;
     if(p>=r.b-.002||audio.ended){update(r.b,true);window.BGAProgress?.practice(lesson.id);completed++;if(loop){audio.currentTime=r.a/total*audio.duration;if(audio.ended||audio.paused){startingRecording=false;startRecording();}update(r.a,true);reportTrainer();}else{stop('Study complete. Restart or enable loop to practise again.');return;}}
     else update(p);
   }else{
     // A scheduled cycle owns both audio and visual timeline. Future cycles are pre-scheduled.
     while(cycles.length&&now>=cycles[0].end-1e-6){
       const prev=cycles.shift();completed++;window.BGAProgress?.practice(lesson.id);
       if(!loop){update(prev.b,true);stop('Study complete. Restart or enable loop to practise again.');return;}
       if(!cycles.length){const r=loopRange();cycles.push(makeCycle(r.a,r.b,Math.max(now,prev.end),prev.n+1,plannedTempo(prev.n+1)));schedule();}
       setTempo(cycles[0].bpm);reportTrainer();
     }
     const cycle=cycles[0];if(cycle&&now>=cycle.start)update(cycle.a+(now-cycle.start)*cycle.bpm/60);
   }
   frame=requestAnimationFrame(tick);
 }
 async function start(){
   if(running||loading)return;
   const r=loopRange();if(pos>=r.b-.001||pos<r.a)pos=r.a;if(r.b-r.a<.04){status.textContent='Choose a longer loop region.';return;}
   if(trainerOn()){if(completed===0)pos=r.a;setTempo(plannedTempo(completed));}
   const token=++serial;loading=true;playBtn.disabled=true;source=mode.value;status.textContent='Preparing practice…';
   try{
     await sampler.ready();if(token!==serial)return;
     if(source==='sample'){samples=await sampler.prepare(model.value);if(token!==serial)return;}
     if(recorded(source)){
       const selected=source==='demo'?lesson.referenceAudio:url;if(!selected)throw Error('Choose a matching recording or another playback mode.');
       if(activeRecording!==selected){audio.src=selected;activeRecording=selected;audio.load();}
       if(audio.readyState<1||!Number.isFinite(audio.duration)){await new Promise((resolve,reject)=>{const done=()=>{clearTimeout(limit);audio.removeEventListener('loadedmetadata',ok);audio.removeEventListener('error',bad);};const ok=()=>{done();resolve();},bad=()=>{done();reject(Error('Recording could not be opened.'));};const limit=setTimeout(()=>{done();reject(Error('Recording metadata did not load.'));},7000);audio.addEventListener('loadedmetadata',ok);audio.addEventListener('error',bad);if(audio.readyState>=1&&Number.isFinite(audio.duration))ok();});}
       if(token!==serial)return;if(!Number.isFinite(audio.duration)||audio.duration<=0)throw Error('Recording duration unavailable.');
       audio.currentTime=pos/total*audio.duration;audio.playbackRate=clamp(tempo/lesson.tempo,.25,4);audio.preservesPitch=true;audio.volume=volume;startingRecording=false;
     }
     if(checked('#metro'))await prepareClick();if(token!==serial)return;
     running=true;loading=false;playBtn.disabled=false;countAnchor=sampler.time+.045;countEnd=checked('#countIn')&&!seconds?countAnchor+meter*60/tempo:0;countScheduled=0;
     if(!recorded(source))cycles=[makeCycle(pos,r.b,countEnd||countAnchor,completed,tempo)];
     status.textContent=countEnd?'Count-in…':recorded(source)?'Starting recording…':source==='sample'?'Playing · '+sampler.sourceName(model.value):'Silent practice · play along.';
     if(checked('#metro')&&!clickBuffer)status.textContent+=' Visual pulse only (click asset unavailable).';
     if(checked('#metro')&&recorded(source))status.textContent+=' Recording has no verified beat grid; click is not mixed over recording.';
     if(checked('#metro')&&seconds)status.textContent+=' Source timing in seconds; no inferred beat click.';
     update(pos,true);schedule();timer=setInterval(schedule,25);frame=requestAnimationFrame(tick);
   }catch(e){if(token!==serial)return;stop(e.message+' Visual practice remains available.');}
 }
 async function preview(i){
   if(i<0||!events[i]||mode.value!=='sample')return;
   const token=++serial;try{const b=await sampler.prepare(model.value);if(token!==serial||running)return;sampler.stopAll();const e=events[i];sampler.playEvent(b,e,sampler.time+.02,60/tempo,glide);
     const started=performance.now();function animate(){if(token!==serial||running)return;const p=e.at+(performance.now()-started)*tempo/60000;drawFret(Math.min(p,e.at+e.duration*.96),i,true);if(p<e.at+e.duration*.96)previewFrame=requestAnimationFrame(animate);}previewFrame=requestAnimationFrame(animate);
   }catch(e){status.textContent=e.message;}
 }
 function seek(p,audition=false){const resume=running;stop('Selected practice position.');update(p,true);if(resume)start();else if(audition)preview(C.eventIndex(events,pos,true));}
 function step(d){let target=d>0?events.findIndex(e=>e.at>pos+1e-5):events.findLastIndex(e=>e.at<pos-1e-5);if(target<0)target=d>0?events.length-1:0;seek(events[target].at,true);}
 function change(fn){const resume=running||loading;stop('Practice settings updated.');fn();refreshLoop();reportTrainer();update(pos,true);if(resume)start();}
 $('#presetListen').onclick=()=>{stop('Listen to the existing lesson audio.');mode.value=hasDemo?'demo':'sample';$('#trainer').checked=false;reportTrainer();start();};
 $('#presetFollow').onclick=()=>{stop('Sampled tab follow.');mode.value='sample';follow=true;$('#followBtn').textContent='Follow: on';$('#followBtn').setAttribute('aria-pressed','true');start();};
 $('#presetStep').onclick=()=>{stop('Step-through: use Previous/Next or select a note.');mode.value='sample';const i=C.eventIndex(events,pos,true);update(events[i].at,true);preview(i);};
 $('#presetSilent').onclick=()=>{stop('Silent practice.');mode.value='silent';start();};
 playBtn.onclick=start;$('#pauseBtn').onclick=()=>stop();$('#restartBtn').onclick=()=>{stop('Restarted. Press Play.');completed=0;const r=loopRange();if(trainerOn())setTempo(plannedTempo(0));update(r.a,true);reportTrainer();};
 $('#prevStep').onclick=()=>step(-1);$('#nextStep').onclick=()=>step(1);
 $('#loopBtn').onclick=()=>change(()=>{loop=!loop;completed=0;if(trainerOn())setTempo(plannedTempo(0));});
 $('#loopMode').onchange=()=>change(()=>{completed=0;});$('#measureSelect').onchange=()=>change(()=>{completed=0;});
 $('#markA').onclick=()=>change(()=>{if(pos>=loopB-.04){status.textContent='A must be before B.';return;}loopA=pos;$('#loopMode').value='ab';loop=true;completed=0;});
 $('#markB').onclick=()=>change(()=>{if(pos<=loopA+.04){status.textContent='B must be after A.';return;}loopB=pos;$('#loopMode').value='ab';loop=true;completed=0;});
 $('#resetAB').onclick=()=>change(()=>{loopA=0;loopB=total;completed=0;});
 $('#trainer').onchange=()=>change(()=>{completed=0;if(checked('#trainer')){loop=true;if(recorded(mode.value))mode.value='sample';setTempo(plannedTempo(0));pos=loopRange().a;}});
 $('#trainerReset').onclick=()=>change(()=>{completed=0;if(trainerOn())setTempo(plannedTempo(0));pos=loopRange().a;});
 for(const id of ['trainerStart','trainerStep','trainerRepeats','trainerTarget'])$('#'+id).onchange=()=>change(()=>{completed=0;if(trainerOn())setTempo(plannedTempo(0));});
 function speed(n){change(()=>{$('#trainer').checked=false;setTempo(n);});}
 met.oninput=()=>speed(+met.value);$('#speedSlow').onclick=()=>speed(lesson.tempo*.5);$('#speedMid').onclick=()=>speed(lesson.tempo*.75);$('#speedNormal').onclick=()=>speed(lesson.tempo);
 scrub.oninput=()=>seek(+scrub.value);mode.onchange=()=>change(()=>{if(recorded(mode.value))$('#trainer').checked=false;});model.onchange=()=>change(()=>{try{localStorage.setItem('bga:voice-stage2',model.value)}catch{}mode.value='sample';showVoice();});
 $('#volume').oninput=e=>{volume=+e.target.value/100;sampler.setVolume(volume);audio.volume=volume;$('#volumeValue').textContent=e.target.value+'%';};
 $('#glide').oninput=e=>{$('#glideValue').textContent=e.target.value+' ms';change(()=>{glide=+e.target.value/1000;});};
 $('#metro').onchange=()=>change(()=>{});$('#countIn').onchange=()=>change(()=>{});
 $('#followBtn').onclick=()=>{follow=!follow;$('#followBtn').setAttribute('aria-pressed',String(follow));$('#followBtn').textContent='Follow: '+(follow?'on':'off');if(follow)update(pos,true);};
 $('#zoomOut').onclick=()=>{zoom=clamp(zoom-.15,.75,1.75);makeTab();};$('#zoomIn').onclick=()=>{zoom=clamp(zoom+.15,.75,1.75);makeTab();};
 $('#focusBtn').onclick=()=>{const b=$('#focusBtn'),on=!document.body.classList.contains('studio-focus');document.body.classList.toggle('studio-focus',on);b.textContent=on?'Exit focus':'Focus mode';b.setAttribute('aria-pressed',String(on));};
 for(const id of ['rootKey','rootOverlay','scaleOverlay','chordOverlay','showDegrees','fretTuning'])$('#'+id).onchange=()=>{makeFretboard();jamLink();};
 $('.studio-shell').addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA|BUTTON|SUMMARY/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();running?stop():start();}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
 async function audition(slide){stop(slide?'Auditioning slide.':'Auditioning note.');const token=++serial;try{const b=await sampler.prepare(model.value);if(token!==serial)return;const note=events.find(e=>e.notes.some(n=>slide?n.slide:!n.slide))?.notes.find(n=>slide?n.slide:!n.slide);sampler.playNote(b,note||{pitches:slide?[62,67]:[62],slide},sampler.time+.025,1.4,1,glide);}catch(e){status.textContent=e.message;}}
 $('#hearNote').onclick=()=>audition(false);$('#hearSlide').onclick=()=>audition(true);
 $('#sampleFile').onchange=async e=>{const f=e.target.files[0],id=model.value;if(!f)return;stop('Checking isolated sample…');try{await sampler.useLocal(id,f,+$('#samplePitch').value);mode.value='sample';showVoice();status.textContent='Your instrument sample is ready; confirm its root pitch.';}catch(err){status.textContent=err.message;}e.target.value='';};
 $('#resetSample').onclick=()=>{stop('Restored included sample.');sampler.clearLocal(model.value);showVoice();};
 $('#audioFile').onchange=e=>{stop();if(url)URL.revokeObjectURL(url);url=null;audio.removeAttribute('src');audio.load();const f=e.target.files[0];if(!f){activeRecording='';mode.value=hasDemo?'demo':'sample';$('#audioNotice').textContent='No local recording selected.';return;}url=URL.createObjectURL(f);audio.src=url;activeRecording=url;audio.load();mode.value='recording';$('#trainer').checked=false;reportTrainer();};
 audio.addEventListener('loadedmetadata',()=>{$('#audioNotice').textContent=activeRecording===lesson.referenceAudio?'Included phrase ready · estimated pitch-target alignment.':'Recording ready · proportional cursor only.';});
 audio.addEventListener('error',()=>{$('#audioNotice').textContent='Recording cannot be opened. Sampled and silent practice are available.';});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(running||loading))stop('Paused while page is in background.');});
 if(seconds){$('#metro').disabled=true;$('#countIn').disabled=true;$('#metro').parentElement.title='Recorded time in seconds; beat grid not measured';$('#countIn').parentElement.title='Count-in requires a guide or measured beat grid';}
 setTempo(lesson.tempo);showVoice();makeFretboard();makeTab();reportTrainer();jamLink();
 if(requested&&!all.some(x=>x.id===requested))status.textContent='Unknown lesson; showing the Open G study.';
})();
