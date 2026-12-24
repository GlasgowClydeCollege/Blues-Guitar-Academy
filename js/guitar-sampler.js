/* Replays existing Academy tablature using isolated sound clips. No oscillator synthesis. */
'use strict';
(function(global){
  const VOICES=[
    {id:'biscuit',name:'Single-cone biscuit resonator',detail:'Bright metallic attack; focused, direct resonance.'},
    {id:'spider',name:'Spider-bridge resonator',detail:'Woodier resonance and ringing sustain.'},
    {id:'tricone',name:'Tricone resonator',detail:'Complex metallic overtones and softer attack.'},
    {id:'parlour',name:'6-string parlour acoustic',detail:'Intimate wooden-body steel-string character.'},
    {id:'twelve',name:'12-string acoustic',detail:'Doubled courses and shimmering octave/unison texture.'},
    {id:'electric',name:'Electric blues guitar',detail:'Clean amplified attack and sustain.'}
  ];
  const NAMES={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function openMidi(tuning){
    if(!Array.isArray(tuning)||tuning.length!==6)throw Error('Six tuning strings required.');
    const oct=[2,2,3,3,3,4];
    return tuning.map((note,i)=>{
      const m=String(note).trim().replace('♯','#').replace('♭','b').match(/^([A-Ga-g])([#b]?)$/);
      if(!m)throw Error('Unknown tuning note: '+note);
      return 12*(oct[i]+1)+NAMES[m[1].toUpperCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0);
    }).reverse();
  }
  function parseFret(n, previous){
    const token=String(n.f).trim();
    if(/^x$/i.test(token))return null;
    const match=token.match(/^(\d+(?:\.\d+)?)(?:(?:[/\\bhp]\d+(?:\.\d+)?))*~*$/i);
    if(!match)return null;
    const frets=[...token.matchAll(/\d+(?:\.\d+)?/g)].map(x=>+x[0]);
    let inferred=false;
    // A marked slide without a starting fret remains a target note unless a
    // preceding note on that same string provides an existing starting pitch.
    if(n.slide&&frets.length===1&&Number.isFinite(previous)&&previous!==frets[0]){
      frets.unshift(previous);inferred=true;
    }
    return {frets,slide:token.includes('/')||token.includes('\\')||inferred,legato:/[bhp]/i.test(token),vibrato:token.includes('~'),inferred};
  }
  function buildTimeline(lesson){
    const strings=openMidi(lesson.stringsLowToHigh),prev=Array(6).fill(undefined);
    return lesson.events.map(e=>({...e,notes:e.notes.map(n=>{
      const i=n.s-1,p=parseFret(n,prev[i]);
      if(!p)return null;
      prev[i]=p.frets.at(-1);
      return {...n,...p,pitches:p.frets.map(f=>strings[i]+f)};
    }).filter(Boolean)}));
  }
  function ratio(target,root){return Math.pow(2,(target-root)/12);}
  function nearest(samples,pitches){const center=(Math.min(...pitches)+Math.max(...pitches))/2;return samples.reduce((a,b)=>Math.abs(b.root-center)<Math.abs(a.root-center)?b:a);}
  const bank=()=>global.BGA_SAMPLE_BANK||{};
  function available(id){return Boolean(bank()[id]?.samples?.length);}
  class Sampler{
    constructor(){this.ctx=null;this.master=null;this.buffers=new Map();this.active=new Set();this.volume=.72;this.custom=new Map();}
    async ready(){
      if(!this.ctx){
        const AC=global.AudioContext||global.webkitAudioContext;if(!AC)throw Error('Web Audio not supported.');
        this.ctx=new AC();
        this.master=this.ctx.createGain();this.master.gain.value=this.volume;
        const compressor=this.ctx.createDynamicsCompressor();compressor.threshold.value=-9;compressor.knee.value=12;compressor.ratio.value=4;
        this.master.connect(compressor).connect(this.ctx.destination);
      }
      if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')await this.ctx.resume();
      return this.ctx;
    }
    get time(){return this.ctx?.currentTime||0;}
    setVolume(v){this.volume=Math.max(0,Math.min(1,Number(v)));if(this.master)this.master.gain.setTargetAtTime(this.volume,this.time,.02);}
    has(id){return this.custom.has(id)||available(id);}
    sourceName(id){return this.custom.has(id)?'Your local isolated-note recording':'AI-generated isolated-note sample';}
    async prepare(id){
      await this.ready();
      if(this.custom.has(id))return this.custom.get(id);
      if(this.buffers.has(id))return this.buffers.get(id);
      const entry=bank()[id];if(!entry?.samples?.length)throw Error('No usable sample is included for this instrument.');
      const promise=Promise.all(entry.samples.map(async s=>{
        const bytes=Uint8Array.from(atob(s.wav),c=>c.charCodeAt(0));
        const buffer=await this.ctx.decodeAudioData(bytes.buffer);
        if(!buffer.length||!Number.isFinite(s.root))throw Error('Invalid sample.');
        return {buffer,root:s.root};
      }));
      this.buffers.set(id,promise);
      try{return await promise;}catch(e){this.buffers.delete(id);throw e;}
    }
    async useLocal(id,file,root){
      if(!Number.isFinite(root)||root<28||root>100)throw Error('Choose a MIDI note number from 28 to 100.');
      if(file.size>25*1024*1024)throw Error('Choose an isolated recording smaller than 25 MB.');
      await this.ready();
      const buffer=await this.ctx.decodeAudioData(await file.arrayBuffer());
      if(buffer.duration<.1||buffer.duration>20)throw Error('Use a trimmed isolated note between 0.1 and 20 seconds.');
      this.custom.set(id,[{buffer,root}]);return buffer.duration;
    }
    clearLocal(id){this.custom.delete(id);}
    stopAll(){
      const now=this.time;for(const item of this.active){try{item.gain.gain.cancelScheduledValues(now);item.gain.gain.setTargetAtTime(0,now,.008);item.source.stop(now+.035);}catch{}}
      this.active.clear();
    }
    // AudioBufferSource pitch-rate automation interpolates the *existing sample*.
    // Slide, bend and legato notation are mapped only from the supplied notes.
    playNote(samples,n,when,duration,level=1,glideSeconds=.2){
      if(!samples?.length||!n.pitches?.length||duration<=0)return;
      const sample=nearest(samples,n.pitches);
      const src=this.ctx.createBufferSource(),gain=this.ctx.createGain();src.buffer=sample.buffer;
      const first=ratio(n.pitches[0],sample.root);
      src.playbackRate.setValueAtTime(first,when);
      const count=n.pitches.length-1;
      const glide=Math.min(Math.max(.025,glideSeconds),Math.max(.025,duration*.72));
      if(count){
        for(let k=1;k<=count;k++){
          let t=when+glide*k/count;
          let r=ratio(n.pitches[k],sample.root);
          if(n.slide||n.legato)src.playbackRate.exponentialRampToValueAtTime(r,t);
          else src.playbackRate.setValueAtTime(r,t);
        }
      }
      // A light pitch-rate vibrato is applied only where the existing tab marks ~.
      if(n.vibrato){
        const root=n.pitches.at(-1),begin=when+(count?glide:.07),end=when+duration*.85;
        for(let t=begin+.055,k=1;t<end;t+=.055,k++)src.playbackRate.exponentialRampToValueAtTime(ratio(root+(k%2?.14:-.14),sample.root),t);
      }
      const peak=Math.min(.9,level*.65),end=when+Math.max(.05,duration);
      gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(peak,when+.005);
      gain.gain.setValueAtTime(peak,Math.max(when+.006,end-.055));gain.gain.linearRampToValueAtTime(0,end);
      src.connect(gain).connect(this.master);
      const item={source:src,gain};this.active.add(item);
      src.onended=()=>{this.active.delete(item);try{src.disconnect();gain.disconnect()}catch{}};
      src.start(when);src.stop(end+.005);
    }
    playEvent(samples,event,when,secondsPerBeat,glideSeconds){
      const n=event.notes.length;if(!n)return;
      for(const note of event.notes)this.playNote(samples,note,when,Math.max(.055,event.duration*secondsPerBeat*.94),1/Math.sqrt(n),glideSeconds);
    }
    async audition(id,slide=false){
      const samples=await this.prepare(id);this.stopAll();
      this.playNote(samples,{pitches:slide?[62,67]:[62],slide},this.time+.025,1.4,1,.38);
    }
  }
  global.BGAGuitar={Sampler,VOICES,available,openMidi,parseFret,buildTimeline,ratio,nearest};
})(typeof window!=='undefined'?window:globalThis);
