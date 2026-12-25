'use strict';
importScripts('performance-dsp-stage7.js');
self.onmessage=e=>{try{const result=self.BGAPerformanceDSP.analyse(e.data.audio,e.data.sampleRate,p=>self.postMessage({progress:p}));self.postMessage({result});}catch(err){self.postMessage({error:err.message||String(err)});}};
