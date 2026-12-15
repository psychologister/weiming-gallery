'use strict'
const {elevation}=require('./campus.cjs')
// Garden facades at dusk, painted in local, parallel coordinates.
function suite(t){
 const {r,f,g,o,m,box,noise,l,rnd}=t
 const ink='#342e48',ox='#813735',cream='#ffe6ad'
 function wall(x,y,w,h){
  const a=box(x,y,w,h)
  f(g(x,y,x+w,y+h,'#656077','#b6a59d','#8a8089'),a)
  m(a,()=>{
   for(let j=0;j<h;j+=4){
    r(ink,x,y+j,w,.75,.2)
    for(let u=x-(j%8?6:0);u<x+w;u+=12){
     if(rnd()>.3)r(ink,u,y+j,.85,4,.16)
     if(rnd()>.8)r(cream,u,y+j,12,4,.1)
    }
   }
  })
  noise(a,x,y,w,h,w*h/54)
 }
 function window(x,y,w,h,lit=true,n=3){
  r(ink,x-3,y-4,w+6,h+8)
  r(ox,x-1,y-1,w+2,h+1)
  r(g(x,y,x+w,y+h,...(lit?['#b56250','#ffbf70','#ffdf9c']:['#342c49','#71576b','#a88681'])),x+2,y+2,w-4,h-4)
  for(let i=1;i<n;i++)r(ox,x+w*i/n-1,y,2.1,h)
  for(let i=1;i<=3;i++)r(ox,x,y+i*h/4-1,w,1.65)
  r('#dbb298',x-4,y+h,w+8,3);r(ink,x-2,y+h+3,w+4,3,.46)
 }
 function tiled(x,y,w,h,inset,pal){
  const b=x+w,a=y+h
  const roof='M'+x+' '+a+'q'+inset*.6+' '+(-h*.24)+' '+inset+' '+(-h)+'h'+(w-2*inset)+'q'+inset*.4+' '+h*.76+' '+inset+' '+h+'Z'
  f(g(x,y,x,a,...pal),roof)
  m(roof,()=>{
    for(let i=0;i<w;i+=5){
     const d='M'+(x+i)+' '+a+'l'+(inset*(1-2*i/w)*.2)+' '+(-h)
     l(ink,d,2,.42);l(cream,d,.7,.42)
    }
    for(let j=y+4;j<a;j+=5)r(ink,x,j,w,1,.25)
    noise(roof,x,y,w,h,w*h/46)
  })
  r('#34263b',x,a,w,6);r(pal[0],x,a,w,2);r(ink,x+inset-6,y-3,w-inset*2+12,5)
  r('#f4bf92',x+inset-6,y-4,w-inset*2+12,1.9)
  for(let i=x+1;i<b;i+=5)o(pal[1],i,a+1,2.1,2.1)
 }
 function steps(cx,y,n){
  for(let i=0;i<5;i++){
   r('#645566',cx-n/2-i*4,y+i*4,n+8*i,4)
   r('#d6b4a2',cx-n/2-i*4,y+i*4,n+8*i,1.6)
  }
 }
 return {wall,window,tiled,steps,ink,ox,cream}
}
function villa61(C,x,y,width){
 elevation(C,x,y,width,432,268,t=>{
  const {f,r,l,g,light}=t,{wall,window,tiled,steps,ink,ox,cream}=suite(t)
  const tile=['#d78664','#ac5345','#754049']
  wall(81,64,326,196);wall(321,11,20,74);r('#594859',318,9,26,7)
  r(ink,81,78,326,21,.52);r(ink,81,167,326,5,.38);r('#e0b49b',81,165,326,3)
  for(let j of [110,178,251,339]){
   window(j,108,37,40,j==178||j==339)
   window(j,187,37,43,j!=339)
  }
  tiled(61,28,363,51,63,tile)
  wall(21,162,105,94)
  window(33,185,82,46,true,6)
  tiled(8,136,134,30,27,tile)
  r(ink,158,167,58,82);r(ox,164,173,48,78)
  window(171,180,31,40,true,2);steps(187,248,70)
  for(let u of [144,222]){r('#74423d',u,167,8,81);r('#c17c61',u,170,2,77)}
  tiled(126,141,124,22,20,tile)
  f('#392952','M22 184L66 168L184 179L152 209L117 249H22Z',.18)
  light(176,198,62,76,51);light(349,124,61,66,32,.62)
  for(let a of [275,326]){l(ink,'M'+a+' 219a19 19 0 1 0 .1 0',2)}
  l(ink,'M275 238l21 -28l9 28h-30m30 0l14 -27h-23m30 27l-11 -34h8m-18 34l-12 -34h-5h13',2.5)
 })
}
function jingYuan(C,x,y,width){
 elevation(C,x,y,width,792,264,t=>{
  const {r,f,g,o,rnd,light,group}=t,{wall,window,tiled,steps,ink,ox,cream}=suite(t)
  const tile=['#71687a','#534c61','#38344d']
  wall(35,110,722,140)
  r(ink,68,124,656,110)
  for(let a=0;a<9;a++){
   const x=72+a*72
   r(ox,x,137,71,92);window(x+8,149,55,56,a%4!==0,5)
   if(a===4)window(x+9,157,54,83,true,4)
   r('#bd6145',x-4,131,10,106);r('#e29965',x-3,136,2,98)
   r('#d4ab8c',x-7,234,16,7)
   for(let j=0;j<5;j++)o('#deb373',x+9+j*13,129,4,2.2,.72)
  }
  r(ox,714,133,11,101);r(ink,35,114,722,23,.39)
  r('#683940',53,114,687,9);r('#be8355',53,117,687,2)
  tiled(4,34,784,78,91,tile)
  for(let i of [1,-1])group(()=>{
   const a=i===1?4:788
   f(ink,'M'+a+' 117l'+(-i*3)+' -19q'+i*12+' 13 '+i*53+' 12v7Z')
  })
  tiled(272,109,248,36,51,tile);steps(396,244,155)
  for(let u of [313,466]){r('#763532',u,149,11,94);r('#d16e48',u,149,3,90)}
  for(let i=0;i<600;i++){
   const a=rnd()*197+29,b=111+rnd()*(138-.7*(a-29))
   o(['#553649','#a4463b','#d26942','#943c37'][i%4],a,b,2+rnd()*5,2+rnd()*5,.87)
  }
  light(401,210,105,73,70,.54);light(566,168,82,65,39,.48)
 })
}
module.exports={villa61,jingYuan}
