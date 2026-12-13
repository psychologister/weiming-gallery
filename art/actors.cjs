'use strict'

// Original local-coordinate cutouts. Feet sit on y=0, birds pivot on (0,0).
// Student 0 and 2 share their hair, ribbon, skirt and pack. No IDs or masks.
const paint = {
  jade:  '212538 35414c 4d6968 81544b b8815d e6b676 fff4b3 686c85 91aaa5 c6d7bd 233956 375a74 567e8c 7a3940 c45b37 ef944e b8c0ab eae6c5 fff6d9 36485c 8f533a d58143',
  blue:  '20243e 394368 59779d 79506a b77d75 eab08b ffeac3 646289 9aacca d1d9e3 223064 35589e 5d88bd 823b62 c85853 f18d6a a6a8c9 e0d7dc fff1de 384575 995667 e38656',
  amber: '332234 54354a 885360 874454 c57156 f8ac64 fff2ac 786280 bd9890 f8d298 3b375e 52517c 77819a 923e3b d65e32 f49a44 bfa19c f8d8a6 fff4d7 514256 a45633 eb913c',
  plum:  '302039 57385c 8e587b 91435a c8756c ffad7c fff2b0 896080 bd94ac f6cda8 313358 38516b 4a8a8d 8d354b e25b42 ff9954 bb98af f6d2c2 fff2d2 523b5e 964554 f68048'
}
const tones = key => (paint[key]||paint.jade).split(' ').map(value=>'#'+value)
const p = (color,d) => '<path fill="'+color+'" d="'+d+'"/>'
const e = (color,x,y,rx,ry=rx) => '<ellipse fill="'+color+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"/>'
const s = (color,w,d) => '<path fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>'
const t = (x,y,angle,obj,flip=1,scale=1) => '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+flip*scale+' '+scale+')">'+obj+'</g>'
const idx = i=>((i%4)+4)%4

function portrait(c,cut=0){
  const [ink,hair,sheen,deep,skin,peach,lit,,,,,, ,red,chili,honey] = c
  const pony = cut===0 ?
    p(ink,'M-7 -9Q-14 -12 -18 -6C-24 0 -29 -4 -36 -2Q-43 0 -47 7Q-43 4 -39 5C-42 6 -44 11 -43 15Q-40 9 -34 11C-27 13 -25 3 -18 4Q-22 8 -24 13Q-18 6 -14 5Q-10 5 -8 -2Z')+
    p(hair,'M-12 -7C-19 -5 -20 1 -31 0Q-39 -2 -44 5Q-40 0 -32 4Q-23 6 -12 -7Z')+
    s(sheen,.85,'M-38 0 Q-34 -2 -28 -1')+s(chili,3.8,'M-15 -8L-11 -3')+
    p(honey,'M-13 -6L-19 -13L-20 -9L-16 -6L-24 -6L-22 -3Z') :
    cut===2 ? p(ink,'M-15 -5Q-15 17 -24 17L-17 18Q-22 23 -25 22Q-19 28 -4 22L2 10Z') : ''
  const bangs = [
    'M-10 11C-23 0 -14 -18 -1 -18Q9 -19 13 -10L17 -6L12 -7L9 -10L11 -5L6 -8Q5 -2 -1 1L0 6L-5 4L-6 10L-6 16L-9 12L-11 13Z',
    'M-13 8L-17 3L-15 4L-17 -6L-14 -4L-15 -12L-12 -10Q-9 -16 -2 -16L-7 -18Q1 -20 6 -16Q12 -18 16 -14L13 -12L18 -8L13 -8L14 -5L9 -7L8 -4L6 -6L3 -5L-1 0L-1 5L-5 3L-7 12L-11 10L-11 13Z',
    'M-17 15Q-15 9 -16 1Q-20 -17 -2 -18Q13 -19 15 -5L7 -7L6 -11L4 -6L2 -6Q-2 7 3 14Q-2 12 -3 8L-4 17L-8 12L-7 16Q-13 18 -17 15Z'
  ][cut]
  return pony+
    p(skin,'M-9 -5Q-5 -14 6 -12L12 -9L13 -3L13 -1L16 2L13.5 3.2L13.4 6L12.8 7L12 10Q11 12 7 12L2 11L-6 9Z')+
    p(deep,'M-9 -4L8 -10L14 -6L7 -4L6 -3L2 -2L1 3L-2 3L1 7L9 12L-3 10L-7 8Z')+
    p(peach,'M11 -6L13 -4L13 -1L16 2L12 2L11 -1ZM10 8L13 7L12 10L9 11L6 10Z')+
    p(lit,'M12.6 -5L13 -3L13 -1L16 2L14 2L12 0ZM11 10.2L12.6 8.6L12 10.9L9 11.6Z')+
    p(ink,bangs)+
    p(hair,'M-16 -3Q-14 -17 -2 -17Q6 -17 11 -12Q4 -15 -3 -12Q-10 -9 -12 -2L-10 -9Z')+
    p(sheen,'M-10 -13Q-4 -18 4 -16L0 -15L-3 -13L-4 -14L-9 -10Z')+
    s(lit,.87,'M-7 -16Q3 -20 10 -14')+
    p(peach,'M9 -15Q14 -12 15 -7L12 -9Z')+
    (cut===2?s(honey,1.3,'M-10 -4L-7 -7M-8 -3L-5 -6'):
      p(skin,'M-3 2Q-7 -1 -7 3Q-6 7 -2 6Z')+e(peach,-5.7,3,1.15,1.6))+
    s(deep,1,'M6 -3.2Q8.5 -4.4 10.5 -3')+
    (cut===2?s(ink,1.4,'M6.8 1.4Q9.2 -1 11 1'):e(ink,9.5,.4,1.18,1.84)+e(lit,9.9,-.35,.42))+
    e('#d57c68',5.7,3.7,2.1,1.05)+s(deep,.9,'M9.9 6.1Q11 7.3 13 6.4')
}

function shoe(c,far=false){
  const [ink,shade,,, , ,sun,deep,cloth,white,,, ,red,rust] = c
  return p(far?shade:cloth,'M-5 -5L-2 -7L2 -6L4 -8L10 -4Q17 -4 17 0L-6 0Z')+
      p(far?ink:deep,'M-6 -5L-3 -6L-1 -3L5 -2L8 -4L11 -3L10 -1L-6 0Z')+
      p(far?red:rust,'M-6 -6L-2 -7L0 -5L-5 -3Z')+
      s(far?deep:white,1.4,'M-5.5 -.65Q3.5 .4 16.8 -1.2')+s(far?deep:sun,.85,'M4 -5L6 -6M6 -4L8 -5M12 -4Q15 -4 16 -2')
}

function bag(c){
  const [ink,, , , , ,lit, , , , , , ,red,brick,gold] = c
  return p(red,'M-8 0Q1 -6 8 -1L13 38Q7 46 -9 44L-15 42L-17 12Q-17 3 -8 0Z')+
      p(brick,'M-15 26L-17 12Q-18 1 -6 0L-1 0Q-5 2 -4 16L-1 37Q-4 40 -12 38Z')+
      p(gold,'M-17 11Q-17 -3 -2 0L-10 3L-15 8L-14 17Z')+
      p(ink,'M2 5Q6 16 6 29L5 35L2 11Z')+
      p(red,'M-18 23Q-18 19 -8 19L-5 21L-4 37L-17 38Z')+
      p(brick,'M-18 25L-7 24L-7 35L-17 36Z')+
      s(gold,1,'M-17 25L-9 24')+s(lit,.8,'M-15 5Q-11 0 -5 0')+
      p(gold,'M-6 12L-3 11L-2 16L-5 17Z')
}

function skip(c) {
  const [ink,hair, ,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim, , ,gold] = c
  return p(low,'M-19 -84L-3 -82L-9 -46Q-9 -40 -16 -38L-51 -19L-55 -25Q-46 -32 -37 -37L-22 -46Z')+
    p(skin,'M-51 -26L-24 -45L-20 -51L-21 -44L-32 -36L-49 -24Z')+
    p(shade,'M-42 -34L-38 -26L-51 -19L-55 -25Z')+s(white,1.5,'M-42 -34L-46 -31')+
    t(-54,-24,67,shoe(c,true))+
    p(skin,'M-11 -78L0 -87Q11 -69 27 -54L29 -47L31 -39L40 -6L33 -4L23 -30L19 -46Q1 -60 -11 -78Z')+
    p(low,'M-11 -78L4 -85L17 -65L9 -62L23 -47L23 -41L19 -46Q1 -60 -11 -78ZM25 -37L34 -19L37 -9L33 -6L24 -28Z')+
    p(peach,'M19 -62L27 -54L29 -47L31 -39L34 -27L29 -36L26 -49Z')+
    p(cloth,'M29 -19L36 -21L40 -6L33 -6Z')+s(white,1.6,'M29 -18L36 -20')+
    t(35,-.3,1,shoe(c))+
    p(low,'M11 -120L17 -122L27 -107L44 -117L45 -120L50 -122L54 -118L53 -114L49 -113L29 -99Q23 -95 20 -102Z')+
    p(skin,'M16 -121L27 -106L44 -118L47 -121L51 -122L53 -119L48 -117L28 -103L25 -104Z')+
    p(peach,'M44 -117L46 -121L51 -122L53 -119L50 -117L48 -118L44 -114Z')+
    s(sun,1,'M39 -114L46 -119L50 -121')+
    p(indigo,'M-20 -99L3 -94L12 -84L26 -65Q11 -61 -5 -54Q-20 -54 -43 -64L-49 -69Q-28 -78 -20 -99Z')+
    p(blue,'M-17 -95L3 -94L18 -76L23 -66L9 -64L-1 -79L4 -60L-11 -57L-7 -81L-20 -60L-34 -64L-24 -76L-42 -66L-47 -69Z')+
    p(denim,'M-18 -89L-23 -78L-38 -69L-28 -78ZM-7 -81L-16 -61L-20 -62ZM3 -86L17 -74L21 -66L13 -65Z')+
    s(cloth,.9,'M-45 -68Q-25 -56 -6 -56Q1 -56 23 -66')+
    s(sun,.85,'M-44 -70L-34 -75M10 -83L24 -66L21 -65')+
    t(-21,-145,18,bag(c))+
    p(low,'M9 -157L21 -152L16 -142L18 -137L1 -137L6 -147Z')+
    p(skin,'M17 -153L20 -151L17 -141L13 -140Z')+
    p(shade,'M-3 -141L8 -145L17 -140L22 -126L15 -111L6 -101L7 -90Q-11 -88 -29 -98L-21 -106L-11 -128Z')+
    p(cloth,'M-4 -140L8 -145L16 -140L22 -127L14 -113L5 -110L11 -110L3 -99L-11 -98L-8 -104L-14 -114Z')+
    p(white,'M9 -144L16 -140L22 -127L18 -120L12 -122L13 -128L7 -139ZM-8 -97L5 -98L6 -92Z')+
    p(indigo,'M-21 -99L-7 -127L0 -121L-13 -104L-8 -109L-13 -99Z')+
    s(ink,4,'M-20 -137Q-2 -155 6 -134Q9 -116 -15 -107')+
    s(gold,1.45,'M-19 -139Q0 -154 6 -135')+
    p(skin,'M-7 -125L-2 -118L-19 -99Q-22 -95 -28 -96L-50 -98L-55 -95L-62 -96L-64 -99L-57 -101L-60 -103L-58 -104L-49 -104L-26 -104Z')+
    p(low,'M-25 -100L-20 -103L-9 -117L-2 -118L-19 -99Q-22 -95 -28 -96L-50 -98L-36 -99Z')+
    s(peach,1.7,'M-51 -103L-40 -103L-25 -103L-15 -114')+
    s(sun,.8,'M-58 -103L-49 -103')+
    p(white,'M1 -139Q-5 -141 -11 -133L-19 -121L-7 -112L3 -123Q9 -134 1 -139Z')+
    p(cloth,'M-10 -134L-17 -121L-8 -116L1 -123L-5 -114L-8 -112L-20 -120Z')+
    s(sun,1.1,'M-19 -121L-10 -135L-6 -138M15 -141L20 -132')+
    t(17,-161,7,portrait(c))
}

function stroll(c) {
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold] = c
  return t(-37,-6,20,shoe(c,true))+
    p(indigo,'M-19 -93L3 -92L-3 -53L-33 -11L-46 -18L-21 -60Z')+
    p(hair,'M-21 -70L-7 -58L-9 -52L-40 -17L-45 -19L-21 -59Z')+
    s(denim,5,'M-43 -19L-33 -13')+
    p(low,'M7 -126L18 -127L24 -101L31 -82L35 -80L38 -73L37 -70L34 -69L30 -74L29 -72L27 -73L26 -79L14 -95Z')+
    p(skin,'M18 -123L24 -101L31 -82L34 -80L37 -74L36 -71L33 -75L32 -74L29 -79L21 -98Z')+
    t(28,-.3,0,shoe(c))+
    p(blue,'M-17 -91L11 -95L22 -54L21 -50Q27 -43 29 -35L39 -9L21 -6L8 -42L-17 -76Z')+
    p(indigo,'M-12 -81L12 -88L17 -70L4 -71L8 -61L-6 -71L15 -43L21 -42L17 -38L28 -10L21 -6L6 -44L-18 -72Z')+
    p(denim,'M19 -64L22 -53L21 -49L28 -38L36 -16L30 -22L20 -46L12 -49L18 -51Z')+
    s(cloth,4.7,'M21 -11L37 -14')+
    p(low,'M-6 -155L7 -154L8 -140L-11 -136Z')+
    p(skin,'M5 -152L7 -151L9 -140L2 -141Z')+
    p(maroon,'M-14 -141L-6 -144L5 -142L15 -135L26 -115L15 -109L17 -83L-5 -84L-26 -80L-23 -101L-26 -130Z')+
    p(rust,'M-13 -141L-5 -143L6 -141L15 -135L25 -116L18 -113L15 -123L11 -116L14 -103L4 -104L13 -98L13 -88L-17 -86L-12 -119Z')+
    p(gold,'M4 -140L15 -135L26 -115L20 -113L14 -127L15 -117L8 -126L1 -135ZM14 -101L15 -88L8 -94Z')+
    s(sun,1,'M9 -138L16 -134L24 -118')+
    p(ink,'M-24 -134Q-44 -132 -43 -111L-46 -91Q-38 -81 -21 -86L-17 -117L-2 -136Q-12 -146 -24 -134Z')+
    p(blue,'M-19 -134L-25 -110L-27 -90L-43 -91L-42 -119Q-40 -132 -31 -133Z')+
    p(sheen,'M-44 -106L-34 -106L-34 -94L-45 -93Z')+s(cloth,1.5,'M-42 -120Q-39 -133 -29 -132')+
    p(shade,'M-44 -108L-35 -108L-33 -104L-44 -103Z')+s(gold,1,'M-43 -104L-38 -104')+
    p(cloth,'M-34 -128L-28 -126L-29 -123L-35 -124Z')+
    s(ink,5,'M-26 -130Q-8 -155 -1 -121L-22 -99')+
    s(shade,1.5,'M-24 -136Q-6 -147 -2 -120')+
    t(-24,-79,19,p(gold,'M-8 -3H9V18H-8Z')+p(white,'M-8 16H8V18H-8Z')+p(maroon,'M-9 -4H7V16H-9Z')+s(cloth,1,'M0 1L4 1M-1 4L3 4'))+
    p(skin,'M-17 -121L-6 -118L-11 -96L-20 -73L-21 -68L-26 -66L-30 -71L-28 -78L-25 -80Z')+
    p(low,'M-17 -121L-12 -112L-16 -94L-25 -76L-25 -67L-30 -71L-28 -78L-25 -80Z')+
    s(peach,1.5,'M-11 -98L-17 -81')+
    p(rust,'M-17 -134Q-5 -141 -4 -125L-4 -110L-23 -114Z')+
    p(maroon,'M-17 -133L-16 -118L-4 -110L-25 -113Z')+
    s(gold,1.2,'M-23 -119L-18 -134Q-12 -139 -8 -135')+
    t(3,-161,-2,portrait(c,1))
}

function greet(c) {
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold] = c
  return t(-22,-1,0,shoe(c,true))+
    p(low,'M-22 -8L-23 -19L8 -31L7 -35L18 -33L8 -21Z')+
    p(skin,'M-8 -4L-12 -16L12 -39L20 -42L22 -37L20 -28L2 -6Z')+
    p(low,'M-8 -4L-12 -16L6 -33L21 -34L4 -28Z')+
    p(cloth,'M-11 -13L-3 -25L8 -17L0 -5Z')+
    t(-6,0,0,shoe(c))+
    p(low,'M-6 -82L5 -78L2 -68L-9 -65L-13 -76Z')+
    p(low,'M1 -66L12 -64L25 -41L28 -31L25 -28L20 -33L18 -39L4 -50Z')+
    t(-26,-83,19,bag(c))+
    p(shade,'M-16 -71L-5 -75L3 -69L10 -57L-4 -45L-10 -35L-32 -35Q-27 -60 -16 -71Z')+
    p(low,'M-13 -76L-5 -79L1 -76L4 -69L-7 -68L-14 -73Z')+
    p(cloth,'M-17 -69L-7 -75L2 -70L8 -59L0 -49L-12 -44L-20 -49Z')+
    s(ink,4,'M-29 -77Q-9 -85 -8 -67Q-7 -51 -26 -51')+
    s(gold,1.5,'M-32 -78Q-13 -85 -9 -71')+
    p(indigo,'M-27 -46L-13 -42L10 -54Q20 -58 24 -47Q27 -38 22 -28L-7 -19L-18 -13L-39 -20L-35 -26Q-41 -37 -27 -46Z')+
    p(blue,'M-30 -46L-13 -42L15 -54Q24 -54 24 -36L11 -37L16 -33L3 -31L-8 -25L-3 -30L-25 -20L-33 -24L-20 -35L-32 -31Z')+
    p(denim,'M-22 -40L-13 -42L9 -53Q21 -57 23 -46L13 -47L-5 -40L-12 -38Z')+
    s(sun,.9,'M6 -50Q20 -59 23 -42')+
    s(cloth,1,'M-34 -20L-18 -15Q-4 -23 20 -29')+
    p(skin,'M-9 -55L-1 -62L14 -45L22 -41L43 -44Q48 -47 54 -44L59 -41L60 -39L58 -39L57 -38L51 -40L48 -38L43 -39L20 -35Q15 -34 12 -37Z')+
    p(low,'M-6 -55L12 -42L18 -37L29 -39L44 -40L18 -34L14 -35Z')+
    s(peach,1.7,'M14 -44L20 -40L45 -44L50 -45')+
    s(sun,1.1,'M46 -44Q53 -46 59 -40')+
    p(white,'M-16 -64Q-12 -74 -4 -68L9 -55L-3 -44L-16 -55Z')+
    p(cloth,'M-16 -65L-10 -57L1 -52L-3 -44L-15 -54Z')+
    s(sun,1.3,'M-13 -69Q-9 -72 -5 -69L8 -56')+
    t(1,-88,23,portrait(c))
}

function turn(c){
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold] = c
  return p(low,'M-19 -52L-5 -54L-15 -5L-21 -5Z')+
    p(skin,'M6 -48L20 -52L13 -27L15 -5L7 -5L2 -32Z')+
    p(low,'M6 -48L20 -52L15 -34L9 -29L6 -20L2 -32Z')+
    p(cloth,'M-22 -23L-11 -22L-13 -6L-21 -6ZM4 -24L14 -25L16 -6L7 -5Z')+
    t(-18,-.4,0,shoe(c,true),-1)+t(11,-.4,0,shoe(c))+
    p(indigo,'M-16 -93L16 -94Q19 -62 35 -40L14 -33L-10 -35L-36 -32L-27 -46Z')+
    p(blue,'M-15 -90L10 -90L19 -70L34 -40L21 -38L9 -62L13 -36L-3 -36L-6 -73L-12 -40L-31 -36L-17 -75Z')+
    p(denim,'M-13 -82L-8 -76L-17 -39L-27 -37ZM5 -89L12 -78L22 -50L24 -45L14 -57Z')+
    p(skin,'M-9 -155L2 -150L7 -135L-11 -137Z')+
    p(low,'M-24 -108L-26 -96L-22 -75L-20 -70L-21 -68L-25 -69L-28 -74L-33 -97L-32 -107Z')+
    p(skin,'M-32 -102L-29 -91L-27 -78L-24 -71L-28 -74L-33 -97Z')+
    s(peach,1.2,'M-32 -99L-30 -85')+
    p(maroon,'M-13 -143L1 -144L18 -136Q27 -131 26 -108L23 -82L3 -91L-24 -84L-21 -119L-26 -97L-32 -99L-27 -132Z')+
    p(rust,'M-14 -142L1 -143L19 -136L22 -122L14 -117L18 -93L-8 -91L-20 -87L-18 -119L-23 -116L-20 -131Z')+
    p(gold,'M-14 -143L-19 -129L-20 -109L-24 -118L-30 -107L-27 -132ZM2 -143L19 -136L24 -126L14 -130Z')+
    p(white,'M-13 -143L-7 -132L1 -143L4 -142L-7 -127L-17 -141Z')+
    p(maroon,'M-18 -109L-7 -101L-14 -102L-15 -92L0 -97L-19 -89Z')+
    p(gold,'M-7 -126L-5 -122L-6 -102Z')+
    e(white,-7,-118,1.3)+e(white,-7,-110,1.3)+
    s(ink,4,'M6 -143Q20 -121 12 -101L8 -91')+
    p(shade,'M10 -97L26 -103L40 -73L27 -66L2 -72Z')+
    p(white,'M16 -97L29 -91L37 -74L17 -70L4 -74L11 -98Z')+
    p(cloth,'M16 -96L18 -78L28 -73L16 -70L3 -74L11 -98Z')+
    p(skin,'M17 -109L29 -107L10 -126L11 -133L9 -139L6 -134L4 -138L1 -135L4 -128L4 -123L16 -99Z')+
    p(low,'M3 -132L4 -127L7 -128L10 -122L19 -109L15 -103L4 -122Z')+
    p(rust,'M17 -136Q25 -139 29 -123L31 -108Q27 -95 16 -99L11 -104L17 -117L13 -122L22 -127Z')+
    p(gold,'M20 -135Q23 -137 26 -129L29 -113L28 -107L25 -119Z')+
    s(sun,1.2,'M15 -137Q23 -141 27 -127M-17 -141L-26 -133L-29 -117')+
    t(-6,-161,-5,portrait(c,2),-1)
}

function student(variant=0,light='jade'){
  return [skip,stroll,greet,turn][idx(variant)](tones(light))
}

function catFace(c,coat,tilt=0){
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold,fog,cream,milk,coal,sable,ginger] = c
  const cap=coat===0||coat===1?ginger:coat===2?coal:cream
  return t(0,0,tilt,
    p(cream,'M-12 2L-10 -5L-11 -14Q-10 -16 -3 -9L3 -9L8 -14L9 -6L11 -2L14 0L13 3Q10 10 -1 9L-8 9Z')+
    p(fog,'M-12 2L-9 -6L-7 -4L-6 2L1 8L-6 9L-11 8Z')+
    p(coat===1?coal:cap,'M-11 2L-10 -5L-11 -14Q-10 -16 -3 -9L3 -9L8 -14L9 -6L10 -3L7 -4L3 -6L0 0L-3 3L-9 5Z')+
    p(milk,'M4 -7L8 -12L8 -6L11 -2L14 0L11 1L11 3L4 5L2 1L5 -2Z')+
    (coat===1?p(ginger,'M-2 -8L4 -9L8 -14L9 -6L11 -2L8 0L4 -4L3 -1Z'):'')+
    (coat===0?p(sable,'M-10 -3L-5 -3L-10 0ZM-10 1L-4 0L-9 3ZM-3 -8L0 -9L-2 -5Z'):'')+
    (coat===2?p(hair,'M-9 -5L-7 -3L-5 -4L-8 3L-11 5Z'):'')+
    p('#ea9880','M-10 -12L-5 -8L-8 -7ZM12 -.5L14 -.5L13.5 1L12 1.5Z')+
    (coat===2?s(ink,1.25,'M4 -1Q6 -4 8 -2'):e(ink,7,-1,1.3,1.8)+e(milk,7.4,-1.7,.45))+
    s(sable,.65,'M10 3Q12 4 12.5 2')+
    s(milk,.48,'M7 2L18 1.5M7 3L17 5')+
    s('#fff8d5',.97,'M-11 -13.6L-10 -14L-4 -9Q0 -10 3 -9L8 -14L9 -7M9.8 -4L12.5 -1')
  )
}

function saunter(c){
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold,fog,cream,milk,coal,sable,ginger]=c
  return p(ginger,'M-15 -28C-25 -27 -36 -27 -37 -36C-39 -45 -33 -48 -30 -45C-27 -43 -32 -37 -30 -36C-27 -31 -23 -37 -14 -35Z')+
    p(sable,'M-37 -36L-31 -38L-30 -35L-36 -33ZM-30 -28L-25 -34L-22 -35L-24 -28Z')+
    p(milk,'M-36 -43Q-33 -49 -29 -45L-30 -39L-33 -41L-37 -40Z')+
    p(fog,'M-21 -23L-11 -22L-11 -11L-6 -5Q-2 -5 -2 -1L-9 -1L-18 -9ZM12 -20L19 -19L14 -12L11 -4Q16 -4 16 -1L6 -1L7 -11Z')+
    p(cream,'M-22 -32Q-16 -38 -3 -34L11 -33L21 -38L25 -27Q23 -18 13 -15L5 -14L-10 -17L-17 -12L-24 -9L-30 -4Q-24 -4 -24 0L-36 0L-32 -11Q-26 -21 -24 -27Z')+
    p(fog,'M-23 -22L-20 -17L-23 -13L-31 -5L-34 -2L-31 -11ZM-14 -17L-5 -21L13 -16L5 -14Z')+
    p(ginger,'M-25 -25Q-23 -39 -7 -35Q6 -31 17 -36L16 -29L6 -27Q-2 -27 -4 -22L-12 -22L-16 -15L-24 -12L-29 -15Z')+
    p(sable,'M-23 -27L-18 -26L-25 -22L-28 -17L-24 -14L-16 -16L-13 -21L-17 -23L-16 -19L-23 -20L-18 -24ZM-14 -35L-9 -35L-11 -28ZM-6 -34L-1 -33L-4 -27Z')+
    p(cream,'M11 -23L22 -25L24 -16L31 -5Q38 -5 37 0L28 0L16 -12Z')+
    p(fog,'M12 -22L18 -17L30 -1L27 -1L16 -12Z')+
    p(ginger,'M11 -24L18 -25L21 -16L17 -13L12 -16Z')+
    s(sun,1.3,'M-29 -34L-17 -35Q-9 -36 -4 -34L4 -33M23 -19L26 -13')+
    t(25,-31,2,catFace(c,0))
}

function sit(c){
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold,fog,cream,milk,coal,sable,ginger]=c
  return p(coal,'M-12 -10C-26 -13 -40 -3 -43 -13C-46 -17 -51 -13 -48 -7C-42 5 -26 -4 -12 0Z')+
    p(ginger,'M-46 -4Q-36 0 -29 -1L-20 -1L-18 -9L-26 -8L-28 -3L-32 -3L-32 -8L-40 -8Z')+
    p(fog,'M-45 -4Q-51 -8 -48 -14Q-42 -16 -41 -8Z')+
    p(fog,'M10 -23L17 -28L21 -5Q26 -4 25 -1L14 -1Z')+
    p(cream,'M-17 0Q-26 -3 -21 -16Q-19 -23 -8 -27L3 -36L17 -34L20 -24L15 -13L16 -4Q21 -3 20 0L11 0L8 -9L7 -4Q10 -3 10 0Z')+
    p(fog,'M-12 -4Q5 -5 -1 -15L5 -14L5 -4ZM8 -21L13 -9L13 -2L11 -1L8 -10Z')+
    p(coal,'M-17 0Q-27 -3 -20 -19Q-19 -22 -12 -24L-1 -33L9 -30L3 -22L3 -17L-4 -8L-1 -4L-10 0Z')+
    p(ginger,'M-20 -19L-15 -24L-8 -27L-4 -21L1 -21L2 -15L-4 -7Q-7 -15 -19 -12Z')+
    p(sable,'M-18 -19L-14 -23L-11 -17L-9 -25L-7 -19L-9 -14L-18 -14Z')+
    p(cream,'M-10 -5L5 -4Q10 -3 10 -.3L-12 -.3Z')+
    s(milk,1.4,'M-21 -16Q-19 -24 -9 -27L-1 -34')+
    t(12,-36,-12,catFace(c,1))
}

function nuzzle(c){
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold,fog,cream,milk,coal]=c
  return p(coal,'M-19 -24Q-36 -17 -42 -30Q-45 -38 -37 -43Q-30 -45 -27 -40Q-31 -35 -35 -36Q-40 -25 -18 -33Z')+
    p(hair,'M-30 -23Q-42 -25 -41 -36Q-40 -28 -32 -27Z')+
    s(sun,1,'M-42 -34Q-39 -44 -30 -41')+
    p(fog,'M-24 -23L-15 -14L-17 -4Q-11 -4 -12 -1L-22 -1L-24 -16ZM9 -20L15 -21L10 -5Q15 -4 14 -1L4 -1Z')+
    p(cream,'M-26 -19Q-29 -36 -10 -35L4 -34Q14 -37 18 -44L28 -33Q23 -29 23 -21L15 -12L2 -15L-11 -14L-22 -13Z')+
    p(coal,'M-26 -19Q-29 -37 -9 -35L7 -35Q13 -36 17 -42L22 -35L19 -29L14 -28L11 -21L5 -20L2 -25L-8 -22L-12 -27L-19 -18L-21 -12L-25 -14Z')+
    p(hair,'M-23 -17L-26 -25Q-24 -29 -21 -29L-17 -32L-14 -29L-18 -23Z')+
    p(cream,'M-20 -26Q-11 -27 -9 -18Q-10 -11 -15 -10L-12 -5L-8 -4L-8 0L-18 0L-22 -11ZM14 -23L22 -26L23 -6Q30 -5 30 0L18 0Z')+
    p(fog,'M-20 -17L-16 -15L-18 -11L-15 -1L-18 -1L-22 -12ZM-9 -18L3 -20L16 -18L20 -3L17 -7L15 -13L6 -13L0 -15L-10 -13Z')+
    p(coal,'M-21 -23L-14 -28Q-7 -22 -12 -16L-18 -16L-22 -12ZM14 -21L19 -21L20 -12L17 -10Z')+
    s(milk,1,'M-22 -32Q-16 -38 0 -34Q9 -33 17 -42M21 -22L23 -9')+
    t(25,-33,-17,catFace(c,2))
}

function bound(c) {
  const [ink,hair,sheen,low,skin,peach,sun,shade,cloth,white,indigo,blue,denim,maroon,rust,gold,fog,cream,milk]=c
  return p(cream,'M-18 -24C-30 -20 -47 -26 -50 -38Q-52 -44 -45 -44Q-40 -28 -18 -32Z')+
    p(fog,'M-44 -31Q-36 -26 -22 -27L-21 -23Q-39 -23 -44 -31Z')+
    p(fog,'M-22 -28L-15 -21L-12 -14L-9 -9Q-6 -8 -7 -5L-15 -5L-26 -18ZM13 -20L19 -17L8 -6Q14 -5 13 0L4 0L2 -8Z')+
    p(cream,'M-24 -28Q-15 -37 -4 -34L8 -33L23 -36L26 -25Q17 -14 10 -16L-9 -18Q-15 -11 -24 -11L-31 -5Q-29 -1 -32 0L-39 -1L-36 -9L-30 -17Z')+
    p(fog,'M-24 -20Q-19 -19 -15 -27Q-12 -31 -6 -27Q-10 -18 11 -19L14 -16L-10 -17Q-14 -12 -24 -11L-36 -3L-31 -10L-22 -15Z')+
    p(cream,'M8 -24L21 -26Q24 -21 27 -17L39 -13Q44 -9 41 -7L37 -9L20 -10Z')+
    p(fog,'M7 -23Q16 -18 24 -13L33 -10L20 -10L12 -14Z')+
    s(milk,1.6,'M-49 -41Q-47 -46 -45 -43Q-41 -30 -25 -32Q-12 -36 -3 -34L11 -33')+
    t(26,-29,6,catFace(c,3))
}

function cat(variant=0,light='jade'){
  return [saunter,sit,nuzzle,bound][idx(variant)](tones(light))
}

// Forked tail, tapered sickle wings and a small sunlit beak.
const wing=[
  ['M1 -1C5 -16 17 -21 27 -26Q18 -18 15 -7L9 1Z','M-4 -1Q-9 11 -25 19Q-6 17 10 0Z'],
  ['M0 -3Q8 -9 11 -22Q14 -12 12 0Z','M-4 0Q-19 -2 -23 -21Q-11 -6 9 -2L3 3Z'],
  ['M-4 0Q-5 -14 -15 -23Q6 -13 10 -2Z','M-5 1Q-2 12 -23 20Q-4 21 10 2Z'],
  ['M-4 -1Q-12 -10 -26 -13Q0 -15 10 -1Z','M-4 1Q4 8 -8 19Q9 15 11 0Z']
]
function bird(variant=0,light='jade'){
  const c=tones(light), k=idx(variant)
  return p(c[17],wing[k][0])+
    p(c[6],'M23 -4L30 -.4L22 1Z')+
    p(c[18],'M-31 -7L-11 -3Q-4 -4 7 -4L13 -4Q21 -10 25 -2Q14 5 5 4Q-13 3 -30 11L-15 0Z')+
    p(c[18],wing[k][1])
}

module.exports={student,cat,bird}
