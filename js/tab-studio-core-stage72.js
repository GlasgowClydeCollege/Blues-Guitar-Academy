/* Pure, testable layout and transport helpers; all notes come from the existing catalogue. */
(function(root){
 'use strict';
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),mod=n=>(n%12+12)%12, EPS=1e-6;
 const NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
 const DEGREES=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
 const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],'major-pent':[0,2,4,7,9],'minor-pent':[0,3,5,7,10],blues:[0,3,5,6,7,10]};
 const CHORDS={I:[0,4,7],IV:[5,9,0],V:[7,11,2],i:[0,3,7],iv:[5,8,0],V7:[7,11,2,5]};
 function mode(lesson){return lesson.recordingAligned?'seconds':lesson.approximate?'guide':'meter';}
 function rootKey(lesson){
   const t=lesson.tuning.toLowerCase();
   return t.startsWith('open g')?'G':t.startsWith('open d')?'D':t.startsWith('open e')?'E':t.startsWith('open a')?'A':/standard.*\ba\b/i.test(t)?'A':'E';
 }
 function tuningID(lesson){const t=lesson.tuning.toLowerCase();return t.startsWith('open g')?'open-g':t.startsWith('open d minor')?'open-d-minor':t.startsWith('open d')?'open-d':t.startsWith('open e')?'open-e':t.startsWith('open a')?'open-a':'standard';}
 function token(note,parsed){if(!parsed?.inferred)return String(note.f)+(note.slide&&!String(note.f).match(/[/\\]/)?' ⇢':'');const f=parsed.frets;return f[0]+(f[1]>f[0]?'/':'\\')+f[1]+'*';}
 function layout(events,total,zoom=1){
   const times=[0,...events.map(e=>clamp(e.at,0,total)),total].filter((t,i,a)=>!i||t!==a[i-1]).sort((a,b)=>a-b).filter((t,i,a)=>!i||t-a[i-1]>EPS);
   const xs=[34];for(let i=1;i<times.length;i++){
     const prev=events.find(e=>Math.abs(e.at-times[i-1])<EPS);
     const next=events.find(e=>Math.abs(e.at-times[i])<EPS);
     const longest=Math.max(0,...[...(prev?.notes||[]),...(next?.notes||[])].map(n=>String(n.f).length));
     xs.push(xs[i-1]+Math.max(48+Math.max(longest,prev?.notes.some(n=>n.slide)||next?.notes.some(n=>n.slide)?6:0)*7,Math.min(300,(times[i]-times[i-1])*84))*zoom);
   }
   const width=xs.at(-1)+34;
   function x(t){t=clamp(t,0,total);let i=times.findIndex(v=>v>=t-EPS);if(i<0)return xs.at(-1);if(!i)return xs[0];return xs[i-1]+(xs[i]-xs[i-1])*(t-times[i-1])/(times[i]-times[i-1]);}
   function timeAt(px){let i=xs.findIndex(v=>v>=px);if(i<0)return total;if(!i)return 0;return times[i-1]+(times[i]-times[i-1])*clamp((px-xs[i-1])/(xs[i]-xs[i-1]),0,1);}
   return {width,x,timeAt};
 }
 function eventIndex(events,p,nearest=false){let i=-1;for(let j=0;j<events.length&&events[j].at<=p+EPS;j++)i=j;if(nearest)return Math.max(0,i);if(i>=0&&p<events[i].at+events[i].duration-EPS)return i;return -1;}
 function groups(lesson){const span=mode(lesson)==='seconds'?2:lesson.beatsPerBar||4;return Array.from({length:Math.max(1,Math.ceil(lesson.lengthBeats/span))},(_,i)=>({a:i*span,b:Math.min(lesson.lengthBeats,(i+1)*span),label:mode(lesson)==='seconds'?(i*span)+'–'+Math.min(lesson.lengthBeats,(i+1)*span).toFixed(2)+' s':(mode(lesson)==='guide'?'Guide group ':'Measure ')+(i+1)}));}
 function bounds(lesson,loop,range,group,a,b){const total=lesson.lengthBeats;if(!loop||range==='all')return {a:0,b:total};if(range==='measure')return groups(lesson)[clamp(group,0,groups(lesson).length-1)];return {a:clamp(a,0,total),b:clamp(b,0,total)};}
 function glideAt(n,elapsed,duration,glide){const frets=n.frets||[];if(!frets.length)return null;if(frets.length===1)return frets[0];const g=Math.min(Math.max(.025,glide),Math.max(.025,duration*.72));const progress=clamp(elapsed/g,0,1)*(frets.length-1),i=Math.min(frets.length-2,Math.floor(progress));return frets[i]+(frets[i+1]-frets[i])*(progress-i);}
 function trainerTempo(base,start,inc,repeats,target,completed){return Math.round(base*Math.min(target,start+inc*Math.floor(completed/Math.max(1,repeats)))/100);}
 function pitchInfo(open,fret,root,scale,chord){const pc=mod(open+fret),degree=mod(pc-root);return {pc,degree,name:NAMES[pc],label:DEGREES[degree],root:degree===0,scale:!!SCALES[scale]?.includes(degree),chord:!!CHORDS[chord]?.includes(degree)};}
 root.BGAStudioCore={clamp,mod,NAMES,DEGREES,SCALES,CHORDS,mode,rootKey,tuningID,token,layout,eventIndex,groups,bounds,glideAt,trainerTempo,pitchInfo};
})(typeof window!=='undefined'?window:globalThis);
