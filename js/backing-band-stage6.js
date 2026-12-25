/* Blues Guitar Academy — Stage 6: recording-based accompaniment player */
(function(root){
 'use strict';
 const data=root.BGA_BACKING_STAGE6, dsp=root.BackingDSP;
 if(!data||!dsp)return;
 const NOTES=data.notes, NAMES=['drums','bass','harmony'], $=id=>document.getElementById(id);
 const el={};for(const k of ['bandMeter','bandStyle','bandKey','bandTempo','bandTempoReadout','bandResetTempo','bandTuning','bandSource','bandGuide','bandGuideNote','bandPlay','bandPause','bandStop','bandLoop','bandSeek','bandTime','bandPosition','bandCurrent','bandStatus','bandExport','bandMaster','bandMasterReadout','bandResetMixer','bandChordLinks','bandBusMixer','bandProgress','bandPulse','bandReload'])el[k]=$(k);
 if(!el.bandStyle)return;
 const url=new URLSearchParams(location.search);
 const keyIndex=x=>NOTES.indexOf(x),mod=n=>(n%12+12)%12;
 const shift=(from,to)=>mod(to-from+6)-6;
 const time=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n)%60)).padStart(2,'0');
 const tuningDefaults={'open-g':7,'open-d':2,'open-d-minor':2,'open-e':4,'open-a':9,standard:4};
 const tuningList=data.tunings;
 let ctx=null,master=null,nodes=[],cache=new Map(),rendered=null,worker=null,workerReject=null,working=false,token=0,playing=false,anchor=0,offset=0,raf=0,loopCount=0,lastTick=-1,style=data.tracks[0],targetKey=keyIndex(style.sourceKey),bpm=style.sourceBpm,volumes=[1,1,1],mutes=[false,false,false],solos=[false,false,false],masterVolume=.85;
  function status(msg,error=false){el.bandStatus.textContent=msg;el.bandStatus.classList.toggle('band-error',error);}
 function setButtons(){
  el.bandPlay.disabled=working||playing;el.bandPause.disabled=!playing;el.bandStop.disabled=!(playing||working||offset>0);el.bandExport.disabled=working;el.bandSeek.disabled=working;el.bandReload.disabled=working;el.bandPlay.textContent=working?'Preparing…':offset>0?'▶ Resume':'▶ Play backing';
 }
 function effective(){const any=solos.some(Boolean);return volumes.map((n,i)=>mutes[i]||(any&&!solos[i])?0:n);}
 function updateGains(){
  const g=effective();if(ctx&&master){master.gain.setTargetAtTime(masterVolume,ctx.currentTime,.015);nodes.forEach((n,i)=>n.gain.gain.setTargetAtTime(g[i],ctx.currentTime,.015));}
 }
 function mixer(){
  const titles=['Drums / percussion','Bass / low notes','Piano / rhythm guitar'];
  const guidance=['Percussive component','Low-frequency harmonic component','Upper harmonic component'];
  el.bandBusMixer.innerHTML=titles.map((x,i)=>'<div class="band-channel"><div class="band-channel-heading"><b>'+x+'</b><span id="bandVol'+i+'Value" class="band-percent">100%</span></div><small class="muted">'+guidance[i]+'</small><label class="band-sr" for="bandVol'+i+'">Volume — '+x+'</label><input id="bandVol'+i+'" type="range" min="0" max="100" value="100" aria-label="'+x+' volume"><div class="band-channel-actions"><button type="button" class="secondary" id="bandMute'+i+'" aria-pressed="false" aria-label="Mute '+x+'">Mute</button><button type="button" class="secondary" id="bandSolo'+i+'" aria-pressed="false" aria-label="Solo '+x+'">Solo</button></div></div>').join('');
  for(let i=0;i<3;i++){
   $('bandVol'+i).oninput=e=>{volumes[i]=+e.target.value/100;$('bandVol'+i+'Value').textContent=e.target.value+'%';updateGains();};
   $('bandMute'+i).onclick=()=>{mutes[i]=!mutes[i];$('bandMute'+i).setAttribute('aria-pressed',String(mutes[i]));updateGains();};
   $('bandSolo'+i).onclick=()=>{solos[i]=!solos[i];$('bandSolo'+i).setAttribute('aria-pressed',String(solos[i]));updateGains();};
  }
  el.bandMaster.oninput=e=>{masterVolume=+e.target.value/100;el.bandMasterReadout.textContent=e.target.value+'%';updateGains();};
  el.bandResetMixer.onclick=()=>{volumes=[1,1,1];mutes=[false,false,false];solos=[false,false,false];masterVolume=.85;for(let i=0;i<3;i++){$('bandVol'+i).value=100;$('bandVol'+i+'Value').textContent='100%';$('bandMute'+i).setAttribute('aria-pressed','false');$('bandSolo'+i).setAttribute('aria-pressed','false');}el.bandMaster.value=85;el.bandMasterReadout.textContent='85%';updateGains();};
 }
 const form=()=>style.style==='vamp'?[0]:[0,0,0,0,5,5,0,0,7,5,0,7];
 function chord(off){return NOTES[mod(targetKey+off)]+(style.style==='minor'&&off!==7?'m': '7');}
 function chordLinks(){
  const t=el.bandTuning.value,minor=style.style==='minor';
  const offs=style.style==='vamp'?[0]:[0,5,7];
  el.bandChordLinks.innerHTML=offs.map(off=>'<a class="band-chord-link" href="chord-reference.html?tuning='+encodeURIComponent(t)+'&root='+mod(targetKey+off)+'&quality='+(minor&&off!==7?'min':'7')+'"><strong>'+chord(off)+'</strong><span>'+(['I','IV','V'][[0,5,7].indexOf(off)])+' chord diagrams ↗</span></a>').join('');
 }
 function guide(){
  el.bandGuide.innerHTML=form().map((off,i)=>'<div class="band-bar" data-bar="'+i+'"><span>'+(style.style==='vamp'?'Vamp':'Bar '+(i+1))+'</span><b>'+chord(off)+'</b><small>'+(off===0?(style.style==='minor'?'i':'I'):(off===5?(style.style==='minor'?'iv':'IV'):'V'))+'</small></div>').join('');
  el.bandPulse.innerHTML=Array.from({length:style.pulses},(_,i)=>'<span class="band-beat">'+(i+1)+'</span>').join('');
  const evidence=style.analysis.formRootTopTwoBars;
  el.bandGuideNote.textContent=(style.style==='vamp'?'One-chord practice reference. ':evidence>=10?'Requested 12-bar chart; low-note/harmonic analysis found the expected root among the two strongest pitch classes in '+evidence+'/12 guide windows. ':'Traditional 12-bar reference only; this take did not closely match the requested bar-by-bar root sequence. ')+(style.meter==='12/8'?'Four dotted-quarter pulses per bar, each divided into three. ':'')+'Not a verified transcription or exact chord cursor. Listen for chord changes.';
  chordLinks();
 }
 function duration(){return rendered?rendered.channels[0].length/rendered.sampleRate:style.seconds*style.sourceBpm/bpm;}
 function millis(){return playing?Math.max(0,ctx.currentTime-anchor)+offset:offset;}
 function uiPosition(){
  const d=duration(),elapsed=millis(),loops=el.bandLoop.checked?Math.floor(elapsed/d):0,pos=el.bandLoop.checked?elapsed%d:Math.min(elapsed,d);
  el.bandSeek.max=String(d);el.bandSeek.value=String(pos);el.bandTime.textContent=time(pos)+' / '+time(d);el.bandPosition.textContent='Take '+(loopCount+loops+1);el.bandProgress.style.width=(100*pos/d).toFixed(2)+'%';
  const pulse=Math.floor(pos*bpm/60),bar=Math.floor(pulse/style.pulses),beat=mod(pulse)%style.pulses; // meters here are 3 or 4 pulses, dividing 12
  if(pulse!==lastTick){
   lastTick=pulse;
   const activeBar=style.style==='vamp'?0:bar<12?bar:-1;
   [...el.bandGuide.children].forEach((x,i)=>x.classList.toggle('band-guide-current',i===activeBar&&style.analysis.formRootTopTwoBars>=10));
   [...el.bandPulse.children].forEach((x,i)=>x.classList.toggle('band-beat-current',i===beat));
   el.bandCurrent.textContent='Guide pulse '+(beat+1)+(style.style==='vamp'?' · vamp':bar<12?' · reference bar '+(bar+1):' · ending')+' (approx.)';
  }
 }
 function tick(){
  if(!playing)return;uiPosition();
  if(!el.bandLoop.checked&&millis()>=duration()){halt();offset=0;loopCount=0;uiPosition();status('Take finished. Play again or turn on repeat.');setButtons();return;}
  raf=requestAnimationFrame(tick);
 }
 function halt(){
  playing=false;if(raf)cancelAnimationFrame(raf);raf=0;
  for(const n of nodes){try{n.source.stop();}catch{}try{n.source.disconnect();n.gain.disconnect();}catch{}}
  nodes=[];
 }
 function cancelPrepare(){token++;if(worker){worker.terminate();worker=null;}if(workerReject){const reject=workerReject;workerReject=null;reject(Error("Cancelled"));}working=false;}
 function editChanged(announce=true){
  halt();cancelPrepare();rendered=null;offset=0;loopCount=0;lastTick=-1;uiPosition();setButtons();
  if(announce)status('Ready. Playback will prepare the selected recording, key and tempo.');
 }
 function sourceLabels(){
  const a=style.analysis,sd=shift(keyIndex(style.sourceKey),targetKey);
  el.bandSource.innerHTML='<strong>'+style.name+'</strong><p>'+style.description+'</p><p class="small">Source: '+style.sourceKey+' (estimated tonic; requested '+style.requestedKey+'), '+style.sourceBpm+' BPM reference; measured pulse estimate '+a.tempoEstimate+' BPM. '+style.seconds.toFixed(1)+' s recording. Pitch shift '+(sd>0?'+':'')+sd+' semitone'+(Math.abs(sd)===1?'':'s')+'. Meter and form are requested practice references, not verified notation.</p>';
  el.bandTempoReadout.textContent=bpm+' BPM'+(style.meter==='12/8'?' (dotted-quarter pulses)':'');
  guide();lastTick=-1;uiPosition();
 }
 function chooseStyle(id,keepKey=false){
  const next=data.tracks.find(t=>t.id===id);if(!next)return;
  style=next;if(!keepKey)targetKey=keyIndex(style.sourceKey);bpm=style.sourceBpm;
  el.bandKey.value=String(targetKey);el.bandTempo.min=String(Math.ceil(style.sourceBpm*.65));el.bandTempo.max=String(Math.floor(style.sourceBpm*1.5));el.bandTempo.value=String(bpm);
  editChanged();sourceLabels();
 }
 function populateStyles(preferred){
  const list=data.tracks.filter(t=>el.bandMeter.value==='all'||t.meter===el.bandMeter.value);
  el.bandStyle.innerHTML=list.map(t=>'<option value="'+t.id+'">'+t.name+' · '+t.meter+'</option>').join('');
  el.bandStyle.value=list.some(t=>t.id===preferred)?preferred:list[0].id;chooseStyle(el.bandStyle.value);
 }
 async function audioContext(){
  if(!ctx){
   const C=root.AudioContext||root.webkitAudioContext;if(!C)throw Error('This browser does not support Web Audio. Try a recent Chrome, Firefox, Safari or Edge browser.');
   try{ctx=new C({sampleRate:24000});}catch{ctx=new C();}
   master=ctx.createGain();master.gain.value=masterVolume;master.connect(ctx.destination);
  }
  if(ctx.state==='suspended')await ctx.resume();return ctx;
 }
 async function loadBuses(t){
  if(cache.has(t.id)){const x=cache.get(t.id);cache.delete(t.id);cache.set(t.id,x);return x;}
  if(typeof fetch!=='function')throw Error('Audio loading is not supported here.');
  const buffers=await Promise.all(NAMES.map(async n=>{
   const res=await fetch(t.assets[n]);if(!res.ok)throw Error('Could not load '+n+' audio (HTTP '+res.status+'). Check the assets/audio/backing folder.');
   const b=await ctx.decodeAudioData(await res.arrayBuffer()),raw=b.getChannelData(0);
   if(Math.abs(raw.length/b.sampleRate-t.seconds)>.09)throw Error('Audio duration does not match the recording manifest.');
   const x=raw.length===t.frames&&b.sampleRate===t.sampleRate?raw.slice():dsp.resample(raw,t.frames);
   return x;
  }));
  const x={channels:buffers,sampleRate:t.sampleRate};cache.set(t.id,x);while(cache.size>2)cache.delete(cache.keys().next().value);return x;
 }
 function workerEdit(args,myToken){
  return new Promise((resolve,reject)=>{
   if(typeof Worker==='undefined'){try{resolve(dsp.prepare(args));}catch(err){reject(err);}return;}
   try{worker=new Worker('js/backing-worker-stage6.js');}catch(err){try{resolve(dsp.prepare(args));}catch(e){reject(e);}return;}
   const w=worker;workerReject=reject;
   w.onmessage=e=>{if(worker===w){worker=null;workerReject=null;}w.terminate();if(myToken!==token){reject(Error('Cancelled'));return;}if(e.data.error)reject(Error(e.data.error));else resolve(e.data.channels);};
   w.onerror=e=>{if(worker===w){worker=null;workerReject=null;}w.terminate();if(myToken!==token){reject(Error('Cancelled'));return;}try{resolve(dsp.prepare(args));}catch(err){reject(err);}};
   w.postMessage(args); // keep cached source channels intact
  });
 }
 async function prepareAction(){
  if(rendered)return rendered;
  const myToken=++token,t=style,wantedBpm=bpm,wantedKey=targetKey;working=true;setButtons();
  try{
   await audioContext();status('Loading the three recording buses…');
   const raw=await loadBuses(t);if(myToken!==token)throw Error('Cancelled');
   status('Preparing pitch and tempo edits…');
   const semitones=shift(keyIndex(t.sourceKey),wantedKey),args={...raw,sourceBpm:t.sourceBpm,targetBpm:wantedBpm,semitones};
   const channels=semitones||wantedBpm!==t.sourceBpm?await workerEdit(args,myToken):raw.channels;
   if(myToken!==token)throw Error('Cancelled');
   rendered={channels,sampleRate:raw.sampleRate};return rendered;
  }finally{if(myToken===token){working=false;setButtons();}}
 }
 async function play(){
  if(working||playing)return;
  const currentStyle=style,currentBpm=bpm,currentKey=targetKey;
  try{
   await audioContext();if(style!==currentStyle||bpm!==currentBpm||targetKey!==currentKey)return;const r=await prepareAction();
   if(!r||style!==currentStyle||bpm!==currentBpm||targetKey!==currentKey)return;
   const len=r.channels[0].length,d=len/r.sampleRate,at=ctx.currentTime+.08,start=Math.min(offset,Math.max(0,d-.015));
   const gains=effective();nodes=r.channels.map((x,i)=>{
    const buffer=ctx.createBuffer(1,x.length,r.sampleRate);buffer.copyToChannel(x,0);
    const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=el.bandLoop.checked;source.loopStart=0;source.loopEnd=d;gain.gain.value=gains[i];source.connect(gain);gain.connect(master);return {source,gain};
   });
   offset=start;anchor=at;playing=true;master.gain.value=masterVolume;nodes.forEach(n=>n.source.start(at,start));lastTick=-1;status('Playing '+style.name+' · target '+NOTES[targetKey]+' · '+bpm+' BPM.');setButtons();tick();
  }catch(e){if(e.message==='Cancelled')return;halt();status(e.message||String(e),true);setButtons();}
 }
 function pause(){
  if(!playing)return;const d=duration(),elapsed=millis();loopCount+=el.bandLoop.checked?Math.floor(elapsed/d):0;offset=el.bandLoop.checked?elapsed%d:Math.min(elapsed,d);halt();uiPosition();status('Paused.');setButtons();
 }
 function stop(){halt();cancelPrepare();offset=0;loopCount=0;lastTick=-1;uiPosition();setButtons();status('Stopped.');}
 async function exportWav(){
  if(working)return;const wasPlaying=playing;if(wasPlaying)pause();
  try{await audioContext();const r=await prepareAction();const out=dsp.mixWav(r.channels,effective(),r.sampleRate,masterVolume);const blob=new Blob([out.bytes],{type:'audio/wav'}),link=document.createElement('a'),href=URL.createObjectURL(blob);link.href=href;link.download='blues-backing-'+style.id+'-'+NOTES[targetKey].replace('♯','-sharp').replace('♭','-flat')+'-'+bpm+'bpm.wav';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);status('One mixed take exported as WAV.'+(out.limited?' Peak normalisation prevented clipping.':''));}
  catch(e){if(e.message!=='Cancelled')status(e.message||String(e),true);}
 }
 el.bandMeter.innerHTML='<option value="all">All meters</option>'+['4/4','12/8','3/4'].map(m=>'<option value="'+m+'">'+m+'</option>').join('');
 el.bandKey.innerHTML=NOTES.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');
 el.bandTuning.innerHTML=tuningList.map(t=>'<option value="'+t.id+'">'+t.name+' · '+t.strings.join(' ')+'</option>').join('');
 el.bandTuning.value=tuningList.some(t=>t.id===url.get('tuning'))?url.get('tuning'):'open-g';
 el.bandMeter.onchange=()=>populateStyles(style.id);
 el.bandStyle.onchange=()=>chooseStyle(el.bandStyle.value);
 el.bandKey.onchange=()=>{targetKey=+el.bandKey.value;editChanged();sourceLabels();};
 el.bandTempo.oninput=()=>{bpm=+el.bandTempo.value;editChanged();sourceLabels();};
 el.bandResetTempo.onclick=()=>{bpm=style.sourceBpm;el.bandTempo.value=String(bpm);editChanged();sourceLabels();};
 el.bandTuning.onchange=chordLinks;
 el.bandPlay.onclick=play;el.bandPause.onclick=pause;el.bandStop.onclick=stop;el.bandExport.onclick=exportWav;
 el.bandSeek.oninput=()=>{const next=+el.bandSeek.value,was=playing;if(was)pause();offset=Math.min(next,Math.max(0,duration()-.015));lastTick=-1;uiPosition();setButtons();if(was)play();};
 el.bandLoop.onchange=()=>{if(playing){const elapsed=millis(),d=duration();offset=elapsed%d;loopCount+=Math.floor(elapsed/d);halt();play();}else uiPosition();};
 el.bandReload.onclick=()=>{halt();cancelPrepare();cache.clear();rendered=null;offset=0;loopCount=0;lastTick=-1;uiPosition();setButtons();status('Audio cache cleared. Select Play to reload the files.');};
 mixer();populateStyles(url.get('style')||data.tracks[0].id);
 if(url.has('key')&&/^\d+$/.test(url.get('key'))&&+url.get('key')<12){targetKey=+url.get('key');el.bandKey.value=String(targetKey);editChanged(false);sourceLabels();}
 if(url.has('tempo')&&/^\d+(?:\.\d+)?$/.test(url.get('tempo'))){const requested=Number(url.get('tempo'));bpm=Math.max(+el.bandTempo.min,Math.min(+el.bandTempo.max,Math.round(requested)));el.bandTempo.value=String(bpm);editChanged(false);sourceLabels();if(bpm!==requested)status('Requested practice tempo was adjusted to this recording’s supported range.');}
 // Testable state and transport methods, not a second UI.
 root.BGABacking={play,pause,stop,exportWav,inspect:()=>({style:style.id,bpm,targetKey,playing,working,offset,duration:duration(),loopCount,gains:effective(),master:masterVolume,nodeCount:nodes.length})};
})(typeof window!=='undefined'?window:globalThis);
