'use strict'
// One scene list, two editions. Both use the game coordinates and labels.
const fs=require('node:fs'),path=require('node:path')
const {scenes}=require('../../walk/route.js')
const root=path.resolve(__dirname,'../..')
const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+d+'</svg>'
const arrow=svg('<path d="m9 5 7 7-7 7"/>')
const play=svg('<path d="M3 12h17m-6-6 6 6-6 6"/>')
const expand=svg('<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>')
const grid=svg('<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>')
const close=svg('<path d="m5 5 14 14M19 5 5 19"/>')
const brand=svg('<path d="M12 1v3m-6 3q3 0 6-3 3 3 6 3H6Zm-2 4q5 0 8-3 3 3 8 3H4Zm-1 4q6 0 9-3 3 3 9 3zM8 15v4m8-4v4m-15 0h22M6 22h12"/>')
for(const offline of [false,true]){
 const src=(folder,id)=>{
   const file=folder+'/'+id+'.jpg',abs=path.join(root,file)
   if(!fs.existsSync(abs))throw Error('Missing '+file)
   return offline?'data:image/jpeg;base64,'+fs.readFileSync(abs).toString('base64'):file
 }
 const data=scenes.map(({id,title,place,note})=>({id,title,place,note,photo:src('images',id),thumb:src('thumbs',id)}))
 const html=`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0f211e">
<title>燕园十景 · 陪猫走到天黑</title>
<style>
*{box-sizing:border-box}html{color-scheme:dark;--paper:#fff4d9;--gold:#f5d99b;--muted:#b1c5b8;--line:#c8e1b328;--serif:"Songti SC","Noto Serif CJK SC","SimSun",serif}
body{min-height:100vh;min-height:100svh;margin:0;padding:0 4.4vw;color:var(--paper);background:radial-gradient(ellipse at 42% 24%,#254335 0%,#10221e 62%,#0c1a19 100%);font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif}
button,a{display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;appearance:none;font:inherit;background:none;color:inherit;text-decoration:none;padding:0;border:none;-webkit-tap-highlight-color:transparent}
button:hover,a:hover{color:var(--gold)}:focus-visible{outline:2px solid var(--gold);outline-offset:4px}svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
header,main{margin:auto;max-width:1580px}header,nav,.info,.title,.tools,.head,h1{display:flex;align-items:center}
header,.info,.head{justify-content:space-between}header{height:clamp(64px,9svh,98px)}h1,h2{font:600 23px/1.25 var(--serif);letter-spacing:.09em;margin:0}
h1{gap:12px}h1 svg{width:32px;height:32px;color:var(--gold);stroke-width:1.3}
nav{gap:26px}nav a{padding-left:26px;border-left:1px solid var(--line);color:var(--gold)}
main{width:min(100%,max(680px,calc((100svh - 274px) * 1.77778)));padding-bottom:18px}
figure{position:relative;margin:0;touch-action:pan-y}
#view{display:block;background:#11241e;aspect-ratio:16/9;overflow:hidden;width:100%;cursor:zoom-in;border-radius:5px;box-shadow:0 12px 48px #06100e52}
img{display:block;object-fit:contain;width:100%;height:auto;aspect-ratio:16/9;user-select:none}
#prev,#next,.round{height:44px;width:44px;border-radius:50%;color:var(--paper);border:1px solid var(--line)}
#prev,#next{position:absolute;top:50%;transform:translateY(-50%);background:#0d1f1b99;backdrop-filter:blur(8px)}
#prev{left:-65px}#prev svg{transform:rotate(180deg)}#next{right:-65px}
#prev:hover,#next:hover,.round:hover{background:#445c4a}
.info{gap:12px;min-height:83px}.title{gap:18px}.title h2{font-size:clamp(19px,2vw,26px)}#place{font-size:14px;color:var(--muted)}
#num{color:var(--gold);font:17px Georgia,serif;white-space:nowrap;letter-spacing:.08em;border-right:1px solid var(--line);padding-right:18px}
.tools{gap:14px}#go{color:#203832;background:var(--paper);border-radius:28px;font-size:15px;font-weight:600;padding:0 21px;height:44px}
#go:hover{background:var(--gold)}
#strip{display:flex;align-items:center;overflow:auto;gap:10px;padding:5px 4px 9px;scrollbar-width:thin;scrollbar-color:#97ae8845 transparent;overscroll-behavior-x:contain}
#strip button{width:max(76px,calc((100% - 90px)/10));flex:none;border-radius:3px;opacity:.62}#strip img,#all img{border-radius:3px}
#strip button[aria-current=true],#strip button:hover{outline:2px solid var(--gold);outline-offset:2px;opacity:1}
dialog{padding:20px 30px 30px;background:#142923;color:var(--paper);width:min(1280px,95vw);border:1px solid var(--line);border-radius:14px}
dialog::backdrop{background:#06130fd9;backdrop-filter:blur(6px)}
.head{margin-bottom:18px}#all{display:grid;grid-template-columns:repeat(5,1fr);gap:20px 14px}
#all button{flex-direction:column;align-items:flex-start;text-align:left}#all button[aria-current=true]{color:var(--gold)}
#all button[aria-current=true] img{outline:2px solid var(--gold);outline-offset:2px}
body.zoom{background:#07100f;overflow:hidden}body.zoom header,body.zoom .info,body.zoom #strip{display:none}
body.zoom figure{position:fixed;inset:0;display:grid;place-items:center}body.zoom #view{width:min(100vw,177.7778dvh);cursor:zoom-out}
body.zoom #prev{left:15px}body.zoom #next{right:15px}
@media(max-aspect-ratio: 3/2),(max-width:950px){#prev{left:12px}#next{right:12px}}
@media(max-width:960px){#all{grid-template-columns:repeat(3,1fr)}.title{gap:10px}#num{padding-right:10px}.tools{gap:8px}}
@media(max-width:740px){
 body{padding:0 14px}header{height:68px}h1{font-size:18px;gap:6px}h1 svg{width:24px;height:24px}nav{gap:14px;font-size:13px}nav a{padding:0;border:0}nav button,nav a{gap:4px}nav a svg{display:none}
 .title{display:grid;grid-template-columns:auto 1fr;gap:4px 10px}#num{grid-row:1/3;font-size:13px}#place{grid-column:2;font-size:12px}.title h2{font-size:18px}
 #go{height:38px;font-size:13px;padding:0 13px;gap:4px}#go svg{width:16px}.tools button{display:none}
 #strip{display:grid;grid-template-columns:repeat(5,1fr);gap:9px;padding:5px 4px}#strip button{width:100%}
 #prev,#next{height:34px;width:34px}#prev{left:6px}#next{right:6px}dialog{padding:14px}#all{grid-template-columns:repeat(2,1fr);font-size:13px}
}
@media(max-width:375px){#num,nav button svg{display:none}.title{display:block}h1{font-size:16px}#go{padding:0 10px}}
@media(max-height:530px) and (orientation:landscape){main{width:min(100%,max(420px,calc((100svh - 112px)*1.77778)))}header{height:48px}h1{font-size:18px}h1 svg{height:24px}.info{min-height:64px}#place{display:none}.title{display:flex}#prev{left:7px}#next{right:7px}}
</style>
</head><body>
<header><h1>${brand}燕园十景</h1><nav>
<button id="browse">${grid}全部场景</button><a href="walk/play.html">进入游戏${play}</a>
</nav></header>
<main>
<figure><button id="view" aria-label="放大或还原画面"><img id="scene" alt="" draggable="false"></button>
<button id="prev" aria-label="上一景">${arrow}</button><button id="next" aria-label="下一景">${arrow}</button></figure>
<div class="info"><div class="title" aria-live="polite"><span id="num"></span><h2 id="name"></h2><span id="place"></span></div>
<div class="tools"><button class="round" id="large" aria-label="放大画面" title="放大画面">${expand}</button>
<a id="go" href="walk/play.html">从这里出发${play}</a></div></div>
<div id="strip" role="group" aria-label="沿途景色"></div>
</main>
<dialog aria-labelledby="heading"><div class="head"><h2 id="heading">全部场景</h2>
<button class="round" id="dismiss" aria-label="关闭">${close}</button></div><div id="all"></div></dialog>
<script>
const stops=${JSON.stringify(data)}
const $=id=>document.getElementById(id),box=document.querySelector('dialog')
const two=n=>String(n).padStart(2,'0')
let selected=0,touch
for(const slot of ['strip','all'])stops.forEach((s,i)=>{
 const btn=document.createElement('button'),img=new Image()
 img.src=s.thumb;img.alt='';btn.append(img)
 btn.title=s.title;btn.setAttribute('aria-label',s.title+' · '+s.place)
 if(slot==='all')btn.append(two(i+1)+'　'+s.title)
 btn.onclick=()=>{if(box.open)box.close();show(i)}
 $(slot).append(btn)
})
function show(i,update=true){
 selected=(i+stops.length)%stops.length
 const s=stops[selected]
 $('scene').src=s.photo;$('scene').alt=s.note
 $('name').textContent=s.title;$('place').textContent=s.place
 $('num').textContent=two(selected+1)+' / '+stops.length
 $('go').href='walk/play.html?from='+s.id
 for(const slot of ['strip','all'])Array.from($(slot).children).forEach((b,j)=>b.setAttribute('aria-current',j===selected))
 const bar=$('strip'),b=bar.children[selected]
 bar.scrollLeft+=b.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-b.clientWidth)/2
 if(update)try{history.replaceState(null,'','#'+s.id)}catch{location.hash=s.id}
}
function route(){const i=stops.findIndex(s=>s.id===(location.hash==='#J01'?'Y61':location.hash.slice(1)));show(i<0?Math.max(stops.findIndex(s=>s.id==='H01'),0):i,false)}
function zoom(){document.body.classList.toggle('zoom');$('view').focus({preventScroll:true})}
$('prev').onclick=()=>show(selected-1);$('next').onclick=()=>show(selected+1)
$('large').onclick=$('view').onclick=zoom
$('browse').onclick=()=>{box.showModal();$('all').children[selected].focus()}
$('dismiss').onclick=()=>box.close()
document.addEventListener('keydown',e=>{
 if(box.open||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowLeft')show(selected-1)
 if(e.key==='ArrowRight')show(selected+1)
 if(e.key==='Escape'&&document.body.classList.contains('zoom'))zoom()
})
$('view').addEventListener('touchstart',e=>touch=e.touches[0],{passive:true})
$('view').addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();show(selected+(dx<0?1:-1))}
 touch=null
},{passive:false})
window.addEventListener('hashchange',route);route()
</script></body></html>`
 fs.writeFileSync(path.join(root,offline?'offline.html':'index.html'),html+'\n')
}
