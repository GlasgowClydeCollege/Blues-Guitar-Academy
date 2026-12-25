'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),root=require('node:path').join(__dirname,'../');
const storage=new Map(),read=f=>fs.readFileSync(root+f,'utf8');
function run(page,script,search=''){
 const html=read(page),nodes=new Map(),events={},frames=new Map();let frame=0,printed=0,loc='',audio=null;
 const decode=x=>x.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
 class El{
  constructor(id,tag='div',attrs=''){this.id=id;this.tagName=tag;this.dataset={};this.attributes={};this.children=[];this.options=[];this.style={};this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.value=decode(attrs.match(/\bvalue="([^"]*)"/)?.[1]||'');this.textContent='';this._html='';this.className=attrs.match(/\bclass="([^"]*)"/)?.[1]||'';for(const a of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))this.dataset[a[1]]=decode(a[2]);}
  set innerHTML(str){this._html=str;this.children=[];if(this.tagName==='select'){this.options=[...str.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(m=>({value:decode(m[1].match(/value="([^"]*)"/)?.[1]??m[2]),selected:/\bselected\b/.test(m[1])}));this.value=(this.options.find(x=>x.selected)||this.options[0])?.value??'';}
   for(const m of str.matchAll(/<(input|button|select|output)\b([^>]*)>/g)){const id=m[2].match(/\bid="([^"]+)"/)?.[1],child=new El(id||'child',m[1],m[2]);if(id)nodes.set(id,child);this.children.push(child);}
  }
  get innerHTML(){return this._html}
  querySelectorAll(sel){return this.children.filter(c=>c.tagName===sel)}
  setAttribute(k,v){this.attributes[k]=v}focus(){}pause(){}setCustomValidity(s){this.validity=s}
 }
 for(const m of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(n.id,n)}
 const get=id=>{assert(nodes.has(id),'Missing id '+id);return nodes.get(id)};
 class Player{
  constructor(){audio=this;this.buffer=null;this.kind='';this.label='';this.playing=false;this.tail=false;this.bypass=false;this.loop=false;this.t=0}
  setConfig(c){this.config=JSON.parse(JSON.stringify(c));return true}setBypass(b){this.bypass=b}setLoop(b){this.loop=b}use(b,k,l){this.buffer=b;this.kind=k;this.label=l;this.t=0}position(){return this.t}peak(){return -12}
  async decodeSample(voice){return {buffer:{duration:2,numberOfChannels:1},root:62}}async decodeFile(f){return {duration:4,numberOfChannels:2}}
  async play(){this.playing=true;return true}pause(){this.playing=false}stop(){this.playing=false;this.t=0}async seek(t){this.t=t}close(){}async exportWav(){return {bytes:new ArrayBuffer(44),seconds:4,channels:2,clipped:0}}
 }
 const window={BGAToneAudio:{TonePlayer:Player},addEventListener:(k,f)=>events[k]=f,history:{replaceState(a,b,c){loc=c}},confirm:()=>true,print:()=>printed++};
 const sandbox={window,document:{hidden:false,getElementById:get,addEventListener:(k,f)=>events[k]=f},location:{search},URLSearchParams,Date,console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:f=>{frames.set(++frame,f);return frame},cancelAnimationFrame:i=>frames.delete(i)};
 for(const f of ['js/tone-core-stage11.js','js/composition-core-stage11.js','js/studio-store-stage11.js','js/studio-common-stage11.js','js/'+script])vm.runInNewContext(read(f),sandbox,{filename:f});
 return {get,window,audio:()=>audio,printed:()=>printed,loc:()=>loc};
}
const button=(g,id,key,value)=>g(id).querySelectorAll('button').find(b=>b.dataset[key]===value);
(async()=>{
 let u=run('effects-studio.html','effects-studio-stage11.js'),g=u.get,a=u.audio();assert.equal(g('fxPreset').value,'direct');assert.equal(g('fxChain').querySelectorAll('button').length,32);assert(g('fxPlay').disabled);
 await g('fxLoad').onclick();assert(!g('fxPlay').disabled);await g('fxPlay').onclick();assert(a.playing);g('fxDry').onclick();assert(a.bypass);g('fxWet').onclick();assert(!a.bypass);
 button(g,'fxChain','toggle','drive').onclick();assert(a.config.modules.drive.enabled);g('fx-param-amount').value='34';g('fx-param-amount').oninput();assert.equal(a.config.modules.drive.params.amount,34);
 const move=g('fxChain').querySelectorAll('button').find(x=>x.dataset.move==='drive'&&x.dataset.dir==='-1');move.onclick();assert.equal(a.config.order[1],'drive');g('fx-level-output').value='-20';g('fx-level-output').oninput();assert.equal(a.config.global.output,-20);
 g('fxPreset').value='warm';g('fxPreset').onchange();assert.equal(a.config.modules.amp.params.model,'warm');assert.equal(a.config.global.output,-20);g('toneName').value='My tone';g('toneSave').onclick();assert.equal(u.window.BGAStudioStore.tones.read().length,1);g('toneLoad').onclick();assert(g('toneStatus').textContent.includes('loaded'));g('toneDelete').onclick();assert.equal(u.window.BGAStudioStore.tones.read().length,1);g('toneDelete').onclick();assert.equal(u.window.BGAStudioStore.tones.read().length,0);
 console.log('Effects UI: reference source load, transport, A/B, toggle/reorder, live controls, preset output preservation and local save/delete passed.');
 u=run('amplifier-lab.html','amplifier-lab-stage11.js');g=u.get;a=u.audio();assert.equal(g('amp-p-model').value,'clean');g('amp-p-model').value='grit';g('amp-p-model').onchange();assert.equal(a.config.modules.amp.params.model,'grit');assert(g('ampToFx').href.includes('amp=grit'));g('ampCabOn').checked=false;g('ampCabOn').onchange();assert(g('ampToFx').href.includes('cab=none'));assert(!a.config.modules.cab.enabled);await g('ampPlay').onclick();assert(a.playing);g('ampDry').onclick();assert(a.bypass);g('ampStop').onclick();assert(!a.playing);assert(g('ampResponse').innerHTML.includes('12000 Hz'));
 console.log('Amplifier UI: voicing, cabinet bypass, filter display, effect transfer and listening passed.');
 u=run('composition-studio.html','composition-studio-stage11.js');g=u.get;assert.equal(g('compBarMap').querySelectorAll('button').length,12);assert.equal(g('compTabGrid').querySelectorAll('input').length,48);
 g('compositionTitle').value='My test study';g('compositionTitle').oninput();g('barChords').value='D7';g('barChords').oninput();const cell=()=>g('compTabGrid').querySelectorAll('input')[0];cell().value='25';cell().oninput();assert(cell().validity);g('compNext').onclick();assert(g('compBarTitle').textContent.startsWith('Bar 1 '));cell().value='12~';cell().oninput();assert(!cell().validity);assert(g('compPreview').textContent.includes('12~'));
 g('compMeter').value='3/4';g('compMeter').onchange();assert.equal(g('compMeter').value,'4/4');g('compCopy').onclick();g('compNext').onclick();g('compPaste').onclick();assert(g('compPreview').textContent.includes('12~'));g('compSave').onclick();const record=u.window.BGAStudioStore.projects.read()[0];assert.equal(record.project.bars[1].lines[0][0],'12~');
 cell().value='5';cell().oninput();assert(g('compPreview').textContent.includes('5'));g('compSave').onclick();assert.equal(u.window.BGAStudioStore.projects.read()[0].project.bars[1].lines[0][0],'5');
 g('compPrint').onclick();assert.equal(u.printed(),1);assert(g('compPrintText').textContent.includes('My test study'));
 u=run('composition-studio.html','composition-studio-stage11.js','?project='+record.id);g=u.get;assert.equal(g('compositionTitle').value,'My test study');g('compNext').onclick();assert.equal(g('compTabGrid').querySelectorAll('input')[0].value,'5');g('compNew').onclick();g('compResolution').value='4';g('compResolution').onchange();assert.equal(g('compTabGrid').querySelectorAll('input').length,96);g('compInstrument').value='twelve';g('compInstrument').onchange();assert(g('compTabGrid').innerHTML.includes('×2'));
 console.log('Composition UI: blank grid, invalid token guard, manual notation, copy/paste, meter protection, save/update/reopen, print, 16 cells/bar and paired-course labels passed.');
 u=run('composition-library.html','composition-library-stage11.js');g=u.get;assert(g('projectList').innerHTML.includes('My test study'));g('projectSearch').value='unknown';g('projectSearch').oninput();assert(g('projectList').innerHTML.includes('No matching'));g('projectSearch').value='';g('projectSearch').oninput();const item=g('projectList').querySelectorAll('button').find(b=>b.dataset.delete);item.onclick();assert.equal(u.window.BGAStudioStore.projects.read().length,1);g('projectList').querySelectorAll('button').find(b=>b.dataset.delete).onclick();assert.equal(u.window.BGAStudioStore.projects.read().length,0);console.log('Library UI: saved record, title search, confirmed single removal passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
