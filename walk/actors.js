/* Local-space cutouts. Feet on y=0. Cycle length follows walking pace. The cat travels 46 to 84 units per cycle. */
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
  const hair='#2c2c43', sun='#fff4b9', skin='#ffdbc5'
  const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
  const at=(o,r,a)=>({x:o.x+r*cos(a), y:o.y+r*sin(a)})
  // Contact starts on the heel. The planted sole moves back exactly as far
  // as the body moves forward, until the trailing toe rolls off the path.
  function foot(phase,m,p,far,stride){
    const f=phase/tau-Math.floor(phase/tau), effort=stride/98
    const swing=smooth((f-.596)/.404)
    const heel=-.185*(1-smooth(f/.084))
    const toe=.695*smooth((f-.451)/.204)-.88*smooth((f-.655)/.245)
    const a=(heel+toe)*m*effort+(far?.37:0)*p
    const pivot=f>.61&&p===0?13-18*smooth((f-.787)/.086):a<0?-5:13
    const lift=4*swing*(1-swing)*(7.2-6.2*swing)*effort
    const x=mix(far?-13:7,stride*(.258-f+swing),m)+pivot*(1-cos(a))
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
  function leg(c,hip,phase,m,p,far,stride){
    const f=foot(phase,m,p,far,stride), ankle=f.ankle
    const top={x:hip.x+2.24*m*cos(phase-.19),y:hip.y}
    const dx=ankle.x-top.x, dy=ankle.y-top.y, len=hypot(dx,dy)
    // Soft knee extension prevents a snap when crossing the near-straight pose.
    const excess=36.44**2-len**2/4
    const natural=sqrt(5+(excess+hypot(excess,25))*.5)/len
    // Ease through weight acceptance and toe-off. Let the loose trouser
    // panels absorb a little stretch, keeping the foot planted through both.
    const u=phase/tau%1
    const load=smooth(u/.105)*(1-smooth((u-.105)/.235))
    const swing=smooth((u-.36)/.398)-smooth((u-.721)/.243)
    const flex=mix(natural,.037+.042*load+.221*swing,.59*m)
    const knee={x:top.x+dx*.5+dy*flex,y:top.y+dy*.5-dx*flex}
    const body=far?'#26334f':'#3a5070', crease=far?'#202944':'#2b3a5a'
    const sky=far?'#354666':'#5d7697', glint=far?'#65788b':'#99adaf'
    shoe(c,f,far)
    c.save();c.translate(ankle.x,ankle.y);c.rotate(atan2(knee.x-ankle.x,ankle.y-knee.y))
    c.scale(.95,hypot(knee.x-ankle.x,knee.y-ankle.y)/36)
    path(c,body,'M-8 -37L8 -37Q9 -30 8 -23L7 -8L8 -5L-7 -5Q-9 -12 -8 -17L-9 -28L-7 -31Z')
    path(c,crease,'M-8 -36L3 -30L-4 -29L-3 -24L-6 -15L-7 -7L-9 -28L-7 -31Z')
    path(c,sky,'M7 -36Q9 -29 8 -23L7 -8L4 -9L6 -17L4 -26Z')
    path(c,glint,'M8 -32L8 -21L7 -24Z')
    path(c,sky,'M-8 -9L7 -9L8 -5L-7 -4Z')
    path(c,glint,'M3 -9L7 -9L8 -5L6 -5Z')
    c.restore()
    c.save();c.translate(knee.x,knee.y);c.rotate(atan2(top.x-knee.x,knee.y-top.y))
    c.scale(.95,hypot(top.x-knee.x,top.y-knee.y)/36)
    path(c,body,'M-12 -38L11 -38L8 -6Q10 0 7 4Q0 9 -8 3L-9 -19Q-13 -30 -12 -38Z')
    path(c,crease,'M-12 -38L3 -34L-4 -28L-7 -20L-5 -6L-8 -2L-9 -19Q-13 -30 -12 -38Z')
    path(c,sky,'M10 -36L11 -36L8 -6L9 -2L4 -7L6 -21Z M-4 1L7 -3L8 1Z')
    path(c,glint,'M10 -31L9 -16L8 -24Z')
    c.restore()
  }
  function face(c,t,m,nod){
    // The nape and the cheek lock trail the skull by slightly different amounts.
    const air=.036*sin(t*3.6)+.069*m+.03*nod
    c.save();c.translate(-8,-7);c.rotate(air)
    path(c,'#292942','M5 -6Q-8 -7 -10 5Q-11 11 -14 13Q-12 13 -10 12Q-10 17 -13 18Q-10 20 -7 17Q-7 20 -9 21Q-2 23 5 18L8 11Z')
    path(c,'#535574','M-7 -2Q-14 3 -12 9Q-10 6 -9 6L-9 10Q-6 6 -5 2Z M-9 8Q-10 13 -6 18L-8 14L-5 16Z')
    c.restore()
    path(c,skin,'M-11 -7Q-5 -16 10 -10Q13 -7 12 -1Q12 .2 14 1.6L12.8 2.8Q12.5 10 7.5 11.2Q4.5 12 -4 7L-10 5Z')
    path(c,'#ecb4ac','M-9 -5L8 -12L12 -6Q5 -4 3 1L-1 2L-1 5Q2 9 7 11L-5 9Z')
    path(c,'#ffefd7','M9 -7Q12 -5 11.9 -1Q12 .2 14 1.6L12 2.8L11 1ZM12.8 3Q12 11 7 11L5 10Q10 10 11 6Z')
    dot(c,'#ffbfaf',5.5,4,2.85,1.3,-.05)
    path(c,'#825860','M5.1 -2Q7.5 -4.4 10.4 -3Q8 -3.3 5.1 -1.6ZM8 6.25Q10.5 7 12.1 5.4Q10.6 7.9 8 6.25Z')
    const open=1-smooth((sin(2.05*t+.09*sin(t*3.2))-.981)/.017)
    if(open<.18)path(c,hair,'M5.5 .9Q8.2 2.2 10.4 .6Q8.6 3.1 5.5 .9Z')
    else{
      dot(c,'#43364b',8.65,.87,1.43,2.1*open)
      dot(c,'#855763',8.75,.84+1.35*open,.86,.48*open)
      dot(c,'#fffaf0',8.96,.9-.81*open,.54*open)
    }
    path(c,hair,'M-6 12C-16 13 -20 1 -16 -8Q-12 -17 -3 -17Q1 -19 5 -18L2 -17Q14 -16 15 -7Q14 -9 12 -10Q13 -6 16 -5Q11 -4 8 -10Q8 -5 3 -2Q5 -5 4 -7Q3 -3 -.2 -1L-2 5Z')
    path(c,'#41445f','M-16 5Q-21 -10 -7 -15Q-1 -18 7 -15C-2 -15 -7 -5 -13 -4Q-10 -4 -8 -6Q-11 0 -16 5Z M-7 -3Q-2 -11 5 -12Q2 -10 2 -6Q.5 -3 -2 -2L-1 -6Z')
    path(c,'#676981','M-16 -6Q-13 -14 -4 -15Q-9 -13 -10 -10L-7 -12L-9 -9L-13 -7L-12 -10Z M-4 -11Q-.5 -14 4 -14L-2 -11Z')
    path(c,'#daa483','M-8 -15Q1 -20 11 -13Q6 -15 4.5 -14Q1 -16 -8 -15Z M8 -13Q13 -12 14 -9L11 -11L13 -6Q11 -7 8 -13Z')
    path(c,'#fff0ca','M-5 -16Q3 -19 10 -14L6 -15L7 -15.6Q2 -16.8 -5 -16ZM11 -3Q12 .2 14 1.6L13 2Z')
    dot(c,skin,-3.1,2.5,2.25,2.9,-.35);dot(c,'#e3a297',-3.2,2.4,1.1,1.65,-.4)
    c.save();c.translate(-5,-5);c.rotate(.038*sin(3*t+.8)+.6*air)
    path(c,hair,'M-9 1Q-10 9 -14 13L-10 12Q-10 18 -13 18Q-8 21 -4 16Q-4 19 -6 20Q1 19 2 13L.7 15Q-1 8 1 3Q1 9 4 11Q2 6 5 0L4 -5Z')
    path(c,'#454964','M-10 3Q-11 8 -12 11L-10 10Q-9 15 -7 16Q-9 10 -6 6Q-8 13 -5 15Q-5 9 -3 7L0 1Z')
    c.restore()
  }
  function shirt(c,m,t,phase,p){
    const flutter=sin(3.4*t+.7)*1.1+.6*sin(t*5.6)+m*sin(2*phase-.9)*1.6
    const hem=-18-4.2*m-2*p+flutter, base=6-3*m+flutter*.9
    path(c,'#e3a39b','M-5 -57L6 -54L7 -47L12 -39L-9 -39Z')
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
    const breath=.018*sin(t*2.55-.6), lag=m*cos(swing-.23)
    let upper=PI/2+.17+breath+.294*m*cos(swing+.17)
    let lower=PI/2-.16+breath+.39*lag-.068*m
    let hand=lower+.09-.107*m*cos(swing-.53)+.035*sin(t*2.3)
    let len=26.8
    if(gesture>0&&(!far||![1,4,5,6].includes(scene))&&scene!==5&&scene!==6){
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
    const light=far?'#c5d3df':'#fffef0', armSkin=far?'#ecb4a7':skin
    segment(c,armSkin,elbow,wrist,3.85,2.57)
    c.save();c.translate(wrist.x,wrist.y);c.rotate(lower-PI/2);c.scale(1,len/26.8)
    path(c,far?'#da9c90':'#edb4a5','M-4 -21L4 -21L1 -17L-2 -9L-2 0L-3 -1Z')
    if(!far)path(c,'#fff0d8','M4 -21L3 0L2 -2L3 -19Z')
    c.restore()
    c.save();c.translate(wrist.x,wrist.y);c.rotate(hand);c.scale(1,.91)
    path(c,armSkin,'M-2 -3Q4 -4 7 -2Q11 -1 11 1L10 2L6 3L1 2L-1 3Z M1 1L7 2Q7 5 2 4Z')
    if(!far)path(c,'#ffefda','M0 -3Q5 -4 9 -1L11 1L7 -.5L2 -1Z')
    c.restore()
    c.save();c.translate(h.x,h.y);c.rotate(upper-PI/2);c.scale(.9,len/26.8)
    path(c,shadow,'M-8 -2Q-6 -9 1 -8Q9 -7 8 5L7 18L9 22L7 29L-7 30L-10 20L-9 17Z')
    path(c,base,'M-8 -1Q-6 -9 1 -8Q9 -7 8 5L7 18L9 22L7 29L-5 25L-4 22L-7 17L-8 6Z')
    path(c,light,'M-7 -4Q-1 -12 6 -5Q9 -2 8 10L6 16L4 3Q3 -4 -7 -4Z')
    path(c,shadow,'M-8 10L2 18L-3 16L-6 14ZM-8 21L6 24L-6 25Z')
    path(c,light,'M3 19L7 17L9 22Z')
    c.restore()
    c.save();c.translate(elbow.x,elbow.y);c.rotate(lower-PI/2);c.scale(.91,1)
    path(c,shadow,'M-7 -4L7 -2L7 6L-6 5Z')
    path(c,base,'M-8 -4L7 -4L7 4L-7 3Z')
    path(c,light,'M-7 -4L7 -4L7 3L5 2L3 -2L-5 -2Z')
    c.restore()
  }
  function person(c,x,y,dir,phase,move,pet,t,scene=-1,stride=100){
    if(scene===12)scene=3 // A low greeting while the garden lamps come on.
    c.save();c.translate(x,y);c.scale(dir,1)
    const m=move*(1-pet), look=[1,4,5,6].includes(scene)
    const p=look?0:pet*(scene===2?.87:1)
    const breath=sin(t*2.55), sway=sin(t*1.27)
    // Lower the pelvis through double support, rise over the planted foot.
    // A longer stride needs slightly more clearance at heel strike.
    const load=cos(2*phase-.45), reach=stride/98-1
    const stepHeight=-77.31+1.33*load+.18*sin(4*phase+1.1)+2.82*reach*(1+cos(2*phase))
    const hip={x:mix(-2+.65*sway*(1-m)+.37*sin(2*phase)*m,-6,p),
      y:mix(mix(-78.7,stepHeight,m),-30,p)}
    const tilt=mix(.012+.018*sway*(1-m*.72)+(.022+.10*reach)*m+.008*sin(phase*2-.5)*m,.76,p)
    const rise=.65*breath-.39*m*load
    const pivot={x:hip.x+(38+rise)*sin(tilt),y:hip.y-(38+rise)*cos(tilt)}
    const twist=1.63*m*cos(phase-.14), swing=m*(1+.93*reach)
    arm(c,{x:pivot.x+4+twist,y:pivot.y-1},true,swing,phase+PI,t,pet,scene)
    leg(c,hip,phase+PI,m,p,true,stride)
    leg(c,hip,phase,m,p,false,stride)
    c.save();c.translate(hip.x,hip.y);c.rotate(tilt);c.scale(1,1+rise/47)
    c.save();c.scale(.91,1);shirt(c,m,t,phase,p);c.restore()
    c.translate(3.5+.55*sin(t*2.3),-61.3+.28*sin(t*3.2))
    c.rotate(-tilt*.55-.036+.019*sin(t*2.42)+.012*m*sin(phase*2-.8)+.08*p+
      (look?(scene===4?-.19:-.42):scene===2?.18:0)*pet)
    face(c,t,m,mix(cos(phase*2-.74),load,m))
    c.restore()
    arm(c,{x:pivot.x-3+5*p-twist,y:pivot.y+.7-.8*m*sin(phase)},false,swing,phase,t,pet,scene)
    c.restore()
  }
  // Cat rig. All poses share a pelvis, sternum, nape and four world-space paws.
  const cream='#fff1d8', white='#fff8e6', velvet='#343149'
  // 丑橘、仙草、山花、吹雪、扭蛋机. Dimensions belong to the coat,
  // not to the root transform: stride, ground level and palm contact stay fixed.
  const coats=[
    {base:'#e68a3e',light:'#ffba67',bar:'#b65533',mask:'#e58038',leg:'#d97437',tip:white,
      fur:cream,volume:1.17,cheek:1.15,ear:.78},
    {base:'#fff9eb',light:'#e6e8eb',bar:velvet,mask:'#fff7e7',leg:'#dee1e5',tip:velvet,
      fur:'#fff9ec',volume:1.21,cheek:1.06,ear:.95,edge:'#7d8196'},
    {base:'#e99742',light:'#ffbf71',bar:'#ae582e',mask:'#e68636',leg:'#cd733d',tip:velvet,
      fur:cream,volume:1.14,cheek:1.1,ear:.95},
    {base:'#fffef3',light:'#d6dee8',bar:'#dce5ee',mask:'#fffdf2',leg:'#c0ccde',tip:'#fffdf1',
      fur:'#fffdf1',volume:1.32,cheek:1.12,ear:1,edge:'#73859b'},
    {base:'#483945',light:'#df9740',bar:'#e8a84b',mask:'#352e3c',leg:'#433440',tip:'#352d3c',
      fur:'#d38839',volume:.99,cheek:1,ear:1.06}
  ]
  function rim(c,color,w=1.8){
    c.strokeStyle=color;c.lineJoin='round';c.lineWidth=w;c.stroke()
  }
  function pawTarget(z,front,far){
    const {phase,m,run,sit,stretch,fish,lick,lap,leap,lie}=z
    // Walking is a four-beat lateral sequence. At speed the rear pair gathers
    // first, then the forelegs reach forward together and absorb the landing.
    const q=phase/tau+(front?.39+.09*run:0)+(far?.5-.37*run:0)
    const f=q-Math.floor(q), duty=.61-.33*run
    const s=smooth((f-duty)/(1-duty)), L=46+38*run
    const lift=4*s*(1-s)*(5.55+4.45*run)*(1+.26*cos(s*PI))+
      run*2.9*sin(PI*Math.max(0,(f-duty)/(1-duty)))
    const toe=front?14+fish*3+stretch*21-3*sit+10*lie:-14+10*sit-3*stretch+8*lie
    const x=toe+m*L*(duty/2-f+s)+(1-m)*(far?-3:2)+leap*(front?7:-4)
    const y=-2.25-m*lift-leap*(front?(far?14:18):4)
    if(front&&!far&&lick>0)
      return {x:mix(x,20+.56*lap,lick),y:mix(y,-23.7+.73*lap,lick),s}
    return {x,y,s}
  }
  function catLeg(c,z,front,far){
    const {paint,coat,sit,lick,m,dir,lie}=z
    const a=front?z.shoulder:z.rump,b=pawTarget(z,front,far)
    const ankle={x:b.x-(front?1.5:2.8),y:b.y-2.65}
    const tabby=coat===2&&front, dark=tabby&&(dir<0)!==far
    const bars=tabby||coat===4
    const fur=bars?(dark?'#4b434c':coat===4?'#44313b':far?'#c5783d':'#eb9844'):
      far?'#aaaeba':paint.fur
    const color=far?(paint.edge?'#acb2c3':coat===4?'#312b38':'#aa7056'):paint.leg
    const folded=front&&!far?lick:0
    if(front){
      const dx=ankle.x-a.x,dy=ankle.y-a.y,d=hypot(dx,dy)
      const ext=10.1**2-d*d/4
      const flex=sqrt(2+(ext+hypot(ext,9))*.5)/Math.max(3,d)
      const elbow={x:mix(a.x+dx*.47-dy*flex,a.x+1,folded),
        y:Math.min(-4,mix(a.y+dy*.47+dx*flex,a.y+9,folded))}
      if(paint.edge&&!far)segment(c,'#92a0b2',elbow,ankle,3.98,3.07)
      segment(c,fur,a,elbow,4.9,3.3)
      segment(c,fur,elbow,ankle,3.35,2.25)
      if(bars){
        c.save();c.translate(elbow.x,elbow.y)
        c.rotate(atan2(elbow.x-ankle.x,ankle.y-elbow.y))
        c.scale(1,hypot(elbow.x-ankle.x,ankle.y-elbow.y)/10)
        path(c,coat===4?paint.bar:dark?'#928478':'#8f492d','M-3 -.5L3 .1L-3 2ZM-2.8 3L2 4L-2.6 5.5ZM2.6 6L-2 7L2.4 8Z')
        c.restore()
      }else if(!far){
        quad(c,paint.edge?'#b7c3d6':'#e7cbb4',elbow.x-3,elbow.y-1,elbow.x-2,elbow.y+3,ankle.x-2,ankle.y,ankle.x-1,ankle.y,elbow.x-.5,elbow.y)
      }
    }else{
      const dx=ankle.x-a.x,dy=ankle.y-a.y
      const fold=m*4*b.s*(1-b.s)
      const knee={x:a.x+dx*.39+4+fold*1.4+sit,y:a.y+dy*.44-.8*fold}
      const hock={x:ankle.x-dx*.1-1.1-1.9*fold,y:ankle.y-3.3+sit*1.4}
      segment(c,color,a,knee,6.1,4.8)
      segment(c,color,knee,hock,4.75,3.1)
      segment(c,fur,hock,ankle,3.15,2.12)
      if(!far){
        const angle=atan2(knee.y-a.y,knee.x-a.x)
        if(paint.edge)dot(c,'#b6c3d1',a.x-.72,a.y+sit+.7,7.24+sit*3,7.1+sit*1.5,.23)
        dot(c,paint.base,a.x-.5,a.y+sit,6.6+sit*3+lie,6.8+sit*1.5,.23)
        dot(c,paint.base,mix(a.x,knee.x,.59),mix(a.y,knee.y,.59),6+sit*1.2,5.25,angle)
        c.save();c.translate(knee.x,knee.y);c.rotate(angle-1)
        path(c,paint.light,'M-5 -2Q0 .6 3 -2Q2 2 -3 1Z')
        if(coat===4)path(c,paint.bar,'M-6 -6L-4 -9L1 -5L-2 -5L-1 -3Z M-5 2L0 4L-3 5Z')
        c.restore()
      }
    }
    const sock=coat===4?(front?paint.bar:paint.mask):far?'#b8b8bf':white
    segment(c,sock,ankle,b,2.24,2.15)
    if(paint.edge&&!far)dot(c,'#9aacbf',b.x+.55,b.y-.4,4.53,2.62,-.49*folded)
    dot(c,sock,b.x+.55,b.y,3.85,2.25,-.49*folded)
    if(!far)dot(c,coat===4?'#a05b34':paint.edge?'#c3cade':'#f0d7c2',b.x-1.4,b.y-.16,.67,1.18,-.38)
  }
  function spine(c,z){
    const {rump,shoulder,paint,coat,arch,breath}=z
    const dx=shoulder.x-rump.x,dy=shoulder.y-rump.y
    c.save();c.translate(rump.x,rump.y);c.rotate(atan2(dy,dx))
    c.scale(hypot(dx,dy)/27,mix(paint.volume,1.02,z.sit))
    const back=-9-arch,belly=6+breath*.6-arch*.38
    c.beginPath();c.moveTo(-8,2);c.bezierCurveTo(-10,-6,-6,-10,1,-10)
    c.bezierCurveTo(9,back,17,back,26,-10)
    c.bezierCurveTo(36,-11,38,3,31,7)
    c.bezierCurveTo(24,11,18,belly,13,belly)
    c.bezierCurveTo(5,belly,-6,12,-8,2);c.closePath()
    if(paint.edge)rim(c,paint.edge)
    c.fillStyle=paint.fur;c.fill()
    c.beginPath();c.moveTo(-4,3);c.bezierCurveTo(9,3,17,belly,30,4)
    c.bezierCurveTo(26,11,16,belly,13,belly);c.lineTo(1,8)
    c.fillStyle=paint.edge?'#c1cddd':coat===4?'#6e433d':'#d8bfae';c.fill()
    c.beginPath();c.moveTo(-8,2);c.bezierCurveTo(-10,-6,-6,-10,1,-10)
    c.bezierCurveTo(9,back,17,back,26,-10)
    c.quadraticCurveTo(34,-11,34,-3);c.lineTo(27,1)
    c.quadraticCurveTo(24,2,19,-3);c.quadraticCurveTo(16,2,10,.75-arch*.23)
    c.lineTo(5,-1);c.lineTo(-2,4);c.closePath()
    c.fillStyle=paint.base;c.fill()
    if(coat===0){
      quad(c,paint.bar,2,-9,6,-9-arch*.35,6,-4-arch*.25)
      quad(c,paint.bar,10,-9-arch*.56,14,-9-arch*.68,13,-3-arch*.45)
      quad(c,paint.bar,18,-9-arch*.52,21,-9-arch*.34,20,-5-arch*.3)
    }else if(coat===2){
      quad(c,velvet,6,-9,11,-9-arch*.66,20,-9-arch*.45,19,-3,13,-.5,7,-3)
      path(c,velvet,'M-8 -2Q-7 -9 2 -9L5 -5L2 -2Z M23 -7L28 -9L30 -4L25 -2Z')
    }else if(coat===1){
      path(c,velvet,'M-8 0Q-9 -8 -3 -9Q3 -6 0 -2L-5 1Z')
    }else if(coat===3){
      path(c,'#e4ebf2','M-7 -2L-10 2L-8 2L-9 5L-2 3Z M8 2L9 7L12 5L15 8L17 3L14 4Z')
    }else if(coat===4){
      quad(c,paint.bar,-6,-6,-1,-9,6,-9-arch*.36,4,-5,6,-3,-3,-1,-2,-5)
      quad(c,paint.bar,9,-9-arch*.58,14,-9-arch*.67,13,-4,18,-6,16,1,9,0,11,-3)
      quad(c,paint.bar,20,-9-arch*.36,27,-9,30,-6,25,-6,27,-4,21,-1,22,-5)
      path(c,paint.mask,'M-2 -8L1 -4L-4 -6Z M11 -5L14 -2L9 -3Z M22 -8L25 -5L21 -5Z')
    }
    c.beginPath();c.moveTo(-7,-6);c.quadraticCurveTo(-4,-11,1,-10.2)
    c.bezierCurveTo(9,back-.2,17,back-.2,26,-10.2)
    c.lineTo(29,-9);c.bezierCurveTo(17,back+1.4,9,back+.75,1,-9.1);c.closePath()
    c.fillStyle=paint.edge?'#fffbee':'#ffe7b3';c.fill()
    c.restore()
  }
  function tail(c,z){
    const {rump,paint,coat,sit,stretch,rub,t,run,m,phase,lie}=z
    const sway=sin(t*2.15+.8),flick=sin(t*3.32),ripple=m*sin(phase-.64)
    let curr={x:rump.x-4,y:rump.y-3}
    const thick=coat===3?4.7:3.45
    const tufts=[]
    // Integrate a travelling angle wave along a fixed-length taper. The tip
    // follows the base, carrying a second, quicker flick as the cat settles.
    for(let i=0;i<18;i++){
      const q=i/17
      const up=2.85-1.33*smooth(q*2.48)-2.31*smooth((q-.49)/.54)
      const swing=.29*sin(.32+t*2-q*1.8)+.41*flick*q*q-.17*ripple
      const raised=up+swing-.42*rub*sin(q*PI)-.19*stretch
      const level=3.46-.48*q+.28*sin(phase-q*4)*q+.32*flick*q
      const resting=4.46-1.36*smooth(q*2.36)-2.68*smooth((q-.61)/.41)+.57*sway*q*q
      const angle=mix(mix(raised,level,run+.22*m*(1-run)),resting,Math.max(sit,lie))
      const w=thick-.061*i
      const next={x:curr.x+2.21*cos(angle),y:Math.min(-w-(coat===3?.7:0),curr.y-2.21*sin(angle))}
      const color=i>=15?paint.tip:coat===2?(i<7?paint.base:velvet):coat===1?velvet:(i%6<2?paint.bar:paint.base)
      if(coat===3){
        segment(c,paint.edge,curr,next,w+.75,w+.69)
        tufts.push([curr,next,w])
      }else segment(c,color,curr,next,w,w-.061)
      curr=next
    }
    for(const [a,b,w] of tufts)segment(c,paint.fur,a,b,w,w-.061)
  }
  function ear(c,z,side){
    const {pet,rub,run,paint,t,coat}=z
    const swivel=.28*smooth((sin(3.6*t+side*.66+sin(t))-.89)/.11)
    c.save();c.translate(side*7,-6);c.scale(side*paint.ear,paint.ear*(1-.24*pet))
    c.rotate(.05+pet*.39+rub*.14+run*.2+swivel)
    const clipped=coat===4&&side*z.dir===1
    const shape=clipped?'M-6 -1Q-4 -6 -2 -7H4L5 3Z':'M-6 -1Q-4 -6 2 -10Q4 -11 4 -8L5 3Z'
    if(paint.edge){path(c,paint.edge,shape);c.strokeStyle=paint.edge;c.lineWidth=1.5;c.stroke(shapes.get(shape))}
    path(c,paint.mask,shape)
    path(c,coat===4?'#bc765e':'#f5ac9e',clipped?'M-3 -2L-1 -6H2L3 -2Z':'M-3 -2Q-1 -6 2 -8L3 -2Z')
    path(c,'#ffe9c1',clipped?'M-2 -7H4L3 -6Z':'M-5 -3Q4 -15 4 -8L4 -5L2.8 -9Q1 -8 -5 -3Z')
    c.restore()
  }
  function catFace(c,z){
    const {paint,coat,head,yaw,angle,t,pet,lick,lap,rub,dir,lie}=z
    const blink=1-smooth((sin(2.45*t+.23*sin(t*2.2))-.975)/.024)
    const open=blink*(1-smooth((pet+rub*.8-.2)/.63))*(1-.83*lick)*(1-.99*lie)
    c.save();c.translate(head.x,head.y);c.rotate(angle);c.scale(paint.cheek,1)
    ear(c,z,-1);ear(c,z,1)
    path(c,paint.edge?'#8d9cb0':coat===4?'#755044':'#ebcdb1','M-12 2Q-8 12 2 10Q13 10 12 1Z')
    const face=coat===3?'M-11 -5Q-8 -12 0 -11Q11 -11 11.8 -3L13.4 1L12 1L13.3 5L11 4L10 7Q0 12 -10 7L-12 5L-13.5 5L-12 2L-14 2Z':
      'M-11 -5Q-8 -12 0 -11Q11 -11 11.8 -3L12.7 1L11.6 1L12.4 4Q9 9.6 0 9.4Q-10 10 -12 4L-11 2L-12.8 2Z'
    if(paint.edge){
      path(c,paint.edge,face);c.strokeStyle=paint.edge;c.lineWidth=1.42;c.lineJoin='round';c.stroke(shapes.get(face))
    }
    path(c,coat===4?paint.mask:paint.fur,face)
    const seam=6.4*yaw
    c.beginPath();c.moveTo(-12.6,1.6);c.lineTo(-11,-5);c.quadraticCurveTo(-8,-12,0,-11)
    c.quadraticCurveTo(11,-11,11.8,-3);c.lineTo(12.3,.6)
    c.quadraticCurveTo(4+3*yaw,3,seam,-6)
    c.quadraticCurveTo(-2+4*yaw,3,-11,3)
    c.lineTo(-11,1);c.closePath();c.fillStyle=paint.mask;c.fill()
    if(coat===0||coat===2){
      quad(c,paint.bar,seam*.6-2,-10,seam*.6+1,-10,seam*.85,-6.5)
      path(c,paint.bar,'M-11 -3L-6 -3L-10 -.7ZM-11 -5L-6 -5L-9 -7ZM10 -3L6 -3L10 -.5Z')
      if(coat===2){
        path(c,paint.base,'M-11 -3Q-5 -2 0 -9Q6 -3 12 -4L12 1L8 2L3 1L0 3L-8 2Z')
        path(c,paint.bar,'M-5 -7L-2 -3L-2 -8Z M2 -7L4 -4L5 -8Z')
      }
    }else if(coat===1){
      c.save();c.translate(seam*.2,0)
      path(c,velvet,'M-5 -9Q-1 -12 3 -9L4 -7L2 -8L1 -6L-3 -7Z')
      c.restore()
    }else if(coat===3){
      path(c,'#dbe5ed','M-12 -3L-6 1L-9 0L-7 4L-12 1Z M-8 6L-2 7L0 9L3 7L7 7Q1 10 -8 6Z')
    }else if(coat===4){
      path(c,paint.bar,'M-10 -7L-4 -8L-6 -5L-2 -4L-7 -3Z M0 -10L5 -9L3 -7L5 -5L2 -3Z M8 -7L11 -4L7 -3Z M-12 0L-7 2L-10 3L-8 5L-12 3Z')
      path(c,'#8a5037','M-9 -5L-6 -6L-5 -5Z M1 -9L3 -7L1 -7Z')
    }
    path(c,'#ffedbd','M-10 -7Q-3 -15 9 -8Q1 -11 -4 -9L-3 -10Z')
    for(const side of [-1,1]){
      // Far eye turns away behind the cheek. No flipping or cross-fade of the skull.
      const visibility=1-smooth((yaw*side-.34)/.4)
      if(visibility<=.002)continue
      const eye=8.36*yaw+side*(4.95-2.49*yaw*yaw)
      c.save();c.translate(eye,-.37);c.scale(visibility,1)
      if(coat!==4)dot(c,'#f9b599',0,2.73,1.93,.76)
      const bend=1-open
      if(bend>.05){
        c.beginPath();c.moveTo(-2.58,.85);c.quadraticCurveTo(0,-3.1*bend-1,2.58,.75)
        c.quadraticCurveTo(.1,-2*bend+.9,-2.58,.85);c.fillStyle=coat===4?'#f6c67b':'#34283c';c.fill()
      }
      if(open>.02){
        if(coat===3||coat===4){
          dot(c,'#3a3140',0,-.06,2.54,2.62*open)
          // 吹雪的右眼蓝、左眼绿。正面和两个侧面保持同一只眼的颜色。
          const iris=coat===3?(side*dir<0?'#42b6fa':'#78c55a'):'#ffb13d'
          dot(c,iris,0,.03,2.07,2.15*open)
          dot(c,'#2e2c3c',0,-.18,1.05,1.78*open)
        }else{
          dot(c,'#382b3c',0,-.06,1.94,2.39*open)
          dot(c,'#957052',.04,1.16*open,.95,.48*open)
        }
        dot(c,'#fffce5',.55,-.92*open,.66*open)
      }
      c.restore()
    }
    const noseX=11.97*yaw
    dot(c,coat===4?'#d28640':white,noseX*.9,3.17,3.75,2.16)
    c.save();c.translate(noseX,2)
    if(coat===0||coat===4){
      c.save();c.translate(-yaw*1.1,0);c.scale(1-.26*Math.abs(yaw),1)
      path(c,coat===0?'#905036':'#231e2c',coat===0?
        'M-5 1Q-2 -.3 0 1Q2 0 3 2L1.5 3L.2 2.6L-.5 4Q-4 4 -5 1Z':
        'M0 .5Q-2 -.2 -4 2.7L-6 2L-4 4L0 2L3 4L5 2.7Q3 3 2 1Z')
      c.restore()
    }
    path(c,coat===0?'#fffef2':coat===4?'#faac82':'#db7970','M-1.55 -.2Q0 -1 1.55 -.2Q1.26 .7 0 1.3Q-1 .8 -1.55 -.2Z')
    path(c,coat===0?'#603833':'#915f60','M-3.2 1.7Q-.7 3.6 0 .7L.3 1.5Q-.5 4 -3.2 1.7Z')
    if(Math.abs(yaw)<.76)path(c,'#915f60','M0 1Q1 3 2.8 1.7Q1 4 -.3 1.5Z')
    c.restore()
    for(const side of [-1,1]){
      const root=4.8*side+2.17*yaw
      const sideAlpha=1-smooth((yaw*side-.43)/.56)
      if(sideAlpha>.01){
        quad(c,'#fffce4',root,3,side*17,1.2,root,3+.66*sideAlpha)
        quad(c,'#fffce4',root,4.3,side*16.4,6.5,root,4.3+.72*sideAlpha)
      }
    }
    c.restore()
  }
  function catPose(phase,move,pet,t,coat,gaze,pose,dir=1){
    const paint=coats[coat]||coats[0]
    const {run=0,back=0,fish=0,rub=0,stretch=0,lick=0}=pose
    const lie=(pose.lie||0)*(1-lick)*(1-pet)*(1-stretch)*(1-fish)
    const sit=Math.max(pose.sit||0,lick)*(1-lie)
    const m=move*(1-pet)*(1-sit)*(1-stretch)*(1-lie)
    const leap=smooth((run-m-.1)/.9)*(1-pet)*(1-sit)*(1-stretch)*(1-lie)
    const speed=run*m,twice=cos(2*phase-.6),lap=sin(8.5*t)
    const breath=sin(3.28*t+.14*sin(t))*(1-m*.7)
    const bounce=m*(1.04*twice+speed*(1.7*cos(2*phase-1.5)-.8))
    const flex=speed*sin(phase-.35)
    const loft=(paint.volume-1)*6
    const rx=-13.6+5.5*sit+1.4*flex+lie
    const ry=-22.6+bounce+.38*breath+12*sit-3*stretch-1.5*rub+1.52*flex+12*lie-loft*(1-sit)
    const sx=13.4-6.4*sit+stretch*1.6-1.1*flex
    const sy=-22.9+bounce+.64*breath-2.4*sit+5.5*fish+10.8*stretch-1.3*rub-1.4*flex-7*leap+11.35*lie-loft
    const rump={x:rx,y:ry},shoulder={x:sx,y:sy}
    const arch=.5+rub*(4.2+.72*sin(6*t))+pet*1.1+2.5*flex-1.8*stretch+.31*breath
    const yaw=(1-2*back)*(1-.16*sit-.08*lick-.07*pet-.26*lie)
    const angle=(-.12*(1-m)+gaze+.036*m*cos(phase)-.32*pet-.09*rub*sin(6*t)+
      .41*stretch+fish*(.72-Math.max(0,gaze))+.59*lick+.059*lick*lap+.035*sin(2.81*t)+.24*lie)*yaw
    const hx=21.1-8.4*sit-7.4*back+3.9*fish+stretch*2.7+speed*1.75+.5*m*sin(phase)
    const hy=-31.35-6.25*sit-1.2*back+11*fish+18.35*stretch+4.64*lick+.73*lick*lap+
      .6*bounce+.65*breath+1.16*gaze-.9*flex-8.5*leap+17.9*lie-.6*loft
    const head={x:mix(hx,18.4-rub*(2.5+1.61*cos(t*6)),pet),
      y:mix(hy,-31.12-.48*rub+.94*sin(t*6),pet)}
    return {phase,m,t,coat,paint,pet,sit,run,back,fish,rub,stretch,lick,lap,leap,dir,lie,
      breath,rump,shoulder,arch,yaw,angle,head}
  }
  function cat(c,x,y,dir,phase,move,pet,t,coat=0,gaze=0,pose={}){
    const z=catPose(phase,move,pet,t,coat,gaze,pose,dir)
    c.save();c.translate(x,y);c.scale(dir,1)
    tail(c,z)
    catLeg(c,z,false,true)
    catLeg(c,z,true,true)
    spine(c,z)
    segment(c,z.paint.fur,z.shoulder,z.head,coat===3?9.4:7.35,7)
    if(coat===3){
      c.save();c.translate(z.shoulder.x,z.shoulder.y);c.rotate(z.angle*.65)
      path(c,'#dce5ef','M-5 -9L-9 -3L-6 -4L-9 2L-4 0L-4 6L0 5L2 9L5 6L8 7L9 0Z')
      path(c,z.paint.fur,'M-3 -10L-7 -2L-3 -4L-5 2L0 0L2 6L4 3L7 5L10 -6Z')
      c.restore()
    }
    catLeg(c,z,false,false)
    if(!z.lick)catLeg(c,z,true,false)
    catFace(c,z)
    if(z.lick){
      catLeg(c,z,true,false)
      const tongue=smooth((z.lick-.63)/.37)*(.57+.42*z.lap)
      if(tongue>.02){
        c.save();c.translate(z.head.x,z.head.y);c.rotate(z.angle);c.scale(z.paint.cheek,1)
        dot(c,'#e57e7d',11.97*z.yaw-.9,3.8+1.1*tongue,1.18,2.2*tongue,.48)
        c.restore()
      }
    }
    c.restore()
  }
  window.LakeActors={person,cat}
})()
