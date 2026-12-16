// node art/walk/pack.cjs [destination.html] — only the browser runtime is packed.
const fs = require('node:fs')
const path = require('node:path')
const home = path.resolve(__dirname, '../../walk')
const read = file => fs.readFileSync(path.join(home,file),'utf8')
// Keep destination previews available when the single file is shared offline.
const thumbnails = require(path.join(home,'route.js')).scenes.map(({id}) =>
  'data:image/jpeg;base64,'+fs.readFileSync(path.join(home,'../thumbs',id+'.jpg')).toString('base64'))
const single = read('index.html')
 .replace('<script src="play.js">',()=>'<script>window.LakeThumbs='+JSON.stringify(thumbnails)+'</script>\n<script src="play.js">')
 .replace('<link rel="stylesheet" href="walk.css">',()=>'<style>\n'+read('walk.css')+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>')
if(!single.includes('window.LakePack=')||single.includes('<script src=')) throw Error('请先执行 node art/walk/land.cjs')
const target=process.argv[2] ? path.resolve(process.argv[2]) : path.join(home,'play.html')
if(target===path.join(home,'index.html'))throw Error('请保留源码入口 walk/index.html。')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,single)
console.log(target,fs.statSync(target).size)
