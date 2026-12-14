'use strict'
// Yan Nan Garden, north shore residences and the museum. The ground line
// remains the same through these scenes. Trees mask the turns on each route.
const {ground,step,length,smooth}=require('../../walk/route.js')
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

// Two stone monuments near the northwestern entrance, under the trees.
function stele(g,x,y,s){
 const {rect,poly,line,oval,local,dab,at,R,mix}=g
 const P=at(x)
 local(x,y,s,s,()=>{
    const deep='#655d58',face='#b6a58d',shade='#968876',edge='#eed5a9'
    rect(deep,-46,-8,92,9);rect(face,-45,-11,89,5)
    poly(shade,[-34,-10,-38,-19,-27,-31,-9,-38,22,-33,35,-21,40,-9])
    oval(shade,37,-18,16,8,-.15);oval(deep,43,-19,1.82,1.7)
    line(deep,2.2,[-36,-18,0,-12,32,-19])
    rect(deep,-31,-41,62,13);rect(edge,-30,-40,59,3)
    rect(deep,-25,-157,50,116);rect(face,-23,-155,42,112)
    rect(edge,15,-152,4,109);rect(shade,-20,-151,4,106)
    poly(deep,[-32,-147,-32,-168,-27,-179,-17,-182,-14,-188,-6,-192,8,-192,22,-181,31,-177,33,-154,27,-147])
    for(let d of [-1,1]){
      for(let i=0;i<6;i++){
        let a=d*(19+4*sin(i*1.8)),b=-156-5*i
        oval(i%2?shade:face,a,b,8,6,-.78*d)
        dab(a+2,b-2,4,1,-.6*d,edge,.87)
      }
    }
    rect(face,-10,-183,20,31);rect(shade,-7,-181,14,27)
    for(let i=-2;i<=2;i++)for(let j=0;j<16;j++)
      dab(5*i,-139+j*5.1,R(.5,2),R(.5,1.5),-.2,deep,R(.23,.52))
    for(let i=0;i<27;i++)dab(R(-23,22),R(-170,-31),R(2,9),R(.6,3),-.53,P.ink,.19)
 },0)
}
function green(g,cx,w,y,tone,style){
 const {rect,poly,oval,grad,at,R,p,mix,one,glow,dab,clump}=g,P=at(cx)
 const grass=style==='museum'?['#79824a','#b0aa55','#9d9a48','#576246']:['#748343','#c4c65a','#8ea342','#4b5835']
 rect(grad(y,538,...grass),cx-w,y,2*w,540-y)
 for(let i=0;i<1920;i++){
   let x=cx+R(-w,w),v=R(y+3,533),sz=R(2,36)
   dab(x,v,sz,R(.51,2.33),-.034,one([P.dark,P.fresh,'#e3d569','#738337',P.sun]),R(.15,.52))
 }
 for(let k=0;k<26;k++){
   const d=k%2?1:-1,o=R(.45,1.11)*w*d
   clump(cx+o,R(y+17,524),R(76,146),R(6,21),P.dark,.63,R(.12,.36))
 }
 if(style==='garden'){
   // An old exposed-aggregate path bends between two lawns.
   const pathY=u=>359+173*u,pathX=u=>cx+167*sin(5.8*u-.47)
   for(let j=0;j<57;j++){
     const a=j/57,b=(j+1)/57,wa=24+67*a,wb=24+67*b
     const l=pathX(a),r=pathX(b)
     poly(tone,[l-wa,pathY(a),l+wa,pathY(a),r+wb,pathY(b)+1.5,r-wb,pathY(b)+1.5])
     for(let i=0;i<26;i++)dab(l+R(-wa,wa),pathY(a),R(1,3),R(.33,1.15),.012,one([P.ink,P.tip,P.bark]),.33)
   }
 }else if(style==='house'){
   for(let j=0;j<5;j++){
     const x=cx+14*sin(j*1.8),b=425+j*22
     oval(P.rock,x,b+2,39+j*4.9,8)
     oval(tone,x,b,39+j*4.9,7.5);dab(x+9,b-4,21,.86,-.08,P.tip,.61)
   }
 }else{
   const shifts=style==='museum'?[-137]:[-198,198]
   for(const dx of shifts){
     const w=style==='museum'?83:42,x=cx+dx
     rect(tone,x-w,y,w*2,541-y)
     for(let j=y;j<537;j+=16){
       rect(P.rock,x-w,j,2*w,1,.45);rect(P.white,x-w,j+1,2*w,1,.44)
       for(let i=0;i<11;i++)dab(x+R(-w,w),j+R(2,13),R(2,13),1,-.14,one([P.ink,P.tip]),.31)
     }
   }
 }
 glow(cx+64,462,274,71,'#ffea89',.34)
 for(let i=0;i<12;i++){
   let x=cx+R(-w,w),v=R(430,520),d=R(118,277)
   poly(P.ink,[x,v,x+10,v,x+d,v+35,x+d-39,v+33],.095)
 }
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
   // A solid shrub line along the bend behind the two tablets.
   for(let x=a-452;x<a+444;x+=37){
     const P=at(x)
     leafMass(x,362,69,R(45,116),mix(P.mid,P.dark,.3),mix(P.leaf,P.fresh,.53),.9)
     if(x<a-169||x>a+113)tree(x,372,R(11,19),R(252,349),R(-122,102),false,false)
   }
   glow(a-30,250,364,259,'#fff3af',.42)
 })
 pane('homes',.78,0,544,1222,g=>{
   const {C,width,here,at,R,p,tree,meadow,leafMass,dab,glow,mix,grad,bench,rect,poly,willow}=g
   const garden=here(6),house=here(7)+34,red=here(8)-19,museum=here(9)+24
   const views=[[garden,419],[house,321],[red,377],[museum,427]]
   // The gardens sit on a low bank. Each has its own lawn and path.
   for(let x=garden-924;x<here(10)-552;x+=39){
     const P=at(x)
     rect(grad(365,536,P.mid,P.leaf,P.dark),x,367,42,174)
   }
   green(g,garden,579,358,'#c8ac84','garden')
   green(g,house,546,403,'#c5b493','house')
   green(g,red,555,398,'#ab8372','red')
   green(g,museum,562,408,'#b59386','museum')
   at(garden)
   wall(g,garden-562,419,238)
   wall(g,garden+199,413,322)
   for(const [dx,h] of [[-263,.99],[-144,.925]])stele(g,garden+dx,435,h)
   at(garden+219);bench(garden+219,454,.88)
   at(house)
   yannanHome(C,house,418,575)
   glow(house+14,328,107,109,'#ffc778',.26)
   at(red)
   campusRed(C,red,418,700)
   glow(red-145,273,169,132,'#ffab57',.17)
   for(let x=garden-963;x<here(10)-557;x+=R(39,74)){
     if(views.some(([m,w])=>abs(x-m)<w))continue
     const P=at(x)
     if(abs(x-museum)>554&&abs(x-red)>479&&abs(x-house)>429)
       tree(x,438,R(14,49),R(291,514),R(-114,118),false,true)
     leafMass(x,R(291,405),R(62,118),R(82,143),mix(P.mid,P.dark,R(.2,.83)),P.fresh,.94)
     leafMass(x,432,102,R(58,105),P.dark,P.leaf,.9)
     meadow(x,478,77,R(33,86),R(.28,.84),1)
   }
   for(const [cx,reach] of views){
     for(const d of [-1,1])for(let j=0;j<12;j++){
       const x=cx+d*(reach+(cx===museum?82:cx===red?55:0)+R(-48,157)),P=at(x)
       meadow(x,R(445,505),R(54,118),R(41,103),R(.17,.88),p(.4)?2:1)
     }
   }
   // Keep both ends of the long roof and the lower side entrance in view.
   at(museum)
   historyMuseum(C,museum,415,760)
   glow(museum+87,280,177,125,'#ffdfaa',.13)
   // A low shrub beneath the recess links the two residential wings.
   for(let j=-5;j<6;j++){
     const x=red+15*j,P=at(x)
     leafMass(x,422,R(26,46),R(13,29),mix(P.dark,P.mid,.44),mix(P.fresh,P.leaf,.83),.91)
     meadow(x,441,31,18,.81,1)
   }
   for(const d of [-1,1]){
     const x=garden+479*d,P=at(x)
     tree(x,424,d===1?40:28,d===1?331:387,-d*104,true,false)
     for(let k=0;k<13;k++)leafMass(x+R(-153,156),R(51,167),R(65,126),R(51,95),mix(P.mid,P.leaf,.72),mix(P.fresh,P.tip,.27),.95)
   }
 })
 pane('arbours',1,0,545,5124,g=>{
   const {C,here,width,R,p,u,mix,dab,tree,meadow,at,leafMass,bankStone,glow,rect,one,line,clump,cascade}=g
   const clearings=[[here(6),488],[here(7)+34,375],[here(8)-19,446],[here(9)+24,556]]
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
       const x=center+d*(w+32),P=at(x),z=base(x)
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
        const open=j===0?abs(x-center+113)<115:j===1?gap<99:j===2?abs(gap-195)<61:abs(x-center+114)<86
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
