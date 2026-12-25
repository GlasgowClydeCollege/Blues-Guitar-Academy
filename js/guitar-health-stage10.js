(()=>{'use strict';
const C=window.BGASetup,$=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opts=(o,fn)=>Object.entries(o).map(([id,v])=>'<option value="'+esc(id)+'">'+esc(fn(v))+'</option>').join('');
$('diagFamily').innerHTML=opts(C.FAMILIES,x=>x.name);$('diagFamily').value=Object.hasOwn(C.FAMILIES,q.get('family'))?q.get('family'):'biscuit';
$('diagSymptom').innerHTML=opts(C.sym,x=>x.name);$('diagSymptom').value=Object.hasOwn(C.sym,q.get('symptom'))?q.get('symptom'):'slideClatter';
function draw(){const family=$('diagFamily').value,d=C.diagnose(family,$('diagSymptom').value,$('diagDanger').checked);$('diagOutput').innerHTML='<article class="setup-diag-result '+d.level+'"><h3>'+esc(d.title)+'</h3><p>'+esc(d.reason)+'</p><ol>'+d.checks.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p><strong>Next step:</strong> '+esc(d.refer)+'</p><p class="small">'+esc(d.family)+'</p></article>';
 $('diagMeasure').hidden=d.level==='stop';$('diagMeasure').href='setup-lab.html?'+new URLSearchParams({family});$('diagLog').href='service-log.html?'+new URLSearchParams({family,event:'inspection'});
}
for(const id of ['diagFamily','diagSymptom','diagDanger'])$(id).onchange=draw;
let index=0,score=0,answered=false;
function display(){const q=C.QUIZ[index];if(!q){$('quizCounter').textContent='Completed · '+score+' / '+C.QUIZ.length+' correct';$('quizPrompt').textContent='Knowledge check complete';$('diagAnswers').innerHTML='';$('diagFeedback').textContent='Review the care guide and repeat the check whenever useful.';$('diagNext').disabled=true;return;}
 answered=false;$('quizCounter').textContent='Question '+(index+1)+' of '+C.QUIZ.length+' · '+score+' correct';$('quizPrompt').textContent=q[0];$('diagFeedback').textContent='Select the best answer.';$('diagFeedback').className='setup-status';
 $('diagAnswers').innerHTML=q[1].map((x,i)=>'<button type="button" data-answer="'+i+'">'+esc(x)+'</button>').join('');$('diagNext').disabled=true;$('diagNext').textContent=index===C.QUIZ.length-1?'Finish':'Next question';
 $('diagAnswers').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const ok=b.dataset.answer===q[2];if(ok)score++;$('diagAnswers').querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.dataset.answer===q[2])x.classList.add('correct');else if(x===b)x.classList.add('incorrect');});$('diagFeedback').className='setup-status '+(ok?'success':'error');$('diagFeedback').textContent=(ok?'Correct. ':'Not quite. ')+q[3];$('quizCounter').textContent='Question '+(index+1)+' of '+C.QUIZ.length+' · '+score+' correct';$('diagNext').disabled=false;});
}
$('diagNext').onclick=()=>{if(answered){index++;display()}};$('diagRestart').onclick=()=>{index=0;score=0;display()};
draw();display();
})();
