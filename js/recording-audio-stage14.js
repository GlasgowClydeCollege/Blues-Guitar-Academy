'use strict';
(function(root){
 const C=root.BGARecord14;let context;
 async function audioContext(){if(!context){const A=root.AudioContext||root.webkitAudioContext;if(!A)throw Error('Audio decoding is not supported in this browser.');try{context=new A({sampleRate:C.SR})}catch{context=new A()}}return context}
 async function decodeBytes(bytes,{capture=false}={}){if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<1||bytes.byteLength>40*1024*1024)throw Error('Audio file must be smaller than 40 MiB.');const ctx=await audioContext();let b;try{b=await ctx.decodeAudioData(bytes.slice(0))}catch{throw Error('This audio format could not be decoded. Try WAV, MP3 or another format supported by your browser.')}
  if(!b.length||b.numberOfChannels<1||b.numberOfChannels>2)throw Error('Use mono or stereo audio.');if(b.duration>C.MAX_SECS+(capture?.5:0))throw Error('Audio must be 90 seconds or less. Trim it in your own recorder before importing.');
  return Array.from({length:b.numberOfChannels},(_,i)=>{const a=C.resample(b.getChannelData(i),b.sampleRate);return a.length>C.MAX_SECS*C.SR?a.slice(0,C.MAX_SECS*C.SR):a});
 }
 async function decodeFile(file){if(!file||!file.size||file.size>40*1024*1024)throw Error('Choose a non-empty, local audio file below 40 MiB.');return decodeBytes(await file.arrayBuffer())}
 async function localAudio(path){if(typeof path!=='string'||!/^assets\/audio\/(backing|riffs)\/[a-z0-9_-]+\.mp3$/i.test(path))throw Error('Unknown local Academy source.');const res=await fetch(path);if(!res.ok)throw Error('The local audio file is unavailable. Check the site deployment or offline cache.');return decodeBytes(await res.arrayBuffer())}
 async function backing(style){if(!style||!style.assets)throw Error('Choose an existing backing recording.');const buses=await Promise.all(['drums','bass','harmony'].map(k=>localAudio(style.assets[k])));const n=Math.min(Math.round(style.seconds*C.SR),...buses.map(c=>c[0].length)),channels=Math.max(...buses.map(c=>c.length));if(!n)throw Error('The backing recording is empty.');const out=Array.from({length:channels},()=>new Float32Array(n));for(const c of buses)for(let k=0;k<channels;k++){const src=c[k]||c[0];for(let i=0;i<n;i++)out[k][i]+=src[i]}const peak=C.stats(out).peak,factor=peak>.98?.98/peak:1;if(factor!==1)for(const c of out)for(let i=0;i<c.length;i++)c[i]*=factor;return out}
 function playback(audio,ch){const previous=audio.dataset.bgaAudioUrl;if(previous){audio.pause();URL.revokeObjectURL(previous)}const url=URL.createObjectURL(new Blob([C.wave(ch)],{type:'audio/wav'}));audio.dataset.bgaAudioUrl=url;audio.src=url;return url}
 function clearPlayer(audio){audio.pause();if(audio.dataset.bgaAudioUrl)URL.revokeObjectURL(audio.dataset.bgaAudioUrl);delete audio.dataset.bgaAudioUrl;audio.removeAttribute('src');audio.load?.()}
 async function inputs(){if(!navigator.mediaDevices?.enumerateDevices)return [];return (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput')}
 async function beginCapture({deviceId='',onDone,onLimit,onError}){if(!navigator.mediaDevices?.getUserMedia||!root.MediaRecorder)throw Error('Microphone recording needs HTTPS or localhost and MediaRecorder support. Import a recording instead.');const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,...(deviceId?{deviceId:{exact:deviceId}}:{})},video:false});let recorder,timer,closed=false,failed=false;
  function release(){if(closed)return;closed=true;clearTimeout(timer);for(const t of stream.getTracks())t.stop()}
  try{const types=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'],mimeType=types.find(t=>root.MediaRecorder.isTypeSupported?.(t));recorder=mimeType?new root.MediaRecorder(stream,{mimeType}):new root.MediaRecorder(stream);const chunks=[];
   recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
   recorder.onerror=e=>{failed=true;release();onError?.(e.error||Error('Recording failed.'));};
   recorder.onstop=async()=>{release();if(failed)return;try{const blob=new Blob(chunks,{type:recorder.mimeType||'application/octet-stream'});const ch=await decodeBytes(await blob.arrayBuffer(),{capture:true});onDone?.(ch)}catch(err){onError?.(err)}};
   recorder.start(250);timer=setTimeout(()=>{if(recorder.state==='recording'){onLimit?.();recorder.stop()}},C.MAX_SECS*1000);
   return {stop(){if(recorder.state==='recording')recorder.stop()},abort(){recorder.onstop=()=>release();if(recorder.state==='recording')try{recorder.stop()}catch{}release()},stream}
  }catch(err){release();throw err}
 }
 root.BGARecordAudio14={decodeBytes,decodeFile,localAudio,backing,playback,clearPlayer,inputs,beginCapture};
})(typeof window!=='undefined'?window:globalThis);
