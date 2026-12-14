// Shared by the painter and the real-time renderer. Camera units match the 1280 × 720 studies.
;(function(root) {
 const step=2160, length=5*step, surface=344
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
 const ground=x=>508+56*smooth(7630,8330,x)+7*Math.sin((x-8330)/385)*smooth(8330,8440,x)
 const scenes=[
  ['A05','塔影初见','从西岸望过去，博雅塔的影子落进湖里。橘猫踩着那条细细的光走来。','轻抚橘猫','初遇','西岸望塔'],
  ['B07','林隙惊燕','向南走到钟亭下。草尖一动，五只白燕从树影里飞了起来。','陪它看燕子','白燕','西南岸 · 钟亭下'],
  ['C01','莲叶听鱼','翻尾石鱼一动不动。猫盯着看了半天，荷叶下又钻出一条会动的。','一起看鱼','游鱼','西南湾 · 远望北岸四斋'],
  ['C06','蓝荫寻伴','沿南岸往东，树影深了。芦苇动了两下，一位黑白相间的老朋友探出了头。','招呼新朋友','来客','南岸林径'],
  ['D05','一岛秋光','转过东南角，夕阳给鲁斯亭的檐角镶了金边。一片叶子落进掌心。','接一片落叶','秋叶','东岸 · 西望湖心岛'],
  ['E07','柳岸归舟','石舫静静泊在柳下。走到五孔平桥边，猫和我一起等到了第一颗星。','等一等暮色','晚星','东北岸 · 岛桥与石舫']
 ].map(([id,title,note,action,stamp,place],i)=>({id,title,note,action,stamp,place,x:i*step+640}))
 // Local lighting changes with tree cover. Time of day is tracked separately by the game.
 const keys=[[0,'jade'],[870,'jade'],[1870,'shadow'],[2450,'shadow'],[3260,'pine'],[4130,'blue'],[4840,'blue'],[5630,'lakeblue'],[6410,'blue'],[6890,'blue'],[7590,'dusk'],[8460,'plum'],[9010,'plum'],[9760,'gold'],[10680,'washed']]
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
 const route={step,length,surface,ground,scenes,keys,clamp,smooth,mix,palette}
 if(typeof module!=='undefined'&&module.exports)module.exports=route
 else root.LakeRoute=route
})(globalThis)
