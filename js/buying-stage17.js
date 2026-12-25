(function(){
'use strict';
const d=window.BGA_BUY17;if(!d)return;
const $=id=>document.getElementById(id),q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bands={budget:'Budget',intermediate:'Intermediate',professional:'Professional',highEnd:'High-end',quote:'Quote'};
const money=v=>v==null?'Check price':new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:Number.isInteger(v)?0:2}).format(v);
const source=(u,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(t)+' ↗</a>';
function localGet(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function localSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const key='bga:stage17:compare',byId=id=>d.guitars.find(x=>x.id===id);
let selected=localGet(key,[]);if(!Array.isArray(selected))selected=[];selected=[...new Set(selected.filter(x=>byId(x)))].slice(-2);
const params=new URLSearchParams(location.search);
const rel=x=>x.related.map(s=>d.artistLinks[s]?'<a href="'+esc(d.artistLinks[s])+'">'+esc(d.artistNames[s]||s)+'</a>':esc(d.artistNames[s]||s)).join(', ');
function modelCard(x){
return '<article class="card"><p class="bga17-family">'+esc(d.families[x.family])+' · '+esc(bands[x.band])+'</p><h3>'+esc(x.name)+'</h3>'+(x.badge?'<span class="bga17-tag">'+esc(x.badge)+'</span>':'')+'<p class="bga17-price">'+money(x.price)+(x.priceType==='RRP'?' <small>RRP</small>':'')+'</p><p class="small muted">'+esc(x.availability)+'</p><dl><dt>Construction: </dt><dd>'+esc(x.spec)+'</dd><dt>Strength: </dt><dd>'+esc(x.plus)+'</dd><dt>Consider: </dt><dd>'+esc(x.minus)+'</dd><dt>Slide: </dt><dd>'+esc(x.slide)+'</dd><dt>Practice tunings: </dt><dd>'+esc(x.tunings)+'</dd><dt>Related study: </dt><dd>'+rel(x)+'</dd></dl><div class="bga17-card-actions">'+source(x.url,'Specs, product photos & price')+' '+source('https://www.google.com/search?q='+encodeURIComponent(x.name+' UK guitar stock price'),'Other UK listings')+' <button type="button" data-compare="'+esc(x.id)+'" aria-pressed="'+selected.includes(x.id)+'" aria-label="Compare '+esc(x.name)+'">'+(selected.includes(x.id)?'Selected for compare':'Compare')+'</button></div></article>'
}
function updateSelection(){localSet(key,selected);const status=$('compareSelection'),link=$('compareLink');if(status)status.textContent=selected.length?selected.map(x=>byId(x).name).join(' vs ')+' ('+selected.length+'/2)':'Select two models using the Compare buttons.';if(link)link.href='guitar-model-comparison.html'+(selected.length?'?'+new URLSearchParams({a:selected[0],b:selected[1]||''}).toString():'');all('[data-compare]').forEach(btn=>{const yes=selected.includes(btn.dataset.compare);btn.setAttribute('aria-pressed',String(yes));btn.textContent=yes?'Selected for compare':'Compare'});}
const collection=q('[data-buy-collection]');
if(collection){
 const base=d.guitars.filter(x=>x.collection===collection.dataset.buyCollection);
 const family=$('buyFamily'),band=$('buyBand'),search=$('buySearch'),sort=$('buySort'),picks=$('buyPicks'),grid=$('buyGrid');
 const famKeys=Object.keys(d.families).filter(f=>base.some(x=>x.family===f));
 family.innerHTML='<option value="all">All instruments</option>'+famKeys.map(f=>'<option value="'+f+'">'+esc(d.families[f])+'</option>').join('');
 const requested=params.get('family'); const old=Object.keys(d.families);const maybe=old[/^\d+$/.test(requested||'')?Number(requested):-1]||requested;
 if(famKeys.includes(maybe))family.value=maybe;
 if(['budget','intermediate','professional','highEnd'].includes(params.get('band')))band.value=params.get('band');
 function draw(){
   const searchTerm=search.value.trim().toLowerCase();
   let rows=base.filter(x=>(family.value==='all'||x.family===family.value)&&(band.value==='all'||x.band===band.value)&&(!picks.checked||(x.collection==='brett'?/pick|choice|compact/.test(x.badge):!!x.badge))&&(!searchTerm||[x.name,x.spec,x.plus,x.minus,x.badge,d.families[x.family],...x.related.map(a=>d.artistNames[a])].join(' ').toLowerCase().includes(searchTerm)));
   if(sort.value==='low')rows.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));if(sort.value==='high')rows.sort((a,b)=>(b.price??-1)-(a.price??-1));if(sort.value==='az')rows.sort((a,b)=>a.name.localeCompare(b.name));
   grid.innerHTML=rows.length?rows.map(modelCard).join(''):'<p class="card">No matches. Clear filters or choose another price bracket.</p>';
   $('buyStatus').textContent=rows.length+' of '+base.length+' models';
   updateSelection()
 }
 [family,band,sort,picks].forEach(e=>e.addEventListener('change',draw));search.addEventListener('input',draw);
 $('buyReset').addEventListener('click',()=>{family.value='all';band.value='all';search.value='';sort.value='family';picks.checked=false;draw()});
 grid.addEventListener('click',e=>{const b=e.target.closest('[data-compare]');if(!b)return;const id=b.dataset.compare;selected=selected.includes(id)?selected.filter(x=>x!==id):[...selected,id].slice(-2);updateSelection()});
 $('clearCompare').addEventListener('click',()=>{selected=[];updateSelection()});
 all('[data-buy-preset]').forEach(a=>a.addEventListener('click',()=>{family.value=a.dataset.buyPreset;draw()}));
 draw()
}
if($('modelA')){
 const a=$('modelA'),b=$('modelB'),options=d.guitars.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+money(x.price)+'</option>').join('');
 a.innerHTML=options;b.innerHTML=options;
 a.value=byId(params.get('a'))?params.get('a'):selected[0]||'honey';
 b.value=byId(params.get('b'))?params.get('b'):selected[1]||'bobtail';
 if(a.value===b.value)b.value=d.guitars.find(x=>x.id!==a.value).id;
 function row(t,v,w){return '<tr><th scope="row">'+esc(t)+'</th><td>'+v+'</td><td>'+w+'</td></tr>'}
 function compare(){
  const x=byId(a.value),y=byId(b.value);if(!x||!y)return;
  const fields=[['Instrument',x.name,y.name],['Reference price',money(x.price)+' · '+x.priceType,money(y.price)+' · '+y.priceType],['Price bracket',bands[x.band],bands[y.band]],['Type',d.families[x.family],d.families[y.family]],['Construction',x.spec,y.spec],['Strength',x.plus,y.plus],['Considerations',x.minus,y.minus],['Slide',x.slide,y.slide],['Practice tuning',x.tunings,y.tunings],['Availability',x.availability,y.availability]];
  $('modelComparison').innerHTML='<table><thead><tr><th scope="col">Feature</th><th scope="col">'+esc(x.name)+'</th><th scope="col">'+esc(y.name)+'</th></tr></thead><tbody>'+fields.map(f=>row(f[0],esc(f[1]),esc(f[2]))).join('')+row('Related studies',rel(x),rel(y))+row('Source / product photos',source(x.url,'View model'),source(y.url,'View model'))+'</tbody></table>'+(x.price!==null&&y.price!==null?'<p>Difference in reference price: <strong>'+money(Math.abs(x.price-y.price))+'</strong>. Compare condition and setup as well as price.</p>':'');
  selected=[...new Set([x.id,y.id])];localSet(key,selected)
 }
 a.addEventListener('change',compare);b.addEventListener('change',compare);$('swapModels').addEventListener('click',()=>{const tmp=a.value;a.value=b.value;b.value=tmp;compare()});compare()
}
if($('gearGrid')){
 const c=$('gearCategory'),search=$('gearSearch'),grid=$('gearGrid');
 const cats=[...new Set(d.gear.map(x=>x.category))];c.innerHTML='<option value="all">All gear categories</option>'+cats.map(k=>'<option>'+esc(k)+'</option>').join('');
 if(cats.includes(params.get('category')))c.value=params.get('category');
 function drawGear(){const term=search.value.toLowerCase().trim(),r=d.gear.filter(x=>(c.value==='all'||x.category===c.value)&&[x.name,x.use,x.caution].join(' ').toLowerCase().includes(term));grid.innerHTML=r.map(x=>'<article class="card"><p class="bga17-family">'+esc(x.category)+'</p><h3>'+esc(x.name)+'</h3><p class="bga17-price">'+money(x.price)+'</p><dl><dt>Use: </dt><dd>'+esc(x.use)+'</dd><dt>Check: </dt><dd>'+esc(x.caution)+'</dd></dl><div class="bga17-card-actions">'+source(x.url,'View source, photos & price')+'</div></article>').join('')||'<p>No equipment matches the search.</p>';$('gearStatus').textContent=r.length+' of '+d.gear.length+' products';}
 c.addEventListener('change',drawGear);search.addEventListener('input',drawGear);drawGear()
}
all('[data-checklist]').forEach(panel=>{const k='bga:stage17:checks:'+panel.dataset.checklist,checks=all('input[type=checkbox]',panel);let saved=localGet(k,[]);if(!Array.isArray(saved))saved=[];checks.forEach(c=>c.checked=saved.includes(c.value));function update(){const v=checks.filter(c=>c.checked).map(c=>c.value);localSet(k,v);q('[data-check-progress]',panel).textContent=v.length+' of '+checks.length+' complete'}checks.forEach(c=>c.addEventListener('change',update));q('[data-check-reset]',panel).addEventListener('click',()=>{checks.forEach(c=>c.checked=false);update()});update()});
if($('usedTotal')){const ids=['usedPrice','usedSetup','usedRepairs'];const calc=()=>{const vals=ids.map(id=>$(id).value.trim()===''?0:$(id).valueAsNumber);$('usedTotal').textContent=vals.every(v=>Number.isFinite(v)&&v>=0&&v<=100000)?'Estimated total: '+money(vals.reduce((a,b)=>a+b,0)):'Enter non-negative amounts up to £100,000.'};ids.forEach(id=>$(id).addEventListener('input',calc));calc()}
if($('courseTuning')){
 const types={standard:[['E2','E3'],['A2','A3'],['D3','D4'],['G3','G4'],['B3','B3'],['E4','E4']],g:[['D2','D3'],['G2','G3'],['D3','D4'],['G3','G4'],['B3','B3'],['D4','D4']],d:[['D2','D3'],['A2','A3'],['D3','D4'],['F♯3','F♯4'],['A3','A3'],['D4','D4']]};
 function drawCourses(){const t=$('courseTuning').value;$('courseTable').innerHTML='<table><thead><tr><th scope="col">Course (6 = low)</th><th scope="col">Primary string</th><th scope="col">Partner string</th><th scope="col">Relationship</th></tr></thead><tbody>'+types[t].map((x,i)=>'<tr><th scope="row">'+(6-i)+'</th><td>'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td>'+(x[0]===x[1]?'Unison':'Octave')+'</td></tr>').join('')+'</tbody></table>';$('courseNote').textContent=t==='standard'?'Standard octave/unison reference, not an instruction to raise a down-tuned guitar.':'From standard pitch the altered courses are lowered. Check the allowed tension; do not tune either partner up an octave.'}
 $('courseTuning').addEventListener('change',drawCourses);drawCourses()
}
if($('baritoneTuning')){
 const types={b:['B1','E2','A2','D3','F♯3','B3'],gshape:['A1','D2','A2','D3','F♯3','A3'],dshape:['A1','E2','A2','C♯3','E3','A3']};
 function drawBaritone(){const t=$('baritoneTuning').value;$('baritoneNotes').innerHTML=types[t].map((x,i)=>'<div class="bga17-note-tile"><span>String '+(6-i)+'</span><strong>'+esc(x)+'</strong></div>').join('');$('baritoneNote').textContent=t==='b'?'B standard: no open major chord.':t==='gshape'?'Open D major in the lower register (D–F♯–A); tonic D.':'Open A major in the lower register (A–C♯–E); tonic A.'}
 $('baritoneTuning').addEventListener('change',drawBaritone);drawBaritone()
}
})();
