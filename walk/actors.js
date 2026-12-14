/* Local-space cutouts. Feet on y=0. A cycle travels 100 units (walker), 40 (cat). */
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
  const hair='#232940', sun='#fff4b9', skin='#f1b18d'
  const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
  const at=(o,r,a)=>({x:o.x+r*cos(a), y:o.y+r*sin(a)})
  // 62% support phase. The shoe first rolls over its heel, then pivots off the toe.
  // The active contact is stationary in world space while the body travels 100 u/cycle.
  function foot(phase,m,p,far){
    const f=phase/tau-Math.floor(phase/tau), swing=(f-.62)/.38
    const arc=smooth(swing)
    const turn=-.155*(1-smooth(f/.096))+.64*smooth((f-.422)/.27)-.795*smooth((f-.686)/.26)
    const a=turn*m+(far?.37:0)*p, pivot=a<0?-5:13
    const lift=7.6*4*arc*(1-arc)*(1.24-.67*arc)
    const x=mix(far?-13:7,26.5-100*(f-arc),m)+pivot*(1-cos(a))
    const y=-lift*m-pivot*sin(a)
    return {x,y,a,ankle:{x:x+6*sin(a),y:y-6*cos(a)}}
  }
  function shoe(c,foot,far){
    c.save();c.translate(foot.x,foot.y);c.rotate(foot.a)
    path(c,far?'#8494ad':'#dfe8ea','M-4 -13H4L4 -4H-4Z')
    path(c,far?'#43506c':'#697da0','M-5 0Q-6 -4 -4.6 -8L-.5 -6L3 -8Q5 -5 9 -5Q14 -5 13 0Z')
    path(c,far?'#a5b3bf':'#fff6d9','M-5 -2L6 -2L9 -5Q14 -5 13 0H-5ZM1 -5L4 -7L5 -6L2 -4Z')
    path(c,far?'#6d6472':'#cd7558','M-5 -8L-2 -7L-3 -4L-5 -4Z')
    c.restore()
  }
  function leg(c,hip,phase,m,p,far){
    const f=foot(phase,m,p,far), ankle=f.ankle
    const top={x:hip.x+2.05*m*cos(phase-.15),y:hip.y}
    const dx=ankle.x-top.x, dy=ankle.y-top.y, len=hypot(dx,dy)
    // Soft knee extension prevents a snap when crossing the near-straight pose.
    const excess=36.44**2-len**2/4
    const flex=sqrt(5+(excess+hypot(excess,25))*.5)/len
    const knee={x:top.x+dx*.5+dy*flex,y:top.y+dy*.5-dx*flex}
    const body=far?'#26334f':'#3a5070', crease=far?'#202944':'#2b3a5a'
    const sky=far?'#354666':'#5d7697', glint=far?'#65788b':'#99adaf'
    shoe(c,f,far)
    c.save();c.translate(ankle.x,ankle.y);c.rotate(atan2(knee.x-ankle.x,ankle.y-knee.y))
    c.scale(1,hypot(knee.x-ankle.x,knee.y-ankle.y)/36)
    path(c,body,'M-8 -37L8 -37Q9 -30 8 -23L7 -8L8 -5L-7 -5Q-9 -12 -8 -17L-9 -28L-7 -31Z')
    path(c,crease,'M-8 -36L3 -30L-4 -29L-3 -24L-6 -15L-7 -7L-9 -28L-7 -31Z')
    path(c,sky,'M7 -36Q9 -29 8 -23L7 -8L4 -9L6 -17L4 -26Z')
    path(c,glint,'M8 -32L8 -21L7 -24Z')
    path(c,sky,'M-8 -9L7 -9L8 -5L-7 -4Z')
    path(c,glint,'M3 -9L7 -9L8 -5L6 -5Z')
    c.restore()
    c.save();c.translate(knee.x,knee.y);c.rotate(atan2(top.x-knee.x,knee.y-top.y))
    c.scale(1,hypot(top.x-knee.x,top.y-knee.y)/36)
    path(c,body,'M-12 -38L11 -38L8 -6Q10 0 7 4Q0 9 -8 3L-9 -19Q-13 -30 -12 -38Z')
    path(c,crease,'M-12 -38L3 -34L-4 -28L-7 -20L-5 -6L-8 -2L-9 -19Q-13 -30 -12 -38Z')
    path(c,sky,'M10 -36L11 -36L8 -6L9 -2L4 -7L6 -21Z M-4 1L7 -3L8 1Z')
    path(c,glint,'M10 -31L9 -16L8 -24Z')
    c.restore()
  }
  function face(c,t,m,nod){
    // Soft, wind-tossed layers sit behind the ear and in front of the brow.
    const wind=.055*sin(t*3.9)+.07*m+.034*nod
    c.save();c.translate(-10,-5);c.rotate(wind)
    path(c,hair,'M6 -8Q0 -7 -8 -2L-4 -3Q-7 4 -11 5Q-9 6 -7 5Q-6 11 -10 11Q-7 13 -4 10Q-4 15 -6 16L0 14L-1 17L8 12Z')
    c.restore()
    path(c,skin,'M-12 -6Q-4 -18 11 -9Q13 -6 12.5 -1L15 2L13 3Q13 11 9 12Q4 13 -4 9L-10 5Z')
    path(c,'#c47768','M-7 -5L8 -12L13 -5L7 -4L3 .5L-2 1L-1 6L6 12L-6 9Z')
    path(c,'#ffdbad','M9 -6L12 -5L12.5 -1L15 2L12 3L11 0ZM13 4Q13 11 9 12L6 11L11 9Z')
    path(c,hair,'M-9 12Q-17 10 -17 -1Q-16 -7 -14 -9L-18 -8Q-13 -15 -5 -15Q-3 -19 5 -19L2 -17Q12 -17 16 -8L13 -10Q14 -5 17 -5Q14 -2 11 -7L10 -5L6 -9Q6 -5 1 -1L2 -5Q-1 1 0 5L-4 2Q-5 8 -8 13L-8 9Z')
    path(c,'#3c4562','M-16 1Q-15 -12 -6 -14Q-1 -18 8 -15Q1 -15 -4 -11L-3 -14Q-10 -11 -12 -6L-9 -7Z M-4 -7Q1 -13 7 -11L4 -10Q3 -6 -1 -3L1 -7Z')
    path(c,'#68758b','M-14 -7Q-11 -12 -6 -13L-10 -10L-8 -10L-12 -8ZM-5 -13L2 -16L-2 -13Z')
    path(c,'#e8ac7e','M-5 -15Q7 -21 14 -11Q10 -14 7 -14L9 -12Q4 -16 -5 -15Z M11 -12Q14 -6 16 -5L13 -6Z')
    path(c,sun,'M-7 -15Q1 -19 9 -15L5 -15L7 -16Q2 -17 -7 -15ZM12 -5L13 -1L15 2L14 2Z')
    dot(c,skin,-3.8,3,2.7,3.3,-.5);dot(c,'#ce7e68',-4,3,1.3,1.7,-.5)
    dot(c,'#e9907c',5.8,4.2,2.5,1.32)
    path(c,'#724a49','M6 -2Q8 -4 11 -3Q9 -3 6 -1.6Z M9 6Q11 7 13 5.8Q11 8.4 9 6Z')
    if(sin(t*2.05)>.991)path(c,hair,'M6 1Q9 2 11 .4Q9 3 6 1Z')
    else{dot(c,hair,9,1,1.1,1.72);dot(c,sun,9.4,.45,.44)}
  }
  function shirt(c,m,t,phase,p){
    const flutter=sin(3.4*t+.7)*1.1+.6*sin(t*5.6)+m*sin(2*phase-.9)*1.6
    const hem=-18-7*m-2*p+flutter, base=6-3*m+flutter*.9
    path(c,'#bc7264','M-5 -57L6 -54L7 -47L12 -39L-9 -39Z')
    path(c,skin,'M2 -54L6 -54L7 -47L12 -39L4 -43Z')
    // The loose back and the front panel of the shirt move independently.
    c.beginPath();c.moveTo(-8,-45)
    c.bezierCurveTo(-20,-39,-11,-16,hem,base)
    c.quadraticCurveTo(-8,base+5,3,7)
    c.lineTo(16,4);c.quadraticCurveTo(12,-8,16,-20)
    c.quadraticCurveTo(19,-34,7,-44);c.closePath();c.fillStyle='#bacddd';c.fill()
    quad(c,'#93acc8',hem,base,-10,-17,-9,-8,1,3,-10,3,hem+7,base-3)
    path(c,'#f4f5eb','M-7 -45Q-13 -42 -14 -35L-9 -30L-11 -17L-5 -20L-1 -8L-4 -3Q0 4 -3 7L8 5L16 4Q13 -8 16 -20Q19 -34 7 -44Z')
    path(c,'#d5e2ea','M-10 -38L-2 -33L2 -20L9 -24L3 -18L1 -8L12 -12L7 -7L10 5L-1 7L0 0L-9 -6Z')
    path(c,'#fcfffa','M12 -39Q19 -29 15 -18L14 -27L11 -31Z M6 -2L11 -5L12 4L8 4Z')
    path(c,'#adbed1','M9 -38Q15 -29 12 -15L14 4L11 -15Q14 -28 9 -38Z')
    path(c,'#94abc3','M-10 -45L6 -39L8 -34L10 -39L8 -45L-8 -50Z')
    path(c,'#fffdf0','M-8 -51L-1 -47L8 -43L6 -36L-2 -43L-12 -43ZM7 -47L12 -42L13 -37L9 -41Z')
    path(c,'#f9fdfb','M-9 -49L-14 -44L-13 -40L-11 -44L-4 -44Z')
    for(let i=0;i<4;++i)dot(c,'#899fb6',i===0?10.7:11.8,-29+i*9.5,.64)
  }
  function arm(c,h,far,m,swing,t,gesture,scene){
    // Elbow and wrist lag the shoulder by different amounts, even at rest.
    const breath=.018*sin(t*2.55-.6), lag=m*cos(swing-.22)
    let upper=PI/2+.17+breath+.32*m*cos(swing+.09)
    let lower=PI/2-.16+breath+.31*lag-.095*m
    let hand=lower+.09+.082*m*sin(swing-.39)+.035*sin(t*2.3)
    let len=26.8
    if(gesture>0&&(!far||![1,4,5].includes(scene))&&scene!==5){
      // Reach above the cat first, then let the palm settle onto its forehead.
      const touch=!far&&(scene===-1||scene===0)
      const reach=far?[27,-32,1.18]:scene===1?[21,-155+sin(t*2)*1.4,-.21]:
        scene===4?[46,-106+sin(t*3)*1.1,-.27]:scene===2?[52,-24,.92]:
        scene===3?[54,-58+2*sin(t*5),-.78+.37*sin(t*5)]:
        [74+2*cos(t*6)-70*(1-gesture),-43.5+sin(t*6)-12*sin(PI*gesture),-.04]
      const blend=touch?smooth((gesture-.22)/.48):gesture
      const dx=reach[0]-h.x,dy=reach[1]-h.y
      const angle=atan2(dy,dx), dist=hypot(dx,dy)
      const half=Math.max(27.6,dist*.509)
      const bend=Math.acos(dist/(2*half))
      upper=mix(upper,angle+bend,blend)
      lower=mix(lower,angle-bend,blend)
      hand=mix(hand,reach[2],blend)
      len=mix(len,half,blend)
    }
    const elbow=at(h,len,upper), wrist=at(elbow,len,lower)
    const base=far?'#94aac6':'#e7eef0', shadow=far?'#6d85a3':'#9bb3cc'
    const light=far?'#c5d3df':'#fffef0', armSkin=far?'#ca856f':skin
    segment(c,armSkin,elbow,wrist,4.5,2.9)
    c.save();c.translate(wrist.x,wrist.y);c.rotate(lower-PI/2);c.scale(1,len/26.8)
    path(c,far?'#a3625a':'#cf7d67','M-4 -21L4 -21L1 -17L-2 -9L-2 0L-3 -1Z')
    if(!far)path(c,'#ffdcaf','M4 -21L3 0L2 -2L3 -19Z')
    c.restore()
    c.save();c.translate(wrist.x,wrist.y);c.rotate(hand)
    path(c,armSkin,'M-2 -3Q4 -4 7 -2Q11 -1 11 1L10 2L6 3L1 2L-1 3Z M1 1L7 2Q7 5 2 4Z')
    if(!far)path(c,'#ffe1b6','M0 -3Q5 -4 9 -1L11 1L7 -.5L2 -1Z')
    c.restore()
    c.save();c.translate(h.x,h.y);c.rotate(upper-PI/2);c.scale(1,len/26.8)
    path(c,shadow,'M-8 -2Q-6 -9 1 -8Q9 -7 8 5L7 18L9 22L7 29L-7 30L-10 20L-9 17Z')
    path(c,base,'M-8 -1Q-6 -9 1 -8Q9 -7 8 5L7 18L9 22L7 29L-5 25L-4 22L-7 17L-8 6Z')
    path(c,light,'M-7 -4Q-1 -12 6 -5Q9 -2 8 10L6 16L4 3Q3 -4 -7 -4Z')
    path(c,shadow,'M-8 10L2 18L-3 16L-6 14ZM-8 21L6 24L-6 25Z')
    path(c,light,'M3 19L7 17L9 22Z')
    c.restore()
    c.save();c.translate(elbow.x,elbow.y);c.rotate(lower-PI/2)
    path(c,shadow,'M-7 -4L7 -2L7 6L-6 5Z')
    path(c,base,'M-8 -4L7 -4L7 4L-7 3Z')
    path(c,light,'M-7 -4L7 -4L7 3L5 2L3 -2L-5 -2Z')
    c.restore()
  }
  function person(c,x,y,dir,phase,move,pet,t,scene=-1){
    c.save();c.translate(x,y);c.scale(dir,1)
    const m=move*(1-pet), look=scene===1||scene===4||scene===5
    const p=look?0:pet*(scene===2?.87:1)
    const breath=sin(t*2.55), sway=sin(t*1.27)
    const load=cos(phase*2-.74)
    const hip={x:mix(-2+.65*sway*(1-m)+.55*sin(2*phase)*m,-6,p),
      y:mix(mix(-78.7,-76.75+1.74*load,m),-30,p)}
    const tilt=mix(.012+.018*sway+.053*m+.016*sin(phase*2-.5)*m,.76,p)
    const rise=.65*breath-.48*m*load
    const pivot={x:hip.x+(38+rise)*sin(tilt),y:hip.y-(38+rise)*cos(tilt)}
    const twist=1.8*m*cos(phase-.15)
    arm(c,{x:pivot.x+4+twist,y:pivot.y-1},true,m,phase+PI,t,pet,scene)
    leg(c,hip,phase+PI,m,p,true)
    leg(c,hip,phase,m,p,false)
    c.save();c.translate(hip.x,hip.y);c.rotate(tilt);c.scale(1,1+rise/47)
    shirt(c,m,t,phase,p)
    c.translate(3.5+.55*sin(t*2.3),-61.3+.28*sin(t*3.2))
    c.rotate(-tilt*.55-.036+.019*sin(t*2.42)+.04*m*sin(phase*2-.8)+.08*p+
      (look?(scene===4?-.19:-.42):scene===2?.18:0)*pet)
    face(c,t,m,load)
    c.restore()
    arm(c,{x:pivot.x-3+5*p-twist,y:pivot.y+.7-.8*m*sin(phase)},false,m,phase,t,pet,scene)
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
