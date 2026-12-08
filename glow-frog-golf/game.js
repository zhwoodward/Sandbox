const canvas=document.querySelector('#game');let ctx=canvas.getContext('2d');const strokesEl=document.querySelector('#strokes'),hint=document.querySelector('#hint');
document.addEventListener('selectstart',e=>{if(e.target.id!=='settings-code')e.preventDefault()});
document.addEventListener('contextmenu',e=>{if(e.target.id!=='settings-code')e.preventDefault()});
let PLAY_ZOOM=.4;try{const z=parseFloat(localStorage.getItem('glow-frog-zoom'));if(z>=.3&&z<=1.2)PLAY_ZOOM=z}catch(e){}
const W=1200,H=2340,R=5.25,MAX_PULL=85;
const levelOneCourse=[{x:47,y:181},{x:352,y:181},{x:367,y:225},{x:352,y:342},{x:285,y:392},{x:342,y:453},{x:353,y:667},{x:318,y:697},{x:66,y:697},{x:44,y:662},{x:46,y:504},{x:107,y:454},{x:49,y:406},{x:37,y:277}].map(({x,y})=>({x:x*3,y:y*3}));
const levels=[
  // Hole 1 · Tiki Shores — an S-shaped hole. Hook right around a big pond (or cut across it, with a
  // drum → bounce pad → ring combo onto its island), get forced left by a rock arc, then hook right through
  // a waist past a leaf → pad → ring combo, over a sand "Sahara" to a green guarded by a lion's-mouth trap.
  {name:'Tiki Shores',par:8,fill:true,totems:[[560,3460],[1600,2860],[1200,1820]],
   course:[{x:250,y:4200},{x:120,y:3950},{x:130,y:3600},{x:230,y:3250},{x:260,y:2900},{x:300,y:2550},{x:420,y:2250},{x:560,y:1950},{x:500,y:1650},{x:380,y:1350},{x:420,y:1050},{x:620,y:800},{x:820,y:560},{x:1100,y:380},{x:1450,y:300},{x:1800,y:380},{x:2050,y:620},{x:2120,y:950},{x:1980,y:1250},{x:1700,y:1450},{x:1640,y:1700},{x:1800,y:1950},{x:2050,y:2200},{x:2200,y:2550},{x:2220,y:2950},{x:2100,y:3300},{x:1850,y:3550},{x:1500,y:3750},{x:1300,y:4000},{x:1150,y:4220},{x:700,y:4300}],
   start:{x:560,y:4020},hole:{x:1450,y:745},
   fair:{
     pools:[[575,3960,200,125,.1],[1300,3570,175,105,-.2],[1690,3050,250,215,-.2],[1000,2280,150,140,.3],[980,2040,240,170,.2],[650,1460,130,160,.1],[1460,800,250,180,0]],
     paths:[
       [[575,3960,170],[420,3790,120],[390,3640,95],[440,3480,120],[620,3390,150],[730,3350,105],[745,3470,80]],
       [[1010,2300,110],[1070,2520,85],[1130,2830,120],[1160,3120,95],[1250,3460,130]],
       [[1330,2620,90],[1430,2900,130],[1600,3000,160]],
       [[1660,3150,150],[1520,3310,95],[1420,3480,110]],
       [[1140,1900,140],[1390,1760,100],[1530,1570,135]],
       [[1520,1440,110],[1500,1200,150],[1470,980,170]],
       [[880,1950,120],[700,1760,90],[650,1560,120]]]},
   rocks:[{r:18,points:[[1150,2610],[1300,2490],[1480,2425],[1660,2445]]},{r:17,points:[[1050,1560],[1200,1430],[1330,1385]]},{r:16,points:[[2000,1100],[1900,1180],[1820,1290]]}],
   puddles:[{points:[[720,3500],[790,3460],[880,3490],[900,3580],[830,3640],[740,3620]]},{points:[[1170,1760],[1240,1720],[1330,1750],[1340,1830],[1270,1870],[1180,1850]]},{points:[[360,3260],[420,2980],[400,2700],[560,2560],[800,2590],[1000,2700],[1060,2950],[980,3200],[760,3280],[560,3330]],isles:[[[455,3175],[515,2990],[610,2810],[770,2815],[750,3050],[615,3200]]]}],
   targets:[{x:640,y:2890},{x:1370,y:3410},{x:1600,y:3040},{x:980,y:2030},{x:1500,y:1320}],
   mines:[{x:660,y:2190},{x:780,y:2330},{x:600,y:2400},{x:1850,y:2760}],
   drums:[{x:420,y:3420,angle:-1.2},{x:900,y:3850,angle:-.55},{x:1181,y:3677,angle:-1.0}],
   leaves:[{x:1550,y:1900,angle:-1.66}],
   hawks:[{x:600,y:3600,drops:[[470,2430],[1300,2650],[640,2990],[1650,3000],[330,2760]]},{x:1220,y:2160,drops:[[1450,1000],[1050,1140],[700,1450],[1780,2070],[1500,1330]]}],
   whirls:[{a:{x:810,y:3555},b:{x:1255,y:1795}}],
   crocs:[{x:880,y:2720,angle:.4}],
   nets:[{x:540,y:3112,r:34},{x:1520,y:1572,r:34},{x:660,y:1780,r:34}],
   snakes:[{x:2030,y:3120,rx:70,ry:48},{x:800,y:880,rx:66,ry:46}],
   sands:[{points:[[700,1150],[1050,1050],[1350,1080],[1410,1180],[1100,1240],[800,1270]]},{points:[[1380,880],[1520,868],[1485,955],[1410,958]]},{points:[[1690,2010],[1820,2000],[1850,2100],[1730,2150]]}],
   beds:[
     {points:[[140,3700],[300,3650],[350,3450],[230,3330],[150,3450]]},
     {points:[[1080,3350],[1200,3250],[1260,3050],[1200,2850],[1100,2750],[1060,2950],[1060,3150]],palms:[[1150,2930],[1185,3030],[1140,3120]]},
     {points:[[1950,3500],[2120,3250],[2180,2950],[2090,2860],[1960,3050]]},
     {points:[[1200,2370],[1450,2330],[1700,2350],[1690,2250],[1420,2230],[1180,2280]]},
     {points:[[450,2200],[570,1990],[530,1720],[430,1700],[390,2000]]},
     {points:[[1660,1700],[1760,1600],[1720,1470],[1610,1520]]},
     {points:[[900,560],[1100,430],[1450,360],[1800,430],[1700,490],[1400,470],[1100,530]]},
     {points:[[620,900],[790,770],[920,710],[960,860],[830,1010],[660,1030]]},
     {points:[[1850,700],[2010,800],[2040,1000],[1900,1100],[1820,900]],palms:[[1920,860],[1950,960]]},
     {points:[[1200,4100],[1350,3950],[1300,3800],[1150,3900]]},
     {points:[[520,3150],[560,3030],[600,2960],[690,2960],[700,3060],[610,3150]],palms:[[640,3040]]}],
   barriers:[]},
  // Hole 2 · Moonlit Marsh (heroic): a huge lake fills the middle. Go the long way round the left
  // shore past a snake and thorns, or carry onto the lake island (a full, perfect hop) and on to the
  // north shore. A gold ring sits on a tiny east island for the brave. Whirlpool west of the island
  // spits you out near the green's left side.
  {name:'Moonlit Marsh',par:7,fill:true,
   course:[{x:450,y:4200},{x:250,y:3900},{x:150,y:3400},{x:130,y:2800},{x:160,y:2200},{x:200,y:1700},{x:260,y:1300},{x:380,y:900},{x:600,y:520},{x:900,y:300},{x:1250,y:250},{x:1600,y:330},{x:1880,y:560},{x:2020,y:900},{x:2050,y:1300},{x:2120,y:1800},{x:2200,y:2300},{x:2220,y:2800},{x:2150,y:3300},{x:1950,y:3750},{x:1650,y:4050},{x:1250,y:4250},{x:800,y:4280}],
   start:{x:800,y:3980},hole:{x:1150,y:650},
   fair:{
     pools:[[800,3960,230,140,0],[1100,3280,280,140,.05],[1150,2440,120,85,0],[1150,1600,290,160,0],[1150,660,260,180,0],[330,2700,140,200,0],[330,2000,140,180,0]],
     paths:[
       [[800,3900,180],[950,3600,140],[1100,3300,170]],
       [[700,3900,150],[460,3600,120],[330,3200,110],[330,2700,140],[320,2300,95],[330,1950,140],[450,1550,110],[700,1200,140],[950,900,140],[1150,700,180]],
       [[1150,1600,180],[1150,1250,130],[1150,880,170]]]},
   rocks:[{r:16,points:[[1450,430],[1600,480],[1720,600]]}],
   puddles:[
     {points:[[560,3000],[800,3120],[1100,3080],[1400,3120],[1700,3080],[1950,2950],[2080,2700],[2080,2300],[1980,1950],[1750,1780],[1450,1820],[1150,1760],[850,1820],[620,1760],[520,1950],[500,2300],[520,2700]],
      isles:[[[1000,2420],[1060,2320],[1180,2290],[1300,2340],[1320,2470],[1240,2570],[1100,2580]],[[1680,2380],[1730,2330],[1810,2350],[1820,2430],[1760,2470],[1690,2450]]]},
     {points:[[370,1270],[430,1230],[500,1260],[500,1330],[440,1360],[370,1330]]}],
   targets:[{x:900,y:3420},{x:1150,y:2440},{x:1752,y:2400,gold:true},{x:330,y:2420},{x:1150,y:1530},{x:720,y:1050}],
   mines:[{x:360,y:2620}],
   drums:[{x:520,y:3520,angle:-1.75}],
   leaves:[{x:1150,y:1700,angle:-1.57}],
   hawks:[{x:300,y:3250,drops:[[330,1900],[1100,1450],[620,1250],[1700,1450]]}],
   whirls:[{a:{x:720,y:2480},b:{x:435,y:1295}}],
   crocs:[{x:950,y:2720,angle:.3},{x:1500,y:2150,angle:-.5}],
   nets:[],
   snakes:[{x:330,y:2150,rx:70,ry:48}],
   sands:[{points:[[850,800],[980,760],[1000,880],[880,920]]},{points:[[1320,600],[1450,620],[1440,730],[1330,720]]},{points:[[1350,1500],[1550,1480],[1600,1580],[1420,1620]]}],
   beds:[{points:[[1650,800],[1850,900],[1900,1150],[1750,1250],[1620,1050]],palms:[[1740,980],[1780,1100]]}],
   barriers:[]},
  // Hole 3 · Tiki Bowl (risk/reward): the cup sits mid-course, three hops from the tee. Behind it, past
  // a rock rim with a gap, is the bowl: gold rings, a drum chain and swarms, guarded by mines, a snake
  // and a hawk that can carry you back to the tee. A whirlpool at the top drops you beside the cup.
  {name:'Tiki Bowl',par:5,fill:true,
   course:[{x:600,y:4150},{x:300,y:3900},{x:220,y:3400},{x:330,y:2900},{x:450,y:2550},{x:420,y:2200},{x:250,y:1900},{x:150,y:1400},{x:220,y:850},{x:450,y:450},{x:800,y:250},{x:1200,y:250},{x:1550,y:450},{x:1780,y:850},{x:1850,y:1400},{x:1750,y:1900},{x:1580,y:2200},{x:1550,y:2550},{x:1670,y:2900},{x:1780,y:3400},{x:1700,y:3900},{x:1400,y:4150},{x:1000,y:4220}],
   start:{x:1000,y:3950},hole:{x:1000,y:2060},
   fair:{
     pools:[[1000,3950,240,140,0],[1000,2070,230,170,0],[700,1300,170,140,0],[1300,1300,170,140,0],[1000,960,200,150,0],[450,900,140,120,0],[1550,950,140,120,0],[1000,520,220,120,0]],
     paths:[
       [[950,3850,150],[650,3500,140],[600,3050,150],[750,2600,130],[900,2250,120]],
       [[1050,3850,150],[1350,3500,140],[1400,3050,150],[1250,2600,130],[1100,2250,120]],
       [[1000,1900,120],[1000,1600,100],[1000,1150,140]],
       [[700,1300,110],[450,900,100]],[[1300,1300,110],[1550,950,100]],
       [[450,900,100],[700,620,100],[1000,520,120],[1300,620,100],[1550,950,100]]]},
   rocks:[{r:16,points:[[900,3020],[1000,2920],[1100,3020]]},{r:17,points:[[300,1760],[480,1720],[640,1760]]},{r:17,points:[[1360,1760],[1520,1720],[1700,1760]]}],
   puddles:[{points:[[880,560],[960,520],[1080,530],[1120,600],[1040,650],[920,640]]},{points:[[580,2230],[640,2190],[720,2210],[720,2290],[650,2320],[585,2290]]}],
   targets:[{x:700,y:3200},{x:1300,y:2900},{x:450,y:900,gold:true},{x:1550,y:950,gold:true},{x:1000,y:430,gold:true},{x:700,y:1400},{x:1383,y:1483}],
   mines:[{x:620,y:700},{x:1380,y:700},{x:1000,y:1180}],
   drums:[{x:850,y:1250,angle:-1.09},{x:1000,y:960,angle:1.09},{x:1150,y:1250,angle:.79}],
   leaves:[{x:520,y:1880,angle:-1.75},{x:1480,y:1880,angle:-1.39}],
   hawks:[{x:380,y:1300,drops:[[1000,3500],[600,3300],[1400,3300]]}],
   whirls:[{a:{x:1000,y:585},b:{x:650,y:2255}}],
   crocs:[],
   nets:[{x:1450,y:3300,r:34}],
   snakes:[{x:1600,y:1350,rx:70,ry:48}],
   sands:[{points:[[720,1950],[820,1900],[860,2000],[780,2100],[700,2060]]},{points:[[1180,1950],[1280,1900],[1300,2030],[1220,2110],[1150,2040]]},{points:[[900,1810],[1100,1810],[1120,1865],[900,1875]]}],
   beds:[{points:[[880,3380],[1000,3270],[1120,3380],[1000,3500]],palms:[[1000,3390]]}],
   barriers:[]},
  // Hole 4 · The Long Hook (strategic): a rock-walled mesa fills the middle. The left lane is short and
  // narrow (sand, a croc pond, thorns, a snake); the right lane is long and generous (drum → drum → ring,
  // a lily pond whose whirlpool pops out by the green, a hawk). The green hides behind a rock arm, so the
  // right lane must hook round its tip.
  {name:'The Long Hook',par:8,fill:true,
   course:[{x:1500,y:4300},{x:1050,y:4250},{x:700,y:4000},{x:450,y:3600},{x:250,y:3100},{x:150,y:2500},{x:180,y:1900},{x:250,y:1300},{x:350,y:800},{x:550,y:450},{x:850,y:250},{x:1250,y:220},{x:1650,y:330},{x:1950,y:600},{x:2150,y:1000},{x:2250,y:1600},{x:2250,y:2300},{x:2200,y:3000},{x:2150,y:3600},{x:1950,y:4050}],
   start:{x:1750,y:4050},hole:{x:650,y:720},
   fair:{
     pools:[[1700,4000,240,140,0],[2000,3000,180,240,0],[1950,1500,200,220,0],[1450,850,220,150,0],[650,730,220,170,0],[400,2950,140,180,0],[400,1700,140,200,0],[1150,1300,180,120,0]],
     paths:[
       [[1650,3950,160],[1250,3600,140],[900,3350,130],[550,3150,120],[420,2900,110],[380,2400,90],[400,1900,110],[480,1300,120],[600,900,150]],
       [[1800,3950,160],[1980,3500,150],[2000,3000,180],[2000,2500,130],[1950,1800,160],[1800,1250,140],[1450,900,150],[1100,1050,110],[800,900,120],[650,750,150]]]},
   rocks:[{r:20,points:[[800,2900],[1000,3000],[1250,2950]]},{r:20,points:[[1550,2550],[1600,2100],[1450,1700]]},{r:18,points:[[1000,240],[985,600],[935,950]]}],
   puddles:[{points:[[1800,2000],[1950,1900],[2120,1980],[2150,2200],[2000,2330],[1830,2250]]},{points:[[300,2300],[420,2250],[520,2350],[480,2500],[350,2520],[280,2420]]},{points:[[1080,780],[1150,740],[1230,770],[1230,840],[1150,870],[1090,840]]}],
   targets:[{x:2000,y:3500},{x:1925,y:2945},{x:1800,y:1500},{x:1200,y:1300,gold:true},{x:450,y:3300},{x:800,y:1100}],
   mines:[{x:350,y:1500},{x:560,y:2000}],
   drums:[{x:1900,y:3600,angle:-1.45},{x:1940,y:3270,angle:-1.62}],
   leaves:[{x:450,y:1850,angle:-1.4}],
   hawks:[{x:2050,y:1700,drops:[[700,1200],[1800,3500],[500,2700],[1500,900]]}],
   whirls:[{a:{x:1980,y:2120},b:{x:1155,y:805}}],
   crocs:[{x:400,y:2385,angle:.2}],
   nets:[{x:1500,y:1100,r:36}],
   snakes:[{x:440,y:3220,rx:66,ry:46}],
   sands:[{points:[[380,2750],[560,2700],[600,2850],[420,2900]]},{points:[[480,620],[575,585],[575,680],[500,712]]},{points:[[1700,1200],[1850,1150],[1900,1280],[1750,1330]]}],
   beds:[{points:[[800,2950],[1000,3050],[1300,2950],[1550,2600],[1600,2100],[1450,1650],[1150,1500],[900,1650],[750,2100],[720,2600]],palms:[[1000,2700],[1150,2400],[1300,2150],[1050,2000],[900,2350]]}],
   barriers:[]}
,
  // Sandbox · Lily Lagoon: one broad landscape, world-first. Regions: the lagoon (islands, pads, croc,
  // a net), a firefly meadow by the west inlet, tiki ruins with a drum chain (NE), a mushroom grove (SE),
  // thorny rough with a snake (NW). Hand-placed encounter clusters with quiet ground between.
  // Three tee/cup layouts reuse the same land.
  {name:'Lily Lagoon',par:7,fill:true,sandbox:true,
   layouts:[{name:'West to east',start:{x:700,y:3000},hole:{x:2350,y:1250}},{name:'Grove to rough',start:{x:2450,y:3000},hole:{x:650,y:1100}},{name:'South to north',start:{x:1500,y:2850},hole:{x:1500,y:450}}],
   course:[{x:300,y:300},{x:800,y:150},{x:1400,y:250},{x:1900,y:120},{x:2500,y:250},{x:2850,y:600},{x:2900,y:1100},{x:2750,y:1500},{x:2900,y:2000},{x:2850,y:2600},{x:2600,y:3100},{x:2000,y:3300},{x:1500,y:3150},{x:1000,y:3350},{x:500,y:3200},{x:200,y:2800},{x:150,y:2200},{x:300,y:1700},{x:120,y:1200},{x:150,y:700}],
   start:{x:700,y:3000},hole:{x:2350,y:1250},
   fair:{
     pools:[[700,3000,220,140,0],[2450,3000,220,140,0],[1500,450,220,140,0],[2350,1250,200,150,0],[650,1100,200,150,0],[1500,2850,220,160,0],[550,1850,260,260,0],[2300,2550,280,220,0],[2350,800,200,180,0]],
     paths:[
       [[700,3000,160],[1100,2700,140],[1500,2600,170],[1900,2650,140],[2300,2550,150],[2450,2950,150]],
       [[700,2950,140],[500,2400,120],[550,1850,150],[600,1350,120],[650,1100,150],[900,700,120],[1500,450,160]],
       [[1500,450,160],[2000,600,120],[2350,800,150],[2450,1080,120],[2350,1250,140],[2420,1800,120],[2300,2550,150]],
       [[1500,2850,160],[1500,2600,140],[1500,2400,110]]]},
   rocks:[{r:18,points:[[2150,600],[2300,520]]},{r:18,points:[[2560,800],[2610,950]]},{r:16,points:[[2230,1060],[2380,1110]]}],
   puddles:[{points:[[1050,1400],[1300,1250],[1650,1300],[1950,1250],[2150,1450],[2100,1750],[2200,2000],[1950,2200],[1600,2150],[1350,2250],[1100,2100],[1000,1900],[820,1820],[800,1700],[950,1640],[1150,1600]],
     isles:[[[1350,1690],[1400,1610],[1500,1600],[1570,1680],[1530,1770],[1420,1790]],[[1800,1530],[1850,1490],[1910,1520],[1900,1590],[1840,1600]],[[1680,1930],[1740,1880],[1820,1900],[1830,1970],[1760,2010]]]}],
   targets:[{x:1460,y:1700},{x:1855,y:1545,gold:true},{x:2320,y:965},{x:2450,y:450,gold:true},{x:1250,y:965,gold:true},{x:550,y:1600},{x:2350,y:2700},{x:1100,y:2650},{x:350,y:2650,gold:true}],
   mines:[{x:2660,y:650},{x:720,y:560}],
   drums:[{x:2200,y:800,angle:-.3},{x:2515,y:700,angle:2.2}],
   leaves:[{x:1500,y:2380,angle:-1.57}],
   hawks:[{x:1400,y:750,drops:[[600,2500],[2400,2300],[1500,2800],[700,1300]]}],
   whirls:[],
   crocs:[{x:1250,y:1950,angle:.3}],
   nets:[{x:1755,y:1945,r:30},{x:2060,y:2290,r:24},{x:860,y:2480,r:46},{x:2600,y:1700,r:24},{x:1250,y:700,r:34},{x:450,y:1280,r:26}],
   snakes:[{x:550,y:720,rx:70,ry:48}],
   sands:[{points:[[1150,2850],[1300,2820],[1340,2920],[1200,2960]]},{points:[[2180,1150],[2280,1120],[2270,1200],[2190,1210]]},{points:[[740,1000],[840,980],[860,1060],[760,1080]]},{points:[[1650,2800],[1750,2780],[1760,2880],[1660,2890]]}],
   plateaus:[{h:1,points:[[860,2740],[930,2660],[1070,2650],[1160,2720],[1150,2830],[1040,2880],[900,2860]]},
     {h:2,points:[[1080,950],[1150,850],[1300,830],[1420,900],[1430,1020],[1320,1100],[1160,1090]]},
     {h:1,points:[[2440,1380],[2500,1240],[2650,1220],[2740,1320],[2700,1520],[2540,1560],[2450,1490]]},
     {h:3,points:[[2510,1380],[2550,1300],[2640,1300],[2680,1380],[2640,1460],[2550,1470]]}],
   extras:{purples:[[1700,2560,5],[900,1300,4]],coconuts:[[2595,1385],[620,2450],[1950,560]],swarms:[[500,1500,6],[650,1850,7],[450,2150,5],[880,2000,6],[2420,1850,6],[2300,2550,6],[1500,2450,5]],
     shrooms:[[2150,2400],[2350,2330],[2520,2560],[2230,2680],[2450,2800]],
     thorns:[[400,600],[620,450],[780,820],[360,900],[480,820]]},
   beds:[{points:[[950,2350],[1100,2300],[1200,2450],[1050,2520],[930,2460]],palms:[[1060,2410]]},{points:[[1900,2850],[2050,2800],[2120,2950],[1980,3020]],palms:[[2000,2900]]}],
   barriers:[]},

  // Desert · Dusty Gulch: a Wild West gulch under a UV moon. The fairway snakes left past a butte (two
  // levels high, with a gold ring on top), right round a long mesa, then back to a green ringed by dunes.
  {name:'Dusty Gulch',par:6,fill:true,world:'desert',theme:'desert',
   course:[[900,3950],[600,3850],[380,3550],[300,3150],[380,2750],[300,2350],[250,1900],[330,1450],[450,1050],[650,700],[900,420],[1200,320],[1500,380],[1750,600],[1850,950],[1800,1350],[1900,1750],[2000,2150],[1950,2600],[1800,3000],[1700,3400],[1500,3750],[1200,3950]].map(([x,y])=>({x,y})),
   start:{x:1050,y:3720},hole:{x:1060,y:640},
   fair:{pools:[[1050,3700,230,140,0],[700,3050,270,150,.2],[1420,2380,250,150,-.2],[820,1620,250,150,.15],[1080,660,250,170,0]],
     paths:[[[1050,3650,170],[850,3350,140],[700,3060,170]],[[720,3000,160],[1050,2720,120],[1420,2380,170]],[[1400,2330,160],[1150,1980,110],[820,1630,170]],[[820,1570,160],[900,1120,130],[1080,700,170]]]},
   plateaus:[{points:[[420,2300],[470,2160],[610,2110],[760,2170],[800,2300],[740,2430],[600,2470],[470,2420]],h:1},
             {points:[[500,2290],[540,2210],[620,2190],[700,2230],[710,2300],[650,2360],[560,2360]],h:2},
             {points:[[1430,1260],[1560,1180],[1700,1230],[1740,1420],[1700,1640],[1560,1700],[1440,1610],[1400,1420]],h:1}],
   targets:[{x:700,y:3050},{x:1420,y:2380},{x:610,y:2280,gold:true},{x:820,y:1620},{x:1570,y:1430}],
   sands:[{points:[[940,2900],[1150,2850],[1260,2950],[1110,3060],[950,3020]]},{points:[[1180,1950],[1390,1900],[1500,2000],[1350,2090],[1200,2060]]},
          {points:[[780,800],[940,750],[980,850],[850,910]]},{points:[[1240,820],[1380,780],[1410,880],[1280,930]]},{points:[[1550,3150],[1680,3080],[1700,3220],[1580,3260]]}],
   rocks:[{r:18,points:[[460,3330],[520,3170],[560,3010]]},{r:17,points:[[1650,2720],[1700,2560]]},{r:16,points:[[1240,1260],[1370,1190]]},
          {r:17,points:[[880,3380]],n:3},{r:15,points:[[1550,2050]],n:2},{r:18,points:[[640,1880]],n:1},{r:15,points:[[1250,1500]],n:3},{r:14,points:[[1700,3500]],n:2}],
   drums:[{x:1320,y:3320,angle:-1.9}],nets:[{x:1240,y:2700,r:34}],snakes:[{x:520,y:1250,rx:70,ry:48}],
   devils:[[1000,2450],[1200,1150]],
   gilas:[{x:1665,y:2455,tx:1488,ty:2400}],scorpions:[{x:930,y:1300,angle:2.2},{x:1000,y:3430,angle:-1.2}],
   puddles:[],mines:[{x:1080,y:2120},{x:560,y:2700},{x:1330,y:930}],leaves:[{x:560,y:1700,angle:-1.2}],hawks:[],whirls:[],crocs:[],beds:[],barriers:[]},

  // Desert · Minefield Wash: a dry wash bends round a big two-step mesa. The short line runs up the west
  // side through a field of TNT and cholla; the long way swings east, where a scorpion flings you north and
  // a Gila slides you toward the green. A dust devil at the mesa's foot can toss you up onto it (gold ring).
  {name:'Minefield Wash',par:6,fill:true,world:'desert',theme:'desert',
   course:[[1100,3980],[700,3900],[350,3650],[220,3200],[260,2700],[220,2200],[260,1700],[230,1200],[330,800],[560,480],[900,280],[1250,230],[1600,300],[1950,500],[2150,850],[2200,1300],[2300,1800],[2350,2300],[2280,2800],[2150,3250],[1900,3650],[1500,3920]].map(([x,y])=>({x,y})),
   start:{x:1000,y:3700},hole:{x:1150,y:640},
   fair:{pools:[[1000,3700,230,140,0],[500,2250,190,130,0],[1950,2900,240,150,0],[2000,1700,230,150,0],[1150,640,250,170,0]],
     paths:[[[1000,3650,160],[620,3150,120],[500,2300,110],[560,1500,110],[1100,700,160]],
       [[1050,3650,160],[1600,3250,130],[1950,2900,160]],[[1950,2850,150],[2050,2300,120],[2000,1700,150]],[[2000,1650,150],[1750,1050,120],[1200,680,160]]]},
   plateaus:[{points:[[800,2700],[760,2300],[830,1850],[1000,1600],[1300,1560],[1600,1660],[1720,2000],[1690,2450],[1500,2750],[1150,2860]],h:1},
             {points:[[1020,2450],[990,2150],[1100,1920],[1340,1880],[1500,2060],[1480,2360],[1300,2540]],h:2}],
   targets:[{x:500,y:2050},{x:2050,y:2250},{x:1240,y:2200,gold:true},{x:1440,y:920}],
   sands:[{points:[[820,880],[960,840],[990,940],[860,980]]},{points:[[1350,440],[1480,420],[1500,520],[1370,540]]},{points:[[2150,2050],[2250,2000],[2270,2100],[2170,2140]]}],
   rocks:[{r:16,points:[[2200,2600],[2240,2450]]},{r:15,points:[[1650,3500]],n:2},{r:14,points:[[1900,1250]],n:2}],
   drums:[],nets:[],snakes:[{x:400,y:3300,rx:60,ry:44}],
   devils:[[1250,2990],[2100,1350]],
   gilas:[{x:1750,y:1250,tx:1500,ty:980}],scorpions:[{x:2020,y:2520,angle:-1.57}],
   puddles:[],mines:[{x:560,y:3000},{x:420,y:2700},{x:640,y:2600},{x:470,y:2450},{x:620,y:2100},{x:400,y:1950},{x:560,y:1820},{x:690,y:1700},{x:420,y:1600},{x:600,y:1350},{x:780,y:1150},{x:850,y:780}],
   leaves:[],hawks:[],whirls:[],crocs:[],beds:[],barriers:[],
   extras:{purples:[],coconuts:[],shrooms:[],swarms:[[1950,2900,5],[2000,1700,5],[1240,2200,4]],
     thorns:[[350,2400],[700,2350],[330,2100],[720,1900],[460,1700],[380,2950],[300,1450]]}},

  // Desert · Mesa Climb: the cup sits on the summit of a three-step mesa. Only a full first hop climbs two
  // steps at once, so it takes two good jumps (or a lucky dust devil) to get up. Gila slides beside the
  // cliffs carry a frog that falls short back down to rings.
  {name:'Mesa Climb',par:6,fill:true,world:'desert',theme:'desert',
   course:[[1200,3980],[800,3900],[450,3650],[300,3200],[330,2700],[250,2200],[300,1700],[250,1200],[350,750],[650,420],[1050,260],[1450,250],[1850,400],[2150,700],[2250,1150],[2200,1650],[2300,2150],[2250,2700],[2100,3200],[1850,3650],[1550,3900]].map(([x,y])=>({x,y})),
   start:{x:1250,y:3700},hole:{x:1250,y:1050},
   fair:{pools:[[1250,3700,230,140,0],[800,2900,240,150,.2],[1700,2500,240,150,-.2],[1250,2150,260,150,0],[1250,1050,200,150,0]],
     paths:[[[1250,3650,160],[950,3200,130],[800,2900,160]],[[1250,3650,160],[1550,3000,130],[1700,2500,160]],
       [[800,2850,150],[1000,2400,120],[1250,2150,160]],[[1700,2450,150],[1500,2300,120],[1250,2150,160]]]},
   plateaus:[{points:[[620,1700],[580,1300],[680,900],[880,640],[1250,540],[1650,620],[1850,900],[1880,1300],[1800,1700],[1550,1880],[1250,1930],[900,1880]],h:1},
             {points:[[800,1500],[800,1050],[980,800],[1300,720],[1600,830],[1700,1100],[1620,1480],[1250,1620]],h:2},
             {points:[[1000,1150],[1050,900],[1250,820],[1450,880],[1520,1080],[1400,1250],[1150,1280]],h:3}],
   targets:[{x:1000,y:2400},{x:500,y:1950},{x:1960,y:1900},{x:720,y:1150,gold:true}],
   sands:[{points:[[900,3350],[1050,3300],[1080,3400],[930,3440]]},{points:[[1450,2700],[1600,2650],[1620,2750],[1480,2790]]}],
   rocks:[{r:17,points:[[400,3000],[420,2850]]},{r:15,points:[[2050,2650]],n:2}],
   drums:[],nets:[],snakes:[{x:2000,y:2400,rx:60,ry:44}],
   devils:[[1000,2550],[1600,2100],[500,2050]],
   gilas:[{x:430,y:1450,tx:480,ty:1830},{x:2050,y:1400,tx:1980,ty:1780}],scorpions:[{x:1250,y:2450,angle:-1.57}],
   puddles:[],mines:[{x:1250,y:2700},{x:600,y:2500},{x:1900,y:2900},{x:1450,y:2300}],
   leaves:[],hawks:[],whirls:[],crocs:[],beds:[],barriers:[],
   extras:{purples:[],coconuts:[],shrooms:[],swarms:[[800,2900,5],[1700,2500,5],[1250,2150,6]],
     thorns:[[450,2800],[2050,3000],[350,2300],[2100,2200],[1500,3450]]}},

  // Desert · Gila Run: a long run east, then a dogleg north to the cup. Three Gila Monster slides lie nose to
  // tail along the run, so a frog that lands on the first can ride all three. Cactus lines both sides.
  {name:'Gila Run',par:7,fill:true,world:'desert',theme:'desert',
   course:[[200,2500],[300,2100],[600,1950],[1000,2000],[1500,1950],[2000,1900],[2300,1700],[2350,1300],[2250,900],[2300,500],[2600,250],[3000,300],[3250,650],[3300,1100],[3200,1600],[3250,2100],[3150,2600],[2800,2900],[2300,3000],[1800,2950],[1300,3000],[800,2950],[400,2850]].map(([x,y])=>({x,y})),
   start:{x:450,y:2500},hole:{x:2800,y:620},
   fair:{pools:[[450,2500,220,140,0],[1300,2450,230,140,0],[2050,2450,230,140,0],[2800,1500,230,150,0],[2800,620,250,170,0]],
     paths:[[[450,2480,160],[850,2450,130],[1300,2450,160]],[[1300,2450,150],[1700,2460,120],[2050,2450,160]],
       [[2050,2420,150],[2550,2100,130],[2800,1500,160]],[[2800,1450,150],[2750,1050,120],[2800,650,170]]]},
   targets:[{x:1690,y:2280},{x:2740,y:1630,gold:true},{x:1050,y:2750},{x:3050,y:1500}],
   sands:[{points:[[2350,2350],[2480,2300],[2520,2400],[2380,2440]]},{points:[[2550,700],[2650,650],[2680,760],[2570,790]]},{points:[[2950,450],[3080,420],[3100,520],[2980,540]]}],
   rocks:[{r:16,points:[[2450,1000],[2420,1200]]},{r:15,points:[[3100,2400]],n:2}],
   drums:[],nets:[],snakes:[{x:600,y:2750,rx:60,ry:44}],
   devils:[[2200,2200],[2950,1150]],
   gilas:[{x:700,y:2280,tx:950,ty:2280},{x:1030,y:2280,tx:1280,ty:2280},{x:1360,y:2280,tx:1610,ty:2280},{x:2650,y:2000,tx:2720,ty:1700}],
   scorpions:[{x:2450,y:2650,angle:-.8}],
   puddles:[],mines:[{x:1900,y:2700},{x:2500,y:2500},{x:2950,y:2300},{x:2650,y:1250},{x:3000,y:900}],
   leaves:[],hawks:[],whirls:[],crocs:[],beds:[],barriers:[],
   extras:{purples:[],coconuts:[],shrooms:[],swarms:[[1300,2450,5],[2050,2450,5],[2800,1500,5]],
     thorns:[[700,2120],[1000,2110],[1300,2110],[1600,2100],[1900,2080],[800,2700],[1200,2720],[1600,2700],[2050,2720]]}},
];
// ===== World map: the start screen is a small ocean with one island per world =====
// Each island is an isle in one big ocean, so the frog's own flight, landing and swimming work on it unchanged.
// Land in an island's glowing ring to open that world. (All open for now; later each unlocks after the one before.)
const WORLDS=[
  {id:'tiki',name:'Tiki Island',blurb:'Blacklight tiki golf under the palms. Four holes.',c:[1180,3060],wt:200000,r:[620,430],top:'#0b1a12',rim:'#2c6d52',accent:'#3dffb0',
   deco:[[-330,-20,'palm',1.1],[-250,110,'palm',.9],[320,-40,'palm',1],[340,90,'torch',1],[-140,-160,'torch',1],[160,-160,'torch',1],[230,170,'palm',.8]]},
  {id:'desert',name:'Dune Desert',blurb:'Sand traps for days, cactus doglegs and mirages.',c:[500,2330],wt:20000,r:[560,420],top:'#b07a2c',rim:'#a37a3e',accent:'#ffb347',ground:'desert',
   deco:[[-230,-40,'saguaro',.75],[210,-110,'saguaro',.6],[-150,120,'pear',1],[-300,60,'agave',.9],[120,150,'agave',.8],[260,40,'dboulder',.9],[300,-10,'dboulder',.6],[-60,-190,'skull',.9],[60,-170,'dgrass',1],[-250,-140,'dgrass',.9],[180,-30,'lantern',.9],[-110,-80,'wheel',.8],[330,130,'barrel',.8],[-20,160,'smallcactus',.9]]},
  {id:'blacksand',name:'Black Sand Beach',blurb:'Glowing lava rock and black sand under a pink surf.',c:[2060,2470],wt:-120000,r:[560,430],top:'#131219',rim:'#3a3748',accent:'#ff6a3a',
   deco:[[-230,-50,'lava',1.1],[240,-40,'lava',.9],[-150,120,'lava',.7],[200,130,'palm',.8],[-60,-170,'lava',.6]]},
  {id:'mushroom',name:'Mushroom Forest',blurb:'Autumn woods with giant caps and crunchy leaves.',c:[1330,1780],wt:260000,r:[600,420],top:'#341d0c',rim:'#7a4622',accent:'#ff8a3d',
   deco:[[-290,-30,'tree',1.1],[280,-60,'tree',1],[-200,110,'bigshroom',1],[230,110,'bigshroom',.8],[-110,-170,'bigshroom',.7],[150,-175,'tree',.8],[40,170,'leaves',1]]},
  {id:'polar',name:'Polar Point',blurb:'Ice shelves, snow drifts and slippery greens.',c:[2090,1130],wt:60000,r:[560,430],top:'#46607a',rim:'#d8f1ff',accent:'#9fe8ff',
   deco:[[-230,-40,'igloo',1],[240,-70,'ice',1.1],[-170,120,'ice',.8],[230,110,'ice',.7],[60,-175,'ice',.6]]},
  {id:'cliffs',name:'Emerald Cliffs',blurb:'Sheer sea cliffs, sheep fields and a stone tower.',c:[470,1180],wt:-40000,r:[560,440],top:'#173820',rim:'#4f8a55',accent:'#8dff7a',
   deco:[[-220,-60,'tower',1],[240,-40,'rock',.9],[-170,110,'rock',.7],[220,120,'tuft',1],[40,-170,'tuft',1],[-40,160,'tuft',.8]]},
  {id:'pirates',name:'Pirate Cove',blurb:'Buried treasure, a moored ship and a skull rock.',c:[1380,420],wt:-90000,r:[640,400],top:'#423016',rim:'#9a7740',accent:'#ffd23f',
   deco:[[-290,-30,'palm',1],[270,-50,'skullrock',1.2],[-170,110,'chest',1],[200,110,'xmark',1],[-60,-160,'palm',.8]]}];
for(const w of WORLDS){w.gate={x:w.c[0],y:w.c[1]-60};w.spawn={x:w.c[0]+(w.c[0]<1250?150:w.c[0]>1250?-150:0),y:w.c[1]+150}}
// One big island: each world is a region of it; the ground colours blend into each other at the borders.
// The island's shoreline; it stands up out of the ocean as one plateau (cliff edges all round).
const MAP_ISLAND=[[1250,40],[1800,80],[2300,330],[2500,800],[2560,1400],[2520,1900],[2560,2400],[2380,2900],[2000,3330],[1500,3520],[1000,3520],[560,3330],[220,2950],[60,2450],[110,1900],[40,1400],[90,800],[330,300],[760,70]];
const MAP_LEVEL={name:'World Map',map:true,par:0,
  plateaus:[(()=>{const ys=MAP_ISLAND.map(p=>p[1]),cy=(Math.min(...ys)+Math.max(...ys))/2;return{points:MAP_ISLAND.map(([x,y])=>[x,cy+(y-cy)/.8]),h:1}})()],
  course:[{x:-500,y:-450},{x:3100,y:-450},{x:3100,y:4000},{x:-500,y:4000}],
  start:{...WORLDS[0].spawn},hole:{x:-99999,y:-99999},
  // Boulders for scenery: the frog bounces off them, but there's nothing to score on the map.
  puddles:[{points:[[-3000,-3000],[6500,-3000],[6500,7500],[-3000,7500]],isles:[],_pads:[],ocean:true}],
  barriers:[{a:{x:820,y:3120},b:{x:900,y:3160},r:22},{a:{x:1560,y:1960},b:{x:1640,y:1990},r:22},{a:{x:380,y:1620},b:{x:450,y:1660},r:20},{a:{x:2160,y:2720},b:{x:2230,y:2690},r:20}],
  targets:[],mines:[],drums:[],leaves:[],nets:[],snakes:[],sands:[],hawks:[],whirls:[],crocs:[],rocks:[],beds:[],
  extras:{purples:[],coconuts:[],swarms:[],shrooms:[],thorns:[],orbs:[],geysers:[]}};
levels.push(MAP_LEVEL);
const MAP_INDEX=levels.length-1;
function roundCorners(pts,R=90){
  const out=[],n=pts.length;
  for(let i=0;i<n;i++){
    const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],l1=Math.hypot(p1.x-p0.x,p1.y-p0.y),l2=Math.hypot(p2.x-p1.x,p2.y-p1.y),d=Math.min(R,l1*.45,l2*.45);
    const a={x:p1.x+(p0.x-p1.x)/l1*d,y:p1.y+(p0.y-p1.y)/l1*d},b={x:p1.x+(p2.x-p1.x)/l2*d,y:p1.y+(p2.y-p1.y)/l2*d};
    for(let k=0;k<=5;k++){const t=k/5,u=1-t;out.push({x:u*u*a.x+2*u*t*p1.x+t*t*b.x,y:u*u*a.y+2*u*t*p1.y+t*t*b.y})}
  }
  return out;
}
for(const L of levels)L.course=roundCorners(L.course,110);
// Rocks. A chain of 2+ points is a natural rock line: it bends smoothly through its points and wanders off
// the straight path, and the rocks along it vary in size, spacing and offset. A single point is a small group
// of 1-3 rocks (n). Collision follows the rocks: a short capsule per rock (or per wandering line segment).
function buildRocks(L){
  const spots=[];
  for(const ch of L.rocks||[]){
    const r=rng(Math.round(ch.points[0][0]*13+ch.points[0][1]*7)),R=ch.r;
    if(ch.points.length===1){
      const [cx,cy]=ch.points[0],n=ch.n||1;
      for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=i?R*(1.1+r()*.5):0,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.62,sz=R*(i?.65+r()*.3:1);
        spots.push({x,y,s:sz/15,seed:r()});L.barriers.push({a:{x:x-sz*.3,y},b:{x:x+sz*.3,y},r:sz*.9})}
      continue}
    // dense path through the points (Catmull-Rom), then a gentle wander sideways
    const P=ch.points.map(([x,y])=>({x,y})),path=[];
    for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],seg=Math.hypot(p2.x-p1.x,p2.y-p1.y),n=Math.max(2,Math.ceil(seg/10));
      for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=q=>.5*(2*p1[q]+(-p0[q]+p2[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*t2+(-p0[q]+3*p1[q]-3*p2[q]+p3[q])*t3);path.push({x:f('x'),y:f('y')})}}
    path.push({...P[P.length-1]});
    let dist=0;const ph=r()*9,wob=R*(1.8+r()*1.1);
    const wpath=path.map((p,i)=>{if(i)dist+=Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y);const q=path[Math.min(path.length-1,i+1)],o=path[Math.max(0,i-1)],dx=q.x-o.x,dy=q.y-o.y,l=Math.hypot(dx,dy)||1,w=Math.sin(dist*.009+ph)*wob+Math.sin(dist*.024+ph*2)*wob*.5+Math.sin(dist*.05+ph*3)*wob*.18;return{x:p.x-dy/l*w,y:p.y+dx/l*w,d:dist}});
    // rocks along it: uneven spacing and size, nudged off the line; now and then a second rock tucked beside
    let next=0;for(const p of wpath){if(p.d<next)continue;const sz=R*(.7+r()*.55),side=(r()-.5)*R*.7;
      const i=wpath.indexOf(p),q=wpath[Math.min(wpath.length-1,i+1)],o=wpath[Math.max(0,i-1)],dx=q.x-o.x,dy=q.y-o.y,l=Math.hypot(dx,dy)||1;
      spots.push({x:p.x-dy/l*side,y:p.y+dx/l*side,s:sz/15,seed:r()});
      if(r()<.22){const s2=sz*(.5+r()*.2),sd=(r()<.5?-1:1)*sz*1.1;spots.push({x:p.x-dy/l*sd,y:p.y+dx/l*sd,s:s2/15,seed:r()})}
      next=p.d+R*(1.05+r()*.7)}
    for(let i=0;i<wpath.length-1;i+=4){const a=wpath[i],b=wpath[Math.min(wpath.length-1,i+4)];L.barriers.push({a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},r:R})}
  }
  L._rockSpots=spots;
}
for(const L of levels)buildRocks(L);;
// A round plays one world's holes in order (Tiki's are the untagged ones).
const worldHoles=id=>levels.filter(L=>!L.sandbox&&!L.map&&(L.world||'tiki')===id);
let roundHoles=worldHoles('tiki');
function setRoundWorld(id){roundHoles=worldHoles(id||'tiki');if(!roundHoles.length)roundHoles=worldHoles('tiki')}
const holeLevel=k=>levels.indexOf(roundHoles[k]);   // round hole number -> level index
const holeNo=()=>roundHoles.indexOf(levels[levelIndex]);   // current level -> round hole number
let levelIndex=0,course=levels[0].course,start=levels[0].start,hole=levels[0].hole,barriers=levels[0].barriers,puddles=levels[0].puddles,targets=levels[0].targets,mines=levels[0].mines,drums=levels[0].drums,leaves=levels[0].leaves,nets=levels[0].nets,snakes=levels[0].snakes,sands=levels[0].sands,hawks=levels[0].hawks||[],whirls=levels[0].whirls||[],crocs=levels[0].crocs||[];
let frog={...start},heading=0,strokes=0,points=0,pointTags=[],aim=null,aimTarget=null,aimAngle=null,aimRawAngle=null,aimTargetAngle=null,moving=false,won=false,shot=null,swim=null,eventFlight=null,lastMine=null,lastDrum=null,lastLeaf=null,lastNet=null,lastSnake=null,snakeAttack=null,snakeRetreat=null,clock=0,last=0,particles=[],zoom=PLAY_ZOOM,exploring=false,view={s:1,x:0,y:0,w:0,h:0};
const pointers=new Map();let pinch=null,gestureBlocked=false,dragStart=null,winTime=0,winFrom=null,winTimer=null;

function cameraTarget(useAim){const s=view.s,w=view.w,h=view.h;if(useAim&&aimFrameNow){const f=aimFrameNow;return{x:f.sx-f.cx*s,y:f.sy-f.cy*s}}let fx=frog.x,fy=frog.y;if(typeof tgt!=='undefined'&&tgt&&fireMode==='target'&&!moving&&!won){fx+=(tgt.x-frog.x)*.5;fy+=(tgt.y-frog.y)*.5}return{x:w*.5-fx*s,y:h*.5-fy*s}}
// Zoom that fits the whole course (plus a margin) on screen; explore mode can zoom out this far (testing aid).
function fitZoom(){const b=bounds(),base=Math.min(view.w/400,view.h/780)*1.35;return Math.min(view.w/(b.maxX-b.minX+160),view.h/(b.maxY-b.minY+160))/base}
function fitCourse(){const b=bounds();setZoom(fitZoom());view.x=view.w/2-(b.minX+b.maxX)/2*view.s;view.y=view.h/2-(b.minY+b.maxY)/2*view.s}
// Aim cam: while you aim, the camera zooms so the frog, the aim indicator and where the shot would finish bouncing
// all fit on screen with a little room to the edges. Aiming sideways on a portrait phone zooms out further than aiming up.
let aimBoost=1,aimFrameNow=null,aimPreview=null,aimInsets={top:0,at:-1};
function baseScale(){return Math.min(view.w/400,view.h/780)*1.35}
// Marks drawn at a fixed size on screen (aim tongue, target, CPU arc) whatever the aim cam is doing.
function uiK(){return baseScale()/view.s}
function slingLands(v){
  const ang=Math.atan2(v.y,v.x),key=Math.round(ang*200)+','+Math.round(v.p*400)+','+Math.round(frog.x)+','+Math.round(frog.y),now=performance.now();
  if(aimPreview&&(aimPreview.key===key||now-aimPreview.at<60))return aimPreview.lands;
  const r=previewShot(v.p,ang);aimPreview={key,at:now,lands:r.lands};return r.lands;
}
function aimPoints(){
  if(exploring||mode==='title'||mode==='map'||moving||won||pendingLaunch||turnIntro>0||uiOpen())return null;
  const pts=[{x:frog.x,y:frog.y-liftShown}],add=q=>pts.push({x:q.x,y:q.y-liftAt(q.x,q.y)});
  if(isCpuTurn()){if(!cpuAim)return null;add(cpuAim);return{pts}}
  if(fireMode==='target'){if(!tgt||!targetReady())return null;add(tgt);const pv=shotPreview();if(pv)pv.lands.forEach(add);return{pts}}
  const v=power();if(!v||v.pull<.03)return null;
  slingLands(v).forEach(add);
  // The tongue is a fixed length on screen, so it's framed in screen pixels rather than world units.
  return{pts,tip:{ux:v.ux,uy:v.uy,len:(12+105+9*settings.indicatorWidth)*settings.indicatorSize*baseScale()}};
}
function aimFrame(){
  const a=aimPoints();if(!a)return null;
  const base=baseScale(),now=performance.now();
  if(now-aimInsets.at>500){const hud=document.querySelector('.hud');aimInsets={top:hud?Math.max(0,hud.getBoundingClientRect().bottom):0,at:now}}
  const m=Math.max(28,Math.min(view.w,view.h)*.085),frogPad=26*settings.frogSize;
  const L=m,R=view.w-m,T=Math.min(view.h*.3,aimInsets.top+m*.5),B=view.h-m;
  const f=a.pts[0];
  // Screen-space box (relative to the frog) at scale s.
  const box=s=>{let x0=-frogPad,x1=frogPad,y0=-frogPad*1.6,y1=frogPad*.6;
    for(const q of a.pts){const x=(q.x-f.x)*s,y=(q.y-f.y)*s;x0=Math.min(x0,x-14);x1=Math.max(x1,x+14);y0=Math.min(y0,y-14);y1=Math.max(y1,y+14)}
    if(a.tip){const x=a.tip.ux*a.tip.len,y=a.tip.uy*a.tip.len;x0=Math.min(x0,x-8);x1=Math.max(x1,x+8);y0=Math.min(y0,y-8);y1=Math.max(y1,y+8)}
    return{x0,x1,y0,y1}};
  const fits=s=>{const b=box(s);return b.x1-b.x0<=R-L&&b.y1-b.y0<=B-T};
  // Zoom in no closer than a comfortable close-up; zoom out as far as it takes.
  let hi=base*Math.max(zoom,.85),lo=base*.08;
  if(!fits(hi)){for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(fits(mid))lo=mid;else hi=mid}hi=lo}
  const s=hi,b=box(s);
  return{s,cx:f.x+(b.x0+b.x1)/2/s,cy:f.y+(b.y0+b.y1)/2/s,sx:(L+R)/2,sy:(T+B)/2};
}
function setZoom(next,anchorX=view.w/2,anchorY=view.h/2){
  const before={x:(anchorX-view.x)/view.s,y:(anchorY-view.y)/view.s};
  zoom=Math.max(exploring?Math.min(.25,fitZoom()):.25,Math.min(2.3,next));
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
function isleShapes(w){return w._isles||(w._isles=(w.isles||[]).map(points=>shapePoints({points})))}
function waterAt(p){return puddles.findIndex(w=>shapeContains(w,p)&&!isleShapes(w).some(i=>inPolygon(p.x,p.y,i)))}
function sandAt(p){return sands.findIndex(s=>shapeContains(s,p))}
// ----- Boss powers: every world's boss (not Tiki's) bends one rule of its world in its own favour. -----
const BOSS_POWERS={
  desert:{text:'sand traps don’t slow Sheriff Sandy down',sandImmune:true},
  // planned: polar (boss grips the ice, you slide), blacksand (lava burns and bounces you; the boss swims it like water)
};
const bossPower=id=>(BOSS_POWERS[id]||{}).text||'';
// Is the frog taking this shot a boss using a power? Only in a round of that boss's own world.
function bossHas(power){const p=typeof active==='function'?active():null;if(!p||!p.cpu||mode!=='round'||!round)return false;const b=bossOf(round.world||'tiki');return !!(b&&p.name===b.name&&(BOSS_POWERS[round.world]||{})[power])}
// Sand as it applies to whoever is shooting.
const sandHits=p=>!bossHas('sandImmune')&&sandAt(p)>=0;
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
    const dot=v.x*n.x+v.y*n.y;if(dot<0){v.x=-v.x*.6;v.y=-v.y*.6;if(!simulating)haptic()}
  }
  plateauCollide(p,v);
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

let dragNow=null;
function updateAim(dt){
  if(!aimTarget)return;
  if(dragStart&&dragNow)aimTarget={x:frog.x+(dragNow.x-dragStart.x)/view.s,y:frog.y+(dragNow.y-dragStart.y)/view.s};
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
  const p=pull**2.2,mag=(settings.minimumPower+(760-settings.minimumPower)*p)*1.29*settings.shotPower*boostMul()*powerCap();
  return{x:dx/len*mag,y:dy/len*mag,p,pull,ux:dx/len,uy:dy/len};
}
function simulate(v,duration,trace=false){simulating=true;try{return simulateRun(v,duration,trace)}finally{simulating=false}}
function simulateRun(v,duration,trace){let p={...frog},vel={x:v.x,y:v.y},points=[{...p}];const dt=1/90,n=Math.ceil(duration/dt);for(let i=0;i<n;i++){p.x+=vel.x*dt;p.y+=vel.y*dt;collision(p,vel);if(trace&&i%4===0)points.push({...p})}points.push({...p});return{p,vel,points}}
let combo=0;
const CHAIN_MAX=5;
const SOUND_FOR={drum:'drum',leaf:'whoosh',net:'boing',mine:'boom',snake:'hiss',boing:'boing',ouch:'ouch',hawk:'whoosh',whirlpool:'suck',croc:'snap','gila slide':'whoosh',scorpion:'snap',pad:'boing',orb:'pop',bug:'pop',coconut:'crack',stroke:'paddle'};
function encounterSound(label){const k=Object.keys(SOUND_FOR).find(k=>(label||'').includes(k));if(!k)return;const n=SOUND_FOR[k];if(n==='boing')SFX.boing(k==='boing');else if(n==='pop')SFX.pop(k==='bug'?0:2);else SFX[n]()}
function awardPoints(amount,label,x=frog.x,y=frog.y){
  if(mode==='map')return;
  encounterSound(label);
  // Chains: every further event in the same launch is worth more (x2, x3...). Swim strokes and penalties don't chain.
  if(amount>0&&!/stroke|totem|cup|geyser/.test(label||'')){const bug=/bug/.test(label||'');if(!bug)combo=Math.min(CHAIN_MAX,combo+1);const m=1+.5*Math.max(0,combo-1);if(m>1){const base=amount;amount=Math.round(amount*m/5)*5;label=(label||'+'+base).replace(/^\+\d+/,'+'+amount)+' ×'+m}}
  const before=points;points=Math.max(0,points+amount);
  const applied=points-before;
  document.querySelector('#points').textContent=points;
  const shown=amount<0?(applied===0?'0 points':(label||`−${-applied}`).replace(/^−\d+/,`−${-applied}`)):(label||`+${amount}`);
  const stack=pointTags.filter(t=>t.life>.75&&Math.abs(t.x-x)<60&&Math.abs(t.y-y)<60).length;
  pointTags.push({x,y:y-stack*20,life:1.3,label:shown});
}
function scoreLanding(){for(const target of targets){const d=Math.hypot(frog.x-target.x,frog.y-target.y),hi=target.gold?200:60,lo=target.gold?100:30;if(d<43)SFX.coin(d<19||target.gold);if(d<19){awardPoints(hi,'+'+hi,target.x,target.y);return}if(d<43){awardPoints(lo,'+'+lo,target.x,target.y);return}}}
function inCup(){
  if(typeof players!=='undefined'&&players.length&&!cupOpen())return false;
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
  lastMine=mine;haptic();awardPoints(30,'+30 mine',mine.x,mine.y);
  // A big blast: higher, longer in the air and a bit farther than the player's mine settings alone.
  const angle=Math.random()*Math.PI*2,distance=settings.mineDistance/view.s*1.5+70;
  const duration=settings.mineAirTime*1.4;
  explosions.push({x:mine.x,y:mine.y,at:clock,t:0,seed:Math.random()*99});
  eventFlight={kind:'mine',time:0,duration,vel:{x:Math.cos(angle)*distance/duration,y:Math.sin(angle)*distance/duration},height:0,spin:(Math.random()<.5?-1:1)*(Math.PI*3+Math.random()*Math.PI*2)/duration};
  shot=null;moving=true;hint.textContent='Boom!';
  for(let i=0;i<30;i++){const a=i*Math.PI*2/30,s=80+Math.random()*190;particles.push({x:mine.x,y:mine.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*OVAL,life:.5+Math.random()*.5,color:i%3?'#ffb353':i%2?'#ff6589':'#fff1b8'})}
  return true;
}
// Mine / TNT explosions: a flash, a fireball that swells and fades into rising smoke, a shockwave ring
// across the ground, a scorch mark and debris flung up and out. Purely visual; each lasts EXPLODE_T seconds.
let explosions=[];const EXPLODE_T=1.6;
function drawExplosions(){
  if(!explosions.length)return;
  explosions=explosions.filter(e=>(e.t=clock-e.at)<EXPLODE_T);
  for(const e of explosions){const t=e.t,L=liftAt(e.x,e.y),r=rng(Math.floor(e.seed*1e4)+3);
    ctx.save();ctx.translate(e.x,e.y-L);
    // scorch + shockwave on the ground
    ctx.save();ctx.scale(1,OVAL);
    ctx.globalAlpha=Math.min(1,(EXPLODE_T-t)/.6)*.55;circle(0,0,38,'#1a0c04');
    if(t<.5){const u=t/.5;ctx.globalAlpha=1-u;ctx.beginPath();ctx.arc(0,0,30+u*170,0,Math.PI*2);ctx.strokeStyle='#fff1b8';ctx.lineWidth=10*(1-u)+2;ctx.shadowColor='#ffb353';ctx.shadowBlur=18;ctx.stroke()}
    ctx.restore();
    // white flash
    if(t<.14){ctx.globalAlpha=1-t/.14;circle(0,-20,110,'rgba(255,250,220,.9)',40)}
    // fireball: swells fast, rises a little, cools from yellow to red to smoke
    const fu=Math.min(1,t/.9);
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2+e.seed,d=(14+r()*22)*Math.min(1,t/.18),rise=-30-90*fu-r()*30*fu,R=(26+r()*20)*(t<.18?t/.18:1)*(1+.5*fu);
      const x=Math.cos(a)*d,y=Math.sin(a)*d*.6+rise;
      if(fu<1){ctx.globalAlpha=(1-fu)*.95;circle(x,y,R,fu<.3?'#ffe27a':fu<.6?'#ff8a2a':'#d8341e',18)}
      // smoke takes over as the fire cools
      ctx.globalAlpha=Math.max(0,Math.min(1,(t-.25)/.4))*Math.max(0,(EXPLODE_T-t)/(EXPLODE_T-.6))*.35;circle(x*1.1,y-40*fu-20*Math.max(0,t-.9),R*.95,'#9a8470')}
    if(t<.35){ctx.globalAlpha=1-t/.35;circle(0,-30*fu-10,24+40*(t/.35),'#fff6dc',30)}
    // debris: keg staves and rocks thrown up and out, falling back
    for(let i=0;i<12;i++){const a=r()*Math.PI*2,sp=90+r()*170,up=180+r()*220,tt=Math.min(t,1.1),x=Math.cos(a)*sp*tt,y=Math.sin(a)*sp*tt*OVAL-(up*tt-260*tt*tt);
      if(y>Math.sin(a)*sp*tt*OVAL+2)continue;
      ctx.globalAlpha=Math.min(1,(1.1-t)*4);ctx.save();ctx.translate(x,Math.min(y,0));ctx.rotate(t*12*(i%2?1:-1)+i);ctx.fillStyle=i%3?'#7a4216':'#3a2a1a';ctx.fillRect(-4,-1.5,8,3);ctx.restore()}
    ctx.restore()}
  ctx.globalAlpha=1;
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
  lastDrum=drum;drum.hitAt=clock;heading=drum.angle+Math.PI/2;awardPoints(30,'+30 drum',drum.x,drum.y);playDrum();haptic();
  const duration=.95,distance=330;
  eventFlight={kind:'drum',wait:.45,time:0,duration,vel:{x:Math.cos(drum.angle)*distance/duration,y:Math.sin(drum.angle)*distance/duration},height:0,spin:0};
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
  lastLeaf=leaf;leaf.hitAt=clock;haptic();heading=leaf.angle+Math.PI/2;awardPoints(30,'+30 leaf',leaf.x,leaf.y);
  const duration=.95,distance=330;
  eventFlight={kind:'leaf',wait:.5,time:0,duration,vel:{x:Math.cos(leaf.angle)*distance/duration,y:Math.sin(leaf.angle)*distance/duration},height:0,spin:0};
  shot=null;moving=true;hint.textContent='Leaf fling!';
  for(let i=0;i<9;i++){const a=leaf.angle+(i-4)*.18;particles.push({x:leaf.x,y:leaf.y,vx:Math.cos(a)*(60+i*4),vy:Math.sin(a)*(60+i*4),life:.5,color:'#ffb26b'})}
  return true;
}
function triggerNet(velocity){
  const net=nets.find(n=>n!==lastNet&&Math.hypot(frog.x-n.x,frog.y-n.y)<=n.r+6*settings.frogSize);
  if(!net)return false;
  const speed=Math.hypot(velocity.x,velocity.y);
  if(speed<.01)return false;
  lastNet=net;net.hitAt=clock;haptic();const np=net.r<30?60:net.r<40?30:20;awardPoints(np,`+${np} net`,net.x,net.y);
  const dx=velocity.x/speed,dy=velocity.y/speed,duration=.85,distance=net.r<30?340:net.r<40?270:210;
  heading=Math.atan2(dy,dx)+Math.PI/2;
  eventFlight={kind:'net',wait:.35,time:0,duration,vel:{x:dx*distance/duration,y:dy*distance/duration},height:0,spin:0};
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
  lastSnake=patch;haptic();awardPoints(-50,'−50 snake',patch.x,patch.y);
  snakeAttack={patch,from:{...frog},time:0};shot=null;eventFlight=null;moving=true;hint.textContent='Snake!';
  return true;
}
function triggerSand(){
  if(sandAt(frog)<0)return false;
  if(bossHas('sandImmune')){if(!active().sandTold){active().sandTold=true;toast(`${active().name} strolls right through the sand`)}return false}
  awardPoints(-30,'−30 sand');haptic();
  shot=null;eventFlight=null;moving=false;hint.textContent='Stuck in sand · shots have quarter power.';
  for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*55,vy:(Math.random()-.5)*45,life:.5,color:'#e4c58e'});
  return true;
}
// Shots wait a beat: the camera moves in on the frog first, then it jumps, and the camera rides along.
let pendingLaunch=null;const LAUNCH_BEAT=1.1;
function launch(override){const v=override||power();if(!v||v.pull<=0||pendingLaunch)return;if(mode==='map'&&!override){const l=Math.hypot(v.x,v.y)||1;mapAim={ux:v.x/l,uy:v.y/l,r:maxRange()*.6}}pendingLaunch={v,t:LAUNCH_BEAT};heading=Math.atan2(v.y,v.x)+Math.PI/2;moving=true;aim=null;aimTarget=null;aimAngle=null;dragStart=null;if(mode!=='map')cineHold=1}
function releaseLaunch(dt){if(!pendingLaunch)return;pendingLaunch.t-=dt;if(pendingLaunch.t>0)return;const v=pendingLaunch.v;pendingLaunch=null;moving=false;for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2;particles.push({x:frog.x,y:frog.y+4,vx:Math.cos(a)*70,vy:Math.sin(a)*35,life:.45,color:'rgba(200,255,233,.7)'})}launchNow(v)}
function launchNow(override){const v=override;if(!v||v.pull<=0)return;if(mode==='map')body.classList.add('map-played');purpleRun=null;SFX.launch();flightBase=elevAt(frog);climbCap=flightBase+2;snackHops=0;aim=null;aimTarget=null;aimAngle=null;lastShroom=null;lastGeyser=null;lastMine=null;lastDrum=null;lastLeaf=null;lastNet=null;lastSnake=null;lastHawk=null;padTrail=[];whirlTrip=null;lastCroc=null;lastWhirl=null;lastGila=null;lastScorp=null;heading=Math.atan2(v.y,v.x)+Math.PI/2;combo=0;strokes++;strokesEl.textContent=strokes;haptic(true);moving=true;const speed=settings.flightSpeed;shot={phase:0,time:0,vel:{x:v.x*speed,y:v.y*speed},duration:(.25+.45*Math.sqrt(v.p))/speed,strength:v.p,height:0,maxPhase:v.pull<=.2?0:v.pull<.5?1:2,flightSpeed:speed,boost:useBoost()};hint.textContent='Hop, hop, hop…';}
// While aiming, the frog turns to face where it's aimed (slingshot tongue, target, or the computer's pick), spinning
// smoothly the short way round rather than snapping.
let faceAngle=0;
function aimHeading(){
  if(moving||won||exploring||mode==='title')return null;
  if(isCpuTurn()){if(!cpuAim)return null;const dx=cpuAim.x-frog.x,dy=cpuAim.y-frog.y;return Math.hypot(dx,dy)>4?Math.atan2(dy,dx)+Math.PI/2:null}
  if(fireMode==='target'){if(!tgt||!targetReady())return null;const dx=tgt.x-frog.x,dy=tgt.y-frog.y;return Math.hypot(dx,dy)>4?Math.atan2(dy,dx)+Math.PI/2:null}
  const v=aim&&power();return v?Math.atan2(v.y,v.x)+Math.PI/2:null;
}
function turnFrog(dt){
  const want=aimHeading();if(want!==null)heading=want;
  if(moving||turnIntro>0){faceAngle=heading;return}
  const d=Math.atan2(Math.sin(heading-faceAngle),Math.cos(heading-faceAngle));
  faceAngle=Math.abs(d)<.002?heading:faceAngle+d*(1-Math.exp(-dt*10));
}
function update(dt){
  releaseLaunch(dt);turnFrog(dt);
  {const want=plats().length?elevAt(frog)*LIFT:0;liftShown+=(want-liftShown)*(1-Math.exp(-dt*(want>liftShown?14:9)))}
  clock+=dt;
  if(snakeRetreat){snakeRetreat.time+=dt;if(snakeRetreat.time>=.48)snakeRetreat=null}
  if(whirlTrip){stepWhirl(dt)}
  else if(snakeAttack){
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
    if(blast.wait>0){blast.wait=Math.max(0,blast.wait-dt);if(blast.kind==='scorp')scorpHold(blast)}else{
    const steps=Math.max(1,Math.ceil(dt*100)),step=dt/steps;
    for(let i=0;i<steps;i++){
      frog.x+=blast.vel.x*step;frog.y+=blast.vel.y*step;
      climbCap=99;if(blast.kind!=='hawk')collision(frog,blast.vel);
    }
    blast.time=Math.min(blast.duration,blast.time+dt);
    if(blast.kind==='devil')devilUpdate(blast);
    else if(blast.kind==='gila')gilaUpdate(blast);
    else if(blast.kind==='geyser'){blast.height=geyserHeight(blast);if(!blast.tossT&&blast.time>=blast.duration-GEYSER_FALL)geyserToss(blast);
      // +10 for every full second up on the water.
      while(blast.secs<Math.floor(Math.min(blast.time,blast.hold+.35))){blast.secs++;awardPoints(10,'+10 geyser',frog.x,frog.y-liftShown-blast.height*settings.frogSize-30);const tg=pointTags[pointTags.length-1];if(tg)tg._l=1;SFX.coin(false)}
    }else
    blast.height=(blast.kind==='hawk'?300:blast.kind==='pad'?45:blast.kind==='whirl'?120:blast.kind==='croc'?140:blast.kind==='mine'?360:blast.kind==='drum'?180:blast.kind==='net'?170:blast.kind==='snack'?50:blast.kind==='purple'?55:blast.kind==='climb'?60:150)*Math.sin(Math.PI*blast.time/blast.duration);
    if(blast.time>=blast.duration){
      eventFlight=null;
      if(blast.kind==='snack')SFX.buzzOff();flightBase=0;settleTerrain();
      if(inCup()){moving=false;win()}
      else{
        const landingWater=waterAt(frog);
        if(landingWater<0)SFX.land(sandAt(frog)>=0,1);
        if(landingWater>=0)landOnWater(blast.vel,landingWater);
        else if(!triggerSand()&&!triggerThorns()&&!triggerGeyser()&&!triggerDevil()&&!triggerGila()&&!triggerScorpion()&&!triggerPurple()&&!triggerShroom()&&!triggerHawk()&&!triggerMine()&&!triggerDrum()&&!triggerLeaf()&&!triggerNet(blast.vel)&&!triggerSnake()){scoreLanding();if(!trySnack()){moving=false;hint.textContent='Drag back anywhere, then release to jump.'}}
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
    }else if(swim.ocean){
      // Always swimming forward; an invisible joystick (drag anywhere) only steers, turning smoothly toward the drag.
      if(joy&&Math.hypot(joy.x-joy.x0,joy.y-joy.y0)>8){const want=Math.atan2(joy.y-joy.y0,joy.x-joy.x0),cur=Math.atan2(swim.dy,swim.dx);let d=want-cur;d=Math.atan2(Math.sin(d),Math.cos(d));const a=cur+Math.max(-4.5*dt,Math.min(4.5*dt,d));swim.dx=Math.cos(a);swim.dy=Math.sin(a)}
      heading=Math.atan2(swim.dy,swim.dx)+Math.PI/2;
      {swim.time=(swim.time+dt)%.75;const sp=60+150*swimExtension(swim.time),nx=frog.x+swim.dx*sp*dt,ny=frog.y+swim.dy*sp*dt;
        if(elevAt({x:nx,y:ny})>0){
          // Reached the cliff: one hop back up onto the island.
          const dur=.5;swim=null;SFX.launch();haptic();
          eventFlight={kind:'climb',wait:.05,time:0,duration:dur,vel:{x:(nx-frog.x)/Math.hypot(nx-frog.x,ny-frog.y)*80/dur,y:(ny-frog.y)/Math.hypot(nx-frog.x,ny-frog.y)*80/dur},height:0,spin:0};
          hint.textContent='Back on the island!';
        }else if(inside(nx,ny)){frog.x=nx;frog.y=ny}else{swim.dx=-swim.dx;swim.dy=-swim.dy}}
    }else{
      // Breaststroke: continuous glide, with a faster push and slower tucked recovery.
      const steps=Math.max(1,Math.ceil(dt*100)),step=dt/steps;
      for(let i=0;i<steps;i++){
        const completedStroke=swim.time+step>=.75;
        swim.time=(swim.time+step)%.75;
        const extension=swimExtension(swim.time),speed=105+255*extension;
        frog.x+=swim.dx*speed*step;frog.y+=swim.dy*speed*step;
        if(tryCroc(swim.dx,swim.dy)||tryWhirl())break;
        if(waterAt(frog)!==swim.index){swim.phase='shore';swim.time=.18;break}
        if(completedStroke)awardPoints(10,'+10 stroke');
      }
    }
  }else if(shot){
    if(shot.landed){
      shot.pause-=dt;
      if(shot.pause<=0){
        const previous=shot.phase;
        shot.phase++;flightBase=elevAt(frog);climbCap=flightBase+1;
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
        if(mode==='map'&&landingProgress>.93){const w=mapCupNear(19*settings.cupSize*MAP_CUP+3*settings.frogSize);if(w){shot.height=0;shot=null;mapCupIn(w);break}}
      }
      if(shot){
        shot.height=(hop===0?105*settings.hopHeight:hop===1?32:12)*Math.sqrt(shot.strength)*Math.sin(Math.PI*prog);
        if(prog>.5&&prog<1&&triggerGila(shot.height)){}else
        if(prog>=1){
          shot.height=0;settleTerrain();
          const landingWater=waterAt(frog);
          if(landingWater<0)SFX.land(sandAt(frog)>=0,hop);
          if(landingWater>=0)landOnWater(shot.vel,landingWater);
          else if(triggerSand()||triggerThorns()||triggerGeyser()||triggerDevil()||triggerGila()||triggerScorpion()||triggerPurple()||triggerShroom()||triggerHawk()||triggerMine()||triggerDrum()||triggerLeaf()||triggerNet(shot.vel)||triggerSnake()){
            // A course event replaces this hop before ordinary bounce resolution.
          }else{
          for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,life:.5,color:hop===0?'#b6ff3b':'#ff4fa8'});
          if(hop<shot.maxPhase){shot.landed=true;shot.pause=.14}
          else{scoreLanding();shot=null;const mc=mode==='map'&&mapCupNear(LIP*MAP_CUP);if(mc)mapCupIn(mc);else if(cupOpen()&&Math.hypot(frog.x-hole.x,frog.y-hole.y)<LIP){moving=false;win()}else if(!trySnack()){moving=false;hint.textContent='Drag back anywhere, then release to jump.'}}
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
  liftFx();
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0);
  for(const tag of pointTags){tag.life-=dt;tag.y-=dt*25}pointTags=pointTags.filter(tag=>tag.life>0);
  // Cinematic framing: when something happens to the frog, the camera moves in; it eases back out a beat after things settle.
  const cine=!exploring&&mode!=='title'&&mode!=='map'&&!!(pendingLaunch||shot||eventFlight||swim||snakeAttack||whirlTrip);
  cineHold=cine?.9:Math.max(0,cineHold-dt);
  aimFrameNow=aimFrame();
  if(!exploring){const want=cineHold>0?Math.max(CINE_ZOOM,CINE_ABS/zoom):1,old=view.s;camBoost+=(want-camBoost)*(1-Math.exp(-dt*(want>camBoost?5:1.8)));
    const aimWant=aimFrameNow?aimFrameNow.s/(baseScale()*zoom*camBoost):1;aimBoost+=(aimWant-aimBoost)*(1-Math.exp(-dt*(aimFrameNow?3.6:2.4)));
    const next=baseScale()*zoom*camBoost*aimBoost;if(Math.abs(next-old)>1e-4){const cx=(view.w/2-view.x)/old,cy=(view.h/2-view.y)/old;view.s=next;view.x=view.w/2-cx*next;view.y=view.h/2-cy*next}}
  const target=cameraTarget(true),ease=1-Math.exp(-dt*(turnIntro>0?1.7:shot||swim||eventFlight||snakeAttack?4.2:4.6));
  if(!exploring){view.x+=(target.x-view.x)*ease;view.y+=(target.y-view.y)*ease;}
}
let camBoost=1,cineHold=0;const CINE_ZOOM=1.4,CINE_ABS=1.0;
function win(){
  SFX.cup();
  won=true;winTime=0;winFrom={...frog};haptic(true);
  clearTimeout(winTimer);holedOut();
}
function reset(){
  pendingLaunch=null;
  if(typeof tgt!=='undefined'){tgt=null;tgtPhase='aim';tap=null}
  clearTimeout(winTimer);winTimer=null;winTime=0;winFrom=null;
  combo=0;frog={...start};heading=0;strokes=0;points=0;pointTags=[];strokesEl.textContent='0';document.querySelector('#points').textContent='0';
  shot=null;swim=null;eventFlight=null;lastShroom=null;lastGeyser=null;lastMine=null;lastDrum=null;lastLeaf=null;lastNet=null;lastSnake=null;lastHawk=null;padTrail=[];whirlTrip=null;lastCroc=null;lastWhirl=null;lastGila=null;lastScorp=null;snakeAttack=null;snakeRetreat=null;aim=null;aimTarget=null;aimAngle=null;dragStart=null;moving=false;won=false;particles=[];explosions=[];
  Object.assign(view,cameraTarget());
  hint.textContent=exploring?'Drag to explore · pinch to zoom.':'Drag back anywhere, then release to jump.';
}
// ===== Rounds, players, totems and the computer =====
// A round is four holes. Each hole: light 3 tiki totems to open the cup, then hole out.
// Hole score = points + 10 per stroke under par (−10 per stroke over). Highest total over 4 holes wins.
const ROUND_KEY='glow-frog-round2',BEST_KEY='glow-frog-best-score',HOLE_BEST_KEY='glow-frog-hole-best2',SETUP_KEY='glow-frog-setup';
const $=id=>document.getElementById(id),body=document.body;
let mode='title',round=null,attract=null,bannerTimer=null;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function uiOpen(){return mode==='title'||!!document.querySelector('.screen:not(.hidden)')||!menuPanel.classList.contains('hidden')||!settingsPanel.classList.contains('hidden')}
function openScreen(id){for(const el of document.querySelectorAll('.screen'))el.classList.toggle('hidden',el.id!==id)}
function closeScreens(){for(const el of document.querySelectorAll('.screen'))el.classList.add('hidden')}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('.screen').classList.add('hidden');
const toPar=n=>n===0?'E':(n>0?'+':'')+n,sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
function resultWord(s,par){if(s===1)return 'Frog in one!';const d=s-par;return d<=-3?'Albatross!':d===-2?'Eagle!':d===-1?'Birdie!':d===0?'Par':d===1?'Bogey':d===2?'Double bogey':'+'+d}
const LIP=30,FREE_SHOTS=8,CUP=1000,HOLE_IN_ONE=1500,CUP_DECAY=100;
// Hole score = encounter points + cup reward. No par. A frog-in on shot 1 is worth 1500, shots 2-8 are worth 1000,
// then the cup drops 100 for every shot after the 8th. When it would be worth nothing, the hole is over for that player.
let firstFinish=null;
const holeScore=r=>r.p+(r.cup||0);
// Cup value for a frog-in on shot n. Any frog-in on shot 1 is a hole-in-one (1500 in all), even after someone else's.
function cupValue(n){if(n===1)return HOLE_IN_ONE;return Math.max(0,CUP-CUP_DECAY*Math.max(0,n-FREE_SHOTS))}
// Final order: most points; tie broken by fewest total shots; still level = shared win.
function roundShots(p){return (p.card||[]).reduce((a,r)=>a+(r?r.s:0),0)}
function standings(list){const r=list.map((p,i)=>({p,i,t:roundTotal(p),s:roundShots(p)})).sort((a,b)=>b.t-a.t||a.s-b.s);const w=r.filter(x=>x.t===r[0].t&&x.s===r[0].s);return {ranked:r,winners:w,tie:w.length>1}}
// --- Players ---
const SKINS=[
  {body:'#b6ff3b',limb:'#8fe02a',limbDark:'#74c41c',bump:'#e2ff9a',eye:'#120a22',dot:'#b6ff3b'},
  {body:'#ff6fbf',limb:'#e9479f',limbDark:'#c93184',bump:'#ffc2e3',eye:'#120a22',dot:'#ff6fbf'},
  {body:'#ffa23a',limb:'#f07f12',limbDark:'#cc6406',bump:'#ffd7a3',eye:'#120a22',dot:'#ffa23a'},
  {body:'#7fdcff',limb:'#4bbde8',limbDark:'#2f9cc8',bump:'#cdf1ff',eye:'#120a22',dot:'#7fdcff'},
  // World bosses (index 4+): placeholder looks until each gets its signature design.
  {body:'#2fe6c8',limb:'#1fbfa5',limbDark:'#139c86',bump:'#b9fff1',eye:'#120a22',dot:'#2fe6c8',acc:'lei'},
  {body:'#e8b35a',limb:'#cf933a',limbDark:'#a8722a',bump:'#ffe2ad',eye:'#120a22',dot:'#e8b35a',acc:'hat'},
  {body:'#3a3446',limb:'#2a2534',limbDark:'#1c1824',bump:'#ff6a3a',eye:'#ffcf9a',dot:'#ff6a3a',acc:'ember'},
  {body:'#c9763a',limb:'#a95e2a',limbDark:'#874820',bump:'#f2c08f',eye:'#120a22',dot:'#c9763a',acc:'cap-shroom'},
  {body:'#bfe8ff',limb:'#93cfee',limbDark:'#6fb2d8',bump:'#ffffff',eye:'#120a22',dot:'#bfe8ff',acc:'beanie'},
  {body:'#5fae5a',limb:'#4a9246',limbDark:'#377535',bump:'#b8e6a8',eye:'#120a22',dot:'#5fae5a',acc:'flatcap'},
  {body:'#7d6bff',limb:'#6352e0',limbDark:'#4a3bbf',bump:'#cfc6ff',eye:'#120a22',dot:'#7d6bff',acc:'pirate'}];
// The frog collection: you start with Glow; beat a world's boss (win the round against them) to win their frog.
const FROGS=[{id:'glow',name:'Glow',skin:0,blurb:'Your starter frog.'},
  {id:'kahuna',name:'King Kahuna',skin:4,world:'tiki'},{id:'sandy',name:'Sheriff Sandy',skin:5,world:'desert'},{id:'ember',name:'Ember',skin:6,world:'blacksand'},
  {id:'morel',name:'Old Morel',skin:7,world:'mushroom'},{id:'frostbite',name:'Frostbite',skin:8,world:'polar'},{id:'fergus',name:'Fergus',skin:9,world:'cliffs'},{id:'croak',name:'Cap\u2019n Croak',skin:10,world:'pirates'}];
const FROGS_KEY='glow-frog-frogs',ME_KEY='glow-frog-me';
const ownedFrogs=()=>{const o=load(FROGS_KEY,['glow']);return o.includes('glow')?o:['glow',...o]};
const myFrog=()=>{const id=load(ME_KEY,'glow');return FROGS.find(f=>f.id===id&&ownedFrogs().includes(id))||FROGS[0]};
const mySkin=()=>myFrog().skin;
const bossOf=worldId=>FROGS.find(f=>f.world===worldId);
let selectedWorld='tiki';
const CPU_NAMES=['Moss','Bongo','Kiki'];

let lastSeen=null,players=[],turnIdx=0,turnWait=0,wasMoving=false,cpu=null,cpuAim=null,toastTimer=null;
const active=()=>players[turnIdx];
const segD=(t,a,b)=>{if(Math.hypot(b.x-a.x,b.y-a.y)<.01)return Math.hypot(t.x-a.x,t.y-a.y);const c=closest(t.x,t.y,a,b);return Math.hypot(c.x-t.x,c.y-t.y)};
const isCpuTurn=()=>mode!=='title'&&!!active()?.cpu;
function setSkin(i){Object.assign(FROG,SKINS[i]||SKINS[0])}
function makePlayers(cfg){const boss=bossOf(selectedWorld);return [{name:'You',cpu:false,skin:mySkin(),card:[]},...Array.from({length:Math.min(1,cfg.cpus|0)},(_,i)=>({name:boss?boss.name:CPU_NAMES[i],cpu:true,skin:boss?boss.skin:i+1,level:cfg.level,card:[]}))]}
// --- Totems ---
const TOTEMS_ON=false;
function totemSpots(L){
  if(!TOTEMS_ON)return [];
  if(L._totems)return L._totems;
  if(L.totems)return L._totems=L.totems.map(([x,y])=>({x,y}));
  // Auto: three spots spread along the hole, alternating sides of the straight line, away from hazards.
  const sx=L.start.x,sy=L.start.y,hx=L.hole.x,hy=L.hole.y,dx=hx-sx,dy=hy-sy,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,out=[];
  const ok=(x,y)=>inside(x,y)&&edgeDistance(course,x,y)>90&&waterAt({x,y})<0&&sandAt({x,y})<0&&!barriers.some(q=>{const c=closest(x,y,q.a,q.b);return Math.hypot(x-c.x,y-c.y)<q.r+50});
  const b=bounds();[[.22,1],[.5,-1],[.76,1]].forEach(([t,side])=>{let best=null,bv=-1;
    for(let y=b.minY;y<b.maxY;y+=50)for(let x=b.minX;x<b.maxX;x+=50){const px=x-sx,py=y-sy,along=(px*ux+py*uy)/len,perp=(px*-uy+py*ux)*side;if(Math.abs(along-t)>.1||!ok(x,y))continue;const v=Math.min(perp,420)-Math.abs(along-t)*400;if(v>bv){bv=v;best={x,y}}}
    out.push(best||{x:sx+dx*t,y:sy+dy*t})});
  return L._totems=out;
}
const totems=()=>totemSpots(levels[levelIndex]);
function cupOpen(p=active()){return !TOTEMS_ON||!p||p.lit.every(Boolean)}
function checkTotems(){
  const p=active();if(!p||won||mode==='title')return;
  const from=lastSeen||frog;lastSeen={...frog};
  if(moving){eatBugs(from);popOrbs(from)}
  totems().forEach((t,i)=>{if(p.lit[i])return;if(segD(t,from,frog)<34){p.lit[i]=true;const n=p.lit.filter(Boolean).length;awardPoints(5,`+5 totem ${n}/3`,t.x,t.y-70);haptic(true);
    for(let k=0;k<18;k++)particles.push({x:t.x,y:t.y-60,vx:(Math.random()-.5)*160,vy:(Math.random()-.8)*140,life:.8,color:k%2?PAL.orange:PAL.lime});
    if(n===3){pointTags.push({x:hole.x,y:hole.y-40,life:1.8,label:'Cup open!'});if(!p.cpu)toast('Cup open!')}
    updateHud()}});
}
function drawTotem(t,i){
  const lit=!!active()?.lit[i],k=1;
  ctx.save();ctx.translate(t.x,t.y);
  ctx.beginPath();ctx.ellipse(0,0,34,34*OVAL,0,0,Math.PI*2);
  if(lit){ctx.fillStyle='rgba(255,122,26,.18)';ctx.fill()}else{ctx.setLineDash([5,6]);ctx.lineWidth=2;ctx.strokeStyle='rgba(61,255,176,.55)';ctx.stroke();ctx.setLineDash([])}
  ctx.beginPath();ctx.ellipse(0,0,15,15*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(4,2,12,.55)';ctx.fill();
  const wood=lit?'#4a2a5e':'#30245a',carve=lit?PAL.orange:'#5a4b92',eye=lit?PAL.lime:'#3dffb0';
  // Three stacked faces.
  for(let f=0;f<3;f++){const y0=-f*26-4,w=13-f*.6;
    ctx.beginPath();ctx.moveTo(-w,y0);ctx.lineTo(-w-1,y0-24);ctx.quadraticCurveTo(0,y0-29,w+1,y0-24);ctx.lineTo(w,y0);ctx.closePath();ctx.fillStyle=wood;ctx.fill();
    ctx.fillStyle=carve;ctx.fillRect(-w+2,y0-20,2*w-4,3);
    for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*5,y0-14,3.4,2.6,0,0,Math.PI*2);ctx.fillStyle=eye;ctx.globalAlpha=lit?1:.55;ctx.shadowColor=eye;ctx.shadowBlur=lit?10:5;ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1}
    ctx.beginPath();ctx.moveTo(-6,y0-6);ctx.quadraticCurveTo(0,y0-1,6,y0-6);ctx.lineWidth=2.4;ctx.strokeStyle=carve;ctx.stroke()}
  if(lit){const f=Math.sin(clock*9+i)*2;ctx.beginPath();ctx.moveTo(-6,-82);ctx.quadraticCurveTo(-7,-94,0,-106+f);ctx.quadraticCurveTo(7,-94,6,-82);ctx.closePath();ctx.fillStyle=PAL.orange;ctx.shadowColor=PAL.orange;ctx.shadowBlur=16;ctx.fill();ctx.shadowBlur=0;
    ctx.beginPath();ctx.moveTo(-3,-83);ctx.quadraticCurveTo(0,-92,0,-97+f);ctx.quadraticCurveTo(3,-90,3,-83);ctx.fillStyle='#ffe3a0';ctx.fill()}
  else{ctx.font='600 13px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle='rgba(200,255,233,.8)';ctx.fillText(String(i+1),0,-86)}
  ctx.restore();
}
function drawCupLid(){
  if(cupOpen())return;
  ctx.save();ctx.translate(hole.x,hole.y);ctx.scale(settings.cupSize,settings.cupSize*OVAL);
  circle(0,0,21,'#2a1f45');ctx.lineWidth=2.5;ctx.strokeStyle='#6d5fa0';ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3,on=active().lit[i];circle(Math.cos(a)*10,Math.sin(a)*10,3.6,on?PAL.orange:'#4b3d78',on?8:0)}
  ctx.restore();
}
// --- HUD ---
function updateHud(){
  const p=active();if(!p)return;
  const multi=players.length>1;
  $('who').classList.toggle('hidden',!multi);if(multi){$('who').textContent=p.cpu?`${p.name}'s turn`:'Your turn';$('who').style.color=SKINS[p.skin].dot}
  $('pips').classList.toggle('hidden',!TOTEMS_ON);$('pips').innerHTML=p.lit.map(l=>`<i class="${l?'on':''}"></i>`).join('');
  $('cupv').textContent=p.done?(p.cup||0):cupValue(strokes+1);$('par').textContent=strokes<FREE_SHOTS?`/ ${FREE_SHOTS}`:'shots';
  const L=levels[levelIndex],board=$('board');
  board.classList.toggle('hidden',!multi);
  if(multi)board.innerHTML=players.map((q,i)=>{const live=i===turnIdx?{s:strokes,p:points}:{s:q.strokes,p:q.points},tot=roundTotal(q)+live.p+(q.done?q.cup||0:0);return `<div class="${i===turnIdx?'now':''}${q.done?' done':''}"><i style="background:${SKINS[q.skin].dot}"></i>${q.name}<b>${tot}</b></div>`}).join('');
}
// Turn hand-off: a card names whose turn it is while the camera glides over to their frog; nobody can shoot until it clears.
let turnIntro=0;const TURN_INTRO=2.0;
function announceTurn(p){
  SFX.turn();
  turnIntro=TURN_INTRO;const c=$('turn-card');
  c.querySelector('.dot').style.background=SKINS[p.skin].dot;c.querySelector('.who').textContent=p.cpu?`${p.name}'s turn`:'Your turn';
  c.querySelector('.sub').textContent=`${roundTotal(p)+(p.points||0)} points · shot ${(p.strokes||0)+1}`;
  c.classList.add('show');setTimeout(()=>c.classList.remove('show'),(TURN_INTRO-.3)*1000);
}
function toast(text){const t=$('turn-toast');t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),1400)}
function roundTotal(p){return (p.card||[]).reduce((a,r)=>a+(r?holeScore(r):0),0)}
// --- Turns ---
function stashPlayer(p){p.frog={...frog};p.heading=heading;p.strokes=strokes;p.points=points}
function loadPlayer(i){
  turnIdx=i;const p=players[i];
  frog={...p.frog};heading=p.heading||0;strokes=p.strokes;points=p.points;combo=0;
  shot=null;swim=null;eventFlight=null;lastShroom=null;lastGeyser=null;lastMine=null;lastDrum=null;lastLeaf=null;lastNet=null;lastSnake=null;lastHawk=null;padTrail=[];whirlTrip=null;lastCroc=null;lastWhirl=null;lastGila=null;lastScorp=null;snakeAttack=null;snakeRetreat=null;aim=null;aimTarget=null;aimAngle=null;dragStart=null;moving=false;won=false;winFrom=null;
  tgt=null;tgtPhase='aim';tap=null;cpu=null;cpuAim=null;wasMoving=false;lastSeen=null;pendingLaunch=null;
  strokesEl.textContent=strokes;$('points').textContent=points;setSkin(p.skin);updateHud();
}
function setupPlayers(){
  firstFinish=null;
  const n=players.length;
  players.forEach((p,i)=>{p.frog={x:start.x+(i-(n-1)/2)*26,y:start.y+(i%2)*10};p.heading=0;p.strokes=0;p.points=0;p.lit=[false,false,false];p.cup=0;p.done=false;p.traps=[];p.expect=null;p.visits=[{x:p.frog.x,y:p.frog.y}];p.picked=false;p.boost=null;p.dizzy=false;p.dizzyNext=false});
  loadPlayer(0);turnIntro=0;
}
function nextTurn(){
  stashPlayer(active());
  for(let k=1;k<=players.length;k++){const i=(turnIdx+k)%players.length;if(!players[i].done){const changed=i!==turnIdx;loadPlayer(i);if(changed&&players.length>1)announceTurn(players[i]);return}}
  holeFinished();
}
function shotEnded(){
  if(mode==='map'){mapShotEnded();return}
  triggerCoconut();boostLanded();
  const p=active();(p.visits||(p.visits=[])).push({x:frog.x,y:frog.y});
  if(p.cpu&&p.expect){const now=navField(p.expect.goal)(frog.x,frog.y),was=navField(p.expect.goal)(p.expect.land.x,p.expect.land.y);if(now>was+450)(p.traps||(p.traps=[])).push(p.expect.land);p.expect=null}
  if(!p.done&&cupValue(strokes+1)<=0){p.done=true;p.picked=true;p.cup=0;pointTags.push({x:frog.x,y:frog.y-30,life:1.6,label:'Cup is empty'})}
  else if(!p.done&&!p.cpu&&strokes===FREE_SHOTS)setTimeout(()=>toast('Cup now drops 100 a shot'),400);
  turnWait=1.4;
}
function holedOut(){const p=active();p.done=true;p.cup=cupValue(strokes);
  pointTags.push({x:hole.x,y:hole.y-50,life:1.8,label:(strokes===1?'Hole in one! +':'Frog-in! +')+p.cup});
  if(firstFinish===null){firstFinish=strokes;if(players.length>1&&players.some(q=>!q.done))setTimeout(()=>toast(`${p.cpu?p.name:'You'} frogged in`),300)}
  stashPlayer(p);setTimeout(()=>{if(mode==='title')return;if(players.every(p=>p.done))holeFinished();else nextTurn()},1300)}
function turnStep(dt){
  if(mode==='title'||!players.length)return;
  checkTotems();
  if(wasMoving&&!moving&&!won)shotEnded();
  wasMoving=moving;
  if(turnWait>0){turnWait-=dt;if(turnWait<=0){turnWait=0;nextTurn()}return}
  if(turnIntro>0){turnIntro-=dt;return}
  if(isCpuTurn()&&!moving&&!won&&!uiOpen())cpuStep(dt);
  if(!moving)updateHud();
}
// --- Computer player: tries a fan of shots in a quick physics preview and picks the best, with aim error by level ---
const CPU_METER={easy:{perfect:.3,spread:.4,ang:.015},normal:{perfect:.5,spread:.22,ang:.007},hard:{perfect:.72,spread:.12,ang:.003}};
const CPU_LEVELS={easy:{ang:.09,pow:.13,pick:2},normal:{ang:.035,pow:.05,pick:1},hard:{ang:.012,pow:.02,pick:1}};
function previewShot(p,ang){
  const speed=settings.flightSpeed,mag=shotMag(p),pull=Math.pow(p,1/2.2),maxPhase=pull<=.2?0:pull<.5?1:2,save={...frog},capSave=climbCap;climbCap=elevAt(frog)+2;
  let vel={x:Math.cos(ang)*mag*speed,y:Math.sin(ang)*mag*speed},dur=(.25+.45*Math.sqrt(p))/speed;const lands=[],trace=[];
  try{for(let ph=0;ph<=maxPhase;ph++){const r=simulate(vel,dur,true);trace.push(...r.points);lands.push(r.p);frog={...r.p};climbCap=elevAt(frog)+1;vel={x:r.vel.x*(ph===0?.4/speed:.34),y:r.vel.y*(ph===0?.4/speed:.34)};dur=ph===0?.38:.27}}finally{frog=save;climbCap=capSave}
  return{lands,trace,end:lands[lands.length-1]};
}
// Walking distance to a goal around rocks, trunks and the rail (water costs extra), so the CPU doesn't hop into walls.
function navField(goal){
  const L=levels[levelIndex],cache=L._nav||(L._nav={}),key=Math.round(goal.x)+','+Math.round(goal.y);if(cache[key])return cache[key];
  const C=40,b=bounds(),x0=b.minX,y0=b.minY,W=Math.ceil((b.maxX-b.minX)/C)+1,H=Math.ceil((b.maxY-b.minY)/C)+1,N=W*H,cost=new Float32Array(N),dist=new Float64Array(N).fill(1e9),trunks=palmTrunks();
  // Mark rocks and trunks by stamping around each one (fast), then fill the rest cell by cell.
  const blockedCell=new Uint8Array(N),stamp=(cx,cy,r)=>{const i0=Math.max(0,Math.floor((cx-r-x0)/C)),i1=Math.min(W-1,Math.ceil((cx+r-x0)/C)),j0=Math.max(0,Math.floor((cy-r-y0)/C)),j1=Math.min(H-1,Math.ceil((cy+r-y0)/C));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(Math.hypot(x0+i*C-cx,y0+j*C-cy)<r)blockedCell[j*W+i]=1};
  for(const t of trunks)stamp(t.x,t.y,t.r+26);
  for(const q of barriers){const L2=Math.hypot(q.b.x-q.a.x,q.b.y-q.a.y),n=Math.max(1,Math.ceil(L2/(C/2)));for(let k=0;k<=n;k++)stamp(q.a.x+(q.b.x-q.a.x)*k/n,q.a.y+(q.b.y-q.a.y)*k/n,q.r+30)}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=x0+i*C,y=y0+j*C;let c=1;
    if(blockedCell[k]||!inCourse(x,y)||railDist(x,y)<10)c=0;
    else if(waterAt({x,y})>=0)c=3;cost[k]=c}
  const heap=[],push=(d,k)=>{heap.push([d,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  const gi=Math.max(0,Math.min(W-1,Math.round((goal.x-x0)/C))),gj=Math.max(0,Math.min(H-1,Math.round((goal.y-y0)/C)));dist[gj*W+gi]=0;push(0,gj*W+gi);
  const nb=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
  while(heap.length){const [d,k]=pop();if(d>dist[k])continue;const i=k%W,j=(k/W)|0;for(const [di,dj,w] of nb){const a=i+di,c=j+dj;if(a<0||c<0||a>=W||c>=H)continue;const q=c*W+a;if(!cost[q])continue;const nd=d+w*C*cost[q];if(nd<dist[q]){dist[q]=nd;push(nd,q)}}}
  // Look up through cells you could actually reach in a straight line (never through a rock).
  const blocked=(ax,ay,bx,by)=>{for(let t=0;t<=1;t+=.2){const x=ax+(bx-ax)*t,y=ay+(by-ay)*t;for(const q of barriers){const p=closest(x,y,q.a,q.b);if(Math.hypot(x-p.x,y-p.y)<q.r)return true}}return false};
  return cache[key]=(x,y)=>{const i=Math.round((x-x0)/C),j=Math.round((y-y0)/C);let best=1e9;for(let ring=1;ring<=3&&best>=1e9;ring++)for(let dj=-ring;dj<=ring;dj++)for(let di=-ring;di<=ring;di++){const a=i+di,c=j+dj;if(a<0||c<0||a>=W||c>=H)continue;const q=c*W+a;if(dist[q]>=1e9)continue;const cx=x0+a*C,cy=y0+c*C,v=dist[q]+Math.hypot(x-cx,y-cy);if(v<best&&!blocked(x,y,cx,cy))best=v}return best>=1e9?Math.hypot(x-goal.x,y-goal.y)+2000:best};
}
function rateShot(r,goal,p){
  // When to head for the cup: greedy early while the cup is full, home-bound when shots run out or the cup is draining.
  const left=FREE_SHOTS-strokes,greed=left<=2?.15:firstFinish!==null?.6:1.5,pull=left<=2?1.6:greed>1?.6:1;
  const lit=p.lit,ts=totems(),nd=navField(goal);let v=-nd(r.end.x,r.end.y)*pull,gain=0,bonus=0;
  ts.forEach((t,i)=>{if(!lit[i]&&r.trace.some((q,k)=>k&&segD(t,r.trace[k-1],q)<28)){v+=500;gain++}});
  const open=!TOTEMS_ON||lit.filter(Boolean).length+gain>=3,cupR=19*settings.cupSize;
  if(open&&(r.lands.some(q=>Math.hypot(q.x-hole.x,q.y-hole.y)<cupR)||Math.hypot(r.end.x-hole.x,r.end.y-hole.y)<LIP-4))v+=3000;
  if(open&&!lit.every(Boolean))v+=0;
  for(const q of r.lands)if(waterAt(q)>=0){v-=260;break}
  // Whirlpools carry you to the other end: judge the shot from where you'd pop out.
  for(const w of whirls)for(const [a,b] of [[w.a,w.b],[w.b,w.a]]){const near=Math.min(...r.trace.map(q=>Math.hypot(q.x-a.x,q.y-a.y)));if(near<30){v+=nd(r.end.x,r.end.y)-nd(b.x,b.y);break}if(near<90){v-=200;break}}
  if(p.visits)for(const q of p.visits)if(Math.hypot(r.end.x-q.x,r.end.y-q.y)<90)v-=350;
  if(p.traps)for(const q of r.lands.slice(0,1))for(const t of p.traps)if(Math.hypot(q.x-t.x,q.y-t.y)<90)v-=1500;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of r.trace){if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.y<y0)y0=q.y;if(q.y>y1)y1=q.y}const near=o=>o.x>x0-40&&o.x<x1+40&&o.y>y0-40&&o.y<y1+40;
  const ex=extras();for(const q of r.lands){if(sandHits(q))v-=160;for(const m of mines)if(Math.hypot(q.x-m.x,q.y-m.y)<40)v-=260;for(const t of targets)if(Math.hypot(q.x-t.x,q.y-t.y)<40)bonus+=t.gold?380:140;for(const s of ex.shrooms)if(Math.hypot(q.x-s.x,q.y-s.y)<32)bonus+=220;for(const g of ex.purples)for(const m of g.members)if(Math.hypot(q.x-m.x,q.y-m.y)<24)bonus+=60*g.members.length;for(const t of ex.thorns)if(Math.hypot(q.x-t.x,q.y-t.y)<36)v-=300}
  for(const g of ex.bugs)if(!g.eaten&&near(g)&&r.trace.some((q,k)=>k&&segD(g,r.trace[k-1],q)<20))bonus+=75;
  for(const o of ex.orbs)if(!o.taken&&near(o)&&r.trace.some((q,k)=>k&&segD(o,r.trace[k-1],q)<ORB_R[o.v]+10))bonus+=ORB_VAL[o.v]*2.2;
  for(const c of ex.coconuts)if(!c.cracked&&Math.hypot(r.end.x-c.x,r.end.y-c.y)<30)bonus+=380;
  for(const n of nets)if(r.lands.some(q=>Math.hypot(q.x-n.x,q.y-n.y)<n.r))bonus+=n.r<30?160:90;
  return v+bonus*greed;
}
function cpuGoal(p){const ts=totems();let best=null,bd=1e9;ts.forEach((t,i)=>{if(p.lit[i])return;const d=navField(t)(frog.x,frog.y);if(d<bd){bd=d;best=t}});return best||hole}
function cpuStep(dt){
  const p=active();
  if(!cpu){const goal=cpuGoal(p),nd=navField(goal);let a0=Math.atan2(goal.y-frog.y,goal.x-frog.x),bv=1e9;for(let k=0;k<32;k++){const a=k*Math.PI/16,v=nd(frog.x+Math.cos(a)*200,frog.y+Math.sin(a)*200);if(v<bv){bv=v;a0=a}}const cands=[];
    for(let k=-12;k<=12;k++)for(const pw of [.12,.22,.34,.46,.58,.7,.82,.92,1])cands.push({ang:a0+k*.1,p:pw});
    if(Math.hypot(hole.x-frog.x,hole.y-frog.y)<260)for(let k=0;k<36;k++)for(const pw of [0,.02,.04,.07,.1,.15,.2])cands.push({ang:k*Math.PI/18,p:pw});
    for(let k=0;k<16;k++)for(const pw of [.3,.7,1])cands.push({ang:k*Math.PI/8,p:pw});
    cpu={goal,cands,i:0,best:[],t:0};return}
  cpu.t+=dt;
  if(cpu.i<cpu.cands.length){const t0=performance.now();for(;cpu.i<cpu.cands.length&&performance.now()-t0<3;cpu.i++){const c=cpu.cands[cpu.i],r=previewShot(c.p,c.ang);cpu.best.push({...c,v:rateShot(r,cpu.goal,p),land:r.lands[0]})}
    if(cpu.i>=cpu.cands.length&&!cpu.refined){cpu.best.sort((a,b)=>b.v-a.v);const top=cpu.best[0];cpu.refined=true;for(let a=-4;a<=4;a++)for(let q=-2;q<=2;q++)cpu.cands.push({ang:top.ang+a*.015,p:Math.max(.06,Math.min(1,top.p+q*.035))});return}
    if(cpu.i>=cpu.cands.length){cpu.best.sort((a,b)=>b.v-a.v);const L=CPU_LEVELS[p.level]||CPU_LEVELS.normal,pick=cpu.best[Math.floor(Math.random()*Math.min(L.pick,cpu.best.length))];
      if(fireMode==='target'){
        // Same controls as you: aim is near-perfect, the meter tap is where it goes wrong.
        const M=CPU_METER[p.level]||CPU_METER.normal,perfect=Math.random()<M.perfect,tapAt=perfect?.98:.95-Math.random()*M.spread;
        cpu.shot={ang:pick.ang+(Math.random()*2-1)*M.ang,p:pick.p,factor:perfect?1:tapAt*MISS_POWER,perfect};cpu.meter={t:-.6,stop:tapAt}
      }else cpu.shot={ang:pick.ang+(Math.random()*2-1)*L.ang,p:Math.max(.08,Math.min(1,pick.p*(1+(Math.random()*2-1)*L.pow)))};
      cpuAim={x:pick.land.x,y:pick.land.y}}
    return}
  if(cpu.meter){const m=cpu.meter;m.t+=dt;if(m.t<0)return;const P=METER_PERIOD,u=(m.t%P)/P,val=u<.5?u*2:2-u*2;const prevU=m.u??0;m.u=u;const crossed=prevU<.5&&(u>=.5||val>=m.stop);if(!crossed){m.val=val;return}m.val=Math.min(1,m.stop)}
  else if(cpu.t<1.1)return;
  const c=cpu.shot,ux=Math.cos(c.ang),uy=Math.sin(c.ang);p.expect={land:{...cpuAim},nav:cpu.best[0]?-cpu.best[0].v:0,goal:cpu.goal};cpu=null;cpuAim=null;
  if(c.factor!=null){
    if(c.perfect)pointTags.push({x:frog.x,y:frog.y-30,life:1.1,label:'Perfect!'});
    const want=firstHop(c.p)*c.factor;let lo=0,hi=1;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(firstHop(mid)<want)lo=mid;else hi=mid}
    const q=(lo+hi)/2,dur=.25+.45*Math.sqrt(q),mag=Math.min(firstHop(q),want)/dur;
    launch({x:ux*mag,y:uy*mag,p:q,pull:Math.max(.05,Math.pow(q,1/2.2)),ux,uy});return}
  const mag=shotMag(c.p);
  launch({x:ux*mag,y:uy*mag,p:c.p,pull:Math.max(.05,Math.pow(c.p,1/2.2)),ux,uy});
}
function drawCpuAim(){
  if(!cpuAim||!isCpuTurn()||moving)return;const k=uiK(),dx=cpuAim.x-frog.x,dy=cpuAim.y-frog.y,D=Math.hypot(dx,dy),col=SKINS[active().skin].dot;
  ctx.save();ctx.setLineDash([2*k,9*k]);ctx.lineCap='round';ctx.lineWidth=4*k;ctx.strokeStyle=col;ctx.globalAlpha=.8;const al=liftAt(cpuAim.x,cpuAim.y);ctx.beginPath();ctx.moveTo(frog.x,frog.y-liftShown);ctx.quadraticCurveTo(frog.x+dx/2,(frog.y-liftShown+cpuAim.y-al)/2-D*.35,cpuAim.x,cpuAim.y-al);ctx.stroke();ctx.restore();
  ctx.beginPath();ctx.ellipse(cpuAim.x,cpuAim.y-al,16*k,16*k*OVAL,0,0,Math.PI*2);ctx.lineWidth=3*k;ctx.strokeStyle=col;ctx.stroke();
}
function drawOtherFrogs(front){
  if(mode==='title')return;
  const me={frog,heading,shot,swim,eventFlight,won,whirlTrip,snakeAttack,aim,pendingLaunch};
  players.forEach((p,i)=>{if(i===turnIdx||p.done||!p.frog||(p.frog.y>me.frog.y)!==front)return;
    drawingOther=true;frog=p.frog;heading=p.heading||0;shot=null;swim=null;eventFlight=null;won=false;whirlTrip=null;snakeAttack=null;aim=null;pendingLaunch=null;setSkin(p.skin);
    try{drawFrog()}finally{drawingOther=false;({frog,heading,shot,swim,eventFlight,won,whirlTrip,snakeAttack,aim,pendingLaunch}=me);setSkin(active().skin)}});
}
// --- Title, setup and holes ---
function attractStep(dt){
  if(!attract)return;attract.t+=dt;const b=bounds(),cx=(b.minX+b.maxX)/2,u=.5-.5*Math.cos(attract.t*.08),y=b.maxY-150-(b.maxY-b.minY-300)*u;
  view.x=view.w/2-cx*view.s;view.y=view.h*.55-y*view.s;
}
function leaveTitle(){attract=null;$('title-screen').classList.add('hidden');body.classList.remove('on-title','on-map','map-played');exploring=false;setZoom(PLAY_ZOOM)}
function loadHole(index){
  levelIndex=index;const level=levels[index];
  if(level.layouts&&mode!=='title'){const k=(load('glow-frog-layout',-1)+1)%level.layouts.length;save('glow-frog-layout',k);const lay=level.layouts[k];level.start=lay.start;level.hole=lay.hole;level.layoutName=lay.name}
  course=level.course;start=level.start;hole=level.hole;barriers=level.barriers;puddles=level.puddles;targets=level.targets;mines=level.mines;drums=level.drums;leaves=level.leaves;nets=level.nets;snakes=level.snakes;sands=level.sands;hawks=level.hawks||[];whirls=level.whirls||[];crocs=level.crocs||[];
  $('par').textContent=`/ ${FREE_SHOTS}`;
  $('hole-name').textContent=mode==='practice'?`Practice · ${level.name}`:`Hole ${roundHoles.indexOf(level)+1} of ${roundHoles.length} · ${level.name}`;
  reset();totemSpots(level);extrasFor(level);resetExtras();
  if(players.length)setupPlayers();
}
function playHole(index){
  if(exploring&&mode!=='title')exploreButton.click();
  leaveTitle();closeScreens();loadHole(index);Object.assign(view,cameraTarget());
  clearTimeout(bannerTimer);const L=levels[index];
  $('banner-k').textContent=mode==='practice'?'PRACTICE':`HOLE ${roundHoles.indexOf(L)+1} OF ${roundHoles.length}`;$('banner-n').textContent=L.name;$('banner-p').textContent=(L.layoutName?`${L.layoutName} · `:'')+`Cup ${CUP} for ${FREE_SHOTS} shots, then −100 a shot`;
  $('banner').classList.add('show');bannerTimer=setTimeout(()=>$('banner').classList.remove('show'),2600);
}
function showSetup(){
  {const boss=bossOf(selectedWorld),b=document.querySelector('[data-cpus="1"]');if(b)b.textContent=boss?'vs '+boss.name:'vs Computer'}
  const cfg=load(SETUP_KEY,{cpus:1,level:'normal'});cfg.cpus=Math.min(1,cfg.cpus|0);
  const sync=()=>{for(const b of document.querySelectorAll('[data-cpus]'))b.setAttribute('aria-pressed',String(+b.dataset.cpus===cfg.cpus));for(const b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===cfg.level));$('level-row').classList.toggle('hidden',!cfg.cpus)};
  for(const b of document.querySelectorAll('[data-cpus]'))b.onclick=()=>{cfg.cpus=+b.dataset.cpus;sync()};
  for(const b of document.querySelectorAll('[data-level]'))b.onclick=()=>{cfg.level=b.dataset.level;sync()};
  $('setup-start').onclick=()=>{save(SETUP_KEY,cfg);newRound(cfg)};
  sync();openScreen('setup-screen');
}
function newRound(cfg){mode='round';setRoundWorld(selectedWorld);players=makePlayers(cfg);round={hole:0,world:selectedWorld,players:players.map(p=>({name:p.name,cpu:p.cpu,skin:p.skin,level:p.level,card:[]}))};save(ROUND_KEY,round);playHole(holeLevel(0))}
// Testing: jump straight to the last hole of a round against the boss of the world you're standing in.
// Earlier holes are filled in level (same score for both), so the last hole decides it.
function playFinalBoss(){
  closeScreens();settingsPanel.classList.add('hidden');menuPanel.classList.add('hidden');
  const w=WORLDS[Math.max(0,mapIsland)]||WORLDS[0];selectedWorld=w.id;
  const cfg={...load(SETUP_KEY,{}),cpus:1};cfg.level=cfg.level||'normal';
  mode='round';setRoundWorld(selectedWorld);players=makePlayers(cfg);const last=roundHoles.length-1;
  round={hole:last,world:selectedWorld,players:players.map(p=>({name:p.name,cpu:p.cpu,skin:p.skin,level:p.level,card:Array.from({length:last},()=>({s:6,p:300,cup:1000}))}))};
  players.forEach((p,i)=>p.card=round.players[i].card);save(ROUND_KEY,round);playHole(holeLevel(last));
}
function continueRound(){round=load(ROUND_KEY,null);if(!round)return showSetup();mode='round';setRoundWorld(round.world);selectedWorld=round.world||'tiki';players=round.players.map(p=>({...p,card:p.card||[]}));playHole(holeLevel(round.hole))}
function practiceHole(i){mode='practice';players=[{name:'You',cpu:false,skin:mySkin(),card:[]}];playHole(i)}
function showPractice(){
  const best=load(HOLE_BEST_KEY,{});
  // Only the holes of the land you're in: the world you opened, or the one you're standing in on the map.
  const wid=mode==='map'&&mapIsland>=0?WORLDS[mapIsland].id:selectedWorld,w=WORLDS.find(x=>x.id===wid)||WORLDS[0];
  let own=levels.map((L,i)=>i).filter(i=>!levels[i].map&&(levels[i].world||'tiki')===w.id);
  if(!own.some(i=>!levels[i].sandbox))own=levels.map((L,i)=>i).filter(i=>!levels[i].map&&!levels[i].world);
  $('practice-world').textContent=w.name;let n=0;
  $('hole-picks').innerHTML=own.map(i=>{const L=levels[i];if(!L.sandbox)n++;const b=best[i];return `<button class="hole-pick" data-hole="${i}"><span class="num">${L.sandbox?"S":n}</span><span class="t">${L.name}<small>${L.sandbox?"Sandbox · new tee and cup each play":"Cup 1000 for 8 shots"}</small></span><span class="b">${b!=null?`Best<br>${b} pts`:''}</span></button>`}).join('');
  for(const b of document.querySelectorAll('.hole-pick'))b.onclick=()=>practiceHole(+b.dataset.hole);
  openScreen('practice-screen');
}
// --- Results ---
function standingsHTML(rows,cols){
  return `<thead><tr><th>Player</th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>`+rows.map(r=>`<tr class="${r.me?'now':''}"><td class="name"><i class="dot" style="background:${r.dot}"></i>${r.name}</td>${r.cells.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')+'</tbody>';
}
function scorecardHTML(){
  const cols=[...roundHoles.map((_,i)=>'H'+(i+1)),'Total'];
  const src=round?round.players:players;
  return standingsHTML(src.map((p,i)=>({me:!p.cpu,dot:SKINS[p.skin].dot,name:p.name,cells:[...roundHoles.map((L,h)=>p.card[h]?holeScore(p.card[h]):'<span class="dash">–</span>'),`<b class="pt">${roundTotal(p)}</b>`]})),cols);
}
function holeFinished(){
  stashPlayer(active());
  const L=levels[levelIndex],me=players[0],res={s:me.strokes,p:me.points,cup:me.cup||0},sc=holeScore(res);
  const best=load(HOLE_BEST_KEY,{});if(best[levelIndex]==null||sc>best[levelIndex]){best[levelIndex]=sc;save(HOLE_BEST_KEY,best)}
  $('result-eyebrow').textContent=(mode==='practice'?'PRACTICE · ':`HOLE ${levelIndex+1} · `)+L.name.toUpperCase();
  const w=$('result-word');w.textContent=me.picked?'Cup is empty':res.s===1?'Hole in one!':'Frog-in!';w.classList.toggle('over',!!me.picked);
  $('result-strokes').textContent=res.p;$('result-points').textContent=res.cup;$('result-score').textContent=sc;
  $('result-breakdown').textContent=`${res.s} shot${res.s===1?'':'s'} · ${res.p} encounter points + ${res.cup} cup`+(me.picked?' (the cup ran dry)':'');
  const card=$('result-card'),next=$('result-next'),again=$('result-again'),title=$('result-title');
  if(mode==='round'){
    const hn=holeNo();players.forEach((p,i)=>{round.players[i].card[hn]={s:p.strokes,p:p.points,cup:p.cup||0}});round.hole=hn+1;save(ROUND_KEY,round);
    const multi=players.length>1;card.classList.toggle('hidden',!multi&&false);
    // This hole: shots, points, cup and the hole score (points + cup). Round standings sit separately below.
    const rows=round.players.map(p=>{const c=p.card[holeNo()];return {me:!p.cpu,dot:SKINS[p.skin].dot,name:p.name,cells:[c.s,c.p,c.cup||0,`<b>${holeScore(c)}</b>`]}});
    card.innerHTML=multi?standingsHTML(rows,['Shots','Pts','Cup','Hole']):'';card.classList.toggle('hidden',!multi);
    const ranked=standings(round.players).ranked;
    $('result-round').innerHTML=`<div class="rt-head">Round after ${holeNo()+1} of ${roundHoles.length}</div>`+ranked.map((r,i)=>`<div class="rt-row${r.p.cpu?'':' me'}"><span class="rt-place">${i+1}</span><i class="dot" style="background:${SKINS[r.p.skin].dot}"></i><span class="rt-name">${r.p.name}</span><b class="rt-total">${r.t}</b></div>`).join('');
    $('result-round').classList.remove('hidden');
    const last=holeNo()>=roundHoles.length-1;next.textContent=`Next: Hole ${holeNo()+2}`;{const nl=holeLevel(holeNo()+1);next.onclick=()=>playHole(nl)}next.classList.toggle('hidden',last);$('result-wait').classList.toggle('hidden',!last);
    if(last){const bar=$('result-wait').querySelector('i');bar.style.transition='none';bar.style.width='0%';requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.transition='width 3.2s linear';bar.style.width='100%'}));clearTimeout(window.__toFinal);window.__toFinal=setTimeout(showCeremony,3400)}
    again.classList.add('hidden');title.classList.add('hidden');
  }else{
    card.classList.add('hidden');$('result-round').classList.add('hidden');$('result-wait').classList.add('hidden');next.classList.remove('hidden');next.textContent='Play again';next.onclick=()=>practiceHole(levelIndex);
    again.textContent='Choose another hole';again.classList.remove('hidden');again.onclick=showPractice;
    title.classList.remove('hidden');title.onclick=showTitle;
  }
  openScreen('result-screen');
}
// ===== Results ceremony: "And the results…", scores count up, a drum roll, then the winner takes the stage =====
function frogFace(skin,big){const c=SKINS[skin]||SKINS[0];return `<div class="cf${big?' big':''}${c.acc?' acc-'+c.acc:''}" style="--b:${c.body};--l:${c.limbDark};--k:${c.bump}"><i class="e l"></i><i class="e r"></i><i class="m"></i></div>`}
function showCeremony(){
  if(!round)return;
  const me=round.players[0],multi=round.players.length>1,list=round.players.map((p,i)=>({p,i,t:roundTotal(p)}));
  const {winners,tie:tied}=standings(round.players),top=winners[0],tie=multi&&tied,iWon=winners.some(x=>x.i===0);
  // A shared win (still level after the shots tiebreak) counts as beating the boss.
  const boss=round.world&&bossOf(round.world),won=multi&&iWon&&boss&&round.players[1].name===boss.name,fresh=won&&!ownedFrogs().includes(boss.id);
  if(fresh)save(FROGS_KEY,[...ownedFrogs(),boss.id]);
  const best=load(BEST_KEY,null);round.badges=[];if(best==null||roundTotal(me)>best){save(BEST_KEY,roundTotal(me));if(best!=null)round.badges.push('New best round')}
  save(ROUND_KEY,null);
  const st=$('cer-stage');
  st.innerHTML=list.map(x=>`<div class="cer-col" data-i="${x.i}">${frogFace(x.p.skin)}<div class="cer-name">${x.p.cpu?x.p.name:'You'}</div><div class="cer-score" data-t="${x.t}">0</div></div>`).join('');
  $('cer-title').textContent=multi?'And the results are in…':'Round complete';$('cer-win').textContent='';$('cer-win').className='cer-win';
  $('cer-actions').classList.add('hidden');$('confetti').innerHTML='';for(const u of document.querySelectorAll('.cer-unlock'))u.remove();openScreen('ceremony-screen');
  const T=(ms,f)=>setTimeout(()=>{if(!$('ceremony-screen').classList.contains('hidden'))f()},ms);
  T(700,()=>st.classList.add('show'));
  // Count every score up together.
  T(1300,()=>{const els=[...st.querySelectorAll('.cer-score')],t0=performance.now(),D=1900;(function tick(){const u=Math.min(1,(performance.now()-t0)/D),e=1-(1-u)**3;for(const el of els)el.textContent=Math.round(+el.dataset.t*e);if(Math.floor(u*24)!==Math.floor((u-.02)*24))SFX.tick();if(u<1)requestAnimationFrame(tick)})()});
  T(3500,()=>{$('cer-win').textContent=multi?'The winner is…':'Your score';$('cer-win').classList.add('show');if(multi){let n=0;const roll=setInterval(()=>{SFX.tick();if(++n>14)clearInterval(roll)},70)}});
  T(4800,()=>{
    const w=$('cer-win');
    if(multi){for(const x of winners){const col=st.querySelector(`[data-i="${x.i}"]`);col.classList.add('winner');col.insertAdjacentHTML('afterbegin','<div class="crown"></div>')}for(const c of st.querySelectorAll('.cer-col:not(.winner)'))c.classList.add('dim');
      const byShots=standings(round.players).ranked.filter(x=>x.t===top.t).length>1;
      w.textContent=tie?(iWon?'Shared win!':`${winners.map(x=>x.p.name).join(' & ')} share the win`):(top.p.cpu?`${top.p.name} wins!`:'You win!')+(byShots?' · fewer shots':'')}
    else{w.textContent=`${roundTotal(me)} points`+(round.badges.length?' · new best!':'')}
    w.classList.add('pop');SFX.win();
    throwConfetti(multi&&!tie?top.p.skin:null);
  });
  if(fresh)T(5900,()=>{$('cer-win').insertAdjacentHTML('afterend',`<div class="cer-unlock">${frogFace(boss.skin)}<div><b>New frog!</b><span>${boss.name} joined your collection</span></div></div>`);SFX.coin(true)});
  T(fresh?7000:6200,()=>$('cer-actions').classList.remove('hidden'));
}
function throwConfetti(skin){
  const box=$('confetti'),cols=[PAL.lime,PAL.pink,PAL.orange,'#7fe9ff','#9b7bff',PAL.cream];if(skin!=null)cols.push(SKINS[skin].dot,SKINS[skin].dot);
  box.innerHTML=Array.from({length:70},()=>{const x=Math.random()*100,d=1.6+Math.random()*1.8,dl=Math.random()*.6,r=Math.random()*360,c=cols[Math.floor(Math.random()*cols.length)];return `<i style="left:${x}%;background:${c};animation-duration:${d}s;animation-delay:${dl}s;transform:rotate(${r}deg)"></i>`}).join('');
}
$('cer-card').onclick=showFinal;$('cer-again').onclick=()=>newRound(load(SETUP_KEY,{cpus:1,level:'normal'}));$('cer-title-btn').onclick=showTitle;
function showFinal(){
  const me=round.players[0],myTotal=roundTotal(me),multi=round.players.length>1;
  const w=$('final-word');
  if(multi){const {winners,tie}=standings(round.players),iWon=winners.some(x=>x.i===0),top=winners[0].p;w.textContent=tie?(iWon?'Shared win!':'Tie'):top.cpu?`${top.name} wins`:'You win!';w.classList.toggle('over',!iWon)}
  else{w.textContent=`${myTotal} points`;w.classList.remove('over')}
  const encTotal=me.card.reduce((a,r)=>a+(r?r.p:0),0),cupTotal=me.card.reduce((a,r)=>a+(r?r.cup||0:0),0);
  $('final-strokes').textContent=encTotal;$('final-par').textContent=cupTotal;$('final-points').textContent=myTotal;
  $('final-badges').innerHTML=(round.badges||[]).map(b=>`<span class="badge">${b}</span>`).join('');
  $('final-card').innerHTML=scorecardHTML();
  $('final-again').onclick=()=>newRound(load(SETUP_KEY,{cpus:round.players.length-1,level:'normal'}));
  openScreen('final-screen');
}
$('continue-round').onclick=continueRound;
function showFrogs(tab){
  const own=ownedFrogs(),me=myFrog().id;
  $('frog-grid').innerHTML=FROGS.map(f=>{const got=own.includes(f.id),w=f.world&&WORLDS.find(x=>x.id===f.world);
    return `<button class="frog-card${got?'':' locked'}${f.id===me?' me':''}" data-frog="${f.id}" ${got?'':'disabled'}>${got?frogFace(f.skin,true):'<div class="cf big shadow"><i class="e l"></i><i class="e r"></i><b>?</b></div>'}
      <span class="fn">${got?f.name:'???'}</span><span class="fs">${f.id===me?'Playing':got?'Tap to play as':'Beat '+(w?w.name:'')}</span></button>`}).join('');
  for(const b of document.querySelectorAll('[data-frog]'))b.onclick=()=>{save(ME_KEY,b.dataset.frog);setSkin(mySkin());if(players[0]&&!players[0].cpu)players[0].skin=mySkin();SFX.ui();showFrogs()};
  $('frog-count').textContent=`${own.length} of ${FROGS.length} collected`;
  setFrogTab(tab==='shop'?'shop':'frogs');openScreen('frogs-screen');
}
$('frogs-button').onclick=()=>showFrogs();for(const b of document.querySelectorAll('[data-ftab]'))b.onclick=()=>setFrogTab(b.dataset.ftab);
$('pu-button').onclick=showPowerups;
{const b=document.getElementById('add-coins');if(b)b.onclick=()=>{addCoins(100);b.textContent=`+100 coins (you have ${coins()})`}}
$('menu-practice').onclick=()=>{menuPanel.classList.add('hidden');showPractice()};$('menu-howto').onclick=()=>{menuPanel.classList.add('hidden');openScreen('howto-screen')};
$('final-title').onclick=showTitle;
$('resume').onclick=()=>menuPanel.classList.add('hidden');
$('quit').onclick=()=>{if(mode==='round'&&round){round.hole=holeNo();save(ROUND_KEY,round)}if(exploring)exploreButton.click();showTitle()};
$('scorecard-button').onclick=()=>{menuPanel.classList.add('hidden');$('scorecard-card').innerHTML=scorecardHTML();openScreen('scorecard-screen')};
document.getElementById('menu-button').addEventListener('click',()=>{const onMap=mode==='map';$('menu-practice').classList.toggle('hidden',!onMap);$('menu-howto').classList.toggle('hidden',!onMap);$('quit').classList.toggle('hidden',onMap);$('scorecard-button').classList.toggle('hidden',mode!=='round');$('reset').classList.toggle('hidden',mode==='round'||onMap);$('quit').lastChild.textContent=mode==='round'?'Save and quit to the map':'Back to the map'});
// ===== Little things to hit every hop: glow bugs (+1 each), bounce mushrooms (+3, springs you on), thorns (−3, stops you) =====
// Bugs are shared: whoever eats them first gets them. Placed from a seed per hole, mostly on the meadow.
// Purple mushrooms come in rings of 3-7. Land on any one and the frog bounces around the ring, one cap at a time;
// the cap just before the one you started on launches you off.
function purpleRing(cx,cy,n){const rr=34+11*n,members=[];for(let k=0;k<n;k++){const a=-Math.PI/2+k*Math.PI*2/n;members.push({x:cx+Math.cos(a)*rr,y:cy+Math.sin(a)*rr*OVAL,hitAt:-9})}return{cx,cy,members}}
let purpleRun=null;
function triggerPurple(){
  const ex=extras();let g=null,i=-1;
  for(const grp of ex.purples){const k=grp.members.findIndex(m=>Math.hypot(frog.x-m.x,frog.y-m.y)<24);if(k>=0){g=grp;i=k;break}}
  if(!g){purpleRun=null;return false}
  const n=g.members.length;
  if(!purpleRun||purpleRun.g!==g||g.members[purpleRun.order[purpleRun.k]]!==g.members[i]){purpleRun={g,order:Array.from({length:n-1},(_,j)=>(i+1+j)%n),k:-1}}
  purpleRun.k++;const m=g.members[i];m.hitAt=clock;haptic();
  if(purpleRun.k<purpleRun.order.length){
    const nx=g.members[purpleRun.order[purpleRun.k]],dx=nx.x-frog.x,dy=nx.y-frog.y,d=Math.hypot(dx,dy)||1,duration=.42;
    awardPoints(30,'+30 boing',m.x,m.y-30);heading=Math.atan2(dy,dx)+Math.PI/2;
    eventFlight={kind:'purple',wait:.12,time:0,duration,vel:{x:dx/duration,y:dy/duration},height:0,spin:0};
  }else{
    const ox=m.x-g.cx,oy=(m.y-g.cy)/OVAL,od=Math.hypot(ox,oy)||1,ux=ox/od,uy=oy/od,duration=.9,dist=330;
    awardPoints(80,'+80 boing',m.x,m.y-30);heading=Math.atan2(uy,ux)+Math.PI/2;purpleRun=null;
    eventFlight={kind:'shroom',wait:.2,time:0,duration,vel:{x:ux*dist/duration,y:uy*dist/duration},height:0,spin:0};
  }
  shot=null;moving=true;return true;
}
function extrasFor(L){
  if(L._extras)return L._extras;
  if(L.extras){const r=rng(4242+levelIndex),bugs=[];for(const [cx,cy,n] of L.extras.swarms||[])for(let k=0;k<n;k++){const a=r()*Math.PI*2,d=12+r()*46,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*OVAL;if(inside(x,y))bugs.push({x,y,ph:r()*6,eaten:false})}
    const b=bounds(),free=(x,y)=>inside(x,y)&&edgeDistance(course,x,y)>80;L._extrasPre=[...(L.extras.shrooms||[]).map(([x,y])=>({x,y})),...(L.extras.thorns||[]).map(([x,y])=>({x,y})),...(L.extras.swarms||[]).map(([x,y])=>({x,y}))];
    return L._extras={purples:(L.extras.purples||[]).map(([cx,cy,n])=>purpleRing(cx,cy,n)),bugs,shrooms:(L.extras.shrooms||[]).map(([x,y])=>({x,y,hitAt:-9})),thorns:(L.extras.thorns||[]).map(([x,y])=>({x,y,seed:r()*9})),orbs:makeOrbs(L,r,b,free),coconuts:makeCoconuts(L,r,b,free),geysers:makeGeysers(L,r,b)}}
  const r=rng(9001+levelIndex*77),b=bounds(),md=meadow(),onFair=(x,y)=>md?md.at(x,y)<-10:true;
  const free=(x,y,pad)=>inside(x,y)&&edgeDistance(course,x,y)>pad&&waterAt({x,y})<0&&sandAt({x,y})<0&&Math.hypot(x-L.hole.x,y-L.hole.y)>140&&Math.hypot(x-L.start.x,y-L.start.y)>160&&!barriers.some(q=>{const c=closest(x,y,q.a,q.b);return Math.hypot(x-c.x,y-c.y)<q.r+30});
  const pick=(n,test,minGap,list)=>{const out=[];for(let k=0;k<n*80&&out.length<n;k++){const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY);if(!test(x,y)||[...list,...out].some(o=>Math.hypot(o.x-x,o.y-y)<minGap))continue;out.push({x,y})}return out};
  const area=(b.maxX-b.minX)*(b.maxY-b.minY)/1e6;
  const swarmCentres=pick(Math.round(area*1.6),(x,y)=>free(x,y,70)&&onFair(x,y),260,[]);
  const bugs=[];for(const c of swarmCentres){const n=4+Math.floor(r()*4);for(let k=0;k<n;k++){const a=r()*Math.PI*2,d=12+r()*46,x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d*OVAL;if(inside(x,y))bugs.push({x,y,ph:r()*6,eaten:false})}}
  const shrooms=pick(Math.round(area*1.3),(x,y)=>free(x,y,60)&&(md?md.at(x,y)<20:true),230,swarmCentres).map(p=>({...p,hitAt:-9}));
  const thorns=pick(Math.round(area*1.1),(x,y)=>free(x,y,60)&&(md?!onFair(x,y)&&md.at(x,y)<160:true),240,[...swarmCentres,...shrooms]).map(p=>({...p,seed:r()*9}));
  L._extrasPre=[...shrooms,...thorns,...swarmCentres];L._thornsPre=thorns;
  const orbs=makeOrbs(L,r,b,(x,y)=>inside(x,y)&&edgeDistance(course,x,y)>70&&Math.hypot(x-L.start.x,y-L.start.y)>150),coconuts=makeCoconuts(L,r,b,(x,y)=>free(x,y,90)&&onFair(x,y));
  const purples=pick(2,(x,y)=>free(x,y,150)&&onFair(x,y),500,[...swarmCentres,...shrooms]).map(c=>purpleRing(c.x,c.y,3+Math.floor(r()*5)));
  const geysers=makeGeysers(L,r,b);
  const out={bugs,shrooms,thorns,orbs,coconuts,purples,geysers},T=THEMES[L.theme];if(T&&T.noExtras)for(const k of T.noExtras)out[k]=[];
  return L._extras=out;
}
const extras=()=>extrasFor(levels[levelIndex]);
function resetExtras(){const L=levels[levelIndex];if(!L._extras)return;for(const g of L._extras.bugs)g.eaten=false;for(const o of L._extras.orbs)o.taken=false;for(const c of L._extras.coconuts)c.cracked=false}
function eatBugs(from){
  if(mode==='title')return;
  for(const g of extras().bugs){if(g.eaten||segD(g,from,frog)>22)continue;g.eaten=true;SFX.buzzOff();awardPoints(30,'+30 bug',g.x,g.y-20);
    for(let k=0;k<6;k++)particles.push({x:g.x,y:g.y-14,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,life:.45,color:'#eaff7a'})}
}
let lastGeyser=null;
function triggerGeyser(){
  const g=(extras().geysers||[]).find(m=>m!==lastGeyser&&Math.hypot(frog.x-m.x,frog.y-m.y)<26+6*settings.frogSize);if(!g)return false;
  lastGeyser=g;g.hitAt=clock;haptic();SFX.splash();SFX.whoosh();
  const hold=2+Math.random()*5;g.until=clock+.15+hold+.8;
  frog.x=g.x;frog.y=g.y;
  eventFlight={kind:'geyser',wait:.15,time:0,duration:hold+.8,hold,vel:{x:0,y:0},height:0,spin:0,g,secs:0};
  shot=null;moving=true;hint.textContent='Geyser!';
  for(let i=0;i<14;i++){const a=i*Math.PI/7;particles.push({x:g.x,y:g.y,vx:Math.cos(a)*110,vy:Math.sin(a)*70-30,life:.6,color:i%2?'#bff6ff':PAL.cyan})}
  return true;
}
// When the ride ends the frog tumbles off the spout to one side, onto open ground clear of the mound.
const GEYSER_FALL=.6,GEYSER_TOSS=95;
function geyserToss(b){
  const g=b.g,a0=Math.random()*Math.PI*2,ok=[];
  for(let k=0;k<12;k++){const a=a0+k*Math.PI/6,x=g.x+Math.cos(a)*GEYSER_TOSS,y=g.y+Math.sin(a)*GEYSER_TOSS*OVAL;
    const good=inside(x,y)&&waterAt({x,y})<0&&elevAt({x,y})===elevAt(g)&&!(extras().geysers||[]).some(o=>Math.hypot(o.x-x,o.y-y)<45)&&!barriers.some(q=>{const c=closest(x,y,q.a,q.b);return Math.hypot(x-c.x,y-c.y)<q.r+14});
    if(good)ok.push(a)}
  const a=ok.length?ok[Math.floor(Math.random()*Math.min(3,ok.length))]:a0,dx=Math.cos(a)*GEYSER_TOSS,dy=Math.sin(a)*GEYSER_TOSS*OVAL;
  b.vel={x:dx/GEYSER_FALL,y:dy/GEYSER_FALL};heading=Math.atan2(dy,dx)+Math.PI/2;b.spin=(Math.random()<.5?-1:1)*5;b.tossT=b.time;
}
// Height of the frog on a geyser: blasted up fast, bobbing on top of the water, then dropped back down.
function geyserHeight(b){const t=b.time,up=.35,down=GEYSER_FALL,H=150;
  if(t<up){const u=t/up;return H*(1-(1-u)**3)}
  if(t>b.duration-down){const u=(b.duration-t)/down;return H*u*u}
  return H+6*Math.sin((t-up)*5)}
// ----- Dust devils (desert): little dusty tornados that drift around a home spot. Land in one and it
// whirls the frog up, then flings it off in a random direction. -----
function devilList(){const L=levels[levelIndex];return L._devils||(L._devils=(L.devils||[]).map(([x,y],i)=>({hx:x,hy:y,x,y,ph:i*2.3+.7,hitAt:-9})))}
// They mostly hold their spot, just a small shuffle. They only grab a frog that lands in them during a shot;
// one that drifts over a frog sitting between turns leaves it alone.
function devilStep(){for(const d of devilList()){const t=clock*.45+d.ph;d.x=d.hx+Math.cos(t)*14+Math.sin(t*2.3)*5;d.y=d.hy+Math.sin(t*1.3)*9}}
// The funnel is DEVIL_FUNNEL tall on screen. The frog is carried up inside it to the top (DEVIL_LIFT s),
// pops out of the top (DEVIL_POP s), then is flung off (DEVIL_THROW s). Frog heights are scaled by frog
// size when drawn, so heights here are divided by it to line up with the funnel.
const DEVIL_LIFT=1.3,DEVIL_POP=.3,DEVIL_THROW=1.1,DEVIL_FUNNEL=150,DEVIL_POP_UP=55;
const devilSway=(d,u)=>Math.sin(clock*4+u*5+d.ph)*u*14;
function triggerDevil(){
  const d=devilList().find(d=>clock-d.hitAt>2.5&&Math.hypot(frog.x-d.x,frog.y-d.y)<44);if(!d)return false;
  d.hitAt=clock;SFX.whoosh();haptic();awardPoints(30,'dust devil');
  eventFlight={kind:'devil',wait:0,time:0,duration:DEVIL_LIFT+DEVIL_POP+DEVIL_THROW,vel:{x:0,y:0},height:0,spin:13,d,thrown:false};
  shot=null;moving=true;hint.textContent='Dust devil!';return true;
}
function devilUpdate(b){
  const fs=settings.frogSize||.65,top=DEVIL_FUNNEL/fs,peak=(DEVIL_FUNNEL+DEVIL_POP_UP)/fs;
  if(b.time<DEVIL_LIFT){const u=b.time/DEVIL_LIFT;frog.x+=(b.d.x-frog.x)*.2;frog.y+=(b.d.y-frog.y)*.2;b.vel={x:0,y:0};b.inside=true;b.height=top*(u<.5?2*u*u:1-2*(1-u)**2)}
  else if(b.time<DEVIL_LIFT+DEVIL_POP){frog.x+=(b.d.x-frog.x)*.2;frog.y+=(b.d.y-frog.y)*.2;b.vel={x:0,y:0};b.inside=false;
    if(!b.popped){b.popped=true;SFX.whoosh();haptic();const sw=devilSway(b.d,1);
      for(let i=0;i<16;i++){const a=i/16*Math.PI*2;particles.push({x:b.d.x+sw,y:b.d.y,_l:1,vx:Math.cos(a)*(70+Math.random()*60),vy:Math.sin(a)*30-40-Math.random()*60,life:.5+Math.random()*.3,color:i%2?'#f3d9a6':'#d6a05a'})}
      // the puff sits at the funnel mouth: lift it up there (these particles skip the usual ground lift)
      for(let i=particles.length-16;i<particles.length;i++)particles[i].y-=DEVIL_FUNNEL+liftAt(b.d.x,b.d.y)}
    const u=(b.time-DEVIL_LIFT)/DEVIL_POP;b.height=top+(peak-top)*(1-(1-u)**2)}
  else{if(!b.thrown){b.thrown=true;SFX.whoosh();const a=Math.random()*Math.PI*2,D=230+Math.random()*200;b.vel={x:Math.cos(a)*D/DEVIL_THROW,y:Math.sin(a)*D*OVAL/DEVIL_THROW};heading=a+Math.PI/2}
    const u=(b.time-DEVIL_LIFT-DEVIL_POP)/DEVIL_THROW;b.height=peak*(1-u)*(1-u*.3)+40*Math.sin(Math.PI*u)}
}
// While the frog is inside a funnel, it follows the funnel's sway and circles inside it.
function devilFrogOffset(){const b=eventFlight;if(!b||b.kind!=='devil'||!b.inside||!frogIsActive())return 0;
  const u=Math.min(1,(b.height||0)*(settings.frogSize||.65)/DEVIL_FUNNEL),w=10+u*34;return devilSway(b.d,u)+Math.cos(clock*9)*w*.3}
// part: 0 whole funnel, 1 back half only (drawn before the frog), 2 front half only (drawn after it),
// so a frog riding inside looks wrapped in the dust rather than pasted on top.
function drawDevil(d,part){
  onGround(d.x,d.y,()=>{ctx.save();ctx.translate(d.x,d.y);
    // clip to the back (above each ring's centre line) or the front (below it) half of a ring
    const half=(x,y,w,fn)=>{if(!part)return fn();ctx.save();ctx.beginPath();ctx.rect(x-w-6,part===1?y-w-6:y,2*w+12,w+6);ctx.clip();fn();ctx.restore()};
    if(part!==2){groundPool(0,0,70,'rgba(255,214,140,.05)');
      ctx.beginPath();ctx.ellipse(0,2,34,34*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(120,70,20,.25)';ctx.fill()}
    // a funnel of spinning dust rings, narrow at the ground and wide at the top, swaying as it goes
    const H=DEVIL_FUNNEL,N=11;
    for(let i=0;i<N;i++){const u=i/(N-1),y=-u*H,w=10+u*34,sway=devilSway(d,u),spin=clock*9+i*.9;
      if(part!==2){ctx.beginPath();ctx.ellipse(sway,y,w,w*.32,0,0,Math.PI*2);ctx.fillStyle=`rgba(214,160,90,${.16+.1*(1-u)})`;ctx.fill()}
      // the front of the dust is a veil over the frog, thin enough to still see it
      else{ctx.beginPath();ctx.ellipse(sway,y,w,w*.32,0,0,Math.PI);ctx.lineTo(sway-w,y-H/(N-1));ctx.lineTo(sway+w,y-H/(N-1));ctx.closePath();ctx.fillStyle='rgba(214,160,90,.07)';ctx.fill()}
      half(sway,y,w,()=>{
        ctx.beginPath();ctx.ellipse(sway,y,w,w*.32,0,spin%(Math.PI*2),spin%(Math.PI*2)+Math.PI*.9);ctx.strokeStyle='rgba(255,236,200,.55)';ctx.lineWidth=2;ctx.stroke();
        ctx.beginPath();ctx.ellipse(sway,y,w*.7,w*.22,0,spin*1.3%(Math.PI*2),spin*1.3%(Math.PI*2)+Math.PI*.6);ctx.strokeStyle='rgba(150,95,30,.45)';ctx.lineWidth=1.6;ctx.stroke()})}
    // grit and pebbles whirling round it: the ones on the near side go in front
    for(let k=0;k<9;k++){const u=((clock*.5+k/9)%1),a=clock*7+k*2.4,w=12+u*38,sway=devilSway(d,u),nearSide=Math.sin(a)>0;
      if(part&&(part===2)!==nearSide)continue;circle(sway+Math.cos(a)*w,-u*H+Math.sin(a)*w*.32,1.6+(k%3)*.6,k%2?'#8a5a24':'#f3d9a6')}
    ctx.restore()});
}
const devilHolding=()=>{const b=eventFlight;return b&&b.kind==='devil'&&b.inside?b.d:null};
function drawDevils(){
  const r=viewRect(140),held=devilHolding();
  for(const d of devilList()){if(!onScreen(r,d.x,d.y,140))continue;
    // a devil standing in front of the frog is drawn after it (drawDevilFront)
    if(d===held)drawDevil(d,1);else if(!(d.y>frog.y&&!eventFlight?.height))drawDevil(d,0)}
}
function drawDevilFront(){
  const r=viewRect(140),held=devilHolding();
  for(const d of devilList()){if(!onScreen(r,d.x,d.y,140))continue;
    if(d===held)drawDevil(d,2);else if(d.y>frog.y&&!eventFlight?.height)drawDevil(d,0)}
}
let lastShroom=null;
function triggerShroom(){
  const s=extras().shrooms.find(m=>m!==lastShroom&&Math.hypot(frog.x-m.x,frog.y-(m.y))<30+6*settings.frogSize);if(!s)return false;
  lastShroom=s;s.hitAt=clock;awardPoints(50,'+50 boing',s.x,s.y-30);haptic();
  const ang=heading-Math.PI/2,duration=.6,distance=190;
  eventFlight={kind:'shroom',wait:.1,time:0,duration,vel:{x:Math.cos(ang)*distance/duration,y:Math.sin(ang)*distance/duration},height:0,spin:0};
  shot=null;moving=true;
  for(let i=0;i<10;i++){const a=i*Math.PI/5;particles.push({x:s.x,y:s.y,vx:Math.cos(a)*90,vy:Math.sin(a)*60,life:.4,color:PAL.pink})}
  return true;
}
function triggerThorns(){
  const t=extras().thorns.find(m=>Math.hypot(frog.x-m.x,frog.y-m.y)<34);if(!t)return false;
  awardPoints(-50,'−50 ouch',t.x,t.y-30);haptic(true);combo=0;
  for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,life:.4,color:PAL.pink});
  shot=null;moving=false;hint.textContent='Prickled!';
  return true;
}
function drawShroom(s,sc,cap,under,gill,spot){const t=clock-(s.hitAt??-9),squ=t<.35?1-.35*Math.sin(t/.35*Math.PI):1;
    ctx.save();ctx.translate(s.x,s.y-liftAt(s.x,s.y));ctx.scale(sc,sc);
    ctx.beginPath();ctx.ellipse(0,2,30,30*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(4,2,12,.5)';ctx.fill();
    const H=26*squ,ry=9;                      // cap rim sits H above the ground; rim is an ellipse seen from above
    ctx.fillStyle='#e9dcff';ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-6,-H+2);ctx.lineTo(6,-H+2);ctx.lineTo(7,0);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.ellipse(0,0,7,7*OVAL*.6,0,0,Math.PI*2);ctx.fill();
    // underside (gills) peeks out below the rim
    ctx.beginPath();ctx.ellipse(0,-H,28,ry,0,0,Math.PI*2);ctx.fillStyle=under;ctx.fill();
    ctx.beginPath();ctx.ellipse(0,-H+2,20,ry*.6,0,0,Math.PI*2);ctx.fillStyle=gill;ctx.fill();
    // dome: front half of the rim ellipse plus a rounded top
    ctx.beginPath();ctx.ellipse(0,-H,28,ry,0,Math.PI,0,true);ctx.ellipse(0,-H-1,28,20*squ,0,0,Math.PI,true);ctx.closePath();
    ctx.fillStyle=cap;ctx.shadowColor=cap;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
    ctx.beginPath();ctx.ellipse(-8,-H-12*squ,9,4,-.4,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fill();
    for(const [x,y,rr] of [[-14,-6,3.6],[2,-13,3.2],[14,-5,3.4],[-3,-3,2.2],[9,-15,2]])circle(x,-H+y*squ,rr,spot);
    ctx.restore()}
function drawExtrasGround(){
  const ex=extras(),r=viewRect(60);
  const TN=(theme()||{}).thorn;
  for(const t of ex.thorns){if(!onScreen(r,t.x,t.y,60))continue;ctx.save();ctx.translate(t.x,t.y);
    if(TN){drawCholla(t,TN);ctx.restore();continue}
    ctx.beginPath();ctx.ellipse(0,0,30,30*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(255,79,168,.08)';ctx.fill();
    for(let k=0;k<9;k++){const a=k/9*Math.PI*2+t.seed,l=18+((k*7+t.seed*3)%9),x=Math.cos(a)*10,y=Math.sin(a)*10*OVAL;
      ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x+Math.cos(a)*l*.6,y+Math.sin(a)*l*OVAL*.6-l*.7);ctx.lineTo(x+3,y);ctx.closePath();ctx.fillStyle='#3a2160';ctx.fill();
      circle(x+Math.cos(a)*l*.6,y+Math.sin(a)*l*OVAL*.6-l*.7,1.8,PAL.pink,4)}
    ctx.restore()}
  for(const g of ex.geysers||[]){if(!onScreen(r,g.x,g.y,60))continue;onGround(g.x,g.y,()=>drawVent(g))}
  for(const s of ex.shrooms){if(!onScreen(r,s.x,s.y,60))continue;drawShroom(s,1,PAL.pink,'#8a2e66','#5e1f47','#ffe3f2')}
  for(const g of ex.purples)for(const m of g.members){if(!onScreen(r,m.x,m.y,50))continue;drawShroom(m,.72,'#9b7bff','#4b2f9a','#33206e','#e6dcff')}
}
// A geyser is a small lava-rock crater (like a Hawaiian spout): a squat cone with a rim, glowing water in the mouth,
// and loose rocks round its foot. CR_* are its sizes; the column comes out of the mouth at y=-CR_H.
const CR_B=28,CR_T=15,CR_H=14;
function craterBody(){ctx.beginPath();ctx.moveTo(-CR_B,0);ctx.lineTo(-CR_T,-CR_H);ctx.ellipse(0,-CR_H,CR_T,CR_T*OVAL,0,Math.PI,0,true);ctx.lineTo(CR_B,0);ctx.ellipse(0,0,CR_B,CR_B*OVAL,0,0,Math.PI);ctx.closePath()}
function drawVent(g){
  groundPool(g.x,g.y,62,'rgba(54,230,255,.035)');
  const active=eventFlight&&eventFlight.kind==='geyser'&&eventFlight.g===g;
  ctx.save();ctx.translate(g.x,g.y);
  ctx.beginPath();ctx.ellipse(2,2,CR_B+4,(CR_B+4)*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(4,2,12,.5)';ctx.fill();
  // Loose rocks behind the cone.
  for(const [x,y,r] of [[-24,-5,6],[-8,-8,5],[19,-6,6]]){ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,Math.PI*2);ctx.fillStyle='#2b2445';ctx.fill()}
  // Cone: dark lava rock, the shaded right side a little darker, with ridges running down it.
  craterBody();ctx.fillStyle='#2f2850';ctx.fill();
  ctx.save();craterBody();ctx.clip();
  ctx.beginPath();ctx.moveTo(4,-CR_H-6);ctx.lineTo(CR_B+2,-2);ctx.lineTo(CR_B+2,CR_B);ctx.lineTo(10,CR_B);ctx.closePath();ctx.fillStyle='#221c3c';ctx.fill();
  ctx.strokeStyle='rgba(20,14,38,.55)';ctx.lineWidth=1.6;ctx.lineCap='round';
  for(const [x0,x1,l] of [[-10,-17,.7],[-3,-5,.5],[6,9,.65],[11,18,.45]]){ctx.beginPath();ctx.moveTo(x0,-CR_H+6);ctx.lineTo(x0+(x1-x0)*l,-CR_H+6+(CR_H-4)*l);ctx.stroke()}
  // lighter lip just under the rim
  ctx.beginPath();ctx.ellipse(0,-CR_H+2,CR_T+1,(CR_T+1)*OVAL,0,0,Math.PI);ctx.strokeStyle='#3d3466';ctx.lineWidth=3;ctx.stroke();
  ctx.restore();
  // Rim and mouth.
  ctx.beginPath();ctx.ellipse(0,-CR_H,CR_T,CR_T*OVAL,0,0,Math.PI*2);ctx.fillStyle='#4a4078';ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-CR_H+1,CR_T-4,(CR_T-4)*OVAL,0,0,Math.PI*2);ctx.fillStyle=active?'#5fe0f5':'#0f6f86';ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle='rgba(120,240,255,.9)';ctx.shadowColor=PAL.cyan;ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;
  // A drip of water down the front, and the idle burble from the mouth.
  ctx.beginPath();ctx.moveTo(-3,-CR_H+4);ctx.quadraticCurveTo(-4,-CR_H+9,-2.5,-CR_H+11);ctx.strokeStyle='rgba(95,224,245,.55)';ctx.lineWidth=2.4;ctx.stroke();
  if(!active){const c=(clock*.35+g.ph)%1;
    if(c<.22){const u=Math.sin(c/.22*Math.PI);ctx.beginPath();ctx.moveTo(-4,-CR_H);ctx.quadraticCurveTo(-3,-CR_H-14*u,0,-CR_H-16*u);ctx.quadraticCurveTo(3,-CR_H-14*u,4,-CR_H);ctx.closePath();ctx.fillStyle='#7fe3f7';ctx.fill();
      for(const [x,y,r] of [[0,-18,5],[-5,-15,3.6],[5,-15,3.6]])circle(x*u,-CR_H+y*u,r*u,'#c9f4ff')}}
  // Rocks in front of the cone.
  for(const [x,y,r,c] of [[-19,3,5.5,'#3a3262'],[-6,6,4.5,'#2b2445'],[10,5,5,'#3a3262'],[23,1,4,'#2b2445']]){ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.beginPath();ctx.ellipse(x-r*.25,y-r*.25,r*.45,r*.25,0,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fill()}
  ctx.restore();
}
// The spout holding the frog up: a flat-coloured water column with streaks rushing upward, a puffy foam crown
// the frog sits in, and drops arcing off it. Back part before the frog, a front lip of foam after it.
function geyserNow(){const b=eventFlight;if(!b||b.kind!=='geyser'||b.wait>0)return null;const h=b.height*settings.frogSize-6;return h>2?{g:b.g,h,top:-CR_H-h+CR_H}:null}
function crownBlobs(top,sc,front){const w=clock*7;return(front?[[-12,4,9],[12,4,9],[0,7,10]]:[[0,-7,14],[-13,-1,11],[13,-1,11],[-22,5,7.5],[22,5,7.5],[-7,-13,9],[8,-14,9]]).map(([x,y,r],k)=>[x*sc,top+y*sc,(r+1.2*Math.sin(w+k*1.7))*sc])}
function drawGeyserColumn(){
  const q=geyserNow();if(!q)return;const {g,h}=q;
  onGround(g.x,g.y,()=>{ctx.save();ctx.translate(g.x,g.y);
    const base=-CR_H,top=-h,sc=Math.min(1,h/45),wb=9,wt=11;
    // Column.
    const body=()=>{ctx.beginPath();ctx.moveTo(-wb,base);ctx.quadraticCurveTo(-wb-1,(base+top)/2,-wt,top);ctx.lineTo(wt,top);ctx.quadraticCurveTo(wb+1,(base+top)/2,wb,base);ctx.closePath()};
    body();ctx.fillStyle='#3cc4e8';ctx.shadowColor=PAL.cyan;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
    ctx.beginPath();ctx.moveTo(-wb+3.5,base);ctx.lineTo(-wt+4,top);ctx.lineTo(wt-4,top);ctx.lineTo(wb-3.5,base);ctx.closePath();ctx.fillStyle='#86e6f8';ctx.fill();
    ctx.save();body();ctx.clip();ctx.lineCap='round';ctx.setLineDash([9,11]);ctx.lineDashOffset=clock*220;
    for(const [x,c,w] of [[-5,'#2fa9d4',2.6],[0,'#5fd3f0',2.6],[5,'#2fa9d4',2.6],[-2,'#e8fbff',1.4]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x*1.15,top);ctx.stroke()}
    ctx.restore();
    // Water spilling over the rim.
    for(const [x,l] of [[-9,7],[-3,10],[5,8],[10,5]]){const d=l*(.7+.3*Math.sin(clock*6+x));ctx.beginPath();ctx.moveTo(x,base+3);ctx.lineTo(x*1.1,base+3+d);ctx.strokeStyle='rgba(134,230,248,.75)';ctx.lineWidth=2.6;ctx.lineCap='round';ctx.stroke()}
    // Crown: darker underside, then the light foam.
    for(const [x,y,r] of crownBlobs(top,sc,false))circle(x,y+3*sc,r,'#7fd6ef');
    for(const [x,y,r] of crownBlobs(top,sc,false))circle(x,y,r,'#cdf5ff');
    circle(-6*sc,top-11*sc,3.2*sc,'rgba(255,255,255,.9)');
    // Drops arcing off the crown.
    for(let k=0;k<8;k++){const u=(clock*1.1+k/8)%1,s=k%2?1:-1,x=s*(18+u*30+(k%3)*4),y=top-4+u*u*70-u*22;ctx.beginPath();ctx.ellipse(x*sc,y,3.4*(1-u*.4)*sc,4.4*(1-u*.4)*sc,s*.4,0,Math.PI*2);ctx.fillStyle='#8fe2f6';ctx.fill()}
    // Front half of the crater rim covers the foot of the column.
    ctx.save();ctx.beginPath();ctx.ellipse(0,-CR_H,CR_T,CR_T*OVAL,0,0,Math.PI);ctx.ellipse(0,-CR_H+1,CR_T-4,(CR_T-4)*OVAL,0,Math.PI,0,true);ctx.closePath();ctx.fillStyle='#4a4078';ctx.fill();ctx.restore();
    ctx.restore()});
}
function drawGeyserFront(){
  const q=geyserNow();if(!q)return;const {g,h}=q,sc=Math.min(1,h/45);
  onGround(g.x,g.y,()=>{for(const [x,y,r] of crownBlobs(-h,sc,true))circle(g.x+x,g.y+y,r,'#cdf5ff')});
}
function drawBugs(){
  const r=viewRect(40);
  for(const g of extras().bugs){if(g.eaten||!onScreen(r,g.x,g.y,40))continue;const y=g.y-16-4*Math.sin(clock*3+g.ph),x=g.x+3*Math.cos(clock*2.1+g.ph);
    ctx.beginPath();ctx.ellipse(g.x,g.y,4,4*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(4,2,12,.4)';ctx.fill();
    circle(x,y,7,'rgba(234,255,122,.18)');circle(x,y,2.8,'#eaff7a',8)}
}
// The frog has a mind of its own: if glow bugs are close when it settles, it hops over to eat them.
let snackHops=0;const SNACK_RANGE=170,SNACK_MAX=2;
function trySnack(){
  if(mode==='title'||won)return false;
  triggerCoconut();
  if(snackHops>=SNACK_MAX)return false;
  const bugs=extras().bugs.filter(g=>!g.eaten&&Math.hypot(g.x-frog.x,g.y-frog.y)<SNACK_RANGE);if(!bugs.length)return false;
  let best=null;
  for(const g of bugs){const d=Math.hypot(g.x-frog.x,g.y-frog.y)||1,ux=(g.x-frog.x)/d,uy=(g.y-frog.y)/d;let n=0,far=d;
    for(const h of bugs){const along=(h.x-frog.x)*ux+(h.y-frog.y)*uy;if(along<-5||along>SNACK_RANGE+30)continue;const off=Math.abs((h.x-frog.x)*-uy+(h.y-frog.y)*ux);if(off<16){n++;far=Math.max(far,along)}}
    if(!best||n>best.n||(n===best.n&&d<best.d))best={n,d,ux,uy,far,g}}
  const dx=best.ux,dy=best.uy,dist=best.far+14,duration=.7,cx=frog.x+dx*best.far,cy=frog.y+dy*best.far,d=1;
  snackHops++;heading=Math.atan2(dy,dx)+Math.PI/2;SFX.buzzOn();
  eventFlight={kind:'snack',notice:{x:best.g.x,y:best.g.y},wait:1.0,time:0,duration,vel:{x:dx*dist/duration,y:dy*dist/duration},height:0,spin:0};
  shot=null;moving=true;hint.textContent='Snack!';
  return true;
}
// ===== Glow orbs (+50/+100/+200, pass through to pop, they raise the chain) and mystery coconuts =====
// Orbs float in loose arcs over meadow and water so even an ordinary hop can pop a few.
// A coconut sits on a carved stone pad: land in the ring and it cracks open for a surprise (points for now; items later).
const ORB_VAL=[10,50,100,200,250],ORB_R=[10,12,14,17,19],ORB_COL=['#7fe9ff','#3dffb0','#9b7bff','#ff8ad0','#ffb347'];
const orbCol=()=>(theme()&&theme().orbs)||ORB_COL;
function makeOrbs(L,r,b,free){
  const out=[];
  if(L.extras&&L.extras.orbs){for(const [x,y,v] of L.extras.orbs)out.push({x,y,v:v??1,ph:r()*6,taken:false});return out}
  const area=(b.maxX-b.minX)*(b.maxY-b.minY)/1e6,n=Math.round(area*1.2);
  // Keep bubbles off things you land on, clear of tall saguaros/palms and rocks (so they never seem to float in front of one), and from crowding each other.
  const items=[...targets,...nets,...drums,...mines,...leaves],trunks=palmTrunks()||[],tall=rockList(),clear=(x,y)=>items.every(o=>Math.hypot(o.x-x,(o.y-y)/OVAL)>75)&&trunks.every(t=>Math.hypot(t.x-x,(t.y-y)/OVAL)>t.r+110)&&tall.every(k=>Math.hypot(k.x-x,(k.y-y)/OVAL)>40+40*k.s),spaced=(x,y)=>out.every(o=>Math.hypot(o.x-x,(o.y-y)/OVAL)>70);
  // Bait: richer bubbles hang around TNT, thorns and over sand traps, so grabbing them is a gamble.
  const hazards=[...mines.map(m=>({x:m.x,y:m.y,ring:true})),...(L._thornsPre||[]).map(t=>({x:t.x,y:t.y,ring:true})),
    ...sands.map(sd=>{const P=sd._polygon||(sd._polygon=shapePoints(sd));return{x:P.reduce((a,q)=>a+q.x,0)/P.length,y:P.reduce((a,q)=>a+q.y,0)/P.length,ring:false}})];
  // Groups keep their distance: a new group's centre stays well clear of every other group.
  const centres=[],apart=(x,y,d=520)=>centres.every(c=>Math.hypot(c.x-x,(c.y-y)/OVAL)>d);
  // Plateaus: a couple of bubbles sit on the first tier (not the higher one), a prize for a careful hop up.
  for(const pl of plats().filter(q=>q.h===1)){const bx=pl.box,m=2+Math.floor(r()*2);let got=0;
    for(let t=0;t<400&&got<m;t++){const x=bx.minX+r()*(bx.maxX-bx.minX),y=bx.minY+r()*(bx.maxY-bx.minY);
      if(!inFoot(pl,x,y)||elevAt({x,y})!==1||edgeDistance(pl.foot,x,y)<40||!clear(x,y)||out.some(o=>Math.hypot(o.x-x,(o.y-y)/OVAL)<150))continue;
      out.push({x,y,v:r()<.5?2:3,ph:r()*6,taken:false});got++}
    if(got)centres.push({x:(bx.minX+bx.maxX)/2,y:(bx.minY+bx.maxY)/2})}
  for(const h of hazards){if(r()>.6||!apart(h.x,h.y,300))continue;centres.push(h);const m=3+Math.floor(r()*3),a0=r()*Math.PI*2;
    for(let j=0;j<m;j++){const a=a0+j*Math.PI*2/m+(r()-.5)*.5,d=h.ring?70+r()*35:r()*70,px=h.x+Math.cos(a)*d,py=h.y+Math.sin(a)*d*OVAL;
      if(!inside(px,py)||edgeDistance(course,px,py)<50||!spaced(px,py)||!trunks.every(t=>Math.hypot(t.x-px,(t.y-py)/OVAL)>t.r+110)||!tall.every(k=>Math.hypot(k.x-px,(k.y-py)/OVAL)>40+40*k.s)||(h.ring?false:!items.every(o=>Math.hypot(o.x-px,(o.y-py)/OVAL)>75)))continue;
      const roll=r();out.push({x:px,y:py,v:roll<.45?2:roll<.8?3:4,ph:r()*6,taken:false})}}
  for(let k=0,tries=0;k<n&&tries<n*60;tries++){const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY);if(!free(x,y)||!apart(x,y))continue;centres.push({x,y});
    const val=()=>{const roll=r();return roll<.3?0:roll<.65?1:roll<.85?2:roll<.95?3:4},ok=(px,py)=>inside(px,py)&&edgeDistance(course,px,py)>=50&&clear(px,py)&&spaced(px,py)&&elevAt({x:px,y:py})===elevAt({x,y});
    if(r()<.35){// a line of 2-4, the classic string to hop along
      const a=r()*Math.PI*2,len=2+Math.floor(r()*3),gap=70+r()*40;
      for(let j=0;j<len;j++){const px=x+Math.cos(a)*gap*j,py=y+Math.sin(a)*gap*j*OVAL;if(ok(px,py))out.push({x:px,y:py,v:val(),ph:r()*6,taken:false})}}
    else{// a loose cluster of 3-7: smaller bubbles round the edge, the best one near the middle
      const n2=3+Math.floor(r()*5),R=70+n2*14,pts=[];
      for(let t=0;t<n2*30&&pts.length<n2;t++){const a=r()*Math.PI*2,d=pts.length?R*Math.sqrt(r()):0,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*OVAL;
        if(!ok(px,py)||pts.some(q=>Math.hypot(q.x-px,(q.y-py)/OVAL)<80))continue;pts.push({x:px,y:py})}
      pts.forEach((q,j)=>{const v=j===0?Math.max(2,val()):Math.min(2,val());out.push({x:q.x,y:q.y,v,ph:r()*6,taken:false})})}
    k++}
  return out;
}
// Water geysers come in clusters of 1-3 on open ground. Land on one and it blasts the frog up on a column of water
// and holds it there for 2-7 seconds: +10 for every second up.
function makeGeysers(L,r,b){
  if(L.extras&&L.extras.geysers)return L.extras.geysers.map(([x,y])=>({x,y,hitAt:-9,ph:r()*6}));
  const area=(b.maxX-b.minX)*(b.maxY-b.minY)/1e6,want=Math.max(2,Math.min(4,Math.round(area*.5))),others=[...(L._extrasPre||[]),...targets,...drums,...nets,...mines,...leaves];
  const ok=(x,y)=>inside(x,y)&&edgeDistance(course,x,y)>90&&waterAt({x,y})<0&&sandAt({x,y})<0&&Math.hypot(x-L.hole.x,y-L.hole.y)>220&&Math.hypot(x-L.start.x,y-L.start.y)>220
    &&!barriers.some(q=>{const c=closest(x,y,q.a,q.b);return Math.hypot(x-c.x,y-c.y)<q.r+40})&&others.every(o=>Math.hypot(o.x-x,o.y-y)>95);
  const out=[],centres=[];
  for(let t=0;t<900&&centres.length<want;t++){const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY);if(!ok(x,y)||centres.some(c=>Math.hypot(c.x-x,c.y-y)<600))continue;
    const n=1+Math.floor(r()*3),a0=r()*Math.PI*2,spots=n===1?[[0,0]]:[...Array(n)].map((_,k)=>{const a=a0+k*Math.PI*2/n,d=n===2?44:52;return[Math.cos(a)*d,Math.sin(a)*d*OVAL]});
    const ms=spots.map(([dx,dy])=>({x:x+dx,y:y+dy}));if(!ms.every(m=>ok(m.x,m.y)))continue;
    centres.push({x,y});for(const m of ms)out.push({...m,hitAt:-9,ph:r()*6})}
  return out;
}
function makeCoconuts(L,r,b,free){
  if(L.extras&&L.extras.coconuts)return L.extras.coconuts.map(([x,y])=>({x,y,cracked:false,crackAt:-9}));
  const others=L._extrasPre||[],out=[];for(let t=0;t<600&&out.length<3;t++){const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY);if(free(x,y)&&out.every(o=>Math.hypot(o.x-x,o.y-y)>700)&&others.every(o=>Math.hypot(o.x-x,o.y-y)>90)&&![...targets,...drums,...nets,...mines].some(o=>Math.hypot(o.x-x,o.y-y)>0&&Math.hypot(o.x-x,o.y-y)<90))out.push({x,y,cracked:false,crackAt:-9})}
  return out;
}
function popOrbs(from){
  if(mode==='title')return;
  for(const o of extras().orbs){if(o.taken||segD(o,from,frog)>ORB_R[o.v]+12)continue;o.taken=true;o.popAt=clock;const v=ORB_VAL[o.v];awardPoints(v,`+${v} orb`,o.x,o.y-34);haptic();
    for(let k=0;k<10;k++){const a=k*Math.PI/5;particles.push({_l:1,x:o.x,y:o.y-liftAt(o.x,o.y)-24,vx:Math.cos(a)*90,vy:Math.sin(a)*90,life:.5,color:orbCol()[o.v]})}}
}
function triggerCoconut(){
  const c=extras().coconuts.find(c=>!c.cracked&&Math.hypot(frog.x-c.x,frog.y-c.y)<34);if(!c)return false;
  c.cracked=true;c.crackAt=clock;haptic(true);
  if(!itemSpotPrize(c)){const prizes=[50,100,100,150,200,300],v=prizes[Math.floor(Math.random()*prizes.length)];awardPoints(v,`+${v} item spot!`,c.x,c.y-50)}
  for(let k=0;k<16;k++){const a=k*Math.PI/8;particles.push({x:c.x,y:c.y-26,vx:Math.cos(a)*110,vy:Math.sin(a)*90-40,life:.7,color:k%2?'#ffe3a0':PAL.orange})}
  return false; // the frog stays put; the turn carries on normally
}
function drawOrbs(){
  const r=viewRect(40);
  for(const o of extras().orbs){
    if(o.taken){const t=clock-(o.popAt||-9);if(t<.35){ctx.beginPath();ctx.arc(o.x,o.y-liftAt(o.x,o.y)-24,ORB_R[o.v]*(1+t*3),0,Math.PI*2);ctx.strokeStyle=orbCol()[o.v];ctx.globalAlpha=1-t/.35;ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}continue}
    if(!onScreen(r,o.x,o.y,40))continue;const R=ORB_R[o.v],ol=liftAt(o.x,o.y),y=o.y-ol-24-4*Math.sin(clock*2+o.ph);
    ctx.beginPath();ctx.ellipse(o.x,o.y-ol,R*.8,R*.8*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(4,2,12,.35)';ctx.fill();
    ctx.beginPath();ctx.arc(o.x,y,R,0,Math.PI*2);ctx.fillStyle=orbCol()[o.v]+(theme()&&theme().orbs?'5c':'40');ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=orbCol()[o.v];ctx.shadowColor=orbCol()[o.v];ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;
    circle(o.x-R*.35,y-R*.35,R*.22,'rgba(255,255,255,.8)');
    ctx.font=`700 ${R>15?11:10}px Fredoka, system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(String(ORB_VAL[o.v]),o.x,y+4);
  }
}
// Desert ouch: a squat cholla cactus bristling with pale spines (same hit area as the thorn patch).
function drawCholla(t,TN){
  ctx.beginPath();ctx.ellipse(0,0,30,30*OVAL,0,0,Math.PI*2);ctx.fillStyle=TN.pool;ctx.fill();
  ctx.beginPath();ctx.ellipse(2,3,24,24*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(60,30,6,.3)';ctx.fill();
  for(const [x,y,r] of [[-10,-6,9],[9,-8,10],[0,-18,11],[-4,-30,8],[11,-24,7]]){circle(x,y,r,TN.base);
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2+t.seed;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);ctx.lineTo(x+Math.cos(a)*(r+6),y+Math.sin(a)*(r+6));ctx.strokeStyle=TN.spine;ctx.lineWidth=1.3;ctx.stroke()}}
  for(const [x,y] of [[0,-30],[-4,-40],[12,-31]])circle(x,y,2.2,TN.tip,5);
}
// Desert mystery item: a sack of loot with a $ on it, sat over a dug-out pad.
function drawMoneyBag(y,TN){
  ctx.beginPath();ctx.moveTo(-13,y+10);ctx.quadraticCurveTo(-17,y-4,-7,y-11);ctx.lineTo(7,y-11);ctx.quadraticCurveTo(17,y-4,13,y+10);ctx.quadraticCurveTo(0,y+15,-13,y+10);ctx.closePath();
  ctx.fillStyle='#a8723a';ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle='#5a3410';ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,y-12,7,3,0,0,Math.PI*2);ctx.fillStyle='#7a4a1c';ctx.fill();
  for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(0,y-14);ctx.quadraticCurveTo(s*8,y-22,s*4,y-24);ctx.strokeStyle='#7a4a1c';ctx.lineWidth=2.4;ctx.stroke()}
  ctx.font='800 13px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle='#1f7a14';ctx.fillText('$',0,y+5);
}
function drawCoconuts(){
  const r=viewRect(60);
  const PD=(theme()||{}).pad;
  for(const c of extras().coconuts){if(!onScreen(r,c.x,c.y,60))continue;onGround(c.x,c.y,()=>groundPool(c.x,c.y,80,PD?PD.pool:c.cracked?'rgba(123,92,255,.02)':'rgba(255,150,60,.03)'));ctx.save();ctx.translate(c.x,c.y-liftAt(c.x,c.y));
    ctx.beginPath();ctx.ellipse(0,0,34,34*OVAL,0,0,Math.PI*2);ctx.fillStyle=PD?PD.fill:'rgba(42,31,69,.9)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=PD?(c.cracked?'rgba(122,58,6,.4)':PD.ring):c.cracked?'#4b3d78':PAL.orange;ctx.stroke();
    ctx.setLineDash([4,6]);ctx.beginPath();ctx.ellipse(0,0,26,26*OVAL,0,0,Math.PI*2);ctx.strokeStyle=PD?PD.dash:c.cracked?'#3a3060':'#ffe3a0';ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);
    if(!c.cracked){ctx.beginPath();ctx.ellipse(0,2,9,9*OVAL,0,0,Math.PI*2);ctx.fillStyle=PD?PD.hole:'rgba(4,2,12,.45)';ctx.fill()}
    ctx.restore()}
}
// The coconut floats above its pad like a balloon, drawn over the frog so a landing frog sits beneath it.
function drawCoconutTops(){
  const r=viewRect(80);
  for(const c of extras().coconuts){if(!onScreen(r,c.x,c.y,80))continue;ctx.save();ctx.translate(c.x,c.y-liftAt(c.x,c.y));
    const BAG=(theme()||{}).mystery==='bag';
    if(!c.cracked&&BAG){const y=-30+Math.sin(clock*2.2+c.x)*3;drawMoneyBag(y);ctx.font='700 13px Fredoka, system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#3a1a06';ctx.strokeText('?',0,y-28);ctx.fillStyle='#fff6dc';ctx.fillText('?',0,y-28)}
    else if(!c.cracked){const b=Math.sin(clock*2.2+c.x)*3,y=-30+b;
      ctx.beginPath();ctx.ellipse(0,y,14,13,0,0,Math.PI*2);ctx.fillStyle='#6b3f22';ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle=PAL.orange;ctx.shadowColor=PAL.orange;ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;
      for(const [x,yy] of [[-4,-4],[3,-5],[0,1]])circle(x,y+yy,1.9,'#2a160b');
      ctx.font='700 13px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle='#ffe3a0';ctx.fillText('?',0,y-17)}
    else if(BAG){const t=Math.min(1,(clock-c.crackAt)/.5);ctx.globalAlpha=1-Math.max(0,(clock-c.crackAt-1.2)/.6);for(let k=0;k<6;k++){const a=-Math.PI/2+(k-2.5)*.5;circle(Math.cos(a)*t*26,-30+Math.sin(a)*t*22+t*t*20,4,'#ffd23f');circle(Math.cos(a)*t*26,-30+Math.sin(a)*t*22+t*t*20,2.2,'#c4900c')}ctx.globalAlpha=1}
    else{const t=Math.min(1,(clock-c.crackAt)/.5),y=-30+t*26;ctx.globalAlpha=1-Math.max(0,(clock-c.crackAt-1.2)/.6);
      for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*(6+t*12),y,10,9,s*(.6+t),0,Math.PI);ctx.fillStyle='#6b3f22';ctx.fill();ctx.beginPath();ctx.ellipse(s*(6+t*12),y,7,6,s*(.6+t),0,Math.PI);ctx.fillStyle='#fff1d6';ctx.fill()}ctx.globalAlpha=1}
    ctx.restore()}
}
// The frog notices something: a '!' pops over its head and the thing it spotted pulses, then it goes for it.
function drawNotice(){
  const f=eventFlight;if(!f||!f.notice||f.wait<=0)return;
  const t=1-f.wait/1.0,pop=Math.min(1,t*5),x=frog.x,y=frog.y-liftShown-46;
  ctx.save();ctx.translate(x,y);ctx.scale(pop,pop);
  ctx.beginPath();ctx.ellipse(0,0,13,15,0,0,Math.PI*2);ctx.moveTo(-4,12);ctx.lineTo(0,22);ctx.lineTo(5,12);ctx.fillStyle=PAL.cream;ctx.fill();
  ctx.font='800 20px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle='#120a22';ctx.fillText('!',0,7);ctx.restore();
  if(t>.3){const n=f.notice,k=(t-.3)/.7;ctx.beginPath();ctx.ellipse(n.x,n.y-16,30+10*Math.sin(clock*10),(30+10*Math.sin(clock*10))*OVAL,0,0,Math.PI*2);ctx.strokeStyle='rgba(234,255,122,'+(.4+.5*k)+')';ctx.lineWidth=2.5;ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([])}
}
const BUILD='2026-12-08 · 43';
{const el=document.getElementById('build');if(el)el.textContent='Build '+BUILD}
// ===== Sound: synthesised with Web Audio, plus a few effects from Zach's SFX Lab (audio/sfx) =====
const SFX=(()=>{
  let ac=null,master=null,sfxBus=null,musicBus=null,on=true,musicOn=true,buzz=null,music=null,noiseBuf=null;
  try{on=localStorage.getItem('glow-frog-sound')!=='off';musicOn=localStorage.getItem('glow-frog-music')!=='off'}catch(e){}
  function init(){
    if(ac)return ac.state==='suspended'&&ac.resume();
    try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();
    master=ac.createGain();master.gain.value=.9;master.connect(ac.destination);
    sfxBus=ac.createGain();sfxBus.gain.value=on?.7:0;sfxBus.connect(master);
    musicBus=ac.createGain();musicBus.gain.value=musicOn?.22:0;musicBus.connect(master);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    if(musicOn)startMusic();
    loadLab();
  }
  for(const ev of ['pointerdown','touchend','keydown'])addEventListener(ev,init,{passive:true});
  let base=0;const t0=()=>ac.currentTime+base;
  function tone({f=440,f2,type='sine',dur=.15,vol=.3,at=0,attack=.005,bus=sfxBus,q}){
    if(!ac)return;const t=t0()+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
    let node=o;if(q){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=q;o.connect(fl);node=fl}node.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05);
  }
  function noise({dur=.2,vol=.3,at=0,type='bandpass',f=1200,f2,Q=1,attack=.005,bus=sfxBus}){
    if(!ac)return;const t=t0()+at,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=Q;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(fl);fl.connect(g);g.connect(bus);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
  }
  const api={
    launch(){noise({f:500,f2:2600,dur:.32,vol:.22,Q:.8,attack:.04});tone({f:180,f2:420,type:'triangle',dur:.22,vol:.18})},
    land(sand,hop=0){if(sand){for(let i=0;i<7;i++)noise({type:'bandpass',f:2200+Math.random()*2200,Q:1.2,dur:.025+Math.random()*.03,vol:.18+Math.random()*.12,at:i*.018+Math.random()*.01});noise({type:'highpass',f:1500,dur:.14,vol:.08})}else{const f=360;tone({f,f2:f*.55,type:'sine',dur:.14,vol:.32});tone({f:f*2,f2:f,type:'triangle',dur:.06,vol:.08})}},
    pop(v=1){const f=500+v*180;tone({f,f2:f*2.2,type:'sine',dur:.08,vol:.25});noise({f:3500,dur:.05,vol:.1,Q:2})},
    lock(){tone({f:880,type:'square',dur:.05,vol:.07,q:2400});tone({f:1320,type:'square',dur:.06,vol:.06,at:.05,q:2400})},
    meter(perfect){if(perfect){[1047,1319,1568].forEach((f,i)=>tone({f,type:'triangle',dur:.18,vol:.14,at:i*.05}))}else tone({f:660,f2:500,type:'triangle',dur:.12,vol:.14})},
    crack(){noise({f:1800,dur:.07,vol:.35,Q:3});noise({f:900,dur:.12,vol:.25,at:.05,Q:2});tone({f:240,f2:120,type:'triangle',dur:.12,vol:.2,at:.03});[880,1175,1568].forEach((f,i)=>tone({f,type:'sine',dur:.2,vol:.1,at:.18+i*.06}))},
    splash(){noise({type:'highpass',f:1200,dur:.18,vol:.32,attack:.003});noise({type:'bandpass',f:1800,f2:700,Q:.8,dur:.5,vol:.22,at:.02,attack:.01});for(let i=0;i<6;i++){const f=500+Math.random()*700;tone({f,f2:f*1.9,type:'sine',dur:.06,vol:.09,at:.12+Math.random()*.4})}},
    paddle(){noise({type:'bandpass',f:500,f2:1400,Q:1.4,dur:.28,vol:.16,attack:.07});const f=600+Math.random()*300;tone({f,f2:f*1.8,type:'sine',dur:.05,vol:.05,at:.18})},
    coin(big){const v=big?.12:.09;tone({f:988,type:'triangle',dur:.07,vol:v});tone({f:1319,type:'triangle',dur:.28,vol:v,at:.065})},
    snap(){noise({type:'highpass',f:2500,dur:.035,vol:.55,attack:.001});noise({type:'bandpass',f:900,Q:2,dur:.05,vol:.3,at:.004});tone({f:140,f2:80,dur:.08,vol:.18})},
    suck(){noise({type:'bandpass',f:2200,f2:180,Q:3,dur:1.1,vol:.22,attack:.15});tone({f:180,f2:60,type:'sine',dur:1,vol:.12,attack:.2});for(let i=0;i<4;i++)tone({f:300-i*40,f2:120,type:'sine',dur:.12,vol:.06,at:.3+i*.18})},
    ui(){tone({f:720,type:'triangle',dur:.05,vol:.08});tone({f:1080,type:'sine',dur:.06,vol:.05,at:.03})},
    map(open){const a=open?400:900,b=open?900:400;noise({type:'bandpass',f:a,f2:b,Q:1,dur:.25,vol:.1,attack:.05});tone({f:open?660:880,f2:open?880:660,type:'sine',dur:.12,vol:.06})},
    cup(){noise({type:'lowpass',f:2000,f2:400,dur:.35,vol:.22});[784,988,1175,1568,1976].forEach((f,i)=>tone({f,type:'triangle',dur:.35,vol:.12,at:.12+i*.07}));noise({type:'highpass',f:6000,dur:.6,vol:.05,at:.2})},
    drum(){tone({f:150,f2:70,dur:.25,vol:.4});noise({f:300,dur:.1,vol:.15})},
    boing(high){const f=high?260:180;tone({f,f2:f*2.6,type:'sine',dur:.28,vol:.25});tone({f:f*1.5,f2:f*3.5,type:'triangle',dur:.2,vol:.08})},
    ouch(){tone({f:520,f2:300,type:'sawtooth',dur:.15,vol:.08,q:1800});noise({f:2500,dur:.08,vol:.12,Q:4})},
    boom(){noise({type:'lowpass',f:900,f2:120,dur:.6,vol:.5});tone({f:90,f2:40,dur:.5,vol:.35})},
    hiss(){noise({type:'highpass',f:4000,dur:.5,vol:.12,attack:.08})},
    whoosh(){noise({f:400,f2:1800,dur:.4,vol:.15,Q:.7,attack:.1})},
    turn(){tone({f:660,type:'sine',dur:.14,vol:.1});tone({f:990,type:'sine',dur:.2,vol:.1,at:.1})},
    win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone({f,type:'triangle',dur:.25,vol:.13,at:i*.12}))},
    tick(){tone({f:1400,type:'square',dur:.025,vol:.04,q:3000})},
    buzzOn(){if(!ac||buzz||!on)return;const o=ac.createOscillator(),o2=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sine';o.frequency.value=392;o2.type='sine';o2.frequency.value=588;l.frequency.value=5;lg.gain.value=6;l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);g.gain.setValueAtTime(0,t0());g.gain.linearRampToValueAtTime(.05,t0()+.35);o.connect(g);o2.connect(g);g.connect(sfxBus);o.start();o2.start();l.start();buzz={o,o2,l,g}},
    buzzOff(){if(!buzz)return;const b=buzz;buzz=null;b.g.gain.cancelScheduledValues(t0());b.g.gain.setValueAtTime(b.g.gain.value,t0());b.g.gain.linearRampToValueAtTime(0,t0()+.15);b.o.stop(t0()+.2);b.o2&&b.o2.stop(t0()+.2);b.l.stop(t0()+.2)},
    setSound(v){on=v;try{localStorage.setItem('glow-frog-sound',v?'on':'off')}catch(e){}if(sfxBus)sfxBus.gain.value=v?.7:0;if(!v)api.buzzOff()},
    setMusic(v){musicOn=v;try{localStorage.setItem('glow-frog-music',v?'on':'off')}catch(e){}if(musicBus)musicBus.gain.value=v?.22:0;if(v&&ac&&!music)startMusic()},
    get sound(){return on},get musicOn(){return musicOn},
    _offline(c,b=0){ac=c;base=b;master=c.createGain();master.gain.value=.9;master.connect(c.destination);sfxBus=c.createGain();sfxBus.gain.value=.7;sfxBus.connect(master);musicBus=c.createGain();musicBus.gain.value=.22;musicBus.connect(master);noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;music=null},
    _base(b){base=b},_music(sec){startMusic(sec);music=null},_stop(){clearInterval(music);music=null}
  };
  // Background music: "Moonlit Lagoon" — Zach's track, ported note-for-note from moonlit-lagoon.js
  // (same chords, bass, bell melody, drums, shaker, reverb, echo and settings), played through the game's music bus.
  const SONG={bpm:80,master:40,volume:{pads:100,bass:100,bells:29,drums:100,bongos:100,shaker:100},
    patterns:{drums:[4,12],bongos:[2,12],shaker:[0,2,4,6,8,10,12,14]},reverb:28,decay:3.4,echo:45,feedback:35,brightness:2100,attack:700,density:100,bellOctave:0,wave:'soft bell'};
  const M_CHORDS=[[57,60,64,67,71],[53,57,60,64,67],[55,59,62,65,69],[52,56,59,62,65]],M_BASS=[45,41,43,40],
    M_MELODY=[76,null,79,null,null,83,81,null,79,null,null,76,74,null,72,null,72,null,76,null,79,null,81,null,null,79,76,null,74,null,72,null,74,null,77,null,81,null,79,null,77,null,74,null,71,null,69,null,71,null,76,null,77,null,74,null,71,null,null,68,71,null,76,null];
  // The track was made to play straight to the speakers at master 40; the music bus sits at .22 under a .9 master,
  // so lift it back to the level it was written at (the Music switch still mutes it).
  const SONG_LEVEL=1/(.22*.9);
  function startMusic(offlineUntil){
    if(!ac||music)return;
    const s=SONG,comp=ac.createDynamicsCompressor(),out=ac.createGain(),mGain=ac.createGain();
    out.gain.value=SONG_LEVEL;mGain.gain.value=s.master/100;mGain.connect(comp);comp.connect(out);out.connect(musicBus);
    const wet=ac.createGain(),delay=ac.createDelay(2),feedback=ac.createGain(),filter=ac.createBiquadFilter(),echo=ac.createGain();
    filter.type='lowpass';filter.frequency.value=s.brightness;delay.delayTime.value=60/s.bpm*.75;feedback.gain.value=s.feedback/100;echo.gain.value=s.echo/100;
    wet.connect(delay);delay.connect(filter);filter.connect(feedback);feedback.connect(delay);filter.connect(echo);echo.connect(mGain);
    const reverb=ac.createConvolver(),len=Math.floor(ac.sampleRate*s.decay),imp=ac.createBuffer(2,len,ac.sampleRate);
    for(let c=0;c<2;c++){const d=imp.getChannelData(c);for(let j=0;j<len;j++)d[j]=(Math.random()*2-1)*(1-j/len)**3}
    reverb.buffer=imp;const rg=ac.createGain();rg.gain.value=s.reverb/100;wet.connect(reverb);reverb.connect(rg);rg.connect(mGain);
    const voices={};for(const k of ['pads','bass','bells','drums','bongos','shaker']){const g=ac.createGain(),send=ac.createGain();g.gain.value=send.gain.value=s.volume[k]/100;g.connect(mGain);send.connect(wet);g.send=send;voices[k]=g}
    const noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.12),ac.sampleRate);{const d=noise.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1}
    const tone=(k,n,t,d,v,type='sine',attack=.02,space=.3,detune=0)=>{const o=ac.createOscillator(),g=ac.createGain(),send=ac.createGain();o.type=type;o.frequency.value=440*2**((n-69)/12);o.detune.value=detune;o.connect(g);g.connect(voices[k]);g.connect(send);send.gain.value=space;send.connect(voices[k].send);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(attack,d*.8));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.03);o.onended=()=>{o.disconnect();g.disconnect();send.disconnect()}};
    const drum=(k,t,f,v,d)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(voices[k]);o.start(t);o.stop(t+d);o.onended=()=>{o.disconnect();g.disconnect()}};
    const shake=t=>{const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=noise;f.type='bandpass';f.frequency.value=3900;f.Q.value=.7;o.connect(f);f.connect(g);g.connect(voices.shaker);g.gain.setValueAtTime(.0175,t);g.gain.exponentialRampToValueAtTime(.0001,t+.1);o.start(t);o.stop(t+.11);o.onended=()=>{o.disconnect();f.disconnect();g.disconnect()}};
    let step=0,next=t0()+.08;
    const sched=until=>{
      if(next<t0()-.2)next=t0()+.03;
      while(next<until){const u=60/s.bpm/4,i=step%64,b=Math.floor(i/16),p=i%16,t=next+(p%2?u*.12:0);
        if(p===0){M_CHORDS[b].forEach((n,j)=>{tone('pads',n,t+j*.035,u*19,.065,'sine',s.attack/1000,.8,-4);tone('pads',n,t+j*.035,u*19,.065*.38,'triangle',s.attack/1000+.2,.8,5)});tone('pads',M_CHORDS[b][4]+12,t,u*18,.065*.25,'sine',1.1,1)}
        if(p===0||p===8)tone('bass',M_BASS[b],t,u*5,.15,'sine',.08,.06);
        let n=M_MELODY[i];if(n!=null&&p%4!==2&&((i*37+11)%100)<s.density){n+=s.bellOctave*12;tone('bells',n,t,1.5,.035,s.wave==='triangle'?'triangle':'sine',.045,.85);tone('bells',n+12,t,.25,.035*.12,'sine',.015,.9);if(s.wave==='soft bell')tone('bells',n+19,t,.4,.009,'sine',.01,.9)}
        if(p===12)tone('pads',M_CHORDS[b][2]+12,t,u*10,.025,'sine',.6,1);
        if(s.patterns.drums.includes(p))drum('drums',t,90,.085,.25);
        if(s.patterns.bongos.includes(p))drum('bongos',t,220,.0275,.11);
        if(s.patterns.shaker.includes(p))shake(t);
        step++;next+=u}};
    if(offlineUntil)sched(offlineUntil);else{sched(t0()+.12);music=setInterval(()=>sched(t0()+.12),25)}
  }
  // Effects Zach re-made in his SFX Lab (audio/sfx/*.js, exported from the lab as-is) replace the built-in synth
  // for those sounds once they've loaded; until then (or if one fails) the built-in version plays.
  // The lab plays straight to the speakers, so undo the effects bus (.7) and master (.9) to match its level.
  const LAB={launch:'01-launch',landing:'02-landing-boink',sand:'03-sand-crunch',bug:'05-glow-bug-pop',tap:'07-meter-tap',snap:'22-croc-snap'},labBuf={};let labLoading=false;
  function loadLab(){if(labLoading||!ac)return;labLoading=true;for(const [k,f] of Object.entries(LAB))import('./audio/sfx/'+f+'.js').then(m=>m.prepare(ac)).then(b=>{labBuf[k]=b}).catch(()=>{})}
  function playLab(k){const b=labBuf[k];if(!b||!ac||base)return false;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=1/(.7*.9);s.connect(g);g.connect(sfxBus);s.start(t0());return true}
  const useLab=(name,pick)=>{const orig=api[name];api[name]=(...a)=>{const k=pick(...a);if(k&&playLab(k))return;return orig(...a)}};
  api._lab=()=>Object.keys(labBuf);
  useLab('launch',()=>'launch');useLab('land',sand=>sand?'sand':'landing');useLab('pop',v=>v===0?'bug':null);useLab('meter',p=>p?null:'tap');useLab('snap',()=>'snap');
  return api;
})();
// ===== Plateaus: raised ground in up to three levels =====
// World coordinates are ground coordinates. A plateau's footprint is its outline on the ground; its top is drawn
// lifted by its height and its cliff hangs from the top down to the ground (or the plateau it stands on).
// Anything standing on it is drawn lifted too, and a frog behind it is hidden by it.
// A hop can climb 2 levels (a bounce 1); higher cliffs stop the frog. Dropping off is always fine.
const LIFT=34,PLAT_SQUASH=.8;let climbCap=99,flightBase=0,liftShown=0;
function plats(){const L=levels[levelIndex];if(!L.plateaus)return [];if(!L._plats){
  const list=L.plateaus.map(p=>{const xs=p.points.map(q=>q[0]),ys=p.points.map(q=>q[1]),cy=(Math.min(...ys)+Math.max(...ys))/2;
    const pts=shapePoints({points:p.points.map(([x,y])=>[x,cy+(y-cy)*PLAT_SQUASH])});return{foot:pts,h:p.h,box:polyBox(pts)}});
  list.sort((a,b)=>a.h-b.h);
  // What each plateau stands on (so a summit's cliff only drops to the terrace under it).
  for(const p of list){const c={x:(p.box.minX+p.box.maxX)/2,y:(p.box.minY+p.box.maxY)/2};p.on=0;for(const q of list)if(q!==p&&q.h<p.h&&inPolygon(c.x,c.y,q.foot))p.on=Math.max(p.on,q.h)}
  L._plats=list}return L._plats}
const inFoot=(pl,x,y)=>x>pl.box.minX&&x<pl.box.maxX&&y>pl.box.minY&&y<pl.box.maxY&&inPolygon(x,y,pl.foot);
function elevAt(p){let e=0;for(const pl of plats())if(pl.h>e&&inFoot(pl,p.x,p.y))e=pl.h;return e}
const liftAt=(x,y)=>plats().length?elevAt({x,y})*LIFT:0;
function plateauBlock(x,y,cap){for(const pl of plats())if(pl.h>cap&&inFoot(pl,x,y))return pl;return null}
function plateauCollide(p,v){
  if(!plats().length)return;const pl=plateauBlock(p.x,p.y,climbCap);if(!pl)return;
  const sp=Math.hypot(v.x,v.y)||1,ux=v.x/sp,uy=v.y/sp;
  for(let k=0;k<40&&plateauBlock(p.x,p.y,climbCap);k++){p.x-=ux*3;p.y-=uy*3}
  let best=null;for(let i=0;i<pl.foot.length;i++){const a=pl.foot[i],b=pl.foot[(i+1)%pl.foot.length],q=closest(p.x,p.y,a,b),d=Math.hypot(p.x-q.x,p.y-q.y);if(!best||d<best.d)best={a,b,d}}
  const ex=best.b.x-best.a.x,ey=best.b.y-best.a.y,l=Math.hypot(ex,ey)||1;let n={x:-ey/l,y:ex/l};if(inFoot(pl,p.x+n.x*6,p.y+n.y*6)){n.x*=-1;n.y*=-1}
  const dot=v.x*n.x+v.y*n.y;if(dot<0){v.x=(v.x-2*dot*n.x)*.6;v.y=(v.y-2*dot*n.y)*.6;if(!simulating){haptic();SFX.land(true,0)}}
}
function settleTerrain(){}
// The ground-shape outline of the cliff + top, used to hide things behind a plateau.
function silhouettePts(pl){
  if(pl._sil)return pl._sil;const f=pl.foot,n=f.length,top=pl.h*LIFT,base=pl.on*LIFT;let li=0,ri=0;
  f.forEach((q,i)=>{if(q.x<f[li].x)li=i;if(q.x>f[ri].x)ri=i});
  const chain=(from,to)=>{const out=[];for(let i=from;;i=(i+1)%n){out.push(f[i]);if(i===to)break}return out};
  const a=chain(li,ri),b=chain(ri,li),aN=a.reduce((s,q)=>s+q.y,0)/a.length<b.reduce((s,q)=>s+q.y,0)/b.length;
  const north=aN?a:b,south=aN?b:a;
  return pl._sil=[...north.map(q=>({x:q.x,y:q.y-top})),...south.map(q=>({x:q.x,y:q.y-base}))];
}
function plateauSilhouette(pl){const pts=silhouettePts(pl);ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts)ctx.lineTo(q.x,q.y);ctx.closePath()}
// Drawn like the sketch: one flat violet wall from the ground (or the terrace below) up to the top,
// then the top in deep green with a soft lighter rim just inside its edge.
function drawPlateaus(){
  const PT=(theme()||{}).plateau;
  if(levels[levelIndex].map)return;
  const r=viewRect(140);
  for(const pl of plats()){const b=pl.box,top=pl.h*LIFT;if(b.maxX<r.l||b.minX>r.r||b.maxY<r.t||b.minY-top>r.b)continue;
    ctx.beginPath();plateauSilhouette(pl);ctx.fillStyle=(PT?PT.wall:'#261A48');ctx.fill();
    ctx.save();ctx.beginPath();pl.foot.forEach((q,i)=>i?ctx.lineTo(q.x,q.y-top):ctx.moveTo(q.x,q.y-top));ctx.closePath();
    ctx.fillStyle=(PT?PT.top:'#163029');ctx.fill();ctx.clip();ctx.strokeStyle=(PT?PT.rim:'#35544B');ctx.lineWidth=4;ctx.stroke();ctx.restore();
  }
}
// Hide whatever is drawn in fn() where a plateau stands in front of it (the thing is at ground level behind it).
function behindPlateaus(x,y,e,fn){
  const cover=plats().filter(pl=>pl.h>e&&y<pl.box.maxY&&x>pl.box.minX-40&&x<pl.box.maxX+40&&y>pl.box.minY-pl.h*LIFT-80&&!inFoot(pl,x,y));
  if(!cover.length)return fn();
  ctx.save();const r=viewRect(200);for(const pl of cover){ctx.beginPath();ctx.rect(r.l,r.t,r.r-r.l,r.b-r.t);plateauSilhouette(pl);ctx.clip('evenodd')}fn();ctx.restore();
}
// ===== Power-ups =====
// Found in item spots (or bought with coins in the shop, on the frog screen of the world map). Arm one from the
// bottom-left button: its icon rides on the frog's back and the next shot uses it up.
var ITEMS_KEY='glow-frog-items',COINS_KEY='glow-frog-coins';
const POWERUPS=[
  {id:'rocket',name:'Rocket',price:30,odds:.4,desc:'Your next shot reaches 35% farther, with the power to match.'},
  {id:'clock',name:'Slow-mo clock',price:20,odds:.4,desc:'The shot meter swings at half speed, so you can lock in a perfect tap.'},
  {id:'crazy',name:'Crazy shot',price:40,odds:.2,desc:'Your next shot goes 25% farther with a bigger perfect zone. Then you’re dizzy: the shot after it is half power.'}];
const PU_PATH={
  rocket:['M12 2c3 2.4 4.4 5.8 4.4 9.6V16H7.6v-4.4C7.6 7.8 9 4.4 12 2z','M7.6 11.5 4.5 15.5V18h3.1zM16.4 11.5l3.1 4V18h-3.1z','M9.6 17h4.8L12 22.5z'],
  clock:['M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z','M12 9v4.2l3 1.8','M5 5.5 8 3M19 5.5 16 3'],
  crazy:['M12 12.2a1 1 0 1 1 1-1.2 2.6 2.6 0 1 1-4 2.4 4.4 4.4 0 1 1 7.6-3.6 6.2 6.2 0 1 1-10.6 5.4']};
const PU_COL={rocket:'#ff4fa8',clock:'#3dffb0',crazy:'#ffd23f'};
const PU_SVG={};for(const id in PU_PATH)PU_SVG[id]=`<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${PU_COL[id]}">`+PU_PATH[id].map((d,i)=>`<path d="${d}"${id==='rocket'&&i===2?' fill="#ff7a1a" stroke="none"':id==='rocket'&&i===0?' fill="currentColor" fill-opacity=".25"':''}/>`).join('')+(id==='rocket'?'<circle cx="12" cy="9" r="1.7"/>':'')+'</svg>';
const puOf=id=>POWERUPS.find(p=>p.id===id);
function bag(){const b=load(ITEMS_KEY,{});return b&&typeof b==='object'?b:{}}
function bagAdd(id,n=1){const b=bag();b[id]=Math.max(0,(b[id]||0)+n);save(ITEMS_KEY,b);updatePuButton()}
function coins(){return Math.max(0,load(COINS_KEY,0)|0)}
function addCoins(n){save(COINS_KEY,Math.max(0,coins()+n));updatePuButton()}
function human(){const p=typeof active==='function'&&players.length?active():null;return p&&!p.cpu&&mode!=='map'&&mode!=='title'?p:null}
const boostOn=id=>{const p=human();return !!(p&&p.boost===id)};
const dizzyNow=()=>{const p=human();return !!(p&&p.dizzy)};
function boostMul(){return boostOn('rocket')?1.35:boostOn('crazy')?1.25:1}
// Share of full power you have right now: sand is a quarter, dizzy is half. The target's reach shrinks to match.
function powerCap(){return(sandHits(frog)?.25:1)*(dizzyNow()?.5:1)}
function meterPeriod(){return boostOn('clock')?METER_PERIOD*2:METER_PERIOD}
function fullZone(){return boostOn('crazy')?.82:FULL_ZONE}
function canArm(){return !!human()&&!moving&&!won&&!pendingLaunch&&!exploring}
// Fired: the armed power-up is spent; a crazy shot leaves you dizzy once you land.
function useBoost(){const p=human();if(!p)return null;const id=p.boost||null;p.dizzy=false;if(id){p.boost=null;bagAdd(id,-1);if(id==='crazy')p.dizzyNext=true}updatePuButton();return id}
function boostLanded(){const p=human();if(p&&p.dizzyNext){p.dizzyNext=false;p.dizzy=true;setTimeout(()=>toast('Dizzy! Next shot is half power'),300)}}
// Item spots: a chance at a power-up, coins most of the time, points otherwise. The computer only takes points.
function itemSpotPrize(c){
  const p=active(),r=Math.random();
  if(p&&!p.cpu&&r<.25){let k=Math.random(),it=POWERUPS[0];for(const q of POWERUPS){if(k<q.odds){it=q;break}k-=q.odds}
    bagAdd(it.id);pointTags.push({x:c.x,y:c.y-50,life:1.8,label:`${it.name}!`});setTimeout(()=>toast(`${it.name} found · tap the bolt to use it`),350);return true}
  if(p&&!p.cpu&&r<.7){const n=[5,10,10,15,25][Math.floor(Math.random()*5)];addCoins(n);pointTags.push({x:c.x,y:c.y-50,life:1.6,label:`+${n} coins`});return true}
  return false;
}
let puShown=null,puDim=null;
function updatePuButton(){const b=document.getElementById('pu-button');if(!b)return;const n=POWERUPS.reduce((a,it)=>a+(bag()[it.id]||0),0),p=human();
  $('pu-count').textContent=n?String(n):'';b.classList.toggle('armed',!!(p&&p.boost));b.style.setProperty('--pu',p&&p.boost?PU_COL[p.boost]:'')}
function puStep(){const show=mode==='round'||mode==='practice';if(show!==puShown){puShown=show;$('pu-button').classList.toggle('hidden',!show);updatePuButton()}
  const dim=show&&!canArm();if(dim!==puDim){puDim=dim;$('pu-button').classList.toggle('dim',dim)}}
function showPowerups(){
  if(!canArm()){toast(isCpuTurn()?'Power-ups wait for your turn':'Wait for your frog to land');return}
  const b=bag(),p=human(),own=POWERUPS.filter(it=>(b[it.id]||0)>0);
  $('pu-coins').innerHTML=`<i class="coin"></i>${coins()} coins`;
  $('pu-list').innerHTML=(own.length?own.map(it=>{const on=p.boost===it.id;return `<div class="pu-card${on?' on':''}"><div class="pu-ic">${PU_SVG[it.id]}</div><div class="pu-tx"><b>${it.name} <span>×${b[it.id]}</span></b><span>${it.desc}</span></div><button class="pu-go" data-use="${it.id}">${on?'Cancel':'Use'}</button></div>`}).join('')
    :'<p class="pu-empty">No power-ups yet. Land on item spots for a chance at one, or save up coins and buy them in the shop: tap the frog button on the world map.</p>')
    +(p.dizzy?'<p class="pu-note">You’re dizzy: this shot is half power.</p>':'');
  for(const el of document.querySelectorAll('[data-use]'))el.onclick=()=>{const id=el.dataset.use;p.boost=p.boost===id?null:id;updatePuButton();if(p.boost){closeScreens();toast(`${puOf(id).name} ready · it goes with your next shot`)}else showPowerups()};
  openScreen('pu-screen');
}
function showShop(){
  const b=bag(),c=coins();$('shop-coins').innerHTML=`<i class="coin"></i>${c} coins`;
  $('shop').innerHTML=POWERUPS.map(it=>`<div class="pu-card"><div class="pu-ic">${PU_SVG[it.id]}</div><div class="pu-tx"><b>${it.name} <span>×${b[it.id]||0}</span></b><span>${it.desc}</span></div><button class="pu-go buy" data-buy="${it.id}"${c<it.price?' disabled':''}><i class="coin"></i>${it.price}</button></div>`).join('');
  for(const el of document.querySelectorAll('[data-buy]'))el.onclick=()=>{const it=puOf(el.dataset.buy);if(mode==='round'||mode==='practice'){toast('The shop is closed during play');return}if(coins()<it.price)return;addCoins(-it.price);bagAdd(it.id);haptic();showShop()};
}
function setFrogTab(t){for(const b of document.querySelectorAll('[data-ftab]'))b.setAttribute('aria-pressed',String(b.dataset.ftab===t));
  for(const id of ['frog-grid','frog-sub','frog-count'])$(id).classList.toggle('hidden',t!=='frogs');for(const id of ['shop','shop-coins','shop-sub'])$(id).classList.toggle('hidden',t!=='shop');
  $('frogs-title').textContent=t==='shop'?'Shop':'Your frogs';if(t==='shop')showShop()}
// Short on power (sand, dizzy): a dashed ring marks how far the target can reach, labelled with the share left.
function drawReach(k){const cap=powerCap();if(cap>=1)return;const R=maxRange(),fl=liftShown;
  ctx.save();ctx.setLineDash([6*k,8*k]);ctx.lineWidth=2.5*k;ctx.strokeStyle=cap<.5?'#e4c58e':'#ffd23f';ctx.globalAlpha=.55+.15*Math.sin(clock*3);
  ctx.beginPath();ctx.ellipse(frog.x,frog.y-fl,R,R*OVAL,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  ctx.font=`700 ${13*k}px Fredoka, system-ui`;ctx.textAlign='center';ctx.fillStyle=ctx.strokeStyle;ctx.shadowColor='#000';ctx.shadowBlur=4;
  ctx.fillText(cap<.5?'¼ power':'½ power',frog.x,frog.y-fl-R*OVAL-6*k);ctx.restore()}
// The armed power-up rides on the frog's back (and a rocket trails sparks while it flies); dizzy frogs get circling stars.
function drawBackItem(angle,h){
  if(!frogIsActive())return;const p=human(),id=moving&&shot?shot.boost:p&&p.boost;
  if(id){const a=angle,x=frog.x-Math.sin(a)*8,y=frog.y-h+2+Math.cos(a)*7,bob=moving?0:Math.sin(clock*4)*1.2;
    if(id==='rocket'&&moving&&shot&&!shot.landed&&Math.random()<.7)particles.push({x:x+Math.sin(a)*8+(Math.random()-.5)*4,y:y-liftShown-Math.cos(a)*6,vx:Math.sin(a)*60+(Math.random()-.5)*30,vy:-Math.cos(a)*60+(Math.random()-.5)*30,life:.35,color:Math.random()<.5?PAL.orange:'#ffd23f'});
    ctx.save();ctx.translate(x,y-4+bob);ctx.beginPath();ctx.arc(0,0,6.8,0,Math.PI*2);ctx.fillStyle='rgba(7,6,15,.85)';ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=PU_COL[id];ctx.shadowColor=PU_COL[id];ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;
    ctx.scale(.44,.44);ctx.translate(-12,-12.5);ctx.strokeStyle=PU_COL[id];ctx.lineWidth=2.6;ctx.lineCap='round';ctx.lineJoin='round';
    PU_PATH[id].forEach((d,i)=>{const P=new Path2D(d);if(id==='rocket'&&i===2){ctx.fillStyle=PAL.orange;ctx.fill(P)}else{if(id==='rocket'&&i===0){ctx.fillStyle=PU_COL[id]+'55';ctx.fill(P)}ctx.stroke(P)}});
    if(id==='rocket'){ctx.beginPath();ctx.arc(12,9,1.7,0,Math.PI*2);ctx.stroke()}ctx.restore()}
  if(dizzyNow()&&!moving){for(let k=0;k<3;k++){const t=clock*3+k*Math.PI*2/3,sx=frog.x+Math.cos(t)*11,sy=frog.y-h-19+Math.sin(t)*4;ctx.save();ctx.translate(sx,sy);ctx.rotate(clock*4+k);ctx.beginPath();for(let j=0;j<10;j++){const r=j%2?1.6:4,u=j*Math.PI/5;ctx.lineTo(Math.cos(u)*r,Math.sin(u)*r)}ctx.closePath();ctx.fillStyle='#ffd23f';ctx.globalAlpha=Math.sin(t)>0?1:.55;ctx.shadowColor='#ffd23f';ctx.shadowBlur=6;ctx.fill();ctx.restore()}}
}
// ===== Firing style: target + power meter (optional) =====
// Drag anywhere to slide the target (relative, like an invisible joystick), tap to lock it,
// then tap again as the meter swings. Top of the meter is full power: you land on the target.
var fireMode='sling';try{if(localStorage.getItem('glow-frog-fire')==='target')fireMode='target'}catch(e){}
var tgt=null,tgtPhase='aim',meterT=0,tap=null;
const METER_PERIOD=1.5,FULL_ZONE=.95,MISS_POWER=.82;
var targetSize=.7;try{const v=parseFloat(localStorage.getItem('glow-frog-target-size'));if(v>=.3&&v<=1.6)targetSize=v}catch(e){}
function shotMag(p){return(settings.minimumPower+(760-settings.minimumPower)*p)*1.29*settings.shotPower*boostMul()*powerCap()}
function firstHop(p){return shotMag(p)*(.25+.45*Math.sqrt(p))}
function maxRange(){return firstHop(1)}
function meterValue(){const P=meterPeriod(),u=(meterT%P)/P;return u<.5?u*2:2-u*2}
function clampTarget(){if(!tgt)return;let dx=tgt.x-frog.x,dy=tgt.y-frog.y,d=Math.hypot(dx,dy);const MR=maxRange();if(d>MR){tgt.x=frog.x+dx/d*MR;tgt.y=frog.y+dy/d*MR;d=MR}
  // Anything the frog can't hop over stops the target ON it (rocks, palm trunks, the rail), so the bounce is clear.
  tgt.blocked=false;if(d<1)return;const ux=dx/d,uy=dy/d,trunks=palmTrunks();
  const rd=(x,y)=>{let m=Infinity;for(const q of barriers){const c=closest(x,y,q.a,q.b),v=Math.hypot(x-c.x,y-c.y)-q.r-R;if(v<m)m=v}for(const t of trunks){const v=Math.hypot(x-t.x,y-t.y)-t.r-R;if(v<m)m=v}return m};
  if(rd(frog.x,frog.y)<0)return;
  const cap=elevAt(frog)+2;
  for(let t=0;t<=d;t+=6){const x=frog.x+ux*t,y=frog.y+uy*t;
    if(plats().length&&plateauBlock(x,y,cap)){const b=Math.max(0,t-6);tgt.x=frog.x+ux*b;tgt.y=frog.y+uy*b;tgt.blocked=true;return}
    if(!inside(x,y)){let lo=Math.max(0,t-6),hi=t;for(let k=0;k<12;k++){const m=(lo+hi)/2;if(inside(frog.x+ux*m,frog.y+uy*m))lo=m;else hi=m}tgt.x=frog.x+ux*lo;tgt.y=frog.y+uy*lo;tgt.blocked=true;return}
    if(rd(x,y)<0){let best=t,bv=rd(x,y);for(let u=t;u<=Math.min(d,t+80);u+=3){const v=rd(frog.x+ux*u,frog.y+uy*u);if(v<bv){bv=v;best=u}else if(v>bv+2)break}tgt.x=frog.x+ux*best;tgt.y=frog.y+uy*best;tgt.blocked=true;return}}
  if(edgeDistance(course,tgt.x,tgt.y)<2)tgt.blocked=true;
}
// On the world map there's no cup to aim at, so the target comes back where your last shot went (same direction and reach).
let mapAim=null;
function initTarget(){if(mode==='map'&&mapAim){tgt={x:frog.x+mapAim.ux*mapAim.r,y:frog.y+mapAim.uy*mapAim.r};heading=Math.atan2(mapAim.uy,mapAim.ux)+Math.PI/2;tgtPhase='aim';meterT=0;return}const dx=hole.x-frog.x,dy=hole.y-frog.y,d=Math.hypot(dx,dy)||1,r=Math.min(d,maxRange()*.6);tgt={x:frog.x+dx/d*r,y:frog.y+dy/d*r};tgtPhase='aim';meterT=0}
function targetReady(){return fireMode==='target'&&mode!=='title'&&!(mode==='map'&&gatePending)&&!uiOpen()&&!moving&&!won&&!exploring&&!isCpuTurn()&&turnWait<=0&&turnIntro<=0}
function targetStep(dt){
  devilStep();
  if(mode==='map'&&won&&mapCupWorld&&!gatePending&&!uiOpen())mapCupOut();
  const show=targetReady();
  if(show&&!tgt)initTarget();
  if(tgt)clampTarget();
  if(show&&tgtPhase==='meter')meterT+=dt;
  const cm=isCpuTurn()&&cpu&&cpu.meter&&cpu.meter.t>=0?cpu.meter:null;
  const m=$('meter'),on=show&&tgtPhase==='meter'||!!cm;m.classList.toggle('hidden',!on);
  if(on){const v=cm?(cm.val||0):meterValue();$('meter-fill').style.height=(v*100).toFixed(1)+'%';$('meter').classList.toggle('slow',!cm&&boostOn('clock'))}
  puStep();
}
function fireTarget(){
  SFX.meter(meterValue()>=fullZone());
  const v=meterValue(),perfect=v>=fullZone(),m=perfect?1:v*MISS_POWER,dx=tgt.x-frog.x,dy=tgt.y-frog.y,D=Math.hypot(dx,dy);
  if(D<4){tgtPhase='aim';return}
  const want=D*m;let lo=0,hi=1;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(firstHop(mid)<want)lo=mid;else hi=mid}
  const p=(lo+hi)/2,dist=Math.max(firstHop(p),1),dur=.25+.45*Math.sqrt(p),mag=Math.min(dist,want||dist)/dur,ux=dx/D,uy=dy/D;
  if(perfect){pointTags.push({x:frog.x,y:frog.y-30,life:1.1,label:'Perfect!'});haptic(true)}
  if(mode==='map')mapAim={ux,uy,r:D};
  tgt=null;tgtPhase='aim';meterT=0;
  launch({x:ux*mag,y:uy*mag,p,pull:Math.max(.05,Math.pow(p,1/2.2)),ux,uy});
}
function targetDown(e){tap={sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),moved:false}}
function targetMove(e){
  if(!tap)return;const dx=e.clientX-tap.x,dy=e.clientY-tap.y;tap.x=e.clientX;tap.y=e.clientY;
  if(Math.hypot(e.clientX-tap.sx,e.clientY-tap.sy)>9){if(!tap.moved&&tgtPhase==='meter'){tgtPhase='aim';meterT=0}tap.moved=true}
  if(tap.moved&&tgt&&tgtPhase==='aim'){tgt.x+=dx*1.4/view.s;tgt.y+=dy*1.4/view.s;clampTarget()}
}
function targetUp(cancel){
  if(!tap)return;const quick=!tap.moved&&performance.now()-tap.t<400;tap=null;
  if(cancel||!quick||!tgt)return;
  if(tgtPhase==='aim'){tgtPhase='meter';meterT=0;haptic();SFX.lock()}
  else fireTarget();
}
// Shot preview: where a perfect tap goes after the target (the bounces) and which orbs it pops on the way.
let previewCache=null;
function shotPreview(){
  if(!tgt)return null;const key=[Math.round(tgt.x),Math.round(tgt.y),Math.round(frog.x),Math.round(frog.y)].join();
  if(previewCache&&(previewCache.key===key||performance.now()-previewCache.at<90))return previewCache;
  const dx=tgt.x-frog.x,dy=tgt.y-frog.y,D=Math.hypot(dx,dy);if(D<4)return previewCache={key,at:performance.now(),lands:[],trace:[],orbs:[]};
  let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(firstHop(m)<D)lo=m;else hi=m}
  const r=previewShot((lo+hi)/2,Math.atan2(dy,dx));
  // A hop that lands in (or rests by) the cup ends there, so don't draw bounces past it.
  const cupR=19*settings.cupSize+3*settings.frogSize,hit=r.lands.findIndex(q=>Math.hypot(q.x-hole.x,q.y-hole.y)<cupR);
  if(hit>=0){r.lands=r.lands.slice(0,hit+1);const cut=r.trace.findIndex(q=>Math.hypot(q.x-hole.x,q.y-hole.y)<cupR);if(cut>=0)r.trace=r.trace.slice(0,cut+1)}
  else if(Math.hypot(r.end.x-hole.x,r.end.y-hole.y)<LIP)r.lands=r.lands.slice();
  const orbs=extras().orbs.filter(o=>!o.taken&&r.trace.some((q,k)=>k&&segD(o,r.trace[k-1],q)<ORB_R[o.v]+10));
  return previewCache={key,at:performance.now(),lands:r.lands,trace:r.trace,orbs};
}
function drawPreview(locked,k){
  const pv=shotPreview();if(!pv)return;
  // Orbs on the path light up with their value.
  for(const o of pv.orbs){const R=ORB_R[o.v]+8+2*Math.sin(clock*8),y=o.y-liftAt(o.x,o.y)-24-4*Math.sin(clock*2+o.ph);ctx.beginPath();ctx.arc(o.x,y,R,0,Math.PI*2);ctx.strokeStyle=orbCol()[o.v];ctx.lineWidth=2.5;ctx.stroke();
    ctx.font='700 13px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle=orbCol()[o.v];ctx.fillText('+'+ORB_VAL[o.v],o.x,y-R-5)}
}
function drawTarget(){
  if(!targetReady()||!tgt)return;
  const dx=tgt.x-frog.x,dy=tgt.y-frog.y,D=Math.hypot(dx,dy),locked=tgtPhase==='meter',k=uiK(),pulse=1+.06*Math.sin(clock*5);
  drawReach(k);
  // Dotted arc from the frog to the landing spot.
  ctx.save();ctx.setLineDash([2*k,9*k]);ctx.lineCap='round';ctx.lineWidth=4*k;ctx.strokeStyle=locked?PAL.lime:PAL.cream;ctx.globalAlpha=.85;
  const fl0=liftShown,tl0=liftAt(tgt.x,tgt.y);ctx.beginPath();ctx.moveTo(frog.x,frog.y-fl0);ctx.quadraticCurveTo(frog.x+dx/2,(frog.y-fl0+tgt.y-tl0)/2-D*.35,tgt.x,tgt.y-tl0);ctx.stroke();ctx.restore();
  drawPreview(locked,k);
  const tl=liftAt(tgt.x,tgt.y);
  behindPlateaus(tgt.x,tgt.y,elevAt(tgt),()=>{
  ctx.save();ctx.translate(tgt.x,tgt.y-tl);
  const persp=1-.5*Math.min(1,D/maxRange()),r=26*k*pulse*targetSize*persp,col=tgt.blocked?PAL.orange:locked?PAL.lime:PAL.pink;
  ctx.beginPath();ctx.ellipse(0,0,r,r*OVAL,0,0,Math.PI*2);ctx.fillStyle=tgt.blocked?'rgba(255,122,26,.18)':locked?'rgba(182,255,59,.16)':'rgba(255,79,168,.14)';ctx.fill();
  ctx.lineWidth=3*k*Math.max(.6,targetSize*persp);ctx.strokeStyle=col;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,r*.38,r*.38*OVAL,0,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();
  ctx.lineWidth=2.5*k*Math.max(.6,targetSize*persp);ctx.beginPath();for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const c=Math.cos(a),s=Math.sin(a)*OVAL;ctx.moveTo(c*r*1.2,s*r*1.2);ctx.lineTo(c*r*1.6,s*r*1.6)}ctx.stroke();
  ctx.restore();
  });
}
function setFireMode(m){fireMode=m;try{localStorage.setItem('glow-frog-fire',m)}catch(e){}tgt=null;tgtPhase='aim';tap=null;aim=null;aimTarget=null;dragStart=null;
  for(const b of document.querySelectorAll('[data-fire]'))b.setAttribute('aria-pressed',String(b.dataset.fire===m));$('target-size-row').classList.toggle('hidden',m!=='target')}
{const z=$('target-size'),o=$('target-size-value'),show=()=>o.textContent=targetSize.toFixed(2)+'×';z.value=targetSize;show();const mp=$('menu'),pk=on=>mp.classList.toggle('peek',on);for(const ev of ['pointerdown','touchstart'])z.addEventListener(ev,()=>pk(true),{passive:true});for(const ev of ['pointerup','pointercancel','touchend','change'])z.addEventListener(ev,()=>pk(false));z.addEventListener('input',()=>{targetSize=Number(z.value);show();try{localStorage.setItem('glow-frog-target-size',String(targetSize))}catch(e){}})}
for(const b of document.querySelectorAll('[data-fire]'))b.onclick=()=>setFireMode(b.dataset.fire);
document.addEventListener('click',e=>{const b=e.target.closest('button,.hole-pick,[data-cpus],[data-level],[data-fire]');if(!b)return;if(b.id==='explore')SFX.map(!exploring);else SFX.ui()},true);
{const so=$('sound'),mu=$('music');so.checked=SFX.sound;mu.checked=SFX.musicOn;so.addEventListener('change',()=>SFX.setSound(so.checked));mu.addEventListener('change',()=>SFX.setMusic(mu.checked))}
setFireMode(fireMode);
function pointerDistance(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function pointerCenter(){const [a,b]=[...pointers.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
const exploreButton=document.getElementById('explore');
// Testing aid: tap the zoom pill to see the whole course at once; tap again to go back.
let fitBack=null;document.getElementById('explore-zoom').onclick=()=>{if(!exploring)return;if(fitBack){setZoom(fitBack.z);view.x=fitBack.x;view.y=fitBack.y;fitBack=null}else{fitBack={z:zoom,x:view.x,y:view.y};fitCourse()}$('fit-label').textContent=fitBack?'Back':'Fit all'};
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
    document.querySelector('#explore-zoom').classList.add('hidden');hint.textContent='Drag back anywhere, then release to jump.';fitBack=null;$('fit-label').textContent='Fit all';
    exploreButton.setAttribute('aria-pressed','false');setZoom(PLAY_ZOOM);Object.assign(view,cameraTarget());
  }
};
canvas.addEventListener('pointerdown',e=>{
  if(!drumAudio){try{drumAudio=new (window.AudioContext||window.webkitAudioContext)();drumAudio.resume()}catch{}}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
  if(exploring){if(pointers.size>=2){const center=pointerCenter();pinch={distance:pointerDistance(),zoom,anchor:{x:(center.x-view.x)/view.s,y:(center.y-view.y)/view.s}}}return}
  if(pointers.size>=2){aim=null;aimTarget=null;aimAngle=null;dragStart=null;tap=null;gestureBlocked=true;return}
  if(swim&&swim.ocean&&!uiOpen()){joy={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId};return}
  if(moving||won||uiOpen()||gestureBlocked||isCpuTurn()||turnIntro>0||gatePending)return;
  if(fireMode==='target'){targetDown(e);return}
  dragStart={x:e.clientX,y:e.clientY};dragNow={...dragStart};aimTarget={...frog};aimAngle=null;aim={...frog};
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
  if(joy&&joy.id===e.pointerId){joy.x=e.clientX;joy.y=e.clientY;return}
  if(fireMode==='target'&&!gestureBlocked){targetMove(e);return}
  if(dragStart&&!gestureBlocked){dragNow={x:e.clientX,y:e.clientY};aimTarget={x:frog.x+(e.clientX-dragStart.x)/view.s,y:frog.y+(e.clientY-dragStart.y)/view.s}}
});
let joy=null;
function endPointer(e,cancel=false){
  if(!pointers.has(e.pointerId))return;
  if(joy&&joy.id===e.pointerId){joy=null;pointers.delete(e.pointerId);return}
  if(fireMode==='target'&&!exploring)targetUp(cancel||gestureBlocked||pointers.size>1);
  if(!exploring&&dragStart&&!gestureBlocked&&!cancel){aimTarget={x:frog.x+(e.clientX-dragStart.x)/view.s,y:frog.y+(e.clientY-dragStart.y)/view.s};updateAim(.016);launch()}
  pointers.delete(e.pointerId);
  if(pointers.size<2)pinch=null;
  if(!pointers.size){gestureBlocked=false;aim=null;aimTarget=null;aimAngle=null;dragStart=null}
}
canvas.addEventListener('pointerup',e=>endPointer(e));canvas.addEventListener('pointercancel',e=>endPointer(e,true));
canvas.addEventListener('wheel',e=>{if(!exploring)return;e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)},{passive:false});
document.querySelector('#reset').onclick=()=>{menuPanel.classList.add('hidden');loadHole(levelIndex)};
// ===== Art: blacklight tiki arcade =====
// One palette for the whole game, so course, scenery, hazards and UI read as one brand.
const PAL=(()=>{const mint='#3dffb0',mintHi='#c8ffe9',lime='#b6ff3b',violet='#7b5cff',pink='#ff4fa8',orange='#ff7a1a',orangeHi='#ffc48a',cream='#fff1d6',green='#1f8a4a',greenDark='#145c33';
  return{void:'#07060f',ink:'#030305',carpet:'#110e3a',mint,mintHi,mintDeep:'#0b5a40',lime,violet,pink,orange,orangeHi,orangeDeep:'#8a3208',cream,green,greenDark,
  rough:'#08110d',pond:'#020304',sand:'#c9a564',
  cyan:mint,lily:mint,lilyDark:'#0b5a40',uvBlue:violet,blue:violet,fern:violet,fernDark:greenDark,yellow:orange,mushroom:pink,stem:cream,leafGreen:green,leafDark:greenDark,leafLime:lime,sandHi:'#c9a564'}})();
// Plants fade toward the room's darkness the farther they sit from the course.
let DIM=0,OUTLINE=false;const _shade={};
function C(c){if(!DIM||typeof c!=='string'||c[0]!=='#'||c.length!==7)return c;const T=(theme()||{}).dimTo||[24,20,56],k=c+DIM+T;if(_shade[k])return _shade[k];const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return _shade[k]=`rgb(${Math.round(r+(T[0]-r)*DIM)},${Math.round(g+(T[1]-g)*DIM)},${Math.round(b+(T[2]-b)*DIM)})`}
function line(points,color,width,glow=0){color=C(color);ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowBlur=DIM?0:glow;ctx.shadowColor=color;ctx.stroke();ctx.shadowBlur=0}
function circle(x,y,r,color,glow=0){color=C(color);if(propsGray)glow=0;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.shadowBlur=DIM?0:glow;ctx.shadowColor=typeof color==='string'?color:'#000';ctx.fill();ctx.shadowBlur=0;if(OUTLINE){ctx.strokeStyle=PAL.ink;ctx.lineWidth=2;ctx.stroke()}}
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
// ===== World themes: each world fills the palette slots from the Visual Rules; drawing stays the same =====
const THEMES={
  // Desert: daylight Wild West. Golden sand ground, red-rock mesas, sun-bleached dunes; the glow stays on
  // the rail, the cup, the props' UV rims and anything you can land on.
  desert:{rough:'#b07a2c',tint:'rgba(255,236,170,.16)',cupPool:'rgba(255,79,168,.06)',shore:'rgba(255,170,90,.16)',
    rail:{halo:'rgba(140,255,60,.16)',deep:'#2c6a10',main:'#8cff3a',hi:'#eaffb8'},spill:'255,214,120',
    carpet:{base:'#3a2010',motifs:'western',dim:'rgba(40,20,6,.55)'},dimTo:[70,40,14],
    sand:{lip:'#9a6424',fill:'#efc56c',marks:'rgba(120,70,20,.22)',ripples:'rgba(150,95,30,.32)'},
    plateau:{wall:'#8a3420',top:'#c0602e',rim:'#ffb070'},bed:{top:'#946226',side:'#6a4018'},rockPool:'rgba(255,190,90,.14)',
    rock:{dark:'#7a2e1a',light:'#ffad66',mid:'#b0482a'},rockRim:['#ffe08a','#ff7a1a','#8cff3a'],
    tips:['#8cff3a','#ff7a1a','#ffb347','#b07bff','#ff4fa8'],
    // Items: deep, saturated colours with dark outlines so they read on bright sand.
    ring:{outer:'#0b6f7a',inner:'#c8176a',goldOuter:'#1f7a14',goldInner:'#7a3a06',center:'#3a1a06',fill:'rgba(255,255,255,.28)',pool:'rgba(11,111,122,.06)',outline:'rgba(60,30,6,.55)'},
    noExtras:['shrooms','purples','geysers'],mystery:'bag',thorn:{base:'#2f7a2a',spine:'#ffe9a8',tip:'#ff7a1a',pool:'rgba(47,122,42,.10)'},
    pad:{fill:'rgba(120,64,18,.55)',ring:'#7a3a06',dash:'#3a1a06',hole:'rgba(60,30,6,.4)',pool:'rgba(122,58,6,.06)'},
    net:{bed:'#3a2410',rope:'#f0cf8e',pool:'rgba(122,58,6,.06)'},launchers:'western',noWater:true},
};
const theme=()=>THEMES[(levels[levelIndex]||{}).theme]||null;
// World rule: desert holes have no water patches, unless a hole is marked as an oasis.
for(const L of levels){const T=THEMES[L.theme];if(T&&T.noWater&&!L.oasis)L.puddles=[]}
// Desert carpet: black felt printed with UV horseshoes, stars, geckos and wavy violet dashes.
function westernMotif(g,k,c){
  g.strokeStyle=c;g.fillStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=3;
  if(k===0){g.beginPath();g.arc(0,0,7,Math.PI*.05,Math.PI*.95,true);g.stroke();for(const s of [-1,1]){g.beginPath();g.arc(s*6.3,2.6,1,0,Math.PI*2);g.fill()}}
  else if(k===1){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.6:6.2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()}
  else if(k===2){g.lineWidth=2.6;g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(0,-3,9,1);g.stroke();g.beginPath();g.ellipse(-9,0,3.4,2.4,0,0,Math.PI*2);g.fill();
    for(const [x,s] of [[-4,1],[4,1],[-4,-1],[4,-1]]){g.beginPath();g.moveTo(x,0);g.lineTo(x+2*s,4*s);g.stroke()}g.beginPath();g.moveTo(9,1);g.quadraticCurveTo(13,3,15,0);g.stroke()}
  else{g.lineWidth=3.2;g.beginPath();g.moveTo(-14,0);g.bezierCurveTo(-7,-5,-3,5,4,0);g.bezierCurveTo(8,-3,11,-2,14,0);g.stroke()}
}
let carpetFor=null;
function makeCarpet(){
  const U=260,S=2,c=document.createElement('canvas');c.width=c.height=U*S;const g=c.getContext('2d');g.scale(S,S);
  const T=theme();carpetFor=T;g.fillStyle=T?T.carpet.base:PAL.carpet;g.fillRect(0,0,U,U);
  if(T&&T.carpet.motifs==='western'){const r=rng(21),its=[];for(let i=0;i<54;i++){const k=Math.floor(r()*4);its.push({x:r()*U,y:r()*U,k,c:k===0?'#ff7a1a':k===1?(r()<.5?'#ff7a1a':'#ffd23f'):k===2?'#8cff3a':'#7b5cff',a:k===3?(r()-.5)*.4:r()*Math.PI*2,s:.9+r()*.5})}
    for(const it of its)for(const ox of [-U,0,U])for(const oy of [-U,0,U]){const x=it.x+ox,y=it.y+oy;if(x<-24||x>U+24||y<-24||y>U+24)continue;g.save();g.translate(x,y);g.rotate(it.a);g.scale(it.s,it.s);westernMotif(g,it.k,it.c);g.restore()}
    carpetPattern=ctx.createPattern(c,'repeat');try{carpetPattern.setTransform(new DOMMatrix().scale(1/S))}catch(e){}return}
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
  if(levels[levelIndex].map){drawOcean();return}
  if(!carpetPattern||carpetFor!==theme())makeCarpet();
  const r=viewRect(20);
  ctx.fillStyle=carpetPattern;ctx.fillRect(r.l,r.t,r.r-r.l,r.b-r.t);
  ctx.fillStyle=(theme()&&theme().carpet.dim)||'rgba(5,4,14,.8)';ctx.fillRect(r.l,r.t,r.r-r.l,r.b-r.t);
  // Light spill: the carpet brightens toward the glowing rails.
  if(farView())return;
  ctx.save();ctx.lineJoin='round';
  for(const [w,a] of [[300,.45]]){ctx.globalAlpha=a;tracePolygon(course);ctx.strokeStyle=carpetPattern;ctx.lineWidth=w;ctx.stroke()}
  ctx.globalAlpha=1;
  for(const [w,a] of [[160,.07]]){tracePolygon(course);ctx.strokeStyle=`rgba(${theme()?theme().spill:'61,255,176'},${a})`;ctx.lineWidth=w;ctx.stroke()}
  ctx.restore();
}

// --- Border foliage and tiki props, upright like a diorama ---
const PLANTS=['fan','spike','broad','fern','cattail','pads','shroom','blade','flower','berry','bush'];
// Distance to the rail, precomputed on a grid once per hole: setup asks this tens of thousands of times.
function railField(){
  if(course._rf)return course._rf;
  const C=16,M=780,b=bounds(),x0=b.minX-M,y0=b.minY-M,W=Math.ceil((b.maxX-b.minX+2*M)/C)+1,H=Math.ceil((b.maxY-b.minY+2*M)/C)+1,d=new Float32Array(W*H).fill(1e5),ins=new Uint8Array(W*H);
  for(let i=0;i<course.length;i++){const a=course[i],q=course[(i+1)%course.length];
    const i0=Math.max(0,Math.floor((Math.min(a.x,q.x)-M-x0)/C)),i1=Math.min(W-1,Math.ceil((Math.max(a.x,q.x)+M-x0)/C)),j0=Math.max(0,Math.floor((Math.min(a.y,q.y)-M-y0)/C)),j1=Math.min(H-1,Math.ceil((Math.max(a.y,q.y)+M-y0)/C));
    const ex=q.x-a.x,ey=q.y-a.y,l2=ex*ex+ey*ey||1;
    for(let j=j0;j<=j1;j++){const y=y0+j*C;for(let ii=i0;ii<=i1;ii++){const x=x0+ii*C,t=Math.max(0,Math.min(1,((x-a.x)*ex+(y-a.y)*ey)/l2)),v=Math.hypot(x-a.x-ex*t,y-a.y-ey*t),k=j*W+ii;if(v<d[k])d[k]=v}}}
  for(let j=0;j<H;j++){const y=y0+j*C,xs=[];for(let i=0;i<course.length;i++){const a=course[i],q=course[(i+1)%course.length];if((a.y>y)!==(q.y>y))xs.push(a.x+(q.x-a.x)*(y-a.y)/(q.y-a.y))}xs.sort((p,q)=>p-q);
    for(let n=0;n+1<xs.length;n+=2){const a=Math.max(0,Math.ceil((xs[n]-x0)/C)),e=Math.min(W-1,Math.floor((xs[n+1]-x0)/C));for(let i=a;i<=e;i++)ins[j*W+i]=1}}
  return course._rf={dist(x,y){const i=(x-x0)/C,j=(y-y0)/C,a=Math.floor(i),c=Math.floor(j);if(a<0||c<0||a>=W-1||c>=H-1)return edgeDistance(course,x,y);const fx=i-a,fy=j-c,g=(p,q)=>d[q*W+p];return (g(a,c)*(1-fx)+g(a+1,c)*fx)*(1-fy)+(g(a,c+1)*(1-fx)+g(a+1,c+1)*fx)*fy},
    inside(x,y){const i=Math.round((x-x0)/C),j=Math.round((y-y0)/C);if(i<0||j<0||i>=W||j>=H)return inside(x,y);const k=j*W+i;return d[k]>C*1.5?!!ins[k]:inside(x,y)}};
}
const railDist=(x,y)=>railField().dist(x,y),inCourse=(x,y)=>railField().inside(x,y);
function borderDecor(){
  if(course._decor)return course._decor;
  const r=rng(levelIndex*977+13),b=bounds(),M=720,G=40,grid=new Map(),out=[];
  const W=b.maxX-b.minX+2*M,H=b.maxY-b.minY+2*M,tries=Math.round(W*H/1500);
  for(let i=0;i<tries;i++){
    const x=b.minX-M+r()*W,y=b.minY-M+r()*H;
    if(inCourse(x,y))continue;
    const d=railDist(x,y);if(d>M)continue;
    if(r()>.95-.75*d/M)continue;
    const size=(.55+r()*.75)*(1+1.1*d/M),rad=28*size;
    const kRoll=r(),kind0=d>220&&kRoll<.06?'palm':'plant';
    const deep=(px,py)=>inCourse(px,py)&&railDist(px,py)>(kind0==='palm'?60:34);
    const above=inCourse(x,y-50*size)||inCourse(x,y-d-8);
    if(d<12||deep(x,y-50*size)||inCourse(x-24*size,y)||inCourse(x+24*size,y))continue;
    if(!above&&(inCourse(x-22*size,y-18*size)||inCourse(x+22*size,y-18*size)||inCourse(x,y-38*size)||d<rad*.5+18))continue;
    const gx=Math.floor(x/G),gy=Math.floor(y/G);let clash=false;
    for(let ix=gx-3;ix<=gx+3&&!clash;ix++)for(let iy=gy-3;iy<=gy+3&&!clash;iy++){const cell=grid.get(ix+','+iy);if(cell)clash=cell.some(p=>Math.hypot(p.x-x,p.y-y)<(p.rad+rad)*.52)}
    if(clash)continue;
    const desert=(theme()&&theme().carpet.motifs==='western');
    const roll=r(),kindBase=kind0==='palm'&&!inCourse(x,y-170*size)&&!inCourse(x+60*size,y-150*size)&&!inCourse(x-60*size,y-150*size)?'palm':d<260&&roll<.035?'torch':d<260&&roll<.06?'tiki':roll<.1?'rock':PLANTS[Math.floor(r()*PLANTS.length)];
    const kind=!desert?kindBase:kindBase==='palm'?'saguaro':kindBase==='torch'?'torch':kindBase==='tiki'?'skull':kindBase==='rock'?'boulder':DESERT_PLANTS[Math.floor(r()*DESERT_PLANTS.length)];
    const p={x,y,rad,size,kind,desert:desert&&kind!=='torch'||undefined,seed:r(),flip:r()<.5?-1:1,front:above&&(inCourse(x,y-50*size)||d<rad+14),dim:Math.round(Math.min(.9,Math.pow(Math.max(0,(d-50)/420),.8)*.9)*20)/20};
    out.push(p);const key=gx+','+gy;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(p);
  }
  const torches=out.filter(p=>p.kind==='torch');
  for(const p of out)p.lit=torches.reduce((m,t)=>Math.max(m,1-Math.hypot(t.x-p.x,t.y-p.y)/170),0);
  out.sort((p,q)=>p.y-q.y);
  return course._decor=out;
}
function leaf(len,wid,fill,vein){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(wid,-len*.42,0,-len);ctx.quadraticCurveTo(-wid,-len*.42,0,0);ctx.fillStyle=C(fill);ctx.fill();if(OUTLINE){ctx.strokeStyle=PAL.ink;ctx.lineWidth=2;ctx.stroke()}if(vein){ctx.beginPath();ctx.moveTo(0,-2);ctx.quadraticCurveTo(wid*.15,-len*.5,0,-len*.88);ctx.strokeStyle=C(vein);ctx.lineWidth=1.4;ctx.stroke()}}
function at(x,y,rot,f){ctx.save();ctx.translate(x,y);ctx.rotate(rot);f();ctx.restore()}
function baseLeaves(){at(-3,26,-1.05,()=>leaf(26,9,PAL.leafDark,'#4fd97a'));at(3,26,1.05,()=>leaf(26,9,PAL.leafGreen,'#4fd97a'))}
// ----- Desert border kit (Wild West): flat fills, one UV rim, dark bases like the tiki kit -----
const DESERT_PLANTS=['pear','pear','agave','agave','grass','grass','grass','boulder','boulder','smallcactus','barrel','wheel'];
function drawDesertPlant(p){
  switch(p.kind){
    case 'saguaro':{ctx.translate(0,26);const g='#1f9a4a',d='#11602c',rim='#8cff3a',arm=(x,y,w,h)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,w/2);ctx.fillStyle=C(g);ctx.fill()};
      circle(6,0,22,'rgba(0,0,0,.35)');
      arm(-11,-120,22,120);arm(-38,-82,13,44);arm(-38,-50,30,13);arm(25,-96,13,48);arm(9,-60,28,13);
      ctx.fillStyle=C(d);ctx.fillRect(3,-112,6,108);
      uvRim(()=>{ctx.beginPath();ctx.moveTo(-9,-8);ctx.lineTo(-9,-110);ctx.quadraticCurveTo(-9,-119,0,-119)},C(rim),1.8);
      uvRim(()=>{ctx.beginPath();ctx.moveTo(-36,-44);ctx.lineTo(-36,-78)},C(rim),1.4);
      ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=1.2;for(let y=-110;y<-6;y+=9){ctx.beginPath();ctx.moveTo(-6,y);ctx.lineTo(-4,y+3);ctx.stroke()}
      break}
    case 'smallcactus':{const arm=(x,y,w,h,c)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,w/2);ctx.fillStyle=C(c);ctx.fill()};
      arm(-7,-30,14,56,'#1f9a4a');arm(-22,-8,10,20,'#1f9a4a');arm(-22,4,18,9,'#1f9a4a');arm(12,-14,10,22,'#1f9a4a');
      uvRim(()=>{ctx.beginPath();ctx.moveTo(-5,22);ctx.lineTo(-5,-26)},C('#8cff3a'),1.4);break}
    case 'pear':{for(const [x,y,rx,ry,a,c] of [[-10,12,11,15,-.4,'#1a7d5c'],[10,10,12,16,.35,'#22906a'],[0,-6,12,16,0,'#1f8a63'],[-12,-14,9,12,-.5,'#22906a'],[11,-18,8,11,.4,'#1a7d5c']]){
        ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,Math.PI*2);ctx.fillStyle=C(c);ctx.fill();for(let k=0;k<4;k++)circle(x+Math.cos(k*1.7+a)*rx*.5,y+Math.sin(k*2.3)*ry*.5,.9,C('#d7ffe6'))}
      uvRim(()=>{ctx.beginPath();ctx.ellipse(0,-6,12,16,0,Math.PI*1.1,Math.PI*1.7)},C('#36e6c0'),1.4);
      for(const [x,y] of [[-12,-27],[11,-29],[3,-23]]){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;circle(x+Math.cos(a)*2.6,y+Math.sin(a)*2.6,2.2,C('#ff4fa8'))}circle(x,y,1.6,C('#ffd23f'))}
      break}
    case 'agave':{for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.32,L=30+(4-Math.abs(i-4))*7;ctx.save();ctx.translate(0,24);ctx.rotate(a+Math.PI/2);
        ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(0,-L);ctx.lineTo(4,0);ctx.closePath();ctx.fillStyle=C(i%2?'#c9a12a':'#e0b53a');ctx.fill();ctx.restore()}
      uvRim(()=>{ctx.beginPath();ctx.moveTo(0,24);ctx.lineTo(0,-34)},C('#ffd23f'),1.4);break}
    case 'grass':{ctx.lineCap='round';for(let i=0;i<9;i++){const a=(i-4)*.17,L=24+((i*7)%5)*5;ctx.beginPath();ctx.moveTo(0,26);ctx.quadraticCurveTo(a*30,26-L*.6,a*58,26-L);ctx.strokeStyle=C(i%3?'#e0a83a':'#ff9a3a');ctx.lineWidth=2.2;ctx.stroke()}
      uvRim(()=>{ctx.beginPath();ctx.moveTo(0,26);ctx.quadraticCurveTo(4,8,10,-6)},C('#ffd23f'),1.2);break}
    case 'boulder':{const r=rng(Math.floor(p.seed*1e5));ctx.beginPath();ctx.moveTo(-30,13);ctx.lineTo(-28,2);ctx.lineTo(-14,-14);ctx.lineTo(8,-16);ctx.lineTo(26,-2);ctx.lineTo(30,13);ctx.ellipse(0,13,30,12,0,0,Math.PI);ctx.closePath();ctx.fillStyle=C('#3a1c45');ctx.fill();
      ctx.beginPath();ctx.moveTo(-28,2);ctx.lineTo(-14,-14);ctx.lineTo(8,-16);ctx.lineTo(2,0);ctx.lineTo(-18,6);ctx.closePath();ctx.fillStyle=C('#d06a34');ctx.fill();
      ctx.beginPath();ctx.moveTo(8,-16);ctx.lineTo(26,-2);ctx.lineTo(30,13);ctx.ellipse(0,13,30,12,0,0,Math.acos(1/3));ctx.lineTo(2,0);ctx.closePath();ctx.fillStyle=C('#6e2f58');ctx.fill();
      uvRim(()=>{ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-12,-12);ctx.lineTo(6,-14)},C('#ffb347'),1.4);break}
    case 'barrel':{ctx.beginPath();ctx.roundRect(-16,-22,32,48,6);ctx.fillStyle=C('#7a3a16');ctx.fill();ctx.fillStyle=C('#5a2a10');ctx.fillRect(4,-22,12,48);
      ctx.fillStyle=C('#ff8a3d');ctx.fillRect(-16,-14,32,3);ctx.fillRect(-16,14,32,3);ctx.beginPath();ctx.ellipse(0,-22,16,5,0,0,Math.PI*2);ctx.fillStyle=C('#9a4a1e');ctx.fill();
      uvRim(()=>{ctx.beginPath();ctx.moveTo(-14,22);ctx.lineTo(-14,-18)},C('#ffb347'),1.3);break}
    case 'wheel':{ctx.translate(0,-4);ctx.rotate(.15);ctx.lineCap='round';ctx.beginPath();ctx.ellipse(0,0,26,28,0,0,Math.PI*2);ctx.strokeStyle=C('#b8562a');ctx.lineWidth=6;ctx.stroke();
      ctx.strokeStyle=C('#8a3e1c');ctx.lineWidth=3;for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*5,Math.sin(a)*5);ctx.lineTo(Math.cos(a)*24,Math.sin(a)*26);ctx.stroke()}
      circle(0,0,6,C('#d06a34'));uvRim(()=>{ctx.beginPath();ctx.ellipse(0,0,26,28,0,Math.PI*.9,Math.PI*1.5)},C('#ffb347'),1.5);break}
    case 'skull':{ctx.translate(0,8);ctx.lineCap='round';
      for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*10,-8);ctx.quadraticCurveTo(s*30,-14,s*34,-30);ctx.strokeStyle=C('#e9e2f5');ctx.lineWidth=5;ctx.stroke()}
      ctx.beginPath();ctx.moveTo(-12,-12);ctx.quadraticCurveTo(0,-20,12,-12);ctx.lineTo(8,10);ctx.quadraticCurveTo(0,18,-8,10);ctx.closePath();ctx.fillStyle=C('#e9e2f5');ctx.fill();
      circle(-5,-4,3.4,C('#2a1640'));circle(5,-4,3.4,C('#2a1640'));circle(-5,-4,1.4,C('#b07bff'),6);circle(5,-4,1.4,C('#b07bff'),6);
      uvRim(()=>{ctx.beginPath();ctx.moveTo(-12,-12);ctx.quadraticCurveTo(0,-20,12,-12)},C('#b07bff'),1.3);break}
    case 'lantern':{line([{x:0,y:28},{x:0,y:-30}],'#6e3a18',5);line([{x:0,y:-30},{x:14,y:-30}],'#6e3a18',4);
      const f=1+.08*Math.sin(clock*9+p.seed*20);ctx.save();ctx.translate(14,-26);circle(0,10,16*f,'rgba(255,170,60,.18)');
      ctx.fillStyle='#4a2a12';ctx.fillRect(-6,0,12,3);ctx.fillRect(-7,17,14,3);ctx.beginPath();ctx.roundRect(-5,3,10,14,3);ctx.fillStyle='#ffb347';ctx.shadowColor='#ff8a1a';ctx.shadowBlur=14;ctx.fill();ctx.shadowBlur=0;circle(0,10,2.4,'#fff1d6');ctx.restore();break}
  }
}
function drawPlant(p){
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.size*p.flip,p.size);
  if(p.rot){ctx.translate(0,26);ctx.rotate(p.rot*p.flip);ctx.translate(0,-26)}
  const sway=Math.sin(clock*1.3+p.seed*9)*.035;ctx.rotate(sway);
  if(p.desert){drawDesertPlant(p);ctx.restore();return}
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
    case 'torch':if(theme()&&theme().carpet.motifs==='western'){drawDesertPlant({...p,kind:'lantern'});break}{line([{x:0,y:28},{x:0,y:-14}],'#b8843f',5);for(let y=-8;y<24;y+=9)line([{x:-2.5,y},{x:2.5,y}],'#6e4a1d',2);ctx.fillStyle=C('#6e4a1d');ctx.fillRect(-5,-20,10,8);
      const f=1+.15*Math.sin(clock*13+p.seed*20)+.08*Math.sin(clock*29);circle(0,-25,14*f,'rgba(255,122,26,.18)');
      ctx.beginPath();ctx.moveTo(-6,-20);ctx.quadraticCurveTo(-8,-30,0,-40*f);ctx.quadraticCurveTo(8,-30,6,-20);ctx.closePath();ctx.fillStyle=C(PAL.orange);ctx.fill();
      ctx.beginPath();ctx.moveTo(-3,-20);ctx.quadraticCurveTo(-4,-27,0,-33*f);ctx.quadraticCurveTo(4,-27,3,-20);ctx.closePath();ctx.fillStyle='#ffd36a';ctx.fill();circle(0,-24,2.6,'#fff4d0');break}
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
const GLOW={saguaro:'140,255,60',smallcactus:'140,255,60',pear:'54,230,192',agave:'255,210,63',grass:'255,154,58',boulder:'255,122,26',barrel:'255,122,26',wheel:'255,122,26',skull:'176,123,255',fan:'61,255,176',spike:'61,255,176',broad:'255,122,26',fern:'123,92,255',cattail:'255,122,26',pads:'61,255,176',shroom:'255,79,168',blade:'123,92,255',flower:'255,79,168',berry:'255,79,168',bush:'123,92,255',palm:'61,255,176',rock:'123,92,255',torch:'255,122,26',tiki:'255,122,26'};
function farView(){return view.s<.42}
function drawBorder(front=false){
  if(levels[levelIndex].map)return;
  const r=viewRect(90),all=borderDecor().filter(p=>onScreen(r,p.x,p.y,70*p.size)),list=all.filter(p=>!!p.front===front),far=farView();
  if(!front){
  // Torches light their surroundings: a warm pool, drawn first.
  ctx.fillStyle='rgba(255,122,26,.09)';ctx.beginPath();for(const p of all)if(p.kind==='torch'){const f=1+.06*Math.sin(clock*11+p.seed*20);ctx.moveTo(p.x+150*f,p.y-20);ctx.ellipse(p.x,p.y-20,150*f,120*f,0,0,Math.PI*2)}ctx.fill();
  ctx.beginPath();for(const p of all)if(p.kind==='torch'){ctx.moveTo(p.x+80,p.y-20);ctx.ellipse(p.x,p.y-20,80,64,0,0,Math.PI*2)}ctx.fill();
  }
  if(far){for(const p of list){if(p.size<1.1&&p.kind!=='torch')continue;DIM=p.kind==='torch'?0:Math.min(.92,Math.max(0,p.dim+.38-p.lit*.45));drawPlant(p)}DIM=0;return}
  // UV glow first: each plant sits in a soft pool of its own colour, fading with distance.
  // Grouped by colour so each colour is one fill.
  const groups={};if(!front)for(const p of all){if(p.dim>.7||p.kind==='torch')continue;const k=GLOW[p.kind]||'123,92,255';(groups[k]||(groups[k]=[])).push(p)}
  for(const [k,ps] of Object.entries(groups)){ctx.beginPath();for(const p of ps){const rx=30*p.size,ry=24*p.size;ctx.moveTo(p.x+rx,p.y-6*p.size);ctx.ellipse(p.x,p.y-6*p.size,rx,ry,0,0,Math.PI*2)}ctx.fillStyle=`rgba(${k},.11)`;ctx.fill()}
  // The plants themselves sit darker, so the glow reads as light.
  for(const p of list){DIM=p.kind==='torch'?0:Math.min(.92,Math.max(0,Math.round((p.dim+.38-p.lit*.45)*20)/20));drawPlant(p)}
  DIM=0;OUTLINE=false;
}
// --- Course: dark turf with natural variation, shores and rough, then orange rails ---
function polylineDistance(pts,x,y){let m=Infinity;for(let i=0;i<pts.length-1;i++){const q=closest(x,y,pts[i],pts[i+1]);m=Math.min(m,Math.hypot(x-q.x,y-q.y))}return m}
// The fairway: one clear path from tee past the bonus rings to the cup.
function fairway(){
  if(course._fair)return course._fair;
  const pts=levels[levelIndex].fairway||[start,...targets,hole],out=[];
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
    for(let t=0;t<1;t+=.08){const t2=t*t,t3=t2*t;const f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);out.push({x:f('x'),y:f('y')})}
  }
  out.push({...hole});
  return course._fair=out;
}
const FAIR_W=190;
// Islands: rounded mounds in 3/4 view. Plants rise with the dome, a hero sits on top, and the
// ground cover, ferns and monsteras step down to glowing mushrooms at the front edge.
const BUSH=['#071a12','#0d2e20','#155038'],OVAL=.62;
// Foliage beds: authored, any shape, like the tree lines and planted rough of a real course.
// Levels without authored beds get organic blobs placed off the fairway.
function polyArea(p){let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j].x+p[i].x)*(p[j].y-p[i].y);return Math.abs(a/2)}
function autoBeds(r,objects,polys,authored=[]){
  const b=bounds(),fair=fairway(),out=[],want=Math.max(3,Math.round((b.maxX-b.minX)*(b.maxY-b.minY)/(authored.length?90000:150000)));
  const pa=levels[levelIndex].patches,authoredPts=authored.map(a=>shapePoints({points:a.points}));
  for(let i=0;i<900&&out.length<want;i++){
    const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY),rad=70+r()*80;
    if(!inCourse(x,y)||railDist(x,y)<rad*.6)continue;
    if(plats().some(pl=>x>pl.box.minX-rad&&x<pl.box.maxX+rad&&y>pl.box.minY-rad&&y<pl.box.maxY+pl.h*LIFT+rad))continue;
    const md=meadow();if(md&&md.at(x,y)<rad*.8+20)continue;
    if(md?false:pa?pa.some(([px,py,rx,ry])=>Math.hypot((x-px)/(rx+rad+30),(y-py)/(ry*OVAL+rad*.7+30))<1):polylineDistance(fair,x,y)<FAIR_W/2+rad+10)continue;
    if(authoredPts.some(p=>inPolygon(x,y,p)||edgeDistance(p,x,y)<rad+30))continue;
    if(barriers.some(q=>{const c=closest(x,y,q.a,q.b);return Math.hypot(x-c.x,y-c.y)<q.r+rad*.6}))continue;
    if(objects.some(([o,orad])=>Math.hypot(o.x-x,o.y-y)<orad+rad*.5))continue;
    if(polys.some(p=>inPolygon(x,y,p)))continue;
    if(out.some(o=>Math.hypot(o.x-x,o.y-y)<o.rad+rad+40))continue;
    const pts=[],ph=r()*6,sx=1+r()*.6;
    for(let j=0;j<9;j++){const a=j/9*Math.PI*2,w=1+.22*Math.sin(j*2.3+ph)+.12*Math.sin(j*4.1+ph);pts.push([x+Math.cos(a)*rad*w*sx,y+Math.sin(a)*rad*w*.7])}
    const palms=rad>110&&r()<.35?[[x-20,y-10],[x+25,y+5]]:[];
    out.push({points:pts,palms,x,y,rad:rad*sx});
  }
  return out;
}
// ===== Fairways as smooth pools of light and paths (not one connected strip) =====
// A path is a Catmull-Rom centreline with smoothly varying width, outlined into one smooth shape.
// ===== Fairway as one mowed meadow: pools and wandering paths blended into a single smooth field =====
// Each piece gives a signed distance; a smooth-min joins them so overlaps merge with rounded necks.
function smin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
function wanderPath(sp,seed){
  const P=sp.map(([x,y,w])=>({x,y,w})),n=P.length,cl=[];
  for(let i=0;i<n-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n-1,i+2)];
    for(let k=0;k<10;k++){const t=k/10,t2=t*t,t3=t2*t,f=c=>.5*(2*p1[c]+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t3),s=t*t*(3-2*t);cl.push({x:f('x'),y:f('y'),w:p1.w+(p2.w-p1.w)*s})}}
  cl.push({...P[n-1]});
  // Wander sideways and swell/pinch the width along the way.
  let L=0;const out=[];
  for(let i=0;i<cl.length;i++){if(i)L+=Math.hypot(cl[i].x-cl[i-1].x,cl[i].y-cl[i-1].y);
    const a=cl[Math.max(0,i-1)],b=cl[Math.min(cl.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,u=Math.min(1,i/6,(cl.length-1-i)/6);
    const off=u*cl[i].w*(.35*Math.sin(L/260+seed)+.15*Math.sin(L/110+seed*3)),sw=1+.38*Math.sin(L/230+seed*1.7)+.14*Math.sin(L/95+seed*2.3);
    out.push({x:cl[i].x-dy/d*off,y:cl[i].y+dx/d*off,r:cl[i].w/2*sw})}
  return out;
}
function meadow(){
  if(course._meadow!==undefined)return course._meadow;
  const F=levels[levelIndex].fair;if(!F)return course._meadow=null;
  const pools=[...(F.pools||[]),...targets.map(t=>[t.x,t.y,95,95,0]),[hole.x,hole.y,150,130,0]].map(([x,y,rx,ry,rot=0],i)=>({x,y,rx,ry:ry*OVAL,c:Math.cos(rot),s:Math.sin(rot),ph:i*1.9+levelIndex,R:Math.max(rx,ry)}));
  const paths=(F.paths||[]).map((p,i)=>wanderPath(p,i*2.1+levelIndex*.7));
  const K=150;
  const sdf=(x,y)=>{let d=1e4;
    for(const p of pools){const dx=x-p.x,dy=y-p.y;if(Math.abs(dx)>p.R+K+200||Math.abs(dy)>p.R+K+200)continue;const u=(dx*p.c+dy*p.s)/p.rx,v=(-dx*p.s+dy*p.c)/p.ry,a=Math.atan2(v,u),w=1+.1*Math.sin(a*2+p.ph)+.06*Math.sin(a*3+p.ph*2);d=smin(d,(Math.hypot(u,v)-w)*Math.min(p.rx,p.ry*1.2),K)}
    for(const cl of paths){let m=1e4;for(let i=0;i<cl.length-1;i++){const a=cl[i],b=cl[i+1];if(Math.abs(x-a.x)>a.r+K+120||Math.abs(y-a.y)>a.r+K+120)continue;const ex=b.x-a.x,ey=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*ex+(y-a.y)*ey)/(ex*ex+ey*ey||1)));m=Math.min(m,Math.hypot(x-a.x-ex*t,y-a.y-ey*t)-(a.r+(b.r-a.r)*t))}d=smin(d,m,K)}
    return d};
  // Sample on a grid, then contour with marching squares.
  const C=16,bx=course.reduce((b,p)=>({a:Math.min(b.a,p.x),b:Math.min(b.b,p.y),c:Math.max(b.c,p.x),d:Math.max(b.d,p.y)}),{a:1e9,b:1e9,c:-1e9,d:-1e9});
  const x0=bx.a-40,y0=bx.b-40,W=Math.ceil((bx.c-bx.a+80)/C)+1,H=Math.ceil((bx.d-bx.b+80)/C)+1,g=new Float32Array(W*H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)g[j*W+i]=sdf(x0+i*C,y0+j*C);
  const segs=new Map(),key=(x,y)=>Math.round(x*8)+','+Math.round(y*8),edges=[];
  const lerp=(i1,j1,i2,j2)=>{const a=g[j1*W+i1],b=g[j2*W+i2],t=a/(a-b);return{x:x0+(i1+(i2-i1)*t)*C,y:y0+(j1+(j2-j1)*t)*C}};
  for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){
    const v=(g[j*W+i]<0?8:0)|(g[j*W+i+1]<0?4:0)|(g[(j+1)*W+i+1]<0?2:0)|(g[(j+1)*W+i]<0?1:0);if(v===0||v===15)continue;
    const T=()=>lerp(i,j,i+1,j),R=()=>lerp(i+1,j,i+1,j+1),B=()=>lerp(i,j+1,i+1,j+1),Lf=()=>lerp(i,j,i,j+1);
    const add=(a,b)=>edges.push([a,b]);
    switch(v){case 1:case 14:add(Lf(),B());break;case 2:case 13:add(B(),R());break;case 3:case 12:add(Lf(),R());break;case 4:case 11:add(T(),R());break;case 6:case 9:add(T(),B());break;case 7:case 8:add(Lf(),T());break;case 5:add(Lf(),T());add(B(),R());break;case 10:add(Lf(),B());add(T(),R());break}
  }
  for(const e of edges)for(const p of e){const k=key(p.x,p.y);(segs.get(k)||segs.set(k,[]).get(k)).push(e)}
  const used=new Set(),loops=[];
  for(const e of edges){if(used.has(e))continue;used.add(e);const loop=[e[0],e[1]];let cur=e[1];
    for(let it=0;it<1e5;it++){const nx=(segs.get(key(cur.x,cur.y))||[]).find(f=>!used.has(f));if(!nx)break;used.add(nx);const kc=key(cur.x,cur.y);cur=key(nx[0].x,nx[0].y)===kc?nx[1]:nx[0];loop.push(cur)}
    if(loop.length>8){// Chaikin twice for a soft curve
      let p=loop;for(let r=0;r<2;r++){const q=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];q.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75})}p=q}
      loops.push(p)}}
  return course._meadow={loops,at:(x,y)=>{const i=(x-x0)/C,j=(y-y0)/C,i0=Math.floor(i),j0=Math.floor(j);if(i0<0||j0<0||i0>=W-1||j0>=H-1)return 1e4;const fx=i-i0,fy=j-j0,q=(a,b)=>g[b*W+a];return (q(i0,j0)*(1-fx)+q(i0+1,j0)*fx)*(1-fy)+(q(i0,j0+1)*(1-fx)+q(i0+1,j0+1)*fx)*fy}};
}
// Border jungle in sections: a few stretches along the rail, each tapering in and out.
function borderSections(r){
  const pts=[],step=30;
  for(let i=0;i<course.length;i++){const a=course[i],b=course[(i+1)%course.length],len=Math.hypot(b.x-a.x,b.y-a.y);
    for(let t=0;t<len;t+=step){const x=a.x+(b.x-a.x)*t/len,y=a.y+(b.y-a.y)*t/len;let nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len;if(!inside(x+nx*12,y+ny*12)){nx=-nx;ny=-ny}pts.push({x,y,nx,ny})}}
  const out=[];let i=Math.floor(r()*pts.length/3);const end=i+pts.length;
  while(i<end){
    const on=Math.round((380+r()*520)/step),off=Math.round((280+r()*560)/step);
    const run=[];for(let k=0;k<on;k++)run.push(pts[(i+k)%pts.length]);i+=on+off;
    if(run.length<6)continue;
    const peak=90+r()*130,ph=r()*6,outer=[],innerP=[];
    run.forEach((p,k)=>{const u=k/(run.length-1),taper=Math.pow(Math.sin(Math.PI*u),.7),d=Math.max(30,peak*taper*(1+.25*Math.sin(k*.5+ph)));outer.push([p.x+p.nx*14,p.y+p.ny*14]);innerP.push([p.x+p.nx*(14+d),p.y+p.ny*(14+d)])});
    out.push({points:[...outer,...innerP.reverse()]});
  }
  return out;
}
// Plantings that sit close together become one organic shape (an 8, a bean, a U...).
// Each cluster's outlines are blended like soft blobs, then the combined edge is traced.
function polyGap(a,b){let m=Infinity;for(let i=0;i<a.length;i+=3){const p=a[i];if(inPolygon(p.x,p.y,b))return 0;m=Math.min(m,edgeDistance(b,p.x,p.y))}return m}
function blendBeds(shapes){
  const C=16,R=120,T=.3,pad=60,boxes=shapes.map(polyBox);
  const bb=shapes.reduce((b,s)=>{const q=polyBox(s);return{minX:Math.min(b.minX,q.minX),minY:Math.min(b.minY,q.minY),maxX:Math.max(b.maxX,q.maxX),maxY:Math.max(b.maxY,q.maxY)}},{minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity});
  const x0=bb.minX-pad,y0=bb.minY-pad,W=Math.ceil((bb.maxX-bb.minX+2*pad)/C),H=Math.ceil((bb.maxY-bb.minY+2*pad)/C),mask=new Uint8Array(W*H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=x0+i*C,y=y0+j*C;let f=0;
    for(let n=0;n<shapes.length;n++){const q=boxes[n];if(x<q.minX-R||x>q.maxX+R||y<q.minY-R||y>q.maxY+R)continue;const s=shapes[n];if(inPolygon(x,y,s)){f=9;break}const d=edgeDistance(s,x,y);if(d<R){f+=(1-d/R)**3;if(f>=T)break}}
    if(f>=T&&inCourse(x,y))mask[j*W+i]=1;
  }
  // Trace the outer edge (Moore neighbourhood), clockwise.
  let s0=-1;for(let k=0;k<W*H;k++)if(mask[k]){s0=k;break}
  if(s0<0)return null;
  const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],at=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&mask[y*W+x];
  const sx=s0%W,sy=(s0/W)|0;let c=[sx,sy],b=[sx-1,sy];const out=[[sx,sy]];
  for(let it=0;it<W*H*2;it++){
    const di=dirs.findIndex(d=>c[0]+d[0]===b[0]&&c[1]+d[1]===b[1]);let moved=false;
    for(let k=1;k<=8;k++){const d=dirs[(di+k)%8],nx=c[0]+d[0],ny=c[1]+d[1];if(at(nx,ny)){const pd=dirs[(di+k-1)%8];b=[c[0]+pd[0],c[1]+pd[1]];c=[nx,ny];moved=true;break}}
    if(!moved||(c[0]===sx&&c[1]===sy))break;
    out.push(c);
  }
  if(out.length<6)return null;
  const pts=[];for(let k=0;k<out.length;k+=4)pts.push([x0+out[k][0]*C,y0+out[k][1]*C]);
  return shapePoints({points:pts});
}
function mergeBeds(beds){
  const snakeShapes=snakes.map(sp=>{const raw=[];for(let j=0;j<11;j++){const a=j/11*Math.PI*2;raw.push([sp.x+Math.cos(a)*sp.rx*1.12,sp.y+Math.sin(a)*sp.ry*1.05])}return shapePoints({points:raw})});
  const all=[...beds.map(b=>({pts:b.pts,palms:b.palms||[]})),...snakeShapes.map(pts=>({pts,palms:[],snake:true}))];
  const parent=all.map((_,i)=>i),find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
    const a=polyBox(all[i].pts),b=polyBox(all[j].pts);if(a.minX-130>b.maxX||b.minX-130>a.maxX||a.minY-130>b.maxY||b.minY-130>a.maxY)continue;
    if(Math.min(polyGap(all[i].pts,all[j].pts),polyGap(all[j].pts,all[i].pts))<130)parent[find(i)]=find(j);
  }
  const groups={};all.forEach((s,i)=>(groups[find(i)]||(groups[find(i)]=[])).push(s));
  const out=[];
  for(const g of Object.values(groups)){
    if(g.every(s=>s.snake))continue;
    if(g.length===1){out.push(g[0]);continue}
    const merged=blendBeds(g.map(s=>s.pts));
    if(merged)out.push({pts:merged,palms:g.flatMap(s=>s.palms)});else out.push(...g.filter(s=>!s.snake));
  }
  return out;
}
function islands(){
  if(course._isl)return course._isl;
  const L=levels[levelIndex],r=rng(levelIndex*313+5),out=[],trunks=[];
  const objects=[...mines.map(m=>[m,26]),...drums.map(d=>[d,34]),...leaves.map(l=>[l,46]),...nets.map(n=>[n,n.r+8]),...snakes.map(s=>[s,Math.max(s.rx,s.ry)+6]),...targets.map(t=>[t,46]),...hawks.map(h=>[h,34]),[hole,70],[start,50]];
  const polys=[...puddles,...sands].map(p=>p._polygon||(p._polygon=shapePoints(p)));
  const clear=(x,y,pad)=>inCourse(x,y)&&railDist(x,y)>22&&!objects.some(([o,rad])=>Math.hypot(o.x-x,o.y-y)<rad+pad)
    &&!barriers.some(q=>{const c=closest(x,y,q.a,q.b);return Math.hypot(x-c.x,y-c.y)<q.r+pad})&&waterAt({x,y})<0&&sandAt({x,y})<0&&!polys.some(w=>edgeDistance(w,x,y)<pad*.7&&!isleShapes(w).some(i=>inPolygon(x,y,i)));
  const authored=[...(L.beds||[]),...borderSections(r)],fill=!L.beds||L.fill?autoBeds(r,objects,polys,authored):[];
  for(const bed of mergeBeds([...authored,...fill].map(b=>({pts:shapePoints({points:b.points}),palms:b.palms||[]})))){
    const pts=bed.pts,bb=polyBox(pts),area=polyArea(pts),items=[],tip=r()<.65?PAL.mint:PAL.violet;
    const depth=(x,y)=>edgeDistance(pts,x,y);
    for(const [x,y] of bed.palms||[]){items.push({type:'palm',x,y,H:140+r()*50,lean:(r()-.5)*.6,seed:r(),lift:0});trunks.push({x,y,r:8})}
    // Hero plants spaced through the interior.
    const heroes=[],nH=Math.max(1,Math.round(area/15000));
    for(let k=0;k<nH*25&&heroes.length<nH;k++){
      const x=bb.minX+r()*(bb.maxX-bb.minX),y=bb.minY+r()*(bb.maxY-bb.minY);
      if(!inPolygon(x,y,pts)||depth(x,y)<26||!clear(x,y,28))continue;
      if(heroes.some(h=>Math.hypot(h.x-x,h.y-y)<105)||items.some(p=>p.type==='palm'&&Math.hypot(p.x-x,p.y-y)<60))continue;
      const type=['monstera','banana','fern','fern','monstera','banana'][Math.floor(r()*6)];
      heroes.push({type,x,y,s:type==='fern'?.75+r()*.35:.9+r()*.5,seed:r(),flip:r()<.5?-1:1});
    }
    items.push(...heroes);
    // Ground cover everywhere else; leaves on the front edge catch the light.
    const cell={},CS=16,near=(x,y)=>{const ci=Math.floor(x/CS),cj=Math.floor(y/CS);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cell[(ci+a)+','+(cj+b)]||[])if(((q.x-x)/1.7)**2+(q.y-y)**2<q.d*q.d)return true;return false};
    const want=Math.round(area/190);
    for(let k=0;k<want*4;k++){
      const jx=bb.minX+r()*(bb.maxX-bb.minX),jy=bb.minY+r()*(bb.maxY-bb.minY),dmin=8+r()*6;
      if(near(jx,jy)||!inPolygon(jx,jy,pts)||!clear(jx,jy,14))continue;
      ((cell[Math.floor(jx/CS)+','+Math.floor(jy/CS)])||(cell[Math.floor(jx/CS)+','+Math.floor(jy/CS)]=[])).push({x:jx,y:jy,d:dmin});
      const front=!inPolygon(jx,jy+30,pts),deep=depth(jx,jy)>55;
      items.push({type:'leaf',x:jx,y:jy,s:.72+r()*.55,flip:r()<.5?-1:1,tone:front?2:deep?0:(r()<.55?1:0),rim:front?r()<.45:r()<.1,seed:r()});
    }
    // Glowing mushrooms along the front edge.
    for(let i=0;i<pts.length;i+=4){const p=pts[i];if(inPolygon(p.x,p.y+16,pts)||r()<.6)continue;const c=r()<.5?PAL.mint:PAL.violet;
      for(let k=0;k<2+Math.floor(r()*2);k++){const x=p.x+(r()-.5)*26,y=p.y-3-r()*5;if(clear(x,y,10))items.push({type:'shroom',x,y,s:.35+r()*.3,seed:r(),c})}}
    {const sh=items.filter(i=>i.type==='shroom');for(let k=items.length-1;k>=0;k--){const l=items[k];if(l.type==='leaf'&&sh.some(m=>l.y>m.y-4&&l.y<m.y+22&&Math.abs(l.x-m.x)<26))items.splice(k,1)}}
    for(const it of items)it.lift=it.type==='palm'?0:Math.min(24,depth(it.x,it.y)*.3);
    items.sort((p,q)=>(p.y-p.lift)-(q.y-q.lift));
    const flies=[];for(let k=0;k<Math.min(10,2+Math.round(area/18000));k++)flies.push({ph:r()*Math.PI*2,w:.2+r()*.3,w2:.3+r()*.4,blink:r()*6});
    out.push({x:(bb.minX+bb.maxX)/2,y:(bb.minY+bb.maxY)/2,rx:(bb.maxX-bb.minX)/2,ry:(bb.maxY-bb.minY)/2,bb,pts,items,tip,flies});
  }
  // Snake pits: a dome of tall dark grass with violet tips.
  for(const sp of snakes){
    const rx=sp.rx*1.12,ry=sp.ry*1.05,raw=[];for(let j=0;j<11;j++){const a=j/11*Math.PI*2,w=1+.08*Math.sin(j*2.7+sp.x*.1);raw.push([sp.x+Math.cos(a)*rx*w,sp.y+Math.sin(a)*ry*w])}
    const pts=shapePoints({points:raw}),isl={x:sp.x,y:sp.y,rx,ry,bb:polyBox(pts),pts,items:[],tip:PAL.violet,flies:[],snake:true};
    for(let dy=-ry*.85;dy<=ry*.8;dy+=8){const hw=rx*.88*Math.sqrt(Math.max(0,1-(dy/ry)**2));for(let dx=-hw;dx<=hw;dx+=12+r()*5){const t=(dy+ry*.85)/(ry*1.65);
      isl.items.push(r()<.4?{type:'blades',x:sp.x+dx,y:sp.y+dy,s:.8+r()*.4,seed:r(),tone:t<.4?0:1}:{type:'leaf',x:sp.x+dx+(r()-.5)*5,y:sp.y+dy,s:.75+r()*.3,flip:r()<.5?-1:1,tone:t<.35?0:1,rim:t>.3&&r()<.25,seed:r()})}}
    for(const it of isl.items){const u=(it.x-sp.x)/rx,v=(it.y-sp.y)/ry;it.lift=ry*.45*Math.max(0,1-u*u-v*v)}
    isl.items.sort((p,q)=>(p.y-p.lift)-(q.y-q.lift));out.push(isl);
  }
  course._trunks=trunks;
  return course._isl=out;
}
function palmTrunks(){if(!course._trunks)islands();return course._trunks}
// Tall rocks along every rock formation; they stand taller than any hop.
function rockList(){
  if(course._rocks)return course._rocks;
  const out=[],L=levels[levelIndex];
  if(L._rockSpots&&L._rockSpots.length){const r=rng(levelIndex*31+7);const RT=(theme()||{}).rockRim;for(const k of L._rockSpots)out.push({...k,c:RT?RT[Math.floor(r()*RT.length)]:r()<.6?PAL.mint:PAL.violet});out.sort((p,q)=>p.y-q.y);return course._rocks=out}
  for(const q of barriers){
    const len=Math.hypot(q.b.x-q.a.x,q.b.y-q.a.y),n=Math.max(1,Math.round(len/(q.r*1.3))),r=rng(Math.round(q.a.x*7+q.a.y*3));
    for(let i=0;i<=n;i++){const t=i/n;out.push({x:q.a.x+(q.b.x-q.a.x)*t+(r()-.5)*5,y:q.a.y+(q.b.y-q.a.y)*t+(r()-.5)*5,s:q.r/15*(.85+r()*.4),seed:r(),c:r()<.6?PAL.mint:PAL.violet})}
  }
  out.sort((p,q)=>p.y-q.y);
  return course._rocks=out;
}
function drawTallRock(k){
  const RK=(theme()||{}).rock;
  const r=rng(Math.floor(k.seed*1e6)+11),W=17+r()*8,h=46+r()*24;
  ctx.save();ctx.translate(k.x,k.y);ctx.scale(k.s,k.s);
  ctx.beginPath();ctx.moveTo(-W,-h*.15);ctx.lineTo(-W*.92,-h*.6);ctx.lineTo(-W*.45,-h*.95);ctx.lineTo(W*.1,-h);ctx.lineTo(W*.62,-h*.8);ctx.lineTo(W*.95,-h*.4);ctx.lineTo(W,-h*.15);
  ctx.ellipse(0,-h*.15,W,W*.5,0,0,Math.PI);ctx.closePath();ctx.fillStyle=RK?RK.dark:'#262238';ctx.fill();
  ctx.beginPath();ctx.moveTo(-W*.92,-h*.6);ctx.lineTo(-W*.45,-h*.95);ctx.lineTo(W*.1,-h);ctx.lineTo(-W*.05,-h*.5);ctx.lineTo(-W*.6,-h*.32);ctx.closePath();ctx.fillStyle=RK?RK.light:'#4a4370';ctx.fill();
  ctx.beginPath();ctx.moveTo(W*.1,-h);ctx.lineTo(W*.62,-h*.8);ctx.lineTo(W*.95,-h*.4);ctx.lineTo(W,-h*.15);ctx.ellipse(0,-h*.15,W,W*.5,0,0,Math.acos(.2));ctx.lineTo(-W*.05,-h*.5);ctx.closePath();ctx.fillStyle=RK?RK.mid:'#15121f';ctx.fill();
  uvRim(()=>{ctx.beginPath();ctx.moveTo(-W*.5,-h*.25);ctx.lineTo(-W*.25,-h*.5);ctx.lineTo(-W*.35,-h*.7);ctx.lineTo(-W*.1,-h*.85)},k.c,1.6);
  ctx.restore();
}
function uvRim(draw,col,w=1.6){const a=ctx.globalAlpha;ctx.strokeStyle=col;ctx.lineCap='round';draw();ctx.globalAlpha=a*.22;ctx.lineWidth=w*4;ctx.stroke();ctx.globalAlpha=a*.95;ctx.lineWidth=w;ctx.stroke();ctx.globalAlpha=a}
function bushLeaf(it,tip){
  const sway=Math.sin(clock*1.3+it.seed*9+it.x*.01)*.05;
  ctx.save();ctx.translate(it.x,it.y-it.lift+8*it.s);ctx.scale(it.s*it.flip,it.s);ctx.rotate(sway);
  ctx.fillStyle=BUSH[it.tone];
  ctx.beginPath();ctx.moveTo(0,-15);ctx.quadraticCurveTo(-12,-27,-24,-9);ctx.quadraticCurveTo(-13,-17,0,-10);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-15);ctx.quadraticCurveTo(13,-29,26,-8);ctx.quadraticCurveTo(14,-17,0,-10);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(4,-15);ctx.lineTo(0,-9);ctx.lineTo(-4,-15);ctx.closePath();ctx.fillStyle=BUSH[Math.min(2,it.tone+1)];ctx.fill();
  if(it.rim)uvRim(()=>{ctx.beginPath();ctx.moveTo(3,-17);ctx.quadraticCurveTo(13,-27,24,-11)},tip,1.3);
  ctx.restore();
}
// Monstera: big split leaves on long stems.
function monstera(it,tip){
  const r=rng(Math.floor(it.seed*1e6)),n=it.hero?5:3;
  ctx.save();ctx.translate(it.x,it.y-it.lift);ctx.scale(it.s*(it.flip||1),it.s);
  for(let i=0;i<n;i++){
    const a=-Math.PI/2+(i/(n-1||1)-.5)*1.9+(r()-.5)*.2+Math.sin(clock*1.1+it.seed*7+i)*.04,L=34+r()*16,lx=Math.cos(a)*L,ly=Math.sin(a)*L;
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(lx*.3,ly*.7,lx,ly);ctx.strokeStyle=BUSH[1];ctx.lineWidth=2.4;ctx.stroke();
    ctx.save();ctx.translate(lx,ly);ctx.rotate(a+Math.PI/2+.3*Math.sign(lx||1));
    const W=17+r()*5,H=22+r()*6,leaf=()=>{ctx.beginPath();ctx.moveTo(0,4);ctx.bezierCurveTo(-W,0,-W*.9,-H,0,-H*.9);ctx.bezierCurveTo(W*.9,-H,W,0,0,4);ctx.closePath()};
    leaf();ctx.fillStyle=i%2?BUSH[1]:BUSH[2];ctx.fill();
    ctx.fillStyle=BUSH[0];for(const s of [-1,1])for(let k=0;k<3;k++){const y=-H*(.25+k*.22);ctx.beginPath();ctx.moveTo(s*W*.95,y+3);ctx.lineTo(s*W*.35,y);ctx.lineTo(s*W*.95,y-3);ctx.closePath();ctx.fill();ctx.beginPath();ctx.ellipse(s*W*.28,y-2,1.8,2.6,0,0,Math.PI*2);ctx.fill()}
    ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(0,-H*.85);ctx.strokeStyle=BUSH[0];ctx.lineWidth=1.2;ctx.stroke();
    if(i%2===0)uvRim(()=>{ctx.beginPath();ctx.moveTo(-2,-H*.88);ctx.bezierCurveTo(-W*.9,-H,-W,0,-W*.3,2)},tip,1.4);
    ctx.restore();
  }
  ctx.restore();
}
// Banana / bird-of-paradise: tall paddle leaves, an orange bloom on the hero.
function banana(it,tip){
  const r=rng(Math.floor(it.seed*1e6));
  ctx.save();ctx.translate(it.x,it.y-it.lift);ctx.scale(it.s,it.s);
  for(let i=0;i<4;i++){
    const a=-Math.PI/2+(i-1.5)*.42+Math.sin(clock*1.1+it.seed*7+i)*.04,L=46+r()*18;
    ctx.save();ctx.rotate(a+Math.PI/2);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-L*.45);ctx.strokeStyle=BUSH[1];ctx.lineWidth=3;ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-L*.4);ctx.bezierCurveTo(-11,-L*.5,-10,-L*.95,0,-L);ctx.bezierCurveTo(10,-L*.95,11,-L*.5,0,-L*.4);ctx.fillStyle=i%2?BUSH[2]:BUSH[1];ctx.fill();
    ctx.strokeStyle=BUSH[0];ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-L*.42);ctx.lineTo(0,-L*.97);ctx.stroke();
    for(let k=0;k<3;k++){const y=-L*(.55+k*.13);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(9*(k%2?1:-1),y-5);ctx.stroke()}
    if(i%2)uvRim(()=>{ctx.beginPath();ctx.moveTo(0,-L);ctx.bezierCurveTo(10,-L*.95,11,-L*.5,1,-L*.42)},tip,1.4);
    ctx.restore();
  }
  if(it.hero){ctx.save();ctx.translate(6,-44);ctx.rotate(-.3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(18,-3);ctx.lineTo(4,4);ctx.closePath();ctx.fillStyle=PAL.pink;ctx.fill();for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(4,-1);ctx.lineTo(10+k*3,-14+k*2);ctx.lineTo(8+k*3,-2);ctx.closePath();ctx.fillStyle=PAL.orange;ctx.fill()}ctx.restore()}
  ctx.restore();
}
// Fern: arching fronds with small leaflets.
function fern(it,tip){
  ctx.save();ctx.translate(it.x,it.y-it.lift);ctx.scale(it.s*(it.flip||1),it.s);
  for(let i=0;i<6;i++){
    const a=-Math.PI/2+(i-2.5)*.42+Math.sin(clock*1.2+it.seed*9+i)*.05,L=38,ex=Math.cos(a)*L,ey=Math.sin(a)*L*.75,mx=Math.cos(a)*L*.6,my=Math.sin(a)*L*.95-10;
    const P=t=>({x:2*(1-t)*t*mx+t*t*ex,y:2*(1-t)*t*my+t*t*ey});
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(mx,my,ex,ey);ctx.strokeStyle=BUSH[1];ctx.lineWidth=1.8;ctx.stroke();
    ctx.fillStyle=i%2?BUSH[1]:BUSH[2];
    for(let t=.2;t<.98;t+=.1){const p=P(t),q=P(t+.02),ang=Math.atan2(q.y-p.y,q.x-p.x),w=6*(1-t*.6);for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.cos(ang+s*1.2)*w,p.y+Math.sin(ang+s*1.2)*w);ctx.lineTo(p.x+Math.cos(ang)*3,p.y+Math.sin(ang)*3);ctx.closePath();ctx.fill()}}
    if(i%2===0)uvRim(()=>{ctx.beginPath();const p=P(.6);ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo((p.x+ex)/2,(p.y+ey)/2-3,ex,ey)},tip,1.2);
  }
  ctx.restore();
}
// Bioluminescent mushrooms: the brightest UV on the mound.
function glowShroom(it){
  const x=it.x,y=it.y-it.lift,s=it.s,pulse=.75+.25*Math.sin(clock*2+it.seed*9);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25*pulse;ctx.beginPath();ctx.ellipse(x,y-18*s,26*s,20*s,0,0,Math.PI*2);ctx.fillStyle=it.c;ctx.fill();ctx.restore();
  ctx.fillStyle='#d9e8ff';ctx.fillRect(x-2.5*s,y-18*s,5*s,18*s);
  ctx.beginPath();ctx.moveTo(x-14*s,y-16*s);ctx.quadraticCurveTo(x-13*s,y-34*s,x,y-35*s);ctx.quadraticCurveTo(x+13*s,y-34*s,x+14*s,y-16*s);ctx.closePath();ctx.fillStyle=it.c;ctx.fill();
  ctx.beginPath();ctx.ellipse(x-4*s,y-28*s,4*s,2.4*s,-.4,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill();
}
// Desert beds: the same planting beds, filled from the Wild West kit instead (sparser: scrub, not jungle).
const DESERT_ISLE={leaf:'grass',blades:'grass',monstera:'pear',banana:'agave',fern:'agave',shroom:'smallcactus',palm:'saguaro'};
function drawDesertItem(it){
  const kind=DESERT_ISLE[it.type];if(!kind)return;
  // Scrub, not jungle: keep only a few of the bed's plants, so the bed's dark ground shows between them.
  const keep={leaf:.07,blades:.12,fern:.3,banana:.45,monstera:.5,shroom:.35,palm:1}[it.type]||0;if(((it.seed||0)*9.73+(it.x||0)*.013)%1>keep)return;
  const s=it.type==='palm'?it.H/150:(it.s||1)*.8;
  ctx.save();ctx.translate(it.x,it.y-(it.lift||0)-(kind==='saguaro'?0:26*s));ctx.scale(s*(it.flip||1),s);if(kind==='saguaro')ctx.translate(0,-26);
  drawDesertPlant({kind,seed:it.seed||0});ctx.restore();
}
function drawIslandItem(it,isl,fade){
  if(theme()&&theme().carpet.motifs==='western'){drawDesertItem(it);return}
  if(it.type==='leaf')bushLeaf(it,isl.tip);
  else if(it.type==='monstera')monstera(it,isl.tip);
  else if(it.type==='banana')banana(it,isl.tip);
  else if(it.type==='fern')fern(it,isl.tip);
  else if(it.type==='shroom')glowShroom(it);
  else if(it.type==='blades'){ctx.save();ctx.translate(it.x,it.y-it.lift);ctx.scale(it.s,it.s);const sw=Math.sin(clock*1.6+it.seed*9)*.06;
    for(let k=0;k<4;k++){ctx.save();ctx.rotate((k-1.5)*.22+sw);leaf(30+((k*7)%3)*6,3.6,BUSH[it.tone+(k%2)]);if(k===1)uvRim(()=>{ctx.beginPath();ctx.moveTo(0,-20);ctx.quadraticCurveTo(1.5,-28,0,-34)},isl.tip,1.2);ctx.restore()}ctx.restore()}
  else if(it.type==='palm'){ctx.save();ctx.translate(it.x,it.y);drawPalm(it.H,it.lean,it.seed,fade(it));ctx.restore()}
}
// Ground pass: each bed is a low raised planting with a front face and a flat shadow; rocks get one glow colour.
function drawIslands(r){
  for(const isl of islands()){
    const b=isl.bb;if(b.maxX<r.l||b.minX>r.r||b.maxY<r.t||b.minY>r.b)continue;
    ctx.save();ctx.translate(14,12);tracePolygon(isl.pts);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill();ctx.restore();
    const BD=(theme()||{}).bed;ctx.save();ctx.translate(0,9);tracePolygon(isl.pts);ctx.fillStyle=BD?BD.side:'#030806';ctx.fill();ctx.restore();
    tracePolygon(isl.pts);ctx.fillStyle=BD?BD.top:'#06120d';ctx.fill();
    for(const it of isl.items)if(it.type==='palm'){ctx.beginPath();ctx.ellipse(it.x+it.H*.3,it.y+6,it.H*.32,it.H*.09,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fill()}
  }
  const rocks=rockList();if(rocks.length){ctx.beginPath();for(const k of rocks){if(!onScreen(r,k.x,k.y,60))continue;ctx.moveTo(k.x+28*k.s,k.y);ctx.ellipse(k.x,k.y,28*k.s,28*k.s*OVAL,0,0,Math.PI*2)}ctx.fillStyle=(theme()||{}).rockPool||'rgba(61,255,176,.15)';ctx.fill()}
}
// Upright pass, run twice around the frog: things behind it first, things in front after.
// Leaves in front of the frog hide it. A high hop clears foliage, never rocks or palms.
function uprights(){
  if(course._up)return course._up;
  const out=[];
  for(const isl of islands()){for(const it of isl.items)out.push({k:it.y-(it.lift||0),it,isl});
    if(isl.snake){const sp=snakes.find(p=>p.x===isl.x&&p.y===isl.y);if(sp)out.push({k:sp.y,snake:sp})}}
  for(const rk of rockList())out.push({k:rk.y,rock:rk});
  totemSpots(levels[levelIndex]).forEach((t,i)=>out.push({k:t.y,totem:t,ti:i}));
  out.sort((p,q)=>p.k-q.k);
  return course._up=out;
}
// Everything upright (plants from every bed, rocks, snakes) sorts together by where it stands on screen.
function drawPalms(front){
  if(levels[levelIndex].map){drawMapProps(front);if(front)drawMapSigns()}
  const far=farView(),r=viewRect(120),h=eventFlight?.height||shot?.height||0,high=h>16;
  const fade=it=>{if(!front)return 1;const cx=it.x+it.lean*it.H*.4,cy=it.y-it.H;return Math.hypot(frog.x-cx,frog.y-cy)<it.H*.45?.35:1};
  for(const u of uprights()){
    if(u.snake){const sp=u.snake;if((snakeAttack?.patch===sp||snakeRetreat?.patch===sp)&&(sp.y>frog.y)===front)drawSnakeBody(sp);continue}
    if(u.totem){if((u.totem.y>frog.y)===front&&mode!=='title')drawTotem(u.totem,u.ti);continue}
    if(u.rock){const k=u.rock;if((k.y>frog.y)!==front||!onScreen(r,k.x,k.y,90))continue;if(mode==='map'&&!worldOpen(islandAt(k))){propsGray=true;ctx.save();ctx.shadowBlur=0;drawTallRock(k);ctx.restore();propsGray=false;const L=liftAt(k.x,k.y);ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.fillRect(k.x-80*k.s,k.y-L-140*k.s,160*k.s,170*k.s);ctx.restore()}else drawTallRock(k);continue}
    const it=u.it;
    if(!onScreen(r,it.x,it.y,it.type==='palm'?220:70))continue;
    if(far&&(it.type==='leaf'||it.type==='shroom'||it.type==='blades'))continue;
    // Small plants (cacti, shrubs) only cover the frog when it is well behind them: a frog standing at
    // or just behind a plant's base is drawn over it, so it never looks swallowed by a cactus.
    const inFront=u.k>frog.y+(it.type==='palm'?0:24)&&(!high||it.type==='palm');
    if(inFront!==front)continue;
    drawIslandItem(it,u.isl,fade);
  }
  if(front)drawBorder(true);
}
// Fireflies drift over the beds.
function drawFireflies(){
  if(farView()&&!exploring)return;
  const r=viewRect(100);ctx.save();ctx.globalCompositeOperation='lighter';
  for(const isl of course._isl||[]){
    if(!isl.flies.length)continue;const b=isl.bb;if(b.maxX<r.l||b.minX>r.r||b.maxY<r.t||b.minY>r.b)continue;
    for(const f of isl.flies){
      const t=clock,x=isl.x+Math.cos(t*f.w+f.ph)*isl.rx*.85+Math.sin(t*f.w2*2.3+f.ph)*12,y=isl.y-30+Math.sin(t*f.w2+f.ph*1.7)*isl.ry*.8+Math.cos(t*1.7+f.ph)*6;
      const on=.35+.65*Math.max(0,Math.sin(t*2.2+f.blink));
      ctx.globalAlpha=.25*on;circle(x,y,7,PAL.lime);ctx.globalAlpha=on;circle(x,y,1.8,'#efffc0');
    }
  }
  ctx.restore();
}
// Side-view rock and palm, used in the border scenery.
function drawRock(seed){
  const r=rng(Math.floor(seed*1e6)+7),W=20+r()*14,h=14+r()*16,b=26;
  ctx.beginPath();ctx.moveTo(-W,b-h*.2);ctx.lineTo(-W*.85,b-h*.6);ctx.lineTo(-W*.3,b-h);ctx.lineTo(W*.4,b-h*.9);ctx.lineTo(W*.9,b-h*.45);ctx.lineTo(W,b-h*.2);
  ctx.ellipse(0,b-h*.2,W,W*.45,0,0,Math.PI);ctx.closePath();ctx.fillStyle=C('#262238');ctx.fill();
  ctx.beginPath();ctx.moveTo(-W*.85,b-h*.6);ctx.lineTo(-W*.3,b-h);ctx.lineTo(W*.4,b-h*.9);ctx.lineTo(W*.05,b-h*.45);ctx.lineTo(-W*.5,b-h*.32);ctx.closePath();ctx.fillStyle=C('#4a4370');ctx.fill();
  ctx.beginPath();ctx.moveTo(W*.4,b-h*.9);ctx.lineTo(W*.9,b-h*.45);ctx.lineTo(W,b-h*.2);ctx.ellipse(0,b-h*.2,W,W*.45,0,0,Math.acos(.15));ctx.lineTo(W*.05,b-h*.45);ctx.closePath();ctx.fillStyle=C('#15121f');ctx.fill();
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
// ===== Water and sky events: croc logs, whirlpool pairs, lily-pad hopping, hawk drops =====
let lastHawk=null,padTrail=[],whirlTrip=null,lastCroc=null,lastWhirl=null,lastGila=null,lastScorp=null;
// Landing in water: a croc snaps you back, a whirlpool sends you to its twin, a lily pad starts a hop chain;
// otherwise the frog swims.
function tryCroc(dx0,dy0){
  const cr=crocs.find(c=>{if(c===lastCroc)return false;const ca=Math.cos(c.angle),sa=Math.sin(c.angle),dx=frog.x-c.x,dy=frog.y-c.y,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;return Math.abs(u)<66&&Math.abs(v)<26});
  if(!cr)return false;
  lastCroc=cr;cr.hitAt=clock;haptic(true);awardPoints(30,'+30 croc',cr.x,cr.y);const dur=.8,dist=300;
  eventFlight={kind:'croc',wait:.35,time:0,duration:dur,vel:{x:-dx0*dist/dur,y:-dy0*dist/dur},height:0,spin:(Math.random()<.5?-1:1)*Math.PI*3/dur};shot=null;swim=null;moving=true;hint.textContent='Snap!';return true;
}
function stepWhirl(dt){
  const w=whirlTrip;w.t+=dt;
  if(w.phase==='in'){const u=Math.min(1,w.t/1.6),rad=36*(1-u),a=w.a0+w.t*(5+u*12);frog.x=w.from.x+Math.cos(a)*rad;frog.y=w.from.y+Math.sin(a)*rad*OVAL;heading=a+Math.PI;w.w.hitAt=clock;
    if(u>=1){w.phase='travel';w.t=0;frog.x=w.to.x;frog.y=w.to.y}}
  else if(w.phase==='travel'){w.w.hitAt=clock;if(w.t>=1.2){w.phase='out';w.t=0}}
  else{whirlTrip=null;haptic(true);const ang=Math.random()*Math.PI*2,dur=.7,dist=190;
    eventFlight={kind:'whirl',wait:0,time:0,duration:dur,vel:{x:Math.cos(ang)*dist/dur,y:Math.sin(ang)*dist/dur},height:0,spin:Math.PI*6/dur};hint.textContent='Whoosh!'}
}
function tryWhirl(){
  for(const w of whirls){if(w===lastWhirl)continue;for(const [a,b] of [[w.a,w.b],[w.b,w.a]])if(Math.hypot(frog.x-a.x,frog.y-a.y)<44){
    lastWhirl=w;w.hitAt=clock;haptic(true);awardPoints(30,'+30 whirlpool',a.x,a.y);whirlTrip={phase:'in',t:0,from:{x:a.x,y:a.y},to:{x:b.x,y:b.y},a0:Math.atan2(frog.y-a.y,frog.x-a.x),w};
    shot=null;swim=null;eventFlight=null;moving=true;hint.textContent='Whirlpool!';return true}}
  return false;
}
function landOnWater(vel,idx){
  SFX.splash();
  if(levels[levelIndex].map){const sp=Math.hypot(vel.x,vel.y)||1;swim={index:idx,dx:vel.x/sp,dy:vel.y/sp,phase:'swim',time:0,ocean:true,go:0};heading=Math.atan2(swim.dy,swim.dx)+Math.PI/2;shot=null;eventFlight=null;moving=true;hint.textContent='Slide a finger to steer back to the island';return}
  const sp=Math.hypot(vel.x,vel.y)||1,dx0=vel.x/sp,dy0=vel.y/sp;
  if(tryCroc(dx0,dy0))return;
  if(tryWhirl())return;
  if(false)for(const w of whirls)for(const [a,b] of [[w.a,w.b],[w.b,w.a]])if(Math.hypot(frog.x-a.x,frog.y-a.y)<44){
    w.hitAt=clock;haptic(true);awardPoints(30,'+30 whirlpool',a.x,a.y);whirlTrip={phase:'in',t:0,from:{x:a.x,y:a.y},to:{x:b.x,y:b.y},a0:Math.atan2(frog.y-a.y,frog.x-a.x),w};
    shot=null;swim=null;eventFlight=null;moving=true;hint.textContent='Whirlpool!';return}
  const pads=pondPads(puddles[idx]),on=pads.find(p=>!padTrail.includes(p)&&Math.hypot(frog.x-p.x,frog.y-p.y)<19*p.s+7);
  if(on){
    padTrail.push(on);haptic();awardPoints(30,'+30 pad',on.x,on.y);
    const next=padTrail.length>=4?null:pads.filter(p=>!padTrail.includes(p)).map(p=>{const d=Math.hypot(p.x-on.x,p.y-on.y);return{p,d,dot:((p.x-on.x)*dx0+(p.y-on.y)*dy0)/Math.max(1,d)}}).filter(o=>o.d<230&&o.dot>.15).sort((a,b)=>a.d-b.d)[0];
    const dur=.42,tx=next?next.p.x:on.x+dx0*150,ty=next?next.p.y:on.y+dy0*150;frog.x=on.x;frog.y=on.y;
    eventFlight={kind:'pad',wait:.06,time:0,duration:dur,vel:{x:(tx-frog.x)/dur,y:(ty-frog.y)/dur},height:0,spin:0};shot=null;swim=null;moving=true;hint.textContent='Pad hop!';return}
  startSwimming(vel,idx);
}
// A glowing feather: land on it and a hawk carries the frog off to one of its drop spots.
function triggerHawk(){
  const hk=hawks.find(h=>h!==lastHawk&&Math.hypot(frog.x-h.x,frog.y-h.y)<=24+6*settings.frogSize);
  if(!hk)return false;
  lastHawk=hk;hk.hitAt=clock;haptic(true);awardPoints(50,'+50 hawk',hk.x,hk.y);
  const [tx,ty]=hk.drops[Math.floor(Math.random()*hk.drops.length)],dur=1.7;
  eventFlight={kind:'hawk',wait:.45,time:0,duration:dur,vel:{x:(tx-frog.x)/dur,y:(ty-frog.y)/dur},height:0,spin:0};
  shot=null;moving=true;hint.textContent='Hawk!';return true;
}
function drawHawkMarks(){
  for(const h of hawks){
    const pu=.75+.25*Math.sin(clock*3+h.x);
    ctx.save();ctx.translate(h.x,h.y);ctx.scale(1,OVAL);ctx.beginPath();ctx.arc(0,0,26,0,Math.PI*2);ctx.fillStyle='rgba(123,92,255,.18)';ctx.fill();
    ctx.setLineDash([4,6]);ctx.lineDashOffset=clock*10;ctx.strokeStyle=PAL.violet;ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);ctx.restore();
    ctx.save();ctx.translate(h.x,h.y-4);ctx.rotate(-.6);ctx.globalAlpha=pu;ctx.beginPath();ctx.moveTo(0,11);ctx.quadraticCurveTo(-8,-2,0,-15);ctx.quadraticCurveTo(8,-2,0,11);ctx.fillStyle=PAL.cream;ctx.fill();
    ctx.beginPath();ctx.moveTo(0,13);ctx.lineTo(0,-13);ctx.strokeStyle=PAL.violet;ctx.lineWidth=1.3;ctx.stroke();ctx.restore();
  }
}
function drawHawk(){
  if(eventFlight?.kind!=='hawk')return;
  const b=eventFlight,flap=Math.sin(clock*14);let hx=frog.x,hy=frog.y-liftShown-(b.height||0)-18;
  if(b.wait>0){const u=b.wait/.45;hx-=u*170;hy-=u*240}
  ctx.save();ctx.translate(hx,hy);ctx.fillStyle='#2a2140';
  for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(s*22,-14-flap*10,s*48,-4-flap*16);ctx.quadraticCurveTo(s*26,6,0,6);ctx.fill()}
  ctx.beginPath();ctx.ellipse(0,2,8,15,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(0,-13,6.5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(-2.5,-9);ctx.lineTo(0,-2);ctx.lineTo(2.5,-9);ctx.fillStyle=PAL.orange;ctx.fill();
  circle(-2.6,-14,1.5,PAL.yellow);circle(2.6,-14,1.5,PAL.yellow);
  for(const s of [-1,1])uvRim(()=>{ctx.beginPath();ctx.moveTo(s*48,-4-flap*16);ctx.quadraticCurveTo(s*22,-14-flap*10,0,0)},PAL.violet,1.4);
  ctx.restore();
}
function drawWhirls(){
  for(const w of whirls)for(const p of [w.a,w.b]){
    const kick=Math.max(0,1-(clock-(w.hitAt??-10))/.8);
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,OVAL);
    ctx.beginPath();ctx.arc(0,0,42,0,Math.PI*2);ctx.fillStyle='rgba(123,92,255,.14)';ctx.fill();
    for(let k=0;k<3;k++){ctx.beginPath();for(let t=0;t<=1.001;t+=.05){const a=clock*(2.4+kick*6)+k*2.09+t*4.2,rr=6+t*34;t===0?ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
      ctx.strokeStyle=k%2?PAL.violet:PAL.mint;ctx.lineWidth=2.4;ctx.globalAlpha=.85;ctx.stroke()}
    ctx.globalAlpha=1;circle(0,0,6,'#000');ctx.restore();
  }
}
function drawCrocs(){
  for(const c of crocs){
    const open=Math.max(0,1-(clock-(c.hitAt??-10))/.7);
    ctx.save();ctx.translate(c.x,c.y+Math.sin(clock*1.2+c.x)*1.5);ctx.scale(1,OVAL);ctx.rotate(c.angle);ctx.scale(1.4,1.4);
    ctx.beginPath();ctx.ellipse(0,0,50,17,0,0,Math.PI*2);ctx.fillStyle='rgba(61,255,176,.1)';ctx.fill();
    ctx.beginPath();ctx.ellipse(-8,0,38,12,0,0,Math.PI*2);ctx.fillStyle='#1f4431';ctx.fill();uvRim(()=>{ctx.beginPath();ctx.ellipse(-8,0,38,12,0,Math.PI*1.1,Math.PI*1.9)},PAL.mint,1.4);
    ctx.beginPath();ctx.moveTo(-44,0);ctx.lineTo(-62,-3);ctx.lineTo(-62,3);ctx.closePath();ctx.fill();
    for(let i=-3;i<=2;i++)circle(i*10-6,0,3.2,'#24503a');
    const jaw=open*.6;
    for(const s of [-1,1]){ctx.save();ctx.translate(24,0);ctx.rotate(s*jaw);ctx.beginPath();ctx.moveTo(0,s*8);ctx.lineTo(26,s*3);ctx.lineTo(26,-s*1);ctx.lineTo(0,-s*1);ctx.closePath();ctx.fillStyle='#1d3d2d';ctx.fill();
      if(open>0){ctx.fillStyle=PAL.cream;for(let i=0;i<4;i++)ctx.fillRect(5+i*5,-s*1-(s<0?0:2),2,2)}ctx.restore()}
    circle(16,-8,3.6,PAL.yellow);circle(16,8,3.6,PAL.yellow);circle(16,-8,1.4,'#000');circle(16,8,1.4,'#000');
    ctx.restore();
  }
}
// ===== Desert critters: the Gila Monster Slide and scorpions =====
// Gila Monster Slide (desert): a big beaded lizard lying with its chin on a boulder; its back is a playground
// slide running from the head (top) down to the tail. Land anywhere on it and the frog rides the rest of the
// way down, scoring by how far it slid, then pops off the tail. Level data: gilas:[{x,y,tx,ty}] (head, tail).
const GILA_H=64,GILA_W=34;
function gilaGeom(g){if(g._geo)return g._geo;const dx=g.tx-g.x,dy=g.ty-g.y,len=Math.hypot(dx,dy),d={x:dx/len,y:dy/len};return g._geo={len,d,n:{x:-d.y,y:d.x}}}
const gilaLift=u=>GILA_H*Math.pow(Math.max(0,1-u),1.25)+5;
// Where on a Gila (as a slide position 0 head … 1 tail) a frog at ground (x,y) and height h touches it, or -1.
// Two ways count: physically (over the body and no higher than its back) and as drawn (the frog's picture sits on
// the raised back, head or boulder), so a landing that looks like it's on the Gila always starts the slide.
function gilaHit(g,x,y,h){
  const {len,d,n}=gilaGeom(g),fr=4*settings.frogSize;
  const dx=x-g.x,dy=y-g.y,along=dx*d.x+dy*d.y,side=Math.abs(-dx*d.y+dy*d.x),u0=along/len;
  if(u0>=-.22&&u0<=1&&side<GILA_W+fr&&h<=(u0<0?GILA_H+6:gilaLift(u0)+10))return Math.max(0,u0);
  if(h>12)return -1;
  const vy=y-h,ax=n.x,ay=n.y*.85,al=Math.hypot(ax,ay);
  for(let i=0;i<=56;i++){const u=-.3+1.32*i/56,L=u<0?GILA_H+4:gilaLift(Math.min(1,u)),cx=g.x+d.x*len*u,cy=g.y+d.y*len*u-L,ex=x-cx,ey=vy-cy;
    const a=ex*d.x+ey*d.y,b=(ex*ax+ey*ay)/al,w=(u<0?30:GILA_W*.9)+fr;
    if((a/(len*.03+8))**2+(b/w)**2<=1)return Math.max(0,Math.min(1,u))}
  const R={x:g.x-d.x*len*.17,y:g.y-d.y*len*.17};
  if(Math.abs(x-R.x)<48+fr&&vy<R.y+14&&vy>R.y-GILA_H-22)return 0;
  return -1;
}
function triggerGila(h=0){
  const gs=levels[levelIndex].gilas||[];
  for(const g of gs){if(g===lastGila)continue;const s=gilaHit(g,frog.x,frog.y,h);if(s<0)continue;
    const {len,d}=gilaGeom(g),dist=(1-s)*len,pts=30+10*Math.round(dist/45);
    lastGila=g;g.hitAt=clock;haptic();awardPoints(pts,`+${pts} gila slide`,g.x+d.x*len*s,g.y+d.y*len*s-gilaLift(s)-20);
    const climb=.18,ride=.45+1.2*(1-s),off=.42;
    eventFlight={kind:'gila',wait:0,time:0,duration:climb+ride+off,vel:{x:0,y:0},height:h,spin:0,g,s,climb,ride,off,from:{x:frog.x,y:frog.y},h0:h};
    heading=Math.atan2(d.y,d.x)+Math.PI/2;shot=null;moving=true;hint.textContent='Wheee! Gila slide!';return true}
  return false;
}
function gilaUpdate(b){
  const g=b.g,{len,d}=gilaGeom(g),t=b.time;
  heading=Math.atan2(d.y,d.x)+Math.PI/2;
  if(t<b.climb){const k=t/b.climb,u=b.s,px=g.x+d.x*len*u,py=g.y+d.y*len*u;frog.x=b.from.x+(px-b.from.x)*k;frog.y=b.from.y+(py-b.from.y)*k;b.vel={x:0,y:0};b.height=b.h0+(gilaLift(u)-b.h0)*k}
  else if(t<b.climb+b.ride){const k=(t-b.climb)/b.ride,u=b.s+(1-b.s)*k*k;frog.x=g.x+d.x*len*u;frog.y=g.y+d.y*len*u;b.vel={x:0,y:0};b.height=gilaLift(u);g.rideAt=clock;
    if(Math.random()<.5)particles.push({x:frog.x-d.x*10,y:frog.y-d.y*10-b.height,vx:(Math.random()-.5)*30,vy:-20-Math.random()*20,life:.3,color:Math.random()<.5?'#ffe9a8':'#ff9a6a'})}
  else{if(!b.popped){b.popped=true;SFX.boing(false);frog.x=g.tx;frog.y=g.ty;const sp=65/b.off;b.vel={x:d.x*sp,y:d.y*sp}}
    const k=(t-b.climb-b.ride)/b.off;b.height=gilaLift(1)*(1-k)+46*Math.sin(Math.PI*k)}
}
function drawGilas(){
  const gs=levels[levelIndex].gilas;if(!gs||!gs.length)return;const r=viewRect(200);
  for(const g of gs){if(!onScreen(r,g.x,g.y,300)&&!onScreen(r,g.tx,g.ty,300))continue;onGround(g.x,g.y,()=>drawGila(g))}
}
function drawGila(g){
  const {len,d,n}=gilaGeom(g),P=(u,v,h=0)=>({x:g.x+d.x*len*u+n.x*v,y:g.y+d.y*len*u+n.y*v*.85-h}),hitT=clock-(g.hitAt??-9);
  const W=u=>u<0?GILA_W*.8:u<.75?GILA_W*(1-.12*u):GILA_W*.91*Math.max(.12,(1.18-u)/.43);
  const N=26,us=[...Array(N+1)].map((_,i)=>-.08+1.26*i/N),lift=u=>u<1?gilaLift(u):Math.max(1,5-(u-1)*20);
  const poly=(v0,v1,hOff=0)=>{ctx.beginPath();us.forEach((u,i)=>{const p=P(u,W(u)*v0,lift(u)+hOff);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)});[...us].reverse().forEach(u=>{const p=P(u,W(u)*v1,lift(u)+hOff);ctx.lineTo(p.x,p.y)});ctx.closePath()};
  groundPool(g.x+d.x*len*.5,g.y+d.y*len*.5,len*.75,'rgba(255,120,90,.035)');
  // shadow on the sand
  ctx.beginPath();us.forEach((u,i)=>{const p=P(u,-W(u)*1.15);i?ctx.lineTo(p.x+6,p.y+5):ctx.moveTo(p.x+6,p.y+5)});[...us].reverse().forEach(u=>{const p=P(u,W(u)*1.15);ctx.lineTo(p.x+6,p.y+5)});ctx.closePath();ctx.fillStyle='rgba(60,25,5,.3)';ctx.fill();
  // the boulder the head rests on
  const R=P(-.17,0);ctx.save();ctx.translate(R.x,R.y);
  const lump=(cx,cy,rx,ry,col)=>{ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
  lump(4,-14,48,26,'#7a4a22');lump(-14,-30,34,30,'#8e5a2c');lump(16,-36,34,30,'#8e5a2c');lump(0,-GILA_H+10,40,20,'#b47c44');lump(-8,-GILA_H+6,22,11,'#c99258');
  ctx.beginPath();ctx.moveTo(-36,-22);ctx.quadraticCurveTo(-14,-30,4,-18);ctx.moveTo(20,-28);ctx.quadraticCurveTo(32,-22,42,-30);ctx.strokeStyle='rgba(60,30,8,.5)';ctx.lineWidth=2;ctx.stroke();
  uvRim(()=>{ctx.beginPath();ctx.ellipse(0,-GILA_H+10,40,20,0,Math.PI*1.05,Math.PI*1.95)},'#ffb347',1.4);ctx.restore();
  // legs: splayed out to the sides, toes on the ground
  for(const [u,f] of [[.1,1],[.62,-1]])for(const s of [-1,1]){const a=P(u,W(u)*s*.75,lift(u)*.6),k=P(u+.05*f,W(u)*s*1.5),m=P(u+.02*f,W(u)*s*1.45,lift(u)*.4);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(m.x,m.y,k.x,k.y);ctx.strokeStyle='#24141c';ctx.lineWidth=15;ctx.lineCap='round';ctx.stroke();ctx.strokeStyle='#ff8a62';ctx.lineWidth=6;ctx.setLineDash([4,6]);ctx.stroke();ctx.setLineDash([]);
    for(let t=-1;t<=1;t++)circle(k.x+d.x*7*f+n.x*s*t*5,k.y+d.y*7*f+n.y*s*t*4,3.2,'#ff9a72')}
  // body: a thick side wall, then the beaded back in pink-orange and black bands
  poly(-1,1,-9);ctx.fillStyle='#24141c';ctx.fill();
  poly(-1,1);ctx.fillStyle='#ff8a62';ctx.shadowColor='#ff6a4a';ctx.shadowBlur=DIM?0:10;ctx.fill();ctx.shadowBlur=0;
  ctx.save();poly(-1,1);ctx.clip();
  for(let i=0;i<12;i++){const u0=-.04+i*.098+(i%2)*.02,u1=u0+.045;ctx.beginPath();const a=P(u0,-W(u0)*1.1,lift(u0)),b=P(u1,-W(u1)*1.1,lift(u1)),c=P(u1+.02,W(u1)*1.1,lift(u1)),e=P(u0+.03,W(u0)*1.1,lift(u0));ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(e.x,e.y);ctx.closePath();ctx.fillStyle='#24141c';ctx.fill()}
  const rr=rng(Math.round(g.x*7+g.y));for(let i=0;i<70;i++){const u=-.06+rr()*1.2,v=(rr()*2-1)*.9,p=P(u,W(u)*v,lift(u));circle(p.x,p.y,1.3+rr()*1.4,rr()<.5?'#ffc39a':'#3a2230')}
  ctx.restore();
  // the slide down its back: a cream chute with glowing rails
  ctx.beginPath();for(let i=0;i<=N;i++){const u=.02+.98*i/N,p=P(u,-W(u)*.52,lift(u)+2);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}for(let i=N;i>=0;i--){const u=.02+.98*i/N,p=P(u,W(u)*.52,lift(u)+2);ctx.lineTo(p.x,p.y)}ctx.closePath();
  const ride=Math.max(0,1-(clock-(g.rideAt??-9))/.4);ctx.fillStyle='#ffe7a6';ctx.shadowColor='#ffd36a';ctx.shadowBlur=DIM?0:8+10*ride;ctx.fill();ctx.shadowBlur=0;
  ctx.beginPath();for(let i=0;i<=N;i++){const u=.06+.9*i/N,p=P(u,-W(u)*.1,lift(u)+2.5);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.stroke();
  for(const s of [-1,1])uvRim(()=>{ctx.beginPath();for(let i=0;i<=N;i++){const u=.02+.98*i/N,p=P(u,W(u)*.55*s,lift(u)+5);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}},'#ffb347',2.2);
  // the head, resting on the boulder at the top of the slide
  const hb=P(-.02,0,GILA_H+4),ht=P(-.2,0,GILA_H+2),ang=Math.atan2(ht.y-hb.y,ht.x-hb.x),bob=Math.sin(clock*1.6)*1.2;
  ctx.save();ctx.translate((hb.x+ht.x)/2,(hb.y+ht.y)/2+bob);ctx.rotate(ang);const hl=Math.hypot(ht.x-hb.x,ht.y-hb.y)/2+18;
  ctx.beginPath();ctx.ellipse(-hl*.2,0,hl*.85,24,0,0,Math.PI*2);ctx.ellipse(hl*.35,0,hl*.65,19,0,0,Math.PI*2);ctx.fillStyle='#24141c';ctx.fill();
  ctx.beginPath();ctx.ellipse(-hl*.35,0,hl*.55,16,0,0,Math.PI*2);ctx.fillStyle='#ff8a62';ctx.fill();ctx.beginPath();ctx.ellipse(hl*.4,0,hl*.5,13,0,0,Math.PI*2);ctx.fillStyle='#ff9f7a';ctx.globalAlpha=.55;ctx.fill();ctx.globalAlpha=1;
  for(const [x,y] of [[-14,-5],[-6,6],[2,-7],[-20,4]])circle(x,y,2.2,'#ffc39a');
  for(const s of [-1,1]){circle(hl*.25,s*15,5,'#ffd36a',DIM?0:6);circle(hl*.29,s*15,2.4,'#000')}
  const tg=(clock*1.3+g.x)%2.2<.35||hitT<.6;if(tg){ctx.beginPath();ctx.moveTo(hl+8,0);ctx.lineTo(hl+22,0);ctx.lineTo(hl+28,-5);ctx.moveTo(hl+22,0);ctx.lineTo(hl+28,5);ctx.strokeStyle=PAL.pink;ctx.lineWidth=2;ctx.stroke()}
  ctx.restore();
  // a little glowing sign so it reads as a ride
  if(hitT<1.2){const p=P(.5,0,lift(.5)+40);ctx.globalAlpha=Math.max(0,1-hitT/1.2);ctx.font='900 16px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle='#ffe7a6';ctx.fillText('WHEE!',p.x,p.y-hitT*20);ctx.globalAlpha=1}
}
// Scorpions (desert): glow cyan under the UV moon, like real ones. Land on one and it pinches the frog in its
// claws, shakes it, and flings it away (like the croc). Level data: scorpions:[{x,y,angle}] (angle in world radians).
function scorpList(){return levels[levelIndex].scorpions||[]}
function triggerScorpion(){
  const s=scorpList().find(s=>s!==lastScorp&&Math.hypot(frog.x-s.x,frog.y-s.y)<34+6*settings.frogSize);if(!s)return false;
  lastScorp=s;s.hitAt=clock;haptic(true);awardPoints(30,'+30 scorpion',s.x,s.y-30);
  // it turns to face the frog and grabs it in its claws
  const away=Math.atan2(frog.y-s.y,frog.x-s.x)||s.angle||0;s.face=away;
  const grip={x:s.x+Math.cos(away)*30,y:s.y+Math.sin(away)*30*OVAL},dur=.85,dist=320;
  eventFlight={kind:'scorp',wait:.5,time:0,duration:dur,vel:{x:Math.cos(away)*dist/dur,y:Math.sin(away)*dist/dur},height:0,spin:(Math.random()<.5?-1:1)*Math.PI*4/dur,grip,from:{x:frog.x,y:frog.y},s};
  heading=away+Math.PI/2;shot=null;moving=true;hint.textContent='Pinched!';return true;
}
// While pinched (the eventFlight wait), hold the frog in the claws.
function scorpHold(b){const k=Math.min(1,(.5-b.wait)/.12);frog.x=b.from.x+(b.grip.x-b.from.x)*k;frog.y=b.from.y+(b.grip.y-b.from.y)*k;if(b.wait<.05&&!b.flung){b.flung=true;SFX.whoosh();b.s.flingAt=clock}}
function drawScorpions(){
  const L=scorpList();if(!L.length)return;const r=viewRect(120);
  for(const s of L){if(!onScreen(r,s.x,s.y,120))continue;onGround(s.x,s.y,()=>drawScorpion(s))}
}
function drawScorpion(s){
  const t=clock-(s.hitAt??-9),grab=t<.55,fling=clock-(s.flingAt??-9)<.3;
  const face=s.face!==undefined&&t<4?s.face:s.angle||0,ang=Math.atan2(Math.sin(face)/OVAL,Math.cos(face));
  const sway=Math.sin(clock*1.7+s.x)*.06,CY='#4fffe9',BODY='#0e2a2e';
  ctx.save();ctx.translate(s.x,s.y);
  groundPool(0,0,60,'rgba(79,255,233,.05)');
  ctx.beginPath();ctx.ellipse(3,4,30,30*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(30,12,2,.35)';ctx.fill();
  ctx.save();ctx.scale(1,OVAL);ctx.rotate(ang+sway);
  // legs: four on each side, twitching
  for(const side of [-1,1])for(let i=0;i<4;i++){const x=6-i*7,tw=Math.sin(clock*(grab?30:3)+i*1.7+side)*2;ctx.beginPath();ctx.moveTo(x,side*6);ctx.quadraticCurveTo(x+2,side*20,x-4+tw,side*26);ctx.strokeStyle=BODY;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.stroke();ctx.strokeStyle=CY;ctx.lineWidth=1;ctx.globalAlpha=.7;ctx.stroke();ctx.globalAlpha=1}
  // claws: open wide while waiting, snapped shut on a grab
  const open=grab?.05:.35+.25*Math.sin(clock*2.2+s.y);
  for(const side of [-1,1]){ctx.save();ctx.translate(10,side*6);ctx.rotate(side*(.5-(grab?.25:0)));
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(13,side*4);ctx.strokeStyle=BODY;ctx.lineWidth=4;ctx.stroke();uvRim(()=>{ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(13,side*4)},CY,1);
    ctx.translate(13,side*4);ctx.rotate(-side*.5);
    ctx.beginPath();ctx.ellipse(5,0,7,4.5,0,0,Math.PI*2);ctx.fillStyle=BODY;ctx.fill();uvRim(()=>{ctx.beginPath();ctx.ellipse(5,0,7,4.5,0,0,Math.PI*2)},CY,1.2);
    for(const j of [-1,1]){ctx.save();ctx.translate(10,j*1.5);ctx.rotate(j*open);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(6,j*2,10,0);ctx.strokeStyle=CY;ctx.lineWidth=2.4;ctx.stroke();ctx.restore()}
    ctx.restore()}
  // body: head plate and a segmented back
  ctx.beginPath();ctx.ellipse(6,0,8,7.5,0,0,Math.PI*2);ctx.fillStyle=BODY;ctx.fill();uvRim(()=>{ctx.beginPath();ctx.ellipse(6,0,8,7.5,0,0,Math.PI*2)},CY,1.3);
  for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(-3-i*5.5,0,5,8-i*.6,0,0,Math.PI*2);ctx.fillStyle=BODY;ctx.fill();uvRim(()=>{ctx.beginPath();ctx.ellipse(-3-i*5.5,0,5,8-i*.6,0,-1.2,1.2)},CY,1)}
  circle(11,-2.5,1.4,'#ffffff');circle(11,2.5,1.4,'#ffffff');
  ctx.restore();
  // tail: rises from the back and curls up over the body, stinger glowing
  const b0={x:Math.cos(ang+sway)*-24,y:Math.sin(ang+sway)*-24*OVAL},dx=Math.cos(ang),dy=Math.sin(ang)*OVAL,strike=fling?1:grab?.6:.15+.1*Math.sin(clock*2+s.x);
  const R=15,cx=b0.x,cy=b0.y-R,segs=7,th1=Math.PI*(.78+.22*strike);let px=b0.x,py=b0.y;
  for(let i=1;i<=segs;i++){const th=-Math.PI/2+(th1+Math.PI/2)*i/segs,rr=R*(1-.12*i/segs),nx=cx-dx*Math.cos(th)*rr,ny=cy-Math.sin(th)*rr*1.15-dy*Math.cos(th)*rr;
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(nx,ny);ctx.strokeStyle=BODY;ctx.lineWidth=7-i*.5;ctx.lineCap='round';ctx.stroke();circle(nx,ny,4-i*.3,BODY);uvRim(()=>{ctx.beginPath();ctx.arc(nx,ny,4-i*.3,Math.PI*1.1,Math.PI*1.9)},CY,1);px=nx;py=ny}
  ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+dx*10,py-6,px+dx*12,py+3);ctx.strokeStyle=CY;ctx.lineWidth=2.2;ctx.shadowColor=CY;ctx.shadowBlur=DIM?0:10;ctx.stroke();ctx.shadowBlur=0;
  circle(px,py,3.4,'#b6fff4',DIM?0:10);
  ctx.restore();
}
// Fine grain over the whole scene, like printed illustration.
let grainPattern=null;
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
    const md2=meadow(),pa=levels[levelIndex].patches,onFair=md2?md2.at(x,y)<0:(pa?pa.some(([px,py,rx,ry,rot])=>{const c=Math.cos(-(rot||0)),sn=Math.sin(-(rot||0)),dx=x-px,dy=y-py,u=dx*c-dy*sn,v=dx*sn+dy*c;return (u/rx)**2+(v/(ry*OVAL))**2<.85}):polylineDistance(fair,x,y)<FAIR_W/2-12)||targets.some(t=>Math.hypot(t.x-x,t.y-y)<FAIR_W*.62-12)||Math.hypot(hole.x-x,hole.y-y)<FAIR_W*.8-12;
    if(!onFair&&r()<.8)continue;
    out.push({x,y,k:r()<.62?0:1,s:.8+r()*.7,onFair});
  }
  return course._marks=out;
}
function railStroke(pts,w){
  const path=()=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y))};
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const R=(theme()||{}).rail||{halo:'rgba(61,255,176,.12)',deep:PAL.mintDeep,main:PAL.mint,hi:PAL.mintHi};
  path();ctx.strokeStyle=R.halo;ctx.lineWidth=w+20;ctx.stroke();
  ctx.save();ctx.translate(0,7);path();ctx.strokeStyle=R.deep;ctx.lineWidth=w;ctx.stroke();ctx.restore();
  for(const [ww,col] of [[w,R.main],[Math.max(2,w*.28),R.hi]]){path();ctx.strokeStyle=col;ctx.lineWidth=ww;ctx.stroke()}
  ctx.restore();
}
// Flat light: two hard-edged translucent discs instead of a gradient.
// A soft two-step glow on the ground under something you can land on (rings, coconuts, nets, drums).
function groundPool(x,y,rad,col){ctx.save();ctx.globalCompositeOperation='lighter';lightPool(x,y,rad,col);ctx.restore()}
// Draw fn() for something standing on the ground at (x,y): raised to its plateau, hidden behind plateaus in front.
function onGround(x,y,fn){const L=liftAt(x,y);behindPlateaus(x,y,Math.round(L/LIFT),()=>{ctx.save();ctx.translate(0,-L);fn();ctx.restore()})}
function lightPool(x,y,rad,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rad,rad*OVAL,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(x,y,rad*.6,rad*.6*OVAL,0,0,Math.PI*2);ctx.fill()}
function drawCourse(){
  if(levels[levelIndex].map){drawMapIsland();return}
  const r=viewRect(),fair=fairway();
  const TH=theme();tracePolygon(course);ctx.fillStyle=TH?TH.rough:PAL.rough;ctx.fill();
  ctx.save();tracePolygon(course);ctx.clip();
  ctx.lineJoin='round';ctx.lineCap='round';
  // Translucent layers: where the fairway and a green overlap, they add up to a lighter shade.
  const tint=TH?TH.tint:'rgba(120,255,190,.06)',patches=levels[levelIndex].patches,md=meadow();
  if(md){ctx.fillStyle=tint;ctx.beginPath();for(const l of md.loops){l.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}ctx.fill('evenodd')}
  else if(patches){ctx.fillStyle=tint;for(const [x,y,rx,ry,rot] of patches){ctx.beginPath();ctx.ellipse(x,y,rx,ry*OVAL,rot||0,0,Math.PI*2);ctx.fill()}}
  else{ctx.beginPath();fair.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=tint;ctx.lineWidth=FAIR_W;ctx.stroke()}
  if(!md){ctx.fillStyle=tint;for(const t of targets){ctx.beginPath();ctx.ellipse(t.x,t.y,FAIR_W*.62,FAIR_W*.62*OVAL,0,0,Math.PI*2);ctx.fill()}
  ctx.beginPath();ctx.ellipse(hole.x,hole.y,FAIR_W*.8,FAIR_W*.8*OVAL,0,0,Math.PI*2);ctx.fill()}
  ctx.globalCompositeOperation='lighter';
  lightPool(hole.x,hole.y,230,TH?TH.cupPool:'rgba(123,92,255,.045)');
  ctx.globalCompositeOperation='source-over';
  if(!farView())for(const m of grassMarks()){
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
}
function pondPads(w){
  if(w._pads)return w._pads;
  const pts=w._polygon||(w._polygon=shapePoints(w)),b=polyBox(pts),r=rng(Math.round(b.minX*7+b.minY*13)),pads=[];
  const want=Math.min(16,Math.max(3,Math.round((b.maxX-b.minX)*(b.maxY-b.minY)/16000)));
  for(let i=0;i<80&&pads.length<want;i++){
    const x=b.minX+r()*(b.maxX-b.minX),y=b.minY+r()*(b.maxY-b.minY),s=.7+r()*.6;
    if(whirls.some(q=>[q.a,q.b].some(p=>Math.hypot(p.x-x,p.y-y)<70))||crocs.some(c=>Math.hypot(c.x-x,c.y-y)<75))continue;
    if(!inPolygon(x,y,pts)||edgeDistance(pts,x,y)<20*s+6||isleShapes(w).some(i=>inPolygon(x,y,i)||edgeDistance(i,x,y)<20*s+8)||pads.some(p=>Math.hypot(p.x-x,p.y-y)<(p.s+s)*20))continue;
    pads.push({x,y,s,a:r()*Math.PI*2,bloom:r()<.3});
  }
  return w._pads=pads;
}
function drawWater(){
  if(levels[levelIndex].map)return;
  if(!puddles.length)return;
  const vr=viewRect(40);ctx.save();
  for(const w of puddles){
    const pts=w._polygon||(w._polygon=shapePoints(w)),b=w._box||(w._box=polyBox(pts)),cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2,rad=Math.max(b.maxX-b.minX,b.maxY-b.minY)*.65;
    if(b.maxX<vr.l||b.minX>vr.r||b.maxY<vr.t||b.minY>vr.b)continue;
    tracePolygon(pts);ctx.fillStyle='#0d221a';ctx.fill();
    ctx.save();ctx.clip();ctx.save();ctx.translate(0,10);tracePolygon(pts);ctx.fillStyle=PAL.pond;ctx.fill();ctx.restore();
    for(let i=0;i<3;i++){const ph=(clock*.25+i/3)%1;ctx.beginPath();ctx.ellipse(cx+(i-1)*rad*.3,cy+(i%2?-1:1)*rad*.15,10+ph*60,(10+ph*60)*.45,0,0,Math.PI*2);ctx.strokeStyle=`rgba(61,255,176,${(1-ph)*.14})`;ctx.lineWidth=2;ctx.stroke()}
    drawShapeMarks(w,'rgba(61,255,176,.11)');
    for(const isle of isleShapes(w)){tracePolygon(isle);ctx.fillStyle=PAL.rough;ctx.fill();tracePolygon(isle);ctx.fillStyle='rgba(120,255,190,.06)';ctx.fill();tracePolygon(isle);ctx.strokeStyle='rgba(61,255,176,.16)';ctx.lineWidth=6;ctx.stroke();}
    if(!(swim&&swim.phase!=='shore'&&puddles[swim.index]===w))drawPads(w);
    ctx.restore();
  }
  ctx.restore();
}
function drawPads(w){
  for(const p of pondPads(w)){
    const bob=Math.sin(clock*1.4+p.a*3)*1.2;
    ctx.save();ctx.translate(p.x,p.y+bob);ctx.scale(1,OVAL);ctx.rotate(p.a);ctx.scale(p.s,p.s);
    ctx.beginPath();ctx.arc(0,0,26,0,Math.PI*2);ctx.fillStyle='rgba(61,255,176,.13)';ctx.fill();
    const pad=()=>{ctx.beginPath();ctx.arc(0,0,19,.32,Math.PI*2-.32);ctx.lineTo(0,0);ctx.closePath()};
    pad();ctx.fillStyle=PAL.mint;ctx.fill();
    uvRim(()=>{ctx.beginPath();ctx.arc(0,0,19.5,.32,Math.PI*2-.32)},PAL.mintHi,1.6);
    ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=1.4;for(const a of [1.2,2.2,3.2,4.2,5.2]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);ctx.stroke()}
    if(p.bloom){ctx.rotate(-p.a);flower(-4,-4,1.1)}
    ctx.restore();
  }
}
function drawSwimOverlay(){
  if(!swim||swim.phase==='shore')return;
  ctx.save();
  // The frog sits in the water: its body is dimmed under the surface, then ripples and pads go over it.
  const w=puddles[swim.index],pts=w._polygon||(w._polygon=shapePoints(w));
  ctx.save();tracePolygon(pts);ctx.clip();ctx.beginPath();ctx.ellipse(frog.x-swim.dx*6,frog.y-swim.dy*6+2,13*settings.frogSize+5,(13*settings.frogSize+5)*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(2,3,4,.42)';ctx.fill();ctx.restore();
  ctx.globalAlpha=.95;
  for(let i=0;i<3;i++){
    const phase=(clock*2.5+i/3)%1,r=8+phase*23;
    ctx.beginPath();ctx.ellipse(frog.x-swim.dx*phase*17,frog.y-swim.dy*phase*17,r,r*.42,Math.atan2(swim.dy,swim.dx),0,Math.PI*2);
    ctx.strokeStyle=`rgba(61,255,176,${(1-phase)*.8})`;ctx.lineWidth=2;ctx.stroke();
  }
  ctx.restore();
  drawPads(w);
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
    const SD=(theme()||{}).sand;tracePolygon(pts);ctx.fillStyle=SD?SD.lip:'#7a5f36';ctx.fill();
    ctx.save();tracePolygon(pts);ctx.clip();ctx.translate(0,7);tracePolygon(pts);ctx.fillStyle=SD?SD.fill:PAL.sand;ctx.fill();ctx.restore();
    drawShapeMarks(sand,SD?SD.marks:'rgba(0,0,0,.17)');
    // Desert dunes: wind ripples so they read as sand, not water.
    if(SD&&SD.ripples){ctx.save();tracePolygon(pts);ctx.clip();ctx.strokeStyle=SD.ripples===true?'rgba(215,185,255,.2)':SD.ripples;ctx.lineWidth=2.2;ctx.lineCap='round';
      for(let y=b.minY+14;y<b.maxY;y+=20){ctx.beginPath();for(let x=b.minX-10;x<=b.maxX+10;x+=10){const yy=y+Math.sin(x*.045+y*.13)*4;x===b.minX-10?ctx.moveTo(x,yy):ctx.lineTo(x,yy)}ctx.stroke()}ctx.restore()}
  }
  ctx.restore();
  if(!western())for(const sand of sands)for(const m of sandShrooms(sand))if(onScreen(r,m.x,m.y,20)){ctx.beginPath();ctx.ellipse(m.x,m.y+6*m.s,14*m.s,4*m.s,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();mushroom(m.x,m.y+6*m.s,m.s)}
}
function drawTargets(){
  if(levels[levelIndex].map){drawMapGates();return}
  // 30/60 rings and 100/200 gold rings share one look; gold is lime and cream so it reads as the prize.
  const r=viewRect(120);
  for(const t of targets){if(!onScreen(r,t.x,t.y,120))continue;
    const RG=(theme()||{}).ring,g=!!t.gold,outer=RG?(g?RG.goldOuter:RG.outer):g?PAL.lime:PAL.yellow,inner=RG?(g?RG.goldInner:RG.inner):g?'#ffe3a0':PAL.pink;
    onGround(t.x,t.y,()=>{
      groundPool(t.x,t.y,95,RG?RG.pool:g?'rgba(182,255,59,.035)':'rgba(123,92,255,.03)');
      ctx.save();ctx.translate(t.x,t.y);ctx.scale(1,OVAL);
      if(RG){ctx.beginPath();ctx.arc(0,0,43,0,Math.PI*2);ctx.strokeStyle=RG.outline;ctx.lineWidth=6.5;ctx.stroke()}
      ctx.save();ctx.setLineDash([9,7]);ctx.lineDashOffset=-clock*8;ctx.beginPath();ctx.arc(0,0,43,0,Math.PI*2);ctx.strokeStyle=outer;ctx.lineWidth=3.5;ctx.stroke();ctx.restore();
      circle(0,0,20,RG?RG.fill:g?'rgba(255,227,160,.15)':'rgba(255,79,168,.15)');
      ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.strokeStyle=inner;ctx.lineWidth=3;ctx.stroke();
      ctx.restore();
      ctx.textAlign='center';ctx.font='700 12px Fredoka, system-ui';if(RG){ctx.lineWidth=3;ctx.strokeStyle='#fff6dc';ctx.strokeText(g?'100':'30',t.x,t.y-43*OVAL-4)}ctx.fillStyle=outer;ctx.fillText(g?'100':'30',t.x,t.y-43*OVAL-4);
      ctx.font='700 15px Fredoka, system-ui';ctx.fillStyle=RG?(g?RG.goldInner:RG.center):PAL.cream;ctx.fillText(g?'200':'60',t.x,t.y+5);
    });
  }
}
const western=()=>(theme()||{}).launchers==='western';
// Desert land mine: a powder-keg lid set flush in the sand with TNT stencilled on it (something you land on),
// a short fuse poking out of the rim with a spark.
function drawTNT(m){
  ctx.save();ctx.translate(m.x,m.y-liftAt(m.x,m.y));groundPool(0,0,58,'rgba(212,42,34,.07)');
  ctx.save();ctx.scale(1,OVAL);
  circle(2,4,27,'rgba(60,30,6,.35)');circle(0,0,25,'#4a4a54');circle(0,0,21,'#a8622a');
  ctx.save();ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.clip();ctx.strokeStyle='#7a4216';ctx.lineWidth=1.5;for(let x=-15;x<=15;x+=7.5){ctx.beginPath();ctx.moveTo(x,-22);ctx.lineTo(x,22);ctx.stroke()}ctx.restore();
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2;circle(Math.cos(a)*23,Math.sin(a)*23,1.4,'#2a2a30')}
  ctx.restore();
  ctx.font='900 12px Fredoka, system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#3a1a06';ctx.strokeText('TNT',0,4);ctx.fillStyle='#e02a22';ctx.fillText('TNT',0,4);
  // fuse and spark at the back rim
  ctx.beginPath();ctx.moveTo(19,-12);ctx.quadraticCurveTo(24,-20,19,-27);ctx.strokeStyle='#3a2410';ctx.lineWidth=1.8;ctx.stroke();
  const f=.6+.4*Math.sin(clock*22+m.x);circle(19,-28,3*f,'#ffd23f',10);circle(19,-28,1.3,'#fff6dc');
  for(let k=0;k<3;k++){const a=clock*9+k*2.1;circle(19+Math.cos(a)*5,-29+Math.sin(a)*3.5,1,'#ff7a1a')}
  ctx.restore();
}
function drawMines(){
  if(western()){for(const m of mines)drawTNT(m);return}
  for(const m of mines){
    ctx.save();ctx.translate(m.x,m.y);ctx.scale(1,OVAL);
    circle(0,0,22,'#ff7e6444',10);circle(0,0,16,'#342436',8);
    ctx.strokeStyle='#ff9c5d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4;circle(Math.cos(a)*11,Math.sin(a)*11,1.5,'#ffca75',3)}
    circle(0,0,4,'#ff5e76',8);ctx.restore();
  }
}
// Desert drum: a barrel standing on end, its lid the launch face (planks, iron hoop, painted arrow).
function drawBarrelDrum(){
  circle(0,3,31,'#3a1a06');circle(0,0,28,'#5a5a66');circle(0,0,24,'#a8622a');
  ctx.save();ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.clip();ctx.strokeStyle='#7a4216';ctx.lineWidth=1.6;for(let x=-18;x<=18;x+=9){ctx.beginPath();ctx.moveTo(x,-26);ctx.lineTo(x,26);ctx.stroke()}ctx.restore();
  for(const [x,y] of [[-15,-12],[15,-12],[-15,12],[15,12]])circle(x,y,1.6,'#2a2a30');
  ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(-8,-5);ctx.lineTo(-3,-5);ctx.lineTo(-3,4);ctx.lineTo(3,4);ctx.lineTo(3,-5);ctx.lineTo(8,-5);ctx.closePath();
  ctx.fillStyle='#fff6dc';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='#3a1a06';ctx.stroke();
}
// Desert leaf launcher: a wooden springboard on a coil, pointing the way it throws.
function drawSpringboard(){
  const plank=()=>{ctx.beginPath();ctx.moveTo(-14,34);ctx.lineTo(-16,-28);ctx.lineTo(0,-46);ctx.lineTo(16,-28);ctx.lineTo(14,34);ctx.closePath()};
  ctx.save();ctx.translate(4,6);plank();ctx.fillStyle='rgba(60,30,6,.35)';ctx.fill();ctx.restore();
  ctx.strokeStyle='#8a8a96';ctx.lineWidth=2.4;for(let k=0;k<5;k++){ctx.beginPath();ctx.ellipse(0,10-k*5,9,3,0,0,Math.PI*2);ctx.stroke()}
  plank();ctx.fillStyle='#c07a34';ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle='#6a3a12';ctx.stroke();
  ctx.save();plank();ctx.clip();ctx.strokeStyle='rgba(106,58,18,.6)';ctx.lineWidth=1.3;for(const x of [-6,6]){ctx.beginPath();ctx.moveTo(x,36);ctx.lineTo(x,-40);ctx.stroke()}ctx.restore();
  for(const y of [-14,0,14]){ctx.beginPath();ctx.moveTo(-8,y+6);ctx.lineTo(0,y-2);ctx.lineTo(8,y+6);ctx.strokeStyle='#ff7a1a';ctx.lineWidth=3;ctx.lineCap='round';ctx.stroke()}
  circle(-10,28,1.6,'#2a2a30');circle(10,28,1.6,'#2a2a30');
}
function drawDrums(){
  for(const d of drums){groundPool(d.x,d.y,70,'rgba(255,190,110,.03)');
    ctx.save();ctx.translate(d.x,d.y);ctx.scale(1,OVAL);ctx.rotate(d.angle+Math.PI/2);
    const pulse=Math.max(0,1-(clock-(d.hitAt??-10))/.35);
    ctx.scale(1+pulse*.15,1-pulse*.12);
    if(western()){drawBarrelDrum();ctx.restore();continue}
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
  for(const lf of leaves){groundPool(lf.x,lf.y,70,'rgba(255,150,60,.03)');
    ctx.save();ctx.translate(lf.x,lf.y);ctx.rotate(lf.angle+Math.PI/2);
    const age=clock-(lf.hitAt??-10),bend=age>=0&&age<.52?Math.sin(Math.PI*age/.52)*.22:0;
    ctx.rotate(bend);
    if(western()){drawSpringboard();ctx.restore();continue}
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
  const NT=(theme()||{}).net;
  for(const n of nets){groundPool(n.x,n.y,n.r+42,NT?NT.pool:'rgba(54,230,255,.03)');
    ctx.save();ctx.translate(n.x,n.y);ctx.scale(1,OVAL);
    const age=clock-(n.hitAt??-10);
    let dip=0;
    if(age>=0&&age<.275)dip=Math.sin(age/.275*Math.PI/2);
    else if(age<.43&&age>=.275)dip=Math.cos((age-.275)/.155*Math.PI/2);
    else if(age>=.43&&age<.85){const t=age-.43;dip=-.16*Math.exp(-8*t)*Math.sin(t*28)}
    circle(3,5,n.r+7,'rgba(0,0,0,.35)');
    // Side of the hoop (3/4 view): a short band below the rim.
    const side=6/OVAL;for(let k=side;k>0;k-=1.5){ctx.beginPath();ctx.arc(0,k,n.r,0,Math.PI);ctx.strokeStyle=k>side-2?'#3d2812':'#5c3d1b';ctx.lineWidth=10;ctx.stroke()}
    const inner=n.r-4;
    ctx.save();ctx.beginPath();ctx.arc(0,0,inner,0,Math.PI*2);ctx.clip();
    ctx.fillStyle=NT?NT.bed:'#06161a';ctx.fillRect(-inner,-inner,inner*2,inner*2);
    const warp=(x,y)=>{const radius=Math.hypot(x,y),falloff=Math.max(0,1-(radius/inner)**2)**2;return{x:x*(1+.12*dip*falloff),y:y*(1+.12*dip*falloff)+7*dip*falloff}};
    ctx.strokeStyle=NT?NT.rope:PAL.cyan;ctx.globalAlpha=NT?.95:.75;ctx.lineWidth=NT?2.2:1.8;
    for(let o=-inner;o<=inner;o+=9){for(const vert of [0,1]){ctx.beginPath();for(let t=-inner;t<=inner;t+=3){const p=warp(vert?o:t,vert?t:o);t===-inner?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y)}ctx.stroke()}}
    ctx.globalAlpha=1;
    // The inside of the far rim shades the top of the net, so it reads as set down into the hoop.
    ctx.beginPath();ctx.arc(0,5/OVAL,inner+2,Math.PI*1.08,Math.PI*1.92);ctx.strokeStyle='rgba(0,0,0,.42)';ctx.lineWidth=9;ctx.stroke();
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
function drawSnakes(){}
function drawSnakeBody(patch){
  const retreat=snakeRetreat?.patch===patch?snakeRetreat:null;
  const h0=retreat?retreatHead(retreat):snakeHead(snakeAttack),head={x:h0.x,y:h0.y-26};
  ctx.save();
  if(retreat){const u=retreat.time/.48;ctx.globalAlpha=Math.min(1,(1-u)/.3)}
  ctx.beginPath();ctx.moveTo(patch.x,patch.y+12);
  ctx.bezierCurveTo(patch.x-26,patch.y-30,head.x+(patch.x-head.x)*.2+20,head.y+40,head.x,head.y+6);
  ctx.lineCap='round';ctx.strokeStyle=PAL.pink;ctx.lineWidth=16;ctx.stroke();
  ctx.setLineDash([6,10]);ctx.strokeStyle=PAL.yellow;ctx.lineWidth=16;ctx.lineCap='butt';ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.ellipse(head.x,head.y,19,14,-.2,0,Math.PI*2);ctx.fillStyle='#ff6fb8';ctx.fill();
  ctx.beginPath();ctx.moveTo(head.x+4,head.y+8);ctx.lineTo(head.x+8,head.y+18);ctx.lineTo(head.x+11,head.y+14);ctx.moveTo(head.x+8,head.y+18);ctx.lineTo(head.x+4,head.y+20);ctx.strokeStyle=PAL.pink;ctx.lineWidth=2;ctx.stroke();
  circle(head.x-7,head.y-5,3.2,PAL.yellow);circle(head.x+7,head.y-5,3.2,PAL.yellow);
  circle(head.x-7,head.y-5,1.4,'#1c1036');circle(head.x+7,head.y-5,1.4,'#1c1036');
  ctx.restore();
}
function drawPointTags(){for(const tag of pointTags){ctx.save();ctx.globalAlpha=Math.min(1,tag.life*2);ctx.font='700 18px Fredoka, system-ui';ctx.textAlign='center';const penalty=tag.label.startsWith('−');ctx.lineWidth=4;ctx.strokeStyle=PAL.void;ctx.strokeText(tag.label,tag.x,tag.y);ctx.fillStyle=penalty?PAL.pink:PAL.yellow;ctx.fillText(tag.label,tag.x,tag.y);ctx.restore()}}
function drawHole(){
  if(levels[levelIndex].map&&!mapCupDraw)return;
  ctx.save();ctx.translate(hole.x,hole.y-liftAt(hole.x,hole.y));ctx.scale(settings.cupSize,settings.cupSize);ctx.save();ctx.scale(1,OVAL);
  circle(0,0,46,'rgba(255,79,168,.12)');circle(0,0,34,'rgba(255,79,168,.2)');circle(0,0,26,'rgba(255,79,168,.32)');
  circle(0,0,23,PAL.cream);circle(0,0,19.5,PAL.pink);circle(0,0,17,'#050310');
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+clock*.35;circle(30*Math.cos(a),30*Math.sin(a),2.2,PAL.pink,6)}
  ctx.restore();
  // A Rai stone, Yap's carved stone money, floats upright over the cup, bobbing gently.
  const bob=Math.sin(clock*2)*5,py=-70+bob,R=26,T=9,hole2=8;
  ctx.beginPath();ctx.ellipse(0,0,16,16*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(4,2,12,.35)';ctx.fill();
  ctx.save();ctx.translate(0,py);
  // the stone's thickness: a side band seen slightly from the right and above
  ctx.beginPath();ctx.ellipse(T*.6,-T*.35,R,R,0,0,Math.PI*2);ctx.fillStyle='#8a8070';ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-R);ctx.lineTo(T*.6,-R-T*.35);ctx.ellipse(T*.6,-T*.35,R,R,0,-Math.PI/2,Math.PI/2);ctx.lineTo(0,R);ctx.ellipse(0,0,R,R,0,Math.PI/2,-Math.PI/2,true);ctx.fillStyle='#9d9380';ctx.fill();
  ctx.save();ctx.shadowColor='#ffe3a0';ctx.shadowBlur=16;circle(0,0,R,'#d9cfb8');ctx.restore();
  ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#b5a98f';ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,R-6,0,Math.PI*2);ctx.strokeStyle='rgba(143,134,118,.55)';ctx.lineWidth=1.5;ctx.stroke();
  for(const [x,y] of [[-12,-10],[10,-14],[14,8],[-9,14],[2,-20]])circle(x,y,1.3,'rgba(120,110,95,.7)');
  // the hole goes right through, showing the inner wall
  circle(0,0,hole2,'#120a22');ctx.beginPath();ctx.arc(0,0,hole2,-Math.PI*.6,Math.PI*.4);ctx.strokeStyle='#8a8070';ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.ellipse(-R*.35,-R*.4,R*.22,R*.12,-.5,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill();
  ctx.restore();
  for(let i=0;i<4;i++){const a=clock*1.3+i*1.57,r=34+4*Math.sin(clock*3+i),x=Math.cos(a)*r,y=py+Math.sin(a)*r*.5,tw=.5+.5*Math.sin(clock*6+i*2);
    ctx.save();ctx.translate(x,y);ctx.scale(tw,tw);ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(1.2,-1.2);ctx.lineTo(5,0);ctx.lineTo(1.2,1.2);ctx.lineTo(0,5);ctx.lineTo(-1.2,1.2);ctx.lineTo(-5,0);ctx.lineTo(-1.2,-1.2);ctx.closePath();ctx.fillStyle='#fff1d6';ctx.fill();ctx.restore()}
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
  if(whirlTrip&&whirlTrip.phase!=='in')return;
  const L=frogIsActive()?liftShown:liftAt(frog.x,frog.y),e=Math.round(L/LIFT);
  behindPlateaus(frog.x,frog.y,e,()=>{ctx.save();ctx.translate(0,-L);drawFrogBody();ctx.restore()});
}
let drawingOther=false;const frogIsActive=()=>!drawingOther;
function drawFrogBody(){
  const h=eventFlight?.height||shot?.height||0;ctx.save();ctx.translate(frog.x,frog.y);const dip=won?Math.max(0,Math.min(1,(winTime-.2)/.55)):0;const wm=whirlTrip?.phase==='in'?1-.85*Math.min(1,whirlTrip.t/1.6):1;ctx.scale(settings.frogSize*(1-dip)*wm,settings.frogSize*(1-dip)*wm);ctx.translate(-frog.x,-frog.y);
  const sh=Math.max(.35,1-h/260);ctx.beginPath();ctx.ellipse(frog.x+2,frog.y+4,11*sh,11*sh*OVAL,0,0,Math.PI*2);ctx.fillStyle=`rgba(4,2,12,${.6*sh+.15})`;ctx.fill();
  ctx.save();ctx.translate(frog.x+devilFrogOffset()/settings.frogSize,frog.y-h+dip*12);
  if(h>0){const g=eventFlight?.kind==='devil'?1+Math.min(h,90)/240:1+h/240;ctx.scale(g,g)}
  if(pendingLaunch){const u=1-pendingLaunch.t/LAUNCH_BEAT;let sx=1,sy=1;
    if(u<.25){}else if(u<.85){const a=(u-.25)/.6,e=1-(1-a)**3;sx=1+.22*e;sy=1-.32*e;ctx.translate(Math.sin(clock*40)*.6*e,0)}else{const a=(u-.85)/.15;sx=1.22-.36*a;sy=.68+.5*a}
    ctx.translate(0,8);ctx.scale(sx,sy);ctx.translate(0,-8)}
  const angle=frogIsActive()&&!moving?faceAngle:heading;
  const dz=dizzyNow()&&!moving&&frogIsActive()?Math.sin(clock*3)*.14:0;ctx.rotate(angle+dz+(eventFlight?eventFlight.spin*(eventFlight.time-(eventFlight.tossT||0)):0)+(snakeAttack?snakeShake(snakeAttack.time)*.55:0)+(eventFlight&&eventFlight.kind==='scorp'&&eventFlight.wait>0?Math.sin(clock*55)*.3:0));if(snakeAttack)drawLeapingFrog(.6);else if(eventFlight)eventFlight.wait>0||(eventFlight.kind==='gila'&&!eventFlight.popped)||(eventFlight.kind==='geyser'&&eventFlight.time>.3&&eventFlight.time<eventFlight.duration-.4)?drawSittingFrog():drawLeapingFrog(.55+.45*Math.sin(eventFlight.time*25));else if(swim)drawLeapingFrog(swim.phase==='swim'?swimExtension(swim.time):0);else if(shot&&!shot.landed)drawLeapingFrog();else drawSittingFrog();
  ctx.restore();drawBackItem(angle,h);ctx.restore();
}
function drawAim(){
  const v=power();if(!v)return;
  const k=uiK(),length=105*k,near=12*k,width=9*k*settings.indicatorWidth,tail=5*k*settings.indicatorWidth;
  ctx.save();ctx.translate(frog.x,frog.y-liftShown);
  ctx.rotate(Math.atan2(v.uy,v.ux));ctx.scale(settings.indicatorSize,settings.indicatorSize);
  // The tongue points toward the shot, opposite the drag; fill shows power.
  ctx.beginPath();ctx.moveTo(near,-width);ctx.lineTo(near+length,-tail);
  ctx.quadraticCurveTo(near+length+tail,0,near+length,tail);ctx.lineTo(near,width);ctx.closePath();
  ctx.fillStyle='rgba(10,6,22,.55)';ctx.fill();ctx.strokeStyle=PAL.cream;ctx.lineWidth=2*k;ctx.lineJoin='round';ctx.stroke();
  const fill=Math.max(0,Math.min(1,v.pull)),end=near+length*fill,endWidth=width+(tail-width)*fill;
  if(fill>0){ctx.beginPath();ctx.moveTo(near,-width+1*k);ctx.lineTo(end,-endWidth+1*k);ctx.quadraticCurveTo(end+endWidth,0,end,endWidth-1*k);ctx.lineTo(near,width-1*k);ctx.closePath();ctx.fillStyle=PAL.pink;ctx.fill()}
  ctx.restore();
}
function drawSplash(){
  if(!won||winTime<.25||winTime>1.2)return;
  const t=(winTime-.25)/.95,cs=settings.cupSize*cupScale(),spread=10+t*40,alpha=1-t;
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(0,-liftAt(hole.x,hole.y));
  ctx.beginPath();ctx.ellipse(hole.x,hole.y,spread*cs,spread*cs*OVAL,0,0,Math.PI*2);
  ctx.strokeStyle=PAL.pink;ctx.lineWidth=2.5;ctx.shadowColor=PAL.pink;ctx.shadowBlur=12;ctx.stroke();
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9-.3,d=(12+38*t)*settings.cupSize;
    circle(hole.x+Math.cos(a)*d,hole.y+Math.sin(a)*d-12*Math.sin(Math.PI*t),Math.max(.3,2.8*(1-t))*settings.cupSize,i%2?PAL.lime:PAL.yellow,7);
  }
  ctx.restore();
}
// Zoomed far out (map view), the hole is drawn once into a picture and panned around,
// with only the frog and live effects drawn on top.
function mapSnapshot(){
  if(course._snap!==undefined)return course._snap;
  try{
    const b=bounds(),M=700,k=.5,w=Math.ceil((b.maxX-b.minX+2*M)*k),h=Math.ceil((b.maxY-b.minY+2*M)*k);
    if(w*h>9e6)return course._snap=null;
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    const saveCtx=ctx,saveView={...view};
    ctx=g;Object.assign(view,{s:k,x:-(b.minX-M)*k,y:-(b.minY-M)*k,w,h});
    g.fillStyle=PAL.void;g.fillRect(0,0,w,h);g.save();g.translate(view.x,view.y);g.scale(k,k);
    drawBackground();drawBorder();drawCourse();drawWater();drawWhirls();drawCrocs();drawSand();drawPlateaus();drawSnakes();drawTargets();drawHawkMarks();drawLeaves();drawDrums();drawMines();drawNets();drawGilas();drawScorpions();drawHole();
    const fy=frog.y;frog.y=-1e9;drawPalms(true);frog.y=fy;
    g.restore();ctx=saveCtx;Object.assign(view,saveView);
    return course._snap={c,x:b.minX-M,y:b.minY-M,w:w/k,h:h/k};
  }catch(e){return course._snap=null}
}
// --- Finding things: a light beam over the cup, a ring under your frog when zoomed out, and edge pointers ---
function drawBeacons(){
  if(mode==='title'&&!exploring)return;
  const k=Math.max(1,.55/view.s),t=clock;
  // Cup: a tall soft beam and a pulsing ground ring that stay readable at any zoom.
  ctx.save();ctx.translate(0,-liftAt(hole.x,hole.y));const H=260*k,W=26*k*cupScale(),g=ctx.createLinearGradient(0,hole.y-H,0,hole.y);g.addColorStop(0,'rgba(255,79,168,0)');g.addColorStop(1,'rgba(255,79,168,.32)');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(hole.x-W*.35,hole.y-H);ctx.lineTo(hole.x+W*.35,hole.y-H);ctx.lineTo(hole.x+W,hole.y);ctx.ellipse(hole.x,hole.y,W,W*OVAL,0,0,Math.PI);ctx.closePath();ctx.fill();
  for(let r=0;r<2;r++){const u=((t*.6+r*.5)%1),R=(30+70*u)*k;ctx.beginPath();ctx.ellipse(hole.x,hole.y,R,R*OVAL,0,0,Math.PI*2);ctx.strokeStyle=`rgba(255,79,168,${.7*(1-u)})`;ctx.lineWidth=3*k;ctx.stroke()}
  ctx.restore();
  // Frogs: a ring under each one when zoomed out or exploring, in its own colour.
  if(view.s<.5||exploring){const fr=players.length?players.map((p,i)=>({f:i===turnIdx?frog:p.frog,c:SKINS[p.skin].dot,me:i===turnIdx,done:p.done})):[{f:frog,c:PAL.lime,me:true}];
    for(const q of fr){if(!q.f||q.done)continue;const ql=q.me?liftShown:liftAt(q.f.x,q.f.y);ctx.save();ctx.translate(0,-ql);const R=(q.me?26+6*Math.sin(t*5):18)*k;ctx.beginPath();ctx.ellipse(q.f.x,q.f.y,R,R*OVAL,0,0,Math.PI*2);ctx.strokeStyle=q.c;ctx.lineWidth=(q.me?4:2.5)*k;ctx.stroke();
      if(q.me){ctx.beginPath();ctx.moveTo(q.f.x,q.f.y-(R*OVAL+46*k));ctx.lineTo(q.f.x-9*k,q.f.y-(R*OVAL+62*k));ctx.lineTo(q.f.x+9*k,q.f.y-(R*OVAL+62*k));ctx.closePath();ctx.fillStyle=q.c;ctx.fill()}ctx.restore()}}
}
let vignette=null;
// A little Rai stone (the cup's marker) for the edge pointer: carved disc with its thickness and the hole through it.
function drawRaiIcon(x,y,R){
  const T=R*.32,h=R*.32;ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.ellipse(T*.6,-T*.35,R,R,0,0,Math.PI*2);ctx.fillStyle='#8a8070';ctx.fill();
  ctx.save();ctx.shadowColor='#ffe3a0';ctx.shadowBlur=8;circle(0,0,R,'#d9cfb8');ctx.restore();
  ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.lineWidth=1.2;ctx.strokeStyle='#b5a98f';ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,R-3,0,Math.PI*2);ctx.strokeStyle='rgba(143,134,118,.6)';ctx.lineWidth=1;ctx.stroke();
  circle(0,0,h,'#120a22');ctx.beginPath();ctx.arc(0,0,h,-Math.PI*.6,Math.PI*.4);ctx.strokeStyle='#8a8070';ctx.lineWidth=1.6;ctx.stroke();
  ctx.beginPath();ctx.ellipse(-R*.35,-R*.4,R*.24,R*.13,-.5,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fill();
  ctx.restore();
}
function drawPointers(){
  if(mode==='title')return;
  if(camBoost>1.02&&!exploring){const k=Math.min(1,(camBoost-1)/.8);if(!vignette||vignette.w!==view.w||vignette.h!==view.h){const c=document.createElement('canvas');c.width=Math.ceil(view.w/2);c.height=Math.ceil(view.h/2);const g=c.getContext('2d'),gr=g.createRadialGradient(c.width/2,c.height/2,Math.min(c.width,c.height)*.28,c.width/2,c.height/2,Math.max(c.width,c.height)*.62);gr.addColorStop(0,'rgba(4,2,12,0)');gr.addColorStop(1,'rgba(4,2,12,.55)');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);vignette={c,w:view.w,h:view.h}}ctx.globalAlpha=k;ctx.drawImage(vignette.c,0,0,view.w,view.h);ctx.globalAlpha=1}
  const items=mode==='map'?[]:[{x:hole.x,y:hole.y,kind:'cup'}];if(exploring)items.push({x:frog.x,y:frog.y,kind:'frog'});
  const m=34,top=view.h>600?118:96;
  for(const it of items){
    const sx=view.x+it.x*view.s,sy=view.y+it.y*view.s;
    if(sx>m&&sx<view.w-m&&sy>top&&sy<view.h-m-60)continue;
    const cx=view.w/2,cy=view.h/2,dx=sx-cx,dy=sy-cy,ang=Math.atan2(dy,dx);
    const tx=dx===0?1e9:((dx>0?view.w-m:m)-cx)/dx,ty=dy===0?1e9:((dy>0?view.h-m-60:top)-cy)/dy,u=Math.min(tx,ty),px=cx+dx*u,py=cy+dy*u;
    const col=it.kind==='cup'?PAL.pink:(SKINS[active()?.skin||0]||SKINS[0]).dot;
    ctx.save();ctx.translate(px,py);
    ctx.save();ctx.rotate(ang);ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(18,-9);ctx.lineTo(18,9);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.restore();
    ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2);ctx.fillStyle='rgba(8,5,20,.88)';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=col;ctx.stroke();
    if(it.kind==='cup')drawRaiIcon(0,0,11);
    else{circle(0,1,8,col);circle(-4,-5,3,'#e2ff9a');circle(4,-5,3,'#e2ff9a');circle(-4,-5,1.3,'#120a22');circle(4,-5,1.3,'#120a22')}
    const d=Math.round(Math.hypot(it.x-frog.x,it.y-frog.y)/10);
    if(it.kind==='cup'){ctx.font='600 12px Fredoka, system-ui';ctx.textAlign='center';ctx.fillStyle=PAL.cream;ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillText(d+'m',0,py>view.h/2?-26:34);ctx.shadowBlur=0}
    ctx.restore();
  }
}
function liftFx(){for(const a of [particles,pointTags])for(const p of a){if(p._l)continue;p._l=1;const atFrog=Math.abs(p.x-frog.x)<2&&p.y-frog.y<10&&frog.y-p.y<120;p.y-=atFrog?liftShown:liftAt(p.x,p.y)}}
function render(t){let dt=Math.min(.035,(t-last)/1000||.016);last=t;updateAim(dt);update(dt);attractStep(dt);turnStep(dt);targetStep(dt);liftFx();ctx.clearRect(0,0,view.w,view.h);ctx.fillStyle=PAL.void;ctx.fillRect(0,0,view.w,view.h);ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.s,view.s);const snap=exploring&&farView()?mapSnapshot():null;if(snap){ctx.drawImage(snap.c,snap.x,snap.y,snap.w,snap.h);drawExtrasGround();drawCoconuts();drawCupLid();drawBugs();for(const p of particles)circle(p.x,p.y,p.life*4,p.color,p.life*20);drawAim();drawOtherFrogs(false);drawDevils();drawExplosions();drawGeyserColumn();drawFrog();drawDevilFront();drawGeyserFront();drawCoconutTops();drawOtherFrogs(true);drawOrbs();drawFireflies();drawHawk();drawPointTags();drawBeacons();ctx.restore();drawPointers();requestAnimationFrame(render);return}drawBackground();drawBorder();drawCourse();drawWater();drawWhirls();drawCrocs();drawSand();drawPlateaus();drawSnakes();drawTargets();drawHawkMarks();drawLeaves();drawDrums();drawMines();drawNets();drawGilas();drawScorpions();drawExtrasGround();drawCoconuts();drawHole();drawCupLid();drawBugs();for(const p of particles)circle(p.x,p.y,p.life*4,p.color,p.life*20);drawPalms(false);drawCpuAim();drawTarget();drawAim();drawOtherFrogs(false);drawDevils();drawExplosions();drawGeyserColumn();drawFrog();drawDevilFront();drawGeyserFront();drawNotice();drawCoconutTops();drawOtherFrogs(true);drawPalms(true);drawOrbs();drawHawk();drawFireflies();drawSwimOverlay();drawSplash();drawPointTags();drawBeacons();ctx.restore();drawPointers();requestAnimationFrame(render)}requestAnimationFrame(render);
// Testing: wipe progress (frogs, unlocks, saved round, best scores, map spot) but keep settings. Tap twice to confirm.
{const b=document.getElementById('reset-progress');let armed=0;if(b)b.addEventListener('click',()=>{
  if(Date.now()-armed>3000){armed=Date.now();b.textContent='Tap again to reset everything';return}
  for(const k of ['glow-frog-round2','glow-frog-best-score','glow-frog-hole-best2','glow-frog-frogs','glow-frog-me','glow-frog-map-at','glow-frog-unlock-all','glow-frog-items','glow-frog-coins'])try{localStorage.removeItem(k)}catch(e){}
  location.reload()})}
{const b=document.getElementById('final-boss');if(b)b.onclick=playFinalBoss}
{const t=document.getElementById('unlock-all');if(t){t.checked=!!load('glow-frog-unlock-all',false);t.addEventListener('change',()=>save('glow-frog-unlock-all',t.checked))}}
{const t=document.getElementById('haptics');if(t){t.checked=hapticsOn;t.addEventListener('change',()=>{hapticsOn=t.checked;try{localStorage.setItem('glow-frog-haptics',hapticsOn?'on':'off')}catch(e){}})}}

{const z=document.getElementById('play-zoom'),out=document.getElementById('play-zoom-value');
if(z){const show=()=>out.textContent=PLAY_ZOOM.toFixed(2)+'×';z.value=PLAY_ZOOM;show();
const m=document.getElementById('menu'),peek=on=>m.classList.toggle('peek',on);for(const ev of ['pointerdown','touchstart'])z.addEventListener(ev,()=>peek(true),{passive:true});for(const ev of ['pointerup','pointercancel','touchend','change'])z.addEventListener(ev,()=>peek(false));z.addEventListener('input',()=>{PLAY_ZOOM=Number(z.value);show();try{localStorage.setItem('glow-frog-zoom',String(PLAY_ZOOM))}catch(e){}updateSettingsCode();if(!exploring){setZoom(PLAY_ZOOM);Object.assign(view,cameraTarget())}})}}
// ===== World map: play, gates and drawing =====
const MAP_AT_KEY='glow-frog-map-at';
let mapIsland=-1,gateOpenAt=0,gatePending=false;
// Which world's zone a point is in.
function islandAt(p){const z=mapZones();for(let i=0;i<z.length;i++)if(inPolygon(p.x,p.y,z[i]))return i;let bi=0,bd=1e9;WORLDS.forEach((w,i)=>{const d=Math.hypot(p.x-w.c[0],p.y-w.c[1]);if(d<bd){bd=d;bi=i}});return bi}
function inGate(w,p){return Math.hypot(p.x-w.gate.x,p.y-w.gate.y)<58}
// The start screen: drop the frog in the region last visited, just below its ring.
function showTitle(){
  mode='map';mapCupWorld=null;gatePending=false;won=false;winFrom=null;round=load(ROUND_KEY,null);closeScreens();menuPanel.classList.add('hidden');
  attract=null;exploring=false;body.classList.remove('on-title','map-played');body.classList.add('on-map');$('title-screen').classList.remove('hidden');
  if(round)setRoundWorld(round.world);const live=round&&round.hole<roundHoles.length;$('continue-round').classList.toggle('hidden',!live);
  if(live){const me=round.players[0],opp=round.players.length-1;$('continue-sub').textContent=`${(WORLDS.find(w=>w.id===(round.world||'tiki'))||WORLDS[0]).name} · hole ${round.hole+1} of ${roundHoles.length} · ${roundTotal(me)} pts`+(opp?` · vs ${opp} CPU`:'')}
  const best=load(BEST_KEY,null);$('best-round').innerHTML=best?`Best round <b>${best} points</b>`:'';
  mapZones();if(!MAP_LEVEL.fair){const gs=WORLDS.map(w=>w.gate);MAP_LEVEL.fair={pools:gs.map((g,i)=>[g.x,g.y+30,190+(i*53%70),150+(i*37%50),(i%3-1)*.25]),paths:gs.slice(1).map((g,i)=>{const p=gs[i],mx=(p.x+g.x)/2+(i%2?120:-120),my=(p.y+g.y)/2;return[[p.x,p.y+40,120],[mx,my,90+(i*29%50)],[g.x,g.y+40,120]]})}}
  const at=Math.max(0,Math.min(WORLDS.length-1,load(MAP_AT_KEY,0)|0));mapIsland=at;MAP_LEVEL.start={...WORLDS[at].spawn};
  players=[{name:'You',cpu:false,skin:mySkin(),card:[]}];loadHole(MAP_INDEX);MAP_LEVEL.puddles[0]._isles=[mapFoot()];liftShown=LIFT;
  $('hole-name').textContent='World map';hint.textContent='Hop into a world’s cup to play it.';
  setZoom(Math.min(PLAY_ZOOM,.38));Object.assign(view,cameraTarget());
}
function mapShotEnded(){
  strokes=0;if(won)return;
  {const k=WORLDS.findIndex((w,i)=>!worldOpen(i)&&Math.hypot(frog.x-w.gate.x,frog.y-w.gate.y)<70);if(k>0)toast(`Locked · beat ${bossOf(WORLDS[k-1].id).name} to open ${WORLDS[k].name}`)}
  const i=islandAt(frog);if(i!==mapIsland){mapIsland=i;save(MAP_AT_KEY,i)}
  const w=WORLDS.find(w=>inGate(w,frog));
}
function mapCupNear(r){return WORLDS.find((w,i)=>worldOpen(i)&&Math.hypot(frog.x-w.gate.x,frog.y-w.gate.y)<r)}
// Each world's cup works like a hole's: the frog drops in (no bounce), then the world card opens.
let mapCupWorld=null;
function mapCupIn(w){
  hole={...w.gate};mapCupWorld=w;moving=false;SFX.cup();haptic(true);won=true;winTime=0;winFrom={...frog};gatePending=true;tgt=null;
  const i=islandAt(w.gate);if(i!==mapIsland){mapIsland=i;save(MAP_AT_KEY,i)}
  setTimeout(()=>{gatePending=false;if(mode==='map')openWorld(w)},900);
}
function mapCupOut(){const w=mapCupWorld;won=false;winTime=0;winFrom=null;mapCupWorld=null;hole={x:-99999,y:-99999};
  frog={x:w.gate.x,y:w.gate.y+75};heading=Math.PI;SFX.launch();for(let i=0;i<8;i++)particles.push({x:frog.x,y:frog.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,life:.5,color:'#b6ff3b'})}
function openWorld(w){
  const n=WORLDS.indexOf(w),live=round&&round.hole<roundHoles.length;
  $('world-eyebrow').textContent=`WORLD ${n+1}`;$('world-name').textContent=w.name;$('world-name').style.color=w.accent;$('world-blurb').textContent=w.blurb;
  const own=levels.map((L,i)=>L.world===w.id?i:-1).filter(i=>i>=0);
  $('world-note').textContent=w.id==='tiki'?'':own.length?`Early build: ${own.length} hole so far. Boss power: ${bossPower(w.id)||'none'}.`:'Placeholder world: for now it plays the Tiki Island holes.';
  $('world-continue').classList.toggle('hidden',!live||(round.world||'tiki')!==w.id);if(live)$('world-continue-sub').textContent=$('continue-sub').textContent;
  selectedWorld=w.id;$('world-boss').innerHTML=(()=>{const b=bossOf(w.id),got=ownedFrogs().includes(b.id);return `${frogFace(b.skin)}<div><b>Boss: ${b.name}</b><span>${got?'In your collection':'Beat them to win their frog'}</span></div>`})();
  {const n=worldHoles(w.id).length||4;$('world-play').innerHTML=`Play ${n} hole${n>1?'s':''}<span class="sub-label">Solo or vs ${bossOf(w.id).name}</span>`}
  $('world-play').onclick=showSetup;$('world-continue').onclick=continueRound;$('world-practice').onclick=showPractice;
  openScreen('world-screen');
}

// --- Drawing ---
const hash2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
// Zones: a weighted Voronoi split of the island (uneven sizes), with every vertex pushed through the same smooth
// warp so the shared borders become flowing curves with no gaps. Hard edges; clipped to the shore when drawn,
// so each zone runs right out to the coast.
function mapWarp(p){const A=110;return{x:p.x+A*(Math.sin(p.y*.0042+1.3)+.55*Math.sin(p.y*.011+p.x*.003+4.1)+.3*Math.sin(p.y*.021+2.6)),y:p.y+A*(Math.sin(p.x*.0047+.7)+.5*Math.sin(p.x*.012-p.y*.004+2.2))}}
function mapZones(){
  if(MAP_LEVEL._zones)return MAP_LEVEL._zones;
  const b=polyBox(MAP_ISLAND.map(([x,y])=>({x,y}))),M=400,box=[{x:b.minX-M,y:b.minY-M},{x:b.maxX+M,y:b.minY-M},{x:b.maxX+M,y:b.maxY+M},{x:b.minX-M,y:b.maxY+M}];
  const clip=(poly,nx,ny,c)=>{const out=[];for(let k=0;k<poly.length;k++){const p=poly[k],q=poly[(k+1)%poly.length],fp=p.x*nx+p.y*ny-c,fq=q.x*nx+q.y*ny-c;if(fp<=0)out.push(p);if((fp<0)!==(fq<0)){const t=fp/(fp-fq);out.push({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t})}}return out};
  const zones=WORLDS.map((w,i)=>{let poly=box;const [xi,yi]=w.c,wi=w.wt||0;
    WORLDS.forEach((o,j)=>{if(j===i)return;const [xj,yj]=o.c,wj=o.wt||0;poly=clip(poly,2*(xj-xi),2*(yj-yi),xj*xj+yj*yj-xi*xi-yi*yi-wj+wi)});
    const fine=[];for(let k=0;k<poly.length;k++){const p=poly[k],q=poly[(k+1)%poly.length],n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/28));for(let t=0;t<n;t++)fine.push({x:p.x+(q.x-p.x)*t/n,y:p.y+(q.y-p.y)*t/n})}
    return fine.map(mapWarp)});
  // Rings sit at each warped seed; props that strayed into a neighbour's zone are dropped.
  WORLDS.forEach(w=>{const g=mapWarp({x:w.c[0],y:w.c[1]-60});w.gate=g;w.spawn={x:g.x+(g.x<1250?140:-140),y:g.y+190}});
  return MAP_LEVEL._zones=zones;
}
// Each world's ground is a flat zone colour standing in for the rough; the usual fairway tint, grass marks,
// edge shade, rail and border plants then go on top exactly as on a hole. No lines between zones.
function mapFoot(){return MAP_LEVEL._plats?MAP_LEVEL._plats[0].foot:(levelIndex===MAP_INDEX?plats()[0].foot:shapePoints({points:MAP_ISLAND}))}
function drawOcean(){
  const r=viewRect(60);
  const gr=ctx.createLinearGradient(0,r.t,0,r.b);gr.addColorStop(0,'#041722');gr.addColorStop(1,'#03101a');ctx.fillStyle=gr;ctx.fillRect(r.l,r.t,r.r-r.l,r.b-r.t);
  ctx.strokeStyle='rgba(120,220,255,.09)';ctx.lineWidth=3;ctx.lineCap='round';const S=170;
  for(let gx=Math.floor(r.l/S)*S;gx<r.r;gx+=S)for(let gy=Math.floor(r.t/S)*S;gy<r.b;gy+=S){const h=hash2(gx,gy);if(h<.35)continue;
    const x=gx+h*120+Math.sin(clock*.6+h*9)*10,y=gy+hash2(gy,gx)*120;ctx.beginPath();ctx.arc(x,y,12,Math.PI*1.1,Math.PI*1.9);ctx.arc(x+22,y,12,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
}
// The island: cliff walls standing out of the sea, then the top (zones, fairway tint, grass marks) raised by LIFT,
// with the soft lighter rim inside its edge like the plateaus. No rail, no border plants.
function drawMapIsland(){
  const pl=plats()[0],foot=pl.foot,r=viewRect(80),md=meadow();
  ctx.save();ctx.lineJoin='round';
  // surf: glowing shallows hugging the base of the cliffs
  tracePolygon(foot);ctx.strokeStyle='rgba(110,225,255,.07)';ctx.lineWidth=120;ctx.stroke();
  tracePolygon(foot);ctx.strokeStyle='rgba(110,225,255,.12)';ctx.lineWidth=44;ctx.stroke();
  tracePolygon(foot);ctx.strokeStyle='rgba(220,250,255,'+(.35+.15*Math.sin(clock*1.6))+')';ctx.lineWidth=4;ctx.stroke();
  // cliff wall
  ctx.beginPath();plateauSilhouette(pl);ctx.fillStyle='#211a3c';ctx.fill();
  ctx.save();ctx.beginPath();plateauSilhouette(pl);ctx.clip();ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=3;
  for(let k=0;k<foot.length;k+=3){const q=foot[k];if(q.x<r.l||q.x>r.r||q.y<r.t||q.y>r.b+LIFT)continue;ctx.beginPath();ctx.moveTo(q.x+3,q.y-LIFT+4);ctx.lineTo(q.x-2,q.y-6);ctx.stroke()}
  ctx.restore();
  // top
  ctx.save();ctx.translate(0,-LIFT);tracePolygon(foot);ctx.clip();
  tracePolygon(foot);ctx.fillStyle=PAL.rough;ctx.fill();
  drawMapZones();
  if(md){ctx.fillStyle='rgba(120,255,190,.06)';ctx.beginPath();for(const l of md.loops){l.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}ctx.fill('evenodd')}
  if(!farView())for(const m of grassMarks()){if(!onScreen(r,m.x,m.y)||!inPolygon(m.x,m.y,foot))continue;
    ctx.fillStyle=m.onFair?'rgba(0,0,0,.4)':'rgba(255,255,255,.035)';const s=m.s*1.15,x=m.x,y=m.y;
    if(m.k===0){ctx.beginPath();ctx.moveTo(x-5*s,y);ctx.lineTo(x-3.6*s,y-3*s);ctx.lineTo(x-1.6*s,y-1.3*s);ctx.lineTo(x,y-4.6*s);ctx.lineTo(x+1.6*s,y-1.3*s);ctx.lineTo(x+3.6*s,y-3*s);ctx.lineTo(x+5*s,y);ctx.closePath();ctx.fill()}
    else ctx.fillRect(x-8*s,y-.8,16*s,1.8)}
  {const z=mapZones();ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';WORLDS.forEach((w,i)=>{if(!worldOpen(i)){tracePolygon(z[i]);ctx.fill()}});ctx.restore()}
  tracePolygon(foot);ctx.strokeStyle='rgba(0,0,0,.16)';ctx.lineWidth=50;ctx.stroke();
  tracePolygon(foot);ctx.strokeStyle='#35544B';ctx.globalAlpha=.7;ctx.lineWidth=5;ctx.stroke();ctx.globalAlpha=1;
  ctx.restore();
  // boulders on top
  ctx.save();ctx.translate(0,-LIFT);for(const q of barriers){const n=Math.max(2,Math.round(Math.hypot(q.b.x-q.a.x,q.b.y-q.a.y)/30)+1);for(let k=0;k<n;k++){const t=k/(n-1),x=q.a.x+(q.b.x-q.a.x)*t,y=q.a.y+(q.b.y-q.a.y)*t;if(x<r.l||x>r.r||y<r.t||y>r.b+60)continue;PROPS.rock(x,y+q.r*.5,q.r/24*(k%2?.85:1.05))}}ctx.restore();
  ctx.restore();
}
function drawMapZones(){
  const zones=mapZones(),r=viewRect(80);ctx.save();
  zones.forEach((z,i)=>{const bx=z._box||(z._box=polyBox(z));if(bx.maxX<r.l||bx.minX>r.r||bx.maxY<r.t||bx.minY>r.b)return;tracePolygon(z);ctx.fillStyle=worldOpen(i)?WORLDS[i].top:LOCK_GROUND;ctx.fill();
    if(WORLDS[i].ground==='desert'){ctx.save();tracePolygon(z);ctx.clip();drawDesertGround(WORLDS[i],worldOpen(i));ctx.restore()}});
  ctx.restore();
}
// The desert zone uses Dusty Gulch's ground: golden sand, a paler fairway wash and tufts of shade (desert theme colours).
function drawDesertGround(w,open){
  const T=THEMES.desert,g=w.gate,O=(dx,dy)=>({x:g.x+dx,y:g.y+60+dy}),G=c=>open?c:'#5a5a60';
  // fairway: a translucent lighter wash, the way the course paints it
  ctx.fillStyle=T.tint;for(const [dx,dy,rx,ry,a] of [[-20,10,300,150,-.15],[150,-90,170,90,.3],[-170,70,150,80,.2]]){const q=O(dx,dy);ctx.beginPath();ctx.ellipse(q.x,q.y,rx,ry,a,0,Math.PI*2);ctx.fill()}
  // the course's tufts of shade on the sand
  const r=rng(77);ctx.fillStyle='rgba(90,50,10,.22)';for(let k=0;k<90;k++){const q=O((r()-.5)*900,(r()-.5)*640);ctx.fillRect(q.x-7,q.y-.8,14,1.8)}
}
// Worlds unlock in order: beat a world's boss (win their frog) to open the next. A testing switch opens them all.
var UNLOCK_ALL_KEY='glow-frog-unlock-all';
function worldOpen(i){return i===0||load(UNLOCK_ALL_KEY,false)||ownedFrogs().includes(bossOf(WORLDS[i-1].id).id)}
// Locked worlds: lights off, everything in greys, and the Rai stone lies over the cup to seal it.
var LOCK_GROUND='#2a2a2f';
function drawSealedCup(w){
  const g=w.gate,L=liftAt(g.x,g.y),S=settings.cupSize*MAP_CUP;ctx.save();ctx.translate(g.x,g.y-L);ctx.scale(S,S);
  ctx.save();ctx.scale(1,OVAL);circle(0,0,24,'#4a4a52');circle(0,0,19.5,'#3a3a40');circle(0,0,17,'#151518');ctx.restore();
  // the stone, lying flat on the cup: thickness first, then its face with the carved hole
  ctx.beginPath();ctx.ellipse(0,0,27,27*OVAL,0,0,Math.PI*2);ctx.fillStyle='#55555c';ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-6,27,27*OVAL,0,0,Math.PI*2);ctx.fillStyle='#8e8e96';ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-6,22,22*OVAL,0,0,Math.PI*2);ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,-6,8,8*OVAL,0,0,Math.PI*2);ctx.fillStyle='#2c2c31';ctx.fill();
  ctx.beginPath();ctx.ellipse(-9,-12,7,3,-.3,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();
  ctx.restore();
}
// Map cups are drawn trampoline-sized (MAP_CUP times a hole's cup) so they're easy to spot and land in.
var MAP_CUP=2.2;function cupScale(){return mode==='map'?MAP_CUP:1}
function drawMapGates(){const r=viewRect(220),keep=hole,cs=settings.cupSize;settings.cupSize=cs*MAP_CUP;mapCupDraw=true;WORLDS.forEach((w,i)=>{const g=w.gate;if(!(g.x>r.l&&g.x<r.r&&g.y>r.t-LIFT&&g.y<r.b+LIFT))return;if(!worldOpen(i)){settings.cupSize=cs;drawSealedCup(w);settings.cupSize=cs*MAP_CUP;return}hole=w===mapCupWorld?keep:g;drawHole()});mapCupDraw=false;settings.cupSize=cs;hole=keep}
var mapCupDraw=false;
function drawMapSigns(){const r=viewRect(260);ctx.save();ctx.translate(0,-LIFT);WORLDS.forEach((w,i)=>{const g=w.gate;if(g.x>r.l&&g.x<r.r&&g.y>r.t&&g.y<r.b+120)drawSign(w,i)});ctx.restore()}
var propsGray=false;
function drawMapProps(front){const r=viewRect(120);ctx.save();ctx.translate(0,-LIFT);for(const p of mapProps())if((p.y>frog.y)===front&&p.x>r.l&&p.x<r.r&&p.y>r.t&&p.y<r.b+160){
  if(worldOpen(p.w)){PROPS[p.k](p.x,p.y,p.s);continue}
  propsGray=true;ctx.save();ctx.shadowBlur=0;PROPS[p.k](p.x,p.y,p.s);ctx.restore();propsGray=false;
  // drain the colour from what was just drawn, then dim it a touch
  ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.fillRect(p.x-70*p.s,p.y-150*p.s,140*p.s,170*p.s);ctx.restore()}
  ctx.restore()}
function drawGate(w,i){
  const g=w.gate,near=Math.hypot(frog.x-g.x,frog.y-g.y)<58&&!moving,pulse=1+.05*Math.sin(clock*4);
  ctx.save();ctx.translate(g.x,g.y);
  ctx.save();ctx.scale(1,OVAL);
  ctx.beginPath();ctx.arc(0,0,70*pulse,0,Math.PI*2);ctx.fillStyle=w.accent+'14';ctx.fill();
  ctx.save();ctx.setLineDash([12,9]);ctx.lineDashOffset=-clock*14;ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.strokeStyle=w.accent;ctx.lineWidth=4.5;ctx.shadowColor=w.accent;ctx.shadowBlur=14;ctx.stroke();ctx.restore();
  ctx.beginPath();ctx.arc(0,0,30,0,Math.PI*2);ctx.fillStyle=near?w.accent+'55':'rgba(5,4,14,.55)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=w.accent;ctx.stroke();
  ctx.restore();
  ctx.beginPath();ctx.moveTo(-7,-10*OVAL*1.6);ctx.lineTo(11,0);ctx.lineTo(-7,10*OVAL*1.6);ctx.closePath();ctx.fillStyle=w.accent;ctx.fill();
  ctx.restore();
}
function drawSign(w,i){
  const g=w.gate,open=worldOpen(i),y=g.y-(open?200:90);
  ctx.save();ctx.textAlign='center';if(!open){ctx.globalAlpha=.75}
  ctx.font='700 15px Fredoka, system-ui';ctx.lineWidth=5;ctx.strokeStyle='rgba(4,3,10,.85)';ctx.strokeText('WORLD '+(i+1),g.x,y-30);ctx.fillStyle=open?PAL.cream:'#b8b8c0';ctx.fillText('WORLD '+(i+1),g.x,y-30);
  ctx.font='800 30px Fredoka, system-ui';ctx.lineWidth=7;ctx.strokeText(w.name,g.x,y);ctx.fillStyle=open?w.accent:'#9a9aa3';ctx.shadowColor=w.accent;ctx.shadowBlur=open?12:0;ctx.fillText(w.name,g.x,y);ctx.shadowBlur=0;
  if(!open){ctx.font='700 13px Fredoka, system-ui';ctx.lineWidth=4;const t='LOCKED · beat '+bossOf(WORLDS[i-1].id).name;ctx.strokeText(t,g.x,y+22);ctx.fillStyle='#b8b8c0';ctx.fillText(t,g.x,y+22)}
  ctx.restore();
}
// Placeholder props, drawn upright on the islands (simple shapes in each world's colours).
// Desert props on the map are the course's own Wild West kit (drawDesertPlant), stood on the same ground line.
function desertProp(kind,x,y,s){if(kind!=='saguaro')shadowAt(x+4*s,y,20*s);ctx.save();ctx.translate(x,y-26*s);ctx.scale(s,s);if(kind==='saguaro')ctx.translate(0,-26);drawDesertPlant({kind,seed:(x*.013+y*.007)%1});ctx.restore()}
function shadowAt(x,y,r){ctx.beginPath();ctx.ellipse(x,y,r,r*OVAL,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill()}
const PROPS={
  ...Object.fromEntries(['saguaro','smallcactus','pear','agave','skull','wheel','lantern','barrel'].map(k=>[k,(x,y,s)=>desertProp(k,x,y,s)])),
  dgrass:(x,y,s)=>desertProp('grass',x,y,s),dboulder:(x,y,s)=>desertProp('boulder',x,y,s),
  palm(x,y,s){shadowAt(x+10*s,y,26*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);const sway=Math.sin(clock*1.3+x)*3;
    ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-2,-50,8+sway,-96);ctx.lineTo(15+sway,-94);ctx.quadraticCurveTo(6,-48,6,0);ctx.closePath();ctx.fillStyle='#6b4a2b';ctx.fill();
    for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(0,-90-k*1);ctx.lineTo(0,0);}
    ctx.translate(11+sway,-96);for(const a of [-2.7,-2.1,-1.5,-.9,-.35,.3]){ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(22,-12,46,6);ctx.quadraticCurveTo(22,0,0,4);ctx.closePath();ctx.fillStyle='#1f8a4a';ctx.fill();ctx.strokeStyle=PAL.mint;ctx.lineWidth=1.6;ctx.stroke();ctx.restore()}
    circle(-3,4,5,'#5a3a1e');circle(4,6,5,'#5a3a1e');ctx.restore()},
  torch(x,y,s){shadowAt(x,y,10*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#5a3a1e';ctx.fillRect(-3,-56,6,56);ctx.fillStyle='#8a5a2e';ctx.fillRect(-6,-62,12,9);
    if(propsGray){ctx.restore();return}
    const f=1+.15*Math.sin(clock*13+x);ctx.beginPath();ctx.moveTo(-6,-62);ctx.quadraticCurveTo(-8,-74*f,0,-86*f);ctx.quadraticCurveTo(8,-74*f,6,-62);ctx.closePath();ctx.fillStyle=PAL.orange;ctx.shadowColor=PAL.orange;ctx.shadowBlur=18;ctx.fill();ctx.shadowBlur=0;
    ctx.beginPath();ctx.moveTo(-3,-62);ctx.quadraticCurveTo(-3,-70*f,0,-76*f);ctx.quadraticCurveTo(3,-70*f,3,-62);ctx.fillStyle='#ffe3a0';ctx.fill();ctx.restore()},
  cactus(x,y,s){shadowAt(x+6*s,y,18*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#2f7a3e';ctx.strokeStyle='#8dff7a';ctx.lineWidth=1.6;
    const arm=(ax,ay,w,h,dir)=>{ctx.beginPath();ctx.roundRect(ax,ay,w,h,w/2);ctx.fill();ctx.stroke()};
    arm(-9,-80,18,80,0);arm(-30,-55,10,30,0);arm(-30,-34,24,10,0);arm(20,-66,10,34,0);arm(6,-42,24,10,0);
    ctx.strokeStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.moveTo(0,-74);ctx.lineTo(0,-4);ctx.stroke();ctx.restore()},
  dune(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='rgba(255,210,140,.18)';ctx.lineWidth=3;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(0,k*12,70-k*12,10,0,Math.PI,0);ctx.stroke()}ctx.restore()},
  skullrock(x,y,s){shadowAt(x,y,34*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-34,0);ctx.quadraticCurveTo(-40,-50,0,-56);ctx.quadraticCurveTo(40,-50,34,0);ctx.closePath();ctx.fillStyle='#4a4458';ctx.fill();ctx.strokeStyle='#8a82a0';ctx.lineWidth=2;ctx.stroke();
    circle(-12,-30,8,'#0b0912');circle(12,-30,8,'#0b0912');circle(-12,-30,2.5,PAL.pink,6);circle(12,-30,2.5,PAL.pink,6);ctx.beginPath();ctx.moveTo(-3,-18);ctx.lineTo(0,-12);ctx.lineTo(3,-18);ctx.fillStyle='#0b0912';ctx.fill();ctx.restore()},
  lava(x,y,s){shadowAt(x,y,30*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-32,0);ctx.lineTo(-26,-24);ctx.lineTo(-6,-34);ctx.lineTo(18,-28);ctx.lineTo(32,-8);ctx.lineTo(26,0);ctx.closePath();ctx.fillStyle='#24212e';ctx.fill();ctx.strokeStyle='#3e3a4e';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='#ff6a3a';ctx.shadowColor='#ff6a3a';ctx.shadowBlur=10;ctx.lineWidth=2;ctx.globalAlpha=.7+.3*Math.sin(clock*2+x);ctx.beginPath();ctx.moveTo(-18,-20);ctx.lineTo(-6,-12);ctx.lineTo(4,-22);ctx.lineTo(16,-12);ctx.moveTo(-6,-12);ctx.lineTo(-8,-2);ctx.stroke();ctx.restore()},
  tree(x,y,s){shadowAt(x+8*s,y,34*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#4a2c17';ctx.fillRect(-5,-50,10,50);
    for(const [cx,cy,r,c] of [[-20,-62,24,'#b4471d'],[18,-66,26,'#d9631f'],[0,-88,28,'#ff8a3d'],[-8,-70,20,'#e9762a']]){circle(cx,cy,r,c)}
    for(const [cx,cy] of [[-10,-92],[14,-80],[-22,-66]])circle(cx,cy,3,'#ffd08a');ctx.restore()},
  bigshroom(x,y,s){shadowAt(x,y,28*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#f1e2c4';ctx.beginPath();ctx.roundRect(-8,-44,16,44,6);ctx.fill();
    ctx.beginPath();ctx.ellipse(0,-46,36,24,0,Math.PI,0);ctx.quadraticCurveTo(0,-38,-36,-46);ctx.fillStyle='#d33d2a';ctx.shadowColor='#ff6a3a';ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0;
    for(const [cx,cy,r] of [[-16,-56,5],[6,-62,6],[20,-50,4],[-4,-50,3.5]])circle(cx,cy,r,'#fff1d6');ctx.restore()},
  leaves(x,y,s){for(let k=0;k<14;k++){const a=hash2(k,x)*Math.PI*2,d=hash2(x,k)*80*s;ctx.save();ctx.translate(x+Math.cos(a)*d,y+Math.sin(a)*d*.5);ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,0,6,3,0,0,Math.PI*2);ctx.fillStyle=['#ff8a3d','#d9631f','#ffd08a'][k%3];ctx.fill();ctx.restore()}},
  igloo(x,y,s){shadowAt(x,y,40*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.ellipse(0,0,40,40,0,Math.PI,0);ctx.closePath();ctx.fillStyle='#e9f6fb';ctx.fill();ctx.strokeStyle='#9fd6ee';ctx.lineWidth=1.6;
    for(const yy of [-12,-24,-33]){ctx.beginPath();ctx.moveTo(-Math.sqrt(1600-yy*yy),yy);ctx.lineTo(Math.sqrt(1600-yy*yy),yy);ctx.stroke()}
    ctx.beginPath();ctx.ellipse(14,0,11,15,0,Math.PI,0);ctx.fillStyle='#1b2a3a';ctx.fill();ctx.restore()},
  ice(x,y,s){shadowAt(x,y,24*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);for(const [dx,h,w] of [[-12,50,14],[6,70,16],[20,40,12]]){ctx.beginPath();ctx.moveTo(dx-w/2,0);ctx.lineTo(dx,-h);ctx.lineTo(dx+w/2,0);ctx.closePath();ctx.fillStyle='#bfeaff';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;ctx.stroke();ctx.beginPath();ctx.moveTo(dx,-h);ctx.lineTo(dx+w/2,0);ctx.lineTo(dx,0);ctx.closePath();ctx.fillStyle='rgba(60,120,160,.35)';ctx.fill()}ctx.restore()},
  tower(x,y,s){shadowAt(x+8*s,y,24*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#8f8aa0';ctx.fillRect(-14,-76,28,76);ctx.fillStyle='#6d6880';ctx.fillRect(4,-76,10,76);
    for(let k=-14;k<14;k+=8)ctx.fillRect(k,-84,5,8);ctx.fillStyle='#1b1828';ctx.fillRect(-4,-56,8,12);ctx.beginPath();ctx.ellipse(0,0,14,5,0,0,Math.PI);ctx.fillStyle='#6d6880';ctx.fill();ctx.restore()},
  rock(x,y,s){shadowAt(x,y,26*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-26,0);ctx.quadraticCurveTo(-26,-30,0,-32);ctx.quadraticCurveTo(26,-30,26,0);ctx.ellipse(0,0,26,10,0,0,Math.PI);ctx.closePath();ctx.fillStyle='#55526a';ctx.fill();ctx.strokeStyle='#8a86a3';ctx.lineWidth=2;ctx.stroke();ctx.restore()},
  tuft(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#8dff7a';ctx.lineWidth=2.4;ctx.lineCap='round';for(const a of [-.5,-.2,.1,.4]){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(a*20,-14,a*34,-24);ctx.stroke()}ctx.restore()},
  chest(x,y,s){shadowAt(x,y,24*s);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#6b3f1c';ctx.fillRect(-22,-26,44,26);ctx.beginPath();ctx.ellipse(0,-26,22,12,0,Math.PI,0);ctx.fillStyle='#7d4a22';ctx.fill();
    ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.strokeRect(-22,-26,44,26);ctx.beginPath();ctx.moveTo(-10,-38);ctx.lineTo(-10,0);ctx.moveTo(10,-38);ctx.lineTo(10,0);ctx.stroke();circle(0,-20,4,'#ffd23f',8);ctx.restore()},
  xmark(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s*OVAL);ctx.strokeStyle='#ff4f4f';ctx.lineWidth=8;ctx.lineCap='round';ctx.shadowColor='#ff4f4f';ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(-20,-20);ctx.lineTo(20,20);ctx.moveTo(20,-20);ctx.lineTo(-20,20);ctx.stroke();ctx.restore()},
};
function mapProps(){if(MAP_LEVEL._props)return MAP_LEVEL._props;const z=mapZones(),out=[];WORLDS.forEach((w,i)=>{const g=w.gate;for(const [dx,dy,k,s] of w.deco){const p={x:g.x+dx,y:g.y+60+dy,k,s,w:i};if(inPolygon(p.x,p.y,z[i])&&inPolygon(p.x,p.y,mapFoot())&&edgeDistance(mapFoot(),p.x,p.y)>60&&Math.hypot(p.x-g.x,p.y-g.y)>90)out.push(p)}});return MAP_LEVEL._props=out}
showTitle();
