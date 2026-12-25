'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),root=path.join(__dirname,'..'),C=require('../js/recording-core-stage14.js'),D=require('../js/performance-dsp-stage7.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),downloads=[],urls=new Map(),stored=new Map(),fixtures=(scale=.2)=>{const x=new Float32Array(C.SR/2);x.fill(scale,100,200);x.fill(-scale,200,300);return [x]};
function run(page,search=''){
 const source=read(page),nodes=new Map(),body={dataset:{},append(){}},decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');let cap=null;
 class TestURL extends URL{static createObjectURL(blob){const id='blob:'+urls.size;urls.set(id,blob);return id}static revokeObjectURL(){}}
 class El{
  constructor(id,tag,attrs=''){this.id=id;this.tagName=tag;this.attrs={};this.dataset={};this.handlers={};this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.value=decode(attrs.match(/\bvalue="([^"]*)"/)?.[1]||'');this.textContent='';this._html='';this.options=[];this.children=[];this.currentTime=0;this.paused=true;for(const m of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))this.dataset[m[1]]=decode(m[2]);}
  set innerHTML(v){this._html=v;this.children=[];if(this.tagName==='select'){this.options=[...v.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(x=>({value:decode(x[1].match(/value="([^"]*)"/)?.[1]??x[2]),textContent:decode(x[2]),selected:/\bselected\b/.test(x[1])}));this.value=(this.options.find(x=>x.selected)||this.options[0])?.value||''}
   for(const m of v.matchAll(/<(input|select|button|canvas)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){let n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=v.slice(m.index+m[0].length,v.indexOf('</select>',m.index));nodes.set(n.id,n);this.children.push(n)}
  }
  get innerHTML(){return this._html}querySelectorAll(){return this.children}focus(){}removeAttribute(k){delete this[k]}getContext(){return null}
  addEventListener(k,fn){this.handlers[k]=fn}
  fire(k,props={}){return this.handlers[k]?.({target:this,preventDefault(){},...props})}
  pause(){this.paused=true}async play(){this.paused=false;this.handlers.play?.()}load(){}
  click(){downloads.push({name:this.download,blob:urls.get(this.href)})}remove(){}
 }
 for(const m of source.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=source.slice(m.index+m[0].length,source.indexOf('</select>',m.index));nodes.set(n.id,n)}
 const get=id=>nodes.get(id)||null,doc={body,getElementById:get,createElement:tag=>new El('',tag)};
 const audio={decodeFile:async f=>fixtures(f.name.includes('quiet')?.1:.2),localAudio:async()=>fixtures(.15),backing:async()=>fixtures(.3),playback:(a,ch)=>{a.channels=ch;a.src='blob:preview';a.pause()},clearPlayer:a=>{a.pause();delete a.channels},inputs:async()=>[{kind:'audioinput',deviceId:'interface',label:'Interface input'}],beginCapture:async opts=>{cap=opts;return {stop(){setTimeout(()=>opts.onDone(fixtures(.25)),0)},abort(){}}}};
 const S={MAX_PROJECTS:20,save:async(p,bytes)=>{stored.set(p.id,{meta:{id:p.id,title:p.title,updated:p.updated,tracks:p.tracks.length,duration:C.duration(p),bytes:bytes.byteLength},bytes});return stored.get(p.id).meta},list:async()=>[...stored.values()].map(x=>x.meta),get:async id=>stored.get(id).bytes,remove:async id=>stored.delete(id)};
 class Worker{constructor(){this.cancelled=false}postMessage(data){const raw={duration:data.audio.length/C.SR,peak:.2,rms:.05,clipped:0,pitches:Array.from({length:10},(_,i)=>({time:.04+i*.02,hz:440,confidence:.95})),onsets:[{time:.05},{time:.3}],waveform:[],hopSeconds:.02};setTimeout(()=>{if(!this.cancelled)this.onmessage({data:{result:raw}})},0)}terminate(){this.cancelled=true}}
 const window={BGARecord14:C,BGARecordAudio14:audio,BGARecordStore14:S,BGAPerformanceDSP:D,document:doc,confirm:()=>true,addEventListener(){}};
 const location={href:'https://example.com/Blues-Guitar-Academy/'+page+search,search};
 const sandbox={window,document:doc,location,URL:TestURL,URLSearchParams,Blob,console,Worker,navigator:{},setTimeout:(f,ms)=>ms===0?setTimeout(f,0):0,clearTimeout,setInterval:()=>1,clearInterval,Date,Math};
 for(const file of ['js/data-stage5.js','js/backing-data-stage6.js','js/harmony-data-stage8.js','js/recording-ui-stage14.js'])vm.runInNewContext(read(file),sandbox,{filename:file});
 return {get,cap:()=>cap,status:()=>get('r14Status').textContent};
}
const pause=()=>new Promise(r=>setTimeout(r,15)),set=(g,id,v)=>{g(id).value=v},click=(g,id)=>g(id).fire('click'),upload=(el,name='test.wav',bytes)=>el.fire('change',{target:{files:[{name,size:bytes?.byteLength||10,arrayBuffer:async()=>bytes}],value:'file'}});
(async()=>{
 let u=run('multitrack-studio.html'),g=u.get;await pause();assert(g('r14ProjectInfo').textContent.includes('0 / 4'));
 set(g,'r14Title','Open G practice');await g('r14Title').fire('change');set(g,'r14Backing','shuffle-g');await click(g,'r14LoadBacking');assert(g('r14ProjectInfo').textContent.includes('1 / 4'));assert(g('r14Tracks').innerHTML.includes('Chicago shuffle'));
 await upload(g('r14ImportAudio'),'guitar.wav');assert(g('r14ProjectInfo').textContent.includes('2 / 4'));
 const key=[...g('r14Tracks').innerHTML.matchAll(/data-track="([^"]+)"/g)][1][1],target=g('r14-'+key+'-level');target.value='-8';target.closest=()=>({dataset:{track:key}});await g('r14Tracks').fire('change',{target});assert(g('r14-'+key+'-level').value==='-8');
 await click(g,'r14Render');assert(g('r14Playback').channels.length===2);assert(g('r14MixInfo').textContent.includes('Stereo'));
 await click(g,'r14ExportMix');assert(downloads.at(-1).name.endsWith('-mix.wav'));const header=new DataView(await downloads.at(-1).blob.arrayBuffer());assert.equal(header.getUint16(22,true),2);
 set(g,'r14SelectedTrack',key);await click(g,'r14ExportSelected');assert(downloads.at(-1).name.endsWith('-dry.wav'));
 g('r14PlayAlong').checked=true;set(g,'r14Device','interface');await click(g,'r14Record');assert.equal(u.cap().deviceId,'interface');assert(!g('r14Stop').disabled);await click(g,'r14Stop');await pause();assert(g('r14ProjectInfo').textContent.includes('3 / 4'));assert(u.status().includes('not sample-synchronised'));
 await click(g,'r14SaveProject');assert.equal(stored.size,1);await click(g,'r14ExportProject');const bytes=await downloads.at(-1).blob.arrayBuffer(),p=C.unpack(bytes);assert.equal(p.title,'Open G practice');assert.equal(p.tracks.length,3);assert.equal(p.tracks[1].level,-8);
 u=run('take-library.html');g=u.get;await pause();assert(g('r14Library').innerHTML.includes('Open G practice'));await g('r14Library').fire('click',{target:{dataset:{export:p.id}}});assert(downloads.at(-1).name.endsWith('.bga14'));
 u=run('multitrack-studio.html','?project='+p.id);g=u.get;await pause();assert(g('r14ProjectInfo').textContent.includes('3 / 4'));await click(g,'r14New');assert(g('r14ProjectInfo').textContent.includes('0 / 4'));await upload(g('r14OpenProject'),'backup.bga14',bytes);assert(g('r14ProjectInfo').textContent.includes('3 / 4'));
 u=run('take-comparison.html');g=u.get;await upload(g('r14FileA'),'guitar.wav');await upload(g('r14FileB'),'quiet.wav');assert(g('r14MatchInfo').textContent.includes('level-matched'));assert(g('r14InfoA').textContent.includes('-6.0 dB'));
 await click(g,'r14ListenA');assert(!g('r14AudioA').paused);await click(g,'r14ListenB');assert(g('r14AudioA').paused);
 await click(g,'r14Analyse');assert(g('r14CompareResults').innerHTML.includes('Take A'));assert(g('r14CompareResults').innerHTML.includes('Take B'));set(g,'r14ListeningNotes','Listen for clean damping.');await click(g,'r14ExportReview');assert((await downloads.at(-1).blob.text()).includes('clean damping'));
 set(g,'r14StartA','.25');await g('r14StartA').fire('change');assert(g('r14CompareResults').textContent.includes('No pitch'));await click(g,'r14DryA');assert(downloads.at(-1).name==='comparison-A.wav');
 console.log('Stage 14 UI: backing import, take import and recording, track edit, mix and dry WAV, project save/export/reopen, library, level-matched A/B, worker results and text review passed (simulated DOM/media/storage/worker).');
})().catch(e=>{console.error(e);process.exitCode=1});
