'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),D=require('../data/buying-guide-stage17.json'),code=fs.readFileSync(path.join(root,'js/buying-stage17.js'),'utf8');
assert.equal(D.guitars.length,47);assert.equal(D.gear.length,25);assert.equal(new Set(D.guitars.map(x=>x.id)).size,47);
const core=D.guitars.filter(x=>x.collection==='shortlist');assert.equal(core.length,35);
for(const f of Object.keys(D.families).slice(0,7))assert.equal(core.filter(x=>x.family===f).length,5);
assert.equal(D.guitars.filter(x=>x.collection==='brett').length,12);
for(const c of new Set(D.gear.map(x=>x.category)))assert.equal(D.gear.filter(x=>x.category===c).length,5);
for(const x of D.guitars){assert.ok(x.price>0);assert.ok(x.url.startsWith('https://'));assert.ok(x.spec&&x.plus&&x.minus&&x.slide&&x.tunings);for(const id of x.related)assert.ok(D.artistNames[id]);}
assert.equal(core.filter(x=>x.family==='tricone'&&x.band==='budget').length,0);
const getFile=n=>fs.readFileSync(path.join(root,n),'utf8');
function run(page,search='',storage=new Map()){
 const html=getFile(page),nodes=new Map(),checks=[],panels=[],compareButtons=[];
 const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 class E{
  constructor(id,tag,attrs=''){this.id=id;this.tagName=tag;this.handlers={};this.attrs={};this.dataset={};this.checked=false;this.value=dec(attrs.match(/\bvalue="([^"]*)"/)?.[1]||'');this.textContent='';this.href='';}
  set innerHTML(s){this._html=s;if(this.tagName==='select'){const m=s.match(/<option(?:\s+value="([^"]*)")?[^>]*>([^<]*)/);if(m)this.value=dec(m[1]??m[2])}if(this.id==='buyGrid'){compareButtons.length=0;for(const m of s.matchAll(/data-compare="([^"]+)"/g)){let b=new E('','button');b.dataset.compare=m[1];compareButtons.push(b)}}}
  get innerHTML(){return this._html||''}get valueAsNumber(){return Number(this.value)}
  setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}fire(k,e={}){return this.handlers[k]?.({target:this,...e})}closest(s){return s==='[data-compare]'&&this.dataset.compare?this:null}
  querySelector(s){return s==='[data-check-progress]'?this.progress:s==='[data-check-reset]'?this.reset:null}
  querySelectorAll(s){return s==='input[type=checkbox]'?this.checks:[]}
 }
 for(const m of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new E(m[3],m[1],m[2]);if(m[1]==='select')n.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(n.id,n)}
 for(const part of html.matchAll(/<section[^>]+data-checklist="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)){let p=new E('','section');p.dataset.checklist=part[1];p.checks=[...part[2].matchAll(/<input type="checkbox" value="([^"]+)"/g)].map(x=>{const n=new E('','input');n.value=x[1];return n});p.progress=new E('','p');p.reset=new E('','button');panels.push(p)}
 let collection=null,cm=html.match(/data-buy-collection="([^"]+)"/);if(cm){collection=new E('','section');collection.dataset.buyCollection=cm[1]}
 const document={getElementById:id=>nodes.get(id)||null,querySelector:s=>s==='[data-buy-collection]'?collection:null,querySelectorAll:s=>s==='[data-checklist]'?panels:s==='[data-compare]'?compareButtons:[]};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 vm.runInNewContext(code,{window:{BGA_BUY17:D},document,location:{search},localStorage,URLSearchParams,Intl,console});
 return {g:id=>nodes.get(id),buttons:compareButtons,panels,storage};
}
let u=run('guitar-buying-guide.html','?family=0'),g=u.g;assert.equal(g('buyStatus').textContent,'5 of 35 models');assert.ok(g('buyGrid').innerHTML.includes('Honey Dipper'));g('buyBand').value='budget';g('buyBand').fire('change');assert.equal(g('buyStatus').textContent,'1 of 35 models');g('buyReset').fire('click');assert.equal(g('buyStatus').textContent,'35 of 35 models');
g('buySearch').value='tricone';g('buySearch').fire('input');assert.equal(g('buyStatus').textContent,'5 of 35 models');g('buyReset').fire('click');g('buyGrid').fire('click',{target:u.buttons[0]});g('buyGrid').fire('click',{target:u.buttons[1]});assert.ok(g('compareSelection').textContent.includes('2/2'));assert.ok(g('compareLink').href.includes('bmr300'));
const storage=u.storage;u=run('guitar-model-comparison.html','?a=honey&b=bobtail',storage);g=u.g;assert.ok(g('modelComparison').innerHTML.includes('£50'));assert.equal(g('modelA').value,'honey');g('swapModels').fire('click');assert.equal(g('modelA').value,'bobtail');
u=run('paul-brett-collection.html','?family=twelve');g=u.g;assert.equal(g('buyStatus').textContent,'4 of 12 models');assert.ok(g('buyGrid').innerHTML.includes('V5000SB-12'));
u=run('gear-buying-guide.html','?category=Slides');g=u.g;assert.equal(g('gearStatus').textContent,'5 of 25 products');g('gearSearch').value='brass';g('gearSearch').fire('input');assert.equal(g('gearStatus').textContent,'1 of 25 products');
u=run('used-guitar-guide.html');g=u.g;assert.ok(g('usedTotal').textContent.includes('470'));g('usedPrice').value='500';g('usedPrice').fire('input');assert.ok(g('usedTotal').textContent.includes('620'));g('usedRepairs').value='-1';g('usedRepairs').fire('input');assert.ok(g('usedTotal').textContent.includes('non-negative'));
let p=u.panels[0];p.checks[0].checked=true;p.checks[0].fire('change');assert.ok(p.progress.textContent.startsWith('1 of'));u=run('used-guitar-guide.html','',u.storage);p=u.panels[0];assert.equal(p.checks[0].checked,true);p.reset.fire('click');assert.equal(p.checks[0].checked,false);
u=run('twelve-string-workshop.html');g=u.g;assert.ok(g('courseTable').innerHTML.includes('E2'));g('courseTuning').value='d';g('courseTuning').fire('change');assert.ok(g('courseTable').innerHTML.includes('F♯4'));
u=run('baritone-workshop.html');g=u.g;g('baritoneTuning').value='gshape';g('baritoneTuning').fire('change');assert.ok(g('baritoneNote').textContent.includes('tonic D'));assert.ok(g('baritoneNotes').innerHTML.includes('F♯3'));
console.log('Stage 17: 35 core + 12 Brett + 25 gear, filters, legacy query, compare/swap, cost checks, saved checklist, course and baritone references PASS.');
