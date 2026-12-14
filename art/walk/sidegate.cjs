'use strict'
const {elevation}=require('./campus.cjs')

// 燕园西南门，俗称小西门，48 楼南侧。2018 年实拍参考
// https://news.pku.edu.cn/info/12521/3271991.htm
// https://www.secrss.com/articles/3568
// 从校外望向校内。窗房和薄雨篷贴着树，保留透过铁门能看见的林荫。
// 橙光、树影、停放的旧单车为画轴场景设计。
function sideGate(C,x,baseY,width=600){
  elevation(C,x,baseY,width,600,208,({r,f,o,l,m,g,box,group,rnd,light,noise})=>{
    const ink='#282843', iron='#293553', trim='#62718a', pearl='#ece1ca', warm='#ffd286'
    function glow(X,Y,s,str){
      const a=C.createRadialGradient(X,Y,0,X,Y,s)
      a.addColorStop(0,'#fff9cc');a.addColorStop(.17,'#ffdf92')
      a.addColorStop(.48,'#ff994938');a.addColorStop(1,'#fa8d3e00')
      r(a,X-s,Y-s,s*2,s*2,str)
    }
    function branchShadow(X,Y,w,h){
      group(()=>{
        C.translate(X,Y);C.scale(w/160,h/100)
        f('#303754','M-20 5L35 15L74 35L103 34L134 16L116 37L145 56L92 44L63 46L98 70L132 88L93 79L50 55L-30 37Z',.28)
        for(let j=0;j<126;j++){
          const a=rnd()*154,b=a*.37+rnd()*48-13,s=1+rnd()*9,q=.6+rnd()*4
          const angle=rnd()*2-.92
          group(()=>{
            C.translate(a,b);C.rotate(angle)
            f(ink,`M${-s} 0l${s*.6} ${-q}L${s} 0L${s*.2} ${q}Z`,rnd()*.20+.06)
          })
        }
      })
    }
    // The opening itself stays transparent. The far trees and leaves move behind it.
    for(const sign of [-1,1])group(()=>{
      C.translate(sign<0?208:409,0);C.scale(-sign,1)
      r(ink,-5,62,12,145);r(trim,4,64,2,141)
      r(ink,4,69,33,4);r(trim,4,69,33,1);r(iron,5,92,33,1.6)
      r(ink,4,176,33,25);r(iron,5,177,31,19)
      r(ink,36,69,3,135);r(trim,36,70,1,130)
      for(let j=0;j<4;j++){
        let t=10+j*7
        l(ink,`M${t} 177V92l-1 -3V77l1 -2v-5`,1.9)
        r(trim,t+.4,93,.61,82)
      }
      r(trim,4,176,34,1.3)
      o(warm,36,127,1.45,2,.78)
      r(ink,-6,202,15,6)
    })
    // Rain awning and its thin steel edge.
    f(g(0,21,0,65,'#687788','#434960','#252c4b'),'M185 32Q309 46 442 25L443 55Q335 66 184 58Z')
    for(let j=0;j<4;j++)l('#99a2a3',`M202 ${38+j*5}Q327 ${48+j*3} 428 ${32+j*5}`,.95,.34)
    l('#ffe1a5','M198 33Q307 45 442 25',1.35,.8)
    f('#212745','M196 56Q310 63 431 53V59Q310 67 196 61Z')
    l('#8c8292','M205 61Q310 67 427 59',1)
    // Window hut. The upper wall stays milk white, the lower skirt is putty.
    const hut=box(12,20,201,181)
    r(g(11,136,213,86,'#768296','#c8c3bc','#e7dcc7','#b5b2b2'),12,20,201,181)
    r(g(20,170,213,170,'#656781','#a49192','#c8ab99','#897e88'),12,128,201,72)
    r('#5d5470',12,126,201,2)
    r('#ffdfa5',37,128,159,1,.66)
    r(g(0,23,0,84,'#212c48d0','#483e5d00'),12,22,200,64)
    f('#303b59','M12 25H212V58L185 53L130 56L82 44L56 59L12 61Z',.34)
    r(ink,5,194,210,14);r('#898490',5,194,210,8);r('#b69f95',5,194,210,2)
    r('#82787c',12,20,9,174);r('#f9e0b7',21,23,2,105,.64)
    m(hut,()=>{branchShadow(22,41,121,124);light(171,141,55,30,25,.65)})
    noise(hut,10,30,204,167,237)
    r('#2f3450',1,17,222,12)
    r(g(0,0,218,0,'#7a879d','#c7cacc','#f3e6c8','#94a2ac'),1,10,222,12)
    r('#ffeaca',1,10,222,2)
    r('#404c67',6,6,213,4)
    r('#9eacb9',7,5,212,1.4)
    // Divided sash, curtains and the small blue plate beside the window.
    r('#4e4b5e',41,53,127,62)
    r('#eee0c9',43,55,123,58)
    r(g(50,55,161,109,'#886477','#f8aa61','#ffe49a','#ffbb64'),46,58,117,53)
    m(box(46,58,117,53),()=>{
      f('#803a3d','M42 63Q62 89 49 118H65Q71 83 90 57H42Z',.54)
      f('#7b4655','M145 52L163 54V116H155L147 88Z',.59)
      for(let j=0;j<4;j++)r('#592f46',74+4.4*j,111-8-j,3.5,12+j,.68)
      o('#fff7ba',126,81,14,25,.29);glow(118,87,42,.45)
      f('#fff9d5','M92 58H126L91 111H61Z',.19)
      f('#5a4153','M133 102H147L145 112H135Z')
      for(let j=0;j<7;j++)o('#695650',135+rnd()*10,95+rnd()*7,6,1.96,.84,rnd()*3)
    })
    for(let a of [82,124]){
      r('#845956',a-2,57,5,55);r('#f7ddac',a-2,56,2,57)
    }
    r('#714c56',44,74,120,3);r('#f6dcac',44,73,120,1.6)
    r('#63576a',36,114,137,6);r('#e9d7bb',36,113,137,2.5)
    glow(114,88,90,.17)
    r('#64556b',179,93,23,16);r('#334c73',179,92,23,15)
    r('#9396a2',182,96,17,.9);r(pearl,183,101,13,1.3,.75)
    // Right wall, square tiled pilaster, rain gutter.
    r(g(416,56,593,184,'#efe0b6','#d5baa1','#9a94a1','#6a7292'),416,48,184,158)
    r('#594b66',418,192,182,16);r('#b7a29b',418,192,182,1.8)
    r('#2e3551',414,37,186,16);r('#adb0a8',414,37,186,3)
    r('#36415e',414,53,186,10,.42)
    for(let j=0;j<6;j++)r('#5d4856',424,71+22*j,176,.85,.2)
    m(box(422,47,178,151),()=>{
      group(()=>{C.translate(596,50);C.scale(-1,1);branchShadow(-20,-6,219,139)})
      light(459,94,46,52,32,.82)
    })
    noise(box(424,61,176,133),424,61,176,133,257)
    for(let a of [197,401]){
      r('#32334d',a,55,26,151)
      r(g(a,70,a+24,70,'#827684','#e2ccb0','#c5b8aa','#76687a'),a+1,53,24,151)
      r('#4a4059',a,197,26,11);r('#9c9196',a,197,26,2)
      r(iron,a-2,46,30,12);r('#bab1af',a-2,47,30,2.4)
    }
    l('#514965','M569 44V134L560 144V180',6)
    l('#b7ab9f','M567 44V133L558 143V180',1.8)
    // A small lamp below the eave. No characters or signage on the canopy.
    for(const [a,b] of [[249,72],[378,72]]){
      r(ink,a-1,b-12,2,12)
      glow(a,b+10,44,.72)
      o('#ffefb7',a,b+7,4.1,6.3);o('#fffbe1',a,b+6,2.6,4.9)
      f(ink,`M${a-9} ${b+4}l6 -6h6l6 6Z`)
      r(warm,a-8,b+4,16,1)
    }
    // Old step-through bicycle with a basket. Keep the circles perfectly round.
    group(()=>{
      C.translate(450,184)
      o(ink,46,20,70,3,.62)
      for(const u of [0,80]){
        for(let i=0;i<12;i++){
          const t=i*Math.PI/6
          l('#3f4054',`M${u} 0l${Math.cos(t)*20} ${Math.sin(t)*20}`,.6,.68)
        }
        l(ink,`M${u+21} 0a21 21 0 1 0 -42 0a21 21 0 1 0 42 0`,3.2)
        l('#caac94',`M${u+19.2} 0a19.2 19.2 0 1 0 -38.4 0`,1.1,.95)
        o(iron,u,0,2.8,2.8)
      }
      l(ink,'M0 0L26 -30L38 0H0M80 0L62 -40L53 -42M24 -36L29 -24',3.4)
      l('#364b61','M29 -23Q56 -16 66 -31M38 0L66 -28M-16 -26H16L24 -9',3)
      l('#e6b57c','M0 -1L25 -30M67 -26L79 -1M37 -1L64 -27',1.1)
      l(ink,'M53 -42L58 -45H67M18 -35H31',4.8)
      l(ink,'M36 -2L44 9h7M37 -1L30 -10H25',1.9)
      o('#3f4359',38,-1,7,7);o('#a6897c',38,-1,4.5,4.5)
      f('#774958','M69 -38H94L91 -24H73Z')
      for(let j=0;j<5;j++)l('#dea36c',`M${71+j*5} -38l${2-j} 13`,.83,.81)
      l('#fdc684','M68 -39H95M73 -25H90',1.5)
      o('#c05545',-14,-26,3.3,2.15)
    })
    m(box(7,6,203,184),()=>{branchShadow(-51,-13,160,109);light(89,28,48,25,25,.64)})
  })
}

module.exports={sideGate}
