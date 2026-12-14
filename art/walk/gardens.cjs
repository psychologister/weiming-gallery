'use strict'
// Yan Nan Garden, north shore residences and the museum. The ground line
// remains the same through these scenes. Trees mask the turns on each route.
const {villa54,hall56,gate57}=require('./yannan-neighbors.cjs')
const {ground,step,gardenX,smooth}=require('../../walk/route.js')
const {historyMuseum}=require('./history.cjs')
const {yannanHome}=require('./yannan.cjs')
const {campusRed}=require('./campus-red.cjs')
const {abs,sin,cos,min,max,round}=Math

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


// A continuous paved walk with forks behind the shrubberies. Its width follows
// the individual lanes, with grain and dappled sunlight clipped to their edges.
function path(g,ox,segs,w,col){
 const {C,at,R,one,dab,poly,mix}=g
 const P=at(ox+segs[0])
 C.save()
 const stroke=(color,width)=>{
   C.beginPath();C.moveTo(ox+segs[0],segs[1])
   for(let j=2;j<segs.length;j+=6)C.bezierCurveTo(ox+segs[j],segs[j+1],ox+segs[j+2],segs[j+3],ox+segs[j+4],segs[j+5])
   C.lineWidth=width;C.strokeStyle=color;C.lineJoin='round';C.lineCap='round';C.stroke()
 }
 stroke(mix(col,P.ink,.42),w+5);stroke(col,w)
 C.restore()
 let a=segs[0],b=segs[1]
 for(let j=2;j<segs.length;j+=6){
   const [x0,y0,x1,y1,x2,y2]=segs.slice(j,j+6)
   for(let k=0;k<120;k++){
     const t=k/120,s=1-t
     const x=ox+s*s*s*a+3*t*s*s*x0+3*t*t*s*x1+t*t*t*x2
     const y=s*s*s*b+3*t*s*s*y0+3*t*t*s*y1+t*t*t*y2
     dab(x+R(-.28,.28)*w,y+R(-.32,.32)*w,R(.7,6),R(.46,1.3),-.09,one([P.ink,P.tip,'#fff5af',P.mist]),R(.08,.41))
   }
   a=x2;b=y2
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
// Small independent islands of bamboo. Let the gaps between stems show
// glimpses of the next yard as the player walks past.
function bamboo(g,x,y,h,facing){
 const {at,R,line,dab,one,mix}=g,P=at(x)
 for(let k=0;k<9;k++){
   const a=x+R(-61,43),height=h*R(.56,1.15),lean=R(-.26,.31)*height
   const stem=t=>a+lean*t+facing*t*t*32
   for(let i=0;i<9;i++){
     const t=i/9,l=stem(t),top=y-t*height,n=stem(t+1/9)
     line('#3b5535',3.2,[l,top,n,top-height/9])
     line('#b5be5a',1,[l+1,top,n+1,top-height/9])
     line('#213e2c',1.8,[l-2,top,l+3,top])
     if(i<3)continue
     const d=i%2?1:-1,w=R(32,77)
     line(P.dark,1.3,[l,top,l+d*w*.63,top-21,l+d*w,top-25])
     for(let j=0;j<9;j++){
       let u=j*.12
       dab(l+d*(w*u+7),top-27*u+R(-12,8),R(9,21),R(1.4,3.3),d*R(-.9,1.18),one([P.leaf,P.dark,'#456536',mix(P.fresh,'#a9bb45',.6)]),.93)
     }
   }
 }
 bush(g,x,y+8,92,39)
}

module.exports=function returnPath(make){
 const pane=(...a)=>make(...a,'walk')
 pane('orchard',.60,0,543,8171,({C,here,width,at,tree,leafMass,rect,grad,R,one,p,mix,glow,clump,meadow,dab})=>{
   const a=here(6),stop=here(10)
   // Leave an opening high over the centre of each building.
   for(let x=a-694;x<stop-512;x+=R(37,64)){
     const P=at(x),d=abs(x-here(round((x-here(0))/(step*.6))))
     const q=smooth(70,533,d),h=R(134,193)+q*R(50,144)
     rect(P.dark,x,374,81,157)
     leafMass(x,417-h*.5,114,h*.67,mix(P.mist,P.far,.49),P.air,.91)
     leafMass(x,390-h*.36,R(84,131),h*.51,mix(P.mid,P.mist,.4),P.fresh,.87)
     if(q>.5||abs(x-a)<512){
       let off=R(-54,51)
       tree(x,410,R(9,24),h+R(71,106),off,false,true)
     }
     leafMass(x,381,97,R(49,105),mix(P.mid,P.dark,.48),P.leaf,.91)
   }
   const center=here(gardenX/step)
   // Two distant, separate elevations sit between orchard and garden.
   for(let x=center-1745;x<center+1160;x+=51){
     const P=at(x)
     leafMass(x,346,84,R(48,101),mix(P.mid,'#263a28',.25),P.fresh,.91)
   }
   at(center-930);hall56(C,center-930,358,475)
   glow(center-908,321,173,56,'#ffe490',.29)
   at(center-285);villa54(C,center-285,356,282)
   glow(center-244,288,156,119,'#ffdf93',.24)
   for(let dx of [-1240,-657,-103]){
     const x=center+dx,P=at(x)
     tree(x,366,dx===-103?20:31,412,dx===-103?111:-53,false,true)
     leafMass(x,306,86,109,P.mid,P.fresh,.85)
   }
   for(let x=center-1380;x<center+779;x+=39){
     const P=at(x),gap=abs(x-center+910)<54||abs(x-center+240)<48
     if(!gap)leafMass(x,361,48,R(9,43),mix(P.dark,'#464926',.3),P.fresh,.88)
   }
   glow(center-450,243,531,290,'#ffe7a7',.12)
 })
 pane('homes',.78,0,544,1222,g=>{
   const {C,width,here,at,R,p,tree,meadow,leafMass,dab,glow,mix,grad,bench,rect,poly,willow}=g
   const center=here(gardenX/step),garden=here(6),house=center+195,red=here(8)-19,museum=here(9)+41
   const views=[[center-354,1210],[red,377],[museum,427]]
   for(let x=garden-924;x<here(10)-552;x+=39){
     const P=at(x)
     rect(grad(365,536,P.mid,P.leaf,P.dark),x,367,42,174)
   }
   lawn(g,center,-1732,1057,350)
   // Curved sunken walk past the porch. Side lanes appear behind hedges.
   path(g,center,[-1130,357,-1225,409,-802,412,-1116,478,-1355,530,-1477,460,-1720,529],27,'#c2b185')
   path(g,center,[-1132,384,-1031,447,-756,362,-657,416,-492,502,-143,465,26,414],23,'#ccb888')
   path(g,center,[-341,367,-275,399,-59,395,-156,432,-202,449,-289,442,-311,461],19,'#d6c087')
   path(g,center,[197,415,296,459,61,438,81,474,104,512,239,488,258,548],36,'#d9bb8d')
   path(g,center,[91,471,-45,474,-21,433,-124,433],24,'#d9bb8d')
   shade(g,center,370,-1625,904)
   for(const [dx,y,w,h] of [[-1313,371,159,94],[-994,374,119,44],[-828,390,98,62],[-552,373,92,80],[-352,387,102,37],[-151,380,77,29],[-83,398,66,66],[9,389,85,47],[453,398,162,127],[624,444,114,123],[763,413,111,106]]){
     bush(g,center+dx,y,w,h,.62)
   }
   at(center-1450);wall(g,center-1549,436,243)
   at(center+646);wall(g,center+575,445,354)
   for(let [dx,y,w,h,lean] of [[-1348,462,43,443,-107],[-771,419,33,389,77],[548,445,40,480,155],[795,457,48,446,-102]]){
     let x=center+dx,P=at(x)
     tree(x,y,w,h,lean,true,true)
     bush(g,x,y+15,114,77)
   }
   at(center-770);bench(center-887,456,.83)
   at(house)
   yannanHome(C,house,419,510)
   glow(house+14,328,107,109,'#ffc778',.24)
   bamboo(g,center+462,453,203,1)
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
   for(let x=garden-963;x<here(10)-557;x+=R(39,74)){
     if(views.some(([m,w])=>abs(x-m)<w))continue
     const P=at(x)
     if(abs(x-museum)>554&&abs(x-red)>479&&abs(x-house)>429)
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
 pane('walls',.90,0,546,8921,g=>{
   const {C,here,at,R,p,meadow,leafMass,tree,glow,mix,bankStone,pond,rect,grad}=g
   const mid=here(gardenX/step),gate=mid-508,hall=here(9)+21
   at(gate)
   gate57(C,gate,450,403)
   for(const [x,y,w,h] of [[-742,460,129,57],[-621,457,66,31],[-399,463,57,36],[-311,459,64,43],[-224,414,55,24],[29,421,77,30],[365,495,92,64],[605,490,193,110]]){
     bush(g,mid+x,y,w,h,.55)
   }
   path(g,mid,[-510,463,-487,505,-100,473,-217,554],26,'#c4b48a')
   for(let j=0;j<4;j++){
     rect('#615954',gate-58,449+j*5,116,5)
     rect('#c8b896',gate-58,449+j*5,116,3)
   }
   bamboo(g,mid-703,454,248,-1)
   bamboo(g,mid+672,441,286,-1)
   for(const [x,y,w] of [[-912,513,123],[-531,505,101],[-485,524,119],[-106,476,118],[-21,520,142],[439,504,118]]){
     for(let j=0;j<6;j++){at(mid+x);bankStone(mid+x+R(-w*.58,w*.58),y+1,R(18,43),R(16,31),.58)}
     bush(g,mid+x,y,w,R(33,52),.77)
   }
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
 pane('arbours',1,0,545,5124,g=>{
   const {C,here,width,R,p,u,mix,dab,tree,meadow,at,leafMass,bankStone,glow,rect,one,line,clump,cascade}=g
   const centerX=here(gardenX/step)
   const clearings=[[centerX-1158,446],[centerX+35,634],[here(8)-19,446],[here(9)+24,556]]
   const world=x=>x-here(0)+640,base=x=>ground(world(x))-35
   const start=here(6)-1481,finish=here(10)-608
   for(let x=start;x<finish+34;x+=17){
     const z=base(x),P=at(x),dist=min(...clearings.map(([b,w])=>abs(b-x)-w))
     if(dist<0)continue
     const thick=smooth(0,293,dist)*smooth(start,start+478,x)
     rect(P.dark,x,z-thick*109,18,thick*109+8)
     if(thick>.23&&p(.48))bankStone(x,z+9,R(34,73),R(25,66)*thick,.76)
     meadow(x,z+7,R(35,71),R(38,92)*thick+10,u(),p(.57)?1:2)
   }
   for(let x=start+112;x<finish;x+=R(84,157)){
     const dist=min(...clearings.map(([b,w])=>abs(b-x)-w))
     if(dist<85)continue
     const P=at(x),z=base(x)
     tree(x,z,R(22,51),R(464,659),R(-113,143),true,true)
     for(let i=0;i<7;i++){
       const a=x+R(-143,161)
       leafMass(a,R(-14,57),R(67,126),R(48,92),P.dark,mix(P.leaf,P.fresh,R(.12,.69)),.92)
       meadow(a,base(a)+7,93,R(37,125),R(.12,.87),2)
     }
   }
   for(let j=0;j<4;j++){
     const [center,w]=clearings[j]
     for(let d of [-1,1]){
       const x=center+d*(w+(j===1&&d===-1?63:j===2?98:32)),P=at(x),z=base(x)
       // Branches lean away from the eaves nearest the museum.
       tree(x,z,R(47,69),636,(j===3||j===2||j===0?1:-1)*d*R(33,112),true,false)
       for(let k=0;k<24;k++){
         let a=x+R(-213,212),h=R(-34,67)
         const shade=mix(P.ink,P.dark,R(.15,.89))
         leafMass(a,h,R(66,131),R(49,99),shade,mix(P.leaf,P.fresh,R(.09,.78)),.96)
       }
       for(let k=0;k<14;k++){
         const a=x+(j===3?d*39:0)+R(-129,167)
         meadow(a,base(a)+10,R(40,85),R(35,96),u(),p(.55)?2:1)
       }
     }
     for(let x=center-w;x<center+w;x+=R(19,38)){
        const P=at(x),gap=abs(x-center),h=base(x)
        const open=j===0?abs(x-center+113)<115:j===1?abs(x-center-206)<84||abs(x-center+246)<61:j===2?abs(gap-195)<61:abs(x-center+114)<86
        if(!open)meadow(x,h+8,R(23,48),R(11,29),R(.33,.96),1)
     }
   }
 })
 pane('herbs',1.2,540,180,5547,({width,here,R,u,p,mix,at,meadow,bankStone,clump,dab})=>{
   for(let x=here(6)-161;x<width+140;x+=R(29,56)){
     const P=at(x),b=728+11*sin(.012*x)+9*sin(.024*x)
     clump(x,b,114,64,mix(P.ink,P.dark,u()))
     if(p(.25))bankStone(x,b,R(36,82),R(43,87),.86)
     meadow(x,b+7,R(62,133),R(71,111),R(.17,.82),p(.72)?2:1)
   }
 })
}
