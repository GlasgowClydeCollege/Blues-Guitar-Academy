(()=>{'use strict';
const C=window.BGASetup,S=window.BGASetupStore,$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(o,fn)=>Object.entries(o).map(([id,v])=>'<option value="'+esc(id)+'">'+esc(fn(v))+'</option>').join('');
const v=id=>$(id).value,nowDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const labels={setup:'Setup snapshot',routine:'Routine care',strings:'String change',inspection:'Inspection',service:'Technician service',climate:'Storage / humidity'};
const number=n=>n===null?'—':Number(n.toFixed(3));
let deleteId='',confirmClear=false;
$('careFamily').innerHTML=opts(C.FAMILIES,x=>x.name);$('careFamily').value=Object.hasOwn(C.FAMILIES,q.get('family'))?q.get('family'):'biscuit';
if(Object.hasOwn(C.CHECKS,q.get('event')))$('careEvent').value=q.get('event');
$('careDate').value=nowDate();
function checks(){const e=v('careEvent');$('careChecks').innerHTML=C.CHECKS[e].map((x,i)=>'<label class="setup-check"><input type="checkbox" data-check="'+i+'"><span>'+esc(x)+'</span></label>').join('');}
function familyTip(){const f=C.FAMILIES[v('careFamily')];$('careFamilyTip').textContent=f.tip;}
function selectedChecks(){return [...$('careChecks').querySelectorAll('input')].filter(x=>x.checked).map(x=>+x.dataset.check);}
function status(id,msg,error=false){$(id).className='setup-status '+(error?'error':'success');$(id).textContent=msg;}
const dd=(k,value)=>'<dt>'+esc(k)+'</dt><dd>'+esc(value??'—')+'</dd>';
function detailSetup(r){
 const measures=Object.keys(C.FIELDS).filter(k=>r.measures[k]!==null||r.targets[k].some(x=>x!==null));
 return '<dl>'+dd('Playing goal',C.GOALS[r.goal])+dd('Tuning',C.TUNINGS[r.tuning]+(r.tuningNote?' · '+r.tuningNote:''))+dd('String set',r.strings||'Not recorded')+dd('Scale length',r.scale===null?'Not recorded':number(r.scale)+' mm')+dd('Relief method',r.reliefEnd===null||r.reliefFret===null?'Not recorded': 'Capo fret 1, held fret '+r.reliefEnd+', measured fret '+r.reliefFret)+dd('Reference',r.reference||'No documented reference')+'</dl>'+
 (measures.length?'<div class="setup-scroll"><table class="setup-table"><thead><tr><th>Measurement</th><th>Actual (mm)</th><th>Reference (mm)</th><th>Comparison</th></tr></thead><tbody>'+measures.map(k=>'<tr><th>'+esc(C.FIELDS[k])+'</th><td>'+esc(number(r.measures[k]))+'</td><td>'+esc(r.targets[k][0]===null?'—':number(r.targets[k][0])+' – '+number(r.targets[k][1]))+'</td><td>'+esc(C.compare(r.measures[k],...r.targets[k]).text)+'</td></tr>').join('')+'</tbody></table></div>':'')+
 (r.pitch.some(p=>p.h!==null||p.f!==null)?'<div class="setup-scroll"><table class="setup-table"><thead><tr><th>String/course</th><th>Harmonic ¢</th><th>Fretted ¢</th><th>Difference ¢</th></tr></thead><tbody>'+r.pitch.filter(p=>p.h!==null||p.f!==null).map(p=>'<tr><th>'+esc(p.id)+'</th><td>'+esc(number(p.h))+'</td><td>'+esc(number(p.f))+'</td><td>'+esc(number(C.cents(p.h,p.f)))+'</td></tr>').join('')+'</tbody></table></div><p class="small">Recorded comparison tolerance ±'+r.tolerance+'¢.</p>':'')+'<a href="setup-lab.html?'+new URLSearchParams({family:r.family})+'">Open setup worksheet</a>';
}
function detailCare(r){return '<dl>'+dd('String set',r.strings||'Not recorded')+dd('Actual tuning',r.tuningNote||'Not recorded')+dd('Humidity',r.rh===null?'Not recorded':number(r.rh)+'% RH')+dd('Temperature',r.temp===null?'Not recorded':number(r.temp)+' °C')+dd('Next review',r.next||'Not set')+dd('Work / supplies',r.work||'Not recorded')+'</dl><p><strong>Checklist '+r.checked.length+' / '+C.CHECKS[r.event].length+'</strong></p><ul>'+C.CHECKS[r.event].map((x,i)=>'<li>'+esc((r.checked.includes(i)?'✓ ':'○ ')+x)+'</li>').join('')+'</ul>';}
function draw(){
 const all=S.read(),picked=v('logInstrument')||'all',instruments=[...new Set(all.map(r=>r.instrument))].sort((a,b)=>a.localeCompare(b));
 // Values are prefixed to distinguish a genuine instrument named "all".
 $('logInstrument').innerHTML='<option value="all">All instruments</option>'+instruments.map(name=>'<option value="i:'+esc(name)+'">'+esc(name)+'</option>').join('');
 $('logInstrument').value=picked==='all'||instruments.some(n=>'i:'+n===picked)?picked:'all';
 $('knownInstruments').innerHTML=instruments.map(n=>'<option value="'+esc(n)+'"></option>').join('');
 const f=v('logInstrument'),t=v('logType'),records=all.filter(r=>(f==='all'||'i:'+r.instrument===f)&&(t==='all'||(r.kind==='setup'?'setup':r.event)===t)).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at);
 const setup=records.filter(r=>r.kind==='setup'),care=records.filter(r=>r.kind==='care');
 // Show the most recent dated review instruction per instrument, not every historical due date.
 const latestReview=new Map();for(const r of care)if(r.next&&!latestReview.has(r.instrument))latestReview.set(r.instrument,r.next);
 const today=nowDate(),due=[...latestReview.values()].filter(d=>d<=today).length;
 const humidity=care.find(x=>x.rh!==null),metrics=[['Filtered records',records.length],['Setup snapshots',setup.length],['Care entries',care.length],['Latest RH entry',humidity?number(humidity.rh)+'%':'—'],['Review due / overdue',due]];
 $('logMetrics').innerHTML=metrics.map(([k,x])=>'<div class="setup-metric"><span>'+esc(k)+'</span><strong>'+esc(x)+'</strong></div>').join('');
 $('logEntries').innerHTML=records.length?records.map(r=>'<article class="setup-entry"><div class="entry-top"><div><h3>'+esc(r.instrument)+'</h3><span class="setup-unit">'+esc(labels[r.kind==='setup'?'setup':r.event])+'</span><p class="small muted">'+esc(r.date+' · '+C.FAMILIES[r.family].name)+'</p></div><button type="button" class="secondary" data-delete="'+esc(r.id)+'">'+(deleteId===r.id?'Confirm delete':'Delete')+'</button></div><details><summary>View record details</summary>'+(r.kind==='setup'?detailSetup(r):detailCare(r))+(r.notes?'<p><strong>Notes:</strong></p><pre>'+esc(r.notes)+'</pre>':'')+'</details></article>').join(''):'<p class="muted">No matching records. Add a setup snapshot or maintenance entry.</p>';
 $('logEntries').querySelectorAll('button').forEach(b=>b.onclick=()=>{const id=b.dataset.delete;if(deleteId!==id){deleteId=id;status('logStatus','Press Confirm delete on that record again to remove it.');draw();return;}S.remove(id);deleteId='';status('logStatus','Record deleted.');draw();});
 if(!S.available())status('logBackupStatus','Local storage is unavailable; entries may be temporary. Export a backup before leaving.',true);
}
$('careForm').onsubmit=e=>{e.preventDefault();try{
 if(!$('careForm').reportValidity())throw Error('Correct the highlighted inputs.');
 if(!v('careInstrument').trim()||!v('careDate'))throw Error('Enter an instrument name and date.');
 if(v('careNext')&&v('careNext')<v('careDate'))throw Error('Next review must not be before the entry date.');
 const checked=selectedChecks();
 if(!checked.length&&v('careRH')===''&&v('careTemp')===''&&!v('careWork').trim()&&!v('careNotes').trim()&&!v('careStrings').trim()&&!v('careTuning').trim()&&!v('careNext'))throw Error('Record a completed check, observation, string information, work or review date.');
 S.add({kind:'care',instrument:v('careInstrument').trim(),family:v('careFamily'),event:v('careEvent'),date:v('careDate'),notes:v('careNotes').trim(),strings:v('careStrings').trim(),tuningNote:v('careTuning').trim(),rh:C.parseNumber(v('careRH'),0,100),temp:C.parseNumber(v('careTemp'),-30,60),work:v('careWork').trim(),next:v('careNext'),checked});
 status('careStatus',S.available()?'Maintenance entry saved in this browser.':'Saved in this page session only; local storage unavailable.',!S.available());checks();$('careNotes').value='';$('careWork').value='';draw();
 }catch(err){status('careStatus',err.message,true);}};
$('careEvent').onchange=checks;$('careFamily').onchange=familyTip;
$('logInstrument').onchange=$('logType').onchange=()=>{deleteId='';draw()};
$('logPrint').onclick=()=>{const details=[...$('logEntries').querySelectorAll('details')],closed=details.filter(e=>!e.open);closed.forEach(e=>e.open=true);window.print();closed.forEach(e=>e.open=false);};
$('logExport').onclick=()=>{const blob=new Blob([JSON.stringify(S.exportData(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='blues-academy-stage10-service-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('logBackupStatus','Stage 10 backup created.');};
$('logImport').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>4*1024*1024)throw Error('Backup too large.');const r=S.importData(JSON.parse(await file.text()));status('logBackupStatus','Imported '+r.added+' new records · '+r.total+' retained.');deleteId='';draw();}catch(err){status('logBackupStatus',err.message,true);}e.target.value='';};
$('logClear').onclick=()=>{if(!confirmClear){confirmClear=true;$('logClear').textContent='Confirm clear Stage 10 records';status('logBackupStatus','Press again to permanently clear this Stage 10 log only. Existing Academy progress is not affected.',true);return;}S.clear();confirmClear=false;deleteId='';$('logClear').textContent='Clear Stage 10 records';status('logBackupStatus','Stage 10 records cleared.');draw();};
checks();familyTip();draw();
})();
