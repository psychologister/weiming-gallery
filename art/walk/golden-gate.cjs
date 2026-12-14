'use strict'
// A band of ginkgos follows the last crescent of the lake. The middle bay
// stays open to a strip of evening sky. All positions are relative to the
// centre of the gate, so the façade and the lamps never drift apart.
const {westGate}=require('./campus.cjs')
const {sideGate}=require('./sidegate.cjs')
const {ground,smooth,length,step}=require('../../walk/route.js')
const {abs,sin,cos}=Math

module.exports=function ending(make){
 const plane=(...args)=>make(...args,'gate')
 plane('ginkgo',.60,0,536,855,({at,here,width,R,dab,tree,rect,poly,grad,glow,leafMass,mix,one,p})=>{
   const x0=here(length/step)+16
   let P=at(x0)
   // Hills and roof shadows dissolve into warm light through the opening.
   poly(grad(225,422,'#443966','#605480','#e88a52','#873945'),[x0-668,281,x0-247,229,x0,237,x0+228,224,x0+668,280,x0+690,456,x0-680,456])
   glow(x0,396,213,87,'#ffa64d',.64)
   for(let x=x0-827;x<width+200;x+=R(36,84)){
     P=at(x)
     const d=smooth(49,421,abs(x-x0))
     const y=401-d*R(165,321)
     if(d>.63)tree(x,443,R(13,27),R(244,414),R(-103,94),false,false)
     for(let j=0;j<5;j++){
       const col=mix('#a44838',P.mid,R(.04,.7))
       leafMass(x+R(-51,52),y+j*59,R(69,141),R(54,120)*(.22+.78*d),col,mix(P.fresh,P.lime,R(.2,.77)),.93)
     }
   }
   rect(grad(395,506,'#c6763b','#efb768','#6f3541'),x0-354,401,708,78)
   for(let i=0;i<390;i++){
     let x=x0+R(-341,373)
     dab(x,R(405,461),R(2,21),R(1,3.1),-.14,one(['#ffbd4d','#fba448','#ffe4a9','#7d445a']),.79)
   }
 })
 plane('west',.78,0,540,281,({C,here,width,at,R,p,one,leafMass,glow,mix,tree,rect,dab,meadow,bankStone,poly,grad})=>{
   const gate=here(length/step)+12
   let P=at(gate)
   for(const d of [-1,1]){
     const x=gate+d*495
     rect(P.rock,x-192,333,384,111)
     rect(grad(338,451,'#ed9670','#93545b','#763b56'),x-192,337,384,87)
     rect(P.ink,x-192,330,384,11)
     rect(P.stone,x-192,328,384,3)
     for(let i=0;i<65;i++)dab(x+R(-167,163),R(341,415),R(4,31),R(2,7),-.23,P.mid,.24)
   }
   // Five broad steps catch light from the doorway.
   for(let j=0;j<7;j++){
     const h=411+j*18,r=362+j*10
     rect('#593344',gate-r,h,r*2,22)
     rect(grad(h,h+18,'#998080','#b99787'),gate-r,h,r*2,15)
     rect('#ebad6e',gate-r,h+14,r*2,1.32)
     for(let i=0;i<47;i++)dab(gate+R(-r,r),h+R(0,13),R(1.5,12),R(.6,2.1),R(-.26,.13),one([P.tip,P.fresh,P.ink]),R(.31,.79))
   }
   westGate(C,gate,427,709)
   for(let x=gate-899;x<width+80;x+=R(24,59)){
     P=at(x)
     const d=abs(x-gate)
     if(d<421)continue
     // Connect the shrub bed to the lane when its two layers slide apart.
     if(x>gate-823)rect(P.dark,x-21,433,88,107)
     if(d>505&&p(.55))tree(x,431,R(21,47),R(258,506),R(-74,103),false,true)
     let height=smooth(362,620,d)
     leafMass(x,398-height*84,R(45,85),R(42,85)+height*115,mix(P.ink,P.mid,R(.26,.96)),P.fresh,.94)
     meadow(x,459,79,R(30,89),.71,2)
     if(p(.54))bankStone(x,452,R(31,76),R(21,42),.85)
   }
   glow(gate,426,183,126,'#ffbe6f',.32)
   for(const d of [-1,1]){
     for(let x=172;x<760;x+=R(11,38)){
       const v=gate+x*d
       P=at(v)
       meadow(v,513,R(39,64),R(26,73)*smooth(110,273,x)+13,R(.15,.74),p(.52)?1:2)
     }
   }
 })
 // The everyday south-west entrance has no stone lions or grand stairs.
 // Its own open gateway moves in front of the same line of backlit trees.
 plane('side',.78,0,544,5419,({C,here,at,width,R,u,one,p,tree,rect,grad,poly,leafMass,glow,dab,mix,meadow})=>{
   const centre=here(length/step)+9
   let P=at(centre)
   rect(grad(363,548,'#674453','#905d5b','#715568','#36405c'),centre-526,399,1052,145)
   for(let j=0;j<36;j++){
     let x=centre+R(-520,514)
     poly(P.ink,[x,430,x+21,426,x+143,542,x+84,542],.17)
   }
   for(let j=0;j<680;j++){
     let x=centre+R(-512,513),y=R(442,536)
     dab(x,y,R(2,11),R(.54,2.25),R(-.23,.17),one([P.ink,P.air,P.rock,P.fresh,P.sun]),R(.25,.71))
   }
   sideGate(C,centre,453,656)
   glow(centre-191,338,116,106,'#ffa54c',.23)
   for(const d of [-1,1]){
      for(let j=0;j<10;j++){
         const x=centre+d*(394+j*58)
         P=at(x)
         tree(x,436,R(27,43),R(283,418),R(-71,86),false,false)
         leafMass(x,322,R(82,139),R(97,188),mix(P.dark,P.mid,.55),P.leaf,.91)
         leafMass(x,433,121,96,P.dark,mix(P.leaf,P.fresh,.5),.9)
         if(j<8)rect(P.dark,x-59,468,118,68)
         meadow(x,514,R(58,121),R(56,105),u(),2)
      }
      for(let n=0;n<14;n++){
         let x=centre+d*R(152,461)
         meadow(x,510,R(22,68),R(22,67),u(),1)
      }
   }
 })
 plane('avenue',1,0,544,1316,({C,width,at,here,R,p,u,tree,rect,poly,mix,dab,glow,leafMass,clump,meadow,bankStone,one,line,local})=>{
   const gate=here(length/step)
   // A rising bank closes the last view onto the water. No hard vertical cut.
   for(let x=gate-949;x<width+37;x+=10){
     const P=at(x),h=ground(x-gate+length+640)-36
     const k=smooth(0,359,x-gate+946)*smooth(288,488,abs(x-gate))
     if(k>.01)rect(P.dark,x,h-88*k,11,100*k+10)
     if(k>.05&&abs(x-gate)>310&&p(.4))bankStone(x,h,R(17,76),R(26,72)*k,.47)
     if(x<gate-173||x>gate+176)meadow(x,h+9,R(21,64),R(18,55)*k+2,u(),p(.62)?2:1)
   }
   function fan(x,y,size,col,tilt){
     local(x,y,size,size,()=>{
       poly(col,[0,0,-.87,-.62,-.63,-.93,-.28,-1.03,.07,-.79,.14,-1.11,.7,-.88,.89,-.44])
       line(col,.095,[0,0,.18,.46])
     },tilt)
   }
   const hedges=()=>{for(let j=0;j<25;j++){
     const a=gate-883+j*9,P=at(a),y=ground(a-gate+length+640)-29
     leafMass(a,y-54,59,51+38*sin(.11*j),P.dark,mix(P.mid,P.leaf,.8),.71)
     meadow(a,y+8,62,R(41,94),.4,1)
   }}
   for(const [dx,w,l] of [[-1035,31,-43],[-853,65,-91],[-762,23,111],[-600,55,94],[-470,49,-82],[497,54,121],[591,81,-135],[741,45,-80]]){
     const x=gate+dx,P=at(x),h=ground(x-gate+length+640)-34
     tree(x,h,w,637,l,true,true)
     const d=dx>0?-1:1
     for(let j=0;j<22;j++){
       const xx=x+R(-181,174),y=R(-71,53)
       leafMass(xx,y,R(64,132),R(52,120),mix(P.dark,P.leaf,u()),mix(P.fresh,P.tip,R(.31,1)),.95)
     }
     // Narrow sprays stretch into the sky without crossing the inscription.
     if(abs(dx)<610)for(let j=0;j<4;j++){
       const x1=x+d*R(72,224),x2=x1+d*R(34,101),y2=R(1,94)
       // Attach the taper to the leaning trunk, not the tree's root x.
       const fork=x+l*.48
       const q=R(1,3)
       C.save();C.beginPath();C.moveTo(x,h-5)
       C.quadraticCurveTo(fork,207,x1,109)
       C.quadraticCurveTo(x1+d*19,101,x2,y2)
       C.quadraticCurveTo(x1+d*21,101+q,x1,114)
       C.quadraticCurveTo(fork+d*7,209,x+d*5,h-5)
       C.closePath();C.fillStyle=mix(P.ink,P.bark,.3)
       if(j===1||j===3&&abs(dx)<510)C.fill()
       C.restore()
       for(let k=0;k<14;k++){
         const xx=x2+R(-76,60),yy=y2+R(-23,47)
         leafMass(xx,yy,R(21,43),R(11,31),mix(P.leaf,P.mid,u()),mix(P.fresh,P.lime,u()),1.1)
         for(let n=0;n<7;n++)fan(xx+R(-33,32),yy+R(1,30),R(2,7),one([P.sun,P.leaf,P.fresh,P.tip]),R(-3.2,3.2))
       }
     }
     for(let j=0;j<14;j++){
       meadow(x+R(-111,146),h+12,R(35,91),R(21,99),u(),2)
     }
   }
   hedges()
 })
}
