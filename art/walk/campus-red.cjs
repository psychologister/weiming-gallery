'use strict'
const {elevation}=require('./campus.cjs')

// 燕园未名湖北岸，德斋、才斋一组。取朝湖山面，后排附楼只露出中央一角。
// 参照北京大学房地产管理部《德才均备斋》实景及形制说明。
// https://fdcb.pku.edu.cn/yyww/wwxx/82e220f0dcec490a85efc08fd8b140c0.htm
// https://fdcb.pku.edu.cn/images/2025-08/1f0b7ca9e06a4d299eac8f4e65b95195.jpg
function redResidence(C,x,baseY,width=320,east=false){
  elevation(C,x,baseY,width,320,264,({r,f,l,o,m,g,box,group,rnd,light,noise})=>{
    C.translate(160,0)
    if(east)for(let i=0;i<173;i++)rnd()
    const dark='#38324b',plum='#663449',wood='#9c4242',brick='#bd5140',
          gilt='#f3b066',edge='#ffd498',blue='#37526a',stone='#a38e94'
    const pair=fn=>{for(let s of [-1,1])group(()=>{C.scale(s,1);fn()})}
    const bay=[-101,-54,0,54,101],pillars=[-122,-80,-28,28,80,122]
    // Recessed back wall and the staggered light of the two floors.
    const wall=box(-124,99,248,152)
    f(g(-126,205,113,141,'#997781','#c69886','#e4bc95'),wall)
    for(let y of [126,202])for(let [i,a] of bay.entries()){
      const h=i===2?48:35, w=i===2?32:i%2?26:17
      const lit=(i+(east?2:0)+(y>150?1:0))%4===0
      r('#864453',a-w/2-2,y-2,w+4,h+4)
      r(plum,a-w/2,y,w,h)
      r(lit?g(a,y,a,y+h,'#e88b51','#ffdda0','#ec9861'):g(a,y,a,y+h,'#533d56','#706079','#524253'),a-w/2+2,y+2,w-4,h-4)
      if(lit)r('#ffe7a6',a-w/2+3,y+4,w*.35,h*.48,.6)
      r(plum,a-w/2,y+11,w,2.3)
      r(plum,a-1,y,2,h)
      r('#d97957',a+1,y+12,.8,h-13,.48)
      if(w>25)for(let d of [-.24,.24])r(wood,a+d*w,y+1,1.15,10)
      if(i===2){
        r('#6d3548',a-w/2,y+31,w,h-31)
        for(let z of [-14,1])r(wood,z,y+33,13,h-37)
        o(gilt,a+2,y+29,1,1);o(gilt,a-2,y+29,1,1)
      }else r(edge,a-w/2-3,y+h+2,w+6,1.4,.6)
    }
    m(wall,()=>{
      r(g(0,105,0,159,'#332a49','#55405e00'),-124,105,248,53,.89)
      r(g(0,190,0,229,'#392944','#52436000'),-124,190,248,37,.84)
      for(let a of pillars){
        f('#4c364f',`M${a-4} 119h12l-29 58h-13ZM${a-4} 194h11l-24 55h-12Z`,.26)
      }
      light(east?-32:57,144,31,22,12,.68)
      light(east?97:-43,225,31,18,11,.82)
    })
    // Stone sill and the front steps.
    r('#7f677b',-133,248,266,13)
    r('#e9b790',-135,247,270,3)
    for(let i=-5;i<5;i++)r(stone,26.1*i,250,25,8,.7)
    for(let j=0;j<4;j++){
      const w=30+3*j
      r('#91757c',-w,248+4*j,w*2,4)
      r('#edbd90',-w,248+4*j,w*2,1.5)
    }
    // The main gable has a small, shaded window between painted panels.
    f('#71394a','M-127 95Q-55 71 0 9Q55 71 127 95Z')
    f(g(-61,81,50,36,'#913f43','#da6945','#a43f38'),'M-101 84Q-52 68 0 15Q52 68 101 84Z')
    f('#95373b','M-39 52L0 20L39 52Z')
    pair(()=>{
      f(gilt,'M2 45Q3 39 14 38L8 35L13 34L3 25Q7 34 1 33Z M4 46Q21 36 29 48L22 46L19 49L16 46L5 49Z')
      l('#ffca76','M4 50L25 50M0 24L33 51',1)
      r('#9b463e',13,53,18,23)
      l(gilt,'M15 71V54H29V70ZM18 57L25 58L22 65L17 63L20 59M27 67L22 69L24 63L28 65Z',1.45)
      r('#753b49',33,52,5,26)
      r(gilt,35,57,.9,19,.85)
      l('#632940','M1 15Q50 68 116 85',6)
      l('#d78254','M1 15Q50 67 116 84',1.6)
    })
    r('#542e42',-14,52,28,21)
    r('#797788',-11,55,22,17)
    for(let x=-11;x<=11;x+=5.5)r('#663145',x-.8,54,1.6,18)
    r('#562e46',-13,61,26,1.3)
    r('#ffc887',-14,51,28,1.2,.84)
    pair(()=>{
      // Grey ridge tiles, curved eave line and the tiny ridge ornaments.
      l('#644757','M0 11Q57 72 125 80',9)
      l('#898199','M0 9Q57 70 125 78',6.9)
      l('#efc39b','M0 7Q57 68 125 76',2)
      for(let i=0;i<21;i++){
        let k=i/21
        o(i%3?'#c9957f':'#ecba93',114*k+11*k*k,13+122*k-53*k*k,1.84,1.71,.88)
      }
      f('#50445e','M1 12L0 3L4 1L7 0L7 5L4 6L8 14Z')
      l('#e3b794','M1 3L7 0L7 3',1.6)
    })
    // Two courses of painted beams are separated by the upper gallery.
    for(let y of [111,182]){
      r(dark,-128,y-2,256,16)
      for(let i=0;i<5;i++){
        let u=pillars[i],w=pillars[i+1]-u
        r(blue,u+5,y,w-10,11)
        r('#6c9b99',u+6,y+2,w-12,7)
        r('#435b70',u+9,y+3,w-18,5)
        r('#b8c7ae',u+13,y+4,w-26,3)
        o('#66968c',u+w*.5,y+5,4,3.7)
        o(gilt,u+w*.5,y+5,1.7,1.6)
        for(let d of [-1,1]){
          let j=d<0?u+5:u+w-5
          l('#ffcc86',`M${j} ${y+2}l${d*-7} 4 ${d*7} 4`,.95,.88)
          f(blue,`M${j} ${y+12}h${-d*13}l${d*4} 4h${d*4}l${d*4} 5Z`)
          l('#9cb0a4',`M${j} ${y+19}l${-d*4} -5h${-d*5}`,1.2,.76)
        }
      }
      r('#d99c75',-127,y+11,254,1.5)
    }
    r(plum,-126,159,252,23,.67)
    for(let i=0;i<5;i++){
      let u=pillars[i],w=pillars[i+1]-u
      for(let k=0;k<3;k++){
        let a=u+6+k*(w-12)/3
        r(wood,a,166,(w-12)/3-1,13)
        r('#da7652',a+1,166,(w-12)/3-3,1.5)
        r('#e08e68',a,161,1.45,17)
      }
    }
    for(let y of [158,178]){
      r('#853847',-127,y,254,4)
      r('#ec915f',-127,y,254,1.65)
      r(edge,-102,y,105,.86)
    }
    for(let a of pillars){
      r(g(a-5,0,a+5,0,'#7b3645','#c1513f','#a13535','#632b3e'),a-5,113,10,130)
      r('#f18c58',a-3,133,1.45,41,.75)
      r('#f9a662',a-3,211,1.4,28,.77)
      for(let y of [112,183]){
        r(dark,a-6,y,12,12)
        r('#487883',a-5,y,10,11)
        r('#8db0a0',a-3.5,y+1,7,7)
        r(blue,a-2.5,y+2,5,5)
        r(gilt,a-4,y+10,8,1.4)
      }
      r(stone,a-6,242,12,6)
      r(edge,a-6,241,12,2)
    }
    r('#d6b68d',-.7,126,1.4,9)
    o('#f5c67d',0,136,5,5);o('#ffedb7',-.4,135,4.1,4.1)
    o('#ffbd74',0,136,10,10,.13)
    const roof='M-158 82Q-123 89 -91 70H91Q123 89 158 82L146 103Q135 109 108 110H-108Q-135 109 -146 103Z'
    f('#56364f','M-159 82L-148 105L-125 115H125L148 105L159 82Z')
    f(g(0,70,0,110,'#988698','#7d7187','#4b4866'),roof)
    m(roof,()=>{
      for(let i=-23;i<=23;i++){
        const y=70+(Math.abs(i)>16?(Math.abs(i)-16)*1.5:0)
        const u=i*6.64
        l('#424065',`M${u*.82} ${y}L${u} 110`,2,.76)
        l('#c4a6a0',`M${u*.82+1} ${y}L${u+1} 110`,1,.82)
      }
      light(east?-43:66,85,69,21,28,.73)
    })
    r('#edaa81',-92,69,184,2)
    l('#f9bd87','M-158 82Q-123 89 -91 70M91 70Q123 89 158 82',1.7)
    for(let j=-23;j<=23;j++){
      let y=109-.031*Math.max(0,Math.abs(j*6.35)-111)**1.6
      o('#e4ab7e',j*6.35,y,2.35,1.85)
      o('#79576b',j*6.35+.4,y+.6,1.75,1.2)
    }
    r(g(0,108,0,141,'#2e2443','#48244400'),-127,110,254,32,.72)
    m(box(-127,112,254,137),()=>{
      if(east)f('#3e3455','M-133 112H-43L-83 161L-50 157L-84 213L-31 219L-78 254H-134Z',.38)
      else f('#3e3357','M130 119L63 158L98 162L44 189L61 202L21 214L51 229L23 250H130Z',.42)
      light(east?56:-93,169,33,26,28,.95)
      light(east?-19:21,218,29,22,17,.43)
    })
    m(box(-127,106,254,141),()=>{
      // Dappled light links the piers to the timber gallery without flattening the recess.
      if(east){
        r(g(-112,159,124,208,'#474264c2','#4b32511f','#ffc8765f'),-128,106,256,141,.6)
        light(84,174,38,65,43,.69)
      }else{
        r(g(10,194,-126,140,'#3e354400','#ffc570aa'),-128,106,256,141,.37)
        light(-74,166,51,46,31,.79)
      }
      r(g(0,213,0,247,'#3f324c00','#41314980'),-128,213,256,34,.85)
    })
    noise(wall,-124,99,248,152,620)
  })
}
function campusRed(C,x,baseY,width=704){
  const s=width/736
  elevation(C,x,baseY-5*s,206*s,206,157,({r,f,l,g,light,box,m})=>{
    r('#766078',13,42,180,97)
    for(let i=0;i<5;i++){
      const u=20+i*35
      r('#a36563',u,48,25,81)
      r('#594761',u+3,59,19,65)
      r(i===2?'#ef9c63':'#b99798',u+4,61,17,16)
      r('#773950',u+12,60,1.6,33)
      r('#bf7b65',u,98,25,3)
      r('#ac514c',u-7,39,5,98)
    }
    r('#48405e',11,42,184,12)
    r('#8f9d9e',11,50,184,2)
    f(g(0,11,0,46,'#987782','#63566d','#443e60'),'M1 31Q32 38 48 6H158Q174 38 205 31L191 46H15Z')
    l('#daa583','M1 31Q32 38 48 6H158Q174 38 205 31',2)
    m('M1 31Q32 38 48 6H158Q174 38 205 31L191 46H15Z',()=>{
      for(let i=-18;i<=18;i++){
        l('#bba4a5',`M${103+i*4} 6L${103+i*5} 46`,.9,.36)
        l('#4b3c59',`M${105+i*4} 6L${105+i*5} 46`,1,.67)
      }
      light(117,20,52,19,19,.44)
    })
    r('#a4827e',45,3,116,4);r('#f8c790',45,3,116,1.4)
    r('#4d425d',14,43,178,5)
    r('#978287',0,129,206,25)
    for(let k=0;k<5;k++){
      r('#6f6478',0,129+k*5,206,4)
      r('#ddad87',0,129+k*5,206,1.5)
    }
    r(g(0,54,0,154,'#3d375ba8','#3735543b','#392f4eac'),14,54,178,100)
    m(box(12,40,180,91),()=>light(113,84,44,43,24,.38))
  })
  redResidence(C,x-208*s,baseY,320*s,false)
  redResidence(C,x+208*s,baseY,320*s,true)
}
module.exports={campusRed,redResidence}
