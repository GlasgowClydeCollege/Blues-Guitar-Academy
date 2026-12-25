'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../js/harmony-core-stage8.js');require('../js/mastery-core-stage9.js');require('../js/metro-click-stage72.js');
let notes=[],clicks=[],stops=0,volume=0,decoded=0,release;
class Sampler{
 constructor(){this.ctx={destination:{},decodeAudioData:async b=>{assert.equal(Buffer.from(b).toString('ascii',0,4),'RIFF');decoded++;return {length:100}},createBufferSource:()=>({connect:g=>g,start(t){clicks.push(t)},stop(){stops++}}),createGain:()=>({gain:{value:0},connect(){}})};this.time=20;}
 setVolume(v){volume=v}
 async ready(){return this.ctx}
 async prepare(voice){if(voice==='delay')await new Promise(r=>release=r);return ['existing sample']}
 playNote(bank,n,t,d,l,glide){notes.push({bank,n,t,d,l,glide})}
 stopAll(){stops++}
}
global.BGAGuitar={Sampler};require('../js/mastery-audio-stage9.js');
(async()=>{
 const a=new BGAMasteryAudio();assert.equal(volume,.65);
 await a.play([48,55],'biscuit');assert.equal(notes.length,2);assert(Math.abs(notes[1].t-notes[0].t-.8)<1e-10);
 notes=[];await a.play([50,54,57,60],'tricone',{simultaneous:true});assert(notes.every(n=>n.t===notes[0].t&&n.l===.5));assert.equal(notes.length,4);
 notes=[];await a.play([55,59],'biscuit',{technique:'Ascending slide'});assert(notes[0].n.slide);assert.equal(notes[0].glide,.38);
 notes=[];await a.play([55],'biscuit',{technique:'Vibrato'});assert(notes[0].n.vibrato);
 const pending=a.play([48],'delay');a.cancel();release();assert.equal(await pending,false);
 await a.rhythm(60,4,'shuffle');assert.equal(decoded,1);assert.equal(clicks.length,8);assert(Math.abs(clicks[1]-clicks[0]-2/3)<1e-10);
 await a.rhythm(60,4,'straight');assert.equal(decoded,1);assert.equal(clicks.length,16);assert(Math.abs(clicks[9]-clicks[8]-.5)<1e-10);a.cancel();assert(stops>16);
 console.log('Existing-sample audio adapter: isolated notes/chords, pitch movements, click decoding and timing, cancellation passed (mock Web Audio).');
})().catch(e=>{console.error(e);process.exitCode=1});
