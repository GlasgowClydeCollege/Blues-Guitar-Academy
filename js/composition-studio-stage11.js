(()=>{'use strict';
const C=window.BGAComposer,S=window.BGAStudioStore.projects,U=window.BGAStudioUI,{$,esc,opts,status,download,slug}=U,q=new URLSearchParams(location.search);
let p=C.blank(),id='',current=0,clipboard=null,dirty=false,recordingURL=null;
const found=S.read().find(x=>x.id===q.get('project'));if(found){p=C.clean(found.project);id=found.id;}
const v=id=>$(id).value,objectOptions=a=>opts(Object.fromEntries(a.map(v=>[v,v])));
$('compTuning').innerHTML=opts(Object.fromEntries(Object.entries(C.TUNINGS).map(([k,t])=>[k,t.name])));$('compKey').innerHTML=objectOptions(C.KEYS);$('compMeter').innerHTML=objectOptions(Object.keys(C.METERS));$('compFeel').innerHTML=objectOptions(C.FEELS);
const fields={compositionTitle:'title',compTuning:'tuning',compKey:'key',compMode:'mode',compInstrument:'instrument',compBpm:'bpm',compFeel:'feel',compLyrics:'lyrics',compositionTab:'freeTab',compNotes:'notes'};
const barFields={barSection:'section',barChords:'chords',barComment:'comment'};
const fifths=[0,7,2,-3,4,-1,6,1,-4,3,-2,5];
function mark(){dirty=true;$('compStatus').textContent='Unsaved changes · save or export your work.';$('compStatus').className='studio-status';}
function links(){
 const key=C.KEYS.indexOf(p.key),f=p.mode==='minor'?fifths[(key+3)%12]:fifths[key];
 $('compHarmony').href='harmony-lab.html?'+new URLSearchParams({fifths:String(f),mode:p.mode,tuning:p.tuning});
 $('compFret').href='fretboard-mastery.html?'+new URLSearchParams({key:String(key),tuning:p.tuning});
 $('compDetails').textContent=C.TUNINGS[p.tuning].name+' · '+C.TUNINGS[p.tuning].strings.join(' – ')+' (low to high) · '+C.slots(p.meter,p.resolution)+' cells per bar · '+(p.instrument==='twelve'?'six paired courses':'six single strings')+'.';
}
function barMap(){
 $('compBarMap').innerHTML=p.bars.map((b,i)=>'<button type="button" data-bar="'+i+'" aria-pressed="'+(i===current)+'"><span>Bar '+(i+1)+(C.hasContent(b)?' · ●':'')+'</span><strong>'+esc(b.chords||'—')+'</strong><small>'+esc(b.section||'')+'</small></button>').join('');
 $('compBarMap').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.bar));
}
function preview(){$('compPreview').textContent=C.barText(p.bars[current],C.TUNINGS[p.tuning].strings.slice().reverse());}
function readBarFields(){for(const [k,x] of Object.entries(barFields))p.bars[current][x]=v(k);}
function flush(show=true){
 const b=p.bars[current];for(const el of $('compTabGrid').querySelectorAll('input')){
   if(!C.validToken(el.value)){el.setCustomValidity?.('Invalid tab token.');if(show){status('compGridStatus','Correct the highlighted notation cell before leaving or exporting this bar.',true);el.focus();}return false;}
 }
 for(const el of $('compTabGrid').querySelectorAll('input')){el.setCustomValidity?.('');const r=+el.dataset.row,c=+el.dataset.col,t=C.token(el.value);if(b.lines[r][c]!==t){b.lines[r][c]=t;mark();}}
 readBarFields();return true;
}
function renderGrid(){
 const b=p.bars[current],n=C.slots(p.meter,p.resolution),strings=C.TUNINGS[p.tuning].strings.slice().reverse();
 $('compTabGrid').style.gridTemplateColumns='64px repeat('+n+', 59px)';
 let html='<div class="studio-tab-label">Position</div>'+Array.from({length:n},(_,i)=>'<div class="studio-tab-count '+(i%p.resolution===0?'beat':'')+'">'+(i%p.resolution===0?Math.floor(i/p.resolution)+1:'·'+(i%p.resolution+1))+'</div>').join('');
 for(let r=0;r<6;r++){html+='<div class="studio-tab-label">'+esc(strings[r]+(p.instrument==='twelve'?' ×2':''))+'</div>';for(let c=0;c<n;c++)html+='<input type="text" class="'+(c%p.resolution===0?'beat':'')+'" maxlength="12" spellcheck="false" autocomplete="off" aria-label="'+esc('Bar '+(current+1)+' '+(p.instrument==='twelve'?'course ':'string ')+(r+1)+' position '+(c+1))+'" data-row="'+r+'" data-col="'+c+'" value="'+esc(b.lines[r][c])+'">';}
 $('compTabGrid').innerHTML=html;
 const grid=[...$('compTabGrid').querySelectorAll('input')];for(const el of grid){el.oninput=()=>{mark();if(!C.validToken(el.value)){el.setCustomValidity?.('Invalid tab token.');status('compGridStatus','Use a fret 0–24, x, =, a technique pair or vibrato marker.',true);return;}el.setCustomValidity?.('');b.lines[+el.dataset.row][+el.dataset.col]=C.token(el.value);preview();barMap();const invalid=grid.some(x=>!C.validToken(x.value));status('compGridStatus',invalid?'Another cell still has invalid notation.':'Bar updated.',invalid);};
  el.onkeydown=e=>{const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!e.altKey||!d)return;e.preventDefault();grid.find(x=>+x.dataset.row===+el.dataset.row+d[0]&&+x.dataset.col===+el.dataset.col+d[1])?.focus();};}
 preview();
}
function renderBar(){const b=p.bars[current];$('compBarTitle').textContent='Bar '+(current+1)+' of '+p.bars.length;for(const [k,x] of Object.entries(barFields))$(k).value=b[x];$('compPrev').disabled=current===0;$('compNext').disabled=current===p.bars.length-1;$('compPaste').disabled=!clipboard||clipboard.lines[0].length!==C.slots(p.meter,p.resolution);$('compGridStatus').textContent='';renderGrid();barMap();}
function renderAll(){for(const [k,x] of Object.entries(fields))$(k).value=String(p[x]);$('compMeter').value=p.meter;$('compResolution').value=String(p.resolution);$('compBars').value=String(p.bars.length);links();renderBar();}
function go(n){if(n<0||n>=p.bars.length||!flush())return;current=n;renderBar();}
for(const [k,x] of Object.entries(fields)){
 $(k).oninput=()=>{p[x]=k==='compBpm'?v(k)===''?NaN:Number(v(k)):v(k);mark();if(['tuning','key','mode','instrument'].includes(x)){links();if(x==='tuning'||x==='instrument'){if(flush())renderGrid();else status('compGridStatus','Fix the invalid notation cell before the grid labels can update.',true);}}};
 $(k).onchange=$(k).oninput;
}
for(const [k,x] of Object.entries(barFields))$(k).oninput=()=>{p.bars[current][x]=v(k);mark();barMap()};
$('compPrev').onclick=()=>go(current-1);$('compNext').onclick=()=>go(current+1);
function changeGrid(){
 if(!flush()){$('compMeter').value=p.meter;$('compResolution').value=String(p.resolution);return;}
 try{p=C.resizeGrid(p,v('compMeter'),+v('compResolution'));mark();links();renderBar();}catch(e){$('compMeter').value=p.meter;$('compResolution').value=String(p.resolution);status('compGridStatus',e.message,true);}
}
$('compMeter').onchange=$('compResolution').onchange=changeGrid;
$('compBars').onchange=()=>{if(!flush()){$('compBars').value=String(p.bars.length);return;}try{p=C.resizeBars(p,+v('compBars'));current=Math.min(current,p.bars.length-1);mark();renderBar();}catch(e){$('compBars').value=String(p.bars.length);status('compGridStatus',e.message,true);}};
$('compCopy').onclick=()=>{if(!flush())return;clipboard=JSON.parse(JSON.stringify(p.bars[current]));$('compPaste').disabled=false;status('compGridStatus','Copied your current bar.');};
$('compPaste').onclick=()=>{if(!clipboard||clipboard.lines[0].length!==C.slots(p.meter,p.resolution)||!flush())return;if(C.hasContent(p.bars[current])&&!window.confirm('Replace all material in this bar with your copied bar?'))return;p.bars[current]=JSON.parse(JSON.stringify(clipboard));mark();renderBar();status('compGridStatus','Copied your existing bar here.');};
$('compClearBar').onclick=()=>{if(!window.confirm('Clear this entire bar, including chords, notes and comments?'))return;p.bars[current]=C.blankBar(C.slots(p.meter,p.resolution));mark();renderBar();status('compGridStatus','Bar cleared.');};
function validate(){if(!flush())throw Error('Correct the invalid tab cell before saving or exporting.');for(const [k,x] of Object.entries(fields))p[x]=k==='compBpm'?v(k)===''?NaN:Number(v(k)):v(k);const c=C.clean(p);if(!c)throw Error('Check title, tempo and project limits before saving or exporting.');return c;}
function save(copy){try{const r=S.save({project:validate()},copy?'':id);id=r.id;p=C.clean(r.project);dirty=!S.available();renderAll();window.history?.replaceState(null,'','composition-studio.html?'+new URLSearchParams({project:id}));status('compStatus',S.available()?'Saved to composition library.':'Saved in this page session only; storage unavailable. Export JSON now.',!S.available());}catch(e){status('compStatus',e.message,true);}}
$('compSave').onclick=()=>save(false);$('compSaveCopy').onclick=()=>save(true);
$('compositionDownload').onclick=()=>{try{const c=validate();download(C.exportText(c),'text/plain;charset=utf-8',slug(c.title)+'.txt');status('compStatus','Text and tab exported.');}catch(e){status('compStatus',e.message,true);}};
$('compExport').onclick=()=>{try{const c=validate();download(JSON.stringify({format:'bga-composition-project-v11',project:c},null,2),'application/json',slug(c.title)+'.json');status('compStatus','Editable project exported.');}catch(e){status('compStatus',e.message,true);}};
$('compPrint').onclick=()=>{try{$('compPrintText').textContent=C.exportText(validate());window.print();}catch(e){status('compStatus',e.message,true);}};
function newProject(project=C.blank()){p=project;id='';current=0;clipboard=null;dirty=false;window.history?.replaceState(null,'','composition-studio.html');renderAll();}
$('compNew').onclick=()=>{if(dirty&&!window.confirm('Discard unsaved changes and start a blank project?'))return;newProject();status('compStatus','New blank project.');};
$('compImport').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>1024*1024)throw Error('Project exceeds 1 MB.');const a=JSON.parse(await f.text()),c=a?.format==='bga-composition-project-v11'?C.clean(a.project):null;if(!c)throw Error('Invalid editable project JSON.');if(dirty&&!window.confirm('Replace the open unsaved project with the imported project?'))return;newProject(c);mark();status('compStatus','Opened your imported project as an unsaved copy. Save to add it to the library.');}catch(e){status('compStatus',e.message,true);}finally{e.target.value='';}};
$('compRecording').onchange=e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>32*1024*1024){$('compAudioStatus').textContent='Choose a local audio file below 32 MB.';e.target.value='';return;}const a=$('compAudio');a.pause();if(recordingURL)URL.revokeObjectURL(recordingURL);recordingURL=URL.createObjectURL(f);a.src=recordingURL;a.hidden=false;$('compAudioStatus').textContent='Local session reference: '+f.name+'. Not saved with the composition.';a.onerror=()=>{$('compAudioStatus').textContent='The selected audio could not be decoded by this browser.';};e.target.value='';};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});window.addEventListener('pagehide',()=>{$('compAudio').pause();if(recordingURL)URL.revokeObjectURL(recordingURL);});
renderAll();if(q.has('project')&&!found)status('compStatus','Saved project was not found in this browser. Opened a blank study.',true);else status('compStatus',found?'Saved project loaded.':'Blank project ready.');
})();
