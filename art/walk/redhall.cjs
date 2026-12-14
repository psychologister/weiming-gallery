'use strict'
const {elevation}=require('./campus.cjs')

// 五四大街 29 号，正立面参考北京市历史文化名城保护案例图册第 78 页。
// https://ghzrzyw.beijing.gov.cn/zhengwuxinxi/tzgg/sj/202207/P020220905553447226470.pdf#page=94
// The centre and the two projecting wings are read first. Thin window bars and
// tile courses dissolve at walking scale, leaving wider pools of sun and shade.
function redHall(C,x,baseY,width=744){
  elevation(C,x,baseY,width,760,236,({r,f,l,o,m,g,box,group,rnd,light,noise})=>{
    C.translate(380,0)
    const pair=fn=>{for(const s of [-1,1])group(()=>{C.scale(s,1);fn(s)})}
    const ink='#42394c', slate='#6c6070', stone='#b29d94', cream='#ffe4b4'
    const wall=box(-371,74,742,104), foundation=box(-371,178,742,56)
    f(g(-222,167,188,67,'#99585d','#c56b5c','#dc8666','#bd6355'),wall)
    f(g(-210,203,180,169,'#7e7783','#b0a19b','#c6b5a5'),foundation)
    // Three shallow projections. Broad limestone joints distinguish the plinth.
    pair(()=>{
      r('#944e55',69,78,204,100,.38)
      r('#6e4257',69,78,5,100,.36)
      r('#f9b887',273,78,2,104,.73)
      r('#513c55',268,78,5,100,.33)
      r('#877e85',70,182,203,52,.35)
      for(let i=0;i<9;i++){
        r('#504761',0,182+i*6,371,1,.34)
        r('#eed1ac',0,183+i*6,371,.8,.27)
      }
      for(let z of [33,65,274,366]){
        r(stone,z-1,78,6,99)
        r(cream,z-1,80,1,97,.6)
        r(slate,z+4,78,2.2,99,.64)
        r('#e9c9a6',z-3,77,10,5)
        for(let k=0;k<12;k++)r('#825f68',z-1,84+8*k,5,.76,.37)
        r('#9f8f8d',z-1,181,6,51)
        r('#c4ad9a',z-2,213,8,3)
      }
      // Drainpipes run down the recessed faces.
      for(let z of [77,264]){
        r(ink,z-1,80,3.1,150,.33)
        r('#6c8785',z,80,1.7,144)
        r('#d8c9ac',z+.7,80,.8,141,.6)
      }
    })
    m(wall,()=>{
      for(let i=0;i<1380;i++){
        let a=3*Math.floor(rnd()*34),b=7*Math.floor(106*rnd())+(a%2?3.5:0)
        r(rnd()<.42?'#783e4c':'#f9c59f',b-371,76+a,6.4,2.7,.035+.15*rnd())
      }
      light(82,108,138,61,58,.92);light(-162,146,59,30,52,1)
    })
    for(let [h,a,t] of [[112,.54,1],[145,.49,1],[178,1,4],[214,.86,2],[233,.91,2]]){
      r('#56475b',-372,h,744,t+1,a*.67)
      r('#d5b59f',-374,h-1,748,t,a)
      r(cream,-374,h-1,748,1,a*.54)
    }

    // Skylight at the top and a broken line of reflected trees at the foot.
    const pane=(u,y,w,h,lit)=>{
      r(ink,u-1,y-1,w+2,h+2,.84)
      r(lit?g(u,y,u,y+h,'#ffdd9d','#e6ab7b','#9f6e6d'):
        g(u,y,u+w*.45,y+h,'#68738b','#8ba4ab','#47586f'),u,y,w,h,.8)
      r('#333955',u,y,w,2.5,.38)
      r(cream,u+1,y+1,w*.42,h*.29,lit?.72:rnd()*.5)
      r('#594058',u+w/2-.69,y,1.38,h,.97)
      r('#594058',u,y+h*.36,w,1.18,.94)
      r('#ffdb9d',u-.5,y+1,.9,h-1,.48)
      r('#314363',u,y+h*.59,w,h*.41,.1+.28*rnd())
    }
    const window=(a,y)=>{
      const u=a-6.4
      r('#763f4c',u-3,y-3,18.7,28,.64)
      r(stone,u-2,y-2,16.8,24)
      r('#85696b',u-2,y-1,16,3)
      r('#dab69b',u-3,y-3,18.7,2)
      r('#84626c',u-3,y+23,19,2.1)
      r('#e9cca9',u-3,y+21.6,19,2)
      r(cream,u-2,y+21.4,14,.85,.7)
      pane(u+.8,y+.4,11.2,20.6,rnd()<.086)
    }
    for(let s of [-1,1])for(let i=0;i<10;i++){
      const a=s*(50+i*33.2)
      for(let y of [85,118,151,187])window(a,y)
      r('#d3b69e',a-7,218,14,13)
      r(ink,a-6,219,12,11,.79)
      r('#987576',a-.5,219,1,11)
      r('#caa893',a-6,224,12,.7,.65)
    }
    // Roof and small dormers. Use broken marks rather than outlining every tile.
    const roof='M-380 76L-309 35H309L380 76Z'
    f(g(0,35,4,77,'#dc9070','#b55d56','#884555'),roof)
    m(roof,()=>{
      for(let i=0;i<12;i++){
        const y=37+3.38*i
        r('#ffbf8c',-380,y,760,.7,.46)
        r('#6c394f',-380,y+.9,760,.96,.42)
        for(let j=0;j<54;j++)r(j%2?'#ffe8bd':'#612f4b',-380+rnd()*760,y,1+rnd()*10,1+rnd()*2,rnd()*.27)
      }
      pair(()=>{
        f('#71506a','M308 34L262 76H382Z',.33)
        l('#f5be96','M308 35L262 75M308 35L380 77',1.5,.88)
      })
      light(116,53,127,34,65,.74)
    })
    noise(roof,-380,35,760,42,850)
    r('#ffd29e',-310,34,620,2)
    r('#523547',-376,76,752,4)
    r('#f1a87a',-380,74,760,1.6)
    r(g(0,77,0,101,'#3a3047','#44345200'),-371,77,742,24,.79)
    for(let a=-368;a<=368;a+=8)r('#7b4d5b',a,76,3,4,.83)
    pair(()=>{
      f('#905462','M29 54H49L42 39H29Z')
      r('#e2af98',28,25,10,24)
      r('#927785',29,29,4,16)
      r(stone,26,23,14,4);r(cream,26,23,14,1.6)
      r('#734c59',25,27,15,1.3)
      f('#7e4858','M135 47H154L160 61H132Z')
      r('#ae6b64',134,47,18,12)
      r('#5b4457',137,48,12,6)
      r('#eda77e',132,45,22,3)
      r(cream,132,45,22,1.3,.74)
      r('#ffbd89',135,56,15,1)
    })
    // The shallow stone pediment rests on broad piers and a carved balustrade.
    r('#775364',-37,70,74,109)
    r('#dca286',-34,68,68,110)
    for(let i=0;i<3;i++){
      const y=83+i*32
      r('#75505d',-22,y-3,44,29)
      r('#c5ab9b',-21,y-3,42,26)
      for(let j=-1;j<=1;j++){
        let w=j===0?14:8
        pane(j*14-w/2,y,w,21,i===1&&j!==0)
      }
      r('#efcaa6',-23,y+22,46,2)
    }
    pair(()=>{
      r('#af9993',21,70,10,108)
      r('#ddbe9e',23,71,6,100)
      r(stone,20,72,13,7);r(cream,19,78,15,1.7)
      r('#e6b395',19,163,14,10)
      r('#a68180',25,81,1.1,79)
      r('#856572',31,78,3,86)
      r('#64435c',32,78,4,99,.42)
    })
    f('#5d4055','M-66 65H-33L0 45L33 65H66L67 73H30L0 57L-30 73H-66Z')
    f('#c57763','M-28 72L0 52L28 72V81H-28Z')
    f('#884757','M-22 71L0 57L22 71Z')
    f('#ebbb97','M-31 72L0 52L31 72H24L0 58L-24 72Z')
    l('#f9cb9a','M-66 65H-33L0 44L33 65H66',2)
    l('#45394c','M-38 74L0 49L38 74',3)
    r('#a47873',-24,72,48,5)
    r(cream,-24,72,48,1.3)
    f('#685569','M-8 82Q0 66 8 82Z')
    o('#ae9b93',0,65,2.65,2.65)
    r('#6d5768',-31,165,62,14)
    for(let j=-7;j<=7;j++){
      const a=j*4
      r('#e6c5a4',a-1,166,2,9)
      o('#ccbca8',a,170,1.55,1.82)
    }
    r('#f3d7ad',-31,165,62,2)
    r('#baa59a',-32,174,64,6)
    r(cream,-34,174,68,1.5)
    r('#655262',-34,180,68,4)
    r('#473a4d',-28,184,56,45)
    r('#9c797a',-17,191,34,40)
    r('#4a3949',-15,193,30,37)
    for(let a of [-10,0,10])pane(a-4,196,8,22,a===0)
    pair(()=>{
      for(let u of [20,29]){
        r('#907980',u-3,185,7,42)
        r('#ccb9a7',u-2,187,3.6,39)
        r(cream,u-2,202,.97,23,.62)
        r(stone,u-4,185,9,4);r('#e5c69f',u-4,185,9,1)
        r('#a18d88',u-4,223,9,6);r('#f1d2ab',u-4,222,9,2)
      }
    })
    for(let j=0;j<3;j++){
      const a=36+j*2.9
      r('#857380',-a,227+j*3,a*2,3)
      r('#dfcbb0',-a,227+j*3,a*2,1)
    }
    // One sweeping shadow connects the wall, glass and masonry.
    m(box(-371,78,742,155),()=>{
      r(g(-338,168,318,77,'#30375ded','#44375e1f','#ffe19624','#43567897'),-371,78,742,155,.54)
      f('#344567','M-376 76H-145L-207 107L-171 104L-182 119L-223 127L-214 154L-142 140L-126 151L-117 148L-93 171L-81 165L-112 195L-63 189L-41 218L-81 232H-376Z',.31)
      f('#3c4566','M376 96L308 91L311 107L238 117L248 136L193 148L205 161L136 189L157 196L123 200L110 236H376Z',.33)
      light(-127,104,53,37,31,.86);light(131,160,58,28,52,.95)
      light(-46,205,46,25,23,.53);light(202,97,42,24,38,.84)
      r(g(0,205,0,234,'#31496200','#364b68'),-371,205,742,29,.4)
    })
    noise(wall,-371,78,742,100,980)
    // A tiny flag above the pediment finishes the silhouette.
    r('#716276',-.83,2,1.66,44)
    r('#f7d79e',-.77,2,.76,42)
    o('#ffcf8d',0,1.5,1.46,1.46)
    f('#c93e3c','M1 4Q8 1 16 5T30 5V21Q24 24 16 20T1 20Z')
    f('#a9384b','M12 3L20 6L17 20L11 18Z',.57)
    function star(a,b,radius){
      let path=''
      for(let j=0;j<10;j++){
        const ang=j*Math.PI/5,reach=radius*(j%2?.4:1)
        path+=(j?'L':'M')+(a+Math.sin(ang)*reach)+' '+(b-Math.cos(ang)*reach)
      }
      f('#ffcf65',path+'Z')
    }
    star(5.6,7.9,2.7)
    for(let [a,b] of [[10,5],[11.6,7],[11.6,10],[10,12]])star(a,b,1)
  })
}
module.exports={redHall}
