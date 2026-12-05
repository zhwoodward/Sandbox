// Glow Frog Golf • standalone sound effect (includes original WAV if selected)
export const settings={
  "preset": "glimmer",
  "pitch": 0,
  "speed": 140,
  "volume": 100,
  "attack": 0,
  "release": 20,
  "brightness": 100,
  "space": 0,
  "trimStart": 0,
  "trimEnd": 100,
  "shape": "auto"
};
const a={id:5};
let ctx,originalBuffer;
async function getOriginal(){if(!originalBuffer){const bytes=Uint8Array.from(atob(""),c=>c.charCodeAt(0));originalBuffer=await ctx.decodeAudioData(bytes.buffer)}return originalBuffer}
function synth(c,p,shape){let duration={glimmer:.48,flutter:.3,twinkle:.55,pop:.24,sweep:.45,zip:.25,spring:.42,rustle:.34,reward:.68,tick:.12,thud:.3,crack:.24,splash:.55,swirl:.65}[p]||.4;let b=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate),d=b.getChannelData(0),phase=0,low=0,seed=123456789;function wave(x){return shape==='square'?Math.sign(Math.sin(x)):shape==='triangle'?2/Math.PI*Math.asin(Math.sin(x)):shape==='sawtooth'?2*(x/(2*Math.PI)-Math.floor(x/(2*Math.PI)+.5)):Math.sin(x)}
for(let i=0;i<d.length;i++){let t=i/c.sampleRate,u=t/duration,noise=((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*2-1;low=.88*low+.12*noise;let env=Math.min(1,t/.008)*Math.exp(-4*u),f=300,v=0;
if(['glimmer','twinkle','reward'].includes(p)){let notes=p==='twinkle'?[1046,784,523]:p==='reward'?[523,659,784,1046]:[660,880,1175];for(let j=0;j<notes.length;j++){let x=t-j*.075;if(x>=0)v+=.18*wave(2*Math.PI*notes[j]*x)*Math.min(1,x/.009)*Math.exp(-11*x)}v*=Math.min(1,(duration-t)/.035)}
else if(['flutter','rustle','sweep','splash','swirl'].includes(p)){let pulses=p==='flutter'?Math.pow(Math.sin(t*65),2):p==='splash'?.65+.35*Math.sin(t*80):1;f=p==='swirl'?480-350*u:120+220*(1-u);phase+=2*Math.PI*f/c.sampleRate;v=(.48*low+.12*noise+(p==='swirl'?.18*wave(phase):0))*env*pulses}
else{f=p==='spring'?170+400*Math.exp(-3*u)*(1+.25*Math.sin(t*60)):p==='zip'?240+800*u:p==='thud'?95-45*u:p==='crack'?160-100*u:p==='tick'?900-500*u:500*Math.exp(-4*u)+70;phase+=2*Math.PI*f/c.sampleRate;v=(.55*wave(phase)+(p==='crack'?.38*noise:p==='tick'?.12*noise:0))*env}d[i]=v*Math.min(1,(duration-t)/.02)}return b}
async function renderAudio(a,s){let raw=s.preset==='original'?await getOriginal(a):synth(ctx,s.preset,s.shape);let start=raw.duration*s.trimStart/100,end=raw.duration*s.trimEnd/100,rate=2**(s.pitch/12)*s.speed/100,duration=(end-start)/rate,tail=s.space?0.65:0,len=Math.ceil((duration+tail)*44100);let off=new OfflineAudioContext(Math.min(raw.numberOfChannels,2),Math.max(1,len),44100),src=off.createBufferSource(),filter=off.createBiquadFilter(),gain=off.createGain();src.buffer=raw;src.playbackRate.value=rate;filter.type='lowpass';filter.frequency.value=200+19800*(s.brightness/100)**2;src.connect(filter);filter.connect(gain);let amp=s.volume/100,atk=Math.min(duration*.45,s.attack/1000),rel=Math.min(duration*.45,s.release/1000);gain.gain.setValueAtTime(atk?0:amp,0);if(atk)gain.gain.linearRampToValueAtTime(amp,atk);gain.gain.setValueAtTime(amp,Math.max(atk,duration-rel));gain.gain.linearRampToValueAtTime(0,duration);gain.connect(off.destination);if(s.space){let delay=off.createDelay(1),dg=off.createGain(),fb=off.createGain();delay.delayTime.value=.13;dg.gain.value=s.space/100;fb.gain.value=.25;gain.connect(delay);delay.connect(dg);dg.connect(off.destination);delay.connect(fb);fb.connect(delay)}src.start(0,start,end-start);return off.startRendering()}

// Pass your existing AudioContext to avoid creating one context per effect.
let rendered;
export async function play(audioContext,volume=1){
ctx=audioContext || ctx || new (window.AudioContext||window.webkitAudioContext)();
await ctx.resume();
rendered ||= await renderAudio(a,settings);
const src=ctx.createBufferSource(), gain=ctx.createGain();
src.buffer=rendered;gain.gain.value=Math.max(0,Math.min(1,volume));src.connect(gain);gain.connect(ctx.destination);src.start();return src;
}
export async function prepare(audioContext){ctx=audioContext||ctx||new (window.AudioContext||window.webkitAudioContext)();rendered ||= await renderAudio(a,settings);return rendered}
