"use strict";
// "u_mf" and "e^(−t/τ)" in the lesson data become sub- and superscripts: <sub>, <sup> in HTML, shifted tspans in SVG, nothing in plain text.
const subscript=(()=>{
  const mark=/_(Carnot|mean|rms|opt|calorimeter|copper|organic|water|plate|true|eng|ct|dl|sp|lm|cu|N₂|H₂|atm|sat|ad|OG|max|min|mix|mf|crit|conc|overall|sphere|slab|hyd|shaft|CSTR|PFR|bubble|dew|by|on|out|A0|net|right|left|O₂|.)/g;
  return {
    // Hidden "_" and "^( )" keep textContent equal to the source string; they are neither drawn nor read aloud.
    html:s=>s.replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g,"<i hidden>^(</i><sup>$1</sup><i hidden>)</i>").replace(mark,"<i hidden>_</i><sub>$1</sub>").replace(/([A-Za-z])-(?=[A-Za-z])/g,"$1-<wbr>"),   // Safari ignores the hyphen as a break under keep-all
    svg:s=>s.split(mark).map((t,i)=>!t?"":i%2?`<tspan dy=".25em" font-size="72%">${t}</tspan>`:i?`<tspan dy="-.18em">${t}</tspan>`:t).join(""),
    plain:s=>s.replace(/_/g,"")
  };
})();
// Diagrams share the model values with the graph. Lengths are schematic unless scaled explicitly.
function plate(type,[a,b,c,d],[u,v,w],fmt) {
  const ink="var(--ink)",blue="var(--blue)",red="var(--orange)",ice="var(--glass)",bg="var(--paper)";
  const path=(d,color=ink,width=2,fill="none",extra="")=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
  const rect=(x,y,h,k,fill=bg,stroke=ink,r=4)=>`<rect x="${x}" y="${y}" width="${h}" height="${k}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const dot=(x,y,r=5,color=blue,amount=1)=>amount<=0?"":`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${Math.min(amount,1)}"/>`;
  // Values sit in a fixed slot: missing digits become figure spaces (U+2007, one digit wide)
  // and a missing decimal point a punctuation space (U+2008). A centred label then keeps its
  // width, so only the digits change while the words and units stay still.
  const slot=(s,size=4,signed=false)=>String(s).replace(/(^|[^\w.+\-−×])([+\-−]?)(\d[\d.,]*)(?![\d가-힣])/g,(m,lead,sign,n)=>
    lead+"\u2007".repeat(Math.max(0,size-n.replace(/\D/g,"").length))+(n.includes(".")?"":"\u2008")+(sign==="+"?"+":sign?"\u2212":signed?"\u2007":"")+n);
  const note=(x,y,s,color=ink)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${subscript.svg(s)}</text>`;
  const label=(x,y,s,color=ink)=>note(x,y,slot(s),color);
  // For values that can turn negative: keep a slot for the minus sign too.
  const signed=(x,y,s,color=ink,size=3)=>note(x,y,slot(s,size,true),color);
  // Values that span orders of magnitude: anchor the start so the words stay and digits grow rightward.
  const left=(x,y,s,color=ink,size=5)=>`<text x="${x}" y="${y}" fill="${color}">${subscript.svg(slot(s,size))}</text>`;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
  const arrow=(x,y,X,Y,color=blue,width=3)=>{
    const dir=Math.atan2(Y-y,X-x)*180/Math.PI;
    return path(`M${x} ${y}L${X} ${Y}`,color,width)+`<path fill="${color}" transform="translate(${X} ${Y}) rotate(${dir})" d="M4 0 -9 -7 -9 7Z"/>`;
  };
  const {pipe:run,flange,shadow,part,gauge,bolt,steel,rim,dark,trim}=metalwork;
  const {line:stream,drift}=flow;
  const pipe=(x,y,h)=>run(`M${x} ${y}h${h}`,16);
  const foot=(x,y)=>part("foot",x,y,.72);
  const rail=(x,y,w,h=11)=>rect(x,y,w,h,rim,dark,2)+many(Math.max(2,Math.round(w/45)),i=>{
    const n=Math.max(2,Math.round(w/45));return bolt(x+7+i*(w-14)/(n-1),y+h/2,.64);
  });
  const tank=(x,f,inside="",legs=true)=>{
    const level=141-86*f,L=x-64,R=x+64;
    return `<g>${shadow(x,legs?168:154,94)}
      ${legs?foot(x-42,151)+foot(x+42,151):""}
      ${rect(L,42,128,112,steel,dark,16)}
      <ellipse cx="${x}" cy="45" rx="63" ry="14" fill="${steel}" stroke="${dark}" stroke-width="1.6"/>
      <ellipse cx="${x}" cy="47" rx="54" ry="8" fill="url(#m-casing)"/>
      <rect x="${L+7}" y="54" width="114" height="87" fill="#e6f3fb"/>
      ${f>0?`<rect x="${L+7}" y="${level}" width="114" height="${141-level}" fill="url(#m-liquid)" opacity=".79"/><ellipse cx="${x}" cy="${level}" rx="57" ry="6.4" stroke="#1b66a0" fill="#81d5f6"/>`:""}
      ${inside}
      ${rect(L+7,53,114,89,"url(#m-clear)",trim,2)}
      <path d="M${L+17} 61v72m92-71v70" stroke="#fff" stroke-width="3.2" opacity=".65"/>
      ${[46,140].map(y=>`<path d="M${L-2} ${y}q66 13 132 0v9q-66 13-132 0Z" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>${many(7,i=>bolt(x-58+i*19.333,y+11-5.4*((i-3)/3)**2,.66))}`).join("")}
    </g>`;
  };
  const cover=(x,y,w,h)=>rect(x,y,w,h,steel,dark,8)+rect(x+10,y+8,w-20,h-16,"url(#m-panel)",trim,3)+rail(x-2,y-3,w+4)+rail(x-2,y+h-8,w+4);
  const dots=(x,y,count,color,cols=6)=>many(Math.ceil(count),i=>{
    const bead=dot(x+16*(i%cols),y+14*Math.floor(i/cols),4,color,count-i);
    return type==="cell"||type==="charge"?drift("ions",i,bead):bead;
  });
  // Half-width graph frame beside an apparatus: x runs 270–540, y 40–150.
  // Quiet frame for the small graphs: two hairlines, a firmer baseline, and short axis names.
  const axes=(x,top,base,right,across="",up="")=>`<path d="M${x} ${top}H${right}M${x} ${(top+base)/2}H${right}" stroke="var(--grid)" fill="none"/>`+
    path(`M${x} ${top}V${base}`,"var(--axis)",1)+path(`M${x} ${base}H${right}`,"var(--axis)",1.6)+
    (across?`<text class="axis" x="${right}" y="${base+18}" text-anchor="end" fill="var(--quiet)">${subscript.svg(across)}</text>`:"")+
    (up?`<text class="axis" x="${x-8}" y="${top+8}" text-anchor="end" fill="var(--quiet)">${subscript.svg(up)}</text>`:"");
  const frame=(across,up)=>axes(270,40,150,540,across,up);
  // Graph markers carry a ring in the drawing's surface colour so they stay clear of the lines.
  const mark=(x,y,r=5,color=blue)=>`<circle cx="${x}" cy="${y}" r="${r+1}" fill="${color}" stroke="var(--sheet)" stroke-width="2"/>`;
  const curve=(n,at,color)=>path("M"+many(n+1,i=>(i?"L":"")+at(i/n).map(v=>v.toFixed(1)).join(" ")),color,2.6);
  const title=(left,right)=>label(132,35,left,blue)+label(448,35,right,red);
  const pct=x=>fmt(x)+"%";
  switch(type){
  case "separator": case "flash": case "paths":{
    const split=type==="separator",flash=type==="flash",flow=split?u/b:flash?u/100:u/w;
    const input=split?b+" kg/h":flash?"Feed 1 mol":"Substrate "+b+" M";
    const up=split?"A 90%":flash?"Vapor":"SN2",down=split?"A 10%":flash?"Liquid":"SN1";
    const top=split?fmt(u)+" kg/h":flash?pct(u):fmt(u)+" mmol/(L·s)";
    const bottom=split?fmt(v)+" kg/h":flash?pct(100-u):fmt(v)+" mmol/(L·s)";
    const internals=flash?many(12,i=>{
      const y=68+13*Math.floor(i/4);
      return dot(236+20*(i%4),y,3,blue,(141-86*(1-flow)-y-3)/6);
    }):many(3,i=>`<path d="M216 ${81+i*19}h98" stroke="${trim}" stroke-width="3" stroke-dasharray="7 3"/>`);
    return pipe(27,97,182)+stream("feed","M29 97H201",6)+flange(179,97,.9)+arrow(128,97,151,97)+label(106,74,input)+label(110,135,split?"A "+a+"%":flash?"A "+b+"%":"Nucleophile "+a+" M",blue)+
      many(2,i=>{
        const q=i?1-flow:flow,y=i?143:51,color=i?red:blue;
        return pipe(318,y,230)+(q>0?stream(i?"bottom":"top",`M329 ${y}H543`,6,color):"")+flange(351,y,.9)+(q>0?arrow(518,y,536,y,color,2+6*q):"")+label(448,y-18,i?down:up,color)+label(448,y+32,i?bottom:top,color);
      })+tank(265,flash?1-flow:.51,internals+
        stream("feed","M212 96H249",4,"#179ed0",20,.26)+
        (flow>0?stream("top","M249 96Q287 96 305 60",4,"#087cbf",13,.18):"")+
        (flow<1?stream("bottom","M249 96Q283 96 305 134",4,"#e07d33",7,.18):""))+
      (flash?"":label(265,26,split?"Separator":"Reactor"));
  }
  case "loop":return run("M31 74H545M395 78V146H114V74M395 146H548",14)+
    stream("feed","M31 74H114",6)+stream("combined","M114 74H395",6,"#1176b7",22)+
    stream("product","M395 74H543",6)+stream("recycle","M395 78V146H114V74",6,red)+
    stream("purge","M395 146H545",6)+arrow(135,74,149,74)+dot(114,74,6,trim)+flange(164,74,.87)+flange(321,74,.87)+flange(448,74,.85)+
    cover(179,42,122,66)+cover(345,42,98,66)+label(240,82,"Reactor")+label(394,82,"Separator")+
    note(92,45,"Fresh feed 100")+arrow(524,74,540,74)+label(503,45,"Product")+
    arrow(162,146,147,146,red)+signed(252,132,"Recycle "+fmt(v-100),red,4)+arrow(533,146,545,146)+note(488,130,slot("Purge "+fmt(w),5),blue)+
    dot(395,146,6,trim)+label(278,185,"Flow rate (mol/h)");
  case "gas": case "vapor":{
    const gas=type==="gas";
    const beads=many(30,i=>{
      const x=245+18*(i%6),y=69+(gas?15:8)*Math.floor(i/6);
      return drift("gas",i,gas?dot(x,y,5,red)+dot(x,y,5,"url(#m-bead)",.3*a-(i*13)%30):
        dot(x,y,3,`hsl(${32-(a+15)*.25} 85% 45%)`,u/8-i));
    });
    return tank(290,gas?0:.39,beads,false)+gauge(290,19,gas?w/350:Math.min(1,u/200),.92)+
      label(109,85,gas?"A "+a+"%":"Vapor pressure",blue)+label(109,116,fmt(u)+" kPa",blue)+label(466,85,gas?"B "+fmt(100-a)+"%":"External pressure",red)+label(466,116,fmt(v)+" kPa",red)+
      signed(290,182,gas?b+" K · "+c+" L":a+" °C");
  }
  case "piston":{
    const y=102-a*.5;
    return shadow(290,171,110)+rect(200,36,180,128,"url(#m-panel)",dark)+rect(213,y,154,160-y,"url(#m-liquid)","none",0)+
      many(13,i=>drift("inside",i,dot(224+11*i,y+14+(142-y)*((7*i)%13)/13,2.7,"#d2f6ff")))+
      rect(277,8,26,y-5,steel)+rect(208,y-9,164,18,rim)+path(`M213 ${y}h154`,dark,3)+
      rect(200,33,14,129,steel)+rect(366,33,14,129,steel)+rail(196,31,188)+rail(196,156,188)+
      signed(100,84,"Heat "+b+" kJ",red)+(b?arrow(b>0?32:189,115,b>0?189:32,115,red):"")+
      signed(480,84,"Work "+a+" kJ",blue)+(a?arrow(a>0?391:546,115,a>0?546:391,115):"");
  }
  case "wall":{
    const x=208,end=x+1.85*a,iy=62+1.1*(80-v);
    const hotGlow=`<defs><linearGradient id="p-wall-glow" x1="0" x2="1"><stop offset="0" stop-color="#c85322" stop-opacity=".42"/><stop offset="1" stop-color="#c85322" stop-opacity=".06"/></linearGradient></defs>`;
    return hotGlow+shadow((84+end+14)/2,162,(end-84)/2+48,7)+
      foot(114,146)+foot(end-6,146)+
      plant.rct(34,50,54,96,"url(#p-wall-glow)",trim,3,1.2)+
      many(3,i=>stream("heat",`M42 ${74+i*24}H84`,3,"#d95826",11*i,.32))+
      plant.rct(88,52,x-88,92,"url(#p-brick)",dark,0,1.5)+plant.rct(88,52,x-88,92,"url(#p-brick-pat)",dark,0,1.2)+
      (a?plant.rct(x,52,end-x,92,"url(#p-insul)",dark,0,1.4)+plant.rct(x,52,end-x,92,"url(#p-fiber)",dark,0,1):"")+
      plant.rct(end,48,14,100,steel,dark,2,1.5)+bolt(end+7,60,.55)+bolt(end+7,136,.55)+
      rail(84,43,end-84+32,9)+rail(84,144,end-84+32,9)+
      path(`M89 62L${x} ${iy.toFixed(1)}L${end} 128`,"#fff",6,"none",'opacity=".78"')+
      path(`M89 62L${x} ${iy.toFixed(1)}L${end} 128`,red,3.5)+
      dot(x,iy,5.5,red)+`<circle cx="${x}" cy="${iy.toFixed(1)}" r="2" fill="#fff"/>`+
      note(88,30,"80 °C",red)+note(end+7,30,"20 °C",blue)+
      stream("heat",`M${end+24} 98H522`,Math.min(7,2.4+u/130),"#e2632d",7,.28)+
      arrow(end+24,98,538,98,red,2.2+u/120)+label(468,136,"Heat flow",red)+
      label(210,186,"Interface "+fmt(v)+" °C");
  }
  case "counter":{
    const ex=transferField.exchanger(a,b,c,d??2);
    const par=ex.parallel;
    const warm=t=>`hsl(${Math.max(4,38-t*.26).toFixed(1)} 86% ${Math.max(40,58-t*.12).toFixed(1)}%)`;
    const cool=t=>`hsl(${Math.min(220,192+t*.28).toFixed(1)} 84% ${Math.max(38,52-t*.08).toFixed(1)}%)`;
    const tint=(name,fn,arr)=>`<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="30" x2="545">
      ${many(17,i=>{
        const f=i/16;
        const val=arr?arr[Math.round(f*(arr.length-1))]:a*(b/a)**f;
        return `<stop offset="${f}" stop-color="${fn(val)}"/>`;
      })}</linearGradient>`;
    const hotW=ex.valid?Math.min(6.5,2.2+.55*ex.ch):3;
    const coldW=ex.valid?Math.min(6.5,2.2+.55*ex.cc):3;
    const header=ex.valid
      ? slot("C_h "+fmt(ex.ch))+" · "+slot("C_c "+fmt(ex.cc)+" kW/K")
      : `${par?"Co-current":"Counter-current"} · 성립 불가`;
    const end=(x,y,t,color,anchor)=>`<text x="${x}" y="${(y+6).toFixed(1)}" fill="${color}" text-anchor="${anchor}">${slot(fmt(t))} °C</text>`;
    let profile="";
    if(ex.valid){
      const pad=Math.max(4,.12*(ex.tMax-ex.tMin));
      const lo=ex.tMin-pad,hi=ex.tMax+pad;
      const px=x=>116+348*x, py=t=>172-64*(t-lo)/(hi-lo);
      const hotPts=ex.xs.map((x,i)=>(i?"L":"M")+px(x).toFixed(1)+" "+py(ex.th[i]).toFixed(1)).join("");
      const coldPts=ex.xs.map((x,i)=>(i?"L":"M")+px(x).toFixed(1)+" "+py(ex.tc[i]).toFixed(1)).join("");
      const th0=py(ex.th[0]),tc0=py(ex.tc[0]),th1=py(ex.th.at(-1)),tc1=py(ex.tc.at(-1));
      // Hot and cold end labels: at least 23 units apart, and clear of the caption below.
      const sep=(y1,y2)=>{
        const half=Math.max(11.5,(y2-y1)/2),mid=Math.min(162.5-half,(y1+y2)/2);
        return [mid-half,mid+half];
      };
      const [lh0,lc0]=sep(th0,tc0),[lh1,lc1]=sep(th1,tc1);
      profile=rect(116,108,348,64,bg,"var(--grid)",4)+
        path(hotPts,red,2.8)+path(coldPts,blue,2.8)+
        dot(116,th0,3.5,red)+dot(464,th1,3.5,red)+dot(116,tc0,3.5,blue)+dot(464,tc1,3.5,blue)+
        end(108,lh0,ex.th[0],red,"end")+end(108,lc0,ex.tc[0],blue,"end")+
        end(472,lh1,ex.th.at(-1),red,"start")+end(472,lc1,ex.tc.at(-1),blue,"start")+
        note(290,191,`Cold inlet ${ex.tcIn} °C 가정 · `+slot(`Heat ${fmt(u)} kW`));
    }else{
      profile=`<rect x="116" y="108" width="348" height="64" rx="4" fill="#fff6f0" stroke="${red}" stroke-width="1.6" stroke-dasharray="5 3"/>`+
        note(290,146,ex.reason.replace(/^\S+ /,""),red)+note(290,191,slot(`LMTD로 구한 heat ${fmt(u)} kW`));
    }
    return `<defs>${tint("hotTube",warm,ex.valid?ex.th:null)}${tint("coldTube",cool,ex.valid?ex.tc:null)}</defs>`+
      note(70,20,slot(`a ${a} K`,2),red)+
      note(290,20,header,ex.valid?ink:red)+
      note(510,20,slot(`b ${b} K`,2),blue)+
      run("M24 44H556M24 80H556",15)+rect(75,27,430,70,rim,dark,20)+
      rect(116,32,348,60,ice,trim,3)+
      many(2,i=>{const x=i?459:107;return rect(x,22,14,80,steel)+many(4,j=>bolt(x+7,29+22*j,.78))})+
      many(6,i=>{
        const x=155+i*54,heat=Math.sqrt(c*a*(b/a)**((x-30)/515)/640);
        return `<g opacity="${(.36+.64*heat).toFixed(2)}" transform="translate(${x} 62) scale(${(.46+.4*heat).toFixed(2)})">
          <path d="M-3 -12H3V2H8L0 12 -8 2H-3Z" fill="${red}" stroke="#fff" stroke-width="1.4"/></g>`;
      })+
      stream("hot","M30 44H544",7,"url(#hotTube)",0,.93)+
      stream("cold",par?"M30 80H545":"M545 80H30",7,"url(#coldTube)",17,.93)+
      arrow(528,44,545,44,red,hotW)+
      (par?arrow(528,80,545,80,blue,coldW):arrow(47,80,30,80,blue,coldW))+
      profile;
  }
  case "drain":case "mixer":{
    const drain=type==="drain",dyeInk="var(--trace)";
    // Residence lesson: tracer concentration computed on the same Stokes section as the particles.
    const dye=drain?"":`<image href="${transportField.dye(a/b)}" x="231" y="55" width="114" height="86" preserveAspectRatio="none" opacity=".92"/>`;
    const mixing=drain?many(8,i=>path(`M327 ${67+i*9}h${i%2?9:15}`,"#42627b",1.5)):rect(285,40,6,88,steel)+path("M258 113l60 13M258 126l60-13",dark,4);
    const inner=transportField.markup("#ecfcff","studyTracks");
    return pipe(345,129,171)+stream(drain?"out":"feed","M349 129H514",6)+flange(384,129,.93)+(!drain||u>0?arrow(495,129,510,129):"")+
      tank(288,drain?u/3:1,dye+inner+mixing)+
      (drain?label(112,89,"Level "+fmt(u)+" m",blue)+label(111,122,a+" s")+label(452,103,"Diameter "+b+" mm"):
      pipe(50,84,176)+stream("feed","M51 84H222",6)+flange(197,84,.92)+arrow(156,84,172,84)+label(123,59,"Inflow")+
      note(455,78,slot("Ideal mixing "+pct(u),5),blue)+note(455,102,slot("Cross-section "+pct(100*transportField.pulse(a/b)),5),dyeInk)+part("drive",288,31,.78));
  }
  case "grid":{
    const bad=u>.5,aw=Math.min(11,2.2+5.5*Math.min(u,1.6)),ac=bad?red:blue;
    return shadow(290,152,258,8)+plant.rct(16,84,28,30,steel,dark,2,1.3)+plant.rct(536,84,28,30,steel,dark,2,1.3)+
      many(3,i=>{
        const bx=44+180*i,warn=i===1&&bad;
        return foot(bx+26,134)+foot(bx+106,134)+cover(bx,62,132,74)+
          plant.rct(bx+14,74,104,50,warn?"#fdebe3":"#f3f8fc",warn?red:trim,3,warn?1.8:1.1)+
          (warn?dot(bx+110,83,4,red):"")+
          signed(bx+66,106,fmt(i===1?w:u),warn||i===1&&w<0?red:ink,4)+
          label(bx+66,46,["왼쪽","가운데","오른쪽"][i]);
      })+
      arrow(180,99,218,99,ac,aw)+arrow(400,99,362,99,ac,aw)+
      note(290,185,bad?"불안정  r > 0.5":"안정 범위  r ≤ 0.5",bad?red:blue);
  }
  case "pump":{
    const blades=many(7,i=>`<path d="M7-9Q34-32 45-8Q28-22 10-3Z" transform="rotate(${i*360/7})" fill="${steel}" stroke="${dark}" stroke-width="1"/>`);
    return shadow(275,161,120)+rect(226,143,99,12,steel)+rail(208,151,134,10)+
      run("M29 98H218M311 78H544",18)+stream("feed","M29 98H218M311 78H542",8)+flange(177,98,1.08)+flange(377,78,1.08)+
      `<g transform="translate(276 92)"><circle r="61" fill="url(#m-panel)" stroke="${dark}" stroke-width="2"/>
      <circle r="50" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.5"/>
      ${many(12,i=>bolt(55*Math.cos(i*Math.PI/6),55*Math.sin(i*Math.PI/6),.8))}
      ${stream("feed","M-45 4Q-7 17 7-9T43-17",6,"#3bcbff",31,.4)}
      <g data-stream="rotor" data-kind="rotor">${blades}</g>${dot(0,0,12,steel)}${bolt(0,0,1.4)}</g>`+
      gauge(354,48,a/6,1.08)+arrow(135,98,151,98)+arrow(519,78,535,78)+
      label(103,71,b+" m³/h")+label(466,53,"+"+a+" bar")+label(280,186,"Efficiency "+c+"%",blue);
  }
  case "osmosis":case "diffusion":{
    const osm=type==="osmosis",flow=osm?w:u;
    return shadow(290,148,239)+cover(65,49,450,94)+rect(85,61,410,70,ice,trim,2)+rect(280,56,20,80,steel,dark,1)+
      rect(286,59,8,74,"url(#m-weave)",trim,1)+
      dots(105,68,a*.4,"url(#m-bead)",8)+dots(338,68,osm?0:.4*b,red,8)+title(osm?"진한 쪽":"왼쪽 "+a,osm?"묽은 쪽":"오른쪽 "+b)+
      many(3,i=>stream("transfer",`M236 ${78+i*18}H335`,4,flow>0?blue:red,i*21,.04))+
      (Math.abs(flow)>1e-10?arrow(flow>0?194:386,171,flow>0?386:194,171,flow>0?blue:red,4):label(290,177,"Net transfer 없음"));
  }

  case "saturation":{
    // Two benchtop trays holding 10 enzyme active-site pockets each.
    // Blue beads = bound substrate (θ_S = rate/Vmax); amber beads = bound competitive inhibitor (θ_I).
    const inhCount=10*(b*c)/(b*(1+c)+a);
    const tray=(j)=>{
      const tx=j?304:14,subCount=10*(j?v:u)/12;
      const pockets=many(10,i=>{
        const px=tx+28+(i%5)*51,py=78+50*Math.floor(i/5);
        const subOp=Math.max(0,Math.min(1,subCount-i));
        const inhOp=j?0:Math.max(0,Math.min(1,inhCount-(9-i)));
        const pocket=`<path d="M${px-19} ${py-8}C${px-20} ${py+14} ${px-11} ${py+20} ${px} ${py+20}C${px+11} ${py+20} ${px+20} ${py+14} ${px+19} ${py-8}H${px+12}C${px+12} ${py+5} ${px+7} ${py+10} ${px} ${py+10}C${px-7} ${py+10} ${px-12} ${py+5} ${px-12} ${py-8}Z" fill="url(#g-pocket)" stroke="${dark}" stroke-width="1.3"/>`+
          `<path d="M${px-11} ${py-6}C${px-11} ${py+5} ${px-6} ${py+10} ${px} ${py+10}C${px+6} ${py+10} ${px+11} ${py+5} ${px+11} ${py-6}" fill="#dcecf8" stroke="${trim}" stroke-width=".9"/>`+
          `<path d="M${px-16} ${py-4}Q${px-16} ${py+10} ${px-9} ${py+15}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".68"/>`;
        const ligand=subOp>0?glassware.bead(px,py-3,7.6,"blue",subOp):
          inhOp>0?`<g opacity="${inhOp.toFixed(3)}">${glassware.bead(px,py-3,7.2,"amber",1)}<path d="M${px-4} ${py-3}h8" stroke="#fff4e4" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>`:"";
        return pocket+ligand;
      });
      return shadow(tx+131,164,132,7)+
        rect(tx,40,262,122,steel,dark,8)+rect(tx+7,47,248,108,"url(#m-panel)",trim,4)+
        bolt(tx+10,49,.55)+bolt(tx+252,49,.55)+bolt(tx+10,153,.55)+bolt(tx+252,153,.55)+pockets;
    };
    return note(145,24,"Competitive inhibition",blue)+note(435,24,"Uninhibited",red)+
      tray(0)+tray(1)+note(290,186,"Rate / max rate · 10칸 근사");
  }
  case "pipe":{
    const prof=transferField.solvePipe(a,b);
    const x0=88,cy=95,halfH=33,kx=370;
    const pts=[];
    for(let i=prof.n;i>=0;i--)pts.push([x0+kx*prof.u[i],cy-halfH*(i/prof.n)]);
    for(let i=1;i<=prof.n;i++)pts.push([x0+kx*prof.u[i],cy+halfH*(i/prof.n)]);
    const curve=pts.map(([x,y],i)=>(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)).join("");
    const xAvg=(x0+kx*a).toFixed(1);
    const vecs=[-0.68,-0.34,0,0.34,0.68].map(rf=>{
      const y=cy+halfH*rf,len=kx*prof.sample(rf);
      return len>=11?arrow(x0,y,x0+len,y,blue,1.8):path(`M${x0} ${y}h${len.toFixed(1)}`,blue,1.8);
    }).join("");
    return shadow(290,141,255)+rect(53,55,474,80,rim)+rect(55,62,470,66,ice,trim,1)+
      flange(59,95,2.7)+flange(521,95,2.7)+
      path("M66 95H514","#8aa4b8",1.2,"none",'stroke-dasharray="5 4"')+
      `<g data-stream="pipe" data-kind="pipe" aria-hidden="true" pointer-events="none" fill="none" stroke-linecap="round"><path id="pipeTracks" stroke="#088cc8" stroke-width="2.4" stroke-opacity=".86"/></g>`+
      `<path d="${curve}Z" fill="var(--blue)" fill-opacity=".14" stroke="${blue}" stroke-width="2.2"/>`+
      path(`M${x0} 62V128`,ink,1.4)+
      path(`M${xAvg} 62V128`,red,1.8,"none",'stroke-dasharray="4 3"')+
      note(xAvg,52,"ū",red)+
      vecs+
      path("M76 55V35h268v20",ink,1)+label(210,26,b+" m")+label(446,26,"Re "+fmt(prof.re),blue)+
      label(290,162,"Centerline "+fmt(prof.uMax)+" · Mean "+fmt(a)+" m/s",blue)+
      label(290,187,"두 식 모두 "+fmt(u)+" Pa");
  }
  case "area":{
    const h=x=>146-96*(1-a/100)/(1-x),l=136*a/100;
    const sc=u>0?Math.min(1,Math.pow(u/190,.34)):.24,sp=v>0?Math.min(1,Math.pow(v/190,.34)):.24;
    const tw=Math.round(28+42*sc),th=Math.round(34+52*sc),tx=Math.round(62-tw/2),ty=144-th;
    const pw=Math.round(42+42*sp),ph=Math.round(24+54*sp),px=Math.round(350-pw/2),py=140-ph,passes=Math.max(2,Math.round(2+3*sp));
    return note(144,26,"CSTR",blue)+note(432,26,"PFR",red)+
      run(`M10 ${ty+14}H${tx+4}M${tx+tw-4} 134H112`,7)+stream("feed",`M10 ${ty+14}H${tx+4}M${tx+tw-4} 134H112`,3.5,blue)+
      plant.miniTank(tx,ty,tw,th,u>0?.78:0,{motor:true,agitator:true})+
      axes(124,46,146,266,"X")+path(`M124 146L124 50H${(124+l).toFixed(1)}V146Z`,blue,2,ice)+
      run(`M294 ${py+6}H${px+8}M${passes%2?px+pw-8:px+8} ${py+ph-6}H${passes%2?406:294}`,7)+
      stream("pfr",`M294 ${py+6}H${px+8}`,3.5,red)+
      plant.pfr(px,py,pw,ph,passes,v>0?"#e36d33":"#b9cad8")+
      axes(418,46,146,560,"X")+path("M418 146 "+many(31,j=>`L${(418+l*j/30).toFixed(1)} ${h(a*j/3000).toFixed(1)} `)+"V146Z",red,2,"#f6dfd2")+
      label(144,186,fmt(u)+" L",blue)+label(432,186,fmt(v)+" L",red);
  }
  case "pellet":return title("Sphere","Slab")+many(2,i=>many(11,j=>{
    const x=i?448:132,r=56-5*j,z=r/56,q=a===0?1:i?Math.cosh(z*a)/Math.cosh(a):Math.sinh(z*a)/(z*Math.sinh(a));
    const fill=`rgb(${Math.round(245-215*q)} ${Math.round(248-147*q)} ${Math.round(249-46*q)})`;
    return i?rect(x-r,52,2*r,108,fill,"none",0):dot(x,106,r,fill);
  }))+many(6,i=>{
    const depth=46/(1+a*.22),y=70+14*i;
    return `<g transform="rotate(${i*60} 132 106)">${stream("inward",`M79 106h${depth}`,3,"#7ad8ff",11*i,0)}</g>`+
      stream("inward",`M395 ${y}h${depth}M501 ${y}h-${depth}`,3,"#7ad8ff",17*i,0);
  })+label(290,110,"φ = "+a)+label(290,187,"진할수록 높은 concentration");
  case "chain":{
    // Condensation polymerization kettle on the left feeding two log-scale beaded chain gauges.
    const x0=186,span=350,toX=n=>x0+span*Math.log(Math.max(1,n))/Math.log(200);
    const ticks=[1,10,100,200].map(t=>path(`M${toX(t).toFixed(1)} 52V154`,trim,1,"none",'stroke-dasharray="3 4"')).join("");
    const kettleInner=`<rect x="75" y="48" width="5" height="72" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
      `<path d="M54 96V122Q77.5 133 101 122V96M56 108H99" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`;
    const track=(y,val,kind,color)=>{
      const end=toX(val),len=end-x0,n=Math.max(1,Math.ceil(len/17)+1);
      return `<rect x="${x0-6}" y="${y-4}" width="${span+14}" height="8" rx="4" fill="#d9e5ef" stroke="${trim}" stroke-width="1"/>`+
        path(`M${x0} ${y}H${end.toFixed(1)}`,color,4)+
        many(n,j=>glassware.bead(Math.min(end,x0+j*17),y,7.2,kind,1+len/17-j));
    };
    return run("M126 62H144V42",8)+run("M124 82H164M124 130H164",10)+
      glassware.reactor(78,46,96,104,.74,"url(#m-liquid)","#84d7f7",kettleInner,{clipId:"g-ket",jacket:false})+
      part("drive",78,36,.52)+
      shadow(362,163,200,7)+rect(162,44,400,116,steel,dark,8)+rect(170,51,384,102,"url(#m-panel)",trim,4)+
      bolt(172,53,.55)+bolt(552,53,.55)+bolt(172,151,.55)+bolt(552,151,.55)+ticks+
      track(82,u,"blue",blue)+track(130,v,"amber",red)+
      note(256,28,"실제 비율 "+slot(fmt(u),5),blue)+note(470,28,"완전 균형 "+slot(fmt(v),5),red)+
      note(290,186,"Chain length · 로그 눈금");
  }
  case "delay":{
    const front=a<=0?0:b===0?1:Math.min(1,a/b),plug=300*front,bulbR=6+c*.15;
    const coils=`<path d="M40 76q7-7 14 0t14 0t14 0t14 0M40 92q7-7 14 0t14 0t14 0t14 0" fill="none" stroke="${red}" stroke-width="2.2"/>`;
    return shadow(284,122,256,6)+
      run("M68 42V62M68 108V122",8)+stream("pipe","M68 42V62",4,red)+arrow(68,40,68,54,red,2.2)+
      foot(40,104)+foot(96,104)+plant.shell(22,62,92,46,true,coils)+
      run("M114 85H552",16)+
      plant.rct(124,78,300,14,"#78c8f2",trim,2,1)+
      (plug>0.5?`<rect x="124" y="78.5" width="${plug.toFixed(1)}" height="13" rx="1.5" fill="url(#p-hot-v)"/>`:"")+
      (plug>2&&plug<298?`<path d="M${(124+plug).toFixed(1)} 78V92" stroke="#fff" stroke-width="2"/>`:"")+
      stream("pipe","M126 85H422",4,"#fff",0,.22)+
      plant.rct(124,78,300,14,"url(#p-glass-v)",dark,2,1.2)+
      flange(122,85,.72)+flange(274,85,.72)+flange(426,85,.72)+flange(464,85,.72)+
      `<circle cx="494" cy="85" r="${bulbR.toFixed(1)}" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>`+
      gauge(494,58,Math.max(0,Math.min(1,u/100)),1.12)+
      path("M124 132H424","var(--grid)",4)+path(`M124 132h${(b*2.5).toFixed(1)}`,red,5)+path(`M${(124+b*2.5).toFixed(1)} 132h${(c*2.5).toFixed(1)}`,blue,5)+
      dot(124+a*2.5,132,6,ink)+`<circle cx="${(124+a*2.5).toFixed(1)}" cy="132" r="2.2" fill="#fff"/>`+
      label(290,24,"입력부터 지난 시간 "+a+" s")+
      label(144,162,"Dead time "+b+" s",red)+label(428,162,"Time constant "+c+" s",blue)+
      note(290,188,a<=b?"Response 대기":slot("진행률 "+pct(u),5));
  }
  case "equilibrium":{
    // K and α span orders of magnitude: start-anchored so the words stay put and only digits grow rightward.
    // Pure A charged; n_A = 1 − ε, n_B = 2ε. Dots and bars share the model values.
    const e=u/100,yb=w/100;
    return note(150,24,slot("T "+a+" K",3)+" · "+slot("P "+c+" bar",2))+
      tank(150,.82,dots(98,72,10*(1-e),blue,7)+dots(98,108,20*e,red,7))+
      signed(430,40,"ΔH° "+b+" kJ/mol",ink,3)+`<text x="370" y="70" fill="${blue}">${slot("K "+fmt(v),5)}</text>`+
      note(430,100,slot("A mole fraction "+pct(100*(1-yb)),5),blue)+rect(310,110,Math.max(2,240*(1-yb)),14,blue,blue,2)+
      note(430,150,slot("B mole fraction "+pct(w),5),red)+rect(310,160,Math.max(2,240*yb),14,red,red,2)+
      note(150,190,slot("Conversion "+pct(u),5),blue);
  }
  case "control":{
    // Setpoint step on a FOPTD loop: 5y′ = −y + u(t − θ), u = Kc(e + ∫e/τI). Euler, 0.02 min.
    const dt=.02,lag=Math.round(c/dt),hist=new Array(lag+1).fill(0);let y=0,I=0,pts=[];
    for(let k=0;k<=2000;k++){
      if(k%5===0)pts.push([276+6.8*k*dt,Math.min(1e4,Math.max(-1e4,150-50*y))]);
      const e=1-y;I+=e*dt;hist.push(a*(e+I/b));y+=dt*(-y+hist.shift())/5;
    }
    const stable=u>=1,ac=stable?blue:red;
    const coil=`<path d="M36 138q7-7 14 0t14 0t14 0" fill="none" stroke="${red}" stroke-width="2.2"/>`;
    const kAng=-120+240*(a-.2)/9.8,iAng=-120+240*(b-1)/19;
    const ctrlInside=`<path d="M148 54q8 ${stable?-4:-10} 16 0t16 0t16 0" fill="none" stroke="${stable?"#6ad4ff":"#ff8f5c"}" stroke-width="1.8"/>`+
      `<g transform="translate(154 74)"><circle r="5" fill="${rim}" stroke="${dark}" stroke-width="1"/><path d="M0 0V-4" stroke="${dark}" stroke-width="1.4" transform="rotate(${kAng.toFixed(0)})"/></g>`+
      `<g transform="translate(174 74)"><circle r="5" fill="${rim}" stroke="${dark}" stroke-width="1"/><path d="M0 0V-4" stroke="${dark}" stroke-width="1.4" transform="rotate(${iAng.toFixed(0)})"/></g>`;
    return run("M10 104H26M96 138H156M10 52H82V86",8)+
      stream("heat","M10 52H82V86",3.6,red)+stream("heat","M10 104H26M96 138H156",3.6,blue,10)+
      flange(112,138,.48)+
      plant.miniTank(24,84,72,68,.72,{inside:coil,agitator:true})+
      plant.valve(56,52,.78,true)+
      gauge(132,120,Math.min(1,.35+.06*a),.56)+
      `<path d="M132 106V86H156M134 52H72" fill="none" stroke="${red}" stroke-width="1.6" stroke-dasharray="4 3"/>`+
      plant.box(134,34,86,52,ac,ctrlInside)+
      note(412,24,"Setpoint 1 · 0–40 min response")+axes(276,40,150,548,"min")+
      path("M276 100H548","#6b747b",1.2,"none",'stroke-dasharray="6 5"')+note(260,106,"1")+note(260,156,"0")+
      `<clipPath id="p-loopFrame"><path d="M276 32H548V166H276Z"/></clipPath>`+
      path("M"+pts.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L"),ac,2.6,"none",'clip-path="url(#p-loopFrame)"')+
      note(144,188,slot("Gain margin "+fmt(u),5),ac)+note(418,188,slot("Pu "+fmt(w)+" min",5));
  }
  case "npsh":{
    // Pump drawn at its height above or below the tank surface; bubbles appear once NPSH_A drops under NPSH_R.
    const surface=90,y=surface-4.2*b,boiling=u<v,hot=Math.max(0,(a-50)/45);
    const steam=hot>0.1?many(3,i=>`<path d="M${66+i*22} 72q-4-7 0-13" fill="none" stroke="#e4804a" stroke-width="1.5" opacity="${(.55*hot).toFixed(2)}" stroke-linecap="round"/>`):"";
    const warmTint=hot>0?`<rect x="31" y="79" width="114" height="62" fill="#e5682e" opacity="${(.34*hot).toFixed(2)}"/>`:"";
    return tank(88,.72,warmTint+steam)+
      run(`M152 128H210V${y.toFixed(1)}H334`,12)+run(`M374 ${(y-11).toFixed(1)}H552`,12)+
      run(`M248 ${y.toFixed(1)}V${(y-18).toFixed(1)}`,7)+
      stream("feed",`M154 128H210V${y.toFixed(1)}H332`,5)+stream("feed",`M374 ${(y-11).toFixed(1)}H548`,5)+
      flange(176,128,.75)+flange(306,y,.75)+flange(412,y-11,.75)+
      path(`M154 ${surface}H478`,"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      (Math.abs(b)>=.5?path(`M454 ${surface}V${y.toFixed(1)}M449 ${surface}H459M449 ${y.toFixed(1)}H459`,trim,1.3):"")+
      plant.pump(356,y,.56,false)+gauge(248,y-27,Math.max(0,Math.min(1,(u+4)/18)),.66)+
      (boiling?many(8,i=>drift("rotor",i,`<circle cx="${302+7.5*i}" cy="${(y+(i%3-1)*5.5).toFixed(1)}" r="${2.3+i%3*.9}" fill="#fff" stroke="${red}" stroke-width="1.3"/>`)):"")+
      signed(502,b<0?surface-10:surface+24,"z "+b+" m",ink,2)+note(88,24,slot(a+" °C",2))+
      signed(158,188,"NPSH_A "+fmt(u)+" m",boiling?red:blue,4)+note(430,188,boiling?"Cavitation":"NPSH_R 3 m",boiling?red:ink);
  }
  case "cop":{
    // Cycle on the left; on the right the Carnot rectangle on T–S, whose area above T_C is the ideal work.
    // The T axis starts far above 0 K, so a break crosses the axis and the Q_C area.
    const Y=T=>130-.9*(T+45),yc=Y(a),yh=Y(b);
    return shadow(125,163,108,6)+
      run("M38 44H212V140H38Z",9)+
      stream("cycle","M212 90V44H38",4.5,"#df652e",0,.65)+
      stream("cycle","M38 94V140H212",4.5,blue,16,.65)+
      flange(66,44,.52)+flange(184,44,.52)+flange(66,140,.52)+flange(184,140,.52)+
      plant.coil(72,28,106,32,true)+plant.coil(72,124,106,32,false)+
      plant.compressor(212,92,.9)+plant.txv(38,92,.92)+
      arrow(82,26,82,11,red,2.2)+arrow(168,26,168,11,red,2.2)+
      arrow(82,168,82,157,blue,2.2)+arrow(168,168,168,157,blue,2.2)+
      note(125,22,slot(b+" °C",2),red)+signed(125,112,a+" °C",blue,2)+
      axes(292,34,150,542)+rect(330,yc,170,150-yc,ice,"none",0)+rect(330,yh,170,yc-yh,"#f1b193","none",0)+
      path("M284 145l8-5 8 5M284 139l8-5 8 5","var(--quiet)",1.4)+path("M326 141"+"q5-6 10 0t10 0".repeat(8)+"q5-6 10 0t8 0",bg,4)+
      path(`M330 ${yh.toFixed(1)}H500`,red,3)+path(`M330 ${yc.toFixed(1)}H500`,blue,3)+
      note(415,(yh+yc)/2+6,"Carnot W")+(134-yc>22?note(415,(yc+136)/2+6,"Q_C"):"")+note(274,46,"T","var(--quiet)")+note(538,170,"S","var(--quiet)")+
      note(125,188,slot("COP "+fmt(v),4),blue)+note(416,188,slot("Compressor "+fmt(w)+" kW",4),red);
  }
  case "absorber":{
    // Packed tower with gas rising and solvent falling; operating line above y* = x, gas scaled by its inlet.
    const out=1-a/100,X=x=>298+232*x,Y=y=>150-108*y,h=Math.min(76,14+7.5*w),topPack=134-h;
    const internals=
      plant.rct(100,40,56,8,"url(#p-mesh)",trim,1,1)+
      `<path d="M104 53H152" stroke="${dark}" stroke-width="2.4"/>`+
      many(4,i=>`<path d="M${110+12*i} 54v4" stroke="${dark}" stroke-width="1.6"/>`+stream("liquid",`M${110+12*i} 58V134`,2.2,"#3aa7ea",13*i,.22))+
      plant.rct(100,topPack.toFixed(1),56,h.toFixed(1),"url(#p-ring)",trim,1,.9)+
      `<rect x="100" y="${topPack.toFixed(1)}" width="56" height="${h.toFixed(1)}" fill="#2a94de" opacity=".16"/>`+
      plant.rct(99,134,58,4,rim,dark,1,1)+
      many(4,i=>stream("gas",`M${108+13*i} 138V44`,1.8,"#d95f2e",9*i,.16));
    return run("M22 140H94M128 24V16H226M94 38H22M128 152V162H226",9)+
      stream("gas","M22 140H94",4.5,red)+stream("gas","M94 38H22",3.2,red,9,.4+out*.5)+
      stream("liquid","M226 16H128V24",4.5,blue)+stream("liquid","M128 152V162H226",4.5,blue,7)+
      flange(74,140,.58)+flange(74,38,.58)+flange(192,16,.52)+flange(192,162,.52)+
      arrow(32,140,48,140,red,2.5)+arrow(44,38,28,38,red,2.2)+arrow(212,16,198,16,blue,2.2)+arrow(204,162,220,162,blue,2.2)+
      plant.column(94,24,68,128,internals)+
      axes(298,34,150,542)+path(`M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`,ink,2)+path(`M${X(0)} ${Y(out).toFixed(1)}L${X((1-out)/b).toFixed(1)} ${Y(1)}`,blue,3)+
      mark(X(0),Y(out),5,blue)+mark(X((1-out)/b),Y(1),5,blue)+note(278,46,"y","var(--quiet)")+note(538,170,"x","var(--quiet)")+note(472,132,"y* = mx")+
      note(128,188,slot("Z "+fmt(w)+" m",4),red)+note(418,188,slot("N_OG "+fmt(u),4),blue);
  }
  case "adiabatic":{
    // Energy balance (straight) and mole balance at this space time (S-shaped) meet at the steady state.
    const x=a/100,lo=b-15,span=Math.max(60,c+30),k=T=>.1*Math.exp(-60000/8.314462618*(1/T-1/300)),X=T=>270+270*(T-lo)/span,Y=s=>150-108*s;
    const heat=Math.min(1,Math.max(0,(w-280)/120));
    return pipe(8,72,46)+pipe(184,128,46)+stream("feed","M10 72H54",6)+stream("feed","M184 128H226",6)+
      tank(120,.8,`<rect x="63" y="72" width="114" height="69" fill="${red}" opacity="${(.75*heat).toFixed(3)}"/>`)+part("drive",120,31,.62)+
      frame()+curve(90,s=>{const T=lo+span*s,q=k(T)*u;return [X(T),Y(q/(1+q))]},blue)+
      path(`M${X(b).toFixed(1)} ${Y(0)}L${X(b+c).toFixed(1)} ${Y(1)}`,red,3)+mark(X(w),Y(x),6,ink)+note(254,50,"X","var(--quiet)")+note(530,170,"T","var(--quiet)")+
      note(120,188,slot(fmt(w)+" K",4),red)+note(405,188,slot("τ "+fmt(u)+" min",5),blue);
  }
  case "npv":{
    // Discounted cash flow added up year by year; the bar where it crosses zero is the discounted payback.
    const n=c,sums=[-120];for(let y=1;y<=n;y++)sums.push(sums[y-1]+b/(1+a/100)**y);
    const hi=Math.max(20,...sums),Y=s=>158-122*(s+130)/(hi+130),step=294/(n+1),zero=Y(0);
    const pos=u>=0,trays=many(5,i=>`<path d="M33 ${52+i*14}h30" stroke="${trim}" stroke-width="1.1"/>`);
    const rack=`<path d="M84 62V146M122 62V146M68 72H138M68 102H138" stroke="${trim}" stroke-width="1.6"/>`;
    return shadow(113,159,102,6)+rack+
      run("M48 36V26H168V68M68 130H140",7)+
      stream("plant","M48 36V26H168V68",3.2,pos?blue:red,0,.65)+
      stream("plant","M68 130H140",3.2,pos?blue:red,11,.65)+
      plant.column(28,36,40,100,trays,{skirt:true,shadow:false,pad:4})+
      plant.miniTank(138,66,60,72,.24+.64*(b-10)/50,{liquid:pos?"url(#m-liquid)":"url(#p-hot-v)",surface:pos?"#81d5f6":"#f7b07c",surfaceStroke:pos?"#1b66a0":red,shadow:false})+
      plant.pump(102,130,.22,false)+
      plant.rct(14,146,198,9,rim,dark,2,1.3)+
      path("M258 30V160")+path(`M258 ${zero.toFixed(1)}H554`)+
      many(n+1,y=>{const s=sums[y],h=Math.abs(Y(s)-zero);return rect((262+step*y).toFixed(1),(s<0?zero:zero-h).toFixed(1),Math.max(3,step*.72).toFixed(1),h.toFixed(1),s<0?"#f1b193":"#8fb9ee",s<0?red:blue,1.5)})+
      note(242,zero+6,"0")+note(406,22,"할인한 누적 cash flow · "+slot(n+" 년",2))+
      signed(148,188,"NPV "+fmt(u)+" 억원",pos?blue:red,4)+note(426,188,slot("Simple payback "+fmt(v)+" 년",4));
  }
  case "column":{
    // The lesson's own McCabe–Thiele design: trays on the left, the same staircase on the right.
    const d=Distill.design({alpha:a,z:c/100,R:b*w}),n=d.stagesNeeded,top=42,H=94,X=s=>316+220*s,Y=s=>158-130*s;
    const tray=i=>top+4+(H-8)*(i-.5)/n,poly=(pts,color,k)=>path("M"+pts.map(p=>X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("L"),color,k);
    const fy=tray(d.feedStage);
    let trayD="";
    for(let i=0;i<n;i++)if(i+1!==d.feedStage)trayD+=`M${i%2?102:98} ${tray(i+1).toFixed(1)}h40`;
    const internals=`<defs><linearGradient id="p-col-comp" x2="0" y2="1"><stop offset="0" stop-color="#f3c4a6" stop-opacity=".35"/><stop offset="1" stop-color="#87c8f2" stop-opacity=".4"/></linearGradient></defs>`+
      `<rect x="98" y="40" width="44" height="98" fill="url(#p-col-comp)"/>`+
      `<path d="${trayD}" stroke="${dark}" stroke-width="1.35"/>`+
      `<path d="M98 ${fy.toFixed(1)}h44" stroke="${red}" stroke-width="2.7"/>`;
    const reboilerCoil=`<path d="M188 136q5-5 10 0t10 0t10 0" fill="none" stroke="${red}" stroke-width="2"/>`;
    return run(`M24 ${fy.toFixed(1)}H92M120 28V16H192V24M192 40V60M172 68H148M214 68H264M120 150V162H34M148 143H178M148 135H178`,8)+
      stream("feed",`M24 ${fy.toFixed(1)}H92`,4)+stream("vapor","M120 28V16H192V24M192 40V60M214 68H262",4,red,9)+
      stream("vapor","M172 68H148",3.2,red,4,.5)+stream("bottom","M120 150V162H36",4,blue,17)+
      flange(74,fy,.52)+
      plant.column(92,28,56,122,internals,{manhole:128})+
      plant.shell(168,22,48,18,false)+
      plant.shell(172,58,42,20,false,`<rect x="183" y="68" width="20" height="7" fill="url(#m-liquid)" opacity=".75"/>`)+
      plant.shell(176,128,48,22,true,reboilerCoil)+
      arrow(248,68,264,68,red,2.4)+arrow(52,162,36,162,blue,2.4)+
      path(`M${X(0)} ${Y(1)}V${Y(0)}H${X(1)}`)+path(`M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`,"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      poly([...Array(41)].map((_,i)=>[i/40,d.eq(i/40)]),ink,2)+poly([[.95,.95],[d.xq,d.yq]],blue,2)+poly([[d.xq,d.yq],[.05,.05]],red,2)+poly(d.stairs,ink,1)+
      note(256,54,"D",red)+note(36,152,"B",blue)+note(42,fy-10,"F")+
      note(138,188,slot("N "+fmt(v),4)+" stages",red)+note(426,188,slot("R "+(b*w).toFixed(2),4));
  }
  case "vle":{
    // Glass equilibrium still (heating mantle, boiling flask, condenser, pressure gauge) + P-x-y diagram.
    const pts=[...Array(41)].map((_,i)=>{const x=i/40,g1=Math.exp(b*(1-x)**2),g2=Math.exp(b*x*x),p=100*x*g1+c*(1-x)*g2;return [x,100*x*g1/p,p]});
    const ps=pts.map(q=>q[2]),lo=.9*Math.min(...ps),hi=1.05*Math.max(...ps),X=s=>272+266*s,Y=p=>152-108*(p-lo)/(hi-lo);
    const line=(k,color)=>path("M"+pts.map(q=>X(q[k]).toFixed(1)+" "+Y(q[2]).toFixed(1)).join("L"),color,2.8);
    const nL=Math.round(10*a/100),nV=Math.round(10*v/100);
    const perm=[0,5,2,7,4,9,1,6,3,8];
    const liqBeads=many(10,i=>glassware.bead(64+12.5*(i%5),120+12*Math.floor(i/5),3.6,perm[i]<nL?"blue":"amber"));
    const vapPos=[[72,96],[86,93],[100,96],[78,84],[93,82],[106,86],[84,68],[94,58],[114,42],[136,42]];
    const vapBeads=vapPos.map(([vx,vy],i)=>drift("vapor",i,glassware.bead(vx,vy,3.3,perm[i]<nV?"blue":"amber"))).join("");
    const mantle=shadow(89,165,52,6)+
      `<path d="M46 130H132L126 161H52Z" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>`+
      `<path d="M54 130Q89 152 124 130Z" fill="url(#g-heat)" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="50" y="156" width="78" height="6" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`+
      `<circle cx="114" cy="147" r="4" fill="url(#m-casing)" stroke="${dark}" stroke-width="1"/>`;
    const condenser=`<path d="M89 50V40H168L216 86V116" fill="none" stroke="${dark}" stroke-width="9" stroke-linejoin="round"/>`+
      `<path d="M89 50V40H168L216 86V116" fill="none" stroke="#eef7fc" stroke-width="6.2" stroke-linejoin="round"/>`+
      stream("vapor","M89 88V40H168L216 86V114",3.6,"#5ec4f4",0,.35)+
      `<g transform="translate(192 63) rotate(44)"><rect x="-26" y="-11" width="52" height="22" rx="6" fill="#d9effb" stroke="${dark}" stroke-width="1.3"/>`+
      `<rect x="-24" y="-9" width="48" height="18" rx="4" fill="url(#g-glass)"/><path d="M-20 -5H20" stroke="#fff" stroke-width="1.8" opacity=".7"/>`+
      `<rect x="-20" y="11" width="6" height="7" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="14" y="-18" width="6" height="7" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/></g>`+
      `<rect x="83" y="45" width="12" height="6" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`;
    return mantle+condenser+
      glassware.roundFlask(89,112,35,28,.52,"url(#m-liquid)","#85d7f7",liqBeads,"g-vle")+
      glassware.beaker(202,116,32,44,.42,"url(#m-liquid)","#85d7f7","",{clipId:"g-vlr",cap:false})+
      vapBeads+gauge(142,36,Math.min(1,u/210),.78)+
      axes(272,44,152,538,"","P")+line(0,blue)+line(1,red)+
      path(`M${X(a/100).toFixed(1)} ${Y(u).toFixed(1)}H${X(v/100).toFixed(1)}`,ink,1.5,"none",'stroke-dasharray="5 4"')+
      mark(X(a/100),Y(u),5.5,blue)+mark(X(v/100),Y(u),5.5,red)+
      note(332,24,"Bubble curve",blue)+note(486,24,"Dew curve",red)+note(526,170,"x₁, y₁","var(--quiet)")+
      note(125,188,slot("P "+fmt(u)+" kPa",5))+left(340,188,"α₁₂ "+fmt(w),ink,5);
  }
  case "damping":{
    // Unit step on τ²y″ + 2ζτy′ + y = 1, drawn from the model's own closed form at 81 times.
    const at=t=>lessons.find(l=>l.id==="damping").calc(a,b,t)[2]/100,X=t=>276+13.6*t,Y=y=>Math.min(164,Math.max(40,150-50*y));
    const pts=[...Array(81)].map((_,i)=>X(i/4).toFixed(1)+" "+Y(at(i/4)).toFixed(1));
    const y0=114,y1=76,yR=Math.max(42,Math.min(132,y0-38*(w/100))),yL=Math.max(42,Math.min(132,y0+22*(w/100)));
    const yPeak=Math.max(40,y0-38*(1+u/100)),choke=Math.min(6,1.2+2.4*a);
    return shadow(126,166,88,6)+
      plant.rct(58,30,136,132,steel,dark,6,1.5)+plant.rct(66,38,120,116,"url(#m-panel)",trim,3,1.1)+
      bolt(64,36,.45)+bolt(188,36,.45)+bolt(64,156,.45)+bolt(188,156,.45)+
      run("M22 56H90",8)+gauge(36,36,.75,.6)+
      path(`M102 ${y1}H172`,trim,1.2,"none",'stroke-dasharray="4 3"')+
      path(`M102 ${y0}H172`,trim,1,"none",'stroke-dasharray="2 3"')+
      (u>0?path(`M146 ${yPeak.toFixed(1)}H176`,red,1.8,"none",'stroke-dasharray="3 2"'):"")+
      many(7,i=>path(`M119 ${46+i*14}h${i%2?7:12}`,trim,1.1))+
      `<path d="M90 44V136A35 18 0 0 0 160 136V44" fill="none" stroke="${dark}" stroke-width="16" stroke-linecap="round"/>`+
      `<path d="M90 44V136A35 18 0 0 0 160 136V44" fill="none" stroke="#ebf6fc" stroke-width="12" stroke-linecap="round"/>`+
      `<path d="M90 ${yL.toFixed(1)}V136A35 18 0 0 0 160 136V${yR.toFixed(1)}" fill="none" stroke="url(#m-liquid)" stroke-width="10.5"/>`+
      `<path d="M86 48V132M156 48V132" stroke="#fff" stroke-width="2" opacity=".68"/>`+
      plant.rct(79,78,22,6,rim,dark,1,1.1)+plant.rct(149,78,22,6,rim,dark,1,1.1)+
      plant.rct(116,143,18,13,rim,dark,2,1.2)+
      `<path d="M125 ${143+choke}V${156-choke}" stroke="${dark}" stroke-width="${(2+choke*.5).toFixed(1)}"/>`+
      `<circle cx="125" cy="160" r="5" fill="url(#m-amber)" stroke="${dark}" stroke-width="1.2"/>`+
      note(412,24,"Unit step · K = 1 · 0–20 min")+axes(276,40,150,548,"min")+
      path("M276 100H548","#6b747b",1.2,"none",'stroke-dasharray="6 5"')+note(260,106,"1")+note(260,156,"0")+
      path("M"+pts.join("L"),blue,2.6)+mark(X(c),Y(w/100),6,red)+
      note(128,188,slot("Overshoot "+pct(u),5),blue)+note(416,188,slot("t "+c+" min",3)+" · "+slot(pct(w),4),red);
  }
  case "lumped":{
    // Sphere drawn to scale with diameter; its tint follows (T − T∞)/(Tᵢ − T∞). Curve: T(t) over 0–600 s.
    const r=7+.62*b,hot=(u-20)/80,tau=w,X=t=>282+.44*t,Y=T=>156-1.15*(T-20),airOp=(.22+.65*a/200).toFixed(2);
    const pts=[...Array(61)].map((_,i)=>{const t=10*i;return X(t).toFixed(1)+" "+Y(20+80*Math.exp(-t/tau)).toFixed(1)});
    const flowLines=many(4,i=>{
      const yy=66+i*21,def=Math.abs(yy-97)<r+6?(yy<97?-r*.55:r*.55):0;
      return stream("air",`M48 ${yy}Q142 ${(yy+def).toFixed(1)} 218 ${yy}`,2.4,"#3ea8e8",13*i,Number(airOp))+
        `<path d="M214 ${yy-3.5}L222 ${yy}L214 ${yy+3.5}" fill="none" stroke="${blue}" stroke-width="${(1.2+a/140).toFixed(1)}" opacity="${airOp}" stroke-linecap="round"/>`;
    });
    return `<g transform="translate(16 0) scale(.96 1)">`+shadow(124,154,104,6)+
      plant.rct(44,54,184,86,"#eef7fc",dark,4,1.6)+
      flowLines+
      `<path d="M142 44V${(97-r).toFixed(1)}" stroke="${dark}" stroke-width="1.8"/>`+
      plant.rct(134,42,16,12,rim,dark,2,1.2)+
      `<circle cx="142" cy="97" r="${r.toFixed(1)}" fill="url(#p-bead-steel)" stroke="${dark}" stroke-width="1.5"/>`+
      `<circle cx="142" cy="97" r="${(r-1).toFixed(1)}" fill="url(#p-bead-hot)" opacity="${(.92*hot).toFixed(3)}"/>`+
      `<circle cx="${(142-r*.32).toFixed(1)}" cy="${(97-r*.32).toFixed(1)}" r="${Math.max(1.5,r*.18).toFixed(1)}" fill="#fff" opacity=".68"/>`+
      plant.rct(44,54,184,86,"url(#p-glass-v)",dark,4,1.5)+
      rail(44,48,184,8)+rail(44,136,184,8)+
      plant.blower(12,54,86)+flange(228,97,1.15)+"</g>"+
      axes(282,46,156,548,"s","T")+path("M282 156H548","#6b747b",1.2,"none",'stroke-dasharray="6 5"')+note(416,24,"T∞ 20 °C · Tᵢ 100 °C")+
      path("M"+pts.join("L"),red,2.6)+mark(X(c),Y(u),6,red)+
      left(32,188,"Bi "+fmt(v))+note(418,188,slot("T "+fmt(u)+" °C",5),red);
  }
  case "sweep":{
    // 3-electrode cell + potentiostat, magnifying loupe of diffusion layer C/C* = erf(x/(2√Dt)), and i_p vs √ν.
    const erf=x=>{const s=1/(1+.3275911*x);return 1-s*(.254829592+s*(-.284496736+s*(1.421413741+s*(-1.453152027+s*1.061405429))))*Math.exp(-x*x)};
    const D=c*1e-6,s=Math.sqrt(a/500);
    const cycles=Math.max(2,Math.min(5,Math.round(1.5+3.5*s)));
    const wave="M24 57"+many(cycles,i=>`L${(24+(i+.5)*66/cycles).toFixed(1)} 45L${(24+(i+1)*66/cycles).toFixed(1)} 57`);
    const pstat=glassware.meter(14,34,114,34,"",
      `<path d="${wave}" fill="none" stroke="#6ad4ff" stroke-width="1.8" stroke-linejoin="round"/>`+
      `<circle cx="106" cy="46" r="2.3" fill="#6ad4ff"/><circle cx="106" cy="56" r="2.3" fill="#f07b38"/>`+
      `<path d="M40 68V78M70 68V78M100 68V78" fill="none" stroke="${dark}" stroke-width="2"/>`);
    const cell=glassware.beaker(16,86,108,72,.78,"url(#m-liquid)","#85d7f7","",{clipId:"g-swp",cap:true,liqOp:.58})+
      glassware.electrodes3(40,70,100,86,152);
    const dw=Math.min(62,w*.72),edge=174+dw;
    const prof="M"+many(31,i=>{const xm=5*i;return (i?"L":"")+(174+xm*.48).toFixed(1)+" "+(132-54*erf(xm*1e-4/(2*Math.sqrt(D)))).toFixed(1)});
    const loupeInner=`<rect x="160" y="60" width="14" height="90" fill="url(#m-casing)" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="174" y="60" width="${dw.toFixed(1)}" height="90" fill="#8fb9ee" opacity=".35"/>`+
      `<path d="M${edge.toFixed(1)} 64V146" stroke="${ink}" stroke-width="1" stroke-dasharray="3 3"/>`+
      path("M174 132H248",trim,1)+path(prof,blue,2.6)+
      many(6,i=>drift("ions",i,glassware.bead(Math.min(242,edge+6+(i%3)*12),82+20*Math.floor(i/3)+(i%2)*8,2.8,"blue")));
    return pstat+cell+glassware.loupe(206,106,46,loupeInner,44,126,"g-swlp")+
      axes(296,44,150,544)+path("M296 150L544 44",red,2,"none",'stroke-dasharray="6 5"')+
      dot(296+248*s,150-106*s,5.5,red)+
      note(140,24,"Concentration at 1 s",blue)+note(420,24,"i_p vs √ν",red)+
      note(135,188,slot("δ "+fmt(w)+" µm",4),blue)+note(420,188,slot("i_p "+fmt(u)+" µA",5),red);
  }
  case "titration":{
    // Retort stand + buret (remaining NaOH = 100-a mL), flask on magnetic stirrer with pH-tinted solution, pH probe/meter, and titration curve.
    const pH=vol=>lessons.find(l=>l.id==="buffer").calc(vol,b,c)[0],X=vol=>270+2.7*vol,Y=p=>150-110*p/14,eq=500*c;
    const pts=[...Array(101)].map((_,i)=>X(i).toFixed(1)+" "+Y(pH(i)).toFixed(1));
    const rem=(100-a)/100,bTop=16,bBot=68,liqY=bBot-(bBot-bTop-4)*rem;
    const trans=Math.max(0,Math.min(1,(u-6.8)/1.6));
    const solFill=trans<=.02?"url(#m-liquid)":trans>=.98?"url(#g-liquid-pink)":`hsl(${(206+128*trans).toFixed(0)} 74% 62%)`;
    const menCol=trans<=.02?"#86daf9":trans>=.98?"#f7a8ce":`hsl(${(202+132*trans).toFixed(0)} 82% 76%)`;
    const buret=`<rect x="74" y="${bTop}" width="10" height="${bBot-bTop}" rx="2" fill="#eef7fc" stroke="${dark}" stroke-width="1.3"/>`+
      (rem>0?`<rect x="75" y="${liqY.toFixed(1)}" width="8" height="${(bBot-liqY).toFixed(1)}" fill="url(#m-liquid)" opacity=".82"/>`:"")+
      `<path d="M76 ${bBot}L78 86H80L82 ${bBot}Z" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
      many(7,i=>`<path d="M80 ${bTop+6+i*7}h${i%2?2.5:4}" stroke="${trim}" stroke-width="1"/>`)+
      `<rect x="70" y="70" width="18" height="4.5" rx="2" fill="url(#m-amber)" stroke="${dark}" stroke-width="1"/>`+
      (a>0?stream("drip","M79 86V116",2.6,"#4ebaf2",0,.5):"");
    const stirBar=`<rect x="71" y="136" width="16" height="4" rx="2" fill="#f8fcff" stroke="${dark}" stroke-width=".9"/>`;
    const probe=`<path d="M84 94L118 70Q142 54 176 88" fill="none" stroke="${dark}" stroke-width="2"/>`+
      `<path d="M83 96L93 130" stroke="${dark}" stroke-width="3.6" stroke-linecap="round"/><path d="M83 96L93 130" stroke="#cde4f5" stroke-width="1.5" stroke-linecap="round"/>`;
    const barW=62,markerX=163+barW*Math.max(0,Math.min(1,u/14));
    const phMeter=shadow(194,162,44,5)+glassware.meter(152,88,84,72,"",
      `<rect x="163" y="106" width="22" height="10" rx="2" fill="#2c92e2"/>`+
      `<rect x="185" y="106" width="16" height="10" fill="#a268b8"/>`+
      `<rect x="201" y="106" width="24" height="10" rx="2" fill="#d94f8a"/>`+
      `<path d="M${markerX.toFixed(1)} 101L${(markerX-4).toFixed(1)} 95H${(markerX+4).toFixed(1)}Z" fill="#f7fcff"/>`+
      `<path d="M${markerX.toFixed(1)} 104V119" stroke="#f7fcff" stroke-width="1.8"/>`+
      `<rect x="164" y="130" width="56" height="14" rx="3" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      `<circle cx="176" cy="137" r="3" fill="#2c92e2"/><circle cx="192" cy="137" r="3" fill="#d94f8a"/><circle cx="208" cy="137" r="3" fill="${dark}"/>`);
    return glassware.stand(28,12,164,14,126)+glassware.stirrer(34,140,90,22,false)+
      glassware.erlenmeyer(79,95,141,22,68,.26+.54*(a/100),solFill,menCol,stirBar,"g-tit")+
      probe+buret+glassware.clamp(28,79,40,7)+phMeter+
      note(405,24,"0.10 M NaOH → acid 50 mL")+frame("mL")+note(256,154,"0")+note(252,46,"14")+
      (eq<=100?path(`M${X(eq).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="5 4"'):"")+
      path("M"+pts.join("L"),blue,2.8)+mark(X(a),Y(u),5.5,red)+
      note(125,188,slot("pH "+fmt(u),5),blue)+note(405,188,slot("A⁻ "+pct(w),5),red);
  }
  case "gravity":{
    // Open tank at constant level discharging through a horizontal pipe; level drawn against 20 m.
    return tank(110,Math.min(1,a/20))+pipe(174,140,330)+stream("pipe","M176 140H500",6)+arrow(500,140,548,140)+
      note(110,24,slot("z "+a+" m",3))+note(360,100,slot("L "+b+" m",3)+" · "+slot("ΣK "+c,3))+
      note(170,188,slot("u "+fmt(u)+" m/s",4),blue)+note(430,188,slot("h_f "+fmt(w)+" m",4),red);
  }
  case "fourier":{
    // Centre-line profile: series with N terms (curve) and the 11 FTCS nodes (dots), both in % of T₀.
    const n=a,fo=b,r=c,X=s=>278+270*s,Y=t=>Math.min(164,Math.max(32,150-1.0*t));
    const sum=x=>{let s=0;for(let k=0;k<n;k++)s+=4/((2*k+1)*Math.PI)*Math.sin((2*k+1)*Math.PI*x)*Math.exp(-(((2*k+1)*Math.PI)**2)*fo);return 100*s};
    const T=Array(11).fill(1);T[0]=T[10]=0;for(let j=0,m=Math.round(fo/(r*.01));j<m;j++){const o=T.slice();for(let i=1;i<10;i++)T[i]=o[i]+r*(o[i+1]-2*o[i]+o[i-1])}
    const pts=[...Array(41)].map((_,i)=>X(i/40).toFixed(1)+" "+Y(sum(i/40)).toFixed(1));
    const mix=(from,to,s)=>`rgb(${from.map((v,i)=>Math.round(v+(to[i]-v)*s)).join(" ")})`;
    const col=p=>{const q=Math.max(0,Math.min(1,p/100));return q<.5?mix([74,150,220],[246,226,208],2*q):mix([246,226,208],[216,88,38],2*q-1)};
    const slabGrad=`<defs><linearGradient id="p-slab-t" x1="0" x2="1">${many(11,i=>`<stop offset="${i/10}" stop-color="${col(sum(i/10))}"/>`)}</linearGradient></defs>`;
    return slabGrad+shadow(120,162,102,6)+
      run("M22 30V52H36M36 138H22V162M218 30V52H204M204 138H218V162",8)+
      stream("cool","M22 30V52H36",4,"#249be8",0,.7)+stream("cool","M36 138H22V162",4,"#249be8",8,.7)+
      stream("cool","M218 30V52H204",4,"#249be8",14,.7)+stream("cool","M204 138H218V162",4,"#249be8",22,.7)+
      flange(22,38,.45,90)+flange(22,154,.45,90)+flange(218,38,.45,90)+flange(218,154,.45,90)+
      plant.rct(34,46,28,100,steel,dark,3,1.5)+plant.rct(178,46,28,100,steel,dark,3,1.5)+
      plant.rct(41,54,14,84,"url(#p-cool)",trim,2,1)+plant.rct(185,54,14,84,"url(#p-cool)",trim,2,1)+
      plant.rct(62,54,116,84,"url(#p-slab-t)",dark,1,1.4)+plant.rct(62,54,116,84,"url(#p-glass-v)",dark,1,1.2)+
      rail(32,42,176,8)+rail(32,142,176,8)+
      axes(278,50,150,548,"x/L")+path("M278 50H548","#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      note(256,56,"100")+note(260,156,"0")+path("M"+pts.join("L"),blue,2.6)+many(11,i=>mark(X(i/10),Y(100*T[i]),4.5,red))+
      note(122,188,slot("Series "+pct(u),5),blue)+left(312,188,"FTCS "+pct(v),red);
  }
  case "series":{
    // Jacketed batch reactor with 20 beads showing A (ink), B (blue) and C (amber) yields, plus 0-20 min curves.
    const k1=b,k2=c,same=Math.abs(k1-k2)<1e-9,X=t=>270+13.5*t,Y=f=>150-110*f;
    const cB=t=>same?k1*t*Math.exp(-k1*t):k1/(k2-k1)*(Math.exp(-k1*t)-Math.exp(-k2*t));
    const plot=(f,color)=>curve(80,s=>[X(20*s),Y(f(20*s))],color);
    let nB=Math.round(20*u/100),nC=Math.round(20*v/100);
    if(nB+nC>20)nC=20-nB;
    const nA=20-nB-nC;
    const perm=[0,11,5,16,2,13,8,19,4,15,1,12,7,18,3,14,9,6,17,10];
    const shaft=`<rect x="115.5" y="48" width="5" height="82" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
      `<path d="M96 122l44 8M96 130l44-8" stroke="${dark}" stroke-width="3.2" stroke-linecap="round"/>`;
    const beads=many(20,i=>{
      const r=perm[i],kind=r<nA?"ink":r<nA+nB?"blue":"amber";
      return drift("mix",i,glassware.bead(84+17*(i%5),78+16*Math.floor(i/5),4.3,kind));
    });
    const jFlow=stream("jacket","M54 134H62V62H54",3,"#5bc4f4",0,.4)+stream("jacket","M182 70H174V136H182",3,"#5bc4f4",9,.4);
    return jFlow+glassware.reactor(118,46,118,106,.78,"url(#m-liquid)","#85d7f7",shaft+beads,{clipId:"g-ser",jacket:true,liqOp:.48})+
      part("drive",118,36,.56)+
      note(405,24,"A → B → C · 0–20 min")+frame("min","%")+(w<=20?path(`M${X(w).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="5 4"'):"")+
      plot(t=>Math.exp(-k1*t),ink)+plot(cB,blue)+plot(t=>1-Math.exp(-k1*t)-cB(t),red)+mark(X(a),Y(u/100),5.5,blue)+
      note(120,188,slot("B "+pct(u),5),blue)+note(405,188,slot("t_max "+fmt(w)+" min",4),red);
  }
  case "tanks":{
    // N equal tanks in a row, and the dimensionless RTD E(θ) = N^N θ^(N−1) e^(−Nθ)/(N − 1)!.
    const n=a,tw=Math.min(54,Math.max(28,Math.floor(390/n))),span=n===1?0:(466-tw)/(n-1);
    const fact=[...Array(n)].reduce((p,_,i)=>p*(i||1),1);
    const E=t=>n**n*t**(n-1)*Math.exp(-n*t)/fact,X=t=>80+140*t,Y=e=>166-38*e;
    const train=many(n,i=>{
      const tx=n===1?290-tw/2:57+i*span,xi=1-Math.pow(1+c*b/n,-(i+1));
      const tint=`<rect x="${(tx+Math.max(3,Math.round(tw*.09))).toFixed(1)}" y="51" width="${(tw-2*Math.max(3,Math.round(tw*.09))).toFixed(1)}" height="32" fill="${red}" opacity="${(.55*xi).toFixed(2)}"/>`;
      return plant.miniTank(tx,42,tw,48,.76,{motor:true,agitator:true,feet:false,inside:tint});
    });
    return run("M24 68H554",8)+stream("feed","M26 68H550",3.6,blue)+arrow(26,68,44,68,blue,2.2)+arrow(536,68,554,68,blue,2.2)+
      train+
      axes(80,102,166,500)+path("M"+[...Array(61)].map((_,i)=>X(i/20).toFixed(1)+" "+Y(E(i/20)).toFixed(1)).join("L"),blue,2.6)+
      note(420,120,slot("N "+n,2)+" tanks · E(θ)")+note(514,166,"θ","var(--quiet)")+
      note(170,188,slot("X "+pct(u),5),blue)+note(430,188,slot("PFR "+pct(v),5),red);
  }
  case "mixing":{
    // Glass sample vial: single uniform phase when w >= 0, two separated layers inside the spinodal (w < 0).
    // Polymer strand count scales with φ and coil length scales with log(N).
    const g=p=>p/c*Math.log(p)+(1-p)*Math.log(1-p)+b*p*(1-p),ps=[...Array(65)].map((_,i)=>(i+1)/66),gs=ps.map(g);
    const lo=Math.min(0,...gs),hi=Math.max(0,...gs),X=p=>270+270*p,Y=val=>150-100*(val-lo)/(hi-lo||1);
    // Above χ_c a mixture is metastable when some other composition lies below its tangent line.
    const at=a/100,slope=(Math.log(at)+1)/c-Math.log(1-at)-1+b*(1-2*at),below=(p,val)=>val<u+slope*(p-at)-1e-9;
    const metastable=w>=0&&b>v&&(below(0,0)||below(1,0)||ps.some((p,i)=>below(p,gs[i])));
    const sep=w<0,phi=a/100,splitY=150-Math.max(20,Math.min(64,76*phi));
    const nStrands=Math.max(2,Math.min(10,Math.round(1+9*phi)));
    const sLen=18+36*Math.log(c/10)/Math.log(100);
    const strand=(cx,cy,len,seed,col)=>{
      const x1=cx-len/2,x2=cx+len/2,dx=len/4,amp=4.5+(seed%3);
      return `<path d="M${x1.toFixed(1)} ${cy.toFixed(1)}q${(dx/2).toFixed(1)} ${-amp} ${dx.toFixed(1)} 0t${dx.toFixed(1)} 0 ${dx.toFixed(1)} 0 ${dx.toFixed(1)} 0" fill="none" stroke="${col}" stroke-width="2.1" stroke-linecap="round"/>`+
        `<circle cx="${x1.toFixed(1)}" cy="${cy.toFixed(1)}" r="2" fill="${col}"/><circle cx="${x2.toFixed(1)}" cy="${cy.toFixed(1)}" r="2" fill="${col}"/>`;
    };
    let liquid="",strands="";
    if(sep){
      liquid=`<rect x="68" y="68" width="104" height="${(splitY-68).toFixed(1)}" fill="#c8ecfc" opacity=".78"/>`+
        `<ellipse cx="120" cy="68" rx="50" ry="4" fill="#dff5ff" stroke="${dark}" stroke-opacity=".35" stroke-width=".9"/>`+
        `<rect x="68" y="${splitY.toFixed(1)}" width="104" height="${(156-splitY).toFixed(1)}" fill="url(#g-liquid-amber)" opacity=".76"/>`+
        `<ellipse cx="120" cy="${splitY.toFixed(1)}" rx="50" ry="4.4" fill="#f7b77a" stroke="${red}" stroke-width="1.3"/>`;
      strands=strand(120,Math.min(splitY-8,76+(splitY-76)*.5),Math.min(44,sLen*.8),1,"#3b72a8")+
        many(nStrands,i=>{
          const cy=splitY+8+((146-splitY-8)*(i+.5))/nStrands;
          const cx=96+((i*31)%48);
          return strand(cx,cy,Math.min(72,sLen),i+2,"#6e2107");
        });
    }else{
      liquid=`<rect x="68" y="68" width="104" height="88" fill="url(#m-liquid)" opacity=".74"/>`+
        `<ellipse cx="120" cy="68" rx="50" ry="4.2" fill="#8ad8f8" stroke="${dark}" stroke-opacity=".42" stroke-width=".9"/>`;
      strands=many(nStrands,i=>{
        const cy=77+72*(i+.5)/nStrands,cx=98+((i*29)%44);
        return strand(cx,cy,Math.min(72,sLen),i,"#123c84");
      });
    }
    const body="M97 38V48L70 60V148Q70 156 78 156H162Q170 156 170 148V60L143 48V38Z";
    const vial=shadow(120,162,66,6)+
      rect(60,152,120,9,rim,dark,3)+
      `<defs><clipPath id="g-vial"><path d="${body}"/></clipPath></defs>`+
      `<path d="${body}" fill="#edf6fc"/>`+
      `<g clip-path="url(#g-vial)">${liquid}${strands}</g>`+
      `<path d="${body}" fill="url(#g-glass)" stroke="${dark}" stroke-width="1.5"/>`+
      `<path d="M78 66V146M162 68V144" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".68"/>`+
      `<rect x="93" y="22" width="54" height="17" rx="3" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>`+
      many(7,i=>`<path d="M${98+i*7.3} 24v13" stroke="${trim}" stroke-width="1.1"/>`);
    return vial+note(405,24,"ΔG_mix/RT vs φ")+frame("φ")+
      path(`M270 ${Y(0).toFixed(1)}H540`,"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      path("M"+ps.map((p,i)=>X(p).toFixed(1)+" "+Y(gs[i]).toFixed(1)).join("L"),blue,2.8)+mark(X(phi),Y(u),5.5,red)+
      signed(125,188,"ΔG/RT "+fmt(u),blue,5)+note(405,188,sep?"Spinodal 안쪽":metastable?"Metastable":"균일 혼합",sep||metastable?red:blue);
  }
  case "fit":{
    const ruler=many(7,i=>`<path d="M84 ${50+i*14}h${i%2?5:9}" stroke="${trim}" stroke-width="1.1"/>`);
    const pts=[2,4,6,a],px=i=>276+260*(i+1)/4,py=h=>152-7.6*h;
    const resLines=many(4,i=>path(`M${px(i)} ${py(pts[i]).toFixed(1)}V${py(b*(i+1)).toFixed(1)}`,red,1.3,"none",'opacity=".55"'));
    return run("M96 138H146",8)+flange(118,138,.52)+
      plant.miniTank(28,38,70,114,a/14,{inside:ruler})+
      plant.rct(144,124,34,26,steel,dark,4,1.4)+plant.rct(150,129,22,16,"url(#m-panel)",trim,2,1)+bolt(149,129,.38)+bolt(173,129,.38)+bolt(149,145,.38)+bolt(173,145,.38)+
      `<path d="M161 124V98" fill="none" stroke="${red}" stroke-width="2" stroke-dasharray="4 2"/>`+
      plant.rct(134,36,84,64,steel,dark,6,1.5)+plant.rct(140,42,72,52,"url(#m-panel)",trim,3,1)+
      gauge(176,66,Math.min(1,a/14),.92)+
      axes(276,34,152,548)+resLines+
      path(`M276 152L536 ${py(b*4).toFixed(1)}`,red,3)+path(`M276 152L536 ${py(u*4).toFixed(1)}`,blue,3,"none",'stroke-dasharray="7 4"')+
      many(4,i=>dot(px(i),py(pts[i]),5.5,ink)+note(px(i),184,(i+1)+" V"))+
      label(254,42,"cm","var(--quiet)")+label(366,24,"최적",blue)+label(468,24,"내 직선",red);
  }
  case "spring":{
    const x=224+w*.77;
    const coil="M89 94"+many(16,i=>` L${89+(x-89)*(i+1)/17} ${i%2?70:118}`)+` L${x} 94`;
    return shadow(290,142,247)+rect(49,48,20,91,steel)+rect(511,48,20,91,steel)+
      many(4,i=>bolt(i<2?59:521,i%2?130:57,.93))+run("M69 94H90M399 94H511",11)+
      path(coil,dark,6)+path(coil,"#61acde",3)+rect(313,58,108,72,steel)+rect(321,65,91,58,ice)+
      stream("oil",`M${x+93} 82Q${x+93} 66 ${x+102} 66T${x+110} 82M${x+93} 106Q${x+93} 122 ${x+102} 122T${x+110} 106`,3,"#068bc6",8,.06)+
      rect(x,90,102,8,rim)+rect(x+98,69,10,50,"url(#m-amber)")+rail(309,54,117,10)+rail(309,124,117,10)+
      label(163,37,"Spring",blue)+label(392,37,"Dashpot",red)+note(290,174,"Strain 1% 고정");
  }
  case "cell":case "charge":{
    const cell=(x,i)=>shadow(x,166,103)+rect(x-75,74,150,88,"url(#m-panel)",dark,10)+rect(x-67,95,134,59,ice,trim,4)+
      dots(x-52,108,18,i?red:blue,6)+rect(x-16,56,32,81,i?"url(#m-amber)":"url(#m-casing)")+
      rect(x-10,47,20,16,steel)+bolt(x,53);
    return run("M153 58V34H427V58",8)+cell(153,0)+cell(427,1)+
      rect(213,10,154,50,steel)+rect(221,16,138,38,dark,trim,3)+label(290,41,type==="cell"?fmt(u)+" V":a+" C","#f7fcff")+
      path("M204 124V93Q204 81 216 81H364Q376 81 376 93V124",dark,18)+
      path("M204 124V93Q204 81 216 81H364Q376 81 376 93V124",ice,13)+label(290,145,type==="cell"?"n = "+b:pct(c));
  }
  case "yield":case "line":{
    const line=type==="line",q=line?[a,b,c]:[2*a,2*a*b/100,v],max=line?160:200;
    return shadow(290,150,271,9)+run("M26 94H554",16)+stream("first","M168 94H223",6)+stream("second","M352 94H408",6)+many(3,i=>{
      const x=34+i*184,slow=line&&q[i]===u,color=slow?red:blue,h=17*q[i]/max;
      return foot(x+18,131)+foot(x+120,131)+cover(x,49,140,86)+rect(x+12,59,116,65,bg,trim,2)+rect(x+14,121-h,112,h,slow?"#f1b193":ice,"none")+
        path(`M${x+14} ${121-h}h112`,color,2)+note(x+70,33,(i+1)+"단계",color)+label(x+70,92,fmt(q[i])+(line?" 개/h":" g"),dark)+
        dot(x+9,49,5,slow?red:trim)+(i<2?arrow(x+150,94,x+176,94):"");
    })+label(290,178,line?"Bottleneck "+[1,2,3].filter(i=>q[i-1]===u).join("·")+"단계 · 최대 "+fmt(u)+" 개/h":"Cumulative recovery "+pct(u),blue);
  }
  case "carburize":{
    // Carbon profile into the steel at the current t and T; dashed 0.6 wt% line meets the case depth.
    const calc=x=>lessons.find(l=>l.id==="carburize").calc(a,b,x)[0],X=x=>274+90*x,Y=c=>150-108*(c-.2);
    const glow=(.22+.55*(b-850)/200).toFixed(2),caseR=Math.max(10,36*(1-Math.min(v,3)/3.2));
    const col=s=>{const q=Math.max(0,Math.min(1,(calc(3*(1-s))-.2)/1));return `hsl(${(210+6*q).toFixed(0)} ${(22+48*q).toFixed(0)}% ${(84-48*q).toFixed(0)}%)`};
    const grad=`<defs><radialGradient id="p-carb-r" cx=".5" cy=".5" r=".5">${many(9,i=>`<stop offset="${i/8}" stop-color="${col(i/8)}"/>`)}</radialGradient></defs>`;
    const teeth=many(8,i=>`<rect x="-5" y="-43" width="10" height="9" rx="1.5" fill="${col(1)}" stroke="${dark}" stroke-width="1.2" transform="rotate(${45*i})"/>`);
    return grad+shadow(120,162,102,6)+
      run("M14 48H46V60",7)+stream("gas","M14 48H46V60",3.2,blue)+
      plant.rct(22,34,196,120,steel,dark,6,1.6)+plant.rct(30,42,180,104,"url(#p-brick)",dark,3,1.2)+
      plant.rct(30,42,180,104,"url(#p-brick-pat)","none",3,0)+
      plant.rct(42,50,156,88,"#3d241d",dark,3,1.2)+
      `<rect x="42" y="50" width="156" height="88" rx="3" fill="url(#p-furnace)" opacity="${glow}"/>`+
      many(4,i=>`<path d="M47 ${62+i*20}h9M184 ${62+i*20}h9" stroke="#ffad6b" stroke-width="3" stroke-linecap="round" opacity="${glow}"/>`)+
      `<g transform="translate(120 94)">${teeth}<circle r="36" fill="url(#p-carb-r)" stroke="${dark}" stroke-width="1.6"/>`+
      `<path d="M-24-18A30 30 0 0 1 16-25" fill="none" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/>`+
      `<circle r="${caseR.toFixed(1)}" fill="none" stroke="${red}" stroke-width="1.8" stroke-dasharray="4 3"/>`+
      `<circle r="9" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.3"/></g>`+
      plant.rct(262,42,12,108,steel,dark,1,1.3)+note(266,34,"표면")+
      note(426,24,slot("t "+a+" h",2)+" · "+slot(b+" °C",4))+
      axes(274,42,150,548,"x")+path(`M274 ${Y(.6).toFixed(1)}H548`,"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      path("M"+[...Array(121)].map((_,i)=>X(i/40).toFixed(1)+" "+Y(calc(i/40)).toFixed(1)).join("L"),blue,2.6)+
      (v<=3?path(`M${X(v).toFixed(1)} 42V150`,red,1.5,"none",'stroke-dasharray="4 4"'):"")+mark(X(c),Y(u),6,blue)+
      note(120,188,slot("C "+fmt(u)+" wt%",4),blue)+note(420,188,slot("Case depth "+fmt(v)+" mm",4),red);
  }
  case "lever":{
    // Pb-rich side of the Pb–Sn diagram, straight liquidus and solidus; the tie line at T and the alloy C₀.
    const X=s=>276+2.74*s,Y=T=>156-116*(T-160)/180,pt=(s,T)=>X(s).toFixed(1)+" "+Y(T).toFixed(1);
    const nSolid=Math.round(18*(1-u/100)),glow=(.3+.65*(b-184)/136).toFixed(2);
    const spots=[[84,124,6.4],[102,126,5.8],[120,124,6.6],[138,126,6.0],[154,122,5.6],[92,108,6.0],[112,110,6.5],[130,109,5.8],[148,108,6.2],[82,92,5.5],[100,94,6.1],[119,93,5.9],[137,94,6.3],[154,92,5.4],[88,78,5.6],[108,79,5.8],[128,78,6.0],[148,79,5.4]];
    const grains=many(nSolid,i=>{
      const [gx,gy,gr]=spots[i];
      return `<circle cx="${gx}" cy="${gy}" r="${gr}" fill="url(#p-bead-steel)" stroke="${dark}" stroke-width="1.1"/>`;
    });
    return shadow(118,162,92,6)+foot(64,142)+foot(172,142)+
      plant.rct(34,42,168,112,steel,dark,6,1.6)+plant.rct(42,50,152,96,"url(#p-brick)",dark,3,1.2)+
      plant.rct(42,50,152,96,"url(#p-brick-pat)","none",3,0)+
      many(4,i=>`<path d="M50 ${66+i*20}h8M178 ${66+i*20}h8" stroke="#ff9f58" stroke-width="3.2" stroke-linecap="round" opacity="${glow}"/>`)+
      plant.rct(64,54,108,88,"url(#m-casing)",dark,5,1.5)+
      plant.rct(70,66,96,70,"url(#p-molten)",dark,3,1.2)+
      grains+
      plant.rct(70,66,96,70,"url(#p-glass-v)",dark,3,1)+
      `<path d="M144 26V106" stroke="${steel}" stroke-width="3.4"/><path d="M144 26V106" stroke="${dark}" stroke-width="1.2"/>`+
      plant.rct(134,18,20,12,rim,dark,2,1.2)+rail(32,38,172,8)+
      note(412,22,"Pb–Sn · tie line at "+slot(b+" °C",3))+axes(276,34,156,550,"Sn","T")+
      path("M"+pt(0,327)+"L"+pt(61.9,183)+"L"+pt(100,232),ink,2)+path("M"+pt(0,327)+"L"+pt(18.3,183)+"L"+pt(97.8,183)+"L"+pt(100,232),ink,1.5)+
      note(X(76),Y(306),"Liquid")+note(X(7),Y(194),"α")+note(X(21),Y(236),"L + α")+
      path(`M${pt(w,b)}L${pt(v,b)}`,red,3)+mark(X(w),Y(b),5,red)+mark(X(v),Y(b),5,red)+mark(X(a),Y(b),7,blue)+
      note(120,188,slot("Liquid "+pct(u),5),blue)+note(418,188,slot("C_L "+fmt(v)+" wt% Sn",4),red);
  }
  case "ergun":{
    // Column of particles that lifts once u passes u_mf; pressure drop against the bed weight on the right.
    const calc=s=>lessons.find(l=>l.id==="ergun").calc(s,b,c)[0],top=Math.max(calc(20),v)*1.1,X=s=>274+13.5*s,Y=p=>150-110*p/top;
    const lift=a>w?Math.min(1.48,1+.45*(a/w-1)+.08):1,r=Math.max(2.6,2.2+1.0*b),cols=Math.min(9,Math.floor(70/(2*r+1))),rows=Math.min(7,Math.floor(54/(2*r+1)));
    const dpFrac=Math.min(1,u/top),manL=98+26*dpFrac,manR=98-26*dpFrac;
    return shadow(126,166,94,6)+
      run("M18 151H66",9)+stream("bed","M18 151H66",4.5,blue)+flange(48,151,.55)+
      plant.rct(66,143,84,17,steel,dark,3,1.4)+
      plant.rct(66,30,84,113,bg,dark,4,1.6)+plant.rct(71,34,74,105,"#ebf6fc","none",2,0)+
      many(4,i=>stream("bed",`M${81+18*i} 136V38`,2.2,"#5dc2f5",11*i,.16))+
      many(rows*cols,i=>{
        const x=76+r+(i%cols)*(64-2*r)/Math.max(1,cols-1),y=135-r-(2*r+1.1)*lift*Math.floor(i/cols);
        const grain=dot(x,Math.max(39+r,y),r,"url(#m-bead)");
        return lift>1?drift("grain",i,grain):grain;
      })+
      plant.rct(71,34,74,105,"url(#m-clear)",trim,2,1)+
      `<path d="M77 41V133M139 41V133" stroke="#fff" stroke-width="2.2" opacity=".62"/>`+
      plant.rct(68,139,80,5,rim,dark,1,1.2)+`<path d="M74 141.5H142" stroke="${dark}" stroke-width="1.2" stroke-dasharray="3 3"/>`+
      rail(60,26,96,8)+rail(60,141,96,8)+
      `<path d="M150 150H186V52M150 48H212V54" fill="none" stroke="${trim}" stroke-width="2.2"/>`+
      `<path d="M186 54V136A13 10 0 0 0 212 136V54" fill="none" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`+
      `<path d="M186 54V136A13 10 0 0 0 212 136V54" fill="none" stroke="#eef7fc" stroke-width="5.2" stroke-linecap="round"/>`+
      `<path d="M186 ${manL.toFixed(1)}V136A13 10 0 0 0 212 136V${manR.toFixed(1)}" fill="none" stroke="${red}" stroke-width="4.4"/>`+
      note(410,24,"d_p "+slot(b.toFixed(1),2)+" mm · ε "+slot(c.toFixed(2),3))+frame("mm/s")+
      path(`M274 ${Y(v).toFixed(1)}H544`,red,2,"none",'stroke-dasharray="6 5"')+curve(80,s=>[X(20*s),Y(calc(20*s))],blue)+
      (w<=20?path(`M${X(w).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"'):"")+mark(X(a),Y(u),6,blue)+
      note(122,188,slot("ΔP "+fmt(u)+" kPa",4),blue)+note(410,188,slot("u_mf "+fmt(w)+" mm/s",4),red);
  }
  case "radical":{
    // Polymerization reactor with N2 sparge tube and initiator dropping funnel; chain lengths scale with x̄_n, radical ends amber.
    const calc=I=>lessons.find(l=>l.id==="radical").calc(I,b,c),X=I=>270+270*(I-.001)/.049;
    const hiR=calc(.05)[0],hiX=calc(.001)[1],Y=f=>150-110*f;
    const line=(k,hi,color)=>curve(60,s=>{const I=.001+s*.049;return [X(I),Y(calc(I)[k]/hi)]},color);
    const nChains=Math.max(2,Math.min(4,Math.round(1.5+2.5*Math.sqrt(a/.05))));
    const nBeads=Math.max(3,Math.min(9,Math.round(2.4+6.2*Math.log(Math.max(200,v)/400)/Math.log(35))));
    const chains=many(nChains,k=>{
      const y0=92+k*(46/Math.max(1,nChains-1));
      const xStart=84+(k%2)*6;
      const step=Math.min(10.5,72/Math.max(2,nBeads-1));
      const pts=Array.from({length:nBeads},(_,j)=>[xStart+j*step,y0+(j%2?-2.6:2.6)]);
      const kinds=Array.from({length:nBeads},(_,j)=>j===nBeads-1?"amber":"blue");
      return glassware.chain(pts,kinds,3.4);
    });
    const n2Tube=`<path d="M16 40H66V134" fill="none" stroke="${dark}" stroke-width="4.4" stroke-linejoin="round"/>`+
      `<path d="M16 40H66V134" fill="none" stroke="#dbeaf4" stroke-width="2" stroke-linejoin="round"/>`+
      `<rect x="26" y="34" width="12" height="12" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`+
      stream("n2","M66 132V84",2.8,"#dff7ff",0,.2);
    const initH=4+24*(a/.05);
    const funnel=`<path d="M150 18H172V44L163 54V66H159V54L150 44Z" fill="#eef7fc" stroke="${dark}" stroke-width="1.3"/>`+
      `<rect x="151.5" y="${(45-initH).toFixed(1)}" width="19" height="${initH.toFixed(1)}" fill="url(#g-liquid-amber)" opacity=".84"/>`+
      `<rect x="154" y="55" width="14" height="4" rx="1.5" fill="url(#m-amber)" stroke="${dark}" stroke-width=".9"/>`+
      `<rect x="155" y="13" width="12" height="6" rx="2" fill="${steel}" stroke="${dark}" stroke-width="1.1"/>`+
      stream("init","M161 66V90",2.6,"#eb7634",5,.45);
    return glassware.stirrer(52,144,124,20,false)+
      glassware.beaker(54,68,120,77,.8,"url(#m-liquid)","#85d7f7",chains,{clipId:"g-rad",cap:true,ground:false,liqOp:.46})+
      n2Tube+funnel+
      `<rect x="61" y="61" width="10" height="5" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="156" y="61" width="10" height="5" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      note(405,24,"[M] "+slot(b,2)+" mol/L · f "+slot(c,3))+frame("[I]")+
      line(0,hiR,blue)+line(1,hiX,red)+mark(X(a),Y(u/hiR),5.5,blue)+mark(X(a),Y(v/hiX),5.5,red)+
      note(142,188,slot("R_p "+fmt(u),4)+" mmol/(L·min)",blue)+left(380,188,"x̄_n "+fmt(v),red,5);
  }
  case "mayo":{
    // Two monomer feed vessels -> continuous reactor -> deterministic 12-bead copolymer chain with F1 blue fraction.
    const calc=f=>lessons.find(l=>l.id==="mayo").calc(f,b,c)[0],X=f=>270+2.7*f,Y=F=>150-1.1*F,az=(1-c)/(2-b-c);
    const n1=Math.round(12*u/100);
    let kinds;
    if(w<.35){
      // Alternating tendency (r1*r2 small): spread minority monomers evenly without clumping.
      kinds=Array(12).fill(n1>6?"blue":"amber");
      const m=n1>6?12-n1:n1,fillK=n1>6?"amber":"blue";
      for(let k=0;k<m;k++)kinds[Math.floor((k+.5)*12/m)]=fillK;
    }else if(w>1.2){
      // Blocky tendency (r1*r2 large): contiguous blocks.
      kinds=Array.from({length:12},(_,i)=>i<n1?"blue":"amber");
    }else{
      const rank=[2,9,5,0,11,7,3,8,1,10,4,6];
      kinds=Array.from({length:12},(_,i)=>rank[i]<n1?"blue":"amber");
    }
    const cPts=Array.from({length:12},(_,i)=>[28+i*16.8,146+(i%2?-2.8:2.8)]);
    const mixBeads=many(6,i=>glassware.bead(100+11*(i%3),86+11*Math.floor(i/3),3.2,i<Math.round(6*u/100)?"blue":"amber"));
    const pipes=run("M51 60V86H86",8)+run("M171 60V86H136",8)+run("M111 108V130",8)+
      (a>0?stream("m1","M51 60V86H86",3.6,"#2296e0",0,.6):"")+
      (a<100?stream("m2","M171 60V86H136",3.6,"#e67332",5,.6):"")+
      flange(70,86,.52)+flange(152,86,.52);
    return pipes+
      glassware.beaker(26,20,50,42,Math.max(.08,a/100),"url(#m-liquid)","#85d7f7","",{clipId:"g-m1",cap:true,ground:false})+
      glassware.beaker(146,20,50,42,Math.max(.08,(100-a)/100),"url(#g-liquid-amber)","#ffbd7a","",{clipId:"g-m2",cap:true,ground:false})+
      glassware.beaker(84,70,54,40,.82,"url(#m-liquid)","#85d7f7",mixBeads,{clipId:"g-mr",cap:true,ground:false})+
      shadow(120,164,112,5)+rect(16,130,208,32,"url(#m-panel)",dark,6)+glassware.chain(cPts,kinds,4.5)+
      note(405,24,"r₁ "+slot(b,3)+" · r₂ "+slot(c,3))+frame("f₁","F₁")+
      path("M270 150L540 40","#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      curve(80,s=>[X(100*s),Y(calc(100*s))],blue)+
      (az>0&&az<1?mark(X(100*az),Y(100*az),4.5,ink):"")+mark(X(a),Y(u),5.5,red)+
      note(125,188,slot("F₁ "+pct(u),5),blue)+note(405,188,slot("r₁r₂ "+fmt(w),4),red);
  }
  case "chemostat":{
    // Stirred vessel with one bead per g/L of cells; X and DX over D on their own scales, washout dashed.
    const calc=D=>lessons.find(l=>l.id==="chemostat").calc(D,b,c),X=D=>270+337.5*D;
    const hiX=.5*b,hiP=Math.max(...[...Array(81)].map((_,i)=>calc(i/100)[1]))||1,Y=f=>150-110*f;
    const line=(k,hi,color)=>curve(160,s=>[X(.8*s),Y(calc(.8*s)[k]/hi)],color);
    return pipe(8,72,46)+pipe(184,128,46)+stream("feed","M10 72H54",6)+stream("feed","M184 128H226",6)+
      tank(120,.8,dots(72,86,u,"url(#m-bead)",7))+part("drive",120,31,.62)+
      note(405,24,"S₀ "+slot(b,2)+" g/L · μ_max "+slot(c,3)+" h⁻¹")+frame("D")+
      (w<=.8?path(`M${X(w).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="5 4"'):"")+
      line(0,hiX,blue)+line(1,hiP,red)+mark(X(a),Y(u/hiX),6,blue)+mark(X(a),Y(v/hiP),6,red)+
      note(120,188,slot("X "+fmt(u)+" g/L",4),blue)+note(405,188,slot("DX "+fmt(v)+" g/(L·h)",4),red);
  }
  case "monod":{
    // Batch bioreactor with motor, baffles and sampling port; turbidity and blue beads scale with X, amber beads with S.
    const calc=t=>lessons.find(l=>l.id==="monod").calc(t,b,c),top=Math.max(c,.5*c+.1),X=t=>270+11.25*t,Y=g=>150-110*g/top;
    const ts=[...Array(65)].map((_,i)=>i*24/64),rows=ts.map(calc);
    const turb=Math.min(.68,.04+.64*Math.min(1,u/25));
    const nX=Math.min(18,Math.round(u*.72)),nS=Math.min(18,Math.round(v*.36));
    const shaft=`<rect x="111.5" y="48" width="5" height="82" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
      `<rect x="92" y="96" width="44" height="5" rx="1.5" fill="${dark}"/><rect x="92" y="122" width="44" height="5" rx="1.5" fill="${dark}"/>`;
    const haze=`<rect x="64" y="68" width="100" height="84" fill="#d9eef8" opacity="${turb.toFixed(3)}"/>`;
    const cells=many(nX,i=>drift("mix",i,glassware.bead(76+((i*23)%76),78+((i*17)%42),3.4,"blue")));
    const subs=many(nS,i=>drift("mix",i+20,glassware.bead(74+((i*19)%80),126+((i*7)%18),3.3,"amber")));
    const port=`<path d="M168 112H196V128" fill="none" stroke="${dark}" stroke-width="6.5" stroke-linejoin="round"/>`+
      `<path d="M168 112H196V128" fill="none" stroke="#c8dce8" stroke-width="3.5" stroke-linejoin="round"/>`+
      `<rect x="176" y="106" width="8" height="12" rx="1.5" fill="url(#m-amber)" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="190" y="128" width="12" height="22" rx="3" fill="#edf6fc" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="191.5" y="137" width="9" height="12" rx="1.5" fill="url(#g-liquid-broth)" opacity=".85"/>`;
    return port+glassware.reactor(114,46,112,106,.78,"url(#g-liquid-broth)","#ede2c2",haze+shaft+cells+subs,{clipId:"g-mon",jacket:false,baffles:true})+
      part("drive",114,36,.54)+
      note(405,24,"μ_max "+slot(b,3)+" h⁻¹ · S₀ "+slot(c,2)+" g/L")+frame("h")+
      (w<=24?path(`M${X(w).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="5 4"'):"")+
      path("M"+ts.map((t,i)=>X(t).toFixed(1)+" "+Y(rows[i][0]).toFixed(1)).join("L"),blue,2.8)+
      path("M"+ts.map((t,i)=>X(t).toFixed(1)+" "+Y(rows[i][1]).toFixed(1)).join("L"),red,2.8)+
      mark(X(a),Y(u),5.5,blue)+mark(X(a),Y(v),5.5,red)+
      note(120,188,slot("X "+fmt(u)+" g/L",4),blue)+note(405,188,slot("S "+fmt(v)+" g/L",4),red);
  }
  case "oxygen":{
    // Sparged vessel: bubbles rise with k_La, cells turn orange when oxygen runs out. DO over k_La, 20% dashed.
    const calc=k=>lessons.find(l=>l.id==="oxygen").calc(k,b,c)[0],X=k=>270+270*(k-20)/380,Y=p=>150-1.1*p;
    return run("M8 72H36V156H120V146",8)+stream("air","M8 72H36V156H120V146",4,"#7ad8ff")+
      tank(120,.85,dots(72,84,b*.7,u>0?"url(#m-bead)":red,7)+many(9,i=>`<g>${stream("bubble",`M${72+12*i} 134V74`,2.4,"#dff5ff",13*i,0)}</g>`),false)+
      note(405,24,"X "+slot(b,2)+" g/L · q_O₂ "+slot(c,3)+" mmol/(g·h)")+frame("k_La")+
      path(`M270 ${Y(20)}H540`,"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+curve(95,s=>[X(20+380*s),Y(calc(20+380*s))],blue)+mark(X(a),Y(u),6,red)+
      note(120,188,slot("DO "+pct(u),5),blue)+note(405,188,slot("OUR "+fmt(v)+" mmol/(L·h)",4),red);
  }
  case "blend":{
    // Twin pellet hoppers (fill = mass fraction) feeding a cutaway extruder + chain-length preview scaled to Mn.
    const calc=p=>lessons.find(l=>l.id==="blend").calc(p,b,c),top=2*Math.max(b,c)*1.05,X=p=>270+2.7*p,Y=m=>150-110*m/top;
    const line=(k,color)=>curve(50,s=>[X(100*s),Y(calc(100*s)[k])],color);
    const screw="M54 93"+many(5,i=>`q6 -8 12 0t12 0`);
    const extruder=shadow(116,118,108,5)+
      rect(14,76,28,34,"url(#m-casing)",dark,4)+many(4,i=>`<path d="M18 ${82+i*7}h20" stroke="#7da3b8" stroke-width="1.5"/>`)+
      rect(42,80,152,26,steel,dark,3)+rect(50,85,134,16,"#e6f2fa",trim,2)+
      stream("extrude","M52 93H184",8,"#6cbbe6",0,.45)+
      `<path d="${screw}" fill="none" stroke="${dark}" stroke-width="2.1"/>`+
      rect(86,77,14,32,"url(#m-amber)",dark,2)+rect(144,77,14,32,"url(#m-amber)",dark,2)+
      `<path d="M194 82L218 89V97L194 104Z" fill="${rim}" stroke="${dark}" stroke-width="1.4"/>`+
      path("M218 93H242",blue,4,"none",'stroke-linecap="round"');
    const cLen=m=>Math.max(2,Math.min(11,Math.round(2+9*Math.log(m/10)/Math.log(50))));
    const nA=cLen(b),nB=cLen(c),mnX=30+15.6*(cLen(u)-1);
    const preview=shadow(124,164,108,5)+rect(18,124,212,38,"url(#m-panel)",dark,6)+
      `<g opacity="${a>0?1:.28}">${glassware.chain(Array.from({length:nA},(_,i)=>[30+i*15.6,136]),"blue",4)}</g>`+
      `<g opacity="${a<100?1:.28}">${glassware.chain(Array.from({length:nB},(_,i)=>[30+i*15.6,151]),"amber",4)}</g>`+
      path(`M${mnX.toFixed(1)} 127V159`,dark,1.5,"none",'stroke-dasharray="3 3"');
    return extruder+glassware.hopper(62,24,44,54,a/100,"blue","g-ha")+glassware.hopper(126,24,44,54,(100-a)/100,"amber","g-hb")+
      rect(52,75,20,5,rim,dark,1.5)+rect(116,75,20,5,rim,dark,1.5)+
      preview+note(405,24,"A "+slot(b,3)+" · B "+slot(c,3)+" kg/mol")+frame("w_A")+line(0,blue)+line(1,red)+
      mark(X(a),Y(u),5.5,blue)+mark(X(a),Y(v),5.5,red)+
      note(125,188,slot("Mn "+fmt(u)+" kg/mol",4),blue)+note(405,188,slot("Mw "+fmt(v)+" kg/mol",4),red);
  }
  case "glass":{
    // Benchtop specimen clamp at 25 °C: polymer cantilever stays rigid when Blend Tg >> 25 °C and droops as Blend Tg approaches/drops below 25 °C.
    const calc=M=>lessons.find(l=>l.id==="glass").calc(M,b),X=M=>270+270*Math.log(M/2)/Math.log(100),Y=T=>150-110*(T+60)/170;
    const ms=[...Array(61)].map((_,i)=>2*100**(i/60));
    const line=(k,color)=>path("M"+ms.map(M=>X(M).toFixed(1)+" "+Y(calc(M)[k]).toFixed(1)).join("L"),color,2.8);
    const soft=Math.max(0,Math.min(1,(65-v)/65)),dy=30*soft**1.15;
    // RGB interpolation from steel-blue (glassy) through slate to warm amber (rubbery), avoiding green hues.
    const mix=(p,q,t)=>Math.round(p+(q-p)*t);
    const barCol=soft<.5
      ?`rgb(${mix(40,112,soft*2)} ${mix(118,136,soft*2)} ${mix(198,154,soft*2)})`
      :`rgb(${mix(112,202,(soft-.5)*2)} ${mix(136,92,(soft-.5)*2)} ${mix(154,42,(soft-.5)*2)})`;
    const tipY=64+dy,midY=64+dy*.34;
    const barPath=`M56 64Q134 ${midY.toFixed(1)} 204 ${tipY.toFixed(1)}`;
    const nPlas=Math.round(b/4);
    const plasDots=many(nPlas,i=>{
      const t=(i+.6)/(nPlas+.2),px=56+148*t,py=64*(1-t)**2+2*midY*t*(1-t)+tipY*t*t;
      return glassware.bead(px,py+(i%2?-2.5:2.5),2.5,"amber");
    });
    const weight=`<path d="M204 ${(tipY+5).toFixed(1)}v6" stroke="${dark}" stroke-width="1.6"/>`+
      `<path d="M196 ${(tipY+11).toFixed(1)}H212L215 ${(tipY+23).toFixed(1)}H193Z" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>`;
    const toGauge=T=>74+140*Math.max(0,Math.min(1,(T+20)/130));
    const rig=shadow(122,163,110,6)+
      rect(18,144,210,15,rim,dark,3)+bolt(28,151,.55)+bolt(218,151,.55)+
      rect(22,48,34,98,steel,dark,4)+rect(48,54,12,20,"url(#m-casing)",dark,2)+bolt(39,58,.65)+bolt(39,132,.65)+
      `<path d="${barPath}" fill="none" stroke="${dark}" stroke-width="15" stroke-linecap="round"/>`+
      `<path d="${barPath}" fill="none" stroke="${barCol}" stroke-width="11.5" stroke-linecap="round"/>`+
      `<path d="${barPath}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" transform="translate(0 -3)"/>`+
      plasDots+weight+
      // Temperature reference bar at bottom of rig: 25 °C vertical tick vs bare Tg (blue) and Blend Tg (red)
      rect(74,132,140,8,"url(#m-panel)",trim,3)+
      path(`M${toGauge(25).toFixed(1)} 128V143`,dark,1.6)+
      dot(toGauge(u),136,3.5,blue)+dot(toGauge(v),136,4,red);
    return rig+note(405,24,"Plasticizer "+slot(b,2)+"%")+frame("M_n")+
      path(`M270 ${Y(100).toFixed(1)}H540`,"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      line(0,blue)+line(1,red)+mark(X(a),Y(u),5.5,blue)+mark(X(a),Y(v),5.5,red)+
      signed(125,188,"Tg "+fmt(u)+" °C",blue,4)+signed(405,188,"Blend Tg "+fmt(v)+" °C",red,4);
  }
  case "tafel":{
    // 3-electrode cell with potentiostat readout (η) and current-scaled ion/electron transport + Butler-Volmer plot.
    const calc=e=>lessons.find(l=>l.id==="tafel").calc(e,b,c),es=[...Array(81)].map((_,i)=>-200+5*i);
    const top=Math.max(...es.map(e=>Math.abs(calc(e)[0]))),X=e=>405+.675*e,Y=i=>95-50*i/top;
    const mag=Math.min(1,Math.log10(1+Math.abs(u))/3),dir=u>=0?1:-1,active=Math.abs(u)>.02;
    const leads=`<path d="M74 50V68M120 50V68M166 50V68" fill="none" stroke="${dark}" stroke-width="2.2"/>`+
      (active?arrow(62,dir>0?70:52,62,dir>0?52:70,dir>0?blue:red,1.8+2*mag):"");
    const flux=active?many(3,k=>{
      const fy=102+k*15,x1=dir>0?82:154,x2=dir>0?154:82;
      return stream("current",`M${x1} ${fy}H${x2}`,2+2.6*mag,dir>0?"#1a88e0":"#e26c2d",k*13,.42);
    })+arrow(dir>0?86:146,138,dir>0?146:86,138,dir>0?blue:red,1.8+2.6*mag):"";
    const ions=many(8,i=>glassware.bead(88+((i*21)%66),96+((i*13)%44),3,dir>0?"blue":"amber",.35+.65*mag));
    return glassware.meter(24,14,192,36,signed(120,39,"η "+a+" mV","#f7fcff",3))+leads+
      glassware.beaker(38,76,164,84,.8,"url(#m-liquid)","#85d7f7",flux+ions,{clipId:"g-taf",cap:true,liqOp:.58})+
      glassware.electrodes3(74,120,166,76,154)+
      note(405,24,"i₀ "+slot(b,2)+" mA/cm² · α "+slot(c,3))+path("M270 95H540M405 40V150","var(--axis)",1.4)+`<text class="axis" x="540" y="114" text-anchor="end" fill="var(--quiet)">η</text><text class="axis" x="396" y="48" text-anchor="end" fill="var(--quiet)">i</text>`+
      path("M"+es.map(e=>X(e).toFixed(1)+" "+Y(calc(e)[1]).toFixed(1)).join("L"),"#6b747b",1.2,"none",'stroke-dasharray="6 5"')+
      path("M"+es.map(e=>X(e).toFixed(1)+" "+Y(calc(e)[0]).toFixed(1)).join("L"),blue,2.8)+mark(X(a),Y(u),5.5,red)+
      signed(125,188,"i "+fmt(u)+" mA/cm²",blue,4)+note(405,188,slot("Anodic Tafel "+fmt(w)+" mV/dec",4),red);
  }
  case "limiting":{
    // Rotating disk electrode in glass cell + scaled δ diffusion-layer closeup window + i/i_l vs η plot.
    const f=96485.332/(8.314462618*298.15),X=e=>276+1.77*e,Y=r=>150-100*r;
    const dw=.72*a,edge=160+dw,low=140-82*(1-c/100);
    const spinW=1.2+1.8*(1-a/100);
    const rdeCell=glassware.beaker(16,78,108,80,.82,"url(#m-liquid)","#85d7f7",
      stream("ions","M70 150V122Q70 116 32 116",2.6,"#dcf6ff",0,.25)+
      stream("ions","M70 150V122Q70 116 108 116",2.6,"#dcf6ff",14,.25),{clipId:"g-rde",cap:false,liqOp:.62})+
      `<rect x="67" y="42" width="6" height="62" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="60" y="102" width="20" height="14" rx="2" fill="#f3f8fc" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="64" y="114" width="12" height="4" rx="1" fill="url(#m-casing)"/>`+
      part("drive",70,38,.48)+
      `<path d="M52 61A18 5 0 1 0 88 61" fill="none" stroke="${blue}" stroke-width="${spinW.toFixed(1)}" stroke-linecap="round"/>`+
      `<path d="M84 57l6 4-7 3Z" fill="${blue}"/>`;
    const closeup=`<path d="M76 116L142 58M76 116L142 138" stroke="${trim}" stroke-width="1.1" stroke-dasharray="3 3"/>`+
      shadow(194,160,54,5)+rect(140,40,108,114,rim,dark,8)+rect(146,46,96,102,"#eef7fd",trim,4)+
      rect(146,46,14,102,"url(#m-casing)",dark,2)+
      `<rect x="160" y="47" width="${dw.toFixed(1)}" height="100" fill="#8fb9ee" opacity=".48"/>`+
      many(9,i=>drift("ions",i,glassware.bead(Math.min(238,edge+5+((i*.755)%1)*Math.max(4,234-edge)),58+((i*.57)%1)*80,3,"blue")))+
      path(`M160 ${low.toFixed(1)}L${edge.toFixed(1)} 58H240`,blue,2.8)+
      path(`M${edge.toFixed(1)} 47V147`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"');
    return rdeCell+closeup+
      note(194,24,slot("δ "+a+" µm",3))+note(410,24,"C* "+slot(b,2)+" mM · i/i_l "+slot(c,2)+"%")+
      axes(276,40,150,542,"−η","i")+path(`M276 ${Y(1)}H542`,red,1.5,"none",'stroke-dasharray="6 5"')+
      curve(75,s=>[X(150*s),Y(1-Math.exp(-f*.15*s))],blue)+mark(X(Math.min(150,-v)),Y(c/100),5.5,blue)+
      note(125,188,slot("i_l "+fmt(u)+" mA/cm²",4),blue)+signed(410,188,"η "+fmt(v)+" mV",red,4);
  }
  case "stoich":{
    // High-pressure catalytic ammonia synthesis reactor with H2/N2 feed pipes, two catalyst beds and product/reactant beads.
    const kink=3*b,X=h=>270+270*h/450,top=Math.max(2*b*1.15,110),Y=m=>150-110*m/top;
    const remH=Math.max(0,a-1.5*u),remN=Math.max(0,w),tot=remH+remN+u||1;
    const nNH3=Math.round(24*u/tot),nN2=Math.min(24-nNH3,Math.round(24*remN/tot)),nH2=Math.max(0,24-nNH3-nN2);
    const kinds=[];
    for(let i=0;i<Math.max(nH2,nN2);i++){
      if(i<nH2)kinds.push("blue");
      if(i<nN2)kinds.push("amber");
    }
    for(let i=0;i<nNH3;i++)kinds.push("cell");
    const rowY=[57,67,91,100,122,131];
    const beads=many(24,i=>{
      const col=i%4,row=Math.floor(i/4);
      const bx=98+col*15.5+(row%2?2.2:-2.2),by=rowY[row];
      return drift("gas",i,glassware.bead(bx,by,3.6,kinds[i]||"blue"));
    });
    const beds=[74,106].map(y=>
      plant.rct(89,y,64,10,"#dce8f0",trim,1.5,1)+
      plant.rct(89,y,64,10,"url(#p-mesh)","none",1.5,0)+
      `<path d="M89 ${y}H153M89 ${y+10}H153" stroke="${dark}" stroke-width="1.3"/>`).join("");
    const feeds=run("M14 66H82",9)+run("M14 118H82",9)+run("M160 118H214",9)+
      stream("h2","M14 66H82",4,"#2296e0",0,.65)+
      stream("n2","M14 118H82",4,"#dc682c",9,.65)+
      stream("out","M160 118H212",4,"var(--trace)",17,.65)+
      flange(62,66,.54)+flange(62,118,.54)+flange(180,118,.54)+
      arrow(204,118,224,118,"var(--trace)",2.4)+
      note(34,53,"H₂",blue)+note(34,105,"N₂",red);
    const hCut=Math.min(450,kink),yMax=2*Math.min(b,150),yMade=yMax*c/100;
    const thLine=`M270 150L${X(hCut).toFixed(1)} ${Y(yMax).toFixed(1)}`+(hCut<450?`H540`:"");
    const mkLine=`M270 150L${X(hCut).toFixed(1)} ${Y(yMade).toFixed(1)}`+(hCut<450?`H540`:"");
    return feeds+plant.column(82,34,78,114,beds+beads,{skirt:true,pad:7})+
      gauge(121,18,Math.min(1,(a+b)/600),.52)+
      note(405,24,"N₂ "+slot(b,3)+" mol · X "+slot(c,3)+"%")+frame("H₂","NH₃")+
      (kink<=450?path(`M${X(kink).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="5 4"'):"")+
      path(thLine,red,2.4)+path(mkLine,blue,2.6)+
      mark(X(a),Y(v),6,red)+mark(X(a),Y(u),4.5,blue)+
      note(122,188,slot("NH₃ "+fmt(u)+" mol",4),blue)+note(405,188,slot("Yield "+fmt(v)+" mol",4),red);
  }
  case "henry":{
    // Pressurized glass soda bottle (size scales with volume c, bubbles with u, gauge with pressure a) beside a glass thermometer.
    const calc=p=>lessons.find(l=>l.id==="henry").calc(p,b,c)[0];
    const X=p=>270+270*p/6,Y=m=>150-110*m/420;
    const sf=Math.pow((c-.25)/1.75,.62),cx=102,botY=158;
    const bw=46+34*sf,bh=68+36*sf,nw=15+4*sf,topY=botY-bh,shY=botY-bh*.66,liqY=botY-bh*.56;
    const L=cx-bw/2,R=cx+bw/2,nL=cx-nw/2,nR=cx+nw/2;
    const body=`M${nL.toFixed(1)} ${topY.toFixed(1)}V${(topY+11).toFixed(1)}C${nL.toFixed(1)} ${(shY-6).toFixed(1)} ${L.toFixed(1)} ${(shY-4).toFixed(1)} ${L.toFixed(1)} ${(shY+10).toFixed(1)}V${(botY-7).toFixed(1)}Q${L.toFixed(1)} ${botY} ${(L+7).toFixed(1)} ${botY}H${(R-7).toFixed(1)}Q${R.toFixed(1)} ${botY} ${R.toFixed(1)} ${(botY-7).toFixed(1)}V${(shY+10).toFixed(1)}C${R.toFixed(1)} ${(shY-4).toFixed(1)} ${nR.toFixed(1)} ${(shY-6).toFixed(1)} ${nR.toFixed(1)} ${(topY+11).toFixed(1)}V${topY.toFixed(1)}Z`;
    const nBub=a>0?Math.max(1,Math.min(28,Math.round(u/13))):0;
    const bubbles=many(nBub,i=>{
      const px=L+8+((i*17+7)%Math.max(10,Math.round(bw-16)));
      const py=liqY+7+((i*13+5)%Math.max(10,Math.round(botY-liqY-14)));
      const r=1.7+(i%3)*.55;
      return drift("bubbles",i,`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="#f2fbff" stroke="#1b78bf" stroke-width=".9" opacity=".9"/>`);
    });
    const headGas=many(Math.round(a*1.6),i=>{
      const px=cx+(i%2?1:-1)*(4+(i*5)%Math.max(6,Math.round(bw*.26)));
      const py=topY+18+((i*9)%Math.max(8,Math.round(liqY-topY-24)));
      return drift("bubbles",i+30,`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.6" fill="#3294db" opacity=".65"/>`);
    });
    const warmOp=((b/50)*.26).toFixed(2);
    const bottle=shadow(cx,botY+5,bw*.62,5)+
      `<defs><clipPath id="g-hen"><path d="${body}"/></clipPath></defs>`+
      `<path d="${body}" fill="#eaf5fc"/>`+
      `<g clip-path="url(#g-hen)">`+
      `<rect x="${(L-2).toFixed(1)}" y="${liqY.toFixed(1)}" width="${(bw+4).toFixed(1)}" height="${(botY-liqY+2).toFixed(1)}" fill="url(#m-liquid)" opacity=".76"/>`+
      (b>0?`<rect x="${(L-2).toFixed(1)}" y="${liqY.toFixed(1)}" width="${(bw+4).toFixed(1)}" height="${(botY-liqY+2).toFixed(1)}" fill="#e86c30" opacity="${warmOp}"/>`:"")+
      `<ellipse cx="${cx}" cy="${liqY.toFixed(1)}" rx="${(bw/2-2).toFixed(1)}" ry="3.4" fill="#8adbf9" stroke="#1b66a0" stroke-width=".9"/>`+
      bubbles+headGas+`</g>`+
      `<path d="${body}" fill="url(#g-glass)" stroke="${dark}" stroke-width="1.5"/>`+
      `<path d="M${(L+7).toFixed(1)} ${(shY+12).toFixed(1)}V${(botY-8).toFixed(1)}M${(R-7).toFixed(1)} ${(shY+14).toFixed(1)}V${(botY-10).toFixed(1)}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".66"/>`+
      `<rect x="${(nL-2).toFixed(1)}" y="${(topY+2).toFixed(1)}" width="${(nw+4).toFixed(1)}" height="3.5" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="${(nL-3).toFixed(1)}" y="${(topY-7).toFixed(1)}" width="${(nw+6).toFixed(1)}" height="9" rx="2.5" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>`+
      bolt(nL+1,topY-2.5,.38)+bolt(nR-1,topY-2.5,.38)+
      gauge(cx,topY-19,a/6,.54);
    return bottle+glassware.thermometer(194,42,158,b/50)+
      note(405,24,slot(b+" °C",2)+" · "+slot(c.toFixed(2)+" L",4))+frame("bar","c")+
      path(`M270 150L540 ${Y(198).toFixed(1)}`,"#6b747b",1.5,"none",'stroke-dasharray="6 5"')+
      note(516,b<25?Y(198)+30:Y(198)-12,"25 °C","var(--quiet)")+
      curve(4,s=>[X(6*s),Y(calc(6*s))],blue)+mark(X(a),Y(u),5.5,red)+
      note(120,188,slot("CO₂ "+fmt(u)+" mmol/L",4),blue)+note(405,188,slot(fmt(v)+" g",4)+" · "+slot(fmt(w)+" L",4),red);
  }
  case "precip":{
    // Twin burets (NaCl and AgNO3) pouring into a stirred beaker; white AgCl turbidity and bottom precipitate scale with w.
    const calc=na=>lessons.find(l=>l.id==="precip").calc(na,b,c)[0];
    const X=na=>270+270*na/200,top=Math.max(2.6,calc(200)*1.08),Y=q=>150-110*q/top;
    const naCrit=180*(100+c)*(100+c)/(100*b*c);
    const fillFrac=.36+.48*(c/200),liqTop=150-74*fillFrac;
    const buret=(bx,frac,fillUrl,key,streamCol,seed)=>{
      const h=34*Math.max(.08,Math.min(1,frac)),ly=56-h;
      return `<rect x="${bx-5}" y="16" width="10" height="40" rx="2" fill="#eef7fc" stroke="${dark}" stroke-width="1.3"/>`+
        `<rect x="${bx-4}" y="${ly.toFixed(1)}" width="8" height="${h.toFixed(1)}" fill="${fillUrl}" opacity=".82"/>`+
        `<path d="M${bx-3.5} 56L${bx-1.2} 69H${bx+1.2}L${bx+3.5} 56Z" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
        many(5,i=>`<path d="M${bx+1} ${22+i*7}h${i%2?2:3.5}" stroke="${trim}" stroke-width=".9"/>`)+
        `<rect x="${bx-8}" y="58" width="16" height="4" rx="1.5" fill="url(#m-amber)" stroke="${dark}" stroke-width=".9"/>`+
        (key?stream(key,`M${bx} 69V${(liqTop+10).toFixed(1)}`,2.4,streamCol,seed,.52):"");
    };
    const stirBar=`<rect x="104" y="143" width="20" height="4.2" rx="2" fill="#f8fcff" stroke="${dark}" stroke-width=".9"/>`;
    const haze=w>0?`<rect x="58" y="${liqTop.toFixed(1)}" width="112" height="${(150-liqTop).toFixed(1)}" fill="#f5f9fd" opacity="${(.16+.58*w/100).toFixed(2)}"/>`:"";
    const pH=w>0?3+21*(w/100):0;
    const pile=w>0?`<path d="M60 148V${(148-pH*.72).toFixed(1)}Q114 ${(148-pH*1.18).toFixed(1)} 168 ${(148-pH*.72).toFixed(1)}V148Z" fill="url(#g-precip)" stroke="#88a3b6" stroke-width="1.1"/>`+
      many(6,i=>`<circle cx="${74+i*16}" cy="${(145-pH*(.22+(i%3)*.16)).toFixed(1)}" r="1.4" fill="#fff" opacity=".88"/>`):"";
    const nFlake=w>0?Math.min(14,Math.ceil(w/7)):0;
    const flakes=many(nFlake,i=>{
      const fx=70+((i*19+5)%88),fy=liqTop+8+((i*13+4)%Math.max(8,Math.round(142-liqTop-pH)));
      return drift("precip",i,`<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${(1.8+i%2*.7).toFixed(1)}" fill="#ffffff" stroke="#7d9ab0" stroke-width=".9"/>`);
    });
    const ions=many(Math.min(6,Math.round(6*a/200)),i=>glassware.bead(70+i*14,liqTop+12+(i%2)*8,2.6,"blue",.75))+
      many(Math.min(6,Math.round(6*v/200)),i=>glassware.bead(76+i*14,liqTop+24+(i%2)*8,2.6,"amber",.78));
    const clampBar=`<rect x="19" y="34" width="10" height="10" rx="2" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.2"/>`+
      `<path d="M29 39H148" stroke="${dark}" stroke-width="4"/><path d="M29 39H148" stroke="#b8ccd9" stroke-width="1.6"/>`+
      `<rect x="78" y="35.5" width="14" height="7" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`+
      `<rect x="136" y="35.5" width="14" height="7" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`;
    return glassware.stand(24,12,166,12,34)+clampBar+
      glassware.stirrer(52,148,124,18,false)+
      glassware.beaker(58,76,112,74,fillFrac,"url(#m-liquid)","#85d7f7",haze+ions+flakes+stirBar+pile,{clipId:"g-prc",ground:false,ticks:true,liqOp:Math.max(.28,.64-.32*w/100)})+
      buret(85,c/200,"url(#m-liquid)",a>0?"nacl":null,"#299ee6",0)+
      buret(143,.58,"url(#g-liquid-amber)","agno3","#e37e3c",7)+
      note(405,24,"AgNO₃ 100 mL + NaCl "+slot(c,3)+" mL")+frame("µM","Q/K_sp")+
      path(`M270 ${Y(1).toFixed(1)}H540`,red,1.5,"none",'stroke-dasharray="6 5"')+
      (naCrit<=200?path(`M${X(naCrit).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"'):"")+
      curve(4,s=>[X(200*s),Y(calc(200*s))],blue)+mark(X(a),Y(u),5.5,w>0?red:blue)+
      note(120,188,slot("Precipitate "+pct(w),5),w>0?red:blue)+note(405,188,slot("Q/K_sp "+fmt(u),4),blue);
  }
  case "settling":{
    // Graduated glass settling column with sediment layer, sized particles (a), and stopwatch beside u_t vs d_p parabola.
    const calc=dp=>lessons.find(l=>l.id==="settling").calc(dp,b,c)[0];
    const X=dp=>270+270*dp/60,top=calc(60)*1.12||1,Y=vel=>150-110*vel/top;
    const pr=1.9+4.3*(a-5)/55,viscOp=(((c-.5)/4.5)*.34).toFixed(2);
    const sedH=4+18*Math.min(1,Math.log10(1+u*25)/2.2),sedY=150-sedH;
    const pKind=b>900?"amber":"ink";
    const grains=many(10,i=>{
      const gx=73+((i*13+4)%38),gy=44+((i*17+5)%Math.max(12,Math.round(sedY-52)));
      return drift("fall",i,glassware.bead(gx,gy,pr,pKind));
    });
    const streaks=many(3,i=>stream("fall",`M${76+i*16} 40V${(sedY-4).toFixed(1)}`,2,"#e0f7ff",i*11,.15));
    const col=`<defs><clipPath id="g-set"><rect x="65" y="25" width="54" height="126" rx="4"/></clipPath></defs>`+
      shadow(92,165,44,5)+
      `<path d="M52 162L62 150H122L132 162Z" fill="${rim}" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round"/>`+
      bolt(64,156,.46)+bolt(120,156,.46)+
      `<rect x="64" y="24" width="56" height="128" rx="5" fill="#eaf5fc" stroke="${dark}" stroke-width="1.5"/>`+
      `<g clip-path="url(#g-set)">`+
      `<rect x="64" y="36" width="56" height="116" fill="url(#m-liquid)" opacity=".72"/>`+
      `<rect x="64" y="36" width="56" height="116" fill="#d99a44" opacity="${viscOp}"/>`+
      `<ellipse cx="92" cy="36" rx="26.5" ry="3.4" fill="#8adbf9" stroke="#1b66a0" stroke-width=".9"/>`+
      streaks+grains+
      `<path d="M64 152V${(sedY+2).toFixed(1)}Q92 ${(sedY-3).toFixed(1)} 120 ${(sedY+2).toFixed(1)}V152Z" fill="url(#g-sediment)" stroke="#685038" stroke-width="1"/>`+
      `</g>`+
      `<rect x="65" y="25" width="54" height="126" rx="4" fill="url(#g-glass)"/>`+
      `<path d="M72 32V144M112 34V144" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".64"/>`+
      many(9,i=>`<path d="M${i%2?112:108} ${42+i*12}h${i%2?6:10}" stroke="${trim}" stroke-width="1.1"/>`)+
      `<ellipse cx="92" cy="24" rx="29" ry="3.2" fill="none" stroke="${dark}" stroke-width="1.3"/>`+
      path("M50 38V148M46 38H54M46 148H54",trim,1.2)+note(28,98,"1 m","var(--quiet)");
    const watchFrac=Math.min(1,Math.log10(1+w)/5);
    return col+glassware.stopwatch(184,102,32,watchFrac)+
      note(405,24,"Δρ "+slot(b,4)+" · μ "+slot(c.toFixed(1),3)+" mPa·s")+frame("µm","u_t")+
      curve(60,s=>[X(60*s),Y(calc(60*s))],blue)+mark(X(a),Y(u),5.5,red)+
      left(16,188,"u_t "+fmt(u)+" mm/s",blue,5)+note(376,188,"1 m · "+slot(fmt(w)+" min",5),red);
  }
  case "affinity":{
    // Skid-mounted electric motor, VFD readout (rpm), centrifugal pump with scaled impeller (b), discharge head gauge (w) and Q/H/P curves.
    const X=N=>270+264*N/3500,sAt=N=>(N/1750)*(b/100);
    const sMax=sAt(3500),top=Math.max(4.5,sMax**3*1.08),Y=r=>150-110*r/top;
    const sNow=sAt(a);
    const cable=`<path d="M44 50V74Q44 82 50 82" fill="none" stroke="${dark}" stroke-width="3.2"/>`+
      `<path d="M44 50V74Q44 82 50 82" fill="none" stroke="#dc6a2c" stroke-width="1.2"/>`;
    const discharge=run("M148 82H234",11)+run("M206 64V82",6)+
      stream("feed","M148 82H232",4.8)+flange(184,82,.65)+arrow(219,82,235,82,blue,2.2);
    const vfd=glassware.meter(10,12,118,38,label(69,37,a+" rpm","#f7fcff"));
    return shadow(120,162,108,6)+rail(12,148,210,10)+
      cable+discharge+plant.motor(18,92,68,48)+
      plant.pump(146,110,.66,true,(b/100)*.92)+
      gauge(206,50,Math.min(1,w/98),.64)+vfd+
      note(402,24,"D "+slot(b,3)+"% · Q₀ "+slot(c,3)+" m³/h")+axes(270,40,150,534,"rpm")+
      path(`M${X(1750).toFixed(1)} 40V150`,"#6b747b",1.2,"none",'stroke-dasharray="5 4"')+
      path(`M270 ${Y(1).toFixed(1)}H534`,"#6b747b",1.1,"none",'stroke-dasharray="4 4"')+
      curve(50,t=>[X(3500*t),Y(sAt(3500*t))],trim)+
      curve(50,t=>[X(3500*t),Y(sAt(3500*t)**2)],blue)+
      curve(50,t=>[X(3500*t),Y(sAt(3500*t)**3)],red)+
      mark(X(a),Y(sNow),4.5,trim)+mark(X(a),Y(sNow**2),5,blue)+mark(X(a),Y(sNow**3),5.5,red)+
      note(552,Y(sMax**3)+5,"P",red)+note(552,Y(sMax**2)+5,"H",blue)+note(552,Y(sMax)+5,"Q",trim)+
      note(116,188,slot("P "+fmt(u)+" kW",4),red)+note(385,188,slot("Q "+fmt(v)+" m³/h",4),blue);
  }
  case "wlf":{
    // Oscillatory parallel-plate rheometer in heated chamber (specimen softens and bulges with T-Tg) + controller readout + WLF curve.
    const calc=dT=>lessons.find(l=>l.id==="wlf").calc(dT,b,c)[0];
    const univ=dT=>-17.4*dT/(51.6+dT);
    const X=dT=>270+270*dT/100,Y=lg=>40+110*(-lg)/15;
    const hot=a/100,soft=Math.max(0,Math.min(1,-u/10));
    const mix=(p,q,t)=>Math.round(p+(q-p)*t);
    const specCol=soft<.5
      ?`rgb(${mix(42,114,soft*2)} ${mix(118,136,soft*2)} ${mix(198,154,soft*2)})`
      :`rgb(${mix(114,206,(soft-.5)*2)} ${mix(136,92,(soft-.5)*2)} ${mix(154,42,(soft-.5)*2)})`;
    const bulge=1+8.5*soft;
    const specPath=`M74 96H114C${(114+bulge).toFixed(1)} 101 ${(114+bulge).toFixed(1)} 109 114 114H74C${(74-bulge).toFixed(1)} 109 ${(74-bulge).toFixed(1)} 101 74 96Z`;
    const chains=many(5,i=>drift("relax",i,`<circle cx="${81+i*6.5}" cy="${105+(i%2?-2.4:2.4)}" r="2.1" fill="#fff" opacity=".68"/>`));
    const oscSpan=8+12*soft;
    const osc=`<path d="M${(94-oscSpan).toFixed(1)} 74Q94 69 ${(94+oscSpan).toFixed(1)} 74" fill="none" stroke="${red}" stroke-width="1.8" stroke-linecap="round"/>`+
      `<path d="M${(94-oscSpan+3).toFixed(1)} 71l-5 3 5 3ZM${(94+oscSpan-3).toFixed(1)} 71l5 3-5 3Z" fill="${red}"/>`;
    const heaters=many(4,i=>`<path d="M58 ${70+i*18}h6M124 ${70+i*18}h6" stroke="#f28c46" stroke-width="2.8" stroke-linecap="round" opacity="${(.2+.76*hot).toFixed(2)}"/>`);
    const dtText="\u2007".repeat(Math.max(0,3-String(a).length))+a+" K";
    const frameRig=shadow(120,162,108,6)+
      rect(14,148,220,12,rim,dark,3)+bolt(24,154,.5)+bolt(224,154,.5)+
      rect(20,28,18,122,steel,dark,3)+rect(20,28,112,14,steel,dark,3)+bolt(29,35,.48)+
      part("drive",94,25,.42)+
      rect(48,54,92,94,steel,dark,5)+rect(55,61,78,80,"#eef6fc",trim,3)+
      `<rect x="55" y="61" width="78" height="80" rx="3" fill="url(#p-furnace)" opacity="${(.05+.32*hot).toFixed(2)}"/>`+
      heaters+
      rect(90.5,42,7,46,steel,dark,1)+rect(68,88,52,8,rim,dark,2)+
      rect(90.5,122,7,26,steel,dark,1)+rect(68,114,52,8,rim,dark,2)+
      `<path d="${specPath}" fill="${specCol}" stroke="${dark}" stroke-width="1.3"/>`+chains+osc+
      rect(55,61,78,80,"url(#g-glass)",trim,3)+
      `<path d="M62 67V135M126 69V133" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".56"/>`+
      `<path d="M140 120H146" stroke="${dark}" stroke-width="2.5"/>`+
      glassware.meter(146,74,92,72,note(192,101,"T−T_g","#a8cde6")+note(192,135,dtText,"#f7fcff"));
    const univPath="M"+many(51,i=>(i?"L":"")+[X(2*i),Y(univ(2*i))].map(v=>v.toFixed(1)).join(" "));
    return frameRig+
      note(405,24,"C₁ "+slot(b.toFixed(1),3)+" · C₂ "+slot(c.toFixed(1),3)+" K")+frame("K","log a_T")+
      path(univPath,"#6b747b",1.4,"none",'stroke-dasharray="6 5"')+
      curve(60,s=>[X(100*s),Y(calc(100*s))],blue)+mark(X(a),Y(u),5.5,red)+
      signed(122,188,"log a_T "+fmt(u),blue,4)+signed(405,188,"log η "+fmt(w),red,4);
  }
  case "vdw":{
    // Thick-walled high-pressure cylinder with piston (position = V), pressure gauge (u), and n CO2 molecules + P-V curves.
    const calc=(V,T,n)=>{const mv=V/n,id=.08314462618*T/mv;return [.08314462618*T/(mv-.04267)-3.64/mv**2,id]};
    const X=V=>270+270*(V-1)/19;
    // The scale is set at 500 K, so changing T moves the curve instead of the axis.
    const yMax=calc(1,500,c)[1]*1.02;
    const Y=p=>146-106*Math.max(0,p)/yMax;
    const frac=(a-1)/19,chamH=22+60*frac,botY=146,pisY=botY-chamH;
    const hot=((b-310)/190).toFixed(2);
    // n CO2 linear triatomic molecules (O=C=O) distributed inside the chamber; spacing shrinks as V shrinks.
    const cols=c<=3?c:Math.ceil(c/2),rows=c<=3?1:2;
    const mols=many(c,i=>{
      const r=Math.floor(i/cols),k=i%cols,inRow=r===rows-1?c-r*cols:cols;
      const mx=74+((k+.5)/inRow)*92,my=pisY+((r+.5)/rows)*chamH;
      const ang=((i*37)%5-2)*11;
      const mol=`<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${ang})">`+
        `<path d="M-5.5 0H5.5" stroke="${dark}" stroke-width="2.1"/>`+
        glassware.bead(-5.5,0,3.1,"amber")+glassware.bead(5.5,0,3.1,"amber")+glassware.bead(0,0,3.4,"ink")+`</g>`;
      return drift("gas",i,mol);
    });
    const rig=`<defs><clipPath id="vdw-ch"><rect x="66" y="${pisY.toFixed(1)}" width="108" height="${chamH.toFixed(1)}"/></clipPath></defs>`+
      shadow(120,162,88,6)+
      // Side manifold pipe and high-pressure dial gauge
      run("M188 74H214V63",7)+gauge(214,48,Math.min(1,u/280),.74)+
      // Heavy cylinder base flange and thick steel walls
      rect(42,146,156,12,rim,dark,3)+bolt(52,152,.52)+bolt(86,152,.52)+bolt(154,152,.52)+bolt(188,152,.52)+
      rect(50,44,16,102,steel,dark,2)+rect(50,44,16,102,"url(#m-hatch)",dark,2)+
      rect(174,44,16,102,steel,dark,2)+rect(174,44,16,102,"url(#m-hatch)",dark,2)+
      // Upper unpressurized bore (shaded metal interior) vs lower gas chamber (bright sight glass)
      `<rect x="66" y="47" width="108" height="${Math.max(0,pisY-47).toFixed(1)}" fill="#d3dfe8"/>`+
      `<rect x="66" y="${pisY.toFixed(1)}" width="108" height="${chamH.toFixed(1)}" fill="#eef7fd"/>`+
      `<rect x="66" y="${pisY.toFixed(1)}" width="108" height="${chamH.toFixed(1)}" fill="#e86c30" opacity="${(.04+.22*Number(hot)).toFixed(2)}"/>`+
      `<g clip-path="url(#vdw-ch)">${mols}</g>`+
      `<rect x="66" y="${pisY.toFixed(1)}" width="108" height="${chamH.toFixed(1)}" fill="url(#m-clear)" stroke="${trim}" stroke-width="1"/>`+
      `<path d="M74 ${(pisY+5).toFixed(1)}V141M166 ${(pisY+5).toFixed(1)}V141" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".62"/>`+
      // Piston rod, actuator cap, piston head with dual seal rings
      `<rect x="113" y="16" width="14" height="${Math.max(10,pisY-30).toFixed(1)}" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>`+
      `<rect x="96" y="10" width="48" height="8" rx="2.5" fill="${rim}" stroke="${dark}" stroke-width="1.3"/>`+
      bolt(104,14,.42)+bolt(136,14,.42)+
      `<rect x="66" y="${(pisY-14).toFixed(1)}" width="108" height="14" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.5"/>`+
      `<path d="M67 ${(pisY-10).toFixed(1)}H173M67 ${(pisY-4).toFixed(1)}H173" stroke="${dark}" stroke-width="2.2"/>`+
      // Top bolted flange and central packing gland
      rect(44,38,66,9,rim,dark,2)+rect(130,38,66,9,rim,dark,2)+
      rect(108,34,24,13,steel,dark,2)+bolt(53,42.5,.46)+bolt(187,42.5,.46);
    const idCurve=path("M"+many(77,i=>{const V=1+19*i/76;return (i?"L":"")+[X(V),Y(calc(V,b,c)[1])].map(q=>q.toFixed(1)).join(" ")}),"#6b747b",1.7,"none",'stroke-dasharray="6 5"');
    return rig+
      note(405,24,"T "+slot(b,3)+" K · n "+slot(c,1)+" mol")+axes(270,40,146,540,"L","bar")+
      idCurve+curve(76,s=>{const V=1+19*s;return [X(V),Y(calc(V,b,c)[0])]},blue)+
      mark(X(a),Y(v),4.5,"#6b747b")+mark(X(a),Y(u),5.5,red)+
      note(118,188,"P "+slot(fmt(u),4)+" bar",blue)+note(405,188,"Ideal "+slot(fmt(v),4)+" · Z "+slot(fmt(w),4),red);
  }
  case "calor":{
    // Double-walled insulated calorimeter with stirrer, thermometer (w), water level (c), and heated copper block (size a, color b) + ΔT vs mass curve.
    const calc=m=>{const C=.385*m;return C*(b-25)/(C+4.184*c+50)};
    const ideal=m=>{const C=.385*m;return C*(b-25)/(C+4.184*c)};
    const X=m=>270+270*m/200,yMax=Math.max(2,ideal(200)*1.12),Y=dt=>146-106*dt/yMax;
    const wFrac=.26+.56*(c-50)/250,inTop=58,inBot=142,liqY=inBot-(inBot-inTop)*wFrac;
    const hot=(b-40)/60,mix=(p,q,t)=>Math.round(p+(q-p)*t);
    const cuCol=`rgb(${mix(184,234,hot)} ${mix(106,68,hot)} ${mix(64,28,hot)})`;
    const cw=16+24*Math.sqrt((a-20)/180),ch=11+14*Math.sqrt((a-20)/180);
    const cx=123,cuX=cx-cw/2,cuY=inBot-ch-2;
    const heatArcs=many(3,i=>`<path d="M${(cx-cw*.32+i*cw*.32).toFixed(1)} ${(cuY-3).toFixed(1)}q-3-5 0-10q3-5 0-9" fill="none" stroke="#e45e28" stroke-width="1.5" stroke-linecap="round" opacity="${(.22+.65*hot).toFixed(2)}"/>`);
    const warmW=(.03+.28*Math.min(1,u/16)).toFixed(2);
    // Thermometer column scales clearly across the 25–43 °C final temperature range
    const thFrac=Math.max(0,Math.min(1,(w-25)/18)),thLy=84-62*thFrac;
    const rig=shadow(120,162,76,6)+
      `<defs><clipPath id="cal-in"><rect x="72" y="${inTop}" width="96" height="${inBot-inTop}" rx="5"/></clipPath></defs>`+
      // Outer stainless shell and insulated wall
      rect(50,52,140,104,steel,dark,9)+
      rect(59,55,122,95,"url(#p-insul)",trim,6)+
      rect(59,55,122,95,"url(#p-fiber)","none",6)+
      // Inner cup, water, submerged copper block, heat transfer waves
      rect(72,inTop,96,inBot-inTop,"#eaf5fc",trim,5)+
      `<g clip-path="url(#cal-in)">`+
      `<rect x="70" y="${liqY.toFixed(1)}" width="100" height="${(inBot-liqY+2).toFixed(1)}" fill="url(#m-liquid)" opacity=".76"/>`+
      `<rect x="70" y="${liqY.toFixed(1)}" width="100" height="${(inBot-liqY+2).toFixed(1)}" fill="#e86c30" opacity="${warmW}"/>`+
      `<ellipse cx="120" cy="${liqY.toFixed(1)}" rx="47" ry="3.8" fill="#8adbf9" stroke="#1b66a0" stroke-width=".9"/>`+
      drift("heat",0,heatArcs)+
      `<rect x="${cuX.toFixed(1)}" y="${cuY.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="2.5" fill="${cuCol}" stroke="${dark}" stroke-width="1.3"/>`+
      `<path d="M${(cuX+3).toFixed(1)} ${(cuY+3).toFixed(1)}H${(cuX+cw-3).toFixed(1)}" stroke="#ffdcb8" stroke-width="1.8" stroke-linecap="round" opacity=".72"/>`+
      // Stirrer rod & ring positioned clear of copper block
      drift("mix",1,`<rect x="82.5" y="54" width="3.2" height="68" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
        `<ellipse cx="84.1" cy="122" rx="7.5" ry="2.8" fill="none" stroke="${dark}" stroke-width="1.7"/>`)+
      `</g>`+
      rect(72,inTop,96,inBot-inTop,"url(#g-glass)",trim,5)+
      `<path d="M79 64V136M161 66V136" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".58"/>`+
      // Insulated lid with bolts and grommets
      rect(46,44,148,12,rim,dark,3)+bolt(55,50,.48)+bolt(185,50,.48)+
      // Stirrer handle rising above lid
      `<path d="M84.1 44V24" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>`+
      `<rect x="75" y="18" width="18" height="6" rx="2.5" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="79" y="42" width="10" height="5" rx="1.5" fill="url(#g-rubber)" stroke="${dark}" stroke-width=".9"/>`+
      // Thermometer passing through lid into water
      `<rect x="148" y="42" width="12" height="5" rx="1.5" fill="url(#g-rubber)" stroke="${dark}" stroke-width=".9"/>`+
      `<rect x="150.5" y="14" width="7" height="114" rx="3.5" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="152.2" y="${thLy.toFixed(1)}" width="3.6" height="${(130-thLy).toFixed(1)}" rx="1.5" fill="url(#g-heat)"/>`+
      `<circle cx="154" cy="130" r="5.6" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
      `<circle cx="154" cy="130" r="4.1" fill="url(#g-heat)"/>`+
      many(6,i=>`<path d="M157.5 ${22+i*12}h${i%2?3:5}" stroke="${trim}" stroke-width="1"/>`);
    const idLine=path("M"+many(41,i=>{const m=5*i;return (i?"L":"")+[X(m),Y(ideal(m))].map(q=>q.toFixed(1)).join(" ")}),"#6b747b",1.5,"none",'stroke-dasharray="6 5"');
    return rig+
      note(405,24,"Cu "+slot(b,3)+" °C · Water "+slot(c,3)+" g")+axes(270,40,146,540,"g","ΔT")+
      idLine+curve(40,s=>[X(200*s),Y(calc(200*s))],blue)+mark(X(a),Y(u),5.5,red)+
      note(118,188,"T_f "+slot(fmt(w),4)+" °C",red)+note(405,188,"ΔT "+slot(fmt(u),4)+" K · "+slot(fmt(v),4)+" kJ",blue);
  }
  case "couette":{
    // Moving top plate (lead-screw drive, arrow = U) over bolted fixed plate with oil film (gap = h) and velocity vectors (reverse = red) + u(y) graph.
    const vel=s=>a*s-5e-3*c*b*b*s*(1-s);
    const samples=[...Array(41)].map((_,i)=>vel(i/40));
    const uMin=Math.min(0,...samples),uMax=Math.max(a,...samples);
    const lo=-1,hi=1.6; // m/s, fixed: covers every slider corner, so u = 0 never moves
    const X=vel=>270+270*(vel-lo)/(hi-lo),Y=s=>146-106*s,x0=X(0);
    // Compact vector arrow sized for tight oil film and velocity-profile plots
    const sArr=(x1,y,x2,col,sw=1.7)=>{
      const dx=x2-x1;
      if(Math.abs(dx)<5)return Math.abs(dx)<1.5?`<circle cx="${x1.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${col}"/>`:path(`M${x1.toFixed(1)} ${y.toFixed(1)}H${x2.toFixed(1)}`,col,sw);
      const dir=dx>0?1:-1,tip=x2,base=x2-dir*5.5;
      return `<path d="M${x1.toFixed(1)} ${y.toFixed(1)}H${base.toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`+
        `<path d="M${tip.toFixed(1)} ${y.toFixed(1)}L${base.toFixed(1)} ${(y-2.9).toFixed(1)}V${(y+2.9).toFixed(1)}Z" fill="${col}"/>`;
    };
    // Apparatus oil gap scales with h (1–4 mm)
    const yBot=134,gap=24+46*(b-1)/3,yTop=yBot-gap,ax0=112;
    const maxAbs=Math.max(.5,Math.abs(uMin),Math.abs(uMax));
    const vecScale=70/maxAbs;
    const nVec=gap>48?7:gap>32?5:4;
    const appVecs=many(nVec,i=>{
      const s=(i+1)/(nVec+1),yy=yBot-gap*s,vs=vel(s);
      const x2=Math.max(32,Math.min(204,ax0+vs*vecScale));
      return sArr(ax0,yy,x2,vs<0?red:blue,1.7);
    });
    const appPts=[...Array(25)].map((_,i)=>{
      const s=i/24,vs=vel(s);
      return [Math.max(32,Math.min(204,ax0+vs*vecScale)),yBot-gap*s,vs];
    });
    const appProf="M"+appPts.map(([xx,yy],i)=>(i?"L":"")+xx.toFixed(1)+" "+yy.toFixed(1)).join("");
    let appPos="",appNeg="";
    for(let i=0;i<appPts.length-1;i++){
      const [x1,y1,v1]=appPts[i],[x2,y2,v2]=appPts[i+1];
      const poly=`M${ax0} ${y1.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${ax0} ${y2.toFixed(1)}Z`;
      if((v1+v2)>=0)appPos+=poly;else appNeg+=poly;
    }
    const uLen=22+62*a;
    const rig=shadow(122,158,108,5)+
      // Vertical guide posts on both sides + side screw drive housing
      rect(18,30,8,120,steel,dark,2)+rect(214,30,8,120,steel,dark,2)+
      rect(222,yTop-25,13,16,"url(#m-casing)",dark,2.5)+
      // Fixed bottom plate bolted down
      rect(22,yBot,196,16,rim,dark,3)+bolt(36,yBot+8,.56)+bolt(86,yBot+8,.56)+bolt(154,yBot+8,.56)+bolt(204,yBot+8,.56)+
      // Oil film between plates
      `<rect x="28" y="${yTop.toFixed(1)}" width="184" height="${gap.toFixed(1)}" fill="url(#g-liquid-broth)" opacity=".72"/>`+
      `<rect x="28" y="${yTop.toFixed(1)}" width="184" height="${gap.toFixed(1)}" fill="url(#m-clear)" opacity=".4"/>`+
      (appPos?`<path d="${appPos}" fill="#229eea" opacity=".16"/>`:"")+
      (appNeg?`<path d="${appNeg}" fill="#e25d2b" opacity=".24"/>`:"")+
      stream("oilTop",`M34 ${(yTop+gap*.22).toFixed(1)}H206`,2.6,"#2390dc",0,.26)+
      stream("oilBot",`M34 ${(yBot-gap*.26).toFixed(1)}H206`,2.6,vel(.25)<0?"#df602c":"#2390dc",11,.26)+
      path(`M${ax0} ${yTop.toFixed(1)}V${yBot}`,"#6b747b",1.1,"none",'stroke-dasharray="3 3"')+
      path(appProf,dark,1.4)+appVecs+
      // Moving top plate + lead screw drive
      rect(26,yTop-13,188,13,steel,dark,2.5)+
      `<path d="M28 ${(yTop-9).toFixed(1)}H212" stroke="#fff" stroke-width="1.6" opacity=".6"/>`+
      `<rect x="106" y="${(yTop-22).toFixed(1)}" width="28" height="10" rx="2" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.1"/>`+
      `<rect x="26" y="${(yTop-19.5).toFixed(1)}" width="196" height="5" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      many(11,i=>`<path d="M${34+i*17} ${(yTop-19.5).toFixed(1)}l3 5" stroke="${trim}" stroke-width=".9"/>`)+
      // Top velocity arrow scaled with U
      arrow(72,yTop-29,72+uLen,yTop-29,blue,2.6);
    // Split graph curve & shaded area into positive (blue) and negative backflow (red) regions
    const gPts=[...Array(41)].map((_,i)=>{const s=i/40;return [X(vel(s)),Y(s),vel(s)]});
    let posSeg="",negSeg="",posArea="",negArea="";
    for(let i=0;i<gPts.length-1;i++){
      const [x1,y1,v1]=gPts[i],[x2,y2,v2]=gPts[i+1];
      if(v1>=0&&v2>=0){
        posSeg+=`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
        posArea+=`M${x0.toFixed(1)} ${y1.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${x0.toFixed(1)} ${y2.toFixed(1)}Z`;
      }else if(v1<=0&&v2<=0){
        negSeg+=`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
        negArea+=`M${x0.toFixed(1)} ${y1.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${x0.toFixed(1)} ${y2.toFixed(1)}Z`;
      }else{
        const t=v1/(v1-v2),ym=y1+(y2-y1)*t;
        const aP=`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x0.toFixed(1)} ${ym.toFixed(1)}`;
        const bP=`M${x0.toFixed(1)} ${ym.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
        if(v1>0){posSeg+=aP;negSeg+=bP}else{negSeg+=aP;posSeg+=bP}
      }
    }
    const gVecs=many(5,i=>{
      const s=(i+1)/6,vs=vel(s),yy=Y(s),xx=X(vs);
      return sArr(x0,yy,xx,vs<0?red:blue,1.5);
    });
    return rig+
      note(405,24,"h "+slot(b.toFixed(1),2)+" mm · dP/dx "+slot(c,2,true)+" kPa/m")+
      axes(270,40,146,540,"u","y")+
      path(`M${x0.toFixed(1)} 40V146`,"var(--axis)",1.5)+
      (Math.abs(540-x0)>36?`<text class="axis" x="${x0.toFixed(1)}" y="164" text-anchor="middle" fill="var(--quiet)">0</text>`:"")+
      (posArea?`<path d="${posArea}" fill="#229eea" opacity=".14"/>`:"")+
      (negArea?`<path d="${negArea}" fill="#e25d2b" opacity=".2"/>`:"")+
      path(`M${x0.toFixed(1)} 146L${X(a).toFixed(1)} 40`,"#6b747b",1.5,"none",'stroke-dasharray="6 5"')+
      gVecs+
      (posSeg?path(posSeg,blue,2.6):"")+(negSeg?path(negSeg,red,2.6):"")+
      mark(X(a),40,4.8,blue)+
      signed(118,188,"q "+fmt(u)+" L/(s·m)",u<0?red:blue,4)+signed(405,188,"τ "+fmt(v)+" Pa",red,4);
  }
  case "steam":{
    // Steam distillation train: steam generator -> two-layer boiling flask -> Liebig condenser -> two-layer receiver (organic thickness ratio = v) + P vs T curves.
    const pw=T=>Math.exp(16.3872-3885.7/(T+230.17));
    const po=T=>101.325*Math.exp(-88/8.314462618*((b+273.15)/(T+273.15)-1));
    const X=T=>270+270*(T-60)/40,yMax=Math.max(120,(pw(100)+po(100))*1.08),Y=p=>146-106*p/yMax;
    const boiling=u>=101.325;
    // Steam generator (left) with rubber stopper
    const genBub=many(4,i=>drift("steam",i,`<circle cx="${24+i*5.5}" cy="${126-(i%2)*6}" r="1.8" fill="#eef9ff" stroke="#1b78bf" stroke-width=".8"/>`));
    const gen=glassware.stirrer(10,142,46,16,true)+
      glassware.roundFlask(33,124,18,12,.55,"url(#m-liquid)","#8adbf9",genBub,"stm-g")+
      `<rect x="26" y="89" width="14" height="6.5" rx="1.5" fill="url(#g-rubber)" stroke="${dark}" stroke-width="1"/>`;
    // Two-layer distillation flask (water bottom + organic oil top) with rubber stopper
    const fWater=`<rect x="68" y="124" width="54" height="24" fill="url(#m-liquid)" opacity=".78"/>`+
      `<rect x="68" y="112" width="54" height="12" fill="url(#g-liquid-amber)" opacity=".84"/>`+
      `<ellipse cx="95" cy="124" rx="22" ry="3" fill="#8adbf9" stroke="#1b66a0" stroke-width=".8"/>`+
      `<ellipse cx="95" cy="112" rx="24" ry="3.2" fill="#ffd29b" stroke="#9e4314" stroke-width=".9"/>`+
      `<path d="M90 86V135" stroke="${dark}" stroke-width="2.4"/><path d="M90 86V135" stroke="#d8eefc" stroke-width="1"/>`+
      many(boiling?5:2,i=>drift("vapor",i,`<circle cx="${86+i*4.5}" cy="${118+(i%2)*8}" r="1.9" fill="#fff7ec" stroke="#c85a22" stroke-width=".8"/>`));
    const distFlask=glassware.stirrer(68,142,54,16,a>75)+
      glassware.roundFlask(95,122,23,14,0,"url(#m-liquid)","#8adbf9",fWater,"stm-f")+
      `<rect x="86" y="80" width="18" height="7" rx="1.5" fill="url(#g-rubber)" stroke="${dark}" stroke-width="1"/>`;
    // Steam transfer tube + vapor delivery tube + inclined Liebig condenser
    const steamTube=`<path d="M33 89V52Q33 46 39 46H84Q90 46 90 52V80" fill="none" stroke="${dark}" stroke-width="5.2" stroke-linecap="round"/>`+
      `<path d="M33 89V52Q33 46 39 46H84Q90 46 90 52V80" fill="none" stroke="#e4f3fc" stroke-width="2.8" stroke-linecap="round"/>`+
      stream("steam","M33 89V46H90V80",2.4,"#7ad4f8",0,.45);
    const vapPath="M99 80V44H122L186 72Q206 80 206 98";
    const condenser=`<path d="${vapPath}" fill="none" stroke="${dark}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`+
      `<path d="${vapPath}" fill="none" stroke="#eef7fc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`+
      // Inclined water jacket around condenser section (126,46) -> (180,69)
      `<g transform="translate(153 57.5) rotate(23.5)">`+
      `<rect x="-30" y="-8.5" width="60" height="17" rx="4" fill="#9cdbf8" fill-opacity=".46" stroke="${dark}" stroke-width="1.3"/>`+
      `<path d="M-24 -5.5H24" stroke="#fff" stroke-width="1.6" opacity=".68"/>`+
      `<rect x="-24" y="-13" width="4" height="5" rx="1" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
      `<rect x="20" y="8" width="4" height="5" rx="1" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
      `</g>`+
      stream("vapor",vapPath,2.6,boiling?"#e86f30":"#4da8e2",5,.52);
    // Receiver with two immiscible layers: organic top layer thickness ratio = v / 100
    const totH=42,orgH=totH*Math.max(.05,Math.min(.95,v/100)),watH=totH-orgH;
    const rx=183,ry=96,rw=46,rh=60,rBot=ry+rh-2,orgTop=rBot-totH,intY=orgTop+orgH;
    const recInside=`<rect x="${rx+2}" y="${intY.toFixed(1)}" width="${rw-4}" height="${(watH+2).toFixed(1)}" fill="url(#m-liquid)" opacity=".82"/>`+
      `<rect x="${rx+2}" y="${orgTop.toFixed(1)}" width="${rw-4}" height="${orgH.toFixed(1)}" fill="url(#g-liquid-amber)" opacity=".88"/>`+
      `<ellipse cx="${rx+rw/2}" cy="${intY.toFixed(1)}" rx="${rw/2-3}" ry="2.6" fill="#8adbf9" stroke="#1b66a0" stroke-width=".8"/>`+
      `<ellipse cx="${rx+rw/2}" cy="${orgTop.toFixed(1)}" rx="${rw/2-3}" ry="3" fill="#ffd29b" stroke="#9e4314" stroke-width=".9"/>`+
      stream("vapor",`M206 98V${(orgTop+4).toFixed(1)}`,2.2,"#e87d38",13,.65);
    const receiver=glassware.beaker(rx,ry,rw,rh,0,"url(#m-liquid)","#8adbf9",recInside,{clipId:"stm-r",ticks:true});
    return gen+distFlask+steamTube+condenser+receiver+
      note(405,24,"T_b "+slot(b,3)+" °C · M "+slot(c,3)+" g/mol")+axes(270,40,146,540,"°C","kPa")+
      path(`M270 ${Y(101.325).toFixed(1)}H540`,"#6b747b",1.4,"none",'stroke-dasharray="6 5"')+
      path(`M${X(a).toFixed(1)} 40V146`,"var(--grid)",1.1,"none",'stroke-dasharray="3 3"')+
      curve(40,s=>{const T=60+40*s;return [X(T),Y(pw(T))]},blue)+
      curve(40,s=>{const T=60+40*s;return [X(T),Y(po(T))]},red)+
      path("M"+many(41,i=>{const T=60+i;return (i?"L":"")+[X(T),Y(pw(T)+po(T))].map(q=>q.toFixed(1)).join(" ")}),dark,3.1)+
      mark(X(a),Y(u),5.5,boiling?red:blue)+
      note(118,188,"Organic "+slot(fmt(v),4)+"%",red)+note(405,188,"P "+slot(fmt(u),4)+" kPa · "+slot(fmt(w),4)+" kg",blue);
  }
  case "rubber":{
    // Twin-screw tensile tester gripping rubber strip (length = λ, width = 1/√λ, crosslink density ~ 1/M_c, chains straighten with λ) + stress-λ curve.
    const sig=s=>w*(s-1/(s*s));
    const X=s=>270+270*(s-1)/3,// Scale grows with √G only, so a stiffer or hotter network draws a steeper curve.
      yMax=4.13*Math.sqrt(1580*w),Y=st=>146-106*st/yMax;
    const sLinEnd=Math.min(4,1+yMax/(3*w));
    const cx=120,yBot=126,L=20*a,yTop=yBot-L,W=44/Math.sqrt(a);
    const hot=(c-270)/130,mix=(p,q,t)=>Math.round(p+(q-p)*t);
    const chainCol=`rgb(${mix(28,204,hot)} ${mix(106,82,hot)} ${mix(178,34,hot)})`;
    // Crosslink node grid: denser when M_c is smaller (b: 2–20 kg/mol), non-overlapping even at λ=1
    const dens=(20-b)/18,nRows=1+Math.round(2*dens),nCols=2+Math.round(2*dens);
    const amp=Math.max(1.1,6.5/a);
    let strands="",nodes="";
    for(let col=0;col<nCols;col++){
      const bx=cx-W*.34+(nCols>1?col*(W*.68)/(nCols-1):0);
      let d=`M${bx.toFixed(1)} ${yBot.toFixed(1)}`;
      for(let r=0;r<=nRows;r++){
        const y0=yBot-L*(r/(nRows+1)),y1=yBot-L*((r+1)/(nRows+1)),ym=(y0+y1)/2;
        const dir=(r+col)%2?1:-1;
        d+=`Q${(bx+dir*amp).toFixed(1)} ${ym.toFixed(1)} ${bx.toFixed(1)} ${y1.toFixed(1)}`;
        if(r>0)nodes+=`<circle cx="${bx.toFixed(1)}" cy="${y0.toFixed(1)}" r="1.9" fill="#ca4d20" stroke="${dark}" stroke-width=".8"/>`;
      }
      strands+=`<path d="${d}" fill="none" stroke="${chainCol}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    // Horizontal crosslink tie strands between adjacent columns
    for(let r=1;r<=nRows;r++){
      const yy=yBot-L*(r/(nRows+1));
      const xL=cx-W*.34,xR=cx+W*.34;
      strands+=`<path d="M${xL.toFixed(1)} ${yy.toFixed(1)}Q${cx} ${(yy+(r%2?-amp*.55:amp*.55)).toFixed(1)} ${xR.toFixed(1)} ${yy.toFixed(1)}" fill="none" stroke="${chainCol}" stroke-width="1.2" opacity=".76"/>`;
    }
    const chY=yTop-26;
    const pullArr=a>1.05?arrow(28,yBot-6,28,Math.max(24,yTop+2),blue,2.1):"";
    const rig=shadow(120,162,102,6)+
      // Heavy base, twin lead screws, and top frame bridge
      rect(22,146,196,13,rim,dark,3)+bolt(32,152.5,.5)+bolt(208,152.5,.5)+
      rect(34,8,172,8,steel,dark,2.5)+bolt(44,12,.4)+bolt(196,12,.4)+
      rect(44,16,8,130,steel,dark,1.5)+rect(188,16,8,130,steel,dark,1.5)+
      many(15,i=>`<path d="M44 ${22+i*8.3}l8 2M188 ${22+i*8.3}l8 2" stroke="${trim}" stroke-width=".9"/>`)+
      // Moving crosshead with sliding collars on screws + cylindrical load cell
      rect(38,chY,164,9,rim,dark,2)+bolt(48,chY+4.5,.44)+bolt(192,chY+4.5,.44)+
      rect(108,chY+9,24,7,steel,dark,2)+`<circle cx="120" cy="${(chY+12.5).toFixed(1)}" r="2" fill="${hot>.5?red:blue}"/>`+
      // Upper & lower tensile grips
      rect(101,yTop-10,38,10,"url(#m-casing)",dark,2)+bolt(107,yTop-5,.36)+bolt(133,yTop-5,.36)+
      rect(101,yBot,38,20,"url(#m-casing)",dark,2)+bolt(107,yBot+10,.42)+bolt(133,yBot+10,.42)+
      pullArr+
      // Rubber specimen strip (length = λ, width = 1/√λ) with internal network
      `<rect x="${(cx-W/2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${W.toFixed(1)}" height="${L.toFixed(1)}" rx="2.5" fill="#e6eef4" stroke="${dark}" stroke-width="1.5"/>`+
      drift("chain",0,strands+nodes)+
      `<path d="M${(cx-W/2+3).toFixed(1)} ${(yTop+3).toFixed(1)}V${(yBot-3).toFixed(1)}" stroke="#fff" stroke-width="1.6" opacity=".55"/>`;
    return rig+
      note(405,24,"M_c "+slot(b.toFixed(1),3)+" kg/mol · "+slot(c,3)+" K")+axes(270,40,146,540,"λ","kPa")+
      path(`M270 146L${X(sLinEnd).toFixed(1)} ${Y(3*w*(sLinEnd-1)).toFixed(1)}`,"#6b747b",1.5,"none",'stroke-dasharray="6 5"')+
      curve(60,s=>{const lam=1+3*s;return [X(lam),Y(sig(lam))]},blue)+
      mark(X(a),Y(u),5.5,red)+
      note(118,188,"σ "+slot(fmt(u),4)+" kPa",blue)+note(405,188,"G "+slot(fmt(w),4)+" kPa · λ "+slot(a.toFixed(1),2),red);
  }
  case "eis":{
    // 3-electrode cell + potentiostat readout (log f & frequency-scaled sine wave) + equal-scale Nyquist semicircle & compact Randles circuit.
    // One scale for both axes; it shrinks with √R_ct only, so a larger R_ct still draws a larger semicircle.
    const S=196/Math.sqrt(500*b);
    const X=zr=>270+zr*S,Y=zi=>146-zi*S;
    const rad=(b/2)*S,cx=X(10+b/2),cy=146;
    // Potentiostat AC sine wave: denser cycles as log10(f) rises (-1 to 5)
    const cycles=1+4.5*(a+1)/6;
    const sine="M"+many(49,i=>{
      const t=i/48,sx=144+58*t,sy=33-8*Math.sin(2*Math.PI*cycles*t);
      return (i?"L":"")+sx.toFixed(1)+" "+sy.toFixed(1);
    });
    const leads=`<path d="M70 54V74M116 54V74M162 54V74" fill="none" stroke="${dark}" stroke-width="2.1"/>`+
      stream("ac","M70 54V74",2.2,"#229eea",0,.45);
    // Double-layer ions clustered along working electrode (count scales with C_dl); faradaic flux fades at high f
    const nDl=Math.max(3,Math.min(10,Math.round(2+c/12)));
    const fFrac=(a+1)/6,faradOp=Math.max(.15,.55*(1-fFrac*.75));
    const dlIons=many(nDl,i=>drift("ac",i,glassware.bead(81+(i%2)*5,88+i*(54/nDl),2.5,i%2?"blue":"amber",.85)));
    const ctFlow=stream("ac","M78 118H154",1.8+2*(1-b/550),"#229eea",8,Number(faradOp.toFixed(2)));
    const meterText=signed(79,39,"log f  "+a.toFixed(1),"#f7fcff",2);
    const waveBox=`<rect x="140" y="19" width="66" height="28" rx="2" fill="#0d2030" stroke="${trim}" stroke-width=".9"/>`+
      `<path d="M142 33H204" stroke="#2c4e68" stroke-width=".8"/>`+
      `<path d="${sine}" fill="none" stroke="#64d2ff" stroke-width="1.8" stroke-linecap="round"/>`;
    const rig=glassware.meter(18,12,196,42,meterText,waveBox)+leads+
      glassware.beaker(34,74,164,84,.8,"url(#m-liquid)","#85d7f7",ctFlow+dlIons,{clipId:"g-eis",cap:true,liqOp:.56})+
      glassware.electrodes3(70,116,162,74,152);
    // Equal-scale Nyquist semicircle (exact geometric arc) + apex marker + current point
    const semi=`M${X(10).toFixed(1)} ${cy}A${rad.toFixed(1)} ${rad.toFixed(1)} 0 0 1 ${X(10+b).toFixed(1)} ${cy}`;
    const apexX=cx,apexY=cy-rad;
    const apexMark=path(`M${apexX.toFixed(1)} ${apexY.toFixed(1)}V${cy}`,"#6b747b",1.1,"none",'stroke-dasharray="4 4"')+
      `<circle cx="${apexX.toFixed(1)}" cy="${apexY.toFixed(1)}" r="4.2" fill="var(--sheet)" stroke="${blue}" stroke-width="2"/>`;
    // Compact Randles equivalent circuit (series R_s + parallel C_dl || R_ct) tucked at upper right
    const circ=`<g stroke-linecap="round" stroke-linejoin="round">`+
      `<rect x="460" y="42" width="84" height="54" rx="5" fill="var(--sheet)" fill-opacity=".9" stroke="var(--grid)" stroke-width="1"/>`+
      // Series R_s zigzag
      `<path d="M465 69h5l2-5 4 10 4-10 4 10 2-5h7" fill="none" stroke="${dark}" stroke-width="1.5"/>`+
      // Parallel branches
      `<path d="M493 69V54h17M516 54h15v15M493 69V84h7M526 84h5V69h8" fill="none" stroke="${dark}" stroke-width="1.4"/>`+
      // C_dl parallel plates (top branch)
      `<path d="M510 48v12M516 48v12" stroke="${red}" stroke-width="2.1"/>`+
      // R_ct zigzag (bottom branch)
      `<path d="M500 84l2-4.5 4 9 4-9 4 9 4-9 4 9 2-4.5h2" fill="none" stroke="${blue}" stroke-width="1.6"/>`+
      `<circle cx="465" cy="69" r="2" fill="${dark}"/><circle cx="539" cy="69" r="2" fill="${dark}"/></g>`;
    return rig+
      note(405,24,"R_ct "+slot(b,3)+" Ω · C_dl "+slot(c,3)+" µF")+axes(270,40,146,540,"Z′","−Z″")+
      path(semi,blue,2.7)+apexMark+circ+
      mark(X(u),Y(v),5.5,red)+
      note(118,188,"f_max "+slot(fmt(w),4)+" Hz",blue)+note(405,188,"Z′ "+slot(fmt(u),4)+" · −Z″ "+slot(fmt(v),4)+" Ω",red);
  }
  // ---- lab bench set ----
  case "speed":{
    // Two-chamber effusion cell (left gas mixture, pinhole steel partition, right vacuum + gauge) + Maxwell-Boltzmann f(v) curves.
    const mb=(vel,M)=>{
      const q=(M/1000)/(2*Math.PI*8.314462618*a);
      return 4*Math.PI*(q**1.5)*vel*vel*Math.exp(-(M/1000)*vel*vel/(2*8.314462618*a));
    };
    const X=vel=>270+270*vel/3000,yMax=.003,Y=f=>146-106*f/yMax;
    const cbrtMin=Math.cbrt(2),cbrtSpan=Math.cbrt(200)-cbrtMin;
    const rad=M=>2.5+2.8*(Math.cbrt(M)-cbrtMin)/cbrtSpan;
    const r1=rad(b),r2=rad(c);
    const hot=((a-100)/900).toFixed(2);
    // Deterministic positions in left gas chamber (x: 34..108, y: 55..140)
    const p1=[[46,66],[84,62],[56,92],[94,86],[44,124],[82,130]];
    const p2=[[66,74],[100,66],[42,106],[74,108],[102,118],[62,134]];
    const leftMols=p1.map(([mx,my],i)=>drift("gas1",i,glassware.bead(mx,my,r1,"blue"))).join("")+
      p2.map(([mx,my],i)=>drift("gas2",i+6,glassware.bead(mx,my,r2,"amber"))).join("");
    // Effused molecules in right vacuum chamber reflect effusion rate ratio w = r1/r2
    const n1=Math.max(1,Math.min(5,Math.round(6*w/(1+w)))),n2=6-n1;
    const rp=[[144,78],[168,68],[188,84],[148,116],[172,126],[192,110]];
    const rightMols=rp.map(([mx,my],i)=>{
      const is1=i<n1;
      return drift(is1?"gas1":"gas2",i+12,glassware.bead(mx,my,is1?r1:r2,is1?"blue":"amber",.92));
    }).join("");
    const rig=`<defs>`+
      `<clipPath id="spd-ch"><rect x="30" y="50" width="178" height="96"/></clipPath>`+
      `<clipPath id="spd-plot"><rect x="270" y="40" width="270" height="106"/></clipPath>`+
      `</defs>`+
      shadow(119,162,104,6)+
      // Left gas inlet valve & right vacuum port + dial vacuum gauge
      run("M64 42V28",6)+`<rect x="54" y="23" width="20" height="5" rx="2" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.1"/>`+
      run("M218 98H231",7)+flange(227,98,.48)+
      run("M174 42V28",6)+gauge(174,24,.06,.66)+
      // Top and bottom bolted steel flanges
      rect(16,40,206,10,rim,dark,3)+bolt(26,45,.46)+bolt(119,45,.46)+bolt(212,45,.46)+
      rect(16,146,206,11,rim,dark,3)+bolt(26,151.5,.48)+bolt(80,151.5,.48)+bolt(158,151.5,.48)+bolt(212,151.5,.48)+
      // Heavy side steel walls
      rect(20,50,10,96,steel,dark,1.5)+rect(208,50,10,96,steel,dark,1.5)+
      // Left gas chamber & right vacuum chamber glass backdrops
      `<rect x="30" y="50" width="85" height="96" fill="#eaf5fc"/>`+
      `<rect x="30" y="50" width="85" height="96" fill="#e86c30" opacity="${(.03+.18*Number(hot)).toFixed(2)}"/>`+
      `<rect x="123" y="50" width="85" height="96" fill="#dce9f2"/>`+
      `<g clip-path="url(#spd-ch)">`+
      // Soft effusion cone from pinhole into vacuum chamber
      `<path d="M120 96L206 64V132L120 100Z" fill="#ffffff" opacity=".24"/>`+
      stream("eff1","M119 98Q156 86 202 72",2,"#1b87d6",0,.24)+
      stream("eff2","M119 98Q156 110 202 124",2,"#df6828",11,.24)+
      leftMols+rightMols+`</g>`+
      // Glass reflection & highlights on both chambers
      `<rect x="30" y="50" width="85" height="96" fill="url(#m-clear)" stroke="${trim}" stroke-width="1"/>`+
      `<rect x="123" y="50" width="85" height="96" fill="url(#m-clear)" stroke="${trim}" stroke-width="1"/>`+
      `<path d="M37 56V140M108 58V138M130 56V140M201 58V138" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".58"/>`+
      // Center steel partition with narrow pinhole orifice at y=95..101
      `<path d="M115 50H123V92L120.5 95H117.5L115 92Z" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>`+
      `<path d="M115 50H123V92L120.5 95H117.5L115 92Z" fill="url(#m-hatch)"/>`+
      `<path d="M115 146H123V104L120.5 101H117.5L115 104Z" fill="${steel}" stroke="${dark}" stroke-width="1.3"/>`+
      `<path d="M115 146H123V104L120.5 101H117.5L115 104Z" fill="url(#m-hatch)"/>`+
      `<rect x="116" y="95" width="6" height="6" fill="#f7fcff" opacity=".7"/>`;
    const refCurve="M"+many(81,i=>{const vel=3000*i/80;return (i?"L":"")+[X(vel),Y(mb(vel,c))].map(q=>q.toFixed(1)).join(" ")});
    const mainPts=[...Array(81)].map((_,i)=>{const vel=3000*i/80;return [X(vel),Y(mb(vel,b))]});
    const mainCurve="M"+mainPts.map(([px,py],i)=>(i?"L":"")+px.toFixed(1)+" "+py.toFixed(1)).join("");
    const mainFill=mainCurve+`L540 146L270 146Z`;
    const fRms=mb(u,b),rmsIn=u<=3000;
    const rmsMark=rmsIn?path(`M${X(u).toFixed(1)} 40V146`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"')+(fRms<=yMax?mark(X(u),Y(fRms),5.2,red):""):"";
    return rig+
      note(405,24,"T "+slot(a,4)+" K · M "+slot(b,3)+" · M₂ "+slot(c,3))+axes(270,40,146,540,"m/s","f")+
      `<g clip-path="url(#spd-plot)">`+
      `<path d="${mainFill}" fill="#229eea" opacity=".12"/>`+
      path(refCurve,"#6b747b",1.7,"none",'stroke-dasharray="6 4"')+
      path(mainCurve,blue,2.6)+`</g>`+
      rmsMark+
      note(118,188,"r₁/r₂ "+slot(fmt(w),4),red)+
      note(405,188,"rms "+slot(fmt(u),4)+" · mean "+slot(fmt(v),4)+" m/s",blue);
  }
  case "haldane":{
    // Stirred thermostatted cuvette in spectrophotometer (v readout), substrate beads (S), enzyme complexes (blocked fraction) + Haldane vs MM curves.
    const X=s=>270+270*s/100,Y=r=>146-106*r/10;
    const den=b+a+a*a/c,fInh=(a*a/c)/den,fAct=a/den;
    const nInh=Math.round(6*fInh),nAct=Math.min(6-nInh,Math.round(6*fAct));
    const nFree=Math.round(12*a/100);
    // 6 enzymes inside cuvette (2 cols x 3 rows); 2 amber beads = inhibited (ESS), 1 blue = active (ES), 0 = free
    const ePos=[[68,74],[100,76],[66,99],[102,101],[68,124],[100,124]];
    const enzymes=ePos.map(([ex,ey],i)=>{
      const blocked=i<nInh,active=!blocked&&i<nInh+nAct;
      const body=`<circle cx="${ex}" cy="${ey}" r="5.3" fill="url(#g-bead-cell)" stroke="${blocked?"#b83a14":dark}" stroke-width="${blocked?1.5:1}"/>`;
      const subs=blocked
        ?glassware.bead(ex-5.8,ey-2.5,2.7,"amber")+glassware.bead(ex+5.8,ey+2.5,2.7,"amber")
        :active?glassware.bead(ex+5.6,ey-1.5,2.7,"blue"):"";
      return drift("mix",i,body+subs);
    }).join("");
    const freePts=[[56,66],[84,65],[112,67],[58,88],[84,88],[111,90],[56,112],[85,113],[112,112],[58,133],[84,132],[110,134]];
    const freeBeads=many(nFree,i=>drift("mix",i+6,glassware.bead(freePts[i][0],freePts[i][1],2.2,"amber",.88)));
    const stirBar=drift("mix",2,`<rect x="74" y="138" width="20" height="4.2" rx="2" fill="#f8fcff" stroke="${dark}" stroke-width=".9"/>`);
    const beamY=100;
    const beamCol=u>4?"#e88b3a":"#55b8f2";
    const lamp=rect(14,79,28,42,steel,dark,4)+rect(18,84,16,32,"url(#m-casing)",dark,2)+
      `<rect x="40" y="92" width="6" height="16" rx="1.5" fill="url(#m-amber)" stroke="${dark}" stroke-width="1"/>`+
      bolt(21,84,.36)+bolt(21,116,.36);
    const detector=rect(126,79,26,42,steel,dark,4)+rect(134,84,14,32,"url(#m-casing)",dark,2)+
      `<rect x="122" y="92" width="6" height="16" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      bolt(145,84,.36)+bolt(145,116,.36);
    const cable=`<path d="M139 79V64Q139 56 147 56H188V52" fill="none" stroke="${dark}" stroke-width="2.6"/>`+
      `<path d="M139 79V64Q139 56 147 56H188V52" fill="none" stroke="#85a6be" stroke-width="1"/>`;
    const beamIn=`<path d="M46 ${beamY}H122" stroke="${beamCol}" stroke-width="5" opacity=".2"/>`+
      stream("beam",`M46 ${beamY}H122`,2.2,beamCol,0,.45);
    const specMeter=glassware.meter(142,14,94,38,note(189,39,"v "+slot(fmt(u),4),"#f7fcff"));
    const rig=shadow(84,167,82,5)+
      rect(22,121,12,38,steel,dark,2)+rect(15,157,26,6,rim,dark,2)+
      rect(133,121,12,38,steel,dark,2)+rect(126,157,26,6,rim,dark,2)+
      glassware.stirrer(34,146,100,18,false)+
      cable+lamp+detector+
      glassware.beaker(48,52,72,94,.85,"url(#m-liquid)","#85d7f7",beamIn+freeBeads+enzymes+stirBar,{clipId:"g-hal",cap:true,ground:false,liqOp:(.3+.38*u/10).toFixed(2)})+
      specMeter;
    const mmPath="M"+many(61,i=>{const s=100*i/60;return (i?"L":"")+[X(s),Y(10*s/(b+s))].map(q=>q.toFixed(1)).join(" ")});
    return rig+
      note(405,24,"K_m "+slot(b.toFixed(1),3)+" · K_i "+slot(c,3)+" mM")+axes(270,40,146,540,"mM","v")+
      path(`M${X(w).toFixed(1)} 40V146`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"')+
      path(mmPath,"#6b747b",1.6,"none",'stroke-dasharray="6 5"')+
      curve(60,t=>{const s=100*t;return [X(s),Y(10*s/(b+s+s*s/c))]},blue)+
      `<circle cx="${X(w).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.2" fill="var(--sheet)" stroke="${blue}" stroke-width="2"/>`+
      mark(X(a),Y(u),5.5,red)+
      note(118,188,"v "+slot(fmt(u),4)+" mM/min",blue)+
      note(405,188,"max "+slot(fmt(v),4)+" · S_opt "+slot(fmt(w),4)+" mM",red);
  }
  case "mixheat":{
    // Adiabatic Dewar flask fed by twin burets (x1 vs 1-x1) + stirrer + thermal-colored thermometer + ΔH_mix vs x1 parabola with tangent.
    const X=x=>270+270*x/100,Y=h=>40+106*(1.5-h)/4.5,y0=Y(0);
    const mix=(p,q,t)=>Math.round(p+(q-p)*t);
    const lerp3=(c0,c1,c2,t)=>t<.5
      ?`rgb(${mix(c0[0],c1[0],t*2)} ${mix(c0[1],c1[1],t*2)} ${mix(c0[2],c1[2],t*2)})`
      :`rgb(${mix(c1[0],c2[0],(t-.5)*2)} ${mix(c1[1],c2[1],(t-.5)*2)} ${mix(c1[2],c2[2],(t-.5)*2)})`;
    // Two-stop warm/cool interpolation avoids muddy grey midtones at moderate ΔT
    const tPos=Math.sqrt(Math.max(0,Math.min(1,v/50))),tNeg=Math.sqrt(Math.max(0,Math.min(1,-v/25)));
    const liqCol=v>=0
      ?lerp3([156,208,236],[244,186,118],[228,96,42],tPos)
      :lerp3([156,208,236],[78,176,238],[22,112,208],tNeg);
    const surfCol=v>=0
      ?lerp3([200,234,250],[252,216,162],[252,168,116],tPos)
      :lerp3([200,234,250],[138,214,252],[102,188,246],tNeg);
    const buret=(bx,frac,fillUrl,key,col,seed)=>{
      const h=30*Math.max(.08,Math.min(1,frac)),ly=46-h;
      return `<rect x="${bx-5}" y="12" width="10" height="34" rx="2" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
        `<rect x="${bx-4}" y="${ly.toFixed(1)}" width="8" height="${h.toFixed(1)}" fill="${fillUrl}" opacity=".84"/>`+
        `<path d="M${bx-3.2} 46L${bx-1.1} 58H${bx+1.1}L${bx+3.2} 46Z" fill="#eef7fc" stroke="${dark}" stroke-width="1.1"/>`+
        `<rect x="${bx-7.5}" y="48" width="15" height="3.8" rx="1.4" fill="url(#m-amber)" stroke="${dark}" stroke-width=".9"/>`+
        (key?stream(key,`M${bx} 58V94`,2.2,col,seed,.52):"");
    };
    // External precision thermometer connected via thermal probe into Dewar; column color & height follow ΔT
    const thFrac=Math.max(.08,Math.min(.95,.36+v/85));
    const thTop=28,thBot=134,thLy=thBot-(thBot-thTop)*thFrac,thZero=thBot-(thBot-thTop)*.36;
    const thFill=v>.05?"url(#g-heat)":v<-.05?"url(#m-liquid)":"#668ba6";
    const therm=shadow(204,158,14,4)+
      // Stainless probe linking Dewar interior to thermometer bulb
      `<path d="M148 118H198" fill="none" stroke="${dark}" stroke-width="3.6" stroke-linecap="round"/>`+
      `<path d="M148 118H198" fill="none" stroke="#c8d9e6" stroke-width="1.4" stroke-linecap="round"/>`+
      `<rect x="195" y="18" width="18" height="134" rx="5" fill="url(#m-panel)" stroke="${dark}" stroke-width="1.3"/>`+
      many(6,i=>`<path d="M207 ${(28+i*21).toFixed(1)}h${i%2?3:5}" stroke="${trim}" stroke-width="1"/>`)+
      `<path d="M196 ${thZero.toFixed(1)}h5M207 ${thZero.toFixed(1)}h5" stroke="${dark}" stroke-width="1.4"/>`+
      `<rect x="200.5" y="24" width="7" height="114" rx="3.5" fill="#eef7fc" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="202" y="${thLy.toFixed(1)}" width="4" height="${(138-thLy).toFixed(1)}" rx="1.6" fill="${thFill}"/>`+
      `<circle cx="204" cy="142" r="6.4" fill="#eef7fc" stroke="${dark}" stroke-width="1.3"/>`+
      `<circle cx="204" cy="142" r="4.8" fill="${thFill}"/>`+
      `<circle cx="202.4" cy="140.4" r="1.4" fill="#fff" opacity=".75"/>`;
    const swirl=many(5,i=>drift("mix",i,`<circle cx="${74+i*14}" cy="${108+(i%2)*14}" r="2.2" fill="#fff" opacity=".52"/>`));
    const rig=`<defs>`+
      `<clipPath id="mxh-in"><rect x="58" y="74" width="96" height="72" rx="5"/></clipPath>`+
      `<clipPath id="mxh-plot"><rect x="270" y="40" width="270" height="106"/></clipPath>`+
      `</defs>`+
      shadow(106,162,72,6)+
      // Outer stainless Dewar shell & fiber insulation
      rect(38,68,136,88,steel,dark,9)+
      rect(47,71,118,80,"url(#p-insul)",trim,6)+
      rect(47,71,118,80,"url(#p-fiber)","none",6)+
      // Inner glass Dewar cup & thermally colored mixture
      rect(58,74,96,72,"#eaf5fc",trim,5)+
      `<g clip-path="url(#mxh-in)">`+
      `<rect x="56" y="92" width="100" height="56" fill="${liqCol}" opacity=".86"/>`+
      `<ellipse cx="106" cy="92" rx="47" ry="3.8" fill="${surfCol}" stroke="${dark}" stroke-opacity=".4" stroke-width=".9"/>`+
      swirl+
      // Stirrer shaft & blades
      `<rect x="104.4" y="64" width="3.2" height="68" fill="${steel}" stroke="${dark}" stroke-width=".85"/>`+
      drift("mix",0,`<path d="M90 128L122 134M90 134L122 128" stroke="${dark}" stroke-width="2.5" stroke-linecap="round"/>`)+
      `</g>`+
      rect(58,74,96,72,"url(#g-glass)",trim,5)+
      `<path d="M65 80V140M147 82V140" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".58"/>`+
      // Insulated lid with bolts, stirrer hub, and buret grommets
      rect(34,60,144,10,rim,dark,3)+bolt(43,65,.46)+bolt(169,65,.46)+
      `<rect x="98" y="54" width="16" height="7" rx="2" fill="url(#m-casing)" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="70" y="58" width="12" height="5" rx="1.5" fill="url(#g-rubber)" stroke="${dark}" stroke-width=".9"/>`+
      `<rect x="130" y="58" width="12" height="5" rx="1.5" fill="url(#g-rubber)" stroke="${dark}" stroke-width=".9"/>`+
      buret(76,a/100,"url(#m-liquid)",a>0?"feed1":null,"#229eea",0)+
      buret(136,(100-a)/100,"url(#g-liquid-amber)",a<100?"feed2":null,"#e37c36",9)+
      therm;
    const pPts=[...Array(51)].map((_,i)=>{const f=i/50;return [X(100*f),Y(b*f*(1-f))]});
    const pCurve="M"+pPts.map(([px,py],i)=>(i?"L":"")+px.toFixed(1)+" "+py.toFixed(1)).join("");
    const pArea=pCurve+`L540 ${y0.toFixed(1)}L270 ${y0.toFixed(1)}Z`;
    const xa=a/100,slope=b*(1-2*xa);
    const tanPath=`M270 ${Y(u+slope*(0-xa)).toFixed(1)}L540 ${Y(u+slope*(1-xa)).toFixed(1)}`;
    return rig+
      note(405,24,"B "+slot(b.toFixed(1),3,true)+" kJ/mol · C_P "+slot(c,3))+
      axes(270,40,146,540,"x₁","ΔH")+
      path(`M270 ${y0.toFixed(1)}H540`,"var(--axis)",1.4)+
      `<text class="axis" x="262" y="${(y0+5).toFixed(1)}" text-anchor="end" fill="var(--quiet)">0</text>`+
      `<g clip-path="url(#mxh-plot)">`+
      `<path d="${pArea}" fill="${b<0?"#e46b30":"#229eea"}" opacity=".14"/>`+
      path(tanPath,"#6b747b",1.4,"none",'stroke-dasharray="5 4"')+
      path(pCurve,blue,2.6)+`</g>`+
      mark(X(a),Y(u),5.5,v>0?red:blue)+
      signed(118,188,"ΔT "+fmt(v)+" K",v>0?red:blue,4)+
      note(405,188,"ΔH_mix "+slot(fmt(u),4,true)+" · ΔH₁ "+slot(fmt(w),4,true),blue);
  }
  case "nucleus":{
    // Induction-heated crucible of molten gold with floating spherical nucleus + wall-wetted spherical cap (radius ~ r*, angle θ) + ΔG(r) curves.
    const gv=1.16e9*a/1337,cTh=Math.cos(c*Math.PI/180),sTh=(2+cTh)*(1-cTh)**2/4;
    const dG=r=>4*Math.PI*10*b*r*r-(4/3)*Math.PI*(gv/1e8)*r*r*r;
    const X=r=>270+270*r/6,Y=g=>40+106*(80-g)/90,y0=Y(0);
    const hot=((300-a)/200).toFixed(2);
    // Scaled visual radius for both homogeneous sphere and heterogeneous cap (r* ranges 0.61–4.61 nm)
    const R=6.8+11.2*Math.min(1,Math.max(0,(u-.5)/4.2));
    const wallY=138,capX=134;
    const thRad=c*Math.PI/180,dx=R*Math.sin(thRad);
    const capShape=c>=178
      ?`<circle cx="${capX}" cy="${(wallY-R).toFixed(1)}" r="${R.toFixed(1)}" fill="url(#nuc-gold)" stroke="${dark}" stroke-width="1.2"/>`
      :`<path d="M${(capX-dx).toFixed(1)} ${wallY}A${R.toFixed(1)} ${R.toFixed(1)} 0 ${c>90?1:0} 1 ${(capX+dx).toFixed(1)} ${wallY}Z" fill="url(#nuc-gold)" stroke="${dark}" stroke-width="1.2"/>`;
    // Short contact-angle tangent tick at right triple-junction
    const tanLen=14,tx=capX+dx-tanLen*Math.cos(thRad),ty=wallY-tanLen*Math.sin(thRad);
    const angleGuide=c<178?`<path d="M${(capX+dx).toFixed(1)} ${wallY}L${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="#fff7d6" stroke-width="1.4" stroke-dasharray="2.5 2"/>`:"";
    const floatNuc=drift("melt",0,
      `<circle cx="84" cy="94" r="${R.toFixed(1)}" fill="url(#nuc-gold)" stroke="${dark}" stroke-width="1.2"/>`+
      `<circle cx="${(84-R*.3).toFixed(1)}" cy="${(94-R*.3).toFixed(1)}" r="${(R*.24).toFixed(1)}" fill="#fffce8" opacity=".75"/>`);
    // Induction coils wrapping crucible sides (4 turns) + copper power leads on left
    const coilLeads=`<path d="M22 68H40M22 128H40" fill="none" stroke="${dark}" stroke-width="4.4" stroke-linecap="round"/>`+
      `<path d="M22 68H40M22 128H40" fill="none" stroke="#e87938" stroke-width="2" stroke-linecap="round"/>`;
    const coils=coilLeads+many(4,i=>{
      const cy=68+i*20;
      return `<circle cx="43" cy="${cy}" r="6.2" fill="url(#p-hot)" stroke="${dark}" stroke-width="1.3"/>`+
        `<circle cx="41.5" cy="${cy-1.8}" r="1.7" fill="#ffe8c2" opacity=".75"/>`+
        `<circle cx="181" cy="${cy}" r="6.2" fill="url(#p-hot)" stroke="${dark}" stroke-width="1.3"/>`+
        `<circle cx="179.5" cy="${cy-1.8}" r="1.7" fill="#ffe8c2" opacity=".75"/>`;
    });
    const rig=`<defs>`+
      `<radialGradient id="nuc-gold" cx=".34" cy=".26" r=".76"><stop offset="0" stop-color="#fff8d6"/><stop offset=".42" stop-color="#f5c954"/><stop offset=".78" stop-color="#c6861c"/><stop offset="1" stop-color="#7a4c0a"/></radialGradient>`+
      `<clipPath id="nuc-melt"><rect x="61" y="62" width="102" height="76" rx="4"/></clipPath>`+
      `<clipPath id="nuc-plot"><rect x="270" y="40" width="270" height="106"/></clipPath>`+
      `</defs>`+
      shadow(112,162,78,6)+
      // Top digital temperature display showing T_m - ΔT
      glassware.meter(22,10,180,34,note(112,33,"T_m−ΔT "+slot(1337-a,4)+" K","#ffd694"))+
      // Ceramic crucible pedestal
      rect(44,148,136,10,rim,dark,3)+bolt(53,153,.46)+bolt(171,153,.46)+
      // Induction coils + refractory crucible walls
      coils+
      rect(50,52,124,96,"url(#m-casing)",dark,7)+
      rect(56,56,112,86,"url(#p-brick)",dark,4)+
      rect(61,62,102,76,"#5a2b18",dark,3)+
      // Molten gold pool + floating sphere + wall-wetted spherical cap
      `<g clip-path="url(#nuc-melt)">`+
      `<rect x="61" y="68" width="102" height="70" fill="url(#p-molten)" opacity="${(.8+.16*Number(hot)).toFixed(2)}"/>`+
      `<ellipse cx="112" cy="68" rx="50" ry="3.8" fill="#ffe4a6" stroke="#9e4314" stroke-width=".9"/>`+
      many(4,i=>drift("melt",i+2,`<circle cx="${74+i*24}" cy="${114-(i%2)*28}" r="1.8" fill="#fff1c4" opacity=".42"/>`))+
      `<path d="M61 137.5H163" stroke="#e4d0bc" stroke-width="1.2" opacity=".7"/>`+
      floatNuc+capShape+angleGuide+`</g>`+
      `<path d="M66 72V132" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".35"/>`;
    const homPath="M"+many(73,i=>{const r=6*i/72;return (i?"L":"")+[X(r),Y(dG(r))].map(q=>q.toFixed(1)).join(" ")});
    const hetPath="M"+many(73,i=>{const r=6*i/72;return (i?"L":"")+[X(r),Y(sTh*dG(r))].map(q=>q.toFixed(1)).join(" ")});
    return rig+
      note(405,24,"γ "+slot(b.toFixed(2),3)+" J/m² · θ "+slot(c,3)+"°")+
      axes(270,40,146,540,"nm","ΔG")+
      path(`M270 ${y0.toFixed(1)}H540`,"var(--axis)",1.3)+
      `<text class="axis" x="262" y="${(y0+5).toFixed(1)}" text-anchor="end" fill="var(--quiet)">0</text>`+
      `<g clip-path="url(#nuc-plot)">`+
      path(`M${X(u).toFixed(1)} 40V146`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"')+
      path(homPath,blue,2.6)+
      path(hetPath,red,2,"none",'stroke-dasharray="6 4"')+`</g>`+
      (v<=80?mark(X(u),Y(v),5.2,blue):"")+
      (w<=80?mark(X(u),Y(w),4.8,red):"")+
      note(118,188,"r* "+slot(fmt(u),4)+" nm",blue)+
      note(405,188,"ΔG* "+slot(fmt(v),4)+" / "+slot(fmt(w),4)+"×10⁻¹⁹ J",red);
  }
  case "immob":{
    // Packed enzyme-bead glass column + peristaltic pump (rotor = k_L) + magnified bead surface (film ~ 1/k_L, enzyme dots ~ V_max) + surface balance plot.
    const X=s=>270+270*s/50,Y=r=>146-106*Math.sqrt(Math.max(0,r)/2.2);
    // Column packed beads (3 cols x 6 rows)
    const colBeads=many(18,i=>{
      const bx=75+(i%3)*12+(Math.floor(i/3)%2?2:-2),by=46+Math.floor(i/3)*15.5;
      return glassware.bead(bx,by,5.1,"amber",.92);
    });
    // Peristaltic pump with 3 rotating rollers
    const pump=`<g transform="translate(36 122)">`+
      shadow(0,32,24,4)+
      rect(-20,16,40,10,rim,dark,2.5)+bolt(-14,21,.38)+bolt(14,21,.38)+
      `<circle r="21" fill="url(#m-panel)" stroke="${dark}" stroke-width="1.6"/>`+
      `<circle r="15.5" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.2"/>`+
      `<circle r="12.5" fill="none" stroke="#85d4f6" stroke-width="3.2" opacity=".82"/>`+
      `<g data-stream="rotor" data-kind="rotor">`+
      many(3,i=>`<g transform="rotate(${120*i})"><path d="M0 0V-10.5" stroke="${rim}" stroke-width="2.4"/><circle cy="-10.5" r="3.6" fill="${steel}" stroke="${dark}" stroke-width="1"/></g>`)+
      `</g><circle r="4.2" fill="${rim}" stroke="${dark}" stroke-width="1.1"/></g>`;
    // Tubing connecting pump -> bottom of column -> top exit
    const tubing=run("M14 134H22M36 101V90Q36 82 44 82H54V151H89V144M89 30V18H116",7)+
      stream("feed","M36 101V82H54V151H89V18H116",2.6,"#229eea",0,.45)+
      `<rect x="83.5" y="144" width="11" height="5" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="83.5" y="25" width="11" height="5" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/>`;
    // Glass packed column
    const col=`<defs>`+
      `<clipPath id="imm-col"><rect x="66" y="38" width="46" height="102" rx="4"/></clipPath>`+
      `<clipPath id="imm-plot"><rect x="270" y="40" width="270" height="106"/></clipPath>`+
      `</defs>`+
      shadow(89,158,34,5)+
      rect(64,34,50,108,"#eaf5fc",dark,5)+
      `<g clip-path="url(#imm-col)">`+
      `<rect x="64" y="36" width="50" height="106" fill="url(#m-liquid)" opacity=".36"/>`+
      stream("feed","M89 138V40",3.2,"#229eea",7,.4)+
      colBeads+`</g>`+
      rect(66,36,46,104,"url(#g-glass)","none",4)+
      `<path d="M72 42V134M106 44V134" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".58"/>`+
      rect(62,30,54,8,rim,dark,2)+bolt(68,34,.38)+bolt(110,34,.38)+
      rect(62,138,54,8,rim,dark,2)+bolt(68,142,.38)+bolt(110,142,.38);
    // Magnified bead surface inside loupe: liquid film thickness ~ 1/k_L, enzyme dots ~ V_max, substrate ~ S0 & Ss
    const filmW=5+27*(5/a),beadR=56,beadCx=114,beadCy=92;
    const nEnz=Math.max(2,Math.min(12,Math.round(1+c*5.5)));
    const enzDots=many(nEnz,i=>{
      const ang=(-.54+1.08*(i+.5)/nEnz);
      const ex=beadCx+(beadR+1.5)*Math.cos(ang),ey=beadCy+(beadR+1.5)*Math.sin(ang);
      return glassware.bead(ex,ey,2.7,"cell");
    });
    const nBulk=Math.max(2,Math.min(9,Math.round(1+8*b/50)));
    const bulkSubs=many(nBulk,i=>{
      const sy=60+((i*17+7)%64);
      const edgeX=beadCx+beadR+filmW+4,span=Math.max(6,220-edgeX);
      const sx=Math.min(221,edgeX+((i*13)%Math.round(span)));
      return drift("sub",i,glassware.bead(sx,sy,2.4,"blue",.92));
    });
    const nSurf=Math.max(0,Math.min(5,Math.round(5*u/b)));
    const surfSubs=many(nSurf,i=>{
      const ang=(-.38+.76*(i+.5)/Math.max(1,nSurf));
      const sx=beadCx+(beadR+Math.min(filmW*.55,8))*Math.cos(ang),sy=beadCy+(beadR+Math.min(filmW*.55,8))*Math.sin(ang);
      return drift("diff",i+10,glassware.bead(sx,sy,2.2,"blue",.85));
    });
    const loupeInside=`<rect x="136" y="44" width="96" height="96" fill="#e6f5fd"/>`+
      // Liquid film halo around bead surface (outer radius = beadR + filmW)
      `<circle cx="${beadCx}" cy="${beadCy}" r="${(beadR+filmW).toFixed(1)}" fill="#65d4f8" fill-opacity=".35" stroke="#1b7fc4" stroke-width="1.2" stroke-dasharray="3.5 3"/>`+
      stream("diff",`M${(beadCx+beadR+filmW+4).toFixed(1)} 92H${(beadCx+beadR+3).toFixed(1)}`,2,"#1885d2",0,.5)+
      // Solid enzyme support bead
      `<circle cx="${beadCx}" cy="${beadCy}" r="${beadR}" fill="url(#g-sediment)" stroke="${dark}" stroke-width="1.5"/>`+
      enzDots+surfSubs+bulkSubs;
    const loupe=glassware.loupe(184,92,45,loupeInside,112,88,"g-imm");
    const mmCurve="M"+many(61,i=>{const s=50*i/60;return (i?"L":"")+[X(s),Y(c*s/(2+s))].map(q=>q.toFixed(1)).join(" ")});
    const mtCurve="M"+many(41,i=>{const s=b*i/40;return (i?"L":"")+[X(s),Y((a/1000)*(b-s))].map(q=>q.toFixed(1)).join(" ")});
    const rIdeal=c*b/(2+b);
    return tubing+pump+col+loupe+
      note(405,24,"k_L "+slot(a,3)+" µm/s · V_max "+slot(c.toFixed(2),3))+
      axes(270,40,146,540,"mM","√v")+
      `<g clip-path="url(#imm-plot)">`+
      path(`M${X(u).toFixed(1)} ${Y(v).toFixed(1)}V146`,"#6b747b",1.2,"none",'stroke-dasharray="4 4"')+
      path(mmCurve,blue,2.6)+
      path(mtCurve,red,2.1)+`</g>`+
      `<circle cx="${X(b).toFixed(1)}" cy="${Y(rIdeal).toFixed(1)}" r="4" fill="var(--sheet)" stroke="${blue}" stroke-width="1.9"/>`+
      mark(X(u),Y(v),5.5,red)+
      note(118,188,"S_s "+slot(fmt(u),4)+" mM",blue)+
      note(405,188,"r "+slot(fmt(v),4)+" · η "+slot(fmt(w),4)+"%",red);
  }
  // ---- plant set ----
  case "virial":{
    // Insulated 200 K cryostat bath housing thick-walled high-pressure gas cell, N2/CH4 cylinders + valves, pressure gauge (P), and phi1/phi2 vs P curves.
    const y1=b/100,del=2*c+140.2;
    const phi1=P=>Math.exp(P/(83.14462618*200)*(-35.2+(1-y1)**2*del));
    const phi2=P=>Math.exp(P/(83.14462618*200)*(-105+y1*y1*del));
    const X=P=>270+270*P/50,Y=p=>146-106*(p-.58)/.66;
    // Molecules in the sight window: total count scales with P, N2/CH4 split matches y1.
    const nTot=Math.max(4,Math.min(22,Math.round(3+a*.38)));
    const n1=Math.round(nTot*y1);
    const mols=many(nTot,i=>{
      const cols=nTot<=6?3:nTot<=12?4:5,rows=Math.ceil(nTot/cols);
      const r=Math.floor(i/cols),k=i%cols,inRow=r===rows-1?nTot-r*cols:cols;
      const jx=(((i*37)%7)-3)*1.1,jy=(((i*53)%7)-3)*1.0;
      const mx=94+((k+.5)/inRow)*56+jx,my=80+((r+.5)/rows)*48+jy;
      const ang=((i*43)%6-2.5)*22;
      const isN2=i<n1;
      const body=isN2
        ?`<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${ang})">`+
          `<path d="M-2.7 0H2.7" stroke="${dark}" stroke-width="1.8"/>`+
          glassware.bead(-2.7,0,2.6,"blue")+glassware.bead(2.7,0,2.6,"blue")+`</g>`
        :`<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${ang})">`+
          glassware.bead(-3,-2.2,1.6,"ink")+glassware.bead(3,-2.2,1.6,"ink")+
          glassware.bead(-3,2.2,1.6,"ink")+glassware.bead(3,2.2,1.6,"ink")+
          glassware.bead(0,0,2.8,"amber")+`</g>`;
      return drift("gas",i,body);
    });
    // Left twin gas cylinders (N2 blue band, CH4 amber band) feeding manifold into cell.
    const cyl=(x,band)=>
      `<rect x="${x-9}" y="82" width="18" height="68" rx="6" fill="${steel}" stroke="${dark}" stroke-width="1.4"/>`+
      `<path d="M${x-9} 90A9 9 0 0 1 ${x+9} 90" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>`+
      `<rect x="${x-8.2}" y="102" width="16.4" height="10" fill="${band}" opacity=".88"/>`+
      `<rect x="${x-3.5}" y="72" width="7" height="11" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`+
      `<path d="M${x-6} 72H${x+6}" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>`+
      `<rect x="${x-10}" y="147" width="20" height="5" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`;
    const rig=`<defs><clipPath id="vir-win"><rect x="90" y="76" width="64" height="56" rx="6"/></clipPath>`+
      `<linearGradient id="vir-cryo" x2="0" y2="1"><stop offset="0" stop-color="#e3f4fd"/><stop offset="1" stop-color="#9ad8f8"/></linearGradient></defs>`+
      shadow(120,162,108,6)+
      // Feed pipes from N2 and CH4 cylinders to top manifold into high-pressure cell
      run("M20 72V22H122V56",6.5)+run("M46 72V34H122",6.5)+
      (b>0?stream("n2","M20 72V22H122V56",2.6,"#1885d6",0,.55):"")+
      (b<100?stream("ch4","M46 72V34H122",2.6,"#de6a28",9,.55):"")+
      // Compact inline shutoff valves on N2 and CH4 lines
      `<circle cx="72" cy="22" r="4.8" fill="${rim}" stroke="${dark}" stroke-width="1.1"/><path d="M72 13v4M67 13h10" stroke="${blue}" stroke-width="1.8" stroke-linecap="round"/>`+
      `<circle cx="72" cy="34" r="4.8" fill="${rim}" stroke="${dark}" stroke-width="1.1"/><path d="M72 26v4M67 26h10" stroke="${red}" stroke-width="1.8" stroke-linecap="round"/>`+
      cyl(20,blue)+cyl(46,red)+
      // Side pressure line and gauge reading P (0–50 bar)
      run("M170 76H214V64",6.5)+gauge(214,48,a/50,.72)+
      // Outer insulated 200 K cryostat vessel
      rect(62,56,120,98,steel,dark,8)+
      rect(68,61,108,87,"url(#p-insul)",trim,5)+
      rect(68,61,108,87,"url(#p-fiber)","none",5)+
      // Cold bath interior around the gas cell
      plant.rct(75,66,94,76,"url(#vir-cryo)",trim,4,1.1)+
      `<path d="M76 74Q98 71 122 74T168 74" fill="none" stroke="#fff" stroke-width="1.6" opacity=".72"/>`+
      // Thick-walled metal high-pressure cell submerged in cryostat
      rect(81,68,82,72,steel,dark,5)+rect(81,68,82,72,"url(#m-hatch)",dark,5)+
      bolt(86,73,.4)+bolt(158,73,.4)+bolt(86,135,.4)+bolt(158,135,.4)+
      // High-pressure sapphire observation window with molecules
      `<rect x="90" y="76" width="64" height="56" rx="6" fill="#edf7fe" stroke="${dark}" stroke-width="1.4"/>`+
      `<g clip-path="url(#vir-win)">${mols}</g>`+
      `<rect x="90" y="76" width="64" height="56" rx="6" fill="url(#m-clear)" stroke="${trim}" stroke-width="1"/>`+
      `<path d="M97 82v44M147 84v40" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".62"/>`+
      // Top cryostat flange lid & central feed gland
      rect(58,50,128,9,rim,dark,2.5)+bolt(66,54.5,.45)+bolt(178,54.5,.45)+
      rect(114,44,16,13,steel,dark,2)+
      `<circle cx="20" cy="107" r="2.2" fill="#fff"/><circle cx="46" cy="107" r="2.2" fill="#fff"/>`;
    // Single centered text with colored tspans so phi1 (blue) and phi2 (orange) match their curves without shifting width.
    const phiRead=`<text x="405" y="188" text-anchor="middle"><tspan fill="${blue}">φ₁ ${slot(u.toFixed(3),4)}</tspan><tspan fill="${ink}"> · </tspan><tspan fill="${red}">φ₂ ${slot(v.toFixed(3),4)}</tspan></text>`;
    return rig+
      note(405,24,"y₁ "+slot(b,3)+"% · B₁₂ "+slot(c,3,true)+" cm³/mol")+
      axes(270,40,146,540,"bar","φ")+
      // Ideal gas reference line phi = 1 at fixed height
      path(`M270 ${Y(1).toFixed(1)}H540`,"#6b747b",1.4,"none",'stroke-dasharray="6 5"')+
      `<text class="axis" x="262" y="${(Y(1)+5).toFixed(1)}" text-anchor="end" fill="var(--quiet)">1</text>`+
      path(`M${X(a).toFixed(1)} 40V146`,"var(--grid)",1.1,"none",'stroke-dasharray="3 3"')+
      curve(60,s=>[X(50*s),Y(phi1(50*s))],blue)+
      curve(60,s=>[X(50*s),Y(phi2(50*s))],red)+
      mark(X(a),Y(u),5.5,blue)+mark(X(a),Y(v),5.5,red)+
      note(118,188,"f₁ "+slot(w.toFixed(2),4)+" bar",blue)+phiRead;
  }
  case "msmpr":{
    // Jacketed draft-tube crystallizer (crystal size scales with G*tau) discharging onto a sieve (mesh scales with c, retained pile scales with w) + z^3 e^-z mass distribution.
    const gt=v,X=L=>270+270*L/1500,Y=val=>146-106*val/1.46;
    const fz=L=>{const z=L/gt;return z*z*z*Math.exp(-z)};
    // Dense sampling around the peak 3*G*tau and sieve opening c so narrow peaks (G*tau=10) never clip.
    const rawPts=new Set([0,1500,c]);
    for(let i=0;i<=120;i++)rawPts.add(1500*i/120);
    for(const m of [.5,1,1.5,2,2.5,3,3.5,4,5,6]){const L=m*gt;if(L>0&&L<1500)rawPts.add(L)}
    const Ls=[...rawPts].sort((p,q)=>p-q);
    const fullPath="M"+Ls.map((L,i)=>(i?"L":"")+X(L).toFixed(1)+" "+Y(fz(L)).toFixed(1)).join("");
    const rightLs=Ls.filter(L=>L>=c);
    const shadePath=`M${X(c).toFixed(1)} 146`+rightLs.map(L=>`L${X(L).toFixed(1)} ${Y(fz(L)).toFixed(1)}`).join("")+`L540 146Z`;
    // Faceted crystal polygon with specular facet highlight.
    const crys=(x,y,r,ang=0,fill="#d9f2ff")=>
      `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang})">`+
      `<polygon points="0,${(-r).toFixed(1)} ${(r*.76).toFixed(1)},0 0,${r.toFixed(1)} ${(-r*.76).toFixed(1)},0" fill="${fill}" stroke="${dark}" stroke-width=".85"/>`+
      (r>2.6?`<path d="M0 ${(-r*.62).toFixed(1)}L${(-r*.38).toFixed(1)} 0" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".82"/>`:"")+`</g>`;
    // Crystal radius inside vessel scales clearly with G*tau (10..600 um).
    const cRad=1.4+4.7*Math.pow((gt-10)/590,.46);
    const spots=[[52,72],[64,88],[54,106],[62,122],[82,78],[92,96],[84,114],[94,126],[112,74],[122,90],[114,108],[122,122],[74,132],[102,132]];
    const vesselCrys=many(spots.length,i=>{
      const [sx,sy]=spots[i],sz=cRad*(.7+((i*37)%5)*.14);
      return drift("crys",i,crys(sx,sy,sz,(i*29)%60-30,i%3?"#e2f5ff":"#b2e2fc"));
    });
    // Sieve on right (x=156..232): mesh aperture spacing scales with c (50..500 um), retained pile scales with w (%).
    const meshStep=3.8+6.8*(c-50)/450;
    const nMesh=Math.max(4,Math.floor(62/meshStep));
    const meshLines=many(nMesh,i=>{
      const mx=163+i*(62/(nMesh-1));
      return `<path d="M${mx.toFixed(1)} 117v8" stroke="${dark}" stroke-width="1"/>`;
    });
    const retFrac=Math.max(0,Math.min(1,w/100));
    const pileH=24*retFrac,nRet=Math.round(14*retFrac),nPass=Math.round(10*(1-retFrac));
    const retCrys=many(nRet,i=>{
      const col=i%5,row=Math.floor(i/5);
      const px=171+col*11.5+(row%2?4:0),py=113-row*5.8;
      return crys(px,py,Math.min(5,cRad*.92),(i*41)%50-25,"#c2eaff");
    });
    const passCrys=many(nPass,i=>{
      const px=168+(i%5)*13+((i*7)%3),py=146-Math.floor(i/5)*5;
      return crys(px,py,Math.max(1.4,cRad*.48),(i*31)%40-20,"#eaf7ff");
    });
    const rig=`<defs><clipPath id="msm-in"><path d="M44 50H132V122L98 144H78L44 122Z"/></clipPath></defs>`+
      shadow(88,162,64,6)+shadow(194,162,42,5)+
      // Feed pipe (left) and slurry discharge pipe to sieve (right)
      run("M8 62H40",7.5)+stream("feed","M10 62H38",3.2,"#2196e3",0,.55)+flange(28,62,.5)+
      run("M88 144V152H144V82H194V96",7)+stream("out","M88 144V152H144V82H194V96",3,"#38a5e8",6,.5)+
      // Crystallizer feet + cooling jacket shell
      foot(56,142)+foot(120,142)+
      `<path d="M36 52H140V124L104 148H72L36 124Z" fill="#d8edf9" stroke="${dark}" stroke-width="1.5"/>`+
      `<rect x="30" y="114" width="7" height="6" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="139" y="64" width="7" height="6" rx="1.5" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      // Inner vessel & mother liquor
      `<path d="M44 50H132V122L98 144H78L44 122Z" fill="#ebf6fd" stroke="${trim}" stroke-width="1.1"/>`+
      `<g clip-path="url(#msm-in)">`+
      `<rect x="44" y="64" width="88" height="82" fill="url(#m-liquid)" opacity=".54"/>`+
      `<ellipse cx="88" cy="64" rx="44" ry="3.8" fill="#8adbf9" stroke="#1b66a0" stroke-width=".9"/>`+
      // Draft tube walls & circulation streams (down inside tube, up outside annulus)
      stream("circ","M88 70V124M68 124V72M108 124V72",2.2,"#68c9f5",4,.35)+
      `<rect x="70" y="70" width="4" height="52" rx="1" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="102" y="70" width="4" height="52" rx="1" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      // Agitator shaft and pitched propeller inside draft tube
      `<rect x="86.3" y="42" width="3.4" height="74" fill="${steel}" stroke="${dark}" stroke-width=".9"/>`+
      `<path d="M76 112L88 115L100 112L99 118L88 115L77 118Z" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`+
      vesselCrys+`</g>`+
      `<path d="M44 50H132V122L98 144H78L44 122Z" fill="url(#m-clear)" stroke="${trim}" stroke-width="1.1"/>`+
      `<path d="M50 58V118M126 58V118" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`+
      // Top bolted headplate & drive motor
      rect(34,42,108,10,steel,dark,3)+bolt(43,47,.44)+bolt(66,47,.44)+bolt(110,47,.44)+bolt(133,47,.44)+
      part("drive",88,33,.46)+
      // Sieve stack: retained crystal mound on mesh + bottom fines pan
      rect(158,125,72,27,steel,dark,4)+rect(163,128,62,21,"#edf6fc",trim,2)+passCrys+
      rect(156,115,76,11,rim,dark,2)+`<rect x="163" y="117" width="62" height="7" fill="#d9e7f2" stroke="${dark}" stroke-width=".9"/>`+
      meshLines+`<path d="M163 120.5H225" stroke="${dark}" stroke-width="1"/>`+
      // Side walls above mesh holding retained crystals
      `<path d="M158 96V115M230 96V115" stroke="${dark}" stroke-width="3.2" stroke-linecap="round"/>`+
      `<path d="M158 96V115M230 96V115" stroke="#c8dce9" stroke-width="1.4" stroke-linecap="round"/>`+
      (pileH>1?`<path d="M162 115Q194 ${(114-pileH).toFixed(1)} 226 115Z" fill="#b4e2fa" stroke="#1b66a0" stroke-width="1" opacity=".65"/>`:"")+
      retCrys+`<path d="M194 96v14" stroke="#38a5e8" stroke-width="2.2" stroke-dasharray="3 3"/>`;
    const peakMark=u<=1500
      ?path(`M${X(u).toFixed(1)} ${Y(27*Math.exp(-3)).toFixed(1)}V146`,"var(--grid)",1.1,"none",'stroke-dasharray="3 3"')+
        mark(X(u),Y(27*Math.exp(-3)),5.5,blue)
      :arrow(520,Y(fz(1410)),536,Y(fz(1500)),blue,2.2);
    return rig+
      note(405,24,"τ "+slot(a,3)+" min · G "+slot(b.toFixed(1),2)+" µm/min")+
      axes(270,40,146,540,"µm","w")+
      `<path d="${shadePath}" fill="#229eea" opacity=".24"/>`+
      path(`M${X(c).toFixed(1)} 40V146`,red,1.5,"none",'stroke-dasharray="5 4"')+
      path(fullPath,blue,2.6)+peakMark+mark(X(c),Y(fz(c)),4.8,red)+
      note(118,188,"Sieve 위 "+slot(fmt(w),5)+"%",red)+
      note(405,188,"L_D "+slot(fmt(u),5)+" · mean "+slot(fmt(v),4)+" µm",blue);
  }
  case "zone":{
    // Quartz tube with 10*l ingot, moving RF heater coil + molten zone (at x/l = a), solidified impurity shading, lead-screw rail + stepper motor, and C_s vs x/l (sqrt scale 0–500 ppm).
    const X=z=>270+27*z,Y=C=>146-106*Math.sqrt(Math.max(0,C)/500);
    const barL=30,barW=180,zoneW=20,barY=74,barH=24;
    // Molten zone center tracks a = x/l across [0..10] inside the 10*l rod.
    const zx=barL+a*(barW/10),zL=Math.max(barL,zx-zoneW/2),zR=Math.min(barL+barW,zx+zoneW/2);
    // Impurity shading: clean bright silver-blue at low C, dark murky slate at high C (strong contrast at default C0=100).
    const impCol=C=>{
      const q=Math.max(0,Math.min(1,Math.pow(C/500,.38)));
      const mix=(p,r,t)=>Math.round(p+(r-p)*t);
      return `rgb(${mix(244,54,q)} ${mix(250,72,q)} ${mix(255,92,q)})`;
    };
    const solidGrad=`<linearGradient id="zn-sol" gradientUnits="userSpaceOnUse" x1="${barL}" x2="${zL.toFixed(1)}">`+
      many(13,i=>{
        const f=i/12,pos=a*f,cs=c*(1-(1-b)*Math.exp(-b*pos));
        return `<stop offset="${f.toFixed(3)}" stop-color="${impCol(cs)}"/>`;
      })+`</linearGradient>`;
    const rawCol=impCol(c);
    // Subtle impurity speckles inside raw region (density rises with C0) and molten zone.
    const nRaw=Math.max(2,Math.min(14,Math.round(2+c/40)));
    const rawDots=many(nRaw,i=>{
      const dx=zR+5+((i*37)%100)/100*Math.max(0,barL+barW-zR-10);
      const dy=barY+5+((i*23)%15);
      return dx<barL+barW-3?`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="1.4" fill="#1e3142" opacity=".55"/>`:"";
    });
    const meltDots=many(5,i=>drift("melt",i,`<circle cx="${(zL+3+((i*5.2)%Math.max(4,zR-zL-6))).toFixed(1)}" cy="${barY+6+(i%3)*6}" r="1.5" fill="#fff2d2" opacity=".84"/>`));
    // Split RF induction heater coil (back loops behind quartz tube + top/bottom copper rings) so the glowing orange molten zone stays clearly visible.
    const coilX=Math.max(barL+10,Math.min(barL+barW-10,zx));
    const rfBack=
      `<rect x="${(coilX-10).toFixed(1)}" y="114" width="20" height="24" rx="2" fill="url(#m-casing)" stroke="${dark}" stroke-width="1.2"/>`+
      bolt(coilX,126,.4)+
      many(4,i=>{
        const cx=coilX-9+i*6;
        return `<rect x="${(cx-2).toFixed(1)}" y="55" width="4" height="62" rx="2" fill="#8b3414" stroke="${dark}" stroke-width=".9"/>`;
      });
    const rfFront=
      `<rect x="${(coilX-13).toFixed(1)}" y="56" width="26" height="60" rx="5" fill="#ff9840" opacity=".16"/>`+
      // Top and bottom copper coil caps framing the glowing molten zone without covering the ingot center
      many(4,i=>{
        const cx=coilX-9+i*6;
        return `<rect x="${(cx-2.1).toFixed(1)}" y="55" width="4.2" height="15" rx="2" fill="url(#p-hot-v)" stroke="${dark}" stroke-width=".95"/>`+
          `<rect x="${(cx-2.1).toFixed(1)}" y="102" width="4.2" height="15" rx="2" fill="url(#p-hot-v)" stroke="${dark}" stroke-width=".95"/>`;
      })+
      `<rect x="${(coilX-13).toFixed(1)}" y="48" width="26" height="7" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`+
      (a<9.6?arrow(coilX+16,41,Math.min(224,coilX+36),41,red,2):"");
    const rig=`<defs>${solidGrad}</defs>`+
      shadow(120,162,108,5)+
      // Support end brackets holding quartz tube + lead-screw rail + right stepper motor
      rect(14,58,10,88,steel,dark,2)+rect(216,58,10,88,steel,dark,2)+
      rect(10,144,220,11,rim,dark,2.5)+bolt(20,149.5,.45)+bolt(220,149.5,.45)+
      // Lead screw + right drive motor
      `<rect x="24" y="129" width="192" height="5" rx="1.5" fill="${rim}" stroke="${dark}" stroke-width="1"/>`+
      many(15,i=>`<path d="M${30+i*12.5} 129l2.5 5" stroke="${trim}" stroke-width=".9"/>`)+
      rect(224,118,16,24,"url(#m-casing)",dark,2.5)+
      `<path d="M227 123h10M227 129h10M227 135h10" stroke="#87acbf" stroke-width="1.3"/>`+
      rfBack+
      // Quartz tube body (back glass)
      `<rect x="22" y="64" width="196" height="44" rx="5" fill="#edf7fd" stroke="${dark}" stroke-width="1.4"/>`+
      // Ingot rod: solidified purified zone (left), molten zone (orange), unrefined feed (right)
      (zL>barL?`<rect x="${barL}" y="${barY}" width="${(zL-barL).toFixed(1)}" height="${barH}" fill="url(#zn-sol)"/>`:"")+
      (zR<barL+barW?`<rect x="${zR.toFixed(1)}" y="${barY}" width="${(barL+barW-zR).toFixed(1)}" height="${barH}" fill="${rawCol}"/>`:"")+
      rawDots+
      `<rect x="${zL.toFixed(1)}" y="${barY}" width="${(zR-zL).toFixed(1)}" height="${barH}" fill="url(#p-molten)"/>`+
      meltDots+
      `<rect x="${barL}" y="${barY}" width="${barW}" height="${barH}" rx="2" fill="none" stroke="${dark}" stroke-width="1.3"/>`+
      // Front quartz glass reflection + end seals
      `<rect x="22" y="64" width="196" height="44" rx="5" fill="url(#p-glass-v)" stroke="${dark}" stroke-width="1.4"/>`+
      `<path d="M28 70H212" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".68"/>`+
      rect(20,61,7,50,rim,dark,1.5)+rect(213,61,7,50,rim,dark,1.5)+
      rfFront;
    return rig+
      note(405,24,"k "+slot(b.toFixed(2),3)+" · C₀ "+slot(c,3)+" ppm")+
      axes(270,40,146,540,"x/l","ppm")+
      // Reference grid at 100 ppm on sqrt(0..500) scale + dashed C0 line
      path(`M270 ${Y(100).toFixed(1)}H540`,"var(--grid)",1,"none",'stroke-dasharray="2 4"')+
      path(`M270 ${Y(c).toFixed(1)}H540`,"#6b747b",1.4,"none",'stroke-dasharray="6 5"')+
      path(`M${X(a).toFixed(1)} 40V146`,"var(--grid)",1.1,"none",'stroke-dasharray="3 3"')+
      curve(80,s=>{const z=10*s;return [X(z),Y(c*(1-(1-b)*Math.exp(-b*z)))]},blue)+
      mark(X(a),Y(u),5.5,red)+
      note(118,188,"C_L "+slot(Math.round(v),4)+" ppm",red)+
      note(405,188,"C_s "+slot(u.toFixed(1),4)+" ppm · 제거 "+slot(w.toFixed(1),3)+"%",blue);
  }
  case "sterile":{
    // Jacketed industrial steam-sterilized fermenter (size scales with V^(1/3), safety valve, temperature meter, spore count = c) + log10(N) vs time line (0–60 min, -4..17 fixed).
    const logN0=6+c+Math.log10(b),slope=w/Math.LN10;
    const X=t=>270+270*t/60,Y=lg=>146-106*(lg+4)/21;
    const hot=(a-112)/18;
    // Tank dimensions scale linearly with V^(1/3) across 1..200 m^3; shifted right so top gauge stays clear of the temperature readout at 200 m^3.
    const vFrac=(Math.cbrt(b)-1)/(Math.cbrt(200)-1);
    const tw=54+48*vFrac,th=62+38*vFrac,cx=138,botY=150,topY=botY-th,L=cx-tw/2,R=cx+tw/2;
    const ry=Math.max(8,tw*.13),pad=9,inL=L+pad,inW=tw-2*pad,inTop=topY+ry+2,inH=th-2*ry-4;
    const nSpore=Math.round(3+(c-3)*3);
    const spores=many(nSpore,i=>{
      const cols=Math.min(5,Math.max(3,Math.round(inW/15))),rows=Math.ceil(nSpore/cols);
      const r=Math.floor(i/cols),k=i%cols,inRow=r===rows-1?nSpore-r*cols:cols;
      const sx=inL+4+((k+.5)/inRow)*(inW-8),sy=inTop+inH*.28+((r+.5)/rows)*(inH*.64);
      const ang=((i*47)%5-2)*20;
      return drift("spore",i,`<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="2.6" ry="1.6" fill="url(#g-bead-cell)" stroke="${dark}" stroke-width=".6" transform="rotate(${ang} ${sx.toFixed(1)} ${sy.toFixed(1)})"/>`);
    });
    // Steam supply pipe with pneumatic valve from left entering bottom jacket; safety relief valve on top head.
    const stmY=botY-18,jTop=topY+ry+6,jH=th-2*ry-10;
    const prvX=cx+tw*.26,prvY=topY+2;
    const safetyValve=
      `<rect x="${(prvX-3).toFixed(1)}" y="${(prvY-14).toFixed(1)}" width="6" height="15" rx="1" fill="${steel}" stroke="${dark}" stroke-width="1"/>`+
      `<rect x="${(prvX-5.5).toFixed(1)}" y="${(prvY-20).toFixed(1)}" width="11" height="7" rx="1.5" fill="url(#m-amber)" stroke="${dark}" stroke-width="1"/>`+
      `<path d="M${(prvX+3).toFixed(1)} ${(prvY-9).toFixed(1)}h8v5" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>`;
    const tempMeter=glassware.meter(8,10,96,32,note(56,32,slot(a,3)+" °C","#f7fcff"));
    const rig=`<defs><clipPath id="st-in"><rect x="${inL.toFixed(1)}" y="${inTop.toFixed(1)}" width="${inW.toFixed(1)}" height="${inH.toFixed(1)}" rx="4"/></clipPath></defs>`+
      shadow(cx,163,tw*.66+12,6)+
      // Steam header, control valve, condensate return stub
      run(`M8 ${stmY}H${(L-2).toFixed(1)}`,7)+
      stream("steam",`M10 ${stmY}H${(L-3).toFixed(1)}`,3.2,"#e87032",0,.55)+
      plant.valve(Math.min(46,L-22),stmY,.56,true)+
      run(`M${(R+2).toFixed(1)} ${stmY+4}H${(R+16).toFixed(1)}`,5.5)+
      // Vessel legs
      part("foot",cx-tw*.3,botY-2,Math.min(.62,.42+vFrac*.2))+part("foot",cx+tw*.3,botY-2,Math.min(.62,.42+vFrac*.2))+
      // Outer steam jacket shell (warmth intensifies with T)
      `<rect x="${(L-4).toFixed(1)}" y="${jTop.toFixed(1)}" width="${(tw+8).toFixed(1)}" height="${jH.toFixed(1)}" rx="6" fill="#f7dfd2" stroke="${dark}" stroke-width="1.3"/>`+
      `<rect x="${(L-4).toFixed(1)}" y="${jTop.toFixed(1)}" width="${(tw+8).toFixed(1)}" height="${jH.toFixed(1)}" rx="6" fill="url(#p-hot)" opacity="${(.22+.55*hot).toFixed(2)}"/>`+
      // Main dished-head stainless fermenter body
      `<path d="M${L.toFixed(1)} ${(topY+ry).toFixed(1)}A${(tw/2).toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${R.toFixed(1)} ${(topY+ry).toFixed(1)}V${(botY-ry).toFixed(1)}A${(tw/2).toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${L.toFixed(1)} ${(botY-ry).toFixed(1)}Z" fill="${steel}" stroke="${dark}" stroke-width="1.6"/>`+
      // Cutaway medium window + broth + thermal glow + spores
      plant.rct(inL,inTop,inW,inH,"#eef7fc",trim,4,1)+
      `<g clip-path="url(#st-in)">`+
      `<rect x="${inL.toFixed(1)}" y="${(inTop+inH*.18).toFixed(1)}" width="${inW.toFixed(1)}" height="${(inH*.84).toFixed(1)}" fill="url(#g-liquid-broth)" opacity=".82"/>`+
      `<rect x="${inL.toFixed(1)}" y="${(inTop+inH*.18).toFixed(1)}" width="${inW.toFixed(1)}" height="${(inH*.84).toFixed(1)}" fill="#e86c30" opacity="${(.06+.24*hot).toFixed(2)}"/>`+
      `<ellipse cx="${cx}" cy="${(inTop+inH*.18).toFixed(1)}" rx="${(inW/2-.8).toFixed(1)}" ry="3.2" fill="#f2e4bd" stroke="#8a7445" stroke-width=".8"/>`+
      spores+`</g>`+
      plant.rct(inL,inTop,inW,inH,"url(#m-clear)",trim,4,1)+
      `<path d="M${(inL+5).toFixed(1)} ${(inTop+5).toFixed(1)}V${(inTop+inH-5).toFixed(1)}" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`+
      // Upper and lower girth flanges
      plant.rct(L-3,topY+ry-2,tw+6,5,rim,dark,1.5,1.1)+bolt(L+3,topY+ry+.5,.38)+bolt(R-3,topY+ry+.5,.38)+
      plant.rct(L-3,botY-ry-3,tw+6,5,rim,dark,1.5,1.1)+bolt(L+3,botY-ry-.5,.38)+bolt(R-3,botY-ry-.5,.38)+
      // Safety valve + top pressure gauge (clear of meter even at V=200) + fixed digital temperature display
      safetyValve+gauge(cx-tw*.18,topY-12,Math.min(1,.25+.65*hot),.46)+tempMeter;
    const tEnd=Math.min(60,u),yEnd=u<=60?-3:logN0-slope*60;
    const lineSvg=path(`M270 ${Y(logN0).toFixed(1)}L${X(tEnd).toFixed(1)} ${Y(yEnd).toFixed(1)}`,blue,2.7);
    const endSvg=u<=60
      ?path(`M${X(u).toFixed(1)} ${Y(-3).toFixed(1)}V146`,red,1.2,"none",'stroke-dasharray="3 3"')+
        mark(X(u),Y(-3),5.5,red)
      :arrow(518,Y(logN0-slope*55.2),536,Y(logN0-slope*59.1),blue,2.4);
    return rig+
      note(405,24,"V "+slot(b,3)+" m³ · log c "+slot(c.toFixed(1),2))+
      axes(270,40,146,540,"min","log N")+
      // Reference log N = 0 hairline and target log N = -3 dashed line
      path(`M270 ${Y(0).toFixed(1)}H540`,"var(--grid)",1,"none",'stroke-dasharray="2 4"')+
      path(`M270 ${Y(-3).toFixed(1)}H540`,red,1.4,"none",'stroke-dasharray="6 4"')+
      `<text class="axis" x="262" y="${(Y(-3)+5).toFixed(1)}" text-anchor="end" fill="${red}">−3</text>`+
      lineSvg+mark(270,Y(logN0),4,blue)+endSvg+
      note(118,188,"t "+slot(u.toFixed(1),4)+" min",red)+
      note(405,188,"∇ "+slot(v.toFixed(2),4)+" · k "+slot(w.toFixed(2),4)+" min⁻¹",blue);
  }
  case "scaleup":{
    // Geometrically similar small glass lab fermenter + large steel plant fermenter (size scales with D2/D1, rotors spin at N1 and u) + N2 vs D2/D1 curves (0–520 rpm fixed).
    const X=r=>270+270*(r-2)/18,Y=N=>146-106*N/520;
    const pv=r=>b/r**(2/3),tip=r=>b/r;
    // Perspective-foreshortened 6-blade Rushton turbine rotating around the vertical shaft.
    const impeller=(cx,iy,rad,key)=>{
      const blades=many(6,i=>`<rect x="${(rad*.32).toFixed(1)}" y="-2.4" width="${(rad*.68).toFixed(1)}" height="4.8" rx="1" fill="${steel}" stroke="${dark}" stroke-width=".95" transform="rotate(${60*i})"/>`);
      return `<g transform="translate(${cx.toFixed(1)} ${iy.toFixed(1)}) scale(1 .38)">`+
        `<g data-stream="${key}" data-kind="rotor">`+
        `<circle r="${(rad*.58).toFixed(1)}" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>`+blades+
        `</g><circle r="${(rad*.22).toFixed(1)}" fill="${dark}"/></g>`;
    };
    const botY=150;
    // Small lab glass fermenter (left): mild visual hint of D1 (4..10 cm) around compact base size.
    const lw=38+6*(c-4)/6,lh=lw*1.25,lcx=40,lTop=botY-lh,lImpY=botY-lh*.3;
    const labInside=
      `<rect x="${(lcx-1.2).toFixed(1)}" y="${(lTop+4).toFixed(1)}" width="2.4" height="${(lImpY-lTop-4).toFixed(1)}" fill="${steel}" stroke="${dark}" stroke-width=".75"/>`+
      impeller(lcx,lImpY,lw*.28,"lab");
    // Curved speed-cue arcs above impellers (visual cue even under reduced motion).
    const spinArc=(cx,y,rx,col,op=1)=>`<path d="M${(cx-rx).toFixed(1)} ${y.toFixed(1)}A${rx.toFixed(1)} ${(rx*.34).toFixed(1)} 0 0 1 ${(cx+rx).toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.4" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`+
      `<path d="M${(cx+rx-3).toFixed(1)} ${(y-2.2).toFixed(1)}L${(cx+rx+1).toFixed(1)} ${(y+.6).toFixed(1)}L${(cx+rx-3.5).toFixed(1)} ${(y+2).toFixed(1)}Z" fill="${col}" opacity="${op.toFixed(2)}"/>`;
    const labRig=glassware.reactor(lcx,lTop,lw,lh,.76,"url(#m-liquid)","#8adbf9",labInside,{clipId:"su-lab",jacket:false,baffles:true,liqOp:.72})+
      part("drive",lcx,lTop-6,.34)+spinArc(lcx,lTop-20,10+6*(b/800),blue,.85);
    // Large steel plant fermenter (right): compressed geometric scale with D2/D1 (2..20).
    const rFrac=(Math.pow(a/2,.42)-1)/(Math.pow(10,.42)-1);
    const pw=58+56*rFrac,ph=Math.min(112,pw*1.12),pcx=162,pTop=botY-ph,pL=pcx-pw/2,pR=pcx+pw/2;
    const pry=Math.max(8,pw*.13),ppad=9,pinL=pL+ppad,pinW=pw-2*ppad,pinTop=pTop+pry+3,pinH=ph-2*pry-6;
    const pLiqY=pinTop+pinH*.22,pImpY=pinTop+pinH*.72;
    const plantRig=`<defs><clipPath id="su-pl"><rect x="${pinL.toFixed(1)}" y="${pinTop.toFixed(1)}" width="${pinW.toFixed(1)}" height="${pinH.toFixed(1)}" rx="4"/></clipPath></defs>`+
      shadow(pcx,163,pw*.66+10,6)+
      part("foot",pcx-pw*.3,botY-2,Math.min(.62,.42+rFrac*.2))+part("foot",pcx+pw*.3,botY-2,Math.min(.62,.42+rFrac*.2))+
      `<path d="M${pL.toFixed(1)} ${(pTop+pry).toFixed(1)}A${(pw/2).toFixed(1)} ${pry.toFixed(1)} 0 0 1 ${pR.toFixed(1)} ${(pTop+pry).toFixed(1)}V${(botY-pry).toFixed(1)}A${(pw/2).toFixed(1)} ${pry.toFixed(1)} 0 0 1 ${pL.toFixed(1)} ${(botY-pry).toFixed(1)}Z" fill="${steel}" stroke="${dark}" stroke-width="1.6"/>`+
      plant.rct(pinL,pinTop,pinW,pinH,"#eaf5fc",trim,4,1)+
      `<g clip-path="url(#su-pl)">`+
      `<rect x="${pinL.toFixed(1)}" y="${pLiqY.toFixed(1)}" width="${pinW.toFixed(1)}" height="${(pinTop+pinH-pLiqY+2).toFixed(1)}" fill="url(#m-liquid)" opacity=".74"/>`+
      `<ellipse cx="${pcx}" cy="${pLiqY.toFixed(1)}" rx="${(pinW/2-.8).toFixed(1)}" ry="3.6" fill="#8adbf9" stroke="#1b66a0" stroke-width=".9"/>`+
      // Internal baffles matching lab vessel geometry
      `<rect x="${(pinL+3).toFixed(1)}" y="${(pinTop+8).toFixed(1)}" width="3.5" height="${(pinH-16).toFixed(1)}" fill="${steel}" stroke="${dark}" stroke-width=".75"/>`+
      `<rect x="${(pinL+pinW-6.5).toFixed(1)}" y="${(pinTop+8).toFixed(1)}" width="3.5" height="${(pinH-16).toFixed(1)}" fill="${steel}" stroke="${dark}" stroke-width=".75"/>`+
      `<rect x="${(pcx-1.7).toFixed(1)}" y="${(pTop+4).toFixed(1)}" width="3.4" height="${(pImpY-pTop-4).toFixed(1)}" fill="${steel}" stroke="${dark}" stroke-width=".85"/>`+
      impeller(pcx,pImpY,pinW*.32,"plant")+`</g>`+
      plant.rct(pinL,pinTop,pinW,pinH,"url(#m-clear)",trim,4,1)+
      `<path d="M${(pinL+6).toFixed(1)} ${(pinTop+6).toFixed(1)}V${(pinTop+pinH-6).toFixed(1)}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`+
      plant.rct(pL-3,pTop+pry-2,pw+6,5,rim,dark,1.5,1.1)+bolt(pL+4,pTop+pry+.5,.4)+bolt(pR-4,pTop+pry+.5,.4)+
      plant.rct(pL-3,botY-pry-3,pw+6,5,rim,dark,1.5,1.1)+bolt(pL+4,botY-pry-.5,.4)+bolt(pR-4,botY-pry-.5,.4)+
      part("drive",pcx,pTop-2,Math.min(.52,.36+rFrac*.16))+
      // Scale-up link arrow between lab vessel and plant vessel
      `<path d="M${(lcx+lw/2+8).toFixed(1)} 118H${(pL-10).toFixed(1)}" stroke="${trim}" stroke-width="1.4" stroke-dasharray="3 3"/>`+
      `<path d="M${(pL-12).toFixed(1)} 115L${(pL-6).toFixed(1)} 118L${(pL-12).toFixed(1)} 121Z" fill="${trim}"/>`;
    const tipCurve=path("M"+many(61,i=>{const r=2+18*i/60;return (i?"L":"")+[X(r),Y(tip(r))].map(q=>q.toFixed(1)).join(" ")}),red,2.2,"none",'stroke-dasharray="6 4"');
    const rpmRead=`<text x="405" y="188" text-anchor="middle"><tspan fill="${blue}">P/V ${slot(u.toFixed(1),4)}</tspan><tspan fill="${ink}"> · </tspan><tspan fill="${red}">Tip ${slot(v.toFixed(1),4)} rpm</tspan></text>`;
    return labRig+plantRig+
      note(405,24,"N₁ "+slot(b,3)+" rpm · D₁ "+slot(c.toFixed(1),3)+" cm")+
      axes(270,40,146,540,"D₂/D₁","rpm")+
      path(`M${X(a).toFixed(1)} ${Y(u).toFixed(1)}V146`,"var(--grid)",1.1,"none",'stroke-dasharray="3 3"')+
      tipCurve+curve(60,s=>{const r=2+18*s;return [X(r),Y(pv(r))]},blue)+
      mark(X(a),Y(u),5.5,blue)+mark(X(a),Y(v),5.5,red)+
      note(118,188,"Tip "+slot(w.toFixed(2),4)+" m/s",blue)+rpmRead;
  }
  // ---- end ----
  default: throw Error("Unknown diagram "+type);
  }
}
