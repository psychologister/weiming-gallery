'use strict';
// Hand-drawn elevations. Each fragment has its foot (boat: waterline)
// at (0,0). The default light enters from screen right.
const pigments = {
  //   ink      roof     roofLit  brick    brickLit porcelain rim     bounced   beam     fleck
  jade:  '244152 365968 628584 72888a b3bba3 d9d6ac fff2bf 589188 855c57 98b48b',
  blue:  '233659 374d76 6683a7 8386a8 b8b6c8 e2d7cf fff6cf 5289a9 975d70 a6caca',
  amber: '3d3f5b 575c72 998987 9e8891 cab19f e8c8a9 fff0c5 747f88 a85e53 f7be8c',
  plum:  '3e304f 604560 9c6e7c 9a7187 d3968d f3bc9c ffe9bb 527779 99495d dca292'
};
const inks = light => (pigments[light] || pigments.jade).split(' ').map(s=>'#'+s);
const k = n => +(Math.round(n*10)/10);
const a = opacity => opacity===1?'':' opacity="'+k2(opacity)+'"';
const k2=n=>Math.round(n*100)/100;
const path=(fill,d,opacity=1)=>'<path fill="'+fill+'" d="'+d+'"'+a(opacity)+'/>';
const poly=(c,pts,o=1)=>path(c,'M'+pts.map(k).join(' ')+'Z',o);
const dot=(c,x,y,r,o=1)=>'<circle cx="'+k(x)+'" cy="'+k(y)+'" r="'+k(r)+'" fill="'+c+'"'+a(o)+'/>';
const at=(x,y,s)=>'<g transform="translate('+k(x)+' '+k(y)+')">'+s+'</g>';
function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function daub(c,x,y,w,h,dir,o=1) {
  return poly(c,[x,y, x+w*.21,y-h*.26,x+w*.58,y+dir*.6,x+w,y+dir,x+w*.84,y+dir+h*.66,x+w*.4,y+h+dir*.46,x+w*.05,y+h*.63],o);
}
function tower(variant=0,light='jade'){
  const v=variant&3, print=v===1, brush=v===2, dusk=v===3;
  const [ink,shade,slate,half,stone,sun,edge,refl,wood,pollen]=inks(light);
  const rnd=random(882+v), top=[35,37,35,39][v], a=print?34:33, b=print?39:37;
  const w = y=>a+(b-a)*Math.min(1,(y-top)/202);
  const Y = i=>k(top+i*(print?13.85:14.25)+i*i*.115);
  const body=dusk?shade:half, right=dusk?half:stone, left=dusk?ink:shade;
  let t='';
  // Masonry turns just left of centre. Sunlight reaches this plane as
  // one continuous area with irregular cut-outs from the roof shadows.
  t+=poly(body,[-a,top,a,top,b,230,b,300,-b,300,-b,230]);
  t+=poly(left,[-a,top,-5,top,-9,218,-7,268,-8,300,-b,300,-b,230],.81);
  const turn=print?'M-4 36L28 36 32 233 35 300-5 300-8 252 5 205-7 160 1 98Z':
    'M-6 34L31 34 36 242 36 300H14Q19 271 11 243C-5 184 4 137-3 100Z';
  t+=path(right,turn,dusk?.6:.9);
  t+=poly(dusk?stone:sun,[20,top,a,top,b,227,b,300,30,300,25,206,23,142,24,128],dusk?.58:.76);
  t+=poly(refl,[-a,top,-a+5,top,-b+5,234,-b+4,300,-b,300,-b,236],.52);
  if(brush){
    t+=path(sun,'M9 49L28 47V80L24 87L29 90L19 123L14 124L11 156L4 155L8 138L5 137L13 89Z',.43);
    t+=path(refl,'M-27 90L-13 111L-17 114L-2 137L-7 139L2 160L-2 168L7 181L-2 221L-17 193Z',.39);
    for(let i=0;i<63;i++){
      const x=-34+rnd()*57, y=top+10+rnd()*238;
      t+=daub([pollen,slate,refl,wood,edge][i%5],x,y,3+rnd()*8,3+rnd()*8,rnd()*2-1,.17+rnd()*.23);
    }
  }
  t+=path(left,'M-36 186L-21 189L-16 199L-10 197L2 224L17 234L12 238L30 262L37 262V299H-37Z',dusk?.58:.19);
  // Recessed entrance, often partly hidden by the willow bank.
  t+=path(left,'M-17 300V275Q-16 261-5 261Q5 261 6 275V300Z');
  t+=path(ink,'M-15 300V276Q-14 264-5 264Q2 265 3 276V300Z');
  t+=path(ink,'M-41 300L-41 293-37 291H37L41 293V300Z');
  t+=path(half,'M-36 292H38L40 294H-16Z');
  // Thirteen eaves. Slow changes in pitch, outward reach, shadow and
  // glazing keep the tower readable even at 130px in a distant plane.
  for(let i=0;i<13;i++){
    const y=Y(i), wn=k(w(y)), q= i===12?1.12:1;
    const reach=k([51.2,51.4,52.8,50.7][v]+i*.47+(i===12?1.5:0));
    const h=k((i===12?9.8:5.5)+.72*Math.cos(.91*i+.7)), s=wn+5;
    let e='';
    if(i>0){
      e+=poly(dusk?shade:slate,[-s-4,-2,-s,-3,-wn,-6.8,-12,-6.1,wn,-6.9,s,-2,s+3,-2,s,.5,1,1,-s,.4]);
      if(print){
        e+=poly(half,[-wn,-6.7,-9,-6,-12,-1.7,-s,-2.3]);
        e+=poly(sun,[-9,-6,wn,-6.7,s,-2.6,-12,-1.7],.78);
      }else{
        e+=poly(dusk?slate:stone,[-9,-5.7,wn,-6.6,s+2,-1,-10,-1.5],dusk?.45:.76);
      }
    }
    // Underside and broken shadows, cast across the windows.
    e+=poly(left,[-wn,1,wn,1,wn,h-1,24,h-.7,19,h+.3,5,h-.2,-8,h+1.6,-19,h,-wn,h-1.6],dusk?.85:.71);
    if(i===12){
      e+=poly(shade,[-wn,2,wn,2,wn,9,26,8,7,17,-4,17,-11,21,-wn,14],.65);
      e+=poly(slate,[-wn,19,-6,21,wn,17,wn,20,-7,24,-wn,22],.63);
    }else if(!dusk){
      const part=print?[[-27,2.1],[-13,2.8],[5,3],[21,2.8],[31,2.1]]:[[-14,2.1],[7,2.3],[24,1.9]];
      for(const [x,r] of part){
        if(!print&&((x<0&&i%3===0)||(x>15&&i%4===0)))continue;
        const yy=k(5.5+.25*Math.sin(i)+i*.09), z=x+i*.075;
        e+=poly(ink,[z-r,yy+2.7,z-r,yy-.2,z,yy-2,z+r,yy-.2,z+r,yy+2.7],print?.81:.54);
        if(print)e+=poly(stone,[z+r,yy-1,z+r+1,yy,z+r+1,yy+2.6,z+r,yy+2.6],.79);
      }
    }
    // Each family has a different cut to the roof silhouette.
    if(print){
      e+=poly(ink,[-reach,-6,-reach+5,-3,-34,-2,-12,-4,26,-2,reach-7,-3,reach,-6,reach-3,0,reach-9,1,reach-10,3,-11,4*q,-reach+10,2,-reach+5,0]);
      e+=poly(slate,[-reach,-6,-45,-4,-12,-6,34,-4,reach,-6,reach-2,-4,40,-2,-12,-3,-44,-1]);
      e+=poly(edge,[-13,-5.8,32,-4.5,reach-1,-6,reach-3,-4.8,27,-3.3,-13,-4.7],.83);
      for(let j=-31;j<=33;j+=8)e+=poly(j<0?shade:slate,[j-1,1,j+3,1,j+2,4.4,j+.5,4.6]);
    }else{
      const r=reach, tip= k((dusk?5.3:4.7)+.42*Math.sin(i*1.35));
      e+=path(dusk?ink:shade,`M${-r} ${-tip}Q${-r+11} -1.5 -9 -3.2Q32 -1.1 ${r} ${-tip}L${r-3} -.3 ${r-9} 1.8Q15 4 -8 ${k(4.2*q)}Q-35 3.8 ${-r+7} .9L${-r+3} .1Z`);
      e+=poly(ink,[-r,-tip,-r+4,-3.8,-9,-2.5,-11,3.8,-r+9,1.9,-r+3,-.6],.81);
      e+=poly(slate,[-9,-2.7,27,-2.4,r-2,-tip+.4,r-5,-2,18,-.4,-10,-.3],dusk?.32:.78);
      e+=poly(edge,[20,-3.1,r-6,-tip+.7,r,-tip-.7,r-2,-tip+.8,37,-2.75],dusk?.97:.76);
      if(dusk){
        e+=poly(sun,[wn-2,2,wn,1,wn,9,wn-1.4,8]);
        e+=poly(stone,[6,2.1,35,1.7,14,2.8],.84);
      }
      if(brush){
        for(let j=0;j<12;j++){
          const x=-43+rnd()*74,yy=-2.9+rnd()*3;
          e+=daub([stone,wood,refl,ink,slate,pollen][j%6],x,yy,4+10*rnd(),1.1+rnd()*1.5,.4-rnd()*1.7,.34+rnd()*.36);
        }
        e+=daub(sun,17+rnd()*21,-5,6,1.6,-.7,.86);
      }
    }
    t+=at(0,y,e);
  }
  // Slender finial, faceted pitched cap and glints along two hips.
  let roof=path(shade,'M-2 -24H3Q12 -11 41 -5L50 -5Q38 -2 -8 -2Q-34 -2 -51 -5L-40 -5Q-11 -11 -2 -24Z');
  roof+=path(ink,'M-3 -23Q-11 -12 -40 -5L-50 -5Q-31 -2 -11 -2L0 -23Z',.81);
  roof+=path(dusk?half:slate,print?'M0 -24L5 -21 20 -12 32 -6 21 -4 -10 -3Z':'M0 -24Q10 -15 26 -6L-10 -3Q-3 -12 0 -24Z');
  roof+=path(dusk?stone:sun,'M2 -24Q13 -12 41 -5L27 -5Q12 -11 2 -24Z',.83);
  roof+=path(stone,'M0 -24Q-2 -13 -10 -3L-8 -3Q-1 -13 0 -24Z',.77);
  roof+=path(edge,'M3 -24Q19 -11 39 -6L37 -5Q12 -13 3 -24Z',.93);
  if(print||brush){
    for(let j=0;j<6;j++)roof+=poly(j<3?slate:stone,[-1+j*.35,-21,-28+j*10,-5,-26+j*10,-5],.67);
    roof+=poly(stone,[-49,-5,-48,-8,-47,-5,-41,-5,-46,-4]);
    roof+=poly(edge,[44,-5,47,-9,47,-5,51,-6,48,-4]);
  }
  roof+=poly(ink,[0,-top,1,-29,2.7,-27,2,-25,4,-21,-4,-21,-2.4,-25,-2.8,-27,-1,-29]);
  roof+=path(slate,'M0 -30L3 -27 2 -24 4 -22H0Z');
  roof+=dot(edge,1.5,-27,1.1);
  t+=at(0,top,roof);
  if(dusk)t+=poly(sun,[a-1,top+4,a,top+3,b,Y(12),b,278,b-1,267,a-1,112],.48);
  return at(0,-300,t);
}

function hall(variant=0,light='jade'){
  const [ink,shade,slate,half,stone,sun,edge,refl,wood]=inks(light);
  const dark=(variant&3)===3;
  let t=path(shade,'M-94 0V-49H94V0Z');
  t+=path(dark?slate:stone,'M-94 -36H94V0H-94Z');
  for(let i=0;i<9;i++){
    const x=-82+20*i;
    t+=poly(ink,[x-4,-35,x+9,-35,x+9,-11,x-4,-11]);
    if(i!==4){
      const line=[-18,-20,-21,-19,0,-15,-19,-22,-22][i];
      t+=poly(slate,[x-3,-33,x+8,-33,x+8,line-2,x+4,line,x+1,line-1,x-3,line+1],.86);
      t+=poly(half,[x+1,-30,x+1.9,-31,x+1.9,-11,x+1,-11],.66);
      t+=poly(ink,[x-3,-26,x+8,-26,x+8,-25,x-3,-25]);
    }else{
      t+=poly(wood,[x-3,-32,x+7,-32,x+7,-8,x-3,-8]);
      t+=poly(ink,[x+1,-32,x+2,-32,x+2,-8,x+1,-8]);
    }
    t+=poly(wood,[x-8,-43,x-4,-43,x-4,0,x-8,0]);
    t+=poly(dark?half:sun,[x-5,-33,x-4,-33,x-4,-1,x-5,-1],.85);
  }
  t+=path(ink,'M-97 -39H96L91 -31L-8 -30L-65 -17L-94 -28Z',.55);
  t+=path(ink,'M-9 -42H9V-35H-9Z');
  t+=path(stone,'M-6 -40H-3V-38H-6Z M-1 -40H1V-38H-1Z M3 -40H5V-38H3Z',.73);
  t+=path(half,'M-100 -8H100V0H-100Z');
  t+=path(stone,'M-97 -9H99L100 -6H-100Z');
  t+=path(shade,'M-73 -91H73Q80 -64 111 -49L104 -42H-105L-112 -49Q-83 -63 -73 -91Z');
  t+=path(slate,'M-73 -90H73Q78 -65 109 -49Q20 -45 -107 -49Q-82 -65 -73 -90Z');
  t+=path(ink,'M-73 -90Q-83 -63 -111 -49L-89 -48Z',.49);
  t+=path(half,'M73 -90Q87 -57 109 -49L82 -48Z');
  if(!dark)t+=path(stone,'M-41 -87H70L82 -49L66 -49L45 -57L47 -62L-34 -71Z',.38);
  for(let i=-16;i<=16;i++){
    const x=i*4.25;
    t+=poly(i%4===0?stone:shade,[x,-87,x+1,-87,x*1.22+1.3,-49,x*1.22,-49],.53);
  }
  t+=path(ink,'M-77 -96L-71 -92H70L76 -96L75 -88H-75Z M-112 -52Q0 -46 112 -52L109 -47H-109Z');
  t+=path(dark?stone:sun,'M-73 -92H74V-90H-73Z M-37 -49L79 -51L111 -53L110 -50L84 -48Z');
  t+=path(shade,'M-73 -100L-68 -96L-69 -91H-74Z M71 -100L75 -97L73 -91H68Z');
  t+=path(edge,'M71 -100L76 -97L74 -94Z M70 -91H74V-88Z');
  return t;
}

function boat(variant=0,light='jade'){
  const [ink,shade,slate,half,stone,sun,edge,refl]=inks(light);
  const dark=(variant&3)===3;
  let t=path(half,'M-104 -29L-64 -30L-45 -22H62Q91 -22 104 -39Q103 -10 78 0H-79L-92 -8Z');
  t+=path(dark?half:stone,'M-102 -27L-65 -27L-44 -20H67Q90 -20 103 -35L97 -18L81 -8H-65L-80 -18Z');
  t+=path(shade,'M-103 -27L-79 -28L-56 -8H79L93 -14L79 0H-81L-94 -10Z',.75);
  t+=path(refl,'M-83 -5L21 -6L56 -8L82 -6L77 0H-79Z',.69);
  t+=path(dark?stone:sun,'M-104 -31L-64 -32L-44 -24L53 -25Q89 -25 104 -42L104 -36Q89 -20 58 -19H-47L-66 -27H-102Z');
  t+=path(edge,'M-103 -31L-65 -32L-60 -30H-103Z M-33 -24L58 -25L43 -23H-31Z M73 -27Q95 -32 104 -42L103 -38L95 -33Z');
  t+=path(slate,'M-73 -25L-46 -16H62L84 -21L68 -14H-47Z',.64);
  t+=poly(ink,[-81,-2,79,-2,77,0,-79,0],.72);
  if((variant&3)===2){
    for(let i=0;i<8;i++)t+=daub(i%2?edge:refl,-59+i*16,-12+i%3,6,1.8,-1,.49);
  }
  return t;
}

function pavilion(variant=0,light='jade'){
  const [ink,shade,slate,half,stone,sun,edge,refl,wood]=inks(light);
  const dark=(variant&3)===3;
  let t=path(slate,'M-57 -5H57V0H-57Z M-52 -9H52V-5H-52Z');
  t+=path(stone,'M-53 -10H53L54 -7H-53Z M-36 -5H58V-3H-37Z');
  for(const x of [-43,-23,23,43]){
    t+=poly(x===-23||x===23?ink:wood,[x-2.5,-64,x+2.5,-64,x+2.5,-10,x-2.5,-10]);
    t+=poly(half,[x-4,-16,x+4,-16,x+4,-10,x-4,-10]);
    t+=poly(dark?half:sun,[x+1,-43,x+2.4,-43,x+2.4,-17,x+1,-17],.9);
  }
  t+=path(wood,'M-51 -28H-12V-25H-51Z M13 -28H51V-25H13Z M-50 -21H-13V-17H-50Z M12 -21H49V-17H12Z');
  for(const x of [-46,-37,-30,-16,16,30,37,46])t+=poly(shade,[x,-27,x+2,-27,x+2,-10,x,-10]);
  t+=path(ink,'M-55 -62H55L49 -52H39L27 -44H-27L-38 -52H-49Z');
  t+=path(wood,'M-41 -50L-25 -45H26L40 -50L33 -43H-32Z');
  t+=path(shade,'M-2 -98Q-25 -68 -63 -66L-70 -69L-61 -59H62L70 -69L63 -66Q25 -69 2 -98Z');
  t+=path(slate,'M0 -98L-28 -65L1 -61L35 -64Z');
  t+=path(dark?half:stone,'M1 -98Q25 -70 60 -66L32 -64Q16 -77 1 -98Z');
  t+=path(ink,'M-70 -69L-59 -65L0 -63L55 -64L70 -69L65 -61L49 -57H-52L-65 -62Z');
  t+=path(edge,'M3 -96Q30 -67 60 -67Q30 -64 3 -96Z M10 -64L61 -66L69 -69L67 -66L59 -63Z');
  t+=path(shade,'M0 -108L3 -103V-100L6 -95H-6L-3 -100V-103Z');
  t+=dot(sun,1,-102,1.7);
  return t;
}
module.exports={tower,hall,boat,pavilion};
