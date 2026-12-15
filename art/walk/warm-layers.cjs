'use strict'
// A single courtyard cut from the editable planes of the original Y61 walk.
// The windows, paving and bamboo never include actors, lamps or other effects.
const fs=require('node:fs'),path=require('node:path')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const route=require('../../walk/route.js')
const dir=path.join(__dirname,'warm')
const margin=176, scale=1.25, w=1280+margin*2
// Destination plane, original planes (back to front), top, height, left/right overhang.
const layers=[
 ['garden',['orchard'],0,548,96,-173],
 ['campus',['homes'],0,544,106,82],
 ['court',['walls'],0,548,80,92],
 ['lane',['path','arbours'],0,720,98,70],
 ['border',['herbs'],528,192,132,148]
]
const filename=name=>path.join(dir,name+'.png')

// Optional reimport. A regular build only reads the five included transparent PNGs.
async function extract(){
 const revision='87d7e1787b012317fc51fd3a5ae441436c0270b7'
 const data=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):
   require('node:child_process').execFileSync('git',['show',revision+':walk/lake/planes.js'],{
     cwd:__dirname,encoding:'utf8',maxBuffer:48*1024**2
   })
 const [meta,pack]=data.trim().split(/;\r?\n/).map(line=>JSON.parse(line.slice(line.indexOf('=')+1).replace(/;$/,'')))
 if(meta.scale!==scale)throw Error('Unexpected plane scale')
 fs.mkdirSync(dir,{recursive:true})
 for(const [name,sources,y,h] of layers){
   const cv=createCanvas(w*scale,h*scale),c=cv.getContext('2d')
   for(const source of sources){
     const p=meta.planes.find(p=>p.name===source)
     const scroll=Math.round((18480*p.speed-p.offset)*scale)
     for(const [x,width,file] of p.parts){
       const left=(x+margin)*scale-scroll
       if(left>=cv.width||left+width*scale<=0)continue
       const img=await loadImage(Buffer.from(pack[file].split(',')[1],'base64'))
       c.drawImage(img,4*scale,0,width*scale,p.height*scale,left,(p.y-y)*scale,width*scale,p.height*scale)
     }
   }
   fs.writeFileSync(filename(name),cv.toBuffer('image/png'))
 }
}


// Hide the change in planting behind two groups of shrubs. Stone thresholds
// meet the path at the points where the paving changes width.
function shoulders(g,name,origin,left,right){
 const {at,leafMass,mix,meadow,R,poly,dab,rect}=g
 for(const [x,side] of [[origin-left,-1],[origin+1280+right,1]]){
   const P=at(x)
   if(name==='campus'||name==='garden'){
     for(let j=0;j<6;j++){
       const a=x+side*(j*32-49),b=name==='campus'?345:279
       leafMass(a,b-28*Math.sin(.9*j),R(59,93),R(84,131),mix(P.dark,P.mid,.59),P.fresh,.73)
       leafMass(a,b+63,79,72,P.dark,P.leaf,.87)
     }
   }
   if(name==='border'){
     for(let j=-2;j<3;j++)meadow(x+32*j,734,69,R(78,131),R(.19,.53),1)
   }
   if(name!=='lane')continue
   const y=route.ground(x+route.start)
   poly(P.ink,[x-92,y-68,x-19,y-65,x+119,y+80,x+61,y+89],.19)
   for(let i=-1;i<=1;i++){
     const a=x+i*15-7,b=y-48
     const colour=mix(P.rock,P.stone,.28+.095*(i+1))
     rect(P.rock,a,b,16,139,.96)
     rect(colour,a+1,b,14,138)
     rect(P.stone,a+1,b,1,138,.52)
     for(let j=0;j<54;j++)dab(a+R(2,12),b+R(0,134),R(.5,3),.91,-.06,j%2?P.rock:P.tip,.23)
     rect(P.ink,a,b+57-i*19,15,1,.84)
   }
   for(let j=-3;j<5;j++){
     const a=x+side*j*23
     meadow(a,y-22-5*j,R(38,58),R(46,97),R(.21,.67),j%2?1:0)
     meadow(a,y+123,R(30,64),R(35,51),R(.23,.47),1)
   }
 }
}

// Use the same world coordinates and parallax as the adjoining trees and path.
// Woodland ends behind the taller trees. The house and bamboo keep their original framing.
async function courtyard(plane){
 const paintings={}
 for(const [name] of layers)paintings[name]=await loadImage(filename(name))
 return (name,speed,y,height,seed,render)=>{
   const [, ,top,h,left,right]=layers.find(row=>row[0]===name)
   plane(name,speed,top,h,seed,g=>{
     render(g)
     const c=g.C,x=Math.round((route.stops.Y61-route.start)*speed*scale)/scale
     c.save()
     c.translate(x,top)
     c.beginPath()
     const edge=(j,d)=>name==='lane'&&j>446?0:d
     for(let j=-1;j<=h+24;j+=18)c.lineTo(-left+edge(j,12*Math.sin(.029*j)+7*Math.cos(.134*j)),j)
     for(let j=h+18;j>=-18;j-=18)c.lineTo(1280+right+edge(j,14*Math.cos(.033*j)+6*Math.sin(.19*j)),j)
     c.closePath()
     c.clip()
     c.clearRect(-margin,0,w,h)
     c.drawImage(paintings[name],-margin,0,w,h)
     c.restore()
     shoulders(g,name,x,left,right)
   },true)
 }
}
module.exports=courtyard
if(require.main===module)extract().catch(e=>{console.error(e);process.exitCode=1})
