(()=>{'use strict';
const M=window.BGAMastery,D=window.BGA_HARMONY_DATA,S=window.BGAMasteryStore,$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('progressTuning').innerHTML='<option value="all">All tunings</option>'+D.tunings.map(t=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join('');
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'—';
function draw(){
 const tuning=$('progressTuning').value,records=S.read().filter(r=>tuning==='all'||r.tuning===tuning),stats=S.stats(records);
 $('masteryMetrics').innerHTML=[['Knowledge & listening attempts',stats.attempts],['Unaided accuracy',pct(stats.correct,stats.attempts)],['Assisted reveals',stats.hints],['Timing challenges',stats.taps],['Matched timing targets',pct(stats.hits,stats.target)],['Extra taps',stats.extra]].map(([name,value])=>'<div class="mastery-metric"><span>'+esc(name)+'</span><strong>'+esc(value)+'</strong></div>').join('');
 $('masterySkills').innerHTML=Object.entries(M.SKILLS).map(([k,name])=>{const s=stats.skills[k],a=k==='tap'?s?.hits:s?.correct,b=k==='tap'?s?.targets:s?.attempts,percent=b?Math.round(a/b*100):0;return '<div class="mastery-skill"><strong>'+esc(name)+'</strong><div class="mastery-meter" role="meter" aria-label="'+esc(name)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><i style="width:'+percent+'%"></i></div><span>'+(b?pct(a,b)+' · '+b:'Not tried')+'</span></div>';}).join('');
 const notes={};for(const r of records)if(r.targetPc!==null&&['find','name','octave','interval','chord','scale'].includes(r.skill)){const n=notes[r.targetPc]||{attempts:0,correct:0};n.attempts++;if(r.correct&&!r.hint)n.correct++;notes[r.targetPc]=n;}
 $('progressNotes').innerHTML=M.NAMES.map((n,i)=>{const x=notes[i],p=x?.attempts?Math.round(x.correct/x.attempts*100):null;return '<div class="note-heat '+(p===null?'':p>=80?'good':p>=50?'mid':'weak')+'"><strong>'+esc(n)+'</strong><span>'+(p===null?'Not yet tried':p+'% · '+x.attempts+' tries')+'</span></div>';}).join('');
 const untried=M.NAMES.filter((_,i)=>!notes[i]),weak=Object.entries(notes).filter(([k,x])=>x.attempts&&x.correct/x.attempts<.65).sort((a,b)=>a[1].correct/a[1].attempts-b[1].correct/b[1].attempts).slice(0,4).map(([i])=>M.NAMES[i]);
 $('progressTip').textContent=(weak.length?'Review '+weak.join(', ')+'. ':'')+(untried.length?'Not yet tried: '+untried.join(', ')+'. ':'')+'Use adaptive review to prioritise weaker and less familiar notes.';
 $('progressReview').href='fretboard-mastery.html?'+new URLSearchParams({tuning:tuning==='all'?'open-g':tuning,review:'1'});
 $('recentPractice').innerHTML=records.length?records.slice(-12).reverse().map(r=>{const t=D.tunings.find(t=>t.id===r.tuning)?.name,date=new Date(r.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});return '<article><div><strong>'+esc(M.SKILLS[r.skill])+'</strong><br><span>'+esc(t+' · '+date)+'</span></div><span>'+esc(r.skill==='tap'?r.hits+'/'+r.targets+' matched':r.hint?'Assisted':r.correct?'Correct':'Incorrect')+'</span></article>';}).join(''):'<p class="small muted">Complete a drill to build your practice history.</p>';
 if(!S.available())$('masteryBackupStatus').textContent='Local storage is unavailable; results may last only in this page session.';
}
$('progressTuning').onchange=draw;
$('masteryExport').onclick=()=>{const blob=new Blob([JSON.stringify(S.exportData(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='blues-academy-stage9-mastery-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('masteryBackupStatus').textContent='Stage 9 backup created.';};
$('masteryImport').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>3*1024*1024)throw Error('Backup is too large.');const r=S.importData(JSON.parse(await file.text()));$('masteryBackupStatus').textContent='Imported '+r.added+' new records · '+r.total+' retained.';draw();}catch(err){$('masteryBackupStatus').textContent=err.message+' No invalid records were imported.';}e.target.value='';};
let confirmClear=false;
$('masteryReset').onclick=()=>{if(!confirmClear){confirmClear=true;$('masteryReset').textContent='Confirm clear Stage 9 history';$('masteryBackupStatus').textContent='Press again to clear Stage 9 practice. Existing Academy progress is not affected.';return;}S.clear();confirmClear=false;$('masteryReset').textContent='Clear Stage 9 history';$('masteryBackupStatus').textContent='Stage 9 history cleared.';draw();};
draw();
})();
