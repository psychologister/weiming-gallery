/* Local-space cutouts. Feet on y=0. A cycle travels 92 units (walker), 40 (cat). */
;(function () {
  'use strict'
  const {sin,cos,sqrt,hypot,atan2,PI}=Math, tau=PI*2, mix=(a,b,f)=>a+(b-a)*f
  const shapes=new Map()
  function path(c,col,d){
    if(!shapes.has(d)) shapes.set(d,new Path2D(d))
    c.fillStyle=col
    c.fill(shapes.get(d))
  }
  function dot(c,col,x,y,w,h=w,r=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill()
  }
  function quad(c,col,...p){
    c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1])
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
    c.closePath();c.fill()
  }
  function segment(c,col,a,b,w,v){
    const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy)||1,u=dy/len,n=-dx/len
    quad(c,col,a.x-u*w,a.y-n*w,a.x+u*w,a.y+n*w,b.x+u*v,b.y+n*v,b.x-u*v,b.y-n*v)
    dot(c,col,b.x,b.y,v)
  }
  function bone(c,col,a,b,w,v,edge,thick=1.55){
    segment(c,col,a,b,w,v)
    if(!edge)return
    const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy)||1,u=dy/len,n=-dx/len
    quad(c,edge,a.x+u*w,a.y+n*w,b.x+u*v,b.y+n*v,
      b.x+u*(v-thick*.6),b.y+n*(v-thick*.6),a.x+u*(w-thick),a.y+n*(w-thick))
  }
  function joint(a,b,r,sign){
    const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy)||1
    const q=sign*sqrt(Math.max(0,r*r-len*len/4))/len
    return {x:a.x+dx/2+dy*q,y:a.y+dy/2-dx*q}
  }
  // Stance is linear in displacement. The return stroke rolls gradually off the toe.
  function stride(phase,lead,duty,lift){
    let f=phase/tau;f-=Math.floor(f)
    let k=Math.max(0,(f-duty)/(1-duty))
    return [lead*(duty/2-f+k*k*(3-2*k)), lift*sin(PI*k)*(1+.26*cos(PI*k)),k]
  }
  const hair='#202137',sun='#fff4b9',honey='#ffb36a',skin='#ecaa7a',shade='#b66958'
  function face(c,t,m,pet){
    const flick=sin(4*t)*1.2+sin(11*t)*m
    quad(c,hair,-9,-7,-21,-1+flick,-16,-2,-20,5+flick,-13,2,-15,10+flick,-6,6)
    path(c,skin,'M-10 -8Q-2 -17 11 -10L13 -3L13 -1L16 2L13.7 3L13 7Q12 12 8 12L-7 8Z')
    path(c,'#c37a5e','M-8 -5L7 -10L13 -5L7 -5L4 -3L0 -1L0 4L-2 5L2 9L9 12L-5 10Z')
    path(c,'#ffd095','M10 -6L13 -4L13 -1L16 2L12 3L11 1ZM13 6Q13 12 8 12L5 10L11 9Z')
    path(c,hair,'M-10 11L-14 12L-13 9Q-22 2 -15 -10L-18 -8Q-11 -18 1 -17L-2 -19Q10 -18 14 -11L16 -9L13 -10L16 -4L12 -5L8 -10L9 -6L4 -7L1 -3L1 3L-3 1L-3 7L-8 13L-8 9Z')
    path(c,'#39405b','M-16 -3Q-12 -18 1 -16L7 -14Q-6 -14 -9 -6L-10 -9Z')
    path(c,'#666780','M-12 -11L-6 -15L-2 -15L-5 -12L-5 -13L-10 -9Z')
    path(c,honey,'M4 -17Q13 -15 15 -7L10 -12L11 -10Z')
    path(c,sun,'M-10 -14Q-1 -20 7 -16Q-2 -18 -10 -14ZM11 -12L15 -7L15 -5Z M12 -4L13 -1L16 2L14 2Z')
    dot(c,skin,-4,3,2.6,3,-.4);dot(c,shade,-4,3,1.25,1.7,-.6)
    dot(c,'#e18a73',5.3,3.8,2.55,1.25)
    path(c,'#714342','M6 -3Q9 -5 11 -3L10 -2.9Q8 -3.8 6 -2.1Z M9 6Q11 7 13 5.9Q11 8.4 9 6Z')
    if(sin(t*2.05)>.993||(pet>.85&&cos(t*3)>.23))path(c,hair,'M6 1Q8.5 -3 11 1Q8.5 -.3 6 1')
    else{dot(c,hair,9,.8,1.24,1.86);dot(c,sun,9.4,.2,.43)}
  }
  function leg(c,hip,phase,m,p,far){
    const [dx,dy,k]=stride(phase+(far?PI:0),92,.576,15.3)
    let x=mix(far?-11:6,dx,m),y=-6-dy*m
    const a={x,y},b=joint(hip,a,36.35,1)
    const base=far?'#212941':'#324568',blue=far?'#31415c':'#4b6589'
    bone(c,base,hip,b,10.2,6.8,blue,3.1)
    bone(c,base,b,a,6.7,5.2,blue,2.1)
    dot(c,base,b.x,b.y,6.75)
    quad(c,blue,b.x+3,b.y-5,b.x+7,b.y,b.x-3,b.y-2,b.x+5,b.y+3)
    c.save();c.translate(x,y)
    c.rotate(atan2(b.x-x,y-b.y))
    path(c,far?'#657383':'#93a3ac','M-6 -6L6 -6L6 -2L-6 -2Z')
    c.restore()
    c.save();c.translate(x,y);c.rotate(m*sin(PI*k)*(.41+.52*cos(PI*k)))
    path(c,far?'#65576a':'#c05a45','M-5 -1L-2 -2L1 0L5 -2L9 2Q15 2 15 6L-6 6Z')
    path(c,far?'#a6a5a4':'#ffebc1','M-6 4L6 4L10 2Q15 2 15 6L-6 6Z M1 2L5 -1L7 0L3 3Z')
    c.restore()
  }
  function arm(c,h,a,far,p){
    const b=joint(h,a,28+5.4*p,-1), cloth=far?'#903746':'#ed6437',lit=far?'#bf4c3c':'#ffa855'
    dot(c,cloth,h.x,h.y,7.35)
    bone(c,cloth,h,b,7.35,5.7,lit,1.8)
    bone(c,cloth,b,a,5.6,4.1,lit)
    quad(c,far?'#713345':'#b13e37',b.x-5,b.y-3,b.x+4,b.y-2,b.x-1,b.y,b.x+3,b.y+3,b.x-4,b.y+1)
    c.save();c.translate(a.x,a.y)
    const angle=atan2(a.y-b.y,a.x-b.x)
    c.rotate(angle*(1-p))
    path(c,far?shade:skin,'M-1 -3L5 -3Q9 -3 11 1L10 3L2 3L-1 2Z')
    if(!far)path(c,'#ffe0a8','M-1 -3L5 -3Q10 -3 11 1L6 -1L0 -1Z')
    path(c,far?'#753445':'#bd403a','M-4 -5L0 -4L0 4L-4 5Z')
    c.restore()
  }
  function person(c,x,y,dir,phase,move,pet,t,scene=-1){
    c.save();c.translate(x,y);c.scale(dir,1)
    const m=move*(1-pet),look=scene===1||scene===4||scene===5
    const gesture=pet,p=look?0:pet*(scene===2?.87:1)
    const hip={x:-3-3*p,y:mix(-77.6+1.2*m+2.6*m*cos(phase*2-.45)+.46*sin(t*2.9)*(1-m),-28,p)}
    const tilt=.045+.066*m+.59*p+.018*sin(phase*2)*m
    const h={x:hip.x+38*sin(tilt),y:hip.y-38*cos(tilt)}
    const swing=m*cos(phase)
    arm(c,{x:h.x+3,y:h.y},{x:mix(h.x+7+29*swing,27,p),y:mix(h.y+51-10*swing*swing,-33,p)},true,p)
    leg(c,hip,phase,m,p,true)
    leg(c,hip,phase,m,p,false)
    c.save();c.translate(hip.x,hip.y);c.rotate(tilt)
    path(c,shade,'M-4 -59L7 -57L6 -43L-8 -42Z')
    path(c,skin,'M2 -57L7 -56L6 -43L1 -46Z')
    const hem=-18-7*m+sin(t*4.9+phase)*2
    quad(c,'#a53c3f',-12,-37,hem-1,4,-4,6,15,3,13,-35,6,-47,-7,-45)
    quad(c,'#dd5230',-9,-42,-12,-24,hem+3,0,-9,-3,-10,3,13,2,14,-15,17,-29,9,-44,0,-47)
    path(c,'#ff8641','M7 -45L13 -40L17 -30L13 -16L14 -7L9 -12L11 -23L4 -38Z M-12 -20L-7 -11L-15 -7Z')
    path(c,'#ac3439','M-14 -43L-19 -49Q-18 -54 -5 -50L8 -47L10 -41L-1 -39L-17 -29Z')
    path(c,'#fa7636','M-19 -48Q-16 -54 -1 -48L7 -47L1 -44L-13 -43L-16 -35Z')
    path(c,sun,'M-18 -49Q-15 -53 -5 -50L-14 -49L-18 -46Z M8 -46L12 -43L17 -30L12 -39ZM10 -42L13 -34L12 -32Z')
    path(c,'#892e3d','M9 -40L12 -25L9 4L10 -27Z M-9 -4L3 -10L0 -7Z')
    path(c,'#ffe1a4','M5 -43L8 -32L6 -33ZM3 -43L1 -29L0 -31Z')
    c.translate(4,-63+.48*sin(t*3.2))
    c.rotate(-tilt*.6+.04*m*sin(phase)+.1*p+(look?(scene===4?-.21:-.44):scene===2?.14:0)*gesture)
    face(c,t,m,p)
    c.restore()
    const wrist={x:mix(h.x-4-29*swing,76+2*cos(t*6),p),y:mix(h.y+51-10*swing*swing,-42.3+1.1*sin(t*6),p)}
    if(scene===1||scene===4){
      wrist.x=mix(wrist.x,scene===1?26:46,gesture)
      wrist.y=mix(wrist.y,scene===1?-157+sin(t*2)*1.4:-106+sin(t*3)*1.1,gesture)
    }
    if(scene===2){
      wrist.x=mix(wrist.x,69,p)
      wrist.y=mix(wrist.y,-21,p)
    }
    arm(c,{x:h.x-3,y:h.y},wrist,false,look&&scene!==5?gesture:p)
    c.restore()
  }
  function paw(c,x,y,phase,move,front,far,coat){
    const [dx,dy]=stride(phase,40,.59,6.8)
    const a={x,y},b={x:x+move*dx+(1-move)*(far?-3:2),y:-2.3-move*dy}
    const j=joint(a,b,9.25,front?-1:1)
    const white=far?'#adafb7':'#fff1d4',base=far?'#96919a':coat===1?'#414059':coat===2?'#bf692e':'#e9974c'
    segment(c,base,a,j,4.75,2.98)
    segment(c,white,j,b,2.93,2.04)
    dot(c,white,b.x+1.4,b.y,3.62,2.3)
  }
  function tail(c,x,y,t,m,p,phase,coat){
    let a={x,y},u=sin(phase+.5)*m
    let slant=-.34*m-.12*p+.14*sin(t*2.1)
    for(let i=0;i<13;i++){
      const q=i/12
      const angle=2.97+.5*sin(q*PI)-slant-2.16*q*q-.25*u*q+.46*sin(2.8*t+q*1.6)*q
      // At the root point back, then rise and curl forward.
      const theta=angle-1.05+.98*Math.exp(-q*9)-.34*q
      const next={x:a.x+3.1*cos(theta),y:a.y-3.1*sin(theta)}
      const color=coat===0?(i>10?'#fff3ce':i%4<2?'#b85c34':'#f0a052'):coat===1?(i>10?'#fff5d9':'#343248'):(i<6?'#cd7139':'#353044')
      segment(c,color,a,next,3.6-i*.087,3.6-(i+1)*.087);a=next
    }
  }
  function cat(c,x,y,dir,phase,move,pet,t,coat=0,look=0){
    const m=move*(1-pet),p=pet, cream='#ffefcf',gold='#f3a453',orange='#d87b38',black='#39374e'
    const patch=coat===1?black:orange
    const bob=.92*cos(phase*2)*m+.52*sin(t*3)*(1-m)
    c.save();c.translate(x,y);c.scale(dir,1)
    tail(c,-17,-26+bob,t,m,p,phase,coat)
    paw(c,-14,-19+bob,phase+PI,m,false,true,coat)
    paw(c,14,-19+bob,phase+PI+.77*PI,m,true,true,coat)
    c.save();c.translate(0,bob)
    path(c,cream,'M-22 -20Q-26 -32 -14 -33C-4 -35 4 -30 15 -34L23 -31L24 -25L18 -16Q14 -13 8 -15Q-3 -18 -13 -15L-20 -14Z')
    path(c,'#d6c7b3','M-20 -20Q-6 -27 4 -19L18 -18L13 -14L2 -16L-15 -14Z')
    path(c,patch,'M-23 -21Q-25 -33 -13 -33L-4 -33L1 -32L6 -33L17 -35L18 -28L9 -27L5 -21L-5 -22L-10 -26L-19 -18Z')
    if(coat===0)path(c,'#ac502e','M-19 -31L-15 -33L-11 -27ZM-8 -33L-4 -33L-5 -26ZM1 -32L4 -33L3 -28Z')
    if(coat===2)path(c,black,'M-9 -33Q-4 -35 5 -33L5 -28L1 -26L-4 -23L-11 -25Z')
    path(c,sun,'M-21 -30Q-18 -35 -9 -34L3 -33L11 -34L5 -32L-11 -33Z')
    c.restore()
    paw(c,-14,-19+bob,phase,m,false,false,coat)
    paw(c,14,-19+bob,phase+.77*PI,m,true,false,coat)
    c.save();c.translate(21-2*p,-31-1.5*p+.62*bob+1.1*sin(t*6)*p)
    c.rotate(-.18*(1-m)-.3*p+.07*m*cos(phase)+look)
    path(c,cream,'M-12 6L-11 -5L-12 -15L-4 -10L3 -10L9 -15L10 -5L14 1Q14 8 4 9Q-9 11 -12 6Z')
    path(c,coat===2?black:patch,'M-12 -15L-4 -10L3 -10L8 -14L9 -7L4 -6L1 0L-5 5L-11 4Z')
    if(coat===2)path(c,gold,'M1 -9L9 -15L10 -5L7 -3L4 -6Z')
    if(coat===0)path(c,'#a75133','M-11 -3L-6 -2L-10 0ZM-10 1L-5 1L-9 3ZM-5 -9L-2 -9L-2 -5Z')
    path(c,'#e78471','M-10 -12L-6 -9L-9 -8ZM11 0L14 0L13 2Z')
    path(c,sun,'M-12 -15L-4 -10L4 -10L9 -15L10 -6L8 -12L5 -9L-5 -9L-11 -13L-11 -8Z')
    if(p>.4||sin(2.4*t)>.992)path(c,hair,'M3 0Q6 -6 9 -1Q6 -3 3 0Z')
    else{dot(c,hair,6,-1,1.58,1.98);dot(c,sun,6.44,-1.54,.58)}
    path(c,'#a66e5c','M10 3Q12 4 13 2Q12 5 10 3')
    path(c,'#fffbe5','M6 2L18 1L6 2.65ZM6 3L17 5L6 3.6Z')
    c.restore();c.restore()
  }
  window.LakeActors={person,cat}
})()
