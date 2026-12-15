'use strict'
// Second teaching building, museum pond and Jingyuan lawn.
// Only the understorey and the path carry through from one place to the next.
const {secondHall}=require('./campus.cjs')
const {historyMuseum}=require('./history.cjs')
const {jingYuan}=require('./courtyard-elevations.cjs')
const {ground,smooth,clamp}=require('../../walk/route.js')
const {sin,cos,abs}=Math
module.exports=function build(plane){
 plane('garden',.6,0,548,5423,({end,here,at,leafMass,R,clump,willow,tree,mix,poly,grad,rect,dab,glow})=>{
   const gallery=here(1),lawn=here(2)
   let P=at(gallery)
   rect(grad(297,428,P.mist,P.far,P.air),0,306,end-358,127)
   for(let x=0;x<end+33;x+=R(29,59)){
     P=at(x)
     const y=R(161,289)+55*(1-smooth(80,380,Math.min(abs(x-gallery),abs(x-lawn))))
     const edge=Math.min(x,end-354)
     leafMass(edge,y,R(77,126),R(78,123),mix(P.far,P.mist,R(.15,.82)),P.air,.85)
     leafMass(edge,y+120,R(68,130),R(55,108),mix(P.mid,P.mist,R(.24,.72)),P.fresh,.92)
   }
   for(let x=-56;x<end-56;x+=R(87,148)){
     P=at(x)
     if(Math.min(abs(x-gallery),abs(x-lawn))>293 && x<end-355)tree(x,405,R(12,38),R(255,460),R(-127,88),false,true)
   }
   glow(gallery-85,209,365,246,at(gallery).air,.53)
   glow(lawn+80,174,412,218,at(lawn).air,.59)
   for(let x=-35;x<end-391;x+=67){
     P=at(x)
     rect(grad(374,480,P.fresh,P.mid,P.dark),x,377,68,108)
     leafMass(x,397,100,R(15,51),mix(P.dark,P.mid,.65),P.lime,.84)
   }
 })
 plane('campus',.78,0,460,9154,({C,here,at,R,leafMass,glow,mix,tree,rect,dab,end,meadow,poly,willow})=>{
   const school=here(0)+23,hall=here(1)+60,quad=here(2)-28
   let P=at(school)
   secondHall(C,school,423,922)
   glow(school+155,216,154,172,'#ffe1b5',.21)
   for(let z of [-455,-404,409,462]){
     const x=school+z
     tree(x,428,R(11,29),R(240,348),z<0?-66:87,false,true)
     leafMass(x,388,108,R(51,102),mix(P.dark,P.mid,.8),P.fresh,.96)
   }
   P=at(hall)
   historyMuseum(C,hall,393,708)
   glow(hall+124,284,174,91,'#ffecbb',.2)
   for(const [x,w,h] of [[hall-418,108,229],[hall-355,68,177],[hall+334,78,144],[hall+394,148,284]]){
     willow(x,393,w,h,mix(P.mid,P.dark,.4),P.fresh)
   }
   P=at(quad)
   jingYuan(C,quad,418,691)
   glow(quad+120,283,237,147,'#ffcb86',.16)
   for(const d of [-1,1]){
     for(let j=0;j<6;j++){
       const x=quad+d*(228+j*36)
       leafMass(x,410-j*10,74,41+j*11,mix(P.mid,P.dark,.26),P.fresh,.94)
       if(j===4)tree(x,421,22,307,d*73,false,true)
     }
   }
   for(let x=0;x<end-370;x+=R(38,72)){
     P=at(x)
     if(abs(x-quad)<355||abs(x-school)<395||abs(x-hall)<390)continue
     tree(x,428,R(18,37),R(314,497),R(-92,115),false,true)
     leafMass(x,428-R(27,85),R(60,115),R(51,100),mix(P.mid,P.dark,.55),P.fresh,.97)
     meadow(x,429,85,R(44,77),R(.12,.68))
   }
   at(end-332)
   willow(end-332,417,92,181,P.mid,P.fresh)
 })
 plane('court', .9,288,248,785,({C,end,at,here,R,mix,poly,rect,dab,meadow,bench,bankStone,leafMass,grad,glow,clump,u,pond,line})=>{
   const hall=here(1)+21,quad=here(2)-27,school=here(0)+34
   // Retain the exact random sequence of the museum bank. A stone edge
   // and planted shoulder take the place of the old transparent overlap.
   C.save();C.beginPath();C.moveTo(0,0);C.lineTo(end-502,0);C.lineTo(end-421,398)
   C.lineTo(end-367,445);C.lineTo(end-285,494);C.lineTo(end-239,542)
   C.lineTo(0,542);C.closePath();C.clip()
   for(let x=-16;x<end+47;x+=14){
     const P=at(x),k=smooth(end-205,end+64,x)
     const sun=1-smooth(44,407,Math.min(abs(x-school),abs(x-quad)))
     if(abs(x-hall)<533)continue
     rect(mix(P.leaf,P.lime,sun*.8),x,413+k*46,15,124)
     if(x<end-240){
       let color=mix(P.stone,P.air,.36+.26*sun)
       rect(color,x,421,16,13)
       rect(P.shade,x,433,16,5)
     }
     if(abs(x-quad)<155||abs(x-school)<182)rect(mix(P.stone,P.air,.4),x,417,15,108)
     for(let j=0;j<27;j++)dab(x+R(-16,54),R(433+k*43,509),R(4,33),R(.57,2.4),-.013,j%2?P.ink:P.tip,R(.13,.35))
   }
   // The doors open onto grass. Keep the centre open between two hedges.
   const P=at(quad)
   const grass=grad(409,509,'#4b672d','#a4ab4b','#dad376','#78903d','#485b30')
   poly(grass,[quad-353,414,quad+359,414,quad+412,508,quad-392,509])
   glow(quad-32,449,292,67,'#fff4a1',.33)
   for(let j=0;j<1350;j++){
     const x=quad+345*sin(j*1.743), y=420+82*(.5+.5*cos(j*.7281))
     dab(x,y,2+6*(1+sin(j*3)),.74,.022,j%3?P.tip:P.dark,.21,1)
   }
   poly('#caba8e',[quad-25,415,quad+25,415,quad+47,509,quad-47,509])
   for(let i=1;i<8;i++){
     const w=24+i*2.75
     line(P.shade,1,[quad-w,416+i*11,quad+w,416+i*11],.47)
   }
   for(let x=1;x<end-48;x+=R(33,67)){
     const P=at(x), around=Math.min(abs(x-school),abs(x-quad),abs(x-hall))
     if(abs(x-quad)<117||abs(x-school)<179||abs(x-hall)<480)continue
     if(around>337)leafMass(x,438,R(41,99),R(41,136),P.dark,mix(P.leaf,P.fresh,u()),.95)
     meadow(x,455,63,R(29,75),R(.07,.71),1)
     if(u()<.4)bankStone(x,457,R(23,54),R(11,28),.75)
   }
   for(let x=-31;x<end+29;x+=R(10,26)){
     at(x)
     if(abs(x-hall)<470){
       bankStone(x,504,R(24,53),R(14,23),.56)
       if(u()<.67)meadow(x,499,R(20,48),R(14,27),u(),2)
     }else if(abs(x-quad)>142&&abs(x-school)>156)meadow(x,488,R(20,48),R(12,39),u(),2)
     if(x>end-330)bankStone(x,495,R(24,69),R(43,99),.48)
   }
   for(const [center,wide] of [[school,153],[quad,47]]){
     const col=at(center)
     for(let j=0;j<4;j++){
       const reach=wide+j*9
       rect(mix(col.rock,col.stone,.49),center-reach,437+j*12,reach*2,4)
       rect(mix(col.stone,col.air,.5),center-reach,436+j*12,reach*2,1.7)
     }
     for(const d of [-1,1])for(let k=0;k<7;k++){
       const a=center+d*(wide+R(-9,51))
       meadow(a,R(453,488),R(23,49),R(17,35),R(.23,.72),2)
     }
   }
   at(hall)
   for(const [x,y,s] of [[-371,449,.85],[-228,470,.75],[-163,435,.45],[42,476,.39],[257,444,.72],[365,471,1.05]])pond(hall+x,y,s)
   at(school-292);bench(school-279,481,1.03)
   at(quad+254);bench(quad+254,479,.88)
   C.restore()
   for(let x=end-523;x<end-216;x+=23){
     const P=at(x),t=smooth(end-497,end-204,x)
     const y=425+79*t
     leafMass(x,y,64,67-53*t,P.dark,P.fresh,.94)
     bankStone(x,503,R(45,75),84-67*t,.56)
     meadow(x,497,41,33-14*t,R(.34,.84),1)
   }
 })
 plane('lane',1,0,720,3212,({end,C,at,here,R,p,mix,poly,rect,tree,leafMass,meadow,dab,oval,clump,glow,bankStone,one,cascade,flowers})=>{
   const h=x=>ground(x-end)
   const edge=x=>h(x)-63*(1-smooth(end-661,end,x))
   const low=x=>h(x)+85*(1-smooth(end-458,end+32,x))+8
   const strip=(x,w,a,b,col)=>poly(col,[x,a(x),x+w,a(x+w),x+w,b(x+w),x,b(x)])
   for(let x=-3;x<end;x+=9){
     const P=at(x)
     strip(x,10,z=>edge(z)-7,z=>low(z)+10,P.dark)
     if(x<end-113)strip(x,11,low,z=>z<end-440?724:low(z)+116*(1-smooth(end-425,end-94,z)),P.leaf)
   }
   C.save()
   C.beginPath();C.moveTo(0,edge(0))
   for(let x=0;x<=end;x+=8)C.lineTo(x,edge(x))
   for(let x=end;x>=0;x-=8)C.lineTo(x,low(x))
   C.closePath();C.clip()
   for(let j=0;j<4;j++){
     const y=(x,row)=>edge(x)+(low(x)-edge(x))*row/4
     for(let x=-95;x<end;x+=R(88,159)){
       const P=at(x),z=1-smooth(91,621,Math.min(abs(x-686),abs(x-here(1)-32),abs(x-here(2)+64)))
       const lit=mix(P.stone,P.sun,.33)
       const color=mix(P.shade,lit,.19+.54*z+R(-.05,.10))
       strip(x-1,171,t=>y(t,j),t=>y(t,j+1),color)
       strip(x,2,t=>y(t,j),t=>y(t,j+1),mix(P.rock,color,.3))
       strip(x+2,168,t=>y(t,j),t=>y(t,j)+1.43,mix(P.air,color,.6))
     }
   }
   for(let x=0;x<end;x+=R(37,94)){
     let P=at(x),y=h(x)
     if(p(.53))poly(P.ink,[x-47,y-154,x+21,y-117,x+149,y+104,x+118,y+104],.21)
     if(p(.6))glow(x,y+R(-40,32),R(66,179),R(15,68),P.tip,.25)
     for(let j=0;j<52;j++){
       let a=x+R(-73,87),b=y+R(-76,92)
       clump(a,b,R(3,39),R(1.23,6.8),j%3===0?P.tip:P.ink,.48,R(.07,.28))
     }
   }
   for(let j=0;j<1140;j++){
      const x=R(0,end),P=at(x)
      dab(x,h(x)+R(-68,80),R(1.5,7.6),R(.61,2.92),R(-3,1.8),one([P.air,P.tip,P.lime,P.fresh,P.ink]),.68)
   }
   C.restore()
   const stands=[[75,62,-38],[151,25,146],[1157,63,-87],[1303,35,117],[1590,51,-113],[1730,33,72],[1930,71,-41],[2174,59,-39],[2240,19,-66],[3342,54,-51],[3442,34,156],[3761,55,-129],[3880,51,65],[4122,43,-9],[4358,59,82],[4470,28,-112],[5428,54,96],[5590,71,-135],[5725,41,110],[5997,51,22],[6268,33,-91]]
   for(const [x,w,l] of stands){
     const P=at(x),y=edge(x)+3
     tree(x,y,w,605,l,true,true)
     for(let j=0;j<13;j++){
       const a=x+R(-239,211),b=R(-64,71)
       leafMass(a,b,R(64,151),R(38,107),mix(P.ink,P.dark,R(0,1)),mix(P.leaf,P.fresh,.57),.93)
     }
     if(x===2174||x===3342||x===5997)for(let j=0;j<5;j++)cascade(x+R(-149,96),-21,56,R(181,332),P.ink,P.fresh)
     for(let j=0;j<12;j++){
       const a=x+R(-154,166)
       meadow(a,edge(a)+12,R(44,96),R(23,110),R(.12,.81),p(.54)?2:0)
     }
   }
   for(let x=11;x<end-136;x+=R(13,37)){
     const P=at(x),f=1-smooth(end-491,end-90,x)
     if(x>end-500)bankStone(x,low(x)+121*f,R(33,96),116*f+21,.58)
     meadow(x,low(x)+R(15,37),R(26,74),R(19,45),R(.21,.96),p(.67)?1:0)
   }
   // Blue-violet wisteria clusters fall between the balcony and courtyard.
   const shade=at(100)
   for(const origin of [114,231,1033,1096]){
     for(let i=0;i<12;i++){
       const x=origin+R(-38,56),y=R(38,123),l=R(14,77)
       for(let j=0;j<l;j+=4){
         const f=1-j/l
         for(let k=0;k<3;k++)dab(x+f*R(-8,8),y+j,2+f*R(1,5),R(.8,2.7),R(-1.8,2.4),one(['#aaa2ee','#7463a9','#d0b3fa',shade.ink]),R(.44,.96))
       }
     }
   }
   // The promenade narrows to a continuous stone sill. Keep plants behind the toe line.
   for(let x=end-271;x<end;x+=65){
     const P=at(x),nx=Math.min(end+5,x+65),base=h(x)-1,nb=h(nx)-1
     poly(P.rock,[x,base,nx,nb,nx,nb+12,x,base+13])
     poly(P.stone,[x,base+3,x+3,base-2,nx-3,nb-2,nx,nb+2,nx-3,nb+4,x+4,base+4])
     dab(x+17,base,17,.95,-.025,P.tip,.9)
   }
 })
 plane('border',1.2,528,192,1384,({end,at,R,p,one,meadow,bankStone,leafMass,mix,dab})=>{
   for(let x=-30;x<end-14;x+=R(21,51)){
     const P=at(x),b=.61+.39*sin(x*.019),h=1-smooth(end-710,end-130,x)
     const y=729-30*b
     if(p(.33))bankStone(x,y,R(46,103),R(45,94),.63)
     meadow(x,738,R(66,159),R(64,105)+h*b*55,R(.16,.8),p(.53)?1:2)
     if(b>.6)leafMass(x,748,R(48,87),R(46,100),P.ink,P.leaf,.81)
   }
   for(let x=end-59;x<end+95;x+=37){at(x);bankStone(x,743,69,91,.61);meadow(x,734,96,120,R(.1,.72),1)}
 })
}
