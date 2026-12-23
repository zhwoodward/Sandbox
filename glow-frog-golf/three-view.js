// The 3D bits of Glow Frog Golf, drawn with three.js but kept flat: every surface is two or three solid colours with a
// hard edge between them, never a smooth gradient. Two things use it: frogs you can turn round (your collection, the
// results, the world card and the pass screen) and the turning planets of Deep Space. Courses stay 2D canvas.
// game.js loads this only when one of those is about to show (load3d). Without WebGL the 2D versions stay.
// One hidden WebGL canvas renders everything, then each picture is copied into an ordinary 2D canvas.
import * as T from './vendor/three-lite.js';

const SIZE=640,DPR=Math.min(2,window.devicePixelRatio||1),CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let gl=null,alive=false,onLost=()=>{};
export function start(lost){
  gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  gl.setPixelRatio(1);gl.setSize(SIZE,SIZE,false);gl.setClearColor(0,0);gl.setScissorTest(true);alive=true;onLost=lost||onLost;
  // If the phone takes the graphics context away, hand everything back to the 2D versions.
  gl.domElement.addEventListener('webglcontextlost',()=>{alive=false;for(const v of [...views])v.remove();onLost()});
}
export const ok=()=>alive;
// Render a scene w by h pixels and copy it to a 2D context.
function shoot(scene,cam,w,h,to){
  gl.setViewport(0,0,w,h);gl.setScissor(0,0,w,h);gl.render(scene,cam);
  to.clearRect(0,0,w,h);to.drawImage(gl.domElement,0,SIZE-h,w,h,0,0,w,h);
}

// ----- Flat materials: a lit colour and a shade colour with a crisp line between, plus a thin lit edge (the UV rim). -----
const VERT='varying vec3 n,v,o;void main(){o=position;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}';
const STEP='float hard(float e,float x){float w=fwidth(x)*.75+.0001;return smoothstep(e-w,e+w,x);}';
const col=c=>{const n=parseInt(c.slice(1),16);return new T.Vector3((n>>16)/255,(n>>8&255)/255,(n&255)/255)};
const mix=(a,b,t)=>{const p=col(a),q=col(b);return '#'+[p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,p.z+(q.z-p.z)*t].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
const cache=new Map();
function flat(lit,shade=mix(lit,'#120a22',.32),rim=null){
  const key=[lit,shade,rim].join();if(cache.has(key))return cache.get(key);
  const m=new T.ShaderMaterial({vertexShader:VERT,side:T.DoubleSide,uniforms:{a:{value:col(lit)},b:{value:col(shade)},r:{value:col(rim||lit)},k:{value:rim?1:0}},
    fragmentShader:STEP+'uniform vec3 a,b,r;uniform float k;varying vec3 n,v,o;void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);float l=dot(N,normalize(vec3(-.45,.8,.5)));vec3 c=mix(b,a,hard(-.02,l));float e=1.-dot(N,normalize(v));c=mix(c,r,k*hard(.74,e)*hard(.1,l));gl_FragColor=vec4(c,1.);}'});
  cache.set(key,m);return m;
}
const solid=c=>flat(c,c);

// ----- The frog -----
const BALL=new T.SphereGeometry(1,40,28),DOME=new T.SphereGeometry(1,40,16,0,Math.PI*2,0,Math.PI/2);
function add(to,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);to.add(m);return m}
const cyl=(top,bottom,h,n=36)=>new T.CylinderGeometry(top,bottom,h,n);

// Sits on y=0, faces +z, about 2 wide and 1.75 tall without its hat.
function buildFrog(s){
  const g=new T.Group(),body=new T.Group(),skin=flat(s.body,s.limbDark,s.bump),limb=flat(s.limb,s.limbDark),dark=flat(s.limbDark,mix(s.limbDark,'#120a22',.3)),bump=flat(s.bump,mix(s.bump,s.body,.55));
  g.add(body);g.body=body;g.fx=[];
  add(body,BALL,skin,0,.72,0,1,.72,.86);
  add(body,BALL,flat(mix(s.body,s.bump,.6),s.body),0,.56,.13,.76,.5,.77);           // belly
  for(const k of [-1,1]){
    add(body,BALL,dark,k*.86,.36,-.22,.36,.36,.56,0,k*.35,0);                        // folded back leg
    add(body,BALL,limb,k*.98,.09,.3,.26,.09,.36,0,k*.4,0);
    for(let i=-1;i<2;i++)add(body,BALL,bump,k*(1.05+i*.13),.08,.63-Math.abs(i)*.05,.085);
    add(body,new T.CapsuleGeometry(.12,.36,6,14),limb,k*.5,.3,.68,1,1,1,-.3,0,k*.22); // front leg
    for(let i=-1;i<2;i++)add(body,BALL,bump,k*.56+i*.13,.06,.86-Math.abs(i)*.04,.08);
    add(body,BALL,skin,k*.46,1.27,.28,.33);                                         // eye
    add(body,BALL,bump,k*.475,1.3,.4,.245);
    const pupil=add(body,BALL,solid(s.eye),k*.485,1.32,.545,.125,.15,.11);g.fx.push((t,m)=>{const b=(t+.3)%3.7;pupil.scale.y=b<.12||m.asleep?.02:.15});
    add(body,BALL,solid(s.eye==='#120a22'?'#ffffff':'#fff6e0'),k*.485-.04,1.38,.635,.036);
    add(body,BALL,solid(mix(s.body,'#ff6fa8',.55)),k*.68,.82,.555,.1,.06,.03,0,k*.75,0); // cheek
  }
  // The smile follows the curve of the face: a row of overlapping dots.
  const mouth=g.mouth=new T.Group();body.add(mouth);
  const lip=solid(s.eye==='#120a22'?s.eye:'#ff9a5a');for(let i=-16;i<=16;i++){const a=i/16,x=a*.34,y=.86+a*a*.1,q=(y-.72)/.72;add(mouth,BALL,lip,x,y,.86*Math.sqrt(1-x*x-q*q)+.005,.032)}
  for(const [x,y,z,r] of [[-.34,1.23,-.42,.1],[.3,1.28,-.3,.075],[.05,1.13,-.64,.12],[-.62,.98,-.42,.08],[.6,1,-.45,.1]])add(body,BALL,bump,x,y,z,r,r*.6,r);
  (HATS[s.acc]||(()=>{}))(body,g,s);
  return g;
}
const HATS={
  // King Kahuna: a lei and a leaf crown.
  lei(b){const c=['#ff4fa8','#ffb347','#fff1d6'];for(let i=0;i<20;i++){const a=i*Math.PI/10,x=Math.cos(a)*.98,z=Math.sin(a)*.88;add(b,BALL,flat(c[i%3]),x,.47+z*-.06,z,.155,.13,.155);add(b,BALL,solid('#ffd23f'),x*1.13,.49+z*-.06,z*1.14,.055)}
    for(let i=0;i<9;i++){const a=i*Math.PI*2/9;add(b,BALL,flat(i%2?'#ffd23f':'#ff7a1a'),Math.cos(a)*.3,1.5,Math.sin(a)*.26-.12,.08,.3,.05,Math.sin(a)*.35,-a,-Math.cos(a)*.35)}},
  // Sheriff Sandy: a wide-brimmed hat with a star.
  hat(b){const h=new T.Group();h.position.set(0,1.5,-.08);h.rotation.x=-.1;b.add(h);const felt=flat('#a56a34','#6e401a','#d8a064');add(h,BALL,felt,0,0,0,1.02,.075,.8);for(const k of [-1,1])add(h,BALL,felt,k*.86,.1,0,.22,.1,.56,0,0,k*.5);
    add(h,cyl(.4,.5,.5),felt,0,.28,0,1,1,.86);add(h,BALL,felt,0,.52,0,.4,.13,.345);add(h,cyl(.505,.515,.12),flat('#ffd23f','#c98a12'),0,.12,0,1,1,.87);
    const star=new T.Group();star.position.set(0,.32,.42);h.add(star);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(star,new T.ConeGeometry(.06,.15,4),solid('#ffe37a'),Math.sin(a)*.07,Math.cos(a)*.07,0,1,1,.4,0,0,-a)}},
  // Ember: cracks of lava and a flame.
  ember(b,g){for(const [x,y,z,r] of [[-.5,1.12,-.2,.08],[.52,1.08,-.12,.09],[0,1.4,-.12,.1],[-.88,.75,.12,.08],[.9,.72,.05,.07]])add(b,BALL,solid('#ff6a3a'),x,y,z,r,r*.5,r);
    const f=new T.Group();f.position.set(0,1.38,-.12);b.add(f);for(const [r,h,c,z] of [[.27,.6,'#ff5a1a',0],[.18,.4,'#ffb347',.13],[.1,.22,'#fff1b8',.24]]){add(f,BALL,solid(c),0,r,z,r);add(f,new T.ConeGeometry(r*.94,h,24),solid(c),0,r+h/2+r*.25,z)}
    g.fx.push(t=>{f.scale.set(1+.07*Math.sin(t*9),1+.13*Math.sin(t*11+1),1);f.rotation.z=.08*Math.sin(t*6)})},
  // Old Morel: a spotted red cap.
  'cap-shroom'(b){const h=new T.Group();h.position.set(0,1.42,-.1);h.rotation.x=-.12;b.add(h);add(h,DOME,flat('#e0452f','#9c2216','#ff9a7a'),0,0,0,.95,.72,.88);add(h,cyl(.94,.78,.1),flat('#ffe9c8','#d8b48a'),0,-.04,0,1,1,.93);
    for(const [a,e,r] of [[1.2,.5,.16],[2.3,.75,.12],[.3,.8,.13],[3.6,.45,.17],[4.8,.6,.15],[5.7,.35,.12],[1.8,1.2,.12]]){const c=Math.cos(e);add(h,BALL,solid('#fff1d6'),Math.cos(a)*c*.93,Math.sin(e)*.7,Math.sin(a)*c*.86,r,r*.75,r)}},
  // Frostbite: a striped woolly hat with a bobble.
  beanie(b){const h=new T.Group();h.position.set(0,1.38,-.12);h.rotation.x=-.14;b.add(h);for(let i=0;i<10;i++)add(h,new T.SphereGeometry(1,8,16,i*Math.PI/5,Math.PI/5+.01,0,Math.PI/2),i%2?flat('#3d7bff','#2450b8'):flat('#7fb0ff','#4a78d0'),0,.05,0,.66,.68,.62);
    add(h,new T.TorusGeometry(.63,.11,14,40),flat('#ffffff','#b8d4ee'),0,.05,0,1,.95,1,Math.PI/2);add(h,BALL,flat('#ffffff','#b8d4ee'),0,.8,0,.19)},
  // Fergus: a tweed flat cap.
  flatcap(b){const h=new T.Group();h.position.set(0,1.5,-.2);h.rotation.x=-.06;b.add(h);const m=flat('#8a7448','#5a4a2e','#c8ae78');add(h,DOME,m,0,0,-.08,.72,.34,.74);add(h,cyl(.72,.7,.1),flat('#6b5a3a','#463a24'),0,-.03,-.08,1,1,1.03);add(h,BALL,flat('#6b5a3a','#463a24'),0,-.03,.62,.5,.06,.3,.18);add(h,BALL,flat('#6b5a3a'),0,.34,-.08,.07,.05,.07)},
  // Cap'n Croak: a bandana and an eye patch.
  pirate(b){const red=flat('#e0402c','#97221a','#ff8a70'),h=new T.Group();h.position.set(0,1.36,-.16);h.rotation.x=-.2;b.add(h);add(h,DOME,red,0,0,0,.74,.44,.68);add(h,new T.TorusGeometry(.71,.055,12,40),solid('#ffd23f'),0,.02,0,1,.93,1,Math.PI/2);
    add(h,BALL,red,.1,.02,-.74,.13);for(const k of [-1,1])add(h,BALL,red,.1+k*.14,-.16,-.82,.09,.24,.05,.2,0,k*.45);for(const [x,z] of [[-.35,.4],[.05,.5],[.4,.32]])add(h,BALL,solid('#fff1d6'),x,.27,z,.06,.05,.06);
    add(b,BALL,solid('#120a22'),.485,1.3,.6,.23,.22,.1,0,.15);add(b,new T.TorusGeometry(.62,.022,8,40),solid('#120a22'),0,1.36,.05,1,1,1,Math.PI/2+.05,.12)}
};

// ----- Views: a live frog inside a page element. Turns slowly by itself; drag to spin it, tap to make it hop. -----
const views=new Set();let running=false,lastT=0;
class View{
  constructor(el,skin,o){
    this.el=el;this.o=o;this.w=Math.min(SIZE,Math.round(o.w*DPR));this.h=Math.min(SIZE,Math.round(o.h*DPR));
    this.canvas=document.createElement('canvas');this.canvas.width=this.w;this.canvas.height=this.h;this.canvas.className='frog3d';this.canvas.style.cssText=`width:${o.w}px;height:${o.h}px`;this.canvas.setAttribute('aria-hidden','true');
    this.g2=this.canvas.getContext('2d');this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(26,o.w/o.h,.1,50);
    // Fit the frog, its hat and room to hop, whatever the shape of the box.
    const tall=o.tall||3.1,wide=2.7,d=Math.max(tall/2/Math.tan(13*Math.PI/180),wide/2/Math.tan(13*Math.PI/180)/(o.w/o.h))+.6;
    this.cam.position.set(0,tall/2-.42+d*.2,d);this.cam.lookAt(0,tall/2-.42,0);
    this.shadow=add(this.scene,new T.CircleGeometry(1,40),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:VERT,uniforms:{q:{value:.45}},fragmentShader:'uniform float q;void main(){gl_FragColor=vec4(.016,.008,.047,1.)*q;}'}),0,.005,0,1.2,1,1,-Math.PI/2);
    if(o.stand){add(this.scene,cyl(1.35,1.42,.16,56),flat('#241d44','#161030'),0,-.09,0);add(this.scene,new T.TorusGeometry(1.35,.03,8,72),solid('#3dffb0'),0,-.01,0,1,1,1,Math.PI/2)}
    this.turn=o.turn??.35;this.vel=0;this.t=Math.random()*3;this.hopT=9;this.mood='';this.setSkin(skin);
    if(o.touch)this.bindTouch();
    this.old=[...el.childNodes];for(const n of this.old)n.remove();el.append(this.canvas);el.classList.add('has3d');
    views.add(this);run();
  }
  setSkin(skin){if(skin===this.skin)return;if(this.frog){this.scene.remove(this.frog);dispose(this.frog)}this.skin=skin;this.frog=buildFrog(skin);this.scene.add(this.frog)}
  face(){this.turn=-.25;this.vel=0}
  hop(){if(this.hopT>.6)this.hopT=0}
  // 'win' jumps for joy, 'lose' slumps with its eyes shut.
  setMood(m){this.mood=m;this.hops=0;const k=m==='lose'?-1:1,g=this.frog.mouth;g.scale.y=k;g.position.y=k<0?1.8:0}
  bindTouch(){
    const c=this.canvas;c.style.touchAction='pan-y';c.style.cursor='grab';let p=null;
    c.addEventListener('pointerdown',e=>{p={x:e.clientX,x0:e.clientX,t:performance.now()};try{c.setPointerCapture(e.pointerId)}catch(_){}});
    c.addEventListener('pointermove',e=>{if(!p)return;const dx=e.clientX-p.x;p.x=e.clientX;this.turn+=dx*.012;this.vel=dx*.5;this.held=true});
    const up=e=>{if(p&&e.type==='pointerup'&&Math.abs(e.clientX-p.x0)<8&&performance.now()-p.t<400){this.hop();this.o.onTap&&this.o.onTap()}p=null;this.held=false};
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  }
  draw(dt){
    this.t+=dt;this.hopT+=dt;const t=this.t,f=this.frog,o=this.o;
    if(this.mood==='win'&&this.hopT>.85){this.hopT=0;this.hops++}
    if(!this.held){this.vel*=Math.exp(-dt*2.2);this.turn+=this.vel*dt+(CALM||this.mood||o.sway?0:.45)*dt}
    const u=Math.min(1,this.hopT/.6),air=Math.sin(Math.PI*u),y=air*(this.mood==='win'?.5:.42),land=this.hopT>.6&&this.hopT<.8?Math.sin((this.hopT-.6)/.2*Math.PI):0,breath=CALM?0:.018*Math.sin(t*2.4);
    f.position.y=y;f.rotation.y=o.sway&&!this.mood?this.turn+(CALM?0:.45*Math.sin(t*.8)):this.turn;
    if(this.mood==='win'&&this.hops%3===1&&!CALM)f.rotation.y+=Math.PI*2*u; // every third hop is a full spin
    f.body.scale.set(1-breath*.6+land*.12-air*.05,1+breath-land*.18+air*.09-(this.mood==='lose'?.12:0),1-breath*.6+land*.12-air*.05);f.body.rotation.x=this.mood==='lose'?.16:-air*.12;
    for(const fn of f.fx)fn(t,{asleep:this.mood==='lose'});
    const k=1.2*(1-y*.5);this.shadow.scale.set(k,k,1);
    shoot(this.scene,this.cam,this.w,this.h,this.g2);
  }
  // Puts back what was there before (the 2D face).
  remove(){if(!views.delete(this))return;this.canvas.remove();this.el.classList.remove('has3d');this.el.append(...this.old);dispose(this.scene)}
}
const SHARED=new Set([BALL,DOME]);
function dispose(o){o.traverse(m=>{if(m.geometry&&!SHARED.has(m.geometry))m.geometry.dispose()})}
function run(){if(!running){running=true;lastT=performance.now();requestAnimationFrame(tick)}}
function tick(now){
  const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;let on=false;
  for(const v of [...views]){if(!v.canvas.isConnected){views.delete(v);dispose(v.scene);continue}if(!alive||!v.canvas.offsetParent)continue;on=true;v.draw(dt)}
  // Stops by itself once nothing is showing; wake() starts it again.
  if(on)requestAnimationFrame(tick);else running=false;
}
export const wake=()=>{if(views.size)run()};
export const frogView=(el,skin,o)=>new View(el,skin,o);

// ----- Planets: a ball turning on a tilted axis, in three flat tones, with craters or stripes that go round with it. -----
const PLANET=STEP+`uniform vec3 a,b,c;uniform float bands;uniform vec4 pits[12];varying vec3 n,v,o;
void main(){vec3 N=normalize(n),P=normalize(o);float l=dot(N,normalize(vec3(-.5,.62,.62)));
float m=0.;if(bands>.5){float y=P.y+.035*sin(atan(P.z,P.x)*3.)+.02*sin(atan(P.z,P.x)*7.);m=hard(.25,sin(y*13.))*.85;vec3 s=normalize(vec3(.75,-.28,.6));m=max(m,hard(.955,dot(P*vec3(1.,1.25,1.)/length(P*vec3(1.,1.25,1.)),s))*1.6);}
else for(int i=0;i<12;i++){float d=dot(P,pits[i].xyz);m=max(m,hard(pits[i].w,d)-.55*hard(1.-(1.-pits[i].w)*.55,dot(P,normalize(pits[i].xyz+vec3(.05,-.05,.03)))));}
vec3 k=mix(a,b,.42*m);k=mix(mix(k,b,.52),k,hard(.22,l));k=mix(mix(b,vec3(.02,.01,.06),.25+.25*m),k,hard(-.22,l));k=mix(k,c,.55*hard(.93,l)*(1.-m));gl_FragColor=vec4(k,1.);}`;
const planets=new Map();let pScene=null,pCam=null,cost=0; // cost: smoothed seconds one planet takes, so a slow phone turns them less often
function planetFor(q){
  let p=planets.get(q);if(p)return p;
  let seed=Math.round(q.x*3+q.y)||1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pits=[];for(let i=0;i<12;i++){const y=rnd()*1.7-.85,a=i*2.4+rnd(),r=Math.sqrt(1-y*y);pits.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(.12+rnd()*.24))}
  const g=new T.Group(),mat=new T.ShaderMaterial({vertexShader:VERT,fragmentShader:PLANET,uniforms:{a:{value:col(q.color||'#7b5cff')},b:{value:col(q.dark||'#2a1a5a')},c:{value:col('#ffffff')},bands:{value:q.bands?1:0},pits:{value:pits}}});
  const ball=add(g,BALL,mat);g.rotation.set(.32,0,-.3);
  if(q.ring){const r=new T.Group();r.rotation.x=Math.PI/2-.12;g.add(r);add(r,new T.RingGeometry(1.3,1.52,90),solid('#ffd278'));add(r,new T.RingGeometry(1.58,1.74,90),solid(mix(q.color||'#ffd278','#ffffff',.35)))}
  const canvas=document.createElement('canvas');p={g,ball,canvas,g2:canvas.getContext('2d'),span:q.ring?1.8:1.02,at:-1,spin:(.16+.1*((q.x*7+q.y)%5)/5)*(q.x%2?-1:1)};planets.set(q,p);return p;
}
// Draws planet q into the game's canvas. px is its radius in screen pixels. Each planet refreshes every other frame.
export function drawPlanet(ctx,q,px,time){
  if(!alive)return false;const p=planetFor(q);
  const size=Math.max(24,Math.min(SIZE,Math.ceil(px*2*p.span/32)*32)),stale=p.canvas.width!==size;
  if(stale){p.canvas.width=p.canvas.height=size;p.at=-1}
  if(p.at<0||time-p.at>Math.min(1,Math.max(.03,cost*8))||time<p.at){p.at=time;const t0=performance.now();
    if(!pScene){pScene=new T.Scene();pCam=new T.OrthographicCamera(-1,1,1,-1,.1,10);pCam.position.z=5}
    pCam.left=pCam.bottom=-p.span;pCam.right=pCam.top=p.span;pCam.updateProjectionMatrix();
    p.ball.rotation.y=CALM?0:time*p.spin;pScene.add(p.g);shoot(pScene,pCam,size,size,p.g2);pScene.remove(p.g);cost+=((performance.now()-t0)/1000-cost)*.1}
  const R=q.r*p.span;ctx.drawImage(p.canvas,q.x-R,q.y-R,R*2,R*2);return true;
}
