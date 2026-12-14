'use strict'
const { Path2D } = require('@napi-rs/canvas')

// Orthographic elevations. A local seed keeps flecks in register between renders.
function elevation(C,x,y,width,w,h,paint){
  const alpha=C.globalAlpha
  let seed=527329
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function group(draw){C.save();try{draw()}finally{C.restore()}}
  const path=d=>typeof d==='string'?new Path2D(d):d
  function fill(ink,d,a=1){C.globalAlpha=alpha*a;C.fillStyle=ink;C.fill(path(d))}
  function rect(ink,x,y,w,h,a=1){C.globalAlpha=alpha*a;C.fillStyle=ink;C.fillRect(x,y,w,h)}
  function line(ink,d,w=1,a=1){C.globalAlpha=alpha*a;C.strokeStyle=ink;C.lineWidth=w;C.stroke(path(d))}
  function ellipse(ink,x,y,w,h,a=1,angle=0){
    const g=new Path2D();g.ellipse(x,y,w,h,angle,0,Math.PI*2);fill(ink,g,a)
  }
  function mask(d,fn){group(()=>{C.clip(path(d));fn()})}
  function box(x,y,w,h){const g=new Path2D();g.rect(x,y,w,h);return g}
  function ramp(x1,y1,x2,y2,...colors){
    const g=C.createLinearGradient(x1,y1,x2,y2)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function leaf(ink,x,y,w,h,a){
    fill(ink,`M${x} ${y}l${-w} ${h*.25} ${w*.35} ${-h*.95} ${w*1.2} ${-h*.35} ${w*.21} ${h*.42}Z`,a)
  }
  // Pools of broken light, soft openings at the centre with dry edges.
  function light(x,y,w,h,n,str=1){
    const g=C.createRadialGradient(x,y,0,x,y,w)
    g.addColorStop(0,'#fff2a6');g.addColorStop(1,'#fff1b000')
    group(()=>{C.translate(x,y);C.scale(1,h/w);C.translate(-x,-y);rect(g,x-w,y-w,2*w,2*w,.17*str)})
    for(let i=0;i<n;i++){
      const t=rnd()*Math.PI*2,d=Math.sqrt(rnd()),u=x+w*d*Math.cos(t),v=y+h*d*Math.sin(t)-.16*(u-x)
      const size=1.1+rnd()*rnd()*8
      leaf(i%4?'#ffe697':'#fffacb',u,v,size,size*(.28+rnd()*.82),(.12+rnd()*.33)*str)
      if(i%3===0)ellipse('#ffefc6',u-size*.92,v+size*.54,size*.28,size*.21,.35*str,-.3)
    }
  }
  function noise(d,x,y,w,h,n){
    mask(d,()=>{for(let i=0;i<n;i++){
      const s=.5+rnd()**2*6
      leaf(rnd()<.45?'#fffcd9':'#292d59',x+w*rnd(),y+h*rnd(),s,s*(.18+rnd()*.47),.035+rnd()*.095)
    }})
  }
  group(()=>{
    C.translate(x-width/2,y);C.scale(width/w,width/w);C.translate(0,-h)
    C.lineJoin='round';C.lineCap='round'
    paint({r:rect,f:fill,o:ellipse,l:line,m:mask,g:ramp,box,group,rnd,light,noise})
  })
}

// 手绘「北京大学」四字，按西校门蓝匾的笔势依次从左向右排。
function plaque(C,{r,f,l,group}){
  r('#372b48',-54,90,108,39)
  r('#a66649',-55,87,110,39)
  r('#efbf70',-54,86,108,38)
  r('#b8774b',-52.8,87.2,105.6,35.7)
  for(let t=-51;t<51;t+=4){
    for(const k of [88,119])l('#ffd78b',`M${t} ${k}v2.2h2v-1h1.2`,.65,.82)
  }
  for(const k of [-52,49])for(let t=91;t<120;t+=4)l('#fed592',`M${k} ${t}h2v2h-1`,.7)
  r('#f9d48a',-48.8,90.7,97.6,28.6)
  r('#303659',-47.8,91.7,95.6,26.6)
  r('#304d7d',-46.7,93.2,93.4,24.2)
  const letters=[
    'M7 3Q12 5 10 11L9 27Q7 29 7 22L4 25L1 22L7 19L8 13L1 15L0 13L8 11Q9 7 7 3Z M14 4Q18 4 17 9L16 15Q22 11 23 7L26 9Q25 12 16 17C15 23 18 24 24 21L27 16Q28 23 26 24Q18 27 14 23Q12 20 14 12Z',
    'M11 0Q18 1 16 6L13 6Z M2 10Q11 8 20 5L24 6Q23 8 15 9L4 12Z M7 13L10 13Q18 9 20 11L21 12L17 16L18 17L10 19L9 18ZM10 14L11 17L15 15L17 12Z M13 18Q16 19 15 26L13 29L8 26L12 26Z M7 20Q7 26 2 26L2 24Z M18 19Q26 20 25 24L23 25Z',
    'M2 14L12 11Q13 5 11 1Q17 0 16 6L15 10L25 6L28 8L26 9L15 13Q12 25 1 28Q9 22 11 14L3 17Z M15 14Q21 20 29 22Q28 25 23 24Q18 23 15 14Z',
    'M2 6Q9 7 7 11Q4 11 2 6Z M9 3Q15 4 13 9Q10 8 9 3Z M22 0L26 2Q23 7 16 10Z M2 13L4 12L21 9Q27 8 28 12L22 16L23 11L5 14L3 18L1 17Z M8 16L17 13L20 15L14 19L15 20L26 18L28 20L16 22C17 29 14 31 8 26L13 26L13 22L2 25L0 23L12 20L11 19L15 16L9 18Z'
  ]
  letters.forEach((d,i)=>group(()=>{
    C.translate(-44+i*22.4,95-i*.28);C.scale(.72,.76)
    C.fillStyle='#ffe298';C.fill(new Path2D(d),'evenodd')
    l('#ffdc8a',d,.5)
  }))
}

// 校友门 https://zys.pku.edu.cn/wwbh/wwxx/6bazys404.htm
function westGate(C,x,y,width=625){
  elevation(C,x,y,width,625,256,(tools)=>{
    const {r,f,o,l,m,g,box,group,rnd,light,noise}=tools
    C.translate(312.5,0)
    const blue='#304063',ink='#352b48',red='#9d3842',cream='#ffe4a6',jade='#36938d'
    const pair=fn=>{for(const s of [-1,1])group(()=>{C.scale(s,1);fn(s)})}
    // The three bays remain transparent. Side leaves are only partly swung back.
    r(ink,-275,70,550,86)
    pair(s=>{
      r('#522c41',144,139,131,117)
      r('#773445',146,141,128,93)
      r('#b3514c',155,138,118,75)
      for(let j=0;j<4;j++){
        const X=166+j*25
        r('#7f3544',X,130,25,73)
        r('#cf7053',X+1,134,1.7,68)
        r('#492e46',X+4,138,18,61)
        m(box(X+4,138,18,61),()=>{
          for(let k=119;k<218;k+=7.8){
            l('#e59569',`M${X+3} ${k}l20 20M${X+3} ${k}l20 -20`,1.2,.68)
          }
          r(g(0,135,0,198,'#252a49','#40325500'),X,138,25,62,.7)
        })
      }
      r('#ed9869',165,201,101,2)
      r('#7b3241',162,205,110,3)
      r('#f2cf9d',158,210,117,4)
      r('#bba795',158,214,117,42)
      r('#72828c',163,218,103,38)
      for(let j=0;j<5;j++)for(let k=0;k<5;k++)
        r(j%2?'#4f5874':'#f9cd96',164+k*21,219+j*7,19,6,rnd()*.23)
      f('#253653','M159 131H281V167L274 178L270 167L253 178L229 163L196 171L190 167L176 177L159 172Z',.35)
      m(box(160,132,115,124),()=>{light(187,193,39,32,22,s<0?1:.42);light(246,233,36,21,26,.82)})
      // Door posts and narrow edges of the open doors.
      for(const [a,b] of [[45,65],[136,159]]){
        r(ink,a,144,b-a,112);r('#622e44',a+2,147,b-a-4,108)
        r('#ea9a5d',a,155,1.35,98,.85)
        r('#bf634b',b-2,154,1.2,99,.68)
      }
      r(red,125,157,10,96)
      r('#622e42',125,157,2,96);r('#f5ae67',127,157,1,96)
      for(let j=0;j<8;j++){o(cream,131,163+j*11.8,1.2,1.6,.83)}
    })
    for(const a of [-100,0,100]){
      const w=a?35.5:45
      r('#843340',a-w,132,w*2,21)
      r('#3e2840',a-w,132,w*2,12,.67)
      r('#f1a565',a-w,155,w*2,1.15)
      for(let j=-3;j<=3;j+=2){
        const u=a+j*w/4
        o('#d99e62',u,149,3.85,3.85)
        o(blue,u,148.5,3.38,3.25)
        o('#8796ad',u-1,147,1.3,.62)
      }
    }
    // Round posts are lit from one side, including the posts across the axis.
    for(const u of [-152,-55,55,152]){
      const post=g(u-7,0,u+7,0,'#9b4149','#df6750','#b73f42','#753047','#572d49')
      r(post,u-7,112,14,135)
      f('#442942',`M${u-7} 117h14v67l-8 -13 -6 6Z`,.59)
      r('#f59669',u-4,176,1,60,.44)
      m(box(u-7,167,14,77),()=>{light(u,204+u*.12,13,18,9,.96)})
      r('#756d7b',u-8,245,16,10);r('#e1c5a3',u-8,244,16,2)
      r('#b8b4ad',u-8,247,11,7);r('#635973',u-10,253,20,3)
      r('#efcfaa',u-10,253,15,1.7)
    }
    // 青绿彩画。将枋心、斗拱、雀替分三层，以檐影压低整体亮度。
    r('#2f4e6a',-281,98,562,32)
    r('#39918c',-281,109,562,17)
    r('#dab775',-280,127,560,2)
    for(const u of [-215,-104,0,104,215]){
      group(()=>{
        C.translate(u,0)
        const w=u===0?47:Math.abs(u)>150?57:40
        f(blue,`M${-w} 113h${w*2}v12h${-w*2}Z`)
        l('#badaba',`M${-w} 115h8l6 4 -6 4h-8 M${w} 115h-8l-6 4 6 4h8`,1.6)
        f('#55b4a0',`M${12-w} 119l8 -4H${w-20}l8 4 -8 4H${20-w}Z`)
        f('#34717d','M-23 119L-16 116L-9 118L0 115L9 118L16 116L23 119L16 122L9 120L0 123L-9 120L-16 122Z')
        l('#c5dca4','M-18 119Q-16 122 -11 119T-4 119M18 119Q16 122 11 119T4 119',1)
        o('#f4c884',0,119,3.2,2.4)
      })
    }
    for(let u=-261;u<=261;u+=29){
      r('#264059',u-8,88,16,18)
      r('#286c77',u-10,96,20,6)
      r('#e1ac69',u-8,102,16,1.35)
      r(blue,u-5,103,10,5)
      f(jade,`M${u-4} 93l4 -2 4 2v11h-8Z`)
      r('#8ecab0',u-3,103,6,2);o('#edc384',u,96,1.4,1.5)
    }
    for(const u of [-152,-55,55,152])group(()=>{
      C.translate(u,0)
      f('#25405a','M-32 122H32V134H26L22 139H8V144H-8V139H-22L-26 134H-32Z')
      f(jade,'M-28 124H28V132H19L15 136H-15L-19 132H-28Z')
      l('#edd597','M-29 132H-24L-20 137H-10M29 132H24L20 137H10',1.4)
      f('#3b7c83','M-11 105H11V137L6 141H-6L-11 137Z')
      r('#b2d1a5',-8,109,16,17);r(blue,-6.5,110,13,15)
      o('#e1bc77',0,117,4.5,5.1);o('#b08161',-1,118,2.2,2.7)
      r('#943344',-8,128,16,8);r('#e16f4c',-8,128,14,2)
    })
    r(g(0,85,0,119,'#1f2341','#23264500'),-280,88,560,31,.83)
    m(box(-274,91,548,65),()=>{
      f('#242443','M-273 116L-102 93L-105 106L-64 120L-116 131L-101 141L-265 154Z',.31)
      f('#353054','M146 87L235 91L213 119L185 114L169 133L122 132Z',.34)
      light(-162,127,35,28,46,.84);light(239,117,39,23,26,.69)
      light(81,121,24,15,29,.58)
    })
    pair(()=>{
      // Hanging milk-glass lamps at the two inner columns.
      r('#db9b5b',55,129,1.5,11)
      f('#81515a','M47 144L55 137L63 144V162L55 168L47 162Z')
      f('#ffedc3','M48 145L54 144V162L48 160Z')
      r('#f8d096',55,144,4,18);r('#a98278',60,145,2,15)
      r(cream,46,142,17,2);r('#cd9159',46,162,17,2);o(cream,55,167,1.8,1.9)
    })
    // Splayed corners with the lower roof on the two wings.
    const roof='M-312 63Q-282 66 -259 60L-218 43L-186 8H186L218 43L259 60Q282 66 312 63L297 81L258 86L208 87L179 84H-179L-208 87L-258 86L-297 81Z'
    f('#493548','M-312 63Q-281 69 -189 60H189Q281 69 312 63L299 87L280 94H-280L-299 87Z')
    f(g(-10,9,0,86,'#9096a0','#69728a','#475673','#40425c'),roof)
    pair(()=>{
      f('#404662','M206 44Q251 50 275 38L270 48L302 67L216 70Z')
      l('#bbb1a4','M215 43Q256 48 275 38',3)
      for(let i=0;i<7;i++)l('#93949a',`M${227+i*6} ${47-i*.6}l13 13`,1.9,.7)
      f('#404863','M181 10Q195 13 195 1Q200 17 218 39L259 71L230 79Z')
      l('#716a72','M188 4Q196 35 232 65L249 69',7)
      l('#e2c497','M191 3Q198 29 232 62L247 68',2)
    })
    m(roof,()=>{
      for(let j=-44;j<=44;j++){
        const u=j*7.05,v=Math.max(0,Math.abs(u)-186),a=2+Math.min(55,v*.65)
        const drift=v*.32*Math.sign(u)
        l('#242f50',`M${u-drift} ${a}L${u} 87`,3.6,.54)
        l('#ebcf9e',`M${u-drift-1.8} ${a}L${u-1.8} 85`,1.8,.26+rnd()*.43)
        if(rnd()>.6)l('#ffe1a8',`M${u-1.8} ${a+3}l0 ${rnd()*12}`,1.6,.6)
      }
      f('#25395a','M-316 5H-132L-102 25L-94 16L-41 42L-65 54L-142 47L-111 80L-324 92Z',.38)
      f('#29375b','M149 42L173 58L197 52L207 27L307 28V85H99Z',.38)
      f('#283755','M-208 10L-167 16L-160 25L-135 27L-134 34L-108 38L-78 65L-107 49L-129 43L-107 69L-151 39L-188 33Z',.41)
      for(let i=0;i<132;i++){
        let u=i<90?rnd()*176-210:rnd()*104+116
        o('#243354',u,20+rnd()*53,3+rnd()*10,1+rnd()*6,.09+rnd()*.18,rnd()-.6)
      }
      light(-145,37,39,25,37,.92)
      light(96,30,74,18,38,.74);light(-49,62,60,13,26,.75)
    })
    noise(roof,-298,8,593,80,510)
    l('#e0b788','M-185 8H186',2.1)
    for(let j=-43;j<=43;j++){
      const u=j*7.08,v=82-Math.max(0,Math.abs(u)-208)**2*.00165
      o(ink,u,v+1,3.7,4.1)
      o('#aaa09a',u,v,3.25,3)
      o('#55566c',u+.35,v+.8,2.55,2.35)
      if(j%2===0)r('#f2c789',u-1,v+6,3.4,3.3,.82)
    }
    for(let j=-24;j<=24;j++)o('#d9c39f',j*7.5,7,2.2,1.7,.74)
    plaque(C,tools)
    pair(s=>group(()=>{
      // A pair of small carved lions, the distant edges dissolved into shade.
      C.translate(263,256)
      const base='#747486',lightStone=s<0?'#d6cdb3':'#e7cdab',dark='#525876'
      r(dark,-23,-5,46,5);r(base,-21,-25,42,20)
      r(lightStone,-21,-24,34,5);r('#a0a299',-20,-18,34,12)
      r(dark,-16,-17,26,10);r('#879094',-14,-16,23,8)
      l(lightStone,'M-21 -5H15M-23 -2H16',1.6)
      f(base,'M-19 -25L-17 -38Q-4 -55 -12 -62L-18 -64L-19 -74L-8 -87L6 -87L14 -78L14 -58L19 -46L13 -36L19 -29L16 -25Z')
      f(lightStone,'M-19 -74L-17 -80L-10 -85L5 -86L13 -78L7 -72L4 -60L-9 -60L-17 -65Z')
      f(dark,'M-15 -76L-5 -73L2 -77L7 -74L-2 -68L-9 -69Z M-14 -65L0 -66L-6 -62Z')
      o('#fce2ba',-7,-69,5.5,3);o(base,-8,-70,3.1,2)
      for(let j=0;j<9;j++){
        let u=Math.cos(j*.68)*14,v=-75+Math.sin(j*.68)*11
        if(v>-72&&u<5)continue
        o('#92959a',u,v,4.45,4.3);o(lightStone,u-1,v-1,3.3,3);o(base,u,v,1.8,1.65)
      }
      o(dark,-5,-74,3,2.4);o(dark,-13,-74,2.6,2.3)
      o(cream,-6,-74,1.2,1);o(cream,-14,-74,1.1,1)
      f('#b3b6aa','M-13 -59L-4 -56L6 -60L14 -51L14 -44L3 -41L8 -32L7 -27L-4 -28L-5 -49L-10 -41L-19 -37L-16 -47Z')
      l(lightStone,'M-11 -57L-4 -53L5 -54M-2 -47L0 -34L-2 -31M11 -44L7 -48',3)
      o(dark,-13,-33,8.6,7.7);o('#c6bfa9',-15,-35,6,4.5);o('#e5d4b1',-16,-36,3.2,2)
      o(lightStone,2,-29,7,3);r('#e5cca6',-22,-26,41,2)
      o(base,-3,-50,3.3,4);o(lightStone,-4,-51,2.5,2.5)
      l(dark,'M-18 -11L-11 -15L-5 -12L2 -15L10 -12',1)
      light(-4,-44,12,15,10,.71)
    }))
  })
}

// Courtyard elevation. The left opening and five-light curtain wall form a pair.
// https://jjgcb.pku.edu.cn/gcjs/jgxmly/159257.htm
// https://news.pku.edu.cn/info/7921/3123791.htm
function secondHall(C,x,y,width=850){
  elevation(C,x,y,width,850,289,({r,f,l,o,m,g,box,rnd,light,noise})=>{
    const blue='#304264',cream='#ffedc3'
    C.scale(850/838,1);C.translate(-6,0)
    // Recessed top floor behind a blue-black glass rail.
    r('#79798f',81,3,684,67)
    r('#a99598',139,0,223,19);r('#d9bb9e',150,0,204,3)
    r('#787085',556,1,131,16);r('#e4bd9c',554,1,135,2)
    r('#c7b7a9',72,9,702,10)
    r('#f9deb1',73,8,701,2)
    r('#484966',79,18,690,19)
    for(let j=0;j<34;j++){
      let X=84+20*j
      r(j%8===1?'#f0cb97':j%6<2?'#c6d9c9':'#80acc2',X,21,18,13,.47+rnd()*.42)
      if(j%4===0)r('#877e8d',X+2,19,4,16)
    }

    // A continuous brick plane, framed by two returns; only the passage is open.
    const hall='M14 30H836V289H550V148H440V289H14Z'
    f(g(151,260,657,50,'#8b8391','#c6a99c','#efd1ac'),hall)
    m(hall,()=>{
      f('#fff4c1','M165 32H716L613 106L602 100L542 131L499 121L468 149L455 142L394 156L340 148L339 153L247 159L312 135L277 136Z',.25)
      f('#524f77','M5 16H260L190 74L230 85L165 113L212 130L180 155L323 126L301 178L348 190L298 221L376 227L384 292H0Z',.33)
      f('#4d5176','M622 210L636 201L626 195L658 177L650 174L729 139L744 147L792 118L851 132V290H519Z',.34)
      for(let v=40;v<286;v+=4.1){
        for(let i=0;i<16;i++){
          const u=Math.floor(rnd()*74)*11+(v%2)*4
          r(rnd()>.54?'#ffe1be':'#65526b',u,v,9.5,3.5,.04+rnd()*.12)
        }
      }
      for(let X=46;X<850;X+=171)r('#4c4567',X,30,1.8,253,.19)
      light(257,89,81,56,46,.93);light(649,145,89,66,56,.98)
      light(157,200,52,24,21,.85);light(454,121,74,32,48,.92)
    })
    noise(hall,12,31,834,258,1480)
    r('#574d66',14,29,822,7,.83)
    r('#fbdfa9',11,28,828,2)
    r('#7c7081',14,36,822,1.2,.7)

    // The outer glass catches the sky and the trees opposite the courtyard.
    function glass(x,y,w,h,nx,ny,shade=false){
      const wall=box(x,y,w,h)
      r('#645467',x-2,y-2,w+4,h+5)
      r('#f4d4af',x-2,y+h+2,w+5,2,.75)
      f(g(x,y,x+w*.28,y+h,'#7797bd','#cce6df','#7da6b2','#445779'),wall)
      m(wall,()=>{
        f('#fff1c0',`M${x} ${y}h${w*.79}l${-w*.51} ${h}h${-w*.28}Z`,.28)
        const avg=w/(nx*1.58)
        for(let j=0;j<2*nx;j++){
          const u=x+avg*j,v=y+h*(.49+.13*Math.sin(j*1.7+x)+rnd()*.26)
          f(j%3?'#467c87':'#5d9387',`M${u-avg} ${v+8}l${avg*.62} -7 4 3 6 -7 11 6 8 -3 6 7 7 0v${h}h-60Z`,.5)
          l('#274e67',`M${u} ${v+9}l6 9 -2 61M${u+5} ${v+20}l9 -6`,1.8,.56)
          for(let i=0;i<13;i++)o('#b7d59c',u+14*rnd(),v+16*rnd(),2+rnd()*3,1.9,.3,-.64)
        }
        for(let j=0;j<nx;j++){
          for(let i=0;i<ny;i++){
            const u=x+j*w/nx,v=y+i*h/ny
            if(rnd()>.53)r(rnd()>.42?'#345187':'#ffe1a1',u,v,w/nx,h/ny,.18)
          }
        }
        if(shade)r('#243c61',x,y,w,h,.37)
      })
      for(let j=0;j<=nx;j++){
        const u=x+w*j/nx
        r(blue,u-1.5,y,2.8,h);r('#a2b1bd',u+1,y,1,h,.77)
      }
      for(let j=0;j<=ny;j++){
        const v=y+h*j/ny
        r(blue,x,v-1.1,w,2.6);r('#dee2c5',x,v+1,w,.8,.55)
      }
      r('#212945',x,y,w,4,.38)
    }

    function window(u,v,w=23,h=34){
      const level=.5+.46*Math.cos((u-500)*.0035)
      const pane=g(u,v,u+w*.4,v+h,
        v<65?'#a0bdd2':'#7698b5',
        v<65?'#a1cbce':v<130?'#7ba5ac':'#527783',
        v<120?'#7290aa':'#3b4f70')
      r('#634f65',u-1,v-.7,w+2,h+2,.9)
      r(blue,u,v,w,h)
      for(let j=0;j<2;j++){
        let X=u+2+j*(w*.5-.2),W=w*.5-2.45
        r(pane,X,v+2,W,h-4,level)
        if(rnd()>.8)r('#ffe0a5',X,v+2,W,h-4,rnd()*.54+.16)
        if(rnd()>.77)r('#2e4166',X,v+2,W,h-4,.58)
        if(v>100&&rnd()>.46){
          f('#b0d19c',`M${X} ${v+h-10}l3 -5 2 2 3 -5 0 9h-8Z`,.38)
        }
        if(rnd()>.72){
          f('#fffbd9',`M${X} ${v+2}h${W}l${-W} 15Z`,.45)
        }
      }
      r(blue,u,v+8,w,1.8);r(blue,u,v+h-8,w,1.6)
      r('#36324b',u,v,w,3.5,.79)
      r('#d0beb2',u+2,v+1,.8,h-4,.57)
      r('#f1c99c',u-1,v+h,w+2,1.7,.85)
      if(rnd()>.7)f(blue,`M${u} ${v+h-7}l${w*.48} -3v8h${-w*.48}Z`,.82)
    }
    for(let j=0;j<15;j++){
      const u=j<6?116+37*j:380+39*(j-6)
      window(u,47);window(u,96)
      if(j<6||j===14){window(u,145);window(u,194)}
    }
    glass(340,43,26,183,2,8,true)
    glass(556,148,114,105,5,4)
    for(let j=0;j<2;j++)window(380+j*33,145)
    for(let j=0;j<2;j++)window(380+j*33,194)
    // High cut through the classroom block. Its rear lintel and the glass
    // transom are in shadow. The opening below reveals the planted backdrop.
    r('#2b3151',440,148,110,34)
    r('#242e50',440,168,110,7)
    r('#484561',440,180,110,22)
    for(let j=0;j<7;j++){
      let X=444+j*14.7
      r(j%4===1?'#e6cc99':'#93bac0',X,183,12,14,.63+rnd()*.28)
    }
    r('#343c57',440,189,110,1.5)
    r('#645775',440,197,110,6)
    r('#71617a',440,148,8,113);r('#525273',544,148,6,112)
    r('#f4d1aa',437,146,2,107);r('#fce1b2',550,146,2,107)
    for(let i=0;i<7;i++)r('#5e6278',438+i*16,149,1,19,.25)
    // The courtyard turns the corner on either side.
    for(let j=0;j<2;j++){
      const X=j?751:8
      r(j?'#958595':'#a5989c',X,22,91,266)
      r('#716577',X+2,24,85,6)
      r('#fae4b8',X-2,21,95,3)
      for(const v of [48,96,145,194]){
        window(X+14,v);window(X+53,v)
      }
      glass(X+(j?-15:81),47,21,181,1,8,true)
      r('#b4b8b9',j?748:99,29,3,212)
      if(!j)f('#41507a','M8 22H99V218L75 179L36 203L8 189Z',.29)
    }
    // Low level glazing, covered walkway and a stair seen in profile.
    for(const [u,w] of [[8,430],[552,290]]){
      r('#433e5f',u,244,w,45)
      for(let j=0;j<Math.floor(w/20);j++){
        const X=u+j*20
        r(j%5?'#48627d':'#637782',X+3,250,17,34)
        r('#fece94',X+3,250,17,8,j%6===1?.87:.27)
        r('#c4cdbe',X+4,263,3,20,.42)
      }
    }
    // Low stone bridge and the timber trellis on the sunken patio.
    r('#525975',110,252,443,37)
    for(let i=0;i<78;i++){
      const x0=112+rnd()*416,y0=266+rnd()*18
      f(i%2?'#b1b7ae':'#343c61',`M${x0} ${y0}l6 -2 7 1 2 4 -11 1 -5 -1Z`,.24)
    }
    r('#b3b2af',109,250,443,15)
    r('#f9dfbc',108,249,444,4)
    r('#848499',108,257,444,1)
    for(let j=0;j<15;j++){
      const u=112+j*31
      r('#b5b7b0',u,237,4,14)
      r(cream,u,237,3,3)
      r('#b9baba',u,240,31,2)
      r(cream,u,239,31,1)
    }
    f('#858494','M341 250H419L340 289H248Z')
    for(let j=0;j<11;j++){
      const u=334-j*8,v=250+j*3.4
      r('#8e8590',u,v,79,39-j*3.4)
      r('#d8c5ac',u,v,80,1.5)
    }
    for(const [start,n] of [[18,4],[552,5]]){
      const span=55
      for(let j=0;j<=n;j++){
        const u=start+j*span
        r('#765367',u-3,243,7,45)
        r('#dfa472',u-2,247,4,38)
        r('#ffdf9d',u-2,247,1.2,37)
        r('#9d867f',u-5,278,11,10)
        r('#dec19a',u-5,278,8,9)
        f('#aa725a',`M${u-10} 244h20l-10 10Z`)
      }
      r('#705066',start-8,241,n*span+16,6)
      r('#cf9368',start-8,239,n*span+16,5)
      r('#ffe0a3',start-8,239,n*span+16,1.5)
      for(let j=-1;j<n*8+2;j++){
        const u=start+j*span/8
        r('#865858',u,236,4,5)
        r('#f8c781',u,236,3.5,2)
      }
    }
    // Timber planters at the edge of the raised walk.
    for(const [u,v,w] of [[124,273,107],[344,275,58],[649,274,79]]){
      r('#9b6c61',u,v,w,289-v)
      r('#e4ad75',u,v,w,286-v)
      for(let i=1;i<w-4;i+=4.5)r('#9c6a5b',u+i,v,1.25,286-v,.7)
      for(let j=0;j<w*1.7;j++){
        const k=w*rnd(),t=4+Math.sin(k*.11)*2.3+rnd()*6
        o(j%3===1?'#35706c':'#275564',u+k,v-t*.42,2.5,t*.57,1,rnd()-.5)
        o(j%3===1?'#abc470':'#76a876',u+k,v-t,2.6,1.6,1,rnd()-.5)
        if(j%13===0)o(j%2?'#ffecac':'#f8a77a',u+k,v-t-2,1.85,2)
      }
      r('#ffc880',u-1,v,w+2,2)
    }
    // Shadows projected by trees outside the frame.
    m(hall,()=>{
      f('#273967','M-2 35L64 14L91 53L67 59L126 73L180 138L193 130L221 146L254 146L220 162L263 179L275 197L221 180L154 203L115 224L75 198L0 236Z',.21)
      f('#32456b','M858 42L804 68L775 59L787 79L711 120L686 121L663 98L642 97L651 128L678 137L613 182L687 174L713 150L817 172L850 160Z',.28)
      f('#2c4569','M0 75L81 141L126 151L203 138L160 154L197 165L129 161L98 157L137 192L200 205L145 201L181 247H146L116 211L0 151Z',.26)
      for(let j=0;j<180;j++){
        let u=j%2?12+rnd()*220:650+rnd()*184,v=j%2?100+u*.3:112
        v+=rnd()*66-33
        o('#273861',u,v,1+rnd()*8,1+rnd()*4,.08+rnd()*.13,-.35+rnd())
      }
      light(727,117,52,38,55,.92);light(167,142,80,36,57,.96)
      light(76,204,72,32,50,.72);light(521,89,41,33,29,.86)
    })
  })
}

module.exports={westGate,secondHall}
