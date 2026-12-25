'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),root=require('node:path').join(__dirname,'../');
const storage=new Map(),read=f=>fs.readFileSync(root+f,'utf8');
function run(page,script,search=''){
 const nodes=new Map(),html=read(page);let printed=0;
 const decode=x=>x.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
 class El{
  constructor(id,tag='div',attrs=''){this.id=id;this.tagName=tag;this.dataset={};this.attributes={};this.children=[];this.options=[];this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.required=/\brequired\b/.test(attrs);this.type=attrs.match(/\btype="([^"]*)"/)?.[1]||'';this.min=attrs.match(/\bmin="([^"]*)"/)?.[1]||'';this.max=attrs.match(/\bmax="([^"]*)"/)?.[1]||'';this.value=decode(attrs.match(/\bvalue="([^"]*)"/)?.[1]||'');this.textContent='';this._html='';this.className=attrs.match(/\bclass="([^"]*)"/)?.[1]||'';this.classList={add:n=>{this.className+=' '+n},contains:n=>this.className.split(' ').includes(n)};for(const a of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))this.dataset[a[1]]=decode(a[2]);}
  set innerHTML(str){this._html=str;this.children=[];if(this.tagName==='select'){this.options=[...str.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(m=>({value:decode(m[1].match(/value="([^"]*)"/)?.[1]??m[2]),selected:/\bselected\b/.test(m[1])}));this.value=(this.options.find(x=>x.selected)||this.options[0])?.value??'';}
   for(const m of str.matchAll(/<(input|button|td|details)\b([^>]*)>/g)){const id=m[2].match(/\bid="([^"]+)"/)?.[1],child=new El(id||'child',m[1],m[2]);if(id)nodes.set(id,child);this.children.push(child);}
  }
  get innerHTML(){return this._html}
  querySelectorAll(sel){return this.children.filter(c=>c.tagName===sel)}
  reportValidity(){return [...nodes.values()].every(e=>e.disabled||(!e.required||e.value!=='')&&(e.type!=='number'||e.value===''||Number.isFinite(+e.value)&&(!e.min||+e.value>=+e.min)&&(!e.max||+e.value<=+e.max)))}
 }
 for(const m of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(n.id,n)}
 const get=id=>{assert(nodes.has(id),'Missing id '+id);return nodes.get(id)};
 const window={print:()=>printed++},document={getElementById:get};
 const sandbox={window,document,location:{search},URLSearchParams,Date,console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
 for(const f of ['js/setup-core-stage10.js','js/setup-store-stage10.js','js/'+script])vm.runInNewContext(read(f),sandbox,{filename:f});
 return {get,window,printed:()=>printed};
}
const ev={preventDefault(){}};
(async()=>{
 let u=run('setup-lab.html','setup-lab-stage10.js'),g=u.get;
 assert.equal(g('setupFamily').value,'biscuit');assert.equal(g('setupTuning').value,'open-g');assert.equal(g('pitchRows').querySelectorAll('input').length,12);assert(g('familyTip').textContent.includes('biscuit'));
 g('setupD').onclick();assert.equal(g('setupTuning').value,'open-d');
 g('setupInstrument').value='My resonator';g('setupInstrument').oninput();g('setupStrings').value='Approved set';g('setupScale').value='635';g('m-low').value='2.54';g('lo-low').value='2';g('hi-low').value='3';g('setupReference').value='My model guide';g('m-low').oninput();assert.equal(g('cmp-low').textContent,'Within entered range');
 g('m-high').value='1.5';g('m-high').oninput();assert.equal(g('cmp-high').textContent,'Recorded — no reference range');
 g('setupUnit').value='in';g('setupUnit').onchange();assert.equal(+g('m-low').value,.1);assert.equal(+g('setupScale').value,25);
 g('setupUnit').value='mm';g('setupUnit').onchange();assert(Math.abs(+g('m-low').value-2.54)<1e-8);
 g('h-6').value='-3';g('f-6').value='9';g('f-6').oninput();assert.equal(g('delta-6').textContent,'+12¢');assert(g('pitch-6').textContent.includes('sharp'));
 g('setupForm').onsubmit(ev);assert(g('setupStatus').textContent.includes('saved'));let r=u.window.BGASetupStore.read()[0];assert.equal(r.measures.low,2.54);assert.equal(r.measures.high,1.5);
 g('baseline').value=r.id;g('baseline').onchange();g('m-low').value='2.8';g('m-low').oninput();assert(g('baselineResults').innerHTML.includes('+0.26 mm'));g('setupForm').onsubmit(ev);assert.equal(u.window.BGASetupStore.read().length,2);
 g('setupFamily').value='twelve';g('setupFamily').onchange();assert.equal(g('pitchRows').querySelectorAll('input').length,24);assert(g('pitchRows').innerHTML.includes('Course 6 B'));g('setupFamily').value='square';g('setupFamily').onchange();assert.equal(g('setupGoal').value,'lap');assert(g('m-relief').disabled);assert(g('h-6').disabled);assert(g('pitchSummary').textContent.includes('disabled'));
 g('printSetup').onclick();assert.equal(u.printed(),1);console.log('Worksheet UI: default Open G, Open D shortcut, ranges, unit round trip, intonation, save, baseline, 12-string and square-neck modes, print passed.');
 u=run('guitar-health.html','guitar-health-stage10.js','?family=tricone&symptom=rattle');g=u.get;
 assert.equal(g('diagFamily').value,'tricone');assert(g('diagOutput').innerHTML.includes('resonator specialist'));g('diagDanger').checked=true;g('diagDanger').onchange();assert(g('diagOutput').innerHTML.includes('Stop playing'));assert(g('diagMeasure').hidden);g('diagDanger').checked=false;g('diagDanger').onchange();assert(!g('diagMeasure').hidden);
 const Q=u.window.BGASetup.QUIZ;for(const x of Q){g('diagAnswers').querySelectorAll('button').find(b=>b.dataset.answer===x[2]).onclick();assert(g('diagFeedback').textContent.startsWith('Correct'));g('diagNext').onclick();}assert(g('quizCounter').textContent.includes('8 / 8'));g('diagRestart').onclick();assert(g('quizCounter').textContent.includes('Question 1'));console.log('Diagnostics UI: resonator rattle, urgent stop override, eight-question check and restart passed.');
 u=run('service-log.html','service-log-stage10.js','?family=twelve&event=strings');g=u.get;
 assert.equal(g('careFamily').value,'twelve');assert.equal(g('careEvent').value,'strings');assert.equal(g('careChecks').querySelectorAll('input').length,5);
 g('careInstrument').value='My 12-string';g('careRH').value='49';g('careTemp').value='21';g('careStrings').value='Approved twelve string set';g('careChecks').querySelectorAll('input')[0].checked=true;g('careForm').onsubmit(ev);assert(g('careStatus').textContent.includes('saved'));assert.equal(u.window.BGASetupStore.read().length,3);assert(g('logEntries').innerHTML.includes('My 12-string'));
 g('logInstrument').value='i:My resonator';g('logInstrument').onchange();assert(!g('logEntries').innerHTML.includes('My 12-string'));assert(g('logEntries').innerHTML.includes('2.54'));
 g('logInstrument').value='all';g('logInstrument').onchange();g('logType').value='strings';g('logType').onchange();assert(g('logEntries').innerHTML.includes('My 12-string'));assert(!g('logEntries').innerHTML.includes('My resonator'));
 const entry=g('logEntries').querySelectorAll('button')[0];entry.onclick();assert.equal(u.window.BGASetupStore.read().length,3);g('logEntries').querySelectorAll('button')[0].onclick();assert.equal(u.window.BGASetupStore.read().length,2);
 g('logClear').onclick();assert.equal(u.window.BGASetupStore.read().length,2);g('logClear').onclick();assert.equal(u.window.BGASetupStore.read().length,0);
 console.log('Service log UI: shared snapshots, checklist, humidity, per-instrument and event filters, record removal confirmation and two-step clear passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
