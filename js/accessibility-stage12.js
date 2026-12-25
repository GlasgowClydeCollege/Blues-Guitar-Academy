'use strict';
(()=>{
 const A=window.BGAAccess12,$=id=>document.getElementById(id),key='bga:accessibility:v12';
 const panel=$('bgaAccessibilityPanel'),toggle=$('bgaAccessibilityToggle'),nav=$('bgaNavToggle');
 if(!panel||!toggle||!nav)return;
 let p=A.prefs(A.read(window,key,A.defaults));
 const ids={size:'bgaTextSize',theme:'bgaContrast',spacing:'bgaSpacing',motion:'bgaMotion'};
 function render(){A.apply(document.documentElement,p);for(const [k,id] of Object.entries(ids)){const el=$(id);if(k==='spacing')el.checked=p[k];else el.value=String(p[k])}nav.textContent=p.compact?'Show navigation':'Hide navigation';nav.setAttribute('aria-expanded',String(!p.compact));const reduced=p.motion==='reduce'||(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true);for(const id of ['motionToggle','motionSpeed']){const el=$(id);if(el){el.disabled=reduced;el.title=reduced?'Motion is disabled by accessibility preferences.':''}}const note=$('bgaMotionNote');if(note)note.hidden=!reduced}
 function update(x){p=A.prefs({...p,...x});render();$('bgaSettingsStatus').textContent=A.write(window,key,p)?'Preferences saved on this device.':'Preferences applied for this page; storage is unavailable.'}
 function open(on){panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on));if(on)$('bgaTextSize').focus();else toggle.focus()}
 toggle.addEventListener('click',()=>open(panel.hidden));$('bgaCloseSettings').addEventListener('click',()=>open(false));panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();open(false)}});
 nav.addEventListener('click',()=>update({compact:!p.compact}));for(const [k,id] of Object.entries(ids))$(id).addEventListener('change',e=>update({[k]:k==='spacing'?e.target.checked:e.target.value}));
 $('bgaResetSettings').addEventListener('click',()=>update(A.defaults));render();window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',render);
 document.querySelector('.bga-skip')?.addEventListener('click',()=>document.getElementById('academy-main')?.focus());
 $('bgaOpenSettings')?.addEventListener('click',()=>open(true));
 const select=$('lessonSelect'),link=$('bgaTextStudyLink');
 if(select&&link){function sync(){link.href='accessible-tab.html?lesson='+encodeURIComponent(select.value)}sync();select.addEventListener('change',sync)}
})();
