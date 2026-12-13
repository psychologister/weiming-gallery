const fs=require('fs'),path=require('path'),shots=require('./shots.cjs'),sheet=require('./sheet.cjs')
async function publish(out){
 let rows=shots.map(o=>{
 let name=path.join(out,'分层',o.id,'shot.json'),shot=JSON.parse(fs.readFileSync(name,'utf8'))
 if(shot.seed!==o.seed)throw Error('mismatch')
 Object.assign(shot,o)
 fs.writeFileSync(name,JSON.stringify(shot,null,2))
 return shot})
 require('./gallery.cjs')(out,rows)
 fs.writeFileSync(path.join(out,'镜头索引.json'),JSON.stringify(rows,null,2))
 console.log(rows.length,rows.reduce((s,t)=>s+t.layers.length,0),Array.from(new Set(rows.map(r=>r.family))))
 await sheet(out,shots.map(s=>s.id),'全部四十张',416,4,'缩略')
}
publish(process.argv[2])
