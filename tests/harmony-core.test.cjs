'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
require('../js/harmony-core-stage8.js');const H=global.BGAHarmony,D=require('../data/chords-stage3.json');
assert.deepEqual(H.keyInfo(1,false).scale.map(n=>n.name),['G','A','B','C','D','E','F♯']);
assert.deepEqual(H.keyInfo(2,false).scale.map(n=>n.name),['D','E','F♯','G','A','B','C♯']);
assert.deepEqual(H.keyInfo(-5,false).scale.map(n=>n.name),['D♭','E♭','F','G♭','A♭','B♭','C']);
assert.deepEqual(H.keyInfo(7,false).scale.map(n=>n.name),['C♯','D♯','E♯','F♯','G♯','A♯','B♯']);
assert.deepEqual(H.keyInfo(-7,false).scale.map(n=>n.name),['C♭','D♭','E♭','F♭','G♭','A♭','B♭']);
assert.equal(H.keyInfo(6,false).relativeMinor,'D♯');
assert.equal(H.keyInfo(-6,false).relativeMinor,'E♭');
assert.equal(H.rels(H.keyInfo(1)).fourth.tonic,'C');
assert.equal(H.rels(H.keyInfo(1)).fifth.tonic,'D');
assert.equal(H.rels(H.keyInfo(1)).relative.tonic,'E');
assert.equal(H.rels(H.keyInfo(1)).parallel.tonic,'G');
assert.deepEqual(H.blues('G',false,true).map(c=>c.label),['G7','C7','D7']);
assert.deepEqual(H.blues('D',true,true).map(c=>c.label),['Dm7','Gm7','A7']);
assert.deepEqual(H.diatonic('D','harmonic',true).map(c=>c.label),['Dm(maj7)','Em7♭5','Fmaj7♯5','Gm7','A7','B♭maj7','C♯dim7']);
assert.deepEqual(H.diatonic('C','major',false).map(c=>c.label),['C','Dm','Em','F','G','Am','Bdim']);
assert.deepEqual(H.diatonic('C','major',true).map(c=>c.label),['Cmaj7','Dm7','Em7','Fmaj7','G7','Am7','Bm7♭5']);
assert.equal(H.transpose('G7 C7 D7 G/B',7,2,false).result,'D7 G7 A7 D/F♯');
assert.equal(H.transpose('C/E Fmaj7 | bad',0,10,true).result,'B♭/D E♭maj7 | bad');
assert.deepEqual(H.transpose('C/E Fmaj7 | bad',0,10,true).unknown,['bad']);
assert.equal(H.capo(7,9),2);assert.deepEqual(H.form(true),[0,1,0,0,1,1,0,0,2,1,0,2]);
let scaleChecks=0,shapeChecks=0,min=Infinity;
for(let f=-7;f<=7;f++)for(const m of [false,true]){
 const k=H.keyInfo(f,m);assert.equal(k.signature.length,Math.abs(f));assert.equal(new Set(k.scale.map(n=>n.name[0])).size,7);assert.equal(new Set(k.scale.map(n=>n.pc)).size,7);
 for(const s of ['major','minor','harmonic'])for(const sev of [false,true]){assert.equal(H.diatonic(k.tonic,s,sev).length,7);scaleChecks++}
}
for(const tuning of D.tunings)for(let pc=0;pc<12;pc++)for(const quality of Object.keys(H.QUAL)){
 const ch=H.chord(H.NAMES[pc],quality),shapes=H.findShapes(tuning,ch,D);
 min=Math.min(min,shapes.length);for(const s of shapes){assert(H.matches(s,tuning,ch));assert.equal(s.pitches.length,s.frets.filter(n=>n>=0).length);assert.equal(s.slide,s.frets.filter(n=>n>=0).every(n=>n===s.barreFret));shapeChecks++;}
}
console.log('PASS',scaleChecks,'diatonic sets across 15 major/relative minor signatures;',shapeChecks,'exact voicings checked across',D.tunings.length*12*Object.keys(H.QUAL).length,'tuning/root/quality combinations; minimum voicings',min);
