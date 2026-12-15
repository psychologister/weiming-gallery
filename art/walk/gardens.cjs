'use strict'
// Yan Nan Garden, north shore residences and the museum. The ground line
// remains the same through these scenes. Trees mask the turns on each route.
const {hall56}=require('./yannan-neighbors.cjs')
const {ground,step,stops,smooth}=require('../../walk/route.js')
const {historyMuseum}=require('./history.cjs')
const {yannanHome}=require('./yannan.cjs')
const {campusRed}=require('./campus-red.cjs')
const {abs,sin,cos,min,max}=Math

// The low wall is built of amber fieldstones set in grey joints. Individual
// stones have flat sides instead of the sharp corners of a classic diamond bond.
// https://news.pku.edu.cn/info/2981/2640251.htm
function wall(g,x,y,n){
 const {R,poly,rect,at,one,dab,mix}=g,P=at(x)
 rect('#564954',x,y-80,n,79)
 for(let j=0;j<5;j++){
   let a=x
   while(a<x+n-5){
     let b=min(x+n,a+R(19,41)),top=y-80+j*15
     let tone=one(['#a08a77','#ad8461','#8c7a6b','#978575','#6e6360','#c0956d'])
     poly(tone,[a+1,top+5,a+6,top+1,b-6,top+1,b-1,top+4,b-1,top+12,b-7,top+15,a+5,top+14,a+1,top+11])
     dab((a+b)/2,top+2.6,(b-a)*.28,.84,-.053,P.sun,.49)
     a=b
   }
 }
 rect(P.rock,x-2,y-88,n+4,9)
 rect('#e2be89',x-3,y-89,n+6,2)
 for(let dx of [0,n-16]){
   rect(P.rock,x+dx,y-99,18,98);rect('#918678',x+dx+2,y-96,10,93)
   rect(P.ink,x+dx-3,y-103,24,7);rect(P.sun,x+dx-3,y-104,24,2)
 }
 for(let i=0;i<240;i++){
   const dx=R(0,n),dy=R(-80,-4)
   dab(x+dx,y+dy,R(3,16),R(1,4),-.46,sin((dx+dy)*.062)>.05?P.ink:'#ffe9a6',.19)
 }
}


function lawn(g,cx,from,to,y){
 const {rect,at,R,dab,grad,one,poly,glow}=g,P=at(cx)
 rect(grad(y,540,'#607544','#9aaa52','#c2c570','#798b43','#4b5e36'),cx+from,y,to-from,541-y)
 for(let i=0;i<3700;i++){
   const x=cx+R(from,to),v=R(y+3,533)
   dab(x,v,R(2,29),R(.57,1.97),-.034,one([P.ink,P.fresh,'#e7d96f','#697632',P.sun]),R(.15,.52))
 }
 glow(cx+62,439,292,74,'#ffdf75',.39)
}
function bush(g,x,y,w,h,light=.52){
 const {R,p,at,leafMass,meadow,mix}=g,P=at(x)
 leafMass(x,y-h*.45,w,h*.56,mix('#26402f',P.dark,.55),mix(P.fresh,'#e3cf58',light*.62),.89)
 for(let a=-w*.78;a<w*.8;a+=R(22,39))meadow(x+a,y+5,R(24,45),R(12,29),light,p(.53)?2:1)
}
function shade(g,cx,y,from,to){
 const {R,poly,at,dab,one}=g,P=at(cx)
 for(let k=0;k<30;k++){
   const x=cx+R(from,to),v=R(y,513),d=R(68,203)
   poly(P.ink,[x,v,x+R(9,43),v,x+d,v+17,x+d-33,v+21],.13)
   for(let i=0;i<13;i++)dab(x+R(0,95),v+R(-9,15),R(3,21),R(1,4),-.11,one([P.dark,P.ink,P.tip]),R(.09,.25))
 }
}

const {jingYuan}=require('./courtyard-elevations.cjs')
const spots=['Y66','J01','R01','H01']
const distance=(x,K)=>min(...spots.map(id=>abs(x-K(id))))

// All paths that lead to a door share the building plane and meet the same
// loop. Sample splines as ribbons to vary the width gently at each junction.
function walk(g,points,shade='#c6af89',width=28){
 const {C,R,at,dab,poly,one,mix}=g,P=at(points[0][0]),strip=[]
 for(let j=0;j<points.length-1;j++){
   const a=points[Math.max(j-1,0)],b=points[j],c=points[j+1],d=points[Math.min(points.length-1,j+2)]
   const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/4)
   for(let i=0;i<n;i++){
     const t=i/n,s=t*t
     const xy=[0,1].map(k=>b[k]+.5*t*((c[k]-a[k])+t*(2*a[k]-5*b[k]+4*c[k]-d[k])+s*(3*b[k]-a[k]-3*c[k]+d[k])))
     strip.push([...xy,(b[2]||width)*(1-t)+(c[2]||width)*t])
   }
 }
 strip.push([...points.at(-1).slice(0,2),points.at(-1)[2]||width])
 const edges=[[],[]]
 for(let j=0;j<strip.length;j++){
   const [x,y,w]=strip[j],a=strip[Math.max(0,j-1)],b=strip[Math.min(strip.length-1,j+1)]
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=sin(angle)*w*.5,dy=cos(angle)*w*.5
   edges[0].push([x+dx,y-dy]);edges[1].push([x-dx,y+dy])
 }
 const rim=edges[0].concat(edges[1].reverse()).flat()
 poly(mix(shade,P.ink,.31),rim.map((x,i)=>x+1.6*(i%2)))
 poly(shade,rim)
 C.save();C.clip()
 for(let j=0;j<strip.length;j++){
   const [x,y,w]=strip[j]
   for(let k=0;k<14;k++){
     dab(x+R(-w,w),y+R(-w*.73,w*.73),R(.4,k%5?2.6:10),R(.3,1.5),-.077,one([P.bark,P.ink,P.lime,P.tip,'#fff2c9']),R(.15,.46))
   }
 }
 C.restore()
}
function bloom(g,x,y,w,h,pal,n=72){
 const {R,at,p,mix,one,dab,line,oval}=g,P=at(x)
 for(let j=0;j<n;j++){
   const a=x+R(-w,w),b=y-R(.16,1)*h*(1-.38*((a-x)/w)**2),z=R(.56,1.47)
   line(P.leaf,1.1,[a,b,a+6,y],.64)
   for(let k=0;k<3;k++)dab(a+R(-5,5),b+R(7,h*.31),R(4,10),R(1,3),R(-1.2,1.3),one([P.leaf,P.fresh,P.dark]),.9)
   if(p(.27))continue
   const col=one(pal)
   for(let k=0;k<5;k++){const ang=k*1.257;dab(a+2.4*z*cos(ang),b+2*z*sin(ang),2.55*z,1.71*z,ang,col,.98)}
   oval('#ffdd70',a,b,1.3*z,1.1*z)
 }
}
const white=['#ffc99d','#fff3d9','#fffdd6'],violet=['#ad83c4','#d9c1ff','#9980b7','#eed8ff']
function arbor(g,x,y,w,h){
 const {R,line,rect,leafMass,dab,at,mix,glow,one}=g,P=at(x)
 for(let i=0;i<4;i++){
   const a=x-w/2+i*w/3
   rect('#413d36',a-6,y-h-13,13,h+13);rect('#97785c',a+2,y-h+1,3,h-2)
   for(let d of [-1,1])line('#463e32',6,[a,y-h+57,a+d*43,y-h+3])
   line('#5f5137',5,[a+8,y,a-39,y-h*.37,a+41,y-h*.73,a-8,y-h])
   for(let j=0;j<20;j++)dab(a+R(-16,15),y-R(.05,1)*h,R(4,12),R(2,4),R(-1.6,1.3),one([P.fresh,P.leaf,P.mid]),.95)
 }
 for(let i=0;i<2;i++)rect('#484132',x-w/2-28,y-h-12+i*17,w+56,10)
 for(let dx=-w/2-16;dx<w/2+25;dx+=27)rect('#62442f',x+dx,y-h-23,10,37)
 for(let dx=-w/2;dx<w/2+18;dx+=24){
   leafMass(x+dx,y-h-18+15*cos(dx*.043),R(36,80),R(26,47),mix(P.mid,P.dark,.62),P.fresh,.98)
 }
 for(let i=0;i<w*.18;i++){
   const a=x+R(-w*.57,w*.57),b=y-h+R(-21,13),l=R(26,124)*(.83+.22*sin(a*.063)),lit=R(.2,1)
   line(P.leaf,.92,[a,b,a+7,b+l])
   for(let j=0;j<l;j+=2.2){
     const k=1-j/l,dx=a+sin(a*.12)*j*.16+R(-10,10)*k
     dab(dx,b+j,R(1.8,5)*(.64+k),R(1.4,3.8),R(.4,2.3),mix('#5f4987',one(violet),lit*R(.25,1)),.98)
   }
 }
 glow(x+20,y-h*.35,w*.5,h*.5,'#ffedb3',.15)
}
function pine(g,x,y,h,lean){
 const {at,R,p,line,leafMass,poly,mix,dab,one}=g,P=at(x)
 const ink='#222e29',pale='#796044',tip=x+lean
 line(ink,22,[x,y,x+15,y-h*.26,x-38,y-h*.56,tip,y-h])
 line(pale,4,[x+6,y,x+22,y-h*.26,x-31,y-h*.56,tip+6,y-h],.81)
 for(let i=0;i<9;i++){
   const d=i%2?-1:1,f=.47+.062*i,b=y-h*f,a=x-10+lean*f*f,xx=a+d*(1.36-f)*R(112,212)
   line(ink,8.4-(i*.61),[a,b+16,a+d*61,b+19,xx,b-29])
   for(let k=1;k<4;k++){
     let x=a+(xx-a)*k*.18,y=b+17-k*k*1.2
     line(ink,2.4,[x,y,x+d*13,y-14,x+29*d,y-31])
     for(let q=0;q<6;q++){
       const u=x+d*(5+q*8),v=y-26+4*sin(q*3.3+k*1.4)
       dab(u,v,22+7*cos(k+q),11+3*sin(k*q),-.17*d,q%3?P.dark:ink,.93)
       dab(u,v-8,14,4,-.15*d,mix(P.dark,P.leaf,.32),.85)
     }
   }
   for(let j=0;j<5;j++){
     const z=xx+R(-63,61),v=b+R(-47,-14)
     line(ink,4,[xx,b-25,z,v])
     leafMass(z,v,R(35,85),R(14,34),mix('#132f2e',P.dark,.37),mix('#559748',P.fresh,.36),.9)
   }
 }
}
function thicket(g,cx,y,h,side){
 const {R,p,at,mix,one,line,dab}=g,P=at(cx)
 for(let i=0;i<15;i++){
   const x=cx+R(-107,115),size=h*R(.58,1.17),lean=side*R(-54,118)
   const stem=t=>x+t*lean+t*t*side*66
   const green=mix('#092d2e','#83a745',R(.15,.76))
   for(let j=0;j<12;j++){
     const f=j/12,a=stem(f),b=y-f*size,z=stem(f+1/12),w=(1-f*.6)*R(5,10)
     line(green,w,[a,b,z,b-size/12])
     line('#e9eb83',1.4,[a+2,b,z+2,b-size/12],.6)
     line('#0d3731',3,[a-w*.5,b,a+w*.5,b])
     if(j<3||p(.44))continue
     const d=p(.55)?1:-1
     line(green,1.4,[a,b,a+47*d,b-69,a+108*d,b-49])
     for(let k=0;k<18;k++){
       const t=R(.26,1.13)
       dab(a+d*t*112,b-84*t+32*t*t+R(-14,17),R(9,32),R(1.3,4.5),d*R(-1.13,1.24),one([P.dark,P.leaf,'#6fa143',P.fresh,green]),.92)
     }
   }
 }
 bush(g,cx,y+3,155,67,.72)
}
function far(g,K){
 const {R,at,rect,grad,tree,leafMass,glow,mix,p,dab,one}=g
 const start=K('Y66')-800,end=K('S01')-570
 for(let x=start;x<end;x+=R(40,68)){
    const P=at(x),d=distance(x,K),s=smooth(83,463,d)
    const high=R(114,191)+s*R(55,134)
    rect(P.dark,x,368,78,163)
    leafMass(x,406-high*.58,116,high*.71,mix(P.mist,P.far,.58),P.air,.84)
    if(d>280)tree(x,393,R(13,25),high*1.22+74,R(-68,85),false,true)
    leafMass(x,361,98,R(58,104),mix(P.mid,P.dark,.37),P.fresh,.84)
 }
 // Lift the canopy above the common lawn, keeping the tiled roofs against
 // a single light opening. Only foliage ever crosses a threshold in parallax.
 const c=K('Y66')
 for(const [dx,h,lean] of [[-447,417,31],[-365,334,-92],[-102,335,49],[27,401,-52],[366,339,72],[435,388,54]]){
   const x=c+dx,P=at(x)
   tree(x,361,R(12,24),h,lean,false,false)
   for(let j=0;j<9;j++){
     const u=x+lean+R(-108,106),z=371-h+R(0,153)
     leafMass(u,z,R(46,126),R(33,96),mix(P.mid,P.dark,.2),mix(P.fresh,P.tip,.12),.96)
   }
 }
 for(let j=0;j<34;j++){
   const x=c+R(-561,527),P=at(x)
   leafMass(x,293,R(32,115),R(54,112),mix(P.mid,P.dark,.10),P.fresh,.85)
 }
 glow(c+75,183,357,224,'#ffefbb',.64)
}

// A single wide garden. No.66 sits well behind the curving footpath.
// A neighbouring grey-tile wing is visible across the green on the left.
// https://www.chinawriter.com.cn/n1/2024/0109/c404063-40155185.html
// https://news.pku.edu.cn/info/7921/2826461.htm
function estate(g,K){
 const {C,R,p,u,at,rect,grad,meadow,bench,tree,leafMass,glow,clump,poly,line,dab,mix,one,local,oval}=g
 const c=K('Y66'),quad=K('J01'),west=c-1070,east=quad+766
 const house=c+178,wing=c-201,turn=(c+quad)*.5
 for(let x=west;x<east;x+=19){
   const P=at(x),sun=smooth(587,38,abs(x-c)),gold=smooth(506,55,abs(x-quad))
   rect(grad(325,540,mix(P.dark,P.mid,.64),mix(P.leaf,P.fresh,.39+sun*.27),
       mix(P.fresh,'#ffdf79',.16+gold*.5+sun*.13),P.leaf,P.dark),x,330,21,213)
   for(let i=0;i<36;i++)dab(x+R(-12,19),R(343,536),R(3,26),R(.35,1.78),-.035,one([P.sun,P.dark,P.leaf,P.tip]),R(.06,.32))
 }
 glow(c-51,416,455,99,'#ffe87b',.42)
 glow(quad,414,454,107,'#fff49b',.21)
 // The warm path turns in the open, not inside a hedge. A branch from the
 // left wing runs out of sight under the rock wall and meets it at grass level.
 walk(g,[[west,464,19],[c-571,453,22],[c-401,410,19],[c-175,390,14],[c-34,417,15],[c+315,432,15],
  [c+482,402,17],[turn,454,23],[quad-170,480],[quad+414,488],[east,462]],'#c1b38e',28)
 walk(g,[[wing-34,332,12],[wing-28,368,14],[wing+26,390,14]],'#ccb997')
 walk(g,[[house,348,35],[house+2,377,33],[c+135,394,30],[c-13,413,33],[c-70,441,38],
   [c-25,470,45],[c+128,503,58],[c+155,559,87]],'#dacaab')
 walk(g,[[quad+83,361,32],[quad+83,423,42],[quad+83,544,71]],'#cca982')

 for(let x=west+20;x<east-58;x+=R(49,112)){
   const P=at(x),y=R(365,510),w=R(79,201)
   poly(P.ink,[x-15,y,x+21,y-2,x+w,y+22,x+w-65,y+21],.115)
   for(let j=0;j<44;j++)dab(x+R(-28,97),y+R(-9,20),R(3,37),R(.65,3.4),.11,one([P.dark,P.tip,P.ink]),R(.08,.22))
 }
 for(let x=west;x<east;x+=R(24,51)){
    const P=at(x)
    if(abs(x-quad-80)>63&&abs(x-wing)>175)
       leafMass(x,345,R(37,68),R(16,36),mix(P.mid,P.dark,.61),P.fresh,.89)
 }
 // Lower courtyard, ribbons of window light behind the shade of the pines.
 for(const [dx,h,a] of [[-376,324,19],[-313,267,-12],[-68,305,-42],[361,362,33]]){
   const x=c+dx
   at(x);local(x*.31,350*.25,.69,.75,()=>pine(g,x,350,h,a))
 }
 at(wing);hall56(C,wing,351,303)
 glow(wing+22,294,246,78,'#b9d9a0',.28)
 glow(wing-56,317,222,56,'#203c32',.52)
 for(const d of [-1,1])for(let j=0;j<5;j++){
   const x=wing-29+d*(59+j*37),P=at(x)
   leafMass(x,346,R(26,55),R(9,23),P.dark,mix(P.leaf,P.fresh,.44),.96)
 }
 // The old locust tree separates the two rooflines without splitting the view.
 const locust=c-61
 const P=at(locust)
 tree(locust,372,25,386,-71,false,false)
 for(let i=0;i<21;i++){
   const x=locust+R(-148,115),y=R(16,127)+.0018*(x-locust)**2
   leafMass(x,y,R(41,105),R(29,68),mix(P.dark,P.mid,.33),mix(P.leaf,P.fresh,.86),.94)
 }
 for(let j=0;j<9;j++)leafMass(locust+R(-42,40),353,R(14,45),R(7,18),P.dark,P.leaf,.85)
 // Broken shadows cast across the pale stone beneath the locust.
 const shadeInk=mix(P.dark,'#1c302d',.8)
 for(let j=0;j<19;j++){
    let x=c+R(-413,-50),b=R(371,502),d=R(16,139)
    dab(x,b,d, R(1.5,7),.12,shadeInk,R(.07,.19))
    for(let i=0;i<12;i++)dab(x+R(-49,60),b+R(-4,10),R(3,12),R(.9,3),.14,one([shadeInk,P.tip]),R(.09,.31))
 }
 at(house)
 oval(P.ink,house+31,370,168,9,0,.42)
 yannanHome(C,house,376,429)
 glow(house-8,318,78,58,'#ffb865',.24)
 // Short arc of round stepping stones from the parasol to the main path.
 for(let j=0;j<7;j++){
   const a=c+26+5*j+1.4*j*j,b=374+3.42*j,v=9+j*.86
   oval('#544e42',a,b+2,v,3+j*.31,0,.83)
   oval(j%2?'#c4b395':'#ded3b4',a,b,v,2.6+j*.28)
   dab(a-2,b-1,v*.73,1,-.02,'#fff3bc',.65)
 }
 // The old wall follows the edge of the clearing. It never crosses the lawn.
 for(const d of [-1,1]){
    const x=c+d*395
    at(x);local(x,404,.73,.66,()=>wall(g,d<0?-424:0,0,424))
    for(let j=0;j<7;j++)bush(g,x+d*(16+j*32),413,62,R(22,54),.7)
 }
 // A vine canopy peeks in from the left. Keep the lawn and both roofs legible.
 const arch=c-374
 at(arch);local(arch*.53,412*.53,.47,.47,()=>arbor(g,arch,412,284,193))
 bush(g,arch-38,431,73,39,.62)
 at(c-256);bench(c-259,449,.68)
 oval('#263929',c-258,448,89,5,0,.26)
 for(const [dx,y,w,h] of [[-520,462,145,62],[-376,480,73,41],[-141,358,50,22],[337,395,56,36],[381,450,96,54],[570,447,115,75]]){
    bush(g,c+dx,y,w,h,.59)
 }
 // A strip of sunlight skims over the meadow between the winding paths.
 for(let j=0;j<420;j++){
   const x=c+R(-147,257),y=R(388,487),P=at(x)
   if(y<427||x<c+39+(y-427)*1.14)continue
   dab(x,y,R(1.7,6),R(.5,2.1),R(-.7,.05),one([P.tip,P.fresh,P.leaf,P.sun]),.6)
 }
 // The shared strip of shade ends in the bamboo before Jingyuan.
 for(const [dx,dy,h] of [[-823,420,470],[-681,436,428],[584,421,461],[802,410,377],[946,429,468],[1120,405,382]]){
    const x=c+dx,P=at(x)
    tree(x,dy,R(23,47),h,R(-83,95),true,true)
    bush(g,x,dy+29,R(99,149),R(36,93))
 }
 for(let dx of [656,782,948])thicket(g,c+dx,437,R(289,388),dx>820?-1:1)
 at(quad);jingYuan(C,quad+83,377,691)
 for(let d of [-1,1]){
   for(let j=0;j<9;j++)bush(g,quad+83+d*(65+j*42),385,43,R(16,33))
   bush(g,quad+d*402,462,116,33)
 }
 glow(quad-108,401,321,79,'#ffd079',.31)
}

function midstory(g,K){
 const {R,at,tree,leafMass,bankStone,mix,glow}=g
 const c=K('Y66'),quad=K('J01')
 for(const [x,w,b,n] of [[c-419,136,503,9],[c-237,102,518,13],[c+374,113,504,15],
    [c+534,126,503,11],[quad-335,186,509,65],[quad+402,143,506,64]]){
    at(x)
    for(let k=0;k<6;k++)bankStone(x+R(-w,w),b,R(24,64),R(9,28),.67)
    bush(g,x,b+6,w,n>38?R(38,71):R(26,47),.73)
    bloom(g,x,b,w,n>38?48:32,white,n)
 }
 for(const [x,h,lean] of [[c-442,523,49],[c+478,572,-36],[c+933,551,53],[quad+573,535,-60]]){
   const P=at(x)
   tree(x,496,39,h,lean,true,false)
   for(let j=0;j<15;j++){
     const a=x+lean+R(-154,139)
     leafMass(a,R(21,103)+.0009*(a-x)**2-(x===c+478?86:0),R(65,158),R(44,82),P.dark,mix(P.leaf,P.fresh,.67),.99)
   }
   bush(g,x,505,103,51,.45)
 }
 glow(c+75,448,271,101,'#fff499',.16)
}
function trunks(g,K){
 const {C,here,width,R,p,u,mix,dab,tree,meadow,at,leafMass,bankStone,glow,rect,one,line,clump,cascade}=g
 const gaps=[['Y66',520],['J01',537],['R01',465],['H01',548]]
 const clearings=gaps.map(([id,w])=>[K(id),w])
 const world=x=>x-here(0)+640,base=x=>ground(world(x))-35
 const start=here(6)-1481,finish=K('S01')-608
 for(let x=start;x<finish;x+=18){
   const z=base(x),P=at(x),dist=min(...clearings.map(([b,w])=>abs(b-x)-w))
   const shadow=smooth(-50,225,dist)*smooth(start,start+387,x)
   if(dist>25)rect(P.dark,x,z-shadow*86,20,shadow*86+7)
   if(shadow>.31&&p(.53))bankStone(x,z+9,R(34,73),R(29,72)*shadow,.76)
   const part=max(.004,smooth(29,90,abs(x-K('Y66')-151)))
     const w=R(26,57),h=R(38,103)*shadow+R(6,19),light=u(),kind=p(.57)?1:2
     g.local(x*(1-part),(z+8)*(1-part),part,part,()=>meadow(x,z+8,w,h,light,kind))
 }
 for(let x=start+129;x<finish;x+=R(135,184)){
   const dist=min(...clearings.map(([b,w])=>abs(b-x)-w))
   if(dist<129)continue
   let P=at(x),z=base(x)
   tree(x,z,R(22,49),R(495,625),R(-86,92),true,true)
   for(let i=0;i<7;i++){
     const a=x+R(-113,138)
     leafMass(a,R(-14,57),R(67,126),R(48,92),P.dark,mix(P.leaf,P.fresh,R(.12,.69)),.92)
     meadow(a,base(a)+7,93,R(37,92),R(.12,.87),2)
   }
 }
 for(let [i,[center,w]] of clearings.entries()){
   const id=gaps[i][0]
   for(let d of [-1,1]){
     const x=center+d*(w+59),P=at(x),z=base(x)
     tree(x,z,R(46,66),632,d*(i%2?68:-45),true,false)
     for(let k=0;k<21;k++){
       const a=x+R(-194,192),h=R(-36,id==='J01'?29:id==='Y66'?46:81)
       const color=mix(P.ink,P.dark,R(.16,.87))
       leafMass(a,h,R(72,123),R(53,94),color,mix(P.leaf,P.fresh,R(.14,.73)),.96)
     }
     for(let k=0;k<10;k++){
       const a=x+R(-107,123)
       meadow(a,base(a)+8,R(38,84),R(36,114),u(),p(.45)?1:2)
     }
   }
 }
}

module.exports=function buildCourts(make){
 const pane=(name,speed,y,h,seed,paint)=>make(name,speed,y,h,seed,g=>paint(g,id=>g.here(stops[id]/step)),'walk')
 pane('orchard',.60,0,543,8171,far)
 pane('homes',.78,0,544,1222,(g,K)=>{
   const {C,here,at,R,p,tree,meadow,leafMass,dab,glow,mix,grad,rect,willow}=g
   const garden=K('J01'),red=K('R01')-19,museum=K('H01')+41
   const views=[[red,382],[museum,427]]
   estate(g,K)
   for(let x=garden+675;x<K('S01')-552;x+=39){
     const P=at(x)
     rect(grad(365,536,P.mid,P.leaf,P.dark),x,367,42,174)
   }
   // The red residences have two short paved approaches.
   lawn(g,red,-555,555,398)
   for(let dx of [-198,198]){
      rect('#ab8372',red+dx-42,398,84,143)
      for(let j=398;j<541;j+=16){
         rect('#624955',red+dx-42,j,84,1,.45);rect('#f8efc4',red+dx-42,j+1,84,1,.44)
         for(let i=0;i<11;i++)dab(red+dx+R(-42,42),j+R(2,13),R(2,13),1,-.14,'#eed5a9',.31)
      }
   }
   shade(g,red,420,-529,475)
   at(red)
   campusRed(C,red,418,700)
   glow(red-145,273,169,132,'#ffab57',.17)
   for(let x=garden+687;x<K('S01')-557;x+=R(39,74)){
     if(views.some(([m,w])=>abs(x-m)<w))continue
     const P=at(x)
     if(abs(x-museum)>554&&abs(x-red)>479)
       tree(x,438,R(14,49),R(291,514),R(-114,118),false,true)
     // Prune only the inner edge by the red gables. Preserve the rest of the canopy.
     const gutter=abs(x-red)<610||abs(x-museum)<561
     leafMass(x,R(291,405),R(62,118)*(gutter?.67:1),R(82,143)*(gutter?.72:1),mix(P.mid,P.dark,R(.2,.83)),P.fresh,.94)
     leafMass(x,432,102,R(58,105),P.dark,P.leaf,.9)
     meadow(x,478,77,R(33,86),R(.28,.84),1)
   }
   for(const [cx,reach] of views){
     for(const d of [-1,1])for(let j=0;j<12;j++){
       const x=cx+d*(reach+(cx===museum?82:cx===red?55:0)+R(-48,157)),P=at(x)
       meadow(x,R(445,505),R(54,118),R(41,103),R(.17,.88),p(.4)?2:1)
     }
   }
   for(let j=-5;j<6;j++){
     const x=red+15*j,P=at(x)
     leafMass(x,422,R(26,46),R(13,29),mix(P.dark,P.mid,.44),mix(P.fresh,P.leaf,.83),.91)
     meadow(x,441,31,18,.81,1)
   }
   // Keep the complete facade, with the waterline immediately below its steps.
   for(const dx of [-476,-391,398,485]){
     const x=museum+dx,P=at(x)
     willow(x,395,109,abs(dx)>441?245:170,mix(P.mid,P.dark,.41),P.fresh)
   }
   at(museum);historyMuseum(C,museum,394,724)
   glow(museum+124,284,174,91,'#ffecbb',.2)
 })

 pane('walls',.90,0,546,8921,(g,K)=>{
   const {at,R,p,meadow,bankStone,pond}=g
   midstory(g,K)
   const hall=K('H01')+21
   // A continuous rock rim conceals the water's outer limit at oblique views.
   at(hall)
   for(const [dx,y,s] of [[-370,450,.86],[-225,469,.73],[-148,437,.41],[26,483,.45],[262,449,.71],[357,477,1.03]])pond(hall+dx,y,s)
   for(let dx=-535;dx<=530;dx+=R(13,28)){
     const x=hall+dx
     at(x);bankStone(x,526,R(28,54),R(17,27),.56)
     if(p(.68))meadow(x,519,R(20,48),R(14,28),.73,2)
   }
   for(let d of [-1,1]){
     for(let j=0;j<16;j++){
       const x=hall+d*R(451,579),P=at(x),y=408+j*6.8
       bankStone(x,y,R(31,78),R(27,53),.73)
       meadow(x,y+5,R(46,92),R(38,98),.5,j%3?1:2)
     }
   }
 })

 pane('arbours',1,0,545,5124,trunks)
 pane('herbs',1.2,540,180,5547,({width,here,R,u,p,mix,at,meadow,bankStone,clump,dab})=>{
   for(let x=here(stops.Y66/step)-414;x<width+140;x+=R(29,56)){
     const P=at(x),b=728+11*sin(.012*x)+9*sin(.024*x)
     clump(x,b,114,64,mix(P.ink,P.dark,u()))
     if(p(.25))bankStone(x,b,R(36,82),R(43,87),.86)
     meadow(x,b+7,R(62,133),R(71,111),R(.17,.82),p(.72)?2:1)
   }
 })
}
