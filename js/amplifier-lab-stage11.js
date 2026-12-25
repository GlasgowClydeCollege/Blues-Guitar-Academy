(()=>{'use strict';
const C=window.BGATone,A=window.BGAToneAudio,U=window.BGAStudioUI,{$,esc,opts,voices,controls,status}=U;
const player=new A.TonePlayer();let config=C.sanitize(C.PRESETS.clean.config,true),serial=0;
$('ampVoice').innerHTML=opts(voices);$('ampVoice').value='electric';
function response(){
 const a=C.ampCuts(config.modules.amp.params),c=C.cabCuts(config.modules.cab.params),on=config.modules.cab.enabled;
 const f=[40,60,100,250,500,1000,2000,4000,8000,12000];$('ampResponse').innerHTML=f.map(n=>{const db=C.responseDb(n,a.hp,a.lp)+(on?C.responseDb(n,c.hp,c.lp):0),val=Math.max(0,Math.min(100,(db+40)/40*100));return '<div class="studio-response-row"><span>'+n+' Hz</span><div class="studio-response-track" aria-label="'+db.toFixed(1)+' dB"><i style="width:'+val+'%"></i></div><span>'+db.toFixed(1)+' dB</span></div>'}).join('');
 $('ampSummary').textContent='Amp filter cuts: '+Math.round(a.hp)+' / '+Math.round(a.lp)+' Hz · effective soft clipping '+a.drive+'% · cabinet '+(on?Math.round(c.hp)+' / '+Math.round(c.lp)+' Hz':'bypassed')+'.';
 const p=config.modules.amp.params,cp=config.modules.cab.params;$('ampToFx').href='effects-studio.html?'+new URLSearchParams({amp:p.model,cab:on?cp.model:'none',gain:p.gain,bass:p.bass,mid:p.mid,treble:p.treble,level:p.level,low:cp.low,high:cp.high,input:config.global.input,wet:config.global.wet,output:config.global.output});
}
function sync(){player.setConfig(config);response();}
function render(){const p=config.modules.amp.params,cp=config.modules.cab.params;controls('ampControls','amp-p-',C.FX.amp.params,p,(k,v)=>{p[k]=v;sync()});controls('cabControls','cab-p-',C.FX.cab.params,cp,(k,v)=>{cp[k]=v;sync()});controls('ampLevels','amp-l-',C.GLOBAL,config.global,(k,v)=>{config.global[k]=v;sync()});$('ampCabOn').checked=config.modules.cab.enabled;response();}
$('ampCabOn').onchange=()=>{config.modules.cab.enabled=$('ampCabOn').checked;sync();status('ampStatus','Cabinet setting changed. Press Hear to compare.');};
$('ampReset').onclick=()=>{const prev=config.global.output;player.stop();config=C.sanitize(C.PRESETS.clean.config,true);config.global.output=Math.min(prev,config.global.output);sync();render();status('ampStatus','Clean starting point restored.');};
$('ampPlay').onclick=async()=>{const id=++serial;player.stop();status('ampStatus','Preparing existing isolated sample…');try{const voice=$('ampVoice').value,r=await player.decodeSample(voice);if(id!==serial)return;player.use(r.buffer,'sample',voices[voice]);player.setConfig(config);if(await player.play())status('ampStatus','Playing '+voices[voice]+' · '+(player.bypass?'dry':'amp/cab processed')+' reference.');}catch(e){if(id===serial)status('ampStatus',e.message,true);}};
$('ampStop').onclick=()=>{serial++;player.stop();status('ampStatus','Stopped.');};
function setMode(b){player.setBypass(b);$('ampDry').setAttribute('aria-pressed',String(b));$('ampWet').setAttribute('aria-pressed',String(!b));status('ampStatus',b?'A · dry reference.':'B · amplifier and cabinet processing.');}
$('ampDry').onclick=()=>setMode(true);$('ampWet').onclick=()=>setMode(false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){serial++;player.stop();status('ampStatus','Stopped in background.');}});window.addEventListener('pagehide',()=>{serial++;player.close()});sync();render();
})();
