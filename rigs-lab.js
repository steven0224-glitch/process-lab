"use strict";
// Shared laboratory glassware and benchtop apparatus parts matching metalwork shading.
const glassware=(()=>{
  const {steel,rim,dark,trim,bolt,shadow,repeat}=metalwork;
  const stops=colors=>colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join("");
  const defs=`<svg aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden"><defs>
    <radialGradient id="g-bead-amber" cx=".34" cy=".24" r=".78">${stops(["#ffe3bd","#ee7d38","#b84214","#78250b"])}</radialGradient>
    <radialGradient id="g-bead-ink" cx=".34" cy=".24" r=".78">${stops(["#dce8f2","#738ea6","#37536a","#1c3144"])}</radialGradient>
    <radialGradient id="g-bead-cell" cx=".34" cy=".24" r=".78">${stops(["#ecdcf6","#a874cb","#7a2fa0","#431a5c"])}</radialGradient>
    <linearGradient id="g-glass">${stops(["#395d7942","#ffffff78","#eef7fd14","#ffffff4d","#1c3d5948"])}</linearGradient>
    <linearGradient id="g-liquid-amber" x2=".14" y2="1">${stops(["#ffd29b","#ec823a","#c44b19","#8c2e0c"])}</linearGradient>
    <linearGradient id="g-liquid-pink" x2=".14" y2="1">${stops(["#fcc6de","#e46a9e","#c13672","#8a1e4e"])}</linearGradient>
    <linearGradient id="g-liquid-broth" x2=".14" y2="1">${stops(["#f7edd4","#e1d1a6","#bfa872","#97804c"])}</linearGradient>
    <linearGradient id="g-heat" x2="0" y2="1">${stops(["#ffc88a","#ea5e28","#a82e10"])}</linearGradient>
    <linearGradient id="g-meter" x2="0" y2="1">${stops(["#1b374e","#0f2436"])}</linearGradient>
    <linearGradient id="g-rubber" x2="0" y2="1">${stops(["#50697d","#2d465b","#1a3042"])}</linearGradient>
    <linearGradient id="g-pocket" x2=".2" y2="1">${stops(["#f8fcff","#dbe7f0","#b0c4d4","#7d96aa"])}</linearGradient>
    <linearGradient id="g-precip" x2="0" y2="1">${stops(["#ffffff","#edf4f9","#c7d8e5"])}</linearGradient>
    <linearGradient id="g-sediment" x2="0" y2="1">${stops(["#e2d2c0","#bc9f80","#7c6045"])}</linearGradient>
  </defs></svg>`;
  document.body.insertAdjacentHTML("beforeend",defs);

  const beadFill={blue:"url(#m-bead)",amber:"url(#g-bead-amber)",ink:"url(#g-bead-ink)",cell:"url(#g-bead-cell)"};
  const bead=(x,y,r=4.2,kind="blue",op=1)=>op<=0?"":
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${beadFill[kind]||kind}" stroke="#16324a" stroke-opacity=".28" stroke-width=".6" opacity="${Math.min(1,op).toFixed(3)}"/>`;

  // Retort stand: beveled steel base with bolts and vertical stainless rod.
  const stand=(rodX,yTop,yBot,baseX,baseW)=>
    shadow(baseX+baseW/2,yBot+4,baseW*.56,6)+
    `<rect x="${baseX}" y="${yBot-7}" width="${baseW}" height="8" rx="2.5" fill="${rim}" stroke="${dark}" stroke-width="1.4"/>`+
    `<rect x="${rodX-2.8}" y="${yTop}" width="5.6" height="${yBot-yTop-6}" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.2"/>`+
    `<rect x="${rodX-6}" y="${yBot-11}" width="12" height="6" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.1"/>`+
    bolt(baseX+9,yBot-3,.55)+bolt(baseX+baseW-9,yBot-3,.55);

  // Bosshead and horizontal clamp arm gripping glassware around targetX.
  const clamp=(rodX,targetX,y,gripR=7)=>{
    const dir=targetX>rodX?1:-1,armEnd=targetX-dir*(gripR+1);
    return `<rect x="${rodX-5.5}" y="${y-5}" width="11" height="10" rx="2" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.2"/>`+
      `<path d="M${rodX+dir*5.5} ${y}H${armEnd}" stroke="${dark}" stroke-width="4.2"/>`+
      `<path d="M${rodX+dir*5.5} ${y}H${armEnd}" stroke="#b8ccd9" stroke-width="1.8"/>`+
      `<rect x="${targetX-gripR}" y="${y-3.5}" width="${gripR*2}" height="7" rx="2.5" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`+
      bolt(rodX-dir*4,y,.48);
  };

  // Benchtop magnetic stirrer / hotplate.
  const stirrer=(x,y,w=92,h=22,hot=false)=>
    shadow(x+w/2,y+h+3,w*.54,6)+
    `<rect x="${x}" y="${y+3}" width="${w}" height="${h-3}" rx="4" fill="url(#m-panel)" stroke="${dark}" stroke-width="1.4"/>`+
    `<rect x="${x+4}" y="${y}" width="${w-8}" height="5.5" rx="2" fill="${hot?"url(#g-heat)":steel}" stroke="${dark}" stroke-width="1.2"/>`+
    `<rect x="${x+6}" y="${y+8}" width="${w-12}" height="${h-11}" rx="2" fill="${rim}" stroke="${trim}" stroke-width=".9"/>`+
    `<circle cx="${x+20}" cy="${y+13.5}" r="4" fill="url(#m-casing)" stroke="${dark}" stroke-width="1"/>`+
    `<path d="M${x+20} ${y+13.5}l2.2-2.2" stroke="#dceaf4" stroke-width="1.2"/>`+
    `<circle cx="${x+w-20}" cy="${y+13.5}" r="4" fill="url(#m-casing)" stroke="${dark}" stroke-width="1"/>`+
    `<path d="M${x+w-20} ${y+13.5}l-2-2.3" stroke="#dceaf4" stroke-width="1.2"/>`+
    `<circle cx="${x+w/2}" cy="${y+13.5}" r="2.2" fill="${hot?"#e85a26":"#22a0e6"}"/>`;

  // Digital benchtop meter box; textMarkup must come from note/label/signed (no font-size).
  const meter=(x,y,w,h,textMarkup="",extra="")=>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${steel}" stroke="${dark}" stroke-width="1.5"/>`+
    `<rect x="${x+6}" y="${y+5}" width="${w-12}" height="${h-10}" rx="3" fill="url(#g-meter)" stroke="${trim}" stroke-width="1"/>`+
    extra+textMarkup;

  // Erlenmeyer flask with clipped liquid, elliptical meniscus and glass reflections.
  const erlenmeyer=(cx,topY,botY,neckW,baseW,fillFrac,fillUrl,meniscusColor,inside="",clipId="g-erl")=>{
    const neckBot=topY+14,f=Math.max(0,Math.min(.92,fillFrac));
    const liqY=botY-(botY-neckBot-2)*f;
    const frac=(liqY-neckBot)/(botY-neckBot);
    const halfW=neckW/2+(baseW/2-neckW/2)*Math.max(0,Math.min(1,frac));
    const body=`M${cx-neckW/2} ${topY}V${neckBot}L${cx-baseW/2} ${botY-5}Q${cx-baseW/2-1} ${botY} ${cx-baseW/2+5} ${botY}H${cx+baseW/2-5}Q${cx+baseW/2+1} ${botY} ${cx+baseW/2} ${botY-5}L${cx+neckW/2} ${neckBot}V${topY}Z`;
    return `<defs><clipPath id="${clipId}"><path d="${body}"/></clipPath></defs>`+
      `<path d="${body}" fill="#eaf5fc"/>`+
      `<g clip-path="url(#${clipId})">`+
      (f>0?`<rect x="${cx-baseW/2-2}" y="${liqY.toFixed(1)}" width="${baseW+4}" height="${(botY-liqY+2).toFixed(1)}" fill="${fillUrl}" opacity=".84"/>`+
        `<ellipse cx="${cx}" cy="${liqY.toFixed(1)}" rx="${(halfW-.8).toFixed(1)}" ry="3.6" fill="${meniscusColor}" stroke="${dark}" stroke-opacity=".45" stroke-width=".9"/>`:"")+
      inside+`</g>`+
      `<path d="${body}" fill="url(#g-glass)" stroke="${dark}" stroke-width="1.4"/>`+
      `<path d="M${cx-neckW/2+3} ${neckBot+3}L${cx-baseW/2+8} ${botY-7}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".72"/>`+
      `<path d="M${cx+neckW/2-3} ${neckBot+5}L${cx+baseW/2-9} ${botY-8}" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>`+
      `<ellipse cx="${cx}" cy="${topY}" rx="${neckW/2+2.5}" ry="2.8" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`;
  };

  // Round-bottom boiling flask with clipped liquid and glass sheen.
  const roundFlask=(cx,cy,r,neckH,fillFrac,fillUrl,meniscusColor,inside="",clipId="g-rf")=>{
    const f=Math.max(0,Math.min(.92,fillFrac)),liqY=cy+r-2*r*f;
    const dy=liqY-cy,chord=Math.sqrt(Math.max(4,r*r-dy*dy));
    const nw=r*.36,nt=cy-r-neckH;
    return `<defs><clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${r-1}"/></clipPath></defs>`+
      `<rect x="${(cx-nw).toFixed(1)}" y="${nt.toFixed(1)}" width="${(2*nw).toFixed(1)}" height="${(neckH+6).toFixed(1)}" fill="#eaf5fc" stroke="${dark}" stroke-width="1.4"/>`+
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#eaf5fc"/>`+
      `<g clip-path="url(#${clipId})">`+
      (f>0?`<rect x="${cx-r-2}" y="${liqY.toFixed(1)}" width="${2*r+4}" height="${(cy+r-liqY+2).toFixed(1)}" fill="${fillUrl}" opacity=".82"/>`+
        `<ellipse cx="${cx}" cy="${liqY.toFixed(1)}" rx="${(chord-.8).toFixed(1)}" ry="3.8" fill="${meniscusColor}" stroke="${dark}" stroke-opacity=".45" stroke-width=".9"/>`:"")+
      inside+`</g>`+
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g-glass)" stroke="${dark}" stroke-width="1.5"/>`+
      `<path d="M${(cx-r*.62).toFixed(1)} ${(cy-r*.48).toFixed(1)}A${(r*.78).toFixed(1)} ${(r*.78).toFixed(1)} 0 0 0 ${(cx-r*.58).toFixed(1)} ${(cy+r*.52).toFixed(1)}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".72"/>`+
      `<ellipse cx="${cx}" cy="${nt.toFixed(1)}" rx="${(nw+2.5).toFixed(1)}" ry="2.8" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`;
  };

  // Cylindrical glass cell / beaker with meniscus, optional cap and graduation marks.
  const beaker=(x,y,w,h,fillFrac,fillUrl,meniscusColor,inside="",opts={})=>{
    const {clipId="g-bk",cap=false,ticks=false,ground=true,liqOp=.8}=opts;
    const f=Math.max(0,Math.min(.94,fillFrac)),liqY=y+h-h*f;
    return (ground?shadow(x+w/2,y+h+5,w*.56,6):"")+
      `<defs><clipPath id="${clipId}"><rect x="${x+2}" y="${y+2}" width="${w-4}" height="${h-4}" rx="7"/></clipPath></defs>`+
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#eaf5fc" stroke="${dark}" stroke-width="1.5"/>`+
      `<g clip-path="url(#${clipId})">`+
      (f>0?`<rect x="${x}" y="${liqY.toFixed(1)}" width="${w}" height="${(y+h-liqY+2).toFixed(1)}" fill="${fillUrl}" opacity="${liqOp}"/>`+
        `<ellipse cx="${x+w/2}" cy="${liqY.toFixed(1)}" rx="${w/2-2.5}" ry="4" fill="${meniscusColor}" stroke="${dark}" stroke-opacity=".42" stroke-width=".9"/>`:"")+
      inside+`</g>`+
      `<rect x="${x+1}" y="${y+1}" width="${w-2}" height="${h-2}" rx="7" fill="url(#g-glass)" stroke="none"/>`+
      `<path d="M${x+9} ${y+10}V${y+h-10}M${x+w-9} ${y+12}V${y+h-12}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".62"/>`+
      (ticks?repeat(5,i=>`<path d="M${x+w-11} ${y+16+i*((h-28)/4)}h${i%2?5:8}" stroke="${trim}" stroke-width="1.1"/>`):"")+
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${dark}" stroke-width="1.5"/>`+
      (cap?`<rect x="${x-3}" y="${y-6}" width="${w+6}" height="10" rx="3" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>`+
        bolt(x+6,y-1,.52)+bolt(x+w-6,y-1,.52):
        `<ellipse cx="${x+w/2}" cy="${y+2}" rx="${w/2+1.5}" ry="3.2" fill="none" stroke="${dark}" stroke-width="1.3"/>`);
  };

  // Jacketed laboratory glass/metal reactor with bolted headplate and legs.
  const reactor=(cx,y,w,h,fillFrac,fillUrl,meniscusColor,inside="",opts={})=>{
    const {clipId="g-rx",jacket=true,baffles=false,liqOp=.8}=opts;
    const L=cx-w/2,R=cx+w/2,innerL=L+(jacket?9:4),innerW=w-(jacket?18:8);
    const f=Math.max(0,Math.min(.92,fillFrac)),liqY=y+h-8-(h-20)*f;
    return shadow(cx,y+h+14,w*.68,7)+
      metalwork.part("foot",cx-w*.34,y+h-2,.58)+metalwork.part("foot",cx+w*.34,y+h-2,.58)+
      // Outer jacket shell
      (jacket?`<rect x="${L}" y="${y+10}" width="${w}" height="${h-12}" rx="12" fill="#d8edf9" stroke="${dark}" stroke-width="1.4"/>`+
        `<rect x="${L-8}" y="${y+h-22}" width="9" height="7" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.1"/>`+
        `<rect x="${R-1}" y="${y+22}" width="9" height="7" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.1"/>`:"")+
      `<defs><clipPath id="${clipId}"><rect x="${innerL}" y="${y+10}" width="${innerW}" height="${h-18}" rx="8"/></clipPath></defs>`+
      `<rect x="${innerL}" y="${y+10}" width="${innerW}" height="${h-18}" rx="8" fill="#edf6fc" stroke="${trim}" stroke-width="1.1"/>`+
      `<g clip-path="url(#${clipId})">`+
      (f>0?`<rect x="${innerL}" y="${liqY.toFixed(1)}" width="${innerW}" height="${(y+h-liqY).toFixed(1)}" fill="${fillUrl}" opacity="${liqOp}"/>`+
        `<ellipse cx="${cx}" cy="${liqY.toFixed(1)}" rx="${innerW/2-.8}" ry="4.5" fill="${meniscusColor}" stroke="${dark}" stroke-opacity=".42" stroke-width=".9"/>`:"")+
      (baffles?`<rect x="${innerL+3}" y="${y+20}" width="4" height="${h-34}" fill="${steel}" stroke="${dark}" stroke-width=".8"/>`+
        `<rect x="${innerL+innerW-7}" y="${y+20}" width="4" height="${h-34}" fill="${steel}" stroke="${dark}" stroke-width=".8"/>`:"")+
      inside+`</g>`+
      `<rect x="${innerL}" y="${y+10}" width="${innerW}" height="${h-18}" rx="8" fill="url(#g-glass)" stroke="${trim}" stroke-width="1"/>`+
      `<path d="M${innerL+8} ${y+18}V${y+h-16}M${innerL+innerW-8} ${y+20}V${y+h-18}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".65"/>`+
      // Top bolted headplate flange
      `<rect x="${L-4}" y="${y}" width="${w+8}" height="12" rx="3" fill="${steel}" stroke="${dark}" stroke-width="1.5"/>`+
      repeat(5,i=>bolt(L+4+i*(w-8)/4,y+6,.52))+
      // Bottom clamping collar
      `<rect x="${L-2}" y="${y+h-8}" width="${w+4}" height="8" rx="2.5" fill="${rim}" stroke="${dark}" stroke-width="1.3"/>`;
  };

  // Three-electrode assembly (WE, RE, CE) rising through a cell cap.
  const electrodes3=(weX,reX,ceX,capY,botY)=>{
    const coil=repeat(4,i=>`M${ceX-4} ${botY-26+i*5.5}q4 2.5 8 0`);
    return (
      `<rect x="${weX-5}" y="${capY-14}" width="10" height="10" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.1"/>`+
      `<rect x="${weX-4}" y="${capY+3}" width="8" height="${botY-capY-8}" rx="1.5" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.1"/>`+
      `<rect x="${reX-3.5}" y="${capY-12}" width="7" height="8" rx="1.5" fill="url(#m-amber)" stroke="${dark}" stroke-width="1"/>`+
      `<path d="M${reX-3} ${capY+3}V${botY-18}L${reX-1.5} ${botY-10}H${reX+1.5}L${reX+3} ${botY-18}V${capY+3}Z" fill="#eef7fc" stroke="${dark}" stroke-width="1.1"/>`+
      `<path d="M${reX} ${capY+4}V${botY-14}" stroke="#b0431c" stroke-width="1.5"/>`+
      `<rect x="${ceX-3.5}" y="${capY-12}" width="7" height="8" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<path d="M${ceX} ${capY+3}V${botY-26}" stroke="${dark}" stroke-width="1.6"/>`+
      `<path d="${coil}" fill="none" stroke="${dark}" stroke-width="1.5" stroke-linecap="round"/>`
    );
  };

  // Circular metal-bezel magnifying loupe with clipped closeup view.
  const loupe=(cx,cy,r,content,fromX,fromY,clipId="g-lp")=>
    `<path d="M${fromX} ${fromY}L${(cx-r*.72).toFixed(1)} ${(cy-r*.38).toFixed(1)}M${fromX} ${fromY}L${(cx-r*.72).toFixed(1)} ${(cy+r*.38).toFixed(1)}" stroke="${trim}" stroke-width="1.2" stroke-dasharray="3 3"/>`+
    `<defs><clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${r-3}"/></clipPath></defs>`+
    shadow(cx,cy+r+3,r*.8,5)+
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}" stroke="${dark}" stroke-width="1.6"/>`+
    `<circle cx="${cx}" cy="${cy}" r="${r-3.2}" fill="#f5fbff" stroke="${trim}" stroke-width=".9"/>`+
    `<g clip-path="url(#${clipId})">${content}</g>`+
    `<circle cx="${cx}" cy="${cy}" r="${r-3.2}" fill="url(#g-glass)" opacity=".32" pointer-events="none"/>`+
    `<circle cx="${cx}" cy="${cy}" r="${r-3.2}" fill="none" stroke="${trim}" stroke-width="1"/>`;

  // Pellet hopper for extruder with cutaway glass window and level-scaled pellets.
  const hopper=(cx,topY,w,h,fillFrac,kind,clipId="g-hp")=>{
    const f=Math.max(0,Math.min(1,fillFrac)),botW=14,botY=topY+h;
    const poly=`M${cx-w/2} ${topY}H${cx+w/2}L${cx+botW/2} ${botY}H${cx-botW/2}Z`;
    const liqY=botY-4-(h-10)*f;
    let pellets="";
    for(let row=0;row<5;row++){
      const py=botY-7-row*7.2;
      if(py<liqY-1)continue;
      const span=(botW/2+(w/2-botW/2)*(botY-py)/h)-5;
      const n=Math.max(1,Math.floor((span*2)/7.2)+1);
      for(let j=0;j<n;j++){
        const px=n===1?cx:cx-span+j*(2*span)/(n-1);
        pellets+=bead(px,py,3.2,kind);
      }
    }
    return `<defs><clipPath id="${clipId}"><path d="${poly}"/></clipPath></defs>`+
      `<path d="${poly}" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>`+
      `<path d="M${cx-w/2+5} ${topY+4}H${cx+w/2-5}L${cx+botW/2-1} ${botY-2}H${cx-botW/2+1}Z" fill="#e8f3fb" stroke="${trim}" stroke-width=".9"/>`+
      `<g clip-path="url(#${clipId})">${pellets}</g>`+
      `<rect x="${cx-w/2-3}" y="${topY-3}" width="${w+6}" height="5" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`;
  };

  // Connected chain of shaded beads along [[x,y], ...] points.
  const chain=(pts,kinds,r=4.2)=>{
    const d="M"+pts.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L");
    return `<path d="${d}" fill="none" stroke="${dark}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`+
      pts.map((p,i)=>bead(p[0],p[1],r,Array.isArray(kinds)?kinds[i]:kinds)).join("");
  };

  // Mounted laboratory glass thermometer with metallic backplate and scaled column.
  const thermometer=(x,yTop,yBot,frac)=>{
    const f=Math.max(0,Math.min(1,frac)),bulbY=yBot-10,colTop=yTop+10,colBot=bulbY-6;
    const h=Math.max(4,(colBot-colTop)*f),ly=colBot-h;
    return shadow(x,yBot+4,14,4)+
      `<rect x="${x-9}" y="${yTop}" width="18" height="${yBot-yTop}" rx="5" fill="url(#m-panel)" stroke="${dark}" stroke-width="1.3"/>`+
      repeat(6,i=>`<path d="M${x+3} ${(colTop+i*(colBot-colTop)/5).toFixed(1)}h${i%2?3:5}" stroke="${trim}" stroke-width="1"/>`)+
      `<rect x="${x-3.5}" y="${colTop-3}" width="7" height="${colBot-colTop+8}" rx="3.5" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="${x-2}" y="${ly.toFixed(1)}" width="4" height="${(colBot-ly+4).toFixed(1)}" rx="1.8" fill="url(#g-heat)"/>`+
      `<circle cx="${x}" cy="${bulbY}" r="6.8" fill="#eef7fc" stroke="${dark}" stroke-width="1.3"/>`+
      `<circle cx="${x}" cy="${bulbY}" r="5.2" fill="url(#g-heat)"/>`+
      `<circle cx="${x-1.8}" cy="${bulbY-1.8}" r="1.6" fill="#fff" opacity=".75"/>`;
  };

  // Benchtop mechanical stopwatch with metallic bezel and rotating hand.
  const stopwatch=(cx,cy,r,frac)=>{
    const f=Math.max(0,Math.min(1,frac)),ang=f*330;
    return shadow(cx,cy+r+5,r*.88,5)+
      `<rect x="${cx-4.5}" y="${cy-r-9}" width="9" height="8" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="${cx-7.5}" y="${cy-r-12}" width="15" height="4.5" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`+
      `<g transform="translate(${cx} ${cy}) rotate(38)"><rect x="-3" y="${(-r-8).toFixed(1)}" width="6" height="7" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1.1"/></g>`+
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}" stroke="${dark}" stroke-width="1.6"/>`+
      `<circle cx="${cx}" cy="${cy}" r="${(r-4.5).toFixed(1)}" fill="#f8fcff" stroke="${trim}" stroke-width="1"/>`+
      `<g transform="translate(${cx} ${cy})">`+
      repeat(12,i=>`<path transform="rotate(${30*i})" d="M0 ${(-(r-6.5)).toFixed(1)}v${i%3?2.5:4.8}" stroke="${i===0?"#ca4d20":dark}" stroke-width="${i%3?1:1.4}"/>`)+
      `<path d="M-1.5 5L0 ${(-(r-10)).toFixed(1)}L1.5 5Z" fill="#ca4d20" transform="rotate(${ang.toFixed(1)})"/>`+
      `<circle r="2.8" fill="${dark}"/></g>`;
  };

  return {bead,stand,clamp,stirrer,meter,erlenmeyer,roundFlask,beaker,reactor,electrodes3,loupe,hopper,chain,thermometer,stopwatch};
})();
