'use strict';
(()=>{
 const A=window.BGAAccess12,$=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tunings=window.BGA_HARMONY_DATA?.tunings||[],query=new URLSearchParams(location.search);
 const options=(arr)=>arr.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name||x.title)+'</option>').join('');
 function download(name,text,type='text/plain'){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const status=(id,message)=>{$(id).textContent=message};
 if($('bgaReaderSelect')){
  const data=window.BGA_DATA,interactive=data['data/interactive-lessons.json'],written=data['data/lessons.json'],all=[...interactive.map(x=>({...x,type:'tab'})),...written.map(x=>({...x,type:'written'}))];
  const type=$('bgaReaderType'),tune=$('bgaReaderTuning'),search=$('bgaReaderSearch'),select=$('bgaReaderSelect');
  tune.innerHTML='<option value="">All tunings</option>'+options(tunings.map(t=>({id:t.name,name:t.name})));
  if(query.get('tuning')&&tunings.some(t=>t.name===query.get('tuning')))tune.value=query.get('tuning');
  if(query.get('type')==='written')type.value='written';
  let current,rows=[],index=0;
  function position(){if(!current)return;const r=rows[index];$('bgaReaderPrevious').disabled=index===0||!r;$('bgaReaderNext').disabled=index>=rows.length-1||!r;$('bgaReaderJump').value=String(index+1);$('bgaReaderJump').max=String(rows.length||1);$('bgaReaderJump').disabled=!r;
   $('bgaReaderCurrent').textContent=r?'Event '+(index+1)+' of '+rows.length+' · '+r.position+' · '+r.notes.join('; ')+(r.label?' · '+r.label:''):'No events available';
   document.querySelectorAll('#bgaReaderList > li').forEach((el,i)=>{if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
  }
  function show(){current=all.find(x=>x.id===select.value);$('bgaReaderContent').hidden=!current;if(!current)return;
   index=0;rows=current.type==='tab'?A.studyRows(current):(current.steps||[]).map((s,i)=>({position:'Step '+(i+1),duration:'Self-paced',notes:[s],label:''}));
   $('bgaReaderTitle').textContent=current.title;$('bgaReaderDescription').textContent=current.description||current.detail||'';$('bgaReaderMeta').textContent=current.tuning+(current.stringsLowToHigh?' · Strings 6 to 1: '+current.stringsLowToHigh.join(' '):'');
   $('bgaReaderSource').textContent=current.source||'Existing Academy written lesson.';
   $('bgaReaderTips').innerHTML=(current.practiceTips||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
   $('bgaReaderList').innerHTML=rows.map(r=>'<li><strong>'+esc(r.position)+'</strong> · '+esc(r.duration)+'<ul>'+r.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>'+(r.label?'<p>'+esc(r.label)+'</p>':'')+'</li>').join('');
   $('bgaReaderPlayer').href='interactive-lesson.html?lesson='+encodeURIComponent(current.id);
   $('bgaReaderPlayer').hidden=current.type==='written';position();
  }
  function filter(preferred){const q=search.value.trim().toLowerCase(),t=tune.value.toLowerCase();let results=all.filter(x=>(!type.value||x.type===type.value)&&(!t||String(x.tuning).toLowerCase().includes(t))&&(!q||(x.title+' '+x.tuning+' '+(x.description||x.detail||'')).toLowerCase().includes(q)));
   select.innerHTML=options(results);if(results.some(x=>x.id===preferred))select.value=preferred;status('bgaReaderCount',results.length+' of '+all.length+' studies and written lessons');show();
  }
  [type,tune,search].forEach(e=>e.addEventListener(e===search?'input':'change',()=>filter(select.value)));select.addEventListener('change',show);
  $('bgaReaderPrevious').addEventListener('click',()=>{if(index>0){index--;position()}});$('bgaReaderNext').addEventListener('click',()=>{if(index<rows.length-1){index++;position()}});
  $('bgaReaderJump').addEventListener('change',e=>{index=Math.max(0,Math.min(rows.length-1,Math.trunc(Number(e.target.value)||1)-1));position()});
  $('bgaReaderPrint').addEventListener('click',()=>window.print());$('bgaReaderExport').addEventListener('click',()=>{if(current)download(current.id+'-text.txt',[current.title,current.tuning,current.source||'',...rows.map(r=>r.position+' | '+r.duration+'\n'+r.notes.join('\n')+(r.label?'\n'+r.label:'')),...(current.practiceTips||[])].join('\n\n'))});
  filter(query.get('lesson'));
 }
 if($('bgaPlanTuning')){
  const key='bga:student-plan:v12';let state=A.planState(A.read(window,key,{}));
  const tune=$('bgaPlanTuning'),minutes=$('bgaPlanMinutes'),level=$('bgaPlanLevel'),approach=$('bgaPlanApproach'),notes=$('bgaPlanNotes');
  tune.innerHTML=options(tunings.map(t=>({id:t.name,name:t.name})));
  function save(){status('bgaPlanStatus',A.write(window,key,state)?'Saved on this device. '+state.done.length+' of 3 tasks complete.':'Storage unavailable. Export your plan to keep it.')}
  function render(){tune.value=tunings.some(t=>t.name===state.settings.tuning)?state.settings.tuning:'Open G';minutes.value=String(state.settings.minutes);level.value=state.settings.level;approach.value=state.settings.approach;notes.value=state.notes;
   $('bgaPlanTasks').innerHTML=A.planTasks(state.settings).map((t,i)=>'<div class="bga-task"><input type="checkbox" id="bgaTask'+i+'" '+(state.done.includes(i)?'checked':'')+'><div><label for="bgaTask'+i+'"><strong>'+esc(t.title)+' · '+t.minutes+' min</strong></label><p>'+esc(t.description)+' <a href="'+esc(t.href)+'">Open resource</a></p></div></div>').join('');
   [0,1,2].forEach(i=>$('bgaTask'+i).addEventListener('change',e=>{state.done=state.done.filter(x=>x!==i);if(e.target.checked)state.done.push(i);save()}));
   status('bgaPlanStatus',state.done.length+' of 3 tasks complete.');
  }
  $('bgaPlanBuild').addEventListener('click',()=>{state.settings=A.planPrefs({tuning:tune.value,minutes:minutes.value,level:level.value,approach:approach.value});state.done=[];render();save()});
  notes.addEventListener('input',()=>{state.notes=notes.value.slice(0,4000);save()});$('bgaPlanReset').addEventListener('click',()=>{state.done=[];render();save()});
  $('bgaPlanExport').addEventListener('click',()=>download('blues-study-plan.json',JSON.stringify({version:1,plan:state},null,2),'application/json'));
  $('bgaPlanImport').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>25000)throw Error('File is too large');const imported=A.importPlan(JSON.parse(await file.text()));if(!tunings.some(t=>t.name===imported.settings.tuning))throw Error('Unknown tuning');state=imported;render();save()}catch(err){status('bgaPlanStatus','Import not applied: '+err.message)}e.target.value=''});
  render();
 }
 if($('bgaWorksheetTuning')){
  const tune=$('bgaWorksheetTuning'),skill=$('bgaWorksheetSkill'),answers=$('bgaWorksheetAnswers');tune.innerHTML=options(tunings);tune.value='open-g';let qs=[];
  function render(){const t=tunings.find(t=>t.id===tune.value)||tunings[0];qs=A.worksheet(t,skill.value);$('bgaWorksheetTitle').textContent=t.name+' · '+skill.selectedOptions[0].textContent;$('bgaWorksheetStrings').textContent='Strings 6–1: '+t.strings.join(' ');$('bgaWorksheetList').innerHTML=qs.map(q=>'<li>'+esc(q.question)+'<div class="bga-writing" aria-hidden="true"></div></li>').join('');$('bgaWorksheetKey').innerHTML=qs.map(q=>'<li>'+esc(q.answer)+'</li>').join('');$('bgaWorksheetKeyBox').hidden=!answers.checked}
  [tune,skill,answers].forEach(e=>e.addEventListener('change',render));$('bgaWorksheetPrint').addEventListener('click',()=>window.print());$('bgaWorksheetExport').addEventListener('click',()=>download('blues-theory-worksheet.txt',[$('bgaWorksheetTitle').textContent,$('bgaWorksheetStrings').textContent,...qs.map((q,i)=>(i+1)+'. '+q.question+'\n________________'),...(answers.checked?['Answer key',...qs.map((q,i)=>(i+1)+'. '+q.answer)]:[])].join('\n\n')));render();
 }
 if($('bgaGlossarySearch')){
  const cards=Array.from(document.querySelectorAll('[data-bga-term]')),input=$('bgaGlossarySearch'),cat=$('bgaGlossaryCategory');
  function filter(){const q=input.value.trim().toLowerCase();let count=0;for(const c of cards){c.hidden=!(c.textContent.toLowerCase().includes(q)&&(!cat.value||c.dataset.bgaTerm===cat.value));if(!c.hidden)count++}status('bgaGlossaryCount',count+' of '+cards.length+' terms')}
  input.addEventListener('input',filter);cat.addEventListener('change',filter);filter();
 }
 if($('bgaOfflineCheck')){
  $('bgaOfflineCheck').addEventListener('click',async()=>{const button=$('bgaOfflineCheck');button.disabled=true;status('bgaOfflineStatus','Checking cached resources…');$('bgaOfflineMissing').textContent='';
   try{if(!('serviceWorker'in navigator)||!('caches'in window))throw Error('This browser or connection does not support offline caching. Use HTTPS or localhost.');
    const registration=await navigator.serviceWorker.getRegistration();if(!registration?.active)throw Error('No active service worker yet. Visit the site online, wait and reload.');
    const manifest=window.BGAOffline12,cacheName='bga-stage7-'+registration.scope+'-'+manifest.version;
    if(!(await caches.keys()).includes(cacheName))throw Error('Current release cache not installed yet. Reload online after the update.');
    const cache=await caches.open(cacheName),missing=(await Promise.all(manifest.files.map(async path=>(await cache.match(new URL(path,registration.scope)))?null:path))).filter(Boolean);
    status('bgaOfflineStatus',(manifest.files.length-missing.length)+' of '+manifest.files.length+' local resources cached. '+(missing.length?'Some resources are missing. Download the full offline pack or open resources online, then check again.':'All listed resources are cached. External media still needs internet.'));
    $('bgaOfflineMissing').textContent=missing.length?'Missing: '+missing.join(', '):'';
   }catch(e){status('bgaOfflineStatus',e.message)}finally{button.disabled=false}
  });
 }
})();
