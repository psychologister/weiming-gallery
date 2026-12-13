'use strict';
const fs = require('node:fs');
const path = require('node:path');
module.exports = function build(out,shots){
  if (!Array.isArray(shots) || !shots.length) throw Error("没有可供选片的镜头");
  const items = shots.map(({id,title,family,note,file,thumb,layers=[]})=>({
    id:String(id),title,family,note,file,thumb:thumb||file,
    layers:layers.map(({name,file,speed})=>({name,file,speed:Number.isFinite(+speed)?+speed:1}))
  }));
  const target=path.join(out,'打开图库.html');
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(target,html.replace('/*DATA*/',()=>JSON.stringify(items).replace(/</g,'\\u003c')),'utf8');
  return target;
};

const html=String.raw`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark">
<title>未名湖 · 光影选片</title>
<style>
*{box-sizing:border-box}
:root{--base:#111b1c;--panel:#1a2829;--line:#354342;--text:#eaf1e9;--cold:#afbfbb;--accent:#f6d79e;--highlight:#9bd5c3;--pad:clamp(16px,2.4vw,48px)}
body{margin:0;color:var(--text);background:var(--base);font:14px/1.53 "PingFang SC","Microsoft YaHei UI","Noto Sans CJK SC",system-ui,sans-serif}
button,a,input{font:inherit;color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button,a{cursor:pointer;border:none;background:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;border-radius:6px;white-space:nowrap;line-height:1.35;padding:0 12px;text-decoration:none}
button:disabled{opacity:.36;cursor:default}
button:hover:not(:disabled),a:hover{background:#ffffff10;color:white}
button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button[aria-pressed=true]{color:var(--accent);background:#f5d49013}
svg{display:block;width:19px;height:19px;flex-shrink:0;pointer-events:none}
[hidden]{display:none!important}
img{-webkit-user-drag:none;user-select:none;display:block}
h1,h2,h3,p{margin:0;font:inherit}
h1{font-size:19px;font-weight:600;letter-spacing:1.5px;font-family:"Songti SC","STZhongsong","Source Han Serif CN",serif;white-space:nowrap;display:flex;align-items:center;gap:10px}
h1 svg{color:var(--accent);width:34px;height:34px}
.count,.index,.tag,.speed{font:12px/1.5 ui-monospace,Consolas,monospace;letter-spacing:.5px}
.count{color:var(--cold)}
#app{display:flex;flex-direction:column;height:100vh;height:100dvh;padding:0 var(--pad) 14px;max-width:2560px;margin:auto}
header,#tabs,.toolbar,.meta,.commands,.head,.line,.film,.columns,.label,.track,.stage,.pane{display:flex;align-items:center}
header{gap:16px;justify-content:space-between;min-height:clamp(60px,7.5vh,84px)}
#tabs{gap:5px;color:var(--cold);min-width:0;overflow:auto;scrollbar-width:none}
#tabs button[aria-pressed=true]{color:#e6fbec;background:#2c423e}
.toolbar{gap:3px}
#saved b{font-weight:500;min-width:12px;color:var(--accent)}
.small{min-width:36px;padding:0 8px}
.columns{flex:1;align-items:stretch;min-height:0;gap:18px}
.visual{flex:1;min-width:0;display:flex;flex-direction:column}
.stage{flex:1;min-height:0;overflow:hidden;position:relative;justify-content:center;background:#0b1314;border-radius:8px;isolation:isolate}
.pane{position:relative;width:100%;height:100%;justify-content:center;min-height:0;min-width:0;overflow:hidden}
.image{width:100%;height:100%;object-fit:contain}
.view{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;isolation:isolate;touch-action:pan-y}
.stage:not(.pair) #left{display:none}
.pair:not(.wipe) .pane{flex:1}
.pair:not(.wipe){gap:2px}
.wipe #left{position:absolute;inset:0;z-index:1;clip-path:inset(0 calc(100% - var(--cut,50%)) 0 0)}
.cut{position:absolute;inset:0 auto 0 var(--cut,50%);width:2px;background:#fffbdc;pointer-events:none;z-index:2;display:none}
.cut span{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:flex;justify-content:center;align-items:center;width:36px;height:36px;border-radius:50%;background:#fffce3;color:#122421;box-shadow:0 2px 6px #0003}
#wiper{position:absolute;inset:0;z-index:3;opacity:0;cursor:ew-resize;width:100%;height:100%;margin:0;display:none;touch-action:none}
.wipe .cut,.wipe #wiper{display:block}
.pair .tag{position:absolute;top:12px;left:12px;color:#fff;padding:6px 10px;background:#102121b8;backdrop-filter:blur(8px);border-radius:4px;z-index:5;pointer-events:none}
.tag{display:none}
.pair .tag{display:block}
.pair #right .tag{left:auto;right:12px}
#pairBtns{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:#132021e8;border:1px solid #ffffff2e;display:flex;border-radius:8px;z-index:5;box-shadow:0 2px 10px #0002}
#pairBtns button{font-size:13px;min-height:34px}
#layers{position:absolute;overflow:hidden;isolation:isolate;background-color:#31403f;background-image:conic-gradient(#394847 25%,transparent 0 50%,#394847 0 75%,transparent 0);background-size:22px 22px}
#layers img{position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 50%;will-change:transform}
.step{position:absolute;top:50%;transform:translateY(-50%);z-index:5;color:white;min-width:44px;height:52px;background:#0e1c1c92;opacity:.72}
.step:hover:not(:disabled){background:#152c2de6;opacity:1}
#prev{left:10px}#next{right:10px}
.meta{gap:15px;justify-content:space-between;min-height:80px;padding:10px 0}
.info{min-width:0;flex:1}
.label{gap:10px;line-height:1.38;flex-wrap:wrap;row-gap:2px}
.index{font-size:14px;color:var(--accent);font-weight:600}
#title{font-size:18px;letter-spacing:.4px;font-weight:500}
#family{font-size:12px;color:var(--cold);padding:0 0 0 10px;border-left:1px solid var(--line)}
#note{font-size:13px;color:var(--cold);margin-top:4px;max-width:76em}
.commands{gap:6px}
.commands button,.commands a{background:#223232}
.commands button[aria-pressed=true]{background:#423b2f;color:var(--accent)}
.commands button:hover:not(:disabled),.commands a:hover{background:#344544}
#star[aria-pressed=true] svg,#saved[aria-pressed=true] svg{fill:currentColor}
.film{gap:16px;padding-top:10px;border-top:1px solid var(--line)}
#gridBtn{min-width:75px;flex-direction:column;gap:3px;padding:4px 8px;font-size:12px;color:var(--cold)}
#gridBtn svg{width:21px;height:21px}
.track{flex:1;overflow-x:auto;gap:9px;padding:4px 4px 7px;min-width:0;scrollbar-width:thin;scrollbar-color:#506260 transparent;overscroll-behavior:contain}
.track::-webkit-scrollbar{height:5px}
.track::-webkit-scrollbar-thumb{background:#526461;border-radius:5px}
.tile{position:relative;overflow:hidden;display:block;padding:0;aspect-ratio:16/9;min-height:0;border-radius:4px;background:var(--panel);flex:0 0 clamp(104px,15vh,178px);color:#fff;isolation:isolate}
.tile img{width:100%;height:100%;object-fit:cover}
.tile b{position:absolute;left:0;bottom:0;padding:16px 6px 4px;width:100%;text-align:left;background:linear-gradient(transparent,#071110bc);font:600 12px/1.3 ui-monospace,Consolas,monospace;text-shadow:0 1px 3px #000}
.tile i{position:absolute;top:4px;right:4px;display:none;filter:drop-shadow(0 1px 2px #0009)}
.tile i svg{width:16px;height:16px;color:var(--accent);fill:currentColor}
.tile.marked i{display:block}
.tile.active{outline:2px solid var(--accent);outline-offset:1px}
.tile.lock{outline:2px dashed var(--highlight);outline-offset:1px}
.tile:not(.active):not(:hover):not(.lock) img{opacity:.79}
#panel{width:clamp(272px,22vw,350px);display:flex;flex-direction:column;gap:10px;background:var(--panel);border-radius:8px;padding:14px 14px 10px;min-height:0;margin-bottom:12px}
.head{gap:8px;justify-content:space-between}
.head h2{font-size:17px;font-weight:500;letter-spacing:.5px}
#status,.hint{color:var(--cold);font-size:12px}
#status{min-height:20px}
#motions{display:flex;gap:6px;justify-content:space-between}
#motions button{flex:1;border:1px solid var(--line);font-size:13px}
#motions button:first-child{flex:1.6}
#parts{flex:1;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#667977 transparent;min-height:0}
.line{border-top:1px solid var(--line);gap:4px;padding-block:4px}
.line button{white-space:normal;text-align:left;justify-content:flex-start;flex:1;gap:9px;padding:0 4px;min-width:0;background:none;color:var(--text);font-size:13px;overflow-wrap:anywhere}
.line button svg{width:17px;height:17px;color:var(--highlight)}
.line button[aria-pressed=false]{opacity:.48;text-decoration:line-through}
.line a{min-width:30px;padding:0 5px;color:var(--cold)}
.line a svg{width:15px}
.speed{color:var(--cold);font-size:11px;width:38px;text-align:right}
.line input{width:clamp(42px,4.4vw,85px);cursor:pointer;height:24px;accent-color:var(--highlight);margin:0 6px}
.line input::-webkit-slider-runnable-track{background:#576b66;height:3px;border-radius:4px}
.line input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:11px;height:11px;border-radius:50%;margin-top:-4px;background:var(--highlight)}
.line input{-webkit-appearance:none;appearance:none;background:transparent}
.line input:hover::-webkit-slider-thumb{background:var(--accent)}
.line input:disabled{opacity:.42;cursor:default}
dialog{background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 90px #0005;padding:20px;width:min(540px,94vw);max-height:92dvh}
dialog::backdrop{background:#070e0fd9}
#board{width:min(1540px,96vw);padding:0 20px 20px;scrollbar-width:thin}
#board .head{padding:14px 0;position:sticky;top:0;background:var(--panel);z-index:3;border-bottom:1px solid var(--line)}
#sheets h3{margin:18px 0 9px;color:var(--cold);letter-spacing:1px}
.sheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(204px,100%),1fr));gap:13px}
.sheet b{font-size:13px;overflow:hidden;text-overflow:ellipsis;padding-inline:9px}
textarea{width:100%;resize:vertical;min-height:156px;margin:12px 0;background:var(--base);border:1px solid var(--line);border-radius:6px;color:var(--text);padding:12px;font:inherit}
#copy{color:#152022;background:var(--accent)}
#export .commands{justify-content:flex-end;flex-wrap:wrap}
#notice{position:fixed;bottom:15%;left:50%;transform:translateX(-50%);font-size:13px;padding:9px 16px;z-index:10;background:#f8eaca;color:#142222;border-radius:6px;box-shadow:0 4px 20px #0004;pointer-events:none;max-width:90vw}
#unfocus{position:absolute;right:12px;bottom:14px;background:#12211ebf;z-index:6;display:none}
.focus #app{padding:0;max-width:none;height:100dvh;min-height:0;background:#050808}
.focus #app header,.focus #app .meta,.focus #app .film,.focus #app #panel{display:none}
.focus .stage{background:#050808;border-radius:0}
.focus #unfocus{display:flex}
.focus .columns,.focus .visual,.focus .stage{width:100%;height:100%;flex:1;aspect-ratio:auto}
.quiet .step,.quiet #pairBtns,.quiet .tag,.quiet #unfocus{opacity:0;pointer-events:none}
.quiet .stage{cursor:none}
@media(min-width:861px) and (max-width:1090px){
  #tabs{gap:0}#tabs button{padding:0 8px;font-size:13px}header{gap:6px}h1{font-size:17px;gap:6px}h1 svg{width:27px}
  .toolbar button{padding:0 6px}.commands{gap:4px}.commands button,.commands a{padding:0 8px}
  body.layers-open .commands button span{display:none}
}
@media(max-width:860px){
  :root{--pad:12px}header{flex-wrap:wrap;gap:8px;min-height:0;padding:9px 0}
  h1{font-size:17px;gap:6px}h1 svg{width:28px;height:28px}
  #tabs{order:3;overflow:auto;gap:3px;width:100%;scrollbar-width:none}
  #tabs button{font-size:13px;min-height:31px;padding:0 10px}
  .toolbar button{padding:0 7px;font-size:13px}
  .commands{gap:5px}.commands button,.commands a{padding:0 10px;font-size:13px}
  .meta{flex-wrap:wrap;gap:9px;padding:13px 0;min-height:0}
  #title{font-size:17px}#note{font-size:13px}
  .info{flex-basis:100%}.step{min-width:32px;height:39px;padding:0 5px}
  #prev{left:4px}#next{right:4px}
  .film{gap:7px}#gridBtn{min-width:52px}.columns{gap:9px}
  #panel{width:248px;padding:10px}
  .sheet{grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px}
  #board{padding-inline:12px}.sheet b{font-size:12px;padding-inline:6px}
}
@media(max-width:860px) and (orientation:portrait){
  #app{height:auto;min-height:100dvh}
  .columns{flex-direction:column;flex:0 0 auto;gap:0}
  .stage{aspect-ratio:16/9;flex:none;width:100%;border-radius:5px}
  .stage.pair:not(.wipe){flex-direction:column;aspect-ratio:8/9}
  #panel{width:100%;padding:12px}
  .line input{width:23%}
  #parts{max-height:47dvh}
  .film{display:block;padding:0}
  #gridBtn{flex-direction:row;gap:9px;padding:12px 0}
  #gridBtn svg{width:17px;height:17px}
  .track{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible}
  .tile{width:100%}
  .pair .tag{top:6px;font-size:11px;padding:3px 6px}
  .pair #right .tag{right:6px}.pair #left .tag{left:6px}
  #pairBtns{bottom:6px}#pairBtns button{font-size:11px;min-height:28px;padding:0 8px}
}
@media(max-width:385px){
  #saved span,#openExport span{display:none}.commands button,.commands a{padding:0 7px}.commands{gap:3px}
  #tabs button{padding:0 7px}.label{gap:6px}
}
@media(max-height:600px) and (orientation:landscape){
  :root{--pad:10px}
  #app{padding-bottom:0}header{flex-wrap:nowrap;gap:4px;padding:3px 0;min-height:41px}
  #tabs{order:0;flex:1;min-width:0;width:auto}#tabs button{padding:0 6px;font-size:12px;min-height:31px}
  h1{font-size:14px;letter-spacing:0;gap:4px}h1 svg{width:23px}
  .toolbar button{min-height:30px;padding:0 5px}#saved span,#openExport span{display:none}
  .meta{flex-wrap:nowrap;padding:6px 0;gap:6px;min-height:43px}#note{display:none}
  .label{gap:7px}#title{font-size:14px}.commands button span,#family{display:none}
  .commands button,.commands a{padding:0 8px;min-height:32px;min-width:32px}
  .film{padding:2px 0}.tile{flex-basis:84px}.track{padding-bottom:4px}#gridBtn{min-width:52px}
  #panel{gap:4px;padding:5px 8px;margin-bottom:5px;width:208px}.line{padding-block:1px}
  #status,#panel .hint,.speed{display:none}
  .label{min-width:0;flex-wrap:nowrap}#title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
}
@media(max-height:450px) and (orientation:landscape){.film{display:none}#mobileBoard{display:inline-flex!important}}
@media(max-width:480px) and (orientation:portrait){#tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}#tabs button{padding:0 2px;font-size:12px;min-height:28px}header{flex-shrink:0}}
</style>
</head>
<body>
<div id="app">
<header>
<h1><svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M1 22Q14 23 19 20Q18 14 8 7Q22 10 25 18L32 16Q35 16 39 19Q34 18 31 21Q26 26 20 24Q15 29 5 31Q13 27 14 24Z"/><circle cx="30" cy="8" r="3" fill="#e99d73"/></svg>未名湖 · 光影选片</h1>
<nav id="tabs" aria-label="系列筛选"></nav>
<div class="toolbar">
<button id="saved" title="筛选收藏" data-i="heart"><span>收藏</span><b>0</b></button>
<button id="openExport" title="复制或保存选片清单" data-i="share"><span>导出</span></button>
</div>
</header>
<div class="columns">
<main class="visual">
<section class="stage" aria-label="场景预览">
<div class="view">
  <div id="left" class="pane"><img class="image" alt=""><span class="tag"></span></div>
  <div id="right" class="pane"><img class="image" alt=""><div id="layers" hidden></div><span class="tag"></span></div>
  <input id="wiper" type="range" min="0" max="100" value="50" aria-label="滑动对比两张画面">
  <div class="cut"><span data-i="both"></span></div>
</div>
<button id="prev" class="step" title="上一张（←）" aria-label="上一张" data-i="left"></button>
<button id="next" class="step" title="下一张（→）" aria-label="下一张" data-i="right"></button>
<div id="pairBtns" hidden>
<button id="swap" title="交换左右图" data-i="swap">交换</button>
<button id="mode" title="切换滑动和并排对比"><span>并排</span></button>
</div>
<button id="unfocus" title="退出大图（Esc）" aria-label="退出大图" data-i="shrink"></button>
</section>
<div class="meta">
<div class="info" aria-live="polite">
<div class="label"><strong class="index"></strong><h2 id="title"></h2><span id="family"></span></div>
<p id="note"></p>
</div>
<div class="commands">
<button id="star" title="收藏当前画面（S）" data-i="heart"><span>收藏</span></button>
<button id="compare" title="对比两张画面（C）" data-i="pair"><span>对比</span></button>
<button id="stack" title="开关图层与试动（L）" data-i="stack"><span>图层</span></button>
<a id="raw" class="small" title="打开完整场景 PNG" aria-label="打开完整场景 PNG" target="_blank" rel="noopener" data-i="external"></a>
<button id="full" class="small" title="进入大图（F）" aria-label="进入大图" data-i="full"></button>
<button id="mobileBoard" class="small" hidden title="总览" aria-label="总览" data-i="grid"></button>
</div>
</div>
</main>
<aside id="panel" hidden>
<div class="head"><h2>分层预览</h2><button class="small" title="收起" aria-label="收起图层" id="closeLayers" data-i="close"></button></div>
<div id="motions"><button id="motion" data-i="move">视差试动</button><button id="reset">还原</button></div>
<p id="status" role="status"></p>
<div id="parts"></div>
<p class="hint">点名称切换显隐，拖滑杆调不透明度，点箭头看单层原图。倍数表示相对位移速度。</p>
</aside>
</div>
<footer class="film">
<button id="gridBtn" title="总览（G）" data-i="grid"><span>总览</span><span class="count"></span></button>
<div class="track" aria-label="选择画面"></div>
</footer>
</div>
<dialog id="board" aria-label="全部画面">
<div class="head"><h2>画面总览</h2><button data-close class="small" data-i="close" aria-label="关闭"></button></div>
<div id="sheets"></div>
</dialog>
<dialog id="export" aria-label="导出清单">
<div class="head"><h2>选片清单</h2><button data-close class="small" data-i="close" aria-label="关闭"></button></div>
<p id="saveInfo" class="hint"></p>
<textarea id="list" readonly aria-label="选中的画面"></textarea>
<div class="commands"><button id="download" data-i="save">保存清单</button><button id="copy" data-i="copy">复制编号</button></div>
<p id="copyState" role="status"></p>
</dialog>
<div id="notice" role="status" hidden></div>
<script>
'use strict';
const shots=/*DATA*/;
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const icons={
  left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',both:'M8 6l-6 6 6 6m8-12l6 6-6 6',
  close:'M5 5l14 14M19 5L5 19',swap:'M3 8h17l-5-5M21 16H4l5 5',
  heart:'M12 21C9 18 2 14 2 8A5.2 5.2 0 0 1 12 6A5.2 5.2 0 0 1 22 8C22 14 15 18 12 21Z',
  stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  off:'M3 3l18 18M4 8Q0 12 2 13Q7 20 15 18M9 5Q17 4 22 12L19 15',
  full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  shrink:'M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6',
  pair:'M12 2v20M9 4H3v16h6M15 4h6v16h-6',
  external:'M13 3h8v8M21 3L10 14M8 5H3v16h16v-5',
  move:'M2 12h20m-4-4l4 4-4 4M6 8l-4 4 4 4M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  share:'M12 15V2M7 7l5-5 5 5M5 10H3v11h18V10h-2',
  save:'M12 2v13M7 10l5 5 5-5M4 16v5h16v-5',
  copy:'M8 8h13v13H8zM3 14V3h11'
};
function icon(k){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  for(const [a,b] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(a,b);
  const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',icons[k]);s.append(p);return s;
}
all('[data-i]').forEach(e=>e.prepend(icon(e.dataset.i)));
function el(tag,cl,txt){
  const e=document.createElement(tag);if(cl)e.className=cl;if(txt)e.textContent=txt;return e;
}
function pressed(e,on){e.setAttribute('aria-pressed',String(!!on))}
const url=file=>file.split('/').map(encodeURIComponent).join('/');
let timer;
function tell(msg,ms=2000){
  clearTimeout(timer);
  const box=$('#notice');box.textContent=msg;box.hidden=false;
  timer=setTimeout(()=>{box.hidden=true},ms);
}
const families=[...new Set(shots.map(s=>s.family))];
const storageId='weiming-picks-v1:'+shots.map(s=>s.id).join('-');
const saved=new Set();
let savedLocally=true;
try{
  const ids=JSON.parse(localStorage.getItem(storageId)||'[]');
  for(const s of shots)if(ids.includes(s.id))saved.add(s.id);
}catch(e){savedLocally=false}
const stage=$('.stage'),view=$('.view'),track=$('.track'),panel=$('#panel'),layers=$('#layers');
const mobile=matchMedia('(max-width:860px) and (orientation:portrait)');
const mixes=new Map();
let chosen=shots[0], subset=shots, family=null, onlySaved=false, pin=null, wipe=true, focusMode=false;
let layered=false, motion=false, token=0;
let hiddenParts=new Set(),opacity=[];
const tabs=[];
for(const name of [null,...families]){
  const b=el('button',null,name||'全部');
  b.onclick=()=>filter(name);
  $('#tabs').append(b);tabs.push([name,b]);
}
function filter(name=null,selection=false){
  if(selection&&!saved.size){tell('点画面下方的心形收藏，再查看选片。');return}
  family=name; onlySaved=selection;
  subset=shots.filter(s=>selection?saved.has(s.id):!name||s.family===name);
  if(!subset.includes(chosen))chosen=subset.find(s=>s!==pin)||subset[0];
  if(pin===chosen)pin=null;
  film();show();
}
function updateButtons(){
  for(const [name,b] of tabs)pressed(b,!onlySaved&&name===family);
  pressed($('#saved'),onlySaved);$('#saved b').textContent=saved.size;
  pressed($('#star'),saved.has(chosen.id));
  $('#star span').textContent=saved.has(chosen.id)?'已收藏':'收藏';
  pressed($('#compare'),pin);pressed($('#stack'),layered);pressed($('#motion'),motion);
  $('#compare').disabled=shots.length<2;$('#stack').disabled=!chosen.layers.length;
  $('#prev').disabled=$('#next').disabled=subset.length===1;
  for(const tile of all('.tile')){
    tile.classList.toggle('marked',saved.has(tile.dataset.id));
    tile.classList.toggle('active',chosen.id===tile.dataset.id);
    tile.classList.toggle('lock',!!pin&&pin.id===tile.dataset.id);
    tile.setAttribute('aria-current',String(chosen.id===tile.dataset.id));
  }
  $('.count').textContent=(subset.indexOf(chosen)+1)+' / '+subset.length;
}
function toggleStar(){
  if(!saved.delete(chosen.id))saved.add(chosen.id);
  try{localStorage.setItem(storageId,JSON.stringify([...saved]));savedLocally=true}catch(e){savedLocally=false}
  if(!savedLocally)tell('当前窗口可保留收藏。关闭前请导出清单。');
  if(onlySaved)filter(null,!!saved.size);
  else updateButtons();
}
$('#saved').onclick=()=>filter(null,!onlySaved);
$('#star').onclick=toggleStar;

function tile(s,detailed=false){
  const b=el('button','tile');
  b.dataset.id=s.id;b.title=s.id+'  '+s.title;b.setAttribute('aria-label',b.title);
  const img=el('img');img.alt='';img.loading='lazy';img.decoding='async';img.src=url(s.thumb);
  if(s.thumb!==s.file)img.onerror=()=>{img.onerror=null;img.src=url(s.file)};
  const mark=el('i');mark.append(icon('heart'));
  b.append(img,el('b',null,s.id+(detailed?'  '+s.title:'')),mark);
  b.onclick=()=>{
    if(detailed)$('#board').close();
    select(s);if(mobile.matches)window.scrollTo(0,0);
  };
  return b;
}
function film(){track.replaceChildren(...subset.map(s=>tile(s)))}
function center(){
  if(mobile.matches||focusMode)return;
  const item=track.querySelector('.active');if(!item)return;
  const r=item.getBoundingClientRect(),t=track.getBoundingClientRect();
  if(r.left<t.left+3||r.right>t.right-3)track.scrollLeft+=r.left-t.left+(r.width-t.width)*.5;
}
track.addEventListener('wheel',e=>{
  if(mobile.matches||!e.deltaY||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
  e.preventDefault();track.scrollLeft+=e.deltaY*(e.deltaMode===1?32:1);
},{passive:false});
function overview(){
  const sheets=$('#sheets');sheets.replaceChildren();
  $('#board h2').textContent=(onlySaved?'收藏':'画面总览')+' · '+subset.length;
  for(const name of families){
    const group=subset.filter(s=>s.family===name);if(!group.length)continue;
    const block=el('div','sheet');block.append(...group.map(s=>tile(s,true)));
    sheets.append(el('h3',null,name),block);
  }
  updateButtons();$('#board').showModal();
  sheets.querySelector('.active')?.scrollIntoView({block:'nearest'});
}
$('#gridBtn').onclick=$('#mobileBoard').onclick=overview;
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
function select(s){
  if(pin===s)pin=chosen;
  chosen=s;show();
}
function step(n){
  const i=subset.indexOf(chosen),m=subset.length;
  let j=(i+n+m)%m;
  if(subset[j]===pin&&m>2)j=(j+n+m)%m;
  if(j!==i)select(subset[j]);
}
$('#next').onclick=()=>step(1);
$('#prev').onclick=()=>step(-1);
function paint(pane,s,stamp){
  const old=pane.querySelector('img.image');
  pane.querySelector('.tag').textContent=s.id+'  '+s.title;
  if(old.dataset.id===s.id)return;
  const img=new Image();img.className='image';img.dataset.id=s.id;img.alt=s.id+' '+s.title;
  img.onload=()=>{
    if(token===stamp&&old.isConnected)old.replaceWith(img);
  };
  img.onerror=()=>{
    if(stamp!==token)return;
    old.removeAttribute('src');old.dataset.id='';old.alt='请将整个图库解压后再打开';
    tell('无法读取 '+s.id+'，请解压完整文件夹后打开。',4200);
  };
  img.src=url(s.file);
}
function show(){
  const stamp=++token;
  if(!chosen.layers.length||pin)layered=false;
  if(!layered)motion=false;
  $('.index').textContent=chosen.id;
  $('#title').textContent=chosen.title;
  $('#family').textContent=pin?'固定 '+pin.id+' · 选缩略图换另一张':chosen.family;
  $('#note').textContent=chosen.note||'';$('#raw').href=url(chosen.file);
  document.title=chosen.id+' '+chosen.title+' · 未名湖 · 光影选片';
  paint($('#right'),chosen,stamp);
  if(pin)paint($('#left'),pin,stamp);
  panel.hidden=!layered;document.body.classList.toggle('layers-open',layered);
  layers.hidden=true;layers.replaceChildren();
  $('#parts').replaceChildren();
  if(layered){
    if(!mixes.has(chosen.id))mixes.set(chosen.id,{hiddenParts:new Set(),opacity:chosen.layers.map(()=>100)});
    ({hiddenParts,opacity}=mixes.get(chosen.id));
    loadLayers(stamp);
  }
  applyPair();updateButtons();center();
}
function compare(){
  if(pin)pin=null;
  else{
    if(shots.length<2)return;
    pin=chosen;
    chosen=subset.length>1?subset[(subset.indexOf(chosen)+1)%subset.length]:shots[(shots.indexOf(chosen)+1)%shots.length];
    if(!subset.includes(chosen)){subset=shots;family=null;onlySaved=false;film()}
  }
  show();
}
function applyPair(){
  stage.classList.toggle('pair',!!pin);stage.classList.toggle('wipe',!!pin&&wipe);
  $('#pairBtns').hidden=!pin;
  $('#mode span').textContent=wipe?(mobile.matches&&!focusMode?'上下':'并排'):'滑动';
  size();
}
$('#compare').onclick=compare;
$('#swap').onclick=()=>{
  [pin,chosen]=[chosen,pin];
  if(!subset.includes(chosen)){subset=shots;family=null;onlySaved=false;film()}
  show();
};
$('#mode').onclick=()=>{wipe=!wipe;applyPair()};
$('#wiper').oninput=e=>view.style.setProperty('--cut',e.target.value+'%');

function size(){
  const w=stage.clientWidth,h=stage.clientHeight;
  const vertical=mobile.matches&&!focusMode&&pin&&!wipe;
  if(pin&&wipe)$('#mode span').textContent=mobile.matches&&!focusMode?'上下':'并排';
  const ratio=pin&&!wipe?(vertical?8/9:32/9):16/9;
  const fitted=Math.min(w,h*ratio);
  view.style.width=fitted+'px';view.style.height=fitted/ratio+'px';
  view.style.flexDirection=vertical?'column':'row';
  if(layered){layers.style.width=fitted+'px';layers.style.height=fitted*9/16+'px'}
}
if(window.ResizeObserver)new ResizeObserver(size).observe(stage);
window.addEventListener('resize',()=>{size();center()});
function layersOpen(){
  if(!chosen.layers.length)return;
  layered=!layered;
  if(layered)pin=null;
  show();
}
$('#stack').onclick=$('#closeLayers').onclick=layersOpen;
function updateLayers(){
  for(const b of all('#parts .line button')){
    const enabled=!hiddenParts.has(+b.dataset.i);
    pressed(b,enabled);
    b.querySelector('svg').replaceWith(icon(enabled?'eye':'off'));
    const r=b.parentElement.querySelector('input');r.disabled=!enabled;r.value=opacity[+b.dataset.i];
    r.title='不透明度 '+r.value+'%';
  }
  [...layers.children].forEach((img,i)=>{img.hidden=hiddenParts.has(i);img.style.opacity=opacity[i]/100});
  $('#status').textContent=layers.hidden?'正在铺设图层…':motion?'在画面上移动鼠标或左右拖动。':'已显示 '+opacity.filter((a,i)=>a&&!hiddenParts.has(i)).length+' / '+chosen.layers.length+' 层';
}
async function loadLayers(stamp){
  const jobs=chosen.layers.map((item,i)=>{
    const row=el('div','line'),switcher=el('button');
    switcher.dataset.i=i;switcher.append(icon('eye'),el('span',null,item.name));
    switcher.onclick=()=>{
      if(!hiddenParts.delete(i))hiddenParts.add(i);
      updateLayers();
    };
    const download=el('a');download.href=url(item.file);download.target='_blank';download.rel='noopener';
    download.title='打开 '+item.name+' PNG';download.setAttribute('aria-label',download.title);download.append(icon('external'));
    const intensity=el('input');intensity.type='range';intensity.min=0;intensity.max=100;intensity.value=100;
    intensity.setAttribute('aria-label',item.name+' 不透明度');
    intensity.oninput=()=>{
      opacity[i]=+intensity.value;
      if(layers.children[i])layers.children[i].style.opacity=opacity[i]/100;
      intensity.title='不透明度 '+intensity.value+'%';
      $('#status').textContent=item.name+' · '+intensity.title;
    };
    row.append(switcher,el('span','speed','×'+Number(item.speed.toFixed(2))),intensity,download);$('#parts').prepend(row);
    const img=new Image();img.alt='';img.dataset.speed=item.speed;
    const ready=new Promise((resolve,reject)=>{
      img.onload=()=>resolve(img);img.onerror=()=>reject(item.name);
    });
    img.src=url(item.file);return ready;
  });
  updateLayers();
  try{
    const stack=await Promise.all(jobs);
    if(token!==stamp||!layered)return;
    layers.replaceChildren(...stack);layers.hidden=false;updateLayers();applyMotion(0,0);
  }catch(name){
    if(token===stamp)$('#status').textContent='图层未载入，已保留合成图。请检查 '+name+'。';
  }
}
function applyMotion(x,y){
  if(layers.hidden)return;
  const maximum=Math.max(1,...chosen.layers.map(l=>Math.abs(l.speed)));
  for(const img of layers.children){
    const factor=Number(img.dataset.speed)/maximum;
    img.style.transform=motion?'translate('+(-2.2*x*factor)+'%,'+(-1.6*y*factor)+'%) scale(1.055)':'none';
  }
}
$('#motion').onclick=()=>{
  motion=!motion;pressed($('#motion'),motion);
  updateLayers();applyMotion(0,0);
};
$('#reset').onclick=()=>{
  hiddenParts.clear();opacity.fill(100);motion=false;pressed($('#motion'),false);
  updateLayers();applyMotion(0,0);
};
function move(e){
  if(!motion||layers.hidden)return;
  const rect=layers.getBoundingClientRect();
  const normalized=(pos,len)=>Math.max(-1,Math.min(1,2*pos/len-1));
  applyMotion(normalized(e.clientX-rect.left,rect.width),normalized(e.clientY-rect.top,rect.height));
}
view.addEventListener('pointermove',move);
view.addEventListener('pointerleave',()=>applyMotion(0,0));
let origin;
view.addEventListener('pointerdown',e=>{origin=[e.clientX,e.clientY];move(e)});
view.addEventListener('pointerup',e=>{
  if(!origin||motion||pin&&wipe||e.pointerType==='mouse')return;
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
  if(Math.abs(dx)>45&&Math.abs(dx)>2*Math.abs(dy))step(dx<0?1:-1);
  origin=null;
});
let fade;
function wake(){
  clearTimeout(fade);document.body.classList.remove('quiet');
  if(focusMode)fade=setTimeout(()=>document.body.classList.add('quiet'),2200);
}
function setMode(on){
  focusMode=on;document.body.classList.toggle('focus',on);
  wake();size();center();
  if(mobile.matches)window.scrollTo(0,0);
}
async function large(){
  if(focusMode){
    setMode(false);
    if(document.fullscreenElement)try{await document.exitFullscreen()}catch(e){}
  }else{
    setMode(true);
    try{if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()}catch(e){}
    size();
  }
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&focusMode)setMode(false)});
stage.addEventListener('pointermove',wake);
stage.addEventListener('pointerdown',wake);
$('#unfocus').onclick=$('#full').onclick=large;
function mixNote(s){
  const mix=mixes.get(s.id);
  if(!mix)return '';
  const edits=s.layers.map((l,i)=>[l.name,mix.hiddenParts.has(i)?0:mix.opacity[i]]).filter(([,v])=>v<100);
  return edits.length?'\n    分层试调 · '+edits.map(([name,v])=>name+' '+(v?v+'%':'关闭')).join('，'):'';
}
$('#openExport').onclick=()=>{
  const marked=shots.filter(s=>saved.has(s.id));
  const picks=marked.length?marked:pin?[pin,chosen]:[chosen];
  const description=marked.length?'收藏的 '+marked.length+' 张':pin?'当前对比的两张':'当前画面';
  $('#saveInfo').textContent='将导出'+description+'。'+(savedLocally?'收藏保存在本机浏览器中。':'请在关闭此窗口前保存清单。');
  $('#list').value=picks.map(s=>s.id+'  '+s.title+'  ·  '+s.family+mixNote(s)).join('\n');
  $('#copyState').textContent='';$('#export').showModal();
  $('#copy').onclick=async()=>{
    const ids=picks.map(s=>s.id).join('、');
    try{
      await navigator.clipboard.writeText(ids);
      $('#copyState').textContent='已复制 '+ids;
    }catch(e){
      const list=$('#list'),old=list.value;
      list.value=ids;list.focus();list.select();let ok=false;
      try{ok=document.execCommand('copy')}catch(e){}
      if(ok)list.value=old;
      $('#copyState').textContent=ok?'已复制 '+ids:'编号已选中，请手动复制。';
    }
  };
  $('#download').onclick=()=>{
    const text='未名湖 · 光影选片\r\n\r\n'+picks.map(s=>s.id+'  '+s.title+'  ·  '+s.family+mixNote(s).replace('\n','\r\n')+'\r\n'+(s.note?s.note+'\r\n':'')+s.file).join('\r\n\r\n');
    const blob=new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'});
    const a=el('a');a.href=URL.createObjectURL(blob);a.download='未名湖-选片清单.txt';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
  if(e.target.type==='range'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='arrowright'){e.preventDefault();step(k==='arrowleft'?-1:1);return}
  if(e.repeat)return;
  if(k==='escape'){
    if(focusMode)large();else if(pin)compare();else if(layered)layersOpen();return;
  }
  if(k==='f'){large();return}
  if(focusMode)return;
  if(k==='s')toggleStar();
  if(k==='c')compare();
  if(k==='l')layersOpen();
  if(k==='g')overview();
});
film();show();
</script>
</body></html>`;
