'use strict';
(function(root,factory){
 const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api;
 else {root.BGAAccess12=api;api.apply(root.document.documentElement,api.read(root,'bga:accessibility:v12',api.defaults));}
})(typeof window!=='undefined'?window:globalThis,()=>{
 const defaults=Object.freeze({size:100,theme:'original',spacing:false,motion:'system',compact:false});
 const sizes=[100,115,130,150,175,200],themes=['original','light','dark','cream'];
 function prefs(x){x=x||{};return {size:sizes.includes(Number(x.size))?Number(x.size):100,theme:themes.includes(x.theme)?x.theme:'original',spacing:x.spacing===true,motion:x.motion==='reduce'?'reduce':'system',compact:x.compact===true}}
 function read(win,key,fallback){try{return JSON.parse(win.localStorage.getItem(key))??fallback}catch{return fallback}}
 function write(win,key,value){try{win.localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
 function apply(element,x){const p=prefs(x);element.dataset.bgaSize=String(p.size);element.dataset.bgaTheme=p.theme;element.dataset.bgaSpacing=String(p.spacing);element.dataset.bgaMotion=p.motion;element.dataset.bgaCompact=String(p.compact);return p}
 const num=n=>Number.isFinite(+n)?String(Math.round(+n*1000)/1000):'unspecified';
 function studyRows(lesson){return (lesson.events||[]).map((e,i)=>{
 const meter=lesson.beatsPerBar||4;
 const position=lesson.recordingAligned?'About '+num(e.at)+' seconds':lesson.approximate?'Guide step '+(i+1)+' (unmeasured)':'Bar '+(Math.floor(e.at/meter)+1)+', beat '+num(e.at%meter+1);
 const duration=lesson.recordingAligned?'About '+num(e.duration)+' seconds':lesson.approximate?'Timing not measured':num(e.duration)+' beats';
 const notes=(e.notes||[]).map(n=>{
 const s=Number(n.s),open=lesson.stringsLowToHigh?.[6-s], token=String(n.f??'unspecified');
 return 'String '+s+(open?' (open '+open+')':'')+', fret '+token+(n.slide===true&&!/[\/\\]/.test(token)?' (slide marked, starting fret not specified)':'')+(n.label?' — '+n.label:'');
 });
 return {position,duration,notes:notes.length?notes:[lesson.recordingAligned?'No tracked note; audio may contain sound.':'No note entered for this event.'],label:e.label||''};
 })}
 const names=['C','C♯/D♭','D','D♯/E♭','E','F','F♯/G♭','G','G♯/A♭','A','A♯/B♭','B'];
 const pitch=n=>names[((n%12)+12)%12];
 function worksheet(t,skill){
 if(!Array.isArray(t?.midi)||t.midi.length!==6)throw Error('Unknown tuning');
 const out=[];
 for(let i=0;i<8;i++){
  const string=i%6+1,open=t.midi[6-string],fret=[0,3,5,7,9,12,2,10][i];
  if(skill==='notes')out.push({question:'Name the note on string '+string+', fret '+fret+'.',answer:pitch(open+fret)});
  else if(skill==='locations'){const f=[2,4,5,7,9,11,3,8][i];out.push({question:'Find '+pitch(open+f)+' on string '+string+' between frets 0 and 11.',answer:'Fret '+f});}
  else if(skill==='octaves'){const f=i%4;out.push({question:'On string '+string+', fret '+f+', where is the same note one octave higher?',answer:'Fret '+(f+12)});}
  else if(skill==='intervals'){const delta=[1,2,3,4,5,7,10,12][i];out.push({question:'Starting at string '+string+', fret 0, name the note '+delta+' semitone'+(delta===1?'':'s')+' higher.',answer:pitch(open+delta)});}
  else if(skill==='chords'){const root=(t.midi[5]+i)%12,minor=i%2===1;out.push({question:'Name the root, '+(minor?'minor':'major')+' third and fifth of '+pitch(root)+' '+(minor?'minor':'major')+'.',answer:[pitch(root),pitch(root+(minor?3:4)),pitch(root+7)].join(', ')});}
  else {const beats=[4,3,4,2,4,6,3,4][i],bars=i+1;out.push({question:'How many beats are in '+bars+' bar'+(bars===1?'':'s')+' if each contains '+beats+' beats?',answer:String(bars*beats)});}
 }return out;
 }
 const durations=[5,10,20],levels=['beginner','intermediate'],approaches=['read','silent','listen'];
 function planPrefs(x){x=x||{};return {tuning:typeof x.tuning==='string'&&x.tuning.length<40?x.tuning:'Open G',minutes:durations.includes(+x.minutes)?+x.minutes:10,level:levels.includes(x.level)?x.level:'beginner',approach:approaches.includes(x.approach)?x.approach:'silent'}}
 function planTasks(x){const p=planPrefs(x),m=p.minutes===5?[1,2,2]:p.minutes===10?[2,4,4]:[4,8,8];return [
 {title:'Set up and mute safely',minutes:m[0],href:'slide-essentials.html',description:'Check '+p.tuning+'; use upright bottleneck posture, relaxed hand and gentle damping.'},
 {title:p.level==='beginner'?'Find notes on the neck':'Review intervals and chord tones',minutes:m[1],href:p.level==='beginner'?'fretboard-mastery.html':'harmony-lab.html',description:'Select '+p.tuning+' in the lab; work at your own pace.'},
 {title:p.approach==='listen'?'Read and listen to an existing study':p.approach==='read'?'Read a written lesson':'Work through a silent tab study',minutes:m[2],href:'accessible-tab.html?tuning='+encodeURIComponent(p.tuning)+(p.approach==='read'?'&type=written':''),description:'Use the text reader. '+(p.approach==='listen'?'Open the linked existing player when ready.':'No sound or time pressure required.')}
 ]}
 function planState(x){if(!x||typeof x!=='object')x={};return {settings:planPrefs(x.settings),done:[0,1,2].filter(i=>Array.isArray(x.done)&&x.done.includes(i)),notes:typeof x.notes==='string'?x.notes.slice(0,4000):''}}
 function importPlan(x){if(!x||x.version!==1||!x.plan||typeof x.plan!=='object'||!x.plan.settings||!Array.isArray(x.plan.done)||typeof x.plan.notes!=='string')throw Error('Not a Stage 12 study-plan backup');return planState(x.plan)}
 return {defaults,sizes,themes,prefs,read,write,apply,studyRows,worksheet,planPrefs,planTasks,planState,importPlan};
});
