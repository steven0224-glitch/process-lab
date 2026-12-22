"use strict";
// Shared plant and thermal apparatus parts. Coordinates are drawing units, not fabrication dimensions.
const plant=(()=>{
  const {part,bolt,flange,shadow,gauge,pipe,repeat,steel,rim,dark,trim}=metalwork;
  const stops=colors=>colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join("");
  const library=`<svg aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden"><defs>
    <linearGradient id="p-hot">${stops(["#8c2e14","#dc602e","#ffc482","#ec7336","#983214"])}</linearGradient>
    <linearGradient id="p-hot-v" x2="0" y2="1">${stops(["#8c2e14","#dc602e","#ffc482","#ec7336","#983214"])}</linearGradient>
    <linearGradient id="p-cool" x2="0" y2="1">${stops(["#124f9c","#2892e6","#8adefa","#2078cc","#114388"])}</linearGradient>
    <linearGradient id="p-brick" x2=".15" y2="1">${stops(["#d6c4b6","#eadcd0","#cbb5a3","#b19784"])}</linearGradient>
    <linearGradient id="p-insul" x2="0" y2="1">${stops(["#f3eee4","#fbf9f3","#e4dccd","#d8cebc"])}</linearGradient>
    <linearGradient id="p-molten" x2=".1" y2="1">${stops(["#ffd18a","#f28b3c","#d15522","#9b3413"])}</linearGradient>
    <linearGradient id="p-furnace" x2="0" y2="1">${stops(["#4f271d","#8b3a21","#c85a2c","#6d2e1c"])}</linearGradient>
    <linearGradient id="p-glass-v" x2="0" y2="1">${stops(["#25436345","#ffffff38","#ffffff06","#1e4e800a","#0c33554d"])}</linearGradient>
    <radialGradient id="p-bead-hot" cx=".34" cy=".24" r=".78">${stops(["#ffe6bd","#f68d45","#c9491c","#7c270d"])}</radialGradient>
    <radialGradient id="p-bead-steel" cx=".34" cy=".24" r=".78">${stops(["#ffffff","#dce8f0","#8ca5b8","#385268"])}</radialGradient>
    <pattern id="p-brick-pat" width="18" height="12" patternUnits="userSpaceOnUse">
      <path d="M0 0H18M0 6H18M9 0V6M0 6V12M18 6V12" stroke="#7d6454" stroke-width=".9" opacity=".62"/>
    </pattern>
    <pattern id="p-fiber" width="14" height="14" patternUnits="userSpaceOnUse">
      <path d="M1 3Q5 1 9 4M5 10Q9 7 13 11M2 12Q6 9 4 5M10 1Q13 5 9 8" fill="none" stroke="#8c7f6c" stroke-width=".95" opacity=".58"/>
    </pattern>
    <pattern id="p-ring" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="3.4" fill="#eef5f9" stroke="#506c82" stroke-width="1"/>
      <circle cx="4" cy="4" r="1.5" fill="#bfd6e6"/>
      <circle cx="10" cy="10" r="3.4" fill="#eef5f9" stroke="#506c82" stroke-width="1"/>
      <circle cx="10" cy="10" r="1.5" fill="#bfd6e6"/>
      <circle cx="10" cy="3.5" r="2.6" fill="#d8e7f2" stroke="#526e82" stroke-width=".85"/>
    </pattern>
    <pattern id="p-mesh" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 3H6M3 0V6" stroke="#395770" stroke-width=".85" opacity=".68"/>
    </pattern>
    <pattern id="p-fin" width="6" height="10" patternUnits="userSpaceOnUse">
      <path d="M3 0V10" stroke="#587388" stroke-width="1.15" opacity=".65"/>
    </pattern>
  </defs></svg>`;
  document.body.insertAdjacentHTML("beforeend",library);

  const rct=(x,y,w,h,fill,stroke=dark,rx=3,sw=1.4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

  // Centrifugal pump matching metalwork pump style, scaled around (x, y).
  const pump=(x,y,s=1,showBase=true,impScale=1)=>{
    const blades=repeat(7,i=>`<path d="M7-9Q34-32 45-8Q28-22 10-3Z" transform="rotate(${i*360/7})" fill="${steel}" stroke="${dark}" stroke-width="1.1"/>`);
    const base=showBase?rct(-44,50,88,12,steel,dark,2,1.4)+rct(-56,60,112,9,rim,dark,2,1.4)+bolt(-46,64.5,.7)+bolt(46,64.5,.7):"";
    const imp=impScale===1?blades:`<g transform="scale(${impScale.toFixed(3)})">${blades}</g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${base}
      <circle r="60" fill="url(#m-panel)" stroke="${dark}" stroke-width="2"/>
      <circle r="49" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.5"/>
      ${repeat(10,i=>bolt(54.5*Math.cos(i*Math.PI/5),54.5*Math.sin(i*Math.PI/5),.78))}
      <g data-stream="rotor" data-kind="rotor">${imp}</g>
      <circle r="12" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>${bolt(0,0,1.3)}</g>`;
  };

  // Horizontal finned industrial electric motor with terminal box and shaft coupling.
  const motor=(x,y,w=66,h=46)=>{
    const cy=y+h/2,fins=5,dy=(h-14)/(fins-1);
    return `<g>
      ${rct(x+w*.16,y-10,w*.34,11,steel,dark,2,1.2)}
      ${rct(x+10,y,w-20,h,"url(#m-casing)",dark,3,1.5)}
      ${repeat(fins,i=>`<path d="M${x+13} ${(y+7+i*dy).toFixed(1)}H${x+w-13}" stroke="#87acbf" stroke-width="1.7"/>`)}
      <path d="M${x+10} ${y}Q${x-2} ${y+6} ${x-2} ${cy}Q${x-2} ${y+h-6} ${x+10} ${y+h}Z" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>
      <path d="M${x+w-10} ${y}L${x+w} ${y+6}V${y+h-6}L${x+w-10} ${y+h}Z" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>
      ${rct(x+w,cy-4.5,14,9,rim,dark,1.5,1.2)}
      ${rct(x+w+4,cy-7,6,14,steel,dark,1.5,1.2)}
      ${rct(x+10,y+h-2,12,10,rim,dark,1.5,1.2)}${rct(x+w-22,y+h-2,12,10,rim,dark,1.5,1.2)}</g>`;
  };

  // Vertical pressure column with dished elliptical heads, girth flanges and cutaway glass.
  const column=(x,y,w,h,inside="",opts={})=>{
    const cx=x+w/2,ry=Math.min(13,w*.22),by=y+h;
    const skirt=opts.skirt!==false?`<path d="M${x+6} ${by-2}L${x+2} ${by+12}H${x+w-2}L${x+w-6} ${by-2}Z" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>${rct(x-2,by+11,w+4,4,rim,dark,1,1.2)}`:"";
    const mw=opts.manhole?`<g transform="translate(${x+w-1} ${opts.manhole})">${rct(-2,-7,9,14,rim,dark,1.5,1.2)}${bolt(2.5,-4,.42)}${bolt(2.5,4,.42)}</g>`:"";
    const pad=opts.pad??6;
    return `<g>${opts.shadow!==false?shadow(cx,by+(opts.skirt!==false?16:6),w*.76,6):""}${skirt}
      <path d="M${x} ${y+ry}A${w/2} ${ry} 0 0 1 ${x+w} ${y+ry}V${by-ry}A${w/2} ${ry} 0 0 1 ${x} ${by-ry}Z" fill="${steel}" stroke="${dark}" stroke-width="1.6"/>
      ${rct(x+pad,y+ry+2,w-2*pad,h-2*ry-4,"#eef7fc",trim,3,1.1)}
      ${inside}
      ${rct(x+pad,y+ry+2,w-2*pad,h-2*ry-4,"url(#m-clear)",trim,3,1.1)}
      <path d="M${x+pad+5} ${y+ry+7}V${by-ry-7}M${x+w-pad-5} ${y+ry+7}V${by-ry-7}" stroke="#fff" stroke-width="2.2" opacity=".62"/>
      ${[y+ry,by-ry-5].map(fy=>rct(x-3,fy,w+6,5,rim,dark,1.5,1.2)+bolt(x+4,fy+2.5,.45)+bolt(cx,fy+2.5,.45)+bolt(x+w-4,fy+2.5,.45)).join("")}
      ${mw}</g>`;
  };

  // Compact CSTR tank with cutaway glass, liquid fill, optional drive motor and impeller.
  const miniTank=(x,y,w,h,fill=0.7,opts={})=>{
    const cx=x+w/2,ry=Math.max(3,Math.min(7,w*.14)),pad=Math.max(3,Math.round(w*.09));
    const iw=w-2*pad,ih=h-2*ry-6,iy=y+ry+3,f=Math.max(0,Math.min(1,fill)),lh=ih*f,ly=iy+ih-lh;
    const liqColor=opts.liquid||"url(#m-liquid)",surfColor=opts.surface||"#81d5f6",surfStroke=opts.surfaceStroke||"#1b66a0";
    const feet=opts.feet!==false?part("foot",x+w*.24,y+h-2,Math.min(.55,w/100))+part("foot",x+w*.76,y+h-2,Math.min(.55,w/100)):"";
    const motor=opts.motor?part("drive",cx,y-4,Math.min(.46,w/92)):"";
    const agi=opts.agitator?`<rect x="${cx-1.6}" y="${y+2}" width="3.2" height="${h-ry-12}" fill="${steel}" stroke="${dark}" stroke-width=".8"/>
      <path d="M${cx-iw*.32} ${y+h-ry-14}L${cx+iw*.32} ${y+h-ry-8}M${cx-iw*.32} ${y+h-ry-8}L${cx+iw*.32} ${y+h-ry-14}" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>`:"";
    return `<g>${opts.shadow!==false?shadow(cx,y+h+(opts.feet!==false?11:4),w*.68,5):""}${feet}
      ${rct(x,y,w,h,steel,dark,Math.min(9,w*.18),1.4)}
      <ellipse cx="${cx}" cy="${y+ry*.5}" rx="${w/2}" ry="${ry}" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>
      <ellipse cx="${cx}" cy="${y+ry*.55}" rx="${w*.41}" ry="${ry*.6}" fill="url(#m-casing)"/>
      ${rct(x+pad,iy,iw,ih,"#e8f4fc",trim,2,1)}
      ${f>0.01?`<rect x="${x+pad}" y="${ly.toFixed(1)}" width="${iw}" height="${lh.toFixed(1)}" fill="${liqColor}" opacity="${opts.opacity??.82}"/><ellipse cx="${cx}" cy="${ly.toFixed(1)}" rx="${iw/2}" ry="${Math.max(2,ry*.48)}" fill="${surfColor}" stroke="${surfStroke}" stroke-width=".9"/>`:""}
      ${opts.inside||""}${agi}
      ${rct(x+pad,iy,iw,ih,"url(#m-clear)",trim,2,1)}
      <path d="M${x+pad+3} ${iy+4}V${iy+ih-4}" stroke="#fff" stroke-width="1.8" opacity=".6"/>
      ${motor}</g>`;
  };

  // Finned-tube heat exchanger coil (condenser or evaporator).
  const coil=(x,y,w,h,hot=true)=>{
    const tube=hot?"url(#p-hot-v)":"url(#p-cool)",tint=hot?"#fceee6":"#e4f3fc";
    const rows=3,dy=(h-12)/(rows-1);
    return `<g>${rct(x,y,w,h,tint,dark,4,1.5)}
      ${rct(x+7,y+2,w-14,h-4,"url(#p-fin)","none",0,0)}
      ${repeat(rows,i=>`<rect x="${x+5}" y="${(y+4+i*dy).toFixed(1)}" width="${w-10}" height="4.4" rx="2" fill="${tube}" stroke="${dark}" stroke-width=".85"/>`)}
      ${rct(x-2,y-1,9,h+2,steel,dark,2,1.3)}${rct(x+w-7,y-1,9,h+2,steel,dark,2,1.3)}
      ${bolt(x+2.5,y+5,.45)}${bolt(x+2.5,y+h-5,.45)}${bolt(x+w-2.5,y+5,.45)}${bolt(x+w-2.5,y+h-5,.45)}</g>`;
  };

  // Reciprocating compressor with finned cylinder and flywheel casing.
  const compressor=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">
    ${rct(-18,13,36,6,rim,dark,1.5,1.2)}
    ${rct(-13,-19,26,20,steel,dark,3,1.4)}
    ${repeat(4,i=>`<path d="M-15 ${-15+i*4.2}H15" stroke="${dark}" stroke-width="1.3"/>`)}
    ${rct(-16,-23,32,6,rim,dark,2,1.3)}${bolt(-11,-20,.42)}${bolt(11,-20,.42)}
    <circle cy="3" r="15" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.5"/>
    <circle cy="3" r="10.5" fill="url(#m-panel)" stroke="${dark}" stroke-width="1.2"/>
    <g transform="translate(0 3)"><g data-stream="cycle" data-kind="rotor">
      <path d="M-8 0H8M0-8V8" stroke="${dark}" stroke-width="2" stroke-linecap="round"/>
    </g></g>
    ${bolt(0,3,.65)}</g>`;

  // Pneumatic control valve with diaphragm actuator dome.
  const valve=(x,y,s=1,hot=false)=>`<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-14-18A14 10 0 0 1 14-18Z" fill="${hot?"url(#m-amber)":"url(#m-casing)"}" stroke="${dark}" stroke-width="1.3"/>
    ${rct(-15,-19,30,4,rim,dark,1,1.1)}
    <path d="M-6-15V-4M6-15V-4M0-15V0" stroke="${dark}" stroke-width="1.6"/>
    <path d="M-12-7L12 7V-7L-12 7Z" fill="${steel}" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle r="4" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>
    ${flange(-13,0,.45)}${flange(13,0,.45)}</g>`;

  // Expansion valve (TXV) with thermal sensing bulb.
  const txv=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-9-11L9 11H-9L9-11Z" fill="${steel}" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M0 0H12" stroke="${dark}" stroke-width="2"/>
    <circle cx="15" cy="0" r="6" fill="url(#m-amber)" stroke="${dark}" stroke-width="1.3"/>
    <circle cx="15" cy="0" r="2.2" fill="#ffe4b8"/></g>`;

  // Shell-and-tube horizontal exchanger (for condenser, reboiler, steam heater).
  const shell=(x,y,w,h,hot=true,inside="")=>{
    const r=h/2;
    return `<g>
      <path d="M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z" fill="${rim}" stroke="${dark}" stroke-width="1.5"/>
      ${rct(x+r+2,y+3,w-2*r-4,h-6,hot?"#fce9df":"#e6f4fc",trim,2,1)}
      ${inside}
      ${rct(x+r+2,y+3,w-2*r-4,h-6,"url(#p-glass-v)",trim,2,1)}
      ${rct(x+r-2,y-2,5,h+4,steel,dark,1,1.1)}${rct(x+w-r-3,y-2,5,h+4,steel,dark,1,1.1)}</g>`;
  };

  // Coiled tubular PFR with bolted inlet/outlet headers and U-bends.
  const pfr=(x,y,w,h,passes=4,fillColor="#e36d33")=>{
    const dy=passes>1?(h-12)/(passes-1):0;
    let d=`M${x+8} ${y+6}`;
    for(let i=0;i<passes;i++){
      const yy=y+6+i*dy,dir=i%2===0;
      const xEnd=dir?x+w-10:x+10;
      d+=`L${xEnd.toFixed(1)} ${yy.toFixed(1)}`;
      if(i<passes-1){
        const r=dy/2;
        d+=`A${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${dir?1:0} ${xEnd.toFixed(1)} ${(yy+dy).toFixed(1)}`;
      }
    }
    return `<g>${shadow(x+w/2,y+h+9,w*.56,5)}
      ${rct(x+w*.22,y-2,6,h+10,rim,dark,1.5,1.1)}${rct(x+w*.72,y-2,6,h+10,rim,dark,1.5,1.1)}
      ${pipe(d,8)}
      <path d="${d}" fill="none" stroke="${fillColor}" stroke-width="3.6" opacity=".78" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#fff" stroke-width="1" opacity=".55" stroke-linecap="round" stroke-linejoin="round"/>
      ${flange(x+4,y+6,.42)}${flange(passes%2?x+w-4:x+4,(y+6+(passes-1)*dy),.42)}</g>`;
  };

  // Industrial controller / transmitter cabinet with dark readout window.
  const box=(x,y,w,h,accent="#114fc0",inside="")=>`<g>
    ${rct(x,y,w,h,steel,dark,5,1.5)}
    ${rct(x+5,y+5,w-10,h-10,"url(#m-panel)",trim,2.5,1)}
    ${rct(x+9,y+9,w-18,Math.max(12,h*.42),dark,trim,2,1)}
    <circle cx="${x+w-11}" cy="${y+h-9}" r="3" fill="${accent}" stroke="${dark}" stroke-width=".9"/>
    ${bolt(x+4,y+4,.38)}${bolt(x+w-4,y+4,.38)}${bolt(x+4,y+h-4,.38)}${bolt(x+w-4,y+h-4,.38)}
    ${inside}</g>`;

  // Blower / fan unit mounted on left end of a wind duct.
  const blower=(x,y,h)=>{
    const cy=y+h/2,r=h*.38;
    return `<g>${rct(x,y-2,28,h+4,steel,dark,4,1.5)}
      <circle cx="${x+14}" cy="${cy}" r="${r.toFixed(1)}" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.4"/>
      <g transform="translate(${x+14} ${cy})"><g data-stream="rotor" data-kind="rotor">
        ${repeat(6,i=>`<path d="M2-3L${(r-3).toFixed(1)}-5L${(r-3).toFixed(1)} 2L2 2Z" transform="rotate(${60*i})" fill="${steel}" stroke="${dark}" stroke-width=".8"/>`)}
      </g><circle r="4.5" fill="${rim}" stroke="${dark}" stroke-width="1"/></g>
      ${rct(x+25,y-5,7,h+10,rim,dark,1.5,1.3)}${bolt(x+28.5,y+2,.45)}${bolt(x+28.5,y+h-2,.45)}</g>`;
  };

  return {rct,pump,motor,column,miniTank,coil,compressor,valve,txv,shell,pfr,box,blower};
})();
