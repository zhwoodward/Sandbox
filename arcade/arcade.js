const $=s=>document.querySelector(s), filter=$('select'), shelf=$('#shelf')
function show(game){
 $('#tag').textContent=game.genre+' / By '+game.author
 $('h2').textContent=game.title
 $('#desc').textContent=game.description
 $('#controls').textContent=game.controls
 $('#play').href=game.url
 $('#share').textContent='Copy game link'
 $('#cover').src=game.cover
 $('canvas').hidden=game.id!=='glow-frog-golf'
 $('#cover').hidden=!$('canvas').hidden
 for(const item of shelf.children)item.setAttribute('aria-pressed',item.dataset.id===game.id)
}
function render(){
 shelf.replaceChildren()
 const list=games.filter(g=>!filter.value||g.author===filter.value)
 $('#count').textContent=String(list.length).padStart(2,'0')
 for(const game of list){
 let button=document.createElement('button')
 button.className='cart';button.dataset.id=game.id
 button.innerHTML='<span><img alt=""></span>'
 button.querySelector('img').src=game.cover
 button.firstChild.append(game.title)
 button.onclick=()=>{show(game);location.hash=game.id;$('.tv').scrollIntoView({block:'nearest'})}
 shelf.append(button)
 }
 if(!list.length){shelf.innerHTML='<div id="empty">No cartridges yet. Your move, Wes.</div>';return}
 show(list.find(g=>'#'+g.id===location.hash)||list[0])
}
filter.onchange=render
window.onhashchange=render
$('#share').onclick=async()=>{
 const url=$('#play').href
 try{await navigator.clipboard.writeText(url);$('#share').textContent='Link copied!'}catch{prompt('Copy game link',url)}
}
render()
const ctx=$('canvas').getContext('2d')
function title(){
const c=ctx,box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),w,h)},dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
let seed=56,rand=()=> (seed=seed*16807%2147483647)/2147483647
let bg=c.createLinearGradient(0,0,0,180)
;['#110c38','#442288','#ff6488','#431876','#140d37'].forEach((k,i)=>bg.addColorStop(i/4,k))
box(0,0,288,180,bg)
for(let i=0;i<104;i++)box(rand()*288,rand()*83,1,1,'#fffbe4')
dot(239,36,15,'#ffdf92');dot(233,31,14,'#48247f')
for(let x=0;x<288;x++)box(x,91+Math.sin(x/19)*7+Math.sin(x/7)*3+rand()*3,1,25,'#311550')
box(0,105,288,75,'#202065')
for(let i=0;i<260;i++)box(rand()*288,105+rand()*75,rand()*17+2,1,['#413db3','#6651bf','#26bec2','#f576be'][i%4])
for(let [x,y,h] of [[16,128,79],[268,123,56],[52,112,29],[244,112,23]]){
let k='#110c2e'
for(let i=0;i<h;i++)box(x+Math.sin(i/h*3)*6,y-i,3+h*.045,2,k)
for(let a=0;a<9;a++)for(let i=0;i<h*.55;i++)box(x+i*Math.cos(a*.7),y-h+i*Math.sin(a*.7)*.6+i*i/h,3,2+i*.14,k)
}
for(let i=0;i<3;i++){c.fillStyle=['#100e35','#158579','#5ff79d'][i];c.beginPath();c.ellipse(142,158-i*3,68,12,0,0,7);c.fill()}
box(198,95,2,57,'#fff6bb')
for(let i=0;i<20;i++)box(200+i,95+i*.4,1,17-i*.8,'#ff3971')
dot(199,152,4,'#17113a')
let ink='#141231',lime='#bdff3a'
for(let d of [-1,1]){dot(138+d*25,144,12,ink);dot(138+d*25,144,9,'#64d83b')}
dot(138,130,29,ink);dot(138,130,26,lime)
for(let d of [-1,1]){
let x=138+d*17
dot(x,111,13,ink);dot(x,111,10,lime);dot(x,111,6,ink);dot(x+2,109,2,'white');dot(x,132,4,'#ff5c88')
}
c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(138,128,10,.25,2.9);c.stroke()
c.save();c.translate(144,45);c.rotate(-.055);c.textAlign='center';c.lineJoin='round'
for(let [word,y,k,size] of [['GLOW FROG',4,lime,36],['GOLF',40,'#ffda54',47]]){
c.font='italic 1000 '+size+'px Arial,sans-serif'
c.lineWidth=7;c.strokeStyle='#160b39';c.strokeText(word,0,y+3);c.strokeText(word,0,y)
c.fillStyle='#d5506f';c.fillText(word,0,y+3);c.fillStyle=k;c.fillText(word,0,y)
}
c.restore()
}
title()
