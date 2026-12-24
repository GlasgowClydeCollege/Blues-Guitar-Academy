'use strict';
(()=>{
 const $=s=>document.querySelector(s),g=window.BGAGuitar,sampler=new g.Sampler(),status=$('#soundStatus');let token=0;
 const bank=window.BGA_SAMPLE_BANK||{};
 $('#voiceCards').innerHTML=g.VOICES.map(v=>'<article class="card sound-card"><h2>'+v.name+'</h2><p>'+v.detail+'</p><p class="small muted">'+(bank[v.id]?.samples?.length||0)+' calibrated sample anchors · generated approximation</p><div class="transport"><button data-voice="'+v.id+'" data-slide="0">Hear single note</button><button class="secondary" data-voice="'+v.id+'" data-slide="1">Hear slide</button></div><a class="button voice-link" href="interactive-lesson.html?voice='+v.id+'">Practise with this sound →</a></article>').join('');
 document.querySelectorAll('button[data-voice]').forEach(b=>b.onclick=async()=>{
   const id=b.dataset.voice,slide=b.dataset.slide==='1',task=++token;sampler.stopAll();status.textContent='Preparing sample…';
   try{const samples=await sampler.prepare(id);if(task!==token)return;sampler.playNote(samples,{pitches:slide?[62,67]:[62],slide},sampler.time+.025,1.4,1,.38);status.textContent=g.VOICES.find(v=>v.id===id).name+' — '+(slide?'D4 to G4 pitch glide':'D4 isolated note')+'.';}
   catch(e){if(task===token)status.textContent=e.message;}
 });
 $('#stopSound').onclick=()=>{++token;sampler.stopAll();status.textContent='Stopped.';};
 $('#labVolume').oninput=e=>{sampler.setVolume(+e.target.value/100);$('#labVolumeLabel').textContent=e.target.value+'%';};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){++token;sampler.stopAll();}});
})();
