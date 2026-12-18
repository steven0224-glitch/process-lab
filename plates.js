"use strict";
// Diagrams share the model values with the graph. Lengths are schematic unless scaled explicitly.
function plate(type,[a,b,c],[u,v,w],fmt) {
  const ink="var(--ink)",blue="var(--blue)",red="var(--orange)",ice="var(--glass)",bg="var(--paper)";
  const path=(d,color=ink,width=2,fill="none",extra="")=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
  const rect=(x,y,h,k,fill=bg,stroke=ink,r=4)=>`<rect x="${x}" y="${y}" width="${h}" height="${k}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const dot=(x,y,r=5,color=blue)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const label=(x,y,s,color=ink)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle">${s}</text>`;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
  const arrow=(x,y,X,Y,color=blue,width=3)=>{
    const dir=Math.atan2(Y-y,X-x)*180/Math.PI;
    return path(`M${x} ${y}L${X} ${Y}`,color,width)+`<path fill="${color}" transform="translate(${X} ${Y}) rotate(${dir})" d="M4 0 -9 -7 -9 7Z"/>`;
  };
  const pipe=(x,y,h)=>path(`M${x} ${y}h${h}`,ink,15)+path(`M${x} ${y}h${h}`,ice,10);
  const tank=(x,f)=>{
    const level=146-96*f;
    return rect(x-62,45,124,106,bg,ink,15)+rect(x-56,level,112,146-level,ice,"none",6)+path(`M${x-55} ${level}h110`,blue);
  };
  const dots=(x,y,count,color,cols=6)=>many(count,i=>dot(x+16*(i%cols),y+14*Math.floor(i/cols),4,color));
  const title=(left,right)=>label(132,35,left,blue)+label(448,35,right,red);
  const pct=x=>fmt(x)+"%";
  switch(type){
  case "separator": case "flash": case "paths":{
    const split=type==="separator",flash=type==="flash",flow=split?u/b:flash?u/100:u/w;
    const input=split?b+" kg/h":flash?"원료 1 mol":"기질 "+b+" M";
    const up=split?"A 90%":flash?"증기":"SN2",down=split?"A 10%":flash?"액체":"SN1";
    const top=split?fmt(u)+" kg/h":flash?pct(u):fmt(u)+" mmol/(L·s)",bottom=split?fmt(v)+" kg/h":flash?pct(100-u):fmt(v)+" mmol/(L·s)";
    return pipe(29,97,180)+arrow(40,97,193,97)+label(109,74,input)+label(109,135,split?"A "+a+"%":flash?"A "+b+"%":"친핵체 "+a+" M",blue)+
      tank(265,flash?1-flow:.45)+path("M251 21h28v24h-28zM251 151v22h28v-22",ink,2,bg)+
      (flash?dots(230,59,Math.round(10*flow),red,5):label(265,84,split?"분리":"경쟁"))+
      many(2,i=>{
        const q=i?1-flow:flow,y=i?143:51,color=i?red:blue;
        return pipe(327,y,218)+(q>0?arrow(333,y,536,y,color,2+7*q):"")+label(438,y-18,i?down:up,color)+label(438,y+31,i?bottom:top,color);
      });
  }
  case "loop":return rect(172,35,122,70,ice)+rect(348,35,95,70)+label(233,77,"반응기")+label(396,77,"분리")+
    label(92,41,"새 원료 100")+arrow(28,70,167,70)+arrow(294,70,344,70)+arrow(444,70,545,70)+label(503,41,"생성물")+
    path("M395 106v44H114V74",red,3)+arrow(310,150,185,150,red)+label(252,138,"재순환 "+fmt(v-100),red)+arrow(395,150,545,150)+label(488,136,"퍼지 "+fmt(w),blue);
  case "gas": case "vapor":{
    const gas=type==="gas",count=gas?30:Math.min(30,Math.round(u/8));
    return tank(290,gas?0:.4)+many(count,i=>dot(245+18*(i%6),57+(gas?19:9)*Math.floor(i/6),gas?5:3,i<Math.round(.3*a)&&gas?blue:red))+
      label(109,85,gas?"A "+a+"%":"포화증기압",blue)+label(109,116,fmt(u)+" kPa",blue)+label(466,85,gas?"B "+(100-a)+"%":"외부 압력",red)+label(466,116,fmt(v)+" kPa",red)+
      label(290,182,gas?b+" K · "+c+" L":a+" °C");
  }
  case "piston":{
    const y=102-a*.5;
    return path("M207 25V165H373V25",ink,3,bg)+rect(211,y,158,160-y,ice,"none")+rect(278,9,24,y-9,bg)+rect(204,y-7,172,15,ink)+
      label(108,84,"열 "+b+" kJ",red)+(b?arrow(b>0?39:199,115,b>0?199:39,115,red):"")+
      label(471,84,"일 "+a+" kJ",blue)+(a?arrow(a>0?380:545,115,a>0?545:380,115):"");
  }
  case "wall":{
    const x=385-a*2;
    return rect(103,55,x-103,80,ice)+rect(x,55,386-x,80,bg)+path(`M104 62L${x} ${62+(80-v)}L386 122`,red,4)+
      label(110,39,"80 °C",red)+label(418,39,"20 °C",blue)+label(254,169,"접점 "+fmt(v)+" °C")+arrow(396,94,532,94,red,2+u/130)+label(468,133,"열 이동");
  }
  case "counter":return rect(84,43,412,106,bg,ink,24)+pipe(32,73,516)+pipe(32,119,516)+arrow(45,73,534,73,red)+arrow(534,119,45,119)+
     label(126,29,"a = "+a+" K",red)+label(459,29,"b = "+b+" K",red)+label(290,178,"역류 · "+fmt(u)+" kW",blue);
  case "drain":case "mixer":{
    const drain=type==="drain";
    return tank(288,drain?u/3:1)+pipe(350,137,156)+(u||!drain?arrow(359,137,513,137,blue,drain?2+3*Math.sqrt(u):4):"")+
      (drain?label(112,89,"수위 "+fmt(u)+" m",blue)+label(111,122,a+" s")+label(452,116,"지름 "+b+" mm"):
      arrow(50,84,218,84)+label(131,59,"유입")+label(452,110,"유출 "+pct(u),blue)+dots(243,60,Math.round(v*.3),red)+path("M288 20v84m-33-10 66 20",ink,5));
  }
  case "grid":return many(3,i=>rect(55+163*i,74,144,54,i===1?ice:bg)+label(127+163*i,108,fmt(i===1?w:u),i===1&&w<0?red:ink)+label(127+163*i,54,["왼쪽","가운데","오른쪽"][i]))+
    label(290,166,u<=.5?"안정 범위  r ≤ 0.5":"불안정  r > 0.5",u<=.5?blue:red);
  case "pump":return pipe(39,104,495)+dot(277,101,57,ink)+dot(277,101,54,bg)+
     path("M243 62 325 101 243 140Z",blue,3,ice)+arrow(49,104,211,104)+arrow(343,104,531,104)+
     label(123,76,b+" m³/h")+label(447,76,"+"+a+" bar")+label(283,185,"효율 "+c+"%",blue);
  case "osmosis":case "diffusion":{
    const osm=type==="osmosis",flow=osm?w:u;
    return rect(64,50,452,94,ice)+rect(277,44,26,106)+many(7,i=>path(`M280 ${54+i*14}h20`,ink,1))+
      dots(91,65,Math.round(a*.4),blue,8)+dots(338,65,osm?0:Math.round(.4*b),red,8)+title(osm?"진한 쪽":"왼쪽 "+a,osm?"묽은 쪽":"오른쪽 "+b)+
      (Math.abs(flow)>1e-10?arrow(flow>0?194:386,166,flow>0?386:194,166,flow>0?blue:red,4):label(290,177,"순이동 없음"));
  }
  case "saturation":return title("경쟁 저해","무저해")+many(2,j=>many(10,i=>{
    const x=54+224*j+(i%5)*48,y=78+50*Math.floor(i/5);
    return path(`M${x-16} ${y-8}v17q16 17 32 0v-17`,ink,3,ice)+(i<Math.round(10*(j?v:u)/12)?dot(x,y,8,j?red:blue):"");
  }))+label(290,182,"속도 / 한계 속도 · 10칸 근사");
  case "pipe":return rect(53,65,474,68,ice)+many(7,i=>arrow(85,72+9*i,88+(1-((i-3)/3.5)**2)*a*1190,72+9*i,blue,2))+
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
  }))+label(290,110,"φ = "+a)+label(290,187,"진할수록 높은 농도");
  case "chain":return title("실제 비율","완전 균형")+many(2,i=>{
    const x=i?335:18,l=Math.log(i?v:u)/Math.log(200)*209;
    return path(`M${x} 95h220`,"var(--grid)",3)+path(`M${x} 95h${l}`,i?red:blue,5)+many(Math.floor(l/17)+1,j=>dot(x+j*17,95,7,i?red:blue))+label(x+111,142,fmt(i?v:u));
  })+label(290,184,"사슬 길이 · 로그 눈금");
  case "delay":return label(290,30,"입력부터 지난 시간 "+a+" s")+
    path("M42 95H538",ink,2)+path(`M42 95h${b*4}`,red,6)+path(`M${42+b*4} 95h${c*4}`,blue,6)+
    dot(42+a*4,95,10)+label(122,142,"지연 "+b+" s",red)+label(438,142,"시정수 "+c+" s",blue)+label(290,183,a<=b?"응답 대기":"진행률 "+pct(u));
  case "fit":return path("M106 24v128h365")+path(`M106 152l355 -${8*b*4}`,red,3)+path(`M106 152l355 -${8*u*4}`,blue,3,"none",'stroke-dasharray="7 4"')+
    many(4,i=>dot(106+355*(i+1)/4,152-8*[2,4,6,a][i],6,ink)+label(106+355*(i+1)/4,184,(i+1)+" V"))+label(75,35,"cm")+label(192,35,"최적",blue)+label(310,35,"내 직선",red);
  case "spring":{
    const x=218+w*.82;
    return path("M60 48v91M520 48v91M60 94h29M400 94h120",ink,4)+path("M89 94"+many(12,i=>` L${89+(x-89)*(i+1)/13} ${i%2?70:118}`)+` L${x} 94h58`,blue,3)+
      path("M313 60H408V128H313",ink,3,ice)+path(`M${x+58} 94h41m0 -26v52`,red,5)+label(163,37,"스프링",blue)+label(392,37,"대시폿",red)+label(290,174,"변형률 1% 고정");
  }
  case "cell":case "charge":return rect(84,73,158,89,ice)+rect(338,73,158,89,ice)+path("M153 123V34H427V123",ink,3)+
    rect(138,66,30,73,blue)+rect(412,66,30,73,red)+rect(221,11,138,46,bg,ink,23)+label(290,41,type==="cell"?fmt(u)+" V":a+" C")+
    path("M214 114V84H366V114",ink,18)+path("M214 114V84H366V114",bg,13)+label(290,144,type==="cell"?"n = "+b:pct(c));
  case "yield":case "line":{
    const line=type==="line",q=line?[a,b,c]:[2*a,2*a*b/100,v],max=line?160:200;
    return many(3,i=>{
      const x=30+i*184,slow=line&&q[i]===u,color=slow?red:blue;
      return rect(x,48,148,84,bg,ink,8)+rect(x+8,120-q[i]*.4*160/max,132,q[i]*.4*160/max,slow?"#f6dfd2":ice,"none")+
        label(x+74,33,(i+1)+"단계"+(slow?" · 병목":""),color)+label(x+74,96,fmt(q[i])+(line?" 개/h":" g"),color)+(i<2?arrow(x+149,90,x+180,90):"");
    })+label(290,175,line?"최대 "+u+" 개/h":"누적 회수율 "+pct(u),blue);
  }
  default: throw Error("Unknown diagram "+type);
  }
}
