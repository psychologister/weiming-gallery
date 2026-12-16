;(function(){
'use strict'
const $=s=>document.querySelector(s),R=LakeRoute,N=LakeCats,{start,step,length,clamp,smooth,scenes,ground}=R
const {round,cos,sin,abs,min,max,PI,sign}=Math, TAU=2*PI, audio=LakeSound
const canvas=$('#lake'),hud=$('#hud'),book=$('#journal'),touch=matchMedia('(pointer:coarse)').matches
const icons={
 book:'M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 6V21',
 camera:'M2 8Q2 6 4 6H8L10 3H14L16 6H20Q22 6 22 8V18Q22 20 20 20H4Q2 20 2 18ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13M18.5 9H19',
 audio:'M4 10V15H8L13 19V5L8 10ZM16 9Q19 12 16 16M19 6Q25 12 19 19',
 silent:'M4 10V15H8L13 19V5L8 10ZM17 10L22 15M22 10L17 15',
 expand:'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15',
 left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',close:'M6 6L18 18M6 18L18 6',
 walk:'M3 18H12M1 14H7M17 5A2 2 0 1 1 13 5A2 2 0 1 1 17 5M8 12L10 8H14L17 12H21M14 8L11 15L16 17L17 21M11 15L9 20L6 21',
 stop:'M7 5V19M17 5V19',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
 sunset:'M2 16H22M6 20H18M6 16A6 6 0 0 1 18 16M12 3V6M4 7L6 9M20 7L18 9',
 moon:'M20 16A9.2 9.2 0 1 1 10 3A10 10 0 0 0 20 16ZM17 3V9M14 6H20',
 paw:'M6 14Q12 5 18 14C24 20 17 22 12 20C6 22 1 20 6 14ZM6 10A1.5 2.4 0 1 1 3 10A1.5 2.4 0 1 1 6 10M11 6A1.6 2.5 0 1 1 8 6A1.6 2.5 0 1 1 11 6M17 6A1.6 2.5 0 1 1 14 6A1.6 2.5 0 1 1 17 6M22 10A1.5 2.4 0 1 1 19 10A1.5 2.4 0 1 1 22 10'
}
function icon(name){
 let v=document.createElementNS('http://www.w3.org/2000/svg','svg')
 v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true')
 v.innerHTML='<path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" d="'+icons[name]+'"/>'
 return v
}
function put(el,id){if(el.dataset.icon===id)return;el.dataset.icon=id;el.querySelector('svg')?.remove();el.prepend(icon(id))}
document.querySelectorAll('[data-i]').forEach(b=>put(b,b.dataset.i))
const dots=scenes.map(()=>$('#trail').appendChild(document.createElement('b')))
let ready=false,muted=false,arr=[],g,draw,shown=-1,wordsUntil=0,lastFrame=0,fast=false,snap=-1,automatic=false,aim=null,duration=0
const keys=new Set(),pointer=new Map()
const portrait=matchMedia('(orientation:portrait)'),haze=$('#haze').getContext('2d')
let lastHaze=-100,holding=false
const easing=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const total=scenes.length,last=total-1
const target=i=>scenes[i].x-70
const closest=()=>clamp(round((g.x-start-570)/step),0,last)
const here=()=>abs(g.x-target(closest()))<322?closest():-1
const size=()=>arr.filter(Boolean).length
const storage='lake-warm-ten-v1'
function resume(){
 try{
   const current=localStorage.getItem(storage)
   const saved=JSON.parse(current??localStorage.getItem('lake-jingyuan-ten-v1'))
   if(!Number.isFinite(saved?.x)||!Array.isArray(saved.memories)||saved.memories.length!==total)return null
   if(current===null){
     // The earlier ten-stop album has one different photo. Keep all shared memories.
     const replaced=scenes.findIndex(s=>s.id==='Y61')
     if(saved.memories.every(Boolean)){
       saved.x=target(replaced)
       saved.home=false;saved.night=0;saved.cats=[]
     }
     saved.memories[replaced]=null
   }
   return saved
 }catch{return null}
}
// Keep the last requested direction separate from the way a character faces a cat.
const speeds=[
 {label:'慢速',speed:54,stride:86},
 {label:'正常',speed:73,stride:98},
 {label:'快速',speed:123,stride:112}
]
let tempo=1,traveling=false,manualTurn=false
const paceIndex=()=>fast?2:tempo
function showPace(){
 const i=paceIndex(),b=$('#pace')
 b.dataset.pace=i;b.classList.toggle('boost',fast)
 $('#paceLabel').textContent=speeds[i].label
 b.setAttribute('aria-label','步速'+speeds[i].label+'，切换到'+speeds[(tempo+1)%3].label)
 b.title='慢速 / 正常 / 快速 · V　按住 Shift 加速'
}
function cyclePace(){
 tempo=(tempo+1)%speeds.length
 showPace()
 try{localStorage.setItem('lake-pace',String(tempo))}catch{}
}
try{const old=localStorage.getItem('lake-pace');if(['0','1','2'].includes(old))tempo=Number(old)}catch{}
$('#pace').onclick=cyclePace
function clearInput(){
 keys.clear();pointer.clear();fast=false;holding=false
 for(const b of document.querySelectorAll('#move button'))b.classList.remove('down')
 showPace()
}
function save(){
 const record={x:g.x,heading:g.heading,memories:arr,cats:N.snapshot(g.cats),home:g.home}
 try{localStorage.setItem(storage,JSON.stringify(record))}catch{}
}
// The light belongs to the part of the scroll in view, in either direction.
const duskAt=x=>.93*smooth(target(last)-1660,target(last),x)
function arrival(x,heading,cats,home=false){
 const progress=clamp((x-target(0))/(length-start))
 g={x,t:0,camera:clamp(x-570,start,length),progress,night:home?1:duskAt(x),
   dir:heading,heading,move:0,v:0,look:0,phase:.195*TAU,stride:speeds[tempo].stride,pet:0,
   cats:N.make(x,cats),partner:null,event:{at:-100,id:-1,x},splashes:[],
   kneel:-1,align:null,home,finale:0,collected:false}
 shown=-1;lastHaze=-100;snap=-1;duration=0;wordsUntil=0;manualTurn=false
 clearInput();hud.classList.remove('quiet');setAuto(false);updateUI()
}
function begin(keep){
 const stored=keep?resume():null
 const entry=keep?new URLSearchParams(location.search).get('from'):null
 const chosen=entry?scenes.findIndex(s=>s.id===(entry==='J01'?'Y61':entry)):-1
 const x=clamp(chosen>=0?target(chosen):stored?.x??target(0),target(0),target(last))
 arr=scenes.map((_,i)=>stored?.memories[i]?.startsWith('data:image/jpeg')?stored.memories[i]:null)
 const heading=x>=target(last)?-1:x<=target(0)?1:chosen<0&&stored?.heading===-1?-1:1
 const savedCats=chosen>=0?visitsOnly(stored?.cats):stored?.cats
 arrival(x,heading,savedCats,chosen<0&&!!stored?.home&&x>target(last)-215)
}
function visitsOnly(cats){return cats?.map(q=>({visits:q?.visits||0}))}
function words(text,seconds=3.2){
 $('#words').textContent=text;wordsUntil=g.t+seconds
}
function setAuto(on){
 automatic=on;aim=null
 const b=$('#auto');b.setAttribute('aria-pressed',String(on));put(b,on?'stop':'walk')
 b.querySelector('span').textContent=on?'停下':'漫步'
 hud.classList.toggle('auto',on)
}
function audioOn(){if(!muted)audio.start()}
function toggleAuto(){
 if(!ready||book.open||traveling)return
 audioOn()
 if(automatic){manual();return}
 const atEnd=g.heading<0?g.x<=target(0)+.5:g.x>=target(last)-.5
 if(atEnd&&!manualTurn&&(arr[closest()]||size()===total))g.heading*=-1
 keys.clear();pointer.clear();g.finale=0;setAuto(true)
 aim=nextStop(manualTurn)
 manualTurn=false
}
function nextStop(leaving=false){
 // A collected scene never causes a U-turn. A tap followed by Space sets out immediately.
 for(let i=g.heading>0?0:last;i>=0&&i<total;i+=g.heading){
   if(!arr[i]&&(target(i)-g.x)*g.heading>=(leaving?75:-.5))return i
 }
 return -1
}
function interact(selected){
 if(!ready||book.open||traveling||g.kneel>=0||g.align)return
 const tapped=g.cats.includes(selected)
 const pick=tapped?selected:N.closest(g)
 const near=here(),i=near>=0&&(!tapped||!arr[near]&&selected.coat===scenes[near].coat)?near:-1
 if(i<0&&!pick)return
 audioOn();keys.clear();pointer.clear();setAuto(false);manualTurn=false
 if(i>=0){g.align={x:target(i),id:i,dir:1};return}
 // Reserve room for the hand without moving the cat by fiat at territory edges.
 let dir=pick.x<g.x?-1:1
 if(g.x+dir*180>pick.hi||g.x+dir*180<pick.lo)dir=g.x>pick.hi-180?-1:1
 const spot=clamp(g.x,pick.lo+10,pick.hi-10)
 const v=ground(spot+dir*95)-ground(spot)
 const pose=N.willing(pick)&&abs(v)<8?-1:pick.coat===2?2:3
 g.align={x:spot,dir,id:-1,who:pick,pose}
}
function cue(i){
 const station=scenes[i],q=i>=0?g.cats.find(c=>c.coat===station.coat):g.align.who
 const pose=i>=0?station.pose:g.align.pose
 g.partner=q;g.kneel=g.t;g.align=null;g.collected=false;g.settled=-1
 g.event={at:-100,id:i,x:g.x+95*g.dir,pose,extra:0}
 N.invite(q,g,pose,i)
}
function respond(){
 const q=g.partner,a=g.event
 g.settled=g.t;a.at=g.t;a.x=q.x
 if(a.id===last)g.home=true
 audio.cue(a.pose===5?'bell':a.pose===12?'lamps':a.pose===1?'bird':a.pose===2?'fish':a.pose===0||a.pose===-1?'pet':'hello')
 if(a.pose===2)g.splashes.push({x:q.x,y:576,t:g.t+.32})
}
function record(i){
 if(!arr[i]){
   const small=document.createElement('canvas');small.width=640;small.height=360
   small.getContext('2d').drawImage(canvas,0,0,640,360)
   arr[i]=small.toDataURL('image/jpeg',.89)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     dots[i].animate([{transform:'scale(1)'},{transform:'scale(1.65)',background:'#fff8ca'},{transform:'scale(1)'}],{duration:900})
   if(size()===total&&(!automatic||i===(g.heading<0?0:last))){
     setAuto(false);g.finale=g.t+4.5;audio.cue('end')
   }
 }
 save()
}
function updateUI(){
 const i=closest(),near=here(),amount=size()
 if(i!==shown){$('#place').textContent=scenes[i].title;$('#where').title=scenes[i].place;shown=i}
 put($('#timeIcon'),g.night>.59?'moon':g.progress>.64?'sunset':'sun')
 for(let k=0;k<dots.length;k++){
   const cl=(k===i?'on ':'')+(arr[k]?'collected':'')
   if(dots[k].className!==cl)dots[k].className=cl
 }
 const counter=amount+' / '+total
 if($('#count').textContent!==counter)$('#count').textContent=counter
 const resident=g.partner||N.closest(g)
 const label=$('#catName')
 const visible=resident&&resident.show>g.t&&abs(resident.x-g.x)>52&&resident.x-g.camera>70&&resident.x-g.camera<1210
 label.classList.toggle('show',!!visible)
 if(visible){
   if(label.textContent!==resident.name)label.textContent=resident.name
   const horizontal=canvas.clientWidth/$('#stage').clientWidth
   label.style.left=(50+((resident.x-g.camera)/12.8-50)*horizontal)+'%'
   const ratio=canvas.clientHeight/$('#stage').clientHeight
   label.style.top=(50+((ground(resident.x)-78)/7.2-50)*ratio)+'%'
 }
 const available=near!==-1||!!resident
 const pet=$('#pet')
 if(available===pet.hidden){pet.hidden=!available;pet.disabled=!available}
 const note=!amount&&g.x<target(0)+365?(touch?'按住箭头行走　·　点选景直达':'← → 行走　·　空格漫步　·　M 选景'):''
 if($('#tip').textContent!==note)$('#tip').textContent=note
 const bearing=g.heading>0?'right':'left'
 if($('#heading').dataset.icon!==bearing){
   put($('#heading'),bearing)
   $('#left').classList.toggle('facing',g.heading<0)
   $('#right').classList.toggle('facing',g.heading>0)
   $('#auto').title='向'+(g.heading<0?'左':'右')+'漫步 / 停下 · 空格'
 }
 const talk=g.t<wordsUntil
 $('#words').classList.toggle('show',talk)
 hud.classList.toggle('speaking',talk||g.kneel>=0||!!g.align)
 hud.classList.toggle('moving',g.move>.08)
 hud.classList.toggle('actionable',available&&(near>=0||!!visible))
}
function walk(dt){
 g.t+=dt;duration+=dt
 let dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
 if(pointer.size)dir=Array.from(pointer.values()).pop()
 if(automatic&&g.kneel<0&&!g.align){
   if(aim===null)aim=nextStop()
   const end=g.heading<0?0:last
   if(aim>=0){
     N.hear(g,scenes[aim])
     if(abs(g.x-target(aim))<154)g.align={x:target(aim),dir:g.heading,id:aim}
     else dir=g.heading
   }else if((target(end)-g.x)*g.heading<=.25){
     g.v=0;g.x=target(end);g.heading*=-1;setAuto(false)
   }else dir=g.heading
 }
 if(!automatic&&dir)g.heading=dir
 if(g.kneel>=0||g.align)dir=0
 const pace=speeds[paceIndex()],prev=g.x
 if(g.align){
   const dx=g.align.x-g.x
   g.v=approach(g.v,sign(dx)*min(pace.speed,Math.sqrt(780*abs(dx)),abs(dx)*8),515*dt)
   if(abs(dx)<.6||sign(dx)===sign(g.v)&&abs(dx)<abs(g.v)*dt){g.x=g.align.x;g.v=0;g.dir=g.align.dir}
   else {g.x+=g.v*dt;if(abs(g.v)>2)g.dir=sign(g.v)}
 }else{
   const limit=dir>0?target(last):target(0)
   const v=dir*min(pace.speed,Math.sqrt(800*abs(limit-g.x)))
   g.v=approach(g.v,v,dt*(dir?358:460))
   if(g.kneel>=0)g.v=0
   if(abs(g.v)>1)g.dir=sign(g.v)
   else if(g.kneel<0&&manualTurn)g.dir=g.heading
   g.x=clamp(g.x+g.v*dt,target(0),target(last))
   if((g.x===target(0)&&g.v<0)||(g.x===target(last)&&g.v>0))g.v=0
 }
 const ds=abs(g.x-prev)
 g.progress=clamp((g.x-target(0))/(length-start))
 const before=g.phase
 // One full cycle is two heel strikes. Step length and cadence change together.
 g.stride=easing(g.stride,pace.stride,7,dt)
 g.phase=(before+ds/g.stride*TAU)%TAU
 const landing=(g.phase<PI)!==(before<PI)
 g.move=easing(g.move,min(ds/dt/45,1),18,dt)
 if(!ds&&g.move<.005)g.phase=.195*TAU
 if(g.align&&g.x===g.align.x&&g.move<.21)cue(g.align.id)
 N.tick(g,dt)
 if(g.kneel>=0){
   const q=g.partner,a=g.event,elapsed=g.t-g.kneel
   if(q.ready&&g.settled<0&&elapsed>.53)respond()
   const age=g.settled<0?-1:g.t-g.settled
   const timed=[1,4].includes(a.pose)
   const down=timed?age:elapsed
   if(holding&&!automatic&&a.pose<=0&&age>1.34&&age<1.75+a.extra){
      a.extra=min(a.extra+dt,6.4)
      if(a.extra>1&&age>2.6)audio.cue('rumble')
   }
   const hold=([5,6,12].includes(a.pose)?2.48:a.pose===4?1.95:a.pose===2?2.35:1.84)+a.extra
   g.pet=smooth(0,.64,down)*(1-smooth(hold,hold+.73,age))
   if(!g.collected&&age>(a.pose===4?1.43:a.pose===5?1.93:a.pose===6?1.38:a.pose===12?1.44:1.04)){
      g.collected=true
      if(a.id>=0)snap=a.id
   }
   if(age>hold+.79){
      N.release(q,g);g.partner=null;g.kneel=-1;g.pet=0;aim=null
   }
 }
 const fixed=g.kneel>=0||g.align!==null
 g.look=easing(g.look,fixed?0:g.dir<0?117:0,3.3,dt)
 const destination=clamp(g.x-570+g.look,start,length)
 g.camera=easing(g.camera,destination,g.align||g.kneel>=0?6.5:4.6,dt)
 if(abs(g.camera-destination)<.02)g.camera=destination
 if(g.home&&g.x<target(last)-215)g.home=false
 g.night=approach(g.night,g.home?1:duskAt(g.x),dt*.205)
 if(g.finale&&g.t>g.finale){g.finale=0;save();openBook()}
 g.splashes=g.splashes.filter(r=>g.t-r.t<2.21)
 audio.step(g.progress,g.move,landing)
 if(duration>3.1){save();duration=0}
}
function tick(time){
 if(time-lastFrame<11.7){requestAnimationFrame(tick);return}
 let dt=min(.093,(time-lastFrame)/1000);lastFrame=time
 if(!book.open&&!traveling&&!document.hidden){
   while(dt>.000001){const step=min(dt,1/80);walk(step);dt-=step}
   draw(g)
   if(portrait.matches&&g.t-lastHaze>.21){haze.drawImage(canvas,0,0,96,54);lastHaze=g.t}
   if(snap>=0){record(snap);snap=-1}
   updateUI()
 }
 requestAnimationFrame(tick)
}
const thumbnails=window.LakeThumbs||scenes.map(s=>'../thumbs/'+s.id+'.jpg')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function openBook(){
 if(!ready||book.open||traveling)return
 g.finale=0;clearInput();setAuto(false);audio.mute(true)
 page();book.showModal()
}
function page(photos=false,which=-1){
 const view=$('#preview'),shelf=$('#memories'),guide=$('#guide'),restart=$('#restart'),detail=which>=0
 book.classList.toggle('previewing',detail)
 view.hidden=!detail;shelf.hidden=detail;$('#tips').hidden=detail
 restart.hidden=detail;$('#modes').hidden=detail
 $('#destinations').setAttribute('aria-pressed',String(!photos))
 $('#photos').setAttribute('aria-pressed',String(photos))
 $('#tag').textContent='散步手记　'+size()+' / '+total
 $('#resume').textContent=detail?'到这里':'继续散步'
 $('#resume').onclick=()=>detail?go(which):book.close()
 if(detail){
   $('#tag').textContent=scenes[which].place+'　·　'+N.names[scenes[which].coat]
   $('#bookTitle').textContent=scenes[which].title
   const img=view.querySelector('img');img.src=arr[which];img.alt=scenes[which].title
   guide.textContent='返回照片';guide.onclick=()=>page(true)
   guide.focus({preventScroll:true});book.scrollTop=0;return
 }
 $('#bookTitle').textContent=photos?'沿途留影':'燕园十景'
 shelf.replaceChildren()
 for(let i=0;i<total;i++){
   const b=document.createElement('button'),item=scenes[i],captured=!!arr[i],here=closest()===i
   const img=document.createElement('img'),title=document.createElement('em'),num=document.createElement('small')
   const inspect=photos&&captured
   img.alt='';img.src=inspect?arr[i]:thumbnails[i]
   num.textContent=String(i+1).padStart(2,'0')
   title.append(num,document.createTextNode(item.title))
   b.append(img,title)
   const label=(inspect?'查看照片':'前往')+' · '+item.title+' · '+item.place
   b.title=label;b.setAttribute('aria-label',label+(captured?'，已留影':'')+(here?'，当前场景':''))
   if(here||captured||photos){
     const stamp=document.createElement('span')
     stamp.className='stamp'
     if(!photos&&here)stamp.textContent='此处'
     else if(captured)stamp.append(icon('paw'))
     else stamp.textContent='去留影'
     b.append(stamp)
   }
   if(!photos&&here)b.classList.add('here')
   if(photos&&!captured)b.classList.add('empty')
   b.onclick=()=>inspect?page(true,i):go(i)
   shelf.append(b)
 }
 $('#tips').textContent=photos?'点照片放大。空位可以直接前往，和猫互动后会自动留影。':
   touch?'点画面直达。轻点左右箭头选方向，再点漫步。点猫互动。':
   '点画面或按 1–9、0 直达　·　← → 选方向，空格漫步　·　V 换速，Shift 加速　·　E 互动'
 const next=closest()+g.heading
 const to=next<0||next>last?closest()-g.heading:next
 guide.textContent=to<closest()?'上一景':'下一景';guide.onclick=()=>go(to)
 restart.textContent='重新散步'
 restart.onclick=()=>{
   if(restart.textContent==='重新散步'){restart.textContent='清空手记并重走？';return}
   go(0,true)
 }
 book.scrollTop=0
}
$('#photos').onclick=()=>page(true)
$('#destinations').onclick=()=>page()
$('#close').onclick=()=>book.close()
book.onclose=()=>{lastFrame=performance.now();if(!traveling)audio.mute(muted)}
$('#album').onclick=openBook
// Switch the camera only at full opacity, so the world never slides across the screen.
async function go(i,restart=false){
 if(!ready||traveling||!scenes[i])return
 traveling=true;clearInput();setAuto(false);audio.mute(true)
 const veil=$('#dissolve')
 if(book.open)book.close()
 const fade=async(from,to,ms)=>{
   veil.style.opacity=String(to)
   if(reduced.matches||!veil.animate)return
   const a=veil.animate([{opacity:from},{opacity:to}],{duration:ms,easing:'ease-in-out'})
   await a.finished.catch(()=>{})
 }
 try{
   await fade(0,1,235)
   if(restart)begin(false)
   else arrival(target(i),i===last?-1:1,visitsOnly(N.snapshot(g.cats)))
   draw(g)
   if(portrait.matches)haze.drawImage(canvas,0,0,96,54)
   try{
     const url=new URL(location.href)
     if(url.searchParams.has('from')){
       if(restart)url.searchParams.delete('from')
       else url.searchParams.set('from',scenes[i].id)
       history.replaceState(null,'',url)
     }
   }catch{}
   save()
   await fade(1,0,390)
 }finally{
   traveling=false;veil.style.opacity='0';lastFrame=performance.now();audio.mute(muted)
 }
}
function photograph(){
 if(!ready)return
 audioOn();audio.cue('photo')
 const a=document.createElement('a')
 a.href=canvas.toDataURL('image/png')
 a.download=document.title+'-'+scenes[closest()].title+'-'+Date.now()+'.png'
 document.body.append(a);a.click();a.remove()
 $('#flash').animate([{opacity:.7},{opacity:0}],{duration:360})
}
$('#photo').onclick=photograph
$('#pet').onpointerdown=e=>{
 if(e.button!==0)return
 holding=true;interact()
}
$('#pet').onclick=e=>{if(!e.detail)interact()}
window.addEventListener('pointerup',()=>holding=false)
window.addEventListener('pointercancel',()=>holding=false)
$('#auto').onclick=toggleAuto
$('#sound').onclick=()=>{
 muted=!muted;audio.mute(muted);audioOn()
 $('#sound').setAttribute('aria-pressed',String(!muted));put($('#sound'),muted?'silent':'audio')
}
$('#expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{words('横过手机，可以看到更宽的湖岸。')}
}
function manual(dir=0){
 audioOn();setAuto(false)
 if(dir){
   g.heading=dir;manualTurn=true;g.finale=0
   if(abs(g.v)<1&&g.kneel<0)g.dir=dir
 }
 for(const q of g.cats)q.meeting=null
 if(g.partner&&g.settled<0){
   g.partner.invite=null;g.partner.state='watch';g.partner.until=g.t+1
   g.partner.goal=g.partner.x;g.partner=null;g.kneel=-1;g.pet=0;wordsUntil=0
 }
 if(g.kneel<0)g.align=null
}
for(const [id,dir] of [['#left',-1],['#right',1]]){
 const b=$(id)
 b.onpointerdown=e=>{
   if(!ready||book.open||traveling)return
   manual(dir);b.setPointerCapture(e.pointerId);pointer.set(e.pointerId,dir);b.classList.add('down')
 }
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{pointer.delete(e.pointerId);b.classList.remove('down')}
}
function pos(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height]}
canvas.onpointerdown=e=>{
 if(!ready||book.open||traveling)return
 audioOn()
 if(hud.classList.contains('quiet')){hud.classList.remove('quiet');return}
 const [x,y]=pos(e),worldX=x+g.camera
 const found=N.closest(g,62,worldX)
 if(found&&abs(ground(found.x)-y-23)<62){holding=true;interact(found);return}
 if(y>536&&worldX>0&&g.camera<7470){
   g.splashes.push({x:worldX,y,t:g.t});audio.cue('fish');return
 }
 const dir=worldX>g.x?1:-1
 manual(dir);canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,dir)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointer.delete(e.pointerId)
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
 if(!ready||traveling||e.ctrlKey||e.altKey||e.metaKey)return
 const digit=/^(?:Digit|Numpad)([0-9])$/.exec(e.code)
 if(digit&&!e.repeat){e.preventDefault();go(digit[1]==='0'?last:Number(digit[1])-1);return}
 if(book.open){if(e.code==='KeyM'&&!e.repeat)book.close();return}
 if(e.code==='Tab'||e.code==='Enter')return
 if(!['ArrowRight','ArrowLeft','KeyA','KeyD','KeyV','KeyS','KeyE','KeyM','KeyH','KeyP','KeyF','Space','ShiftLeft','ShiftRight','Escape'].includes(e.code))return
 e.preventDefault()
 if(e.repeat)return
 audioOn()
 if(['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(e.code)){manual(e.code==='ArrowLeft'||e.code==='KeyA'?-1:1);keys.add(e.code)}
 else if(e.code.startsWith('Shift')){fast=true;showPace()}
 else if(e.code==='KeyV')cyclePace()
 else if(e.code==='KeyE'){holding=true;interact()}
 else if(e.code==='Space')toggleAuto()
 else if(e.code==='KeyM')openBook()
 else if(e.code==='KeyH')hud.classList.toggle('quiet')
 else if(e.code==='KeyP')photograph()
 else if(e.code==='KeyS')$('#sound').click()
 else if(e.code==='KeyF')$('#expand').click()
 else if(e.code==='Escape')hud.classList.remove('quiet')
})
window.onkeyup=e=>{keys.delete(e.code);if(e.code==='KeyE')holding=false;if(e.code.startsWith('Shift')){fast=false;showPace()}}
window.addEventListener('blur',clearInput)
window.addEventListener('pagehide',()=>{if(ready)save()})
async function boot(){
 const started=performance.now()
 if(touch||innerWidth<1050){canvas.width=1280;canvas.height=720}
 await LakeWorld.prefetch(k=>$('#load b').style.width=(k*100)+'%')
 draw=LakeWorld.renderer(canvas)
 begin(true);draw(g);ready=true
 // Keep the four-character title readable on a fast offline launch.
 // Start the game immediately and let the first input dismiss the title.
 const splash=$('#load')
 const hold=setTimeout(hideTitle,reduced.matches?0:max(0,1100-(performance.now()-started)))
 function hideTitle(){
   clearTimeout(hold)
   window.removeEventListener('keydown',hideTitle,true)
   window.removeEventListener('pointerdown',hideTitle,true)
   splash.style.opacity=0
   setTimeout(()=>splash.hidden=true,reduced.matches?0:530)
 }
 window.addEventListener('keydown',hideTitle,true)
 window.addEventListener('pointerdown',hideTitle,true)
 lastFrame=performance.now();requestAnimationFrame(tick)
}
boot().catch(error=>{$('#load p').classList.add('error');$('#load p').textContent=error.message+' · 请重新打开游戏';console.error(error)})
})()
