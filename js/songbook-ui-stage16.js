'use strict';
(()=>{
 const C=window.BGASongCore16,D=window.BGASongbook16,$=id=>document.getElementById(id);
 const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const base='songbook-player.html?song=';
 if($('s16Library')){
  const q=$('s16Search'),filter=$('s16Style'),draw=()=>{
   const text=q.value.trim().toLowerCase(),style=filter.value;
   const list=D.songs.filter(s=>(!style||s.style===style)&&(s.title+' '+s.style+' '+s.source.authors).toLowerCase().includes(text));
   $('s16Count').textContent=list.length+' of '+D.songs.length+' playable historical editions';
   $('s16Library').innerHTML=list.map(s=>'<article class="card s16-song"><p class="small muted">'+E(s.style)+' · '+s.source.year+' edition</p><h3>'+E(s.title)+'</h3><p>'+E(s.description)+'</p><p class="small">'+s.bars.length+' printed melody sections/measures · Open G / Open D</p><a class="button" href="'+base+encodeURIComponent(s.id)+'">Open tab and words</a> <a href="'+E(s.source.url)+'" target="_blank" rel="noopener noreferrer">Original source</a></article>').join('')||'<p>No playable songs match those filters.</p>';
  };
  filter.innerHTML='<option value="">All styles</option>'+[...new Set(D.songs.map(s=>s.style))].map(s=>'<option>'+E(s)+'</option>').join('');
  q.addEventListener('input',draw);filter.addEventListener('change',draw);draw();
  return;
 }
 if(!$('s16Song'))return;
 const sampler=new window.BGAGuitar.Sampler(),query=new URLSearchParams(location.search);
 const CHORD_KEY='bga:songbook-chords:v16';let chords={};
 try{const raw=JSON.parse(window.localStorage.getItem(CHORD_KEY)||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))chords=Object.fromEntries(Object.entries(raw).filter(([k,v])=>/^[a-z0-9-]+:[gd]:[1-9][0-9]*$/.test(k)&&typeof v==='string'&&v.length<=100));}catch{}
 const cueKey=(i)=>song.id+':'+$('s16Tuning').value+':'+i;
 const cue=i=>chords[cueKey(i)]||'';
 function textWithCues(){const txt=C.textTab(score);const ls=score.bars.filter(b=>cue(b.number)).map(b=>'Bar '+b.number+': '+cue(b.number));return txt+(ls.length?'\n\nLearner chord annotations (not source-verified):\n'+ls.join('\n'):'')}
 function cueDisplay(){const n=Number($('s16ChordBar').value)||1;$('s16ChordText').value=cue(n);for(const b of score.bars){const el=$('s16Cue'+b.number);if(el){el.textContent=cue(b.number)?'Your chord cue: '+cue(b.number):'';el.hidden=!cue(b.number)}}$('s16Text').textContent=textWithCues();}
 function saveCue(remove){const n=Number($('s16ChordBar').value),value=$('s16ChordText').value.trim().slice(0,100);if(!Number.isInteger(n)||n<1||n>score.bars.length)return;const key=cueKey(n);if(remove||!value)delete chords[key];else chords[key]=value;try{window.localStorage.setItem(CHORD_KEY,JSON.stringify(chords));$('s16ChordStatus').textContent=remove?'Chord cue removed.':'Chord cue saved for this song and tuning.'}catch{$('s16ChordStatus').textContent='Updated for this session only; local storage unavailable.'}cueDisplay()}
 let song=D.songs.find(s=>s.id===query.get('song'))||D.songs[0],score,position=0,playing=false,loading=false,epoch=0,anchor=0,anchorBeat=0,rate=1,queue=[],next=0,active=-1,frame=0,audio=true,samples=null,range=null;
 const current=()=>playing?C.clamp(anchorBeat+(clock()-anchor)*rate,anchorBeat,range.end):position;
 const clock=()=>audio?sampler.time:performance.now()/1000;
 const status=s=>{$('s16Status').textContent=s};
 const listen=(id,event,fn)=>$(id).addEventListener(event,fn);
 const bpm=()=>song.tempo*Number($('s16Speed').value)/100;
 function stop(keep=true){
  if(playing&&keep)position=current();epoch++;playing=false;loading=false;cancelAnimationFrame(frame);sampler.stopAll();$('s16Play').disabled=false;
  $('s16Pause').disabled=true;
 }
 function section(){
  const r=C.range(score,$('s16First').value,$('s16Last').value);
  $('s16First').value=r.first;$('s16Last').value=r.last;return r;
 }
 function show(beat,follow=true){
  position=beat;$('s16Seek').value=beat;$('s16Beat').textContent=(beat.toFixed(2))+' / '+score.length.toFixed(2)+' quarter-note beats';
  const p=C.at(score,beat);$('s16Now').textContent=beat>=score.length?'End of tune':'Measure '+p.bar+' · '+(p.event.pitch===null?'Rest':C.note(p.event.pitch)+' · string '+p.event.position.s+', fret '+p.event.position.f+(p.event.tie?' (hold)':''));
  $('s16LyricNow').textContent=score.bars[p.bar-1].lyric;
  if(p.index!==active){
   if(active>=0){document.querySelectorAll('[data-s16-event="'+active+'"]').forEach(el=>el.classList.remove('s16-active'));}
   active=p.index;document.querySelectorAll('[data-s16-event="'+active+'"]').forEach(el=>el.classList.add('s16-active'));
   if(follow&&$('s16Follow').checked&&playing){const el=$('s16Bar'+p.bar);if(el){const rect=el.getBoundingClientRect();const dock=$('desk181Dock')||$('mobile18Dock'),reserved=dock&&!dock.hidden?dock.getBoundingClientRect().height:0;if(rect.top<0||rect.bottom>window.innerHeight-reserved)el.scrollIntoView({block:'nearest',behavior:'auto'})}}
  }
 }
 function schedule(){
  if(!playing)return;const now=clock(),beat=current();
  if(audio)while(next<queue.length&&anchor+(queue[next].beat-anchorBeat)/rate<=now+.18){
   const e=queue[next++],when=Math.max(now+.005,anchor+(e.beat-anchorBeat)/rate),endTime=anchor+(e.beat+e.duration-anchorBeat)/rate;
   if(endTime>when+.008)sampler.playNote(samples,$('s16Slurs').checked&&e.slideFrom!==null&&e.slideFrom!==undefined?{pitches:[e.slideFrom,e.pitch],slide:true}:{pitches:[e.pitch]},when,endTime-when,1,Math.min(.18,(endTime-when)*.45));
  }
  show(beat);
  if(beat>=range.end-1e-5){
   if($('s16Loop').checked){position=range.start;restart(position);return}
   stop(false);show(range.end,false);status('Reached the end of the selected section.');return;
  }
  frame=requestAnimationFrame(schedule);
 }
 function restart(at){
  cancelAnimationFrame(frame);sampler.stopAll();anchorBeat=at;anchor=clock()+.06;queue=C.audibleSlice(score,at,range.end);next=0;playing=true;rate=bpm()/60;show(at,false);frame=requestAnimationFrame(schedule);
 }
 async function play(){
  if(playing||loading)return;
  range=section();let at=position;
  if(at<range.start||at>=range.end-1e-5)at=range.start;
  const seq=++epoch;loading=true;$('s16Play').disabled=true;$('s16Pause').disabled=false;
  audio=$('s16Mode').value==='sound';
  try{
   if(audio){status('Preparing the existing guitar samples…');samples=await sampler.prepare($('s16Voice').value);}
   if(seq!==epoch)return;loading=false;status(audio?'Playing the historical vocal melody using the selected isolated-note sample bank.':'Silent practice: follow the notes and words.');restart(at);
  }catch(e){if(seq!==epoch)return;stop(false);status('Audio unavailable: '+e.message+'. Select Silent practice to continue.')}
 }
 function render(){
  stop(false);score=C.translate(song,$('s16Tuning').value,$('s16Fingering').value);active=-1;
  $('s16Song').value=song.id;$('s16Title').textContent=song.title;$('s16Lead').textContent=song.description;$('s16Edition').textContent=song.source.title+' · '+song.source.authors;
  $('s16Complete').textContent=song.printed;$('s16Rights').textContent=song.source.rights;$('s16Source').href=song.source.url;$('s16Source').textContent='View original edition';$('s16Listening').innerHTML=song.listening?.length?'<h3>Compare historical performances</h3><p>These institution-hosted listening pages document other versions; they are not the source for the tab and are not copied or embedded.</p><ul>'+song.listening.map(l=>'<li><a href="'+E(l.url)+'" target="_blank" rel="noopener noreferrer">'+E(l.title)+'</a></li>').join('')+'</ul>':'';
  $('s16Scan').hidden=!song.source.file;if(song.source.file){$('s16ScanImage').src=song.source.file;$('s16ScanImage').alt='Historical notated melody for '+song.title;}
  $('s16TuningNotes').textContent=score.tuning.name+' · low to high: '+score.tuning.notes.join(' – ')+' · source key '+song.sourceKey+' · '+song.meter;
  $('s16TempoRead').textContent=bpm().toFixed(0)+' BPM ('+$('s16Speed').value+'%)';
  const opt=score.bars.map(b=>'<option value="'+b.number+'">'+b.number+'</option>').join('');
  $('s16First').innerHTML=opt;$('s16Last').innerHTML=opt;$('s16ChordBar').innerHTML=opt;$('s16ChordBar').value=1;$('s16First').value=1;$('s16Last').value=score.bars.length;
  $('s16Sections').innerHTML='<option value="all">Whole song</option><option value="custom">Custom measure range</option>'+score.sections.map((s,i)=>'<option value="'+i+'">'+E(s.label)+'</option>').join('');
  $('s16Sections').value='all';range=section();$('s16Seek').max=score.length;$('s16Seek').step='.01';
  let ix=0;
  $('s16Tab').innerHTML=score.bars.map(b=>{
   const indices=b.events.map(e=>({e,i:ix++}));
   const marker=score.sections.find(s=>s.start===b.number);
   return '<article class="s16-bar" id="s16Bar'+b.number+'">'+(marker?'<p class="s16-section">'+E(marker.label)+'</p>':'')+'<div class="s16-bar-header"><button type="button" class="secondary" data-s16-seek="'+b.start+'" aria-label="Seek measure '+b.number+'">Measure '+b.number+'</button><span>'+b.duration.toFixed(2).replace(/\.?0+$/,'')+' beats</span></div><p class="s16-chord-cue" id="s16Cue'+b.number+'" hidden></p><div class="s16-scroll"><table class="s16-staff" aria-label="Measure '+b.number+' guitar tablature"><tbody>'+[1,2,3,4,5,6].map(s=>'<tr><th scope="row">'+E(score.tuning.notes[6-s])+'</th>'+indices.map(({e,i})=>'<td data-s16-event="'+i+'"><span>'+((e.position?.s===s)?(e.tie?'~':e.slideFrom!==null&&e.slideFrom!==undefined?'s':'')+e.position.f:'–')+'</span></td>').join('')+'</tr>').join('')+'<tr class="s16-rhythm"><th scope="row">Beats</th>'+indices.map(({e,i})=>'<td data-s16-event="'+i+'">'+(e.pitch===null?'R ':'')+String(+e.duration.toFixed(3))+'</td>').join('')+'</tr></tbody></table></div><p class="s16-lyric">'+E(b.lyric||'—')+'</p></article>';
  }).join('');
  $('s16Words').innerHTML=score.sections.map(sec=>'<section><h3>'+E(sec.label)+'</h3><p>'+score.bars.slice(sec.start-1,sec.end).filter(b=>b.lyric).map(b=>E(b.lyric)).join(' ')+'</p></section>').join('');
  cueDisplay();
  $('s16Repertoire').href='repertoire-planner.html?song='+encodeURIComponent('catalogue:'+song.id);
  position=0;show(0,false);status('Ready. Choose your tuning and fingering, then play or follow the silent tab.');
 }
 $('s16Song').innerHTML=D.songs.map(s=>'<option value="'+E(s.id)+'">'+E(s.title)+'</option>').join('');
 $('s16Voice').innerHTML=window.BGAGuitar.VOICES.map(v=>'<option value="'+E(v.id)+'">'+E(v.name)+'</option>').join('');
 listen('s16Song','change',()=>{song=D.songs.find(s=>s.id===$('s16Song').value)||D.songs[0];render()});
 ['s16Tuning','s16Fingering'].forEach(id=>listen(id,'change',render));
 listen('s16Play','click',play);
 listen('s16Pause','click',()=>{stop();show(position,false);status('Paused. Play resumes from the current position.')});
 listen('s16Stop','click',()=>{stop(false);range=section();show(range.start,false);status('Returned to start of selected section.')});
 listen('s16Seek','input',()=>{stop(false);show(Number($('s16Seek').value),false);status('Position selected. Press Play to continue.')});
 function sectionChanged(){stop(false);range=section();show(range.start,false);status('Section selected.')}
 ['s16First','s16Last'].forEach(id=>listen(id,'change',()=>{$('s16Sections').value='custom';sectionChanged()}));
 listen('s16Sections','change',()=>{const v=$('s16Sections').value;if(v==='custom'){sectionChanged();return}const sec=v==='all'?{start:1,end:score.bars.length}:score.sections[Number(v)];$('s16First').value=sec.start;$('s16Last').value=sec.end;sectionChanged()});
 listen('s16Speed','input',()=>{stop();$('s16TempoRead').textContent=bpm().toFixed(0)+' BPM ('+$('s16Speed').value+'%)';status('Tempo changed. Press Play to continue.')});
 ['s16Voice','s16Mode','s16Slurs'].forEach(id=>listen(id,'change',()=>{stop();status('Playback setting changed. Press Play to continue.')}));
 listen('s16Tab','click',ev=>{const b=ev.target.closest('[data-s16-seek]');if(b){stop(false);show(Number(b.dataset.s16Seek),false);status('Measure selected.')}});
 listen('s16Print','click',()=>{stop();window.print()});
 listen('s16Download','click',()=>{const blob=new Blob([textWithCues()+'\n\n'+song.printed+'\n'+song.source.url],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=song.id+'-'+$('s16Tuning').value+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)});
 listen('s16ChordBar','change',cueDisplay);listen('s16ChordSave','click',()=>saveCue(false));listen('s16ChordRemove','click',()=>saveCue(true));window.addEventListener('pagehide',()=>stop(false));render();
})();
