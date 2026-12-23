// ===== Multiplayer: pass-and-play (one device handed round). Rules live in mp-rules.js so play by link and
// party mode can share them; this file is the setup screen, the pass screen and starting a round. =====
const MP_KEY='glow-frog-mp';
const mpWorlds=cfg=>WORLDS.filter((w,i)=>cfg.mode!=='coop'||worldOpen(i));
const mpPool=cfg=>mpWorlds(cfg).flatMap(w=>worldHoles(w.id)).map(L=>levels.indexOf(L));
const mpHasCpu=cfg=>cfg.mode==='coop'||!!cfg.cpu;
function mpHoleList(cfg){
  if(cfg.where==='random')return cfg.holes.slice();
  const own=worldHoles(cfg.world).map(L=>levels.indexOf(L));
  return cfg.count===1?[own.includes(cfg.hole)?cfg.hole:own[0]]:own;
}
// The computer's frog on each hole, as frog ids (null when nobody plays the computer).
function mpBosses(cfg,holes){
  if(!mpHasCpu(cfg))return null;
  if(cfg.mode==='coop')return holes.map(i=>bossOf(levels[i].world||'tiki').id);
  return holes.map(()=>cfg.where==='random'?cfg.randomBoss:bossOf(cfg.world).id);
}
function mpBlocked(cfg){
  const holes=mpHoleList(cfg),bosses=(mpBosses(cfg,holes)||[]).map(id=>FROGS.find(f=>f.id===id));
  return MP.blockedSkins(bosses,holes.map(i=>bossOf(levels[i].world||'tiki')),cfg.where==='random');
}
// Frogs on offer: the main frog in its four colours, then every boss frog the owner has won.
function mpFrogChoices(){
  return [...MP.MAIN_SKINS.map((skin,k)=>({skin,name:`Glow · ${MP.MAIN_NAMES[k]}`})),...FROGS.filter(f=>f.world&&ownedFrogs().includes(f.id)).map(f=>({skin:f.skin,name:f.name}))];
}
// Keep the settings valid after any change: an allowed world and hole, random holes drawn, unique frogs nobody is barred from.
function mpFix(cfg){
  const ws=mpWorlds(cfg);if(!ws.some(w=>w.id===cfg.world))cfg.world=ws[0].id;
  const own=worldHoles(cfg.world).map(L=>levels.indexOf(L));if(!own.includes(cfg.hole))cfg.hole=own[0];
  const pool=mpPool(cfg),n=Math.min(cfg.count,pool.length);
  if(!Array.isArray(cfg.holes)||cfg.holes.length!==n||!cfg.holes.every(i=>pool.includes(i)))cfg.holes=MP.pick(pool,n);
  const bosses=FROGS.filter(f=>f.world&&WORLDS.some(w=>w.id===f.world));if(!bosses.some(b=>b.id===cfg.randomBoss))cfg.randomBoss=MP.pick(bosses,1)[0].id;
  const blocked=mpBlocked(cfg),choices=mpFrogChoices().map(c=>c.skin),used=new Set();
  cfg.players=cfg.players.slice(0,MP.MAX_HUMANS);
  for(const p of cfg.players){if(!choices.includes(p.skin)||blocked.has(p.skin)||used.has(p.skin))p.skin=choices.find(s=>!blocked.has(s)&&!used.has(s));used.add(p.skin)}
  return cfg;
}
function mpLoad(){
  const c=load(MP_KEY,null)||{};
  return {net:c.net==='link'?'link':'device',mode:c.mode==='play'?'play':'coop',count:c.count===1?1:4,where:c.where==='random'?'random':'world',world:c.world||selectedWorld,hole:c.hole,holes:null,randomBoss:null,
    cpu:c.cpu!==false,level:c.level||'normal',players:(Array.isArray(c.players)&&c.players.length?c.players:[{name:'Player 1'},{name:'Player 2'}]).map(p=>({name:String(p.name||'').slice(0,14),skin:p.skin}))};
}
let mpCfg=null,mpPicking=-1;
function showMultiplayer(worldId){
  mpCfg=mpLoad();if(worldId&&anyWorld(worldId)&&worldId!=='space')mpCfg.world=worldId;mpPicking=-1;mpFix(mpCfg);renderMp();openScreen('mp-screen');
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mpOnline=()=>typeof NET!=='undefined'&&netReady()&&mpCfg&&mpCfg.net==='link';
function renderMp(){
  const box=$('mp-body'),sign=box.closest('.sign'),y=sign.scrollTop;
  $('mp-eyebrow').textContent=mpOnline()?'PLAY BY LINK':'PASS AND PLAY';
  // A friend's game: they see the host's settings, the players and their own name and frog.
  if(mpOnline()&&NET.code&&!netIsHost()){box.innerHTML=mpNetSeg()+netGuestHTML();sign.scrollTop=y;mpBindNetSeg(box);netBindLobby(box,mpCfg);return}
  const cfg=mpFix(mpCfg),holes=mpHoleList(cfg),bosses=mpBosses(cfg,holes),blocked=mpBlocked(cfg),choices=mpFrogChoices();
  const seg=(key,opts)=>`<div class="seg${opts.length===3?' three':''}" role="group">${opts.map(([v,label])=>`<button data-mp="${key}" data-v="${v}" aria-pressed="${String(cfg[key])===String(v)}">${label}</button>`).join('')}</div>`;
  const full=cfg.mode==='coop'&&cfg.where==='world'&&cfg.count===4;
  let h=`${mpNetSeg()}${mpOnline()&&NET.code?netCodeHTML():''}<p class="seg-label">Mode</p>${seg('mode',[['coop','Co-op · win frogs'],['play','Just play']])}
    <p class="note">${cfg.mode==='coop'?(full?`Everyone vs the boss. If anyone beats ${bossOf(cfg.world).name}'s total, ${esc(cfg.players[0].name||'Player 1')} wins their frog.`:'Bragging rights only: frogs are won in a full 4-hole round of one world.'):'Play a round together, with or without the computer.'}</p>
    <p class="seg-label">Holes</p>${seg('count',[[1,'1 hole'],[4,'4 holes']])}${seg('where',[['world','One world'],['random','Random holes']])}`;
  if(cfg.where==='world'){
    h+=`<div class="mp-worlds">${mpWorlds(cfg).map(w=>`<button data-mpworld="${w.id}" aria-pressed="${w.id===cfg.world}" style="--a:${w.accent}">${w.name}</button>`).join('')}</div>`;
    if(cfg.count===1)h+=`<div class="mp-worlds">${worldHoles(cfg.world).map(L=>{const i=levels.indexOf(L);return `<button data-mphole="${i}" aria-pressed="${i===cfg.hole}">${L.name}</button>`}).join('')}</div>`;
  }else{
    h+=`<div class="mp-random">${holes.map((i,k)=>{const L=levels[i],w=anyWorld(L.world||'tiki');return `<div><span class="n">${k+1}</span>${L.name}<small style="color:${w.accent}">${w.name}</small></div>`}).join('')}<button class="mp-reroll" id="mp-reroll">Shuffle holes</button></div>`;
  }
  h+=`<p class="seg-label">Computer</p>`;
  if(cfg.mode==='play')h+=seg('cpu',[[false,'No computer'],[true,'vs Computer']]);
  if(bosses){const uniq=[...new Set(bosses)].map(id=>FROGS.find(f=>f.id===id));
    h+=`<div class="mp-cpu">${uniq.length===1?`${frogFace(uniq[0].skin)}<div><b>vs ${uniq[0].name}</b><span>${cfg.where==='random'&&cfg.mode==='play'?'Drawn at random for the whole round':'The boss of '+anyWorld(uniq[0].world).name}</span></div>`:`<div><b>vs each hole's world boss</b><span>${uniq.map(f=>f.name).join(', ')}</span></div>`}</div>`;
    h+=seg('level',[['easy','Easy'],['normal','Normal'],['hard','Hard']]);
  }
  if(mpOnline())h+=netLobbyHTML(cfg);
  else{h+=`<p class="seg-label">Players <span class="mp-count">${cfg.players.length} of ${MP.MAX_HUMANS}</span></p><div class="mp-players">`;
  cfg.players.forEach((p,i)=>{
    h+=`<div class="mp-row${mpPicking===i?' open':''}"><button class="mp-frog" data-mppick="${i}" aria-label="Choose frog for player ${i+1}">${frogFace(p.skin)}</button>
      <input class="mp-name" data-mpname="${i}" maxlength="14" value="${esc(p.name)}" placeholder="Player ${i+1}" aria-label="Player ${i+1} name">
      ${i===0?'<span class="mp-tag">Owner</span>':`<button class="mp-del" data-mpdel="${i}" aria-label="Remove player ${i+1}">×</button>`}</div>`;
    if(mpPicking===i)h+=`<div class="mp-frogs">${choices.map(c=>{const takenBy=cfg.players.findIndex((q,k)=>k!==i&&q.skin===c.skin),bar=blocked.has(c.skin);
      return `<button data-mpfrog="${c.skin}" ${bar||takenBy>=0?'disabled':''} aria-pressed="${c.skin===p.skin}">${frogFace(c.skin)}<span>${c.name}</span><small>${bar?'Boss is using it':takenBy>=0?esc(cfg.players[takenBy].name||'Player '+(takenBy+1)):''}</small></button>`}).join('')}</div>`;
  });
  h+=`</div>${cfg.players.length<MP.MAX_HUMANS?'<button class="btn ghost" id="mp-add">Add player</button>':''}
    <p class="note">One device, passed around. Everyone takes one shot, then hands it on. Items one frog grabs are gone for the rest.</p>
    <button class="btn primary tall" id="mp-start">Start${holes.length>1?` ${holes.length} holes`:' hole'}<span class="sub-label">${cfg.players.length} player${cfg.players.length>1?'s':''}${bosses?' + computer':''}</span></button>`}
  box.innerHTML=h;sign.scrollTop=y;mpBindNetSeg(box);
  // Online, the host's settings go to everyone in the game.
  const changed=()=>{save(MP_KEY,cfg);if(mpOnline()&&NET.code)netPushCfg(mpFix(cfg))};
  const set=(k,v)=>{cfg[k]=v;changed();renderMp()};
  for(const b of box.querySelectorAll('[data-mp]'))b.onclick=()=>{const k=b.dataset.mp,v=b.dataset.v;SFX.ui();set(k,k==='count'?+v:k==='cpu'?v==='true':v)};
  for(const b of box.querySelectorAll('[data-mpworld]'))b.onclick=()=>{SFX.ui();set('world',b.dataset.mpworld)};
  for(const b of box.querySelectorAll('[data-mphole]'))b.onclick=()=>{SFX.ui();set('hole',+b.dataset.mphole)};
  for(const b of box.querySelectorAll('[data-mppick]'))b.onclick=()=>{SFX.ui();mpPicking=mpPicking===+b.dataset.mppick?-1:+b.dataset.mppick;renderMp()};
  for(const b of box.querySelectorAll('[data-mpfrog]'))b.onclick=()=>{SFX.ui();cfg.players[mpPicking].skin=+b.dataset.mpfrog;mpPicking=-1;save(MP_KEY,cfg);renderMp()};
  if(mpOnline()){netBindLobby(box,cfg);for(const inp of box.querySelectorAll('[data-mpname]'))inp.addEventListener('input',()=>save(NAME_KEY,inp.value.slice(0,14)))}
  for(const b of box.querySelectorAll('[data-mpdel]'))b.onclick=()=>{cfg.players.splice(+b.dataset.mpdel,1);mpPicking=-1;save(MP_KEY,cfg);renderMp()};
  for(const inp of box.querySelectorAll('[data-mpname]'))inp.oninput=()=>{cfg.players[+inp.dataset.mpname].name=inp.value.slice(0,14);save(MP_KEY,cfg)};
  if($('mp-add'))$('mp-add').onclick=()=>{cfg.players.push({name:`Player ${cfg.players.length+1}`});mpPicking=-1;save(MP_KEY,cfg);renderMp()};
  if($('mp-reroll'))$('mp-reroll').onclick=()=>{cfg.holes=null;cfg.randomBoss=null;SFX.ui();mpFix(cfg);changed();renderMp()};
  if($('mp-start'))$('mp-start').onclick=()=>{save(MP_KEY,cfg);startMpRound(cfg)};
}
// Same device or play by link (shown once play by link is set up).
function mpNetSeg(){
  if(typeof NET==='undefined'||!netReady())return '';
  const v=mpCfg.net;return `<div class="seg" role="group" aria-label="How to play"><button data-mpnet="device" aria-pressed="${v!=='link'}">Same device</button><button data-mpnet="link" aria-pressed="${v==='link'}">Play by link</button></div>`;
}
function mpBindNetSeg(box){for(const b of box.querySelectorAll('[data-mpnet]'))b.onclick=()=>{SFX.ui();if(b.dataset.mpnet==='device'&&NET.code&&!linkRound()){if(NET.fb)NET.fb.D.remove(netRef('members/'+NET.uid)).catch(()=>{});netLeave()}mpCfg.net=b.dataset.mpnet;save(MP_KEY,mpCfg);mpPicking=-1;renderMp()}}
// Start a round from multiplayer settings. Everything the round needs is stored on it, so it saves and resumes whole.
function startMpRound(c){
  const cfg=JSON.parse(JSON.stringify(c)),holes=mpHoleList(cfg),bosses=mpBosses(cfg,holes),used=new Set();
  const ps=cfg.players.map((p,i)=>{let name=(p.name||'').trim()||`Player ${i+1}`;while(used.has(name))name+=' 2';used.add(name);return {name,cpu:false,skin:p.skin,card:[]}});
  if(bosses){const b=FROGS.find(f=>f.id===bosses[0]);ps.push({name:b.name,cpu:true,skin:b.skin,level:cfg.level,card:[]})}
  mode='round';
  round={hole:0,world:cfg.where==='world'?cfg.world:'random',holes,bosses,players:ps,
    mp:{type:'pass',mode:cfg.mode,full:cfg.mode==='coop'&&cfg.where==='world'&&holes.length>=4,cfg}};
  if(cfg.where==='world')selectedWorld=cfg.world;
  applyRoundHoles(round);players=round.players.map(p=>({...p}));save(ROUND_KEY,round);playHole(holeLevel(0));
}
// The pass screen: hand the device to the next player. Nobody can shoot until they tap.
function showPass(p){
  $('pass-face').innerHTML=`<div>${frogFace(p.skin,true)}</div>`;face3d($('pass-face').firstChild,p.skin,{w:150,h:130,sway:true,turn:0,tall:3.2});$('pass-name').textContent=p.name;$('pass-name').style.color=SKINS[p.skin].dot;
  const tot=roundTotal(p)+(p.points||0);$('pass-sub').textContent=`Hole ${holeNo()+1} of ${roundHoles.length} · shot ${(p.strokes||0)+1} · ${tot} points`;
  $('pass-go').textContent=`I'm ${p.name}, let's go`;
  $('pass-go').onclick=()=>{closeScreens();SFX.ui();announceTurn(p)};
  openScreen('pass-screen');
}
$('world-mp').onclick=()=>showMultiplayer(selectedWorld);
