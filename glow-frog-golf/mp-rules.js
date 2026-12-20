// Multiplayer rules shared by every way of playing together: pass-and-play now, play by link and party mode later.
// No DOM and no game globals here, so the online modes can run the same rules on any device (or in a sync layer).
// A player is {name, cpu, skin, card:[{s:shots, p:points, cup}]}, listed in join order with the owner (host) first.
const MP={
  MAX_HUMANS:4,
  // The main frog comes in four colours: SKINS 0-3 in game.js.
  MAIN_SKINS:[0,1,2,3],
  MAIN_NAMES:['Lime','Pink','Orange','Blue'],
  holeScore:r=>r?r.p+(r.cup||0):0,
  total(p){return (p.card||[]).reduce((a,r)=>a+MP.holeScore(r),0)},
  shots(p){return (p.card||[]).reduce((a,r)=>a+(r?r.s:0),0)},
  // Shot order for hole h (0-based), as player indices. The order holds for every shot of the hole.
  // Hole 1: owner, then join order, computer last. Later holes: lowest points on the previous hole first
  // (the computer included). A points tie goes to the worse result on the standings rule (more shots
  // shoots first); still level keeps the previous hole's order.
  order(players,h){
    const idx=players.map((_,i)=>i),first=[...idx.filter(i=>!players[i].cpu),...idx.filter(i=>players[i].cpu)];
    if(!(h>0))return first;
    const before=MP.order(players,h-1),prev=i=>(players[i].card||[])[h-1];
    if(!idx.every(i=>prev(i)))return before;
    return before.slice().sort((a,b)=>MP.holeScore(prev(a))-MP.holeScore(prev(b))||prev(b).s-prev(a).s);
  },
  // Next player to shoot after `cur`, going round the order and skipping anyone who is finished; -1 when all are.
  next(order,cur,isDone){
    const at=order.indexOf(cur);
    for(let k=1;k<=order.length;k++){const i=order[(at+k+order.length)%order.length];if(!isDone(i))return i}
    return -1;
  },
  // Co-op: the humans whose round total beats the computer. A points tie is broken by fewer shots, and a
  // tie that is still level counts as a win (the same rule as a solo round).
  coopBeaters(players){
    const c=players.find(p=>p.cpu);if(!c)return [];const ct=MP.total(c),cs=MP.shots(c);
    return players.filter(p=>!p.cpu&&(MP.total(p)>ct||(MP.total(p)===ct&&MP.shots(p)<=cs)));
  },
  // Skins nobody can pick this round: every computer boss playing, and on random holes the boss of each
  // hole's world too. bosses: frogs ({skin}) the computer plays; holeBosses: frogs of the holes' worlds.
  blockedSkins(bosses,holeBosses,random){
    const s=new Set();for(const b of bosses||[])if(b)s.add(b.skin);if(random)for(const b of holeBosses||[])if(b)s.add(b.skin);return s;
  },
  // n distinct picks from a list (all of them if n is larger).
  pick(list,n,rand=Math.random){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)},
};
if(typeof module!=='undefined')module.exports=MP;
