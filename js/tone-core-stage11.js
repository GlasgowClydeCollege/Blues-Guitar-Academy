/* Audio treatment of existing isolated note samples or user-provided recordings. */
(function(root){'use strict';
const NUM=(label,min,max,step,def,unit='')=>({label,min,max,step,def,unit});
const CH=(label,choices,def)=>({label,choices,def});
const AMP={clean:{name:'Wide clean',hp:60,lp:11000,mid:0,drive:0},warm:{name:'Warm midrange',hp:85,lp:8000,mid:2,drive:12},grit:{name:'Edge / grit',hp:110,lp:6800,mid:3,drive:24},direct:{name:'Acoustic / direct',hp:45,lp:15500,mid:-1,drive:0}};
const CAB={open:{name:'Open-style speaker filter',hp:90,lp:6200},closed:{name:'Closed-style speaker filter',hp:105,lp:4700},small:{name:'Compact speaker filter',hp:150,lp:4000},wide:{name:'Wide-range filter',hp:45,lp:14000}};
const names=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.name]));
const FX={
 comp:{name:'Compressor',short:'COMP',color:'blue',description:'Reduces stronger peaks relative to quieter signal. Compare the attack and sustain.',params:{threshold:NUM('Threshold',-40,0,1,-18,'dB'),ratio:NUM('Ratio',1,12,.5,3,':1'),attack:NUM('Attack',1,50,1,12,'ms'),release:NUM('Release',50,500,10,180,'ms')}},
 eq:{name:'Three-band EQ',short:'EQ',color:'green',description:'Adjust low, middle and high bands before or after other modules.',params:{bass:NUM('Bass',-12,12,1,0,'dB'),mid:NUM('Middle',-12,12,1,0,'dB'),treble:NUM('Treble',-12,12,1,0,'dB')}},
 drive:{name:'Soft overdrive',short:'DRIVE',color:'copper',description:'Blends a pre-gained soft-clipped signal with the dry input. Compare before vs after EQ.',params:{amount:NUM('Drive',0,100,1,18,'%'),level:NUM('Level',-18,0,1,-6,'dB')}},
 amp:{name:'Amplifier voicing',short:'AMP',color:'navy',description:'Generic tonal filters and soft clipping; not a model of any named amplifier.',params:{model:CH('Voicing',names(AMP),'warm'),gain:NUM('Gain',0,100,1,10,'%'),bass:NUM('Bass',-12,12,1,0,'dB'),mid:NUM('Middle',-12,12,1,0,'dB'),treble:NUM('Treble',-12,12,1,0,'dB'),level:NUM('Channel level',-18,0,1,-3,'dB')}},
 cab:{name:'Cabinet filter',short:'CAB',color:'navy',description:'Simplified high/low cut, not a measured speaker or microphone impulse response.',params:{model:CH('Cabinet voicing',names(CAB),'open'),low:NUM('Low-cut trim',-40,100,5,0,'Hz'),high:NUM('High-cut trim',-2000,3000,100,0,'Hz')}},
 trem:{name:'Tremolo',short:'TREM',color:'blue',description:'Modulates the amplitude of the supplied signal; the control oscillator is never audible by itself.',params:{rate:NUM('Rate',.5,8,.1,3.5,'Hz'),depth:NUM('Depth',0,85,1,30,'%')}},
 delay:{name:'Echo / delay',short:'DELAY',color:'green',description:'Repeats the existing signal with limited, filtered feedback. Short times create a slapback effect.',params:{time:NUM('Delay time',60,650,10,140,'ms'),feedback:NUM('Feedback',0,60,1,20,'%'),mix:NUM('Mix',0,45,1,18,'%')}},
 room:{name:'Room reflections',short:'ROOM',color:'copper',description:'Short finite delayed reflections; an educational ambience approximation, not a captured real room.',params:{size:NUM('Reflection spacing',20,100,5,45,'ms'),mix:NUM('Mix',0,40,1,16,'%')}}
};
const GLOBAL={input:NUM('Input trim',-18,6,1,0,'dB'),wet:NUM('Processed level match',-18,6,1,0,'dB'),output:NUM('Master output',-36,0,1,-12,'dB')};
const ORDER=Object.keys(FX),db=n=>Math.pow(10,n/20),clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function value(spec,x){return spec.choices?typeof x==='string'&&Object.hasOwn(spec.choices,x)?x:spec.def:typeof x==='number'&&Number.isFinite(x)?clamp(x,spec.min,spec.max):spec.def;}
function base(){return {order:[...ORDER],modules:Object.fromEntries(ORDER.map(k=>[k,{enabled:false,params:Object.fromEntries(Object.entries(FX[k].params).map(([p,s])=>[p,s.def]))}])),global:Object.fromEntries(Object.entries(GLOBAL).map(([k,s])=>[k,s.def]))};}
function sanitize(x,strict=false){
 if(!x||typeof x!=='object'||!Array.isArray(x.order)||x.order.length!==ORDER.length||new Set(x.order).size!==ORDER.length||!x.order.every(k=>Object.hasOwn(FX,k))||!x.modules||!x.global){if(strict)throw Error('Invalid effect chain.');return base();}
 const out=base();out.order=[...x.order];
 const valid=(s,v)=>s.choices?typeof v==='string'&&Object.hasOwn(s.choices,v):typeof v==='number'&&Number.isFinite(v)&&v>=s.min&&v<=s.max;
 for(const k of ORDER){const m=x.modules[k];if(strict&&(!m||typeof m.enabled!=='boolean'||!m.params))throw Error('Invalid effect module.');out.modules[k].enabled=m?.enabled===true;for(const [p,s] of Object.entries(FX[k].params)){const v=m?.params?.[p];if(strict&&!valid(s,v))throw Error('Invalid effect parameter: '+k+'/'+p);out.modules[k].params[p]=value(s,v);}}
 for(const [k,s] of Object.entries(GLOBAL)){const v=x.global[k];if(strict&&!valid(s,v))throw Error('Invalid level.');out.global[k]=value(s,v);}
 return out;
}
function preset(enabled,overrides={},global={}){const c=base();for(const k of enabled)c.modules[k].enabled=true;for(const [k,params] of Object.entries(overrides))Object.assign(c.modules[k].params,params);Object.assign(c.global,global);return c;}
const PRESETS={
 direct:{title:'Resonator direct',desc:'A lightly shaped, dry acoustic starting point.',config:preset(['eq'],{eq:{bass:-1,mid:1,treble:0}})},
 acoustic:{title:'Parlour / 12-string clarity',desc:'Gentle compression and clear high end; no gain clipping.',config:preset(['comp','eq','room'],{comp:{ratio:2,threshold:-20,attack:20},eq:{bass:-2,mid:0,treble:1},room:{mix:8,size:35}})},
 clean:{title:'Clean electric',desc:'Wide amp voicing and open-style cabinet, minimal gain.',config:preset(['amp','cab'],{amp:{model:'clean',gain:0,level:-3},cab:{model:'open'}})},
 warm:{title:'Warm blues',desc:'Midrange warmth with gentle edge and low level.',config:preset(['comp','amp','cab'],{comp:{ratio:2,attack:18},amp:{model:'warm',gain:8,mid:2},cab:{model:'open'}})},
 grit:{title:'Gritty bottleneck',desc:'More drive and focused filter; audition at low volume.',config:preset(['drive','amp','cab'],{drive:{amount:24,level:-8},amp:{model:'grit',gain:18,mid:2},cab:{model:'closed'}},{output:-16})},
 slap:{title:'Short slapback',desc:'Clean amp with one short echo and little feedback.',config:preset(['amp','cab','delay'],{amp:{model:'clean',gain:0},delay:{time:100,feedback:8,mix:20}})},
 trem:{title:'Tremolo and room',desc:'Warm amp, amplitude modulation and limited reflections.',config:preset(['amp','cab','trem','room'],{amp:{model:'warm',gain:3},trem:{rate:3.6,depth:35},room:{size:40,mix:12}})}
};
function swap(config,k,d){const c=sanitize(config,true),i=c.order.indexOf(k),j=i+d;if(i<0||j<0||j>=c.order.length)return c;[c.order[i],c.order[j]]=[c.order[j],c.order[i]];return c;}
function cabCuts(p){const model=CAB[p.model]||CAB.open;return {hp:clamp(model.hp+p.low,25,300),lp:clamp(model.lp+p.high,1800,16000)};}
function ampCuts(p){const m=AMP[p.model]||AMP.warm;return {hp:m.hp,lp:m.lp,drive:clamp(m.drive+p.gain,0,100),mid:clamp(m.mid+p.mid,-12,12)};}
function responseDb(f,hp,lp){return -10*Math.log10(1+Math.pow(hp/f,4))-10*Math.log10(1+Math.pow(f/lp,4));}
function curve(amount){const a=new Float32Array(2048),k=1+clamp(amount,0,100)*.085;for(let i=0;i<a.length;i++){const x=i/(a.length-1)*2-1;a[i]=amount<=0?x:Math.tanh(k*x)/Math.tanh(k);}return a;}
function tailSeconds(c,bypass){if(bypass)return 0;let t=0;if(c.modules.delay.enabled){const {time,feedback,mix}=c.modules.delay.params;if(mix>0){const f=feedback/100,repeats=f>0?Math.ceil(Math.log(.001)/Math.log(f)):1;t=Math.min(5,time/1000*Math.max(1,repeats));}}if(c.modules.room.enabled&&c.modules.room.params.mix>0)t+=c.modules.room.params.size/1000*3.1;return t?Math.min(5.5,t+.12):0;}
const api={FX,GLOBAL,AMP,CAB,ORDER,PRESETS,base,sanitize,preset,swap,db,clamp,cabCuts,ampCuts,responseDb,curve,tailSeconds};
root.BGATone=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
