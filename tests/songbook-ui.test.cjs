'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),C=require('../js/songbook-core-stage16.js'),D=require('../data/songbook-stage16.json'),root=path.join(__dirname,'..');
function run(page,search=''){
 const html=fs.readFileSync(path.join(root,page),'utf8'),nodes=new Map(),storage=new Map(),frames=new Map(),played=[],downloads=[],urls=new Map();let nextId=0,now=0,printed=0,stops=0;
 const de=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 class El{
  constructor(id,tag,attrs=''){this.id=id;this.tagName=tag;this.handlers={};this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.disabled=/\bdisabled\b/.test(attrs);this.value=de(attrs.match(/\bvalue="([^"]*)"/)?.[1]||'');this.textContent='';this.dataset={};this.classList={add(){},remove(){}}}
  set innerHTML(v){this._html=v;if(this.tagName==='select')this.value=de(v.match(/<option\b[^>]*value="([^"]*)"/)?.[1]||'');for(const m of v.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){nodes.set(m[3],new El(m[3],m[1],m[2]))}}
  get innerHTML(){return this._html||''}
  addEventListener(e,f){this.handlers[e]=f}
  fire(e,props={}){return this.handlers[e]?.({target:this,...props})}
  closest(){return null}
  click(){downloads.push({name:this.download,blob:urls.get(this.href)})}
  getBoundingClientRect(){return {top:100,bottom:300}}
  scrollIntoView(){}
 }
 for(const m of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const el=new El(m[3],m[1],m[2]);if(m[1]==='select')el.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(m[3],el)}
 const get=id=>nodes.get(id)||null,document={getElementById:get,querySelectorAll:()=>[],createElement:tag=>new El('',tag)};
 class Sampler{get time(){return now}stopAll(){stops++}async prepare(){return [{}]}playNote(samples,n,when,duration){played.push({n,when,duration})}}
 class TestURL extends URL{static createObjectURL(blob){const id='blob:'+urls.size;urls.set(id,blob);return id}static revokeObjectURL(){}}
 const window={BGASongCore16:C,BGASongbook16:D,BGAGuitar:{Sampler,VOICES:[{id:'biscuit',name:'Biscuit'},{id:'parlour',name:'Parlour'}]},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},innerHeight:900,addEventListener(){},print:()=>printed++};
 const sandbox={window,document,location:{search},console,URL:TestURL,URLSearchParams,Blob,setTimeout(){},requestAnimationFrame:f=>{const id=++nextId;frames.set(id,f);return id},cancelAnimationFrame:id=>frames.delete(id),performance:{now:()=>now*1000}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'js/songbook-ui-stage16.js'),'utf8'),sandbox);
 const tick=t=>{now=t;const fs=[...frames.values()];frames.clear();for(const fn of fs)fn()};
 return {get,tick,played,downloads,storage,printed:()=>printed,stops:()=>stops};
}
(async()=>{
 let u=run('song-library.html'),g=u.get;assert(g('s16Count').textContent.includes('12 of 12'));g('s16Search').value='John Henry';g('s16Search').fire('input');assert(g('s16Count').textContent.includes('1 of 12'));assert(g('s16Library').innerHTML.includes('john-henry-1926'));
 u=run('songbook-player.html','?song=john-henry-1926');g=u.get;assert.equal(g('s16Title').textContent,'John Henry');assert(g('s16Tab').innerHTML.includes('Measure 12'));assert(g('s16Repertoire').href.includes('john-henry-1926'));
 g('s16Tuning').value='d';g('s16Tuning').fire('change');assert(g('s16TuningNotes').textContent.includes('Open D'));g('s16Fingering').value='slide';g('s16Fingering').fire('change');
 g('s16ChordBar').value='2';g('s16ChordBar').fire('change');g('s16ChordText').value='D / A';g('s16ChordSave').fire('click');assert(g('s16Cue2').textContent.includes('D / A'));assert(g('s16Text').textContent.includes('Learner chord annotations'));assert(u.storage.size===1);
 g('s16Download').fire('click');assert((await u.downloads[0].blob.text()).includes('D / A'));g('s16ChordRemove').fire('click');assert(g('s16Cue2').hidden);g('s16Print').fire('click');assert.equal(u.printed(),1);
 g('s16Speed').value='50';g('s16Speed').fire('input');assert(g('s16TempoRead').textContent.includes('44 BPM'));await g('s16Play').fire('click');u.tick(.08);assert(u.played.length);u.tick(1);assert(g('s16Now').textContent.includes('Measure'));g('s16Pause').fire('click');assert(!g('s16Play').disabled);const old=u.played.length;u.tick(2);assert.equal(u.played.length,old);
 g('s16Mode').value='silent';g('s16Mode').fire('change');g('s16First').value='2';g('s16Last').value='2';g('s16Last').fire('change');g('s16Loop').checked=true;await g('s16Play').fire('click');u.tick(8);u.tick(8.2);assert(g('s16Now').textContent.includes('Measure 2'));assert.equal(u.played.length,old);g('s16Loop').checked=false;u.tick(20);assert(g('s16Status').textContent.includes('end of the selected section'));
 g('s16Song').value='baby-seals-1912';g('s16Song').fire('change');assert(g('s16Words').innerHTML.includes('Verse 2'));assert(g('s16Tab').innerHTML.includes('Measure 96'));g('s16Sections').value='1';g('s16Sections').fire('change');assert.equal(Number(g('s16First').value),21);assert.equal(Number(g('s16Last').value),48);
 console.log('Songbook DOM and mocked audio transport: search, tuning, fingering, chord save/remove/text export, print, tempo, sample playback, pause, silent section loop, completion, full-form sections passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
