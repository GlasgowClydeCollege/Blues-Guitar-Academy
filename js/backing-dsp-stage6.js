/* Stage 6 recording editor. All output is derived from decoded source recordings.
   WSOLA-style overlap-and-add time scaling; no oscillators, note generation, or reconstruction. */
(function(root){
 'use strict';
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function resample(x,n){
  if(x.length===n)return x.slice();
  const out=new Float32Array(n),step=x.length/n;
  for(let j=0;j<n;j++){const p=j*step,i=Math.floor(p),frac=p-i;out[j]=x[i]*(1-frac)+(x[Math.min(x.length-1,i+1)]||0)*frac;}return out;
 }
 function stretch(input,target,sr){
  const length=input[0].length;
  if(length===target)return input.map(x=>x.slice());
  if(length<sr*.15||target<sr*.15)return input.map(x=>resample(x,target));
  const hop=Math.round(sr*.043),frame=hop*2,search=Math.round(sr*.014),out=input.map(()=>new Float32Array(target));
  const guide=new Float32Array(length),guideOut=new Float32Array(target);
  for(let i=0;i<length;i++){let v=0;for(const x of input)v+=x[i];guide[i]=v;}
  const cosine=new Float32Array(hop);for(let i=0;i<hop;i++)cosine[i]=.5-.5*Math.cos(Math.PI*i/(hop-1));
  for(let c=0;c<input.length;c++)out[c].set(input[c].subarray(0,Math.min(frame,target)));
  guideOut.set(guide.subarray(0,Math.min(frame,target)));
  const stretchRatio=length/target,maxStart=Math.max(0,length-frame),corrStep=8;
  for(let p=hop;p<target;p+=hop){
   const expected=clamp(Math.round(p*stretchRatio),0,maxStart),lo=Math.max(0,expected-search),hi=Math.min(maxStart,expected+search);
   let best=expected,score=-Infinity;
   const overlap=Math.min(hop,target-p),len=Math.min(frame,target-p);
   let targetEnergy=1e-10;
   for(let k=0;k<overlap;k+=corrStep)targetEnergy+=guideOut[p+k]**2;
   function consider(q){
    let c=0,e=1e-10;
    for(let k=0;k<overlap;k+=corrStep){const z=guide[q+k]||0;c+=guideOut[p+k]*z;e+=z*z;}
    const s=c/Math.sqrt(e*targetEnergy)-.13*Math.abs(q-expected)/Math.max(search,1);
    if(s>score){score=s;best=q;}
   }
   if(targetEnergy<1e-8){best=expected;}else{
    for(let q=lo;q<=hi;q+=8)consider(q);consider(expected);consider(hi);
    const mid=best;for(let q=Math.max(lo,mid-7);q<=Math.min(hi,mid+7);q++)consider(q);
   }
   for(let k=0;k<len;k++){
    const mix=k<hop?cosine[k]:1,at=p+k,from=best+k;
    guideOut[at]=guideOut[at]*(1-mix)+(guide[from]||0)*mix;
    for(let c=0;c<input.length;c++)out[c][at]=out[c][at]*(1-mix)+(input[c][from]||0)*mix;
   }
  }
  return out;
 }
 function prepare({channels,sampleRate,sourceBpm,targetBpm,semitones}){
  if(!Array.isArray(channels)||channels.length!==3||channels.some(x=>x.length!==channels[0].length)||!channels[0].length)throw Error('Three equal recording buses are required.');
  if(!Number.isFinite(sourceBpm)||!Number.isFinite(targetBpm)||sourceBpm<=0||targetBpm<=0||targetBpm/sourceBpm<.59||targetBpm/sourceBpm>1.61||!Number.isFinite(semitones)||Math.abs(semitones)>6||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>96000)throw Error('Unsupported editing settings.');
  const n=channels[0].length,shift=Math.pow(2,semitones/12),target=Math.round(n*sourceBpm/targetBpm);
  let edited=channels;
  if(semitones){
   // The bass and chord recordings share pitch/time adjustments; the percussion keeps its original pitch.
   const pitched=channels.slice(1).map(x=>resample(x,Math.round(n/shift)));
   edited=[channels[0],...stretch(pitched,n,sampleRate)];
  }
  const output=stretch(edited,target,sampleRate),fade=Math.min(Math.round(sampleRate*.009),Math.floor(target/4));
  // Only fade once for transformed audio; original assets already have short edge fades.
  if(semitones||target!==n){for(const x of output)for(let i=0;i<fade;i++){const a=i/fade;x[i]*=a;x[x.length-1-i]*=a;}}
  return output;
 }
 function mixWav(channels,gains,sampleRate,master){
  const n=channels[0].length,out=new Float32Array(n);
  let peak=0;for(let i=0;i<n;i++){let v=0;for(let c=0;c<channels.length;c++)v+=channels[c][i]*gains[c];v*=master;out[i]=v;peak=Math.max(peak,Math.abs(v));}
  const scale=peak>.99?.99/peak:1,bytes=new ArrayBuffer(44+2*n),dv=new DataView(bytes);
  const tag=(p,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(p+i,s.charCodeAt(i));};
  tag(0,'RIFF');dv.setUint32(4,36+2*n,true);tag(8,'WAVE');tag(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sampleRate,true);dv.setUint32(28,sampleRate*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);tag(36,'data');dv.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)dv.setInt16(44+2*i,Math.round(clamp(out[i]*scale,-1,1)*32767),true);
  return {bytes,limited:scale<1};
 }
 const api={resample,stretch,prepare,mixWav};root.BackingDSP=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
