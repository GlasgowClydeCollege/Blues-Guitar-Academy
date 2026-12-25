/* Local analysis of provided recordings; no note synthesis or backing audio generation. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const q=(a,p=.5)=>{if(!a.length)return null;const b=Array.from(a).sort((x,y)=>x-y),i=(b.length-1)*p,j=Math.floor(i);return b[j]+(b[Math.min(b.length-1,j+1)]-b[j])*(i-j)};
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const freq=(m,a=440)=>a*Math.pow(2,(m-69)/12);
const cents=(hz,target)=>1200*Math.log2(hz/target);
const notes=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const midi=(hz,a=440)=>69+12*Math.log2(hz/a);
const noteName=m=>{const n=Math.round(m);return notes[((n%12)+12)%12]+(Math.floor(n/12)-1)};
function downsample(x,sr,to=8000){
 if(sr===to)return x.slice();if(!x.length)return new Float32Array(0);
 const n=Math.floor(x.length*to/sr),out=new Float32Array(n),step=sr/to;
 for(let j=0;j<n;j++){if(step>=1){let a=j*step,b=(j+1)*step,i=Math.floor(a),v=0;while(i<b){const weight=Math.max(0,Math.min(b,i+1)-Math.max(a,i));v+=(x[Math.min(x.length-1,i)]||0)*weight;i++;}out[j]=v/step;}else{const k=j*step,i=Math.floor(k),f=k-i;out[j]=(1-f)*x[i]+f*x[Math.min(i+1,x.length-1)];}}return out;
}
function waveform(x,buckets=750){const o=[],step=Math.max(1,Math.ceil(x.length/buckets));for(let p=0;p<x.length;p+=step){let lo=1,hi=-1;for(let i=p;i<Math.min(x.length,p+step);i++){lo=Math.min(lo,x[i]);hi=Math.max(hi,x[i]);}o.push([lo,hi]);}return o;}
function yin(x,p,sr,d,cm,span=768){
 const max=Math.floor(sr/50),min=Math.floor(sr/1200);
 let total=0;d[0]=0;cm[0]=1;
 for(let lag=1;lag<=max;lag++){let v=0;for(let i=0;i<span;i+=2){const z=x[p+i]-x[p+i+lag];v+=z*z;}d[lag]=v;total+=v;cm[lag]=total>1e-12?v*lag/total:1;}
 let best=-1;
 for(let lag=min;lag<max-1;lag++){if(cm[lag]<.17){while(lag+1<max&&cm[lag+1]<cm[lag])lag++;best=lag;break;}}
 if(best<0){best=min;for(let lag=min+1;lag<max;lag++)if(cm[lag]<cm[best])best=lag;if(cm[best]>.31)return null;}
 const left=cm[best-1],m=cm[best],right=cm[best+1],den=left-2*m+right;
 const interp=den>1e-10?clamp(.5*(left-right)/den,-.5,.5):0,hz=sr/(best+interp);
 return hz>=50&&hz<=1200&&Number.isFinite(hz)?{hz,confidence:1-m}:null;
}
function attacks(x,sr){
 const hop=Math.round(sr*.01),n=Math.floor(x.length/hop),amps=[],high=[],strength=[],times=[];
 let peak=0;
 for(let k=0;k<n;k++){let sum=0,diff=0;for(let j=0;j<hop;j++){const i=k*hop+j,v=x[i],d=v-(x[i-1]||0);sum+=v*v;diff+=d*d;}amps.push(Math.sqrt(sum/hop));high.push(Math.sqrt(diff/hop));peak=Math.max(peak,amps[k]);}
 if(peak<.0004)return [];
 for(let i=0;i<n;i++){const p=Math.max(0,i-2),a=Math.log((amps[i]+.0003)/((i<2?0:amps[p])+.0003)),h=Math.log((high[i]+.00015)/((i<2?0:high[p])+.00015));strength.push(Math.max(0,a)+.5*Math.max(0,h));}
 // Adaptive onset energy-change peak detection, with 80 ms refractory interval.
 let last=-100;
 for(let i=0;i<n;i++){
  const v=strength[i];if(amps[i]<Math.max(.0006,peak*.022)||v<.32)continue;
  const local=strength.slice(Math.max(0,i-18),Math.max(0,i-3));const floor=q(local)||0;
  if(v<floor*2.6+.22)continue;
  if(v<(strength[i-1]||0)||v<(strength[i+1]||0)||v<(strength[i+2]||0))continue;
  if(i-last<8){if(v>strength[last]){times[times.length-1]={time:i*.01,strength:v};last=i;}continue;}
  times.push({time:i*.01,strength:v});last=i;
 }
 return times;
}
function analyse(x,sampleRate,onProgress){
 if(!(x instanceof Float32Array)||!x.length||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000||x.length/sampleRate>90.15)throw Error('Use a non-empty recording of 90 seconds or less.');
 let peak=0,sum=0,clip=0;for(let i=0;i<x.length;i++){const z=x[i];if(!Number.isFinite(z))throw Error('Audio contains invalid samples.');peak=Math.max(peak,Math.abs(z));sum+=z*z;if(Math.abs(z)>=.99)clip++;}
 const sr=8000,y=downsample(x,sampleRate,sr),frame=1024,hop=160,pitches=[],d=new Float64Array(161),cm=new Float64Array(161);let maxRms=0;
 const levels=[];for(let p=0;p+frame<=y.length;p+=hop){let e=0;for(let i=0;i<frame;i+=2)e+=y[p+i]**2;const rms=Math.sqrt(e/(frame/2));levels.push(rms);maxRms=Math.max(maxRms,rms);}
 const gate=Math.max(.00065,maxRms*.035);
 for(let k=0;k<levels.length;k++){const time=(k*hop+frame/2)/sr;if(levels[k]>=gate){let v=yin(y,k*hop,sr,d,cm);if(v){const span=Math.max(180,Math.min(600,Math.round(4*sr/v.hz))),p2=k*hop+Math.floor((frame-span-Math.floor(sr/50))/2),fine=yin(y,p2,sr,d,cm,span);if(fine&&Math.abs(cents(fine.hz,v.hz))<135&&fine.confidence>.73)v=fine;pitches.push({time,hz:v.hz,confidence:v.confidence});}}if(onProgress&&k%100===0)onProgress(Math.round(85*k/Math.max(1,levels.length)));}
 const onsets=attacks(y,sr);
 if(onProgress)onProgress(100);
 return {duration:x.length/sampleRate,sampleRate,peak,rms:Math.sqrt(sum/x.length),clipped:clip/x.length,pitches,onsets,waveform:waveform(x),hopSeconds:.02,frameCount:levels.length,gate};
}
const subdivisions={quarter:[0],eighth:[0,.5],triplet:[0,1/3,2/3],shuffle:[0,2/3],sixteenth:[0,.25,.5,.75]};
function nearestPulse(t,anchor,bpm,sub){
 const beat=60/bpm,offsets=subdivisions[sub]||subdivisions.quarter,b=Math.floor((t-anchor)/beat);let best=null;
 for(let k=b-1;k<=b+1;k++)for(let j=0;j<offsets.length;j++){const at=anchor+(k+offsets[j])*beat,delta=(t-at)*1000;if(!best||Math.abs(delta)<Math.abs(best.errorMs))best={time:t,grid:at,errorMs:delta,beat:k,part:j};}
 return best;
}
function vibrato(frames,target){
 if(frames.length<40)return {width:null,rate:null,correlation:null};
 const t=frames.map(x=>x.time),v=frames.map(x=>cents(x.hz,target)),tm=mean(t),vm=mean(v);
 let a=0,b=0;for(let i=0;i<t.length;i++){a+=(t[i]-tm)*(v[i]-vm);b+=(t[i]-tm)**2;}
 const slope=b?a/b:0,span=t.at(-1)-t[0],z=v.map((n,i)=>n-vm-slope*(t[i]-tm)),width=q(z,.95)-q(z,.05);
 // Require a contiguous stable single-note segment, not a glissando or silence.
 if(span<.75||span/(frames.length-1)>.024||Math.abs(slope)>85||width<5||width>240)return {width:Math.abs(slope)>85||width>240?null:width,rate:null,correlation:null};
 const hop=span/(frames.length-1),scores=[];
 for(let lag=Math.ceil(1/(10*hop));lag<=Math.floor(1/(2*hop));lag++){
  let cross=0,e1=0,e2=0;for(let i=lag;i<z.length;i++){cross+=z[i]*z[i-lag];e1+=z[i]**2;e2+=z[i-lag]**2;}scores.push({lag,r:cross/(Math.sqrt(e1*e2)||1)});
 }
 let best=null;for(let i=1;i<scores.length-1;i++)if(scores[i].r>=scores[i-1].r&&scores[i].r>=scores[i+1].r&&scores[i].r>.48){best=scores[i];break;}
 if(!best||span/(best.lag*hop)<2.5)return {width,rate:null,correlation:null};
 return {width,rate:1/(best.lag*hop),correlation:best.r};
}
function metrics(raw,opt){
 const start=clamp(+opt.start||0,0,raw.duration),end=clamp(Number.isFinite(+opt.end)?+opt.end:raw.duration,start,raw.duration),mode=opt.mode||'note',reference=clamp(+opt.a4||440,415,466),target=freq(+opt.targetMidi,reference);
 const selected=raw.pitches.filter(p=>p.time>=start&&p.time<=end&&p.confidence>=.69),ct=selected.map(x=>cents(x.hz,target)),voiced=Math.min(1,selected.length*.02/Math.max(.02,end-start));
 const landing=(mode==='slide'||mode==='bend')?selected.slice(Math.floor(selected.length*.75)):selected;
 const targetC=landing.map(x=>cents(x.hz,target)),mid=q(targetC),observed=q(landing.map(x=>x.hz)),spread=ct.length>4?q(ct,.90)-q(ct,.10):null;
 const enough=landing.length>=8&&end-start>=.2;
 const pitch={target,observed:enough?observed:null,note:enough?noteName(midi(observed,reference)):null,cents:enough?mid:null,spread,voiced,confidence:q(landing.map(x=>x.confidence)),frames:landing.length};
 const vib=mode==='vibrato'?vibrato(selected,target):{width:null,rate:null,correlation:null};
 const hit=raw.onsets.filter(p=>p.time>=start&&p.time<=end),anchor=opt.anchor==='manual'?+opt.anchorTime||0:hit[0]?.time??start,bpm=clamp(+opt.bpm||80,35,240),tol=clamp(+opt.tolerance||50,10,200);
 const rows=hit.map(p=>nearestPulse(p.time,anchor,bpm,opt.subdivision)),errors=rows.map(x=>x.errorMs);
 const evaluated=opt.anchor==='manual'?errors:errors.slice(1); // auto anchor not counted as perfect hit
 const timing={anchor,rows,count:hit.length,evaluated:evaluated.length,meanAbs:evaluated.length?mean(evaluated.map(Math.abs)):null,bias:mean(evaluated),within:evaluated.length?100*evaluated.filter(x=>Math.abs(x)<=tol).length/evaluated.length:null,tolerance:tol};
 return {start,end,pitch,vibrato:vib,timing,quality:{peakDb:raw.peak?20*Math.log10(raw.peak):-120,rmsDb:raw.rms?20*Math.log10(raw.rms):-120,clipping:raw.clipped}};
}
function wav(x,sr){const b=new ArrayBuffer(44+x.length*2),d=new DataView(b);function tag(o,s){for(let i=0;i<s.length;i++)d.setUint8(o+i,s.charCodeAt(i));}tag(0,'RIFF');d.setUint32(4,36+x.length*2,true);tag(8,'WAVE');tag(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);tag(36,'data');d.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++)d.setInt16(44+i*2,Math.round(clamp(x[i],-1,1)*32767),true);return b;}
const api={analyse,metrics,nearestPulse,downsample,waveform,freq,cents,midi,noteName,wav,vibrato,subdivisions};root.BGAPerformanceDSP=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
