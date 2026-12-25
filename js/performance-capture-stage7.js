/* Captures existing microphone PCM only; silence is routed to the output. */
class BGACapture extends AudioWorkletProcessor{
 constructor(options){super();this.max=Math.floor(sampleRate*90);this.count=0;this.buf=new Float32Array(4096);this.pos=0;this.active=true;this.port.onmessage=e=>{if(e.data==='stop'){this.flush();this.active=false;this.port.postMessage({done:true});}};}
 flush(){if(this.pos){const data=this.buf.slice(0,this.pos);this.port.postMessage({pcm:data},[data.buffer]);this.pos=0;}}
 process(inputs,outputs){for(const group of outputs)for(const channel of group)channel.fill(0);if(!this.active)return false;const ins=inputs[0];if(!ins||!ins.length)return true;for(let i=0;i<ins[0].length&&this.count<this.max;i++){let x=0;for(const ch of ins)x+=ch[i];this.buf[this.pos++]=x/ins.length;this.count++;if(this.pos===this.buf.length)this.flush();}if(this.count>=this.max){this.flush();this.active=false;this.port.postMessage({done:true,limit:true});return false;}return true;}
}
registerProcessor('bga-stage7-capture',BGACapture);
