'use strict'
// Optional offline integration test. Install Playwright as for capture.cjs.
// Only the clock is accelerated. Keyboard, touch and the modal use real browser events.
const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {scenes}=require('../../walk/route.js')
const source=fs.readFileSync(path.resolve(__dirname,'../../walk/play.html'),'utf8')
const clock='lastFrame=performance.now();requestAnimationFrame(tick)'
assert(source.includes(clock))
const test=`
window.check={
 state:()=>({x:g.x,v:g.v,night:g.night,auto:automatic,busy:traveling,photos:arr.map(Boolean)}),
 run(seconds){
   const visits=[]
   for(let i=0;i<seconds*80&&!book.open;i++){
     walk(1/80)
     if(snap>=0){
       visits.push(snap);draw(g);record(snap);snap=-1
       if(g.t<wordsUntil)throw Error('Unexpected narration')
     }
   }
   draw(g);updateUI()
   return visits
 }
}`
async function run(){
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})})
 try{
   const p=await browser.newPage({offline:true,viewport:{width:1280,height:720},hasTouch:true})
   const issues=[]
   p.on('pageerror',e=>issues.push(e.message))
   p.setDefaultTimeout(9000)
   const address='http://localhost/walk/play.html'
   await p.route('**/*',r=>r.request().url()===address?
     r.fulfill({contentType:'text/html; charset=utf-8',body:source.replace(clock,()=>test)}):r.abort())
   const load=async()=>{
     await p.goto(address)
     assert.equal(await p.title(),'燕园漫游')
     assert.equal(await p.locator('#load p').textContent(),await p.title())
     await p.locator('#load[hidden]').waitFor({state:'attached'})
   }
   const key=k=>p.keyboard.press(k)
   const advance=n=>p.evaluate(n=>check.run(n),n)
   const state=()=>p.evaluate(()=>check.state())
   const arrived=async i=>{
     await p.waitForFunction(title=>!check.state().busy&&document.querySelector('#place').textContent===title,scenes[i].title)
     assert.equal((await state()).x,scenes[i].x-70)
     assert(!(await state()).auto)
   }
   await load()
   await key('Space')
   assert.deepEqual(await advance(500),scenes.map((_,i)=>i))
   assert.equal(await p.locator('#journal[open] #memories button').count(),10)
   await p.locator('#memories button').nth(8).tap()
   await arrived(8)
   const day=await state()
   await key('0');await arrived(9)
   assert((await state()).night>day.night)
   await key('9');await arrived(8)
   assert.equal((await state()).night,day.night)
   await key('ArrowLeft');await key('Space');await advance(6)
   assert((await state()).x<day.x-350)
   await key('Space');await advance(1)
   const rates=[]
   for(let i=0;i<3;i++){
     await p.keyboard.down('d');await advance(1)
     rates.push(Math.round((await state()).v))
     await p.keyboard.up('d');await advance(.5)
     await p.locator('#pace').tap()
   }
   assert.deepEqual(rates,[73,123,54])
   await key('m')
   await p.locator('#photos').tap()
   await p.locator('#memories button').nth(8).tap()
   assert(await p.locator('#preview img').isVisible())
   await p.locator('#resume').tap()
   await arrived(8)
   await load()
   assert((await state()).photos.every(Boolean))
   await key('m')
   await p.locator('#restart').click({clickCount:2})
   await arrived(0)
   await key('9');await arrived(8)
   assert(!(await state()).photos.some(Boolean))
   await key('e')
   assert.deepEqual(await advance(12),[8])
   assert.equal((await state()).x,day.x)
   await p.locator('#left').tap();await p.locator('#auto').tap()
   assert.deepEqual(await advance(440),[7,6,5,4,3,2,1,0])
   assert.equal((await state()).x,scenes[0].x-70)
   assert(!(await state()).auto)
   assert.deepEqual(issues,[])
   console.log('Three speeds, both directions, ten destinations and photo memory OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
