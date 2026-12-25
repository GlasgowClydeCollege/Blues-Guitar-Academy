(()=>{'use strict';
const H=window.BGAHarmony,D=window.BGA_HARMONY_DATA,$=s=>document.getElementById(s),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const selected=H.keyInfo(q.has('fifths')&&/^-?\d+$/.test(q.get('fifths'))?+q.get('fifths'):1,q.get('mode')==='minor'),tuning=D.tunings.find(t=>t.id===q.get('tuning'))||D.tunings[1];
const shuffle=a=>{const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
function question(topic,prompt,answer,wrong,explain){return {topic,prompt,answer,choices:shuffle([answer,...shuffle([...new Set(wrong.filter(x=>x!==answer))]).slice(0,3)]),explain};}
const others=(note,minor=false)=>H.NAMES.filter(n=>H.pc(n)!==H.pc(note)).map(n=>n+(minor?'m':''));
const noteChoices=n=>others(n);
const K=k=>k.tonic+(k.minor?' minor':' major');
const mkQuestions=k=>{
 const c=H.blues(k.tonic,k.minor,true),r=H.rels(k),major=H.keyInfo(k.fifths,false),minor=H.keyInfo(k.fifths,true),fourth=k.scale[3].name,fifth=k.scale[4].name,dom=H.chord(k.tonic,'7'),triad=H.chord(k.tonic,'maj'),b3=H.degreeSpell(k.tonic,3,2);
 const signatureChoices=['No sharps or flats',...Array.from({length:7},(_,i)=>[i+1+' sharp'+(i?'s':''),i+1+' flat'+(i?'s':'')]).flat()];
 return [
 question('circle','Which minor key shares the key signature of '+major.major+' major?',major.relativeMinor+'m',others(major.relativeMinor,true),'The relative minor is scale degree 6 of the major scale; both use the same key signature.'),
 question('circle','Which major key shares the key signature of '+minor.relativeMinor+' minor?',minor.major,noteChoices(minor.major),'The relative major is a minor third above the minor tonic.'),
 question('circle','What is the key signature of '+K(k)+'?',k.signatureText,signatureChoices,k.signature.length?'The signature contains '+k.signature.join(', ')+'.':'This signature has no sharps or flats.'),
 question('circle','One clockwise fifth from '+k.tonic+' goes to which sounding root?',fifth,noteChoices(fifth),'Clockwise moves up a perfect fifth (7 semitones); enharmonic spellings may differ.'),
 question('circle','One anticlockwise step from '+k.tonic+' goes to which sounding root?',fourth,noteChoices(fourth),'Anticlockwise moves up a perfect fourth (5 semitones).'),
 question('circle','Which key is parallel to '+K(k)+'?',k.tonic+(k.minor?' major':' minor'),[r.relative.tonic+(r.relative.minor?' minor':' major'),r.fourthName+(k.minor?' major':' minor'),r.fifthName+(k.minor?' major':' minor')],'Parallel keys have the same tonic but different major/minor mode.'),
 question('blues','In '+K(k)+' blues, what is the IV/iv root?',fourth,noteChoices(fourth),'IV is the fourth scale degree; a fifths wheel places it one step anticlockwise.'),
 question('blues','Which chord is the V7 in '+K(k)+' blues?',c[2].label,H.NAMES.filter(n=>H.pc(n)!==c[2].pc).map(n=>n+'7'),'A major or minor blues often uses a dominant seventh built on the fifth degree.'),
 question('blues','What chord quality is on I in a typical major blues seventh-chord framework?','Dominant seventh',['Major seventh','Minor seventh','Diminished seventh'],'I7, IV7 and V7 are dominant sevenths in a common major blues. A straight major barre does not include the flat seventh.'),
 question('blues','What is the extra note in '+dom.label+' compared with '+triad.label+' major?',dom.tones[3].name,noteChoices(dom.tones[3].name),'Dominant seventh is a major triad plus a flat seventh, 10 semitones above its root.'),
 question('blues','What is the common minor-blues tonic seventh chord on '+k.tonic+'?',k.tonic+'m7',[k.tonic+'maj7',k.tonic+'7',k.tonic+'dim7'],'A common minor blues uses i7 and iv7; the V7 may be major dominant.'),
 question('scales','What is the minor third above '+k.tonic+'?',b3,noteChoices(b3),'A minor third spans three semitones; it is scale degree ♭3 relative to the major scale.'),
 question('scales','Which notes form the major triad of '+k.tonic+'?',triad.tones.map(n=>n.name).join(' · '),['min','dim','aug'].map(quality=>H.chord(k.tonic,quality).tones.map(n=>n.name).join(' · ')),'A major triad contains root, major third and perfect fifth.'),
 question('scales','How many semitones separate a root and the flat fifth (blue note)?','6',['3','5','7'],'The minor blues scale is 1, ♭3, 4, ♭5, 5, ♭7. The flat fifth is six semitones above the root.'),
 question('scales','What is raised in harmonic minor compared with natural minor?','Scale degree 7',['Scale degree 3','Scale degree 4','Scale degree 6'],'Raising the seventh creates a leading tone and permits a major dominant.')
 ];
};
const tuningQ=[
 question('tuning','In open G with no capo, which fret gives the IV major triad?','Fret 5',['Fret 3','Fret 7','Fret 12'],'A straight slide five semitones above G creates a C major triad on the selected strings.'),
 question('tuning','In open D with no capo, which fret gives the V major triad?','Fret 7',['Fret 3','Fret 5','Fret 10'],'A is a perfect fifth above D; a straight slide at fret 7 gives an A major triad.'),
 question('tuning','What chord quality do all six open strings in open D minor produce?','D minor triad',['D major triad','D dominant seventh','D diminished triad'],'D–A–D–F–A–D contains D, F and A.'),
 question('tuning','Where should the pinky slide sit for an accurately pitched note?','Directly above the fret wire',['Between two frets','Behind the nut','Pressed hard against the fretboard'],'The slide is the string contact point. Position it above the fret wire using light contact.'),
 question('tuning','A capo on fret 2 in open G makes the open chord sound as which major key?','A',['G','F','B'],'The capo raises all strings two semitones, from G to A.'),
 question('tuning','Which extra note is required to make an open G major triad into G7?','F',['F♯','E','A'],'G7 contains G, B, D and F. A straight slide or open major barre does not supply F on its own.'),
 question('tuning','Which finger lightly damps the strings behind the pinky slide in the Academy technique?','Index finger',['Pinky with the slide','Picking-hand thumb only','No finger'],'The index finger on the nut side of the slide lightly damps unwanted string vibration.'),
 question('tuning','What does x mean in a chord diagram?','Mute or omit that string',['Fret 10','Play the open string','Play the string at fret 12'],'Select only the sounding strings in a shape, especially for a partial slide chord.'),
 question('tuning','In open E, the open strings form E major. What physical fret gives the octave E chord position?','Fret 12',['Fret 5','Fret 7','Fret 10'],'Twelve semitones make an octave; the same chord pitch classes repeat.'),
 question('tuning','A straight slide in open D minor is moved up 5 frets. Which triad results?','G minor',['G major','D major','A minor'],'Moving the complete D minor triad five semitones gives G minor, not a major chord.')
];
let queue=[],i=0,score=0,answered=false,finished=false,storageOK=true;
function load(k,fallback){try{return JSON.parse(localStorage.getItem(k)||'null')??fallback;}catch{storageOK=false;return fallback;}}
function save(k,data){try{localStorage.setItem(k,JSON.stringify(data));}catch{storageOK=false;}}
const bestKey='bga:harmony-quiz-best:v8',taskKey='bga:harmony-tasks:v8';
function best(){const record=load(bestKey,{}),key=$('quizTopic').value+':'+$('quizScope').value;return Number(record[key])||0;}
function makeQuiz(){
 let keys=$('quizScope').value==='current'?[selected]:$('quizScope').value==='gd'?[H.keyInfo(1,false),H.keyInfo(2,false),H.keyFor(7,true),H.keyFor(2,true)]:H.MAJOR.map((_,i)=>H.keyInfo(i-7,i%2===1));
 const topic=$('quizTopic').value,all=keys.flatMap(mkQuestions).concat(tuningQ),filtered=topic==='mixed'?all:all.filter(x=>x.topic===topic);
 const unique=new Map();shuffle(filtered).forEach(q=>{if(!unique.has(q.prompt))unique.set(q.prompt,q)});
 queue=[...unique.values()].slice(0,10);i=0;score=0;answered=false;finished=false;render();
}
function render(){
 const current=queue[i];$('quizBest').textContent=storageOK?'Best score for this topic/scope: '+best()+' correct. Saved on this device only.':'Progress is not persisted (local storage unavailable).';
 $('quizSelected').textContent='Selected key: '+K(selected)+' · '+tuning.name+'. Scope applies to key-based questions; technique questions may cover other tunings.';
 $('quizProgress').textContent=finished?'Quiz complete':'Question '+(i+1)+' of '+queue.length;$('quizScore').textContent='Score '+score+' / '+(finished?queue.length:i+(answered?1:0));$('quizBar').style.width=(100*(finished?queue.length:i+(answered?1:0))/queue.length)+'%';
 if(finished){$('quizQuestion').textContent='You scored '+score+' of '+queue.length;$('quizAnswers').innerHTML='';$('quizFeedback').textContent=score===queue.length?'Excellent. Try all keys or a different topic.':'Review the chord functions in the Circle and Harmony Lab, then try again.';$('quizNext').disabled=true;return;}
 $('quizQuestion').textContent=current.prompt;$('quizAnswers').innerHTML=current.choices.map((c,j)=>'<button data-answer="'+j+'">'+esc(c)+'</button>').join('');$('quizAnswers').querySelectorAll('button').forEach(b=>b.onclick=()=>answer(+b.dataset.answer));$('quizFeedback').textContent='Choose one answer.';$('quizNext').disabled=true;$('quizNext').textContent=i===queue.length-1?'Finish quiz →':'Next question →';
}
function answer(idx){if(answered||finished)return;const current=queue[i],given=current.choices[idx];answered=true;if(given===current.answer)score++;$('quizAnswers').querySelectorAll('button').forEach((b,j)=>{b.disabled=true;if(current.choices[j]===current.answer)b.classList.add('correct');else if(j===idx)b.classList.add('incorrect');});$('quizFeedback').textContent=(given===current.answer?'Correct. ':'Not quite. Correct answer: '+current.answer+'. ')+current.explain;$('quizScore').textContent='Score '+score+' / '+(i+1);$('quizBar').style.width=(100*(i+1)/queue.length)+'%';$('quizNext').disabled=false;}
$('quizNext').onclick=()=>{if(!answered||finished)return;if(i+1>=queue.length){finished=true;const record=load(bestKey,{}),key=$('quizTopic').value+':'+$('quizScope').value;record[key]=Math.max(Number(record[key])||0,score);save(bestKey,record);render();}else{i++;answered=false;render();}};
$('quizReset').onclick=makeQuiz;$('quizTopic').onchange=makeQuiz;$('quizScope').onchange=makeQuiz;
const tasks=[['circle-gd','Locate G and D on the circle','Name IV and V of each key without looking at the answer panel.'],['barre-g','Open G straight slide','Locate the open chord, fret 5 and fret 7. Check your pitch directly over the fret wires.'],['barre-d','Open D straight slide','Find D, G and A chord positions, muting unwanted strings behind the slide.'],['sevenths','Distinguish triad and seventh','Use the harmony lab to hear one major triad and one dominant seventh with the same root. Locate the extra note.'],['minor','Minor-blues harmony','Compare i, iv and V in open D minor. Identify why a minor barre cannot make a major V by itself.'],['transpose','Transpose chord functions','Choose a different tonic in the harmony lab. Identify corresponding I, IV and V roots, then locate them on your tuning.'],['neck','Find all root positions','Use the pitch map to find roots at two different fret positions on two different strings.'],['jam','Apply the key','Open a compatible backing-band style and practise recognizing I, IV and V by ear.']];
function drawTasks(){const done=load(taskKey,[]);$('practiceTasks').innerHTML=tasks.map(([id,title,description])=>'<label class="practice-task"><input type="checkbox" data-task="'+id+'" '+(done.includes(id)?'checked':'')+'><div><strong>'+esc(title)+'</strong><span>'+esc(description)+'</span></div></label>').join('');$('practiceTasks').querySelectorAll('input').forEach(c=>c.onchange=()=>{const current=new Set(load(taskKey,[]));c.checked?current.add(c.dataset.task):current.delete(c.dataset.task);save(taskKey,[...current]);drawTasks();});$('practiceSaved').textContent=done.filter(id=>tasks.some(t=>t[0]===id)).length+' of '+tasks.length+' tasks marked complete'+(storageOK?' · saved on this device.':' · storage unavailable.');}
if(q.has('fifths'))$('quizScope').value='current';makeQuiz();drawTasks();
})();
