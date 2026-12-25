(()=>{'use strict';
const C=window.BGATone,A=window.BGAToneAudio,P=window.BGAStudioStore.tones,U=window.BGAStudioUI,{$,esc,opts,voices,controls,status,download,slug}=U,q=new URLSearchParams(location.search);
const player=new A.TonePlayer();
let config=C.sanitize(C.PRESETS.direct.config,true),selected='eq',sourceSerial=0,frame=0,rendering=false,seeking=false,deleteId='',toneId='';
if(q.has('amp')){
 const c=C.sanitize(C.PRESETS.clean.config,true),p=c.modules.amp.params,cp=c.modules.cab.params;
 if(Object.hasOwn(C.AMP,q.get('amp')))p.model=q.get('amp');
 if(q.get('cab')==='none')c.modules.cab.enabled=false;else if(Object.hasOwn(C.CAB,q.get('cab')))cp.model=q.get('cab');
 for(const k of ['gain','bass','mid','treble','level'])if(q.has(k))p[k]=Number(q.get(k));
 for(const k of ['low','high'])if(q.has(k))cp[k]=Number(q.get(k));
 for(const k of ['input','wet','output'])if(q.has(k))c.global[k]=Number(q.get(k));
 config=C.sanitize(c);selected='amp';
}
$('fxVoice').innerHTML=opts(voices);$('fxVoice').value='biscuit';
$('fxPreset').innerHTML='<option value="custom">Custom chain</option>'+opts(Object.fromEntries(Object.entries(C.PRESETS).map(([k,v])=>[k,v.title])));$('fxPreset').value=q.has('amp')?'custom':'direct';
function showPreset(){const k=$('fxPreset').value;$('fxPresetInfo').textContent=C.PRESETS[k]?.desc||'Your custom effect chain. Changes apply only to the loaded material.';}
function setCustom(){$('fxPreset').value='custom';showPreset();}
function sync(){player.setConfig(config);transport();}
function transport(){
 const b=player.buffer,playing=player.playing,d=b?.duration||0,t=seeking?+$('fxSeek').value:player.position();
 $('fxSeek').disabled=!b;$('fxSeek').max=String(d||1);if(!seeking)$('fxSeek').value=String(t);$('fxTime').textContent=t.toFixed(2)+' / '+d.toFixed(2)+' s';$('fxPlay').disabled=!b||playing;$('fxPause').disabled=!playing&&!player.tail;$('fxStop').disabled=!b;$('fxExportAudio').disabled=player.kind!=='local'||rendering;$('fxExportAudio').textContent=player.bypass?'Export A dry reference (WAV)':'Export B processed local take (WAV)';
 $('fxDry').setAttribute('aria-pressed',String(player.bypass));$('fxWet').setAttribute('aria-pressed',String(!player.bypass));
 const p=player.peak(),v=Number.isFinite(p)?Math.max(-60,Math.min(0,p)):-60;$('fxMeter').style.width=((v+60)/60*100)+'%';$('fxPeak').textContent=Number.isFinite(p)?p.toFixed(1)+' dBFS':'—';$('fxMeter').parentElement?.setAttribute('aria-valuenow',String(v));
}
function tick(){transport();if(player.playing||player.tail)frame=requestAnimationFrame(tick);else frame=0;}
function animate(){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);}
function renderChain(){
 $('fxChain').innerHTML=config.order.map((k,i)=>{const m=config.modules[k],s=C.FX[k];return '<article class="studio-pedal '+s.color+' '+(m.enabled?'enabled ':'')+(selected===k?'selected':'')+'"><button type="button" class="studio-pedal-name" data-select="'+k+'" aria-pressed="'+(selected===k)+'" title="'+esc(s.name)+'">'+esc(s.short)+'</button><button type="button" class="studio-power" data-toggle="'+k+'" aria-label="'+esc(s.name+' power')+'" aria-pressed="'+m.enabled+'">'+(m.enabled?'ON':'OFF')+'</button><div class="studio-movers"><button type="button" data-move="'+k+'" data-dir="-1" aria-label="Move '+esc(s.name)+' earlier" '+(i===0?'disabled':'')+'>←</button><button type="button" data-move="'+k+'" data-dir="1" aria-label="Move '+esc(s.name)+' later" '+(i===config.order.length-1?'disabled':'')+'>→</button></div></article>';}).join('');
 $('fxChain').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.select){selected=b.dataset.select;renderChain();renderModule();return;}if(b.dataset.toggle){config.modules[b.dataset.toggle].enabled=!config.modules[b.dataset.toggle].enabled;selected=b.dataset.toggle;}else if(b.dataset.move){config=C.swap(config,b.dataset.move,+b.dataset.dir);selected=b.dataset.move;}const was=player.playing||player.tail;sync();setCustom();renderChain();renderModule();if(was)status('fxStatus','Chain structure changed. Press Play to audition from the paused position.');});
}
function renderModule(){const m=config.modules[selected],s=C.FX[selected];$('fxModuleTitle').textContent=s.name+(m.enabled?' · enabled':' · bypassed');$('fxModuleInfo').textContent=s.description;controls('fxParams','fx-param-',s.params,m.params,(k,v)=>{m.params[k]=v;sync();setCustom();});}
function renderGlobal(){controls('fxGlobal','fx-level-',C.GLOBAL,config.global,(k,v)=>{config.global[k]=v;sync();setCustom();});}
function render(){renderChain();renderModule();renderGlobal();showPreset();transport();}
function apply(c,k='custom'){const prev=config.global.output;player.pause();config=C.sanitize(c,true);config.global.output=Math.min(prev,config.global.output);selected=config.order.find(k=>config.modules[k].enabled)||'eq';$('fxPreset').value=k;player.setConfig(config);render();status('fxStatus','Settings loaded. Press Play to listen. Master level was not raised automatically.');}
$('fxPreset').onchange=()=>{const k=$('fxPreset').value;if(C.PRESETS[k])apply(C.PRESETS[k].config,k);else showPreset();};
$('fxReset').onclick=()=>apply(C.base());
async function load(kind,file){
 const n=++sourceSerial;seeking=false;player.stop();transport();status('fxStatus','Decoding existing audio…');
 try{let b,label;if(kind==='sample'){const voice=$('fxVoice').value,r=await player.decodeSample(voice);b=r.buffer;label=voices[voice]+' · isolated source (sample root ≈ MIDI '+Math.round(r.root)+')';}else{b=await player.decodeFile(file);label=file.name;}
  if(n!==sourceSerial)return;player.use(b,kind,label);$('fxSource').textContent=label+' · '+b.duration.toFixed(2)+' s · '+b.numberOfChannels+' channel(s)';transport();status('fxStatus','Source loaded. Press Play.');
 }catch(e){if(n===sourceSerial){transport();status('fxStatus','Could not load source: '+e.message+'. Previous source, if any, remains available.',true);}}
}
$('fxLoad').onclick=()=>load('sample');$('fxFile').onchange=e=>{const f=e.target.files?.[0];if(f)load('local',f);e.target.value='';};
$('fxPlay').onclick=async()=>{try{if(await player.play()){status('fxStatus',player.bypass?'Playing dry reference.':'Playing processed source.');animate();}}catch(e){status('fxStatus',e.message,true);transport();}};
$('fxPause').onclick=()=>{sourceSerial++;player.pause();transport();status('fxStatus','Paused.');};$('fxStop').onclick=()=>{sourceSerial++;player.stop();transport();status('fxStatus','Stopped.');};
$('fxLoop').onchange=()=>player.setLoop($('fxLoop').checked);
$('fxSeek').oninput=()=>{seeking=true;$('fxTime').textContent=(+$('fxSeek').value).toFixed(2)+' / '+(player.buffer?.duration||0).toFixed(2)+' s';};$('fxSeek').onchange=async()=>{seeking=false;try{await player.seek(+$('fxSeek').value);animate();}catch(e){status('fxStatus',e.message,true);}};
function bypass(b){player.setBypass(b);transport();status('fxStatus',b?'A · dry reference (shared levels and peak compressor).':'B · processed chain.');}
$('fxDry').onclick=()=>bypass(true);$('fxWet').onclick=()=>bypass(false);
$('fxExportAudio').onclick=async()=>{if(rendering)return;rendering=true;player.pause();transport();status('fxStatus','Rendering your existing recording locally…');try{const label=player.label,b=player.bypass,r=await player.exportWav();download(r.bytes,'audio/wav',slug(label.replace(/\.[^.]+$/,''))+'-'+(b?'dry':'processed')+'.wav');status('fxStatus','Exported '+r.seconds.toFixed(2)+' s WAV, '+r.channels+' channel(s). '+(r.clipped?r.clipped+' samples exceeded PCM range and were clipped; reduce levels and retry.':'No PCM samples exceeded range.'));}catch(e){status('fxStatus','Export unavailable: '+e.message,true);}rendering=false;transport();};
function listTones(){const a=P.read().slice().reverse();$('toneSaved').innerHTML='<option value="">Choose saved preset</option>'+a.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');$('toneSaved').value=a.some(x=>x.id===toneId)?toneId:'';}
$('toneSaved').onchange=()=>{toneId=$('toneSaved').value;deleteId='';$('toneDelete').textContent='Delete selected';};
$('toneSave').onclick=()=>{try{const r=P.save({name:$('toneName').value,config});toneId=r.id;listTones();status('toneStatus',P.available()?'Preset saved locally.':'Preset saved in page session only; export before leaving.',!P.available());}catch(e){status('toneStatus',e.message,true);}};
$('toneLoad').onclick=()=>{const r=P.read().find(x=>x.id===toneId);if(!r){status('toneStatus','Select a saved preset first.',true);return;}$('toneName').value=r.name;apply(r.config);status('toneStatus','Preset loaded.');};
$('toneDelete').onclick=()=>{if(!toneId)return;if(deleteId!==toneId){deleteId=toneId;$('toneDelete').textContent='Confirm delete';status('toneStatus','Press again to delete the selected preset.');return;}P.remove(toneId);toneId='';deleteId='';$('toneDelete').textContent='Delete selected';listTones();status('toneStatus','Preset deleted.');};
$('toneExport').onclick=()=>{download(JSON.stringify(P.backup(),null,2),'application/json','blues-academy-tone-presets.json');status('toneStatus','Preset backup exported.');};
$('toneImport').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>1024*1024)throw Error('Backup exceeds 1 MB.');const r=P.merge(JSON.parse(await f.text()));listTones();status('toneStatus','Imported '+r.added+' preset(s) · '+r.total+' total.');}catch(e){status('toneStatus',e.message,true);}e.target.value='';};
document.addEventListener('visibilitychange',()=>{if(document.hidden){sourceSerial++;player.pause();transport();status('fxStatus','Paused in background.');}});
window.addEventListener('pagehide',()=>{sourceSerial++;cancelAnimationFrame(frame);player.close()});
player.setConfig(config);render();listTones();
})();
