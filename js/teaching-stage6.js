'use strict';
(()=>{
 const $=s=>document.querySelector(s),E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const D=window.BGA_STAGE3, db=window.BGA_DATA,P=window.BGAProgress, teaching=D.teaching, qs=new URLSearchParams(location.search);
 const levels=['Beginner','Intermediate','Advanced'], artists=db['data/artists.json'], lessons=[...db['data/lessons.json'],...db['data/interactive-lessons.json']];
 const byId=id=>teaching.modules.find(m=>m.id===id), name=id=>artists.find(x=>x.slug===id)?.name||id;
 const artLink=id=>'artist.html?artist='+encodeURIComponent(id), modLink=id=>'module.html?module='+encodeURIComponent(id);
 const links=items=>items.map(l=>'<a class="link-pill" href="'+E(l.href)+'">'+E(l.title)+' →</a>').join('');
 const list=xs=>'<ul>'+xs.map(v=>'<li>'+E(v)+'</li>').join('')+'</ul>';
 const localMsg=()=>P.persistent()?'Saved in this browser.':'Saved for this page session only; browser storage is unavailable. Export progress before leaving.';
 const progressBar=(value,max)=>'<progress max="'+max+'" value="'+value+'" aria-label="'+value+' of '+max+' completed"></progress>';
 const label=(v)=>'<span class="tag">'+E(v)+'</span>';
 const quizHTML=(questions,prefix)=>questions.map((q,i)=>'<fieldset class="question"><legend><b>'+E(q.prompt)+'</b></legend>'+q.options.map((v,j)=>'<label class="choice"><input type="radio" name="'+prefix+i+'" value="'+j+'"> <span>'+E(v)+'</span></label>').join('')+'<p class="feedback" id="'+prefix+'feedback'+i+'" aria-live="polite"></p></fieldset>').join('');
 function grade(questions,prefix){
  let score=0,missing=0;
  questions.forEach((q,i)=>{const selected=document.querySelector('input[name="'+prefix+i+'"]:checked'),feedback=$('#'+prefix+'feedback'+i);
   if(!selected){feedback.textContent='Choose an answer.';feedback.className='feedback';missing++;return;}
   const correct=Number(selected.value)===q.answer; if(correct)score++;
   feedback.textContent=(correct?'Correct. ':'Review: ')+q.explanation;feedback.className='feedback '+(correct?'correct':'review');
  });
  return {score,missing};
 }
 function setStatus(el,t){el.textContent=t}
 function renderPaths(){
  const grid=$('#pathGrid');if(!grid)return;
  const draw=()=>{const stats=P.stats(),s=P.get(),filter=$('#pathFilter').value;
   grid.innerHTML=stats.byLevel.filter(a=>filter==='all'||a.level===filter).map((lvl,i)=>{
    const desc={Beginner:'Setup, tuning, muting, first groove and a clean practice attempt.',Intermediate:'Pitch control, independent bass, harmony, accents and equipment choices.',Advanced:'Artist comparisons, arrangement, chord choices, recording and portfolio.'}[lvl.level];
    const ms=teaching.modules.filter(m=>m.level===lvl.level);
    return '<section class="learning-path card"><div class="path-title"><div>'+label(lvl.level)+'<h2>'+E(lvl.level)+' pathway</h2><p>'+E(desc)+'</p></div><div class="metric">'+lvl.complete+' / '+lvl.total+'<span>completed</span></div></div>'+progressBar(lvl.complete,lvl.total)+'<div class="module-grid">'+ms.map((m,j)=>'<article class="study-card"><span class="tag">'+(s.modules[m.id]?.complete?'Completed':'Module '+(j+1))+' · '+m.minutes+' min</span><h3>'+E(m.title)+'</h3><p>'+E(m.objectives[0])+'</p><a class="button" href="'+modLink(m.id)+'">'+(s.modules[m.id]?.complete?'Review module':'Open module')+' →</a></article>').join('')+'</div></section>'
   }).join('');
  };$('#pathFilter').onchange=draw;draw();
 }
 function renderModule(){
  const root=$('#moduleContent');if(!root)return;
  const m=byId(qs.get('module'))||teaching.modules[0],idx=teaching.modules.indexOf(m),prev=teaching.modules[idx-1],next=teaching.modules[idx+1],stored=P.get().modules[m.id];
  root.innerHTML='<div class="breadcrumb"><a href="learning-paths.html">Learning paths</a> › '+E(m.level)+'</div>'+label(m.level+' · '+m.minutes+' minutes')+'<h1>'+E(m.title)+'</h1><div class="two-col"><article class="card"><h2>Learning objectives</h2>'+list(m.objectives)+'</article><article class="card"><h2>What you need to demonstrate</h2><p>'+E(m.evidence)+'</p></article></div><section class="card"><h2>Guided practice</h2><ol class="steps">'+m.steps.map(t=>'<li>'+E(t)+'</li>').join('')+'</ol><div class="link-row">'+links(m.links)+'</div></section><section class="card"><h2>Practical task</h2><p>'+E(m.task)+'</p><label class="choice"><input id="practicalDone" type="checkbox" '+(stored?.practical?'checked':'')+'> I have attempted the task and checked the evidence.</label><label for="moduleNotes">Reflection or evidence notes (optional)</label><textarea id="moduleNotes" rows="3" maxlength="4000" placeholder="What worked? What will you practise next?">'+E(stored?.notes||'')+'</textarea></section><section class="card"><h2>Knowledge check</h2><p>Answer all three. Review the explanations and try again if needed.</p>'+quizHTML(m.questions,'modq')+'<div class="transport"><button id="checkModule">Check answers &amp; save progress</button><button id="savePractical" class="secondary">Save practical task / notes</button></div><p id="moduleStatus" class="status-line" role="status">'+(stored?.complete?'Module completed.':stored?'Best score '+stored.score+'/3.':'Not yet attempted.')+'</p></section><div class="link-row">'+(prev?'<a class="button secondary" href="'+modLink(prev.id)+'">← Previous module</a>':'')+'<a class="button secondary" href="progress.html">My progress</a>'+(next?'<a class="button" href="'+modLink(next.id)+'">Next module →</a>':'')+'</div>';
  const store=score=>{const did=$('#practicalDone').checked,notes=$('#moduleNotes').value;P.moduleSave(m.id,score,did,notes);const v=P.get().modules[m.id];setStatus($('#moduleStatus'),(v.complete?'Module completed! ':'Best quiz score '+v.score+'/3 · practical '+(v.practical?'recorded.':'not yet recorded. '))+localMsg());};
  $('#checkModule').onclick=()=>{const r=grade(m.questions,'modq');if(r.missing){setStatus($('#moduleStatus'),'Answer every question before saving the quiz.');return;}store(r.score)};
  $('#savePractical').onclick=()=>store(P.get().modules[m.id]?.score||0);
 }
 function renderProgress(){
  const root=$('#progressContent');if(!root)return;
  function draw(){
   const s=P.get(),stat=P.stats(s),milestones=[
    ['First steps',stat.completed>=1,'Complete one module'],
    ['Beginner pathway',stat.byLevel[0].complete===6,'Complete six beginner modules'],
    ['Intermediate pathway',stat.byLevel[1].complete===6,'Complete six intermediate modules'],
    ['Advanced pathway',stat.byLevel[2].complete===6,'Complete six advanced modules'],
    ['Regular practice',stat.practised>=5,'Practise five different lesson timelines or foundations'],
    ['Knowledge builder',stat.checks>=10,'Pass ten lesson knowledge checks'],
    ['Technique reviewer',stat.assessmentCount>=3,'Record three different rubric assessments'],
    ['Academy portfolio',stat.completed===18&&stat.assessmentCount===6,'Complete all 18 modules and six rubrics']
   ];
   const recent=Object.entries(s.modules).filter(([k,v])=>v.updated).sort((a,b)=>b[1].updated.localeCompare(a[1].updated)).slice(0,8);
   root.innerHTML='<div class="stat-grid"><article class="card"><div class="metric">'+stat.completed+' / 18<span>modules completed</span></div>'+progressBar(stat.completed,18)+'</article><article class="card"><div class="metric">'+stat.practised+' / '+lessons.length+'<span>distinct lessons practised</span></div></article><article class="card"><div class="metric">'+stat.checks+'<span>lesson checks passed</span></div></article><article class="card"><div class="metric">'+stat.assessmentCount+' / 6<span>rubrics recorded</span></div></article></div><section class="card"><h2>Pathway progress</h2>'+stat.byLevel.map(v=>'<div class="progress-row"><strong>'+v.level+'</strong><span>'+v.complete+' of '+v.total+'</span>'+progressBar(v.complete,v.total)+'</div>').join('')+'<a href="learning-paths.html" class="button">Continue learning</a></section><h2>Personal achievements</h2><p class="muted">These are learning milestones, not externally assessed qualifications.</p><div class="module-grid">'+milestones.map(([t,done,desc])=>'<article class="study-card achievement '+(done?'earned':'')+'"><span class="achievement-symbol" aria-hidden="true">'+(done?'✓':'○')+'</span><h3>'+E(t)+'</h3><span class="tag">'+(done?'Achieved':'In progress')+'</span><p>'+E(desc)+'</p></article>').join('')+'</div><section class="card"><h2>Recent modules and reflections</h2>'+(recent.length?'<div class="table-wrap"><table><thead><tr><th>Module</th><th>Best quiz</th><th>Practical task</th><th>Reflection</th></tr></thead><tbody>'+recent.map(([id,v])=>'<tr><td><a href="'+modLink(id)+'">'+E(byId(id).title)+'</a></td><td>'+v.score+'/3</td><td>'+(v.practical?'Recorded':'Not recorded')+'</td><td>'+E(v.notes||'—')+'</td></tr>').join('')+'</tbody></table></div>':'<p>No module activity yet.</p>')+'</section><section class="card"><h2>Technique evidence</h2>'+(Object.entries(s.assessments).length?Object.entries(s.assessments).map(([id,v])=>'<p><a href="assessments.html#'+E(id)+'">'+E(teaching.rubrics.find(r=>r.id===id).title)+'</a> · '+v.ratings.reduce((a,b)=>a+b,0)+'/12<br><span class="small">'+E(v.notes||'No notes')+'</span></p>').join(''):'<p>Complete a technique rubric to record evidence.</p>')+'<a href="assessments.html">Open assessments →</a></section>';
  }
  draw();
  $('#exportProgress').onclick=()=>{const blob=new Blob([JSON.stringify(P.get(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='blues-academy-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);$('#backupStatus').textContent='Progress export prepared.';};
  $('#importProgress').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>2e6)throw Error('Progress file is too large.');const saved=P.merge(JSON.parse(await f.text()));$('#backupStatus').textContent=saved?'Backup merged with your current progress.':'Merged for this session only; browser storage unavailable.';draw();}catch(err){$('#backupStatus').textContent='Import failed: '+err.message;}e.target.value='';};
  $('#resetProgress').onclick=()=>{if(!confirm('Reset Stage 3 progress only? Export a backup first if required. Your previous Academy journal is not affected.'))return;P.reset();$('#backupStatus').textContent='Stage 3 progress reset.';draw();};
 }
 function renderAssessments(){
  const root=$('#assessmentContent');if(!root)return;const selector=$('#rubricSelect');
  selector.innerHTML=teaching.rubrics.map(r=>'<option value="'+r.id+'">'+E(r.level+' · '+r.title)+'</option>').join('');
  const target=location.hash.slice(1);if(teaching.rubrics.some(r=>r.id===target))selector.value=target;
  const descriptors=['0 — Not yet attempted','1 — Emerging / needs support','2 — Developing / mostly consistent','3 — Confident / consistent'];
  function draw(){
   const r=teaching.rubrics.find(x=>x.id===selector.value)||teaching.rubrics[0],v=P.get().assessments[r.id];
   root.innerHTML=label(r.level)+'<h2>'+E(r.title)+'</h2><p>Rate your own evidence, or invite a tutor to observe. Do not interpret a score as a formal qualification.</p>'+r.criteria.map((c,i)=>'<div class="rubric-row"><div><h3>'+E(c[0])+'</h3><p>'+E(c[1])+'</p></div><label for="rating'+i+'">Observed level<select id="rating'+i+'">'+descriptors.map((d,j)=>'<option value="'+j+'" '+((v?.ratings[i]??0)===j?'selected':'')+'>'+E(d)+'</option>').join('')+'</select></label></div>').join('')+'<label for="assessmentNotes">Evidence and next action</label><textarea id="assessmentNotes" rows="4" maxlength="4000" placeholder="Describe the practice attempt or teacher observation.">'+E(v?.notes||'')+'</textarea><p class="metric" id="rubricTotal">0 / 12</p><button id="saveAssessment">Save self-assessment</button><p class="status-line" id="assessmentStatus" role="status">'+(v?'Previous self-assessment loaded.':'Not yet recorded.')+'</p>';
   const values=()=>r.criteria.map((_,i)=>+$('#rating'+i).value);
   const calc=()=>$('#rubricTotal').textContent=values().reduce((a,b)=>a+b,0)+' / 12';
   r.criteria.forEach((_,i)=>$('#rating'+i).onchange=calc);
   $('#saveAssessment').onclick=()=>{P.assessment(r.id,values(),$('#assessmentNotes').value);setStatus($('#assessmentStatus'),'Assessment recorded. '+localMsg());};calc();
  }
  selector.onchange=()=>{history.replaceState(null,'','#'+selector.value);draw();};draw();
 }
 function renderTeacher(){
  const root=$('#teacherPlan');if(!root)return;
  const sel=$('#planSelect');sel.innerHTML=teaching.plans.map((p,i)=>'<option value="'+i+'">'+E(p.level+' · '+p.title)+'</option>').join('');
  function draw(){
   const p=teaching.plans[+sel.value],r=teaching.rubrics.find(x=>x.id===p.rubric),modules=p.modules.map(byId);
   root.innerHTML='<header class="print-head"><h1>'+E(p.title)+'</h1><p>'+E(p.level)+' · '+p.minutes+' minutes</p></header><p><b>Resources:</b> '+E(p.resources)+'</p><h2>Learning outcomes</h2>'+list(modules.map(m=>m.objectives[0]))+'<h2>Teaching sequence</h2><table><thead><tr><th>Time</th><th>Teaching / learning activity</th></tr></thead><tbody>'+p.segments.map(x=>'<tr><td>'+E(x[0])+'</td><td>'+E(x[1])+'</td></tr>').join('')+'</tbody></table><h2>Differentiation and evidence</h2><p>Offer a slower tempo, an isolated position, silent practice or a tutor demonstration when needed. For extension, ask the learner to explain decisions or compare supplied material without adding copyrighted note transcriptions.</p><p><b>Evidence:</b> observed practice, completed worksheet, short self-owned recording or reflection.</p><h2>Assessment criteria · '+E(r.title)+'</h2><table><thead><tr><th>Criterion</th><th>Observable evidence</th><th>Score 0–3</th></tr></thead><tbody>'+r.criteria.map(x=>'<tr><td>'+E(x[0])+'</td><td>'+E(x[1])+'</td><td>_____</td></tr>').join('')+'</tbody></table><p>0 Not yet attempted · 1 Emerging · 2 Developing · 3 Consistent. Tutor feedback: _______________________</p><h2>Linked modules</h2><div class="link-row no-print">'+modules.map(m=>'<a class="link-pill" href="'+modLink(m.id)+'">'+E(m.title)+' →</a>').join('')+'</div>';
  }
  sel.onchange=draw;draw();
  const ws=$('#worksheetSelect');ws.innerHTML=teaching.modules.map(m=>'<option value="'+m.id+'">'+E(m.level+' · '+m.title)+'</option>').join('');
  function worksheet(){const m=byId(ws.value)||teaching.modules[0],key=$('#answerKey').checked;
   $('#worksheet').innerHTML='<header class="print-head"><h1>Worksheet · '+E(m.title)+'</h1><p>Name: ___________________________ Date: ______________</p></header><h2>Objectives</h2>'+list(m.objectives)+'<h2>Practical task</h2><p>'+E(m.task)+'</p><p>Evidence to record: '+E(m.evidence)+'</p><h2>Knowledge questions</h2>'+m.questions.map((q,i)=>'<div class="worksheet-question"><b>'+(i+1)+'. '+E(q.prompt)+'</b>'+q.options.map((v,j)=>'<p>□ '+E(v)+'</p>').join('')+(key?'<div class="answer-key"><b>Answer:</b> '+E(q.options[q.answer])+' — '+E(q.explanation)+'</div>':'')+'</div>').join('')+'<h2>Reflection</h2><p>What worked well?</p><div class="writing-lines"></div><p>Next improvement:</p><div class="writing-lines"></div>';
  }
  ws.onchange=worksheet;$('#answerKey').onchange=worksheet;worksheet();
  function print(id){document.body.classList.add('print-only');document.getElementById(id).classList.add('print-target');window.print();document.body.classList.remove('print-only');document.getElementById(id).classList.remove('print-target');}
  $('#printPlan').onclick=()=>print('teacherPlan');$('#printWorksheet').onclick=()=>print('worksheet');
 }
 function renderChords(){
  const root=$('#chordCards');if(!root)return;const C=D.chords,notes=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  const tn=$('#chordTuning'),rt=$('#chordRoot'),ql=$('#chordQuality');
  tn.innerHTML=C.tunings.map(t=>'<option value="'+t.id+'">'+E(t.name)+' · '+E(t.strings.join(' '))+'</option>').join('');
  rt.innerHTML=notes.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');
  ql.innerHTML=C.qualities.map(q=>'<option value="'+q.id+'">'+q.name+'</option>').join('');
  tn.value=C.tunings.some(t=>t.id===qs.get('tuning'))?qs.get('tuning'):'open-g';rt.value='7';ql.value='maj';
  const noteName=n=>notes[(n+120)%12];
  function draw(){
   const t=C.tunings.find(x=>x.id===tn.value),r=+rt.value,q=C.qualities.find(x=>x.id===ql.value),shapes=C.chords[t.id+':'+r+':'+q.id],title=notes[r]+q.suffix;
   $('#chordTitle').textContent=title+' · '+t.name;$('#toneList').textContent='Chord tones: '+q.intervals.map(i=>noteName(r+i)).join(' · ')+' | Intervals: '+q.intervals.join(', ')+' semitones.';
   root.innerHTML=shapes.map((s,k)=>{
    const positives=s.frets.filter(f=>f>0),lo=Math.min(...positives,4),start=positives.length&&Math.min(...positives)>4?Math.min(...positives):1,end=Math.max(start+3,...positives);
    const shape=s.frets.map(f=>f<0?'X':f).join(' – '),names=s.frets.map((f,i)=>f<0?'—':noteName(t.midi[i]+f)),rows=Array.from({length:end-start+1},(_,i)=>start+i);
    return '<article class="card chord-shape"><div class="path-title"><h3>Voicing '+(k+1)+'</h3>'+label(s.slide?'Straight slide/barre option':'Fretted / selective voicing')+'</div><p class="shape-text">'+shape+'</p><table class="chord-diagram" aria-label="'+E(title+' voicing, strings low to high '+shape)+'"><thead><tr><th>String</th>'+t.strings.map((n,i)=>'<th>'+E(n)+'<small>'+(6-i)+'</small></th>').join('')+'</tr><tr><th>Open/mute</th>'+s.frets.map(f=>'<td class="'+(f===0?'open-mark':f<0?'muted-mark':'')+'">'+(f===0?'○':f<0?'×':'–')+'</td>').join('')+'</tr></thead><tbody>'+rows.map(f=>'<tr><th>'+f+'</th>'+s.frets.map(v=>'<td class="'+(v===f?'dot-cell':'')+'">'+(v===f?'●':'')+'</td>').join('')+'</tr>').join('')+'</tbody><tfoot><tr><th>Pitch</th>'+names.map(n=>'<td>'+E(n)+'</td>').join('')+'</tr></tfoot></table><p class="small">Lowest sounding pitch: '+noteName(s.bass)+'. '+(s.slide?'Mute X strings; the sounding positions share the same fret.':'Use fretting and selective muting; this is not necessarily playable with one straight slide.')+'</p></article>';
   }).join('');
   const home={'open-g':7,'open-d':2,'open-d-minor':2,'open-e':4,'open-a':9,standard:4}[t.id],qual=t.id==='open-d-minor'?'minor':'major';
   $('#tuningHarmony').textContent='Reference tonic: '+notes[home]+' '+qual+'. '+(t.id==='standard'?'Standard tuning does not produce an open major/minor triad across all six strings.':'The open tuning is a '+qual+' chord; straight-slide transpositions retain that chord quality.')+' For major-key I–IV–V harmony in this tonic: '+[0,5,7].map(i=>noteName(home+i)).join(' · ')+'. These are untimed chord locations, not a song arrangement.';
  }
  tn.onchange=()=>{rt.value=String({'open-g':7,'open-d':2,'open-d-minor':2,'open-e':4,'open-a':9,standard:4}[tn.value]);ql.value=tn.value==='open-d-minor'?'min':'maj';draw()};rt.onchange=ql.onchange=draw;if(tn.value==='open-d-minor')ql.value='min';rt.value=String({'open-g':7,'open-d':2,'open-d-minor':2,'open-e':4,'open-a':9,standard:4}[tn.value]);if(qs.has('root')&&/^\d+$/.test(qs.get('root'))&&+qs.get('root')>=0&&+qs.get('root')<12)rt.value=String(+qs.get('root'));if(C.qualities.some(q=>q.id===qs.get('quality')))ql.value=qs.get('quality');draw();
 }
 function renderEquipment(){
  const root=$('#equipmentComparison');if(!root)return;
  const a=$('#equipmentA'),b=$('#equipmentB'),fam=D.equipment.families;
  for(const select of [a,b])select.innerHTML=fam.map(x=>'<option value="'+x.id+'">'+E(x.name)+'</option>').join('');b.value='tricone';
  const fields=[['construction','Construction'],['tone','Typical character'],['sustain','Attack / decay'],['slide','Traditional bottleneck suitability'],['check','Inspection and setup'],['use','Useful context'],['tradeoff','Trade-off']];
  function draw(){const x=fam.find(v=>v.id===a.value),y=fam.find(v=>v.id===b.value);root.innerHTML='<table class="compare-table"><thead><tr><th>Consideration</th><th>'+E(x.name)+'</th><th>'+E(y.name)+'</th></tr></thead><tbody>'+fields.map(([k,n])=>'<tr><th>'+E(n)+'</th><td>'+E(x[k])+'</td><td>'+E(y[k])+'</td></tr>').join('')+'<tr><th>Further information</th>'+[x,y].map(z=>'<td>'+(z.source?'<a href="'+E(z.source)+'" target="_blank" rel="noopener noreferrer">Maker reference ↗</a>':'Compare instrument specifications from the manufacturer.')+'</td>').join('')+'</tr></tbody></table>';}
  a.onchange=b.onchange=draw;draw();
  $('#slideComparison').innerHTML='<table><thead><tr><th>Material</th><th>Attack</th><th>Weight</th><th>Fit and care</th><th>Context</th></tr></thead><tbody>'+D.equipment.slides.map(s=>'<tr><th>'+E(s.material)+'</th><td>'+E(s.attack)+'</td><td>'+E(s.weight)+'</td><td>'+E(s.fit)+'. '+E(s.care)+'</td><td>'+E(s.context)+'</td></tr>').join('')+'</tbody></table>';
  $('#brackets').innerHTML=D.equipment.brackets.map(b=>'<article class="study-card"><h3>'+E(b.name)+'</h3><strong>'+E(b.range)+'</strong><p>'+E(b.priority)+'</p><a href="guitar-buying-guide.html">Open buying guide →</a></article>').join('');
  $('#selectorAdvice').onclick=()=>{const style=$('#playingGoal').value,context=$('#playingContext').value;const candidates=style==='direct'?['Single-cone biscuit resonator','6-string acoustic']:style==='sustain'?['Tricone','Round-neck spider resonator']:style==='double'?['12-string acoustic','6-string acoustic']:['Electric blues guitar','Round-neck resonator'];$('#adviceResult').textContent='Compare '+candidates.join(' and ')+'. '+(context==='quiet'?'For quiet practice, electric through headphones at comfortable volume or restrained acoustic playing may suit.':context==='stage'?'For ensemble work, check pickup output, amplification and feedback control.':'For solo acoustic work, compare unamplified projection and response.')+' Check fit, neck type, action and budget in person. This is a guide, not a live stock recommendation.';};
 }
 function historyCard(h){
  return '<article class="card history-card"><div class="history-intro">'+label(h.era)+'<h3><a href="'+artLink(h.slug)+'">'+E(name(h.slug))+'</a></h3><p>'+E(h.focus)+'</p></div><ol class="milestones">'+h.milestones.map(m=>'<li><strong>'+E(m.date)+'</strong><p>'+E(m.text)+' <a class="small" href="'+E(h.sources[m.source].url)+'" target="_blank" rel="noopener noreferrer">Source ↗</a></p></li>').join('')+'</ol>'+(h.note?'<p class="small muted">'+E(h.note)+'</p>':'')+'</article>';
 }
 function renderHistory(){
  const root=$('#historyTimeline');if(!root)return;const sel=$('#eraFilter'),search=$('#historySearch');
  sel.innerHTML='<option value="all">All eras</option>'+D.history.eras.map(x=>'<option>'+E(x)+'</option>').join('');
  const draw=()=>{const term=search.value.trim().toLowerCase(),records=D.history.profiles.filter(h=>(sel.value==='all'||h.era===sel.value)&&(name(h.slug)+' '+h.focus+' '+h.milestones.map(m=>m.text).join(' ')).toLowerCase().includes(term)).sort((a,b)=>a.start-b.start);
   root.innerHTML=records.length?records.map(historyCard).join(''):'<p>No artists match those filters.</p>';
   $('#historyCount').textContent=records.length+' artist profiles';
  };search.oninput=sel.onchange=draw;draw();
  $('#influenceConnections').innerHTML=D.history.connections.map(c=>'<article class="card connection"><span class="tag">'+E(c.type)+'</span><div class="relationship"><a href="'+artLink(c.from)+'">'+E(name(c.from))+'</a><span aria-hidden="true">'+(c.type.startsWith('Collaboration')?'↔':'→')+'</span><a href="'+artLink(c.to)+'">'+E(name(c.to))+'</a></div><p>'+E(c.detail)+'</p><a class="small" href="'+E(c.source.url)+'" target="_blank" rel="noopener noreferrer">'+E(c.source.label)+' ↗</a></article>').join('');
 }
 function attachArtist(){
  const detail=$('#artistDetail');if(!detail)return;const slug=artists.some(x=>x.slug===qs.get('artist'))?qs.get('artist'):artists[0].slug,h=D.history.profiles.find(x=>x.slug===slug);
  if(!h)return;
  const observer=new MutationObserver(add);function add(){if(!detail.children.length||$('#expandedHistory'))return;observer.disconnect();const el=document.createElement('section');el.id='expandedHistory';el.innerHTML='<h2>Historical milestones and documented connections</h2>'+historyCard(h)+'<div class="link-row">'+D.history.connections.filter(c=>c.from===slug||c.to===slug).map(c=>'<a class="link-pill" href="'+artLink(c.from===slug?c.to:c.from)+'">'+E(name(c.from===slug?c.to:c.from)+' · '+c.type)+' →</a>').join('')+'</div><p><a href="influence-timeline.html">Explore the full influence timeline →</a></p>';detail.append(el);}
  observer.observe(detail,{childList:true});add();
 }
 function attachLesson(){
  const root=$('#lessonTeaching');if(!root)return;const l=lessons.find(x=>x.id===qs.get('lesson'))||lessons.find(x=>x.id==='open-g-slide-study-01'),isFoundation=!l.events;
  const objectives=l.recordingAligned?['Listen to the included original practice recording.','Follow the estimated target timing and practise clean attack and damping.','If marked, use the pinky slide above the fretwire and index damping toward the nut.']:l.objectives|| (isFoundation?[l.detail,'Complete the steps and demonstrate clean technique.']:[l.description||'Follow the supplied study accurately.','Use the player at a consistent tempo; check attack, damping and pitch arrival.',l.approximate?'Treat the cursor as approximate practice pacing, not a verified transcription.':'Follow the existing event timing; use the marked slide or note targets as supplied.']);
  const choices=['Open G','Open D','Open D minor','Standard','Open E','Open A'];
  const tuning=l.tuning.startsWith('Standard')?'Standard':choices.find(x=>l.tuning.startsWith(x))||l.tuning;
  const actualTuning=l.tuning.startsWith('Open D minor')?'Open D minor':tuning;
  let opts=actualTuning==='Open G'?['Open D','Open G','Standard']:actualTuning==='Open D'?['Open G','Open D minor','Open D']:actualTuning==='Open D minor'?['Open D minor','Open G','Open D']:actualTuning==='Standard'?['Open A','Standard','Open D']:actualTuning==='Open E'?['Open D','Open E','Open G']:['Standard','Open A',l.tuning];
  const questions=l.recordingAligned?[{prompt:'What does this recording contain?',options:['An original generated practice phrase','A protected recording by the named artist','A verified historical transcription'],answer:0,explanation:'The audio is a new original generated instructional clip, not an artist recording.'},{prompt:'How should the tablature be used?',options:['As an exact verified fingering','As an estimated pitch-target guide; check by listening','As a reason to force the slide onto the fret'],answer:1,explanation:'The source has estimated pitch targets and playable suggested positions. Listen and use light contact.'}]:l.artist?[
 {prompt:"Which of these is the technique priority in this written lesson?",options:[l.objectives[0],"Play a replica of the recording from memory","Turn up the amplifier to cover string noise"],answer:0,explanation:l.detail},
 {prompt:"What are the two playable related studies?",options:["Transcriptions of the named musician","Previously archived Academy practice tabs used for technique transfer","Verified performances by the named musician"],answer:1,explanation:"Use the studies to apply a broad technical idea; the named recordings remain listening references."}
 ]:isFoundation?[
   {prompt:'Which activity is the main priority of this lesson?',options:[l.title,'Increasing speed without control','Changing to lap playing'],answer:0,explanation:l.detail},
   {prompt:'How should you check practical control?',options:['By amplifier volume alone','Use careful listening, repeat slowly, and assess the task','By a badge without practice'],answer:1,explanation:'Listen to your own playing; a quiz alone does not prove technique.'}
  ]:[
   {prompt:'Which tuning family is used by this study?',options:opts,answer:opts.indexOf(actualTuning),explanation:'The study is labelled '+l.tuning+'. Verify the physical guitar strings before playing.'},
   l.approximate?{prompt:'How should the text-tab cursor timing be interpreted?',options:['A verified recording transcription','An approximate guide for practice','A guarantee of the artist’s exact rhythm'],answer:1,explanation:'Recovered text tabs retain approximate pacing rather than measured timing.'}:{prompt:'What is the most useful way to practise a difficult marked slide or note?',options:['Play as fast as possible','Skip the target note','Start slowly; check pitch, damping and the stated target'],answer:2,explanation:'The target, light contact and clean damping matter more than speed.'}
  ];
  const s=P.get();root.innerHTML='<h2>Learning objectives and self-check</h2>'+list(objectives)+'<section class="card"><h3>Lesson knowledge check</h3>'+quizHTML(questions,'lessonq')+'<div class="transport"><button id="gradeLesson">Check answers</button><button class="secondary" id="practiseLesson">Mark practice attempted</button><a class="button secondary" href="progress.html">My progress</a></div><p id="lessonTeachStatus" role="status">'+(s.checks[l.id]?'Best quiz '+s.checks[l.id].score+'/2. ':'')+(s.lessons[l.id]?.practised?'Practice recorded.':'')+'</p></section>';
  $('#gradeLesson').onclick=()=>{const r=grade(questions,'lessonq');if(r.missing){$('#lessonTeachStatus').textContent='Answer both questions.';return;}P.check(l.id,r.score);$('#lessonTeachStatus').textContent='Score '+r.score+'/2. '+localMsg();};
  $('#practiseLesson').onclick=()=>{P.practice(l.id);$('#lessonTeachStatus').textContent='Practice attempt recorded. '+localMsg();};
 }
 renderPaths();renderModule();renderProgress();renderAssessments();renderTeacher();renderChords();renderEquipment();renderHistory();attachArtist();attachLesson();
})();
