const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path')
const root=process.argv[2],out=(name)=>path.join(root,name),json=n=>JSON.parse(fs.readFileSync(out(n),'utf8')),images=json('镜头索引.json')
const load=async file=>loadImage(out(file))
function plate(w,h,bg='#102322'){
 let c=createCanvas(w,h).getContext('2d');c.fillStyle=bg;c.fillRect(0,0,w,h);c.imageSmoothingQuality='high';return c}
async function lite(){
 let build=require('./gallery.cjs'),file=build(root,images)
 const web=path.join(root,'..','web')
 for(const name of ['images','thumbs'])fs.mkdirSync(path.join(web,name),{recursive:true})
 let dict={}
 for(let shot of images){
  for(let f of [shot.file,shot.thumb]){
    let w=f===shot.file?1440:304,h=w/16*9,c=plate(w,h)
    c.drawImage(await load(f),0,0,w,h)
    const bytes=c.canvas.toBuffer('image/jpeg',f===shot.file?88:82)
    dict[f]='data:image/jpeg;base64,'+bytes.toString('base64')
    fs.writeFileSync(path.join(web,f===shot.file?'images':'thumbs',shot.id+'.jpg'),bytes)
  }
 }
 const asJSON=rows=>JSON.stringify(rows).replace(/</g,'\\u003c')
 const data=/const shots=.*?;\r?\n/
 let html=fs.readFileSync(file,'utf8').replace(data,()=> 'const shots='+asJSON(images.map(({id,title,note,file,thumb,family})=>({id,title,note,file,thumb,family,layers:[]})))+';\n')
 html=html.replace(/const url=file=>[^\n]+/,()=> 'const embedded='+JSON.stringify(dict)+'; const url=file=>embedded[file];')
 html=html.replace('</style>','#stack,#raw{display:none!important}</style>').replace('未名湖 · 光影选片</title>','未名湖 · 光影选片 · 讨论版</title>')
 fs.writeFileSync(path.join(web,'offline.html'),html)
 const rows=images.map(({id,title,note,family})=>({
   id,title,note,file:'images/'+id+'.jpg',thumb:'thumbs/'+id+'.jpg',family,layers:[]
 }))
 const template=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')
 if(!data.test(template))throw Error('index.html 缺少镜头数据')
 const newline=template.includes('\r\n')?'\r\n':'\n'
 fs.writeFileSync(path.join(web,'index.html'),template.replace(data,()=> 'const shots='+asJSON(rows)+';'+newline))
 fs.copyFileSync(out('全部四十张.png'),path.join(web,'overview.png'))
}
lite()
