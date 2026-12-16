// Shared by the painter and the real-time renderer. Camera units match the 1280 × 720 studies.
;(function(root) {
 const step=2160, start=-3*step, length=6*step, surface=344
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 // The bamboo path sits a little higher than the lakeside path.
 const gardenRise=x=>(1-smooth(570,880,Math.abs(x+1520)))*(14+7*Math.sin((x+20640-8330)/385))
 const ground=x=>508+gardenRise(x)+42*(1-smooth(-841,-117,x))+56*smooth(7630,8330,x)+7*Math.sin((x-8330)/385)*smooth(8330,8440,x)
 // Negative coordinates precede the lake. The west gate closes the northern arc.
 const scenes=[
  ['T02','花架初晴','二教背面的花架下，扭蛋机和我隔着一小片光，互相眨了眨眼。','蹲下等扭蛋机','二教 · 下沉庭院',4,3],
  ['H01','荷池照影','校史馆前，荷叶托住一颗水珠。扭蛋机仰起脸，看蜻蜓从水面掠过。','和扭蛋机看蜻蜓','校史馆 · 荷花池',4,6],
  ['Y61','燕南暖光','竹影落在小楼的红瓦上。我蹲下来，仙草坐到我面前。小径上的灯一盏盏亮了。','和仙草点亮小径','燕南园 · 61 号院',1,12],
  ['A05','塔影初见','沿树影走到西岸，望见了博雅塔。丑橘等在前面，折回来蹭了蹭我的手。','摸摸丑橘','西岸望塔',0,0],
  ['B07','林隙惊燕','向南走到钟亭下，丑橘忽然停了脚。五只白燕从树影里飞了起来。','和丑橘看燕子','西南岸 · 钟亭下',0,1],
  ['C01','莲叶听鱼','翻尾石鱼一动不动。山花看了好久，荷叶下又钻出一条会动的。','和山花看鱼','西南湾 · 远望北岸四斋',2,2],
  ['C06','蓝荫寻伴','沿南岸往东。芦苇晃了一下，先探出一条黑尾巴，才是仙草。','向仙草招手','南岸林径',1,3],
  ['E07','柳岸归舟','绕过东岸，五孔桥那边，石舫静静泊在柳下。仙草听见了第一声晚钟。','和仙草听晚钟','东北岸 · 岛桥与石舫',1,5],
  ['D05','一岛秋光','沿北岸回望，夕阳给鲁斯亭镶了金边。仙草追着一片叶子，扑进了秋天。','接一片落叶','北岸 · 回望湖心岛',1,4],
  ['W01','西门秋灯','走到西门，银杏叶落了一地。吹雪把脸贴进我的手心，身后的灯一盏盏亮了。','向吹雪伸手','西校门 · 银杏树下',3,0]
 ].map(([id,title,note,action,place,coat,pose],i)=>({id,title,note,action,place,coat,pose,x:start+i*step+640}))
 // Local lighting changes with tree cover. Time of day is tracked separately by the game.
 const keys=[
   [-6480,'pine'],[-5660,'jade'],[-5060,'shadow'],[-4320,'aqua'],[-3590,'jade'],
   [-3000,'pine'],[-2160,'bluegreen'],[-1360,'pine'],[-910,'shadow'],[-230,'jade'],
   [0,'jade'],[870,'jade'],[1870,'shadow'],[2450,'shadow'],[3260,'pine'],[4130,'blue'],
   [4840,'blue'],[5630,'lakeblue'],[6410,'blue'],[7090,'blue'],[7870,'inlet'],
   [8640,'willow'],[9450,'russet'],[10130,'maple'],[10690,'plum'],[11040,'plum'],
   [11730,'maple'],[12410,'ginkgo'],[12960,'ginkgo']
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
 const stops=Object.fromEntries(scenes.map(scene=>[scene.id,scene.x-640]))
 const route={stops,step,start,length,surface,ground,scenes,keys,clamp,smooth,mix,palette}
 if(typeof module!=='undefined'&&module.exports)module.exports=route
 else root.LakeRoute=route
})(globalThis)
