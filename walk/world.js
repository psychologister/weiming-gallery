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
// Moonlight is a second set of pigments. Mix the two exposures on each
// scrolling plane so water catches the new colors before it reflects anything.
const nightTiles=new Map()
function inMoonlight(name,source){
 if(nightTiles.has(name)){
   const tile=nightTiles.get(name);nightTiles.delete(name);nightTiles.set(name,tile);return tile
 }
 const out=document.createElement('canvas')
 out.width=source.width;out.height=source.height
 const ctx=out.getContext('2d')
 ctx.drawImage(source,0,0)
 const img=ctx.getImageData(0,0,out.width,out.height),p=img.data
 const warm=/^(west|avenue|ginkgo)/.test(name)
 const far=/^hills/.test(name), stone=/^path|^lane/.test(name)
 const ramp=far?[[16,41,84],[22,54,114],[39,77,142],[93,139,203],[166,205,244]]:
   stone?[[2,9,31],[12,25,56],[34,56,99],[93,133,188],[183,226,255]]:
   [[1,7,22],[4,22,45],[15,55,86],[59,123,169],[193,233,255]]
 const lut=Array.from({length:256},(_,i)=>{
   const k=i*4/255,j=min(3,k|0)
   return ramp[j].map((a,l)=>a+(k-j)*(ramp[j+1][l]-a))
 })
 for(let i=0;i<p.length;i+=4){
   if(!p[i+3])continue
   const r=p[i],g=p[i+1],b=p[i+2],v=lut[(r*69+g*153+b*34)>>8]
   const leaf=max(0,g-(r+b)*.5),rose=max(0,r-g)
   p[i]=v[0]+rose*.67-leaf*.16
   p[i+1]=v[1]+leaf*.52-rose*.08
   p[i+2]=v[2]-leaf*.28+rose*.41
   // Amber in the canopy and red lacquer stay warm in the west gate's lamps.
   if(warm||stone||name.startsWith('front')){
     let k=warm?.24:0
     const amber=smooth(14,62,r-b)*smooth(59,171,r)
     k+=amber*(warm?.73:stone?.76:.64)
     if(name.startsWith('west'))k=max(k,.58)
     p[i]+=(r-p[i])*k;p[i+1]+=(g-p[i+1])*k;p[i+2]+=(b-p[i+2])*k
   }
 }
 ctx.putImageData(img,0,0)
 if(nightTiles.size>=28)nightTiles.delete(nightTiles.keys().next().value)
 nightTiles.set(name,out)
 return out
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
 let cam=0,t=0,P={},night=0,warm=false
 function plane(name){
   const {parts,speed,height,y,offset=0}=layers[name]
   // Both sides of a tile share one rounded device coordinate. Include the source bleed.
   const scroll=round((cam*speed-offset)*s)
   for(const [x,w,file] of parts){
     const a=round(x*s)-scroll,b=round((x+w)*s)-scroll
     if(b<0||a>=canvas.width)continue
     const src=images.get(file)
     if(night<.999)c.drawImage(src,4*scale,0,w*scale,height*scale,a/s,y,(b-a)/s,height)
     if(night>.002){
       c.globalAlpha=night
       c.drawImage(inMoonlight(file,src),4*scale,0,w*scale,height*scale,a/s,y,(b-a)/s,height)
       c.globalAlpha=1
     }else if(cam>10900&&warm&&!nightTiles.has(file)){
       warm=false;inMoonlight(file,src)
     }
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
 function gladeGarden(g){
    // Five drifting local groups. Leaves retain their coordinates on a reversal.
    for(let j=0;j<61;j++){
      const [a,b,d,e]=dust[j]
      const x=-6410+a*5520-cam+49*sin(t*1.21+j)
      if(x<-50||x>1330)continue
      const y=(b*603+t*(14+21*e))%603-41
      c.save();c.translate(x,y);c.rotate(1.8*cos(j+t*.81)+j)
      oval(0,0,1+d*6,1+1.22*sin(t*2.4+b)**2,j%5===0?'#ffce88':'#fff5bc',.84)
      c.restore()
    }
 }
 function flutter(g,intensity){
   for(let j=0;j<99;j++){
    const [a,b,d,e]=dust[j],x=((a*1410+21150-cam*(.42+.8*e)+t*2.2+17*sin(d*14+t*.55))%1410)-65
    const y=36+((b*516+51600-t*(4+3*e))%516)+12*sin(x*.012+t)
    let strength=clamp((.25+.23*sin(t*1.7+d*76)+night*.25)*(1+intensity))
    if(j<26&&strength>.38)star(x,y,d*1.91+.52,strength)
    else oval(x,y,1.76*d+.32,1.58*d+.39,P.tip,strength)
   }
   leaves()
 }
 // The museum's pond mirrors the actual glass and the changing tree line.
 function lotus(){
   const cx=661-(cam+2*step)*.9
   if(cx<-551||cx>1831)return
   c.save();c.beginPath();c.rect(cx-551,395,1102,112);c.clip()
   fill(grad(395,112,P.glint,P.water,P.lake),cx-551,395,1102,112)
   reflect(395,110,.8,.85,5,1.37)
   glow(cx+45,447,191,82,P.air,.29)
   ripples(396,98,.9,195,[P.lake,P.white,P.glint],cx+51)
   c.restore()
 }
 function summerMotes(g,age){
   const cx=640-(cam+2*step)*.88
   if(cx<-350||cx>1630)return
   const play=g.event.pose===6&&age>0?smooth(0,1.21,age)*(1-smooth(2.12,4.21,age)):0
   for(let j=0;j<3;j++){
     const f=t*1.12+j*2.53,sgn=cos(f)<0?-1:1
     let x=cx+sin(f)*267+22*cos(1.84*f),y=416+sin(f*2.04)*28
     if(!j){x+=(cx+112+20*cos(f*2.14)-x)*play;y+=(358+11*sin(f*2.7)-y)*play}
     c.save();c.translate(x,y);c.scale(sgn,1);c.rotate(sin(f*2.04)*.17)
     glow(0,0,34,22,'#ffed9b',.18)
     for(let k of [1,-1]){
       const v=k*(.69+.21*sin(39*t+j))
       shape([-1,0,-18,-14*v,-15,-7*v,-5,-1*v,3,0,12,-15*v,6,-13*v],'#f0ffea',.88)
     }
     shape([-21,-1,6,-1.75,7,1.4,-21,.52],'#e65723')
     oval(6,.1,2.7,2.1,'#693037')
     oval(6,-.6,1.5,1.3,'#ffbd61');c.restore()
   }
 }
 // Five ring lamps share the bamboo court's parallax. Their notes follow the light.
 const lamps=[[-386,474],[-248,482],[144,488],[294,474],[458,483]]
 function gardenLamps(age){
   const x=640+(LakeRoute.stops.Y61-cam)*layers.court.speed
   if(x<-540||x>1770)return
   const fade=1-smooth(2,3.6,age),z=smooth(.1,1.38,age)*fade
   for(let i=0;i<lamps.length;i++){
     const [dx,v]=lamps[i],u=x+dx
     if(u<-79||u>1359)continue
     const pulse=smooth(0,.46,age-.22*i)*fade
     const heat=.33+.46*smooth(-470,112,640-u)+.06*sin(t*2+i)+.62*pulse
     glow(u,v+12,79,48,'#ffe491',.33*heat)
     fill('#142b29',u-2,v,4,27)
     oval(u,v,12,12,'#102228')
     glow(u,v,41,41,'#ffb950',.48*heat)
     c.beginPath();c.arc(u,v,8.4,0,tau);c.strokeStyle='#ffe590';c.lineWidth=2.6;c.stroke()
     glow(u,v,14,14,'#fff5ab',.67*heat)
     glow(u+3,v+43,55,15,'#ffe175',.54*heat)
   }
   for(let i=0;i<40;i++){
     const u=x+835*(dust[i][0]-.5)+18*sin(t+i)
     const v=483-(125+z*98)*dust[i][1]+sin(t*1.33+i)*24
     star(u,v,.73+dust[i][3]*1.04,.39+.35*sin(t*1.73+i)+z*.26)
   }
 }
 // The warm lights sit just inside the bays. They light the street and the
 // falling leaves independently of the moonlight on the roof and forest.
 function lanterns(){
   const x=652+(6*step-cam)*.78,light=smooth(.03,.92,night)
   if(x>1920)return
   for(const d of [-1,1]){
     const a=x+203*d,h=256,lit=smooth(d<0?.28:.61,d<0?.72:.99,night)
     glow(a,301,161,158,'#ff9a31',lit*.36)
     glow(a,332,70,66,'#ffbb3e',lit*.53)
     glow(a,337,27,37,'#ffcb60',lit*.49)
     for(let j=-1;j<=1;j++)glow(a+j*25,331,12,32,'#ffd96d',lit*.35)
     const b=x+146*d
     fill('#682333',b-1,h-8,2,33)
     glow(b,h+19,65,60,'#ff9535',.69*lit)
     oval(b,h+19,9.4,13,mix('#af2a23','#ff7c32',lit))
     oval(b,h+19,6,12,mix('#db4922','#ffdb76',lit))
     fill('#6b3038',b-5,h+5,10,3);fill('#793535',b-5,h+30,10,3)
     fill('#f89034',b-1,h+33,2,9)
     glow(b,h+19,19,23,'#ffe47e',.77*lit)
     glow(b,466,149,42,'#ffab4a',.33*lit)
   }
   glow(x,387,83,82,'#ffb55c',.35*light)
 }
 function leaves(){
   if(cam<9030)return
   for(let i=0;i<79;i++){
     const a=dust[55+i],x=9670-cam+a[0]*4680
     if(x<-144||x>1427)continue
     const y=(a[1]*640+t*(24+31*a[2]))%640-44
     c.save();c.translate(x+54*sin(t*.94+i),y);c.rotate(.71*sin(t*1.28+i)+i)
     const size=(3+5*a[2])*(.88+.21*cos(t+i))
     c.scale(size,size*(.25+.75*abs(sin(t*1.13+i))))
     const shade=['#f0a228','#ffe187','#ed7642','#ffd040'][i%4]
     shape([0,.08,-1,-.55,-.87,-.95,-.41,-1.25,-.15,-1.2,.01,-.73,.19,-1.19,.58,-1.1,1,-.56,.08,.07,.09,.67,-.04,.52],shade,.98)
     shape([0,0,.21,-1.16,.58,-1.1,.84,-.71],'#fffab4',.71)
     c.restore()
   }
 }
 const frame=(g)=>{
   cam=g.camera;t=g.t;night=g.night;warm=true
   P=palette(cam,colors)
   if(night>.001){
     const nightLight={sky:'#020c32',far:'#15408a',air:'#486bd2',water:'#063979',lake:'#020d34',glint:'#1675ad',sun:'#71c5ff',white:'#c3faff',ink:'#01061c'}
     for(const key in nightLight)P[key]=mix(P[key],nightLight[key],night)
   }
   // The low western light reaches the water through the cool canopy.
   const afternoon=smooth(4500,6250,cam)*(1-smooth(7070,8620,cam))*(1-night)
   if(afternoon>0){
     P.sky=mix(P.sky,'#719ea7',afternoon*.44)
     P.air=mix(P.air,'#ffdc9c',afternoon*.72)
     P.glint=mix(P.glint,'#f2ce91',afternoon*.50)
     P.water=mix(P.water,'#42857c',afternoon*.32)
   }
   const a=g.event,age=t-a.at,active=age>0&&age<4.2
   const burst=i=>active&&a.pose===i?smooth(.22,2.1,age)*(1-smooth(2.4,4.2,age)):0
   const pose=g.kneel>=0?a.pose:-1
   const sunY=66+84*g.progress+28*smooth(.75,.89,g.progress)
   const sunX=714-(cam-step*5)*.33
   const disk=smooth(9430,10420,cam)*(1-smooth(11180,11935,cam))*(1-night)
   const gap=1-smooth(150,950,min(abs(cam-step),abs(cam-3*step)))
   const gardenDistance=cam-LakeRoute.stops.Y61
   const east=816-384*smooth(2180,4120,cam)-342*(1-smooth(70,1060,abs(gardenDistance)))
   const point=east+(sunX-east)*smooth(8780,10380,cam)+(474-sunX)*smooth(11280,12430,cam)
   c.setTransform(s,0,0,s,0,0);c.globalAlpha=1
   // Keep the sky above the willow dark and concentrate the amber light low
   // on the right, where the autumn shore will come into view.
   const inlet=smooth(7120,8460,cam)*(1-smooth(8800,10000,cam))
   const base=P.sky
   fill(grad(0,Y,base,mix(P.far,P.air,.44-.06*inlet),P.air),0,0,1280,Y)
   glow(point,147,594,343,P.air,(.81-.57*inlet)*(1-night))
   if(inlet>.001){
     const horizon=829-(cam-step*4)*.16
     glow(horizon,187,462,154,'#ff8949',.69*inlet)
     glow(horizon-50,183,302,88,'#ffedaf',.85*inlet)
   }
   if(disk>.001){
    glow(sunX,sunY,315,226,'#ffc668',disk*.83)
    glow(sunX,sunY,91,86,'#ffe7b1',disk*.87)
    oval(sunX,sunY,34,34,'#fff7d1',disk)
   }
   if(night>0){
     fill(grad(0,Y,'#020824','#082265','#2352ab','#526cc0','#ff977b'),0,0,1280,Y,night)
     for(let i=11;i<97;i++){const [x,y,z]=dust[i];star((x*1510+4530-cam*.06)%1510,y*201,.61+1.11*z,night*(.48+.4*sin(t*.83+i)))}
   }
   if(night>.06&&cam>7750){
     const bend=smooth(9600,12150,cam)
     const mx=(786+.17*(8640-cam))*(1-bend)+(678+.15*(12960-cam))*bend
     const my=102-14*night-26*bend
     glow(mx,my,129,125,'#6bc8ff',night*.41);glow(mx,my,53,56,'#fff3bc',night*.38)
     c.save();c.translate(mx,my);c.rotate(.55)
     c.beginPath();c.arc(0,0,19,-PI*.6,PI*.6)
     c.bezierCurveTo(12,11,12,-11,-5.87,-18.07)
     c.fillStyle='#fff8d8';c.globalAlpha=night*.94;c.fill();c.restore()
   }
   if(a.id===LakeRoute.scenes.length-1&&age>=0&&age<6.2){
     const k=smooth(.25,4.9,age)
     for(let j=0;j<39;j++){
       let f=k-j*.0028
       if(f<.02)break
       const x=125+f*627,y=28+f*222-22*sin(PI*f)
       fill('#fff8c1',x,y,3,1.52,(1-j/39)*sin(f*PI))
       if(j===0)star(x,y,3,sin(f*PI))
     }
   }
   plane('hills')
   if(inlet>.001)glow(757+(step*4-cam)*.22,236,331,105,'#ffb362',.42*inlet)
   plane('shore')
   fill(grad(Y,380,P.water,P.glint,P.water,P.lake),0,Y,1280,380)
   reflect(Y,214,.93,.89,7,1.38)
   glow(point,445,166,112,P.sun,.31*(1-night))
   ripples(Y,187,.60,330,[P.water,P.lake,P.white],point)
   if(inlet>.001){
     const streak=765+(step*4-cam)*.45
     glow(streak,468,153,64,'#ffbd68',.26*inlet)
     for(let j=0;j<42;j++){
       const [u,v,size]=glimmers[j],wave=sin(1.8*t+j*3.4)
       const x=streak+(u-.5)*(63+v*105)+wave*7
       oval(x,351+v*171,size*13+3,.47+size*.44,'#ffdf91',inlet*(.35+.29*wave))
     }
   }
   // Isolate the island and bridge before reflecting them. Their waterline is closer
   // to the camera, and the distant shoreline must never be reflected a second time.
   c=bank;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1280,720)
   plane('islets')
   // Catch the last light on the bridge posts. Draw on the island plane
   // before the water pass, so the highlights share the bridge's reflection.
   const bridgeX=870+(LakeRoute.stops.E07-cam)*layers.islets.speed
   if(bridgeX>-155&&bridgeX<1435){
     for(const i of [-3,3]){
       const x=bridgeX+i*32*.83,y=412-58*.83
       glow(x,y,33,25,'#ff8636',.48)
       glow(x,y,11,12,'#ffbd46',.8)
       oval(x,y,2.4,2.8,'#ffedb0',.97)
     }
   }
   c=screen
   reflect(412,105,.86,.68,3,1.3,near)
   c.drawImage(near,0,0,1280,720)
   const tidal=cam<8230
   if(tidal){
     c=bank;c.setTransform(s,0,0,s,0,0)
     c.clearRect(0,0,1280,720)
   }
   if(cam>9570){
     plane('ginkgo');plane('west');lanterns()
   }
   plane('wood')
   beams(790-(cam-step)*.48,(1-night*.91)*(1-smooth(200,1090,abs(cam-step))),-1)
   beams(424-(cam-3*step)*.48,(1-night*.91)*(1-smooth(200,1100,abs(cam-3*step))),1)
   if(afternoon>.01){
     glow(440-(cam-step*3)*.42,282,282,268,'#ffe0a0',.28*afternoon)
     beams(492-(cam-step*3)*.42,afternoon*.52,1)
   }
   if(cam<3650)birds(burst(1)*.38)
   if(cam>4680)glade(burst(3))
   const px=g.x-cam,py=ground(g.x)
   const visible=g.cats.filter(q=>q.x-cam>-88&&q.x-cam<1368)
   const passHeight=q=>(1-smooth(18,85,abs(q.x-g.x)))*(q.x<0||q.x>8100?8:4)
   function visitors(){
     person(c,px,py,g.dir,g.phase,g.move,g.pet,t,pose,g.stride)
     for(const q of visible){
       cat(c,q.x-cam,ground(q.x)+passHeight(q)-23*q.hop,q.dir,q.phase,q.move,q.pet,t,q.coat,q.gaze,q.pose)
     }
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
   if(cam<385){
     plane('garden');plane('campus');lotus();plane('court');plane('lane')
     const shaft=(stepNumber,x,side,amount)=>{
       const d=cam+stepNumber*step
       beams(x-d*.24,(1-smooth(39,1140,abs(d)))*amount*(1-night),side)
     }
     shaft(3,826,-1,.69);shaft(2,443,1,.51)
     if(abs(gardenDistance)<860)beams(781-gardenDistance*.37,.66*(1-smooth(55,860,abs(gardenDistance)))*(1-night),-1)
     if(cam<-920){gladeGarden(g);summerMotes(g,age)}
     gardenLamps(active&&a.pose===12?age:-1)
   }
   if(cam>9820)plane('avenue')
   const tail=max(1-smooth(-775,-185,g.x),smooth(7760,8410,g.x)),side=cam<-280?1:2*smooth(9280,10180,cam)-1
   if(tail>.04){
     c=bank;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1280,720)
     visitors()
     c.globalCompositeOperation='source-in';fill('#241d39',0,0,1280,720);c.globalCompositeOperation='source-over'
     c=screen;c.save();c.globalAlpha=.31*tail*(1-night*.82)
     c.translate(0,py+2);c.transform(1,0,-side*.8,-.24,0,0);c.translate(0,-py)
     c.drawImage(near,0,0,1280,720);c.restore()
     oval(px+side*17,py+4,53,5,P.ink,.18*tail)
     for(const q of visible)oval(q.x-cam+side*13,ground(q.x)+3,39,4,P.ink,.22*tail)
   }
   oval(px,py,36,3.3,P.ink,.46)
   for(const q of visible)oval(q.x-cam,ground(q.x)+passHeight(q),33,3.1,P.ink,.44-.22*q.hop)
   if(night>.01){
     c=bank;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,1280,720)
     visitors()
     c.globalCompositeOperation='source-atop'
     fill('#254794',0,0,1280,720,.216*night)
     c.globalCompositeOperation='source-over'
     c=screen;c.drawImage(near,0,0,1280,720)
   }else visitors()
   if(active&&a.pose===4){
     const f=smooth(0,1.37,age),d=smooth(1.93,3.01,age)
     const x=px+g.dir*(46+(1-f)*(sin(t*6)*41-60))+d*55
     const y=py-111-(1-f)*225+d*91
     glow(x,y,44,42,'#fff594',.48*(1-d))
     c.save();c.translate(x,y);c.rotate((1-f)*6+.55+d*3.8)
     shape([-13,4,-8,-4,2,-8,13,-5,8,3,-1,6],'#ffe67e')
     shape([-13,4,2,-8,13,-5],'#ff9b41');c.restore()
   }
   if(g.pet>.05&&g.partner?.pet>.2)glow(px+79*g.dir,py-43,54,45,P.tip,.24*g.pet)
   if(active){
     for(let j=0;j<15;j++){
       const [a1,b,d]=dust[j],f=clamp((age-.55-b*.9)/1.69)
       if(f>0&&f<1)star((g.partner?.x??a.x)-cam+(a1-.5)*f*193,ground(a.x)-45-f*(54+91*d),2.5*sin(f*PI)+.5,sin(PI*f))
     }
   }
   plane('front');if(cam<320)plane('border')
   flutter(g,gap)
   fill(grad(0,720,'#04191d33','#04191d00','#04191d00','#04191d00','#031c2560'),0,0,1280,720)
 }
 return frame
}
window.LakeWorld={prefetch,renderer}
})()
