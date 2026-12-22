"use strict";
// [English term, Korean name, one-line meaning]. Drives the per-lesson glossary and Korean topic search.
const glossary=[
["absorption factor","흡수 인자","액체와 기체의 유량비를 평형선 기울기로 나눈 값. 1보다 커야 많이 흡수할 수 있다."],
["absorption","흡수","기체 속 성분을 액체에 녹여 분리하는 조작."],
["activation barrier","활성화 장벽","반응이 일어나기 위해 넘어야 하는 에너지. 클수록 속도가 온도에 민감하다."],
["activity coefficient","활동도 계수","실제 용액이 이상 용액에서 벗어난 정도. 1이면 이상 용액이다."],
["adiabatic","단열","주위와 열을 주고받지 않는 상태."],
["azeotrope","공비 혼합물","끓을 때 액체와 증기의 조성이 같아 보통 증류로 더 나눌 수 없는 혼합물."],
["batch","회분식","재료를 한 번에 넣고 끝날 때까지 넣거나 빼지 않는 운전."],
["Biot number","비오 수","물체 내부의 열저항을 표면의 대류 열저항으로 나눈 값. 0.1보다 작으면 내부 온도가 거의 같다."],
["boiling point","끓는점","증기압이 외부 압력과 같아지는 온도."],
["bottleneck","병목","가장 느려서 전체 처리량을 정하는 공정."],
["bubble point","기포점","액체를 데우거나 감압할 때 첫 기포가 생기는 점."],
["buffer capacity","완충 용량","pH를 1만큼 바꾸는 데 필요한 산이나 염기의 양."],
["carburizing","침탄","강 표면에 탄소를 스며들게 해 단단하게 만드는 열처리."],
["catalyst","촉매","자신은 소모되지 않으면서 반응 속도를 높이는 물질."],
["cavitation","공동 현상","압력이 증기압 아래로 떨어져 생긴 기포가 다시 터지며 장치를 손상시키는 현상."],
["cell potential","전지 전위","전지의 두 전극 사이 전위차."],
["chemostat","케모스탯","배지를 일정하게 넣고 빼며 세포를 키우는 연속 배양기."],
["closed system","닫힌계","물질은 드나들지 않고 열과 일만 주고받는 계."],
["closed-loop","폐루프","측정값을 되먹여 조작량을 정하는 제어 상태."],
["competitive inhibition","경쟁적 저해","저해제가 기질과 효소의 같은 자리를 두고 다투는 저해."],
["compressor","압축기","기체의 압력을 높이는 장치."],
["concentration gradient","농도 기울기","거리에 따라 농도가 변하는 정도."],
["concentration","농도","일정한 부피에 들어 있는 물질의 양."],
["condenser","응축기","증기를 식혀 액체로 만드는 장치."],
["conduction","전도","물질이 움직이지 않고 열이 전해지는 방식."],
["constant molar overflow","일정 몰 흐름","증류탑 각 구간에서 액체와 증기의 몰 유량이 일정하다는 가정."],
["convection","대류","유체의 움직임이 열이나 물질을 나르는 방식."],
["conversion","전환율","넣은 반응물 중 반응한 비율."],
["COP","성능 계수","들인 일에 비해 옮긴 열의 양."],
["copolymer","공중합체","두 종류 이상의 단량체로 만든 고분자."],
["counter-current","향류","두 흐름이 서로 반대 방향으로 지나가는 방식."],
["critically damped","임계 감쇠","진동 없이 가장 빠르게 목표에 다가가는 상태."],
["CSTR","연속 교반 탱크 반응기","완전히 섞여 내부와 출구의 조성이 같은 반응기."],
["current efficiency","전류 효율","흐른 전하 중 원하는 생성물을 만드는 데 쓰인 비율."],
["damping ratio","감쇠비","진동이 얼마나 빨리 사라지는지 나타내는 값."],
["dead time","지연 시간","입력을 바꾼 뒤 응답이 시작될 때까지 걸리는 시간."],
["degree of polymerization","중합도","고분자 사슬 하나에 이어진 단량체의 수."],
["density","밀도","부피당 질량."],
["dew point","이슬점","증기를 식히거나 가압할 때 첫 액체가 생기는 점."],
["diffusion coefficient","확산 계수","물질이 퍼지는 빠르기를 나타내는 값."],
["diffusion layer","확산층","전극이나 표면 가까이에서 농도가 변하는 얇은 층."],
["diffusion","확산","농도가 높은 곳에서 낮은 곳으로 물질이 퍼지는 현상."],
["diffusivity","확산도","확산 계수의 다른 이름. thermal diffusivity는 열이 퍼지는 빠르기다."],
["dilution rate","희석률","배양기 부피에 대한 유입 유량의 비."],
["discharge coefficient","유량 계수","구멍으로 실제 흐르는 양을 이론값으로 나눈 비율."],
["discount rate","할인율","미래의 돈을 현재 가치로 바꿀 때 쓰는 연간 비율."],
["dissolved oxygen","용존 산소","액체에 녹아 있는 산소."],
["distillate","탑상 제품","증류탑 위에서 나오는 휘발성이 큰 제품."],
["distillation","증류","끓는점 차이를 이용해 혼합물을 나누는 조작."],
["driving force","추진력","열이나 물질이 이동하게 만드는 온도차나 농도차."],
["effectiveness factor","유효 인자","촉매 입자의 실제 평균 속도를 표면 조건의 속도로 나눈 값."],
["endothermic","흡열","반응하면서 열을 흡수하는 성질."],
["energy balance","에너지 수지","들어온 에너지와 나간 에너지, 쌓인 에너지를 맞춘 식."],
["entropy","엔트로피","에너지와 물질이 흩어진 정도를 나타내는 상태량."],
["equilibrium constant","평형 상수","평형에서 생성물과 반응물의 양 관계를 정하는 값."],
["equilibrium","평형","겉으로 더 이상 변하지 않는 상태."],
["eutectic","공정","액체 하나가 일정한 온도에서 두 고체로 함께 굳는 조성이나 반응."],
["evaporator","증발기","액체를 증발시키며 주위의 열을 빼앗는 장치."],
["exothermic","발열","반응하면서 열을 내놓는 성질."],
["feed","공급물","장치로 들어가는 원료."],
["flow rate","유량","단위 시간에 흐르는 양."],
["fluidization","유동화","위로 흐르는 유체가 입자층을 띄워 액체처럼 움직이게 하는 현상."],
["flux","플럭스","단위 면적과 시간당 지나가는 양."],
["Fourier number","푸리에 수","열이 물체 안으로 얼마나 퍼졌는지 나타내는 무차원 시간."],
["friction factor","마찰 계수","관 벽의 마찰로 생기는 압력 손실을 나타내는 무차원 값."],
["gain margin","이득 여유","불안정해지기까지 제어기 이득을 몇 배 더 높일 수 있는지 나타내는 값."],
["half-equivalence","반당량점","약산의 절반이 중화된 점. pH가 pKa와 거의 같다."],
["head loss","수두 손실","마찰 등으로 잃은 에너지를 유체 높이로 나타낸 값."],
["heat exchanger","열교환기","두 유체를 섞지 않고 열만 주고받게 하는 장치."],
["heat flux","열 플럭스","단위 면적당 열이 전달되는 속도."],
["heat transfer coefficient","열전달 계수","온도차 1도와 면적 1제곱미터당 전달되는 열의 속도."],
["ideal gas","이상 기체","분자 크기와 분자 사이의 힘을 무시한 기체."],
["initiator","개시제","분해되어 라디칼을 만들고 중합을 시작하는 물질."],
["internal energy","내부 에너지","물질 안의 분자가 가진 에너지의 합."],
["irreversible","비가역","거꾸로 진행하지 않는 성질."],
["isothermal","등온","온도가 일정한 상태."],
["laminar flow","층류","유체가 섞이지 않고 층을 이루어 흐르는 상태."],
["least squares","최소 제곱법","오차 제곱의 합이 가장 작아지도록 식을 맞추는 방법."],
["lever rule","지렛대 원리","두 상의 양을 상태도에서 팔의 길이 비로 구하는 방법."],
["limiting current","한계 전류","반응물이 전극에 닿는 속도로 정해지는 최대 전류."],
["LMTD","로그 평균 온도차","열교환기 양 끝 온도차를 로그로 평균한 값."],
["mass balance","물질 수지","들어온 질량과 나간 질량, 쌓인 질량을 맞춘 식."],
["mass fraction","질량 분율","전체 질량에서 한 성분이 차지하는 비율."],
["mass transfer","물질 전달","농도차 때문에 물질이 이동하는 현상."],
["membrane","막","일부 성분만 통과시키는 얇은 층."],
["molar mass","몰 질량","물질 1 mol의 질량."],
["Michaelis constant","미카엘리스 상수","효소 반응 속도가 최대의 절반이 되는 기질 농도."],
["mole balance","몰 수지","들어온 몰수와 나간 몰수, 반응한 몰수를 맞춘 식."],
["mole fraction","몰분율","전체 몰수에서 한 성분이 차지하는 비율."],
["monomer","단량체","이어져서 고분자가 되는 작은 분자."],
["NPSH","유효 흡입 수두","펌프 입구의 압력이 증기압보다 얼마나 높은지를 높이로 나타낸 값."],
["NPV","순현재 가치","미래의 현금 흐름을 현재 가치로 바꿔 더하고 투자금을 뺀 값."],
["nucleophile","친핵체","전자쌍을 내주며 반응하는 물질."],
["operating line","조작선","장치 안에서 만나는 두 흐름의 조성 관계를 나타낸 선."],
["orifice","오리피스","유체가 빠져나가는 작은 구멍."],
["osmotic pressure","삼투압","용매가 막을 지나 진한 쪽으로 가려는 것을 막는 데 필요한 압력."],
["overpotential","과전압","전류를 흘리려고 평형 전위보다 더 거는 전압."],
["overshoot","오버슈트","응답이 목표를 지나쳐 넘어간 정도."],
["packed bed","충전층","입자를 채워 유체를 흘리는 층."],
["partial pressure","분압","혼합 기체에서 한 성분이 내는 압력."],
["payback","투자 회수 기간","투자한 돈을 되찾는 데 걸리는 기간."],
["PFR","관형 반응기","유체가 섞이지 않고 차례로 지나가는 이상적인 관 반응기."],
["PI controller","PI 제어기","오차의 크기와 쌓인 오차로 조작량을 정하는 제어기."],
["plasticizer","가소제","고분자를 유연하게 만드는 작은 분자."],
["polymerization","중합","단량체가 이어져 고분자가 되는 반응."],
["pressure drop","압력 강하","유체가 지나면서 줄어든 압력."],
["pump efficiency","펌프 효율","축에 넣은 동력 중 유체가 받은 비율."],
["purge","퍼지","순환하는 흐름의 일부를 밖으로 빼내는 것."],
["rate constant","반응 속도 상수","농도와 반응 속도를 잇는 비례 상수."],
["reaction quotient","반응 지수","지금의 생성물과 반응물 양으로 계산한 비. 평형에서는 평형 상수와 같다."],
["reactivity ratio","반응성 비","사슬 끝 단량체가 같은 단량체를 얼마나 더 좋아하는지 나타내는 값."],
["reactor","반응기","반응이 일어나는 장치."],
["reboiler","재비기","증류탑 바닥의 액체를 다시 끓이는 장치."],
["recovery","회수율","넣은 성분 중 원하는 쪽으로 얻은 비율."],
["recycle","재순환","나온 흐름의 일부를 입구로 되돌리는 것."],
["reflux ratio","환류비","탑 위에서 되돌리는 액체량을 제품량으로 나눈 값."],
["reflux","환류","응축한 액체의 일부를 탑으로 되돌리는 것."],
["refrigerator","냉동기","일을 써서 차가운 곳의 열을 뜨거운 곳으로 옮기는 장치."],
["relative volatility","상대 휘발도","두 성분이 얼마나 쉽게 나뉘는지 나타내는 값. 클수록 증류가 쉽다."],
["relaxation time","완화 시간","늘려 둔 재료의 응력이 1/e로 줄어드는 시간."],
["residence time","체류 시간","유체가 장치 안에 머무는 시간."],
["saturation vapor pressure","포화 증기압","액체와 평형을 이루는 증기의 압력."],
["residual","잔차","측정값에서 예측값을 뺀 차이."],
["scan rate","주사 속도","전극 전위를 바꾸는 빠르기."],
["shaft power","축동력","펌프 축에 넣는 동력."],
["slab","평판","두께 방향만 따지는 넓적한 판."],
["solvent","용매","다른 물질을 녹이는 액체."],
["space time","공간 시간","반응기 부피를 입구 부피 유량으로 나눈 시간."],
["steady state","정상 상태","시간이 지나도 각 지점의 값이 변하지 않는 상태."],
["strain","변형률","원래 길이에 대한 늘어난 길이의 비."],
["stress","응력","단위 면적에 걸리는 힘."],
["substrate","기질","효소나 세포가 소비하는 물질."],
["Tg","유리 전이 온도","고분자가 딱딱한 상태에서 말랑한 상태로 바뀌는 온도."],
["theoretical stage","이론단","나가는 증기와 액체가 평형을 이룬다고 본 이상적인 단."],
["thermal conductivity","열전도도","재료가 열을 전하는 능력."],
["thermal resistance","열저항","열이 흐르기 어려운 정도."],
["Thiele modulus","틸레 수","촉매 입자에서 반응이 확산보다 얼마나 빠른지 나타내는 값."],
["throughput","처리량","단위 시간에 처리하는 양."],
["time constant","시간 상수","1차 응답이 최종 변화의 63.2%에 도달하는 데 걸리는 시간."],
["titration","적정","농도를 아는 용액을 넣어 가며 양을 재는 방법."],
["tracer","추적자","흐름을 따라가 보려고 넣는 물질."],
["turbulent flow","난류","소용돌이가 생겨 불규칙하게 섞이는 흐름."],
["underdamped","부족 감쇠","진동하면서 목표에 다가가는 상태."],
["vapor","증기","액체가 증발한 기체."],
["viscosity","점도","유체가 흐름에 저항하는 정도."],
["void fraction","공극률","층 전체 부피에서 빈 공간이 차지하는 비율."],
["washout","세포 유실","세포가 자라는 속도보다 빨리 씻겨 나가 사라지는 현상."],
["weak acid","약산","물에서 일부만 이온으로 나뉘는 산."],
["yield","수율","넣은 원료에 비해 얻은 생성물의 비율."]
];
// Everyday words students search in Korean; too plain to explain in the glossary itself.
const searchWords={temperature:"온도",pressure:"압력",polymer:"고분자",electrochemistry:"전기화학 전지",biochemistry:"생화학 효소",biochemical:"생물화공 배양 미생물",
  fermentation:"발효 배양",velocity:"유속 속도",level:"수위 액위",heat:"열",work:"일",reaction:"반응",rate:"속도",stage:"단수",cell:"세포",tank:"탱크",pipe:"배관",
  pump:"펌프",volume:"부피",energy:"에너지",acid:"산",control:"제어 공정제어","fluid mechanics":"유체역학",thermodynamics:"열역학",materials:"재료",design:"설계",
  mathematics:"수학 공업수학",separation:"분리",separations:"분리",chemistry:"화학",organic:"유기화학",physics:"물리",catalysis:"촉매",current:"전류",potential:"전위",
  efficiency:"효율",gas:"기체",liquid:"액체",cooling:"냉각",conversion:"전환율",composition:"조성",refrigerator:"냉장고 냉동",capacity:"용량",investment:"투자"};
const terms=(()=>{
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  // Long terms first, so "diffusion layer" is not also reported as "diffusion" at the same spot.
  const byLength=glossary.map((g,i)=>[g[0].toLowerCase(),i]).sort((a,b)=>b[0].length-a[0].length);
  const pattern=new RegExp("(?<![A-Za-z])(?:"+byLength.map(([en])=>escape(en)).join("|")+")s?(?![a-z])","gi");
  const index=new Map(byLength);
  const find=text=>{
    const seen=new Set();
    for(const [hit] of text.matchAll(pattern)){const en=hit.toLowerCase();seen.add(index.get(en)??index.get(en.replace(/s$/,"")))};
    return [...seen].map(i=>glossary[i]);
  };
  const front=l=>[l.title,l.ask,l.course,...l.fields.map(f=>f[0]),...l.outputs.map(o=>o[0])].join(" . ");
  const inLesson=l=>find([front(l),l.why,l.limit].join(" . "));
  // Every word of the query must appear in the title, question, inputs or outputs, or in the Korean name of a term there.
  const search=(list,query)=>{
    const words=query.toLowerCase().split(/\s+/).filter(Boolean);
    if(!words.length)return [];
    // Korean names are searchable with and without their spaces.
    const text=s=>{
      const names=find(s).map(t=>t[1]),low=s.toLowerCase().replace(/_/g,"");
      const plain=Object.keys(searchWords).filter(en=>new RegExp("(?<![a-z])"+en+"(?![a-z])").test(low)).map(en=>searchWords[en]);
      return [low,...names,...names.map(n=>n.replace(/ /g,"")),...plain].join(" | ").toLowerCase();
    };
    return list.map(l=>{
      const title=text(l.title),all=text(front(l));
      // One syllable matches only at the start of a word: 막 finds membrane, not 마지막.
      const has=(s,w)=>w.length>1?s.includes(w):new RegExp("(?<![가-힣a-z])"+escape(w)).test(s);
      return [l,words.every(w=>has(all,w))?(words.every(w=>has(title,w))?2:1):0];
    }).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]).map(r=>r[0]);
  };
  return {inLesson,search};
})();
if(typeof module!=="undefined")module.exports={glossary,terms};
