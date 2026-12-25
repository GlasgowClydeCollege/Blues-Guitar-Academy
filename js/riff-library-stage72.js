'use strict';
(()=>{
 const $=s=>document.querySelector(s),root=$('#riffGrid');if(!root)return;
 const db=window.BGA_DATA,A=db['data/artists.json'],catalog=db['data/riffs-stage5.json'],tracks=db['data/interactive-lessons.json'],T=new Map(tracks.map(t=>[t.id,t])),M=catalog.studies,summary=catalog.summary;
 const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const q=new URLSearchParams(location.search),scope=$('#riffScope'),artist=$('#riffArtist'),technique=$('#riffTechnique'),focus=$('#riffFocus'),tuning=$('#riffTuning'),source=$('#riffSource'),level=$('#riffLevel'),search=$('#riffSearch'),faves=$('#riffFaves'),unpractised=$('#riffUnpractised'),more=$('#riffMore');
 const key='bga:riff-favorites:v5';let favorites=new Set(),limit=24;try{const val=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(val))favorites=new Set(val.filter(id=>Object.hasOwn(M,id)));}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify([...favorites]))}catch{}}
 const labels={slide:'Bottleneck slide',fretted:'Fretted / standard','open-rhythm':'Open-tuning rhythm',generated:'Original phrase audio','archive-extract':'Archive extract',archive:'Preserved Academy tab'};
 const profileRows=A.flatMap(a=>a.riffs.map((r,i)=>({...M[r.lessonId],...r,id:r.lessonId,artistSlug:a.slug,artistName:a.name,number:i+1})));
 const libraryRows=Object.values(M).map(m=>({...m,lessonId:m.id,title:m.title,tuning:m.tuningLabel,sourceKind:m.source,tab:m.preview,recording:m.recording,number:null,artistSlug:null,artistName:null}));
 artist.innerHTML='<option value="all">All artists</option>'+[...A].sort((a,b)=>a.name.localeCompare(b.name)).map(a=>'<option value="'+E(a.slug)+'">'+E(a.name)+'</option>').join('');
 tuning.innerHTML='<option value="all">All tunings</option>'+['Open G','Open D','Open D minor','Open E','Open A','Standard'].filter(x=>Object.values(M).some(m=>m.tuning===x)).map(x=>'<option>'+E(x)+'</option>').join('');
 const allowed=(el,v)=>v!==null&&[...el.options].some(o=>o.value===v);
 for(const [el,k] of [[scope,'scope'],[artist,'artist'],[technique,'technique'],[focus,'focus'],[tuning,'tuning'],[source,'source'],[level,'level']]){const v=q.get(k);if(allowed(el,v))el.value=v;}
 if(artist.value!=='all')scope.value='decks';
 if(scope.value==='all')artist.value='all';
 const norm=v=>String(v||'').normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const link=r=>'interactive-lesson.html?lesson='+encodeURIComponent(r.id)+(r.artistSlug?'&artist='+encodeURIComponent(r.artistSlug):'')+'&voice='+encodeURIComponent(r.voice||'biscuit');
 function copyQuery(){
  const p=new URLSearchParams();
  for(const [el,k,def] of [[scope,'scope','decks'],[artist,'artist','all'],[technique,'technique','all'],[focus,'focus','all'],[tuning,'tuning','all'],[source,'source','all'],[level,'level','all']])if(el.value!==def)p.set(k,el.value);
  if(search.value.trim())p.set('q',search.value.trim());
  if(faves.checked)p.set('fav','1');if(unpractised.checked)p.set('unpractised','1');
  try{history.replaceState(null,'','riff-library.html'+(p.toString()?'?'+p.toString():''))}catch{}
 }
 search.value=q.get('q')||'';faves.checked=q.get('fav')==='1';unpractised.checked=q.get('unpractised')==='1';
 $('#riffStats').innerHTML=[
  [summary.profilePlacements,'artist study placements'],
  [summary.interactiveStudies,'total playable study entries'],
  [summary.newGenerated,'new phrase recordings'],
  [summary.slidePlacements,'explicit slide placements']
 ].map(x=>'<div class="riff-stat"><strong>'+x[0]+'</strong><span>'+E(x[1])+'</span></div>').join('');
 const focused=(r,m,t)=>{const txt=norm([r.title,t.title,r.guidance,t.description].join(' ')),f=focus.value;
  const marked=t.events.flatMap(e=>e.notes);
  return f==='all'||f==='turnaround'&&/turnaround|turn around/.test(txt)||f==='call'&&/call and response|call response|response phrase/.test(txt)||f==='bass'&&/bass|fingerpick|alternating thumb|thumb pattern/.test(txt)||f==='double'&&t.events.some(e=>new Set(e.notes.map(n=>n.s)).size>=2)||f==='shuffle'&&/shuffle|rhythm|groove|boogie/.test(txt)||f==='hill'&&/hill country|drone|vamp/.test(txt)||f==='vibrato'&&marked.some(n=>String(n.f).includes('~'))||f==='slide'&&m.slideCount>0||f==='lead'&&/lead|solo|melodic|single note|phrase/.test(txt);
 };
 function draw(){
  let practised={};try{practised=window.BGAProgress?.get()?.lessons||{}}catch{}
  const terms=norm(search.value).split(' ').filter(Boolean);
  const base=scope.value==='all'?libraryRows:profileRows;
  artist.disabled=scope.value==='all';
  const matched=base.filter(r=>{
   const m=M[r.id];const hay=norm([r.title,m.title,r.artistName,r.artistSlug,r.tuning,labels[m.type],labels[m.source],r.guidance,(r.artistSlug==='stevie-ray-vaughan'?'SRV':r.artistSlug==='bb-king'?'BB King':'')].join(' '));
   return focused(r,m,T.get(r.id))&&(scope.value==='all'||artist.value==='all'||r.artistSlug===artist.value)&&(technique.value==='all'||m.type===technique.value)&&(tuning.value==='all'||m.tuning===tuning.value)&&(source.value==='all'||m.source===source.value)&&(level.value==='all'||r.level===level.value)&&(!faves.checked||favorites.has(r.id))&&(!unpractised.checked||!practised[r.id]?.practised)&&terms.every(t=>hay.includes(t));
  });
  const shown=matched.slice(0,limit);
  $('#riffCount').textContent='Showing '+shown.length+' of '+matched.length+(scope.value==='all'?' study entries':' artist study placements')+(artist.value!=='all'?' · '+A.find(a=>a.slug===artist.value)?.name:'')+'.';
  root.innerHTML=shown.length?shown.map(r=>{
   const m=M[r.id],t=T.get(r.id);const f=favorites.has(r.id),p=practised[r.id]?.practised;
   const tag=m.type==='slide'?(r.transfer?'Slide transfer':'Bottleneck slide'):labels[m.type];
   const audio=m.recording&&typeof t.referenceAudio==='string'&&t.referenceAudio.startsWith('assets/audio/riffs/')?'<div><span class="riff-audio-label">Listen to the original generated phrase</span><audio controls preload="none" aria-label="'+E(t.title)+' original phrase" src="'+E(t.referenceAudio)+'"></audio></div>':'';
   return '<article class="card stage5-riff"><div class="riff-tags"><span class="tag '+(m.type==='slide'?'tag-slide':'')+'">'+E(tag)+'</span><span class="tag">'+E(m.tuningLabel)+'</span><span class="tag">'+E(r.level)+'</span></div>'+
    (r.artistName?'<p class="small muted"><a href="artist.html?artist='+encodeURIComponent(r.artistSlug)+'#artist-riffs">'+E(r.artistName)+'</a> · '+r.number+'/8</p>':'')+
    '<h3>'+E(r.title)+'</h3><p class="small muted">'+E(labels[m.source])+(m.type==='slide'?' · '+m.slideCount+' marked bottleneck glide'+(m.slideCount===1?'':'s'):m.type==='fretted'&&m.slideCount?' · Marked fretted glide, not necessarily bottleneck':'')+'</p><pre class="riff-tab">'+E(r.tab||m.preview)+'</pre>'+audio+
    '<p class="small">'+E(r.guidance||t.description)+'</p><div class="transport"><a class="button" href="'+E(link(r))+'">Open tablature studio →</a><button class="secondary" data-favorite="'+E(r.id)+'" aria-pressed="'+f+'">'+(f?'★ Saved':'☆ Save')+'</button>'+(p?'<span class="tag">Practised</span>':'')+'</div>'+
    (m.parent?'<p class="small"><a href="interactive-lesson.html?lesson='+encodeURIComponent(m.parent)+'">Open parent archived lesson</a></p>':'')+'</article>';
  }).join(''):'<div class="callout">No studies match these filters. Adjust the search or clear the filters.</div>';
  more.hidden=shown.length>=matched.length;
  root.querySelectorAll('[data-favorite]').forEach(b=>b.onclick=()=>{const id=b.dataset.favorite;if(favorites.has(id))favorites.delete(id);else favorites.add(id);save();draw()});
  // Browser media controls are user-initiated; prevent multiple sample previews at once.
  root.querySelectorAll('audio').forEach(a=>a.addEventListener('play',()=>root.querySelectorAll('audio').forEach(b=>{if(b!==a)b.pause()})));
  copyQuery();
 }
 const apply=()=>{limit=24;draw()};
 scope.onchange=()=>{if(scope.value==='all')artist.value='all';apply()};
 artist.onchange=()=>{if(artist.value!=='all')scope.value='decks';apply()};
 [technique,focus,tuning,source,level,faves,unpractised].forEach(x=>x.onchange=apply);search.oninput=apply;
 $('#riffReset').onclick=()=>{scope.value='decks';[artist,technique,focus,tuning,source,level].forEach(x=>x.value='all');search.value='';faves.checked=false;unpractised.checked=false;apply()};
 more.onclick=()=>{limit+=24;draw()};
 draw();
})();
