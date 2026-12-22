"use strict";
// "u_mf" and "e^(−t/τ)" in the lesson data become sub- and superscripts: <sub>, <sup> in HTML, shifted tspans in SVG, nothing in plain text.
const subscript=(()=>{
  const mark=/_(Carnot|atm|sat|ad|OG|max|min|mix|mf|crit|conc|overall|sphere|slab|hyd|shaft|CSTR|PFR|bubble|dew|by|on|out|A0|net|right|left|O₂|.)/g;
  return {
    // Hidden "_" and "^( )" keep textContent equal to the source string; they are neither drawn nor read aloud.
    html:s=>s.replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g,"<i hidden>^(</i><sup>$1</sup><i hidden>)</i>").replace(mark,"<i hidden>_</i><sub>$1</sub>"),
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
  const slot=(s,size=4,signed=false)=>String(s).replace(/(^|[^\w.+\-−])([+\-−]?)(\d[\d.,]*)(?![\d가-힣])/g,(m,lead,sign,n)=>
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
  const frame=()=>path("M270 40V150H540");
  const curve=(n,at,color)=>path("M"+many(n+1,i=>(i?"L":"")+at(i/n).map(v=>v.toFixed(1)).join(" ")),color,3);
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
    const x=220,end=x+2*a;
    return shadow((103+end)/2,137,(end-103)/2+20)+rect(103,55,x-103,80,"url(#m-panel)")+rect(103,55,x-103,80,"url(#m-hatch)",dark)+
      (a?rect(x,55,end-x,80,bg)+rect(x,55,end-x,80,"url(#m-weave)",dark):"")+
      path(`M104 62L${x} ${62+(80-v)}L${end} 122`,red,4)+dot(x,62+(80-v),5,red)+
      note(106,36,"80 °C",red)+note(end,36,"20 °C",blue)+
      label(240,173,"Interface "+fmt(v)+" °C")+arrow(end+10,94,528,94,red,2+u/130)+label(471,133,"Heat flow");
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
  case "grid":return many(3,i=>cover(55+163*i,70,144,64)+signed(127+163*i,108,fmt(i===1?w:u),i===1&&w<0?red:ink,4)+label(127+163*i,54,["왼쪽","가운데","오른쪽"][i]))+
    note(290,166,u<=.5?"안정 범위  r ≤ 0.5":"불안정  r > 0.5",u<=.5?blue:red);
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

  case "saturation":return title("Competitive inhibition","Uninhibited")+many(2,j=>many(10,i=>{
    const x=54+280*j+(i%5)*48,y=78+50*Math.floor(i/5);
    return path(`M${x-16} ${y-8}v17q16 17 32 0v-17`,ink,3,ice)+dot(x,y,8,j?red:blue,10*(j?v:u)/12-i);
  }))+note(290,182,"Rate / max rate · 10칸 근사");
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
    const h=x=>136-93*(1-a/100)/(1-x);
    return title("CSTR","PFR")+many(2,i=>{
      const x=44+i*260,l=226*a/100;
      return path(`M${x} 44V136H${x+226}`)+path(`M${x} 136 `+many(31,j=>`L${x+l*j/30} ${i?h(a*j/3000):43} `)+`V136Z`,i?red:blue,2,i?"#f6dfd2":ice)+
      label(x+115,168,fmt(i?v:u)+" L",i?red:blue);
    });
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
  case "chain":return title("실제 비율","완전 균형")+many(2,i=>{
    const x=i?335:18,l=Math.log(i?v:u)/Math.log(200)*209;
    return path(`M${x} 95h220`,"var(--grid)",3)+path(`M${x} 95h${l}`,i?red:blue,5)+many(Math.ceil(l/17)+1,j=>dot(x+j*17,95,7,i?red:blue,1+l/17-j))+label(x+111,142,fmt(i?v:u));
  })+label(290,184,"Chain length · 로그 눈금");
  case "delay":return label(290,30,"입력부터 지난 시간 "+a+" s")+
    path("M42 95H538",ink,2)+path(`M42 95h${b*4}`,red,6)+path(`M${42+b*4} 95h${c*4}`,blue,6)+
    dot(42+a*4,95,10)+label(122,142,"Dead time "+b+" s",red)+label(438,142,"Time constant "+c+" s",blue)+note(290,183,a<=b?"Response 대기":slot("진행률 "+pct(u),5));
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
      if(k%5===0)pts.push([60+12*k*dt,Math.min(1e4,Math.max(-1e4,150-50*y))]);
      const e=1-y;I+=e*dt;hist.push(a*(e+I/b));y+=dt*(-y+hist.shift())/5;
    }
    return note(290,24,"Setpoint 1 · 0–40 min response")+path("M60 40V150H540")+
      path("M60 100H540",ink,1,"none",'stroke-dasharray="6 5"')+note(44,106,"1")+note(44,156,"0")+
      `<clipPath id="loopFrame"><path d="M60 32H540V166H60Z"/></clipPath>`+
      path("M"+pts.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L"),u<1?red:blue,3,"none",'clip-path="url(#loopFrame)"')+
      note(170,188,slot("Gain margin "+fmt(u),5),u<1?red:blue)+note(430,188,slot("Pu "+fmt(w)+" min",5));
  }
  case "npsh":{
    // Pump drawn at its height above or below the tank surface; bubbles appear once NPSH_A drops under NPSH_R.
    const surface=81,y=surface-5.6*b,boiling=u<v;
    return tank(95,.7)+run(`M161 128H215V${y.toFixed(1)}H330`,10)+run(`M366 ${(y-14).toFixed(1)}H548`,10)+
      stream("feed",`M161 128H215V${y.toFixed(1)}H330`,5)+stream("feed",`M366 ${(y-14).toFixed(1)}H544`,5)+
      path(`M165 ${surface}H470`,ink,1,"none",'stroke-dasharray="6 5"')+
      `<g transform="translate(350 ${y.toFixed(1)})"><circle r="25" fill="url(#m-panel)" stroke="${dark}" stroke-width="2"/><circle r="18" fill="url(#m-casing)"/>
      <g data-stream="rotor" data-kind="rotor">${many(6,i=>`<path d="M4-4Q14-14 17-3Q10-8 4 2Z" transform="rotate(${60*i})" fill="${steel}"/>`)}</g></g>`+
      (boiling?many(7,i=>drift("rotor",i,`<circle cx="${296+9*i}" cy="${(y+(i%3-1)*5).toFixed(1)}" r="${2.4+i%3}" fill="#fff" stroke="${red}" stroke-width="1.4"/>`)):"")+
      signed(490,b<0?surface-9:surface+22,"z "+b+" m",ink,2)+note(95,24,slot(a+" °C",2))+
      signed(170,188,"NPSH_A "+fmt(u)+" m",boiling?red:blue,4)+note(430,188,boiling?"Cavitation":"NPSH_R 3 m",boiling?red:ink);
  }
  case "cop":{
    // Cycle on the left; on the right the Carnot rectangle on T–S, whose area above T_C is the ideal work.
    const Y=T=>150-1.05*(T+45),yc=Y(a),yh=Y(b);
    return run("M46 50H204V134H46Z",9)+stream("cycle","M46 50H204V134H46Z",5,blue,0,.5)+
      cover(82,33,86,34)+cover(82,117,86,34)+`<circle cx="204" cy="92" r="19" fill="${steel}" stroke="${dark}" stroke-width="2"/>`+path("M196 100L204 80L212 100Z",dark,2,bg)+
      path("M37 82L55 102H37L55 82Z",dark,2,steel)+arrow(125,28,125,12,red)+arrow(125,172,125,156,blue)+
      note(125,56,slot(b+" °C",2),red)+signed(125,140,a+" °C",blue,2)+
      path("M290 34V150H540")+rect(330,yc,170,150-yc,ice,"none",0)+rect(330,yh,170,yc-yh,"#f1b193","none",0)+
      path(`M330 ${yh.toFixed(1)}H500`,red,3)+path(`M330 ${yc.toFixed(1)}H500`,blue,3)+note(415,(yh+yc)/2+6,"W")+(150-yc>24?note(415,(yc+150)/2+6,"Q_C"):"")+note(272,46,"T")+note(536,170,"S")+
      note(125,188,slot("COP "+fmt(v),4),blue)+note(405,188,slot("Compressor "+fmt(w)+" kW",4),red);
  }
  case "absorber":{
    // Packed tower with gas rising and solvent falling; operating line above y* = x, gas scaled by its inlet.
    const out=1-a/100,X=x=>300+230*x,Y=y=>150-108*y,h=Math.min(100,30+14*w);
    return run("M30 142H106M140 22H210M140 34V22M30 52H106M140 146V160H210",8)+
      stream("gas","M30 142H106",4,red)+stream("gas","M106 52H30",4,red,9)+stream("liquid","M210 22H140V34",4)+stream("liquid","M140 146V160H210",4,blue,7)+
      rect(106,32,68,118,steel,dark,12)+rect(112,40,56,102,bg,trim,4)+rect(112,(142-h).toFixed(1),56,h.toFixed(1),"url(#m-weave)",trim,0)+
      many(4,i=>stream("liquid",`M${119+14*i} 42V140`,2,"#4fb4ef",13*i,.1))+
      path("M300 34V150H540")+path(`M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`,ink,2)+path(`M${X(0)} ${Y(out).toFixed(1)}L${X((1-out)/b).toFixed(1)} ${Y(1)}`,blue,3)+
      dot(X(0),Y(out),5,blue)+dot(X((1-out)/b),Y(1),5,blue)+note(280,46,"y")+note(536,170,"x")+note(470,130,"y* = mx")+
      note(140,188,slot("Z "+fmt(w)+" m",4),red)+note(405,188,slot("N_OG "+fmt(u),4),blue);
  }
  case "adiabatic":{
    // Energy balance (straight) and mole balance at this space time (S-shaped) meet at the steady state.
    const x=a/100,lo=b-15,span=Math.max(60,c+30),k=T=>.1*Math.exp(-60000/8.314462618*(1/T-1/300)),X=T=>270+270*(T-lo)/span,Y=s=>150-108*s;
    const heat=Math.min(1,Math.max(0,(w-280)/120));
    return pipe(8,72,46)+pipe(184,128,46)+stream("feed","M10 72H54",6)+stream("feed","M184 128H226",6)+
      tank(120,.8,`<rect x="63" y="72" width="114" height="69" fill="${red}" opacity="${(.75*heat).toFixed(3)}"/>`)+part("drive",120,31,.62)+
      frame()+curve(90,s=>{const T=lo+span*s,q=k(T)*u;return [X(T),Y(q/(1+q))]},blue)+
      path(`M${X(b).toFixed(1)} ${Y(0)}L${X(b+c).toFixed(1)} ${Y(1)}`,red,3)+dot(X(w),Y(x),6,ink)+note(254,50,"X")+note(530,170,"T")+
      note(120,188,slot(fmt(w)+" K",4),red)+note(405,188,slot("τ "+fmt(u)+" min",5),blue);
  }
  case "npv":{
    // Discounted cash flow added up year by year; the bar where it crosses zero is the discounted payback.
    const n=c,sums=[-120];for(let y=1;y<=n;y++)sums.push(sums[y-1]+b/(1+a/100)**y);
    const hi=Math.max(20,...sums),Y=s=>158-128*(s+130)/(hi+130),step=460/(n+1),zero=Y(0);
    return path("M70 24V160")+path(`M70 ${zero.toFixed(1)}H546`)+
      many(n+1,y=>{const s=sums[y],h=Math.abs(Y(s)-zero);return rect((76+step*y).toFixed(1),(s<0?zero:zero-h).toFixed(1),(step*.72).toFixed(1),h.toFixed(1),s<0?"#f1b193":"#8fb9ee",s<0?red:blue,2)})+
      note(52,zero+6,"0")+note(290,21,"할인한 누적 cash flow · "+slot(n+" 년",2))+
      signed(170,188,"NPV "+fmt(u)+" 억원",u<0?red:blue,4)+note(430,188,slot("Payback "+fmt(v)+" 년",4));
  }
  case "column":{
    // The lesson's own McCabe–Thiele design: trays on the left, the same staircase on the right.
    const d=Distill.design({alpha:a,z:c/100,R:b*w}),n=d.stagesNeeded,top=34,H=112,X=s=>330+200*s,Y=s=>158-130*s;
    const tray=i=>top+8+(H-16)*(i-.5)/n,poly=(pts,color,k)=>path("M"+pts.map(p=>X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("L"),color,k);
    return run("M30 "+tray(d.feedStage).toFixed(1)+"H112M145 34V20H215V38H262M145 146V160H54",8)+
      stream("feed",`M30 ${tray(d.feedStage).toFixed(1)}H112`,4)+stream("vapor","M145 34V20H215V38H262",4,red,9)+stream("bottom","M145 146V160H54",4,blue,17)+
      rect(112,top,66,H,ice,dark,10)+many(n,i=>path(`M${i%2?120:114} ${tray(i+1).toFixed(1)}h56`,i+1===d.feedStage?red:dark,i+1===d.feedStage?3:1.6))+
      `<circle cx="215" cy="30" r="11" fill="${bg}" stroke="${dark}" stroke-width="2"/>`+
      path(`M${X(0)} ${Y(1)}V${Y(0)}H${X(1)}`)+path(`M${X(0)} ${Y(0)}L${X(1)} ${Y(1)}`,ink,1,"none",'stroke-dasharray="6 5"')+
      poly([...Array(41)].map((_,i)=>[i/40,d.eq(i/40)]),ink,2)+poly([[.95,.95],[d.xq,d.yq]],blue,2)+poly([[d.xq,d.yq],[.05,.05]],red,2)+poly(d.stairs,ink,1)+
      note(258,64,"D",red)+note(40,152,"B",blue)+note(47,+tray(d.feedStage).toFixed(1)-10,"F")+
      note(145,188,slot("N "+fmt(v),4)+" stages",red)+note(430,188,slot("R "+fmt(b*w),4));
  }
  case "vle":{
    // P–x–y at fixed temperature: bubble curve (x, P) and dew curve (y, P), tie line at the slider x.
    const curve=[...Array(41)].map((_,i)=>{const x=i/40,g1=Math.exp(b*(1-x)**2),g2=Math.exp(b*x*x),p=100*x*g1+c*(1-x)*g2;return [x,100*x*g1/p,p]});
    const ps=curve.map(q=>q[2]),lo=.9*Math.min(...ps),hi=1.05*Math.max(...ps),X=s=>70+460*s,Y=p=>160-112*(p-lo)/(hi-lo);
    const line=(k,color)=>path("M"+curve.map(q=>X(q[k]).toFixed(1)+" "+Y(q[2]).toFixed(1)).join("L"),color,3);
    return path("M70 48V160H530")+line(0,blue)+line(1,red)+
      path(`M${X(a/100)} ${Y(u)}H${X(v/100)}`,ink,1.5,"none",'stroke-dasharray="5 4"')+dot(X(a/100),Y(u),6,blue)+dot(X(v/100),Y(u),6,red)+
      title("Bubble curve","Dew curve")+note(530,184,"x₁, y₁")+
      note(170,188,slot("P "+fmt(u)+" kPa",5))+`<text x="320" y="188" fill="${ink}">${slot("α₁₂ "+fmt(w),5)}</text>`;
  }
  case "damping":{
    // Unit step on τ²y″ + 2ζτy′ + y = 1, drawn from the model's own closed form at 81 times.
    const at=t=>lessons.find(l=>l.id==="damping").calc(a,b,t)[2]/100,X=t=>60+24*t,Y=y=>Math.min(166,Math.max(40,150-50*y));
    const pts=[...Array(81)].map((_,i)=>X(i/4).toFixed(1)+" "+Y(at(i/4)).toFixed(1));
    return note(290,24,"Unit step · K = 1 · 0–20 min")+path("M60 40V150H540")+
      path("M60 100H540",ink,1,"none",'stroke-dasharray="6 5"')+note(44,106,"1")+note(44,156,"0")+
      path("M"+pts.join("L"),blue,3)+dot(X(c),Y(w/100),6,red)+
      note(170,188,slot("Overshoot "+pct(u),5),blue)+note(430,188,slot("t "+c+" min",3)+" · "+slot(pct(w),4),red);
  }
  case "lumped":{
    // Sphere drawn to scale with diameter; its tint follows (T − T∞)/(Tᵢ − T∞). Curve: T(t) over 0–600 s.
    const r=10+1.5*b,hot=(u-20)/80,tau=w,X=t=>300+.4*t,Y=T=>160-1.2*(T-20);
    const pts=[...Array(61)].map((_,i)=>{const t=10*i;return X(t).toFixed(1)+" "+Y(20+80*Math.exp(-t/tau)).toFixed(1)});
    return `<circle cx="150" cy="100" r="${r}" fill="${ice}" stroke="${ink}" stroke-width="2"/>`+
      `<circle cx="150" cy="100" r="${r-2}" fill="${red}" opacity="${(.85*hot).toFixed(3)}"/>`+
      path("M300 60V160H540")+path("M300 160H540",ink,1,"none",'stroke-dasharray="6 5"')+note(420,24,"T∞ 20 °C · Tᵢ 100 °C")+
      path("M"+pts.join("L"),red,3)+dot(X(c),Y(u),6,red)+
      left(60,188,"Bi "+fmt(v))+note(430,188,slot("T "+fmt(u)+" °C",5),red);
  }
  case "sweep":{
    // Left: C/C* = erf(x/(2√(Dt))) at 1 s over 0–150 µm. Right: i_p on the √ν line, scaled to 500 mV/s.
    const erf=x=>{const s=1/(1+.3275911*x);return 1-s*(.254829592+s*(-.284496736+s*(1.421413741+s*(-1.453152027+s*1.061405429))))*Math.exp(-x*x)};
    const D=c*1e-6,pts=[...Array(61)].map((_,i)=>{const x=2.5*i;return (60+1.4*x).toFixed(1)+" "+(150-90*erf(x*1e-4/(2*Math.sqrt(D)))).toFixed(1)});
    const s=Math.sqrt(a/500);
    return note(165,35,"Concentration at 1 s",blue)+note(435,35,"i_p vs √ν",red)+path("M60 60V150H270")+path("M"+pts.join("L"),blue,3)+
      path("M330 60V150H540")+path("M330 150L540 60",red,2,"none",'stroke-dasharray="6 5"')+dot(330+210*s,150-90*s,6,red)+
      note(165,188,slot("δ "+fmt(w)+" µm",4),blue)+note(435,188,slot("i_p "+fmt(u)+" µA",5),red);
  }
  case "titration":{
    // pH along 0–100 mL from the lesson's own charge balance; dashed line at the equivalence volume.
    const pH=v=>lessons.find(l=>l.id==="buffer").calc(v,b,c)[0],X=v=>60+4.8*v,Y=p=>150-110*p/14,eq=500*c;
    const pts=[...Array(401)].map((_,i)=>X(i/4).toFixed(1)+" "+Y(pH(i/4)).toFixed(1));
    return note(290,24,"0.10 M NaOH → acid 50 mL")+path("M60 40V150H540")+note(44,156,"0")+note(40,46,"14")+
      (eq<=100?path(`M${X(eq)} 40V150`,ink,1,"none",'stroke-dasharray="5 4"'):"")+
      path("M"+pts.join("L"),blue,3)+dot(X(a),Y(u),6,red)+
      note(170,188,slot("pH "+fmt(u),5),blue)+note(430,188,slot("A⁻ "+pct(w),5),red);
  }
  case "gravity":{
    // Open tank at constant level discharging through a horizontal pipe; level drawn against 20 m.
    return tank(110,Math.min(1,a/20))+pipe(174,140,330)+stream("pipe","M176 140H500",6)+arrow(500,140,548,140)+
      note(110,24,slot("z "+a+" m",3))+note(360,100,slot("L "+b+" m",3)+" · "+slot("ΣK "+c,3))+
      note(170,188,slot("u "+fmt(u)+" m/s",4),blue)+note(430,188,slot("h_f "+fmt(w)+" m",4),red);
  }
  case "fourier":{
    // Centre-line profile: series with N terms (curve) and the 11 FTCS nodes (dots), both in % of T₀.
    const n=a,fo=b,r=c,X=s=>80+420*s,Y=t=>Math.min(170,Math.max(30,150-1.0*t));
    const sum=x=>{let s=0;for(let k=0;k<n;k++)s+=4/((2*k+1)*Math.PI)*Math.sin((2*k+1)*Math.PI*x)*Math.exp(-(((2*k+1)*Math.PI)**2)*fo);return 100*s};
    const T=Array(11).fill(1);T[0]=T[10]=0;for(let j=0,m=Math.round(fo/(r*.01));j<m;j++){const o=T.slice();for(let i=1;i<10;i++)T[i]=o[i]+r*(o[i+1]-2*o[i]+o[i-1])}
    const pts=[...Array(41)].map((_,i)=>X(i/40).toFixed(1)+" "+Y(sum(i/40)).toFixed(1));
    return path("M80 50V150H500")+path("M80 50H500",ink,1,"none",'stroke-dasharray="6 5"')+
      note(60,56,"100")+note(64,156,"0")+path("M"+pts.join("L"),blue,3)+many(11,i=>dot(X(i/10),Y(100*T[i]),5,red))+
      note(170,188,slot("Series "+pct(u),5),blue)+left(330,188,"FTCS "+pct(v),red);
  }
  case "series":{
    // A, B and C over 0–20 min; dashed line at t_max of B.
    const k1=b,k2=c,same=Math.abs(k1-k2)<1e-9,X=t=>60+24*t,Y=f=>150-110*f;
    const cB=t=>same?k1*t*Math.exp(-k1*t):k1/(k2-k1)*(Math.exp(-k1*t)-Math.exp(-k2*t));
    const curve=(f,color)=>path("M"+[...Array(81)].map((_,i)=>X(i/4).toFixed(1)+" "+Y(f(i/4)).toFixed(1)).join("L"),color,3);
    return note(290,24,"A → B → C · 0–20 min")+path("M60 40V150H540")+(w<=20?path(`M${X(w)} 40V150`,ink,1,"none",'stroke-dasharray="5 4"'):"")+
      curve(t=>Math.exp(-k1*t),ink)+curve(cB,blue)+curve(t=>1-Math.exp(-k1*t)-cB(t),red)+dot(X(a),Y(u/100),6,blue)+
      note(170,188,slot("B "+pct(u),5),blue)+note(430,188,slot("t_max "+fmt(w)+" min",4),red);
  }
  case "tanks":{
    // N equal tanks in a row, and the dimensionless RTD E(θ) = N^N θ^(N−1) e^(−Nθ)/(N − 1)!.
    const n=a,w0=Math.min(40,380/n-8),gap=420/n,fact=[...Array(n)].reduce((p,_,i)=>p*(i||1),1);
    const E=t=>n**n*t**(n-1)*Math.exp(-n*t)/fact,X=t=>80+140*t,Y=e=>170-40*e;
    return many(n,i=>rect(80+gap*i,44,w0,40,ice,ink,6))+arrow(60,64,78,64)+arrow(80+gap*(n-1)+w0,64,520,64)+
      path("M80 100V170H500")+path("M"+[...Array(61)].map((_,i)=>X(i/20).toFixed(1)+" "+Y(E(i/20)).toFixed(1)).join("L"),blue,3)+
      note(290,24,slot("N "+n,2)+" tanks · E(θ)")+note(510,166,"θ")+
      note(170,188,slot("X "+pct(u),5),blue)+note(430,188,slot("PFR "+pct(v),5),red);
  }
  case "mixing":{
    // ΔG_mix/RT over φ for the current χ and N, scaled to its own range; dashed zero line.
    const g=p=>p/c*Math.log(p)+(1-p)*Math.log(1-p)+b*p*(1-p),ps=[...Array(99)].map((_,i)=>(i+1)/100),gs=ps.map(g);
    const lo=Math.min(0,...gs),hi=Math.max(0,...gs),X=p=>60+480*p,Y=v=>150-100*(v-lo)/(hi-lo||1);
    return note(290,24,"ΔG_mix/RT vs φ")+path("M60 40V150H540")+path(`M60 ${Y(0).toFixed(1)}H540`,ink,1,"none",'stroke-dasharray="6 5"')+
      path("M"+ps.map((p,i)=>X(p).toFixed(1)+" "+Y(gs[i]).toFixed(1)).join("L"),blue,3)+dot(X(a/100),Y(u),6,red)+
      signed(170,188,"ΔG/RT "+fmt(u),blue,5)+note(430,188,w<0?"Spinodal 안쪽":"균일 혼합",w<0?red:blue);
  }
  case "fit":return path("M106 24v128h365")+path(`M106 152l355 -${8*b*4}`,red,3)+path(`M106 152l355 -${8*u*4}`,blue,3,"none",'stroke-dasharray="7 4"')+
    many(4,i=>dot(106+355*(i+1)/4,152-8*[2,4,6,a][i],6,ink)+note(106+355*(i+1)/4,184,(i+1)+" V"))+label(75,35,"cm")+label(192,35,"최적",blue)+label(310,35,"내 직선",red);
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
    const calc=x=>lessons.find(l=>l.id==="carburize").calc(a,b,x)[0],X=x=>60+160*x,Y=c=>150-110*(c-.2);
    return note(290,24,slot("t "+a+" h",2)+" · "+slot(b+" °C",4))+rect(30,40,30,110,"var(--glass)",ink,2)+note(45,170,"표면")+
      path("M60 40V150H540")+path(`M60 ${Y(.6)}H540`,ink,1,"none",'stroke-dasharray="6 5"')+
      path("M"+[...Array(121)].map((_,i)=>X(i/40).toFixed(1)+" "+Y(calc(i/40)).toFixed(1)).join("L"),blue,3)+
      (v<=3?path(`M${X(v).toFixed(1)} 40V150`,red,1.5,"none",'stroke-dasharray="4 4"'):"")+dot(X(c),Y(u),6,blue)+
      note(170,188,slot("C "+fmt(u)+" wt%",4),blue)+note(430,188,slot("Case depth "+fmt(v)+" mm",4),red);
  }
  case "lever":{
    // Pb-rich side of the Pb–Sn diagram, straight liquidus and solidus; the tie line at T and the alloy C₀.
    const X=s=>60+4.8*s,Y=T=>160-120*(T-160)/180,pt=(s,T)=>X(s).toFixed(1)+" "+Y(T).toFixed(1);
    return note(290,24,"Pb–Sn · tie line at "+slot(b+" °C",3))+path("M60 30V160H540")+
      path("M"+pt(0,327)+"L"+pt(61.9,183)+"L"+pt(100,232),ink,2)+path("M"+pt(0,327)+"L"+pt(18.3,183)+"L"+pt(97.8,183)+"L"+pt(100,232),ink,1.5)+
      note(X(80),Y(300),"Liquid")+note(X(6),Y(200),"α")+note(X(17),Y(262),"L + α")+
      path(`M${pt(w,b)}L${pt(v,b)}`,red,3)+dot(X(w),Y(b),5,red)+dot(X(v),Y(b),5,red)+dot(X(a),Y(b),7,blue)+
      note(170,188,slot("Liquid "+pct(u),5),blue)+note(430,188,slot("C_L "+fmt(v)+" wt% Sn",4),red);
  }
  case "ergun":{
    // Column of particles that lifts once u passes u_mf; pressure drop against the bed weight on the right.
    const calc=s=>lessons.find(l=>l.id==="ergun").calc(s,b,c)[0],top=Math.max(calc(20),v)*1.1,X=s=>270+13.5*s,Y=p=>150-110*p/top;
    const lift=a>w?Math.min(1.45,1+.45*(a/w-1)+.08):1,r=3+1.3*b,cols=Math.floor(84/(2*r+1)),rows=Math.floor(58/(2*r+1));
    return rect(70,34,100,118,bg,dark,6)+rect(74,38,92,110,ice,"none",2)+
      many(5,i=>stream("bed",`M${86+17*i} 146V42`,2,"#7ad8ff",11*i,.12))+
      many(rows*cols,i=>{const x=78+r+(i%cols)*(84-2*r)/Math.max(1,cols-1),y=142-r-(2*r+1)*lift*Math.floor(i/cols),grain=dot(x,Math.max(42+r,y),r,"url(#m-bead)");
        return lift>1?drift("grain",i,grain):grain})+rect(66,146,108,7,steel,dark,2)+arrow(120,172,120,158,blue)+
      note(405,24,"d_p "+slot(b.toFixed(1),2)+" mm · ε "+slot(c.toFixed(2),3))+frame()+
      path(`M270 ${Y(v).toFixed(1)}H540`,red,2,"none",'stroke-dasharray="6 5"')+curve(80,s=>[X(20*s),Y(calc(20*s))],blue)+
      (w<=20?path(`M${X(w).toFixed(1)} 40V150`,ink,1,"none",'stroke-dasharray="4 4"'):"")+dot(X(a),Y(u),6,blue)+
      note(120,188,slot("ΔP "+fmt(u)+" kPa",4),blue)+note(405,188,slot("u_mf "+fmt(w)+" mm/s",4),red);
  }
  case "radical":{
    // R_p rises as √[I] while x̄_n falls as 1/√[I]; each curve on its own scale over 0.001–0.05 mol/L.
    const calc=I=>lessons.find(l=>l.id==="radical").calc(I,b,c),X=I=>60+480*(I-.001)/.049;
    const hiR=calc(.05)[0],hiX=calc(.001)[1],Y=f=>150-110*f,s=[...Array(197)].map((_,i)=>.001+i*.00025);
    const line=(k,hi,color)=>path("M"+s.map(I=>X(I).toFixed(1)+" "+Y(calc(I)[k]/hi).toFixed(1)).join("L"),color,3);
    return note(290,24,"[M] "+slot(b,2)+" mol/L · f "+slot(c,3))+path("M60 40V150H540")+
      line(0,hiR,blue)+line(1,hiX,red)+dot(X(a),Y(u/hiR),6,blue)+dot(X(a),Y(v/hiX),6,red)+
      note(170,188,slot("R_p "+fmt(u),4)+" mmol/(L·min)",blue)+left(360,188,"x̄_n "+fmt(v),red,5);
  }
  case "mayo":{
    // Instantaneous copolymer composition F₁ against feed f₁; the dashed diagonal is F₁ = f₁.
    const calc=f=>lessons.find(l=>l.id==="mayo").calc(f,b,c)[0],X=f=>60+4.8*f,Y=F=>150-1.1*F,az=(1-c)/(2-b-c);
    return note(290,24,"r₁ "+slot(b,3)+" · r₂ "+slot(c,3))+path("M60 40V150H540")+path(`M60 150L540 40`,ink,1,"none",'stroke-dasharray="6 5"')+
      path("M"+[...Array(101)].map((_,f)=>X(f).toFixed(1)+" "+Y(calc(f)).toFixed(1)).join("L"),blue,3)+
      (az>0&&az<1?dot(X(100*az),Y(100*az),5,ink):"")+dot(X(a),Y(u),6,red)+
      note(170,188,slot("F₁ "+pct(u),5),blue)+note(430,188,slot("r₁r₂ "+fmt(w),4),red);
  }
  case "chemostat":{
    // Stirred vessel with one bead per g/L of cells; X and DX over D on their own scales, washout dashed.
    const calc=D=>lessons.find(l=>l.id==="chemostat").calc(D,b,c),X=D=>270+337.5*D;
    const hiX=.5*b,hiP=Math.max(...[...Array(81)].map((_,i)=>calc(i/100)[1]))||1,Y=f=>150-110*f;
    const line=(k,hi,color)=>curve(160,s=>[X(.8*s),Y(calc(.8*s)[k]/hi)],color);
    return pipe(8,72,46)+pipe(184,128,46)+stream("feed","M10 72H54",6)+stream("feed","M184 128H226",6)+
      tank(120,.8,dots(72,86,u,"url(#m-bead)",7))+part("drive",120,31,.62)+
      note(405,24,"S₀ "+slot(b,2)+" g/L · μ_max "+slot(c,3)+" h⁻¹")+frame()+
      (w<=.8?path(`M${X(w).toFixed(1)} 40V150`,ink,1,"none",'stroke-dasharray="5 4"'):"")+
      line(0,hiX,blue)+line(1,hiP,red)+dot(X(a),Y(u/hiX),6,blue)+dot(X(a),Y(v/hiP),6,red)+
      note(120,188,slot("X "+fmt(u)+" g/L",4),blue)+note(405,188,slot("DX "+fmt(v)+" g/(L·h)",4),red);
  }
  case "monod":{
    // Cells and substrate over 0–24 h on one g/L axis; dashed line where 99% of S₀ is used.
    const calc=t=>lessons.find(l=>l.id==="monod").calc(t,b,c),top=Math.max(c,.5*c+.1),X=t=>60+20*t,Y=g=>150-110*g/top;
    const ts=[...Array(97)].map((_,i)=>i/4),rows=ts.map(calc);
    return note(290,24,"μ_max "+slot(b,3)+" h⁻¹ · S₀ "+slot(c,2)+" g/L")+path("M60 40V150H540")+
      (w<=24?path(`M${X(w).toFixed(1)} 40V150`,ink,1,"none",'stroke-dasharray="5 4"'):"")+
      path("M"+ts.map((t,i)=>X(t).toFixed(1)+" "+Y(rows[i][0]).toFixed(1)).join("L"),blue,3)+
      path("M"+ts.map((t,i)=>X(t).toFixed(1)+" "+Y(rows[i][1]).toFixed(1)).join("L"),red,3)+
      dot(X(a),Y(u),6,blue)+dot(X(a),Y(v),6,red)+
      note(170,188,slot("X "+fmt(u)+" g/L",4),blue)+note(430,188,slot("S "+fmt(v)+" g/L",4),red);
  }
  case "oxygen":{
    // Sparged vessel: bubbles rise with k_La, cells turn orange when oxygen runs out. DO over k_La, 20% dashed.
    const calc=k=>lessons.find(l=>l.id==="oxygen").calc(k,b,c)[0],X=k=>270+270*(k-20)/380,Y=p=>150-1.1*p;
    return run("M8 72H36V156H120V146",8)+stream("air","M8 72H36V156H120V146",4,"#7ad8ff")+
      tank(120,.85,dots(72,84,b*.7,u>0?"url(#m-bead)":red,7)+many(9,i=>`<g>${stream("bubble",`M${72+12*i} 134V74`,2.4,"#dff5ff",13*i,0)}</g>`),false)+
      note(405,24,"X "+slot(b,2)+" g/L · q_O₂ "+slot(c,3)+" mmol/(g·h)")+frame()+
      path(`M270 ${Y(20)}H540`,ink,1,"none",'stroke-dasharray="6 5"')+curve(95,s=>[X(20+380*s),Y(calc(20+380*s))],blue)+dot(X(a),Y(u),6,red)+
      note(120,188,slot("DO "+pct(u),5),blue)+note(405,188,slot("OUR "+fmt(v)+" mmol/(L·h)",4),red);
  }
  case "blend":{
    // Mn and Mw of the blend over the mass fraction of A, both in kg/mol.
    const calc=p=>lessons.find(l=>l.id==="blend").calc(p,b,c),top=2*Math.max(b,c)*1.05,X=p=>60+4.8*p,Y=m=>150-110*m/top;
    const line=(k,color)=>path("M"+[...Array(101)].map((_,p)=>X(p).toFixed(1)+" "+Y(calc(p)[k]).toFixed(1)).join("L"),color,3);
    return note(290,24,"A "+slot(b,3)+" · B "+slot(c,3)+" kg/mol")+path("M60 40V150H540")+line(0,blue)+line(1,red)+
      dot(X(a),Y(u),6,blue)+dot(X(a),Y(v),6,red)+
      note(170,188,slot("Mn "+fmt(u)+" kg/mol",4),blue)+note(430,188,slot("Mw "+fmt(v)+" kg/mol",4),red);
  }
  case "glass":{
    // Tg over Mn on a log axis (2–200 kg/mol): the bare polymer and the plasticized blend.
    const calc=M=>lessons.find(l=>l.id==="glass").calc(M,b),X=M=>60+480*Math.log(M/2)/Math.log(100),Y=T=>150-110*(T+60)/170;
    const ms=[...Array(81)].map((_,i)=>2*100**(i/80));
    const line=(k,color)=>path("M"+ms.map(M=>X(M).toFixed(1)+" "+Y(calc(M)[k]).toFixed(1)).join("L"),color,3);
    return note(290,24,"Plasticizer "+slot(b,2)+"%")+path("M60 40V150H540")+path(`M60 ${Y(100)}H540`,ink,1,"none",'stroke-dasharray="6 5"')+
      line(0,blue)+line(1,red)+dot(X(a),Y(u),6,blue)+dot(X(a),Y(v),6,red)+
      signed(170,188,"Tg "+fmt(u)+" °C",blue,4)+signed(430,188,"Blend Tg "+fmt(v)+" °C",red,4);
  }
  case "tafel":{
    // i over η from −200 to 200 mV, scaled to this i₀ and α; dashed line is the linear approximation.
    const calc=e=>lessons.find(l=>l.id==="tafel").calc(e,b,c),es=[...Array(81)].map((_,i)=>-200+5*i);
    const top=Math.max(...es.map(e=>Math.abs(calc(e)[0]))),X=e=>300+1.2*e,Y=i=>95-50*i/top;
    return note(290,24,"i₀ "+slot(b,2)+" mA/cm² · α "+slot(c,3))+path("M60 95H540M300 40V150")+
      path("M"+es.map(e=>X(e).toFixed(1)+" "+Y(calc(e)[1]).toFixed(1)).join("L"),ink,1,"none",'stroke-dasharray="6 5"')+
      path("M"+es.map(e=>X(e).toFixed(1)+" "+Y(calc(e)[0]).toFixed(1)).join("L"),blue,3)+dot(X(a),Y(u),6,red)+
      signed(170,188,"i "+fmt(u)+" mA/cm²",blue,4)+note(430,188,slot("Tafel "+fmt(w)+" mV/dec",4),red);
  }
  case "limiting":{
    // Left: electrode, diffusion layer δ (to scale over 100 µm) and the concentration profile. Right: i/i_l over η.
    const f=96485.332/(8.314462618*298.15),X=e=>270+1.8*e,Y=r=>150-100*r,edge=62+1.45*a,low=140-88*(1-c/100);
    return rect(36,34,26,118,"url(#m-casing)",dark,4)+rect(62,40,164,106,ice,"none",0)+rect(62,40,1.45*a,106,"#8fb9ee","none",0)+
      many(12,i=>drift("ions",i,dot(edge+6+(i*.755%1)*(214-edge),60+(i*.57%1)*80,3.5,"url(#m-bead)")))+
      path(`M62 ${low.toFixed(1)}L${edge.toFixed(1)} 52H226`,blue,3)+path(`M${edge.toFixed(1)} 40V146`,ink,1,"none",'stroke-dasharray="4 4"')+
      note(145,24,slot("δ "+a+" µm",3))+note(405,24,"C* "+slot(b,2)+" mM · i/i_l "+slot(c,2)+"%")+frame()+
      path(`M270 ${Y(1)}H540`,red,1.5,"none",'stroke-dasharray="6 5"')+curve(75,s=>[X(150*s),Y(1-Math.exp(-f*.15*s))],blue)+
      dot(X(Math.min(150,-v)),Y(c/100),6,blue)+
      note(130,188,slot("i_l "+fmt(u)+" mA/cm²",4),blue)+signed(405,188,"η "+fmt(v)+" mV",red,4);
  }
  default: throw Error("Unknown diagram "+type);
  }
}
