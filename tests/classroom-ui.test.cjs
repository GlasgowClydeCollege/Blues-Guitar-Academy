'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),storage=new Map(),downloads=[],urls=new Map();
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
function run(page,hash=''){
 const source=read(page),nodes=new Map(),body={dataset:{},append(){}},decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');let printed=0,clipboard='';
 class TestURL extends URL{static createObjectURL(blob){const u='blob:test-'+urls.size;urls.set(u,blob);return u}static revokeObjectURL(){}}
 class El{
  constructor(id,tag,attrs=''){this.id=id;this.tagName=tag;this.attrs={};this.dataset={};this.handlers={};this.disabled=/\bdisabled\b/.test(attrs);this.hidden=/\bhidden\b/.test(attrs);this.checked=/\bchecked\b/.test(attrs);this.value=decode(attrs.match(/\bvalue="([^"]*)"/)?.[1]||'');this.textContent='';this._html='';this.options=[];for(const m of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))this.dataset[m[1]]=decode(m[2]);}
  set innerHTML(v){this._html=v;
   if(this.tagName==='select'){this.options=[...v.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(x=>({value:decode(x[1].match(/value="([^"]*)"/)?.[1]??x[2]),textContent:decode(x[2]),selected:/\bselected\b/.test(x[1])}));this.value=(this.options.find(x=>x.selected)||this.options[0])?.value||''}
   for(const m of v.matchAll(/<(input|select|button)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){let n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=v.slice(m.index+m[0].length,v.indexOf('</select>',m.index));nodes.set(n.id,n)}
  }
  get innerHTML(){return this._html}get selectedOptions(){return this.options.filter(x=>x.value===this.value)}
  setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}focus(){}
  addEventListener(k,fn){this.handlers[k]=fn}
  fire(k,props={}){return this.handlers[k]?.({target:this,preventDefault(){},...props})}
  click(){downloads.push({name:this.download,blob:urls.get(this.href)})}remove(){}
 }
 for(const m of source.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){const n=new El(m[3],m[1],m[2]);if(n.tagName==='select')n.innerHTML=source.slice(m.index+m[0].length,source.indexOf('</select>',m.index));nodes.set(n.id,n)}
 const get=id=>nodes.get(id)||null,doc={body,documentElement:{dataset:{}},getElementById:get,createElement:tag=>new El('',tag)};
 const window={document:doc,localStorage,confirm:()=>true,print:()=>printed++};
 const location={href:'https://example.com/Blues-Guitar-Academy/'+page+hash,hash};
 const sandbox={window,document:doc,location,URL:TestURL,URLSearchParams,Blob,console,navigator:{clipboard:{writeText:async text=>{clipboard=text}}},setTimeout:()=>0,Date,Math,crypto:require('node:crypto').webcrypto};
 for(const file of ['js/accessibility-core-stage12.js','js/data-stage5.js','js/data-stage4-teaching.js','js/classroom-core-stage13.js','js/classroom-ui-stage13.js'])vm.runInNewContext(read(file),sandbox,{filename:file});
 return {get,printed:()=>printed,clipboard:()=>clipboard,status:()=>get('c13Status').textContent,C:window.BGAClass13};
}
const upload=(el,obj)=>el.fire('change',{target:{files:[{size:1000,text:async()=>JSON.stringify(obj)}],value:'file'}});
const latest=async()=>JSON.parse(await downloads.at(-1).blob.text());
const set=(g,id,value)=>{g(id).value=value};
const click=(g,id)=>g(id).fire('click');
(async()=>{
 let u=run('classroom.html'),g=u.get;
 set(g,'c13NewClass','Slide workshop');await click(g,'c13CreateClass');assert(u.status().includes('Class created'));
 set(g,'c13LearnerCode','G01');set(g,'c13Alias','Blue');await click(g,'c13AddLearner');assert(g('c13Roster').innerHTML.includes('G01'));assert(g('c13Overview').textContent.includes('1 learners'));
 set(g,'c13LearnerCode','G01');await click(g,'c13AddLearner');assert(u.status().includes('already'));
 set(g,'c13LearnerCode','G02');set(g,'c13Alias','');await click(g,'c13AddLearner');assert(g('c13Overview').textContent.includes('2 learners'));
 u=run('classroom-assignments.html');g=u.get;set(g,'c13AssignmentTitle','Slide technique');set(g,'c13Due','2027-01-15');set(g,'c13Minutes','30');set(g,'c13Instructions','Practice damping; reflect on intonation.');set(g,'c13Rubric','beginner-hold');set(g,'c13Resource','module:b1');await click(g,'c13AddResource');set(g,'c13Resource','tab:open-g-slide-study-01');await click(g,'c13AddResource');assert(g('c13Chosen').innerHTML.includes('Round-neck'));await click(g,'c13CreateAssignment');assert(u.status().includes('Assignment saved'));assert(!g('c13ShareArea').hidden);const share=new URL(g('c13ShareLink').value);assert(share.hash.startsWith('#assignment='));await click(g,'c13CopyLink');assert.equal(u.clipboard(),share.href);await click(g,'c13ExportAssignment');const packet=await latest();assert.equal(packet.assignment.resources.length,2);await click(g,'c13PrintAssignment');assert.equal(u.printed(),1);
 u=run('student-assignment.html',share.hash);g=u.get;assert(!g('c13StudentArea').hidden);set(g,'c13StudentCode','G01');await click(g,'c13StartDraft');assert(!g('c13Draft').hidden);g('c13Task0').checked=true;await g('c13StudentTasks').fire('change',{target:g('c13Task0')});assert(g('c13StudentProgress').textContent.includes('1 of 2'));
 set(g,'c13Reflection','Damping feels better.');await g('c13Reflection').fire('input');set(g,'c13Evidence','Recorded practice locally');await g('c13Evidence').fire('input');await click(g,'c13SaveSubmission');const sub=await latest();assert.equal(sub.learner,'G01');assert.deepEqual(sub.completed,['module:b1']);assert.equal(sub.reflection,'Damping feels better.');
 u=run('student-assignment.html');g=u.get;await upload(g('c13ImportPacket'),packet);set(g,'c13StudentCode','G01');await click(g,'c13StartDraft');assert(g('c13Task0').checked);assert.equal(g('c13Reflection').value,'Damping feels better.');
 u=run('classroom-review.html');g=u.get;await upload(g('c13SubmissionImport'),{...sub,learner:'UNKNOWN'});assert(u.status().includes('not on'));await upload(g('c13SubmissionImport'),sub);assert(u.status().includes('imported'));assert(!g('c13ReviewForm').hidden);assert(g('c13Gradebook').innerHTML.includes('Submitted'));assert(g('c13Gradebook').innerHTML.includes('Awaiting submission'));
 for(let i=0;i<4;i++)set(g,'c13Rating'+i,String(i));set(g,'c13ReviewFeedback','Work on a clean release.');await click(g,'c13SaveReview');assert(g('c13ReviewScore').textContent.includes('6 / 12'));assert(g('c13Gradebook').innerHTML.includes('Reviewed'));await click(g,'c13ExportFeedback');const feedback=await latest();assert.equal(feedback.review.feedback,'Work on a clean release.');await click(g,'c13GradeCSV');assert((await downloads.at(-1).blob.text()).includes('Observed score'));
 u=run('student-assignment.html',share.hash);g=u.get;set(g,'c13StudentCode','G01');await click(g,'c13StartDraft');await upload(g('c13ImportFeedback'),feedback);assert(g('c13FeedbackView').textContent.includes('6 / 12'));
 u=run('classroom-attendance.html');g=u.get;set(g,'c13AttendanceDate','2027-01-05');await g('c13AttendanceDate').fire('change');set(g,'c13Mark0','present');set(g,'c13Mark1','excused');await click(g,'c13AttendanceSave');assert(g('c13AttendanceHistory').innerHTML.includes('2 marked'));await click(g,'c13AttendanceCSV');assert((await downloads.at(-1).blob.text()).includes('excused'));
 u=run('course-planner.html');g=u.get;set(g,'c13SchemeLevel','Beginner');set(g,'c13SchemeWeeks','6');set(g,'c13SchemeMinutes','60');await g('c13SchemeLevel').fire('change');assert(g('c13SchemeTitle').textContent.includes('6 weeks'));assert.equal((g('c13SchemeList').innerHTML.match(/Week \d+/g)||[]).length,6);await click(g,'c13SchemePrint');assert.equal(u.printed(),1);
 u=run('classroom.html');g=u.get;await click(g,'c13Backup');const backup=await latest();assert.equal(backup.state.submissions.length,1);assert.equal(backup.state.attendance.length,1);await click(g,'c13DeleteClass');assert(g('c13NoClass').hidden===false);await upload(g('c13Restore'),backup);assert(g('c13Roster').innerHTML.includes('G01'));assert(g('c13Overview').textContent.includes('1 reviewed'));
 console.log('Stage 13 UI workflow: create class, roster, assignment link/JSON, learner draft, submission import/rejection, tutor review, feedback restore, gradebook, attendance, planner, backup and restore passed (simulated DOM and storage).');
})().catch(e=>{console.error(e);process.exitCode=1});
