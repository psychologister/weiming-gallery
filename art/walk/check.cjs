'use strict'
// Run without a browser or installed packages: node art/walk/check.cjs
const assert=require('node:assert/strict')
globalThis.LakeRoute=require('../../walk/route.js')
require('../../walk/cats.js')
const N=globalThis.LakeCats,R=globalThis.LakeRoute,dt=1/80
const start=x=>({t:0,x,dir:1,cats:N.make(x),move:0,v:0,kneel:-1,settled:-1,pet:0,splashes:[]})
function advance(g,secs,velocity=0,inspect=()=>{}){
 g.v=velocity;g.move=Math.min(Math.abs(velocity)/80,1)
 for(let i=0;i<Math.round(secs/dt);i++){
   const before=g.cats.map(q=>q.x)
   g.t+=dt;g.x+=g.v*dt;N.tick(g,dt)
   for(let j=0;j<g.cats.length;j++){
      const q=g.cats[j]
      assert(q.x>=q.lo&&q.x<=q.hi,'outside territory')
      assert(Math.abs(q.x-before[j])<=dt*275,'cat moved without walking')
      assert(Number.isFinite(q.gaze+q.phase+q.move+q.hop))
   }
   inspect(g)
 }
}
assert.equal(new Set(N.names).size,5)
assert.equal(R.scenes.length,12)
assert.deepEqual(R.scenes.slice(7).map(s=>s.id),['Y66','J01','R01','H01','S01'])
assert.equal(R.scenes.at(-1).x-640,R.length)
assert.equal(R.scenes.at(-2).pose,6)
assert(R.scenes.every((p,i)=>i===0||p.x>R.scenes[i-1].x+640))
assert.equal(new Set(R.scenes.map(s=>s.id)).size,R.scenes.length)
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(__dirname,'../../walk/lake/planes.js')
if(fs.existsSync(dir)){
  const source=fs.readFileSync(dir,'utf8').split(';\n')[0]
  const meta=JSON.parse(source.slice(source.indexOf('=')+1))
  // Angled tree trunks must be whole on both sides of x=0.
  for(const p of meta.planes){
    if(['hills','shore'].includes(p.name))assert(p.offset<=R.start*p.speed,p.name+' coverage')
    if(p.name==='wood')assert(p.offset<=-420,'unclipped trunk')
    assert.equal(p.parts.reduce((sum,[,w])=>sum+w,0),p.width)
  }
}
for(const page of R.scenes){
 const g=start(page.x-70),q=g.cats.find(q=>q.coat===page.coat)
 assert(g.x>q.lo&&g.x<q.hi,page.id)
 g.kneel=0
 N.invite(q,g,page.pose,R.scenes.indexOf(page))
 advance(g,7,0,()=>{
    if(q.ready&&g.settled<0)g.settled=g.t
    g.pet=Math.min(g.t/.65,1)
 })
 assert(q.ready,page.id+' unreachable')
 if(page.pose===9)assert.equal(q.dir,-1,'cat should look towards the butterfly')
 if(page.pose===0){
    assert.equal(q.x-g.x,95);assert(q.pose.rub>.99)
 }else assert.equal(q.pose.rub,0)
 N.release(q,g)
 assert.equal(N.snapshot(g.cats)[q.coat].visits,1)
}
{
 const g=start(-1590),q=g.cats[0]
 const states=new Set()
 advance(g,18,83,()=>{
    if(q.pose.run>.8)states.add('run')
    if(q.pose.back>.7&&q.move===0)states.add('look')
    if(g.x>q.x+100)states.add('pass')
 })
 assert.equal(states.size,3,JSON.stringify([...states]))
 advance(g,18,-83)
}
{
 const g=start(4890),q=g.cats.find(q=>q.coat===2)
 const target=q.x+118
 g.splashes.push({x:target,y:560,t:0})
 advance(g,2)
 assert.equal(q.x,target-43)
 assert(q.pose.fish>.91)
}
{
 const g=start(7050),q=g.cats.find(q=>q.coat===1)
 assert(!N.willing(q))
 q.interactions=2
 assert(N.willing(N.make(7050,N.snapshot(g.cats)).find(q=>q.coat===1)))
}
console.log('12 scenes / 5 cats · movement, boundaries, waiting, contact, ripples and memory OK')
