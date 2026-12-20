// ===== Play by link: online rounds on Firebase (Realtime Database + anonymous sign-in). =====
// The rules are the pass-and-play rules (mp-rules.js). Shots go one at a time on one shared course:
// the device whose turn it is runs the shot and streams its frog to everyone else, then publishes the
// whole round after the shot. The computer frog runs on the "lead" device: the first player still
// online in join order, which is the host unless the host has dropped out.
// Room data lives at gfg/rooms/{CODE}: host, created, status, cfg (JSON), members/{uid}, online/{uid},
// kicked/{uid}, state ({seq, kind, by, round (JSON)}: one write per shot) and frame (the live shot).
const FB_VER='13.5.1',CODE_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',SHOT_CLOCK=30,NAME_KEY='glow-frog-name',FRAME_MS=66,INTERP_MS=140;
const NET={fb:null,uid:null,code:null,room:{},online:{},connected:false,seq:0,st:null,mine:new Set(),offs:[],frames:[],lastFrameAt:0,
  applying:false,clock:SHOT_CLOCK,clockKey:'',launched:false,sendT:0,lastEx:'',lastMv:0,frameNo:0,awayAt:{},busy:false,err:'',picking:false};
const netEmu=()=>new URLSearchParams(location.search).has('emu');
const netReady=()=>!!(window.FIREBASE_CONFIG||netEmu());
const netNow=()=>Date.now()+(NET.offset||0);
const netId=()=>Math.random().toString(36).slice(2,10);
async function fbInit(){
  if(NET.fb)return NET.fb;
  const emu=netEmu(),cfg=emu?{apiKey:'demo-key',projectId:'demo-gfg',authDomain:'demo-gfg.firebaseapp.com',databaseURL:'https://demo-gfg.firebaseio.com'}:window.FIREBASE_CONFIG;
  if(!cfg)throw new Error('Play by link is not set up yet');
  const base=`https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [A,U,D]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-database.js'].map(f=>import(base+f)));
  const app=A.initializeApp(cfg,'glow-frog'),auth=U.getAuth(app),db=D.getDatabase(app);
  if(emu){U.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});D.connectDatabaseEmulator(db,'127.0.0.1',9000)}
  const user=await new Promise(r=>{const off=U.onAuthStateChanged(auth,u=>{off();r(u)})})||(await U.signInAnonymously(auth)).user;
  NET.uid=user.uid;NET.fb={D,db};
  D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{NET.offset=s.val()||0});
  return NET.fb;
}
const roomRef=(code,path)=>NET.fb.D.ref(NET.fb.db,`gfg/rooms/${code}${path?'/'+path:''}`);
const netRef=path=>roomRef(NET.code,path);
// ----- Who is who -----
const netMembers=()=>Object.entries(NET.room.members||{}).map(([uid,m])=>({uid,...m})).sort((a,b)=>(a.uid===NET.room.host?-1:b.uid===NET.room.host?1:0)||(a.joined||0)-(b.joined||0));
const netIsHost=()=>!!NET.code&&NET.room.host===NET.uid;
const netKicked=uid=>!!(NET.room.kicked&&NET.room.kicked[uid]);
// The lead device: the first player in the round (join order) who is online and not removed. It runs the computer,
// skips players who dropped, and moves everyone on to the next hole.
function netLead(){
  const list=linkRound()?round.players.filter(p=>!p.cpu).map(p=>p.uid):netMembers().map(m=>m.uid);
  return list.find(u=>NET.online[u]&&!netKicked(u))||NET.room.host;
}
const netIsLead=()=>!!NET.code&&netLead()===NET.uid;
function netDrives(i){const p=players[i];if(!p)return false;return p.cpu?netIsLead():p.uid===NET.uid}
const netOn=()=>!!NET.code&&linkRound();
// ----- Hooks the game calls (see mpNet in game.js) -----
mpNet.me=()=>NET.uid;
mpNet.remote=()=>netOn()&&players.length>0&&!netDrives(turnIdx);
mpNet.away=k=>{if(!netOn())return false;const p=players[k];return !!p&&!p.cpu&&!!p.uid&&!NET.online[p.uid]};
mpNet.gone=k=>{if(!netOn())return false;const p=players[k];return !!p&&!!p.uid&&netKicked(p.uid)};
mpNet.canAward=()=>!linkRound()||netIsHost();
mpNet.canNext=()=>!linkRound()||netIsLead();
mpNet.turnEnded=()=>{if(netOn()&&!NET.applying)netPublish('turn',round,{layout:levels[levelIndex].layoutName||null})};
mpNet.holeEnded=()=>{
  if(!netOn()||NET.applying)return;
  const ps=players.map(p=>({frog:p.frog,heading:p.heading,strokes:p.strokes,points:p.points,lit:p.lit,cup:p.cup,done:p.done,picked:p.picked}));
  netPublish('hole',round,{hole:round.hole-1,ps:JSON.stringify(ps),layout:levels[levelIndex].layoutName||null});
};
mpNet.next=()=>{
  if(!netOn()||!netIsLead())return;
  const L=levels[holeLevel(round.hole)];netApply(netPublish('next',round,{layout:netPickLayout(L)}));
};
mpNet.again=()=>{if(netIsHost())netBackToLobby();else netShowLobby()};
mpNet.quit=()=>{if(round){round.hole=holeNo();save(ROUND_KEY,round)}netLeave()};
mpNet.rejoin=code=>{toast('Rejoining the game…');netJoin(code,true).catch(e=>{toast(e.message||String(e));save(ROUND_KEY,null);showTitle()})};
// ----- Rooms -----
function netPickLayout(L){if(!L||!L.layouts)return null;return L.layouts[(load('glow-frog-layout',-1)+1)%L.layouts.length].name}
const netCleanCfg=c=>JSON.stringify({mode:c.mode,count:c.count,where:c.where,world:c.world,hole:c.hole,holes:c.holes,randomBoss:c.randomBoss,cpu:c.cpu,level:c.level});
const netMyName=()=>(load(NAME_KEY,'')||'').slice(0,14);
function netFreeSkin(taken,blocked){const all=[...mpFrogChoices().map(c=>c.skin)];return all.find(s=>!taken.has(s)&&!(blocked&&blocked.has(s)))??0}
async function netCreate(cfg){
  const {D}=await fbInit();
  const me=cfg.players[0]||{},name=(me.name||netMyName()||'Player 1').trim().slice(0,14)||'Player 1';save(NAME_KEY,name);
  for(let tries=0;tries<10;tries++){
    const code=Array.from({length:4},()=>CODE_ABC[Math.floor(Math.random()*CODE_ABC.length)]).join('');
    const room={host:NET.uid,created:netNow(),status:'lobby',cfg:netCleanCfg(cfg),members:{[NET.uid]:{name,skin:me.skin??0,joined:netNow()}}};
    try{await D.set(roomRef(code),room)}catch(e){continue}   // the code is in use: the rules refuse, try another
    await netEnter(code);return code;
  }
  throw new Error('Could not make a game code. Try again.');
}
async function netJoin(code,rejoin){
  const {D}=await fbInit();code=String(code||'').toUpperCase().replace(/[^A-Z]/g,'');
  if(code.length!==4)throw new Error('Game codes are 4 letters');
  const snap=await D.get(roomRef(code));if(!snap.exists())throw new Error(`No game with the code ${code}`);
  const room=snap.val(),mem=room.members||{};
  if(room.kicked&&room.kicked[NET.uid])throw new Error('The host removed you from that game');
  if(!mem[NET.uid]){
    if(rejoin)throw new Error('That game has ended');
    if(room.status!=='lobby')throw new Error('That game has already started');
    if(Object.keys(mem).length>=MP.MAX_HUMANS)throw new Error(`That game is full (${MP.MAX_HUMANS} players)`);
    const taken=new Set(Object.values(mem).map(m=>m.skin)),used=new Set(Object.values(mem).map(m=>m.name));
    let name=netMyName()||`Player ${Object.keys(mem).length+1}`;while(used.has(name))name=(name.slice(0,12)+' 2');
    await D.set(roomRef(code,'members/'+NET.uid),{name,skin:netFreeSkin(taken),joined:D.serverTimestamp()});
  }
  await netEnter(code);return code;
}
async function netEnter(code){
  netLeave(true);
  const {D}=NET.fb;NET.code=code;NET.room={};NET.online={};NET.seq=0;NET.st=null;NET.frames=[];
  try{const u=new URL(location.href);u.searchParams.set('join',code);history.replaceState(null,'',u)}catch(e){}
  const on=(path,f)=>NET.offs.push(D.onValue(path===null?D.ref(NET.fb.db,'.info/connected'):netRef(path),s=>{if(NET.code===code)f(s.val())}));
  on(null,c=>{NET.connected=!!c;if(c){D.onDisconnect(netRef('online/'+NET.uid)).remove();D.set(netRef('online/'+NET.uid),true)}netNote()});
  for(const k of ['host','status','members','kicked'])on(k,v=>{NET.room[k]=v;netRoomChanged(k)});
  on('cfg',v=>{try{NET.room.cfg=v?JSON.parse(v):null}catch(e){NET.room.cfg=null}netRoomChanged('cfg')});
  on('online',v=>{NET.online=v||{};netRoomChanged('online')});
  on('state',netOnState);
  on('frame',netOnFrame);
}
function netLeave(quiet){
  if(NET.code&&NET.fb){const {D}=NET.fb;for(const off of NET.offs)off();try{D.onDisconnect(netRef('online/'+NET.uid)).cancel();D.remove(netRef('online/'+NET.uid))}catch(e){}}
  NET.offs=[];NET.code=null;NET.room={};NET.online={};NET.st=null;NET.seq=0;
  if(!quiet){try{const u=new URL(location.href);u.searchParams.delete('join');history.replaceState(null,'',u)}catch(e){}}
  netNote();
}
function netRoomChanged(k){
  if(k==='kicked'&&netKicked(NET.uid)&&!netIsHost()){const inRound=linkRound();netLeave();save(ROUND_KEY,null);toast('The host removed you from the game');if(inRound||!$('mp-screen').classList.contains('hidden'))showTitle();return}
  if(k==='members'&&NET.room.members&&NET.room.host&&!NET.room.members[NET.room.host]&&!netIsHost()&&!linkRound()){netLeave();toast('The host closed this game');if(!$('mp-screen').classList.contains('hidden'))renderMp();return}
  if(k==='members'&&NET.room.members&&!NET.room.members[NET.uid]&&!linkRound()){netLeave();if(!$('mp-screen').classList.contains('hidden'))renderMp();return}
  if(!$('mp-screen').classList.contains('hidden')&&mpCfg&&mpCfg.net==='link'&&!(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.netname!=null))renderMp();
  if(k==='online'){netNote();if(!$('result-screen').classList.contains('hidden')&&linkRound()){const last=round.hole>=roundHoles.length;$('result-next').classList.toggle('hidden',last||!netIsLead());$('result-host').classList.toggle('hidden',last||netIsLead())}}
}
async function netSetMe(patch){if(!NET.code)return;const {D}=NET.fb;await D.update(netRef('members/'+NET.uid),patch)}
function netPushCfg(cfg){if(netIsHost()&&!linkRound())NET.fb.D.set(netRef('cfg'),netCleanCfg(cfg))}
async function netKick(uid){
  if(!netIsHost()||uid===NET.uid)return;const {D}=NET.fb;
  await D.set(netRef('kicked/'+uid),true);if(!linkRound())await D.remove(netRef('members/'+uid));
}
async function netStart(){
  if(!netIsHost())return;
  const cfg=mpFix(mpCfg),holes=mpHoleList(cfg),bosses=mpBosses(cfg,holes),blocked=mpBlocked(cfg),used=new Set(),names=new Set();
  const mem=netMembers().filter(m=>!netKicked(m.uid));
  if(mem.length<2){NET.err='Share the link: you need at least one friend to play online.';renderMp();return}
  const ps=mem.map((m,i)=>{let skin=m.skin;if(skin==null||!SKINS[skin]||blocked.has(skin)||used.has(skin))skin=[...MP.MAIN_SKINS,...SKINS.map((_,k)=>k)].find(s=>!blocked.has(s)&&!used.has(s));used.add(skin);
    let name=(m.name||'').trim()||`Player ${i+1}`;while(names.has(name))name+=' 2';names.add(name);return {name,uid:m.uid,cpu:false,skin,card:[]}});
  if(bosses){const b=FROGS.find(f=>f.id===bosses[0]);ps.push({name:b.name,cpu:true,skin:b.skin,level:cfg.level,card:[]})}
  const r={id:netId(),hole:0,world:cfg.where==='world'?cfg.world:'random',holes,bosses,players:ps,
    mp:{type:'link',code:NET.code,mode:cfg.mode,full:cfg.mode==='coop'&&cfg.where==='world'&&holes.length>=4,cfg:JSON.parse(netCleanCfg(cfg))}};
  save(MP_KEY,mpCfg);await NET.fb.D.set(netRef('status'),'playing');
  netApply(netPublish('start',r,{layout:netPickLayout(levels[holes[0]])}));
}
function netBackToLobby(){
  if(!netIsHost()||!NET.code)return;
  NET.fb.D.set(netRef('status'),'lobby');netApply(netPublish('lobby',null,{}));
}
// ----- Shared state: one write per shot -----
function netPublish(kind,r,extra){
  const seq=NET.seq+1,nonce=netId(),st={seq,kind,by:NET.uid,nonce,at:netNow(),round:r?JSON.stringify(r):null,...extra};
  for(const k in st)if(st[k]===undefined)st[k]=null;
  NET.mine.add(nonce);NET.seq=seq;NET.st=st;
  NET.fb.D.runTransaction(netRef('state'),cur=>{if(cur&&cur.seq!==seq-1)return;return st},{applyLocally:false}).then(res=>{
    if(!res.committed){const now=res.snapshot.val();if(now&&now.nonce!==nonce){NET.seq=now.seq;NET.st=now;netApply(now,true)}}
  }).catch(e=>{console.warn('publish failed',e);toast('Connection trouble: your shot may not have reached everyone')});
  return st;
}
function netOnState(st){
  if(!st)return;
  if(NET.mine.has(st.nonce)){NET.mine.delete(st.nonce);return}
  if(NET.st&&st.seq<=NET.seq&&st.nonce===NET.st.nonce)return;
  const fresh=!NET.st;NET.seq=st.seq;NET.st=st;netApply(st,fresh);
}
function netShowLobby(){mpCfg=mpLoad();mpCfg.net='link';mpPicking=-1;renderMp();openScreen('mp-screen')}
// Bring this device to the published state: a new round or hole loads the course; a turn moves the frogs.
function netApply(st,fresh){
  NET.applying=true;
  try{
    if(st.kind==='lobby'){if(!linkRound()||round.mp.code===NET.code){if(mode==='round'){mode='title';showTitle()}netShowLobby()}return}
    const r=st.round?JSON.parse(st.round):null;if(!r)return;
    const hole=st.kind==='hole'?st.hole:r.hole;
    const same=!fresh&&mode==='round'&&round&&round.id===r.id&&holeNo()===hole&&st.kind!=='start'&&st.kind!=='next';
    if(!same){
      if(st.kind==='hole'&&$('result-screen').classList.contains('hidden')===false&&round&&round.id===r.id&&round.hole===r.hole)return;
      mode='round';round=r;applyRoundHoles(round);if(anyWorld(round.world))selectedWorld=round.world;
      round.players.forEach(p=>p.card=p.card||[]);players=round.players.map(p=>({...p}));
      resuming=st.kind==='turn'&&!!(round.live&&round.live.hole===hole);
      mpNet.layout=st.layout||(round.live&&round.live.layout)||null;
      try{playHole(holeLevel(hole))}finally{mpNet.layout=null}
      NET.frames=[];
      if(st.kind==='turn'&&strokes>0)announceTurn(active());
    }else if(st.kind==='turn')netApplyLive(r);
    if(st.kind==='hole'){
      round=r;const ps=JSON.parse(st.ps||'[]');players.forEach((p,i)=>{p.card=round.players[i].card;if(ps[i])Object.assign(p,ps[i])});
      if(ps[turnIdx]){frog={...ps[turnIdx].frog};strokes=ps[turnIdx].strokes;points=ps[turnIdx].points}
      moving=false;shot=null;won=false;netResetRemote();holeFinished();
    }
    save(ROUND_KEY,round);
  }finally{NET.applying=false}
}
function netApplyLive(r){
  const lv=r.live;if(!lv||!lv.ps||lv.ps.length!==players.length)return;
  round=r;players.forEach((p,i)=>{p.card=round.players[i].card;Object.assign(p,lv.ps[i])});firstFinish=lv.first??null;
  netApplyEx(lv.ex);
  const changed=lv.turn!==turnIdx;netResetRemote();loadPlayer(lv.turn);
  if(changed&&players.length>1)handOff(players[lv.turn]);
}
function netApplyEx(ex){
  const e=levels[levelIndex]._extras;if(!e||!ex)return;
  for(const i of ex.bugs||[])if(e.bugs[i]&&!e.bugs[i].eaten)e.bugs[i].eaten=true;
  for(const i of ex.orbs||[])if(e.orbs[i]&&!e.orbs[i].taken){e.orbs[i].taken=true;e.orbs[i].popAt=clock}
  for(const i of ex.coconuts||[])if(e.coconuts[i]&&!e.coconuts[i].cracked){e.coconuts[i].cracked=true;e.coconuts[i].crackAt=clock}
}
// ----- The live shot: the shooter streams its frog; everyone else draws it a beat behind -----
function netOnFrame(f){
  if(!f||!netOn()||f.s!==NET.seq||netDrives(turnIdx)||f.i!==turnIdx)return;
  const at=performance.now();NET.lastFrameAt=at;NET.frames.push({f,at});if(NET.frames.length>40)NET.frames.shift();
  if(f.mv)NET.launched=true;
  if(f.mv&&!NET.lastMv)SFX.launch();if(f.w&&!NET.lastW)SFX.cup();NET.lastMv=f.mv;NET.lastW=f.w;
  if(f.ex)netApplyEx(JSON.parse(f.ex));
  for(const t of f.tg||[])pointTags.push({x:t.x,y:t.y,life:1.6,label:t.l});
}
function netResetRemote(){NET.frames=[];NET.lastMv=0;NET.lastW=0}
mpNet.step=dt=>{
  clock+=dt;if(turnIntro>0)turnIntro-=dt;
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);
  for(const tag of pointTags){tag.life-=dt;tag.y-=dt*25}pointTags=pointTags.filter(tag=>tag.life>0);
  const fs=NET.frames;
  if(fs.length){
    const t=performance.now()-INTERP_MS;let a=fs[0],b=fs[0];
    for(let k=0;k<fs.length;k++){if(fs[k].at<=t)a=fs[k];if(fs[k].at>=t){b=fs[k];break}b=fs[k]}
    const u=b.at>a.at?Math.max(0,Math.min(1,(t-a.at)/(b.at-a.at))):1,A=a.f,B=b.f,lerp=(x,y)=>x+(y-x)*u;
    frog={x:lerp(A.x,B.x),y:lerp(A.y,B.y)};heading=B.hd;faceAngle=B.hd;
    const h=lerp(A.h||0,B.h||0);moving=!!B.mv;shot=B.mv?{height:h,landed:!B.air,phase:0,time:0,vel:{x:0,y:0}}:null;
    if(strokes!==B.st){strokes=B.st;strokesEl.textContent=strokes}if(points!==B.pt){points=B.pt;$('points').textContent=points}
  }
  {const want=plats().length?elevAt(frog)*LIFT:0;liftShown+=(want-liftShown)*(1-Math.exp(-dt*(want>liftShown?14:9)))}
  cameraStep(dt);updateHud();
};
function netSendFrame(dt){
  const busy=!!(moving||pendingLaunch||won||eventFlight||swim);
  NET.sendT-=dt*1000;if(!busy&&!NET.wasBusy)return;if(NET.sendT>0&&busy===NET.wasBusy)return;
  NET.sendT=FRAME_MS;NET.wasBusy=busy;
  const f={s:NET.seq,i:turnIdx,n:NET.frameNo++,x:Math.round(frog.x*10)/10,y:Math.round(frog.y*10)/10,h:Math.round((eventFlight?.height||shot?.height||0)*10)/10,hd:Math.round(heading*1000)/1000,
    mv:busy?1:0,air:shot&&!shot.landed?1:0,w:won?1:0,st:strokes,pt:points};
  const ex=JSON.stringify(extrasState()||{});if(ex!==NET.lastEx){NET.lastEx=ex;f.ex=ex}
  const tg=pointTags.filter(t=>!t._sent);if(tg.length){f.tg=tg.map(t=>({x:Math.round(t.x),y:Math.round(t.y),l:String(t.label)}));for(const t of tg)t._sent=1}
  NET.fb.D.set(netRef('frame'),f).catch(()=>{});
}
// ----- Every frame: stream the shot, run the 30-second shot clock, cover for players who dropped -----
mpNet.tick=dt=>{
  const el=$('shot-clock');
  if(!netOn()||!players.length||round.hole>=roundHoles.length&&$('result-screen').classList.contains('hidden')===false){el.classList.add('hidden');return}
  const p=active(),drive=netDrives(turnIdx),key=NET.seq+':'+turnIdx+':'+holeNo();
  if(drive)netSendFrame(dt);
  if(key!==NET.clockKey){NET.clockKey=key;NET.clock=SHOT_CLOCK;NET.launched=false;NET.lastEx=JSON.stringify(extrasState()||{});NET.lastFrameAt=performance.now()}
  if(drive&&(moving||pendingLaunch))NET.launched=true;
  const screens=!!document.querySelector('.screen:not(.hidden):not(#pu-screen)');
  const ready=!!p&&!p.cpu&&!p.done&&!NET.launched&&!moving&&!pendingLaunch&&!won&&turnWait<=0&&turnIntro<=0&&!screens;
  if(ready)NET.clock-=dt;
  const show=ready||(!!p&&!p.cpu&&!NET.launched&&!screens&&turnIntro>0);
  el.classList.toggle('hidden',!show);
  if(show){const s=Math.max(0,Math.ceil(NET.clock));el.querySelector('.t').textContent=drive?`${s}s`:`${p.name} · ${s}s`;el.querySelector('.dot').style.background=SKINS[p.skin].dot;el.classList.toggle('low',s<=10)}
  if(!ready||screens)return;
  if(drive&&NET.clock<=0)netTimeout();
  // The lead device steps in for a player whose device froze or dropped mid-turn.
  else if(!drive&&netIsLead()){
    const quiet=performance.now()-NET.lastFrameAt;
    if(mpNet.away(turnIdx)){NET.awayAt[key]=NET.awayAt[key]||performance.now();if(performance.now()-NET.awayAt[key]>4000&&quiet>3000&&netSomeoneElse())netSkip()}
    else if(NET.clock<=-10&&quiet>8000)netTimeout();
  }
};
const netSomeoneElse=()=>players.some((q,k)=>k!==turnIdx&&!q.done&&!mpNet.gone(k)&&(q.cpu||!mpNet.away(k)));
// Time's up: the shot counts as a stroke and the frog stays where it is.
function netTimeout(){
  const p=active();NET.launched=true;loadPlayer(turnIdx);strokes++;strokesEl.textContent=strokes;
  toast(p.uid===NET.uid?"Time's up: that counts as a shot":`${p.name} ran out of time`);
  if(!p.done&&cupValue(strokes+1)<=0){p.done=true;p.picked=true;p.cup=0}
  nextTurn();
}
function netSkip(){NET.launched=true;const p=active();loadPlayer(turnIdx);toast(`${p.name} dropped out · skipping`);nextTurn()}
// A short line about who is away, with a Remove button for the host.
function netNote(){
  const el=$('net-note');if(!el)return;
  if(!netOn()){el.classList.add('hidden');return}
  let html='';
  if(!NET.connected)html='Reconnecting…';
  else{const away=round.players.filter(p=>!p.cpu&&p.uid&&!NET.online[p.uid]&&!netKicked(p.uid));
    if(away.length)html=`${away.map(p=>esc(p.name)).join(' & ')} dropped out. ${away.length>1?'They are':'They’re'} skipped until they rejoin by the link.`+(netIsHost()?away.map(p=>` <button class="net-kick" data-kick="${p.uid}">Remove ${esc(p.name)}</button>`).join(''):'')}
  el.innerHTML=html;el.classList.toggle('hidden',!html);el.style.pointerEvents=html.includes('data-kick')?'auto':'none';
  for(const b of el.querySelectorAll('[data-kick]'))b.onclick=()=>{netKick(b.dataset.kick);toast('Removed from the game')};
}
// ----- Lobby (drawn inside the multiplayer screen) -----
function netShareLink(){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('join',NET.code);return u.toString()}
function netSummary(c){
  if(!c)return '';const holes=mpHoleList(c),w=anyWorld(c.world);
  const where=c.where==='random'?`${holes.length} random hole${holes.length>1?'s':''}`:c.count===1?`${levels[holes[0]]?.name||''} · ${w?w.name:''}`:`${w?w.name:''} · 4 holes`;
  const vs=c.mode==='coop'?'Co-op vs the boss':c.cpu?'Just play · vs the computer':'Just play';
  return `${vs}<br>${where}`;
}
function netPlayersHTML(cfg){
  const mem=netMembers(),blocked=cfg?mpBlocked(cfg):new Set(),mine=mem.find(m=>m.uid===NET.uid),choices=mpFrogChoices();
  let h=`<p class="seg-label">Players <span class="mp-count">${mem.length} of ${MP.MAX_HUMANS}</span></p><div class="mp-players">`;
  for(const m of mem){const me=m.uid===NET.uid,host=m.uid===NET.room.host;
    h+=`<div class="mp-row${me&&NET.picking?' open':''}">${me?`<button class="mp-frog" data-netpick aria-label="Choose your frog">${frogFace(m.skin)}</button>`:`<div class="mp-frog">${frogFace(m.skin)}</div>`}
      ${me?`<input class="mp-name" data-netname maxlength="14" value="${esc(m.name||'')}" placeholder="Your name" aria-label="Your name">`:`<span class="mp-who">${esc(m.name||'Player')}</span>`}
      <i class="mp-on${NET.online[m.uid]?' yes':''}" title="${NET.online[m.uid]?'Online':'Away'}"></i>
      ${host?'<span class="mp-tag">Host</span>':netIsHost()?`<button class="mp-del" data-netkick="${m.uid}" aria-label="Remove ${esc(m.name||'player')}">×</button>`:me?'<span class="mp-tag">You</span>':'<span class="mp-tag"></span>'}</div>`;
    if(me&&NET.picking)h+=`<div class="mp-frogs">${choices.map(c=>{const by=mem.find(o=>o.uid!==NET.uid&&o.skin===c.skin),bar=blocked.has(c.skin);
      return `<button data-netfrog="${c.skin}" ${bar||by?'disabled':''} aria-pressed="${c.skin===m.skin}">${frogFace(c.skin)}<span>${c.name}</span><small>${bar?'Boss is using it':by?esc(by.name||''):''}</small></button>`}).join('')}</div>`}
  return h+'</div>';
}
// Online part of the multiplayer screen for the host (or before a game exists); the guest view is netGuestHTML.
function netLobbyHTML(cfg){
  if(!netReady())return '<p class="note">Play by link isn’t switched on yet.</p>';
  if(!NET.code){
    const me=cfg.players[0];
    return `<p class="seg-label">You</p><div class="mp-players"><div class="mp-row${mpPicking===0?' open':''}"><button class="mp-frog" data-mppick="0" aria-label="Choose your frog">${frogFace(me.skin)}</button>
      <input class="mp-name" data-mpname="0" maxlength="14" value="${esc(me.name)}" placeholder="Your name" aria-label="Your name"><span class="mp-tag">Host</span></div>
      ${mpPicking===0?`<div class="mp-frogs">${mpFrogChoices().map(c=>{const bar=mpBlocked(cfg).has(c.skin);return `<button data-mpfrog="${c.skin}" ${bar?'disabled':''} aria-pressed="${c.skin===me.skin}">${frogFace(c.skin)}<span>${c.name}</span><small>${bar?'Boss is using it':''}</small></button>`}).join('')}</div>`:''}</div>
      <p class="mp-err">${esc(NET.err)}</p>
      <button class="btn primary tall" id="net-create" ${NET.busy?'disabled':''}>${NET.busy?'Making your game…':'Make a game link'}<span class="sub-label">Friends join from their own phones · up to 4</span></button>
      <p class="seg-label">Got a code from a friend?</p><div class="mp-join"><input id="net-code" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters" aria-label="Game code"><button class="btn primary" id="net-join" ${NET.busy?'disabled':''}>Join</button></div>`;
  }
  const n=netMembers().length;
  return `${netPlayersHTML(cfg)}<p class="mp-err">${esc(NET.err)}</p>
    <p class="note">Shots go one at a time and everyone watches each one. 30 seconds to take your shot.</p>
    <button class="btn primary tall" id="net-start" ${n<2?'disabled':''}>${n<2?'Waiting for friends to join…':'Start'}<span class="sub-label">${n} player${n>1?'s':''}${mpHasCpu(cfg)?' + computer':''}</span></button>
    <button class="btn ghost" id="net-leave">Leave this game</button>`;
}
function netCodeHTML(){
  return `<div class="mp-code"><b>${NET.code}</b><span>Friends open the link, or tap Multiplayer › Play by link and type this code.</span></div>
    <div class="mp-share"><button class="btn ghost" id="net-copy">Copy link</button><button class="btn ghost" id="net-share">Share…</button></div>`;
}
function netGuestHTML(){
  const host=netMembers().find(m=>m.uid===NET.room.host),c=NET.room.cfg;
  return `${netCodeHTML()}<div class="mp-summary">${netSummary(c)}</div>${netPlayersHTML(c)}
    <p class="note">${NET.room.status==='playing'?'The round is underway.':`Waiting for ${esc(host?host.name:'the host')} to start…`}</p>
    <button class="btn ghost" id="net-leave">Leave this game</button>`;
}
function netBindLobby(box,cfg){
  const go=async(f)=>{NET.busy=true;NET.err='';renderMp();try{await f()}catch(e){NET.err=e.message||String(e)}finally{NET.busy=false;renderMp()}};
  if($('net-create'))$('net-create').onclick=()=>{SFX.ui();save(MP_KEY,cfg);go(()=>netCreate(cfg))};
  if($('net-join')){const inp=$('net-code');inp.oninput=()=>{inp.value=inp.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4)};inp.onkeydown=e=>{if(e.key==='Enter')$('net-join').click()};
    $('net-join').onclick=()=>{SFX.ui();const code=inp.value;if(cfg.players[0]&&cfg.players[0].name)save(NAME_KEY,cfg.players[0].name);go(()=>netJoin(code))}}
  if($('net-start'))$('net-start').onclick=()=>{SFX.ui();netStart()};
  if($('net-leave'))$('net-leave').onclick=()=>{SFX.ui();if(netIsHost()&&NET.fb)NET.fb.D.remove(netRef('members/'+NET.uid)).catch(()=>{});else if(NET.fb)NET.fb.D.remove(netRef('members/'+NET.uid)).catch(()=>{});netLeave();renderMp()};
  if($('net-copy'))$('net-copy').onclick=()=>{navigator.clipboard?.writeText(netShareLink()).then(()=>toast('Link copied'),()=>toast(netShareLink()))};
  if($('net-share'))$('net-share').onclick=()=>{const url=netShareLink();if(navigator.share)navigator.share({title:'Glow Frog Golf',text:`Play Glow Frog Golf with me! Code ${NET.code}`,url}).catch(()=>{});else navigator.clipboard?.writeText(url).then(()=>toast('Link copied'))};
  for(const b of box.querySelectorAll('[data-netpick]'))b.onclick=()=>{SFX.ui();NET.picking=!NET.picking;renderMp()};
  for(const b of box.querySelectorAll('[data-netfrog]'))b.onclick=()=>{SFX.ui();NET.picking=false;netSetMe({skin:+b.dataset.netfrog})};
  for(const b of box.querySelectorAll('[data-netkick]'))b.onclick=()=>{SFX.ui();netKick(b.dataset.netkick)};
  for(const inp of box.querySelectorAll('[data-netname]')){let t=null;inp.oninput=()=>{const v=inp.value.slice(0,14);save(NAME_KEY,v);clearTimeout(t);t=setTimeout(()=>netSetMe({name:v.trim()||'Player'}),350)};inp.onblur=()=>setTimeout(renderMp,400)}
}
// Opening the game from a shared link (?join=ABCD) goes straight to that game's lobby.
(function netFromLink(){
  const code=new URLSearchParams(location.search).get('join');if(!code||!netReady())return;
  setTimeout(()=>{mpCfg=mpLoad();mpCfg.net='link';mpFix(mpCfg);NET.busy=true;renderMp();openScreen('mp-screen');
    netJoin(code).catch(e=>{NET.err=e.message||String(e)}).finally(()=>{NET.busy=false;if(!linkRound())renderMp()})},600);
})();
