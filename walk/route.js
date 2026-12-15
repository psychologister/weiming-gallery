// Shared by the painter and the real-time renderer. Camera units match the 1280 × 720 studies.
;(function(root) {
 // The ordinary south-west entrance and the historic west gate are distinct.
 const west=root.location?.hash==='#west'||root.document?.documentElement?.dataset?.ending==='west'
 const step=2160, start=-step, length=10*step, surface=344
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const ground=x=>508+42*(1-smooth(-841,-117,x))+56*smooth(7630,8330,x)+7*Math.sin((x-8330)/385)*smooth(8330,8440,x)
 // Fixed coordinates along the walk, shared by the camera and the painters.
 const stops={T02:start,A05:0,B07:step,C01:2*step,C06:3*step,E07:4*step,D05:5*step,
   Y66:6*step,J01:7*step,R01:8*step,H01:9*step,S01:length,W01:length}
 const scenes=[
  ['T02','花架初晴','二教背面的花架下，扭蛋机和我隔着一小片光，互相眨了眨眼。','蹲下等扭蛋机','二教 · 下沉庭院',4,3],
  ['A05','塔影初见','沿树影走到西岸，望见了博雅塔。丑橘等在前面，折回来蹭了蹭我的手。','摸摸丑橘','西岸望塔',0,0],
  ['B07','林隙惊燕','向南走到钟亭下，丑橘忽然停了脚。五只白燕从树影里飞了起来。','和丑橘看燕子','西南岸 · 钟亭下',0,1],
  ['C01','莲叶听鱼','翻尾石鱼一动不动。山花看了好久，荷叶下又钻出一条会动的。','和山花看鱼','西南湾 · 翻尾石鱼',2,2],
  ['C06','蓝荫寻伴','沿南岸往东。芦苇晃了一下，先探出一条黑尾巴，才是仙草。','向仙草招手','南岸林径',1,3],
  ['E07','柳岸归舟','绕过东岸，五孔桥那边，石舫静静泊在柳下。仙草听见了第一声晚钟。','和仙草听晚钟','东北岸 · 岛桥与石舫',1,5],
  ['D05','一岛秋光','沿北岸回望，夕阳给鲁斯亭镶了金边。仙草追着一片叶子，扑进了秋天。','接一片落叶','北岸 · 回望湖心岛',1,4],
  ['Y66','燕南园','穿过树荫，石径在草地上绕了个弯。红窗下的一只黄蝶飞过来，仙草的耳朵也跟着转了半圈。','和仙草等蝴蝶','燕南园 · 林间院落',1,9],
  ['J01','静园纸鸢','出了燕南园，静园的天空一下子宽了。吹雪追着一只纸鸢的影子跑过草地。','把风筝放高些','静园 · 草坪',3,13],
  ['R01','红廊晚风','从静园向北，绕回未名湖北岸。双层红廊从枝叶中露了出来。吹雪盯着一架飞过山墙的纸飞机。','放飞纸飞机','北岸小红楼 · 德斋与才斋',3,7],
  ['H01','荷池照影','晚霞落在校史馆的玻璃窗上。吹雪抬起头，一只红蜻蜓掠过了荷花。','和吹雪看蜻蜓','校史馆 · 荷花池',3,6],
  west?['W01','西门秋灯','走到西门，银杏叶落了一地。吹雪把脸贴进我的手心，身后的灯一盏盏亮了。','向吹雪伸手','西校门 · 银杏树下',3,0]:
    ['S01','小西门灯','沿校墙向南走，到了西南门。窗里亮着一盏灯，吹雪把脸贴进我的手心。','向吹雪伸手','西南门 · 小西门',3,0]
 ].map(([id,title,note,action,place,coat,pose])=>({id,title,note,action,place,coat,pose,x:640+stops[id]}))
 // Local lighting changes with tree cover. Time of day is tracked separately by the game.
 const keys=[
   [-2160,'pine'],[-1530,'jade'],[-910,'shadow'],[-230,'jade'],
   [0,'jade'],[870,'jade'],[1870,'shadow'],[2450,'shadow'],[3260,'pine'],[4130,'blue'],
   [4840,'blue'],[5630,'lakeblue'],[6410,'blue'],[7060,'blue'],[7940,'blue'],
   [8620,'clear'],[9290,'apricot'],[9870,'maple'],[10690,'plum'],[11040,'plum'],
   [11550,'maple'],[12140,'grove'],[12960,'hazel'],[13640,'grove'],
   [14350,'pineyard'],[15120,'evening'],[16320,'maple'],[17280,'claret'],
   [18360,'maple'],[19440,'pool'],[20450,'claret'],[21410,'ginkgo'],[21600,'ginkgo']
 ]
 const palette=(x,table)=>{
  let i=0;while(i+2<keys.length&&x>keys[i+1][0])i++
  const a=keys[i],b=keys[i+1],p=table[a[1]],q=table[b[1]],k=smooth(a[0],b[0],x)
  return Object.fromEntries(Object.keys(p).map(n=>[n,mix(p[n],q[n],k)]))
 }
 function mix(a,b,k) {
   const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16)
   let z=0
   for (let n=0;n<=16;n+=8) z|=Math.round(((x>>>n)&255)*(1-k)+((y>>>n)&255)*k)<<n
   return '#'+z.toString(16).padStart(6,'0')
 }
 const route={west,stops,step,start,length,surface,ground,scenes,keys,clamp,smooth,mix,palette}
 if(typeof module!=='undefined'&&module.exports)module.exports=route
 else root.LakeRoute=route
})(globalThis)
