'use strict';
(()=>{
 const $=id=>document.getElementById(id),root=document.documentElement;
 const mq=matchMedia('(max-width:900px), (max-height:500px) and (pointer:coarse)');
 const menu=$('mobile18Menu'),nav=$('mobile18Nav');
 root.classList.add('bga18-ready');
 function menuOpen(open,returnFocus=false){
  if(!menu||!nav)return;
  nav.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'✕ Close':'☰ Menu';
  if(returnFocus)menu.focus();
 }
 if(menu&&nav){
  menu.addEventListener('click',()=>menuOpen(nav.hidden));
  nav.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();menuOpen(false,true)}});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))menuOpen(false)});
  // Close on Escape even when menu toggle retains focus.
  menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){e.preventDefault();menuOpen(false,true)}});
  document.addEventListener('pointerdown',e=>{if(!nav.hidden&&!nav.contains(e.target)&&!menu.contains(e.target))menuOpen(false)});
  // A separate mobile menu never modifies the desktop accessibility preference.
  function menuViewport(){menu.hidden=!(mq.matches||document.body.hasAttribute("data-desktop-practice"));menuOpen(false)}
  mq.addEventListener('change',menuViewport);menuViewport();
 }
 function jump(element){if(!element)return;element.scrollIntoView({block:'start',behavior:'auto'});}
 const lesson=$('playBtn')&&$('tabWrap')&&$('lessonSelect');
 const song=$('s16Play')&&$('s16Tab');
 if(lesson||song){
  const lessonJump=()=>matchMedia('(orientation:landscape) and (max-height:500px)').matches?$('tabWrap').closest('.studio-tab'):$('tabWrap').closest('.studio-sheet');
  const p=lesson?{play:'playBtn',pause:'pauseBtn',loop:'loopBtn',tempo:'tempo',tempoText:'tempoValue',tab:'tabWrap',focus:'focusBtn',step:5}
    :{play:'s16Play',pause:'s16Pause',loop:'s16Loop',tempo:'s16Speed',tempoText:'s16TempoRead',tab:'s16Tab',step:5};
  const dock=document.createElement('aside');dock.className='mobile18-dock';dock.id='mobile18Dock';dock.setAttribute('aria-label','Quick practice controls');dock.hidden=true;
  dock.innerHTML='<button type="button" data-action="play" aria-label="Play or resume">▶ Play</button><button type="button" data-action="pause" aria-label="Pause playback">Ⅱ Pause</button><button type="button" data-action="loop" aria-pressed="false" aria-label="Toggle repeat loop">Repeat</button><button type="button" data-action="focus" aria-pressed="false">'+(lesson?'Focus':'Settings')+'</button><button type="button" data-action="tab">Tab</button><div class="mobile18-tempo"><button type="button" data-action="slower" aria-label="Decrease tempo">−</button><output aria-label="Current tempo"></output><button type="button" data-action="faster" aria-label="Increase tempo">+</button></div>';
  document.body.append(dock);
  const btn=name=>dock.querySelector('[data-action="'+name+'"]'),output=dock.querySelector('output');
  function sync(){
   const loop=$ (p.loop),tempo=$(p.tempo),value=$(p.tempoText).textContent.trim();
   btn('play').disabled=$(p.play).disabled;btn('pause').disabled=$(p.pause).disabled;
   const on=lesson?loop.getAttribute('aria-pressed')==='true':loop.checked;
   btn('loop').setAttribute('aria-pressed',String(on));btn('loop').textContent=on?'Loop on':'Repeat';
   if(lesson){const focus=document.body.classList.contains('studio-focus');btn('focus').setAttribute('aria-pressed',String(focus));btn('focus').textContent=focus?'Exit focus':'Focus';}
   else btn('focus').removeAttribute('aria-pressed');
   output.textContent=lesson?value+' BPM':value;btn('slower').disabled=Number(tempo.value)<=Number(tempo.min);btn('faster').disabled=Number(tempo.value)>=Number(tempo.max);
  }
  function viewport(){
   // At large accessibility font sizes use normal in-page playback controls rather than obscure them.
   const use=mq.matches&&Number(root.dataset.bgaSize||100)<150;
   dock.hidden=!use;document.body.classList.toggle('mobile18-has-dock',use);sync();
  }
  dock.addEventListener('click',e=>{
   const action=e.target.closest('button')?.dataset.action;if(!action)return;
   if(action==='play'||action==='pause'||action==='loop')$(p[action]).click();
   if(action==='slower'||action==='faster'){
    const slider=$(p.tempo),n=Number(slider.value)+(action==='faster'?p.step:-p.step);
    slider.value=String(Math.max(Number(slider.min),Math.min(Number(slider.max),n)));
    slider.dispatchEvent(new Event('input',{bubbles:true}));
   }
   if(action==='tab')jump(lesson?lessonJump():$('s16Tab'));
   if(action==='focus'){
    if(lesson){$(p.focus).click();jump(document.body.classList.contains('studio-focus')?lessonJump():$('player'));}
    else jump($('s16Song').closest('section'));
   }
   sync();
  });
  const observer=new MutationObserver(sync);
  for(const id of [p.play,p.pause,p.loop,p.tempoText,p.focus].filter(Boolean)){
   observer.observe($(id),{attributes:true,childList:true,characterData:true,subtree:true});
  }
  $(p.loop).addEventListener('change',sync);$(p.tempo).addEventListener('input',sync);
  new MutationObserver(viewport).observe(root,{attributes:true,attributeFilter:['data-bga-size']});
  mq.addEventListener('change',viewport);viewport();
 }
 // Width zoom changes only the fret spacing, not the strings, lesson data or audio.
 const fret=$('fretGrid')||$('fretMap')||$('fretboard'),scaleLabel=$('mobile18FretScale');
 if(fret&&scaleLabel){
  let scale=1;
  function resize(){
   if(fret.id==='fretGrid'){fret.style.setProperty('--mobile18-fret-width',Math.round(1036*scale)+'px');
    // Refresh paused note markers at new fret spacing without changing playback position.
    const t=$('fretTuning');if(t)t.dispatchEvent(new Event('change',{bubbles:true}));
   }else if(fret.id==='fretMap'){
    const n=fret.querySelectorAll('.mastery-fret-number').length||13;fret.classList.add('mobile18-fret-zoomed');fret.style.setProperty('--mobile18-fret-count',n);fret.style.setProperty('--mobile18-mastery-width',Math.round(n*Math.max(44,50*scale))+'px');
   }else fret.style.setProperty('--mobile18-svg-width',Math.round(760*scale)+'px');
   scaleLabel.textContent='Fretboard '+Math.round(scale*100)+'%';
   document.querySelector('[data-mobile18-zoom=out]').disabled=scale<=.85;document.querySelector('[data-mobile18-zoom=in]').disabled=scale>=1.6;
  }
  document.querySelectorAll('[data-mobile18-zoom]').forEach(b=>b.addEventListener('click',()=>{scale=Math.max(.85,Math.min(1.6,Math.round((scale+(b.dataset.mobile18Zoom==='in'?.15:-.15))*100)/100));resize()}));
  if(fret.id==='fretMap')new MutationObserver(resize).observe(fret,{childList:true});
  // Do not switch the original default geometry until the learner explicitly zooms.
 }
 // Keep the original comparison table and data. A second labelled layout is generated from that table, not a second data catalogue.
 const model=$('modelComparison');
 if(model){
  function cards(){
   const table=model.querySelector('table'),prior=model.querySelector('.mobile18-compare-stack');if(!table)return;
   if(prior)prior.remove();
   const headings=Array.from(table.querySelectorAll('thead th')).slice(1),rows=Array.from(table.querySelectorAll('tbody tr'));
   if(headings.length!==2||!rows.length)return;
   const stack=document.createElement('div');stack.className='mobile18-compare-stack';stack.setAttribute('aria-label','Model comparison in reading order');
   headings.forEach((heading,idx)=>{
    const article=document.createElement('article');article.className='mobile18-compare-card';
    const h=document.createElement('h3');h.textContent=heading.textContent;article.append(h);const dl=document.createElement('dl');
    for(const row of rows){const c=row.cells;if(c.length<3)continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=c[0].textContent;for(const child of c[idx+1].childNodes)dd.append(child.cloneNode(true));dl.append(dt,dd);}
    article.append(dl);stack.append(article);
   });
   model.insertBefore(stack,table.nextSibling);model.classList.add('mobile18-has-cards');
  }
  let originalTable=null;function update(){const table=model.querySelector('table');if(table&&table!==originalTable){originalTable=table;cards()}}
  new MutationObserver(update).observe(model,{childList:true});update();
 }
 // Installation is browser-controlled; iOS uses the Share menu.
 const install=$('mobile18Install'),installStatus=$('mobile18InstallStatus');
 if(install&&installStatus){
  let promptEvent=null;
  const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const fallback=()=>{install.hidden=true;if(installed())installStatus.textContent='The Academy is already running as a home-screen app.'};
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false;installStatus.textContent='Your browser offers direct installation. Tap Install app, or use the browser menu.'});
  install.addEventListener('click',async()=>{if(!promptEvent)return;const event=promptEvent;promptEvent=null;install.disabled=true;try{await event.prompt();const choice=await event.userChoice;installStatus.textContent=choice.outcome==='accepted'?'Installation accepted. Look for Blues Academy on your home screen.':'Installation dismissed. You can still use the browser menu.'}catch{installStatus.textContent='Use your browser menu to add the Academy to your home screen.'}finally{install.disabled=false;fallback()}});
  window.addEventListener('appinstalled',()=>{promptEvent=null;install.hidden=true;installStatus.textContent='The Academy has been installed.'});fallback();
 }
 const pack=$('mobile18CacheAll'),packStatus=$('mobile18CacheStatus'),progress=$('mobile18CacheProgress');
 if(pack&&packStatus&&progress){
  pack.addEventListener('click',async()=>{
   pack.disabled=true;progress.hidden=false;progress.value=0;packStatus.textContent='Preparing offline download…';
   try{
    if(!navigator.serviceWorker||!('caches' in window))throw Error('Offline caching needs HTTPS or localhost and a supported browser.');
    // Avoid waiting indefinitely when browser registration is blocked.
    const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Offline service is not ready. Reload online and try again.')),12000))]);
    if(!reg.active)throw Error('Offline service is not active. Reload online and try again.');
    const channel=new MessageChannel();
    await new Promise((resolve,reject)=>{
     let watchdog;
     function timeout(){clearTimeout(watchdog);watchdog=setTimeout(()=>{channel.port1.close();reject(Error('Download timed out. Check connection and try again; completed files will be retained.'))},30000)}
     timeout();
     channel.port1.onmessage=e=>{
      const data=e.data||{};if(data.type!=='bga18-pack')return;timeout();
      progress.max=data.total||100;progress.value=data.done||0;
      packStatus.textContent='Offline files: '+data.done+' of '+data.total+(data.failed?' · '+data.failed+' unavailable':'');
      if(data.complete){clearTimeout(watchdog);channel.port1.close();data.failed?reject(Error(data.failed+' files could not be downloaded; try again while online.')):resolve();}
     };
     reg.active.postMessage({type:'bga18-download-all'},[channel.port2]);
    });
    packStatus.textContent='Full offline pack is cached. External websites and recordings still require internet.';
   }catch(e){packStatus.textContent=e.message||'Offline download failed.'}finally{pack.disabled=false}
  });
 }
})();
