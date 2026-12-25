'use strict';
const assert=require('node:assert/strict');
global.window=global;const T=require('../js/tone-core-stage11.js'),C=require('../js/composition-core-stage11.js');
const base=T.base();assert.equal(base.order.length,8);assert(Object.values(base.modules).every(m=>!m.enabled));assert.equal(T.db(0),1);assert(Math.abs(T.db(-6)-.501187)<1e-6);
for(const [k,p] of Object.entries(T.PRESETS)){const c=T.sanitize(p.config,true);assert.equal(c.order.length,8);assert(c.global.output<=0);assert(Object.values(c.modules).some(x=>x.enabled));}
const swapped=T.swap(base,'eq',-1);assert.equal(swapped.order[0],'eq');assert.equal(base.order[0],'comp');assert.deepEqual(T.swap(base,'comp',-1),base);
assert.throws(()=>T.sanitize({...base,order:Array(8).fill('eq')},true));assert.throws(()=>T.sanitize({...base,global:{...base.global,output:10}},true));assert.throws(()=>T.sanitize({...base,modules:{...base.modules,delay:{enabled:true,params:{time:500,feedback:99,mix:20}}}},true));assert.equal(T.sanitize({...base,global:{...base.global,output:10}}).global.output,0);
for(const v of [0,1,25,100]){const c=T.curve(v);assert.equal(c.length,2048);assert.equal(c[0],-1);assert.equal(c.at(-1),1);assert(c.every((x,i)=>Math.abs(x)<=1&&(!i||x>=c[i-1])));}
for(const k of Object.keys(T.CAB)){const a=T.cabCuts({model:k,low:0,high:0});assert(a.hp<a.lp);assert(T.responseDb(10,a.hp,a.lp)<T.responseDb(1000,a.hp,a.lp));}
assert.equal(T.tailSeconds(base,false),0);const d=T.preset(['delay','room'],{delay:{feedback:60,time:650,mix:45},room:{size:100,mix:40}});assert(T.tailSeconds(d,false)>0&&T.tailSeconds(d,false)<=5.5);assert.equal(T.tailSeconds(d,true),0);
let p=C.blank();assert.equal(p.bars.length,12);assert(p.bars.every(b=>!C.hasContent(b)));assert(C.clean(p));assert.equal(C.slots('12/8',4),48);
for(const t of Object.keys(C.TUNINGS))for(const meter of Object.keys(C.METERS))for(const res of C.RES){let x=C.resizeGrid({...p,tuning:t},meter,res);assert(C.clean(x));assert.equal(x.bars[0].lines[5].length,C.slots(meter,res));}
for(const token of ['', '0','24','x','=','5/7','7\\5','5h7','12~'])assert(C.validToken(token),token);
for(const token of ['25','4/99','abc','<script>','1/2/3','-3','5.2'])assert(!C.validToken(token),token);
p.bars[0].lines[0][0]='12~';p.bars[0].chords='G7';p.bars[0].section='User section';p.notes='Own isolated notation test';
assert(C.clean(p));assert(C.hasNotes(p));assert.throws(()=>C.resizeGrid(p,'3/4',2));assert.equal(C.resizeBars(p,13).bars.length,13);assert.equal(C.resizeBars(p,1).bars.length,1);p.bars[11].comment='preserve';assert.throws(()=>C.resizeBars(p,11));const out=C.exportText(p);assert(out.includes('12~'));assert(out.includes('G7'));assert(out.includes('User section'));assert(out.includes('Open G'));assert(out.includes('unfilled'));
assert.equal(C.clean({...p,bpm:400}),null);assert.equal(C.clean({...p,tuning:'fake'}),null);
const mem=new Map([['bga:setup-log:v10','retained'],['bga:mastery-history:v9','retained']]);global.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};require('../js/studio-store-stage11.js');const S=BGAStudioStore;
const a=S.projects.save({project:p});assert.equal(S.projects.read().length,1);const save=S.projects.save({project:{...p,title:'Edited title'}},a.id);assert.equal(save.id,a.id);assert.equal(S.projects.read()[0].project.title,'Edited title');
const b=S.projects.save({project:p});assert.notEqual(a.id,b.id);const backup=S.projects.backup();assert.equal(S.projects.merge(backup).added,0);assert.throws(()=>S.projects.merge({...backup,records:[{...a,project:{...p,bpm:900}}]}));assert.equal(S.projects.read().length,2);S.projects.remove(a.id);assert.equal(S.projects.merge(backup).added,1);
const tone=S.tones.save({name:'My tone',config:d});assert.equal(S.tones.read().length,1);assert.equal(S.tones.merge(S.tones.backup()).added,0);assert.throws(()=>S.tones.save({name:'Bad',config:{}}));S.projects.clear();assert.equal(S.tones.read().length,1);assert.equal(mem.get('bga:setup-log:v10'),'retained');assert.equal(mem.get('bga:mastery-history:v9'),'retained');
console.log('Stage 11 core: 8 modules, 7 presets, bounds/order/curves/cut model, 90 tuning/meter/resolution grids, tab validation, lossless manual export, independent saved collections and backup rejection/deduplication passed.');
