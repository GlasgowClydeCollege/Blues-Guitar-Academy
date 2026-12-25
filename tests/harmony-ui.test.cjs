const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');const root=path.join(__dirname,'../'),store=new Map();
function run(file,script,search=''){
 const html=fs.readFileSync(root+file,'utf8'),nodes=new Map(),played=[];let loc='';
 class El{
  constructor(id,tag='div'){this.id=id;this.tagName=tag;this.value='';this._html='';this.textContent='';this.hidden=false;this.disabled=false;this.checked=false;this.style={};this.dataset={};this.children=[];this.options=[];this.classes=new Set();this.classList={add:c=>this.classes.add(c),remove:c=>this.classes.delete(c)};}
  set innerHTML(str){this._html=str;this.children=[];if(this.tagName==='select'){this.options=[...str.matchAll(/<option(?: value="([^"]*)")?[^>]*>([^<]*)<\/option>/g)].map(m=>({value:m[1]??m[2]}));this.value=this.options[0]?.value??'';}
   for(const m of str.matchAll(/<(button|input)\b([^>]*)>/g)){const c=new El('child',m[1]);for(const a of m[2].matchAll(/data-([\w-]+)="([^"]*)"/g)){c.dataset[a[1]]=a[2];}c.checked=/\bchecked\b/.test(m[2]);c.pressed=m[2].includes('aria-pressed="true"');c.disabled=/\bdisabled\b/.test(m[2]);this.children.push(c);}
  }
  get innerHTML(){return this._html;}
  querySelectorAll(s){return this.children.filter(c=>s===c.tagName);}
  querySelector(s){return s==='[aria-pressed="true"]'?this.children.find(c=>c.pressed):null}
  focus(){} scrollIntoView(){}
 }
 for(const m of html.matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"[^>]*>/g)){
  const n=new El(m[2],m[1]);if(m[1]==='select')n.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(n.id,n);
 }
 function get(id){assert(nodes.has(id),'Missing id '+id);return nodes.get(id);}
 const document={getElementById:get,addEventListener(){},hidden:false};class Sampler{stopAll(){}async prepare(){return ['sample']}get time(){return 0}sourceName(){return 'existing sample'}playNote(b,n,t,d,l){played.push(n.pitches[0])}}
 const window={BGAGuitar:{Sampler,VOICES:[{id:'biscuit',name:'Biscuit'},{id:'tricone',name:'Tricone'}]}},sandbox={window,BGAGuitar:window.BGAGuitar,document,location:{search},URLSearchParams,history:{replaceState(a,b,c){loc=c}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console,Math,Number,Array,Set,Map,JSON,Error,String};
 for(const f of ['js/harmony-core-stage8.js','js/harmony-data-stage8.js','js/'+script])vm.runInNewContext(fs.readFileSync(root+f,'utf8'),sandbox,{filename:f});
 return {get,window,played,href:()=>loc};
}
(async()=>{
 let t=run('circle-of-fifths.html','circle-stage8.js');let g=t.get;assert.equal(g('circleTonic').textContent,'G');assert.equal(g('circleButtons').children.length,24);assert(g('circleBlues').innerHTML.includes('D7'));
 g('circleD').onclick();assert.equal(g('circleTonic').textContent,'D');assert(g('circleHarmony').href.includes('fifths=2'));assert(g('circleHarmony').href.includes('tuning=open-d'));
 g('circleRelated').children[0].onclick();assert.equal(g('circleTonic').textContent,'Bm');assert.equal(g('circleMode').value,'minor');g('circleMode').value='major';g('circleMode').onchange();assert.equal(g('circleTonic').textContent,'B');
 g('circleKey').value='-6';g('circleKey').onchange();assert.equal(g('circleTonic').textContent,'G♭');assert(g('signatureNotes').innerHTML.includes('C♭'));
 assert.equal(g('circleButtons').children.length,24);console.log('Circle click, relative/parallel, key spelling and contextual links passed.');
 t=run('harmony-lab.html','harmony-lab-stage8.js','?fifths=2&mode=major&tuning=open-d');g=t.get;
 assert(g('labChords').innerHTML.includes('A7'));assert.equal(g('harmonyFretboard').children.length,150);assert.equal(g('bluesChart').children.length,12);assert(g('labJam').href.includes('key=2'));assert(g('labRiffs').href.includes('Open+D'));
 g('labQuality').value='3';g('labQuality').onchange();assert(g('voicingGrid').innerHTML.includes('Open strings'));assert(g('slidePositions').innerHTML.includes('Fret 5'));await g('hearChord').onclick();assert(t.played.length>=3&&t.played.length<=6);assert(t.played.every(n=>[2,6,9].includes(n%12)));
 g('labSystem').value='harmonic';g('labSystem').onchange();g('labQuality').value='7';g('labQuality').onchange();assert(g('labChords').innerHTML.includes('C♯dim7'));
 g('labChords').children[1].onclick();assert(g('exploreTitle').textContent.includes('Em7♭5'));assert(g('moreChords').hidden);assert(g('voicingGrid').children.length>=3);
 g('labTuning').value='open-g';g('labTuning').onchange();assert(g('labStrings').textContent.includes('D – G'));g('capoTarget').value='9';g('capoTarget').onchange();assert(g('capoOutput').innerHTML.includes('Capo at fret 2'));
 g('transposeInput').value='G7 C7 D7 G/B';g('transposeFrom').value='7';g('transposeTo').value='2';g('transposeSpelling').value='sharp';g('transposeBtn').onclick();assert.equal(g('transposeOutput').textContent,'D7 G7 A7 D/F♯');
 g('bluesForm').value='quick';g('bluesForm').onchange();assert.equal(g('bluesChart').children[1].dataset.bar,'1');console.log('Harmony UI: tuning/qualities, isolated existing-sample chord audition, 24-fret board, capo, transposition, 12-bar reference and deep links passed.');
 t=run('harmony-practice.html','harmony-practice-stage8.js');g=t.get;assert(g('quizAnswers').children.length>=3);g('quizAnswers').children[0].onclick();assert(!g('quizNext').disabled);g('quizNext').onclick();assert(g('quizProgress').textContent.includes('Question 2'));
 while(!g('quizProgress').textContent.includes('complete')){g('quizAnswers').children[0].onclick();g('quizNext').onclick();}
 assert(store.has('bga:harmony-quiz-best:v8'));g('practiceTasks').children[0].checked=true;g('practiceTasks').children[0].onchange();assert(g('practiceSaved').textContent.includes('1 of 8'));
 g('quizTopic').value='tuning';g('quizTopic').onchange();assert(g('quizProgress').textContent.includes('Question 1'));console.log('Quiz answers, scoring, completion, retake and persisted tasks passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
