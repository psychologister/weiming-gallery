'use strict'
// The images in the public album are snapshots of a complete playthrough.
// Run from the repository root after pack.cjs. Uses a fresh offline context.
const fs=require('node:fs')
const path=require('node:path')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const {scenes}=require('../../walk/route.js')
const root=path.resolve(__dirname,'../..')
const output=(name,bytes)=>fs.writeFileSync(path.join(root,name),bytes)
const playback=`
lastFrame=0
window.collectWalk = () => {
 const ids=[], photos=[], times=[]
 toggleAuto()
 for(let i=0;i<80*650;i++){
   walk(1/80)
   if(snap>=0){
     if(snap!==ids.length)throw Error('Album order changed')
     ids.push(LakeRoute.scenes[snap].id)
     draw(g)
     photos.push(canvas.toDataURL('image/jpeg',.965))
     times.push(Math.round(g.t*10)/10)
     record(snap)
     snap=-1
   }
   if(book.open)break
 }
 if(ids.length!==LakeRoute.scenes.length||!book.open)throw Error('Incomplete walk: '+ids)
 draw(g)
 photos[photos.length-1]=canvas.toDataURL('image/jpeg',.965)
 window.photos=photos
 return {ids,times,seconds:g.t}
}
`
async function album(page,only){
   const cols=5,w=560,h=315,pad=5
   const overview=createCanvas(cols*(w+pad)-pad,Math.ceil(scenes.length/cols)*(h+pad)-pad)
   const c=overview.getContext('2d')
   c.fillStyle='#0c2325';c.fillRect(0,0,overview.width,overview.height)
   for(const dir of ['thumbs','images'])fs.mkdirSync(path.join(root,dir),{recursive:true})
   for(let i=0;i<scenes.length;i++){
     const id=scenes[i].id
     const capture=page&&(!only||only===id)
     const bytes=capture?Buffer.from((await page.evaluate(i=>window.photos[i],i)).split(',')[1],'base64'):
       fs.readFileSync(path.join(root,'images',id+'.jpg'))
     const im=await loadImage(bytes)
     if(capture){
       output('images/'+id+'.jpg',bytes)
       const thumb=createCanvas(480,270)
       thumb.getContext('2d').drawImage(im,0,0,480,270)
       output('thumbs/'+id+'.jpg',thumb.toBuffer('image/jpeg',91))
     }
     c.drawImage(im,(i%cols)*(w+pad),Math.floor(i/cols)*(h+pad),w,h)
   }
   output('overview.png',overview.toBuffer('image/png'))
   output('walk/preview.jpg',overview.toBuffer('image/jpeg',93))
}
async function run(){
 if(process.argv.includes('--album-only'))return album(null)
 const only=process.argv.find(s=>s.startsWith('--only='))?.slice(7)
 if(only!==undefined&&!scenes.some(s=>s.id===only))throw Error('Unknown scene: '+only)
 const {chromium}=require('playwright')
 const source=fs.readFileSync(path.join(root,'walk/play.html'),'utf8')
 const hook='lastFrame=performance.now();requestAnimationFrame(tick)'
 if(!source.includes(hook))throw Error('Cannot find animation clock')
 const browser=await chromium.launch({headless:true, ...(process.env.BROWSER_PATH ? {executablePath:process.env.BROWSER_PATH} : {})})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:1600,height:900}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.setContent(source.replace(hook,()=>playback))
   await page.waitForFunction(()=>typeof window.collectWalk==='function')
   const result=await page.evaluate(()=>window.collectWalk())
   console.log(result)
   if(errors.length||result.ids.join()!==scenes.map(s=>s.id).join())throw Error(errors.join()||'Route mismatch')
   await album(page,only)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
