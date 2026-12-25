/* Blank, user-authored tab and text workspace. No automatic music, transcription or playback. */
(function(root){'use strict';
const TUNINGS={standard:{name:'Standard E',strings:['E2','A2','D3','G3','B3','E4']},'open-g':{name:'Open G',strings:['D2','G2','D3','G3','B3','D4']},'open-d':{name:'Open D',strings:['D2','A2','D3','F♯3','A3','D4']},'open-d-minor':{name:'Open D minor',strings:['D2','A2','D3','F3','A3','D4']},'open-e':{name:'Open E',strings:['E2','B2','E3','G♯3','B3','E4']},'open-a':{name:'Open A',strings:['E2','A2','E3','A3','C♯4','E4']}};
const KEYS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const METERS={'4/4':4,'3/4':3,'2/4':2,'6/8':6,'12/8':12},RES=[1,2,4],FEELS=['Straight','Shuffle','Slow blues','Free / rubato','Other'];
const MAXBARS=32,MAXPROJECTS=40;
const text=(v,max)=>typeof v==='string'&&v.length<=max,integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const slots=(meter,res)=>METERS[meter]*res;
const blankBar=n=>({section:'',chords:'',comment:'',lines:Array.from({length:6},()=>Array(n).fill(''))});
function blank(){return {title:'My blues study',tuning:'open-g',key:'G',mode:'major',meter:'4/4',resolution:2,bpm:80,feel:'Shuffle',instrument:'six',bars:Array.from({length:12},()=>blankBar(8)),lyrics:'',notes:'',freeTab:''};}
function validToken(raw){if(typeof raw!=='string'||raw.length>12)return false;const v=raw.trim();if(v===''||v==='-'||v.toLowerCase()==='x'||v==='=')return true;const m=v.match(/^(\d{1,2})(?:[/\\hpb](\d{1,2}))?~?$/i);return !!m&&+m[1]<=24&&(m[2]===undefined||+m[2]<=24);}
function token(s){const v=s.trim();if(!validToken(v))throw Error('Use fret 0–24, x, =, a slide/legato pair, or vibrato notation.');return v==='-'?'':v.toLowerCase();}
function clean(p){
 if(!p||!text(p.title,120)||!p.title.trim()||!Object.hasOwn(TUNINGS,p.tuning)||!KEYS.includes(p.key)||!['major','minor'].includes(p.mode)||!Object.hasOwn(METERS,p.meter)||!RES.includes(p.resolution)||!integer(p.bpm,30,240)||!FEELS.includes(p.feel)||!['six','twelve'].includes(p.instrument)||!Array.isArray(p.bars)||!integer(p.bars.length,1,MAXBARS)||!text(p.lyrics,10000)||!text(p.notes,10000)||!text(p.freeTab,16000))return null;
 let bars=[];const n=slots(p.meter,p.resolution);
 for(const b of p.bars){if(!b||!text(b.section,80)||!text(b.chords,160)||!text(b.comment,500)||!Array.isArray(b.lines)||b.lines.length!==6||b.lines.some(l=>!Array.isArray(l)||l.length!==n||l.some(x=>!validToken(x))))return null;bars.push({section:b.section,chords:b.chords,comment:b.comment,lines:b.lines.map(l=>l.map(token))});}
 return {title:p.title.trim(),tuning:p.tuning,key:p.key,mode:p.mode,meter:p.meter,resolution:p.resolution,bpm:p.bpm,feel:p.feel,instrument:p.instrument,bars,lyrics:p.lyrics,notes:p.notes,freeTab:p.freeTab};
}
const hasNotes=p=>p.bars.some(b=>b.lines.some(l=>l.some(Boolean)));
const hasContent=b=>!!(b.section||b.chords||b.comment||b.lines.some(l=>l.some(Boolean)));
function resizeGrid(p,meter,res){
 if(!Object.hasOwn(METERS,meter)||!RES.includes(res))throw Error('Unsupported grid.');
 if(p.meter===meter&&p.resolution===res)return p;
 if(hasNotes(p))throw Error('The grid contains your notes. Save/export or clear the note cells before changing meter or subdivision; no notes are moved automatically.');
 const n=slots(meter,res);return {...p,meter,resolution:res,bars:p.bars.map(b=>({...b,lines:blankBar(n).lines}))};
}
function resizeBars(p,count){if(!integer(count,1,MAXBARS))throw Error('Choose 1–32 bars.');if(count<p.bars.length&&p.bars.slice(count).some(hasContent))throw Error('Removed bars contain your material. Clear them explicitly or keep the longer project.');return {...p,bars:[...p.bars.slice(0,count),...Array.from({length:Math.max(0,count-p.bars.length)},()=>blankBar(slots(p.meter,p.resolution)))]};}
function barText(bar,strings){const n=bar.lines[0].length,width=Array.from({length:n},(_,i)=>Math.max(1,...bar.lines.map(row=>row[i].length))+1);return bar.lines.map((row,i)=>strings[i].padEnd(4)+'|'+row.map((v,j)=>v?v.padEnd(width[j],'-'):'-'.repeat(width[j])).join('')+'|').join('\n');}
function exportText(p){const c=clean(p);if(!c)throw Error('Invalid composition.');
 const strings=TUNINGS[c.tuning].strings.slice().reverse();const out=[c.title,'Key: '+c.key+' '+c.mode+' | '+TUNINGS[c.tuning].name+' | '+c.meter+' | '+c.bpm+' BPM ('+c.feel+')',c.instrument==='twelve'?'Six paired-course notation (both members represented by each line; verify actual octave layout).':'Six strings, high to low.','Grid: '+c.resolution+' cell(s) per notated beat unit. Empty cells are unfilled, not generated notes.','', 'CHORD / SECTION PLAN',...c.bars.map((b,i)=>'Bar '+(i+1)+(b.section?' ['+b.section+']':'')+': '+(b.chords||'—')+(b.comment?' · '+b.comment:'')),'','USER TAB'];
 for(const [i,b] of c.bars.entries())out.push('Bar '+(i+1)+(b.chords?' · '+b.chords:''),barText(b,strings),'');
 out.push('FREEFORM TAB',c.freeTab,'','LYRICS / WORDS',c.lyrics,'','PRACTICE / ARRANGEMENT NOTES',c.notes,'');return out.join('\n');}
const api={TUNINGS,KEYS,METERS,RES,FEELS,MAXBARS,MAXPROJECTS,slots,blank,blankBar,validToken,token,clean,hasNotes,hasContent,resizeGrid,resizeBars,barText,exportText};
root.BGAComposer=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
