'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),root=path.join(__dirname,'..'),C=require('../js/recording-core-stage14.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const created=[],revoked=[],fetched=[],stopped=[],streams=[],timers=new Map();let timer=0,denied=false,recorder;
class MockURL extends URL{static createObjectURL(b){created.push(b);return 'blob:test'+created.length}static revokeObjectURL(u){revoked.push(u)}}
class AudioContext{constructor(o){this.sampleRate=o?.sampleRate||44100}async decodeAudioData(bytes){const code=new Uint8Array(bytes)[0],samples=Float32Array.from([0,code*.01,-code*.01,0]);return {duration:4/44100,length:4,numberOfChannels:1,sampleRate:44100,getChannelData:()=>samples}}}
class MediaRecorder{static isTypeSupported(t){return t.includes('webm')}constructor(stream,opts){this.stream=stream;this.mimeType=opts?.mimeType||'audio/webm';this.state='inactive';recorder=this}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob([Uint8Array.of(7)])});this.onstop?.()}}
const navigator={mediaDevices:{enumerateDevices:async()=>[{kind:'audioinput',deviceId:'test',label:'Test input'},{kind:'audiooutput',deviceId:'speaker'}],getUserMedia:async cfg=>{if(denied)throw Error('Permission denied');const stream={cfg,getTracks:()=>[{stop:()=>stopped.push('stopped')}]};streams.push(stream);return stream}}};
const w={BGARecord14:C,AudioContext,MediaRecorder};
const sandbox={window:w,navigator,URL:MockURL,Blob,ArrayBuffer,Float32Array,fetch:async path=>{fetched.push(path);return {ok:true,arrayBuffer:async()=>Uint8Array.of(3).buffer}},setTimeout:(fn)=>{timers.set(++timer,fn);return timer},clearTimeout:i=>timers.delete(i)};
vm.runInNewContext(read('js/recording-audio-stage14.js'),sandbox);const A=w.BGARecordAudio14;
(async()=>{
 const decoded=await A.decodeFile({size:1,arrayBuffer:async()=>Uint8Array.of(5).buffer});assert.equal(decoded.length,1);assert(Math.abs(decoded[0][1]-.05)<1e-6);
 await assert.rejects(()=>A.localAudio('https://external.example/a.mp3'));assert.equal(fetched.length,0);
 const b=await A.backing({seconds:1,assets:{drums:'assets/audio/backing/a-drums.mp3',bass:'assets/audio/backing/a-bass.mp3',harmony:'assets/audio/backing/a-harmony.mp3'}});assert.equal(fetched.length,3);assert(Math.abs(b[0][1]-.09)<1e-6);
 const player={dataset:{},pause(){},removeAttribute(k){delete this[k]},load(){}};A.playback(player,decoded);assert(player.src.startsWith('blob:'));A.playback(player,decoded);assert.equal(revoked.length,1);A.clearPlayer(player);assert.equal(revoked.length,2);assert.equal(player.src,undefined);
 assert.equal((await A.inputs()).length,1);
 let got;const p=new Promise(yes=>got=yes),capture=await A.beginCapture({deviceId:'test',onDone:got,onError:e=>{throw e}});assert.equal(recorder.state,'recording');assert.equal(streams[0].cfg.audio.deviceId.exact,'test');assert.equal(streams[0].cfg.audio.autoGainControl,false);capture.stop();const pcm=await p;assert.equal(stopped.length,1);assert(Math.abs(pcm[0][1]-.07)<1e-6);
 const cap2=await A.beginCapture({onDone:()=>assert.fail('aborted input must not be imported')});cap2.abort();assert.equal(stopped.length,2);denied=true;await assert.rejects(()=>A.beginCapture({}),/Permission denied/);
 console.log('Stage 14 audio adapter: local-only source path guard, decoding, backing bus sum, WAV preview URL cleanup, audio-interface selection, microphone stop/abort and permission error passed (mock Web Audio and MediaRecorder).');
})().catch(e=>{console.error(e);process.exitCode=1});
