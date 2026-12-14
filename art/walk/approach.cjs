'use strict'
// Second teaching building to jetty. Each layer ends on an actual contour,
// with a stone embankment and two solid branches stepping into the lake.
const {secondHall}=require('./campus.cjs')
const {ground,smooth,clamp}=require('../../walk/route.js')
const {sin,cos,abs}=Math
module.exports=function build(plane){
 plane('garden',.6,0,548,5423,({end,here,at,leafMass,R,clump,willow,tree,mix,poly,grad,rect,dab,glow})=>{
   for(let x=-49;x<end-385;x+=R(37,67)){
     const P=at(x)
     const y=R(165,262)
     leafMass(x,y,R(87,145),R(91,122),mix(P.far,P.mist,.55),P.air,.92)
     leafMass(x,y+133,R(101,138),R(66,138),mix(P.mid,P.mist,.45),P.fresh,.86)
     leafMass(x,395,115,R(41,97),P.mid,P.fresh,.95)
   }
 })
 plane('campus',.78,0,460,9154,({C,here,at,R,leafMass,glow,mix,tree,rect,dab,end,meadow,poly,willow})=>{
   const school=here(0)+23
   let P=at(school)
   secondHall(C,school,423,922)
   glow(school+155,216,154,172,'#ffe1b5',.21)
   for(let z of [-455,-404,409,462]){
     const x=school+z
     tree(x,428,R(11,29),R(240,348),z<0?-66:87,false,true)
     leafMass(x,388,108,R(51,102),mix(P.dark,P.mid,.8),P.fresh,.96)
   }
   for(let x=0;x<end-370;x+=R(48,86)){
     if(abs(x-school)<399)continue
     P=at(x)
     tree(x,428,R(18,37),R(314,497),R(-92,115),false,true)
     leafMass(x,428-R(27,85),R(60,115),R(51,100),mix(P.mid,P.dark,.55),P.fresh,.97)
     meadow(x,429,85,R(44,77),R(.12,.68))
   }
   at(end-310)
   willow(end-310,418,101,171,P.mid,P.fresh)
 })
 plane('court',.9,248,300,785,({end,at,here,R,mix,poly,rect,dab,meadow,bench,bankStone,leafMass,grad,glow,clump,u})=>{
   const school=here(0)+34
   for(let x=-16;x<end-271;x+=14){
     const P=at(x),k=smooth(end-805,end-280,x)
     const sun=1-smooth(44,407,abs(x-school))
     rect(mix(P.leaf,P.lime,sun*.8),x,413+k*69,15,126-k*75)
     if(x<end-825){
       rect(mix(P.stone,P.air,.36+.26*sun),x,421,16,13)
       rect(P.shade,x,433,16,5)
     }
     if(abs(x-school)<182)rect(mix(P.stone,P.air,.4),x,417,15,108)
     for(let j=0;j<26;j++)dab(x+R(-16,27),R(433+k*56,503),R(4,33),R(.57,2.4),-.013,j%2?P.ink:P.tip,R(.13,.35))
   }
   for(let x=-10;x<end-239;x+=R(24,48)){
     const P=at(x),k=smooth(end-746,end-236,x)
     if(abs(x-school)<179)continue
     if(abs(x-school)>337)leafMass(x,432+k*48,R(53,107),R(58,116)*(1-k)+16,P.dark,mix(P.leaf,P.fresh,u()),.95)
     if(x>end-738)bankStone(x,504,R(39,86),R(24,89)*(1-k)+5,.48)
     meadow(x,459+k*45,64,R(36,76)*(1-k)+12,R(.07,.71),1)
     meadow(x,492+k*9,R(35,88),R(30,70)*(1-k)+11,u(),2)
   }
   const col=at(school)
   for(let j=0;j<4;j++){
     const reach=153+j*9
     rect(mix(col.rock,col.stone,.49),school-reach,437+j*12,reach*2,4)
     rect(mix(col.stone,col.air,.5),school-reach,436+j*12,reach*2,1.7)
   }
   for(const d of [-1,1])for(let k=0;k<7;k++){
     const a=school+d*(153+R(-9,51))
     meadow(a,R(453,488),R(23,49),R(17,35),R(.23,.72),2)
   }
   at(school-292);bench(school-279,481,1.03)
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
       const P=at(x),z=1-smooth(91,621,abs(x-686))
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
   for(let j=0;j<468;j++){
      const x=R(0,end),P=at(x)
      dab(x,h(x)+R(-68,80),R(1.5,7.6),R(.61,2.92),R(-3,1.8),one([P.air,P.tip,P.lime,P.fresh,P.ink]),.68)
   }
   C.restore()
   const stands=[[75,62,-38],[151,25,146],[1157,63,-87],[1303,35,117],[1490,51,-113],[1625,33,72],[1816,66,-60],[1948,38,79]]
   for(const [x,w,l] of stands){
     const P=at(x),y=edge(x)+3
     tree(x,y,w,605,l,true,true)
     for(let j=0;j<13;j++){
       const a=x+R(-239,211),b=R(-64,71)
       leafMass(a,b,R(64,151),R(38,107),mix(P.ink,P.dark,R(0,1)),mix(P.leaf,P.fresh,.57),.93)
     }
     if(x===1816)for(let j=0;j<5;j++)cascade(x+R(-149,96),-21,56,R(181,332),P.ink,P.fresh)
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
