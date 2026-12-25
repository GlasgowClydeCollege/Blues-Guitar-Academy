/* Audition existing sample-bank fragments and the existing Sound timing click only.
   No new music, melody, protected recording, or automated chord progression. */
(function(root){
'use strict';
class AudioDrills{
 constructor(){this.sampler=new root.BGAGuitar.Sampler();this.serial=0;this.clicks=new Set();this.clickBuffer=null;this.clickPromise=null;this.volume=.65;this.sampler.setVolume(this.volume);}
 get time(){return this.sampler.time;}
 setVolume(n){this.volume=Math.max(0,Math.min(1,n));this.sampler.setVolume(this.volume);}
 cancel(){++this.serial;this.sampler.stopAll();for(const x of this.clicks){try{x.stop();}catch{}}this.clicks.clear();}
 async readyClicks(){
  await this.sampler.ready();if(this.clickBuffer)return this.clickBuffer;if(!root.BGA_METRO_CLICK)throw Error('Timing click asset not available.');
  if(!this.clickPromise){this.clickPromise=this.sampler.ctx.decodeAudioData(Uint8Array.from(atob(root.BGA_METRO_CLICK),c=>c.charCodeAt(0)).buffer);}
  try{return this.clickBuffer=await this.clickPromise;}catch(e){this.clickPromise=null;throw e;}
 }
 scheduleClick(when,accent=false,sub=0){const ctx=this.sampler.ctx;if(!ctx||!this.clickBuffer)return;const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=this.clickBuffer;g.gain.value=this.volume*(accent ? 1 : sub ? .43 : .68);src.connect(g).connect(ctx.destination);this.clicks.add(src);src.onended=()=>{this.clicks.delete(src);try{src.disconnect();g.disconnect();}catch{}};src.start(when);}
 async rhythm(bpm,beats,feel,subdivide=true){this.cancel();const id=this.serial;await this.readyClicks();if(id!==this.serial)return false;const seq=root.BGAMastery.clickSchedule(bpm,beats,feel,subdivide),now=this.time+.045;seq.events.forEach(e=>this.scheduleClick(now+e.t,e.accent,e.sub));return {duration:seq.duration,start:now};}
 async play(pitches,voice,options={}){
  this.cancel();const id=this.serial;const samples=await this.sampler.prepare(voice);if(id!==this.serial)return false;
  const t=this.time+.045,dur=options.technique?1.1:options.simultaneous?1.25:.57,level=options.simultaneous?1/Math.sqrt(pitches.length):1;
  if(options.technique)this.sampler.playNote(samples,{pitches,slide:options.technique.includes('slide'),vibrato:options.technique==='Vibrato'},t,dur,1,.38);
  else pitches.forEach((p,i)=>this.sampler.playNote(samples,{pitches:[p]},t+(options.simultaneous?0:i*.8),dur,level));
  return {duration:options.technique?dur:options.simultaneous?dur:(pitches.length-1)*.8+dur,start:t};
 }
}
root.BGAMasteryAudio=AudioDrills;
})(typeof window!=='undefined'?window:globalThis);
