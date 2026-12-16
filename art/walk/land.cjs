'use strict'
const fs=require('node:fs'),path=require('node:path'),{createCanvas}=require('@napi-rs/canvas')
const paint=require('../paint.cjs'),route=require('../../walk/route.js')
const {smooth,ground,step,surface:Y,clamp}=route
const {northCourt,islandPavilion,flatBridge}=require('./lakeside.cjs')
const dir=path.resolve(__dirname,'../../walk/lake')
fs.mkdirSync(dir,{recursive:true})
const fields='sky air far mist mid dark ink bark leaf fresh lime tip lake water glint sun shade rock stone white flower bounce'.split(' ')
const colors=Object.fromEntries(Object.entries(paint.palettes).map(([name,value])=>[name,Object.fromEntries(value.split(' ').map((hex,i)=>[fields[i],'#'+hex]))]))
// Warm, backlit ginkgo leaves stay legible against the cool stone at the west gate.
colors.ginkgo=Object.fromEntries('414775 ffac76 b47870 975454 773945 452942 191931 603344 b86121 f4b025 ffda52 fff5b5 172353 355990 dc9863 ffb35b 72506a 373657 cb8866 fff7d2 e75a28 7f6972'.split(' ').map((v,i)=>[fields[i],'#'+v]))
colors.bluegreen={"sky":"#517484","air":"#ffe49b","far":"#98bfaf","mist":"#4c858c","mid":"#29616a","dark":"#194145","ink":"#081f2b","bark":"#3f4f5b","leaf":"#32734a","fresh":"#7fb557","lime":"#b7d655","tip":"#f9f7a7","lake":"#1f3e5a","water":"#307f8c","glint":"#7ec0ac","sun":"#e8d4a1","shade":"#777c81","rock":"#334856","stone":"#aab2ab","white":"#fffbd4","flower":"#f17d5d","bounce":"#2b7d7f"}
// The open cove carries the cool canopy into the red leaves on the north bank.
// Sky and water use the same stops as the trees, with separate paints for the
// shaded stone path, new willow growth and the last warm edges of the leaves.
const duskPaint={
 inlet:  '35638b ffa47d 9fa8b7 5e7e99 2c536e 173550 0f243a 364557 317079 5c9995 c1bb81 ffd892 132d4e 225686 7dacc8 ffb774 56647c 27364a b19c8a fff5d3 f09054 468298',
 willow: '4b7ba2 ffc58a eda082 aa7764 405a66 1b3b47 102638 433d3e 5d7b58 d78643 ffbb4d ffd985 173447 28557b b39779 ffa44b 5b5055 293545 cf9778 fff3c9 ff8549 568091',
 russet: 'a87684 ffcea2 e99a78 c27262 8a5253 532f3e 262033 763735 bc5a30 ed702c ffab35 ffda92 243c52 5e4454 d77e56 ff9c51 90524b 522e3a d4826a fff4ca ff993b a9745d'
}
for(const [name,row] of Object.entries(duskPaint)){
 const hex=row.split(' ')
 if(hex.length!==fields.length)throw Error('Incomplete palette '+name)
 colors[name]=Object.fromEntries(fields.map((k,i)=>[k,'#'+hex[i]]))
}
const scale=1.25
const manifest={colors,scale,planes:[]}
const {abs,floor,max,min,round,sin,cos}=Math
const write=(name,cv)=>fs.writeFileSync(path.join(dir,name+'.webp'),cv.toBuffer('image/webp',94))
function plane(name,speed,y,height,seed,render,extension=false){
 const west=extension==='gate',east=extension===true
 const offset=east?route.start*speed:west?Math.floor((route.length-1670)*speed/8)*8:0
 const width=Math.ceil(((east?256:route.length*speed+1280)-offset)/8)*8
 const overlap=({hills:512,shore:544,wood:360})[name]||0
 const meta={name,speed,y,height,width:width+overlap,offset:offset-overlap,parts:[]}
 manifest.planes.push(meta)
 const selected=!process.argv[2]||process.argv.slice(2).includes(name)
 const time=Date.now()
 let cv
 if(selected)cv=paint.plane(width+overlap,height,scale,seed,g=>{
   const {C,tint}=g
   C.translate(overlap,-y)
   function at(x,brush=0){
     const pos=(x+offset-640)/speed,P=route.palette(pos,colors)
     const key=pos<3590?'jade':pos<9120?'blue':pos<11450?'plum':'amber'
     // In the shaded stretches, bounced light comes through the opening in the crowns.
     const source=640-offset+speed*clamp(round(pos/step)*step,extension?route.start:0,route.length)+(pos<3000?178:pos<7120?-225:170)
     tint(P,key,brush,source)
     return P
   }
   render({...g,at,width,speed,here:n=>n*step*speed+640-(west?offset:0),end:-offset})
   // Continue the far bank past the promenade. Draw the extra trees after
   // the lake so that all existing silhouettes keep their original seed.
   if(name==='shore'||name==='hills'){
     const {R,rect,leafMass,poly,willow,mix}=g
     C.save();C.translate(-overlap,0)
     if(name==='hills'){
       for(let j=0;j<3;j++)for(let x=0;x<overlap;x+=4){
         const a=x-overlap,P=at(a)
         const y=Y-94+19*j+16*sin(.008*a+j)+18*cos(.017*a+j*4)+6*sin(.049*a+j)+R(-4,4)
         rect(mix(P.far,P.mist,j*.26),x,y,5,Y-y,.86)
       }
     }else{
       for(let x=0;x<overlap;x+=22){
         const P=at(x-overlap)
         rect(P.dark,x,Y-21,24,21)
         leafMass(x,Y-101,86,R(61,102),mix(P.far,P.mist,.43),P.fresh,.86)
         leafMass(x,Y-42,57,R(42,79),mix(P.dark,P.mid,.52),P.leaf,.97)
       }
       for(let a of [-274,-186,-100,-21]){
          const P=at(a)
          willow(overlap+a,Y-2,82,R(117,178),mix(P.mid,P.dark,.64),mix(P.fresh,P.lime,.4))
       }
     }
     C.restore()
   }
 })
 // A 4 px bleed beyond each logical edge keeps bilinear sampling within the same painting.
 if(overlap){
   const file=name+'West'
   meta.parts.push([0,overlap,file])
   if(selected){
     const westEdge=createCanvas((overlap+8)*scale,height*scale)
     westEdge.getContext('2d').drawImage(cv,4*scale,0)
     write(file,westEdge)
   }
 }
 for(let x=0,i=0;x<width;x+=1536,i++){
   const w=min(width-x,1536),file=name+i
   meta.parts.push([x+overlap,w,file])
   if(!selected)continue
   const part=createCanvas((w+8)*scale,height*scale),c=part.getContext('2d')
   c.drawImage(cv,(4-x-overlap)*scale,0);write(file,part)
 }
 if(selected)console.log(name,width,height,Date.now()-time)
}
plane('hills',.22,0,Y,4107,({width,at,R,dab,poly,one})=>{
 for(let i=0;i<120;i++){
   let x=R(-120,width+90),y=R(32,199),w=R(38,238),P=at(x)
   for(let j=0;j<6;j++)dab(x+R(-42,42),y+R(-9,9),w*R(.5,1),R(.42,4.5),-.024,one([P.air,P.tip,P.white]),R(.04,.15))
 }
 for(let n=0;n<3;n++){
   let last=0
   for(let x=-10;x<=width+10;x+=5){
     let y=Y-94+19*n+16*sin(.008*x+n)+18*cos(.017*x+n*4)+6*sin(.049*x+n)+R(-5,5)
     const P=at(x),col=route.mix(P.far,P.mist,n*.26)
     poly(col,[x-6,last,x,y,x,Y,x-6,Y],.8);last=y
   }
 }
})
plane('shore',.60,0,Y,3196,({C,width,at,here,R,u,one,speed,leafMass,mix,tree,loc,glow,willow,rect,clump,dab,poly,line,oval})=>{
 // West shore looks southeast. The tower leaves the frame before the bend,
 // then lies behind the walker for the rest of the journey.
 const things=[
   ['tower',here(0)+98,.947,1,1],
   ['northCourt',here(2)-249,.998],
   ['hall',here(4)-345,.88,1,1],
   ['islandPavilion',here(5)+275,.892]
 ]
 const shade=x=>max(...[1,3].map(i=>1-smooth(375,784,abs(x-here(i)))))
 for(let j=0;j<2;j++)for(let x=-36;x<width+70;x+=R(37,67)){
   let P=at(x),b=shade(x),high=j?R(32,65):R(60,102)
   let cy=Y-high-20*sin(x*.013)-b*R(42,131)
   if(b>.32){
     let col=mix(P.mist,P.mid,R(.1,.54)),top=cy-b*R(71,217)
     line(col,R(6,18),[x,Y,x-20,cy,x+R(-47,47),top],.66)
     leafMass(x,top,R(65,130),R(46,118)*b,col,P.far,.74)
   }
   leafMass(x,cy,R(52,103),R(32,69),mix(P.mist,P.mid,R(.02,.52)),P.far,.96)
 }
 for(let x=-41;x<width+90;x+=36){
   let P=at(x)
   leafMass(x,Y-29,82,R(53,79),mix(P.mid,P.mist,u()),P.leaf,.85)
 }
 for(let [part,x,sc,v,k] of things){
   let P=at(x)
   if(part==='tower')glow(x,Y-169,210,249,P.air,.39)
   if(part==='northCourt')northCourt(C,x,Y-13,sc)
   else if(part==='islandPavilion')islandPavilion(C,x,Y-14,sc)
   else loc(part,x,Y-(part==='tower'?21:15),sc,v,k,.99)
   // Light a few divided windows before planting the bank. The leaves can
   // occlude the panes, and their reflections follow the distant shore.
   if(part==='hall'){
     for(const i of [3,5,6,7]){
       const a=x+(20*i-82)*sc,b=Y-15-29*sc
       glow(a,b+2,24,18,'#ff9444',.38)
       for(const off of [-3,2]){
         rect('#ffaa5a',a+off*sc,b,4*sc,12*sc,.82)
         rect('#ffe299',a+off*sc,b+5*sc,4*sc,6*sc,.95)
       }
     }
   }
   if(part==='northCourt'){glow(x+69,225,166,81,P.air,.15);glow(x-140,270,142,87,P.far,.16)}
   if(part==='tower'){glow(x,Y-147,129,161,P.far,.21);glow(x,Y-44,151,76,P.mist,.34)}
 }
 for(let x=-16;x<width+55;x+=R(19,41)){
   let P=at(x),b=shade(x),h=R(42,91)*(1+.74*b)
   for(let [kind,tx] of things){
     const foot={tower:.58,islandPavilion:.27,northCourt:.41,hall:.45}[kind]
     h*=foot+(1-foot)*smooth(65,kind==='northCourt'?181:151,abs(x-tx))
   }
   leafMass(x,Y-h*.47,R(34,78),h*.67,mix(P.mid,P.dark,R(.23,.93)),mix(P.leaf,P.fresh,u()),1.06)
 }
 for(let i=0;i<6;i++){
   const points=[[-522,-419,-338,-259,-208,-163,354,489],[-316,386],[-517,-445,-50,17,102,422,511],[-446,336],[-527,-179,-92,48,142,424,498],[-539,-461,100,520]][i]
   for(let dx of points){
     const x=here(i)+dx,P=at(x)
     willow(x,Y-2,R(61,95),R(99,164),mix(P.mid,P.dark,.64),mix(P.fresh,P.lime,.4))
   }
 }
 for(let x=-10;x<width+20;x+=6){
   let P=at(x)
   rect(P.dark,x,Y-10,7,10)
   clump(x,Y-9,R(5,20),R(3,10),mix(P.dark,P.bark,u()),.24)
   dab(x,Y-R(1,10),R(7,35),R(.45,1.78),-.008,one([P.tip,P.bounce,P.ink]),.51)
 }

})
plane('islets',.78,0,436,218,({C,at,here,tree,pond,loc,local,leafMass,meadow,willow,bankStone,R,mix,clump,rect,poly,grad,glow,dab})=>{
 for(const [i,offset,w,h] of [[.56,-178,265,188],[1,30,876,176],[1.61,-71,170,92],[2.45,-108,182,67],[3,0,842,126],[3.6,88,221,93],[4.55,0,137,118],[5,-326,245,122]]){
   const cx=here(i)+offset,thick=i===1||i===3,y=411
   let P=at(cx)
   for(let x=cx-w+16;x<cx+w;x+=R(42,80)){
     P=at(x)
     let z=1-((x-cx)/w)**2
     let ht=h*z*R(.5,1.3)
     if(thick){
       let hh=R(432,632)
       if(abs(x-cx)>208)tree(x,y-12,R(7,22),hh,R(-140,140),false,false)
       leafMass(x,R(4,84),R(64,131),R(54,118),mix(P.mid,P.dark,.4),P.leaf,1.05)
     }
     leafMass(x,y-ht*.41-22,R(48,100),ht*.61+18,mix(P.dark,P.mid,R(0,.5)),mix(P.leaf,P.fresh,R(.11,.93)),.85)
   }
   for(let x=cx-w;x<cx+w;x+=R(21,69)){
     P=at(x);let dy=R(-3,1)
     clump(x,y-6,63,12,mix(P.dark,P.ink,.56),.18)
     if(R(0,1)<.45)bankStone(x,y+dy,R(16,52),R(16,43),.5)
     meadow(x,y+dy,58,R(24,63),R(0,.81))
   }
   if(!thick)willow(cx+30,y-6,136,h+21,P.dark,P.fresh)
   if(thick)glow(cx+52,207,460,303,P.glint,.26)
 }
 // The western cove holds the stone fish. Beyond the island, the only bridge
 // runs north, so its near abutment is on the right when seen from the east.
 const last=here(4)
 flatBridge(C,last+230,412,.83)
 for(const [px,bankWidth,h] of [[last-2,82,97],[last+482,97,105]]){
    const P=at(px)
    for(let j=-1;j<=1;j+=.23){
     let tx=px+bankWidth*j,h1=(1-.8*j*j)*h*R(.7,1.1)
     leafMass(tx,407-h1*.36,50,h1*.59,mix(P.dark,P.mid,.24),P.leaf,.88)
     bankStone(tx,412,R(36,78),R(12,27),.57)
     meadow(tx,409,R(35,71),R(9,32),.47)
    }
 }
 const P=at(last)
 // Tapered stones tie the deck to the two banks. The lit edge ends
 // exactly at the first and fifth opening.
 for(const [dx,d] of [[97,-1],[363,1]]){
    const a=last+dx
    poly(P.rock,[a-d*5,412,a-d*4,376,a+d*42,374,a+d*58,412])
    poly(P.stone,[a-d*5,378,a-d*4,373,a+d*47,372,a+d*52,376])
    for(let i=0;i<6;i++){
      const off=a+d*(13+i*9)
      bankStone(off,412,R(9,23),R(24,41),.77)
      meadow(off,382,R(14,30),R(9,31),.58,1)
    }
 }
 // The island tree leans over the stone hull, leaving the bridge in open water.
 // The arching crown stays cool behind the willow's sunlit, copper tips.
 const willowX=last-28
 glow(willowX+94,217,125,165,'#ffb463',.24)
 willow(willowX,401,110,256,P.dark,mix(P.fresh,P.lime,.29))
 glow(willowX+74,165,109,91,'#ffd578',.27)
 const bow=last-222
 at(bow);glow(bow,390,157,44,P.air,.26)
 loc('boat',bow,412,1.18,2,-1)
 for(let j=0;j<43;j++){
    const y=R(409.5,415)
    dab(bow+R(-144,121),y,R(4,22),R(.33,1.2),-.01,j%3?P.stone:P.glint,.61)
 }
 for(let [i,dx,s] of [[1.55,0,.93],[2.45,-61,.89],[3.57,42,.73],[0,-314,.92],[0,371,.7],[1.9,20,.68],[2,439,.82],[2,-416,.6],[3.36,132,.47],[4.21,121,.55]]){
  const x=here(i)+dx;at(x);pond(x,425,s)
 }
 const stoneFish=here(2)+209,blue=at(stoneFish)
 glow(stoneFish,392,112,60,blue.sun,.12)
 require('./fish.cjs')(C,stoneFish,412,116)
 dab(stoneFish,411,53,1.86,0,blue.ink,.75)
 for(let j=0;j<25;j++){
   const x=stoneFish+R(-68,71)
   dab(x,R(410,417),R(3,16),R(.36,1.12),0,j%2?blue.glint:blue.air,.66)
 }
})
plane('wood',1,0,556,5781,({width,at,here,tree,leafMass,cascade,bankStone,glow,meadow,local,sprig,dab,oval,one,mix,clump,R,u,line,poly,p})=>{
 const stands=[[33,58,-40],[1128,63,117],[1342,31,-84],[1650,39,93],[1763,17,-95],
  [2185,71,106],[2279,36,-110],[3340,69,-65],[3450,33,97],[3670,44,-115],
  [4220,62,122],[4380,39,-55],[5603,61,99],[5810,37,-136],[6216,31,77],
  [6548,67,-111],[6655,22,93],[7680,51,-116],[7801,34,96],[8150,58,114],
  [8710,54,105],[9901,71,-128],[10068,27,49],[10478,42,106],[10820,59,120],[11980,65,-36]]
 for(const [x,w,lean] of stands){
   const P=at(x),y=ground(x)-5,thick=x>1500&&x<3930||x>5900&&x<8070
   tree(x,y,w,y*1.21,lean,true,thick)
   for(let i=0;i<(thick?12:6);i++){
     let a=x+R(-204,199),b=R(-49,thick?103:28),r=R(53,131)
     leafMass(a,b,r,r*.67,mix(P.dark,P.ink,u()),mix(P.leaf,P.fresh,R(.05,.8)),.91)
     if(thick&&p(.6))sprig(a,b,R(47,117),R(.76,2.4),R(9,22),P.dark,P.fresh)
   }
   if(x===1128||x===4220||x===8710||x===9901||x===8150){
     for(let j=0;j<6;j++)cascade(x+R(-177,191),-37,R(36,96),R(170,375),P.dark,P.fresh)
   }
   for(let i=0;i<(thick?11:5);i++){
     let a=x+R(-197,193),z=ground(a)-3,h=R(26,thick?141:74)
     if(p(.45))bankStone(a,z,R(30,84),h*.55,.7)
     meadow(a,z,R(50,106),h,u(),p(.5)?1:0)
   }
 }
 for(let i of [1,3]){
  let x=here(i),a=at(x),d=i===1?114:-92
  for(let j=0;j<23;j++){
   let dx=R(-725,697)
   leafMass(x+dx,R(-43,39)-85*(1-smooth(0,253,abs(dx-d))),R(87,196),R(72,141),mix(a.ink,a.dark,u()),mix(a.dark,a.leaf,.73),.91)
  }
  for(let k of [-1,1])for(let j=0;j<104;j++){
    const X=x+k*R(318,931),Y=ground(X)-3,sz=R(39,193),v=R(-64,64),P=at(X),col=mix(P.ink,P.leaf,u())
    line(col,1.92,[X,Y,X+v*.4,Y-sz*.63,X+v,Y-sz])
    if(j%5===0)dab(X+v,Y-sz,14,3,1.57+v*.007,mix(P.bark,P.sun,u()))
    else dab(X+v*.84,Y-.8*sz,sz*.35,2.74,1.57+v*.008,col,.95,1)
  }
 }
 // Backlit maple branch. The repeated five-point silhouettes replace the
 // spring blossoms from the early colour study. Use a warm, broken edge.
 const fall=here(5)-549
 const maple=at(fall)
 local(fall,0,1,1,()=>{
   poly(maple.ink,[8,191,37,148,101,110,225,63,348,69,453,43,355,77,222,74,101,129,43,170,1,222])
   for(let i=0;i<15;i++){
     const x=16+i*29,y=71+110*Math.max(0,(208-x)/208)**2
     const tx=x+R(48,115),ty=y+R(-85,37)
     line(maple.ink,R(1.6,5.1),[x,y,x+18,ty,tx,ty])
     for(let j=0;j<6;j++){
       let u=tx+R(-60,57),v=ty+R(-33,31)
       const hue=R(0,1),base=mix('#632f46','#de5230',hue)
       leafMass(u,v,R(22,62),R(11,29),base,mix('#f96733','#ffc051',hue),.81)
       for(let t=0;t<7;t++){
         const w=R(3,10),angle=R(-3.1,3.1),xx=u+R(-42,42),yy=v+R(-17,32)
         local(xx,yy,w,w,()=>{
            poly(one(['#b63233','#f58737','#f66730','#ffb147','#ffd36a']),[0,.37,-.88,.29,-.41,.05,-.93,-.52,-.42,-.41,-.38,-.33,-.22,-.74,-.12,-.69,0,-1.31,.21,-.71,.27,-.75,.26,-.38,1.02,-.71,.79,-.31,.87,-.3,.41,.02,.8,.31,.53,.37,.55,.46,.08,.34,.11,.94,.02,.94])
            poly('#fff1a6',[0,.36,0,-1.13,.19,-.43],.55)
         },angle)
       }
     }
   }
 })
})


plane('path',1,396,324,4337,({width,at,R,p,u,one,clump,dab,glow,mix,oval,line,poly,rect,meadow,sprig,bankStone,bench,grad})=>{
 const strip=(a,b,y1,y2,color)=>poly(color,[a,y1(a),b,y1(b),b,y2(b),a,y2(a)])
 const back=x=>ground(x)-2-33*smooth(7580,8070,x)+sin(.013*x)*smooth(7560,8250,x)*5
 const front=x=>back(x)+12+99*smooth(7630,8260,x)
 for(let x=7640;x<width+100;x+=10){
   let P=at(x)
   strip(x-1,x+10,x=>back(x)+6,x=>521+(x-7640)*.43+7*sin(x*.03),mix(P.ink,P.dark,.83))
 }
 for(let x=7520;x<width+87;x+=R(18,55)){
  let P=at(x),h=smooth(7520,8090,x)
  if(h>.16)meadow(x,back(x)+14,R(27,90)*h,R(16,73)*h,u(),p(.47)?1:0)
 }
 for(let x=-45;x<width+85;){
   let len=R(65,168),nx=x+len,P=at(x),k=smooth(2980,3750,x),t=smooth(7650,8090,x)
   let col=mix(P.shade,P.stone,R(.08,.49)),h=back(x)
   if(x<7650){
     rect(P.ink,x,h+1,len+1,11)
     let top=mix(P.rock,P.stone,.29+.47*k)
     poly(mix(P.rock,P.shade,R(.04,.5)),[x,h+5,x+4,h,x+len-4,h,x+len,h+3,x+len-2,h+R(10,15),x+6,h+R(9,14)])
     poly(top,[x,h+4,x+6,h,x+len-5,h-1,x+len,h+2,x+len*.6,h+4])
     dab(x+len*.54,h,len*R(.28,.48),R(.91,2),0,P.tip,.73)
     if(p(.65)&&k<.5)sprig(x,h,21,-1.87,4,P.fresh,P.lime)
   }else {
     strip(x-2,nx+1,back,front,mix(P.shade,P.rock,R(.05,.26)))
     strip(x-1,x+3,back,front,P.rock)
     for(let j=0;j<13;j++)dab(R(x,nx),h+R(2,9+t*80),R(4,17),R(.45,1.8),0,one([P.rock,P.ink,P.stone]),.21)
   }
   x=nx
 }
 for(let x=7600;x<width+40;x+=R(22,88)){
   let P=at(x),h=back(x),d=smooth(7600,8260,x)
   if(d>.38){
     let off=x<9520?-80:87
     poly(P.ink,[x,h,x+R(14,46),h,x+off+53,h+141,x+off,h+141],R(.10,.35))
     for(let j=0;j<18;j++){
       let v=R(1,105)
       clump(x+R(-59,59)+v*.2,h+v,R(6,32),R(1,6),P.ink,.46,R(.06,.25))
     }
   }
 }
 for(let x=40;x<width;x+=R(56,153)){
   let P=at(x),isRoad=x>7910,y=ground(x),dy=R(-13,56),glint=R(.42,1)
   if(isRoad)glow(x,y+dy,R(67,174),R(12,44),P.sun,R(.12,.35))
   for(let j=0;j<35;j++){
     let dx=R(-88,88),v=isRoad?dy+R(-15,15):R(-1.8,1.2)
     dab(x+dx,v+ground(x+dx)-2,R(1,isRoad?42:13),R(.65,isRoad?4.1:1.75),.025,one([P.sun,P.tip,P.stone]),glint*R(.16,.62))
   }
 }
 // A broken edge of stone and plants widens into the island path.
 for(let x=7632;x<8355;x+=R(18,40)){
   const z=smooth(7632,8020,x),P=at(x),y=front(x)+z*R(58,163)
   if(z<.04)continue
   bankStone(x,y,R(38,125)*z+6,(y-front(x))*.96,.63)
   if(z>.09)meadow(x,y+5,R(31,104)*z,(y-front(x))*.92,u(),p(.5)?2:0)
 }
 for(let x=9100;x<width;x+=R(7,22)){
   let P=at(x)
   dab(x,ground(x)+R(-27,74),R(1,7),R(.78,3.3),R(-1.9,2.7),one([P.lime,P.tip,P.flower]),R(.21,.87))
 }
 at(10320);bench(10320,ground(10320)-27,1.11)
 // Underfoot, scattered leaves give way to a carpet of gold.
 for(let j=0;j<905;j++){
   const x=R(11290,width+11),q=at(x),y=ground(x)+R(-31,73),k=smooth(11500,12950,x)
   if(u()>k)continue
   const r=R(1,9)*(.64+.42*k)
   dab(x+1,y+1,r,.34*r,.13,q.ink,.43)
   dab(x,y,r,.43*r,R(-.39,.28),one([q.tip,q.sun,q.fresh,q.lime,q.flower]),R(.4,1))
 }
})
plane('front',1.2,536,184,116,({width,at,here,R,u,p,dab,mix,oval,pond,meadow,bankStone,clump})=>{
 for(let i of [0,1,2,3,4,5]){
   for(let d of [-1,1]){
     let x=here(i)+d*R(484,603),P=at(x)
     for(let j=0;j<5;j++){
       let xx=x+R(-87,96)
       bankStone(xx,735,R(37,95),R(48,121))
       meadow(xx,744,R(72,158),R(69,156),R(.31,.77),p(.62)?2:1)
     }
     if(i===0||i===2)pond(x-d*R(124,195),R(611,676),R(.85,1.13))
   }
 }
 for(let x=440;x<8640;x+=R(391,792)){
   if(Math.abs((x-640)-Math.round((x-640)/2592)*2592)<393)continue
   at(x);if(p(.5))pond(x,R(599,697),R(.65,.94))
   else meadow(x,747,164,119,.56,1)
 }
 for(let x=8770;x<width+130;x+=R(31,84)){
   let P=at(x),y=754-38*smooth(8830,9630,x)+9*sin(.008*x)
   clump(x,y,143,63,mix(P.ink,P.dark,u()))
   meadow(x,y+17,R(76,144),R(67,120),R(.11,.7),p(.24)?1:p(.3)?2:0)
 }
})
async function finish(){
  require('./approach.cjs')(await require('./warm-layers.cjs')(plane))
  require('./golden-gate.cjs')(plane)
  fs.writeFileSync(path.join(dir,'planes.js'),'window.LakeData='+JSON.stringify(manifest)+';\n')
  // Data URIs keep the photo canvas exportable when opened from file:// in Chromium.
  const bundle={}
  for(const p of manifest.planes)for(const [, ,file] of p.parts)bundle[file]='data:image/webp;base64,'+fs.readFileSync(path.join(dir,file+'.webp')).toString('base64')
  fs.appendFileSync(path.join(dir,'planes.js'),'window.LakePack='+JSON.stringify(bundle)+';\n')
}
finish().catch(e=>{console.error(e);process.exitCode=1})
