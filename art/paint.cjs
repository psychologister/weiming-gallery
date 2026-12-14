'use strict'
const { createCanvas,Path2D, ImageData, Image }=require('@napi-rs/canvas'),fs=require('fs'),path=require('path')
const {Resvg}=require('@resvg/resvg-js')
let W=1280
const H=720, tau=Math.PI*2
let C,P,S=1,rng=0,style=0,light='jade',sun=500,mode=0,screen=[],sheets=[],id='',cfg,land=0,cast=0
let seed=n=>{rng=n>>>0},u=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296},R=(a,b)=>a+(b-a)*u(),I=(a,b)=>Math.floor(R(a,b+1)),one=a=>a[Math.floor(u()*a.length)],p=n=>u()<n
let {sin,cos,min,max,abs,pow,round,sqrt}=Math
let clamp=x=>max(0,min(1,x)),lerp=(x,y,t)=>x+(y-x)*t
const hex=s=>s[0]=='#'?s:'#'+s
function mix(a,b,t){a=parseInt(a.slice(1),16);b=parseInt(b.slice(1),16);t=clamp(t);return '#'+[16,8,0].map(n=>round(lerp((a>>n)&255,(b>>n)&255,t)).toString(16).padStart(2,'0')).join('')}
const palettes={
apricot:'83a8b5 ffcd92 c7afa1 839b8f 486e62 2c514a 142f37 4c5051 66944d a8b653 efd26e fff2ae 214b50 537e71 d5b48c ffba70 716f60 424e50 a1a990 fff8da f0ab62 657d7b',
washed:'adc6c7 ffe2aa dfbd9a 91a190 557a69 375446 16343b 565449 688e4c a5ad5c f2c45c fff59b 385358 598979 e7cb9e ffb575 7b776c 495660 c0ab7b fffff1 e87c5a 619c86',
clear:'558cca f9c4a0 c4a5a2 8594a1 486777 1d5152 112d3b 434258 48824b 80a947 e3c552 ffda83 24476a 487e9a a7b3b0 f29a67 66747d 35405a b69e92 fff7ce ffad76 398771',
maple:'7298a6 ffd6b2 ca9f9e 9d7487 844f65 533549 25253b 6c3e55 b6484d e77547 ffa450 ffe595 153d44 24716b 4a9b88 ffba77 a2605b 4e344d cd9291 fff8c7 f5aaaa 25846d',
shadow:'426d79 a8d7b3 6ba992 316967 275950 193f38 0c232b 273e40 327553 68a848 bfde43 f6fc9d 12283d 245c61 538c77 e7e99e 475d5b 243941 9caa91 fffddb da8e65 256261',
lakeblue:'69c4e6 fcfae0 9cc2d3 689db4 466e7d 224a5a 172b47 2e4759 367554 77a844 c6c744 fff197 142a68 1e5cad 50b8dc ffe7a2 687997 2e3e5b aea7bb fffadd f9915d 357f8b',
jade:'609b96 d5ecb0 95c99e 41887e 25665d 154539 092d30 345555 478971 7ab552 bfda55 f6f9af 244756 398c81 94c399 e1d693 667b77 2c4e50 9bb8a4 fffdd0 ea7652 276a65',
pine:'4d8c84 bcd799 79a17a 38725e 2d633f 1a4935 0d292a 375048 428346 6ea54b bbd559 fdf2a5 153e47 397465 94b977 dbca80 5b735c 243f3d 88a886 ffffe5 dda65d 438466',
blue:'668fd1 ffe5d6 9dabce 617ea6 305881 1f3a5a 111f34 534567 287375 4f9b88 a8ce54 fff497 172e61 2066a1 56b9cf f6d1bc 977f93 403e61 c6a8b7 fff7db ff8972 329fae',
plum:'b38db4 fbc59a eeafa1 b37887 84466a 543254 2c1f3c 633a58 b44e60 e27250 f89f58 ffe595 153f53 257068 92b47f fed093 98606c 513751 d39691 fff6ce f48387 358472',
gold:'90b6c0 ffe6b8 eec495 a58e77 6e705b 384748 1a2c39 685045 a79846 cbb942 efb447 ffe790 26495b 568480 e3b478 f5bf7d 986d66 413844 b68f7e ffface e45738 b2ac68',
aqua:'7bbdd2 fbeab6 a0cdb7 4e979b 21687a 204559 101e36 354960 2a8775 60b659 d1d94b ffed97 123758 167b9d 3cbcb8 f4c59a 9a849c 494566 b69aa6 fffbdb f691ae 3aa793',
dusk:'424e88 fc9a87 a6879e 6e6587 423e71 2a2a55 171b36 47325a 865170 bc5a72 f59468 ffdc9b 252451 4a5185 e38193 f49777 88516b 422647 bb7e8d fff1c7 ec6866 806093',
fern:'428279 cfe095 78bd97 388571 276954 1e4b38 112e25 364936 509750 8bb743 c6da60 ffee9a 184345 317662 82b683 e9cf83 6d8160 23433b a8ad78 fffdd3 e79f46 549366'
}
function colors(name){let vals=palettes[name].split(' ').map(hex);P=Object.fromEntries('sky air far mist mid dark ink bark leaf fresh lime tip lake water glint sun shade rock stone white flower bounce'.split(' ').map((k,i)=>[k,vals[i]]));light=({apricot:'amber',washed:'amber',clear:'blue',maple:'plum',shadow:'jade',lakeblue:'blue',fern:'jade',pine:'jade',gold:'amber',aqua:'blue',dusk:'plum'})[name]||name}
function canvas(w=W,h=H,scale=S){let a=createCanvas(round(w*scale),round(h*scale)),d=a.getContext('2d');d.scale(scale,scale);return d}
function layer(name,speed,handler){let save=C;C=canvas();screen.push({name,speed,cv:C.canvas});handler();if(cfg.brush&&['远林','岸线与柳荫','近岸树与草木','脚边近景','水上小景','可行走岸沿'].includes(name))dryPaint(name);C=save}
function local(x,y,sx,sy,f,ang=0){C.save();C.translate(x,y);if(ang)C.rotate(ang);C.scale(sx,sy);f();C.restore()}
function pathD(co,d,a=1){let al=C.globalAlpha;C.globalAlpha*=a;C.fillStyle=co;C.fill(new Path2D(d));C.globalAlpha=al}
function fill(co,a=1){let al=C.globalAlpha;C.globalAlpha*=a;C.fillStyle=co;C.fill();C.globalAlpha=al}
function rect(co,x,y,w,h,a=1){let al=C.globalAlpha;C.globalAlpha*=a;C.fillStyle=co;C.fillRect(x,y,w,h);C.globalAlpha=al}
function oval(co,x,y,w,h,ang=0,a=1){C.beginPath();C.ellipse(x,y,abs(w),abs(h),ang,0,tau);fill(co,a)}
function poly(co,q,a=1){C.beginPath();C.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)C.lineTo(q[i],q[i+1]);C.closePath();fill(co,a)}
function line(co,w,q,a=1){let al=C.globalAlpha;C.globalAlpha*=a;C.strokeStyle=co;C.lineWidth=w;C.lineCap='round';C.beginPath();C.moveTo(q[0],q[1]);if(q.length==6)C.quadraticCurveTo(...q.slice(2));else if(q.length==8)C.bezierCurveTo(...q.slice(2));else C.lineTo(q[2],q[3]);C.stroke();C.globalAlpha=al}
function grad(y,ey,...col){let g=C.createLinearGradient(0,y,0,ey);col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));return g}
function glow(x,y,w,h,co,a=1,angle=0){local(x,y,w,h,()=>{let g=C.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,co);g.addColorStop(.45,co+'77');g.addColorStop(1,co+'00');rect(g,-1,-1,2,2,a)},angle)}
// Tapered dry strokes and clumps. Edges are built from clusters, not an all-over noise filter.
function dab(x,y,w,h,ang,col,a=1,styleOverride=style){
 let dx=cos(ang)*w,dy=sin(ang)*w,ex=-sin(ang)*h,ey=cos(ang)*h
 C.beginPath();C.moveTo(x-dx,y-dy)
 if(styleOverride===1){C.quadraticCurveTo(x+ex*1.6,y+ey*1.6,x+dx,y+dy);C.quadraticCurveTo(x-ex*1.3,y-ey*1.3,x-dx,y-dy)}
 else{
 let v=R(.13,.75)
 C.lineTo(x-dx*.77+ex*v,y-dy*.77+ey*v);C.lineTo(x+ex+dx*.32,y+ey+dy*.32)
 if(styleOverride>1){C.lineTo(x+.72*dx+ex*.83,y+.72*dy+ey*.83);C.lineTo(x+.6*dx+ex*.45,y+.6*dy+ey*.45)}
 C.lineTo(x+dx,y+dy);C.lineTo(x+.65*dx-ex*v,y+.65*dy-ey*v);C.lineTo(x-ex-.26*dx,y-ey-.26*dy)
 C.lineTo(x-.93*dx-ex*.45,y-.93*dy-ey*.45);C.closePath()
 }fill(col,a)
}
function clump(x,y,w,h,col,rag=.13,a=1){
 let pts=[],n=style===1?15:32
 for(let j=0;j<n;j++){let t=tau*j/n,k=R(1-rag,1+rag);pts.push(x+w*cos(t)*k,y+h*sin(t)*k)}
 poly(col,pts,a)
}
function leafMass(x,y,w,h,base,lit,k=1){
 if(x+w<-40||x-w>W+40||y+h<-45||y-h>H+30)return
 if(cfg.block)return washLeaves(x,y,w,h,base,lit,k)
 let n=style===1?25:style===0?36:24, tilt=R(-.7,.1),bias=sun>x?1:-1
 clump(x,y,w*.86,h*.77,base,.15)
 for(let i=0;i<n;i++){
 let ang=i/n*tau,d=R(.68,.92),cx=x+w*cos(ang)*d,cy=y+h*sin(ang)*d,r=R(.12,.33),b=clamp((-.53*sin(ang)+bias*.24*cos(ang)+R(-.33,.16))*k)
 let shade=mix(base,lit,b)
 clump(cx,cy,w*r,h*r*1.12,shade,style===1?.12:.17)
 let t=style===0?10:style===1?3:7
 for(let j=0;j<t;j++){
 let q=R(0,tau),dx=cx+cos(q)*w*r*R(.7,1.3),dy=cy+sin(q)*h*r*R(.76,1.3)
 let size=R(.021,.116)*min(w,h*1.7)
 dab(dx,dy,size,size*R(.32,.85),tilt+R(-1,1),mix(base,lit,b+R(-.22,.25)*k),R(.68,1))
 }}
 for(let i=0;i<(style===1?19:36);i++){let t=R(0,tau),r=R(.14,.92),dx=cos(t)*r,dy=sin(t)*r;dab(x+w*dx,y+h*dy,R(.04,.18)*w,R(.04,.16)*h,tilt+R(-.35,.35),mix(base,lit,clamp((.15-.46*dy+bias*.14*dx)*k)),R(.3,.78))}
}
function sprig(x,y,length,ang,thickness,base,lit,buds=false){
 let dx=cos(ang)*length,dy=sin(ang)*length,a=R(-.34,.34)
 let mx=x+dx*.5-dy*a,my=y+dy*.5+dx*a
 line(base,max(.6,thickness*.09),[x,y,mx,my,x+dx,y+dy],.94)
 for(let i=0;i<11;i++){let t=R(.12,1),m=1-t,xx=x*m*m+2*mx*m*t+(x+dx)*t*t,yy=y*m*m+2*my*m*t+(y+dy)*t*t
 let an=ang+(i%2?1:-1)*R(.5,1.26),sz=thickness*R(.4,1.05)*(1.2-t*.5)
 dab(xx+cos(an)*sz,yy+sin(an)*sz,sz*1.17,sz*R(.3,.59),an,mix(base,lit,t*R(.55,1.14)),.98,1)
 if(buds&&p(.29))dab(xx+cos(an)*sz*2,yy+sin(an)*sz*2,sz*.42,sz*.37,an,P.tip)
 }}
function sparkle(x,y,r,co=P.white,bright=.36){glow(x,y,r*6,r*5,co,bright);oval(co,x,y,r*1.28,r*.92);if(r>1.6){oval(co,x,y,r*3.9,.45,0,.7);oval(co,x,y,.55,r*2.35,0,.68)}}
function cascade(x,y,w,h,dark,bright,opacity=1){
 let n=round(w/5)+2
 for(let i=0;i<n;i++){
 let dx=R(-1,1),len=R(.45,1.12)*h*sqrt(1-dx*dx*.76),xx=x+dx*w,yy=y+R(-.15,.12)*h,wind=R(-.12,.04)*h
 let col=mix(dark,bright,clamp(.3+dx*(sun>x?.23:-.23)+R(-.3,.54)))
 line(col,.76,[xx,yy,xx+wind*.13,yy+len*.34,xx+wind,yy+len],opacity*.69)
 for(let t=0;t<1;t+=R(.025,.069)){
 let u=xx+wind*t*(.26+.74*t),v=yy+t*len
 dab(u+R(-3,3),v,R(3,8),R(.9,2.1),R(1.02,2.03),p(.18)?mix(col,bright,.39):col,opacity,1)
 }}}
function willow(x,y,w,h,b,l){
 line(b,w*.09,[x,y,x-w*.09,y-h*.54,x+w*.14,y-h*.88])
 let keep=rng
 for(let j=0;j<7;j++){
 let l=x+R(-.68,.7)*w,t=y-h*R(.7,.93)
 cascade(l,t,w*.38,h*R(.59,.83),b,mix(b,P.fresh,.85),.92)
 }
 rng=keep
 for(let i=0;i<8;i++){
 let a=x+w*R(-.69,.75),yy=y-h*R(.69,.94)
 line(b,w*.037,[x,y-h*.21,x+(a-x)*.24,yy-h*.18,a,yy])
 cascade(a,yy,w*.25,y-yy-R(0,h*.25),b,l)
 leafMass(a,yy,w*.33,h*.126,b,l,.92)
 }
}

const assetMemo=new Map()
function svg(mod,part,x,y,sc,variant=0,flip=1,opacity=1){
 let key=[part,variant,light].join('_')
 let [lx,ly,w,h]=({tower:[-90,-320,180,330],hall:[-148,-125,296,145],boat:[-140,-75,280,92],pavilion:[-96,-142,192,154],student:[-130,-220,260,235],cat:[-78,-84,156,98],bird:[-55,-62,110,124]})[part]
 if(!assetMemo.has(key)){
 let body=require('./'+mod+'.cjs')[part](variant,light)
 let buf=new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="'+(w*3)+'" height="'+(h*3)+'" viewBox="'+[lx,ly,w,h].join(' ')+'">'+body+'</svg>').render()
 let t=createCanvas(w*3,h*3)
 t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf.pixels),w*3,h*3),0,0)
 assetMemo.set(key,t)
 }
 local(x,y,sc*flip,sc,()=>{C.globalAlpha*=opacity;C.drawImage(assetMemo.get(key),lx,ly,w,h)})
}
const loc=(...a)=>svg('places',...a),fig=(...a)=>svg('actors',...a)
function sky(){
 let h=cfg.horizon
 rect(grad(-70,h+30,P.sky,mix(P.far,P.air,.36),P.air),0,0,W,H)
 glow(sun,h*.51,530,360,P.air,.85)
 if(cfg.dawn){rect(grad(0,h,P.sky+'55',P.sun+'4c',P.sun+'88'),0,0,W,h);glow(sun,cfg.orb||140,391,211,P.sun,.55)}
 for(let i=0;i<32;i++){
 let x=R(-50,1350),y=R(35,h*.73),w=R(30,226),t=R(1,9)
 for(let j=0;j<7;j++)dab(x+R(-w*.5,w*.5),y+R(-t,t),w*R(.25,.76),t*R(.2,1.3),-.035,P.white,R(.028,.16))
 }
 if(cfg.orb){
 glow(sun,cfg.orb,241,187,P.sun,.72);glow(sun,cfg.orb,120,121,P.white,.57)
 oval(P.white,sun,cfg.orb,cfg.r||26,cfg.r||26)
 }
 for(let n=0;n<3;n++){
 let col=mix(P.far,P.mist,n*.27),row=h-(mode==0?105:82)+n*21
 let a=R(0,tau),b=R(0,tau)
 let q=[-20,h+13]
 for(let x=-20;x<=1310;x+=8){let y=row+13*cos(x*.011+a)+11*cos(x*.024+b)+9*sin(x*.016)+19*sin(x*.004+b);q.push(x,y+R(-4,4))}
 q.push(1310,h+13);poly(col,q,.67)
 }
}
function horizon(){
 let h=cfg.horizon,tx=cfg.tx
 let shady=mode===0||mode===2
 if(shady){
 for(let j=0;j<25;j++){
 let x=R(-70,1320),ty=R(-120,86),w=R(5,25),off=R(-100,100)
 let b=mix(P.mist,P.far,R(.08,.51))
 poly(b,[x-w,h,x+off-w*.42,ty,x+off+w*.5,ty,x+w*.7,h],.72)
 line(b,w*.47,[x,h-69,x+off*.4,h*.58,x+off+R(-180,160),ty+30],.64)
 }
 for(let i=0;i<42;i++){
 let x=R(-40,1340),y=R(-10,h*.93),col=mix(P.mist,P.mid,clamp((y/h)*.65+R(-.26,.32)))
 leafMass(x,y,R(62,157),R(44,100),col,mix(P.far,P.leaf,.45),.61)
 }
 glow(sun-60,h*.5,534,h*1.08,P.far,.51)
 }
 for(let j=0;j<28;j++){
 let x=j*50,y=h-R(54,99)-21*sin(j*.39),c=mix(P.mist,P.mid,R(0,.4))
 leafMass(x,y,R(61,118),R(28,78),c,P.far,.74)
 }
}
function skyline(){
 let h=cfg.horizon,tx=cfg.tx
 if(cfg.hx)loc('hall',cfg.hx,h-27,cfg.hs||1,style,sun>cfg.hx?1:-1,.89)
 if(tx)loc('tower',tx,h-21,cfg.ts,cfg.tv,sun>tx?1:-1,cfg.haze?.69:.96)
 if(cfg.px)loc('pavilion',cfg.px,h-10,cfg.ps||1.02,style,sun>cfg.px?1:-1)
}
function bank(){
 let h=cfg.horizon
 for(let i=0;i<39;i++){
 let x=(i-1)*35,covered=abs(x-cfg.tx)<95||abs(x-(cfg.hx||-500))<105||abs(x-(cfg.px||-500))<70
 let w=R(36,95),ht=covered?R(20,40):R(37,89)+14*sin(i*.36)
 let y=h-ht*.51,shadow=mix(P.mid,P.dark,R(.05,.81)),l=mix(P.leaf,P.fresh,u())
 if(mode===0||mode===2){ht*=1.62;y=h-ht*.5;shadow=mix(P.mid,P.dark,R(.35,.91))}
 leafMass(x,y,w,ht*.71,shadow,l,1.1)
 }
 for(let pos of cfg.willows){
 let w=R(51,85),ht=R(103,155)
 willow(pos,h-4,w,ht,mix(P.mid,P.dark,.45),mix(P.fresh,P.lime,.35))}
 if(cfg.bx)loc('boat',cfg.bx,h+1,cfg.bs||.73,style,sun>cfg.bx?1:-1)
 for(let i=0;i<149;i++){
 let x=R(-20,W+20),y=h-R(0,7),w=R(10,48)
 if(cfg.bx&&abs(x-cfg.bx)<76)continue
 clump(x,y,w,R(2,12),mix(P.dark,P.bark,u()))
 dab(x,y-3,w,R(.42,2),0,p(.7)?P.mist:P.stone,.82)
 }
 rect(grad(h-23,h,P.dark+'00',P.ink+'a0'),0,h-23,W,23)
 for(let i=0;i<110;i++)dab(R(0,W),R(h-2,h+2),R(9,43),R(.25,1.4),0,one([P.mist,P.dark,P.tip]),R(.17,.77))
 glow(sun,h*.3,590,440,P.air,cfg.haze?.46:.23)
}
function mixScreen(start=0,end=screen.length){
 let t=canvas()
 for(let item of screen.slice(start,end))t.drawImage(item.cv,0,0,W,H)
 return t.canvas
}
function reflect(image,y,depth,a,squeeze=.9,dist=1){
 if(depth<=0)return
 C.save();C.translate(0,y);C.scale(1,-1);C.globalAlpha*=a
 let i=0
 for(let v=0;v<depth;){
 let h=min(depth-v,(v<15?1:R(1.2,3.8))*dist),t=v/depth
 let off=(sin(v*.16)*1.3+sin(v*.46)+R(-1,1))*(.2+2.32*t)*dist
 let top=(y-(v+h)/squeeze)*S
 if(top<0)break
 C.globalAlpha=a*(1-.39*t)
 C.drawImage(image,0,top,W*S,h*S/squeeze,off-1,-v-h-.54,W+2,h+.85)
 v+=h;i++
 }C.restore()
}
function glints(x,y,w,h,count,strength=1){
 for(let i=0;i<count;i++){
 let t=u(),rr=R(0,1),xx=x+(R(-1,1)+R(-1,1))*.5*w*(.41+t),yy=y+t*h
 let v=R(1,11)*(1+t*.8);dab(xx,yy,v,rr*1.31+.3,0,p(.45)?P.white:P.tip,R(.34,1)*strength)
 if(p(.10*strength))sparkle(xx,yy,rr*1.81+.35,P.white,.51)
 }}
function lake(img){
 let h=cfg.horizon,wy=cfg.y
 rect(grad(h,H,P.water,P.glint,P.water,P.lake),0,h,W,H-h)
 reflect(img,h,min(H-h,h*.94),.87,.94,.96)
 for(let i=0;i<330;i++){
 let x=R(0,W),y=R(h,H),w=R(7,74)*(y/h)*.63
 dab(x,y,w,R(.3,1.96),R(-.018,.018),one([P.lake,P.mist,P.glint,P.white]),R(.05,.27))
 }
 glow(sun,h+(wy-h)*.56,186,(wy-h)*.92,P.sun,cfg.orb?.57:.24)
 glints(sun,h+7,111,wy-h-9,cfg.orb?102:60,.86)
}
function bankStone(x,y,w,h,lamp=1){
 let b=mix(P.rock,P.shade,R(0,.61)),l=mix(P.stone,P.sun,R(0,.52)*lamp)
 let tip=R(.44,.8),end=R(.45,.88)
 let base=[x-w,y,x-w*.92,y-h*.51,x-w*tip,y-h*.88,x-w*.32,y-h,x+w*.38,y-h*.93,x+w*end,y-h*.71,x+w,y-h*.26,x+w*.82,y+.91]
 poly(b,base)
 poly(mix(b,l,.58),[...base.slice(2,14),x+w*.21,y-h*.56,x-w*.51,y-h*.48])
 poly(l,[...base.slice(4,12),x+w*.51,y-h*.71,x-w*.18,y-h*.79])
 for(let i=0;i<14;i++){let sx=x+R(-.7,.58)*w,sy=y-R(.22,.74)*h;dab(sx,sy,R(1,5),R(.4,2.1),-.2,p(.6)?P.shade:l,.44)}
}
function pond(x,y,scale){
 local(x,y,scale,scale,()=>{
 for(let j=0;j<18;j++){
 let x=R(-104,110),y=R(-19,18),r=R(9,29)
 oval(P.lake,x,y+1.6,r*1.2,r*.33,0,.7)
 oval(mix(P.leaf,P.fresh,u()),x,y,r,r*.27,0,.95)
 dab(x-r*.11,y-r*.16,r*.79,r*.09,0,mix(P.lime,P.fresh,u()),.98)
 poly(P.water,[x,y,x+r,y,x+r,y+r*.25])
 if(j%4===0){
 line(P.dark,1.65,[x,y,x+1,y-6,x-2,y-14])
 for(let k=0;k<8;k++){
 let a=-2.56+(k%4)*.68+R(-.17,.17),sz=k<4?8:5
 dab(x+cos(a)*sz,y-9+sin(a)*sz*.75,sz,3.8,a,k<4?mix(P.flower,P.white,.41):P.white,.98,1)
 }
 oval(P.tip,x,y-9,3,1)
 }
 }
 })
}
function bridge(x,y,sc){
 local(x,y,sc,sc,()=>{
 let col=mix(P.rock,P.mist,.6),hi=mix(P.stone,P.white,.57)
 pathD(P.rock,'M-196 0 Q0 -88 196 0 L197 23 L136 20 Q105 -2 79 16 L72 18 C52 -24 -52 -24 -72 18 L-80 17 Q-105 -2 -136 20 L-198 23Z')
 pathD(col,'M-196 0 Q0 -88 196 0 L197 14 L136 14 Q105 -10 79 10 L72 15 C52 -30 -52 -30 -72 15 L-80 10 Q-105 -10 -136 14 L-198 14Z')
 for(let j=-7;j<=7;j++){
 let u=j*26,v=-44+.00115*u*u
 rect(col,u-3,v-21,6,24);rect(hi,u-3,v-21,2.4,23)
 oval(hi,u,v-21,4,3)
 if(j<7)line(hi,2,[u,v-14,u+26,-58+.00115*(u+26)**2])
 }
 line(hi,3,[-195,0,0,-88,195,0])
 })
}


// A trunk is a bent centreline with unequal edges, root flare, forks, lost edges and patches of bounce.
function tree(x,y,w,h,lean,near=true,canopy=true){
 let base=near?mix(P.ink,P.bark,.23):mix(P.mid,P.dark,.54),bounce=mix(base,P.mist,.48),edge=mix(P.fresh,P.tip,.62),side=x<sun?1:-1
 let bend=R(-.094,.088),f=R(0,tau),X=t=>x+lean*t+bend*h*sin(t*Math.PI)+w*.07*sin(t*12+f),Y=t=>y-h*t,W=t=>w*(.47-.247*t+.42*pow(1-t,36)+.047*sin(t*16+f))
 let q=[],s=[]
 for(let j=0;j<=38;j++){let t=j/38;q.push(X(t)+side*W(t),Y(t))}
 for(let j=38;j>=0;j--){let t=j/38;q.push(X(t)-side*W(t),Y(t))}
 poly(base,q)
 for(let j=0;j<=37;j++){let t=j/38;s.push(X(t)+side*W(t)*.98,Y(t))}
 for(let j=37;j>=0;j--){let t=j/38;s.push(X(t)+side*W(t)*(.58+.23*sin(t*15)),Y(t))}
 poly(bounce,s,.57)
 for(let j=0;j<93;j++){
 let t=R(.02,.94),wid=W(t)
 let a=Math.atan2(-.02*h,X(t+.02)-X(t)),b=u()>.53
 dab(X(t)+side*wid*R(-.79,.9),Y(t),R(.06,.68)*wid,R(.015,.13)*wid,a,b?P.ink:bounce,R(.14,.53))
 if(p(.21))dab(X(t)+side*wid,Y(t),R(2,15),R(.34,2),a,edge,R(.18,.79))
 }
 for(let i=0;i<6;i++){
 let k=i%2?1:-1,t=R(.29,.83),x0=X(t),y0=Y(t),x1=x0+k*R(.12,.42)*h,y1=y0-R(.19,.42)*h,xm=x0+(x1-x0)*R(.16,.54),ym=y0+(y1-y0)*R(.46,.79)
 if(!canopy&&cfg.tx&&abs(x1-cfg.tx)<128){x1=cfg.tx+(x0<cfg.tx?-1:1)*144;xm=x0*.45+x1*.55}
 let width=w*R(.13,.31)
 pathD(base,'M'+(x0-k*width*.53)+' '+(y0-width)+' Q'+xm+' '+(ym-width*.6)+' '+(x1+k*16)+' '+y1+' Q'+xm+' '+(ym+width*.8)+' '+(x0+k*width*.29)+' '+(y0+width*2.7)+'Z')
 let ex=xm+(x1-xm)*.45,ey=ym+(y1-ym)*.45
 let turn=R(0,53)
 if(!canopy&&ey<25)line(base,width*.26,[ex,ey,ex-k*27,ey-63,ex-k*turn,ey-135])
 for(let l=0;l<3;l++){
 let yy=y1+R(-37,17),xx=x1+R(-87,66)
 line(base,R(1,3),[x1-k*11,y1+9,x1+k*13,y1-20,xx,yy])
 if(!canopy&&yy>0&&(!cfg.tx||abs(xx-cfg.tx)>109)){
 let mem=rng;leafMass(xx,yy,R(21,46),R(12,35),near?P.dark:P.mid,near?P.leaf:P.fresh,.8);rng=mem
 }
 if(canopy&&yy<y-h*.47&&yy>-107)leafMass(xx,yy,R(41,104),R(29,63),mix(P.dark,P.ink,R(.02,.49)),mix(P.leaf,P.fresh,u()),R(.56,1.31))
 }}
 for(let j=0;j<5;j++){
 let a=j%2?1:-1
 pathD(base,'M'+x+' '+(y-w)+' Q'+(x+a*w*.43)+' '+(y-3)+' '+(x+a*R(1,2.1)*w)+' '+y+' L'+x+' '+y+'Z')
 }
}
function woodland(){
 let y=cfg.y
 for(let j=0;j<17;j++){
 let x=R(-76,W+76),w=R(6,23),dx=R(-142,133),start=R(y-138,y-7)
 if(abs(x-sun)<152||abs(x-cfg.char)<84)continue
 tree(x,start,w,start*1.12,dx,false,false)
 }
 for(let j=0;j<38;j++){
 let x=R(-36,W+36),t=clamp(1-abs(x-sun)/270)
 leafMass(x,y-R(33,81),R(44,119),R(33,74),mix(P.dark,P.mid,t),mix(P.leaf,P.lime,t),R(.55,1.24))
 }
}
function meadow(x,y,w,h,lamp=1,bloom=0){
 let b=mix(P.ink,P.dark,R(.28,.99)),lit=mix(P.leaf,P.lime,lamp)
 leafMass(x,y-h*.42,w,h*.49,b,lit,1.17)
 for(let j=0;j<w*.24;j++){
 let xx=R(-1,1)*w,yy=y-R(.18,.57)*h,th=R(-2.77,-.32)
 sprig(x+xx,yy,R(.27,.73)*h,th,R(3,9),mix(b,P.leaf,u()*.52),lit,bloom&&p(.16))
 }
 for(let j=0;j<w*.42;j++){
 let xx=x+R(-1,1)*w,hh=R(.13,.64)*h,off=hh*R(-1,1)
 let col=mix(b,lit,R(.12,.62))
 pathD(col,'M'+xx+' '+y+' q'+(off*.21)+' '+(-hh*.79)+' '+off+' '+(-hh)+' q'+(-off*.72)+' '+(hh*.35)+' '+(5-off)+' '+hh+'Z')
 if(bloom&&j%6===1){
 let tx=xx+off,ty=y-hh
 for(let k=0;k<6;k++){let a=k*tau/6;dab(tx+cos(a)*2.9,ty+sin(a)*2.62,3.8,1.68,a,bloom==2?P.flower:P.white)}
 oval(P.lime,tx,ty,1.68,1.8)
 }}
}
function arch(){
 let y=cfg.y,side=cfg.frame,bankY=cfg.kind==='road'?y+18:y-2
 if(cfg.kind==='road'&&mode===2)woodland()
 for(let n=0;n<2;n++){
 let k=n?-1:1,open=side===n+1,anchor=n?W:0
 if(open||side===3)continue
 let x=anchor+k*R(48,200)
 if(cfg.tx&&abs(x-cfg.tx)<122)x=anchor+k*53
 let high=mode===0||mode===2
 if(cfg.vine===n||cfg.vine===2){
 let h=high?494:R(214,397)
 for(let l=0;l<4;l++)cascade(x+k*l*69,-53,73,h-l*54,mix(P.ink,P.mid,.32),P.fresh)
 }
 let core=cfg.kind==='road'?bankY-33:bankY
 if(mode!==3||cfg.spec){
 let restricted=cfg.tx&&abs(cfg.tx-x)<344||cfg.hx&&abs(cfg.hx-x)<172
 if(restricted)x=anchor+k*55
 tree(x,core,R(36,68),core*1.27,k*(restricted?-64:R(-80,207)),true,!restricted)
 if(high)tree(x-k*95,core-8,R(19,31),core*1.26,k*R(-51,108))
 }
 let count=high?10:4
 for(let j=0;j<count;j++){
 let xx=anchor+k*(R(0,1)*301+37),yy=R(-50,high?156:52)
 if(cfg.tx&&abs(xx-cfg.tx)<176)yy-=154
 leafMass(xx,yy,R(58,149),R(37,103),mix(P.dark,P.ink,R(.15,.83)),P.leaf,R(.7,1.11))
 if(p(.62))sprig(xx,yy+27,R(42,123),R(.5,2.5),R(9,18),P.dark,P.fresh)
 }
 for(let j=0;j<(high?9:4);j++){
 let off=R(-12,high?350:217),ht=R(47,high?199:118)*clamp(1.25-off/527)
 let xx=anchor+k*off
 if(abs(xx-cfg.char)<152)continue
 let lamp=clamp(1-abs(xx-sun)/650)
 if(p(.64))bankStone(xx,core+3,R(22,107),ht*.55,lamp)
 meadow(xx,core+1,R(51,143),ht,lamp,j%4===0?2:0)
 }
 if(high&&mode===0)for(let j=0;j<15;j++){
 let u=R(0,147),xx=anchor+k*u,yy=R(11,236),s=R(16,54)
 sprig(xx,yy,s*R(1.85,3.7),n?R(1.61,3.61):R(-.46,1.43),s*.77,P.ink,mix(P.leaf,P.fresh,R(.2,.8)))
 }
 }
 if(mode===0||mode===2||cfg.spec){
 for(let i=0;i<17;i++){
 let x=R(-31,W+34),y=R(-62,38)-max(0,135-abs(sun-x))*.36
 if(cfg.tx&&abs(x-cfg.tx)<185)y-=152
 leafMass(x,y,R(62,183),R(44,123),mix(P.ink,P.dark,u()),mix(P.leaf,P.fresh,u()),.9)
 }
 }
}
function beam(x,y,len,dx,w,co,a){
 let z=C.createLinearGradient(x,y,x+dx,y+len)
 z.addColorStop(0,co+'00');z.addColorStop(.31,co);z.addColorStop(.73,co+'62');z.addColorStop(1,co+'00')
 poly(z,[x-w*.25,y,x+w*.25,y,x+dx+w,y+len,x+dx-w,y+len],a)
}
function lightPass(){
 let cx=sun,y=cfg.y,side=cx<W*.5?-1:1,L=cfg.power||1,h=cfg.horizon
 let b=(mode===0||mode===2)
 glow(cx-side*40,b?104:76,366,344,P.sun,.31*L)
 glow(cx-side*70,b?97:76,176,229,P.white,(b?.32:.12)*L)
 if(b||cfg.spec){
 for(let j=0;j<21;j++){
 let dx=side*R(139,320),xx=cx+R(-112,216),len=R(425,797)
 beam(xx,-106,len,dx,R(1,64),P.tip,R(.009,.051)*L)
 }
 glow(cx+side*87,y-111,340,185,P.sun,.118*L,-.51*side)
 }
 for(let j=0;j<(b?19:8);j++){
 let x=R(18,1264),r=abs(x-cx)
 if(r>492||abs(x-cfg.char)<78)continue
 let yy=R(10,159)
 if(r<274&&p(.59)){x=cx+side*R(113,334);yy=y-R(48,164)}
 if(cfg.tx&&abs(x-cfg.tx)<105)continue
 if(yy>180&&mode!==0&&mode!==2)continue
 glow(x,yy,92,55,P.lime,R(.06,.24)*L)
 if(b)for(let i=0;i<39;i++){
 let t=R(0,tau),w=R(3,72),sz=R(.9,5.6)
 dab(x+cos(t)*w,yy+sin(t)*w*.36,sz,sz*.59,R(-1.32,.69),one([P.fresh,P.lime,P.tip,P.white]),R(.2,.85)*L)
 }}
 for(let j=0;j<102;j++){
 let x=R(32,1220),dy=R(25,y-11),r=R(.36,1.74)
 if(p(.11))sparkle(x,dy,r,P.white,.25)
 else oval(P.tip,x,dy,r,r*R(.66,1.16),.31,R(.22,.85)*L)
 }
}
function footing(x,y,w,kind){
 let dark=P.rock,top=mix(P.stone,P.shade,.35)
 if(kind==='arch'){
 let g=mix(P.shade,P.rock,.27)
 rect(P.ink,x,y+1,w,18);rect(g,x,y,w,11);rect(P.stone,x,y-2,w,4)
 for(let i=x-72;i<x+w;i+=229){
 pathD(P.rock,'M'+i+' '+(y+11)+' h231 v158 h-27 c-2 -158 -177 -154 -177 0h-27z')
 pathD(g,'M'+i+' '+(y+7)+' h229 v163 h-19 c-3 -180 -188 -170 -190 0h-20z')
 line(P.stone,2,[i+21,y+141,i+20,y+4,i+208,y+4,i+207,y+141],.45)
 rect(P.shade,i-3,y-66,12,66);rect(P.stone,i-4,y-64,5,60)
 oval(P.stone,i+3,y-69,10,8)
 for(let j=1;j<8;j++)rect(g,i+27*j,y-44,5,41)
 rect(g,i,y-51,229,9);rect(P.stone,i,y-51,229,3)
 }
 }else if(kind==='ledge'){
 rect(P.ink,x,y+1,w,8)
 for(let i=x-12;i<x+w;){
 let len=R(47,186),ht=R(6,15)
 poly(dark,[i,y+2,i+3,y-2,i+len*.48,y-R(1,4),i+len,y+1,i+len-3,y+ht*.7,i+len*.51,y+ht,i+7,y+8])
 dab(i+len*.41,y,len*.53,R(.9,2.4),-.008,mix(P.bounce,P.stone,u()))
 for(let j=0;j<10;j++){let xx=i+R(0,len);dab(xx,y-R(1,2),R(1,12),R(.25,1.56),R(-.12,.1),one([P.tip,P.fresh,P.ink]),.9)}
 if(p(.61))sprig(i+1,y+1,R(10,24),R(-2.51,-.47),3.7,P.dark,P.lime)
 i+=len-3
 }
 }else if(kind==='timber'){
 rect(P.ink,x,y+1,w,18);rect(dark,x,y+3,w,7)
 for(let i=x;i<x+w;i+=48){
 let a=min(47,w+x-i)
 rect(mix(P.rock,P.shade,u()),i,y-3,a,7)
 rect(P.stone,i,y-3,a,2,.81)
 if((i-x)%144==0){rect(P.ink,i,y+15,13,35);rect(P.shade,i,y+15,3,35);rect(P.ink,i-2,y-14,16,14)}
 }
 }else{
 rect(P.ink,x,y,w,12)
 for(let i=x;i<x+w;){
 let len=min(R(36,144),w+x-i),c=mix(dark,top,u()),a=R(3,8)
 poly(c,[i,y+3,i+a,y-3,i+len-a,y-3,i+len,y+2,i+len-3,y+R(6,14),i+4,y+12])
 poly(mix(c,P.stone,.72),[i,y+3,i+a,y-3,i+len-a,y-3,i+len,y,i+len*.73,y+1.4])
 if(p(.55))dab(i+len*.38,y-2,len*.46,1.66,0,P.tip,.86)
 i+=len
 }}
}
function track(){
 let y=cfg.y
 if(cfg.kind==='road'){
 rect(grad(y-44,y+122,mix(P.leaf,P.dark,.5),P.leaf,P.dark),0,y-57,W,H)
 pathD(grad(y-12,y+79,P.shade,mix(P.rock,P.shade,.73)), 'M-10 '+(y-26)+' Q368 '+(y-42)+' 702 '+(y-30)+' T1290 '+(y-24)+' v106 Q802 '+(y+60)+' 389 '+(y+87)+' T-10 '+(y+94)+'Z')
 for(let j=0;j<41;j++){
 let x=R(-60,1330)
 if(abs(x-sun)<122)continue
 poly(P.ink,[x,y-30,x+R(3,23),y-30,x+(x-sun)*.48+65,H,x+(x-sun)*.48,H],R(.066,.19))
 }
 for(let j=0;j<40;j++){
 let x=R(-21,1299)
 meadow(x,y-29,R(29,83),R(9,42),u(),j%6===2?1:0)
 }
 for(let j=0;j<102;j++){let x=R(0,1280);dab(x,y+R(-19,78),R(1,9),R(.65,2.87),R(-.9,.45),one([P.rock,P.ink,P.stone]),R(.16,.52))}
 }else{
 footing(-16,y,W+32,cfg.kind)
 }
}
function flecks(){
 let y=cfg.y,isRoad=cfg.kind==='road',n=isRoad?21:10
 if(isRoad&&cfg.cut){
 let keep=rng
 for(let i=0;i<17;i++){
 let x=R(20,W),yy=R(y-19,y+68)
 for(let j=0;j<14;j++){let v=R(-9,9),u=x+v*1.7+R(-71,71)
 clump(u,yy+v,R(4,30),R(1,6),P.ink,.36,R(.07,.36))
 }}
 rng=keep
 }
 for(let j=0;j<n;j++){
 let x=R(0,W),yy=isRoad?R(y-16,y+74):y-1,t=clamp(1-abs(x-sun)/800)
 let c=mix(P.stone,P.sun,t)
 if(isRoad)glow(x,yy,188,28,c,t*.29)
 for(let i=0;i<28;i++){
 let dx=R(-83,88),dy=isRoad?R(-14,14):R(-2,1.7)
 dab(x+dx+dy*1.16,yy+dy,R(2,38),isRoad?R(.76,4.2):R(.4,1.45),isRoad?.05:.005,p(.47)?P.tip:c,R(.08,.55)*t)
 }}
}
function talent(who=0){
 let y=cfg.y,x=cfg.char,sc=cfg.sc,v=cfg.person,k=cfg.dir||1
 let cx=x+(v===2?83:cfg.dist||132)*k*sc
 let d=cfg.kind==='road'?1.5:1
 for(let xx of (who===1?[x]:who===2?[cx]:[x,cx])){
 oval(P.ink,xx,y+2,43*sc,4*d,.01,.46)
 if(d>1)oval(P.ink,xx+(xx-sun)*.09,y+7,51*sc,5.8,(xx-sun)*.0003,.39)
 }
 if(who!==2)fig('student',x,y,sc,v,k)
 if(who!==1)fig('cat',cx,y,sc*(v===2?1:1.09),cfg.cat??v,v===2||cfg.cat===1?-k:k)
}
function birds(){
 let n=cfg.birds||0,x=cfg.birdX||326,y=cfg.birdY||177,k=cfg.birdDir||1,size=cfg.birdSize||.73
 for(let i=0;i<n;i++){
 let xx=x+k*(i*81+R(-13,15))*size,yy=y+(43*sin(i*1.63)-i*11+R(-16,21))*size,sz=R(.51,1.06)*size
 glow(xx,yy,sz*48,sz*43,P.white,.22)
 fig('bird',xx,yy,sz,(i+style)%4,k)
 }
}


function foreground(){
 let y=cfg.y
 for(let k=0;k<2;k++){
 if(cfg.frame===k+1&&cfg.kind!=='road'&&!cfg.pond)continue
 let x=k?1280:0
 for(let j=0;j<4;j++){
 let xx=x+(k?-1:1)*R(-20,156)
 if(cfg.kind==='road'||cfg.pond)bankStone(xx,H+6,R(61,131),R(62,107))
 if(cfg.kind==='road'||cfg.spec||cfg.pond)meadow(xx,H+41,R(88,174),R(98,185),R(.06,.68),j%3===0?2:0)
 }
 }
 if(cfg.kind==='road')for(let j=0;j<26;j++){
 let x=R(-40,1340);meadow(x,H+16,R(67,112),R(29,91),R(.1,.66),j%5===1?1:0)
 }
 if(cfg.pond&&cfg.kind!=='road'){pond(230,648,.87);pond(1030,620,1.14)}
}
function draw(o){
 screen=[];cfg=o;id=o.id;seed(o.seed);style=o.style;mode=o.mode;colors(o.palette);sun=o.sun
 layer('天光与远山',.06,sky)
 layer('远林',.18,horizon)
 if(cfg.hx||cfg.tx||cfg.px)layer('校园地标',.27,skyline)
 layer('岸线与柳荫',.27,bank)
 let far=mixScreen()
 layer('湖面与对岸倒影',.27,()=>lake(far))
 if(cfg.bridge||cfg.pond||cfg.island||cfg.pier)layer('水上小景',.48,()=>{
 if(cfg.pier){for(let j=0;j<7;j++){let x=cfg.pier+(j-3)*64;let mem=rng;oval(P.lake,x,cfg.horizon+55+9*Math.sin(j),65,8,0,.71);local(x,cfg.horizon+55+9*Math.sin(j),1,-.38,()=>{C.globalAlpha=.42;bankStone(0,0,R(37,71),R(12,68))});rng=mem;bankStone(x,cfg.horizon+55+9*Math.sin(j),R(37,71),R(12,68))}}
 if(cfg.bridge){
 let t=canvas(),keep=C;C=t
 bridge(cfg.bridge,cfg.horizon+32,.84)
 for(let n of [-1,1])meadow(cfg.bridge+169*n,cfg.horizon+43,57,38,.68)
 C=keep;let rr=rng
 reflect(t.canvas,cfg.horizon+46,76,.58,.88,.73)
 C.drawImage(t.canvas,0,0,W,H);rng=rr
 }
 if(cfg.pond){pond(321,cfg.horizon+65,.67);pond(937,cfg.horizon+79,.65)}
 if(cfg.island){
 let t=canvas(),keep=C;C=t
 meadow(cfg.island,cfg.horizon+79,148,72,.71);willow(cfg.island,cfg.horizon+80,151,262,P.dark,P.lime)
 C=keep;let rr=rng
 reflect(t.canvas,cfg.horizon+80,cfg.y-cfg.horizon-85,.55,.81,.82)
 C.drawImage(t.canvas,0,0,W,H);rng=rr
 }
 })
 let start=screen.length
 if(cfg.frame!==3||cfg.spec||mode===0||mode===2)layer('近岸树与草木',1,arch)
 if(o.motif)layer('枝梢与岸边小物',1,ornament)
 if(o.birds)layer('白燕',.76,birds)
 layer('林隙光与浮尘',1,lightPass)
 layer('可行走岸沿',1,track)
 layer('路面漏光',1,flecks)
 let before=screen.length
 layer('同学',1,()=>talent(1))
 layer('猫',1,()=>talent(2))
 if(cfg.kind!=='road'&&cfg.kind!=='arch'){
 let edge=o.y+(o.kind==='timber'?18:o.kind==='ledge'?7:11),im=mixScreen(start,before),ch=mixScreen(before)
 layer('近岸镜面',1,()=>{
 rect(grad(edge,H,P.water,P.lake),0,edge,W,H-edge)
 reflect(im,edge,H-edge,.87,.92,.84)
 glow(sun,edge+56,128,244,P.lime,.22)
 for(let j=0;j<96;j++){
 let y=R(edge,H)
 dab(R(0,W),y,R(4,44),R(.46,2.4),0,one([P.water,P.lake,P.white]),R(.04,.24))
 }
 })
 layer('人物猫影与碎光',1,()=>{
 reflect(ch,edge,H-edge,.78,.96,.79)
 glints(sun,edge+3,145,H-edge,34,.81)
 for(let j=0;j<73;j++){let x=R(18,1264);dab(x,R(edge,H),R(2,31),R(.5,1.3),0,P.white,R(.14,.46))}
 })
 }
 if(cfg.koi)layer('浅水游鱼',1.04,koiPass)
 if(cfg.warm)layer('日落暖光',.27,()=>{
 let y=cfg.horizon
 glow(sun,cfg.orb,264,188,P.sun,.46)
 glow(sun,cfg.orb,98,94,P.white,.28)
 glow(sun,y+88,105,154,P.sun,.38)
 glints(sun,y+33,90,cfg.y-y-63,39,.63)
 })
 if(cfg.kind==='road'||cfg.spec||cfg.pond)layer('脚边近景',1.22,foreground)
 let result=mixScreen()
 return result
}
function save(cv,f,w){
 fs.mkdirSync(path.dirname(f),{recursive:true})
 if(w&&w!==cv.width){let z=canvas(w,round(cv.height*w/cv.width),1);z.imageSmoothingQuality='high';z.drawImage(cv,0,0,w,z.canvas.height);cv=z.canvas}
 fs.writeFileSync(f,cv.toBuffer('image/png'))
}
function run(dir,rows,full=false,scale=1){
 S=scale
 for(let o of rows){
 let st=Date.now(),cv=draw(o)
 let shot={...o,file:'场景/'+o.id+'.png',thumb:'缩略/'+o.id+'.png',layers:[]}
 save(cv,path.join(dir,shot.file))
 save(cv,path.join(dir,shot.thumb),448)
 if(full){
 screen.forEach(({name,speed,cv},j)=>{
 let file='分层/'+o.id+'/'+String(j+1).padStart(2,'0')+'-'+name+'.png'
 save(cv,path.join(dir,file))
 shot.layers.push({name,speed,file})
 })
 fs.writeFileSync(path.join(dir,'分层',o.id,'shot.json'),JSON.stringify(shot,null,2))
 }
 console.log(o.id,Date.now()-st)
 }
}
if(require.main===module) {
 let [dir,which='.',full,scale]=process.argv.slice(2)
 run(dir,require('./shots.cjs').filter(s=>new RegExp(which).test(s.id)),!!Number(full),Number(scale)||1)
}

function koi(x,y,size,dir=1,angle=0,col=P.flower){
 local(x,y,size*dir,size,()=>{
 pathD(P.lake,'M-49 14 Q-39 6 -19 11 Q9 -10 32 4 Q57 17 26 19 Q7 27 -18 13 L-49 22Z',.66)
 pathD(col,'M-44 -9 Q-39 0 -41 9 Q-34 2 -23 2 Q-4 9 23 5 Q38 3 35 -2 Q26 -12 5 -10 Q-11 -7 -23 -1 Q-33 0 -44 -9Z')
 pathD(P.white,'M-10 -6 Q0 -11 11 -10 L0 0 6 6 -7 5 -3 0Z M25 -7 Q38 -4 35 1 L29 3Z',.83)
 pathD(col,'M14 -8 Q10 -18 2 -16 L4 -8 M12 4 Q10 13 1 11 L5 3Z')
 oval(P.ink,27,-4,1.3,1.3)
 },angle)
}
function koiPass(){
 for(let i=0;i<5;i++){
 let a=i%2,x=a?R(852,985):R(310,472),y=cfg.y+R(62,H-cfg.y-24)
 koi(x,y,R(.56,1.13),a?-1:1,R(-.43,.67),i===2?P.sun:'#fa7756')
 for(let j=0;j<3;j++){line(P.glint,.93,[x-54-j*21,y-7,x-83-j*21,y+6,x-47-j*21,y+12],.64);dab(x+R(-31,44),y+R(-6,7),R(3,14),1,0,P.white,.57)}
 }}
function flowers(x,y,w,petal){
 for(let j=0;j<6;j++){let t=j*1.05;dab(x+w*.7*cos(t),y+w*.7*sin(t),w*.77,w*.51,t,petal,.88)}
 oval(P.tip,x,y,w*.36,w*.4)
}
function spray(s,dy){
 local(s===1?0:W,dy,s,1,()=>{
 pathD(P.ink,'M-20 240 Q45 141 189 98 Q289 66 367 89 Q418 99 519 27 Q400 97 356 80 Q265 48 164 93 Q50 124 -20 194Z')
 for(let i=0;i<14;i++){
 let x=i*33+34,y=96+92*pow((x-316)/350,2)-.08*x,xx=x+R(36,112),yy=y+R(-102,55)
 line(P.ink,R(1,5),[x,y,x+22,yy,xx,yy])
 for(let q=0;q<7;q++){
 let x1=R(xx-61,xx+64),y1=R(yy-44,yy+29)
 let c=mix(P.bark,P.flower,u())
 if(i>10&&cfg.tx&&cfg.tx<603&&s>0)continue
 clump(x1,y1,R(12,32),R(6,19),c,.23,.95)
 for(let z=0;z<12;z++)flowers(R(x1-25,x1+25),R(y1-13,y1+12),R(1.5,4.4),mix(P.flower,P.white,R(.07,.87)))
 }}
 })
 for(let i=0;i<37;i++){
 let x=R(-11,1066),y=R(3,cfg.y-9)
 dab(s===1?x:W-x,y,R(1.56,6.6),R(1,3),R(-1.6,1.6),mix(P.flower,P.white,u()),R(.52,1))
 }}
function bench(x,y,sc){
 local(x,y,sc,sc,()=>{
 for(let z of [-78,74]){
 poly(P.ink,[z,y*0,z+10,0,z+4,-28,z+8,-71,z+1,-72,z-3,-29])
 }
 for(let i=0;i<3;i++){rect(P.rock,-99,-69+12*i,198,10);rect(P.stone,-99,-69+12*i,198,2);rect(P.ink,-99,-61+12*i,198,2)}
 rect(P.ink,-105,-31,210,7);rect(P.stone,-105,-34,210,3)
 })
}
function ornament(){
 if(cfg.motif.includes('fall'))spray(cfg.tx>670||!cfg.tx?1:-1,-14)
 if(cfg.motif.includes('bench'))bench(cfg.seat||870,cfg.y-30,1.12)
 if(cfg.motif.includes('reeds')){
 for(let k=0;k<2;k++)for(let j=0;j<57;j++){
 let sz=R(26,146),x=R(-40,275),y=cfg.y+1
 if(k)x=W-x
 let d=R(-sz*.46,sz*.46),c=mix(P.ink,P.leaf,u())
 line(c,1.85,[x,y,x+d*.27,y-sz*.69,x+d,y-sz])
 if(j%4===0)dab(x+d,y-sz,15,3.8,1.57+d*.009,mix(P.bark,P.sun,u()))
 else dab(x+d*.91,y-.89*sz,sz*.36,2.38,1.57+d*.009,c)
 }}
 if(cfg.motif.includes('willow')){
 for(let j=0;j<8;j++){
 let x=cfg.tx>700?R(-56,448):R(827,1314)
 cascade(x,-55,R(43,115),R(172,408),P.dark,mix(P.fresh,P.lime,R(.13,.74)))
 }}
}

// Separate dry-gouache pass for the paint studies. Colour is sampled only from
// this drawing pass while building each asset. The transparent silhouette is preserved.
function dryPaint(label){
 let mem=rng
 let w=C.canvas.width,h=C.canvas.height,buf=C.getImageData(0,0,w,h).data
 let road=label==='可行走岸沿',rd=cfg.brush,unit=label==='远林'?1.5:label==='脚边近景'?.72:1
 let n=road?7000:12200
 C.save()
 for(let j=0;j<n;j++){
 let x=I(1,w-2),y=I(1,h-2),i=(y*w+x)*4
 if(buf[i+3]<216)continue
 let t=R(-18,17),q=R(.5,1.15),b=R(.75,1.26),angle=road?R(-.12,.13):-.74+.72*sin(x*.016/S+y*.019/S)+R(-.42,.42)
 let col='rgb('+[0,1,2].map((k)=>min(255,max(0,Math.floor(buf[i+k]+(k===0?q:k===1?1:b)*t)))).join(',')+')'
 let sz=R(2,14)*rd*unit
 dab(x/S,y/S,sz,sz*R(.25,.68),angle,col,R(.22,.91),3)
 if(p(.34))for(let k=0;k<4;k++)dab(x/S+R(-sz,sz),y/S+R(-sz*.46,sz*.46),R(.8,sz*.66),R(.4,1.35),angle,col,R(.36,.79),0)
 }
 C.restore();rng=mem
}
function washLeaves(x,y,w,h,base,lit,k){
 let n=I(12,21)
 clump(x,y,w*.91,h*.8,base,.12)
 for(let i=0;i<n;i++){
 let t=i/n*tau,d=sin(t),r=R(.4,.99)
 let a=x+w*r*cos(t),b=y+h*d*r
 let col=mix(base,lit,clamp(-d*.61+(sun<x?-1:1)*.25*cos(t)+R(-.28,.17))*k)
 clump(a,b,w*R(.24,.41),h*R(.25,.48),col,.18)
 for(let m=0;m<4;m++)dab(a+R(-.32,.32)*w,b+R(-.35,.35)*h,w*R(.06,.27),h*R(.06,.28),-.58+R(-.17,.23),p(.31)?base:col,.85)
 }}

module.exports={run,draw,palettes}

// Render a whole scrolling plane in the same coordinate system as the studies.
// A single seed and an uninterrupted brush pass span every tile boundary.
module.exports.plane = function(width,height,scale,initial,brush){
 const old={W,S,C,cfg,P,rng,style,sun,mode,light}
 try{
   W=width;S=scale;C=canvas(width,height);seed(initial)
   cfg={brush:0,tx:0,y:510};style=0;mode=1;colors('jade')
   const tint=(colorset,lit,s,src)=>{P=colorset;light=lit;style=s;sun=src}
   brush({C,R,I,u,p,one,seed,clamp,mix,lerp,tint,leafMass,tree,meadow,bankStone,willow,cascade,pond,bridge,
          clump,sprig,dab,loc,oval,poly,line,rect,grad,glow,beam,footing,local,spray,bench,flowers,fig,koi})
   return C.canvas
 }finally{({W,S,C,cfg,P,rng,style,sun,mode,light}=old)}
}
