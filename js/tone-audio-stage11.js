/* Processing only existing audio: all paths are silent without source material. */
(function(root){'use strict';
const C=root.BGATone;
const now=(ctx)=>ctx.currentTime||0;
function param(ctx,node,v,live){if(live&&typeof node.setTargetAtTime==='function')node.setTargetAtTime(v,now(ctx),.025);else node.value=v;}
function createGraph(ctx,raw,bypass=false){
 const cfg=C.sanitize(raw,true),nodes=[],lfos=[],setters={};
 const make=(method,...args)=>{const n=ctx[method](...args);nodes.push(n);return n;};
 const gain=(v=1)=>{const g=make('createGain');g.gain.value=v;return g;};
 const filter=(type,f,q=.707,g=0)=>{const n=make('createBiquadFilter');n.type=type;n.frequency.value=Math.min(f,ctx.sampleRate*.45);n.Q.value=q;n.gain.value=g;return n;};
 const chain=(a,...ns)=>{let n=a;for(const x of ns){n.connect(x);n=x;}return n;};
 const set=(p,v,l)=>param(ctx,p,v,l),freq=(p,v,l)=>set(p,Math.min(v,ctx.sampleRate*.45),l);
 const input=gain(C.db(cfg.global.input)),dry=gain(bypass?1:0),wet=gain(bypass?0:1),match=gain(C.db(cfg.global.wet)),master=gain(C.db(cfg.global.output));
 const limiter=make('createDynamicsCompressor');limiter.threshold.value=-3;limiter.knee.value=0;limiter.ratio.value=20;limiter.attack.value=.003;limiter.release.value=.16;
 const analyser=make('createAnalyser');analyser.fftSize=1024;
 chain(input,dry,master);chain(master,limiter,analyser,ctx.destination);
 let head=input;
 const eq=()=>[filter('lowshelf',120),filter('peaking',850,1),filter('highshelf',3500)];
 function eqSet(e,p,l){set(e[0].gain,p.bass,l);set(e[1].gain,p.mid,l);set(e[2].gain,p.treble,l);}
 // Set the waveshaping curve once. The amount adjusts pre-gain and a parallel
 // crossfade, avoiding repeated WaveShaper.curve assignment across browsers.
 function clipper(source){
   const d=gain(1),pre=gain(1),shape=make('createWaveShaper'),wetPath=gain(0),out=gain();
   shape.oversample='2x';shape.curve=C.curve(70);
   chain(source,d,out);chain(source,pre,shape,wetPath,out);
   return {out,amount(n,l){const a=n/100;set(pre.gain,1+2*a,l);set(d.gain,1-a,l);set(wetPath.gain,a,l);}};
 }
 for(const k of cfg.order){
  const module=cfg.modules[k];if(!module.enabled)continue;const p=module.params;
  if(k==='comp'){
   const n=make('createDynamicsCompressor');head=chain(head,n);
   setters[k]=(p,l)=>{set(n.threshold,p.threshold,l);set(n.ratio,p.ratio,l);set(n.knee,12,l);set(n.attack,p.attack/1000,l);set(n.release,p.release/1000,l)};
  }else if(k==='eq'){const e=eq();head=chain(head,...e);setters[k]=(p,l)=>eqSet(e,p,l);}
  else if(k==='drive'){
   const soft=clipper(head),g=gain();head=chain(soft.out,g);
   setters[k]=(p,l)=>{soft.amount(p.amount,l);set(g.gain,C.db(p.level),l)};
  }else if(k==='amp'){
   const hp=filter('highpass',80),lp=filter('lowpass',9000),e=eq(),g=gain();head=chain(head,hp);const soft=clipper(head);head=chain(soft.out,...e,lp,g);
   setters[k]=(p,l)=>{const a=C.ampCuts(p);freq(hp.frequency,a.hp,l);freq(lp.frequency,a.lp,l);soft.amount(a.drive,l);eqSet(e,{...p,mid:a.mid},l);set(g.gain,C.db(p.level),l)};
  }else if(k==='cab'){
   const hp=filter('highpass',90),lp=filter('lowpass',6200);head=chain(head,hp,lp);setters[k]=(p,l)=>{const a=C.cabCuts(p);freq(hp.frequency,a.hp,l);freq(lp.frequency,a.lp,l)};
  }else if(k==='trem'){
   const g=gain(),osc=make('createOscillator'),depth=gain();osc.type='sine';osc.connect(depth).connect(g.gain);lfos.push(osc);head=chain(head,g);
   setters[k]=(p,l)=>{const d=p.depth/100;set(osc.frequency,p.rate,l);set(depth.gain,d/2,l);set(g.gain,1-d/2,l);};osc.start(now(ctx));
  }else if(k==='delay'){
   const n=make('createDelay',1),fb=gain(0),lp=filter('lowpass',3400),d=gain(),w=gain(),out=gain();chain(head,d,out);chain(head,n,w,out);chain(n,lp,fb,n);head=out;
   setters[k]=(p,l)=>{set(n.delayTime,p.time/1000,l);set(fb.gain,p.feedback/100,l);set(d.gain,1-p.mix/100,l);set(w.gain,p.mix/100,l)};
  }else if(k==='room'){
   const d=gain(),out=gain(),taps=[1,1.73,3.1].map(x=>({x,n:make('createDelay',.5),g:gain()}));chain(head,d,out);for(const t of taps)chain(head,t.n,t.g,out);head=out;
   setters[k]=(p,l)=>{set(d.gain,1-p.mix/100,l);for(const [i,t] of taps.entries()){set(t.n.delayTime,p.size/1000*t.x,l);set(t.g.gain,p.mix/100*[.48,.32,.20][i],l)}};
  }
  setters[k]?.(p,false);
 }
 chain(head,match,wet,master);
 let disposed=false;
 return {input,analyser,config:cfg,
   setBypass(b){if(disposed)return;set(dry.gain,b?1:0,true);set(wet.gain,b?0:1,true)},
   update(c){if(disposed)return false;const next=C.sanitize(c,true);if(String(next.order)!==String(cfg.order)||C.ORDER.some(k=>next.modules[k].enabled!==cfg.modules[k].enabled))return false;for(const k of C.ORDER)setters[k]?.(next.modules[k].params,true);set(input.gain,C.db(next.global.input),true);set(match.gain,C.db(next.global.wet),true);set(master.gain,C.db(next.global.output),true);return true;},
   dispose(){if(disposed)return;disposed=true;for(const l of lfos)try{l.stop();}catch{}for(const n of nodes)try{n.disconnect();}catch{}}
 };
}
class TonePlayer{
 constructor(){this.ctx=null;this.buffer=null;this.kind='';this.label='';this.config=C.base();this.bypass=false;this.loop=false;this.source=null;this.graph=null;this.offset=0;this.started=0;this.playing=false;this.tail=false;this.timer=0;this.serial=0;this.meter=new Float32Array(1024);}
 async ready(){if(!this.ctx){const AC=root.AudioContext||root.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable.');this.ctx=new AC();}if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')await this.ctx.resume();return this.ctx;}
 async decodeSample(voice){const ctx=await this.ready(),samples=root.BGA_SAMPLE_BANK?.[voice]?.samples;if(!samples?.length)throw Error('Isolated sample not found.');const sample=samples.reduce((a,b)=>Math.abs(a.root-62)<Math.abs(b.root-62)?a:b);return {buffer:await ctx.decodeAudioData(Uint8Array.from(atob(sample.wav),c=>c.charCodeAt(0)).buffer),root:sample.root};}
 async decodeFile(file){if(!file||file.size<=0||file.size>32*1024*1024)throw Error('Choose an audio file below 32 MB.');const ctx=await this.ready(),buffer=await ctx.decodeAudioData(await file.arrayBuffer());if(!buffer.duration||buffer.duration>60||buffer.numberOfChannels>2)throw Error('Choose a mono or stereo recording of 60 seconds or less.');return buffer;}
 use(buffer,kind,label){this.stop();this.buffer=buffer;this.kind=kind;this.label=label;}
 position(){if(!this.buffer)return 0;const t=this.playing?this.offset+Math.max(0,now(this.ctx)-this.started):this.offset;return this.loop&&this.playing?t%this.buffer.duration:Math.min(t,this.buffer.duration);}
 cleanup(){clearTimeout(this.timer);this.timer=0;if(this.source){this.source.onended=null;try{this.source.stop();}catch{}try{this.source.disconnect();}catch{}this.source=null;}this.graph?.dispose();this.graph=null;this.playing=false;this.tail=false;}
 stop(){this.serial++;this.cleanup();this.offset=0;}
 pause(){const pos=this.position();this.serial++;this.cleanup();this.offset=pos;}
 setConfig(config){const c=C.sanitize(config,true);if(this.graph&&!this.graph.update(c)){this.pause();this.config=c;return false;}this.config=c;return true;}
 setBypass(b){this.bypass=!!b;this.graph?.setBypass(this.bypass);}
 setLoop(b){const pos=this.position();this.loop=!!b;if(this.playing){this.offset=pos;this.started=now(this.ctx);}if(this.source)this.source.loop=this.loop;}
 async play(){
   if(!this.buffer)throw Error('Load an isolated note or local recording first.');
   const id=++this.serial,ctx=await this.ready();if(id!==this.serial)return false;
   const pos=this.position();this.cleanup();this.offset=pos>=this.buffer.duration-.0001?0:pos;
   this.graph=createGraph(ctx,this.config,this.bypass);const src=ctx.createBufferSource();this.source=src;src.buffer=this.buffer;src.loop=this.loop;src.connect(this.graph.input);
   this.started=now(ctx);this.playing=true;src.onended=()=>{if(this.source!==src)return;this.playing=false;this.offset=this.buffer.duration;this.tail=true;const ms=(C.tailSeconds(this.config,this.bypass)+.2)*1000;this.timer=setTimeout(()=>{if(this.source===src)this.cleanup();},ms);};
   src.start(this.started,this.offset);return true;
 }
 async seek(t){if(!this.buffer)return;const active=this.playing;this.pause();this.offset=C.clamp(t,0,this.buffer.duration);if(active&&this.offset<this.buffer.duration)await this.play();}
 peak(){if(!this.graph)return -Infinity;this.graph.analyser.getFloatTimeDomainData(this.meter);let peak=0;for(const x of this.meter)peak=Math.max(peak,Math.abs(x));return peak?20*Math.log10(peak):-Infinity;}
 async exportWav(){
   if(!this.buffer||this.kind!=='local')throw Error('WAV export is available only for your local recording.');
   const OC=root.OfflineAudioContext||root.webkitOfflineAudioContext;if(!OC)throw Error('Offline rendering is unavailable in this browser.');
   const b=this.buffer,c=C.sanitize(this.config,true),tail=C.tailSeconds(c,this.bypass),len=Math.ceil((b.duration+tail)*b.sampleRate),ctx=new OC(b.numberOfChannels,len,b.sampleRate),g=createGraph(ctx,c,this.bypass),src=ctx.createBufferSource();src.buffer=b;src.connect(g.input);src.start(0);
   try{return encodeWav(await ctx.startRendering());}finally{g.dispose();}
 }
 close(){this.stop();if(this.ctx?.state!=='closed')this.ctx?.close().catch(()=>{});}
}
function encodeWav(buffer){
 const ch=buffer.numberOfChannels,len=buffer.length,rate=buffer.sampleRate,bytes=new ArrayBuffer(44+len*ch*2),v=new DataView(bytes),txt=(s,o)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
 txt('RIFF',0);v.setUint32(4,bytes.byteLength-8,true);txt('WAVE',8);txt('fmt ',12);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,rate,true);v.setUint32(28,rate*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);txt('data',36);v.setUint32(40,len*ch*2,true);
 const data=Array.from({length:ch},(_,i)=>buffer.getChannelData(i));let o=44,clipped=0;
 for(let i=0;i<len;i++)for(let j=0;j<ch;j++){let x=data[j][i];if(!Number.isFinite(x))x=0;if(Math.abs(x)>1)clipped++;x=C.clamp(x,-1,1);v.setInt16(o,Math.round(x*(x<0?32768:32767)),true);o+=2;}return {bytes,clipped,seconds:len/rate,channels:ch};
}
root.BGAToneAudio={createGraph,TonePlayer,encodeWav};
})(typeof window!=='undefined'?window:globalThis);
