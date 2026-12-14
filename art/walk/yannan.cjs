'use strict'
const {elevation}=require('./campus.cjs')

// 燕南园 66 号。灰砖三拱、四扇分格木窗、暗绿落水管、红底圆号牌。
// https://newsen.pku.edu.cn/news_events/news/campus/14175.html
// https://zwb.pku.edu.cn/zwdt/xwdt/50120zwb375710.htm
// Courtyard parasol, hydrangeas and doorway spacing from the garden view:
// https://www.chinawriter.com.cn/n1/2024/0109/c404063-40155185.html
function yannanHome(C,x,baseY,width=590){
  elevation(C,x,baseY,width,632,306,({r,f,l,o,m,g,box,group,rnd,light,noise})=>{
    const ink='#34364a', cream='#ffe7b0', red='#9e433d', sage='#397665'
    const pick=a=>a[Math.floor(rnd()*a.length)]
    const stone=g(156,92,472,211,'#716f7c','#ad9e94','#d1bc9b','#b9aa94')
    const bricks=(d,x,y,w,h,n)=>{
      noise(d,x,y,w,h,n)
      m(d,()=>{
        for(let j=0;j<h/4;j++){
          r(ink,x,y+j*4,w,.59,.25)
          for(let i=x-5*(j%2);i<x+w;i+=10){
            if(rnd()>.6)r(ink,i,y+j*4,.7,4,.14)
            if(rnd()>.6)r(rnd()<.6?cream:ink,i+.5,y+j*4+.5,9,3.4,.11*rnd())
          }
        }
      })
    }
    // The low roof belongs to the neighbouring yard. Let foliage pass
    // through the lattice, preserving the space beside the house.
    const annex='M8 211L48 174L174 168V214Z'
    r('#777985',16,210,157,81)
    f(g(20,184,80,229,'#676979','#9c938a','#696476'),annex)
    m(annex,()=>{ for(let i=0;i<39;i++)l('#c6b79f',`M${i*5} 213l11 -44`,1.15,.45) })
    r('#3b3f4e',10,210,160,5)
    r('#5b7870',7,207,165,5)
    r('#383a4b',23,225,52,45)
    for(let i=0;i<5;i++)r('#805256',24+i*12,224,3,48)
    const screen=box(489,227,133,66)
    m(screen,()=>{
      for(let i=-10;i<22;i++)for(const d of [-1,1])l('#6d6056',`M${482+i*10} 227l${d*66} 66`,2.1)
    })
    for(let i=0;i<3;i++)r('#574c4d',488+i*66,224,5,67)
    r('#574c4d',486,225,143,6);r('#b99d70',485,225,143,1.8)

    const facade=box(146,50,340,238)
    f(stone,facade)
    bricks(facade,146,50,340,238,752)
    r('#444051',146,153,340,3,.65)
    r('#625d61',146,156,340,8,.36)
    for(let i=0;i<84;i++)r('#5b4d4c',147+4*i,156,.9,8,.4)
    r('#f3d29f',146,164,340,1,.76)
    r('#846b60',146,165,340,1,.42)

    // The shallow barrel arches are cut by an identical elliptical crown.
    // Their reveals and keystones take the late light from the right.
    for(let u of [210,316,422])group(()=>{
      C.translate(u,0)
      const inner='M-40 282V207C-40 171 40 171 40 207V282Z'
      const outer='M-51 207C-51 157 51 157 51 207Z'
      f(g(-45,204,37,171,'#856f69','#e6c89b','#b8a591'),outer)
      m(outer,()=>{
        for(let i=0;i<=24;i++){
          const a=i*Math.PI/24
          l('#624f53',`M0 207L${55*Math.cos(a)} ${207-42*Math.sin(a)}`,1,.39)
        }
      })
      f(g(0,188,24,277,'#564459','#b7a196','#cebc9f'),inner)
      m(inner,()=>{
        r(ink,-40,205,6,78,.42)
        f('#ffe1a1','M-34 211L37 189V272L-34 296Z',.56)
        const z=u===316?5:u===210?1:-3
        r('#482d3d',-30+z,209,60,74)
        r('#ac4d3d',-28+z,210,56,72)
        for(let j of [-1,1]){
          const x=z+j*13-10
          r(ink,x-1,214,22,55)
          r(u===316?g(x,215,x+15,265,'#ffca78','#e89351','#a55344'):
            g(x,222,x+13,263,'#495169','#2b3446','#676978'),x,215,20,52)
          r(cream,x+1,216,3,51,u===316?.5:.18)
          r(red,x,229,20,2)
          r('#54404b',x,273,20,2,.45)
          o(cream,z+4.1*j,248,1.2,1.55,.9)
        }
        f(ink,'M-40 181L40 165L40 207L12 207L-40 246Z',.23)
        if(u===316)light(2,233,43,43,18,.87)
      })
      l('#775757','M-40 281V207C-40 171 40 171 40 207V281',1.7,.88)
      for(const d of [-1,1]){
        r('#766468',53*d-12,207,24,6)
        r('#e5c79d',53*d-13,207,26,2.1)
        r('#715865',53*d-12,213,24,5,.38)
        r('#f3cf87',53*d+10,213,2.1,66,.55)
      }
    })
    r('#746673',146,280,340,13)
    for(let j=0;j<4;j++){
      const w=52+j*7,k=282+j*6
      r('#716171',316-w,k,w*2,6)
      r('#debf92',316-w,k,w*2,3)
      r(cream,316-w,k,w*1.3,.95)
    }

    for(let u of [205,256,376,427])group(()=>{
      C.translate(u,0)
      r('#594553',-17,78,34,53)
      r('#ad463b',-15,79,30,52)
      r(ink,-12,81,24,47)
      r(g(-10,82,4,129,'#535771','#7b939b','#43445a'),-10.5,82,21,45)
      f('#edf6cc','M-10 82L8 82L-10 109Z',.32)
      if(u===205||u===376)f('#273649','M-10 123L-10 114L0 116L1 112L11 109V128H-10Z',.72)
      else f('#324463','M-10 109L-6 126L1 117L4 120L11 115V128H-10Z',.49)
      for(let j=0;j<2;j++)r('#783c45',-4.1+j*7.4,81,1.6,17)
      r('#983d3e',-12,98,24,3.7)
      r('#9b3f3e',-12,90,24,1.3)
      r('#f3bd86',-13,102,25,1,.71)
      r('#f4bc8a',13,80,1,49,.83)
      r('#675260',-19,132,37,4)
      r('#efd0a3',-19,130,38,2.9)
      r('#665466',-17,136,35,2,.38)
    })
    o('#6a4949',315,110,13.3,13.3,.79)
    o('#b9342e',316,108,13,13)
    o('#d54435',317,106,11.5,10.8,.87)
    for(let j of [309,317])group(()=>{
      C.translate(j,103)
      l('#fff1d9','M6 0C-.25 -.15 -1 10 3.1 10C7 10 6.9 3.6 3.8 3.6Q1.6 3.6 .84 6.4',1.79)
    })

    // Branch shadows drift across more than one opening, kept below the
    // contrast of the timber window frames and the round enamel number.
    m(facade,()=>{
      f('#233354','M139 52H498V80L478 113L435 111L402 85L344 95L294 75L221 89L130 144Z',.33)
      f('#292c4e','M137 47L248 38L197 92L194 115L149 145L211 129L173 162L224 187L228 201L181 200L142 247Z',.34)
      f('#272e51','M493 145L427 180L460 178L433 202L457 217L389 239L436 251L414 288L496 286Z',.31)
      f('#ffde9a','M214 191L344 71L421 46L322 151L294 148L256 190Z',.14)
      for(const a of [[230,151,69,28],[416,144,76,49],[341,185,56,24],[188,234,47,26]])light(...a,76,.95)
    })
    for(let u of [147,485]){
      r('#354951',u-4,66,9,213)
      r(sage,u-3,67,6,211)
      r('#91ad83',u+.4,78,1.6,196)
      for(let j of [79,151,232])r('#344751',u-4,j,9,3)
      r('#386958',u-7,66,14,9)
      l(sage,`M${u} 69L${u+(u<200?-19:19)} 54`,5.8)
    }
    // Red clay roof tiles above a green gutter, as seen from the garden.
    const roof='M123 53L206 5H426L509 53Z'
    r('#432f44',134,53,364,11)
    for(let i=0;i<31;i++)r('#996053',138+11.7*i,54,4,10)
    f(g(150,45,458,15,'#594358','#9a5f57','#c47957','#97584d'),roof)
    m(roof,()=>{
      for(let j=0;j<10;j++){
        r('#432c3e',115,3+j*5,420,.92,.26)
        r('#ffc893',115,4+j*5,420,.7,.31)
      }
      for(let j=0;j<61;j++){
        l('#463448',`M${130+6.3*j} 53L${142+5.9*j} 5`,1.1,.17)
      }
      f(ink,'M118 1H285L246 19L210 23L193 43L127 52Z',.47)
      f('#41374c','M414 0L461 42L411 23L387 39L353 32L406 52H511L450 6Z',.28)
      light(351,31,75,22,35,.64)
    })
    l('#d59068','M124 53L206 5H426L508 53',3)
    r('#496f63',123,50,386,8)
    r('#93a27f',122,50,388,2)

    // Compact masses behind variegated leaves, then blue hydrangeas.
    function shrub(x,y,w,h){
      o('#2f5148',x,y-h*.42,w*.85,h*.48)
      for(let j=0;j<97;j++){
        const a=rnd()*6.28,s=Math.sqrt(rnd()),u=x+s*w*Math.cos(a),v=y-h*(.5+s*.5*Math.sin(a))
        const col=v>y-.5*h?pick(['#253f42','#325340','#356255']):pick(['#497753','#60834c','#557344','#9da74f'])
        const a1=rnd()*2.4-1.2
        const w1=5+10*rnd(),h1=3+4*rnd(),cs=Math.cos(a1),sn=Math.sin(a1)
        const dx=w1*cs,dy=w1*sn,ex=h1*sn,ey=h1*cs
        f(col,`M${u-dx} ${v-dy}L${u-dx*.65-ex} ${v-dy*.65+ey}L${u+dx*.46-ex} ${v+dy*.46+ey}L${u+dx} ${v+dy}L${u+ex} ${v-ey}L${u-dx*.71+ex*.6} ${v-dy*.71-ey*.6}Z`,.94)
      }
      light(x+2,y-h*.78,w*.74,h*.32,24,.87)
    }
    for(const [x,w,h] of [[38,32,78],[104,66,63],[174,42,84],[211,34,48],[415,33,48],[461,41,84],[498,37,58],[546,56,92],[593,31,57]])shrub(x,294,w,h)
    // A light canvas parasol with a little folding table to the left.
    r('#503f45',101,172,5,126)
    r('#eec57e',101,193,1,100)
    f('#695b53','M25 199L103 171L181 199L142 196L105 202L61 196Z')
    f('#fbdfa0','M24 199L104 168L182 199L142 196L104 200L62 196Z')
    f('#b7946d','M24 199L104 168L62 196Z')
    f('#e9b575','M182 199L104 168L142 196Z')
    f('#fff1c1','M64 181L104 162L144 181L104 177Z')
    l('#483d47','M77 264L127 298M130 264L78 298',4)
    r('#4c4848',65,260,77,5)
    r('#b59979',65,259,77,2)
    for(let x of [25,41,49,66,150,178,206,220,398,414,451,521,568,586]){
      const p=288-rnd()*22,k=6+rnd()*5
      l('#2f5144',`M${x+2} 296L${x} ${p}`,1.9)
      o('#7772ac',x,p,k,k*.83)
      for(let i=0;i<22;i++){
        const a=rnd()*6.28,s=Math.sqrt(rnd())
        o(i%3===0?'#ad98d9':i%3===1?'#cdc6ee':'#888ec4',x+s*k*Math.cos(a),p-2+.75*s*k*Math.sin(a),2.5,1.75,.9,a)
      }
    }
  })
}
module.exports={yannanHome}
