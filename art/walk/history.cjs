'use strict'
const {elevation}=require('./campus.cjs')

// 校史馆临荷花池一面。只有第一层露在地面以上，门与主阶偏左，
// 屋檐下的玻璃映出树梢。馆舍位置见 https://www.xsg.pku.edu.cn/about.html
// 柱廊与两端平台 https://www.xsg.pku.edu.cn/Uploads/Bdxsg/Picture/2019/12/12/s5df23776f075c.jpg
// 低位入口与石挡墙 https://jjgcb.pku.edu.cn/images/content/2018-05/20240427163030480699.jpg
// 正面、台阶与屋瓦参考 https://gs.ctrip.com/html5/you/sight/beijing1/132561.html
function historyMuseum(C,x,baseY,width=720){
 elevation(C,x,baseY,width,720,216,({r,f,l,o,m,g,box,rnd,noise,light,group})=>{
   const slate='#434866',ink='#343958'
   // Side landings extend past the columns. The white capstones step down to grade.
   for(const [a,w,b,h] of [[12,88,24,63],[638,67,681,51]]){
     r('#786e83',a,134,w,82)
     r(g(a,133,a,216,'#d1b293','#b0a29d','#867888'),a,133,w,81)
     r('#e9d2ac',a-3,131,w+5,3)
     for(let j=0;j<4;j++)r('#675f72',a,148+16*j,w,1,.31)
     r('#756a7d',b,216-h,33,h)
     r('#b1a09d',b,218-h,27,h-3)
     r('#f0d9b5',b-1,215-h,35,3)
   }
   // The sunken storeys are screened by the pale terrace.
   r(g(64,144,690,168,'#736f82','#bba397','#d4b494','#9a9095','#696b83'),60,136,607,80)
   for(let i=0;i<5;i++){
     const yy=137+i*16
     r('#594e69',60,yy,607,1,.21)
     for(let xx=67+i%2*23;xx<666;xx+=47){
       r('#574c66',xx,yy,1,16,.18)
       r(ink,xx,yy,Math.min(46,667-xx),15,rnd()*.055)
     }
   }
   r('#72627a',56,132,616,8)
   r('#f3d3a3',56,131,616,3)
   // The smaller, low entrance to the left is tucked behind the upper landing.
   r('#685e71',33,161,67,54)
   r(g(39,169,94,213,'#302f4b','#506275','#825e59'),37,168,57,47)
   for(const a of [38,55,72]){
     r('#3c4058',a,171,18,42)
     r(g(a,176,a,209,'#283950','#48586b','#936e67'),a+1,173,14,37)
     r('#cbb299',a+1,173,1,40)
     r('#d9bd90',a+12,186,1.4,11)
     r('#fde1a6',a+3,175,10,2,.42)
   }
   r('#4a465e',28,162,74,5)
   r('#69848a',26,158,79,5)
   r('#fbe3ba',26,157,79,1.75)
   for(const a of [30,51,73,94])l('#52566d',`M${a} 158v-4l6 4`,1.65)
   for(const a of [12,41,70,99]){
      r('#62888c',a,111,28,20,.32)
      r('#675f70',a-1,110,2.5,22)
      r('#ecdec3',a,110,1,21)
   }
   for(const a of [28,48,68,88]){
     r('#c8d9c6',a,114,2,15,.25)
   }
   r('#514c5e',10,110,99,2.8)
   r('#f7e5c2',10,109,99,1.3)
   r('#6a5b72',22,213,90,3);r('#e9d2b0',25,212,76,2)
   f('#5d4d65','M24 164L67 163L38 182H24Z',.38)
   r('#9e8990',101,135,1,17)
   r('#ecd2aa',101,136,1,14,.45)
   // Two flights of broad stone stairs. Long shadows cross several steps.
   const stairs=box(136,134,188,82)
   r(g(136,130,319,202,'#bba29a','#d5b799','#b1a398','#938995'),136,134,188,82)
   m(stairs,()=>{
     for(let j=0;j<16;j++){
       const v=134+j*5+(j>=9?2:0)
       r('#5d526b',136,v,188,1.7,.35)
       r('#ffe0aa',136,v+1.5,188,1.3,.53)
       for(let a=145+16*(j%2);a<326;a+=40)r('#675674',a,v,1,4,.22)
     }
     f(slate,'M136 128L157 135L167 158L162 173L177 184L174 193L212 217H136Z',.32)
     f(slate,'M327 143L321 153L303 162L304 169L292 170L283 181L315 192L275 200L244 217H335Z',.25)
     light(219,169,74,21,54,.8)
   })
   for(const a of [117,324]){
     r('#685e73',a-1,130,21,86)
     r(g(a,0,a+18,0,'#af9590','#e6c499','#b7a7a0'),a+1,130,17,86)
     r('#f9dbac',a-1,129,21,3)
     for(const y of [156,181,205])r('#8c7783',a+1,y,17,1,.67)
   }
   // A pair of thin silver rails catches the light at the outer step edges.
   for(const a of [141,317]){
     r('#655978',a-2,124,5,83,.52)
     r(g(a,0,a+3,0,'#fff5d5','#bec4be','#82798b'),a-1,123,4,83)
     o('#fff4d0',a+1,123,2.2,1.6)
     for(const v of [145,177,203])r('#f0d8ac',a-1,v,4,1.8)
   }
   // Glass is continuous beneath the roof; the reflections ignore panel joints.
   const wall=box(83,63,574,70)
   r(g(0,65,0,133,'#373950','#5d7583','#3f555f'),83,63,574,70)
   r('#3f4055',15,66,688,4)
   for(const a of [31,687]){
     r('#796274',a,69,1.4,5)
     o('#ffe3ad',a+.7,74.5,3,2.4,.88)
   }
   r(g(0,62,0,134,'#32425f','#607a8a','#91a7a1','#566a78'),105,63,532,70)
   m(wall,()=>{
     r(g(322,81,646,110,'#dcc196','#ede4bd','#94b2ae','#7587a1','#4b557e'),329,63,311,70)
     for(let k=0;k<8;k++){
       let a=k*77+96
       r('#fff0bb',a,65,7,68,.55)
       r('#233e55',a+6,65,4,68,.18)
     }
     for(const [a,y,w,h] of [[137,111,62,30],[254,122,60,36],[471,121,68,22],[560,105,43,38],[630,81,68,50]]){
       f('#37516a',`M${a-5} 140l7 -51 1 26 17 -14 -16 19v22Z`,.74)
       for(let j=0;j<86;j++){
         const t=rnd()*Math.PI*2,q=Math.sqrt(rnd()),u=a+Math.cos(t)*q*w,v=y+Math.sin(t)*q*h
         o(j%3===1?'#2e5164':'#546878',u,v,3+rnd()*14,2+rnd()*9,.22+rnd()*.44,-.2)
         if(j%3===0)o('#e1ae82',u,v-7,1+rnd()*5,1+rnd()*3,.45,-.4)
       }
     }
     f('#edf5d2','M343 62L398 63L367 133H315ZM406 62H415L384 134H375ZM604 62H655L622 134H572Z',.20)
     r(g(0,63,0,93,'#343958','#34395800'),83,63,573,31,.65)
     f('#284359','M605 136L575 93L578 84L564 87L517 66L559 89L522 97L554 95L577 103L590 128L586 133ZM129 133L156 116L173 94L144 117L111 116L135 120L113 132Z',.47)
     for(const a of [117,191,269,313,415,429,443,528,583,602]){
       o('#ffbe81',a,95,1.6,1.22,.98)
       o('#fff1aa',a,95,3.8,2.8,.21)
     }
     for(const a of [105,131,156,181,206,230,254,279,304,329,370,411,452,493,534,575,616,636]){
       r('#2e4058',a-1,63,2.5,70,.77)
       r('#efdfb3',a,65,1.3,67,.86)
     }
     for(const a of [180,278]){
       r('#37495a',a-31,89,62,44,.32)
       r('#f4d49d',a-17,114,34,1.6,.77)
       for(const t of [-3,3]){
         r('#374052',a+t-1,103,2.6,13)
         r('#fff1bf',a+t,104,1.4,11)
       }
     }
     r('#2b3e56',103,88,534,2,.78)
     r('#f2dba4',103,88,534,1,.72)
     light(384,106,58,24,39,.85);light(506,98,22,24,13,.86)
   })
   // Repeated pale pillars continue across the return on the right.
   for(const a of [68,222,367,509,649]){
     const w=a===222?13:19
     r(g(a,0,a+w,0,'#a79082','#e2c49c','#bfa599','#716474'),a,61,w,72)
     r(g(a,64,a,94,'#393955','#403c6200'),a,63,w,31,.76)
     r('#f4d7a8',a+4,95,1.6,37,.85)
     r('#76657c',a-1,130,w+2,3)
     r('#d6bf9d',a-1,129,w+2,1.5)
   }
   // 金属馆名字样使用小幅手绘线条，避免运行时系统字体差异。
   r(g(0,65,0,89,'#384c61','#4d6a6d','#718584'),105,64,224,24)
   r('#f1d298',105,87,224,1.25,.8)
   const letters=[
     'M8 2L7 18M2 8L7 7M2 15L7 12M12 2L11 14Q11 19 18 16L18 12M12 10L18 5',
     'M9 1L11 3M2 6L18 4M5 8L6 12L14 11L15 7L5 8M10 12V18L7 17M6 14L3 17M14 13L18 16',
     'M2 9L18 6M11 1Q11 13 2 18M11 8L17 16L19 16',
     'M4 3L6 6M9 2L10 5M16 2L13 6M3 7L2 11M3 8L18 6L16 10M6 10L13 9L10 12Q13 19 7 17M2 14L18 12',
     'M1 7L7 5M5 2L4 18M5 7L1 14M5 9L7 11M12 2L13 4M8 7L18 5M11 8L8 11M15 8L18 10M15 11Q13 16 8 18M10 11Q13 16 18 17',
     'M4 6L5 11L15 10L16 5L4 6M10 1Q12 17 2 18M6 12Q11 17 19 17',
     'M5 1L1 8M4 5L8 4L7 8M5 8L4 17L8 14M12 1L14 3M10 4L9 7M10 5L19 4L18 7M11 7L11 17H17V13H11M11 8L16 7V10L11 11'
   ]
   letters.forEach((d,i)=>group(()=>{
     C.translate(133+i*25,67);C.scale(.94,.95)
     l('#2e3343',d,3.3,.73);C.translate(-.6,-.8)
     l('#cf945f',d,2.75);l('#ffe8a4',d,1.65)
   }))
   // A shallow grey glazed roof with a straight lower edge and no ridge ornaments.
   const roof='M2 55L173 4H547L718 55Z'
   r(g(0,53,0,69,'#eccfa8','#b6a7a5','#827384'),4,54,712,12)
   r('#ffdeac',4,55,712,2.6)
   r('#4a455f',9,65,702,2)
   for(let j=1;j<22;j++)r('#706078',j*32,57,1,8,.58)
   f(g(0,5,0,55,'#706d84','#575b73','#434e69','#576580'),roof)
   m(roof,()=>{
     f('#343c5b','M550 3L600 55H724Z',.43)
     f('#e0a97e','M173 4L139 55H0Z',.25)
     for(let a=3;a<=719;a+=5){
       r('#333e5c',a-1.3,3,2.65,53,.58)
       r('#c5b4ab',a-1.98,3,1.36,53,.35+rnd()*.32)
     }
     f('#323d5c','M72 9L149 17L176 32L205 33L201 41L274 39L238 54H37ZM717 25L590 29L554 40L490 35L511 43L482 49L431 56H718Z',.33)
     light(300,31,112,24,92,.64);light(165,44,56,14,44,.62)
   })
   m(roof,()=>{
     for(let i=0;i<28;i++){
       let a=4+5*Math.floor(rnd()*142)
       r('#fcdaaa',a,12+rnd()*32,1.36,3+rnd()*8,rnd()*.45)
     }
   })
   noise(roof,3,3,714,54,440)
   l('#53516a','M2 54L173 4H547L718 54',4)
   l('#e9c299','M2 53L173 3H547L718 53',1.8)
   r('#f8d29d',170,1.4,380,1.5,.92)
   for(const a of [173,547]){
     r('#595670',a-3,0,6,5);r('#f7d39e',a-3,0,6,1.33)
   }
   r('#373a58',3,53,714,3.2)
   for(let a=5;a<718;a+=5){
     o('#a7a0a2',a,54.3,2,1.8,.85)
     o('#534e61',a+.6,54.8,1.25,1.25,.95)
   }
   // On the long glass side a low pine and a copper-leaved maple break the
   // reflection, while the smaller clipped shrubs tuck into the stepped planter.
   const crown=(x,y,w,h,palette)=>{
     const [dark,base,sun,spark]=palette
     o(dark,x,y,w,h,.99,-.03)
     for(let i=0;i<44;i++){
       const t=rnd()*Math.PI*2,k=Math.sqrt(rnd())
       const u=x+Math.cos(t)*k*w,v=y+Math.sin(t)*k*h
       const a=2+rnd()*w*.27,b=1+rnd()*h*.44
       o(v>y+1?dark:base,u,v,a,b,.94,-.36)
       if(v<y+1){
         o(sun,u-a*.34,v-b*.48,a*.8,b*.55,.69,-.24)
         o(spark,u-a*.58,v-b*.7,.8+rnd()*2,.7+rnd()*1.2,.86,-.49)
       }
     }
   }
   const pine=['#294755','#375a56','#728455','#d1c578']
   const azalea=['#384e54','#546c50','#99a555','#f6d679']
   const maple=['#553b4d','#794852','#b35c4e','#feae69']
   const trunk='M447 165Q426 128 451 106M442 135L406 116M436 144L470 119 M592 159L585 109L565 96M587 121L611 100'
   l('#393747',trunk,5)
   l('#8b665c',trunk,1.8)
   for(const [a,v,w,h] of [[408,119,26,8],[447,110,24,10],[464,123,27,9],[434,132,34,9]])crown(a,v,w,h,pine)
   for(const [a,v,w,h] of [[563,95,21,14],[593,83,25,12],[606,99,24,13],[575,104,24,10]])crown(a,v,w,h,maple)
   for(const [a,v,w,h] of [[396,148,26,19],[483,151,22,16],[528,147,25,24],[618,143,28,25],[661,151,23,17]])crown(a,v,w,h,azalea)
   // A low strip of clipped plants runs along the stone terrace.
   for(const [a,w,h] of [[344,82,27],[428,125,20],[553,117,28]]){
     r('#9f8b91',a,170,w,20);r('#ead0a6',a,169,w,3)
     for(let j=0;j<Math.ceil(w/3);j++){
       let u=a+rnd()*w,v=172-h*(.3+.52*Math.sin((u-a)/w*Math.PI)+.28*rnd())
       o('#314d58',u,v+(174-v)/2,9,(174-v)/2,1)
       o('#506655',u,v+4,10,7,.99,-.19)
       for(let i=0;i<9;i++)o(i%2?'#c5945e':'#e8cb79',u+rnd()*15-8,v+rnd()*8-4,2.4,1+rnd()*1.2,.27+rnd()*.32,-.4)
     }
     m(box(a,143,w,29),()=>{
       for(let k=0;k<100;k++){
         let u=a+w*rnd(),v=151+22*rnd()
         o(k%3===0?'#263757':'#87925b',u,v,1.5+rnd()*5,1+rnd()*2,.25*rnd(),-.32)
       }
     })
     r('#e4c196',a,172,w,2)
     for(let k=0;k<w;k+=6){
       let t=2+8*Math.sin(k*.25)**2*rnd()
       for(let v=t;v>0;v-=2.2){
         o(v<5?'#40565a':'#495e54',a+k+rnd()*3,170+v,2+rnd()*3,1.2+rnd()*1.9,.91,-.3)
       }
     }
   }
   // The right-hand return has a shallow lower retaining wall.
   for(let a=345;a<=670;a+=48){
     r('#867284',a,175,1,15,.48)
     r('#e5c6ab',a+1,175,1,15,.32)
   }
   r('#675972',338,209,373,7,.7)
   r('#eac69e',340,208,373,2,.84)
   for(const v of [182,199])r('#6c5c75',671,v,42,1,.48)
   for(let a=346;a<710;a+=53)r('#474564',a,210,1,6,.44)
   m(box(60,180,607,36),()=>{
     f('#354261','M682 158L519 208L489 201L454 216L373 193L403 215L662 218ZM52 166L161 218H46Z',.33)
     light(371,202,63,14,38,.7)
     light(432,187,32,14,17,.92)
     for(let i=0;i<180;i++){
       let a=i%2?358+rnd()*265:91+rnd()*43
       o('#556876',a,184+rnd()*38,2+rnd()*7,1+rnd()*3,.05+rnd()*.16,-.23)
     }
   })
 })
}
module.exports={historyMuseum}
