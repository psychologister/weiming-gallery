const {createCanvas,loadImage}=require('@napi-rs/canvas'), fs=require('fs'),path=require('path')
const root=process.argv[2]
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'))
async function test(){
 const rows=read('镜头索引.json'),blank=[],sizes=[],bad=[]
 if(rows.length!==require('./shots.cjs').length)throw Error('镜头索引与 shots.cjs 数量不同')
 let n=0
 for(let a of rows){
 let z=createCanvas(1920,1080),c=z.getContext('2d')
 for(let l of a.layers){
 let f=path.join(root,l.file),img=await loadImage(f)
 if(img.width!==1920||img.height!==1080)sizes.push(l.file)
 c.drawImage(img,0,0);n++
 if(fs.statSync(f).size<14400){let t=createCanvas(1920,1080).getContext('2d');t.drawImage(img,0,0)
 let d=t.getImageData(0,0,1920,1080).data,nonzero=false
 for(let i=3;i<d.length;i+=4)if(d[i]){nonzero=true;break}
 if(!nonzero)blank.push(l.file)}
 }
 let d=c.getImageData(0,0,1920,1080).data
 c.drawImage(await loadImage(path.join(root,a.file)),0,0)
 let q=c.getImageData(0,0,1920,1080).data,err=0
 for(let i=0;i<d.length;i+=4*7){err+=Math.abs(d[i]-q[i])+Math.abs(d[i+1]-q[i+1])+Math.abs(d[i+2]-q[i+2]);if(d[i+3]!==255)throw Error(a.id+' hole')}
 if(err>2000)bad.push([a.id,err])
 if(global.gc)global.gc()
 }
 console.log('shots',rows.length,'layers',n,'empty',blank,'sizes',sizes,'recompose',bad)
 if(blank.length||sizes.length||bad.length)process.exitCode=1
}
test()
