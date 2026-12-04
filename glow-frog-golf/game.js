const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),overlay=document.querySelector('#overlay'),strokesEl=document.querySelector('#strokes'),hint=document.querySelector('#hint');
document.addEventListener('selectstart',e=>{if(e.target.id!=='settings-code')e.preventDefault()});
document.addEventListener('contextmenu',e=>{if(e.target.id!=='settings-code')e.preventDefault()});
const PLAY_ZOOM=.7,W=1200,H=2340,R=5.25,MAX_PULL=85;
const levelOneCourse=[{x:47,y:181},{x:352,y:181},{x:367,y:225},{x:352,y:342},{x:285,y:392},{x:342,y:453},{x:353,y:667},{x:318,y:697},{x:66,y:697},{x:44,y:662},{x:46,y:504},{x:107,y:454},{x:49,y:406},{x:37,y:277}].map(({x,y})=>({x:x*3,y:y*3}));
const levels=[
  {name:'Tiki Shores',par:6,course:levelOneCourse,start:{x:330,y:1851},hole:{x:858,y:765},barriers:[{a:{x:345,y:1470},b:{x:700,y:1470},r:14},{a:{x:640,y:1110},b:{x:880,y:1110},r:14}],puddles:[],targets:[{x:520,y:1700},{x:830,y:1350},{x:610,y:920}],mines:[{x:780,y:1550},{x:430,y:1030}],drums:[{x:520,y:1270,angle:-1.32}],leaves:[],nets:[],snakes:[],sands:[{x:875,y:980,rx:160,ry:110}]},
  {name:'Moonlit Marsh',par:7,course:[{x:280,y:360},{x:1000,y:360},{x:1050,y:520},{x:980,y:950},{x:1050,y:1320},{x:930,y:2100},{x:270,y:2100},{x:170,y:1930},{x:240,y:1450},{x:170,y:1080},{x:240,y:650}],start:{x:700,y:1900},hole:{x:600,y:500},barriers:[{a:{x:270,y:1250},b:{x:500,y:1250},r:14},{a:{x:760,y:740},b:{x:940,y:740},r:14}],puddles:[{x:630,y:1600,rx:255,ry:145},{x:610,y:960,rx:240,ry:155}],targets:[{x:790,y:1880},{x:360,y:1320},{x:840,y:1210},{x:430,y:570}],mines:[{x:430,y:1830},{x:780,y:1080}],drums:[],leaves:[],nets:[],snakes:[],sands:[{x:360,y:760,rx:150,ry:104}]},
  {name:'Drum Run',par:5,course:[{x:310,y:260},{x:930,y:260},{x:1030,y:440},{x:1010,y:1050},{x:960,y:1510},{x:1020,y:1960},{x:880,y:2110},{x:280,y:2110},{x:170,y:1900},{x:210,y:1310},{x:170,y:820},{x:230,y:420}],start:{x:520,y:1880},hole:{x:820,y:610},barriers:[{a:{x:290,y:1380},b:{x:430,y:1380},r:14},{a:{x:770,y:1070},b:{x:930,y:1070},r:14}],puddles:[],targets:[{x:370,y:1680},{x:560,y:910},{x:790,y:760}],mines:[{x:350,y:1110}],drums:[{x:520,y:1510,angle:-1.07},{x:680,y:1220,angle:-1.94}],leaves:[{x:760,y:1740,angle:-2.38}],nets:[{x:700,y:870,r:36}],snakes:[{x:380,y:1000,rx:72,ry:50}],sands:[{x:470,y:720,rx:180,ry:110}]},
  {name:'The Long Hook',par:16,course:[{x:360,y:350},{x:2260,y:350},{x:2390,y:620},{x:2370,y:1790},{x:2270,y:2440},{x:1970,y:2810},{x:1560,y:3000},{x:1190,y:3230},{x:950,y:3530},{x:910,y:4300},{x:1050,y:4920},{x:1450,y:5260},{x:1980,y:5450},{x:2330,y:5840},{x:2380,y:6960},{x:2300,y:7580},{x:2060,y:7940},{x:450,y:7940},{x:200,y:7720},{x:140,y:6850},{x:220,y:6000},{x:410,y:5430},{x:480,y:4830},{x:390,y:4000},{x:400,y:3310},{x:580,y:2890},{x:930,y:2590},{x:1500,y:2380},{x:1770,y:2090},{x:1850,y:1340},{x:1660,y:1040},{x:540,y:1020},{x:280,y:820}],start:{x:710,y:7510},hole:{x:670,y:660},barriers:[{a:{x:1000,y:7060},b:{x:1470,y:6970},r:16},{a:{x:690,y:4840},b:{x:830,y:4700},r:14},{a:{x:1740,y:5650},b:{x:1990,y:5790},r:15},{a:{x:1240,y:2600},b:{x:1430,y:2520},r:14},{a:{x:1860,y:1630},b:{x:2110,y:1600},r:15}],puddles:[
    {points:[[1150,7790],[1390,7770],[1580,7700],[1630,7550],[1580,7430],[1440,7380],[1350,7260],[1140,7300],[1050,7430],[1110,7570]]},
    {points:[[490,6450],[650,6370],[790,6410],[880,6550],[840,6740],[750,6890],[530,6940],[390,6820],[400,6610]]},
    {points:[[1140,4340],[1310,4230],[1540,4190],[1710,4290],[1840,4480],[1780,4660],[1580,4730],[1480,4850],[1260,4750],[1160,4570]]},
    {points:[[1410,3090],[1590,3000],[1810,3010],[1930,3120],[1840,3300],[1650,3370],[1480,3290]]},
    {points:[[1060,1390],[1250,1340],[1450,1430],[1500,1600],[1390,1740],[1170,1700],[1010,1560]]}
  ],targets:[{x:770,y:7150},{x:1950,y:7150},{x:1680,y:5900},{x:640,y:5480},{x:610,y:3870},{x:1140,y:2780},{x:2100,y:2050},{x:2020,y:930},{x:780,y:860}],mines:[{x:1550,y:7480},{x:520,y:6090},{x:790,y:5100},{x:650,y:3540},{x:2120,y:2340},{x:1790,y:800}],drums:[{x:750,y:6870,angle:-1.18},{x:780,y:5340,angle:-1.44},{x:780,y:3510,angle:-.66},{x:2000,y:2290,angle:-1.35}],leaves:[{x:1730,y:6670,angle:-.78},{x:650,y:4480,angle:-1.55},{x:1600,y:2760,angle:-.38},{x:2020,y:1270,angle:-2.62}],nets:[{x:1800,y:6030,r:39},{x:690,y:4010,r:37},{x:2070,y:1900,r:38}],snakes:[{x:1880,y:7320,rx:84,ry:61},{x:600,y:5700,rx:75,ry:57},{x:790,y:3200,rx:72,ry:54},{x:1800,y:1130,rx:72,ry:54}],sands:[
    {points:[[1900,7760],[2080,7720],[2220,7580],[2190,7390],[2040,7460],[1910,7550]]},
    {points:[[1110,6150],[1280,6050],[1460,6100],[1530,6300],[1390,6410],[1190,6350]]},
    {points:[[460,5060],[620,5010],[810,5090],[860,5260],[670,5350],[480,5260]]},
    {points:[[1110,3530],[1250,3430],[1420,3470],[1520,3650],[1350,3790],[1130,3740]]},
    {points:[[1990,3750],[2150,3700],[2300,3810],[2220,3990],[2060,3970]]},
    {points:[[590,1780],[790,1720],[940,1800],[990,1950],[830,2020],[650,1950]]}
  ]}
];
let levelIndex=0,course=levels[0].course,start=levels[0].start,hole=levels[0].hole,barriers=levels[0].barriers,puddles=levels[0].puddles,targets=levels[0].targets,mines=levels[0].mines,drums=levels[0].drums,leaves=levels[0].leaves,nets=levels[0].nets,snakes=levels[0].snakes,sands=levels[0].sands;
let frog={...start},heading=0,strokes=0,points=0,pointTags=[],aim=null,aimTarget=null,aimAngle=null,aimRawAngle=null,aimTargetAngle=null,moving=false,won=false,shot=null,swim=null,eventFlight=null,lastMine=null,lastDrum=null,lastLeaf=null,lastNet=null,lastSnake=null,snakeAttack=null,snakeRetreat=null,clock=0,last=0,particles=[],zoom=PLAY_ZOOM,exploring=false,view={s:1,x:0,y:0,w:0,h:0};
const pointers=new Map();let pinch=null,gestureBlocked=false,dragStart=null,winTime=0,winFrom=null,winTimer=null;

function cameraTarget(){const s=view.s,w=view.w,h=view.h;return{x:w*.5-frog.x*s,y:h*.5-frog.y*s}}
function setZoom(next,anchorX=view.w/2,anchorY=view.h/2){
  const before={x:(anchorX-view.x)/view.s,y:(anchorY-view.y)/view.s};
  zoom=Math.max(.25,Math.min(2.3,next));
  view.s=Math.min(view.w/400,view.h/780)*1.35*zoom;
  view.x=anchorX-before.x*view.s;view.y=anchorY-before.y*view.s;
  document.querySelector('#zoom').textContent=zoom.toFixed(2)+'×';
  document.querySelector('#menu-zoom').textContent=zoom.toFixed(2)+'×';
}
function resize(){
  const d=devicePixelRatio||1,rect=canvas.getBoundingClientRect();
  view.w=rect.width;view.h=rect.height;
  canvas.width=Math.round(view.w*d);canvas.height=Math.round(view.h*d);
  view.s=Math.min(view.w/400,view.h/780)*1.35*zoom;
  if(!exploring)Object.assign(view,cameraTarget());
  ctx.setTransform(d,0,0,d,0,0);
}addEventListener('resize',resize);visualViewport?.addEventListener('resize',resize);resize();
function world(e){return{x:(e.clientX-view.x)/view.s,y:(e.clientY-view.y)/view.s}}function inPolygon(x,y,polygon){let odd=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){let a=polygon[i],b=polygon[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)odd=!odd}return odd}function inside(x,y){return inPolygon(x,y,course)}function closest(x,y,a,b){const t=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(y-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2)));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}}
function shapePoints(shape){
  if(shape.points)return shape.points.map(([x,y])=>({x,y}));
  // Stable, individual shorelines for older holes; never shift between frames.
  return Array.from({length:28},(_,i)=>{const a=i*Math.PI/14,seed=shape.x*.017+shape.y*.031;
    const wave=1+.105*Math.sin(i*2.37+seed)+.065*Math.sin(i*3.93+seed*.6);
    return{x:shape.x+Math.cos(a)*shape.rx*wave,y:shape.y+Math.sin(a)*shape.ry*wave}});
}
function shapeContains(shape,p){return inPolygon(p.x,p.y,shape._polygon||(shape._polygon=shapePoints(shape)))}
function waterAt(p){return puddles.findIndex(w=>shapeContains(w,p))}
function sandAt(p){return sands.findIndex(s=>shapeContains(s,p))}
// Haptics: iPhone has no vibrate API, but toggling a hidden <input switch> plays a
// system tap (Safari 18+). Android and others use navigator.vibrate.
let simulating=false;
let hapticsOn=true;try{hapticsOn=localStorage.getItem('glow-frog-haptics')!=='off'}catch(e){}
let hapticLabel=null,lastHaptic=0;
function haptic(force=false){
  if(!hapticsOn)return;
  const now=performance.now();if(!force&&now-lastHaptic<70)return;lastHaptic=now;
  try{
    if(navigator.vibrate&&navigator.vibrate(15))return;
    if(!hapticLabel){
      hapticLabel=document.createElement('label');hapticLabel.setAttribute('aria-hidden','true');
      hapticLabel.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const box=document.createElement('input');box.type='checkbox';box.setAttribute('switch','');box.tabIndex=-1;
      hapticLabel.appendChild(box);document.body.appendChild(hapticLabel);
    }
    hapticLabel.click();
  }catch(e){}
}
function collision(p,v){
  // The nearest rail always pushes toward the playable side, including when a fast shot crosses it.
  for(let pass=0;pass<3;pass++){
    const inCourse=inside(p.x,p.y);let best=null;
    for(let i=0;i<course.length;i++){
      const a=course[i],b=course[(i+1)%course.length],q=closest(p.x,p.y,a,b);
      const distance=Math.hypot(p.x-q.x,p.y-q.y);
      if(!best||distance<best.distance)best={a,b,q,distance};
    }
    if(inCourse&&best.distance>=R)break;
    const ex=best.b.x-best.a.x,ey=best.b.y-best.a.y,length=Math.hypot(ex,ey);
    let n={x:-ey/length,y:ex/length};
    const mid={x:(best.a.x+best.b.x)/2,y:(best.a.y+best.b.y)/2};
    if(!inside(mid.x+n.x*3,mid.y+n.y*3)){n.x*=-1;n.y*=-1}
    p.x=best.q.x+n.x*(R+.2);p.y=best.q.y+n.y*(R+.2);
    const dot=v.x*n.x+v.y*n.y;
    if(dot<0){v.x=(v.x-2*dot*n.x)*.78;v.y=(v.y-2*dot*n.y)*.78;if(!simulating)haptic()}
  }
  for(const barrier of barriers){
    const q=closest(p.x,p.y,barrier.a,barrier.b),dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy),min=barrier.r+R;
    if(d>=min)continue;
    const n=d>.001?{x:dx/d,y:dy/d}:{x:0,y:-1};
    p.x=q.x+n.x*(min+.2);p.y=q.y+n.y*(min+.2);
    const dot=v.x*n.x+v.y*n.y;
    if(dot<0){v.x=(v.x-2*dot*n.x)*.78;v.y=(v.y-2*dot*n.y)*.78;if(!simulating)haptic()}
  }
}
const defaults={frogSize:.65,cupSize:.55,indicatorSize:.4,indicatorWidth:.8,shotPower:.95,minimumPower:110,aimResponse:7,smoothingEnd:65,turnSensitivity:1,mineDistance:50,mineAirTime:1.1,flightSpeed:.8,hopHeight:1.4};
let settings={...defaults};
try{
  if(localStorage.getItem('glow-frog-preset-v2')==='GFG1-Z70-F65-C55-I40-P95-M110'){
    const saved=JSON.parse(localStorage.getItem('glow-frog-settings')||'{}');
    const bounds={minimumPower:[0,250],aimResponse:[2,22],smoothingEnd:[25,95],turnSensitivity:[.75,1.8],mineDistance:[10,500],mineAirTime:[.4,2.5],flightSpeed:[.4,1.5],hopHeight:[.5,3]};
    for(const key in defaults)if(Number.isFinite(saved[key])){const [lo,hi]=bounds[key]||[.3,2];settings[key]=Math.max(lo,Math.min(hi,saved[key]))}
  }else{
    localStorage.setItem('glow-frog-settings',JSON.stringify(settings));
    localStorage.setItem('glow-frog-preset-v2','GFG1-Z70-F65-C55-I40-P95-M110');
  }
}catch{}
for(const [key,id] of [['frogSize','frog-size'],['cupSize','cup-size'],['indicatorSize','indicator-size'],['indicatorWidth','indicator-width'],['shotPower','shot-power'],['minimumPower','minimum-power'],['aimResponse','aim-response'],['smoothingEnd','smoothing-end'],['turnSensitivity','turn-sensitivity'],['mineDistance','mine-distance'],['mineAirTime','mine-air-time'],['flightSpeed','flight-speed'],['hopHeight','hop-height']]){
  const slider=document.getElementById(id),output=document.getElementById(id+'-value');
  const format=()=>key==='smoothingEnd'?settings[key]+'%':key==='mineDistance'?settings[key]+' px':key==='mineAirTime'?settings[key].toFixed(2)+' s':key==='minimumPower'||key==='aimResponse'?String(settings[key]):settings[key].toFixed(2)+'×';
  slider.value=settings[key];output.textContent=format();
  slider.addEventListener('input',()=>{settings[key]=Number(slider.value);output.textContent=format();localStorage.setItem('glow-frog-settings',JSON.stringify(settings));updateSettingsCode()});
}
function updateSettingsCode(){document.getElementById('settings-code').value=`GFG1-Z${Math.round(PLAY_ZOOM*100)}-F${Math.round(settings.frogSize*100)}-C${Math.round(settings.cupSize*100)}-I${Math.round(settings.indicatorSize*100)}-W${Math.round(settings.indicatorWidth*100)}-P${Math.round(settings.shotPower*100)}-M${settings.minimumPower}-A${settings.aimResponse}-T${settings.smoothingEnd}-G${Math.round(settings.turnSensitivity*100)}-B${settings.mineDistance}-E${Math.round(settings.mineAirTime*100)}-S${Math.round(settings.flightSpeed*100)}-H${Math.round(settings.hopHeight*100)}`}
updateSettingsCode();
document.getElementById('copy-settings').onclick=async()=>{
  const field=document.getElementById('settings-code'),status=document.getElementById('copy-status');
  try{await navigator.clipboard.writeText(field.value);status.textContent='Copied! Paste the code into chat.'}
  catch{field.focus();field.select();status.textContent='Select the code and use Copy.'}
};
const settingsPanel=document.getElementById('settings'),menuPanel=document.getElementById('menu');
document.getElementById('menu-button').onclick=()=>menuPanel.classList.remove('hidden');
document.getElementById('menu-close').onclick=()=>menuPanel.classList.add('hidden');
document.getElementById('settings-button').onclick=()=>{menuPanel.classList.add('hidden');settingsPanel.classList.remove('hidden')};
document.getElementById('settings-close').onclick=()=>settingsPanel.classList.add('hidden');

function updateAim(dt){
  if(!aimTarget)return;
  const dx=aimTarget.x-frog.x,dy=aimTarget.y-frog.y,len=Math.hypot(dx,dy);
  if(len<.001){aim={...frog};return}
  const rawAngle=Math.atan2(dy,dx),pull=Math.min(1,len*view.s/MAX_PULL);
  if(aimAngle===null){aimAngle=rawAngle;aimRawAngle=rawAngle;aimTargetAngle=rawAngle}
  else{
    const rawDelta=Math.atan2(Math.sin(rawAngle-aimRawAngle),Math.cos(rawAngle-aimRawAngle));
    const blend=Math.max(0,Math.min(1,(pull-.35)/.65));
    const gain=1+(settings.turnSensitivity-1)*blend*blend*(3-2*blend);
    aimTargetAngle+=rawDelta*gain;aimRawAngle=rawAngle;
    const targetAngle=settings.turnSensitivity===1?rawAngle:aimTargetAngle;
    const difference=Math.atan2(Math.sin(targetAngle-aimAngle),Math.cos(targetAngle-aimAngle));
    const responsiveness=pull>=settings.smoothingEnd/100?1:1-Math.exp(-dt*(settings.aimResponse+45*pull));
    aimAngle+=difference*responsiveness;
  }
  aim={x:frog.x+Math.cos(aimAngle)*len,y:frog.y+Math.sin(aimAngle)*len};
}
function power(){
  if(!aim)return null;
  const dx=frog.x-aim.x,dy=frog.y-aim.y,len=Math.hypot(dx,dy);
  if(len<2/view.s)return null;
  const limit=MAX_PULL/view.s,pull=Math.min(1,len/limit);
  const p=pull**2.2,mag=(settings.minimumPower+(760-settings.minimumPower)*p)/Math.sqrt(zoom)*settings.shotPower*(sandAt(frog)>=0?.25:1);
  return{x:dx/len*mag,y:dy/len*mag,p,pull,ux:dx/len,uy:dy/len};
}
function simulate(v,duration,trace=false){simulating=true;try{return simulateRun(v,duration,trace)}finally{simulating=false}}
function simulateRun(v,duration,trace){let p={...frog},vel={x:v.x,y:v.y},points=[{...p}];const dt=1/90,n=Math.ceil(duration/dt);for(let i=0;i<n;i++){p.x+=vel.x*dt;p.y+=vel.y*dt;collision(p,vel);if(trace&&i%4===0)points.push({...p})}points.push({...p});return{p,vel,points}}
function awardPoints(amount,label,x=frog.x,y=frog.y){
  const before=points;points=Math.max(0,points+amount);
  const applied=points-before;
  document.querySelector('#points').textContent=points;
  const shown=amount<0?(applied===0?'0 points':(label||`−${-applied}`).replace(/^−\d+/,`−${-applied}`)):(label||`+${amount}`);
  pointTags.push({x,y,life:1.1,label:shown});
}
function scoreLanding(){for(const target of targets){const d=Math.hypot(frog.x-target.x,frog.y-target.y);if(d<19){awardPoints(2,'+2',target.x,target.y);return}if(d<43){awardPoints(1,'+1',target.x,target.y);return}}}
function inCup(){
  // Match the black opening, with a little allowance for the frog's visible body.
  return Math.hypot(frog.x-hole.x,frog.y-hole.y)<=19*settings.cupSize+3*settings.frogSize;
}
function startSwimming(velocity,index){
  const speed=Math.hypot(velocity.x,velocity.y)||1;
  swim={index,dx:velocity.x/speed,dy:velocity.y/speed,phase:'swim',time:0};
  heading=Math.atan2(swim.dy,swim.dx)+Math.PI/2;
  shot=null;eventFlight=null;moving=true;hint.textContent='Swimming across…';
}
function triggerMine(){
  const mine=mines.find(m=>m!==lastMine&&Math.hypot(frog.x-m.x,frog.y-m.y)<22);
  if(!mine)return false;
  lastMine=mine;haptic();awardPoints(1,'+1 mine',mine.x,mine.y);
  const angle=Math.random()*Math.PI*2,distance=settings.mineDistance/view.s;
  const duration=settings.mineAirTime;
  eventFlight={kind:'mine',time:0,duration,vel:{x:Math.cos(angle)*distance/duration,y:Math.sin(angle)*distance/duration},height:0,spin:(Math.random()<.5?-1:1)*(Math.PI*3+Math.random()*Math.PI*2)/duration};
  shot=null;moving=true;hint.textContent='Boom!';
  for(let i=0;i<18;i++){const a=i*Math.PI*2/18,s=45+Math.random()*100;particles.push({x:mine.x,y:mine.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.45+Math.random()*.35,color:i%2?'#ffb353':'#ff6589'})}
  return true;
}
let drumAudio=null;
function playDrum(){
  try{
    if(!drumAudio)drumAudio=new (window.AudioContext||window.webkitAudioContext)();
    if(drumAudio.state==='suspended')drumAudio.resume();
    const tone=drumAudio.createOscillator(),gain=drumAudio.createGain(),t=drumAudio.currentTime;
    tone.type='sine';tone.frequency.setValueAtTime(175,t);tone.frequency.exponentialRampToValueAtTime(65,t+.18);
    gain.gain.setValueAtTime(.32,t);gain.gain.exponentialRampToValueAtTime(.001,t+.22);
    tone.connect(gain).connect(drumAudio.destination);tone.start(t);tone.stop(t+.23);
  }catch{}
}
function triggerDrum(){
  // The drum's visible rim reaches 31 units; count the frog's body overlap too.
  const hitRadius=31+7*settings.frogSize;
  const drum=drums.find(d=>d!==lastDrum&&Math.hypot(frog.x-d.x,frog.y-d.y)<=hitRadius);
  if(!drum)return false;
  lastDrum=drum;drum.hitAt=clock;heading=drum.angle+Math.PI/2;awardPoints(1,'+1 drum',drum.x,drum.y);playDrum();haptic();
  const duration=.82,distance=330;
  eventFlight={kind:'drum',wait:.18,time:0,duration,vel:{x:Math.cos(drum.angle)*distance/duration,y:Math.sin(drum.angle)*distance/duration},height:0,spin:0};
  shot=null;moving=true;hint.textContent='Boom-boom!';
  for(let i=0;i<12;i++){const a=i*Math.PI/6;particles.push({x:drum.x,y:drum.y,vx:Math.cos(a)*80,vy:Math.sin(a)*80,life:.45,color:'#ffe198'})}
  return true;
}
function triggerLeaf(){
  const leaf=leaves.find(l=>{
    if(l===lastLeaf)return false;
    const dx=frog.x-l.x,dy=frog.y-l.y,along=dx*Math.cos(l.angle)+dy*Math.sin(l.angle),across=-dx*Math.sin(l.angle)+dy*Math.cos(l.angle);
    const body=7*settings.frogSize;
    return ((along-4)/(38+body))**2+(across/(20+body))**2<=1;
  });
  if(!leaf)return false;
  lastLeaf=leaf;leaf.hitAt=clock;haptic();heading=leaf.angle+Math.PI/2;awardPoints(1,'+1 leaf',leaf.x,leaf.y);
  const duration=.82,distance=330;
  eventFlight={kind:'leaf',wait:.26,time:0,duration,vel:{x:Math.cos(leaf.angle)*distance/duration,y:Math.sin(leaf.angle)*distance/duration},height:0,spin:0};
  shot=null;moving=true;hint.textContent='Leaf fling!';
  for(let i=0;i<9;i++){const a=leaf.angle+(i-4)*.18;particles.push({x:leaf.x,y:leaf.y,vx:Math.cos(a)*(60+i*4),vy:Math.sin(a)*(60+i*4),life:.5,color:'#a8ffad'})}
  return true;
}
function triggerNet(velocity){
  const net=nets.find(n=>n!==lastNet&&Math.hypot(frog.x-n.x,frog.y-n.y)<=n.r+6*settings.frogSize);
  if(!net)return false;
  const speed=Math.hypot(velocity.x,velocity.y);
  if(speed<.01)return false;
  lastNet=net;net.hitAt=clock;haptic();awardPoints(1,'+1 net',net.x,net.y);
  const dx=velocity.x/speed,dy=velocity.y/speed,duration=.72,distance=260;
  heading=Math.atan2(dy,dx)+Math.PI/2;
  eventFlight={kind:'net',wait:.13,time:0,duration,vel:{x:dx*distance/duration,y:dy*distance/duration},height:0,spin:0};
  shot=null;moving=true;hint.textContent='Boing!';
  for(let i=0;i<12;i++){const a=i*Math.PI/6;particles.push({x:net.x,y:net.y,vx:Math.cos(a)*60,vy:Math.sin(a)*60,life:.45,color:'#a6f4e6'})}
  return true;
}
function snakeShake(time){
  const phase=(time-.45)/1.1;
  return phase>0&&phase<1?Math.sin(Math.PI*phase)*Math.sin(phase*1.1*24):0;
}
function snakeHead(attack){
  const {patch,from,time}=attack,reach={x:from.x-12,y:from.y+8};
  if(time<.18){
    const u=Math.max(0,time/.18),snap=1-(1-u)**3;
    return{x:patch.x+(reach.x-patch.x)*snap,y:patch.y+12+(reach.y-patch.y-12)*snap};
  }
  if(time<.45){
    const u=(time-.18)/.27,pull=u*u*(3-2*u);
    return{x:reach.x+(patch.x-reach.x)*pull,y:reach.y+(patch.y-43-reach.y)*pull};
  }
  return{x:patch.x+12*snakeShake(time),y:patch.y-43};
}
function retreatHead(retreat){
  const u=Math.min(1,retreat.time/.48),ease=u*u*(3-2*u);
  return{x:retreat.from.x+(retreat.patch.x-retreat.from.x)*ease,y:retreat.from.y+(retreat.patch.y+14-retreat.from.y)*ease};
}
function triggerSnake(){
  const patch=snakes.find(s=>s!==lastSnake&&((frog.x-s.x)/(s.rx+6*settings.frogSize))**2+((frog.y-s.y)/(s.ry+6*settings.frogSize))**2<=1);
  if(!patch)return false;
  lastSnake=patch;haptic();awardPoints(-2,'−2 snake',patch.x,patch.y);
  snakeAttack={patch,from:{...frog},time:0};shot=null;eventFlight=null;moving=true;hint.textContent='Snake!';
  return true;
}
function triggerSand(){
  if(sandAt(frog)<0)return false;
  awardPoints(-1,'−1 sand');haptic();
  shot=null;eventFlight=null;moving=false;hint.textContent='Stuck in sand · shots have quarter power.';
  for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*55,vy:(Math.random()-.5)*45,life:.5,color:'#e4c58e'});
  return true;
}
function launch(){const v=power();if(!v||v.pull<=0)return;aim=null;aimTarget=null;aimAngle=null;lastMine=null;lastDrum=null;lastLeaf=null;lastNet=null;lastSnake=null;heading=Math.atan2(v.y,v.x)+Math.PI/2;strokes++;strokesEl.textContent=strokes;haptic(true);moving=true;const speed=settings.flightSpeed;shot={phase:0,time:0,vel:{x:v.x*speed,y:v.y*speed},duration:(.25+.45*Math.sqrt(v.p))/speed,strength:v.p,height:0,maxPhase:v.pull<=.2?0:v.pull<.5?1:2,flightSpeed:speed};hint.textContent='Hop, hop, hop…';}
function update(dt){
  clock+=dt;
  if(snakeRetreat){snakeRetreat.time+=dt;if(snakeRetreat.time>=.48)snakeRetreat=null}
  if(snakeAttack){
    const attack=snakeAttack;attack.time+=dt;
    const head=snakeHead(attack);
    if(attack.time>=.18){frog.x=head.x+12;frog.y=head.y-8}
    if(attack.time>=1.75){
      snakeRetreat={patch:attack.patch,from:snakeHead(attack),time:0};
      snakeAttack=null;
      const angle=Math.random()*Math.PI*2,duration=.78,distance=240;
      heading=angle+Math.PI/2;
      eventFlight={kind:'snake',time:0,duration,vel:{x:Math.cos(angle)*distance/duration,y:Math.sin(angle)*distance/duration},height:0,spin:(Math.random()<.5?-1:1)*Math.PI*2/duration};
      hint.textContent='Tossed!';
    }
  }else if(eventFlight){
    const blast=eventFlight;
    if(blast.wait>0){blast.wait=Math.max(0,blast.wait-dt)}else{
    const steps=Math.max(1,Math.ceil(dt*100)),step=dt/steps;
    for(let i=0;i<steps;i++){
      frog.x+=blast.vel.x*step;frog.y+=blast.vel.y*step;
      collision(frog,blast.vel);
    }
    blast.time=Math.min(blast.duration,blast.time+dt);
    blast.height=(blast.kind==='mine'?135:blast.kind==='drum'?105:blast.kind==='net'?95:90)*Math.sin(Math.PI*blast.time/blast.duration);
    if(blast.time>=blast.duration){
      eventFlight=null;
      if(inCup()){moving=false;win()}
      else{
        const landingWater=waterAt(frog);
        if(landingWater>=0)startSwimming(blast.vel,landingWater);
        else if(!triggerSand()&&!triggerMine()&&!triggerDrum()&&!triggerLeaf()&&!triggerNet(blast.vel)&&!triggerSnake()){scoreLanding();moving=false;hint.textContent='Drag back anywhere, then release to jump.'}
      }
    }
    }
  }else if(swim){
    if(swim.phase==='shore'){
      swim.time-=dt;
      if(swim.time<=0){
        const dx=swim.dx,dy=swim.dy;swim=null;
        shot={phase:2,time:0,vel:{x:dx*115,y:dy*115},duration:.30,strength:.4,height:0,shoreHop:true};
        hint.textContent='One last hop onto shore!';
      }
    }else{
      // Breaststroke: continuous glide, with a faster push and slower tucked recovery.
      const steps=Math.max(1,Math.ceil(dt*100)),step=dt/steps;
      for(let i=0;i<steps;i++){
        const completedStroke=swim.time+step>=.75;
        swim.time=(swim.time+step)%.75;
        const extension=swimExtension(swim.time),speed=105+255*extension;
        frog.x+=swim.dx*speed*step;frog.y+=swim.dy*speed*step;
        if(waterAt(frog)!==swim.index){swim.phase='shore';swim.time=.18;break}
        if(completedStroke)awardPoints(1,'+1 stroke');
      }
    }
  }else if(shot){
    if(shot.landed){
      shot.pause-=dt;
      if(shot.pause<=0){
        const previous=shot.phase;
        shot.phase++;
        shot.time=0;
        const bounceScale=previous===0?.40/shot.flightSpeed:.34;
        shot.vel.x*=bounceScale;
        shot.vel.y*=bounceScale;
        shot.duration=previous===0?.38:.27;
        shot.landed=false;
      }
    }else{
      const remaining=Math.max(0,shot.duration-shot.time),flightDt=Math.min(dt,remaining);
      shot.time+=flightDt;
      const hop=shot.phase,prog=Math.min(1,shot.time/shot.duration);
      const steps=Math.max(1,Math.ceil(flightDt*100)),step=flightDt/steps;
      for(let i=0;i<steps;i++){
        frog.x+=shot.vel.x*step;frog.y+=shot.vel.y*step;
        collision(frog,shot.vel);
        if(Math.hypot(shot.vel.x,shot.vel.y)>1)heading=Math.atan2(shot.vel.y,shot.vel.x)+Math.PI/2;
        const landingProgress=(shot.time-flightDt+(i+1)*step)/shot.duration;
        if(landingProgress>.93&&inCup()){
          shot.height=0;shot=null;moving=false;win();break;
        }
      }
      if(shot){
        shot.height=(hop===0?42*settings.hopHeight:hop===1?18:8)*Math.sqrt(shot.strength)*Math.sin(Math.PI*prog);
        if(prog>=1){
          shot.height=0;
          const landingWater=waterAt(frog);
          if(landingWater>=0)startSwimming(shot.vel,landingWater);
          else if(triggerSand()||triggerMine()||triggerDrum()||triggerLeaf()||triggerNet(shot.vel)||triggerSnake()){
            // A course event replaces this hop before ordinary bounce resolution.
          }else{
          for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,life:.5,color:hop===0?'#6affdc':'#ec8dff'});
          if(hop<shot.maxPhase){shot.landed=true;shot.pause=.14}
          else{scoreLanding();shot=null;moving=false;hint.textContent='Drag back anywhere, then release to jump.'}
          }
        }
      }
    }
  }
  if(won&&winFrom){
    winTime+=dt;
    const approach=Math.min(1,winTime/.25),easeIn=1-(1-approach)**3;
    frog.x=winFrom.x+(hole.x-winFrom.x)*easeIn;
    frog.y=winFrom.y+(hole.y-winFrom.y)*easeIn;
  }
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0);
  for(const tag of pointTags){tag.life-=dt;tag.y-=dt*25}pointTags=pointTags.filter(tag=>tag.life>0);
  const target=cameraTarget(),ease=1-Math.exp(-dt*(shot||swim||eventFlight||snakeAttack?4.2:4.6));
  if(!exploring){view.x+=(target.x-view.x)*ease;view.y+=(target.y-view.y)*ease;}
}
function win(){
  won=true;winTime=0;winFrom={...frog};haptic(true);
  document.querySelector('#eyebrow').textContent=`HOLE 0${levelIndex+1} COMPLETE`;
  document.querySelector('#heading').textContent=strokes===1?'Frog in one!':'Nice hopping!';
  document.querySelector('#message').textContent=`You made it in ${strokes} ${strokes===1?'stroke':'strokes'} and earned ${points} ${points===1?'point':'points'}. Par is ${levels[levelIndex].par}.`;
  document.querySelector('#play').textContent=levelIndex<levels.length-1?'Next level':'Play again';
  document.querySelector('#overlay-close').classList.add('hidden');
  localStorage.setItem('glow-frog-continue',String(Math.min(levels.length-1,levelIndex+1)));
  clearTimeout(winTimer);winTimer=setTimeout(()=>overlay.classList.remove('hidden'),1300);
}
function reset(){
  clearTimeout(winTimer);winTimer=null;winTime=0;winFrom=null;
  frog={...start};heading=0;strokes=0;points=0;pointTags=[];strokesEl.textContent='0';document.querySelector('#points').textContent='0';
  shot=null;swim=null;eventFlight=null;lastMine=null;lastDrum=null;lastLeaf=null;lastNet=null;lastSnake=null;snakeAttack=null;snakeRetreat=null;aim=null;aimTarget=null;aimAngle=null;dragStart=null;moving=false;won=false;particles=[];
  Object.assign(view,cameraTarget());
  hint.textContent=exploring?'Drag to explore · pinch to zoom.':'Drag back anywhere, then release to jump.';
  overlay.classList.add('hidden');
}
function selectLevel(index){
  levelIndex=index;const level=levels[index];
  course=level.course;start=level.start;hole=level.hole;barriers=level.barriers;puddles=level.puddles;targets=level.targets;mines=level.mines;drums=level.drums;leaves=level.leaves;nets=level.nets;snakes=level.snakes;sands=level.sands;
  document.querySelector('#par').textContent=`PAR ${level.par}`;
  localStorage.setItem('glow-frog-continue',String(index));
  continueLevel=index;
  if(exploring)exploreButton.click();
  document.querySelector('#level-list').classList.add('hidden');
  reset();
}
const playButton=document.querySelector('#play'),chooseButton=document.querySelector('#choose-level');
let continueLevel=Math.max(0,Math.min(levels.length-1,Number(localStorage.getItem('glow-frog-continue'))||0));
playButton.textContent=`Continue: Level ${continueLevel+1}`;
playButton.onclick=()=>selectLevel(won?Math.min(levelIndex+1,levels.length-1):continueLevel);
chooseButton.onclick=()=>document.querySelector('#level-list').classList.toggle('hidden');
document.querySelector('#level-one').onclick=()=>selectLevel(0);
document.querySelector('#level-two').onclick=()=>selectLevel(1);
document.querySelector('#level-three').onclick=()=>selectLevel(2);
document.querySelector('#level-four').onclick=()=>selectLevel(3);
document.querySelector('#levels-button').onclick=()=>{
  menuPanel.classList.add('hidden');
  document.querySelector('#eyebrow').textContent='CHOOSE A LEVEL';
  document.querySelector('#heading').textContent='Glow Frog Golf';
  document.querySelector('#message').textContent='Continue where you left off, or jump to any course.';
  playButton.textContent=`Continue: Level ${continueLevel+1}`;
  document.querySelector('#level-list').classList.remove('hidden');
  document.querySelector('#overlay-close').classList.remove('hidden');
  overlay.classList.remove('hidden');
};
document.querySelector('#overlay-close').onclick=()=>overlay.classList.add('hidden');
function pointerDistance(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function pointerCenter(){const [a,b]=[...pointers.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
const exploreButton=document.getElementById('explore');
exploreButton.onclick=()=>{
  exploring=!exploring;aim=null;aimTarget=null;aimAngle=null;dragStart=null;pinch=null;pointers.clear();gestureBlocked=false;
  if(exploring){
    document.querySelector('#map-icon').classList.add('hidden');document.querySelector('#play-icon').classList.remove('hidden');
    exploreButton.setAttribute('aria-label','Return to play');exploreButton.title='Return to play';
    document.querySelector('#explore-zoom').classList.remove('hidden');hint.textContent='Drag to explore · pinch to zoom.';
    exploreButton.setAttribute('aria-pressed','true');
  }else{
    document.querySelector('#map-icon').classList.remove('hidden');document.querySelector('#play-icon').classList.add('hidden');
    exploreButton.setAttribute('aria-label','Explore map');exploreButton.title='Explore map';
    document.querySelector('#explore-zoom').classList.add('hidden');hint.textContent='Drag back anywhere, then release to jump.';
    exploreButton.setAttribute('aria-pressed','false');setZoom(PLAY_ZOOM);Object.assign(view,cameraTarget());
  }
};
canvas.addEventListener('pointerdown',e=>{
  if(!drumAudio){try{drumAudio=new (window.AudioContext||window.webkitAudioContext)();drumAudio.resume()}catch{}}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
  if(exploring){if(pointers.size>=2){const center=pointerCenter();pinch={distance:pointerDistance(),zoom,anchor:{x:(center.x-view.x)/view.s,y:(center.y-view.y)/view.s}}}return}
  if(pointers.size>=2){aim=null;aimTarget=null;aimAngle=null;dragStart=null;gestureBlocked=true;return}
  if(moving||won||!overlay.classList.contains('hidden')||gestureBlocked)return;
  dragStart={x:e.clientX,y:e.clientY};aimTarget={...frog};aimAngle=null;aim={...frog};
});
canvas.addEventListener('pointermove',e=>{
  const previous=pointers.get(e.pointerId);if(!previous)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(exploring){
    if(pointers.size>=2){
      if(!pinch){const center=pointerCenter();pinch={distance:pointerDistance(),zoom,anchor:{x:(center.x-view.x)/view.s,y:(center.y-view.y)/view.s}}}
      const center=pointerCenter();setZoom(pinch.zoom*pointerDistance()/Math.max(1,pinch.distance),center.x,center.y);
      view.x=center.x-pinch.anchor.x*view.s;view.y=center.y-pinch.anchor.y*view.s;
    }else{view.x+=e.clientX-previous.x;view.y+=e.clientY-previous.y}
    return;
  }
  if(dragStart&&!gestureBlocked)aimTarget={x:frog.x+(e.clientX-dragStart.x)/view.s,y:frog.y+(e.clientY-dragStart.y)/view.s};
});
function endPointer(e,cancel=false){
  if(!pointers.has(e.pointerId))return;
  if(!exploring&&dragStart&&!gestureBlocked&&!cancel){aimTarget={x:frog.x+(e.clientX-dragStart.x)/view.s,y:frog.y+(e.clientY-dragStart.y)/view.s};updateAim(.016);launch()}
  pointers.delete(e.pointerId);
  if(pointers.size<2)pinch=null;
  if(!pointers.size){gestureBlocked=false;aim=null;aimTarget=null;aimAngle=null;dragStart=null}
}
canvas.addEventListener('pointerup',e=>endPointer(e));canvas.addEventListener('pointercancel',e=>endPointer(e,true));
canvas.addEventListener('wheel',e=>{if(!exploring)return;e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)},{passive:false});
document.querySelector('#reset').onclick=()=>{menuPanel.classList.add('hidden');reset()};
function line(points,color,width,glow=0){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowBlur=glow;ctx.shadowColor=color;ctx.stroke();ctx.shadowBlur=0}
function circle(x,y,r,color,glow=0){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.shadowBlur=glow;ctx.shadowColor=color;ctx.fill();ctx.shadowBlur=0}
function drawBackground(){const box=bounds(),bx=box.minX-700,by=box.minY-700,bw=box.maxX-box.minX+1400,bh=box.maxY-box.minY+1400,left=-view.x/view.s-50,right=left+view.w/view.s+100,top=-view.y/view.s-50,bottom=top+view.h/view.s+100,visible=(x,y)=>x>left&&x<right&&y>top&&y<bottom;ctx.fillStyle='#090719';ctx.fillRect(bx,by,bw,bh);let grad=ctx.createRadialGradient(110,400,30,190,380,1000);grad.addColorStop(0,'#292051');grad.addColorStop(1,'#090719');ctx.fillStyle=grad;ctx.fillRect(bx,by,bw,bh);for(let i=0;i<Math.ceil(bw*bh/17000);i++){let x=bx+(i*187.17)%bw,y=by+(i*361.41)%bh;if(visible(x,y))circle(x,y,(i%3+1)*.7,i%3?'#7c47a4':'#3eacdb',2)}
// Bioluminescent foliage and lava pebbles live outside the playable border.
for(let i=0;i<Math.ceil(bw*bh/43000);i++){let x=bx+(i*129.7+12)%bw,y=by+(i*201.3+81)%bh;if(!visible(x,y)||inside(x,y)||Math.hypot(x-hole.x,y-hole.y)<42)continue;const size=7+i%4*3,c=i%3===0?'#ff66bc':i%3===1?'#30d8c2':'#a579ff';for(let j=0;j<5;j++){let a=j*Math.PI*2/5+clock*.04;line([{x,y},{x:x+Math.cos(a)*size,y:y+Math.sin(a)*size}],c,2,7);circle(x+Math.cos(a)*size,y+Math.sin(a)*size,2.4,c,5)}}
for(let i=0;i<Math.ceil(bw*bh/120000);i++){let x=bx+(i*143.7+25)%bw,y=by+(i*299.3+51)%bh;if(!visible(x,y)||inside(x,y))continue;circle(x,y,4+i%3,'#b8485b',9);circle(x-1,y-1,1.5,'#ff994c',7)}}
function tracePolygon(points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}
function bounds(){return course.reduce((b,p)=>({minX:Math.min(b.minX,p.x),minY:Math.min(b.minY,p.y),maxX:Math.max(b.maxX,p.x),maxY:Math.max(b.maxY,p.y)}),{minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity})}
function drawCourse(){
  const b=bounds();tracePolygon(course);ctx.fillStyle='#101229';ctx.fill();ctx.save();ctx.clip();
  const g=ctx.createLinearGradient(b.minX,b.minY,b.maxX,b.maxY);
  g.addColorStop(0,'#26313d');g.addColorStop(1,'#111528');ctx.fillStyle=g;ctx.fillRect(b.minX,b.minY,b.maxX-b.minX,b.maxY-b.minY);
  // A rough grass fringe follows the actual rail, including the inside bend of the hook.
  tracePolygon(course);ctx.strokeStyle='#234b38';ctx.lineWidth=105;ctx.stroke();
  tracePolygon(course);ctx.strokeStyle='#437c4e';ctx.lineWidth=58;ctx.stroke();
  for(let y=Math.floor(b.minY/38)*38;y<b.maxY;y+=38)for(let x=Math.floor(b.minX/38)*38;x<b.maxX;x+=38){
    if(!inside(x,y))continue;
    if((x+y)%4<2)circle(x+(y%17),y,1.2,'#33545b');
  }
  for(let i=0;i<course.length;i++){const a=course[i],b=course[(i+1)%course.length],length=Math.hypot(b.x-a.x,b.y-a.y);for(let j=24;j<length;j+=34){const x=a.x+(b.x-a.x)*j/length,y=a.y+(b.y-a.y)*j/length;line([{x:x-5,y:y+3},{x,y:y-6},{x:x+5,y:y+4}],j%3?'#81b86a':'#58a477',2)}}
  ctx.restore();const edges=[...course,course[0]];
  line(edges,'#1c7e98',16,18);line(edges,'#62ffdf',5,13);line(edges,'#b77aff',1.8,9);
  for(let i=0;i<course.length;i++){const a=course[i],b=course[(i+1)%course.length],steps=Math.floor(Math.hypot(a.x-b.x,a.y-b.y)/22);for(let j=1;j<steps;j++){const t=j/steps;circle(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,1.6,'#cc8bff',5)}}
  for(const barrier of barriers){line([barrier.a,barrier.b],'#1c7e98',barrier.r*2+8,18);line([barrier.a,barrier.b],'#62ffdf',barrier.r*2,13);line([barrier.a,barrier.b],'#b77aff',3,8);for(const end of [barrier.a,barrier.b])circle(end.x,end.y,barrier.r,'#62ffdf',12)}
}
function drawWater(){
  if(!puddles.length)return;
  ctx.save();tracePolygon(course);ctx.clip();
  for(const w of puddles){
    const points=w._polygon||(w._polygon=shapePoints(w));
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
    const radius=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))*.7;
    const g=ctx.createRadialGradient(cx-radius*.3,cy-radius*.3,5,cx,cy,radius);
    g.addColorStop(0,'#197b90');g.addColorStop(1,'#0a3d62');tracePolygon(points);ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle='#79ffe4';ctx.lineWidth=3;ctx.shadowColor='#4be9ee';ctx.shadowBlur=12;ctx.stroke();ctx.shadowBlur=0;
    ctx.save();ctx.clip();for(let i=0;i<12;i++){const x=cx+Math.cos(i*2.4)*radius*.52,y=cy+Math.sin(i*2.4)*radius*.42;circle(x,y,2,'#9dfbe8aa',4)}ctx.restore();
  }
  ctx.restore();
}
function drawSwimOverlay(){
  if(!swim||swim.phase==='shore')return;
  ctx.save();
  ctx.globalAlpha=.48;ctx.beginPath();ctx.ellipse(frog.x,frog.y+5,28*settings.frogSize,32*settings.frogSize,0,0,Math.PI*2);ctx.fillStyle='#238ba6';ctx.fill();
  ctx.globalAlpha=.95;
  for(let i=0;i<3;i++){
    const phase=(clock*2.5+i/3)%1,r=8+phase*23;
    ctx.beginPath();ctx.ellipse(frog.x-swim.dx*phase*17,frog.y-swim.dy*phase*17,r,r*.42,Math.atan2(swim.dy,swim.dx),0,Math.PI*2);
    ctx.strokeStyle=`rgba(154,255,240,${(1-phase)*.8})`;ctx.lineWidth=2;ctx.stroke();
  }
  ctx.restore();
}
function drawTargets(){
  for(const t of targets){
    circle(t.x,t.y,44,'#ffb55b30',8);
    ctx.beginPath();ctx.arc(t.x,t.y,43,0,Math.PI*2);ctx.strokeStyle='#ffc66d';ctx.lineWidth=4;ctx.shadowColor='#ff9d50';ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;
    circle(t.x,t.y,20,'#f473b733',6);
    ctx.beginPath();ctx.arc(t.x,t.y,19,0,Math.PI*2);ctx.strokeStyle='#ff83cb';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#fff2cb';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('1',t.x,t.y-27);
    ctx.fillStyle='#fff';ctx.font='bold 16px system-ui';ctx.fillText('2',t.x,t.y+6);
  }
}
function drawMines(){
  for(const m of mines){
    ctx.save();ctx.translate(m.x,m.y);
    circle(0,0,22,'#ff7e6444',10);circle(0,0,16,'#342436',8);
    ctx.strokeStyle='#ff9c5d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4;circle(Math.cos(a)*11,Math.sin(a)*11,1.5,'#ffca75',3)}
    circle(0,0,4,'#ff5e76',8);ctx.restore();
  }
}
function drawDrums(){
  for(const d of drums){
    ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.angle+Math.PI/2);
    const pulse=Math.max(0,1-(clock-(d.hitAt??-10))/.35);
    ctx.scale(1+pulse*.15,1-pulse*.12);
    circle(0,3,31,'#180d25',12);circle(0,0,28,'#573224',9);
    circle(0,0,24,'#d79958',7);circle(0,0,19,'#6b382c',4);
    ctx.strokeStyle='#ffdc97';ctx.lineWidth=2;
    for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*12,-12);ctx.lineTo(side*12,12);ctx.stroke()}
    circle(-7,4,2.5,'#ffe3a5',3);circle(7,4,2.5,'#ffe3a5',3);
    ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(-7,-5);ctx.lineTo(-3,-5);ctx.lineTo(-3,0);ctx.lineTo(3,0);ctx.lineTo(3,-5);ctx.lineTo(7,-5);ctx.closePath();
    ctx.fillStyle='#86ffe0';ctx.shadowColor='#53ffe4';ctx.shadowBlur=9;ctx.fill();ctx.restore();
  }
}
function drawLeaves(){
  for(const leaf of leaves){
    ctx.save();ctx.translate(leaf.x,leaf.y);ctx.rotate(leaf.angle+Math.PI/2);
    const age=clock-(leaf.hitAt??-10),bend=age>=0&&age<.52?Math.sin(Math.PI*age/.52)*.22:0;
    ctx.rotate(bend);
    ctx.beginPath();ctx.moveTo(0,36);ctx.quadraticCurveTo(-24,30,-30,2);ctx.quadraticCurveTo(-23,-27,0,-45);
    ctx.quadraticCurveTo(23,-27,30,2);ctx.quadraticCurveTo(24,30,0,36);ctx.closePath();
    ctx.fillStyle='#28b788';ctx.shadowColor='#61ffd1';ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='#80ffe0';ctx.lineWidth=2.5;ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,32);ctx.quadraticCurveTo(3,-4,0,-41);ctx.strokeStyle='#b6ffc1';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#83edbd';ctx.lineWidth=1.7;
    for(let y=18;y>=-24;y-=12)for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(side*(24-Math.abs(y)*.35),y-9);ctx.stroke();
    }
    ctx.restore();
  }
}
function drawNets(){
  for(const n of nets){
    ctx.save();ctx.translate(n.x,n.y);
    const age=clock-(n.hitAt??-10);
    let dip=0;
    if(age>=0&&age<.275)dip=Math.sin(age/.275*Math.PI/2);
    else if(age<.43&&age>=.275)dip=Math.cos((age-.275)/.155*Math.PI/2);
    else if(age>=.43&&age<.85){const t=age-.43;dip=-.16*Math.exp(-8*t)*Math.sin(t*28)}
    circle(0,0,n.r+4,'#6b3f2f',12);circle(0,0,n.r,'#15262f',8);
    ctx.save();ctx.beginPath();ctx.arc(0,0,n.r-3,0,Math.PI*2);ctx.clip();
    ctx.strokeStyle='#b6e7d3';ctx.lineWidth=2;ctx.globalAlpha=.85;
    // The mesh stretches near its center while every strand stays fixed at the rim.
    const warp=(x,y)=>{
      const radius=Math.hypot(x,y),falloff=Math.max(0,1-(radius/(n.r-3))**2)**2;
      return{x:x*(1+.12*dip*falloff),y:y*(1+.12*dip*falloff)+7*dip*falloff};
    };
    for(let offset=-66;offset<=66;offset+=11)for(const slope of [-1,1]){
      ctx.beginPath();
      for(let x=-70;x<=70;x+=3){const p=warp(x,slope*x+offset);if(x===-70)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)}
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();ctx.arc(0,0,n.r-2,0,Math.PI*2);ctx.strokeStyle='#e8bd86';ctx.lineWidth=5;ctx.shadowColor='#8cf8d8';ctx.shadowBlur=8;ctx.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4;circle(Math.cos(a)*n.r,Math.sin(a)*n.r,3,'#f5d9a1',3)}
    ctx.restore();
  }
}
function drawSand(){
  ctx.save();tracePolygon(course);ctx.clip();
  for(const sand of sands){
    const points=sand._polygon||(sand._polygon=shapePoints(sand));tracePolygon(points);
    ctx.fillStyle='#c7a274';ctx.fill();ctx.strokeStyle='#f3d49a';ctx.lineWidth=2;ctx.stroke();
    ctx.save();ctx.clip();const xs=points.map(p=>p.x),ys=points.map(p=>p.y),minX=Math.min(...xs),minY=Math.min(...ys),width=Math.max(...xs)-minX,height=Math.max(...ys)-minY;
    for(let i=0;i<90;i++){const x=minX+(i*43.7%97)/97*width,y=minY+(i*71.3%101)/101*height;circle(x,y,i%4===0?1.6:.8,i%3===0?'#f2d9a3':'#805f42')}
    ctx.restore();
  }
  ctx.restore();
}
function drawSnakes(){
  for(const patch of snakes){
    ctx.save();ctx.translate(patch.x,patch.y);
    const edge=[[-1,0],[-.86,-.57],[-.53,-.94],[-.1,-.87],[.32,-1],[.81,-.66],[1,.03],[.8,.64],[.35,.95],[-.13,.86],[-.65,.98],[-.96,.45]];
    ctx.beginPath();
    for(let i=0;i<edge.length;i++){
      const a=edge[i],b=edge[(i+1)%edge.length];
      if(i===0)ctx.moveTo((edge.at(-1)[0]+a[0])*.5*patch.rx,(edge.at(-1)[1]+a[1])*.5*patch.ry);
      ctx.quadraticCurveTo(a[0]*patch.rx,a[1]*patch.ry,(a[0]+b[0])*.5*patch.rx,(a[1]+b[1])*.5*patch.ry);
    }
    ctx.closePath();ctx.fillStyle='#18583f';ctx.fill();ctx.clip();
    for(let row=-4;row<=4;row++)for(let col=-5;col<=5;col++){
      const x=col*15+(row%2)*7,y=row*13,size=2.6;
      ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();
      ctx.fillStyle=(row+col)%3===0?'#408765':'#2e7558';ctx.fill();
    }
    ctx.restore();
    if(snakeAttack?.patch===patch||snakeRetreat?.patch===patch){
      const retreat=snakeRetreat?.patch===patch?snakeRetreat:null;
      const head=retreat?retreatHead(retreat):snakeHead(snakeAttack);
      ctx.save();
      if(retreat){const u=retreat.time/.48;ctx.globalAlpha=Math.min(1,(1-u)/.3)}
      ctx.beginPath();ctx.moveTo(patch.x,patch.y+15);
      ctx.quadraticCurveTo(patch.x+(head.x-patch.x)*.3-18,patch.y-24,head.x,head.y+5);
      ctx.strokeStyle='#165e47';ctx.lineWidth=18;ctx.lineCap='round';ctx.stroke();
      ctx.strokeStyle='#75d889';ctx.lineWidth=4;ctx.stroke();
      ctx.beginPath();ctx.ellipse(head.x,head.y,15,11,-.2,0,Math.PI*2);ctx.fillStyle='#55b86c';ctx.fill();
      circle(head.x-6,head.y-4,2.5,'#fff2b4');circle(head.x+6,head.y-4,2.5,'#fff2b4');
      circle(head.x-6,head.y-4,1.2,'#172322');circle(head.x+6,head.y-4,1.2,'#172322');
      ctx.restore();
    }
  }
}
function drawPointTags(){for(const tag of pointTags){ctx.save();ctx.globalAlpha=Math.min(1,tag.life*2);ctx.font='bold 17px system-ui';ctx.textAlign='center';const penalty=tag.label.startsWith('−');ctx.fillStyle=penalty?'#ffabb7':'#ffe69d';ctx.shadowColor=penalty?'#ff6580':'#ffaf4e';ctx.shadowBlur=10;ctx.fillText(tag.label,tag.x,tag.y);ctx.restore()}}
function drawHole(){ctx.save();ctx.translate(hole.x,hole.y);ctx.scale(settings.cupSize,settings.cupSize);ctx.translate(-hole.x,-hole.y);circle(hole.x,hole.y,30,'#4d3172',20);circle(hole.x,hole.y,23,'#df7cff',18);circle(hole.x,hole.y,19,'#050712');for(let i=0;i<7;i++){let a=i*Math.PI*2/7+clock*.35;circle(hole.x+27*Math.cos(a),hole.y+27*Math.sin(a),2,'#ffbaff',6)}ctx.restore()}
function drawDecor(){
  for(const [x,y,c] of [[65,351,'#f071cb'],[1128,393,'#7be8d8'],[60,2181,'#d881ff']]){circle(x,y,17,'#241632',14);ctx.fillStyle='#544260';ctx.fillRect(x-10,y-20,20,35);circle(x-5,y-6,2,c,9);circle(x+5,y-6,2,c,9);line([{x:x-5,y:y+6},{x,y:y+9},{x:x+5,y:y+6}],c,2,6)}
  for(const [x,y] of [[69,1050],[1137,1623]]){line([{x,y:y+20},{x,y:y-10}],'#66465c',4);circle(x,y-14,5,'#ff8d42',17);circle(x,y-19,3,'#ffe979',11)}
}
function drawSittingFrog(){
  circle(-7,8,4.5,'#32b999',6);circle(7,8,4.5,'#32b999',6);
  circle(-9,-1,3.2,'#42cba3',5);circle(9,-1,3.2,'#42cba3',5);
  circle(0,0,10.5,'#53edba',12);
  circle(-6.8,-7.5,4.5,'#71ffd0',5);circle(6.8,-7.5,4.5,'#71ffd0',5);
  circle(-6.8,-8.2,2,'#140e28');circle(6.8,-8.2,2,'#140e28');
}
function swimExtension(t){return (1-Math.cos(2*Math.PI*t/.75))/2}
function drawLeapingFrog(extension=1){
  // One held airborne pose: four limbs stretched from a longer body.
  if(extension>.02)for(const side of [-1,1]){
    const arm={x:side*(6+4*extension),y:-4-10*extension};
    const leg={x:side*(6+8*extension),y:8+21*extension};
    line([{x:side*6,y:-4},{x:side*(6+2*extension),y:-4-5*extension},arm],'#42cba3',3.8,5);
    line([{x:side*6,y:8},{x:side*(6+4*extension),y:8+11*extension},leg],'#32b999',4.5,5);
    for(const tip of [arm,leg]){
      circle(tip.x,tip.y,2.5,'#71ffd0',4);
      circle(tip.x+side*3*extension,tip.y+2*extension,1.5,'#71ffd0',3);
    }
  }
  ctx.beginPath();ctx.ellipse(0,2,8,13,0,0,Math.PI*2);ctx.fillStyle='#53edba';ctx.shadowColor='#53edba';ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
  circle(-5,-8,4,'#71ffd0',5);circle(5,-8,4,'#71ffd0',5);
  circle(-5,-9,1.8,'#140e28');circle(5,-9,1.8,'#140e28');
}
function drawFrog(){
  const h=eventFlight?.height||shot?.height||0;ctx.save();ctx.translate(frog.x,frog.y);const dip=won?Math.max(0,Math.min(1,(winTime-.2)/.55)):0;ctx.scale(settings.frogSize*(1-dip),settings.frogSize*(1-dip));ctx.translate(-frog.x,-frog.y);
  circle(frog.x+2,frog.y+4,11+h*.1,'#05081699',8);
  ctx.save();ctx.translate(frog.x,frog.y-h+dip*12);
  const v=aim&&power(),angle=v?Math.atan2(v.y,v.x)+Math.PI/2:heading;
  ctx.rotate(angle+(eventFlight?eventFlight.spin*eventFlight.time:0)+(snakeAttack?snakeShake(snakeAttack.time)*.55:0));if(snakeAttack)drawLeapingFrog(.6);else if(eventFlight)eventFlight.wait>0?drawSittingFrog():drawLeapingFrog(.55+.45*Math.sin(eventFlight.time*25));else if(swim)drawLeapingFrog(swim.phase==='swim'?swimExtension(swim.time):0);else if(shot&&!shot.landed)drawLeapingFrog();else drawSittingFrog();
  ctx.restore();ctx.restore();
}
function drawAim(){
  const v=power();if(!v)return;
  const length=105/zoom,near=12/zoom,width=9/zoom*settings.indicatorWidth,tail=5/zoom*settings.indicatorWidth;
  ctx.save();ctx.translate(frog.x,frog.y);
  ctx.rotate(Math.atan2(v.uy,v.ux));ctx.scale(settings.indicatorSize,settings.indicatorSize);
  // The tongue points toward the shot, opposite the drag; fill shows power.
  ctx.beginPath();ctx.moveTo(near,-width);ctx.lineTo(near+length,-tail);
  ctx.quadraticCurveTo(near+length+tail,0,near+length,tail);ctx.lineTo(near,width);ctx.closePath();
  ctx.strokeStyle='#fff9ed';ctx.lineWidth=2/zoom;ctx.lineJoin='round';ctx.stroke();
  const fill=Math.max(0,Math.min(1,v.pull)),end=near+length*fill,endWidth=width+(tail-width)*fill;
  if(fill>0){ctx.beginPath();ctx.moveTo(near,-width+1/zoom);ctx.lineTo(end,-endWidth+1/zoom);ctx.quadraticCurveTo(end+endWidth,0,end,endWidth-1/zoom);ctx.lineTo(near,width-1/zoom);ctx.closePath();ctx.fillStyle='#ff9b43';ctx.fill()}
  ctx.restore();
}

function drawSplash(){
  if(!won||winTime<.25||winTime>1.2)return;
  const t=(winTime-.25)/.95,spread=10+t*40,alpha=1-t;
  ctx.save();ctx.globalAlpha=alpha;
  ctx.beginPath();ctx.arc(hole.x,hole.y,spread*settings.cupSize,0,Math.PI*2);
  ctx.strokeStyle='#76fff0';ctx.lineWidth=2.5;ctx.shadowColor='#57efee';ctx.shadowBlur=12;ctx.stroke();
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9-.3,d=(12+38*t)*settings.cupSize;
    circle(hole.x+Math.cos(a)*d,hole.y+Math.sin(a)*d-12*Math.sin(Math.PI*t),Math.max(.3,2.8*(1-t))*settings.cupSize,'#a6fff1',7);
  }
  ctx.restore();
}
function render(t){let dt=Math.min(.035,(t-last)/1000||.016);last=t;updateAim(dt);update(dt);ctx.clearRect(0,0,view.w,view.h);ctx.fillStyle='#0c0823';ctx.fillRect(0,0,view.w,view.h);ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.s,view.s);drawBackground();drawDecor();drawCourse();drawWater();drawSand();drawSnakes();drawTargets();drawLeaves();drawDrums();drawMines();drawNets();drawHole();for(const p of particles)circle(p.x,p.y,p.life*4,p.color,p.life*20);drawAim();drawFrog();drawSwimOverlay();drawSplash();drawPointTags();ctx.restore();requestAnimationFrame(render)}requestAnimationFrame(render);
{const t=document.getElementById('haptics');if(t){t.checked=hapticsOn;t.addEventListener('change',()=>{hapticsOn=t.checked;try{localStorage.setItem('glow-frog-haptics',hapticsOn?'on':'off')}catch(e){}})}}
