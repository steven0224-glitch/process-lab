"use strict";
const $ = id => document.getElementById(id);
const fmt = (v,n=1) => Number(v).toFixed(n);
const percentage=x=>x>=99.95?">99.9":x>0&&x<.05?"<0.1":fmt(x);
const level=h=>h<100&&h>=99.95?"<100":fmt(h);
const spillValue=(v,n=1)=>v>0&&v<10**-n?"<"+fmt(10**-n,n):fmt(v,n);
const reported=x=>+x.toPrecision(10);
const isFlow=unit=>unit==="L/h"||unit==="LMH";
const flowDigits=q=>q>0&&reported(q)<.1?3:1;
// Round nonnegative rates in display units so equivalent calculations agree at half steps.
function flowRate(value,permeate=value){
  const places=flowDigits(permeate);
  const scale=10**places;
  return fmt(Math.round(reported(value*scale))/scale,places);
}
// At a half step both outlets would round up. Show the next digit for both instead.
function balanceRate(value,permeate=value){
  const places=flowDigits(permeate);
  return reported(permeate*10**places)%1===.5?fmt(value,places+1):flowRate(value,permeate);
}
// Don't round a missed target into what looks like a pass.
function challengeValue(value,max,min=0){
  const label=fmt(value,2);
  if(value>max&&+label<=max)return ">"+label;
  if(value<min&&+label>=min)return "<"+label;
  return label;
}
function levelResponse(rows){
  let high=0, worst=rows.findIndex(r=>r[0]>=60);
  const deviation=i=>Math.abs(rows[i][1]-rows[i][2]);
  // Strict comparisons keep the first sample on a tie.
  for(let i=0;i<rows.length;i++){
    if(rows[i][1]>rows[high][1])high=i;
    if(rows[i][0]>=60&&deviation(i)>deviation(worst))worst=i;
  }
  const peak=rows[high][1],error=deviation(worst);
  const height=challengeValue(peak,70)+" cm",gap=challengeValue(error,1)+" cm";
  return {high,worst,height,gap,passed:peak<=70&&error<=1,summary:`최고 ${height}, 최대 오차 ${gap}`};
}
const experiments = {
  tank:{
    title:"탱크 수위 제어", intro:"유입 밸브를 조절해 수위가 목표에 얼마나 빨리 도달하는지 살펴보세요.",
    model:tank, plot:"시간에 따른 수위", labels:["수위","목표"], x:"s", y:"cm", ymax:100,
    fields:[
      ["목표 수위",25,80,1,68,"cm","초기 수위는 40 cm입니다."],
      ["비례 이득 Kₚ",0,2,.05,.9,"L/(s·cm)","현재 오차에 얼마나 강하게 반응할지 정합니다."],
      ["적분 이득 Kᵢ",0,.15,.005,.035,"L/(s²·cm)","오차가 오래 남을수록 더 크게 보정합니다."],
      ["미분 이득 Kᴅ",0,12,.2,1.8,"L/cm","수위가 빠르게 변할 때 밸브의 반응을 누릅니다."]
    ],
    metrics:[["현재 수위",1,"cm"],["유입 유량",3,"L/s",2],["배수관 유량",4,"L/s",2]],
    challenge:"목표를 68 cm로 두고, 수위가 70 cm를 넘지 않으면서 60초 뒤부터 목표의 ±1 cm 안에 머물게 해보세요.",
    required:[0],
    check:(rows,p,_,format=(score,verdict)=>verdict+score.summary)=>{
      const score=levelResponse(rows);
      return format(score,score.passed?"성공! ":"");
    },
    theory:[
      ["탱크 물수지", "10 dh/dt = qᵢₙ − 4√(h/40) − qₛ", "단면적이 1 m²인 탱크에서는 10 L마다 수위가 1 cm 변합니다. 40 cm에서 유입과 유출은 각각 4 L/s입니다. 수위 h를 cm로 넣습니다."],
      ["넘침 유량", "qₛ = max(0, qᵢₙ − 4√(h/40))  (h = 100 cm)", "배수관으로 빠져나가는 유량은 4√(h/40)입니다. 탱크가 가득 차면 유입 유량 중 배수관 유량을 초과한 만큼 위로 넘칩니다. qₛ는 이때의 넘침 유량입니다. 각 유량의 단위는 L/s입니다."],
      ["PID 제어식", "u = 4 + Kₚe + Kᵢ∫e dt − Kᴅ dh/dt", "오차 e는 목표와 실제 수위의 차입니다. 제어기는 측정 수위의 변화율로 미분항을 구합니다. Kₚ, Kᵢ, Kᴅ의 단위는 각각 L/(s·cm), L/(s²·cm), L/cm입니다."],
      ["밸브와 수치 계산", "", "밸브 명령을 0–24 L/s로 제한하고 포화를 키우는 적분은 멈춥니다. 밸브 시정수는 3초입니다. 수위는 0.2초마다 전진 오일러법으로 계산합니다. 매 단계에서 100 cm를 초과한 부피만 누적합니다. 첫 넘침 기록은 초과한 부피가 처음 계산된 시각이며, 시간 간격에 따라 시각과 누적량이 달라질 수 있습니다. 조건을 바꾸면 처음부터 다시 계산합니다."]
    ], source:["APMonitor의 수위 제어 수지식","https://apmonitor.com/apps/level/instructions.php"]
  },
  reactor:{
    title:"두 반응기의 전환율",intro:"파란색이 진할수록 A의 농도가 높습니다. 출구에 남은 A의 비율과 전환율의 합은 100%입니다.",
    plot:"체류 시간과 전환율",labels:["CSTR","PFR","층류 관형"],x:"min",y:"%",ymax:100,
    // Column 4: segregated laminar-flow reactor at the same tau and k (models.js laminar).
    model:p=>reactor(p).map(r=>[...r,laminar(r[0],r[3])]),
    fields:[
      ["체류 시간",0,10,.05,2,"min","반응기 부피를 유입 체적 유량으로 나눈 값입니다."],
      ["반응 온도",10,60,1,25,"°C","두 반응기 내부의 온도를 일정하게 유지합니다."],
      ["25 °C에서 속도 상수",.05,1,.05,.5,"min⁻¹","온도에 따라 바뀐 값은 장치 그림 아래에 표시됩니다."]
    ],
    // The laminar view trades the rate-constant reading (also printed under the drawing) for its conversion.
    get metrics(){return [["CSTR 전환율",1,"%"],["PFR 전환율",2,"%"],laminarView?["층류 전환율",4,"%"]:["속도 상수",3,"min⁻¹",3]]},
    challenge:"25 °C, 속도 상수 0.50 min⁻¹에서 PFR 전환율이 80%를 처음 넘는 체류 시간을 0.05분 단위로 찾으세요.",
    required:[1,2],
    check:(rows,[t],r)=>(r[2]<80?"시간을 늘려 보세요. ":rows[Math.round(t*20)-1][2]>80?"더 짧게 줄일 수 있어요. ":"성공! ")+ "PFR 전환율 "+fmt(r[2],2)+"%",
    theory:[
      ["반응기 가정", "", "일정한 밀도, 정상상태, 등온, 비가역 1차 반응 A → B를 가정합니다. 공간 시간 τ는 반응기 부피를 입구 체적 유량으로 나눈 값입니다. 가로축은 서로 다른 설계 조건을 나타냅니다. 0분은 반응할 시간이 없어 A가 그대로 남는 수학적 한계입니다."],
      ["완전혼합형 반응기", "CSTR    X = kτ / (1 + kτ)", "완전혼합형 반응기(CSTR)는 내부와 출구의 농도가 같습니다. 공급 몰유량에 전환율을 곱한 값이 반응 속도와 부피의 곱과 같아집니다."],
      ["관형 반응기", "PFR    X = 1 − exp(−kτ)", "관형 반응기에서 플러그 흐름(PFR)을 가정하면 흐름 방향으로 A의 농도가 감소합니다. dC/dτ = −kC를 입구 농도부터 적분합니다. 예시 활성화 에너지 42 kJ/mol을 사용합니다."],
      ["층류 관형 반응기", "1 − X = (1 − a)e⁻ᵃ + a²E₁(a)    a = kτ/2", "관 안의 속도가 포물선 분포 u = 2ū(1 − r²/R²)이고 반경 방향 확산이 없으면 각 유선이 따로 반응합니다. 체류시간 분포 E(t) = τ²/(2t³) (t ≥ τ/2)로 출구 농도를 평균하면 위 식이 나옵니다. E₁은 지수 적분입니다. 같은 τ에서 전환율은 항상 PFR보다 낮습니다. kτ가 약 0.17보다 크면 CSTR보다 높고, 그보다 작으면 CSTR보다 0.1%p 이내로 조금 낮습니다. 흐름 막대에서 층류 분포를 고르면 그래프에 회색 점선으로 나타납니다. 실제 관에서는 반경 방향 분자 확산이 층 사이 농도 차를 줄이므로 전환율이 이 값과 PFR 사이에 놓입니다."],
      ["온도와 속도 상수", "k(T) = k₂₅ exp[(42000/8.314)(1/298.15 − 1/T)]", "온도 T는 K, 속도 상수 k는 min⁻¹입니다. 전환율 X에 100을 곱해 백분율로 표시합니다. 그림에서 출구에 남은 A의 비율은 입구 농도에 대한 출구 농도의 비로, 1 − X입니다. 관을 따라 나타나는 색은 체류 시간에 따른 농도를 단계별로 그린 것입니다. 입자의 이동은 부피가 일정할 때 체류 시간에 따른 상대 속도를 나타내며, 온도가 오르면 입자색이 청록색에서 주황색으로 변합니다."]
    ], source:["미시간대학교 반응공학 설계식","https://public.websites.umich.edu/~elements/7e/02chap/summary.html"]
  },
  membrane:{
    title:"막 여과와 농축",intro:"막을 통과한 물과 남은 농축액의 유량을 비교하세요.",
    plot:"막간 압력과 유량",labels:["투과액","농축액"],x:"bar",y:"L/h",ymax:600,model:membrane,
    fields:[
      ["막간 압력",0,1.8,.01,1,"bar","압력이 높아지면 막을 통과하는 물이 늘어납니다."],
      ["막 면적",.5,4,.1,2,"m²","같은 플럭스에서도 면적에 따라 투과량이 달라집니다."],
      ["공급 유량",300,600,10,360,"L/h","농도가 1 g/L인 용액을 공급합니다."],
      ["총 저항",1,4,.1,1,"×10¹³ m⁻¹","막과 오염층의 저항을 더한 값입니다."]
    ],
    metrics:[["투과 유량",1,"L/h"],["플럭스",3,"LMH"],["농축액",4,"g/L",2]],
    challenge:"공급 유량 360 L/h에서 용질 농도를 2.00 g/L로 맞춰 보세요. 허용 오차는 ±0.02 g/L입니다.",
    required:[2],
    check:(rows,p,r)=>(Math.abs(r[4]-2)<=.02?"성공! ":"")+"투과액으로 빠져나간 비율 "+percentage(r[1]/p[2]*100)+"%",
    theory:[
      ["여과 조건", "", "한 번 통과하는 정상상태 여과를 가정합니다. 용질은 막에 완전히 걸리고 용액의 점도는 0.001 Pa·s로 고정합니다. 삼투압, 농도 분극과 시간에 따른 오염 변화는 제외합니다. 이 모형에서 막간 압력이 0 bar이면 공급액이 전부 농축액 출구로 나가고 농도도 그대로입니다."],
      ["플럭스와 투과 유량", "J = ΔP / (μR)       Qₚ = JA", "압력은 bar에서 Pa로 바꿔 사용합니다. m/s에 3,600,000을 곱하면 LMH, 즉 L/(m²·h)가 됩니다. J는 면적당 투과 유량, A는 막 면적입니다."],
      ["농축액 수지", "Qᵣ = Q_F − Qₚ       Cᵣ = C_F Q_F / Qᵣ", "공급액의 용질이 모두 농축액으로 나오므로 용질 질량 유량은 보존됩니다. 설정 범위에서는 투과 유량이 공급 유량보다 작습니다. 그림에서 두 출구 유량의 합이 공급 유량과 맞도록 필요한 경우 소수 한 자리를 더 표시합니다. 이때 계기판의 ‘약’은 반올림한 값이라는 뜻입니다."]
    ], source:["KIT의 막 여과 저항 모델","https://publikationen.bibliothek.kit.edu/1000160855/151092656#page=39"]
  }
};
const text=(x,y,str,cls="",anchor="middle")=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${str}</text>`;
const {pipe,part,bolt,flange,shadow,repeat,steel,rim,dark,trim}=metalwork;
const arrow=(x,y,angle=0)=>`<path transform="translate(${x} ${y}) rotate(${angle})" d="M-7 -6L5 0 -7 6Z" fill="var(--ink)"/>`;
function valve(x,y){
  return `<g transform="translate(${x} ${y})" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
    <path d="M-18-10L0-6 18-10V10L0 6 -18 10Z" fill="${rim}"/>
    <circle r="11" fill="${steel}"/><path d="M-8-8V-17H8V-8Z" fill="${rim}"/>
    <path d="M-8-17L-12-35H12L8-17Z" fill="${steel}"/><rect x="-6" y="-33" width="12" height="14" rx="1" fill="${dark}"/>
    <path id="valveStem" d="M0-19V-27" stroke="#ffbe75" stroke-width="4"/>
    <rect x="-6" y="-53" width="12" height="7" rx="2" fill="${steel}"/>
    <path d="M-21-36Q-20-48 0-48T21-36V-33H-21Z" fill="url(#m-amber)"/>
    <path d="M-23-35H23" stroke-width="3"/>
    ${bolt(-16,-35,.55)}${bolt(16,-35,.55)}
    ${flange(-24,0)}${flange(24,0)}
  </g>`;
}
const defs=`<defs>
<linearGradient id="glass">${["#849eaf","#f9fcff","#c0d4e2","#f1f8fb","#869fac"].map((k,i)=>`<stop offset="${i/4}" stop-color="${k}"/>`).join("")}</linearGradient>
<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="var(--quiet)" opacity=".17"/></pattern>
</defs><rect width="680" height="268" fill="url(#dots)"/>`;
function vesselPath(x,b,w,top) {
  const rx=w/2,ry=w*.073;
  return `M${x} ${top}V${b}a${rx} ${ry} 0 0 0 ${w} 0V${top}a${rx} ${ry} 0 0 0 -${w} 0Z`;
}
function circulation(reactor){
  if(reactor)return transportField.markup("var(--thermal)");
  return `<g id="impact" fill="none" stroke="#fff" stroke-width="1.6">
    ${repeat(2,i=>`<ellipse data-stream="jet" data-kind="ripple" data-seed="${i*52}"/>`)}
    </g>${transportField.markup()}`;
}
function vessel(x,y,w,h,fraction,liquid) {
  const b=y+h,rx=w/2,cx=x+rx,ry=w*.073,level=b-h*fraction;
  const path=top=>vesselPath(x,b,w,top);
  const band=(base,height)=>{
    const X=x-3,W=w+6;
    return `<path d="M${X} ${base}a${W/2} ${ry} 0 0 0 ${W} 0v${height}a${W/2} ${ry} 0 0 1 -${W} 0Z" stroke="${dark}" stroke-width="1.6" fill="${steel}"/>
      ${repeat(9,i=>{const phi=(i+1)*Math.PI/10;return bolt(cx+rx*Math.cos(phi),base+height/2+ry*Math.sin(phi),.57)})}`;
  };
  const right=x+w;
  return `<g stroke-linejoin="round">
    <path d="${path(y)}" fill="url(#glass)" stroke="${dark}" stroke-width="2"/>
    <ellipse cx="${cx}" cy="${y}" rx="${rx+3}" ry="${ry+2}" fill="${steel}" stroke="${dark}" stroke-width="1.7"/>
    <ellipse cx="${cx}" cy="${y}" rx="${rx-5}" ry="${ry-2}" fill="${liquid?"#c1d2df":"url(#m-casing)"}" stroke="${trim}"/>
    <path id="fluidBody" d="${path(level)}" fill="${liquid||"url(#m-liquid)"}"/>
    <ellipse id="surface" cx="${cx}" cy="${level}" rx="${rx}" ry="${ry}" fill="${liquid||"#4bbff5"}" stroke="#2169a7" stroke-width="1.2"/>
    <ellipse id="glint" cx="${cx}" cy="${level}" rx="${rx-1}" ry="${ry-1}" fill="#fff" opacity=".25"/>
    ${circulation(!!liquid)}
    <path d="${path(y)}" fill="url(#m-clear)" stroke="${dark}" stroke-width="1.6"/>
    <path d="M${x+22} ${y+ry+4}V${b-6}M${right-27} ${y+ry+5}V${b-12}" stroke="#fff" stroke-width="5" opacity=".4"/>
    ${[x-2,right-11].map((X,i)=>`<rect x="${X}" y="${y+4}" width="13" height="${h-8}" rx="2" fill="${steel}" stroke="${trim}"/>
      <path d="M${X+(i?0:13)} ${y+10}v${h-18}" stroke="${dark}" stroke-width="2"/>
      ${repeat(4,j=>bolt(X+6.5,y+18+(h-36)*j/3,.67))}`).join("")}
    ${band(b-8,9)}${band(y,9)}
    ${liquid?"":repeat(9,i=>`<path d="M${right-15} ${b-(i+1)*h/10}h-${i===4?23:13}" stroke="#f8fcff" opacity=".9" stroke-width="2"/>`)}
    </g>`;
}
const concentration=f=>`color-mix(in srgb, var(--water) ${fmt(f*100,3)}%, var(--bright))`;
const remaining=x=>x>=99.95?"0.1% 미만":fmt(100-x)+"%";
const tubeLabel=r=>laminarView?"층류 관형 · A "+remaining(r[4]):"PFR 관형 · A "+remaining(r[2]);
// Laminar view: a longitudinal section as nested strokes. Each layer follows
// one streamline at radius r with speed 2ū(1 − r²), so it needs 1/(2(1 − r²))
// of the plug-flow time to reach the same point of the tube.
const lanes=[["wall",28,.82],["middle",18,.47],["core",8,.15]].map(([id,width,r])=>[id,width,1/(2*(1-r*r))]);
let laminarView=false;
function tube(d){
  const bands=(width,f)=>`<g stroke-width="${width}">`+repeat(40,i=>{
    const end=((40-i)/40)**2;
    return `<use href="#tube" data-end="${end}" data-f="${f}" stroke="${concentration(Math.exp(-d*end*f))}" stroke-dasharray="${end} 2"/>`;
  })+"</g>";
  const route="M413 62H575a31 31 0 0 1 0 62H445a31 31 0 0 0 0 62H601";
  const edge=width=>`<use href="#tube" stroke="var(--ink)" stroke-opacity=".35" stroke-width="${width+1.6}"/>`;
  const layers=laminarView?lanes.map(([id,width,f],j)=>(j?edge(width):"")+bands(width,f)+flow.line(id,route,width,"var(--thermal)",17*width,.05)).join(""):bands(28,1);
  return `<defs><path id="tube" pathLength="1" d="${route}"/></defs>
    <g fill="none" stroke-width="28"><use href="#tube" stroke="${dark}" stroke-width="38"/>
    <use href="#tube" stroke="#91aabd" stroke-width="35"/><use href="#tube" stroke="#f8fdff" stroke-width="32"/>${layers}
    <use href="#tube" stroke="#17476b" opacity=".32" stroke-width="4" transform="translate(0 11)"/>
    <use href="#tube" stroke="#fff" opacity=".72" stroke-width="3.4" transform="translate(0 -9)"/>
    <use href="#tube" stroke="#fff" opacity=".28" stroke-width="2" transform="translate(0 -5)"/></g>
    ${laminarView?"":flow.line("channel",route,6,"var(--thermal)",54,.08)+
    `<g opacity=".66" transform="translate(0 6)">${flow.line("channel",route,2,"#51bdef",21,.06)}</g>`}
    ${[62,124,186].map(y=>[458,564].map(x=>`<rect x="${x-6}" y="${y-19}" width="12" height="38" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.1"/>${bolt(x,y,.69)}`).join("")).join("")}
    ${flange(412,62,1.55)}${flange(603,186,1.55)}`;
}
// Project the three horizontal planes from a shared oblique camera.
function crossflow([,q,w],angle){
  const a=angle*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  // At a fixed screen x, depth spans 112/c. Keep its projected height constant
  // so both flow paths stay in the gaps even at the steepest rotation.
  const pitch=.29*c;
  const project=(x,y,z)=>[340+c*x-s*y,z+pitch*(s*x+c*y)];
  const line=(z,points)=>"M"+points.map(([x,y])=>project(x,y,z)).join("L");
  const path=(d,fill)=>`<path d="${d}" fill="${fill==="bright"?"url(#m-panel)":fill==="water"?"url(#m-liquid)":"var(--"+fill+")"}" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/>`;
  const plate=(z,h,face,detail,marks="")=>{
    const corners=[[-148,-56],[148,-56],[148,56],[-148,56]];
    const side=(i,color)=>{
      const edge=corners.slice(i,i+2);
      return path(line(z,edge)+"L"+line(z+h,edge.reverse()).slice(1)+"Z",color);
    };
    return `<g class="plate" style="--shift:${128-z}px">${side(1,"quiet")}${side(2,"grid")}
      ${path(line(z,corners)+"Z",face)}
      <g transform="matrix(${c} ${s*pitch} ${-s} ${c*pitch} 340 ${z})">${detail}</g>${marks}</g>`;
  };
  const ports=[-131,131].flatMap(x=>[-39,39].map(y=>`<circle cx="${x}" cy="${y}" r="8" fill="url(#m-casing)" stroke="#6d8598" stroke-width="4"/>`)).join("");
  const edgeSeal=`<rect x="-141" y="-50" width="282" height="100" rx="8" fill="none" stroke="#29495b" stroke-width="3"/>`;
  const grooves=Array.from({length:9},(_,i)=>`<path d="M-118 ${8*i-32}h236" stroke="var(--quiet)" stroke-width="3"/>`).join("");
  const feed=`<rect x="-115" y="-38" width="230" height="76" rx="14" fill="var(--glass)" stroke="var(--quiet)" stroke-width="4"/><rect x="-112" y="-35" width="224" height="70" rx="10" fill="url(#m-weave)"/>`;
  const along=`<g class="feed"><path d="${line(52,[[-148,0],[148,0]])}" stroke="var(--water)" stroke-width="3"/>
    ${[-48,48].map(x=>arrow(...project(x,0,52),Math.atan2(s*pitch,c)*180/Math.PI)).join("")}</g>`;
  const name=(z,label)=>{
    const [x,y]=project(-148,56,z);
    return `<path d="M${x} ${y}H164L149 ${z}H126" stroke="var(--quiet)" stroke-width="1.6" fill="none"/>
      <circle cx="${x}" cy="${y}" r="3" fill="var(--ink)"/>`+text(14,z+6,label,"label","start");
  };
  const output=(y,label,rate,style="")=>text(666,y-8,label,"label "+style,"end")+text(666,y+21,rate+" L/h","rate","end");
  const split=144*w/(q+w);
  const through=z=>q===0?"":[-65,0,65].map(x=>{
    const [u,v]=project(x,0,z);
    return `<g class="through"><path d="M${u} ${v}v25m-7-8 7 8 7-8" fill="none" stroke="var(--blue)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${flow.line("flux",`M${u} ${v}v21`,2.7,"#1460b4",x/4+z,0)}</g>`;
  }).join("");
  const topFlow=flow.line("feed",line(52,[[-143,-20],[0,-20]]),4,"#0b90c6")+
    flow.line("retained",line(52,[[0,-20],[143,-20]]),4,"#08679e",15);
  const collection=[-24,0,24].map(y=>flow.line("water",`M-110 ${y}H110`,3.5,"#008eae",y,.05)).join("");
  return plate(204,12,"bright",edgeSeal+grooves+collection+ports)
    +through(155)
    +plate(128,4,"water",`<path d="M-140 -48h280v96h-280Z" fill="none" stroke="var(--bright)" stroke-width="3"/>`)
    +through(83)
    +plate(52,12,"bright",edgeSeal+feed+ports,along+topFlow)
    +`<g class="parts">${name(52,"공급 유로")}${name(128,"분리막")}${name(204,"지지체")}
      <rect x="522" y="78" width="144" height="10" fill="var(--blue)"/>
      <rect id="retained" x="522" y="78" width="${split}" height="10" fill="var(--orange)"/>
      ${output(38,"공급액",fmt(q+w))}${output(132,"농축액",balanceRate(w,q),"set")}${output(210,"투과액",balanceRate(q),"water")}</g>`;
}
function apparatus(r,angle) {
  if(key==="membrane" && !$("rotation").hidden)return crossflow(r,angle);
  const [,a,b,c]=r;
  if(key==="tank"){
    const target=228-1.8*b;
    const ticks=repeat(21,i=>`<path d="M448 ${228-i*9}h${i%5?6:13}" class="outline"/>${i%5?"":text(470,233-i*9,i*5,"","start")}`);
    return `${shadow(333,246,142,12)}
      <path d="M132 44V16H550V74" class="signal"/>
      ${[264,402].map(x=>part("foot",x,224)).join("")}
      ${pipe("M333 234V246Q333 257 345 257H650",13)}
      ${flow.line("drain","M333 234V246Q333 257 345 257H645",5)}${flange(426,257,.75)}${flange(558,257,.75)}${arrow(648,257)}
      ${vessel(233,48,201,180,a/100)}
      <path id="inlet" stroke="#199de4" opacity=".78" stroke-linecap="round"/>
      ${pipe("M32 91H176Q194 91 194 73V57Q194 43 209 43H258Q268 43 268 54V74")}
      <g id="jet" data-stream="jet"><path id="jetShine" stroke="#c4f7ff" stroke-linecap="round" stroke-dasharray="6 8 2 14 7 11 3 13"/></g>
      ${flow.line("feed","M33 91H176Q194 91 194 73V57Q194 43 209 43H258Q268 43 268 54V74",5.6)}
      ${flange(194,66,.83,90)}${flange(268,68,.72,90)}${valve(132,91)}${arrow(62,91)}
      ${text(69,125,"유입","label")}
      <rect x="521" y="73" width="58" height="60" rx="9" fill="url(#m-panel)" stroke="${dark}" stroke-width="1.6"/>
      <rect x="526" y="78" width="48" height="48" rx="6" fill="#f8fdff" stroke="${trim}" stroke-width="1.4"/>
      <path d="M535 117h9m4 0h4m4 0h8" stroke="#2071db" stroke-width="3"/>
      ${text(550,106,"PID","label")}<path id="pidLead" d="M550 133V155H513V${target}H499" class="signal"/>
      ${text(625,88,"목표","label set")}${text(625,114,b+" cm","set targetValue")}
      <g id="targetLine" transform="translate(0 ${target})">
        <path d="M229 0H440" class="signal"/><path d="M230 0l-10-6v12Z" fill="var(--orange)"/>
      </g>${ticks}
      <g id="spillState"></g>${text(615,237,"유출","label")}`;
  }
  if(key==="reactor")return `
    ${shadow(185,211,115,9)}${shadow(512,210,146,9)}
    ${part("foot",133,189,.88)}${part("foot",237,189,.88)}
    ${pipe("M28 95H107M265 163H320")}
    ${flow.line("channel","M28 95H107M265 163H316",5,"var(--thermal)")}${arrow(52,95)}${flange(86,95)}${flange(283,163)}${arrow(317,163)}
    ${vessel(105,69,160,123,.73,concentration(1-a/100))}
    <path d="M102 69C106 42 264 42 268 69C236 83 136 83 102 69Z" stroke="${dark}" fill="${steel}" stroke-width="1.6"/>
    <path d="M126 65q27-12 58-10" stroke="white" stroke-width="2" opacity=".88" fill="none"/>
    <g stroke="${dark}" stroke-width="1.3">
     <rect x="181" y="61" width="8" height="119" fill="${steel}"/>
     <path d="M145 160l35 9v9l-35-5Zm80 21-36-5v-10l36 3Z" fill="${rim}"/>
     <ellipse cx="185" cy="172" rx="9" ry="7" fill="${steel}"/>
     <path d="M142 163L130 157V109L142 105Z M228 163L240 157V109L228 105Z" fill="url(#m-steel)" opacity=".46"/>
     <path d="M137 60v77M225 60h11v96" fill="none" stroke-width="3"/>
    </g>
    ${part("drive",185,48)}${flange(137,58,.6,90)}
    <path d="M340 32V209" stroke="var(--grid)" stroke-width="1.3"/>
    ${[458,564].map(x=>`<rect x="${x-7}" y="34" width="14" height="171" rx="2" stroke="${dark}" fill="${steel}"/>${part("foot",x,195,.68)}`).join("")}
    ${pipe("M359 62H413M601 186H654")}
    ${flow.line("channel","M359 62H413M601 186H650",5,"var(--thermal)")}${arrow(380,62)}${arrow(651,186)}
    ${tube(c*r[0])}${arrow(520,62)}${arrow(504,124,180)}${arrow(520,186)}
    ${text(185,241,"CSTR 완전혼합형 · A "+remaining(a),"label outlet")}
    ${text(502,241,tubeLabel(r),"label outlet")}`;
  const permeate=repeat(11,i=>`<path class="fluxArrow" d="M${200+i*28} 137v26m-5-6 5 6 5-6" fill="none" stroke="var(--blue)" stroke-width="2.25"/>`);
  const rail=(y)=>`<rect x="149" y="${y}" width="378" height="21" rx="4" stroke="${dark}" stroke-width="1.6" fill="${rim}"/>
    ${repeat(11,i=>bolt(165+i*34.5,y+10.5,.93))}`;
  return `
    ${shadow(338,201,216,12)}
    ${pipe("M22 96H166M514 96H651M338 184V219Q338 231 351 231H544")}
    ${flow.line("feed","M23 96H166",5.6)}
    ${flow.line("retained","M514 96H646",5.6,"#1167ac",9)}
    ${flow.line("water","M338 184V219Q338 231 351 231H538",5.6,"#009ab9",21,.14)}
    ${flange(130,96,1.12)}${flange(546,96,1.12)}${flange(338,207,.8,90)}
    ${arrow(76,96)}${arrow(649,96)}<g id="outArrow">${arrow(541,231)}</g>
    <rect x="154" y="51" width="368" height="140" rx="10" stroke="${dark}" stroke-width="2" fill="${steel}"/>
    <rect x="178" y="69" width="320" height="110" rx="7" fill="#f7fcff" stroke="${dark}" stroke-width="2"/>
    <path d="M173 69H503V120H173Z" fill="url(#m-liquid)" opacity=".23"/>
    <path d="M179 71h318M180 115h316" stroke="#eaffff" opacity=".94" stroke-width="3"/>
    <path d="M175 120H501" stroke="#163c59" stroke-width="4"/>
    <path d="M175 123H501" stroke="#138bcf" stroke-width="3"/>
    <rect x="176" y="125" width="326" height="8" fill="url(#m-weave)" stroke="${dark}"/>
    ${transportField.markup("#0874ae")}
    <clipPath id="feedWindow"><rect x="180" y="71" width="316" height="48" rx="5"/></clipPath>
    <g clip-path="url(#feedWindow)">
      ${repeat(14,i=>`<circle data-solute="${i}" r="${3.4+i*.17}"
        cy="${79+((i*19+i*i*7)%30)}" fill="url(#m-bead)"/>`)}
    </g>
    <g id="filtrate">
      ${repeat(6,i=>flow.line("flux",`M${217+48*i} 111v46`,3,"#00a2cb",i*17,.04))}
      ${flow.line("water","M191 162H321Q338 162 338 178M486 162H355Q338 162 338 178",4,"#009ab9",20,.25)}
    </g>
    ${permeate}
    ${repeat(10,i=>`<path d="M${188+i*32} 173v-5h14v5" fill="url(#m-rim)" stroke="${trim}"/>`)}
    ${[164,512].map(x=>`<rect x="${x-6}" y="43" width="12" height="156" rx="1" fill="${steel}" stroke="${trim}"/>
    ${[46,194].map(y=>`<rect x="${x-10}" y="${y-4}" width="20" height="8" rx="2" fill="${steel}" stroke="${dark}"/>`).join("")}`).join("")}
    ${rail(48)}${rail(173)}
    ${text(80,75,"공급액","label")}${text(600,75,"농축액","label")}${text(595,237,"투과액","label")}
    ${text(340,33,"용질 100% 차단","label")}${text(80,128,fmt(a+b)+" L/h","rate")}
    ${text(600,128,balanceRate(b,a)+" L/h","rate")}${text(434,216,balanceRate(a)+" L/h","rate")}`;
}
let key, ex, p, rows, cursor, anim, start, reference, displayed;
const drafts=new Map();
const fill=el=>el.style.setProperty("--pos",100*(+el.value-el.min)/(el.max-el.min)+"%");
function fieldText([,,,step,,unit],value) {
  return fmt(value,(String(step).split(".")[1]||"").length)+(unit?" "+unit:"");
}
function updateField(i) {
  const field=$("field"+i), param=ex.fields[i];
  p[i]=+field.value;
  const value=fieldText(param,p[i]);
  $("value"+i).setAttribute("aria-label",param[0]+" "+value+" 직접 입력");
  field.setAttribute("aria-valuetext",value);
  fill(field);
}
function select(reset=false) {
  const hash=location.hash.slice(1);
  // No hash (a fresh open) or #home shows the landing page.
  const landing = hash==="" || hash==="home";
  const studying = hash==="study" || hash.startsWith("study/");
  const returning = !$("study").hidden || !$("landing").hidden;
  $("landing").hidden=!landing;
  $("experiment").hidden=studying||landing;
  $("study").hidden=!studying;
  $("save").hidden=studying||landing;
  $("skip").textContent=landing?"본문으로 이동":studying?"실습 내용으로 이동":"실험 조건으로 이동";
  if(!landing)$("home").removeAttribute("aria-current");
  if(studying){
    pause();
    if($("editor").open)$("editor").close();
    document.querySelectorAll("nav a").forEach(a=>a.removeAttribute("aria-current"));
    $("learn").setAttribute("aria-current","page");
    study.open(hash.slice(6)||$("learn").dataset.lesson);
    return;
  }
  $("learn").removeAttribute("aria-current");
  if(landing){
    pause();
    if($("editor").open)$("editor").close();
    document.querySelectorAll("nav a").forEach(a=>a.removeAttribute("aria-current"));
    $("home").setAttribute("aria-current","page");
    document.title="Process Lab | 화학공학 실험실";
    // The first visit still prepares the tank lab behind the landing page.
    if(key)return;
  }
  const next=Object.hasOwn(experiments,hash)?hash:"tank";
  if(!reset && !returning && key===next)return;
  pause();
  if($("editor").open)$("editor").close();
  if(key && !reset){
    drafts.set(key,{values:p,notes:$("notes").open,reference});
    window.scrollTo(0,0);
  }
  key=next; ex=experiments[key];
  const draft=reset?null:drafts.get(key);
  reference=draft?.reference;
  if(!landing){
    document.querySelectorAll("nav a").forEach(a=>{
      if(a.hash==="#"+key)a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    document.title=ex.title+" | Process Lab";
  }
  $("title").textContent=ex.title;
  $("subtitle").textContent=ex.intro;
  $("graphTitle").textContent=ex.plot;
  $("exercise").textContent=ex.challenge;
  $("transport").hidden=key!=="tank";
  const flowNote={
    tank:"단면 폭과 안쪽 길이를 각각 1 m로 두고 수심 0.10~1.00 m 사이의 8개 해석을 보간합니다. 수면 상승률은 (유입 − 배수 − 넘침)을 단면적으로 나눈 값입니다. 입자는 선택한 수위에 맞춰 움직이는 좌표계로 그립니다. 수위의 시간축과 입자의 재생 배속은 별개입니다.",
    reactor:"완전혼합형은 입·출구와 교반 날개의 힘을 단순화한 단면입니다. 유량을 부피로 나눈 값은 1/τ입니다. 관형에서는 입자가 체류 시간 τ 동안 관 전체를 통과하며, 파란 바탕은 잔류 농도, 청록~주황 표시는 온도입니다. 전환율은 이상 반응기 식으로 계산합니다. 0분에서는 속도장이 정의되지 않습니다. 0.05분보다 작은 전환 구간에는 입자를 숨깁니다.",
    membrane:"간격이 1 mm인 예시 유로의 체적을 막 면적 × 간격으로 둡니다. 입구 유량과 균일한 막 투과량으로 유로의 속도장을 조합합니다. 큰 점은 막을 통과하지 않는 용질입니다. 분해도에서는 각 층의 흐름 방향만 표시합니다."
  };
  $("theory").innerHTML=ex.theory.map(([title,formula,detail])=>`
    <div class="law"><div><h3>${title}</h3>${formula?`<p class="equation">${formula}</p>`:""}</div>
    <p>${detail}</p></div>`).join("")+
    `<div class="law"><div><h3>단면의 유동 계산</h3><p class="equation">∇·u = 0　−μ∇²u + ∇p = f</p>
      <button class="textbtn" id="velocityFile" type="button">속도장 CSV 저장</button></div>
      <div><p>${flowNote[key]}</p><p>scikit-fem으로 미리 푼 2차원 정상 스토크스 유동을 현재 조건에 맞춰 합성합니다. 점성 지배 단면의 예시이며 난류, 수면 파동과 장치의 실제 3차원 형상은 생략합니다. 외부 배관의 빛줄기는 상대 유량을 나타냅니다.</p>
      <p>속도 벡터는 현재 단면의 이동 방향을 가리킵니다. 작은 흐름도 보이도록 화면상 최대 속도에 대한 비율의 제곱근으로 길이를 정합니다. 정량 비교에는 CSV를 사용하세요.</p><p>CSV는 가로 81점, 세로 41점입니다. 왼쪽 위가 원점이고 오른쪽과 아래가 양의 방향입니다. 속도는 초당 폭과 깊이의 비율이며 마지막 열은 수면 이동을 뺀 세로 속도입니다. 재생 배속은 제외합니다.</p></div></div>
    <p class="source">교육용 예시 조건으로 계산한 모형입니다.
    <a href="${ex.source[1]}" target="_blank" rel="noopener">${ex.source[0]}</a></p>`;
  $("velocityFile").onclick=()=>{pause();motion.settle();transportField.download()};
  $("cellTools").hidden=key!=="membrane";
  if(!draft && key==="tank")$("time").value=$("time").defaultValue;
  if(!draft && key==="membrane"){
    $("explode").setAttribute("aria-pressed","false");
    $("rotation").hidden=true;
    $("angle").value=$("angle").defaultValue;
  }
  if(key==="membrane"){
    $("theory").insertAdjacentHTML("beforeend",'<p class="source">분해도에서 공급액은 위쪽 유로를 따라 흐릅니다. 아래쪽 화살표는 막과 지지체를 지나는 물의 방향을 나타냅니다. 투과량은 그림 오른쪽의 수치로 확인하세요. 참고 장치의 상하 배치를 뒤집고 고정구와 밀봉재를 생략했습니다. 층을 구분하기 쉽도록 회전 각도에 따라 시점을 조정합니다. 층 사이 간격과 두께는 실제 치수와 다릅니다. <a href="https://media.sterlitech.com/media/wysiwyg/Manual2018/Manual_CF042P_CF.pdf#page=5" target="_blank" rel="noopener">Sterlitech CF042P 구조도와 조립 설명</a></p>');
  }
  if(!reset)$("notes").open=draft?.notes??false;
  p=draft?.values??ex.fields.map(f=>f[4]);
  $("params").innerHTML=ex.fields.map(([name,min,max,step,,,hint],i)=>`
    <div class="parameter"><label for="field${i}">${name}</label>
      <input id="field${i}" type="range" min="${min}" max="${max}" step="${step}" value="${p[i]}" aria-describedby="hint${i}">
      <button id="value${i}" class="reading" aria-haspopup="dialog" title="${name} 직접 입력"></button>
      <p id="hint${i}">${hint}</p></div>`).join("");
  p.forEach((_,i)=>{
    updateField(i);
    $("value"+i).onclick=()=>editNumber(i);
    $("field"+i).oninput=()=>{pause();updateField(i);calculate()};
  });
  calculate(true);
}
function editNumber(index){
  pause();motion.settle();
  const field=ex.fields[index], range=field?$("field"+index):$("time");
  const scale=field?1:rows[1][0], unit=field?field[5]:"초";
  const editor=$("editor"), amount=$("amount");
  $("editLabel").textContent=field?field[0]:"재생 시각";
  $("unit").textContent=unit;
  amount.min=range.min*scale;
  amount.max=range.max*scale;
  amount.step=range.step*scale;
  amount.value=+(range.value*scale).toPrecision(10);
  const suffix=unit==="초"?"초":" "+unit;
  $("limits").textContent=`${amount.min}~${amount.max}${suffix} · ${amount.step} 간격`;
  if(field && reference)$("limits").append("\n기준 "+fieldText(field,reference.params[index]));
  amount.oninput=()=>{
    amount.removeAttribute("aria-invalid");
    $("issue").textContent="";
  };
  amount.oninput();
  $("editForm").onsubmit=e=>{
    e.preventDefault();
    if(!amount.validity.valid){
      const v=amount.validity;
      if(v.badInput||v.valueMissing)$("issue").textContent="숫자를 입력하세요.";
      else if(v.rangeUnderflow||v.rangeOverflow)$("issue").textContent=`${amount.min}에서 ${amount.max} 사이의 값을 입력하세요.`;
      else{
        const near=amount.cloneNode();
        near.stepDown();
        const low=near.value;
        near.stepUp();
        $("issue").textContent=`입력 간격에 맞는 가까운 값은 ${low} 또는 ${near.value}입니다.`;
      }
      amount.setAttribute("aria-invalid","true");
      amount.focus();
      return;
    }
    range.value=amount.valueAsNumber/scale;
    if(field){
      updateField(index);
      setReading($("value"+index),fieldText(field,p[index]));
      calculate(false,true);
    }else{
      cursor=+range.value;
      draw(false,true);
    }
    editor.close();
  };
  editor.showModal();
  amount.select();
}
$("cancel").onclick=()=>$("editor").close();
$("clock").onclick=()=>editNumber();
function missingConditions(){
  return ex.required.filter(i=>p[i]!==ex.fields[i][4]);
}
let curveInputs;
function calculate(rebuild=false,typed=false) {
  // For steady-state runs the first field only moves the selected point.
  if(rebuild || key==="tank" || p.some((x,i)=>i>0 && x!==curveInputs[i])){
    rows=ex.model(p);
    curveInputs=p.slice();
  }
  cursor=key==="tank"?+$("time").value:Math.round(p[0]/rows[1][0]);
  showReference();
  draw(rebuild,rebuild,typed);
  const missing=missingConditions();
  $("prepare").hidden=!missing.length;
  if(!missing.length){
    const answer=ex.check(rows,p,rows[cursor],levelLinks);
    // Leave unchanged live regions alone while the user drags a control.
    if($("answer").textContent!==(answer.textContent??answer))$("answer").replaceChildren(answer);
    return;
  }
  setReading($("answer"),missing.map(i=>{
    const field=ex.fields[i];
    return field[0]+" "+fieldText(field,field[4]);
  }).join("\n"));
}
$("prepare").onclick=()=>{
  pause();
  for(const i of missingConditions()){
    $("field"+i).value=ex.fields[i][4];
    updateField(i);
  }
  calculate();
  $("answer").focus({preventScroll:true});
  $("answer").scrollIntoView({block:"nearest"});
};
function levelLinks({high,worst,height,gap},verdict){
  const result=document.createDocumentFragment();
  result.append(verdict);
  const peak=["최고 수위",height],error=["60초 이후 최대 오차",gap];
  function link(i,...lines){
    const btn=document.createElement("button"), seconds=fmt(rows[i][0]);
    btn.innerHTML=`<span>${lines.map(([label,value])=>`<span>${label} <b>${value}</b></span>`).join("")}</span><time datetime="PT${seconds}S">${seconds}초</time>`;
    btn.title="그래프에서 "+seconds+"초 보기";
    btn.setAttribute("aria-label",lines.map(line=>line.join(" ")).join(", ")+", "+seconds+"초로 이동");
    btn.setAttribute("aria-controls","time diagram chart");
    btn.onclick=()=>jumpToSample(i);
    result.append(btn);
  }
  if(high===worst)link(high,peak,error);
  else{link(high,peak);link(worst,error)}
  return result;
}
function jumpToSample(i){
  pause();cursor=i;draw();
  $("time").focus();
  const top=$("diagram").getBoundingClientRect().top;
  const space=innerHeight-$("time").getBoundingClientRect().bottom;
  if(top<0&&space>12)window.scrollBy(0,-Math.min(12-top,space-12));
}
function drawApparatus(r,angle,rebuild,opening=false,values=p){
  const diagram=$("diagram"),[,a,b,k]=r;
  const expanded=key==="membrane"&&!$("rotation").hidden;
  if(rebuild || (expanded && (angle!==displayed.angle || (a===0)!==(displayed.row[1]===0)))){
    diagram.innerHTML=`<svg class="${opening?"opening":""}" viewBox="0 0 680 268" aria-hidden="true">${defs}${apparatus(r,angle)}</svg>`;
  }
  if(key==="reactor"){
    diagram.setAttribute("role","img");
    const color=concentration(1-a/100);
    $("fluidBody").setAttribute("fill",color);
    $("surface").setAttribute("fill",color);
    diagram.querySelectorAll("use[data-end]").forEach(band=>{
      band.setAttribute("stroke",concentration(Math.exp(-k*r[0]*band.dataset.end*band.dataset.f)));
    });
    const outlets=diagram.querySelectorAll(".outlet");
    setReading(outlets[0],"CSTR 완전혼합형 · A "+remaining(a));
    setReading(outlets[1],tubeLabel(r));
    const heat=(values[1]-10)/50;
    diagram.style.setProperty("--thermal",`color-mix(in srgb, #fc5f12 ${(heat**1.6)*100}%, #00bade)`);
    // A fixed-volume illustration. At tau=0 only the mathematical limit is shown.
    const field=transportField.solve(key,r);
    const speed=r[0]>=.05?(448+62*Math.PI)*field.fast/(60*r[0]):0;
    const speeds={channel:speed};
    if(laminarView)for(const [id,,f] of lanes)speeds[id]=speed/f;
    flow.show(diagram,key,speeds,speed?`교반 단면 · 관형 ${laminarView?"층류(포물선 분포)":"플러그 흐름"} · ${+field.fast.toFixed(2)}배속`:"체류 시간 0분 · 입구와 출구 농도 동일",speed?field:null);
    $("tracks").style.visibility=speed?"visible":"hidden";
    $("velocityFile").disabled=!speed;
    const profile=r[0]===0?"체류 시간이 0분이므로 두 반응기 모두 입구와 출구의 농도가 같습니다.":"완전혼합형 내부의 농도는 일정하고 관형은 입구에서 출구로 갈수록 낮아집니다.";
    diagram.setAttribute("aria-label",`출구에 남은 반응물 A의 비율은 CSTR 완전혼합형 ${remaining(r[1])}, PFR 관형 ${remaining(r[2])}, 층류 관형 ${remaining(r[4])}입니다. ${profile}`+
      (laminarView?" 관형 반응기를 세 층으로 나눠 중심은 빠르고 벽 근처는 느린 층류를 보여 줍니다.":""));
  }else if(key==="membrane"){
    diagram.setAttribute("role","img");
    const rates=[fmt(a+b),balanceRate(b,a),balanceRate(a)];
    diagram.querySelectorAll(".rate").forEach((el,i)=>setReading(el,rates[i]+" L/h"));
    if(expanded){
      $("retained").setAttribute("width",144*b/(a+b));
    }else{
      // Fixed locations avoid a sideways jump whenever another arrow appears.
      $("filtrate").setAttribute("opacity",a>0?1:0);
      $("outArrow").setAttribute("opacity",a>0?1:0);
      diagram.querySelectorAll(".fluxArrow").forEach((el,i)=>{
        const strength=clamp(a/24-2*Math.abs(i-5)+.5,0,1);
        el.setAttribute("opacity",a>0?strength:0);
      });
    }
    const field=transportField.solve(key,r,values[1]);
    flow.show(diagram,key,{feed:(a+b)*.24,retained:b*.24,flux:1.3*k,water:.72*a},
      expanded?"층별 유량과 방향 표시":a>0?"막 위 유로 단면 · 물만 아래로 투과 · 5배속":"투과 없음 · 전량 농축액으로 이동 · 5배속",field);
    $("velocityFile").disabled=false;
    const layers=$("rotation").hidden?"":r[1]>0?"공급 유로에서 물의 일부가 분리막과 지지체를 거쳐 아래로 흐릅니다. ":"공급액이 전부 위쪽 유로로 흐르며 분리막과 지지체를 통과하는 물은 없습니다. ";
    diagram.setAttribute("aria-label",layers+`공급액 ${reported(a+b)}, 농축액 ${balanceRate(r[2],r[1])}, 투과액 ${balanceRate(r[1])}. 단위는 시간당 리터입니다.`);
  }else{
    if(rebuild){
      diagram.removeAttribute("role");
      diagram.removeAttribute("aria-label");
    }
    if(rebuild || b!==displayed.row[2]){
      const target=228-1.8*b;
      $("pidLead").setAttribute("d",`M550 133V155H513V${target}H499`);
      $("targetLine").setAttribute("transform",`translate(0 ${target})`);
      setReading(diagram.querySelector(".targetValue"),fmt(b,0)+" cm");
    }
    updateTank(r);
    flow.show(diagram,key,{feed:16*k,jet:24*k,drain:16*r[4],spill:16*r[5]},
      "선택 시점의 수위와 유량 · 단면 유동 10배속",transportField.solve(key,r));
    $("velocityFile").disabled=false;
  }
}
// Static copies of the three apparatus drawings at their default conditions, for the
// landing catalogue. They render through #diagram, so the current experiment is redrawn
// afterwards; call once and cache the result.
function labPreviews(){
  const saved={key,ex,laminarView,folded:$("rotation").hidden},diagram=$("diagram"),out={};
  laminarView=false;$("rotation").hidden=true;
  for(const k of Object.keys(experiments)){
    key=k;ex=experiments[k];
    const values=ex.fields.map(f=>f[4]),data=ex.model(values);
    const row=data[k==="tank"?+$("time").defaultValue:Math.round(values[0]/data[1][0])];
    drawApparatus(row,+$("angle").defaultValue,true,false,values);
    out[k]=diagram.innerHTML;
  }
  ({key,ex,laminarView}=saved);$("rotation").hidden=saved.folded;
  diagram.style.removeProperty("--thermal");
  if(displayed)drawApparatus(displayed.row,displayed.angle,true,false,p);
  return out;
}
function updateTank([,h,,inlet,,rate,total]){
  const top=228-180*(h/100);
  $("fluidBody").setAttribute("d",vesselPath(233,228,201,top));
  $("surface").setAttribute("cy",top);
  $("glint").setAttribute("cy",top);
  $("impact").setAttribute("transform",`translate(268 ${top})`);
  $("inlet").setAttribute("d","M268 62V"+Math.max(78,top));
  $("jetShine").setAttribute("d","M268 73V"+Math.max(78,top));
  $("jetShine").setAttribute("stroke-width",inlet*.22);
  $("inlet").setAttribute("stroke-width",inlet/2);
  $("valveStem").setAttribute("d","M0-19V"+(-21-10*inlet/24));
  const layer=$("spillState"),diagram=$("diagram");
  if(!total){
    if(layer.hasChildNodes()){
      layer.replaceChildren();
      diagram.removeAttribute("role");
      diagram.removeAttribute("aria-label");
    }
    return;
  }
  const current=spillValue(rate,2)+" L/s", sum=spillValue(total)+" L";
  if(!layer.firstChild||!!$("spillStream")!==(rate>0)){
    layer.innerHTML=(rate>0?'<path id="spillStream" d="M250 57 Q215 57 215 77 V174" stroke="var(--water)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M205 171h20l-10 17Z" fill="var(--water)"/>':"")
      +(rate>0?flow.line("spill","M250 57Q215 57 215 77V169",4.5,"#61d8ff"):"")
      +text(105,174,"넘침 유량","label set")+text(105,204,"","set rate")+text(105,234,"","total");
    diagram.setAttribute("role","img");
  }
  setReading(layer.querySelector(".rate"),current);
  setReading(layer.querySelector(".total"),"누적 "+sum);
  diagram.setAttribute("aria-label",`탱크 넘침 유량 ${current}. 누적 넘침 ${sum}.`);
}
$("explode").onclick=()=>{
  motion.settle();
  const open=$("rotation").hidden;
  $("explode").setAttribute("aria-pressed",String(open));
  $("rotation").hidden=!open;
  drawApparatus(rows[cursor],+$("angle").value,true,open);
};
$("angle").oninput=()=>draw();
flow.tube=on=>{
  motion.settle();
  laminarView=on;
  drawNumbers(displayed?.row??rows[cursor],true,displayed?.index??cursor);
  drawApparatus(displayed?.row??rows[cursor],0,true);
  plot(displayed?.row??rows[cursor],true,displayed?.data??rows,displayed?.index??cursor);
};
function showReference(){
  $("save").title=(key==="tank"?"재생을 멈추고 선택한 시점과 ":"선택한 조건과 ")+
    "전체 계산값을 저장합니다."+(reference?" 기준 조건과 계산값도 포함합니다.":"");
  $("pin").classList.toggle("active",!!reference);
  setReading($("pinLabel"),reference?"기준 해제":"기준 고정");
  $("pin").title=reference?"현재 조건을 유지하고 비교를 끝냅니다":"현재 실험 조건을 고정해 변경 전후를 비교합니다";
  $("reference").hidden=!reference;
  setReading($("reference"),reference?"기준  "+reference.label:"");
  $("compareInfo").hidden=!reference;
  $("prior").hidden=!reference?.score||p[0]!==68||p.every((v,i)=>v===reference.params[i]);
  setReading($("prior"),reference?.score?"기준  "+reference.score:"");
  const total=rows.at(-1)[6]??0, prior=reference?.rows.at(-1)[6]??0;
  $("spill").hidden=key!=="tank"||!(total||prior);
  if(!$("spill").hidden){
    setReading($("spillSummary"),`180초 누적 넘침 ${spillValue(total)} L`+(reference?` · 기준 ${spillValue(prior)} L`:""));
    const i=rows.findIndex(row=>row[6]>0);
    $("jumpSpill").hidden=i<0;
    if(i>=0){
      $("jumpSpill").textContent=`첫 넘침 기록 보기 (${fmt(rows[i][0])}초)`;
      $("jumpSpill").onclick=()=>jumpToSample(i);
    }
  }
}
$("pin").onclick=()=>{
  motion.settle();
  if(reference)reference=null;
  else{
    const label=ex.fields.map(([name],i)=>{
      const value=$("value"+i).textContent;
      const group=key==="tank"&&i>0?name.split(" ").at(-1)+" "+value.split(" ")[0]:value;
      return group.replaceAll(" ","\u00a0");
    }).join(" · ");
    const score=key==="tank"&&p[0]===68?levelResponse(rows).summary:"";
    reference={rows,params:p.slice(),cursor,label,score};
  }
  showReference();
  drawNumbers(rows[cursor]);
  if($("baselineCurve"))plot(rows[cursor]);
  if(reference)$("pin").scrollIntoView({block:"nearest"});
};
function setReading(node,value){
  if(node.textContent!==value)node.textContent=value;
}
function differenceText(delta,unit,digits,distinct){
  const value=Math.abs(delta);
  let amount=isFlow(unit)?flowRate(value):fmt(value,digits);
  // Only add precision when two different readings would show a zero change.
  for(let n=digits+1;distinct && +amount===0 && n<=3;n++)amount=fmt(value,n);
  const suffix=" "+(unit==="%"?"%p":unit);
  if(+amount)return (delta>0?"+":"−")+amount+suffix;
  if(!distinct)return fmt(0,digits)+suffix;
  return delta>0?"소폭 증가":"소폭 감소";
}
function drawNumbers(row,rebuild=true,index=cursor){
  // Time traces share the playhead. Steady-state runs keep their chosen design point.
  const base=reference && sample(reference.rows,key==="tank"?index:reference.cursor);
  if(rebuild){
    $("numbers").innerHTML=ex.metrics.map(([name,column,unit],i)=>{
      const approx=unit==="L/h"?'<small class="approx"></small>':"";
      const comparison=base?`<span class="comparison"><span id="base${i}"></span>
        <span id="diff${i}" class="difference" title="현재값에서 기준값을 뺀 차이"></span></span>`:"";
      return `<div><dt>${name}</dt><dd>${approx}<span id="read${i}"></span><small> ${unit}</small>${comparison}</dd></div>`;
    }).join("");
  }
  ex.metrics.forEach(([,column,unit,digits=1],i)=>{
    const display=x=>{
      if(unit==="%")return percentage(x);
      if(unit==="cm")return level(x);
      if(isFlow(unit))return flowRate(x);
      if(unit==="g/L")return challengeValue(x,2.02,1.98);
      return fmt(x,digits);
    };
    if(unit==="L/h")setReading($("numbers").querySelector(".approx"),balanceRate(row[column])!==flowRate(row[column])?"약 ":"");
    const current=display(row[column]);
    setReading($("read"+i),current);
    if(base){
      const previous=display(base[column]);
      setReading($("base"+i),"기준 "+previous);
      setReading($("diff"+i),differenceText(row[column]-base[column],unit,digits,current!==previous));
    }
  });
}
// Interpolate only between adjacent recorded samples, never across a whole trace.
function sample(series,index){
  if(Number.isInteger(index))return series[index];
  const lo=Math.floor(index),t=index-lo;
  return series[lo].map((v,j)=>v+(series[lo+1][j]-v)*t);
}
function draw(rebuild=false,instant=false,typed=false){
  const angle=$("angle");
  if(key==="tank"){
    $("time").value=cursor;fill($("time"));
    const seconds=fmt(rows[cursor][0]);
    $("clock").setAttribute("aria-label","재생 시각 "+seconds+"초 직접 입력");
    $("time").setAttribute("aria-valuetext",seconds+"초");
  }else if(key==="membrane"){
    fill(angle);
    angle.setAttribute("aria-valuetext",angle.value+"도");
  }
  motion.move([cursor,+angle.value,...p],([index,rotation,...values],final)=>{
    const onCurve=final || values.every((v,i)=>v===p[i] || (i===0 && key!=="tank"));
    const data=onCurve?rows:ex.model(values);
    const row=sample(data,index);
    values.forEach((v,i)=>setReading($("value"+i),fieldText(ex.fields[i],typed?p[i]:v)));
    if(key==="tank")setReading($("clock"),fmt(row[0])+" s");
    if(key==="membrane")setReading($("angleValue"),"회전 "+Math.round(rotation)+"°");
    drawNumbers(row,rebuild,index);
    drawApparatus(row,rotation,rebuild,false,values);
    plot(row,rebuild,data,index);
    displayed={row,data,index,angle:rotation};
  },instant);
}
function plot(r,rebuild=true,data=rows,index=cursor){
  // ResizeObserver refreshes the viewBox. A time change needs no layout read.
  const svg=$("chart"), box=svg.viewBox.baseVal;
  const w=rebuild?svg.clientWidth:box.width, h=rebuild?svg.clientHeight:box.height;
  if(!w||!h)return;
  const L=38, R=w-13, T=26, B=h-32, maxX=data.at(-1)[0];
  const X=x=>L+(R-L)*x/maxX, Y=y=>B-(B-T)*y/ex.ymax;
  const reading=key==="reactor"?percentage:key==="tank"?level:x=>balanceRate(x,r[1]);
  const base=key==="tank"&&reference?.rows;
  // Only a change of conditions can create a different trace. Keep playback constant-time.
  const changed=data!==displayed?.data;
  const compare=base&&(changed||rebuild?data.some((v,i)=>v[1]!==base[i][1]):$("baselineCurve"));
  // Expose the second series as a ring when both markers land on the same pixel.
  const radius=Math.abs(Y(r[1])-Y(r[2]))<1?7.5:4.5;
  const selected=fmt(r[0],2)+" "+ex.x;
  // The laminar curve joins the chart only while the tube shows laminar flow.
  const third=key==="reactor"&&laminarView;
  svg.setAttribute("aria-label",`${ex.plot}. ${selected}, ${ex.labels[0]} ${reading(r[1])} ${ex.y}, ${ex.labels[1]} ${reading(r[2])} ${ex.y}`+
    (third?`, ${ex.labels[2]} ${reading(r[4])} ${ex.y}`:"")+
    (compare?`, 기준 수위 ${level(sample(base,index)[1])} cm`:""));
  const pathFor=(series,column)=>series.map((v,i)=>(i?"L":"M")+X(v[0]).toFixed(2)+" "+Y(v[column]).toFixed(2)).join("");
  if(!rebuild && $("cursorLine") && !!compare===!!$("baselineCurve")){
    if(changed){
      $("firstCurve").setAttribute("d",pathFor(data,1));
      $("secondCurve").setAttribute("d",pathFor(data,2));
      if(third)$("thirdCurve").setAttribute("d",pathFor(data,4));
    }
    if(key!=="tank"){
      const caption=svg.querySelector(".selection");
      setReading(caption,selected);
      caption.setAttribute("x",clamp(X(r[0]),L+34,R-34));
    }
    $("cursorLine").setAttribute("transform",`translate(${X(r[0])} 0)`);
    $("point1").setAttribute("cy",Y(r[1]));
    $("point2").setAttribute("cy",Y(r[2]));
    $("point2").setAttribute("r",radius);
    if(third)$("point3").setAttribute("cy",Y(r[4]));
    return;
  }
  const axes=[0,.25,.5,.75,1].map(n=>{
    const y=Y(n*ex.ymax);
    return `<path d="M${L} ${y}H${R}" stroke="var(--grid)"/>`+text(L-9,y+4,n*ex.ymax,"","end");
  }).join("");
  const count=key==="reactor"?(w<400?2:5):6;
  let xticks="";
  for(let i=0;i<=count;i++){
    if(w<400 && count===6 && i%2)continue;
    const val=maxX*i/count;
    xticks+=text(X(val),B+21,+fmt(val,2)+(i===count?" "+ex.x:""),"",i===count?"end":"middle");
  }
  const labels=compare?["현재","목표","기준"]:ex.labels.slice(0,third?3:2);
  $("legend").innerHTML=labels.map(s=>"<span>"+s+"</span>").join("");
  function curve(data,column,style){
    const path=pathFor(data,column);
    return `<path d="${path}" fill="none" ${style}/>`;
  }
  const curves=(compare?curve(base,1,'id="baselineCurve" stroke="var(--quiet)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 4"'):"")+
    (third?curve(data,4,'id="thirdCurve" stroke="var(--quiet)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 4"'):"")+
    curve(data,2,'id="secondCurve" stroke="var(--orange)" stroke-width="2" stroke-dasharray="6 5"')+
    curve(data,1,'id="firstCurve" stroke="var(--blue)" stroke-width="2.6"');
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
  // The tank already shows its selected time beside the playback slider.
  const caption=key==="tank"?"":text(clamp(X(r[0]),L+34,R-34),11,selected,"selection");
  svg.innerHTML=axes+xticks+text(L-9,11,ex.y,"","end")+caption+curves+`
    <g id="cursorLine" transform="translate(${X(r[0])} 0)">
      <path d="M0 ${T}V${B}" stroke="var(--quiet)" stroke-dasharray="2 3"/>
      ${third?`<circle id="point3" cy="${Y(r[4])}" r="3.5" fill="var(--quiet)" stroke="var(--paper)" stroke-width="1.5"/>`:""}
      <circle id="point2" cy="${Y(r[2])}" r="${radius}" fill="var(--orange)" stroke="var(--paper)" stroke-width="1.5"/>
      <circle id="point1" cy="${Y(r[1])}" r="4.5" fill="var(--blue)" stroke="var(--paper)" stroke-width="1.5"/>
    </g>`;
}
function seek(e){
  pause();
  const box=$("chart").getBoundingClientRect();
  const fraction=clamp((e.clientX-box.left-38)/(box.width-51),0,1);
  if(key==="tank"){cursor=Math.round(fraction*(rows.length-1));draw()}
  else{$("field0").value=fraction*rows.at(-1)[0];updateField(0);calculate()}
}
function playLabel(playing){
  $("play").innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${playing?"M8 5v14M16 5v14":"M6 4l13 8-13 8Z"}"/></svg>`+(playing?"일시정지":"재생");
}
function pause(){
  if(!anim)return;
  cancelAnimationFrame(anim);anim=0;playLabel(false);
}
function step(now){
  const next=clamp(Math.floor((now-start)/25),cursor,rows.length-1);
  if(next!==cursor){cursor=next;draw(false,true)}
  if(cursor===rows.length-1)pause();
  else anim=requestAnimationFrame(step);
}
$("play").onclick=()=>{
  if(anim)return pause();
  motion.settle();
  if(cursor===rows.length-1){cursor=0;draw(false,true)}
  start=performance.now()-cursor*25;
  playLabel(true);anim=requestAnimationFrame(step);
};
// A second finger can land outside the plot before the browser takes over zooming.
const chart=$("chart");
let touchStart,dragging;
document.addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"&&!e.isPrimary)touchStart=null;
});
chart.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  chart.setPointerCapture(e.pointerId);
  if(e.pointerType==="touch"){touchStart=e;dragging=false}
  else seek(e);
};
chart.onpointermove=e=>{
  if(!e.isPrimary||!chart.hasPointerCapture(e.pointerId))return;
  if(e.pointerType==="touch"){
    if(e.pointerId!==touchStart?.pointerId)return;
    if(!dragging){
      const dx=Math.abs(e.clientX-touchStart.clientX), dy=Math.abs(e.clientY-touchStart.clientY);
      if(dx<8||dx<=dy)return;
      dragging=true;
    }
  }
  seek(e);
};
chart.onpointerup=e=>{
  if(e.pointerId!==touchStart?.pointerId)return;
  if(!dragging&&Math.abs(e.clientY-touchStart.clientY)<8)seek(e);
  touchStart=null;
};
chart.onpointercancel=e=>{if(touchStart?.pointerId===e.pointerId)touchStart=null};
// Scripted seeks select an exact recorded frame. Ease pointer and key scrubbing.
$("time").oninput=e=>{pause();cursor=+$("time").value;draw(false,!e.isTrusted)};
$("reset").onclick=()=>select(true);
$("save").onclick=()=>{
  pause();motion.settle();
  const columns={tank:["time_s","level_cm","target_cm","inlet_L_s","outlet_L_s","overflow_L_s","overflow_total_L"],reactor:["tau_min","CSTR_pct","PFR_pct","k_min-1","LFR_pct"],membrane:["pressure_bar","permeate_L_h","retentate_L_h","flux_LMH","concentration_g_L"]};
  const settings={tank:["setpoint_cm","Kp","Ki","Kd"],reactor:["selected_tau_min","T_C","k25_min-1"],membrane:["selected_bar","area_m2","feed_L_h","R_1e13_m-1"]};
  const headers=columns[key].concat(settings[key]);
  if(reference)headers.push(...headers.slice(1).map(name=>"baseline_"+name));
  // Both tank traces share one playhead. Keep the existing columns in place.
  const time=key==="tank"?+fmt(rows[cursor][0]):null;
  if(time!==null)headers.push("selected_time_s");
  const lines=[headers.join(","),...rows.map((row,i)=>{
    const values=row.concat(p);
    if(reference)values.push(...reference.rows[i].slice(1),...reference.params);
    if(time!==null)values.push(time);
    return values.map(reported).join(",");
  })];
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"text/csv"}));
  const label=([a,b,c,d])=>key==="tank"?`${a}cm-Kp${b}-Ki${c}-Kd${d}`:
    key==="reactor"?`${a}min-${b}C-k25_${c}`:`${a}bar-${b}m2-${c}Lh-R${d}`;
  link.download=`ProcessLab-${key}-${time===null?"":time+"s-"}${label(p)}${reference?"-vs-"+label(reference.params):""}.csv`;
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
};
$("skip").onclick=e=>{e.preventDefault();$(!$("landing").hidden?"landingTitle":$("study").hidden?"controlsTitle":"studyTitle").focus()};
window.addEventListener("hashchange",()=>select());
new ResizeObserver(()=>{if(displayed && $("study").hidden)plot(displayed.row,true,displayed.data,displayed.index)}).observe($("chart"));
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
playLabel(false);
select();
