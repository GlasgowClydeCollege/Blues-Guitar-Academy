(function(root){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const opts=o=>Object.entries(o).map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('');
const voices={biscuit:'Single-cone biscuit resonator',spider:'Spider-bridge resonator',tricone:'Tricone resonator',parlour:'6-string parlour acoustic',twelve:'12-string acoustic approximation',electric:'Electric blues guitar'};
const fmt=(s,v)=>String(v)+(s.unit?' '+s.unit:'');
function controls(container,prefix,defs,values,change){
 $(container).innerHTML=Object.entries(defs).map(([k,s])=>'<label class="studio-knob" for="'+prefix+k+'"><span>'+esc(s.label)+'</span>'+(s.choices?'<select id="'+prefix+k+'">'+opts(s.choices)+'</select>':'<output id="'+prefix+k+'-out" for="'+prefix+k+'">'+esc(fmt(s,values[k]))+'</output><input type="range" id="'+prefix+k+'" min="'+s.min+'" max="'+s.max+'" step="'+s.step+'" value="'+values[k]+'">')+'</label>').join('');
 for(const [k,s] of Object.entries(defs)){const el=$(prefix+k);el.value=String(values[k]);const cb=()=>{const val=s.choices?el.value:+el.value;if(!s.choices)$(prefix+k+'-out').textContent=fmt(s,val);change(k,val);};if(s.choices)el.onchange=cb;else el.oninput=cb;}
}
function status(id,msg,error=false){const el=$(id);el.className='studio-status '+(error?'error':'success');el.textContent=msg;}
function download(bytes,type,name){const blob=new Blob([bytes],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function slug(s){return s.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,75)||'blues-project';}
root.BGAStudioUI={esc,$,opts,voices,controls,status,download,slug};
})(typeof window!=='undefined'?window:globalThis);
