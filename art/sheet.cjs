const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),path=require('path')
const shots=require('./shots.cjs')
async function sheet(dir,keys,label,w=488,cols=2,from='场景'){
 let rows=Math.ceil(keys.length/cols),h=w/16*9,M=12,b=31
 let canvas=createCanvas(w*cols+M*(cols+1),(h+b+M)*rows+M),d=canvas.getContext('2d')
 d.fillStyle='#102029';d.fillRect(0,0,canvas.width,canvas.height);d.imageSmoothingQuality='high'
 for(let i=0;i<keys.length;i++){
 let k=keys[i],file=path.join(dir,from,k+'.png')
 if(!fs.existsSync(file)) continue
 let x=M+(i%cols)*(w+M),y=M+Math.floor(i/cols)*(h+b+M)
 d.drawImage(await loadImage(file),x,y,w,h)
 d.font='bold 17px Arial';d.fillStyle='#ecdbac';d.fillText(k,x+3,y+h+23)
 d.fillStyle='#f8fcf0';d.font='16px "Microsoft YaHei"';d.fillText(shots.find(s=>s.id===k).title,x+56,y+h+23)
 }
 fs.writeFileSync(path.join(dir,label+'.png'),canvas.toBuffer('image/png'))
}
module.exports=sheet;
