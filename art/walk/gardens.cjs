'use strict'
// Yan Nan Garden, north shore residences and the museum. The ground line
// remains the same through these scenes. Trees mask the turns on each route.
const {villa54,hall56,gate57}=require('./yannan-neighbors.cjs')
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

const {villa61,jingYuan}=require('./courtyard-elevations.cjs')
const spots=['Y66','Y00','Y54','Y57','Y61','J01','R01','H01']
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
 poly(mix(shade,P.ink,.58),rim.map((x,i)=>x+3*(i%2)))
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
const rose=['#a53845','#e55447','#ff8870','#ffd3a8'],white=['#ffc99d','#fff3d9','#fffdd6'],violet=['#ad83c4','#d9c1ff','#9980b7','#eed8ff']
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
   line(ink,10-(i*.6),[a,b+18,a+d*68,b+42,xx,b-29])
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
 // The northern houses are glimpsed through the trees across the shared green.
 const green=K('Y00')
 for(let i=-1;i<2;i++){
   let x=green+i*249+86,P=at(x)
   rect(mix(P.mist,'#b4926c',.47),x-94,266,186,108)
   g.poly(mix('#705146',P.mist,.41),[x-109,267,x-72,238,x+74,238,x+106,267])
   for(let k=-2;k<=2;k++){
     rect('#635b4f',x+31*k-7,275,14,22)
     rect('#b89068',x+31*k-5,277,10,17)
   }
   for(let j=0;j<8;j++){
     let a=x+R(-139,133)
     if(j<3)tree(a,364,R(8,16),R(197,326),R(-75,78),false,true)
     leafMass(a,349,R(43,73),R(41,73),P.mid,P.fresh,.85)
   }
 }
 glow(green,227,508,193,'#ffe6a2',.34)
 for(let j=0;j<60;j++){
   let x=K('Y57')+R(-505,499),P=at(x)
   leafMass(x,288,R(38,71),R(65,105),mix(P.mid,P.dark,.33),P.leaf,.9)
 }
}


// All buildings stand on a single bank at .78. The long lane runs along it
// without a layer break. Each side path ends *under* the doorstep geometry.
function estate(g,K){
 const {C,R,p,u,at,rect,grad,meadow,bench,tree,leafMass,glow,clump,poly,line,dab,mix,one}=g
 const ice=K('Y66'),green=K('Y00'),vine=K('Y54'),pineGate=K('Y57'),reed=K('Y61'),quad=K('J01')
 const west=ice-845,east=quad+764
 const home=ice+116,study=vine+181,court=pineGate+53,villa=reed-68
 // A low, continuous turf bank. Re-use the same cast shadow when a path
 // turns, instead of painting a bright rectangle around each individual house.
 for(let x=west;x<east;x+=22){
   const P=at(x)
   const lush=smooth(600,30,abs(x-green))
   const gold=smooth(430,55,abs(x-quad))
   rect(grad(344,535,mix(P.mid,P.leaf,.6),mix(P.leaf,P.fresh,.68),mix(P.fresh,'#efd570',.26+gold*.35),P.leaf,P.dark),x,347,24,196)
   for(let i=0;i<28;i++){
     dab(x+R(-14,20),R(351,535),R(3,31),R(.4,2.1),-.035,one([P.sun,P.ink,P.leaf,P.tip]),R(.06,.35))
   }
 }
 for(const id of ['Y66','Y00','Y54','Y57','Y61','J01']){
    const x=K(id)
    glow(x,414,454,107,'#fff49b',id==='Y00'?.44:.21)
 }
 // The perimeter road. Every fork lands within this curve.
 walk(g,[[west,435],[ice-365,429],[ice+45,484],[ice+405,457],[green-417,430],
  [green-24,474],[green+386,439],[vine-275,449],[vine+40,482],[vine+482,453],
  [pineGate-290,482],[court,494],[pineGate+396,478],[reed-298,446],
  [reed+18,487],[reed+474,449],[quad-170,480],[quad+414,488],[east,462]],'#cbb891',30)
 walk(g,[[home,401,36],[home,431,36],[ice-35,465,41],[ice+46,485,46],[ice-26,544,63]],'#d4bf9b')
 walk(g,[[green+307,344,12],[green+195,378,18],[green-76,405,24],[green-158,446,26],[green,475,39],[green+146,534,52]],'#e4ce9b')
 walk(g,[[study,393,28],[vine+205,429,31],[vine+38,478,42],[vine-132,541,56]],'#cec09c')
 walk(g,[[court,432,84],[court,496,94],[court-18,541,101]],'#bdac91')
 walk(g,[[villa-29,374,17],[villa-51,409,24],[reed+92,452,27],[reed+42,488,36],[reed-118,539,43]],'#d2cc9e')
 walk(g,[[quad+83,361,32],[quad+83,423,42],[quad+83,544,71]],'#cca982')
 for(let x=west+23;x<east-145;x+=R(82,159)){
   const P=at(x),v=R(366,516),dx=R(129,364)
   poly(P.ink,[x,v,x+24,v-2,x+dx,v+22,x+dx-95,v+27],.125)
   for(let j=0;j<61;j++)dab(x+R(-15,112),v+R(-13,21),R(2,24),R(.5,4),-.06,one([P.tip,P.ink,P.leaf,P.dark]),R(.08,.23))
 }
 for(let x=west+30;x<east-34;x+=R(30,54)){
    const P=at(x)
    if(abs(x-green-302)>52&&abs(x-quad-80)>55)leafMass(x,349,R(27,62),R(7,28),mix(P.dark,P.leaf,.42),P.fresh,.94)
 }
 // No.66. Roses spill over the short boundary and a small lilac hangs
 // over the red windows, leaving a shaft of light across the doorstep.
 at(home);yannanHome(C,home,416,579)
 glow(home+10,355,103,95,'#ffb06e',.26)
 wall(g,ice-634,444,368);wall(g,ice+339,443,280)
 bush(g,ice-278,429,186,95)
 bloom(g,ice-290,413,147,96,violet,165)
 for(let d of [-1,1]){
   bush(g,ice+d*417,461,155,62)
   bloom(g,ice+d*429,454,153,72,rose,115)
 }
 // The meadow has its own light and one spreading tree. Distinct, empty
 // space between the dark crown and hedge is the principal landmark here.
 let P=at(green)
 tree(green-296,433,68,407,116,true,false)
 for(let i=0;i<28;i++){
    const a=R(-499,0),b=65+abs(a+242)*.26
    leafMass(green+a,R(b-48,b+49),R(59,125),R(44,77),mix(P.dark,'#193729',.4),P.fresh,.99)
 }
 bush(g,green-382,450,123,51);at(green-221);bench(green-204,466,1.08)
 for(let i=0;i<470;i++){
    const x=green+R(-428,459),h=R(0,42),b=R(372,409)
    if(abs(x-green+58+(b-405)*7)<104)continue
    line(P.leaf,.8,[x,b,x+7,b-h],.8)
    dab(x+7,b-h,R(.9,3.6),R(.6,2.4),-.05,one([P.sun,P.tip,'#fff6ca']),.87)
 }
 // Wisteria, then the low red-windowed house opposite the pine enclosure.
 // The villas sit behind a low strip of creeping foliage. A contact
 // shadow belongs to the same plane as the wall, including on the return trip.
 function roots(x,y,w,open){
   const P=at(x)
   dab(x,y,w+18,10,0,P.ink,.33)
   dab(x-17,y-3,w+24,7,0,P.dark,.53)
   poly(P.ink,[x-w,y-6,x+w,y-7,x+w-55,y+6,x-w-9,y+13],.19)
   for(let i=-w;i<w;i+=3){
     if(Math.abs(i-open)<34)continue
     const h=5+5*Math.sin(i*.068)+7*Math.cos(i*.041)+8*Math.abs(Math.sin(i*.36))
     dab(x+i,y-h/2,7,Math.max(2,h*.77),.2,P.dark,.76)
     dab(x+i,y-h,5,3,-.25,Math.sin(i)>0?P.leaf:P.fresh,.68)
     if(Math.sin(i*.43)>.93)dab(x+i,y-h-1,2,2,0,P.tip,.8)
   }
 }
 at(study);villa54(C,study,412,388);glow(study+38,342,99,91,'#ffb762',.24)
 roots(study+4,411,182,0)
 at(vine-292);arbor(g,vine-292,432,408,224)
 for(let dx of [-432,-292,-117,355]){
    bush(g,vine+dx,443,91,57)
    bloom(g,vine+dx,442,63,63,violet,39)
 }
 const porch=vine+576
 at(porch);hall56(C,porch,397,334)
 // The garden is entered through the old tiled door. Pine trunks, openings
 // in the perforated brick wall, stairs and road all pan at identical speed.
 for(const [dx,h,lean] of [[-256,365,33],[197,428,-42],[314,326,-38]]){
   pine(g,court+dx,385,h,lean)
 }
 at(court);gate57(C,court,443,665)
 for(let i=0;i<4;i++){
   rect('#695d52',court-80-4*i,441+6*i,160+8*i,7)
   rect('#c4b69d',court-80-4*i,441+6*i,160+8*i,4)
 }
 for(let d of [-1,1]){
   wall(g,court+(d<0?-586:330),441,256)
   for(let i=0;i<6;i++){
     bush(g,court+d*(111+i*68),455,50,R(19,49),.63)
     bloom(g,court+d*(113+i*65),448,49,R(21,44),violet,27)
   }
 }
 // A westward turn into a thin bamboo aisle and the 61 courtyard.
 at(villa);villa61(C,villa,393,391)
 roots(villa,385,181,-29)
 glow(villa-45,323,128,79,'#ffe6a2',.31)
 thicket(g,reed-410,434,441,1);thicket(g,reed+381,433,490,-1)
 for(let d of [-1,1])for(let j=0;j<7;j++){
   const x=reed+d*(189+j*45)
   bush(g,x,427+R(-16,14),64,R(35,87),.73)
   if(j%2)bloom(g,x,435,42,48,white,30)
 }
 // At Jingyuan the lawn opens out, leaving room for a kite in the sky.
 at(quad);jingYuan(C,quad+83,377,691)
 for(let d of [-1,1]){
   for(let j=0;j<9;j++)bush(g,quad+83+d*(65+j*42),385,43,R(16,33))
   bush(g,quad+d*402,462,116,33)
 }
 glow(quad-108,401,321,79,'#ffd079',.31)
 // Keep the same lane visible through the turn between consecutive gardens.
 for(let [a,b] of [[ice,green],[green,vine],[vine,pineGate],[pineGate,reed],[reed,quad]]){
    const x=(a+b)*.5
    for(let d of [-1,1]){
       let P=at(x)
       tree(x+d*104,420,29,440,d*89,true,false)
       for(let j=0;j<8;j++)leafMass(x+d*105+R(-98,117),R(13,160),R(72,131),R(46,94),P.dark,P.leaf,.98)
       bush(g,x+d*69,454,114,71)
    }
 }
}


function midstory(g,K){
 const {C,here,at,R,p,u,meadow,leafMass,tree,glow,mix,bankStone,pond,rect,grad,one,line,dab}=g
 const ice=K('Y66'),green=K('Y00'),vine=K('Y54'),pineGate=K('Y57'),reed=K('Y61'),quad=K('J01')
 for(const [cx,w,b,j] of [[ice-310,136,506,0],[ice+379,181,498,0],[green+328,141,506,1],[vine-320,177,497,2],
    [vine+359,109,510,2],[pineGate-318,168,508,2],[pineGate+314,153,506,2],[reed-351,118,513,3],
    [reed+311,115,506,3],[quad-335,186,509,1],[quad+402,143,506,1]]){
    let P=at(cx)
    for(let k=0;k<6;k++)bankStone(cx+R(-w,w),b,R(24,64),R(9,31),.67)
    bush(g,cx,b+6,w,R(35,74),.77)
    bloom(g,cx,b,w,48,[rose,white,violet,white][j],74)
 }
 // Vertical elements pass between the camera and several courts.
 for(let i=0;i<6;i++){
    const x=[ice,green,vine,pineGate,reed,quad][i]+(i%2?556:-542)
    let P=at(x)
    tree(x,517,R(32,50),545,R(-60,80),true,false)
    for(let j=0;j<11;j++)leafMass(x+R(-111,105),R(4,117),R(45,121),R(33,88),P.dark,mix(P.fresh,P.leaf,.7),.97)
    bush(g,x,515,145,68,.5)
 }
 // Wisteria above the nearer path, in counterpoint to the more distant arbor.
 const P=at(vine)
 for(let j=0;j<55;j++){
    const x=vine-380+R(-243,214),y=63+.001*(x-vine+370)**2+R(-13,40)
    const l=R(42,118)
    line(P.dark,1.6,[x,y-108,x+7,y+l])
    for(let a=0;a<l;a+=2.1)dab(x+R(-11,11)*(1-a/l)+4*cos(a*.04),y+a,R(2,6),R(2,5),-.61,one(violet),R(.44,.97))
 }
 for(let d of [-1,1])thicket(g,reed+d*493,502,591,-d)
}
function trunks(g,K){
 const {C,here,width,R,p,u,mix,dab,tree,meadow,at,leafMass,bankStone,glow,rect,one,line,clump,cascade}=g
 const gaps=[['Y66',485],['Y00',529],['Y54',496],['Y57',511],['Y61',422],['J01',537],['R01',465],['H01',548]]
 const clearings=gaps.map(([id,w])=>[K(id),w])
 const world=x=>x-here(0)+640,base=x=>ground(world(x))-35
 const start=here(6)-1481,finish=K('S01')-608
 for(let x=start;x<finish;x+=18){
   const z=base(x),P=at(x),dist=min(...clearings.map(([b,w])=>abs(b-x)-w))
   const shadow=smooth(-50,225,dist)*smooth(start,start+387,x)
   if(dist>25)rect(P.dark,x,z-shadow*86,20,shadow*86+7)
   if(shadow>.31&&p(.53))bankStone(x,z+9,R(34,73),R(29,72)*shadow,.76)
   meadow(x,z+8,R(26,57),R(38,103)*shadow+R(6,19),u(),p(.57)?1:2)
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
     if((id==='Y00'&&d===1)||(id==='Y61')||(id==='Y54'&&d===-1))continue
     const x=center+d*(w+59),P=at(x),z=base(x)
     tree(x,z,R(46,66),632,d*(i%2?68:-45),true,false)
     for(let k=0;k<21;k++){
       const a=x+R(-194,192),h=R(-36,id==='J01'?29:81)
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
