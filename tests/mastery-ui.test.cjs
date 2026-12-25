'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),root=require('node:path').join(__dirname,'../');
const storage=new Map(),read=f=>fs.readFileSync(root+f,'utf8');
function run(page,script,search=''){
 const html=read(page),nodes=new Map(),played=[],clicks=[],events={},frames=new Map();let frame=0,clock=0,now=100;
 class El{
  constructor(id,tag='div',attrs=''){this.id=id;this.tagName=tag;this.dataset={};this.style={};this.attributes={};this.children=[];this.options=[];this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.value=attrs.match(/\bvalue="([^"]*)"/)?.[1]||'';this.textContent='';this._html='';this.className=attrs.match(/\bclass="([^"]*)"/)?.[1]||'';this.classList={add:(...names)=>{this.className=[...new Set([...this.className.split(' '),...names])].join(' ')},remove:(...names)=>{this.className=this.className.split(' ').filter(n=>!names.includes(n)).join(' ')},toggle:(name,on)=>on?this.classList.add(name):this.classList.remove(name),contains:name=>this.className.split(' ').includes(name)};for(const a of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))this.dataset[a[1]]=a[2];}
  set innerHTML(str){this._html=str;this.children=[];if(this.tagName==='select'){this.options=[...str.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(m=>({value:m[1].match(/value="([^"]*)"/)?.[1]??m[2],selected:/\bselected\b/.test(m[1])}));this.value=(this.options.find(x=>x.selected)||this.options[0])?.value??'';}
   const rx=this.id==='rhythmBeats'?/<(div)\b([^>]*)>([^<]*)/g:/<(button)\b([^>]*)>([^<]*)/g;for(const m of str.matchAll(rx)){const c=new El('child',m[1],m[2]);c.textContent=m[3];this.children.push(c);}
  }
  get innerHTML(){return this._html}
  querySelectorAll(sel){return this.children.filter(c=>c.tagName===sel)}
  setAttribute(k,v){this.attributes[k]=v}focus(){}
 }
 for(const m of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=html.slice(m.index+m[0].length,html.indexOf('</select>',m.index));nodes.set(n.id,n)}
 const get=id=>{assert(nodes.has(id),'Missing id '+id);return nodes.get(id)};
 const doc={hidden:false,getElementById:get,addEventListener:(k,fn)=>events[k]=fn};
 class Audio{get time(){return now}cancel(){}setVolume(){}async readyClicks(){return {}}scheduleClick(t,accent,sub){clicks.push({t,accent,sub})}async rhythm(bpm,beats,feel){played.push({feel,bpm,beats});return {duration:3}}async play(pitches,voice,options){played.push({pitches:[...pitches],voice,options});return {duration:1}}}
 const window={BGAGuitar:{VOICES:[{id:'biscuit',name:'Biscuit'},{id:'tricone',name:'Tricone'}]},BGAMasteryAudio:Audio};const sandbox={window,document:doc,location:{search},URLSearchParams,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>++clock},Date,console,requestAnimationFrame:fn=>{frames.set(++frame,fn);return frame},cancelAnimationFrame:id=>frames.delete(id)};
 for(const f of ['js/harmony-core-stage8.js','js/harmony-data-stage8.js','js/mastery-core-stage9.js','js/mastery-storage-stage9.js','js/'+script])vm.runInNewContext(read(f),sandbox,{filename:f});
 return {get,window,played,clicks,advance:t=>{now=t;for(const [id,fn] of [...frames]){frames.delete(id);fn()}},events}
}
(async()=>{
 let u=run('fretboard-mastery.html','fretboard-mastery-stage9.js'),g=u.get;assert.equal(g('fretMap').children.length,78);g('fretRange').value='0,24';g('fretRange').onchange();assert.equal(g('fretMap').children.length,150);
 g('fretD').onclick();assert(g('fretTuningSummary').innerHTML.includes('Open D'));assert(g('fretTuningSummary').innerHTML.includes('D2'));g('fretOverlay').value='arpeggio';g('fretOverlay').onchange();
 g('fretMap').children.find(b=>b.dataset.pos==='6:0').onclick();assert(g('fretDetail').textContent.includes('D2'));await g('fretHear').onclick();assert.deepEqual(u.played.at(-1).pitches,[38]);assert(g('fretMap').children.some(b=>b.classList.contains('octave-map')));
 g('quizMode').onclick();g('fretExercise').value='all12';g('fretExercise').onchange();const seen=new Set(),M=u.window.BGAMastery,t=u.window.BGA_HARMONY_DATA.tunings.find(t=>t.id==='open-d'),pos=M.positions(t);
 for(let i=0;i<12;i++){const name=g('fretQuestion').textContent.match(/^Find (\S+) anywhere/)[1];seen.add(name);const p=pos.find(p=>M.NAMES[p.pc]===name);g('fretMap').children.find(b=>b.dataset.pos===p.id).onclick();assert(g('fretFeedback').textContent.startsWith('Correct'));if(i<11)g('fretNext').onclick();}
 assert.equal(seen.size,12);assert(g('fretRound').textContent.includes('12 / 12'));g('fretExercise').value='name';g('fretExercise').onchange();const anchor=g('fretMap').children.find(b=>b.classList.contains('anchor')),p=pos.find(p=>p.id===anchor.dataset.pos);g('fretAnswers').children.find(b=>+b.dataset.answer===p.pc).onclick();assert(g('fretFeedback').textContent.startsWith('Correct'));
 g('fretExercise').value='octave';g('fretExercise').onchange();g('fretHint').onclick();assert(g('fretFeedback').textContent.startsWith('Assisted'));assert(g('fretMap').children.some(b=>b.classList.contains('right')));
 console.log('Fretboard UI: explorer, selection, exact octave, 24 frets, complete 12-note round, name question and reveal passed.');
 u=run('ear-training-studio.html','ear-training-stage9.js','?mode=earFunction&key=2&tuning=open-d');g=u.get;assert(g('earAnswers').children.every(b=>b.disabled));await g('earReference').onclick();assert(g('earAnswers').children.every(b=>b.disabled));await g('earPlay').onclick();assert(g('earAnswers').children.every(b=>!b.disabled));const e=u.played.at(-1),answer=['I7','IV7','V7'][[0,5,7].indexOf(e.pitches[0]-50)];g('earAnswers').children.find(x=>x.textContent===answer).onclick();assert(g('earFeedback').textContent.startsWith('Correct'));assert(!g('earNext').disabled);g('earNext').onclick();g('earReveal').onclick();assert(g('earFeedback').textContent.startsWith('Assisted'));
 g('earMode').value='earRhythm';g('earMode').onchange();await g('earPlay').onclick();g('earAnswers').children.find(b=>b.textContent.toLowerCase()===u.played.at(-1).feel).onclick();assert(g('earFeedback').textContent.startsWith('Correct'));
 console.log('Listening UI: reference gating, answer scoring, reveal, next and shuffle mode passed.');
 u=run('rhythm-trainer.html','rhythm-trainer-stage9.js');g=u.get;assert.equal(g('formGrid').children.length,12);
 g('rhythmBars').value='2';g('rhythmTargets').value='sub';g('rhythmFeel').value='shuffle';await g('rhythmStart').onclick();assert.equal(u.clicks.length,20);assert(!g('tapPad').disabled);const start=100.08+4*.75;
 for(const t of u.window.BGAMastery.tapTargets(80,2,'shuffle',true)){u.advance(start+t);g('tapPad').onpointerdown({button:0,preventDefault(){}})}
 u.advance(start+6.2);assert(g('rhythmStatus').textContent.includes('16 matched, 0 missed, 0 extra'));assert(g('tapResult').innerHTML.includes('0 ms'));assert(g('tapPad').disabled);
 g('formKey').value='2';g('formKey').onchange();g('formGrid').children[8].onclick();await g('formHear').onclick();assert.deepEqual(u.played.at(-1).pitches,[57,61,64,67]);g('formQuiz').onclick();assert(g('formGrid').hidden);const n=+g('formPrompt').textContent.match(/bar (\d+)\?/)[1],f=u.window.BGAMastery.H.form(false);g('formAnswers').children[f[n-1]].onclick();assert(g('formFeedback').textContent.startsWith('Correct'));assert(!g('formGrid').hidden);
 await g('rhythmStart').onclick();g('formType').value='quick';g('formType').onchange();assert(g('tapPad').disabled);
 console.log('Rhythm UI: count-in, 16/16 timed taps, stop, chord inspection and form quiz passed.');
 u=run('mastery-progress.html','mastery-progress-stage9.js');g=u.get;const s=u.window.BGAMasteryStore.stats();assert.equal(s.attempts,18);assert.equal(s.correct,16);assert.equal(s.hints,2);assert.equal(s.taps,1);assert.equal(s.hits,16);assert(g('masteryMetrics').innerHTML.includes('89%'));g('progressTuning').value='open-d';g('progressTuning').onchange();assert(g('progressReview').href.includes('open-d'));g('masteryReset').onclick();assert.equal(u.window.BGAMasteryStore.read().length,19);g('masteryReset').onclick();assert.equal(u.window.BGAMasteryStore.read().length,0);
 console.log('Progress UI: shared history, filters, percentages and two-step reset passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
