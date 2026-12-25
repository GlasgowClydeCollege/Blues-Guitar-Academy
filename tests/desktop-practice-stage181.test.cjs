'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const manifest=JSON.parse(read('js/offline-manifest-stage12.js').replace(/^window.BGAOffline12=/,'').replace(/;\s*$/,''));
for(const f of ['./css/desktop-practice-stage181.css','./js/desktop-practice-stage181.js']){assert(manifest.files.includes(f));assert(manifest.core.includes(f));assert(fs.existsSync(path.join(root,f)))}
for(const f of ['interactive-lesson.html','songbook-player.html']){
 const html=read(f);assert(html.includes('data-desktop-practice="true"'));assert(html.includes('desktop-practice-stage181.css'));assert(html.includes('desktop-practice-stage181.js'));assert(html.includes('mobile-stage18.js'));
 const ids=f.startsWith('interactive')?['playBtn','pauseBtn','restartBtn','prevStep','nextStep','loopBtn','tempo','seek','lessonSelect','tabWrap','fretGrid','focusBtn','guitarVoice','audioMode']:['s16Play','s16Pause','s16Stop','s16Speed','s16Seek','s16Loop','s16Song','s16Tab','s16Print','s16Download'];
 for(const id of ids)assert.equal((html.match(new RegExp('id=["\']'+id+'["\']','g'))||[]).length,1,f+' '+id);
}
assert(!read('index.html').includes('desktop-practice-stage181.js'));
console.log('Stage 18.1 static: both original players, unique control IDs, responsive enhancement and cached new resources passed.');
