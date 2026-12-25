'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BGARecord14=api})(typeof window!=='undefined'?window:globalThis,()=>{
 const SR=44100,MAX_SECS=90,MAX_TIME=120,MAX_TRACKS=4,MAX_BYTES=64*1024*1024,MAX_FILE=MAX_BYTES+65536+12;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),fail=m=>{throw Error(m)},str=(v,n,required=false)=>{if(typeof v!=='string'||v.length>n||(required&&!v.trim()))fail('Invalid text or field is too long.');return v.trim()},num=(v,a,b)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<a||v>b)fail('Invalid track setting.');return v};
 const id=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
 const validId=v=>{if(typeof v!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(v))fail('Invalid project identifier.');return v};
 const iso=()=>new Date().toISOString();
 const frame=v=>Math.round(v*SR);
 const db=v=>v>0?20*Math.log10(v):null;
 const gain=d=>10**(d/20);
 function resample(ch,sourceRate,targetRate=SR){if(!(ch instanceof Float32Array)||!ch.length||!Number.isFinite(sourceRate)||sourceRate<8000||sourceRate>192000||!Number.isFinite(targetRate)||targetRate<8000||targetRate>192000)fail('Invalid audio sample data.');const size=Math.floor(ch.length*targetRate/sourceRate);if(size<1)fail('Audio is too short.');const res=new Float32Array(size);if(sourceRate===targetRate){res.set(ch);return res}
  const ratio=sourceRate/targetRate;
  for(let i=0;i<size;i++){
   if(ratio>1){const a=i*ratio,b=(i+1)*ratio;let v=0;for(let j=Math.floor(a);j<Math.min(ch.length,b);j++)v+=ch[j]*Math.max(0,Math.min(j+1,b)-Math.max(j,a));res[i]=v/ratio}
   else{const x=i*ratio,j=Math.floor(x),f=x-j;res[i]=(1-f)*ch[j]+f*ch[Math.min(j+1,ch.length-1)]}
  }return res;
 }
 function channelsOK(ch,check=true){if(!Array.isArray(ch)||ch.length<1||ch.length>2||!(ch[0] instanceof Float32Array)||ch[0].length<1||ch[0].length>SR*MAX_SECS||ch.some(c=>!(c instanceof Float32Array)||c.length!==ch[0].length))fail('Use mono or stereo audio of 90 seconds or less.');if(check)for(const c of ch)for(const v of c)if(!Number.isFinite(v)||Math.abs(v)>16)fail('Audio contains invalid or excessively large samples.');return ch}
 function track(t,check=true){const ch=channelsOK(t.channels,check),duration=ch[0].length/SR;
  const start=num(t.start,0,duration),end=num(t.end,0,duration),offset=num(t.offset,0,MAX_TIME);
  if(frame(end)<=frame(start)||frame(offset)+frame(end)-frame(start)>SR*MAX_TIME)fail('The trimmed track must have a positive duration within the 120-second timeline.');
  const length=(frame(end)-frame(start))/SR;
  return {id:validId(t.id),name:str(t.name,100,true),source:str(t.source,180),channels:ch,start:frame(start)/SR,end:frame(end)/SR,offset:frame(offset)/SR,level:num(t.level,-60,12),pan:num(t.pan,-1,1),fadeIn:num(t.fadeIn,0,length),fadeOut:num(t.fadeOut,0,length),mute:t.mute===true,solo:t.solo===true};
 }
 function newTrack(name,channels,source='User-provided audio'){channelsOK(channels);return track({id:id(),name,source,channels,start:0,end:channels[0].length/SR,offset:0,level:0,pan:0,fadeIn:0,fadeOut:0,mute:false,solo:false},false)}
 function blank(){return {version:1,id:id(),title:'Untitled practice session',notes:'',updated:iso(),master:-3,tracks:[]}}
 function validate(p,check=true){if(!p||p.version!==1||!Array.isArray(p.tracks)||p.tracks.length>MAX_TRACKS)fail('This is not a supported Stage 14 project.');let bytes=0;const seen=new Set(),tracks=p.tracks.map(t=>{const x=track(t,check);if(seen.has(x.id))fail('Duplicate track identifier.');seen.add(x.id);bytes+=x.channels.reduce((n,c)=>n+c.byteLength,0);return x});if(bytes>MAX_BYTES)fail('Project audio exceeds the 64 MiB limit. Remove or shorten a track.');if(typeof p.updated!=='string'||p.updated.length>35||!Number.isFinite(Date.parse(p.updated)))fail('Invalid project date.');return {version:1,id:validId(p.id),title:str(p.title,100,true),notes:str(p.notes,2500),master:num(p.master,-60,6),updated:p.updated,tracks}}
 const duration=p=>Math.max(0,...p.tracks.map(t=>t.offset+t.end-t.start));
 function audibles(p){const solo=p.tracks.some(t=>t.solo);return p.tracks.filter(t=>!t.mute&&(!solo||t.solo))}
 function mix(p,normalise=false){p=validate(p,false);if(!p.tracks.length)fail('Load or record audio first.');const n=Math.round(duration(p)*SR),left=new Float32Array(n),right=new Float32Array(n),master=gain(p.master);
  for(const t of audibles(p)){const a=frame(t.start),b=frame(t.end),o=frame(t.offset),length=b-a,fi=frame(t.fadeIn),fo=frame(t.fadeOut);
   // Mono constant-power pan; stereo balance attenuates only the opposite channel.
   const ang=(t.pan+1)*Math.PI/4,mono=t.channels.length===1,g=gain(t.level)*master,l=mono?Math.cos(ang):t.pan>0?1-t.pan:1,r=mono?Math.sin(ang):t.pan<0?1+t.pan:1,h=t.channels[1]||t.channels[0];
   for(let i=0;i<length;i++){const envelope=Math.min(1,fi?i/fi:1,fo?(length-1-i)/fo:1)*g;left[o+i]+=t.channels[0][a+i]*envelope*l;right[o+i]+=h[a+i]*envelope*r}
  }
  const before=stats([left,right]),factor=normalise&&before.peak>.98?.98/before.peak:1;if(factor!==1)for(let i=0;i<n;i++){left[i]*=factor;right[i]*=factor}
  return {channels:[left,right],seconds:n/SR,before,after:stats([left,right]),factor}
 }
 function stats(ch){let peak=0,sum=0,clip=0,count=0;for(const a of ch)for(const v of a){const x=Math.abs(v);peak=Math.max(peak,x);sum+=v*v;if(x>=.999)clip++;count++}return {peak,rms:count?Math.sqrt(sum/count):0,peakDb:db(peak),rmsDb:db(count?Math.sqrt(sum/count):0),atLimit:count?100*clip/count:0,seconds:ch[0]?.length/SR||0}}
 function waveform(ch,buckets=220){const a=ch[0],step=Math.max(1,Math.ceil(a.length/buckets)),points=[];for(let i=0;i<a.length;i+=step){let lo=0,hi=0;for(let j=i;j<Math.min(a.length,i+step);j++){for(const c of ch){lo=Math.min(lo,c[j]);hi=Math.max(hi,c[j])}}points.push([lo,hi])}return points}
 function wave(ch,sr=SR){if(!Array.isArray(ch)||ch.length<1||ch.length>2||ch.some(c=>c.length!==ch[0].length))fail('Invalid WAV data.');const n=ch[0].length,k=ch.length,b=new ArrayBuffer(44+n*k*2),d=new DataView(b),tag=(o,v)=>{for(let i=0;i<v.length;i++)d.setUint8(o+i,v.charCodeAt(i))};tag(0,'RIFF');d.setUint32(4,b.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,k,true);d.setUint32(24,sr,true);d.setUint32(28,sr*k*2,true);d.setUint16(32,k*2,true);d.setUint16(34,16,true);tag(36,'data');d.setUint32(40,n*k*2,true);for(let i=0;i<n;i++)for(let c=0;c<k;c++)d.setInt16(44+(i*k+c)*2,Math.round(clamp(ch[c][i],-1,1)*(ch[c][i]<0?32768:32767)),true);return b}
 function selection(ch,start,end,attenuation=1){channelsOK(ch,false);const len=ch[0].length;const a=clamp(frame(start),0,len),b=clamp(frame(end),0,len);if(b<=a)fail('Choose an end after the start.');return ch.map(c=>{const v=c.slice(a,b);if(attenuation!==1)for(let i=0;i<v.length;i++)v[i]*=attenuation;return v})}
 function levelMatch(a,b){const x=stats(a).rms,y=stats(b).rms;if(!x||!y)return {a:1,b:1,available:false};const target=Math.min(x,y);return {a:target/x,b:target/y,available:true}}
 // Binary project files preserve original float PCM and settings without URLs or externally resolved audio.
 const MAGIC='BGA14P1\n';
 function pack(p){p=validate(p);const meta={...p,tracks:p.tracks.map(t=>{const {channels,...rest}=t;return {...rest,frames:channels[0].length,channelCount:channels.length}})},json=new TextEncoder().encode(JSON.stringify(meta));if(json.length>65536)fail('Project metadata is too large.');const total=p.tracks.reduce((n,t)=>n+t.channels.reduce((k,c)=>k+c.byteLength,0),0),out=new ArrayBuffer(12+json.length+total),dv=new DataView(out),u=new Uint8Array(out);u.set(new TextEncoder().encode(MAGIC));dv.setUint32(8,json.length,true);u.set(json,12);let o=12+json.length;for(const t of p.tracks)for(const c of t.channels)for(let i=0;i<c.length;i++,o+=4)dv.setFloat32(o,c[i],true);return out}
 function unpack(bytes){if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<14||bytes.byteLength>MAX_FILE)fail('Invalid or oversized project file.');const d=new DataView(bytes),u=new Uint8Array(bytes);if(new TextDecoder().decode(u.slice(0,8))!==MAGIC)fail('Not a Stage 14 project file.');const n=d.getUint32(8,true);if(n<2||n>65536||12+n>bytes.byteLength)fail('Invalid project header.');let m;try{m=JSON.parse(new TextDecoder().decode(u.slice(12,12+n)))}catch{fail('Invalid project metadata.')}if(!m||!Array.isArray(m.tracks)||m.tracks.length>MAX_TRACKS)fail('Invalid track count.');let o=12+n;for(const t of m.tracks){if(!t||!Number.isInteger(t.frames)||t.frames<1||t.frames>SR*MAX_SECS||![1,2].includes(t.channelCount)||o+t.frames*t.channelCount*4>bytes.byteLength)fail('Invalid or truncated audio data.');t.channels=[];for(let c=0;c<t.channelCount;c++){const a=new Float32Array(t.frames);for(let i=0;i<a.length;i++,o+=4)a[i]=d.getFloat32(o,true);t.channels.push(a)}}if(o!==bytes.byteLength)fail('Unexpected bytes in project file.');return validate(m)}
 const cleanFilename=s=>String(s).trim().replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'practice';
 return {SR,MAX_SECS,MAX_TIME,MAX_TRACKS,MAX_BYTES,MAX_FILE,blank,newTrack,track,validate,duration,audibles,mix,stats,db,gain,waveform,wave,resample,selection,levelMatch,pack,unpack,cleanFilename};
});
