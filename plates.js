"use strict";
// Diagrams share the model values with the graph. Lengths are schematic unless scaled explicitly.
function plate(type,[a,b,c],[u,v,w],fmt) {
  const ink="var(--ink)",blue="var(--blue)",red="var(--orange)",ice="var(--glass)",bg="var(--paper)";
  const path=(d,color=ink,width=2,fill="none",extra="")=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
  const rect=(x,y,h,k,fill=bg,stroke=ink,r=4)=>`<rect x="${x}" y="${y}" width="${h}" height="${k}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const dot=(x,y,r=5,color=blue,amount=1)=>amount<=0?"":`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${Math.min(amount,1)}"/>`;
  const label=(x,y,s,color=ink)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${s}</text>`;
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
  const title=(left,right)=>label(132,35,left,blue)+label(448,35,right,red);
  const pct=x=>fmt(x)+"%";
  switch(type){
  case "separator": case "flash": case "paths":{
    const split=type==="separator",flash=type==="flash",flow=split?u/b:flash?u/100:u/w;
    const input=split?b+" kg/h":flash?"원료 1 mol":"기질 "+b+" M";
    const up=split?"A 90%":flash?"증기":"SN2",down=split?"A 10%":flash?"액체":"SN1";
    const top=split?fmt(u)+" kg/h":flash?pct(u):fmt(u)+" mmol/(L·s)";
    const bottom=split?fmt(v)+" kg/h":flash?pct(100-u):fmt(v)+" mmol/(L·s)";
    const internals=flash?many(12,i=>{
      const y=68+13*Math.floor(i/4);
      return dot(236+20*(i%4),y,3,blue,(141-86*(1-flow)-y-3)/6);
    }):many(3,i=>`<path d="M216 ${81+i*19}h98" stroke="${trim}" stroke-width="3" stroke-dasharray="7 3"/>`);
    return pipe(27,97,182)+stream("feed","M29 97H201",6)+flange(179,97,.9)+arrow(128,97,151,97)+label(106,74,input)+label(106,135,split?"A "+a+"%":flash?"A "+b+"%":"친핵체 "+a+" M",blue)+
      many(2,i=>{
        const q=i?1-flow:flow,y=i?143:51,color=i?red:blue;
        return pipe(318,y,230)+(q>0?stream(i?"bottom":"top",`M329 ${y}H543`,6,color):"")+flange(351,y,.9)+(q>0?arrow(518,y,536,y,color,2+6*q):"")+label(448,y-18,i?down:up,color)+label(448,y+32,i?bottom:top,color);
      })+tank(265,flash?1-flow:.51,internals+
        stream("feed","M212 96H249",4,"#179ed0",20,.26)+
        (flow>0?stream("top","M249 96Q287 96 305 60",4,"#087cbf",13,.18):"")+
        (flow<1?stream("bottom","M249 96Q283 96 305 134",4,"#e07d33",7,.18):""))+
      (flash?"":label(265,26,split?"분리기":"반응기"));
  }
  case "loop":return run("M31 74H545M395 78V146H114V74M395 146H548",14)+
    stream("feed","M31 74H114",6)+stream("combined","M114 74H395",6,"#1176b7",22)+
    stream("product","M395 74H543",6)+stream("recycle","M395 78V146H114V74",6,red)+
    stream("purge","M395 146H545",6)+arrow(135,74,149,74)+dot(114,74,6,trim)+flange(164,74,.87)+flange(321,74,.87)+flange(448,74,.85)+
    cover(179,42,122,66)+cover(345,42,98,66)+label(240,82,"반응기")+label(394,82,"분리기")+
    label(92,45,"새 원료 100")+arrow(524,74,540,74)+label(503,45,"생성물")+
    arrow(162,146,147,146,red)+label(252,132,"재순환 "+fmt(v-100),red)+arrow(533,146,545,146)+label(488,130,"퍼지 "+fmt(w),blue)+
    dot(395,146,6,trim)+label(278,185,"유량 (mol/h)");
  case "gas": case "vapor":{
    const gas=type==="gas";
    const beads=many(30,i=>{
      const x=245+18*(i%6),y=69+(gas?15:8)*Math.floor(i/6);
      return drift("gas",i,gas?dot(x,y,5,red)+dot(x,y,5,"url(#m-bead)",.3*a-(i*13)%30):
        dot(x,y,3,`hsl(${32-(a+15)*.25} 85% 45%)`,u/8-i));
    });
    return tank(290,gas?0:.39,beads,false)+gauge(290,19,gas?w/350:Math.min(1,u/200),.92)+
      label(109,85,gas?"A "+a+"%":"포화증기압",blue)+label(109,116,fmt(u)+" kPa",blue)+label(466,85,gas?"B "+fmt(100-a)+"%":"외부 압력",red)+label(466,116,fmt(v)+" kPa",red)+
      label(290,182,gas?b+" K · "+c+" L":a+" °C");
  }
  case "piston":{
    const y=102-a*.5;
    return shadow(290,171,110)+rect(200,36,180,128,"url(#m-panel)",dark)+rect(213,y,154,160-y,"url(#m-liquid)","none",0)+
      many(13,i=>drift("inside",i,dot(224+11*i,y+14+(142-y)*((7*i)%13)/13,2.7,"#d2f6ff")))+
      rect(277,8,26,y-5,steel)+rect(208,y-9,164,18,rim)+path(`M213 ${y}h154`,dark,3)+
      rect(200,33,14,129,steel)+rect(366,33,14,129,steel)+rail(196,31,188)+rail(196,156,188)+
      label(100,84,"열 "+b+" kJ",red)+(b?arrow(b>0?32:189,115,b>0?189:32,115,red):"")+
      label(480,84,"일 "+a+" kJ",blue)+(a?arrow(a>0?391:546,115,a>0?546:391,115):"");
  }
  case "wall":{
    const x=385-a*2;
    return shadow(245,137,182)+rect(103,55,x-103,80,"url(#m-panel)")+rect(103,55,x-103,80,"url(#m-hatch)",dark)+
      rect(x,55,386-x,80,bg)+rect(x,55,386-x,80,"url(#m-weave)",dark)+
      path(`M104 62L${x} ${62+(80-v)}L386 122`,red,4)+dot(x,62+(80-v),5,red)+
      label(110,39,"80 °C",red)+label(418,39,"20 °C",blue)+label(254,169,"접점 "+fmt(v)+" °C")+arrow(396,94,532,94,red,2+u/130)+label(468,133,"열 이동");
  }
  case "counter":{
    const warm=t=>`hsl(${33-t*.32} 85% ${56-t*.11}%)`;
    const cool=t=>`hsl(${192+t*.35} 84% ${47-t*.06}%)`;
    const tint=(name,fn)=>`<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="30" x2="545">
      <stop stop-color="${fn(a)}"/><stop offset="1" stop-color="${fn(b)}"/></linearGradient>`;
    return `<defs>${tint("hotTube",warm)}${tint("coldTube",cool)}</defs>`+shadow(290,147,238,10)+foot(138,132)+foot(444,132)+
    run("M24 73H556M24 119H556",17)+rect(75,51,430,90,rim,dark,26)+
    rect(116,57,348,78,ice,trim,3)+many(6,i=>rect(118,62+11*i,344,7,rim,trim,1))+
    many(7,i=>rect(156+i*43,57+i%2*20,6,58,steel,trim,1))+
    many(2,i=>{const x=i?459:107;return rect(x,44,14,104,steel)+many(5,j=>bolt(x+7,51+22*j,.84))})+
    many(6,i=>{
      const x=180+i*43,heat=Math.sqrt(u/640);
      return `<g opacity="${.38+.62*heat}" transform="translate(${x} 95) scale(${.58+.49*heat})">
        <path d="M-3 -12H3V2H8L0 12 -8 2H-3Z" fill="${red}" stroke="#fff" stroke-width="1.4"/></g>`;
    })+
    stream("hot","M30 73H544",8,"url(#hotTube)",0,.93)+stream("cold","M545 119H30",8,"url(#coldTube)",17,.93)+
    arrow(528,73,545,73,red,4)+arrow(47,119,30,119,blue,4)+
    label(126,29,"a = "+a+" K",red)+label(459,29,"b = "+b+" K",blue)+label(290,180,"역류 · "+fmt(u)+" kW",blue);
  }
  case "drain":case "mixer":{
    const drain=type==="drain";
    const mixing=drain?many(8,i=>path(`M327 ${67+i*9}h${i%2?9:15}`,"#42627b",1.5)):dots(246,66,v*.3,red)+rect(285,40,6,88,steel)+path("M258 113l60 13M258 126l60-13",dark,4);
    const inner=drain?(u>.08?stream("out",`M247 ${141-20*u}Q284 138 342 136`,4,"#9ce6ff",5,.1):""):
      stream("feed","M242 85C302 57 330 110 296 123S237 114 264 98M295 120Q318 136 340 129",4,"#8ae6ff",12,.12);
    return pipe(345,129,171)+stream(drain?"out":"feed","M349 129H514",6)+flange(384,129,.93)+(!drain||u>0?arrow(495,129,510,129):"")+
      tank(288,drain?u/3:1,inner+mixing)+
      (drain?label(112,89,"수위 "+fmt(u)+" m",blue)+label(111,122,a+" s")+label(452,103,"지름 "+b+" mm"):
      pipe(50,84,176)+stream("feed","M51 84H222",6)+flange(197,84,.92)+arrow(156,84,172,84)+label(123,59,"유입")+label(455,101,"유출 "+pct(u),blue)+part("drive",288,31,.78));
  }
  case "grid":return many(3,i=>cover(55+163*i,70,144,64)+label(127+163*i,108,fmt(i===1?w:u),i===1&&w<0?red:ink)+label(127+163*i,54,["왼쪽","가운데","오른쪽"][i]))+
    label(290,166,u<=.5?"안정 범위  r ≤ 0.5":"불안정  r > 0.5",u<=.5?blue:red);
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
      label(103,71,b+" m³/h")+label(466,53,"+"+a+" bar")+label(280,186,"효율 "+c+"%",blue);
  }
  case "osmosis":case "diffusion":{
    const osm=type==="osmosis",flow=osm?w:u;
    return shadow(290,148,239)+cover(65,49,450,94)+rect(85,61,410,70,ice,trim,2)+rect(280,56,20,80,steel,dark,1)+
      rect(286,59,8,74,"url(#m-weave)",trim,1)+
      dots(105,68,a*.4,"url(#m-bead)",8)+dots(338,68,osm?0:.4*b,red,8)+title(osm?"진한 쪽":"왼쪽 "+a,osm?"묽은 쪽":"오른쪽 "+b)+
      many(3,i=>stream("transfer",`M236 ${78+i*18}H335`,4,flow>0?blue:red,i*21,.04))+
      (Math.abs(flow)>1e-10?arrow(flow>0?194:386,171,flow>0?386:194,171,flow>0?blue:red,4):label(290,177,"순이동 없음"));
  }

  case "saturation":return title("경쟁 저해","무저해")+many(2,j=>many(10,i=>{
    const x=54+224*j+(i%5)*48,y=78+50*Math.floor(i/5);
    return path(`M${x-16} ${y-8}v17q16 17 32 0v-17`,ink,3,ice)+dot(x,y,8,j?red:blue,10*(j?v:u)/12-i);
  }))+label(290,182,"속도 / 한계 속도 · 10칸 근사");
  case "pipe":return shadow(290,138,255)+rect(53,65,474,68,rim)+rect(55,72,470,53,ice,trim,1)+flange(59,99,2.7)+flange(521,99,2.7)+
     many(7,i=>stream("lane"+i,`M74 ${77+7*i}H360`,3.5,"#088cc8",13*i,.08))+
     many(7,i=>arrow(91,77+7*i,88+(1-((i-3)/3.5)**2)*a*1190,77+7*i,blue,2))+
     path("M76 65V38h396v27",ink,1)+label(274,28,b+" m")+label(411,106,"Re "+fmt(a*1e4))+label(291,173,"두 식 모두 "+fmt(u)+" Pa");
  case "area":{
    const h=x=>136-93*(1-a/100)/(1-x);
    return title("완전혼합형","관형")+many(2,i=>{
      const x=44+i*260,l=226*a/100;
      return path(`M${x} 44V136H${x+226}`)+path(`M${x} 136 `+many(31,j=>`L${x+l*j/30} ${i?h(a*j/3000):43} `)+`V136Z`,i?red:blue,2,i?"#f6dfd2":ice)+
      label(x+115,168,fmt(i?v:u)+" L",i?red:blue);
    });
  }
  case "pellet":return title("구형","평판")+many(2,i=>many(11,j=>{
    const x=i?448:132,r=56-5*j,z=r/56,q=a===0?1:i?Math.cosh(z*a)/Math.cosh(a):Math.sinh(z*a)/(z*Math.sinh(a));
    const fill=`rgb(${Math.round(245-215*q)} ${Math.round(248-147*q)} ${Math.round(249-46*q)})`;
    return i?rect(x-r,52,2*r,108,fill,"none",0):dot(x,106,r,fill);
  }))+many(6,i=>{
    const depth=46/(1+a*.22),y=70+14*i;
    return `<g transform="rotate(${i*60} 132 106)">${stream("inward",`M79 106h${depth}`,3,"#7ad8ff",11*i,0)}</g>`+
      stream("inward",`M395 ${y}h${depth}M501 ${y}h-${depth}`,3,"#7ad8ff",17*i,0);
  })+label(290,110,"φ = "+a)+label(290,187,"진할수록 높은 농도");
  case "chain":return title("실제 비율","완전 균형")+many(2,i=>{
    const x=i?335:18,l=Math.log(i?v:u)/Math.log(200)*209;
    return path(`M${x} 95h220`,"var(--grid)",3)+path(`M${x} 95h${l}`,i?red:blue,5)+many(Math.ceil(l/17)+1,j=>dot(x+j*17,95,7,i?red:blue,1+l/17-j))+label(x+111,142,fmt(i?v:u));
  })+label(290,184,"사슬 길이 · 로그 눈금");
  case "delay":return label(290,30,"입력부터 지난 시간 "+a+" s")+
    path("M42 95H538",ink,2)+path(`M42 95h${b*4}`,red,6)+path(`M${42+b*4} 95h${c*4}`,blue,6)+
    dot(42+a*4,95,10)+label(122,142,"지연 "+b+" s",red)+label(438,142,"시정수 "+c+" s",blue)+label(290,183,a<=b?"응답 대기":"진행률 "+pct(u));
  case "fit":return path("M106 24v128h365")+path(`M106 152l355 -${8*b*4}`,red,3)+path(`M106 152l355 -${8*u*4}`,blue,3,"none",'stroke-dasharray="7 4"')+
    many(4,i=>dot(106+355*(i+1)/4,152-8*[2,4,6,a][i],6,ink)+label(106+355*(i+1)/4,184,(i+1)+" V"))+label(75,35,"cm")+label(192,35,"최적",blue)+label(310,35,"내 직선",red);
  case "spring":{
    const x=224+w*.77;
    const coil="M89 94"+many(16,i=>` L${89+(x-89)*(i+1)/17} ${i%2?70:118}`)+` L${x} 94`;
    return shadow(290,142,247)+rect(49,48,20,91,steel)+rect(511,48,20,91,steel)+
      many(4,i=>bolt(i<2?59:521,i%2?130:57,.93))+run("M69 94H90M399 94H511",11)+
      path(coil,dark,6)+path(coil,"#61acde",3)+rect(313,58,108,72,steel)+rect(321,65,91,58,ice)+
      stream("oil",`M${x+93} 82Q${x+93} 66 ${x+102} 66T${x+110} 82M${x+93} 106Q${x+93} 122 ${x+102} 122T${x+110} 106`,3,"#068bc6",8,.06)+
      rect(x,90,102,8,rim)+rect(x+98,69,10,50,"url(#m-amber)")+rail(309,54,117,10)+rail(309,124,117,10)+
      label(163,37,"스프링",blue)+label(392,37,"대시폿",red)+label(290,174,"변형률 1% 고정");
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
        path(`M${x+14} ${121-h}h112`,color,2)+label(x+70,33,(i+1)+"단계"+(slow?" · 병목":""),color)+label(x+70,92,fmt(q[i])+(line?" 개/h":" g"),dark)+
        dot(x+9,49,5,slow?red:trim)+(i<2?arrow(x+150,94,x+176,94):"");
    })+label(290,178,line?"최대 "+fmt(u)+" 개/h":"누적 회수율 "+pct(u),blue);
  }
  default: throw Error("Unknown diagram "+type);
  }
}
