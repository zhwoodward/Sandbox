const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d'),overlay=document.querySelector('#overlay'),strokesEl=document.querySelector('#strokes'),hint=document.querySelector('#hint');
document.addEventListener('selectstart',e=>{if(e.target.id!=='settings-code')e.preventDefault()});
document.addEventListener('contextmenu',e=>{if(e.target.id!=='settings-code')e.preventDefault()});
let PLAY_ZOOM=.7;try{const z=parseFloat(localStorage.getItem('glow-frog-zoom'));if(z>=.4&&z<=1.2)PLAY_ZOOM=z}catch(e){}
const W=1200,H=2340,R=5.25,MAX_PULL=85;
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
  let raw;
  if(shape.points)raw=shape.points.map(([x,y])=>({x,y}));
  // Stable, individual shorelines for older holes; never shift between frames.
  else raw=Array.from({length:14},(_,i)=>{const a=i*Math.PI/7,seed=shape.x*.017+shape.y*.031;
    const wave=1+.08*Math.sin(a*2+seed)+.05*Math.sin(a*3+seed*.6);
    return{x:shape.x+Math.cos(a)*shape.rx*wave,y:shape.y+Math.sin(a)*shape.ry*wave}});
  // Smooth curve through the midpoints, sampled densely so hit tests match what is drawn.
  const out=[],n=raw.length;
  for(let i=0;i<n;i++){const p0=raw[(i-1+n)%n],p1=raw[i],p2=raw[(i+1)%n],a={x:(p0.x+p1.x)/2,y:(p0.y+p1.y)/2},b={x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2};
    for(let k=0;k<6;k++){const t=k/6,u=1-t;out.push({x:u*u*a.x+2*u*t*p1.x+t*t*b.x,y:u*u*a.y+2*u*t*p1.y+t*t*b.y})}}
  return out;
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
  for(const t of palmTrunks()){
    const dx=p.x-t.x,dy=p.y-t.y,d=Math.hypot(dx,dy),min=t.r+R;if(d>=min)continue;
    const n=d>.001?{x:dx/d,y:dy/d}:{x:0,y:-1};p.x=t.x+n.x*(min+.2);p.y=t.y+n.y*(min+.2);
    const dot=v.x*n.x+v.y*n.y;if(dot<0){v.x=(v.x-2*dot*n.x)*.78;v.y=(v.y-2*dot*n.y)*.78;if(!simulating)haptic()}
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
  for(let i=0;i<9;i++){const a=leaf.angle+(i-4)*.18;particles.push({x:leaf.x,y:leaf.y,vx:Math.cos(a)*(60+i*4),vy:Math.sin(a)*(60+i*4),life:.5,color:'#ffb26b'})}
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
  for(let i=0;i<12;i++){const a=i*Math.PI/6;particles.push({x:net.x,y:net.y,vx:Math.cos(a)*60,vy:Math.sin(a)*60,life:.45,color:'#36e6ff'})}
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
          for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,life:.5,color:hop===0?'#b6ff3b':'#ff4fa8'});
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
  document.querySelector('#par').textContent=`par ${level.par}`;const hn=document.querySelector('#hole-name');if(hn)hn.textContent=`Hole ${index+1} · ${level.name}`;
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
// ===== Art: blacklight tiki arcade =====
// One palette for the whole game, so course, scenery, hazards and UI read as one brand.
const PAL=(()=>{const mint='#3dffb0',mintHi='#c8ffe9',lime='#b6ff3b',violet='#7b5cff',pink='#ff4fa8',orange='#ff7a1a',orangeHi='#ffc48a',cream='#fff1d6',green='#1f8a4a',greenDark='#145c33';
  return{void:'#07060f',ink:'#030305',carpet:'#110e3a',mint,mintHi,mintDeep:'#0b5a40',lime,violet,pink,orange,orangeHi,orangeDeep:'#8a3208',cream,green,greenDark,
  rough:'#08110d',pond:'#020304',sand:'#c9a564',
  cyan:mint,lily:mint,lilyDark:'#0b5a40',uvBlue:violet,blue:violet,fern:violet,fernDark:greenDark,yellow:orange,mushroom:pink,stem:cream,leafGreen:green,leafDark:greenDark,leafLime:lime,sandHi:'#c9a564'}})();
// Plants fade toward the room's darkness the farther they sit from the course.
let DIM=0,OUTLINE=false;const _shade={};
function C(c){if(!DIM||typeof c!=='string'||c[0]!=='#'||c.length!==7)return c;const k=c+DIM;if(_shade[k])return _shade[k];const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return _shade[k]=`rgb(${Math.round(r+(24-r)*DIM)},${Math.round(g+(20-g)*DIM)},${Math.round(b+(56-b)*DIM)})`}
function line(points,color,width,glow=0){color=C(color);ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowBlur=DIM?0:glow;ctx.shadowColor=color;ctx.stroke();ctx.shadowBlur=0}
function circle(x,y,r,color,glow=0){color=C(color);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.shadowBlur=DIM?0:glow;ctx.shadowColor=typeof color==='string'?color:'#000';ctx.fill();ctx.shadowBlur=0;if(OUTLINE){ctx.strokeStyle=PAL.ink;ctx.lineWidth=2;ctx.stroke()}}
function rng(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function viewRect(pad=80){const s=view.s;return{l:-view.x/s-pad,t:-view.y/s-pad,r:(view.w-view.x)/s+pad,b:(view.h-view.y)/s+pad}}
function onScreen(r,x,y,m=0){return x>r.l-m&&x<r.r+m&&y>r.t-m&&y<r.b+m}
function tracePolygon(points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}
function smoothPath(pts){const n=pts.length;ctx.beginPath();for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if(i===0){const p=pts[n-1];ctx.moveTo((p.x+a.x)/2,(p.y+a.y)/2)}ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)}ctx.closePath()}
function bounds(){return course.reduce((b,p)=>({minX:Math.min(b.minX,p.x),minY:Math.min(b.minY,p.y),maxX:Math.max(b.maxX,p.x),maxY:Math.max(b.maxY,p.y)}),{minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity})}
function edgeDistance(poly,x,y){let m=Infinity;for(let i=0;i<poly.length;i++){const q=closest(x,y,poly[i],poly[(i+1)%poly.length]);m=Math.min(m,Math.hypot(x-q.x,y-q.y))}return m}
function polyBox(pts){const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);return{minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)}}

// --- Retro UV carpet: arcade confetti with a few jungle icons hidden in it ---
let carpetPattern=null;
function confetti(g,k,c){
  g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2.4;g.lineCap='round';g.lineJoin='round';g.beginPath();
  if(k===0){g.moveTo(-9,0);for(let i=1;i<=6;i++)g.lineTo(-9+i*3,i%2?-3.5:3.5);g.stroke()}
  else if(k===1){g.moveTo(0,-5.5);g.lineTo(5.5,4.5);g.lineTo(-5.5,4.5);g.closePath();g.fill()}
  else if(k===2){g.arc(0,0,4.2,0,Math.PI*2);g.stroke()}
  else if(k===3){for(let i=0;i<10;i++){const r=i%2?2.3:5.8,a=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()}
  else if(k===4){g.moveTo(-9,0);g.bezierCurveTo(-5,-7,-1,7,3,0);g.bezierCurveTo(5,-4,8,-3,9,0);g.stroke()}
  else if(k===5){g.arc(0,0,1.8,0,Math.PI*2);g.fill()}
  else if(k===6){g.moveTo(0,-9);g.quadraticCurveTo(7,0,0,9);g.quadraticCurveTo(-7,0,0,-9);g.fill();g.beginPath();g.strokeStyle=PAL.carpet;g.lineWidth=1.2;g.moveTo(0,-7);g.lineTo(0,7);g.stroke()}
  else if(k===7){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;g.beginPath();g.arc(Math.cos(a)*3.8,Math.sin(a)*3.8,2.7,0,Math.PI*2);g.fill()}g.beginPath();g.fillStyle=PAL.yellow;g.arc(0,0,1.9,0,Math.PI*2);g.fill()}
  else{g.arc(0,1.5,5.2,0,Math.PI*2);g.fill();for(const s of [-1,1]){g.beginPath();g.fillStyle=c;g.arc(s*3.3,-3.6,2.4,0,Math.PI*2);g.fill();g.beginPath();g.fillStyle=PAL.carpet;g.arc(s*3.3,-3.8,1,0,Math.PI*2);g.fill()}}
}
function makeCarpet(){
  const U=260,S=2,c=document.createElement('canvas');c.width=c.height=U*S;const g=c.getContext('2d');g.scale(S,S);
  g.fillStyle=PAL.carpet;g.fillRect(0,0,U,U);
  const r=rng(9),cols=[PAL.mint,PAL.mint,PAL.violet,PAL.violet,PAL.violet,PAL.pink,PAL.orange],items=[];
  for(let i=0;i<46;i++)items.push({x:r()*U,y:r()*U,k:Math.floor(r()*6),c:cols[Math.floor(r()*cols.length)],a:r()*Math.PI*2,s:.85+r()*.55});
  for(const k of [6,6,7,7,8])items.push({x:r()*U,y:r()*U,k,c:k===6?PAL.mint:k===7?PAL.pink:PAL.mint,a:r()*Math.PI*2,s:1});
  for(const it of items)for(const ox of [-U,0,U])for(const oy of [-U,0,U]){
    const x=it.x+ox,y=it.y+oy;if(x<-24||x>U+24||y<-24||y>U+24)continue;
    g.save();g.translate(x,y);g.rotate(it.a);g.scale(it.s,it.s);confetti(g,it.k,it.c);g.restore();
  }
  carpetPattern=ctx.createPattern(c,'repeat');
  try{carpetPattern.setTransform(new DOMMatrix().scale(1/S))}catch(e){}
}
function drawBackground(){
  if(!carpetPattern)makeCarpet();
  const r=viewRect(20);
  ctx.fillStyle=carpetPattern;ctx.fillRect(r.l,r.t,r.r-r.l,r.b-r.t);
  ctx.fillStyle='rgba(5,4,14,.8)';ctx.fillRect(r.l,r.t,r.r-r.l,r.b-r.t);
  // Light spill: the carpet brightens toward the glowing rails.
  ctx.save();ctx.lineJoin='round';
  for(const [w,a] of [[640,.2],[380,.26],[200,.32]]){ctx.globalAlpha=a;tracePolygon(course);ctx.strokeStyle=carpetPattern;ctx.lineWidth=w;ctx.stroke()}
  ctx.globalAlpha=1;
  for(const [w,a] of [[260,.045],[120,.07]]){tracePolygon(course);ctx.strokeStyle=`rgba(61,255,176,${a})`;ctx.lineWidth=w;ctx.stroke()}
  ctx.restore();
}

// --- Border foliage and tiki props, upright like a diorama ---
const PLANTS=['fan','spike','broad','fern','cattail','pads','shroom','blade','flower','berry','bush'];
function borderDecor(){
  if(course._decor)return course._decor;
  const r=rng(levelIndex*977+13),b=bounds(),M=720,G=40,grid=new Map(),out=[];
  const W=b.maxX-b.minX+2*M,H=b.maxY-b.minY+2*M,tries=Math.round(W*H/1500);
  for(let i=0;i<tries;i++){
    const x=b.minX-M+r()*W,y=b.minY-M+r()*H;
    if(inside(x,y))continue;
    const d=edgeDistance(course,x,y);if(d>M)continue;
    if(r()>.95-.75*d/M)continue;
    const size=(.55+r()*.75)*(1+1.1*d/M),rad=28*size;
    if(d<rad*.5+18||inside(x,y-38*size)||inside(x-22*size,y)||inside(x+22*size,y))continue;
    const gx=Math.floor(x/G),gy=Math.floor(y/G);let clash=false;
    for(let ix=gx-3;ix<=gx+3&&!clash;ix++)for(let iy=gy-3;iy<=gy+3&&!clash;iy++){const cell=grid.get(ix+','+iy);if(cell)clash=cell.some(p=>Math.hypot(p.x-x,p.y-y)<(p.rad+rad)*.52)}
    if(clash)continue;
    const roll=r(),kind=d<260&&roll<.035?'torch':d<260&&roll<.06?'tiki':roll<.1?'rock':d>220&&roll<.16?'palm':PLANTS[Math.floor(r()*PLANTS.length)];
    const p={x,y,rad,size,kind,seed:r(),flip:r()<.5?-1:1,dim:Math.round(Math.min(.9,Math.pow(Math.max(0,(d-50)/420),.8)*.9)*20)/20};
    out.push(p);const key=gx+','+gy;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(p);
  }
  out.sort((p,q)=>p.y-q.y);
  return course._decor=out;
}
function leaf(len,wid,fill,vein){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(wid,-len*.42,0,-len);ctx.quadraticCurveTo(-wid,-len*.42,0,0);ctx.fillStyle=C(fill);ctx.fill();if(OUTLINE){ctx.strokeStyle=PAL.ink;ctx.lineWidth=2;ctx.stroke()}if(vein){ctx.beginPath();ctx.moveTo(0,-2);ctx.quadraticCurveTo(wid*.15,-len*.5,0,-len*.88);ctx.strokeStyle=C(vein);ctx.lineWidth=1.4;ctx.stroke()}}
function at(x,y,rot,f){ctx.save();ctx.translate(x,y);ctx.rotate(rot);f();ctx.restore()}
function baseLeaves(){at(-3,26,-1.05,()=>leaf(26,9,PAL.leafDark,'#4fd97a'));at(3,26,1.05,()=>leaf(26,9,PAL.leafGreen,'#4fd97a'))}
function drawPlant(p){
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.size*p.flip,p.size);
  if(p.rot){ctx.translate(0,26);ctx.rotate(p.rot*p.flip);ctx.translate(0,-26)}
  const sway=Math.sin(clock*1.3+p.seed*9)*.035;ctx.rotate(sway);
  switch(p.kind){
    case 'fan':baseLeaves();ctx.fillStyle=C(PAL.leafLime);for(let i=0;i<7;i++)at(0,22,-1.15+i*.38,()=>{ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(-7,-40);ctx.quadraticCurveTo(0,-46,7,-40);ctx.lineTo(2,0);ctx.fill()});line([{x:0,y:26},{x:0,y:6}],PAL.leafLime,3);break;
    case 'spike':baseLeaves();at(-6,24,-.45,()=>leaf(34,9,PAL.leafLime,'#e4ff9a'));at(6,24,.45,()=>leaf(34,9,PAL.leafLime,'#e4ff9a'));at(0,26,0,()=>leaf(56,11,PAL.mint,PAL.mintHi));break;
    case 'broad':baseLeaves();for(const [x,a,l] of [[-4,-.7,36],[4,.55,40],[0,-.1,50]])at(x,24,a,()=>leaf(l,15,PAL.orange,PAL.orangeHi));break;
    case 'fern':for(const [a,c,l] of [[-.55,PAL.leafGreen,40],[.1,PAL.fern,54],[.6,PAL.fernDark,42]])at(0,26,a,()=>{ctx.strokeStyle=C(c);ctx.fillStyle=C(c);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(6,-l*.5,0,-l);ctx.stroke();for(let y=-8;y>-l+6;y-=7)for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*6,y,6,3,s*.5,0,Math.PI*2);ctx.fill()}ctx.beginPath();ctx.arc(4,-l,5,Math.PI,Math.PI*2.6);ctx.stroke()});break;
    case 'cattail':baseLeaves();for(const [x,h] of [[-8,40],[0,52],[8,36]]){line([{x,y:26},{x,y:26-h}],PAL.leafLime,2.6);ctx.beginPath();ctx.ellipse(x,26-h-7,4.6,10,0,0,Math.PI*2);ctx.fillStyle=C(PAL.orange);ctx.fill();circle(x-1.5,26-h-11,1.4,PAL.orangeHi)}break;
    case 'pads':for(const [x,y,s] of [[-12,6,.8],[12,10,.75],[0,-10,1.1]]){line([{x:0,y:26},{x,y}],PAL.leafGreen,2.4);ctx.beginPath();ctx.ellipse(x,y,15*s,9*s,0,.3,Math.PI*2-.3);ctx.lineTo(x,y);ctx.fillStyle=C(PAL.lily);ctx.fill();line([{x,y},{x:x-9*s,y:y-3*s}],PAL.lilyDark,1.2)}break;
    case 'shroom':baseLeaves();mushroom(-10,24,.55);mushroom(9,26,.45);mushroom(0,26,.9);break;
    case 'blade':baseLeaves();at(-7,24,-.5,()=>leaf(36,8,PAL.leafLime));at(7,24,.5,()=>leaf(38,8,PAL.leafLime));at(0,26,0,()=>leaf(58,12,PAL.blue,'#c2b4ff'));break;
    case 'flower':baseLeaves();for(const [x,h] of [[-9,34],[3,46],[11,28]]){line([{x:0,y:26},{x,y:26-h}],PAL.leafLime,2.2);flower(x,26-h,1)}break;
    case 'berry':baseLeaves();at(-5,22,-.7,()=>leaf(28,10,PAL.leafGreen,'#4fd97a'));at(5,22,.7,()=>leaf(28,10,PAL.leafDark,'#4fd97a'));for(const [x,y] of [[-9,-10],[8,-16],[0,-26]]){line([{x:0,y:26},{x,y}],PAL.leafGreen,2);circle(x,y,5,PAL.mushroom);circle(x-1.6,y-1.6,1.5,PAL.cream)}break;
    case 'bush':for(const [x,y,r,c] of [[-12,10,15,PAL.leafLime],[10,6,17,PAL.leafGreen],[-2,16,14,PAL.blue],[14,16,12,PAL.blue]])circle(x,y,r,c);circle(-14,6,3,'#e4ff9a');circle(-6,13,2.4,'#c2b4ff');break;
    case 'torch':{line([{x:0,y:28},{x:0,y:-14}],'#b8843f',5);for(let y=-8;y<24;y+=9)line([{x:-2.5,y},{x:2.5,y}],'#6e4a1d',2);ctx.fillStyle=C('#6e4a1d');ctx.fillRect(-5,-20,10,8);
      const f=1+.15*Math.sin(clock*13+p.seed*20)+.08*Math.sin(clock*29);circle(0,-25,14*f,'rgba(255,122,26,.18)');
      ctx.beginPath();ctx.moveTo(-6,-20);ctx.quadraticCurveTo(-8,-30,0,-40*f);ctx.quadraticCurveTo(8,-30,6,-20);ctx.closePath();ctx.fillStyle=C(PAL.orange);ctx.fill();
      ctx.beginPath();ctx.moveTo(-3,-20);ctx.quadraticCurveTo(-4,-27,0,-33*f);ctx.quadraticCurveTo(4,-27,3,-20);ctx.closePath();ctx.fillStyle=C(PAL.yellow);ctx.fill();break}
    case 'tiki':tikiHead(p);break;
    case 'rock':drawRock(p.seed);break;
    case 'palm':ctx.translate(0,26);drawPalm(150,(p.seed-.5)*.7,p.seed);break;
  }
  ctx.restore();
}
function mushroom(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=C(PAL.stem);ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-4,-20);ctx.lineTo(4,-20);ctx.lineTo(5,0);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-17,-18);ctx.quadraticCurveTo(-16,-38,0,-39);ctx.quadraticCurveTo(16,-38,17,-18);ctx.closePath();ctx.fillStyle=C(PAL.mushroom);ctx.fill();if(OUTLINE){ctx.strokeStyle=PAL.ink;ctx.lineWidth=2;ctx.stroke()}circle(-7,-29,2.6,PAL.cream);circle(4,-33,2,PAL.cream);circle(9,-24,1.8,PAL.cream);ctx.restore()}
function flower(x,y,s){for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;circle(x+Math.cos(a)*4.6*s,y+Math.sin(a)*4.6*s,3.6*s,PAL.pink)}circle(x,y,2.4*s,PAL.yellow)}
function tikiHead(p){
  ctx.fillStyle=C('#6e4a1d');ctx.beginPath();ctx.roundRect?ctx.roundRect(-15,-34,30,62,[14,14,4,4]):ctx.rect(-15,-34,30,62);ctx.fill();
  ctx.fillStyle=C('#9c6a2c');ctx.fillRect(-15,-6,30,4);ctx.fillRect(-15,12,30,3);
  const glow=.6+.4*Math.sin(clock*2+p.seed*10),eye=p.seed<.5?PAL.mint:PAL.pink;
  circle(-6,-18,5.5,'#2a1a0c');circle(6,-18,5.5,'#2a1a0c');circle(-6,-18,3*glow,eye,8);circle(6,-18,3*glow,eye,8);
  ctx.fillStyle=C('#2a1a0c');ctx.fillRect(-9,0,18,8);ctx.fillStyle=C(PAL.cream);for(let x=-7;x<8;x+=4.6)ctx.fillRect(x,1,2.6,3);
  ctx.beginPath();ctx.moveTo(-3,-12);ctx.lineTo(0,-4);ctx.lineTo(3,-12);ctx.strokeStyle=C('#2a1a0c');ctx.lineWidth=2;ctx.stroke();
}
function drawBorder(){const r=viewRect(90);for(const p of borderDecor())if(onScreen(r,p.x,p.y,70*p.size)){DIM=p.dim;drawPlant(p)}DIM=0;OUTLINE=false}
// --- Course: dark turf with natural variation, shores and rough, then orange rails ---
function polylineDistance(pts,x,y){let m=Infinity;for(let i=0;i<pts.length-1;i++){const q=closest(x,y,pts[i],pts[i+1]);m=Math.min(m,Math.hypot(x-q.x,y-q.y))}return m}
// The fairway: one clear path from tee past the bonus rings to the cup.
function fairway(){
  if(course._fair)return course._fair;
  const pts=[start,...targets,hole],out=[];
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
    for(let t=0;t<1;t+=.08){const t2=t*t,t3=t2*t;const f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);out.push({x:f('x'),y:f('y')})}
  }
  out.push({...hole});
  return course._fair=out;
}
const FAIR_W=190;
// Islands: little mounds of deep grass, seen from above like the rest of the course.
// Each holds one hero plant and one or two supporting species in drifts; palm mounds hold solid palms.
const TD={dark:'#0a2118',mid:'#11352a',lit:'#1b5440',fernDark:'#1d1747',fernMid:'#2d2470',rock:'#1e1a2e',rockLit:'#37315a'};
const BEDS=[
  {hero:'canopy',support:'rosette',accent:'bloom'},
  {hero:'rosette',support:'tuft',accent:'rock'},
  {hero:'fern',support:'canopy',accent:null},
  {hero:'canopy',support:'fern',accent:'rock'},
  {hero:'rosette',support:'canopy',accent:'bloom'}];
function islands(){
  if(course._isl)return course._isl;
  const r=rng(levelIndex*313+5),b=bounds(),fair=fairway(),out=[],trunks=[];
  const objects=[...mines.map(m=>[m,30]),...drums.map(d=>[d,40]),...leaves.map(l=>[l,50]),...nets.map(n=>[n,n.r+12]),...snakes.map(s=>[s,Math.max(s.rx,s.ry)+10]),...targets.map(t=>[t,50]),[hole,60],[start,60]];
  const polys=[...puddles,...sands].map(p=>p._polygon||(p._polygon=shapePoints(p)));
  const want=Math.max(3,Math.round((b.maxX-b.minX)*(b.maxY-b.minY)/120000));
  for(let i=0;i<900&&out.length<want;i++){
    const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY),rad=60+r()*65;
    if(!inside(x,y)||edgeDistance(course,x,y)<rad+34)continue;
    if(polylineDistance(fair,x,y)<FAIR_W/2+rad+22)continue;
    if(objects.some(([o,orad])=>Math.hypot(o.x-x,o.y-y)<orad+rad+30))continue;
    if(polys.some(p=>inPolygon(x,y,p)||edgeDistance(p,x,y)<rad+40))continue;
    if(out.some(o=>Math.hypot(o.x-x,o.y-y)<o.r0+rad+60))continue;
    const pts=[],ph=r()*6,sx=.85+r()*.35;
    for(let j=0;j<11;j++){const a=j/11*Math.PI*2,w=1+.14*Math.sin(j*2.3+ph)+.07*Math.sin(j*4.1+ph);pts.push({x:x+Math.cos(a)*rad*w*sx,y:y+Math.sin(a)*rad*w/sx})}
    const tip=r()<.6?PAL.mint:PAL.violet,items=[],palms=[];
    const place=(d,a)=>({x:x+Math.cos(a)*d*rad*sx,y:y+Math.sin(a)*d*rad/sx});
    const palmy=rad>80&&r()<.4,bed=palmy?{hero:null,support:'tuft',accent:'rock'}:BEDS[Math.floor(r()*BEDS.length)];
    if(palmy){
      const n=2+Math.floor(r()*2),a0=r()*Math.PI*2;
      for(let k=0;k<n;k++){const p=place(.12+r()*.18,a0+k*2.1+r()*.5);palms.push({x:p.x,y:p.y,H:120+r()*50,lean:(r()-.5)*.8,seed:r()});trunks.push({x:p.x,y:p.y,r:12})}
    }else{
      const heroes=rad>95?2:1,a0=r()*Math.PI*2;
      for(let k=0;k<heroes;k++){const p=place(heroes>1?.28:.08*r(),a0+k*Math.PI);items.push({...p,kind:bed.hero,R:rad*(heroes>1?.42:.5)*(.9+r()*.15),seed:r(),tip})}
    }
    // Supporting species in a drift around the hero, smaller toward the edge.
    const nSup=7+Math.floor(r()*5);
    for(let k=0;k<nSup;k++){const d=.5+r()*.38,p=place(d,k/nSup*Math.PI*2+r()*.5);items.push({...p,kind:bed.support,R:rad*(.32-.16*(d-.5)/.38)*(.85+r()*.3),seed:r(),tip})}
    // One accent drift on a single side.
    if(bed.accent){const a=r()*Math.PI*2,n=bed.accent==='rock'?1+Math.floor(r()*2):3+Math.floor(r()*3);for(let k=0;k<n;k++){const p=place(.55+r()*.25,a+(k-n/2)*.28);items.push({...p,kind:bed.accent,R:bed.accent==='rock'?10+r()*8:6+r()*3,seed:r(),tip})}}
    items.sort((p,q)=>p.y-q.y);
    out.push({x,y,r0:rad,rad:rad*1.3+90,pts,items,palms,tip});
  }
  course._trunks=trunks;
  return course._isl=out;
}
function palmTrunks(){if(!course._trunks)islands();return course._trunks}
function leafPath(len,w){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,-w,len,0);ctx.quadraticCurveTo(len*.5,w,0,0);ctx.closePath()}
function radial(n,a0,f){for(let i=0;i<n;i++){ctx.save();ctx.rotate(a0+i/n*Math.PI*2);f(i);ctx.restore()}}
// Each top-down plant: a flat cast shadow, a dark mass, a lit layer toward the top-left, UV on the tips only.
function drawTopPlant(p){
  const R=p.R,sway=Math.sin(clock*1.2+p.seed*9)*.035,a0=p.seed*6+sway;
  ctx.save();ctx.translate(p.x,p.y);
  const lit=a=>Math.cos(a+Math.PI*.75)>.35;
  switch(p.kind){
    case 'rosette':{const n=9;
      ctx.save();ctx.translate(R*.18,R*.22);ctx.fillStyle='rgba(0,0,0,.38)';radial(n,a0,()=>{leafPath(R,R*.2);ctx.fill()});ctx.restore();
      radial(n,a0,()=>{leafPath(R,R*.2);ctx.fillStyle=TD.dark;ctx.fill()});
      radial(n,a0+Math.PI/n,i=>{const a=a0+Math.PI/n+i/n*Math.PI*2;leafPath(R*.68,R*.17);ctx.fillStyle=lit(a)?TD.lit:TD.mid;ctx.fill()});
      ctx.strokeStyle=p.tip;ctx.lineWidth=1.3;ctx.lineCap='round';ctx.globalAlpha=.85;radial(n,a0,i=>{if(!lit(a0+i/n*Math.PI*2))return;ctx.beginPath();ctx.moveTo(R*.62,0);ctx.lineTo(R*.88,0);ctx.stroke()});ctx.globalAlpha=1;
      circle(0,0,R*.1,TD.dark);break}
    case 'canopy':{const blobs=[[0,0,.55]];for(let i=0;i<6;i++){const a=a0+i/6*Math.PI*2;blobs.push([Math.cos(a)*R*.5,Math.sin(a)*R*.5,.42+.06*((i*5)%3)])}
      ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();for(const [bx,by,s] of blobs){ctx.moveTo(bx+R*.2+R*s,by+R*.25);ctx.arc(bx+R*.2,by+R*.25,R*s,0,Math.PI*2)}ctx.fill();
      ctx.fillStyle=TD.dark;ctx.beginPath();for(const [bx,by,s] of blobs){ctx.moveTo(bx+R*s,by);ctx.arc(bx,by,R*s,0,Math.PI*2)}ctx.fill();
      ctx.fillStyle=TD.mid;ctx.beginPath();for(const [bx,by,s] of blobs){const rr=R*s*.72;ctx.moveTo(bx-R*s*.18+rr,by-R*s*.18);ctx.arc(bx-R*s*.18,by-R*s*.18,rr,0,Math.PI*2)}ctx.fill();
      ctx.fillStyle=TD.lit;ctx.beginPath();for(const [bx,by,s] of blobs){if(bx+by>R*.1)continue;const rr=R*s*.4;ctx.moveTo(bx-R*s*.3+rr,by-R*s*.3);ctx.arc(bx-R*s*.3,by-R*s*.3,rr,0,Math.PI*2)}ctx.fill();
      ctx.strokeStyle=p.tip;ctx.lineWidth=1.5;ctx.lineCap='round';for(const [bx,by,s] of blobs.slice(1)){if(bx+by>-R*.2)continue;ctx.beginPath();ctx.arc(bx,by,R*s*.92,Math.PI*1.05,Math.PI*1.45);ctx.stroke()}
      break}
    case 'fern':{const n=6;
      const frond=(L,col,shadow)=>{ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(L*.5,L*.08,L,0);ctx.stroke();for(let t=.15;t<.95;t+=.12){const x=L*t,w=L*.16*(1-t*.6);for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(x+w*.2,s*w*.6,w*.55,w*.24,s*.6,0,Math.PI*2);ctx.fill()}}};
      ctx.save();ctx.translate(R*.18,R*.22);radial(n,a0,()=>frond(R,'rgba(0,0,0,.38)'));ctx.restore();
      radial(n,a0,i=>frond(R,lit(a0+i/n*Math.PI*2)?TD.fernMid:TD.fernDark));
      ctx.strokeStyle=p.tip;ctx.lineWidth=1.3;ctx.lineCap='round';ctx.globalAlpha=.85;radial(n,a0,i=>{if(!lit(a0+i/n*Math.PI*2))return;ctx.beginPath();ctx.moveTo(R*.6,.4);ctx.quadraticCurveTo(R*.75,.7,R*.9,.3);ctx.stroke()});ctx.globalAlpha=1;
      break}
    case 'tuft':{const n=7;
      ctx.save();ctx.translate(R*.15,R*.2);ctx.fillStyle='rgba(0,0,0,.35)';radial(n,a0,()=>{leafPath(R,R*.2);ctx.fill()});ctx.restore();
      radial(n,a0,i=>{leafPath(R*(.8+.2*((i*3)%4)/3),R*.2);ctx.fillStyle=lit(a0+i/n*Math.PI*2)?TD.mid:TD.dark;ctx.fill()});
      ctx.strokeStyle=p.tip;ctx.lineWidth=1.1;ctx.lineCap='round';ctx.globalAlpha=.8;radial(n,a0,i=>{if(!lit(a0+i/n*Math.PI*2))return;ctx.beginPath();ctx.moveTo(R*.55,0);ctx.lineTo(R*.8,0);ctx.stroke()});ctx.globalAlpha=1;
      break}
    case 'bloom':{circle(R*.25,R*.3,R*1.05,'rgba(0,0,0,.35)');
      radial(5,a0,()=>{leafPath(R*1.3,R*.35);ctx.fillStyle=TD.dark;ctx.fill()});
      for(let i=0;i<5;i++){const a=a0+i/5*Math.PI*2;circle(Math.cos(a)*R*.42,Math.sin(a)*R*.42,R*.38,PAL.pink)}circle(0,0,R*.3,PAL.orange);break}
    case 'rock':{const rr=rng(Math.floor(p.seed*1e6)),pts=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2,w=R*(.75+rr()*.35);pts.push({x:Math.cos(a)*w,y:Math.sin(a)*w*.8})}
      ctx.save();ctx.translate(R*.3,R*.35);tracePolygon(pts);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fill();ctx.restore();
      tracePolygon(pts);ctx.fillStyle=TD.rock;ctx.fill();
      ctx.beginPath();ctx.moveTo(pts[3].x*.9,pts[3].y*.9);for(const k of [4,5,6])ctx.lineTo(pts[k].x*.9,pts[k].y*.9);ctx.lineTo(R*.1,R*.05);ctx.closePath();ctx.fillStyle=TD.rockLit;ctx.fill();break}
  }
  ctx.restore();
}
// Palm from above: a short visible trunk up to a star of fronds; the long cast shadow says it's tall.
function palmCrown(H,seed,col){radial(8,seed*6+Math.sin(clock*.8+seed*9)*.04,i=>{leafPath(H*(.36+.06*(i%3)),H*.06);ctx.fillStyle=col(i);ctx.fill()})}
function drawPalmTop(p,fade){
  const cx=p.lean*p.H*.15,cy=-p.H*.22;
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(cx,cy);ctx.strokeStyle='#2a2140';ctx.lineWidth=9;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(cx-2,cy);ctx.strokeStyle='#4a3d6e';ctx.lineWidth=2.5;ctx.stroke();
  ctx.save();ctx.translate(cx,cy);ctx.globalAlpha*=fade;
  palmCrown(p.H,p.seed,i=>{const a=p.seed*6+i/8*Math.PI*2;return Math.cos(a+Math.PI*.75)>.35?TD.lit:i%2?TD.mid:TD.dark});
  ctx.strokeStyle=PAL.mint;ctx.lineWidth=1.3;ctx.globalAlpha*=.85;radial(8,p.seed*6,i=>{const a=p.seed*6+i/8*Math.PI*2;if(Math.cos(a+Math.PI*.75)<=.35)return;const L=p.H*(.36+.06*(i%3));ctx.beginPath();ctx.moveTo(L*.55,0);ctx.lineTo(L*.85,0);ctx.stroke()});
  for(const [x,y] of [[-3,-2],[3,-1],[0,3]])circle(x,y,3.4,'#3a2a1f');
  ctx.restore();
}
function drawIslands(r){
  for(const isl of islands()){
    if(!onScreen(r,isl.x,isl.y,isl.rad))continue;
    ctx.save();ctx.translate(8,10);smoothPath(isl.pts);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fill();ctx.restore();
    smoothPath(isl.pts);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fill();
    ctx.save();smoothPath(isl.pts);ctx.clip();
    circle(isl.x-isl.r0*.35,isl.y-isl.r0*.4,isl.r0*.95,'rgba(255,255,255,.035)');
    circle(isl.x+isl.r0*.5,isl.y+isl.r0*.55,isl.r0*.95,'rgba(0,0,0,.22)');
    ctx.restore();
    for(const p of isl.palms){ctx.save();ctx.translate(p.x+p.H*.38,p.y+p.H*.12);ctx.scale(1,.8);ctx.fillStyle='rgba(0,0,0,.32)';palmCrown(p.H,p.seed,()=>'rgba(0,0,0,.32)');ctx.restore();ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.H*.38,p.y+p.H*.12);ctx.strokeStyle='rgba(0,0,0,.32)';ctx.lineWidth=8;ctx.stroke()}
    for(const it of isl.items)drawTopPlant(it);
  }
}
// Palms are tall: the ones behind the frog first, the rest after it. A crown over the frog goes see-through.
function drawPalms(front){
  const r=viewRect(200);
  for(const isl of islands()){
    if(!isl.palms.length||!onScreen(r,isl.x,isl.y,isl.rad+120))continue;
    for(const p of isl.palms){
      if((p.y>frog.y)!==front)continue;
      const cx=p.x+p.lean*p.H*.15,cy=p.y-p.H*.22,over=front&&Math.hypot(frog.x-cx,frog.y-cy)<p.H*.4;
      ctx.save();ctx.translate(p.x,p.y);drawPalmTop(p,over?.35:1);ctx.restore();
    }
  }
}
// Side-view rock and palm, used in the border scenery.
function drawRock(seed){
  const r=rng(Math.floor(seed*1e6)+7),W=20+r()*14,h=14+r()*16,b=26;
  ctx.beginPath();ctx.moveTo(-W,b);ctx.lineTo(-W*.85,b-h*.55);ctx.lineTo(-W*.3,b-h);ctx.lineTo(W*.4,b-h*.9);ctx.lineTo(W*.9,b-h*.4);ctx.lineTo(W,b);ctx.closePath();ctx.fillStyle=C('#262238');ctx.fill();
  ctx.beginPath();ctx.moveTo(-W*.85,b-h*.55);ctx.lineTo(-W*.3,b-h);ctx.lineTo(W*.4,b-h*.9);ctx.lineTo(W*.05,b-h*.45);ctx.lineTo(-W*.5,b-h*.3);ctx.closePath();ctx.fillStyle=C('#4a4370');ctx.fill();
  ctx.beginPath();ctx.moveTo(W*.4,b-h*.9);ctx.lineTo(W*.9,b-h*.4);ctx.lineTo(W,b);ctx.lineTo(W*.15,b);ctx.lineTo(W*.05,b-h*.45);ctx.closePath();ctx.fillStyle=C('#15121f');ctx.fill();
}
// Palm: origin at the base of the trunk.
function drawPalm(H,lean,seed,fade=1){
  const tx=lean*H*.4,ty=-H,cx=lean*H*.05,cy=-H*.55;
  const pt=t=>({x:2*(1-t)*t*cx+t*t*tx,y:2*(1-t)*t*cy+t*t*ty});
  ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(cx,cy,tx,ty);ctx.strokeStyle=C('#2a2140');ctx.lineWidth=12;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-3,0);ctx.quadraticCurveTo(cx-3,cy,tx-3,ty);ctx.strokeStyle=C('#4a3d6e');ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle=C('#171226');ctx.lineWidth=2;for(let t=.12;t<.95;t+=.11){const p=pt(t);ctx.beginPath();ctx.moveTo(p.x-6,p.y+1);ctx.lineTo(p.x+6,p.y-1);ctx.stroke()}
  ctx.save();ctx.translate(tx,ty);ctx.globalAlpha*=fade;
  const n=9;
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2+seed*6+Math.sin(clock*.8+seed*9+i)*.05,L=H*(.36+.14*((i*7)%3)/2),droop=L*.35;
    const tipx=Math.cos(a)*L,tipy=Math.sin(a)*L*.55+droop,mx=Math.cos(a)*L*.55,my=Math.sin(a)*L*.3-L*.12;
    const nx=-Math.sin(a)*L*.11,ny=Math.cos(a)*L*.11;
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(mx+nx,my+ny,tipx,tipy);ctx.quadraticCurveTo(mx-nx,my-ny,0,0);
    ctx.fillStyle=C(Math.sin(a)<-.2?PAL.green:i%2?'#0f3b2c':PAL.greenDark);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(mx,my,tipx,tipy);ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1.5;ctx.stroke();
  }
  for(const [x,y] of [[-4,4],[4,5],[0,8]])circle(x,y,4.2,'#3a2a1f');
  ctx.restore();
}
// Fine grain over the whole scene, like printed illustration.
let grainPattern=null;
function drawGrain(){
  if(!grainPattern){const d=Math.min(3,devicePixelRatio||1),S=192,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),img=g.createImageData(S,S),r=rng(42);
    for(let i=0;i<S*S;i++){const v=r();if(v<.07){img.data[i*4]=img.data[i*4+1]=img.data[i*4+2]=255;img.data[i*4+3]=22}else if(v<.15){img.data[i*4+3]=40}}
    g.putImageData(img,0,0);grainPattern=ctx.createPattern(c,'repeat');try{grainPattern.setTransform(new DOMMatrix().scale(1/d))}catch(e){}}
  ctx.fillStyle=grainPattern;ctx.fillRect(0,0,view.w,view.h);
}
// Texture marks inside ponds and sand traps.
function shapeMarks(shape){
  if(shape._marks)return shape._marks;
  const pts=shape._polygon||(shape._polygon=shapePoints(shape)),b=polyBox(pts),r=rng(Math.round(b.minX*11+b.minY*3)),out=[];
  const n=Math.round((b.maxX-b.minX)*(b.maxY-b.minY)/1400);
  for(let i=0;i<n;i++){const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY);if(inPolygon(x,y,pts)&&edgeDistance(pts,x,y)>14)out.push({x,y,k:Math.floor(r()*3),s:.8+r()*.6})}
  return shape._marks=out;
}
function drawShapeMarks(shape,col){
  ctx.fillStyle=col;
  for(const m of shapeMarks(shape)){const s=m.s,x=m.x,y=m.y;
    if(m.k===0)ctx.fillRect(x-8*s,y-.8,16*s,1.8);
    else if(m.k===1){ctx.fillRect(x-10*s,y-.8,8*s,1.8);ctx.fillRect(x+2*s,y-.8,8*s,1.8)}
    else{ctx.beginPath();ctx.arc(x,y,1.6*s,0,Math.PI*2);ctx.fill()}}
}
// Sparse texture on the fairway and greens: little tufts and dashes, shaded from whatever sits beneath.
function grassMarks(){
  if(course._marks)return course._marks;
  const r=rng(levelIndex*71+3),b=bounds(),fair=fairway(),out=[],n=Math.round((b.maxX-b.minX)*(b.maxY-b.minY)/7000);
  for(let i=0;i<n;i++){
    const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY);
    if(!inside(x,y)||edgeDistance(course,x,y)<45||Math.hypot(hole.x-x,hole.y-y)<55)continue;
    const onFair=polylineDistance(fair,x,y)<FAIR_W/2-12||targets.some(t=>Math.hypot(t.x-x,t.y-y)<FAIR_W*.62-12)||Math.hypot(hole.x-x,hole.y-y)<FAIR_W*.8-12;
    if(!onFair&&r()<.8)continue;
    out.push({x,y,k:r()<.62?0:1,s:.8+r()*.7,onFair});
  }
  return course._marks=out;
}
function railStroke(pts,w){
  const path=()=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y))};
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  for(const [ww,col] of [[w+20,'rgba(61,255,176,.12)'],[w,PAL.mint],[Math.max(2,w*.28),PAL.mintHi]]){path();ctx.strokeStyle=col;ctx.lineWidth=ww;ctx.stroke()}
  ctx.restore();
}
// Flat light: two hard-edged translucent discs instead of a gradient.
function lightPool(x,y,rad,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x,y,rad*.6,0,Math.PI*2);ctx.fill()}
function drawCourse(){
  const r=viewRect(),fair=fairway();
  tracePolygon(course);ctx.fillStyle=PAL.rough;ctx.fill();
  ctx.save();tracePolygon(course);ctx.clip();
  ctx.lineJoin='round';ctx.lineCap='round';
  // Translucent layers: where the fairway and a green overlap, they add up to a lighter shade.
  const tint='rgba(120,255,190,.06)';
  ctx.beginPath();fair.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=tint;ctx.lineWidth=FAIR_W;ctx.stroke();
  for(const t of targets)circle(t.x,t.y,FAIR_W*.62,tint);
  circle(hole.x,hole.y,FAIR_W*.8,tint);
  ctx.globalCompositeOperation='lighter';
  lightPool(hole.x,hole.y,230,'rgba(123,92,255,.045)');
  for(const t of targets)if(onScreen(r,t.x,t.y,160))lightPool(t.x,t.y,150,'rgba(123,92,255,.03)');
  ctx.globalCompositeOperation='source-over';
  for(const m of grassMarks()){
    if(!onScreen(r,m.x,m.y))continue;
    ctx.fillStyle=m.onFair?'rgba(0,0,0,.4)':'rgba(255,255,255,.035)';const s=m.s*1.15,x=m.x,y=m.y;
    if(m.k===0){ctx.beginPath();ctx.moveTo(x-5*s,y);ctx.lineTo(x-3.6*s,y-3*s);ctx.lineTo(x-1.6*s,y-1.3*s);ctx.lineTo(x,y-4.6*s);ctx.lineTo(x+1.6*s,y-1.3*s);ctx.lineTo(x+3.6*s,y-3*s);ctx.lineTo(x+5*s,y);ctx.closePath();ctx.fill()}
    else ctx.fillRect(x-8*s,y-.8,16*s,1.8);
  }
  // One shore colour for every pond, translucent so it reads lighter on the fairway, darker on the rough.
  for(const w of puddles){const pts=w._polygon||(w._polygon=shapePoints(w));tracePolygon(pts);ctx.strokeStyle='rgba(61,255,176,.16)';ctx.lineWidth=26;ctx.stroke()}
  // Islands of deep grass shade whatever they sit on.
  drawIslands(r);
  tracePolygon(course);ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=70;ctx.stroke();
  ctx.restore();
  const loop=[...course,course[0]];railStroke(loop,15);
  ctx.save();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2.4;
  for(let i=0;i<course.length;i++){const a=course[i],b=course[(i+1)%course.length],len=Math.hypot(b.x-a.x,b.y-a.y),nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len;for(let j=40;j<len-20;j+=56){const x=a.x+(b.x-a.x)*j/len,y=a.y+(b.y-a.y)*j/len;if(!onScreen(r,x,y))continue;ctx.beginPath();ctx.moveTo(x-nx*7,y-ny*7);ctx.lineTo(x+nx*7,y+ny*7);ctx.stroke()}}
  ctx.restore();
  for(const barrier of barriers){railStroke([barrier.a,barrier.b],barrier.r*2);for(const end of [barrier.a,barrier.b])circle(end.x,end.y,barrier.r*.55,PAL.mintHi)}
}
function pondPads(w){
  if(w._pads)return w._pads;
  const pts=w._polygon||(w._polygon=shapePoints(w)),b=polyBox(pts),r=rng(Math.round(b.minX*7+b.minY*13)),pads=[];
  const want=Math.min(9,Math.max(3,Math.round((b.maxX-b.minX)*(b.maxY-b.minY)/16000)));
  for(let i=0;i<80&&pads.length<want;i++){
    const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY),s=.7+r()*.6;
    if(!inPolygon(x,y,pts)||edgeDistance(pts,x,y)<20*s+6||pads.some(p=>Math.hypot(p.x-x,p.y-y)<(p.s+s)*20))continue;
    pads.push({x,y,s,a:r()*Math.PI*2,bloom:r()<.3});
  }
  return w._pads=pads;
}
function drawWater(){
  if(!puddles.length)return;
  ctx.save();tracePolygon(course);ctx.clip();
  for(const w of puddles){
    const pts=w._polygon||(w._polygon=shapePoints(w)),b=polyBox(pts),cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2,rad=Math.max(b.maxX-b.minX,b.maxY-b.minY)*.65;
    tracePolygon(pts);ctx.fillStyle=PAL.pond;ctx.fill();
    ctx.save();ctx.clip();
    for(let i=0;i<3;i++){const ph=(clock*.25+i/3)%1;ctx.beginPath();ctx.ellipse(cx+(i-1)*rad*.3,cy+(i%2?-1:1)*rad*.15,10+ph*60,(10+ph*60)*.45,0,0,Math.PI*2);ctx.strokeStyle=`rgba(61,255,176,${(1-ph)*.14})`;ctx.lineWidth=2;ctx.stroke()}
    drawShapeMarks(w,'rgba(61,255,176,.11)');
    for(const p of pondPads(w)){
      const bob=Math.sin(clock*1.4+p.a*3)*1.2;
      ctx.save();ctx.translate(p.x,p.y+bob);ctx.rotate(p.a);ctx.scale(p.s,p.s);
      ctx.beginPath();ctx.arc(0,0,19,.32,Math.PI*2-.32);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle=PAL.mint;ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=1.4;for(const a of [1.2,2.2,3.2,4.2,5.2]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);ctx.stroke()}
      if(p.bloom){ctx.rotate(-p.a);flower(-4,-4,1.1)}
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
function drawSwimOverlay(){
  if(!swim||swim.phase==='shore')return;
  ctx.save();
  ctx.globalAlpha=.45;ctx.beginPath();ctx.ellipse(frog.x,frog.y+5,28*settings.frogSize,32*settings.frogSize,0,0,Math.PI*2);ctx.fillStyle='rgba(61,255,176,.15)';ctx.fill();
  ctx.globalAlpha=.95;
  for(let i=0;i<3;i++){
    const phase=(clock*2.5+i/3)%1,r=8+phase*23;
    ctx.beginPath();ctx.ellipse(frog.x-swim.dx*phase*17,frog.y-swim.dy*phase*17,r,r*.42,Math.atan2(swim.dy,swim.dx),0,Math.PI*2);
    ctx.strokeStyle=`rgba(61,255,176,${(1-phase)*.8})`;ctx.lineWidth=2;ctx.stroke();
  }
  ctx.restore();
}

// --- Sand traps, raked, ringed with glowing mushrooms ---
function sandShrooms(sand){
  if(sand._shrooms)return sand._shrooms;
  const pts=sand._polygon||(sand._polygon=shapePoints(sand)),r=rng(Math.round(pts[0].x*3+pts[0].y*5)),out=[];
  let carry=r()*30;
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],len=Math.hypot(b.x-a.x,b.y-a.y);let n={x:-(b.y-a.y)/len,y:(b.x-a.x)/len};
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(inPolygon(mx+n.x*4,my+n.y*4,pts)){n.x*=-1;n.y*=-1}
    for(let t=carry;t<len;t+=38+r()*26){const x=a.x+(b.x-a.x)*t/len+n.x*(14+r()*8),y=a.y+(b.y-a.y)*t/len+n.y*(14+r()*8);if(inside(x,y)&&edgeDistance(course,x,y)>22)out.push({x,y,s:.32+r()*.22});carry=t+38-len}
    carry=Math.max(0,carry);
  }
  out.sort((p,q)=>p.y-q.y);
  return sand._shrooms=out;
}
function drawSand(){
  const r=viewRect();
  ctx.save();tracePolygon(course);ctx.clip();
  for(const sand of sands){
    const pts=sand._polygon||(sand._polygon=shapePoints(sand)),b=polyBox(pts);
    tracePolygon(pts);ctx.fillStyle=PAL.sand;ctx.fill();
    drawShapeMarks(sand,'rgba(0,0,0,.17)');
  }
  ctx.restore();
  for(const sand of sands)for(const m of sandShrooms(sand))if(onScreen(r,m.x,m.y,20)){ctx.beginPath();ctx.ellipse(m.x,m.y+6*m.s,14*m.s,4*m.s,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();mushroom(m.x,m.y+6*m.s,m.s)}
}
function drawTargets(){
  for(const t of targets){
    ctx.save();ctx.setLineDash([9,7]);ctx.lineDashOffset=-clock*8;
    ctx.beginPath();ctx.arc(t.x,t.y,43,0,Math.PI*2);ctx.strokeStyle=PAL.yellow;ctx.lineWidth=3.5;ctx.stroke();ctx.restore();
    circle(t.x,t.y,20,'rgba(255,79,168,.15)');
    ctx.beginPath();ctx.arc(t.x,t.y,19,0,Math.PI*2);ctx.strokeStyle=PAL.pink;ctx.lineWidth=3;ctx.stroke();
    ctx.textAlign='center';ctx.font='700 13px Fredoka, system-ui';ctx.fillStyle=PAL.yellow;ctx.fillText('1',t.x,t.y-27);
    ctx.font='700 17px Fredoka, system-ui';ctx.fillStyle=PAL.cream;ctx.fillText('2',t.x,t.y+6);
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
    circle(0,3,31,'#120720',12);circle(0,0,28,'#573224',9);
    circle(0,0,24,'#d79958',7);circle(0,0,19,'#6b382c',4);
    ctx.strokeStyle='#ffdc97';ctx.lineWidth=2;
    for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*12,-12);ctx.lineTo(side*12,12);ctx.stroke()}
    circle(-7,4,2.5,'#ffe3a5',3);circle(7,4,2.5,'#ffe3a5',3);
    ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(-7,-5);ctx.lineTo(-3,-5);ctx.lineTo(-3,0);ctx.lineTo(3,0);ctx.lineTo(3,-5);ctx.lineTo(7,-5);ctx.closePath();
    ctx.fillStyle=PAL.lime;ctx.shadowColor=PAL.lime;ctx.shadowBlur=9;ctx.fill();ctx.restore();
  }
}
function drawLeaves(){
  for(const lf of leaves){
    ctx.save();ctx.translate(lf.x,lf.y);ctx.rotate(lf.angle+Math.PI/2);
    const age=clock-(lf.hitAt??-10),bend=age>=0&&age<.52?Math.sin(Math.PI*age/.52)*.22:0;
    ctx.rotate(bend);
    const shape=()=>{ctx.beginPath();ctx.moveTo(0,36);ctx.quadraticCurveTo(-24,30,-30,2);ctx.quadraticCurveTo(-23,-27,0,-45);ctx.quadraticCurveTo(23,-27,30,2);ctx.quadraticCurveTo(24,30,0,36);ctx.closePath()};
    shape();ctx.strokeStyle='rgba(255,122,26,.25)';ctx.lineWidth=10;ctx.stroke();
    shape();ctx.fillStyle=PAL.orange;ctx.fill();
    ctx.save();shape();ctx.clip();ctx.beginPath();ctx.moveTo(0,36);ctx.quadraticCurveTo(-24,30,-30,2);ctx.quadraticCurveTo(-23,-27,0,-45);ctx.closePath();ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();ctx.restore();
    
    ctx.beginPath();ctx.moveTo(0,32);ctx.quadraticCurveTo(3,-4,0,-41);ctx.strokeStyle='#ffe3c4';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#ffc27a';ctx.lineWidth=1.7;
    for(let y=18;y>=-24;y-=12)for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(side*12,y-3,side*(24-Math.abs(y)*.35),y-10);ctx.stroke()}
    ctx.restore();
  }
}
// --- Nets, rebuilt as bamboo bounce pads ---
function drawNets(){
  for(const n of nets){
    ctx.save();ctx.translate(n.x,n.y);
    const age=clock-(n.hitAt??-10);
    let dip=0;
    if(age>=0&&age<.275)dip=Math.sin(age/.275*Math.PI/2);
    else if(age<.43&&age>=.275)dip=Math.cos((age-.275)/.155*Math.PI/2);
    else if(age>=.43&&age<.85){const t=age-.43;dip=-.16*Math.exp(-8*t)*Math.sin(t*28)}
    circle(3,5,n.r+7,'rgba(0,0,0,.35)');
    const inner=n.r-4;
    ctx.save();ctx.beginPath();ctx.arc(0,0,inner,0,Math.PI*2);ctx.clip();
    ctx.fillStyle='#06161a';ctx.fillRect(-inner,-inner,inner*2,inner*2);
    const warp=(x,y)=>{const radius=Math.hypot(x,y),falloff=Math.max(0,1-(radius/inner)**2)**2;return{x:x*(1+.12*dip*falloff),y:y*(1+.12*dip*falloff)+7*dip*falloff}};
    ctx.strokeStyle=PAL.cyan;ctx.globalAlpha=.75;ctx.lineWidth=1.8;
    for(let o=-inner;o<=inner;o+=9){for(const vert of [0,1]){ctx.beginPath();for(let t=-inner;t<=inner;t+=3){const p=warp(vert?o:t,vert?t:o);t===-inner?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y)}ctx.stroke()}}
    ctx.globalAlpha=1;
    const flash=Math.max(0,1-age/.4);const c=warp(0,0);
    ctx.beginPath();ctx.arc(c.x,c.y,inner*.42,0,Math.PI*2);ctx.strokeStyle=`rgba(255,79,168,${.55+flash*.45})`;ctx.lineWidth=3;ctx.stroke();
    circle(c.x,c.y,inner*.16,flash>0?PAL.cream:PAL.pink);
    ctx.restore();
    // Bamboo hoop with pink lashings.
    ctx.beginPath();ctx.arc(0,0,n.r,0,Math.PI*2);ctx.strokeStyle='#7a5426';ctx.lineWidth=10;ctx.stroke();
    ctx.strokeStyle='#e0b56a';ctx.lineWidth=7;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,n.r-1.5,Math.PI*1.05,Math.PI*1.7);ctx.strokeStyle='#ffe0a0';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='#7a5426';ctx.lineWidth=1.8;for(let i=0;i<12;i++){const a=i*Math.PI/6+.26;ctx.beginPath();ctx.moveTo(Math.cos(a)*(n.r-3.5),Math.sin(a)*(n.r-3.5));ctx.lineTo(Math.cos(a)*(n.r+3.5),Math.sin(a)*(n.r+3.5));ctx.stroke()}
    ctx.strokeStyle=PAL.pink;ctx.lineWidth=2.2;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;ctx.save();ctx.rotate(a);ctx.translate(n.r,0);for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(-5,s*4);ctx.lineTo(5,-s*4);ctx.stroke()}ctx.restore()}
    ctx.restore();
  }
}
// --- Snake patches: a clump of tall dark grass ---
function grassBlades(patch){
  if(patch._blades)return patch._blades;
  const r=rng(Math.round(patch.x*3+patch.y*7)),out=[];
  for(let i=0;i<34;i++){const a=r()*Math.PI*2,d=Math.sqrt(r())*.82;out.push({x:Math.cos(a)*patch.rx*d,y:Math.sin(a)*patch.ry*d,h:20+r()*26,w:3.5+r()*2.5,lean:(r()-.5)*.6,c:['#0c2a1c','#113a26','#0a2016','#163f2b'][Math.floor(r()*4)],uv:r()<.3,ph:r()*6})}
  out.sort((p,q)=>p.y-q.y);
  return patch._blades=out;
}
function drawSnakes(){
  for(const patch of snakes){
    ctx.save();ctx.translate(patch.x,patch.y);
    const edge=[[-1,0],[-.86,-.57],[-.53,-.94],[-.1,-.87],[.32,-1],[.81,-.66],[1,.03],[.8,.64],[.35,.95],[-.13,.86],[-.65,.98],[-.96,.45]];
    ctx.beginPath();
    for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];if(i===0)ctx.moveTo((edge.at(-1)[0]+a[0])*.5*patch.rx,(edge.at(-1)[1]+a[1])*.5*patch.ry);ctx.quadraticCurveTo(a[0]*patch.rx,a[1]*patch.ry,(a[0]+b[0])*.5*patch.rx,(a[1]+b[1])*.5*patch.ry)}
    ctx.closePath();ctx.fillStyle='#030806';ctx.fill();
    for(const b of grassBlades(patch)){
      const sw=Math.sin(clock*1.7+b.ph)*.08;
      ctx.save();ctx.translate(b.x,b.y+8);ctx.rotate(b.lean+sw);leaf(b.h,b.w,b.c);
      if(b.uv){ctx.beginPath();ctx.moveTo(0,-b.h*.55);ctx.quadraticCurveTo(b.w*.5,-b.h*.75,0,-b.h);ctx.strokeStyle='rgba(139,92,255,.85)';ctx.lineWidth=1.4;ctx.stroke()}
      ctx.restore();
    }
    ctx.restore();
    if(snakeAttack?.patch===patch||snakeRetreat?.patch===patch){
      const retreat=snakeRetreat?.patch===patch?snakeRetreat:null;
      const head=retreat?retreatHead(retreat):snakeHead(snakeAttack);
      ctx.save();
      if(retreat){const u=retreat.time/.48;ctx.globalAlpha=Math.min(1,(1-u)/.3)}
      ctx.beginPath();ctx.moveTo(patch.x,patch.y+15);
      ctx.quadraticCurveTo(patch.x+(head.x-patch.x)*.3-18,patch.y-24,head.x,head.y+5);
      ctx.lineCap='round';ctx.strokeStyle=PAL.pink;ctx.lineWidth=13;ctx.stroke();
      ctx.setLineDash([5,9]);ctx.strokeStyle=PAL.yellow;ctx.lineWidth=13;ctx.lineCap='butt';ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.ellipse(head.x,head.y,15,11,-.2,0,Math.PI*2);ctx.fillStyle='#ff6fb8';ctx.fill();
      circle(head.x-6,head.y-4,2.6,PAL.yellow);circle(head.x+6,head.y-4,2.6,PAL.yellow);
      circle(head.x-6,head.y-4,1.2,'#1c1036');circle(head.x+6,head.y-4,1.2,'#1c1036');
      ctx.restore();
    }
  }
}
function drawPointTags(){for(const tag of pointTags){ctx.save();ctx.globalAlpha=Math.min(1,tag.life*2);ctx.font='700 18px Fredoka, system-ui';ctx.textAlign='center';const penalty=tag.label.startsWith('−');ctx.lineWidth=4;ctx.strokeStyle=PAL.void;ctx.strokeText(tag.label,tag.x,tag.y);ctx.fillStyle=penalty?PAL.pink:PAL.yellow;ctx.fillText(tag.label,tag.x,tag.y);ctx.restore()}}
function drawHole(){
  ctx.save();ctx.translate(hole.x,hole.y);ctx.scale(settings.cupSize,settings.cupSize);
  circle(0,0,34,'rgba(255,79,168,.16)');circle(0,0,26,'rgba(255,79,168,.3)');
  circle(0,0,23,PAL.cream);circle(0,0,19.5,PAL.pink);circle(0,0,17,'#050310');
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+clock*.35;circle(30*Math.cos(a),30*Math.sin(a),2.2,PAL.pink,6)}
  // Tiki flag.
  line([{x:6,y:2},{x:6,y:-62}],PAL.cream,3);
  const wave=Math.sin(clock*4)*3;ctx.beginPath();ctx.moveTo(7,-62);ctx.quadraticCurveTo(22,-60+wave,36,-55);ctx.quadraticCurveTo(22,-48-wave,7,-46);ctx.closePath();ctx.fillStyle=PAL.orange;ctx.fill();
  circle(19,-54,3.2,PAL.lime);
  ctx.restore();
}
// --- Frog: same shapes and animation, now neon lime ---
const FROG={body:'#b6ff3b',limb:'#8fe02a',limbDark:'#74c41c',bump:'#e2ff9a',eye:'#120a22'};
function drawSittingFrog(){
  circle(-7,8,4.5,FROG.limbDark,6);circle(7,8,4.5,FROG.limbDark,6);
  circle(-9,-1,3.2,FROG.limb,5);circle(9,-1,3.2,FROG.limb,5);
  circle(0,0,10.5,FROG.body,12);
  circle(-6.8,-7.5,4.5,FROG.bump,5);circle(6.8,-7.5,4.5,FROG.bump,5);
  circle(-6.8,-8.2,2,FROG.eye);circle(6.8,-8.2,2,FROG.eye);
}
function swimExtension(t){return (1-Math.cos(2*Math.PI*t/.75))/2}
function drawLeapingFrog(extension=1){
  if(extension>.02)for(const side of [-1,1]){
    const arm={x:side*(6+4*extension),y:-4-10*extension};
    const leg={x:side*(6+8*extension),y:8+21*extension};
    line([{x:side*6,y:-4},{x:side*(6+2*extension),y:-4-5*extension},arm],FROG.limb,3.8,5);
    line([{x:side*6,y:8},{x:side*(6+4*extension),y:8+11*extension},leg],FROG.limbDark,4.5,5);
    for(const tip of [arm,leg]){circle(tip.x,tip.y,2.5,FROG.bump,4);circle(tip.x+side*3*extension,tip.y+2*extension,1.5,FROG.bump,3)}
  }
  ctx.beginPath();ctx.ellipse(0,2,8,13,0,0,Math.PI*2);ctx.fillStyle=FROG.body;ctx.shadowColor=FROG.body;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
  circle(-5,-8,4,FROG.bump,5);circle(5,-8,4,FROG.bump,5);
  circle(-5,-9,1.8,FROG.eye);circle(5,-9,1.8,FROG.eye);
}
function drawFrog(){
  const h=eventFlight?.height||shot?.height||0;ctx.save();ctx.translate(frog.x,frog.y);const dip=won?Math.max(0,Math.min(1,(winTime-.2)/.55)):0;ctx.scale(settings.frogSize*(1-dip),settings.frogSize*(1-dip));ctx.translate(-frog.x,-frog.y);
  circle(frog.x+2,frog.y+4,11+h*.1,'rgba(4,2,12,.6)',8);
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
  ctx.fillStyle='rgba(10,6,22,.55)';ctx.fill();ctx.strokeStyle=PAL.cream;ctx.lineWidth=2/zoom;ctx.lineJoin='round';ctx.stroke();
  const fill=Math.max(0,Math.min(1,v.pull)),end=near+length*fill,endWidth=width+(tail-width)*fill;
  if(fill>0){ctx.beginPath();ctx.moveTo(near,-width+1/zoom);ctx.lineTo(end,-endWidth+1/zoom);ctx.quadraticCurveTo(end+endWidth,0,end,endWidth-1/zoom);ctx.lineTo(near,width-1/zoom);ctx.closePath();ctx.fillStyle=PAL.pink;ctx.fill()}
  ctx.restore();
}
function drawSplash(){
  if(!won||winTime<.25||winTime>1.2)return;
  const t=(winTime-.25)/.95,spread=10+t*40,alpha=1-t;
  ctx.save();ctx.globalAlpha=alpha;
  ctx.beginPath();ctx.arc(hole.x,hole.y,spread*settings.cupSize,0,Math.PI*2);
  ctx.strokeStyle=PAL.pink;ctx.lineWidth=2.5;ctx.shadowColor=PAL.pink;ctx.shadowBlur=12;ctx.stroke();
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9-.3,d=(12+38*t)*settings.cupSize;
    circle(hole.x+Math.cos(a)*d,hole.y+Math.sin(a)*d-12*Math.sin(Math.PI*t),Math.max(.3,2.8*(1-t))*settings.cupSize,i%2?PAL.lime:PAL.yellow,7);
  }
  ctx.restore();
}
function render(t){let dt=Math.min(.035,(t-last)/1000||.016);last=t;updateAim(dt);update(dt);ctx.clearRect(0,0,view.w,view.h);ctx.fillStyle=PAL.void;ctx.fillRect(0,0,view.w,view.h);ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.s,view.s);drawBackground();drawBorder();drawCourse();drawWater();drawSand();drawSnakes();drawTargets();drawLeaves();drawDrums();drawMines();drawNets();drawHole();for(const p of particles)circle(p.x,p.y,p.life*4,p.color,p.life*20);drawPalms(false);drawAim();drawFrog();drawPalms(true);drawSwimOverlay();drawSplash();drawPointTags();ctx.restore();drawGrain();requestAnimationFrame(render)}requestAnimationFrame(render);
{const t=document.getElementById('haptics');if(t){t.checked=hapticsOn;t.addEventListener('change',()=>{hapticsOn=t.checked;try{localStorage.setItem('glow-frog-haptics',hapticsOn?'on':'off')}catch(e){}})}}

{const z=document.getElementById('play-zoom'),out=document.getElementById('play-zoom-value');
if(z){const show=()=>out.textContent=PLAY_ZOOM.toFixed(2)+'×';z.value=PLAY_ZOOM;show();
const m=document.getElementById('menu'),peek=on=>m.classList.toggle('peek',on);for(const ev of ['pointerdown','touchstart'])z.addEventListener(ev,()=>peek(true),{passive:true});for(const ev of ['pointerup','pointercancel','touchend','change'])z.addEventListener(ev,()=>peek(false));z.addEventListener('input',()=>{PLAY_ZOOM=Number(z.value);show();try{localStorage.setItem('glow-frog-zoom',String(PLAY_ZOOM))}catch(e){}updateSettingsCode();if(!exploring){setZoom(PLAY_ZOOM);Object.assign(view,cameraTarget())}})}}
