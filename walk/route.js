// Shared by the painter and the real-time renderer. Camera units match the 1280 × 720 studies.
;(function(root) {
 const step=2160, start=-2*step, length=5*step, surface=344
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const ground=x=>508+42*(1-smooth(-841,-117,x))+56*smooth(7630,8330,x)+7*Math.sin((x-8330)/385)*smooth(8330,8440,x)
 // The lake keeps its original coordinates. The two campus views extend the
 // walk into negative space. A page selects a pose and a resident independently.
 const scenes=[
  ['T02','花架初晴','二教背面的花架下，扭蛋机和我隔着一小片光，互相眨了眨眼。','蹲下等扭蛋机','二教 · 下沉庭院',4,3],
  ['W01','门前吹雪','西门下的大白猫有一双蓝绿眼睛。手还没落下，吹雪已经把脸贴了过来。','向吹雪伸手','西校门 · 石狮旁',3,0],
  ['A05','塔影初见','沿树影走到西岸，望见了博雅塔。丑橘等在前面，折回来蹭了蹭我的手。','摸摸丑橘','西岸望塔',0,0],
  ['B07','林隙惊燕','向南走到钟亭下，丑橘忽然停了脚。五只白燕从树影里飞了起来。','和丑橘看燕子','西南岸 · 钟亭下',0,1],
  ['C01','莲叶听鱼','翻尾石鱼一动不动。山花看了好久，荷叶下又钻出一条会动的。','和山花看鱼','西南湾 · 远望北岸四斋',2,2],
  ['C06','蓝荫寻伴','沿南岸往东。芦苇晃了一下，先探出一条黑尾巴，才是仙草。','向仙草招手','南岸林径',1,3],
  ['D05','一岛秋光','转过东南角，夕阳给鲁斯亭镶了金边。仙草的目光追着一片落叶。','接一片落叶','东岸 · 西望湖心岛',1,4],
  ['E07','柳岸归舟','石舫静静泊在柳下。到了五孔平桥边，我和仙草一起等到第一颗星。','等一等暮色','东北岸 · 岛桥与石舫',1,5]
 ].map(([id,title,note,action,place,coat,pose],i)=>({id,title,note,action,place,coat,pose,x:start+i*step+640}))
 // Local lighting changes with tree cover. Time of day is tracked separately by the game.
 const keys=[[-4320,'pine'],[-3500,'jade'],[-3020,'shadow'],[-2260,'jade'],[-1090,'shadow'],[-230,'jade'],[0,'jade'],[870,'jade'],[1870,'shadow'],[2450,'shadow'],[3260,'pine'],[4130,'blue'],[4840,'blue'],[5630,'lakeblue'],[6410,'blue'],[6890,'blue'],[7590,'dusk'],[8460,'plum'],[9010,'plum'],[9760,'gold'],[10680,'washed']]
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
 const route={step,start,length,surface,ground,scenes,keys,clamp,smooth,mix,palette}
 if(typeof module!=='undefined'&&module.exports)module.exports=route
 else root.LakeRoute=route
})(globalThis)
