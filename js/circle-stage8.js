(()=>{'use strict';
const H=window.BGAHarmony,D=window.BGA_HARMONY_DATA,$=s=>document.getElementById(s),q=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let fifths=q.has('fifths')&&/^-?\d+$/.test(q.get('fifths'))?H.keyInfo(+q.get('fifths')).fifths:1,minor=q.get('mode')==='minor';
if(D.tunings.some(t=>t.id===q.get('tuning')))$('circleTuning').value=q.get('tuning');
function key(f,m){return H.keyInfo(f,m);}
const posIndex=f=>H.mod(f,12);
function choose(f,m,focus){fifths=key(f,m).fifths;minor=m;render(focus);}
function drawCircle(){
 let html='';const current=posIndex(fifths),near=[H.mod(current-1,12),H.mod(current+1,12)];
 H.CIRCLE.forEach((original,i)=>{
  const f=posIndex(original)===current?fifths:original,k=key(f,false),angle=i*Math.PI/6-Math.PI/2;
  for(const m of [false,true]){const active=i===current&&m===minor,related=i===current&&m!==minor,adjacent=near.includes(i)&&m===minor,r=m?29:42.4;
   const x=(50+r*Math.cos(angle)).toFixed(2),y=(50+r*Math.sin(angle)).toFixed(2),title=m?k.relativeMinor+' minor':k.major+' major';
   const suffix=m?'m':'',label=esc((m?k.relativeMinor:k.major)+suffix),signature=f===0?'0':Math.abs(f)+(f>0?'♯':'♭');
   html+='<button type="button" class="circle-key '+(m?'minor-key':'major-key')+(active?' selected-key':'')+(related?' relative-key':'')+(adjacent?' adjacent-key':'')+'" style="--x:'+x+'%;--y:'+y+'%" data-fifths="'+f+'" data-minor="'+m+'" aria-label="'+esc(title+', '+k.signatureText)+'" aria-pressed="'+active+'">'+label+(m?'':'<small>'+signature+'</small>')+'</button>';
  }
 });
 $('circleButtons').innerHTML=html;
 $('circleButtons').querySelectorAll('button').forEach(b=>{
  b.onclick=()=>choose(+b.dataset.fifths,b.dataset.minor==='true',true);
  b.onkeydown=e=>{if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const m=b.dataset.minor==='true',i=H.mod(+b.dataset.fifths,12);if(e.key==='ArrowUp'||e.key==='ArrowDown')choose(+b.dataset.fifths,!m,true);else choose(H.CIRCLE[H.mod(i+(e.key==='ArrowRight'?1:-1),12)],m,true);};
 });
}
function render(focus=false){
 const k=key(fifths,minor),r=H.rels(k);
 $('circleMode').value=minor?'minor':'major';$('circleKey').innerHTML=H.MAJOR.map((_,i)=>{const x=key(i-7,minor);return '<option value="'+x.fifths+'">'+esc(x.tonic+(minor?' minor':' major')+' · '+x.signatureText)+'</option>';}).join('');$('circleKey').value=String(fifths);
 drawCircle();$('circleTonic').textContent=k.tonic+(minor?'m':'');$('circleSignature').textContent=k.signatureText;$('circleMinorMajor').textContent='Relative '+(minor?'major '+k.major:'minor '+k.relativeMinor+'m');
 $('keyTitle').textContent=k.tonic+(minor?' minor':' major');$('keySignatureLine').textContent='Key signature · '+k.signatureText;$('signatureNotes').innerHTML=(k.signature.length?k.signature:['All natural']).map(n=>'<span>'+esc(n)+'</span>').join('');
 $('scaleTitle').textContent=minor?'Natural minor scale':'Major scale';$('circleScale').innerHTML=k.scale.map(n=>'<span>'+esc(n.name)+'<small>'+esc(n.degree)+'</small></span>').join('');
 const relationships=[['Relative '+(minor?'major':'minor'),r.relative],['Parallel '+(minor?'major':'minor'),r.parallel],[minor?'iv · fourth':'IV · fourth',r.fourth],['V root · fifth',r.fifth]];
 $('circleRelated').innerHTML=relationships.map(([label,x])=>'<button data-fifths="'+x.fifths+'" data-minor="'+x.minor+'"><span>'+esc(label)+'</span><strong>'+esc(x.tonic+(x.minor?'m':''))+'</strong></button>').join('');
 $('circleRelated').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(+b.dataset.fifths,b.dataset.minor==='true'));
 $('circleBlues').innerHTML=H.blues(k.tonic,minor,true).map(c=>'<article><small>'+esc(c.roman)+'</small><strong>'+esc(c.label)+'</strong><small>'+esc(c.tones.map(n=>n.name).join(' · '))+'</small></article>').join('');
 $('circleBluesNote').textContent=minor?'Minor blues often uses i7 and iv7 with a major dominant V7 (raised seventh in the key). Other minor-blues forms also exist.':'In major blues I7, IV7 and V7 are common. I7 and IV7 are not diatonic seventh chords of the major scale.';
 const tuning=D.tunings.find(t=>t.id===$('circleTuning').value)||D.tunings[1],open={'open-g':[7,false],'open-d':[2,false],'open-d-minor':[2,true],'open-e':[4,false],'open-a':[9,false]}[tuning.id];
 $('circleBarres').textContent=open?(k.minor!==open[1]?'A straight slide in '+tuning.name+' gives '+(open[1]?'minor':'major')+' triads. Use selective notes or a fretted shape for the other chord quality.':('Straight slide triad positions in '+tuning.name+': I fret '+H.mod(k.pc-open[0])+', IV fret '+H.mod(k.pc+5-open[0])+', V '+(minor?'minor triad (not V7)':'major triad')+' fret '+H.mod(k.pc+7-open[0])+'.')):'Standard tuning has no common straight-across major or minor full chord; use the chord explorer for playable shapes.';
 const query=new URLSearchParams({fifths:String(fifths),mode:minor?'minor':'major',tuning:tuning.id});
 $('circleHarmony').href='harmony-lab.html?'+query.toString();$('circlePractice').href='harmony-practice.html?'+query.toString();
 try{history.replaceState(null,'','circle-of-fifths.html?'+query.toString());}catch{}
 if(focus)$('circleButtons').querySelector('[aria-pressed="true"]')?.focus();
}
$('circleKey').onchange=()=>choose(+$('circleKey').value,minor);$('circleMode').onchange=()=>{const target=H.keyFor(key(fifths,minor).pc,$('circleMode').value==='minor',key(fifths,minor).tonic);choose(target.fifths,target.minor)};
$('circleTuning').onchange=()=>render();$('circleG').onclick=()=>{$('circleTuning').value='open-g';choose(1,false)};$('circleD').onclick=()=>{$('circleTuning').value='open-d';choose(2,false)};
render();
})();
