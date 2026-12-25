/* Stage 7 shared tuning/assignment and local-only session summaries. */
(function(w){
'use strict';
const tunings=w.BGA_STAGE3?.chords?.tunings||[],modes=['note','slide','bend','vibrato','timing'],subs=['quarter','eighth','triplet','shuffle','sixteenth'],K='bga:performance-stage7:v1';
const num=(v,a,b,d)=>v!==null&&v!==''&&Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d;
const str=(v,n=200)=>typeof v==='string'?v.slice(0,n):'';
const stamp=()=>new Date().toISOString(),date=v=>typeof v==='string'&&!isNaN(Date.parse(v))?new Date(v).toISOString():stamp(),id=()=>w.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function config(v={}){return {tuning:tunings.some(t=>t.id===v.tuning)?v.tuning:'open-g',string:Math.round(num(v.string,1,6,1)),fret:Math.round(num(v.fret,0,20,12)),bend:num(v.bend,0,4,2),a4:num(v.a4,415,466,440),mode:modes.includes(v.mode)?v.mode:'slide',bpm:Math.round(num(v.bpm,35,240,80)),subdivision:subs.includes(v.subdivision)?v.subdivision:'quarter',tolerance:Math.round(num(v.tolerance,10,200,50)),anchor:v.anchor==='manual'?'manual':'first',anchorTime:num(v.anchorTime,0,90,0)}}
function target(c){const t=tunings.find(x=>x.id===c.tuning)||tunings[0];return (t?t.midi[6-c.string]:62)+c.fret+(c.mode==='bend'?c.bend:0)}
const presets=[
 {id:'s7-open-g-landing',title:'Open G · octave slide landing',description:'Round-neck bottleneck. Start below fret 12 on string 1, glide to the fret wire, damp behind the little-finger slide and hold the note for at least one second. Record three separate takes. Compare the final landing deviation; avoid hard pressure.',config:{tuning:'open-g',string:1,fret:12,mode:'slide',bpm:70}},
 {id:'s7-open-d-vibrato',title:'Open D · controlled vibrato',description:'Play a single note at fret 12 on string 1. Hold near the fret wire, then add gentle symmetrical slide vibrato. Select only the steady vibrato part. Compare measured width and rate without treating a particular number as a stylistic ideal.',config:{tuning:'open-d',string:1,fret:12,mode:'vibrato',bpm:60}},
 {id:'s7-timing',title:'Steady shuffle attacks',description:'Use a metronome or backing guide through headphones. Record your own muted single-string attacks at the subdivisions selected. Start each exercise at a clear first attack. Compare early/late deviation; first attack anchors the guide and is excluded from the score.',config:{tuning:'open-g',string:3,fret:0,mode:'timing',bpm:80,subdivision:'shuffle',tolerance:60}},
 {id:'s7-bend',title:'Standard tuning · whole-tone bend',description:'On a suitable electric or acoustic guitar, fret string 2 at fret 8. Bend smoothly toward the whole-tone target and hold it. Select the bend and sustained landing. Do not use force on a heavy resonator set; try a slide landing instead.',config:{tuning:'standard',string:2,fret:8,bend:2,mode:'bend',bpm:70}},
 {id:'s7-open-d-minor',title:'Open D minor · stable note',description:'Play and hold one clear note on string 3 at fret 12, first without vibrato. Compare the detected pitch with the target. Rest and repeat with light pressure.',config:{tuning:'open-d-minor',string:3,fret:12,mode:'note',bpm:65}},
 {id:'s7-open-a',title:'Open A · careful pitch check',description:'Only use a tuning approved for your instrument. Sustain string 1 at fret 12 without vibrato and compare the median. On an open G instrument, a capo at fret 2 may be an alternative; set the actual reference pitch correctly.',config:{tuning:'open-a',string:1,fret:12,mode:'note',bpm:80}}
];
function activity(v){if(!v||typeof v!=='object'||!str(v.title,100).trim())return null;return {id:str(v.id,80)||id(),title:str(v.title,100),description:str(v.description,1200),due:/^\d{4}-\d{2}-\d{2}$/.test(v.due||'')?v.due:'',config:config(v.config||{})}}
function fromURL(search){try{const v=new URLSearchParams(search).get('activity');return v&&v.length<5000?activity(JSON.parse(v)):null;}catch{return null;}}
function urlFor(a,base){const u=new URL('performance-lab.html',base||w.location.href);u.searchParams.set('activity',JSON.stringify(activity(a)));return u.href;}
function summary(v){if(!v||typeof v!=='object'||!str(v.id,80)||!v.cfg)return null;return {id:str(v.id,80),date:date(v.date),label:str(v.label,100),notes:str(v.notes,1000),activityId:str(v.activityId,80),activityTitle:str(v.activityTitle,100),cfg:config(v.cfg),duration:num(v.duration,0,90,0),pitchCents:num(v.pitchCents,-10000,10000,null),pitchHz:num(v.pitchHz,40,1400,null),voiced:num(v.voiced,0,1,null),confidence:num(v.confidence,0,1,null),pitchFrames:Math.round(num(v.pitchFrames,0,5000,0)),timingMae:num(v.timingMae,0,2000,null),timingWithin:num(v.timingWithin,0,100,null),attacks:Math.round(num(v.attacks,0,2000,0)),evaluated:Math.round(num(v.evaluated,0,2000,0)),vibratoRate:num(v.vibratoRate,0,20,null),vibratoWidth:num(v.vibratoWidth,0,10000,null),clip:num(v.clip,0,1,0)}}
let ephemeral={version:1,sessions:[],activities:[]},persistent=true;
function clean(v){return {version:1,sessions:(Array.isArray(v?.sessions)?v.sessions:[]).slice(0,250).map(summary).filter(Boolean),activities:(Array.isArray(v?.activities)?v.activities:[]).slice(0,100).map(activity).filter(Boolean)}}
function get(){try{const v=localStorage.getItem(K);if(v&&persistent)ephemeral=clean(JSON.parse(v));}catch{persistent=false;}return clean(ephemeral)}
function put(v){ephemeral=clean(v);try{localStorage.setItem(K,JSON.stringify(ephemeral));persistent=true;}catch{persistent=false;}return persistent}
function saveSession(v){const s=get(),x=summary({...v,id:id(),date:stamp()});if(!x)return false;s.sessions=[x,...s.sessions].slice(0,250);return put(s)}
function saveActivity(v){const s=get(),a=activity(v);if(!a)return false;s.activities=[a,...s.activities.filter(x=>x.id!==a.id)].slice(0,100);return put(s)}
function removeSession(key){const s=get();s.sessions=s.sessions.filter(x=>x.id!==key);return put(s)}
function removeActivity(key){const s=get();s.activities=s.activities.filter(x=>x.id!==key);return put(s)}
function merge(v){if(v?.version!==1||!Array.isArray(v.sessions)||!Array.isArray(v.activities))throw Error('Choose a Stage 7 summary backup.');const s=get(),b=clean(v);const uniq=(a,c,max)=>[...new Map([...c,...a].map(x=>[x.id,x])).values()].slice(0,max);return put({version:1,sessions:uniq(s.sessions,b.sessions,250).sort((a,b)=>b.date.localeCompare(a.date)),activities:uniq(s.activities,b.activities,100)})}
function badges(sessions){const days=new Set(sessions.map(s=>s.date.slice(0,10))),tuns=new Set(sessions.map(s=>s.cfg.tuning));return [
 {name:'First take',description:'Save one review summary.',earned:sessions.length>=1},
 {name:'Regular practice',description:'Review takes on three UTC dates.',earned:days.size>=3},
 {name:'Tuning explorer',description:'Save takes in three different tunings.',earned:tuns.size>=3},
 {name:'Slide landing',description:'A measured slide landing within ±25 cents, with at least 8 voiced frames.',earned:sessions.some(s=>s.cfg.mode==='slide'&&s.pitchCents!==null&&Math.abs(s.pitchCents)<=25&&s.pitchFrames>=8&&(s.confidence??0)>=.74)},
 {name:'Time keeper',description:'At least 8 evaluated attacks, 80% within the chosen tolerance of 60 ms or stricter.',earned:sessions.some(s=>s.evaluated>=8&&s.timingWithin>=80&&s.cfg.tolerance<=60)},
 {name:'Vibrato observer',description:'Save a take with a resolved vibrato rate (not a quality grade).',earned:sessions.some(s=>s.cfg.mode==='vibrato'&&s.vibratoRate!==null)},
 {name:'Activity complete',description:'Save a review associated with a teacher activity.',earned:sessions.some(s=>s.activityId)}
 ];}
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
w.BGA7={tunings,modes,subs,config,target,activity,fromURL,urlFor,presets,get,put,saveSession,saveActivity,removeSession,removeActivity,merge,badges,summary,esc,id,download,persistent:()=>persistent};
})(typeof window!=='undefined'?window:globalThis);
