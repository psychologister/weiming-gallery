/* All scrolling distances are measured in the same 1280 x 720 world.
   Water mirrors the current frame. No actor, bird or highlight is baked into a reflection. */
;(function(){
'use strict'
const {clamp,smooth,mix,palette,step,ground,surface:Y}=LakeRoute
const {cos,sin,abs,min,max,floor,round,PI}=Math,tau=2*PI
const {planes,colors,scale}=LakeData
const images=new Map(),layers=Object.fromEntries(planes.map(p=>[p.name,p]))
let n=183,random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const dust=Array.from({length:140},()=>[random(),random(),random(),random()])
const glimmers=Array.from({length:570},()=>[random(),random(),random(),random()])
const prefetch=async progress=>{
 const files=planes.flatMap(p=>p.parts.map(q=>q[2]))
 let count=0
 await Promise.all(files.map(name=>new Promise((ok,fail)=>{
  const img=new Image()
  img.onload=()=>{images.set(name,img);progress(++count/files.length);ok()}
  img.onerror=()=>fail(Error('无法载入 '+name))
  img.src=window.LakePack?.[name]||'lake/'+name+'.webp'
 })))
}
function renderer(canvas){
 const screen=canvas.getContext('2d',{alpha:false}),s=canvas.width/1280
 let c=screen
 const near=document.createElement('canvas')
 near.width=canvas.width;near.height=canvas.height
 const bank=near.getContext('2d')
 const mirror=document.createElement('canvas')
 mirror.width=canvas.width;mirror.height=Math.ceil(310*s)
 const m=mirror.getContext('2d')
 const {cat,person}=LakeActors
 let cam=0,t=0,P={},night=0
 function plane(name){
   const {parts,speed,height,y}=layers[name]
   // Both sides of a tile share one rounded device coordinate. Include the source bleed.
   const scroll=round(cam*speed*s)
   for(const [x,w,file] of parts){
     const a=round(x*s)-scroll,b=round((x+w)*s)-scroll
     if(b<0||a>=canvas.width)continue
     c.drawImage(images.get(file),4*scale,0,w*scale,height*scale,a/s,y,(b-a)/s,height)
   }
 }
 function fill(color,x,y,w,h,a=1){c.fillStyle=color;c.globalAlpha=a;c.fillRect(x,y,w,h);c.globalAlpha=1}
 function grad(y,h,...args){let g=c.createLinearGradient(0,y,0,y+h);args.forEach((a,i)=>g.addColorStop(i/(args.length-1),a));return g}
 function shape(points,col,a=1){
   c.beginPath();c.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.closePath();c.fillStyle=col;c.globalAlpha=a;c.fill();c.globalAlpha=1
 }
 function oval(x,y,w,h,col,a=1){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.globalAlpha=a;c.fill();c.globalAlpha=1}
 function glow(x,y,w,h,col,a){
   if(a<=.002)return
   c.save();c.translate(x,y);c.scale(w,h)
   const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.41,col+'80');g.addColorStop(1,col+'00')
   fill(g,-1,-1,2,2,clamp(a));c.restore()
 }
 function star(x,y,r,alpha){
   glow(x,y,r*5,r*5,'#ffe495',alpha*.4)
   oval(x,y,r,r,'#fff7c7',alpha)
   if(r>1.8){fill('#fff8cd',x-r*2.6,y-.55,r*5.2,1.1,alpha*.87);fill('#fffef9',x-.53,y-r*1.8,1.06,r*3.6,alpha)}
 }
 function reflect(y,h,compress,alpha,basis,power,source=canvas){
   const top=round(y*s),bottom=round((y+h)*s),height=bottom-top
   m.setTransform(1,0,0,-1,0,height)
   m.clearRect(0,0,mirror.width,height)
   m.drawImage(source,0,top-Math.ceil(height/compress),canvas.width,Math.ceil(height/compress),0,0,mirror.width,height)
   c.save();c.resetTransform()
   for(let d=0,j=0;d<height;j++){
     const k=d/height
     const w=min(height-d,1+floor((1.18+k*2.8)*s*(.73+.32*sin(j*11))))
     const dx=round(s*power*(.21+k*1.55)*(sin(d*.13/s+t*1.4)+sin(t*1.9-d*.084/s)+sin(basis*3+j*2.4)*.68))
     c.globalAlpha=alpha*(1-.36*k)
     c.drawImage(mirror,0,d,mirror.width,w,dx-5,d+top,mirror.width+10,w)
     d+=w
   }
   c.restore()
 }
 function ripples(y,height,speed,amount,col,spot){
   for(let i=0;i<amount;i++){
     const [a,b,d,e]=glimmers[i]
     const x=((a*1400+14000-speed*cam+5*sin(t*.84+b*57))%1400)-60
     const w=b*b*height,yy=y+w
     const wave=.54+.38*sin(t*(1.1+e)+a*90+d*51)
     const lit=clamp(1-abs(x-spot)/156)*wave
     const size=(1+d*d*33)*(.71+b*.64)*(.58+wave*.57)
     shape([x-size,yy,x,yy-.6-e,x+size,yy-.48,x+3,yy+e],lit>.27?P.white:col[i%3],clamp(.082+.24*wave+lit*.68))
     if(lit>.42&&d>.41)star(x,yy,1.88*e+.72,lit)
   }
 }
 function bird(x,y,z,k,phase){
   const flap=sin(phase)*.89
   c.save();c.translate(x,y);c.scale(k*z,z);c.rotate(-.13+sin(phase*.58)*.13)
   glow(0,0,52,42,'#fff4ac',.32)
   shape([-12,1,-32,-10,-9,-5,0,-4,12,-6,17,-3,24,-1,16,0,9,4,0,6,-14,2,-31,10],'#fffde7')
   shape([4,0,7,-8,-1,-11-17*flap,-19,-13-22*flap,-10,-5-10*flap,-9,1],'#fff9dc')
   shape([8,0,1,8,-4,10+12*flap,-25,12+17*flap,-12,4+6*flap,-9,1],'#fffdec')
   c.restore()
 }
 function birds(burst){
   const x=640-(cam-step)*.84
   if(x<-526||x>1835)return
   const k=1
   for(let j=0;j<5;j++){
     const q=t*.64+j*1.8
     const u=x+k*(sin(t*.41+j*.18)*84+(j-2)*122)+burst*k*(392+j*29)
     const v=206+sin(j*3.76)*47+cos(q)*19-burst*223
     bird(u,v,1.09*(.92+.27*sin(j*1.3)),k,t*4.55+j)
   }
 }
 // The second grove is quieter. A few pale moths scatter out of the reeds
 // when the visitor emerges, then settle again into the shaft of evening light.
 function glade(burst){
   const center=656-(cam-3*step)*.91
   if(center<-480||center>1740)return
   for(let j=0;j<10;j++){
      const [a,b,d,e]=dust[j+69]
      const u=t*(.6+.3*d)+j*4
      const x=center+(a-.5)*696+sin(u)*37+burst*(a-.45)*174
      const y=372-b*174+cos(u*1.27)*27+sin(u*2.3)*10-burst*(44+87*d)
      const z=.35+d*.65
      const flap=.18+.82*Math.abs(sin(8.3*t+9*j))
      if(x<0||x>1280)continue
      c.save();c.translate(x,y);c.rotate(-.42+.44*cos(u));c.scale(z,z)
      glow(0,-3,31,24,'#bcecff',.23+.14*flap)
      c.scale(flap,1)
      shape([0,0,-12,-8,-10,-1,-4,3,-8,6,-3,7,0,3,5,6,8,3,5,1,11,-5,10,-11,3,-6],'#d2f0ff',.9)
      shape([0,0,-6,-5,-4,0,0,4,4,0,6,-7],'#ffffda')
      c.restore()
   }
 }
 function koi(x,y,z,k,a,orange){
   c.save();c.translate(x,y);c.scale(z*k,z);c.rotate(a)
   const f=sin(t*4+x*.025)*6
   shape([-51,f-10,-34,0,-7,-8,17,-7,34,-3,36,1,28,6,7,9,-27,3,-54,9+f,-48,f],orange?'#ff7939':'#ffe7ad',.95)
   shape([-38,0,-28,-2,-14,-6,-7,-3,-8,4,-22,4],'#fffbe4',.87)
   shape([12,-7,21,-6,26,-3,21,5,10,8,4,3],orange?'#ffedbd':'#fc6a23')
   shape([2,0,8,5,-9,13,-5,4],'#ffdf8b',.85);oval(29,-2,1.66,1.66,P.ink,.96)
   c.restore()
 }
 function ring(x,y,f){
   if(f<0||f>1)return
   c.beginPath();c.ellipse(x,y,9+75*f,2+12*f,0,0,tau)
   c.strokeStyle='#fff6cf';c.globalAlpha=.83*(1-f);c.lineWidth=1.38;c.stroke();c.globalAlpha=1
 }
 function drawWaterLife(g,stim){
   for(let i=0;i<17;i++){
     let x=3710+(i%5)*210+floor(i/5)*1000-cam,ang=t*(.35+i%3*.042)+i*1.7
     if(x<-380||x>1735)continue
     let a=x+sin(ang)*187,y=589+(i*87%106)+cos(ang)*21
     if(i<10){a+=(656-a)*stim*.6;y-=stim*32}
     const pool=g.splashes[g.splashes.length-1]
     if(pool&&t>=pool.t&&abs(pool.x-cam-a)<313){
       let f=sin(clamp((t-pool.t)/2.21)*PI)
       a+=(pool.x-cam-a)*f*.44;y+=(pool.y-y)*f*.38
     }
     koi(a,y,.55+(i%4)*.13,cos(ang)>0?1:-1,-sin(ang)*.26,i%3!==2)
     if(i%3===1)ring(a+16,y,(t*.37+i*.1)%1)
   }
   for(const r of g.splashes){ring(r.x-cam,r.y,(t-r.t)/1.8);ring(r.x-cam,r.y,(t-r.t-.24)/1.8)}
 }
 function beams(cx,k,side){
   if(k<.01)return
   const flare=grad(0,546,'#fff7cb00','#fff4b8','#ffeebc2a','#fff1ca00')
   for(let j=0;j<17;j++){
    const z=dust[j],x=cx-145+z[1]*318+7*sin(t*.44+z[2]*12),w=2+z[0]**2*54,u=side*(145+z[1]*109)
    shape([x-6,-12,x+6,-12,x+u+w,569,x+u-w,569],flare,k*(.015+z[2]*.056))
   }
   glow(cx,117,322,334,'#fff4b8',k*.28);glow(cx+side*175,422,227,189,'#fff8ae',k*.13)
 }
 function flutter(g,intensity){
   for(let j=0;j<99;j++){
    const [a,b,d,e]=dust[j],x=((a*1410+21150-cam*(.42+.8*e)+t*2.2+17*sin(d*14+t*.55))%1410)-65
    const y=36+((b*516+51600-t*(4+3*e))%516)+12*sin(x*.012+t)
    let strength=clamp((.25+.23*sin(t*1.7+d*76)+night*.25)*(1+intensity))
    if(j<26&&strength>.38)star(x,y,d*1.91+.52,strength)
    else oval(x,y,1.76*d+.32,1.58*d+.39,P.tip,strength)
   }
   for(let i=0;i<24;i++){
     let a=dust[55+i],x=step*4+640-cam+(a[0]-.5)*2050
     if(x<-144||x>1427)continue
     const y=((a[1]*550+t*(24+31*a[2]))%565)
     c.save();c.translate(x+67*sin(t*.94+i),y);c.rotate(t*1.28+i)
     oval(0,0,3+4*a[2],.9+2*abs(sin(t+i)),i%3===1?P.tip:P.flower,.86)
     c.restore()
   }
 }
 const frame=(g)=>{
   cam=g.camera;t=g.t;night=g.night
   P=palette(cam,colors)
   const a=g.event,age=t-a.at,active=age>0&&age<4.2
   const burst=i=>active&&a.id===i?smooth(.22,2.1,age)*(1-smooth(2.4,4.2,age)):0
   const pose=g.kneel>=0?a.id:-1
   const sunY=69+92*g.progress+32*smooth(.75,.89,g.progress)
   const sunX=714-(cam-step*4)*.33
   const disk=smooth(7510,8170,cam)*(1-smooth(9300,10220,cam))*(1-smooth(.876,.964,g.progress))
   const gap=1-smooth(150,950,min(abs(cam-step),abs(cam-3*step)))
   const east=816-384*smooth(2180,4120,cam)
   const point=east+(sunX-east)*smooth(6470,8380,cam)+(474-sunX)*smooth(9310,10480,cam)
   c.setTransform(s,0,0,s,0,0);c.globalAlpha=1
   const base=mix(P.sky,'#283668',night*.92)
   fill(grad(0,Y,base,mix(P.far,P.air,.44),P.air),0,0,1280,Y)
   glow(point,147,594,343,P.air,.81)
   if(disk>.001){
    glow(sunX,sunY,315,226,'#ffc668',disk*.83)
    glow(sunX,sunY,91,86,'#ffe7b1',disk*.87)
    oval(sunX,sunY,34,34,'#fff7d1',disk)
   }
   if(night>0){
     fill(grad(0,Y,'#303069','#644f88','#ec8b90'),0,0,1280,Y,.78*night)
     for(let i=11;i<97;i++){const [x,y,z]=dust[i];star((x*1510+4530-cam*.06)%1510,y*201,.61+1.11*z,night*(.48+.4*sin(t*.83+i)))}
   }
   if(night>.06&&cam>8450){
     const mx=786+.23*(10800-cam),my=102-14*night
     glow(mx,my,82,74,'#ffedc2',night*.24)
     c.save();c.translate(mx,my);c.rotate(.55)
     c.beginPath();c.arc(0,0,19,-PI*.6,PI*.6)
     c.bezierCurveTo(12,11,12,-11,-5.87,-18.07)
     c.fillStyle='#fff8d8';c.globalAlpha=night*.94;c.fill();c.restore()
   }
   if(a.id===5&&age<6.2){
     const k=smooth(.25,4.9,age)
     for(let j=0;j<39;j++){
       let f=k-j*.0028
       if(f<.02)break
       const x=125+f*627,y=28+f*222-22*sin(PI*f)
       fill('#fff8c1',x,y,3,1.52,(1-j/39)*sin(f*PI))
       if(j===0)star(x,y,3,sin(f*PI))
     }
   }
   plane('hills');plane('shore')
   fill(grad(Y,380,P.water,P.glint,P.water,P.lake),0,Y,1280,380)
   reflect(Y,214,.93,.89,7,1.38)
   glow(point,445,166,112,P.sun,.31)
   ripples(Y,187,.60,330,[P.water,P.lake,P.white],point)
   // Isolate the island and bridge before reflecting them. Their waterline is closer
   // to the camera, and the distant shoreline must never be reflected a second time.
   c=bank;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1280,720)
   plane('islets')
   c=screen
   reflect(412,105,.86,.68,3,1.3,near)
   c.drawImage(near,0,0,1280,720)
   const tidal=cam<8230
   if(tidal){
     c=bank;c.setTransform(s,0,0,s,0,0)
     c.clearRect(0,0,1280,720)
   }
   plane('wood')
   beams(790-(cam-step)*.48,1-smooth(200,1090,abs(cam-step)),-1)
   beams(424-(cam-3*step)*.48,1-smooth(200,1100,abs(cam-3*step)),1)
   if(cam<3650)birds(burst(1)*.38)
   if(cam>4680)glade(burst(3))
   const px=g.x-cam,py=ground(g.x),cx=g.cat.x-cam,cy=ground(g.cat.x)
   function visitors(){
     if(abs(cam-6480)<1250){
       let x=7346-cam-68*smooth(6100,6560,cam)-62*burst(3),dx=burst(3)
       oval(x,508,34,3,P.ink,.45)
       cat(c,x,508,-1,dx*15,.79*abs(sin(dx*PI)),0,t+.5,1)
     }
     const towards=(pose===2||pose===3||pose===5)&&g.pet>.4?1:g.cat.dir
     const hop=pose===4?sin(PI*smooth(.79,1.52,age)):0
     cat(c,cx,cy-21*hop,towards,g.cat.phase,g.cat.move,pose===0||pose===-1?g.pet:0,t,0,
         g.pet*(pose===2?.47:pose===1||pose===5?-.43:pose===4?-.67:0))
     person(c,px,py,g.dir,g.phase,g.move,g.pet,t,pose)
   }
   if(tidal){
     screen.drawImage(near,0,0,1280,720)
     visitors()
     c=screen
     fill(grad(518,202,mix(P.water,P.glint,.13),P.lake),0,518,1280,203)
     glow(point,533,282,236,P.glint,.34)
     reflect(518,202,.94,.85,2,1.29,near)
     ripples(518,206,1,492,[P.lake,P.water,P.glint],point)
     drawWaterLife(g,burst(2))
   }
   plane('path')
   const tail=smooth(7760,8410,g.x),side=2*smooth(9280,10180,cam)-1
   if(tail>.04){
     c=bank;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1280,720)
     visitors()
     c.globalCompositeOperation='source-in';fill('#241d39',0,0,1280,720);c.globalCompositeOperation='source-over'
     c=screen;c.save();c.globalAlpha=.31*tail*(1-night*.82)
     c.translate(0,py+2);c.transform(1,0,-side*.8,-.24,0,0);c.translate(0,-py)
     c.drawImage(near,0,0,1280,720);c.restore()
     oval(px+side*17,py+4,53,5,P.ink,.18*tail)
     oval(cx+side*13,cy+3,39,4,P.ink,.22*tail)
   }
   if(abs(cam-8764)<1270){
    const x=9625-cam;oval(x,ground(9625),34,4,P.ink,.34)
    cat(c,x,ground(9625),-1,0,0,.15+.15*sin(t*1.4),t+2,2)
   }
   oval(px,py,36,3.3,P.ink,.46);oval(cx,cy,33,3.1,P.ink,.44)
   visitors()
   if(active&&a.id===4){
     const f=smooth(0,1.37,age),d=smooth(1.93,3.01,age)
     const x=a.x-cam-43+(1-f)*(sin(t*6)*41-60)+d*55
     const y=ground(a.x)-111-(1-f)*225+d*91
     glow(x,y,44,42,'#fff594',.48*(1-d))
     c.save();c.translate(x,y);c.rotate((1-f)*6+.55+d*3.8)
     shape([-13,4,-8,-4,2,-8,13,-5,8,3,-1,6],'#ffe67e')
     shape([-13,4,2,-8,13,-5],'#ff9b41');c.restore()
   }
   if(g.pet>.05)glow(cx-19*g.dir,cy-42,55,54,P.tip,.22*g.pet)
   if(active){
     for(let j=0;j<15;j++){
       const [a1,b,d]=dust[j],f=clamp((age-.55-b*.9)/1.69)
       if(f>0&&f<1)star(a.x-cam+(a1-.5)*f*247,ground(a.x)-45-f*(54+91*d),2.5*sin(f*PI)+.5,sin(PI*f))
     }
   }
   plane('front')
   const past=smooth(4300,10100,g.furthest-g.x)
   if(past>.01)fill(grad(0,720,'#795488','#ee8544','#2b3463'),0,0,1280,720,past*.2)
   if(night>.001){
     fill(grad(0,720,'#182455','#293565','#111936'),0,0,1280,720,night*.48)
     for(const x of [246,272,310,325]){
       let wx=x+.6*(10800-cam)
       glow(wx,296,22,21,'#ffc56e',night*.73);oval(wx,296,2.7,3.68,'#ffe193',night*.81)
       glow(wx,365,15,17,'#ffc374',night*.41)
     }
   }
   flutter(g,gap)
   fill(grad(0,720,'#04191d33','#04191d00','#04191d00','#04191d00','#031c2560'),0,0,1280,720)
 }
 return frame
}
window.LakeWorld={prefetch,renderer}
})()
