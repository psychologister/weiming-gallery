;(function(){
'use strict'
const $=s=>document.querySelector(s),R=LakeRoute, {step,length,clamp,smooth,scenes,ground}=R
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
let lastHaze=-100
const easing=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const target=i=>scenes[i].x-70
const closest=()=>clamp(round((g.x-570)/step),0,5)
const here=()=>abs(g.x-target(closest()))<322?closest():-1
const size=()=>arr.filter(Boolean).length
const storage='lake-evening-south-walk-v2'
function save(){
 const record={x:g.x,furthest:g.furthest,memories:arr,night:g.night,home:g.home}
 try{localStorage.setItem(storage,JSON.stringify(record))}catch{}
}
function begin(keep){
 let stored
 if(keep)try{stored=JSON.parse(localStorage.getItem(storage));if(!stored||!Number.isFinite(stored.x)||!Array.isArray(stored.memories))stored=null}catch{}
 let x=clamp(stored?.x||570,154,length+1080)
 g={x,t:0,camera:clamp(x-570,0,length),furthest:max(x,stored?.furthest||x),progress:0,night:stored?.night||0,
   dir:1,move:0,v:0,look:0,phase:0,pet:0,cat:{x:x+126,dir:-1,phase:0,move:0},event:{at:-100,id:-1,x},splashes:[],
   kneel:-1,align:null,home:!!stored?.home,finale:0,collected:false};
 arr=scenes.map((_,i)=>stored?.memories[i]?.startsWith('data:image/jpeg')?stored.memories[i]:null)
 shown=-1;lastHaze=-100;snap=-1;automatic=false;aim=null;duration=0;wordsUntil=0;keys.clear();pointer.clear()
 hud.classList.remove('quiet');setAuto(false);updateUI()
}
function words(text,seconds=3.2){
 $('#words').textContent=text;wordsUntil=g.t+seconds
}
function setAuto(on){
 automatic=on;aim=null;g.single=false
 const b=$('#auto');b.setAttribute('aria-pressed',String(on));put(b,on?'stop':'walk')
 b.querySelector('span').textContent=on?'停下':'漫步'
 hud.classList.toggle('auto',on)
}
function audioOn(){if(!muted)audio.start()}
function toggleAuto(){
 audioOn()
 if(automatic){setAuto(false);if(g.kneel<0)g.align=null;return}
 if(size()===6&&g.x>=target(5)-2){openBook();return}
 keys.clear();pointer.clear();setAuto(true)
}
function nextStop(){
 let i=arr.findIndex((a,j)=>!a&&target(j)>g.x-315)
 if(i<0)i=arr.findIndex(a=>!a)
 return i
}
function interact(){
 if(!ready||book.open||g.kneel>=0||g.align)return
 audioOn();keys.clear();pointer.clear();setAuto(false)
 const hit=here(),i=hit>=0&&!arr[hit]?hit:-1
 g.align={x:i<0?g.x:target(i),id:i,dir:i<0?g.dir:1}
}
function cue(i){
 if(i===5)g.home=true
 g.kneel=g.t;g.align=null;g.collected=false;g.event={at:g.t,id:i,x:g.cat.x}
 audio.cue(['pet','bird','fish','pet','pet','pet'][i]||'pet')
 if(i===2)g.splashes.push({x:g.cat.x,y:575,t:g.t+.48})
}
function record(i){
 const small=document.createElement('canvas');small.width=640;small.height=360
 small.getContext('2d').drawImage(canvas,0,0,640,360)
 const first=!arr[i]
 if(first)arr[i]=small.toDataURL('image/jpeg',.89)
 if(first)words(scenes[i].note,3.55)
 else words('橘猫眯起眼睛，又往你手心蹭了蹭。',2.5)
 if(i===5)g.home=true
 if(first&&size()===6){
  setAuto(false);g.finale=g.t+4.5;audio.cue('end')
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
 const counter=amount+' / 6'
 if($('#count').textContent!==counter)$('#count').textContent=counter
 let action=near!==-1&&!arr[near]?scenes[near].action:'摸摸橘猫'

 if($('#verb').textContent!==action)$('#verb').textContent=action
 let note=amount===0&&g.x<890?(touch?'按住方向键行走，点猫互动':'按住 ← → 行走　·　空格自动漫步'):
   g.x>length+750&&amount<6?'打开手记，找找错过的风景':near!==-1&&!arr[near]?'留住这一刻':near===0&&amount===1?'向右走，跟上橘猫 →':''
 if($('#tip').textContent!==note)$('#tip').textContent=note
 const talk=g.t<wordsUntil
 $('#words').classList.toggle('show',talk)
 hud.classList.toggle('speaking',talk||g.kneel>=0||!!g.align)
 hud.classList.toggle('moving',g.move>.08)
 hud.classList.toggle('actionable',near>=0&&!arr[near])
}
function walk(dt){
 const cat=g.cat
 g.t+=dt;duration+=dt
 let dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
 if(pointer.size)dir=Array.from(pointer.values()).pop()
 if(automatic&&g.kneel<0&&!g.align&&g.t>wordsUntil-.75){
   if(aim===null)aim=nextStop()
   if(aim<0){setAuto(false);if(g.finale===0)openBook();return}
   if(abs(g.x-target(aim))<154)g.align={x:target(aim),dir:1,id:aim}
   else dir=sign(target(aim)-g.x)
 }
 if(g.kneel>=0||g.align)dir=0
 // The character travels 50 units per footfall. An unhurried walk is 100–109 steps/min.
 const pace=fast?133:automatic?83:91
 const prev=g.x
 if(g.align){
   const dx=g.align.x-g.x
   g.v=approach(g.v,sign(dx)*min(90,Math.sqrt(780*abs(dx)),abs(dx)*8),515*dt)
   if(abs(dx)<.6||sign(dx)===sign(g.v)&&abs(dx)<abs(g.v)*dt){g.x=g.align.x;g.v=0;g.dir=g.align.dir}
   else {g.x+=g.v*dt;if(abs(g.v)>2)g.dir=sign(g.v)}
 }else{
   g.v=approach(g.v,dir*pace,dt*(dir?400:490))
   if(g.kneel>=0)g.v=0
   if(abs(g.v)>1)g.dir=sign(g.v)
   g.x=clamp(g.x+g.v*dt,154,length+1080)
 }
 const ds=abs(g.x-prev)
 g.furthest=max(g.furthest,g.x)
 g.progress=clamp((g.furthest-570)/length)
 const before=g.phase
 g.phase=(before+ds/100*TAU)%TAU
 const landing=(g.phase<PI)!==(before<PI)
 g.move=easing(g.move,min(ds/dt/66,1),20,dt)
 if(!ds&&g.move<.005)g.phase=.195*TAU // Leave one foot under the hip before taking off.
 const age=g.t-g.kneel
 if(g.kneel>=0){
   g.pet=smooth(0,.52,age)*(1-smooth(2.05,2.66,age))
   if(age>(g.event.id===4?1.44:g.event.id===5?1.87:1.28)&&!g.collected){
     g.collected=true;let id=g.event.id
     if(id>=0)snap=id
     else words('呼噜，呼噜。湖边只剩下风声。',2)
   }
   if(age>=2.72){g.kneel=-1;g.pet=0;aim=null;if(g.single)setAuto(false)}
 }
 const fixed=g.kneel>=0||g.align!==null,side=fixed?(g.align?.dir||g.dir):g.dir
 let goal=g.x+side*(fixed?95:130+g.move*30)
 const dx=goal-cat.x,travel=clamp(dx,-dt*(fixed?286:277),dt*(fixed?286:277))
 cat.x+=travel;cat.phase=(cat.phase+abs(travel)*TAU/40)%TAU
 cat.move=easing(cat.move,clamp(abs(travel)/dt/82),19,dt)
 if(abs(dx)>3)cat.dir=sign(dx)
 else if(g.move<.08||fixed)cat.dir=-side
 if(g.align&&g.x===g.align.x&&abs(goal-cat.x)<.1&&g.move<.27)cue(g.align.id)
 g.look=easing(g.look,fixed?0:g.dir<0?117:0,3.3,dt)
 const destination=clamp(g.x-570+g.look,0,length)
 g.camera=easing(g.camera,destination,g.align||g.kneel>=0?6.5:4.6,dt)
 if(abs(g.camera-destination)<.02)g.camera=destination
 if(g.home)g.night=approach(g.night,1,dt*.21)
 if(g.finale&&g.t>g.finale){g.finale=0;words('六次停步，一湖晚光。',3.1);save();openBook()}
 g.splashes=g.splashes.filter(r=>g.t-r.t<2.21)
 audio.step(g.progress,g.move,landing)
 if(duration>3.1){save();duration=0}
}
function tick(time){
 if(time-lastFrame<11.7){requestAnimationFrame(tick);return}
 let dt=min(.093,(time-lastFrame)/1000);lastFrame=time
 if(!book.open&&!document.hidden){
   while(dt>.000001){const step=min(dt,1/80);walk(step);dt-=step}
   draw(g)
   if(portrait.matches&&g.t-lastHaze>.21){haze.drawImage(canvas,0,0,96,54);lastHaze=g.t}
   if(snap>=0){record(snap);snap=-1}
   updateUI()
 }
 requestAnimationFrame(tick)
}
function openBook(){
 if(!ready||book.open)return
 keys.clear();pointer.clear();fast=false;setAuto(false)
 audio.mute(true);page(-1);book.showModal()
}
function page(which){
 const view=$('#preview'),shelf=$('#memories'),guide=$('#guide')
 view.hidden=which===-1;shelf.hidden=which!==-1;$('#tips').hidden=!view.hidden
 $('#restart').hidden=!view.hidden
 $('#tag').textContent='未名湖 · 散步手记　 '+size()+' / 6'
 if(which>=0){
   $('#tag').textContent='未名湖 · '+scenes[which].place
   $('#bookTitle').textContent=scenes[which].title
   const img=view.querySelector('img');img.src=arr[which];img.alt=scenes[which].title
   view.querySelector('p').textContent=scenes[which].note
   guide.hidden=false;guide.textContent='返回手记';guide.onclick=()=>page(-1);return
 }
 $('#bookTitle').textContent=size()===6?'从塔影到岛桥，天黑了':'沿途的六个瞬间'
 shelf.replaceChildren()
 for(let i=0;i<6;i++){
   const b=document.createElement('button'),item=scenes[i]
   b.title=item.place
   if(arr[i]){
    const img=document.createElement('img'),em=document.createElement('em')
    img.alt='';img.src=arr[i];em.textContent=item.title;b.append(img,em);b.onclick=()=>page(i)
   }else{
    const mark=icon('paw'),label=document.createElement('b')
    label.textContent=item.title+' '+(g.x<target(i)-16?'→':g.x>target(i)+16?'←':'· 此处')
    b.title='沿岸走到'+item.place;b.append(mark,label)
    b.onclick=()=>{book.close();go(i)}
   }
   b.classList.toggle('here',closest()===i);shelf.append(b)
 }
 $('#tips').textContent=(size()===6?'六张照片都收好了。点开照片可以回看，回到湖边仍能自由散步。':(touch?'按住左右箭头行走，点橘猫互动。':'按住 ← → 或 A / D 行走，Shift 加速，E 摸猫，空格自动漫步。')+'在六处风景与猫停留，留下一张照片。点未收集的格子，沿岸走到那里。')+(touch?' 点相机保存画面。':' P 拍照，H 隐藏界面，M 打开手记。')
 guide.hidden=size()===6;guide.textContent='前往下一处';guide.onclick=()=>{book.close();go(nextStop())}
 const restart=$('#restart')
 restart.textContent='重新散步'
 restart.onclick=()=>{
   if(restart.textContent==='重新散步'){restart.textContent='清空手记并重走？';return}
   book.close();begin(false);save();draw(g)
 }
}
function go(i){if(i<0)return;audioOn();setAuto(true);aim=i;g.single=true}
$('#resume').onclick=$('#close').onclick=()=>book.close()
book.onclose=()=>{lastFrame=performance.now();audio.mute(muted)}
$('#album').onclick=openBook
function photograph(){
 if(!ready)return
 audioOn();audio.cue('photo')
 const a=document.createElement('a')
 a.href=canvas.toDataURL('image/png')
 a.download='未名湖-'+scenes[closest()].title+'-'+Date.now()+'.png'
 document.body.append(a);a.click();a.remove()
 $('#flash').animate([{opacity:.7},{opacity:0}],{duration:360})
}
$('#photo').onclick=photograph
$('#pet').onclick=interact
$('#auto').onclick=toggleAuto
$('#sound').onclick=()=>{
 muted=!muted;audio.mute(muted);audioOn()
 $('#sound').setAttribute('aria-pressed',String(!muted));put($('#sound'),muted?'silent':'audio')
}
$('#expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{words('横过手机，可以看到更宽的湖岸。')}
}
function manual(){
 audioOn();setAuto(false)
 if(g.kneel<0)g.align=null
}
for(const [id,dir] of [['#left',-1],['#right',1]]){
 let b=$(id)
 b.onpointerdown=e=>{if(!ready)return;manual();b.setPointerCapture(e.pointerId);pointer.set(e.pointerId,dir);b.classList.add('down')}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{pointer.delete(e.pointerId);b.classList.remove('down')}
}
function pos(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height]}
canvas.onpointerdown=e=>{
 if(!ready||book.open)return
 audioOn()
 if(hud.classList.contains('quiet')){hud.classList.remove('quiet');return}
 const [x,y]=pos(e),worldX=x+g.camera
 if(abs(worldX-7278)<57&&abs(y-483)<63&&!arr[3]){go(3);return}
 if(abs(worldX-9625)<56&&abs(y-ground(9625)+16)<56&&!arr[4]){go(4);return}
 if(abs(g.cat.x-worldX)<74&&abs(ground(g.cat.x)-y-20)<72){interact();return}
 if(y>536&&g.camera<7470){
   g.splashes.push({x:worldX,y,t:g.t});audio.cue('fish');return
 }
 manual();canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,worldX>g.x?1:-1)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointer.delete(e.pointerId)
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
 if(!ready||e.ctrlKey||e.altKey||e.metaKey)return
 if(book.open){if(e.code==='KeyM')book.close();return}
 if(e.code==='Tab'||e.code==='Enter')return
 if(!['ArrowRight','ArrowLeft','KeyA','KeyD','KeyS','KeyE','KeyM','KeyH','KeyP','KeyF','Space','ShiftLeft','ShiftRight','Escape'].includes(e.code))return
 e.preventDefault()
 if(e.repeat)return
 audioOn()
 if(['ArrowRight','ArrowLeft','KeyA','KeyD'].includes(e.code)){manual();keys.add(e.code)}
 else if(e.code.startsWith('Shift'))fast=true
 else if(e.code==='KeyE')interact()
 else if(e.code==='Space')toggleAuto()
 else if(e.code==='KeyM')openBook()
 else if(e.code==='KeyH')hud.classList.toggle('quiet')
 else if(e.code==='KeyP')photograph()
 else if(e.code==='KeyS')$('#sound').click()
 else if(e.code==='KeyF')$('#expand').click()
 else if(e.code==='Escape')hud.classList.remove('quiet')
})
window.onkeyup=e=>{keys.delete(e.code);if(e.code.startsWith('Shift'))fast=false}
window.addEventListener('blur',()=>{keys.clear();pointer.clear();fast=false;document.querySelectorAll('#move button').forEach(b=>b.classList.remove('down'))})
window.addEventListener('pagehide',()=>{if(ready)save()})
async function boot(){
 if(touch||innerWidth<1050){canvas.width=1280;canvas.height=720}
 await LakeWorld.prefetch(k=>$('#load b').style.width=(k*100)+'%')
 draw=LakeWorld.renderer(canvas)
 begin(true);draw(g);ready=true
 $('#load').style.opacity=0
 setTimeout(()=>$('#load').hidden=true,560)
 lastFrame=performance.now();requestAnimationFrame(tick)
}
boot().catch(error=>{$('#load p').textContent=error.message+' · 请重新打开游戏';console.error(error)})
})()
