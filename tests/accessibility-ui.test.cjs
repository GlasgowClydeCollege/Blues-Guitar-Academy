'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),storage=new Map();
function run(page,search=''){
 const source=read(page),nodes=new Map(),rootEl={dataset:{}},focus={id:''},terms=[],current=[];
 const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
 class El{
  constructor(id,tag,attrs=''){this.id=id;this.tagName=tag;this.attrs={};this.dataset={};this.handlers={};this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.value=attrs.match(/\bvalue="([^"]*)"/)?.[1]||'';this.textContent='';this._html='';this.options=[]}
  set innerHTML(v){this._html=v;if(this.tagName==='select'){this.options=[...v.matchAll(/<option value="([^"]*)">([^<]*)/g)].map(x=>({value:decode(x[1]),textContent:decode(x[2])}));this.value=this.options[0]?.value||''}if(this.id==='bgaPlanTasks')for(const m of v.matchAll(/<input\b([^>]*id="([^"]+)"[^>]*)>/g))nodes.set(m[2],new El(m[2],'input',m[1]));if(this.id==='bgaReaderList'){current.length=0;for(const m of v.matchAll(/<li><strong>/g))current.push(new El('event','li'))}}
  get innerHTML(){return this._html}get selectedOptions(){return this.options.filter(x=>x.value===this.value)}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}focus(){focus.id=this.id}
  addEventListener(k,fn){this.handlers[k]=fn}
  fire(k,props={}){return this.handlers[k]?.({target:this,preventDefault(){},...props})}
 }
 for(const m of source.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=source.slice(m.index+m[0].length,source.indexOf('</select>',m.index));nodes.set(n.id,n)}
 for(const m of source.matchAll(/<article data-bga-term="([^"]+)"[^>]*>(.*?)<\/article>/g)){let n=new El('term','article');n.dataset.bgaTerm=decode(m[1]);n.textContent=decode(m[2].replace(/<[^>]+>/g,''));terms.push(n)}
 const get=id=>nodes.get(id)||null,skip=new El('skip','a'),doc={documentElement:rootEl,getElementById:get,querySelector:x=>x==='.bga-skip'?skip:null,querySelectorAll:x=>x==='[data-bga-term]'?terms:x==='#bgaReaderList > li'?current:[]};
 let printed=0,online=true;
 const manifest=JSON.parse(read('js/offline-manifest-stage12.js').replace(/^window.BGAOffline12=/,'').replace(/;\s*$/,''));
 const scope='https://example.com/academy/',cacheName='bga-stage7-'+scope+'-'+manifest.version;
 const cache={match:async u=>online||!String(u).endsWith('index.html')?{}:undefined};
 const caches={keys:async()=>[cacheName],open:async()=>cache};
 const window={document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},print:()=>printed++,caches};
 const sandbox={window,document:doc,location:{search},URLSearchParams,URL,console,navigator:{serviceWorker:{getRegistration:async()=>({active:{},scope})}},caches};
 for(const file of ['js/accessibility-core-stage12.js','js/harmony-data-stage8.js','js/data-stage5.js','js/offline-manifest-stage12.js','js/student-tools-stage12.js','js/accessibility-stage12.js'])vm.runInNewContext(read(file),sandbox,{filename:file});
 return {get,rootEl,focus,skip,terms,current,printed:()=>printed,missing:()=>{online=false}};
}
(async()=>{
 let u=run('accessibility.html'),g=u.get;
 assert.equal(u.rootEl.dataset.bgaSize,'100');g('bgaAccessibilityToggle').fire('click');assert(!g('bgaAccessibilityPanel').hidden);assert.equal(u.focus.id,'bgaTextSize');
 g('bgaTextSize').value='200';g('bgaTextSize').fire('change');g('bgaContrast').value='dark';g('bgaContrast').fire('change');g('bgaMotion').value='reduce';g('bgaMotion').fire('change');g('bgaSpacing').checked=true;g('bgaSpacing').fire('change');g('bgaNavToggle').fire('click');assert.equal(u.rootEl.dataset.bgaCompact,'true');
 g('bgaAccessibilityPanel').fire('keydown',{key:'Escape'});assert(g('bgaAccessibilityPanel').hidden);assert.equal(u.focus.id,'bgaAccessibilityToggle');u.skip.fire('click');assert.equal(u.focus.id,'academy-main');
 u=run('student-support.html');g=u.get;assert.equal(u.rootEl.dataset.bgaSize,'200');assert.equal(u.rootEl.dataset.bgaTheme,'dark');
 g('bgaPlanTuning').value='Open D';g('bgaPlanMinutes').value='20';g('bgaPlanBuild').fire('click');assert(g('bgaPlanTasks').innerHTML.includes('8 min'));g('bgaTask0').checked=true;g('bgaTask0').fire('change');g('bgaPlanNotes').value='Practice lightly';g('bgaPlanNotes').fire('input');
 u=run('student-support.html');g=u.get;assert(g('bgaTask0').checked);assert.equal(g('bgaPlanNotes').value,'Practice lightly');g('bgaPlanReset').fire('click');assert(!g('bgaTask0').checked);assert.equal(g('bgaPlanNotes').value,'Practice lightly');
 await g('bgaPlanImport').fire('change',{target:{files:[{size:100,text:async()=>JSON.stringify({version:1,plan:{settings:{tuning:'Open G',minutes:5},done:[1],notes:'Restored'}})}],value:'file'}});assert(g('bgaTask1').checked);assert.equal(g('bgaPlanNotes').value,'Restored');
 g('bgaResetSettings').fire('click');assert.equal(u.rootEl.dataset.bgaSize,'100');assert.equal(g('bgaPlanNotes').value,'Restored');
 u=run('accessible-tab.html','?lesson=open-g-slide-study-01');g=u.get;assert.equal(g('bgaReaderSelect').value,'open-g-slide-study-01');assert(g('bgaReaderCount').textContent.includes('207'));assert(g('bgaReaderCurrent').textContent.includes('Event 1 of 48'));g('bgaReaderNext').fire('click');assert(g('bgaReaderCurrent').textContent.includes('Event 2 of 48'));assert.equal(u.current[1].attrs['aria-current'],'step');g('bgaReaderJump').value='48';g('bgaReaderJump').fire('change');assert(g('bgaReaderNext').disabled);g('bgaReaderSearch').value='zzzznoresults';g('bgaReaderSearch').fire('input');assert(g('bgaReaderContent').hidden);
 u=run('accessible-tab.html','?lesson=foundation-1');g=u.get;assert.equal(g('bgaReaderSelect').value,'foundation-1');assert(g('bgaReaderPlayer').hidden);
 u=run('printable-exercises.html');g=u.get;assert(g('bgaWorksheetKeyBox').hidden);g('bgaWorksheetAnswers').checked=true;g('bgaWorksheetAnswers').fire('change');assert(!g('bgaWorksheetKeyBox').hidden);g('bgaWorksheetTuning').value='open-d-minor';g('bgaWorksheetSkill').value='octaves';g('bgaWorksheetSkill').fire('change');assert(g('bgaWorksheetTitle').textContent.includes('Open D minor'));assert(g('bgaWorksheetKey').innerHTML.includes('Fret 12'));g('bgaWorksheetPrint').fire('click');assert.equal(u.printed(),1);
 u=run('glossary.html');g=u.get;assert.equal(u.terms.length,76);g('bgaGlossarySearch').value='tricone';g('bgaGlossarySearch').fire('input');assert.equal(u.terms.filter(x=>!x.hidden).length,1);
 u=run('offline-learning.html');g=u.get;await g('bgaOfflineCheck').fire('click');assert(g('bgaOfflineStatus').textContent.includes('307 of 307'));u.missing();await g('bgaOfflineCheck').fire('click');assert(g('bgaOfflineStatus').textContent.includes('Some resources are missing'));
 console.log('Stage 12 UI: settings, keyboard focus, persistence, plan save/reset/restore, reader deep-links/filter/steps, worksheets/answers/print, glossary and mock cache availability passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
