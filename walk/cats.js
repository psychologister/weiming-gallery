/* Each resident has a place, a destination and its own clock. Only an accepted
   invitation lets a friendly cat target the player's outstretched hand. */
;(function(root){
'use strict'
const {min,max,abs,sign,sin,PI}=Math,{clamp,smooth,ground}=root.LakeRoute
const names=['丑橘','仙草','山花','吹雪','扭蛋机']
const residents=[
 // coat, lower and upper boundaries, first place, favourite resting spots
 [4,-2070,-368,-1360,[-2010,-1730,-1410,-928,-512]],
 [3,14870,22710,15820,[15020,15570,15820,16380,17600,18210,18940,19798,20470,20980,21705,22280,22580]],
 [0,-308,3530,772,[-159,235,820,1226,1914,2940,3250]],
 [2,3590,5940,5185,[4040,4582,5080,5460]],
 [1,5960,14810,7368,[6480,7335,7792,8520,9610,10084,10800,11554,12200,12800,13411,14020,14660]]
]
const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const rng=q=>((q.seed=Math.imul(q.seed,1664525)+1013904223>>>0)/4294967296)
const make=(x,record=[])=>residents.map(([coat,lo,hi,home,spots])=>{
 const saved=record[coat]
 const start=saved&&Number.isFinite(saved.x)?clamp(saved.x,lo,hi):
   abs(x-home)>1210&&x>lo&&x<hi?min(x+282,hi):home
 const rest=coat===2?'fish':coat===3?'lying':coat===4?'wash':'sit'
 return {coat,name:names[coat],lo,hi,home,spots,x:start,goal:start,seed:317*coat+41,
   dir:coat===3?1:-1,phase:coat*.84,speed:0,move:0,gaze:0,pet:0,
   state:rest,until:2.4+coat*.33,since:0,interactions:saved?.visits||0,show:0,
   seen:false,curious:0,runCount:0,ignoreUntil:0,lastDash:-12,lastFish:-30,ready:false,hop:0,
   pose:{back:0,fish:rest==='fish'?1:0,run:0,sit:rest==='sit'?1:0,lie:rest==='lying'?1:0,stretch:0,lick:0,rub:0}}
})
function snapshot(list){
 const record=[]
 for(const q of list)record[q.coat]={x:Math.round(q.x),visits:q.interactions}
 return record
}
function closest(g,dist=512,x=g.x){
 let best=null
 for(const q of g.cats)if(abs(q.x-x)<dist){best=q;dist=abs(q.x-x)}
 return best
}
function enter(q,t,state,duration,goal=q.x){
 q.state=state;q.until=t+duration;q.since=t;q.goal=clamp(goal,q.lo,q.hi)
}
function moveTo(q,t,x,speed,next,seconds){
 q.pace=speed;q.next=next;q.pause=seconds
 enter(q,t,'walk',Infinity,x)
}
function choose(q,g){
 const t=g.t,d=g.x-q.x,gap=abs(d),r=rng(q)
 const travel=g.v<0?-1:1,coming=g.move>.28&&gap<240&&d*travel<51
 if(q.coat===2&&gap<840&&t-q.lastFish>4.7){
    q.lastFish=t
    moveTo(q,t,clamp(q.x+sin(t*2)*138,4400,5570),72,'fish',4+r*3);return
 }
 // Bursts come in short bouts. After racing, each cat gets distracted in
 // its own way and lets the walker pass instead of repeating a lead-and-wait loop.
 if(coming&&t-q.lastDash>3.9&&q.runCount>=(q.coat===1||q.coat===4?2:1)){
   q.runCount=0
   const habit=['wash','stretch','fish','lying','watch'][q.coat]
   const rest=(habit==='stretch'?2.34:4.6)+r*1.72
   q.ignoreUntil=t+rest
   enter(q,t,habit,rest);return
 }
 if(coming&&t-q.lastDash>3.9){
   // Commit to one point and wait there, even when the walker turns back.
   const ahead=q.x+travel*(266+r*254)
   if(ahead>q.lo+24&&ahead<q.hi-24){
     q.runCount++;q.lastDash=t;moveTo(q,t,ahead,183+63*r,'wait',2.3+2*r);return
   }
 }
 if(gap<525&&g.move<.08&&q.curious<t){
   q.curious=t+9+r*8
   if((q.coat===0||q.coat===3)&&gap>195){
      moveTo(q,t,g.x-sign(d)*(92+42*r),89,'sit',3.8);return
   }
   enter(q,t,r<.34?'stretch':r<.61?'wash':'watch',1.8+2*r);return
 }
 if(r<.44){
   const goals=q.spots.filter(x=>abs(x-q.x)<733&&abs(x-q.x)>62)
   const spot=goals.length?goals[Math.floor(rng(q)*goals.length)]:q.x+sin(t)*176
   moveTo(q,t,spot,64+rng(q)*31,'sit',2.6+r*4)
 }else{
   enter(q,t,r<.61?'wash':r<.71?'stretch':r<.84?'lying':'sit',r<.71?2.4:4.6)
 }
}
function autonomous(q,g){
 const t=g.t,d=g.x-q.x,gap=abs(d)
 const travel=g.v<0?-1:1,pace=q.state==='walk'
 // A moving ripple is more interesting than the player. The cat approaches
 // its bank position, never the water itself.
 const ripple=g.splashes[g.splashes.length-1]
 if(ripple&&ripple.t<=t&&ripple.t>q.lastFish&&t-ripple.t<.77&&abs(q.x-ripple.x)<437){
    q.lastFish=t;q.ignoreUntil=0
    moveTo(q,t,ripple.x-43,148,'fish',3.65);return
 }
 if(t<q.ignoreUntil&&!pace&&t<q.until)return
 if(q.meeting&&t<q.until&&q.state!=='walk'&&(q.state==='wait'||q.state==='fish'))return
 const passing=g.move>.5&&(g.x>q.lo+30&&g.x<q.hi-30)
 if(passing&&q.coat!==2&&d*travel>610&&(!pace||travel*(q.goal-g.x)<-320)){
   // A long look behind and a catch-up sprint, only inside the resident's range.
   const goal=g.x+travel*(356+288*rng(q))
   q.runCount=0;q.lastDash=t;moveTo(q,t,goal,251,'wait',2.9);return
 }
 if(pace)return
 if(q.state==='fish'&&t<q.until)return
 if(q.state==='wait'&&t-q.since<1.4)return
 if(q.state==='watch'&&t-q.since<1.2)return
 if(passing&&gap<163&&d*travel<51&&t-q.lastDash>3.9){choose(q,g);return}
 if(t>q.until)choose(q,g)
}
// Footsteps reach the next clearing before the player does. An animal on
// the far side can return early to its own resting place and look back.
function hear(g,stop){
 const q=g.cats.find(c=>c.coat===stop.coat),center=stop.x-70
 if(abs(g.x-center)>760||q.invite||q.meeting===stop.id)return
 q.meeting=stop.id
 const perch=center+[264,237,204,289,188][q.coat]
 if(abs(q.x-perch)>197||q.state==='walk'&&abs(q.goal-center)>439)
    moveTo(q,g.t,perch,218,q.coat===2?'fish':'wait',10)
}
function willing(q){return q.coat===0||q.coat===3||(q.coat===1&&q.interactions>=2)}
function invite(q,g,pose,station){
 const side=g.dir,t=g.t
 const contact=pose===0||pose===-1
 const distance=contact?95:pose===4||pose===11?103:pose===2?137:pose===3?(q.coat===4?191:143):151
 const goal=clamp(g.x+side*distance,q.lo,q.hi)
 q.invite={side,contact,pose,station,goal,delay:t+(contact?.32:.16)}
 q.ready=false;q.hop=0;q.show=t+2.6
 enter(q,t,'invited',Infinity,q.x)
}
function release(q,g){
 q.interactions++;q.invite=null;q.meeting=null;q.ignoreUntil=0;q.runCount=0;q.ready=false;q.lastDash=g.t-1.96
 enter(q,g.t,q.coat===2?'fish':q.coat===3?'stretch':'sit',q.coat===2?4.8:1.5)
}
function steer(q,g,dt){
 const t=g.t,d=q.goal-q.x,k=q.invite
 const weight=max(q.pose.lie,q.pose.lick,q.pose.stretch,q.pose.sit)
 const target=sign(d)*min(q.pace||84,Math.sqrt(2*552*abs(d)),abs(d)*10)
 const wanted=weight>.44?0:target
 q.speed=approach(q.speed,wanted,dt*(abs(q.speed)>abs(wanted)?784:524))
 let dx=q.speed*dt
 if(abs(dx)>abs(d)&&sign(dx)===sign(d))dx=d
 const was=q.x
 q.x=clamp(q.x+dx,q.lo,q.hi)
 if(abs(q.goal-q.x)<.35){q.x=q.goal;q.speed=0}
 dx=q.x-was
 if(abs(q.speed)>4)q.dir=sign(q.speed)
 const v=abs(dx)/dt
 q.pose.run=approach(q.pose.run,smooth(94,176,v),dt*5.6)
 q.phase=(q.phase+abs(dx)*PI*2/(46+38*q.pose.run))%(PI*2)
 q.move=approach(q.move,min(1,v/74),dt*8)
 if(q.x===q.goal&&q.move<.16){
    if(q.state==='walk')enter(q,t,q.next,q.pause)
    if(k&&t>k.delay&&abs(q.x-k.goal)<1){
       // The butterfly lands on the player's wrist. Turn back to follow it.
       q.dir=[1,5,6,7,8,10,13].includes(k.pose)?1:-k.side
       q.ready=true
    }
 }
}
function tick(g,dt){
 for(const q of g.cats){
   const t=g.t,gap=abs(g.x-q.x),k=q.invite
   if(!k&&gap>1840&&(g.x<q.lo-530||g.x>q.hi+530)){q.seen=false;continue}
   if(gap<389&&!q.seen){q.seen=true;q.show=t+3.4}
   if(gap>840)q.seen=false
   if(!k)autonomous(q,g)
   else if(t>=k.delay){q.goal=k.goal;q.pace=abs(q.x-q.goal)>145?247:k.contact?146:124}
   steer(q,g,dt)
   const standing=1-q.move, facing=q.dir*(g.x-q.x)
   const near=!k&&gap<605
   const wait=q.state==='wait',watch=q.state==='watch'
   const hold=k&&q.ready,stroke=hold&&k.contact
   const p=q.pose
   const turn=near&&facing<0&&(wait||watch||q.state==='sit'||q.state==='lying')
   const fish=q.state==='fish'||(hold&&k.pose===2)
   const sit=q.state==='sit'||(wait&&t-q.since>1.27)||watch||fish||hold&&[1,3,5,6,7,8,9,10,12,13].includes(k.pose)
   const adjust=(name,val,rate=3.2)=>{p[name]=approach(p[name],val?standing:0,dt*rate)}
   adjust('sit',sit,2.8);adjust('lie',q.state==='lying',2.78)
   adjust('back',turn,3.34);adjust('fish',fish,3.98)
   adjust('stretch',q.state==='stretch',2.28);adjust('lick',q.state==='wash',2.73)
   adjust('rub',stroke&&g.pet>.53,4.02)
   q.pet=approach(q.pet,stroke?g.pet:0,dt*4.14)
   const followsWing=hold&&k.pose===9
   const wingTime=t-g.settled
   const wingTarget=-.21-.31*smooth(.26,1.36,wingTime)+.13*smooth(2.02,2.45,wingTime)+.032*sin(wingTime*6)
   q.gaze=approach(q.gaze,followsWing?wingTarget:hold&&[1,4,5,6,7,8,10,13].includes(k.pose)?-.44:hold&&[11,12].includes(k.pose)?.34:near&&!fish&&gap<236?-.2:.041*sin(t*2.2),dt*2.36)
   q.hop=k&&(k.pose===4||k.pose===11)&&g.settled>=0?sin(PI*smooth(.89,1.89,t-g.settled)):0
   if(q.hop>.02)p.run=max(p.run,q.hop)
 }
}
root.LakeCats={make,closest,tick,hear,invite,release,willing,snapshot,names}
})(globalThis)
