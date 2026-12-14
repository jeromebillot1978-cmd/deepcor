import {RAR} from './config.js';
let ctx,m,on=true;
export const Sound={
init(){if(ctx){ctx.resume();return}try{ctx=new(window.AudioContext||window.webkitAudioContext)();m=ctx.createGain();m.gain.value=on?.35:0;m.connect(ctx.destination)}catch(e){}},
set(v){on=v;if(m)m.gain.value=v?.35:0},
tone(f,d=.12,ty='square',v=.25,sl=0,dl=0){if(!ctx||!on)return;const t=ctx.currentTime+dl,o=ctx.createOscillator(),g=ctx.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);
if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(m);o.start(t);o.stop(t+d)},
hit(){this.tone(110+Math.random()*50,.05,'triangle',.18,.6)},
pick(r){const f=RAR[r].f;for(let i=0;i<=r;i++)this.tone(f*(1+i*.25),.14+r*.04,r>2?'sawtooth':'triangle',.18,0,i*.07)},
sell(){for(let i=0;i<5;i++)this.tone(660+i*120,.12,'square',.15,0,i*.05)},
up(){this.tone(400,.25,'sawtooth',.2,2.5)}};
