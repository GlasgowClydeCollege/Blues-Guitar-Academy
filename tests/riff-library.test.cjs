const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=require('path').join(__dirname,'../'),html=fs.readFileSync(root+'riff-library.html','utf8');
const store=new Map();
function run(search=''){
 const nodes=new Map();
 class El{
  constructor(id,tag){this.id=id;this.tagName=tag;this._html='';this.children=[];this.value='';this.textContent='';this.checked=false;this.hidden=false;this.disabled=false;this.options=[];this.dataset={};this.events={};}
  set innerHTML(s){this._html=String(s);if(this.tagName==='select'){this.options=[...s.matchAll(/<option(?: value="([^"]*)")?[^>]*>([^<]*)<\/option>/g)].map(x=>({value:x[1]??x[2],text:x[2]}));this.value=this.options[0]?.value??'';}}
  get innerHTML(){return this._html}
  querySelectorAll(sel){if(sel==='[data-favorite]')return [...this._html.matchAll(/data-favorite="([^"]+)"/g)].map(x=>{const b=new El('','button');b.dataset.favorite=x[1];this.events[x[1]]=b;return b});return []}
  addEventListener(){}
 }
 for(const m of html.matchAll(/<([\w-]+)[^>]*\bid=['"]([^'"]+)['"][^>]*>/g)){
  const el=new El(m[2],m[1]);if(m[1]==='select')el.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(m[2],el);
 }
 const doc={querySelector(s){return s.startsWith('#')?nodes.get(s.slice(1))||null:null}};
 const window={},ctx={window,document:doc,URLSearchParams,location:{search},history:{replaceState(){}},console,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},Date,Map,Set,String,Number,Object,Array,JSON};
 for(const f of ['js/data-stage5.js','js/data-stage4-teaching.js','js/progress-stage3.js','js/riff-library-stage72.js'])vm.runInNewContext(fs.readFileSync(root+f,'utf8'),ctx,{filename:f});
 return {window,el:id=>{assert(nodes.has(id),id);return nodes.get(id)},nodes};
}
let R=run();let G=R.el('riffGrid');
assert(R.el('riffCount').textContent.includes('24 of 320'));R.el('riffMore').onclick();assert(R.el('riffCount').textContent.includes('48 of 320'));
R.el('riffArtist').value='elmore-james';R.el('riffArtist').onchange();assert(R.el('riffCount').textContent.includes('8 of 8'));assert.equal((G.innerHTML.match(/Open tablature studio/g)||[]).length,8);
R.el('riffTechnique').value='slide';R.el('riffTechnique').onchange();assert(R.el('riffCount').textContent.includes('6 of 6'));assert(!G.innerHTML.includes('Open-tuning rhythm'));
R.el('riffTuning').value='Open D';R.el('riffTuning').onchange();assert(G.innerHTML.includes('Open D'));assert(R.el('riffCount').textContent.includes('of '));
let fav=Object.keys(G.events).at(-1);if(!fav||!G.innerHTML.includes('data-favorite="'+fav+'"'))fav=G.innerHTML.match(/data-favorite="([^"]+)"/)[1];
G.events[fav].onclick();assert(JSON.parse(store.get('bga:riff-favorites:v5')).includes(fav));R.el('riffFaves').checked=true;R.el('riffFaves').onchange();assert(R.el('riffCount').textContent.includes('1 of 1'));assert(G.innerHTML.includes('★ Saved'));
R.el('riffReset').onclick();assert(R.el('riffCount').textContent.includes('24 of 320'));
R.el('riffScope').value='all';R.el('riffScope').onchange();assert(R.el('riffCount').textContent.includes('24 of 173'));assert(R.el('riffArtist').disabled);
R.el('riffSource').value='generated';R.el('riffSource').onchange();assert(R.el('riffCount').textContent.includes('24 of 36'));assert(G.innerHTML.includes('<audio controls'));
R.el('riffTechnique').value='slide';R.el('riffTechnique').onchange();assert(R.el('riffCount').textContent.includes('22 of 22'));
R.el('riffReset').onclick();R.el('riffScope').value='all';R.el('riffScope').onchange();R.el('riffSource').value='archive-extract';R.el('riffSource').onchange();assert(R.el('riffCount').textContent.includes('24 of 32'));assert(G.innerHTML.includes('Open parent archived lesson'));
R=run('?artist=bb-king');assert(R.el('riffCount').textContent.includes('8 of 8'));R.el('riffTechnique').value='slide';R.el('riffTechnique').onchange();assert(R.el('riffCount').textContent.includes('1 of 1'));assert(R.el('riffGrid').innerHTML.includes('Slide transfer'));
R=run('?scope=all&source=generated');const db=R.window.BGA_DATA,M=db['data/riffs-stage5.json'].studies,first=Object.values(M).find(x=>x.recording);R.window.BGAProgress.practice(first.id);R.el('riffUnpractised').checked=true;R.el('riffUnpractised').onchange();assert(R.el('riffCount').textContent.includes('of 35'));
console.log('Riff library verified: 320 placements; 173 total entries; eight per artist; six slide for Elmore; one optional BB King transfer; tuning/source filters, 36 recording samples, 22 generated slide studies, 32 extracts, favourites, unpractised state, deep links, pagination.');
R.el('riffReset').onclick();R.el('riffFocus').value='slide';R.el('riffFocus').onchange();assert(!R.el('riffCount').textContent.includes('of 320'));console.log('Slide focus filter:',R.el('riffCount').textContent);R.el('riffReset').onclick();assert.equal(R.el('riffFocus').value,'all');console.log('Musical focus filter passed');
