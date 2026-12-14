'use strict'
// Built in elevation. The axis is either the soil line or the waterline.
// Each silhouette occurs once on the walk, with window rhythms kept below leaf contrast.
const {Path2D}=require('@napi-rs/canvas')
function brush(c,x,y,scale,draw){
 c.save();c.translate(x,y);c.scale(scale,scale)
 const fill=(ink,d,a=1)=>{c.globalAlpha=a;c.fillStyle=ink;c.fill(new Path2D(d))}
 const box=(ink,x,y,w,h,a=1)=>{c.globalAlpha=a;c.fillStyle=ink;c.fillRect(x,y,w,h)}
 const oval=(ink,x,y,w,h,a=1)=>{c.globalAlpha=a;c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 try{draw(fill,box,oval)}finally{c.restore()}
}

// De, Cai, Jun and Bei. A break in the willows reveals the long red window bays
// and connecting roofline of the north shore residences, away from the island.
function northCourt(c,x,y,s=1){
 brush(c,x,y,s,(f,b,o)=>{
  const ink='#2b3e60',deep='#38476a',side='#635675',wood='#92495a',red='#b55e5d',
        edge='#ebb998',lit='#fdd5b0',wall='#c29ba0',window='#454967'
  // Wings partly hidden behind the central section.
  b(deep,-223,-85,431,84)
  b(wood,-217,-75,427,70)
  f('#434f6c','M-226 -79L-232 -86L-216 -86Q-201 -89 -196 -108H168Q178 -88 201 -86L222 -87L213 -79Z')
  b('#7786a1',-197,-109,368,3)
  for(let j=-8;j<=7;j++){
   let p=j*26+5
   b('#b17376',p-13,-73,24,64)
   b(window,p-9,-67,16,22);b(window,p-9,-35,16,21)
   b(wall,p-1,-66,1.8,22);b(wall,p-1,-34,1.7,20)
   b('#e2a793',p-9,-44,16,2)
  }
  b(ink,-217,-81,435,10,.62)
  b('#f8d2be',-216,-42,427,2,.52)
  b(wood,-153,-91,302,79)
  b(side,-145,-76,290,65)
  for(let row=0;row<2;row++){
   let y=-74+row*36
   for(let j=-5;j<=5;j++){
    let p=j*26
    b(wood,p-13,y-4,26,36)
    b(red,p-10,y+2,21,28)
    b(window,p-8,y+3,16,22)
    b('#8991ac',p-7,y+4,14,6)
    b('#b5adb8',p-6,y+4,4,5,.65)
    b(wall,p-.7,y+3,1.4,22,.93)
    b('#e6b794',p-10,y+25,21,2)
    b('#d88a70',p+11,y,1.6,33)
    if((j===-2||j===-1||j===4)&&!row)b('#ffdfbc',p+2,y+12,5,10,.49)
   }
   b(ink,-149,y-5,296,6);b('#dfa888',-149,y-6,298,1.6)
  }
  // Timber lintels, tile slope, end ornaments and a central portico.
  b(ink,-151,-88,302,22,.54)
  f(ink,'M-183 -101Q-162 -94 -142 -121L137 -121Q148 -94 179 -100L170 -88L150 -82H-155L-177 -92Z')
  f('#536384','M-181 -102Q-152 -96 -132 -134L128 -134Q142 -102 177 -101Q138 -90 96 -92H-114Q-155 -94 -181 -102Z')
  f('#72819d','M-174 -102Q-145 -104 -130 -132L-100 -132L-140 -102L-122 -94Z M-54 -129H52L41 -124L-73 -122Z')
  f('#fae1c2','M-185 -105Q-167 -95 -120 -94H126Q160 -94 182 -105L175 -99Q149 -90 98 -91H-106Q-161 -91 -181 -101Z',.73)
  f('#354463','M-144 -144L-139 -137H134L141 -144L140 -133H-141Z')
  b('#aeb4c3',-140,-138,277,2.2);b('#edc69d',-139,-138,143,1.5)
  for(let i=-133;i<132;i+=6.5)b('#a1aec5',i,-119,1,23,.22)
  b(ink,-39,-72,78,63)
  for(let j=-1;j<=1;j++){
   b(wood,j*21-9,-58,19,45)
   b('#a77478',j*21-7,-56,15,21);b(ink,j*21-5,-53,11,16)
  }
  for(let p of [-39,-21,21,39]){b(red,p-2,-77,5,67);b(edge,p-2,-62,1,51)}
  f('#313b5c','M-60 -80Q-37 -78 -27 -98H27Q33 -80 60 -80L48 -69H-48Z')
  f('#7784a2','M-59 -81Q-37 -80 -25 -99H24Q33 -81 58 -81L38 -76H-34Z')
  f(lit,'M-61 -82Q-31 -73 61 -82L54 -78Q-12 -72 -52 -78Z')
  b(deep,-16,-72,32,10);b(edge,-13,-69,25,2,.6)
  for(let j=0;j<4;j++)b(wall,-44-j*4,-14+j*3,88+j*8,2)
  b('#7384a6',-212,-83,422,79,.13)
 })
}

// Luce Pavilion. One entire octagon sits behind an outer walk with open corners.
function islandPavilion(c,x,y,s=1){
 brush(c,x,y,s,(f,b,o)=>{
  const deep='#48304d',wood='#873e4a',lit='#ffbf83',red='#bd5d4c',stone='#9a7283'
  b(deep,-88,-24,176,24);b(stone,-89,-23,178,6)
  b('#c98e82',-80,-18,26,15);b('#6a5369',50,-17,28,14)
  for(let i=-1;i<=1;i++)b(deep,i*52-7,-15,14,7)
  for(let i=0;i<5;i++){b('#a67a75',-25-i*3,-23+i*4,50+6*i,4);b(lit,-25-i*3,-23+i*4,50+6*i,1)}
  b(deep,-63,-92,126,67)
  for(let p=-50;p<=50;p+=20){
   b(wood,p-9,-81,18,55)
   b('#c67360',p-8,-72,15,33)
   b('#70465a',p-7,-70,13,29)
   b('#f7985c',p-6,-68,11,26,p<0?.76:.33)
   for(let i of [-3,2])b(deep,p+i,-70,1,29,.83)
   b(deep,p-8,-60,16,1.64);b('#e89c72',p-7,-35,14,1.35)
  }
  b(deep,-69,-91,138,22,.56)
  for(let p of [-80,-58,-29,29,58,80]){
   b(deep,p-4,-95,8,71);b(red,p-3,-85,4,56)
   b(lit,p-4,-72,1.4,44)
   b(stone,p-5,-31,10,7)
   f(deep,'M'+(p-13)+' -88 h26 l-6 9 h-14Z')
  }
  for(let k of [-1,1]){
   for(let i=0;i<7;i++)b(wood,k*(30+i*9)-1,-44,2.7,19)
   b(wood,k===1?24:-90,-44,66,4);b(lit,k===1?24:-90,-45,66,1.7)
   b(red,k===1?24:-90,-32,66,3)
  }
  f(deep,'M-111 -106Q-92 -91 -61 -100L0 -156L57 -101Q89 -89 111 -106L101 -91L84 -87L63 -80H-67L-85 -86L-101 -91Z')
  f('#71455f','M-110 -105Q-46 -95 -5 -153H5Q51 -97 110 -105Q63 -88 0 -89Q-56 -86 -110 -105Z')
  f('#46405b','M4 -151Q26 -110 66 -95L45 -87H-25Q-1 -128 4 -151Z')
  f('#ab6163','M-5 -151Q-46 -99 -104 -104L-73 -96L-46 -92Q-19 -111 -5 -151Z')
  f(lit,'M-3 -153Q-48 -97 -99 -104Q-56 -94 -3 -153Z M-8 -148Q-23 -112 -53 -94L-47 -93Q-18 -117 -8 -148Z M-114 -111Q-87 -96 -48 -95Q-1 -89 53 -95Q88 -96 114 -111L107 -103Q85 -93 50 -92Q4 -86 -52 -92Q-99 -95 -111 -106Z')
  f(deep,'M-9 -148L-6 -153L-4 -161L0 -171L4 -161L5 -154L10 -148Z')
  o('#cf7250',0,-162,4.5,5);o('#ffe0a2',-1,-164,2.1,2.2)
  b(wood,-22,-86,44,10);b(deep,-16,-84,32,7);b(lit,-10,-82,20,1.5,.6)
 })
}


// A level marble crossing to the north bank. Water is left visible in all five bays.
function flatBridge(c,x,y,s=1){
 brush(c,x,y,s,(f,b,o)=>{
  const stone='#b3a4a1',lit='#f1d5a6',ink='#514c61',glow='#ffe5b7',mid='#827d87'
  for(let i=-5;i<=5;i+=2){
   let z=i*32
   b(ink,z-7,-40,14,42);b(stone,z-7,-38,8,38)
   b(mid,z-10,-6,20,6);b(lit,z-10,-6,14,1.6)
   b(mid,z-12,-38,24,8);b(stone,z-10,-30,15,4)
   b(ink,z-14,-38,28,4);b(lit,z-6,-24,2,18)
   b(mid,z-11,-68,22,21);b(stone,z-9,-68,13,21);b(lit,z-9,-68,2,17)
   b(mid,z-12,-72,24,5);b(lit,z-11,-73,22,2.7)
   b(ink,z-4,-63,8,10);o(stone,z,-58,3.6,4)
   o(glow,z-1,-60,1.4,1.5)
   if(i!==5){
    for(let j=0;j<5;j++){
     let v=z+15+j*8.6
     b(stone,v-2,-63,4,17);o(stone,v,-55,3.15,4)
     b(lit,v-1.8,-59,1.7,11)
    }
    b(mid,z+10,-66,44,5);b(glow,z+10,-66,44,1.5)
   }
  }
  b(ink,-176,-43,352,6);b(mid,-178,-47,356,6)
  b(stone,-180,-51,360,6);b(glow,-180,-50,361,2)
  for(let i=-163;i<=160;i+=23)b('#ffeeb7',i,-44,15,1,.43)
 })
}
module.exports={northCourt,islandPavilion,flatBridge}
