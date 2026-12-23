
(async()=>{
const $=s=>document.querySelector(s), status=$("#status"), audio=$("#phraseAudio");
let lesson, timer=null, playing=false, loop=false, startAt=0, startedAt=0, active=-1, tempo=72;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
try{
 const all=await (await fetch("data/interactive-lessons.json")).json();
 lesson=all[0];tempo=lesson.tempo;
 $("#lessonTitle").textContent=lesson.title;$("#lessonDescription").textContent=lesson.description;
 $("#lessonTuning").textContent=lesson.tuning;$("#tempo").value=tempo;$("#tempoValue").textContent=tempo;
 $("#tips").innerHTML=lesson.practiceTips.map(t=>`<div class="practice-tip">• ${esc(t)}</div>`).join("");
 const manifest=await (await fetch("assets/audio/manifest.json")).json();
 const source=manifest.lessons?.[lesson.id]?.full || lesson.audio;
 audio.src=source;
 audio.addEventListener("error",()=>{$("#audioNotice").textContent="No playable recording found. Add a licensed or self-recorded MP3 at "+source+" and update assets/audio/manifest.json.";status.textContent="Audio file missing — add a real recording to enable playback.";});
 audio.addEventListener("loadedmetadata",()=>{$("#audioNotice").textContent="Recording loaded. Tab cursor follows the study timeline.";});
 renderTab();
}catch(e){status.textContent="Lesson data could not be loaded. Serve this folder through a local web server or GitHub Pages.";console.error(e)}
function renderTab(){
 const grid=$("#tabGrid");grid.innerHTML="";
 for(let s=1;s<=6;s++){
  const row=document.createElement("div");row.className="tab-row";
  const label=document.createElement("div");label.className="tab-string";label.textContent="eBGDAE"[s-1]||s;row.append(label);
  lesson.notes.forEach((n,i)=>{
   const cell=document.createElement("button");cell.type="button";cell.className="tab-note"+(n.slide?" slide":"");
   cell.textContent=n.string===s?(n.fret===0?"0":n.fret):"—";
   cell.title=`Bar ${n.bar}, beat ${n.beat}: ${n.label}. Click to play from here.`;
   cell.disabled=n.string!==s;cell.dataset.note=i;
   if(n.string===s)cell.addEventListener("click",()=>seekNote(i));
   row.append(cell);
  });
  grid.append(row);
 }
 // Put bar markers above tablature as an accessible index row.
 const bars=document.createElement("div");bars.className="tab-row";
 bars.innerHTML='<div class="tab-string">Bar</div>'+lesson.notes.map((n,i)=>`<div class="bar-number">${n.beat===1?n.bar:""}</div>`).join("");
 grid.prepend(bars);
}
function noteTime(n){return ((n.bar-1)*lesson.beatsPerBar+(n.beat-1))*60/tempo}
function setActive(i){
 active=Math.max(0,Math.min(i,lesson.notes.length-1));
 document.querySelectorAll(".tab-note").forEach(el=>el.classList.toggle("active",+el.dataset.note===active));
 const n=lesson.notes[active];$("#currentNote").textContent=`Bar ${n.bar}, beat ${n.beat} · String ${n.string}, fret ${n.fret} · ${n.label}`;
 const el=document.querySelector(`.tab-note[data-note="${active}"]`);
 if(el)el.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});
}
function stopClock(){if(timer){cancelAnimationFrame(timer);timer=null}}
function clock(){
 if(!playing)return;
 const elapsed=(performance.now()-startedAt)/1000+startAt;
 let idx=0;
 for(let i=0;i<lesson.notes.length;i++){if(noteTime(lesson.notes[i])<=elapsed)idx=i;else break}
 setActive(idx);
 const end=(lesson.bars*lesson.beatsPerBar*60/tempo);
 if(elapsed>=end){if(loop){startAt=0;startedAt=performance.now();audio.currentTime=0;audio.play().catch(()=>{});}else{pause();status.textContent="Study complete. Restart or enable loop to play again.";return}}
 timer=requestAnimationFrame(clock);
}
function play(){
 if(!audio.src||audio.readyState===0){status.textContent="Add a genuine recording to the configured audio path before playing.";return}
 const duration=lesson.bars*lesson.beatsPerBar*60/tempo;
 const audioDuration=Number.isFinite(audio.duration)?audio.duration:duration;
 // Map the musical timeline proportionally onto the complete recorded phrase.
 const ratio=audioDuration/duration;
 audio.currentTime=Math.min(audioDuration-0.05,(startAt/(lesson.bars*lesson.beatsPerBar*60/lesson.tempo))*audioDuration);
 audio.playbackRate=tempo/lesson.tempo;
 audio.play().then(()=>{
  playing=true;startedAt=performance.now();status.textContent="Playing recorded performance.";stopClock();timer=requestAnimationFrame(clock);
 }).catch(()=>status.textContent="Playback could not start. Check the audio file and browser permissions.");
}
function pause(){
 if(playing){startAt+=(performance.now()-startedAt)/1000;audio.pause();}
 playing=false;stopClock();status.textContent="Paused.";
}
function seekNote(i){
 pause();startAt=noteTime(lesson.notes[i]);setActive(i);
 if(audio.src&&audio.readyState>0)play();else status.textContent="Selected note. Add the recorded phrase audio to hear it.";
}
$("#playBtn").onclick=()=>{if(!playing)play()};
$("#pauseBtn").onclick=pause;
$("#restartBtn").onclick=()=>{pause();startAt=0;setActive(0);audio.currentTime=0;status.textContent="Restarted. Press Play to begin."};
$("#loopBtn").onclick=()=>{loop=!loop;$("#loopBtn").textContent="Loop: "+(loop?"on":"off");$("#loopBtn").setAttribute("aria-pressed",String(loop))};
$("#tempo").oninput=e=>{
 const old=tempo;tempo=+e.target.value;$("#tempoValue").textContent=tempo;
 // Keep musical location stable when the tempo changes.
 if(old!==tempo){const musicalBeat=startAt*old/60;startAt=musicalBeat*60/tempo;if(playing){pause();play()}}
};
audio.addEventListener("ended",()=>{if(!loop){playing=false;stopClock();status.textContent="Recording ended."}});
})();
