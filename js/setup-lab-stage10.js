(()=>{'use strict';
const C=window.BGASetup,S=window.BGASetupStore,$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(o,fn=x=>x)=>Object.entries(o).map(([id,v])=>'<option value="'+esc(id)+'">'+esc(fn(v))+'</option>').join('');
const v=id=>$(id).value,nowDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let unit='mm',lastFamily='',baseId='',converting=false;
const fkeys=Object.keys(C.FIELDS),measurementIds=fkeys.flatMap(k=>['m-'+k,'lo-'+k,'hi-'+k]);
$('setupFamily').innerHTML=opts(C.FAMILIES,x=>x.name);$('setupFamily').value=Object.hasOwn(C.FAMILIES,q.get('family'))?q.get('family'):'biscuit';
$('setupTuning').innerHTML=opts(C.TUNINGS);$('setupTuning').value=v('setupFamily')==='square'?'custom':'open-g';$('setupDate').value=nowDate();
$('setupMeasurements').innerHTML=fkeys.map(k=>'<tr><th scope="row">'+esc(C.FIELDS[k])+'</th>'+['m','lo','hi'].map((x,i)=>'<td><input type="number" step="any" min="0" max="40" inputmode="decimal" id="'+x+'-'+k+'" aria-label="'+esc(C.FIELDS[k]+' '+['actual','reference minimum','reference maximum'][i])+'" placeholder="—"></td>').join('')+'<td id="cmp-'+k+'" class="unrated">Not measured</td></tr>').join('');
const fmt=n=>n==null?'—':String(Number(C.fromMM(n,unit).toFixed(unit==='in'?4:3)))+' '+unit;
const fieldMM=id=>{const x=C.mm(C.parseNumber(v(id),0,unit==='in'?40/25.4:40),unit);return x===null?null:Number(x.toFixed(6));};
const scale=()=>{const n=C.parseNumber(v('setupScale'),unit==='in'?300/25.4:300,unit==='in'?1000/25.4:1000);return n===null?null:Number(C.mm(n,unit).toFixed(4));};
function metadata(){return {instrument:v('setupInstrument').trim(),family:v('setupFamily'),goal:v('setupGoal'),tuning:v('setupTuning'),tuningNote:v('setupTuningNote').trim(),strings:v('setupStrings').trim(),scale:scale(),reference:v('setupReference').trim(),reliefEnd:C.parseNumber(v('reliefEnd'),2,36),reliefFret:C.parseNumber(v('reliefFret'),2,25)};}
function makeRecord(){const meta=metadata(),square=meta.family==='square';return {...meta,kind:'setup',date:v('setupDate'),notes:v('setupNotes').trim(),tolerance:+v('setupTolerance'),measures:Object.fromEntries(fkeys.map(k=>[k,square&&!['low','high'].includes(k)?null:fieldMM('m-'+k)])),targets:Object.fromEntries(fkeys.map(k=>[k,square&&!['low','high'].includes(k)?[null,null]:[fieldMM('lo-'+k),fieldMM('hi-'+k)]])),pitch:C.rows(meta.family).map(p=>({id:p.id,h:square?null:C.parseNumber(v('h-'+p.id),-100,100),f:square?null:C.parseNumber(v('f-'+p.id),-100,100)}))};}
function buildPitch(){const family=v('setupFamily'),square=family==='square',rows=C.rows(family);$('pitchRows').innerHTML=rows.map(p=>'<tr><th scope="row">'+esc(p.label)+'</th><td><input id="h-'+p.id+'" aria-label="'+esc(p.label+' harmonic cents')+'" type="number" step="any" min="-100" max="100" inputmode="decimal" placeholder="—" '+(square?'disabled':'')+'></td><td><input id="f-'+p.id+'" aria-label="'+esc(p.label+' fretted cents')+'" type="number" step="any" min="-100" max="100" inputmode="decimal" placeholder="—" '+(square?'disabled':'')+'></td><td id="delta-'+p.id+'">—</td><td id="pitch-'+p.id+'">Not measured</td></tr>').join('');
 for(const p of rows)for(const a of ['h-','f-'])$(a+p.id).oninput=draw;
 $('setupTolerance').disabled=square;
}
function applyFamily(){
 const family=v('setupFamily'),square=family==='square',prev=v('setupGoal');
 $('setupGoal').innerHTML=opts(Object.fromEntries(Object.entries(C.GOALS).filter(([k])=>square?k==='lap':k!=='lap')));
 $('setupGoal').value=square?'lap':C.GOALS[prev]&&prev!=='lap'?prev:'hybrid';
 $('familyTip').textContent=C.FAMILIES[family].tip+' '+(square?'Fretted intonation, relief and nut checks are disabled. Record only physical clearance and relevant notes.':'Compare the same string and measurement method across visits.');
 if(family!==lastFamily){buildPitch();lastFamily=family;}
 for(const k of fkeys.filter(k=>!['low','high'].includes(k)))for(const p of ['m','lo','hi']){const e=$(p+'-'+k);e.disabled=square;if(square)e.value='';}
 for(const id of ['reliefEnd','reliefFret']){$(id).disabled=square;if(square)$(id).value='';}
 if(square)$('setupTolerance').value=5;
}
function numericLimits(){for(const id of measurementIds){$(id).max=String(unit==='in'?40/25.4:40);}const a=$('setupScale');a.min=String(unit==='in'?300/25.4:300);a.max=String(unit==='in'?1000/25.4:1000);a.placeholder=unit==='in'?'e.g. 25':'e.g. 635';$('scaleUnit').textContent=unit;$('measureUnits').textContent=unit;}
function convert(){
 const newUnit=v('setupUnit');if(newUnit===unit)return;
 converting=true;
 for(const id of [...measurementIds,'setupScale']){const a=$(id);if(a.value.trim()!==''&&Number.isFinite(+a.value)){const isScale=id==='setupScale',lowMM=isScale?300:0,highMM=isScale?1000:40,original=C.mm(+a.value,unit),converted=C.fromMM(original,newUnit);a.value=String(original===lowMM?C.fromMM(lowMM,newUnit):original===highMM?C.fromMM(highMM,newUnit):Number(converted.toFixed(9)));}}
 unit=newUnit;numericLimits();converting=false;draw();
}
const line=(k,n,max)=>'<div class="setup-bar-row"><span>'+esc(C.FIELDS[k])+'</span><div class="setup-bar-track" aria-label="'+esc(fmt(n))+'"><i style="width:'+Math.min(100,n/max*100)+'%"></i></div><span class="setup-bar-value">'+esc(fmt(n))+'</span></div>';
function refreshBaseline(r){
 const before=S.read().filter(x=>x.kind==='setup'&&C.compatible(x,r)).reverse();
 const select=$('baseline'),chosen=select.value||baseId;select.innerHTML='<option value="">Choose a saved baseline</option>'+before.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.date+' · '+x.instrument)+'</option>').join('');
 baseId=before.some(x=>x.id===chosen)?chosen:'';select.value=baseId;
 const b=before.find(x=>x.id===baseId);if(!b){$('baselineResults').textContent=before.length?'Select a compatible previous setup snapshot.':'No matching setup snapshots yet. Save a baseline first.';return;}
 const delta=(a,z)=>a===null||z===null?'—':(a-z>0?'+':'')+fmt(a-z);
 const head='<strong>Previous: '+esc(b.date)+' · '+esc(b.instrument)+'</strong><p class="small">Metadata matches; confirm strings and relief measurement method are identical.</p>';
 $('baselineResults').innerHTML=head+'<div class="setup-scroll"><table class="setup-table"><thead><tr><th>Measurement</th><th>Previous</th><th>Current</th><th>Change</th></tr></thead><tbody>'+fkeys.map(k=>'<tr><th>'+esc(C.FIELDS[k])+'</th><td>'+esc(fmt(b.measures[k]))+'</td><td>'+esc(fmt(r.measures[k]))+'</td><td>'+esc(delta(r.measures[k],b.measures[k]))+'</td></tr>').join('')+r.pitch.map((p,i)=>{const old=C.cents(b.pitch[i]?.h,b.pitch[i]?.f),cur=C.cents(p.h,p.f);return '<tr><th>String/course '+esc(p.id)+' · pitch difference</th><td>'+esc(old===null?'—':old.toFixed(1)+'¢')+'</td><td>'+esc(cur===null?'—':cur.toFixed(1)+'¢')+'</td><td>'+esc(old===null||cur===null?'—':(cur-old>0?'+':'')+(cur-old).toFixed(1)+'¢')+'</td></tr>'}).join('')+'</tbody></table></div>';
}
function draw(){
 if(converting)return;const r=makeRecord();
 for(const k of fkeys){const [lo,hi]=r.targets[k],cmp=C.compare(r.measures[k],lo,hi);const cell=$('cmp-'+k);cell.className=cmp.state;cell.textContent=cell&&$('m-'+k).disabled?'Not applicable':cmp.text;}
 const measured=fkeys.filter(k=>r.measures[k]!==null);const max=Math.max(1,...measured.map(k=>r.measures[k]));
 $('setupBars').innerHTML=measured.length?'<p class="small muted">Measured gaps (relative visual comparison, not a safe range)</p>'+measured.map(k=>line(k,r.measures[k],max)).join(''):'<p class="small muted">Enter a measurement to see a gap comparison.</p>';
 let count=0,within=0;const tol=C.parseNumber(v('setupTolerance'),1,30)||5;
 for(const p of r.pitch){const d=C.cents(p.h,p.f),cell=$('delta-'+p.id);cell.textContent=d===null?'—':(d>0?'+':'')+Number(d.toFixed(2))+'¢';$('pitch-'+p.id).textContent=r.family==='square'?'Not applicable':C.pitchStatus(d,tol);if(d!==null){count++;if(Math.abs(d)<=tol)within++;}}
 $('pitchSummary').textContent=r.family==='square'?'Square-neck: use a model-specific bar intonation check. Fretted comparisons are disabled.':count?within+' / '+count+' completed comparisons within your ±'+tol+'¢ tolerance. This is not a diagnosis or a guarantee of playability.':'Enter both cents values for at least one string to compare.';
 refreshBaseline(r);
}
function feedback(msg,error=false){const el=$('setupStatus');el.className='setup-status '+(error?'error':'success');el.textContent=msg;}
$('setupForm').onsubmit=e=>{e.preventDefault();try{
 if(!$('setupForm').reportValidity())throw Error('Correct the highlighted inputs before saving.');
 for(const id of ['reliefEnd','reliefFret','setupTolerance'])if(!$(id).disabled&&v(id)!==''&&!Number.isInteger(+v(id)))throw Error('Enter whole fret numbers and whole-cent comparison tolerance.');
 const r=makeRecord();if(r.tuning==='custom'&&!r.tuningNote)throw Error('Enter the exact custom tuning.');
 if(!r.date||!r.instrument)throw Error('Enter an instrument name and date.');
 if(Object.values(r.targets).some(a=>(a[0]===null)!==(a[1]===null)))throw Error('Enter both limits or leave both blank.');
 if(Object.values(r.targets).some(a=>a[0]!==null&&a[1]!==null&&a[0]>a[1]))throw Error('Reference minimum must not exceed maximum.');
 if(Object.values(r.targets).some(a=>a[0]!==null)&&!r.reference)throw Error('Enter the specific reference source and method for those limits.');
 if(r.measures.relief!==null&&(r.reliefEnd===null||r.reliefFret===null))throw Error('Record the held fret and measurement fret for neck relief.');
 if(r.reliefEnd!==null&&r.reliefFret!==null&&r.reliefFret>=r.reliefEnd)throw Error('The intermediate measurement fret must be below the held fret.');
 if(r.pitch.some(p=>(p.h===null)!==(p.f===null)))throw Error('Complete both cents fields for each tested string, or clear both.');
 S.add(r);feedback(S.available()?'Setup snapshot saved. Open the service log to review or export it.':'Saved in this page session only: browser local storage unavailable.',!S.available());draw();
 }catch(err){feedback(err.message,true);}};
$('setupUnit').onchange=convert;$('setupFamily').onchange=()=>{applyFamily();draw();};
$('setupG').onclick=()=>{$('setupTuning').value='open-g';draw()};$('setupD').onclick=()=>{$('setupTuning').value='open-d';draw()};
for(const id of [...measurementIds,'setupInstrument','setupGoal','setupTuning','setupTuningNote','setupStrings','setupScale','setupReference','reliefEnd','reliefFret','setupTolerance']){$(id).oninput=draw;$(id).onchange=draw;}
$('baseline').onchange=()=>{baseId=v('baseline');refreshBaseline(makeRecord());};
$('printSetup').onclick=()=>window.print();
applyFamily();numericLimits();draw();
})();
