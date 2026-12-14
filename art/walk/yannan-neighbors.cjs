'use strict'
const {elevation}=require('./campus.cjs')
// Garden photographs, tile type, window forms and addresses:
// https://news.bjd.com.cn/2025/08/05/11260532.shtml  nos. 54 and 56
// https://jjgcb.pku.edu.cn/gcdt/1059jjgcb67406.htm  no. 57, after restoration
function home(C,x,y,width,w,h,draw){
 elevation(C,x,y,width,w,h,t=>{
  const {r,f,l,o,m,g,box,group,rnd,light,noise}=t
  const ink='#39374f',red='#914039',edge='#ffdda3'
  function brick(x,y,w,h,bright=false){
   const face=box(x,y,w,h)
   f(g(x,y,x+w,y+h,...(bright?['#807b87','#cbbc9f','#998d88']:['#575667','#8d8884','#aa987e'])),face)
   noise(face,x,y,w,h,w*h/80)
   m(face,()=>{
    for(let j=0;j<h/4;j++){
     r(ink,x,y+4*j,w,.8,.21)
     for(let a=x-6*(j%2);a<x+w;a+=12){
      if(rnd()>.59)r(ink,a,y+4*j,.8,4,.18)
      if(rnd()>.82)r(edge,a+1,y+4*j,11,3.8,.09)
     }
    }
   })
  }
  function pane(x,y,w,h,n,warm=false){
   r(ink,x-2,y-2,w+4,h+4)
   r(warm?g(x,y,x+4,y+h,'#895353','#ffd091','#cc865e'):g(x,y,x+3,y+h,'#44516a','#798b90','#475269'),x,y,w,h)
   m(box(x,y,w,h),()=>{
    for(let j=0;j<n;j++){
     let a=x+w*j/n
     f('#fff4bd',`M${a+4} ${y+3}h${w/n-6}l${6-w/n} ${h*.53}Z`,rnd()*.25)
     r(red,a,y,3,h);r(edge,a+2,y,1,h,.56)
    }
    for(let v of [0,.23,.48,.95])r(red,x,y+v*h,w,2.5)
   })
   r(red,x+w-3,y,3,h)
   r('#d8bd96',x-3,y+h+2,w+6,2)
   r(ink,x-2,y+h+4,w+4,2,.64)
  }
  function roof(x,y,w,h,n){
   const arch=`M${x+17} ${y+5}H${x+w-17}L${x+w} ${y+h}H${x}Z`
   f(g(x,y,x+.26*w,y+2*h,'#464157','#85818a','#b6a68a'),arch)
   m(arch,()=>{
    for(let j=0;j<n;j++){
     const u=x+17+(w-34)*j/(n-1),v=x+w*j/(n-1)
     l('#3a374d',`M${u} ${y+5}L${v} ${y+h}`,3.8,.8)
     l('#e4d1af',`M${u+1} ${y+5}L${v+1} ${y+h}`,2.4,.6)
    }
    for(let j=y+6;j<y+h;j+=5)r(ink,x,j,w,.8,.29)
    f('#31304c',`M${x} ${y}h${w*.6}l-81 18l-27 -4l-20 22l-76 -6l-44 35H${x}Z`,.35)
   })
   r('#5b5866',x+13,y+2,w-26,5)
   r('#cec0a3',x+13,y+2,w-26,1.6)
   r(ink,x,y+h,w,7)
   for(let i=0;i<n;i++)o(i%4?'#aaa193':'#c5b095',x+2+(w-4)*i/(n-1),y+h,2.5,2.1)
  }
  draw({...t,brick,pane,roof,ink,red,edge})
 })
}

// Ivy-covered, two-storey gable of no.54 above the courtyard wall.
function villa54(C,x,baseY,width=330){
 home(C,x,baseY,width,384,270,({r,f,l,o,g,m,brick,pane,light,rnd,group,ink,red,edge})=>{
   brick(22,99,356,168)
   r('#625566',16,94,368,12)
   r('#a25b46',15,93,369,5)
   for(let u of [42,76,308,340]){
     pane(u,117,20,36,1,u===308)
     pane(u,181,23,45,1,u===340)
   }
   r('#b7a583',24,154,354,5)
   const gable='M85 77L188 9L291 77V269H85Z'
   m(gable,()=>{
     brick(84,4,211,268,true)
     f(ink,'M65 0H294V104L188 29L84 111Z',.52)
     f(ink,'M80 80L143 31L159 111L141 201L111 260L84 260Z',.3)
     r('#574654',85,154,206,6)
     r('#c7b097',85,155,206,3)
     r('#675265',85,242,206,25)
   })
   l('#523345','M65 83L188 7L311 83',10)
   l('#a45443','M65 80L188 4L311 80',5)
   l('#f0be82','M67 76L188 2L309 76',2)
   pane(135,87,109,48,4)
   pane(135,175,109,53,4,true)
   for(const a of [113,264]){
     r('#998879',a-7,81,14,180)
     r('#d6bb91',a-8,78,16,4)
     r('#685661',a-8,83,16,2)
     r('#d2b89a',a+5,84,2,175)
   }
   brick(17,55,91,108)
   r('#665456',12,52,99,8)
   r('#ca965e',12,51,99,2.4)
   brick(0,143,110,127)
   r('#645560',0,139,113,8)
   r('#c6b290',0,139,113,3)
   light(211,127,52,64,45,.75)
   const leaves=['#3f5941','#7c863d','#a58b37','#d0ad45','#c26d36','#b64c33']
   for(let k=0;k<23;k++){
     let u=17+rnd()*96,v=53+14*rnd(),a=35+rnd()*85
     if(k%4===0){v=142;a=112*rnd()}
     if(k>18){u=174-74*rnd();v=13+(183-u)*.62;a=27+rnd()*41}
     for(let j=0;j<a;j+=2.6){
       const i=u+9*Math.sin(j/15+k*.8)+rnd()*16-7,b=v+j,z=Math.min(5,Math.floor(rnd()*3+2*j/a+(k%4===0?1:0)))
       group(()=>{C.translate(i,b);C.rotate((rnd()-.35)*2.5);f(leaves[z],'M0 0l-5 -3l2 -4l6 1l4 4l-3 4Z',.96)})
       if(j%4<2)o(edge,i+2,b-3,2,1,.56)
     }
   }
 })
}

// Red timber porch with an off-centre entrance and a continuous grey roof.
function hall56(C,x,baseY,width=477){
 home(C,x,baseY,width,556,174,({r,f,l,o,g,m,brick,pane,roof,light,ink,red,edge})=>{
   brick(14,46,528,107,true)
   for(let j=0;j<4;j++){
     let p=24+129*j
     r('#5c3239',p,52,119,75)
     pane(p+4,61,111,58,5,j===2)
     r('#bc664c',p,121,119,3)
     if(j===1){
       r(red,p+40,59,42,89)
       pane(p+44,63,34,54,2,true)
       r('#8f4337',p+44,129,34,14)
       o(edge,p+75,131,1.7,1.7)
     }
   }
   r('#4a3446',12,44,532,15)
   for(let j=0;j<5;j++){
     const p=18+129*j
     r('#653540',p-6,51,12,99)
     r('#b44b37',p-3,51,7,99)
     r('#e1895e',p+3,51,2,99)
     r('#7f403d',p-12,49,24,11)
     r('#655057',p-7,144,14,7)
     r('#cdb490',p-7,144,14,2)
     r('#386168',p-8,49,16,5)
     r('#ce9252',p-6,49,3,8)
   }
   for(let j=0;j<51;j++)r('#a57745',22+j*10,48,4,5,.84)
   f(ink,'M14 36H542V67L391 63L328 76L245 66L216 93L16 67Z',.43)
   r('#796873',13,149,530,8)
   r('#e9c990',13,149,530,2)
   for(let j=0;j<4;j++){
     r('#675f66',141-5*j,154+5*j,142+10*j,5)
     r('#d1b495',141-5*j,154+5*j,142+10*j,2)
   }
   roof(1,2,554,41,74)
   light(410,93,84,47,54,.96)
   light(89,131,59,18,20,.84)
 })
}

// No.57. The gaps between the wall bricks remain transparent at every scale.
function gate57(C,x,baseY,width=409){
 home(C,x,baseY,width,450,172,({r,f,l,o,g,m,box,group,brick,roof,light,ink,edge})=>{
   for(let d of [-1,1])group(()=>{
     C.translate(225,0);C.scale(d,1)
     brick(42,141,183,31)
     m(box(47,90,178,53),()=>{
       for(let j=0;j<9;j++)for(let i=0;i<15;i++){
         const u=41+i*14+(j%2)*7
         r('#837884',u,90+j*6,11,6)
         r('#d7bd96',u,90+j*6,11,1.8)
       }
     })
     r('#786a6d',44,82,181,8)
     r('#cdb48c',42,81,183,3)
     r(ink,43,140,182,4)
   })
   brick(168,48,114,124,true)
   r('#24273a',184,66,82,103)
   r(g(192,64,252,167,'#17192a','#343446','#172539'),189,76,72,87)
   r('#101626',224,77,2,85)
   for(let d of [-1,1])group(()=>{
      C.translate(225,0);C.scale(d,1)
      o('#bd8453',7,107,4,4)
      o('#f8d69b',7,106,2.4,2.4)
      o('#cb905a',7,112,4,4)
      o('#2a2533',7,112,2.8,2.8)
      r('#6b6474',24,157,14,14)
      r('#c2b39c',25,157,12,5)
      f('#b2ac9c','M25 157L25 145L28 141L27 137L29 134H35L37 138L34 142L37 148V157Z')
      l('#837b79','M27 146L31 151L35 147M29 139L33 140',1.8)
      o(edge,29,137,1.9,1.3,.8)
   })
   for(let [u,w,c] of [[164,122,'#6f6261'],[161,128,'#a19a94'],[158,134,'#544a50']])r(c,u,58-(164-u)*2,w,7)
   roof(157,7,136,31,21)
   l('#978f86','M176 12L169 2M274 12L281 2',4)
   for(let i=0;i<22;i++)r('#b1a698',160+6*i,44,3,5)
   r('#223248',265,89,15,12)
   l('#f5d39c','M271 92H268V95Q273 95 270 98H268M274 92H278L275 98',1.3)
   light(262,78,23,19,13,.8)
 })
}
module.exports={villa54,hall56,gate57}
