'use strict'
const {Path2D}=require('@napi-rs/canvas')

// 翻尾石鱼，西岸。按校方 165 × 87 cm 尺度取侧影，底边是吃水线。
// https://fdcb.pku.edu.cn/yyww/wwxx/71e41eadacc047088a796f84260ca74c.htm
module.exports=function fish(C,x,y,width=132){
  C.save()
  C.translate(x-width*.5,y)
  C.scale(width/320,width/330)
  C.translate(-9,-174)
  const alpha=C.globalAlpha
  const paint=(color,d,a=1)=>{
    C.globalAlpha=alpha*a
    C.fillStyle=color
    C.fill(typeof d==='string'?new Path2D(d):d)
  }
  const oval=(c,x,y,w,h,r=0,a=1)=>{
    const g=new Path2D()
    g.ellipse(x,y,w,h,r,0,Math.PI*2)
    paint(c,g,a)
  }
  const deep='#32385c',ink='#474967',violet='#686381',mauve='#997989',
    clay='#b88775',warm='#cd9975',ochre='#dfac7d',sand='#eec892',
    pale='#ffdf9e',sun='#fff4c0',blue='#8ba4c4'
  // Rolled caudal fin. Keep the hollow between the fin and the flank open.
  const outline=new Path2D(`M72 171C52 164 31 148 19 128Q11 111 9 92
    C9 75 14 59 22 49Q34 35 55 30Q71 26 89 13
    L94 14Q97 24 85 38L78 47Q105 40 121 51L137 69L129 72
    C103 62 86 72 72 87Q82 95 104 92
    C131 89 150 84 166 72L178 57L185 56L187 63
    C202 49 219 44 230 36Q243 23 245 11L254 6L311 3L325 11
    Q329 17 322 27L319 34L325 53Q333 86 312 116
    Q290 144 259 156L236 171L207 174L155 172L119 174L91 172Z`)
  C.save()
  C.clip(outline)
  paint(ink,outline)
  // Water bounce against the stone and the cool lower bevel.
  paint(violet,'M0 30L129 26L139 109L207 52L314 31L322 62L310 100L281 128L257 132L225 157L152 153L104 161L49 136L25 105Z')
  paint(blue,'M15 117L62 140L117 156L178 151L201 154L188 159L127 161L82 156L46 147Z M237 153L268 141L289 126L270 145L243 161Z',.54)
  paint(mauve,'M7 60L47 33L118 52L96 66L65 85L77 104L108 100L167 75L229 36L294 15L322 35L325 69L302 97L281 106L262 111L214 133L157 137L102 146L40 119L16 88Z')
  // Tapered ridges on the tail fan.
  paint(warm,'M0 33L101 4L84 35L49 59L29 92L20 110L12 93Z')
  paint(ochre,'M5 69Q27 34 53 36L103 8L110 29L65 45L41 58L17 86Z')
  paint(sand,'M18 54L41 32L91 11L89 16L65 32L46 38L30 48L17 61Z')
  paint(clay,'M31 99C50 47 101 31 130 49L141 68L98 61L74 71L50 88L49 110Z')
  paint(pale,'M56 61Q95 32 130 52L137 69L112 55L91 52Z')
  paint(ink,'M45 116C41 91 62 67 90 61L112 64Q80 64 71 91L57 90L57 111Z',.83)
  paint(violet,'M21 97Q30 53 78 34Q38 57 21 97Z M30 92Q40 62 70 50Q43 67 30 92Z M37 99Q49 69 76 60Q48 76 37 99Z')
  paint(sun,'M10 76Q19 34 49 27L93 9L66 29L37 42L24 53Z M77 47L99 41L122 47L128 54L109 48Z')
  // Broad, slightly interrupted planes over the back.
  paint(warm,'M54 86L75 76L109 86L175 49L234 30L212 68L190 114L145 117L107 130L80 117L58 103Z')
  paint(ochre,'M65 85Q134 102 171 63L203 36L200 84L168 101L137 100L99 110L81 104Z')
  paint(sand,'M59 83L153 67L181 50L174 74L157 85L126 93L90 100L71 94Z')
  paint(pale,'M70 85L116 88L145 76L176 53L160 77L146 83L97 95L83 94Z')
  paint(ink,'M63 119L84 130L109 133L145 123L143 134L115 145L86 139Z',.52)
  // Carved scales, broken into short clusters instead of a uniform grid.
  for(const [sx,sy,r,angle] of [[91,106,.73,.15],[108,105,.83,0],[126,102,.93,-.18],
    [145,97,.97,-.27],[165,90,.84,-.43],[101,118,.76,.21],[118,117,.83,-.1],
    [136,114,.97,-.19],[155,109,.93,-.28],[176,101,1,-.45],
    [112,130,.67,.04],[131,128,.89,-.21],[149,123,.78,-.29]]){
    C.save()
    C.translate(sx,sy);C.rotate(angle);C.scale(r,r)
    paint(ink,'M1 -8Q-14 -2 -6 6L4 9Q-15 9 -11 -2Q-9 -7 1 -8Z',.57)
    paint(sy<111?pale:sand,'M-9 1Q-5 -7 4 -7L8 -3L1 -4L-5 -1Z',.83)
    C.restore()
  }
  // Shoulder, upturned head and shadow under the lip.
  paint(ink,'M211 47Q207 82 181 112L193 128Q248 132 278 105L294 71L290 25Z',.74)
  paint(clay,'M191 79L212 39L251 6L289 0L322 31L314 71L288 100L266 108L234 111L206 103Z')
  paint(ochre,'M194 63L238 19L251 1L298 6L321 26L304 55L283 78L245 80L214 92Z')
  paint(sand,'M189 66L212 29L253 2L276 14L254 36L231 45L217 63L211 79Z')
  paint(pale,'M188 63L228 29L247 3L254 21L241 33L222 43L200 65Z')
  paint(violet,'M256 111Q305 95 305 36L317 26L331 39L337 92L295 108L259 121L228 123Z')
  paint('#ad8490','M281 107L313 80L321 56L325 67L320 89L308 96Z')
  paint(blue,'M275 112L298 98L312 96L309 104L288 116L251 126Z',.32)
  paint(ink,'M203 57Q171 111 224 115Q261 117 284 86Q277 113 248 123Q210 134 187 110Q168 89 203 57Z')
  paint(sand,'M206 57Q186 86 205 100Q225 113 249 98Q221 117 201 103Q179 90 206 57Z')
  paint(mauve,'M223 69Q261 76 278 58L282 73L263 84L237 90L221 84Z')
  paint(warm,'M216 60L225 70L248 80L228 81L215 77L209 71Z')
  // Ringed eye is carved from the same stone, with a darker recessed core.
  paint(ink,'M231 59Q251 24 277 43L273 58Q261 75 242 66Z',.76)
  oval(warm,254,51,20,15,-.32)
  paint(sand,'M234 52Q247 29 271 41L278 45L265 44L244 60L241 65Z')
  oval(ink,255,52,13.4,11,-.36)
  oval(clay,256,53,10.4,8.8,-.36)
  oval(deep,258,50,7.5,6.8,-.36)
  oval(pale,254,48,3.2,2,-.3)
  paint(sun,'M232 53Q245 25 276 37L260 37L249 41Z')
  paint(pale,'M241 54Q248 33 270 46L262 45L253 44Z')
  paint(mauve,'M272 40L284 25L309 23L292 42L280 49Z')
  paint(ink,'M281 38L293 29L297 29L287 37Z')
  // Pectoral fin sweeps backwards, just clear of the water.
  paint(deep,'M207 116Q176 114 155 133L123 147L144 153L183 151L208 132Z',.76)
  paint(clay,'M212 121Q179 111 156 132L125 145L158 147L193 139L209 130Z')
  paint(sand,'M207 120Q182 112 154 132L132 142L161 136L185 124Z')
  paint(violet,'M192 126L164 140L148 144L172 141Z M203 126L182 139L198 133Z')
  paint(pale,'M144 137L165 125L185 120L170 126Z')
  paint(deep,'M0 143L99 166L134 164L203 168L231 160L291 151L277 182H2Z')
  paint('#80b8cc','M52 161L72 162L81 166Z M115 169L156 167L169 170Z M188 171L225 166L232 168L205 172Z',.8)
  // Small prismatic chips near the bevels rather than a uniform noise layer.
  let seed=173
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const [cx,cy,size] of [[48,48,22],[61,111,13],[115,97,21],[174,80,14],[230,54,12],[223,93,14],[276,79,20],[286,121,24],[165,145,25]]){
    for(let n=0;n<16;n++){
      const sx=cx+size*(r()*2-1),sy=cy+size*(r()-.5),w=1+r()*4
      paint([sun,deep,pale,clay,blue][n%5],`M${sx} ${sy}l${w} ${-w*.49} -.4 ${w*.39} -2 .75Z`,.15+r()*.45)
    }
  }
  C.restore()
  // Stone rim, partly gilded with sunlight, around the upward-facing opening.
  paint(ink,'M243 11C246 1 288 -1 310 4Q332 7 329 17L322 26Q294 35 260 28L246 23Z')
  paint(warm,'M244 13L260 17L278 19L302 16L326 12L326 18L313 24L283 27L261 25L246 19Z')
  paint(sand,'M243 12C248 -1 311 -4 328 10L329 16L316 20Q274 25 247 17Z')
  paint(deep,'M255 11C264 6 303 4 316 11L318 13Q308 18 275 16L256 14Z')
  paint(violet,'M268 15Q284 9 312 14L302 17L281 17Z')
  paint(sun,'M244 13C244 4 279 -1 305 2Q263 3 253 12L256 17L276 21L251 18Z')
  paint(pale,'M295 21L313 17L324 12L320 18Z')
  // A few small chipped highlights, concentrated where the light grazes the rim.
  for(const [sx,sy,s] of [[36,48,3],[43,43,2],[92,50,2.3],[109,94,2.4],[128,90,2],
    [153,88,1.9],[196,68,2.2],[213,52,3.1],[218,55,1.4],[245,35,2.8],
    [283,20,2],[275,24,1.5],[209,100,1.9],[177,122,1.9]]){
    oval(sun,sx,sy,s,s*.58,-.48,.92)
  }
  C.restore()
}
