'use strict';
importScripts('backing-dsp-stage6.js');
self.onmessage=e=>{
 try{
  const channels=self.BackingDSP.prepare(e.data);
  self.postMessage({channels},channels.map(x=>x.buffer));
 }catch(err){self.postMessage({error:err.message||String(err)});}
};
