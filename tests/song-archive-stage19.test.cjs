'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),songs=require('../data/songs.json'),D=require('../data/songbook-stage16.json');
assert.equal(songs.length,30);assert.equal(new Set(songs.map(s=>s.id)).size,30);
assert.equal(songs.filter(s=>s.archiveStatus==='playable').length,12);
assert.equal(songs.filter(s=>s.archiveStatus==='score-found').length,0);
assert.equal(songs.filter(s=>s.archiveStatus==='instrumental-research').length,7);
assert.equal(songs.filter(s=>s.archiveStatus==='research').length,4);assert.equal(songs.filter(s=>s.archiveStatus==='registration-found').length,6);assert.equal(songs.filter(s=>s.archiveStatus==='lyrics-found').length,1);
for(const s of songs){if(s.songbookId){assert.equal(s.id,s.songbookId);assert(D.songs.some(b=>b.id===s.id));assert.equal(s.archiveStatus,'playable')}else assert.notEqual(s.archiveStatus,'playable')}
const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../js/data-stage5.js'),'utf8'),sandbox);assert.deepEqual(JSON.parse(JSON.stringify(sandbox.window.BGA_DATA['data/songs.json'])),songs);
for(const id of ['song-02','song-06']){const s=D.songs.find(x=>x.id===id);assert.equal(s.bars.length,96);assert.equal(s.lengthBeats,384);assert.equal(s.sections.length,id==='song-02'?4:7);assert(s.bars.every(b=>b.duration===4));let expected=1;for(const sec of s.sections){assert.equal(sec.start,expected);expected=sec.end+1};assert.equal(expected,97);assert(s.source.url.startsWith('https://commons.wikimedia.org/'));assert(s.source.year<=1926)}
console.log('30 unique archive references, 12 playable, 7 instrumental research, 4 other research, 6 registration-only, 1 lyrics-only; source links, embedded/JSON parity, 192 new bars and complete contiguous sections passed.');
