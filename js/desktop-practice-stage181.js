'use strict';
/* Desktop-only reflow of the ORIGINAL player controls. Each moved node has a
   comment anchor so resizing to phone layout restores the original DOM and handlers. */
(()=>{
 const $=id=>document.getElementById(id),q=s=>document.querySelector(s),root=document.documentElement;
 const body=document.body,lesson=!!$('tabWrap'),song=!!$('s16Tab');
 if(!lesson&&!song)return;
 const desktop=matchMedia('(min-width:901px) and (min-height:501px), (min-width:901px) and (pointer:fine)');
 let mounted=false,printing=false,dock=null,resize=null,moves=[],created=[];
 const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 function insert(e,parent,before=null){parent.insertBefore(e,before);created.push(e);return e}
 function move(node,target,before=null){if(!node||!node.parentNode)return;const marker=document.createComment('bga181-original-position');node.parentNode.insertBefore(marker,node);moves.push({node,marker});target.insertBefore(node,before)}
 function details(parent,before,name,cls=''){const d=el('details','desk181-details '+cls);d.append(el('summary','',name));const inside=el('div','desk181-details-content');d.append(inside);insert(d,parent,before);return {d,inside}}
 function jump(node){if(!node)return;node.scrollIntoView({block:'start',behavior:'auto'})}
 function button(parent,txt,fn,aria){const b=el('button','desk181-jump',txt);b.type='button';if(aria)b.setAttribute('aria-label',aria);b.addEventListener('click',fn);parent.append(b);return b}
 function makeDock(){
  dock=el('aside','desk181-dock');dock.id='desk181Dock';dock.setAttribute('aria-label','Persistent playback controls');
  const inner=el('div','desk181-dock-inner'),row=el('div','desk181-dock-row'),status=el('div','desk181-dock-status');
  inner.append(row,status);dock.append(inner);insert(dock,body);
  return {row,status}
 }
 function mountLesson(){
  const player=$('player'),top=q('.studio-top'),sheet=q('.studio-sheet'),shell=q('.studio-shell');
  const header=el('div','desk181-study-header'),name=el('div','desk181-study-name'),picker=el('div','desk181-study-picker');
  header.append(name,picker);insert(header,player,player.firstChild);
  move($('lessonTitle'),name);move($('lessonTuning'),name);
  move(player.querySelector(':scope > label[for="lessonSelect"]')||player.querySelector(':scope > label'),picker);move($('lessonSelect'),picker);
  const foundation=$('foundation'),written=foundation&&!foundation.hidden;
  const study=details(written?player:shell,written?shell:sheet.nextSibling,'Study notes, written lesson & text alternative','desk181-study-info');
  button(name,'Study notes',()=>{study.d.open=true;jump(study.d)},'Open study notes and text alternatives');
  move($('lessonDescription'),study.inside);move($('lessonSource'),study.inside);move($('riffContext'),study.inside);
  if(written){move(foundation,study.inside);study.d.open=true}
  // Text reader remains available from the compact study header and from the original notes.
  move(q('main > p.callout'),study.inside);move(q('main > p.eyebrow'),study.inside);
  const more=details(shell,study.d.parentNode===shell?study.d.nextSibling:sheet.nextSibling,'Practice settings · presets, metronome and count-in','desk181-advanced');
  move(q('.studio-presets'),more.inside);move(q('.speed-buttons'),more.inside);move(q('.studio-met'),more.inside);
  const {row,status}=makeDock();
  move(q('.studio-transport'),row);
  const tempo=el('div','desk181-tempo');row.append(tempo);move($('tempo').closest('label'),tempo);
  move(q('.studio-progress'),row);move($('status'),status);
  const jumps=el('div','desk181-jumps');row.append(jumps);
  button(jumps,'Tab',()=>jump(sheet),'Jump to tablature');
  button(jumps,'Fretboard',()=>jump(q('.studio-fret')),'Jump to live fretboard');
  button(jumps,'Settings',()=>{more.d.open=true;jump(more.d)},'Open practice settings');
  // The original A-B loop trainer remains in the page. A shortcut avoids hunting for it.
  button(jumps,'Loop range',()=>{const range=q('.studio-practice');if(range){range.open=true;jump(range)}},'Open loop range and speed trainer');
  // Keep the focus toggle accessible even if the current scroll position is below the tab.
  const focus=button(jumps,'Focus',()=>{$('focusBtn').click();jump(sheet)},'Toggle focus mode');
  const syncFocus=()=>{const on=body.classList.contains('studio-focus');focus.textContent=on?'Exit focus':'Focus';focus.setAttribute('aria-pressed',String(on))};
  const observer=new MutationObserver(syncFocus);observer.observe(body,{attributes:true,attributeFilter:['class']});syncFocus();
  dock._cleanup=()=>observer.disconnect();
 }
 function mountSong(){
  const main=q('main'),settings=$('s16Song').closest('section'),transport=q('.s16-transport'),tab=$('s16Tab');
  const titleRow=el('div','desk181-song-title');insert(titleRow,main,$('s16Title'));move($('s16Title'),titleRow);
  const info=details(titleRow,null,'About this edition, sources & playback notes','desk181-song-info');
  for(const id of ['s16Lead','s16Edition','s16Complete'])move($(id),info.inside);
  for(const p of settings.querySelectorAll(':scope > p'))move(p,info.inside);
  const controls=settings.querySelectorAll(':scope > .s16-controls');
  const advanced=details(settings,null,'Section range, slides, chord annotations & follow settings','desk181-song-advanced');
  if(controls[1])move(controls[1],advanced.inside);
  if(tab.previousElementSibling?.tagName==='P')move(tab.previousElementSibling,info.inside);
  const inline=settings.querySelector(':scope > .s16-inline');
  if(inline)move(inline,advanced.inside);
  const chords=$('s16ChordBar')?.closest('section');
  if(chords){
   const c=details(advanced.inside,null,'Optional chord annotations','desk181-chord-info');
   move(chords,c.inside);
  }
  const {row,status}=makeDock();
  const speed=el('div','desk181-tempo desk181-song-tempo');row.append(speed);
  move($('s16Speed').closest('div'),speed);
  const players=el('div','desk181-song-transport');row.insertBefore(players,speed);
  move(transport.querySelector('.s16-actions'),players);
  // Print and download retain their actual buttons, grouped with edition settings.
  const exports=el('div','desk181-exports');info.inside.append(exports);move($('s16Print'),exports);move($('s16Download'),exports);
  const loop=el('div','desk181-song-loop');row.append(loop);move($('s16Loop').closest('label'),loop);
  const seek=el('div','desk181-song-seek');row.append(seek);
  move(transport.querySelector('label[for="s16Seek"]'),seek);move($('s16Seek'),seek);
  move(transport.querySelector('.s16-playhead'),status);move($('s16LyricNow'),status);move($('s16Status'),status);
  const jumps=el('div','desk181-jumps');row.append(jumps);
  button(jumps,'Tab',()=>jump(tab),'Jump to song tablature');
  button(jumps,'Settings',()=>{advanced.d.open=true;jump(settings)},'Open song settings');
  button(jumps,'Words',()=>jump($('s16Words')),'Jump to song words');
 }
 function measure(){
  if(!dock)return;
  const height=Math.ceil(dock.getBoundingClientRect().height);
  root.style.setProperty('--desk181-dock-height',height+'px');
 }
 function mount(){
  if(mounted)return;mounted=true;body.classList.add('desk181-active');
  if(lesson){body.classList.add('desk181-lesson');mountLesson()}else{body.classList.add('desk181-song');mountSong()}
  resize=new ResizeObserver(measure);resize.observe(dock);measure();
 }
 function unmount(){
  if(!mounted)return;
  resize?.disconnect();dock?._cleanup?.();
  // Restore in reverse move order before removing added wrappers.
  for(const {node,marker} of moves.reverse()){if(marker.parentNode)marker.replaceWith(node)}
  for(const e of created.reverse())e.remove();
  moves=[];created=[];dock=null;mounted=false;root.style.removeProperty('--desk181-dock-height');
  body.classList.remove('desk181-active','desk181-lesson','desk181-song');
 }
 function viewport(){
  // Bigger text retains the normal page flow and all original controls.
  if(!printing&&desktop.matches&&Number(root.dataset.bgaSize||100)<150)mount();else unmount();
 }
 // Compact grouped navigation is used on the desktop players, independently of the optional dock.
 body.classList.add('desk181-ready');
 desktop.addEventListener('change',viewport);
 new MutationObserver(viewport).observe(root,{attributes:true,attributeFilter:['data-bga-size']});
 window.addEventListener('beforeprint',()=>{printing=true;unmount()});window.addEventListener('afterprint',()=>{printing=false;viewport()});
 viewport();
})();
