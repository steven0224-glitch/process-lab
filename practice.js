"use strict";
// Presets share the lesson model. Each question specifies the requested
// output, a worked substitution and one common wrong turn, never a stored answer.
const practice={
  split:{
    compare:[["A 30%",30,100],["A 70%",70,100]],
    insight:"feed 100 kg/h는 그대로입니다. A가 늘면 concentrate가 25에서 75 kg/h로 늘고 diluate는 그만큼 줄어듭니다. 0.90D + 0.10B가 inlet A와 같은지 확인하세요.",
    basic:["B = 100 − D를 component balance에 넣으면 60 = 0.90D + 0.10(100 − D)입니다. D = (60 − 10)/0.80으로 풀어 보세요.",60,"60은 feed 속 A의 flow rate입니다. concentrate에는 A 이외의 성분도 들어 있습니다."],
    extra:[[30,160],1,"D = 160 × (0.30 − 0.10)/0.80입니다. 전체 balance에서 B = 160 − D를 구합니다.",40,"계산한 값은 concentrate flow rate입니다. feed에서 이 값을 빼면 diluate flow rate가 남습니다."]
  },
  recycle:{
    compare:[["Recycle 없음",0,40],["95% recycle",95,40]],
    insight:"reactor를 한 번 지날 때는 40%씩 반응합니다. unreacted reactant의 95%를 되돌리면 새 feed 100 mol 중 약 93 mol이 결국 반응합니다.",
    basic:["reactor inlet flow I = 100/(1 − 0.90 × 0.60)입니다. 반응량 0.40I를 새 feed 100으로 나누고 %로 바꿉니다.",40,"40%는 single-pass conversion입니다. overall conversion은 새 feed를 기준으로 구하세요."],
    extra:[[80,50],2,"I = 100/(1 − 0.80 × 0.50)입니다. 미반응량 0.50I 중 되돌리지 않는 20%가 purge입니다.",20,"recycle하지 않는 비율은 reactor에서 나온 미반응량에 적용하세요."]
  },
  stoich:{
    compare:[["H₂ 150 mol",150,100,60],["H₂ 450 mol",450,100,60]],
    insight:"H₂가 150 mol이면 H₂가 limiting reactant라 theoretical yield가 100 mol입니다. 450 mol로 늘리면 필요한 300 mol을 넘어 N₂가 limiting이 되고 theoretical yield는 200 mol에서 멈춥니다. 나머지 H₂ 150 mol은 excess입니다.",
    basic:["180/3 = 60 mol로 N₂ 100 mol보다 작으므로 H₂가 limiting입니다. theoretical yield 2 × 60 = 120 mol에 conversion 0.60을 곱합니다.",120,"theoretical yield입니다. conversion 60%를 곱해야 실제 생성량이 됩니다."],
    extra:[[360,90,50],2,"360/3 = 120이므로 N₂ 90 mol이 limiting입니다. N₂의 50%가 반응합니다. 남은 N₂ = 90 − 45 mol입니다.",0,"NH₃ 생성량 90 mol을 그대로 뺐습니다. NH₃ 2 mol에 N₂ 1 mol이 쓰입니다."]
  },
  gas:{
    compare:[["A 20%",20,300,20],["A 80%",80,300,20]],
    insight:"총 몰수와 temperature, volume을 고정하면 total pressure는 유지됩니다. A의 partial pressure가 늘어난 만큼 B의 partial pressure가 줄어듭니다.",
    basic:["P = 1 × 8.314 × 300/20 = 124.71 kPa입니다. 여기에 A의 mole fraction 0.65를 곱합니다.",65,"65는 mole fraction을 %로 쓴 값입니다. total pressure가 100 kPa일 때만 두 숫자가 일치합니다."],
    extra:[[25,360,30],1,"B의 mole fraction은 1 − 0.25입니다. p(B) = 0.75 × 8.314 × 360/30입니다.",24.942,"구한 값은 A의 partial pressure입니다. B의 mole fraction부터 다시 확인하세요."]
  },
  buffer:{
    compare:[["Acetic acid pKa 4.76",25,4.76,0.1],["NH₄⁺ pKa 9.25",25,9.25,0.1]],
    insight:"두 acid 모두 half-equivalence인 25 mL에서 pH가 pKa와 같아집니다. pKa가 다르면 buffer 구간 전체가 위아래로 옮겨 가지만 buffer capacity의 크기는 거의 같습니다.",
    basic:["NaOH 10 mL는 1.0 mmol, acid는 5.0 mmol입니다. Henderson–Hasselbalch로 4.76 + log(1.0/4.0) = 4.16을 어림합니다.",4.76,"4.76은 half-equivalence의 pH입니다. 10 mL에서는 아직 [A⁻]가 [HA]보다 적습니다."],
    extra:[[50,4.76,0.1],0,"equivalence에서는 A⁻만 남습니다. [A⁻] = 0.05 M, K_b = 10⁻¹⁴/10⁻⁴·⁷⁶에서 [OH⁻] = √(K_b × 0.05)를 구합니다.",7,"strong acid를 titration할 때의 equivalence pH입니다. weak acid의 conjugate base는 basic입니다."]
  },
  henry:{
    compare:[["5 °C",3,5,0.5],["35 °C",3,35,0.5]],
    insight:"같은 3 bar에서 5 °C 음료에는 177 mmol/L가 녹지만 35 °C에서는 76 mmol/L로 절반도 안 됩니다. 병을 데우면 녹아 있지 못하는 CO₂가 빠져나옵니다.",
    basic:["k_H = 33 × exp[2400 × (1/278.15 − 1/298.15)] = 58.9 mmol/(L·bar)입니다. 여기에 4 bar를 곱합니다.",132,"25 °C의 k_H를 그대로 썼습니다. 차가울수록 더 많이 녹습니다."],
    extra:[[2,25,1],1,"25 °C에서는 k_H = 33 mmol/(L·bar)이므로 66 mmol/L입니다. 1 L에 녹은 0.066 mol에 44.01 g/mol을 곱합니다.",66,"concentration을 mmol/L로 구한 값입니다. molar mass를 곱해 g으로 바꾸세요."]
  },
  precip:{
    compare:[["NaCl 10 µM",10,50,100],["NaCl 100 µM",100,50,100]],
    insight:"10 µM을 섞으면 Q/K_sp가 0.69라 아무 일도 일어나지 않습니다. 100 µM이면 6.9로 1을 넘어 precipitate가 생기고, Ag⁺의 77%가 가라앉습니다.",
    basic:["섞으면 Ag⁺는 25 µM, Cl⁻는 20 µM이 됩니다. Q/K_sp = 25 × 20/180입니다.",11.11,"섞기 전 concentration 50과 40을 그대로 곱했습니다. 섞으면 서로 묽어집니다."],
    extra:[[100,60,100],1,"섞은 뒤 Ag⁺ 30 µM, Cl⁻ 50 µM입니다. s만큼 가라앉으면 (30 − s)(50 − s) = 180이므로 s = 23.27 µM입니다. 30에서 뺍니다.",3.6,"180/50으로 구한 값입니다. Cl⁻도 함께 줄어드는 것을 반영하세요."]
  },
  work:{
    compare:[["Compression", -30,60],["Expansion",30,60]],
    insight:"같은 heat을 받아도 compression할 때는 외부에서 work가 더 들어오고, expansion할 때는 system이 에너지를 work로 내보냅니다.",
    basic:["system이 한 work는 양수입니다. ΔU = Q − W = 60 − 80 kJ입니다.",140,"expansion하면서 system이 밖으로 한 work는 internal energy에서 빠집니다."],
    extra:[[-40,-10],0,"heat 10 kJ는 빠져나가고 compression work 40 kJ는 들어옵니다. ΔU = −10 − (−40)입니다.",-50,"system이 한 work가 음수이면 외부가 system에 work를 한 셈입니다."]
  },
  wall:{
    compare:[["Insulation 없음",0,.1],["Insulation 30 mm",30,.1]],
    insight:"첫 벽의 thermal resistance는 0.10으로 고정됩니다. insulation 30 mm의 resistance는 0.30이므로 temperature는 첫 벽에서 15 K, insulation에서 45 K 떨어집니다.",
    basic:["50 mm = 0.050 m입니다. R″ = 0.10 + 0.050/0.10이므로 q″ = 60/0.60입니다.",120,"insulation만 계산했어요. 고정된 벽의 thermal resistance 0.10도 더하세요."],
    extra:[[20,.2],1,"R″ = 0.10 + 0.020/0.20입니다. 첫 벽에서 떨어진 temperature는 (60/R″) × 0.10입니다. 80 °C에서 이 값을 뺍니다.",30,"첫 벽의 temperature drop과 두 층이 맞닿은 곳의 interface temperature를 구분하세요."]
  },
  exchanger:{
    compare:[["50 · 20 K",50,20,3,2],["35 · 35 K",35,35,3,2]],
    insight:"arithmetic-mean temperature difference는 둘 다 35 K입니다. 양 끝의 temperature difference가 다르면 LMTD가 더 작아집니다. 같은 UA에서 어느 쪽이 더 많은 heat을 전달하는지 비교하세요.",
    basic:["a = b이면 LMTD의 극한은 a입니다. heat transfer rate는 3 kW/K × 20 K입니다.",20,"temperature difference에서 한 단계 더 계산해야 합니다. UA를 곱해 kW로 바꾸세요."],
    extra:[[60,15,4,2],0,"ΔTₗₘ = (60 − 15)/ln(60/15)입니다. 이 값에 4 kW/K를 곱합니다.",150,"arithmetic-mean temperature difference를 사용한 결과입니다. 양 끝의 temperature difference가 다를 때는 LMTD를 쓰세요."]
  },
  gravity:{
    compare:[["Level 2 m",2,20,2],["Level 8 m",8,20,2]],
    insight:"level을 네 배로 높여도 velocity는 약 두 배만 늘어납니다. loss가 velocity의 제곱에 비례하기 때문입니다.",
    basic:["friction factor를 0.02로 가정하면 u = √(2 × 9.81 × 10/(1 + 2 + 0.02 × 20/0.05))입니다. Re로 friction factor를 다시 구해 한두 번 반복합니다.",14.0,"Torricelli 식 √(2gz)는 loss가 없을 때의 값입니다. pipe friction과 minor loss를 넣으세요."],
    extra:[[5,50,2],2,"수렴한 velocity로 h_f = f_D(L/D)u²/(2g)를 계산합니다.",5,"tank level 전체가 friction으로 사라지는 것은 아닙니다. 출구 velocity head와 minor loss가 나머지를 가져갑니다."]
  },
  drain:{
    compare:[["시간 절반",591.25,30,2],["Drain 완료",1182.51,30,2]],
    insight:"level의 제곱근이 시간에 따라 직선으로 줄어듭니다. drain 시간의 절반이 지나면 (1 − 0.5)² = 0.25이므로 처음 물의 25%가 남습니다.",
    basic:["orifice 지름은 0.030 m입니다. 종료 시간 tₑ ≈ 1,182.5 s를 구한 뒤 2 × (1 − 300/tₑ)²에 대입합니다.",1.493,"level의 제곱근이 직선으로 줄어듭니다. 시간 항을 제곱했는지 확인하세요."],
    extra:[[100,60,2],1,"종료 시간은 관측 시각과 무관합니다. tₑ = 2√2/(0.60 × 0.060² × √19.62)입니다.",591.25,"지름이 두 배면 출구 area는 네 배입니다. 종료 시간은 4분의 1로 줄어듭니다."]
  },
  heat:{
    compare:[["2.0 s",2,2,1],["2.1 s",2.1,2,1]],
    insight:"r = 0.5에서 중앙점 가중치는 0입니다. 0.1초만 늘려도 이 가중치가 음수가 되어 작은 error가 커질 수 있습니다.",
    basic:["r = 1 × 1.6/2²입니다. mm²/s와 s를 곱하고 mm²로 나누면 단위가 사라집니다.",0.8,"grid spacing이 분모에 제곱으로 들어갑니다."],
    extra:[[1,3,1.5],1,"r ≤ 1/2를 time step에 대해 풉니다. Δt의 상한은 3²/(2 × 1.5)입니다.",6,"안정 한계는 r = 1이 아니라 0.5입니다."]
  },
  fourier:{
    compare:[["Fo 0.005",3,0.005,0.4],["Fo 0.2",3,0.2,0.4]],
    insight:"Fo 0.005의 이른 시각에는 series 3항의 합이 정확한 값보다 1.4%p 높아 100%를 넘습니다. Fo 0.2에서는 둘째 항부터 거의 사라져 첫 항만으로도 충분합니다.",
    basic:["첫 항만 더하면 4/π × e^(−π² × 0.02)입니다. %로 바꿉니다.",100,"정확한 center temperature는 97.5%지만, 첫 항만 쓰면 truncation error로 100%를 넘습니다."],
    extra:[[3,0.1,0.4],1,"Fo 0.1, r 0.4이면 step 수는 0.1/(0.4 × 0.01) = 25입니다. 격자 11점에서 25번 갱신합니다.",47.45,"series의 정확한 값입니다. FTCS는 Δx = L/10 격자에서 spatial error가 남습니다."]
  },
  pump:{
    compare:[["Efficiency 100%",2.4,12,100],["Efficiency 80%",2.4,12,80]],
    insight:"hydraulic power 0.8 kW에 shaft power 1 kW가 필요합니다. power loss 0.2 kW는 shaft power의 20%, hydraulic power의 25%입니다. 분모를 구분하세요.",
    basic:["hydraulic power는 3.6 × 12/36 = 1.2 kW입니다. 필요한 shaft power는 1.2/0.80입니다.",1.2,"계산한 값은 fluid가 받은 hydraulic power입니다. 모터 쪽에서 공급하는 shaft power는 더 큽니다."],
    extra:[[3,18,75],2,"hydraulic power 3 × 18/36을 pump efficiency 0.75로 나누면 shaft power입니다. 두 power의 차가 power loss입니다.",.375,"efficiency 손실 25%의 기준은 shaft power입니다."]
  },
  affinity:{
    compare:[["1750 rpm",1750,100,100],["3500 rpm",3500,100,100]],
    insight:"회전수를 두 배로 올리면 flow rate는 100에서 200 m³/h로 두 배, head는 20에서 80 m로 네 배, shaft power는 7.2에서 58 kW로 여덟 배가 됩니다.",
    basic:["1750 rpm의 power는 998 × 9.807 × (100/3600) × 20/0.75/1000 = 7.25 kW입니다. 2450/1750 = 1.4이므로 1.4³ = 2.744를 곱합니다.",10.15,"회전수에 정비례한다고 본 값입니다. power는 회전수의 세제곱에 비례합니다."],
    extra:[[1400,100,100],2,"회전수 비는 1400/1750 = 0.8입니다. head = 20 × 0.8²입니다.",16,"head는 회전수의 제곱에 비례합니다. 0.8을 한 번 더 곱하세요."]
  },
  npsh:{
    compare:[["20 °C",20,2,1],["90 °C",90,2,1]],
    insight:"20 °C에서는 P_sat이 2.35 kPa라 NPSH available이 7.3 m로 넉넉합니다. 90 °C에서는 P_sat이 70.2 kPa까지 올라 0.2 m만 남고, 필요한 3 m에 못 미쳐 cavitation이 생깁니다.",
    basic:["P_sat = exp(16.3872 − 3885.70/310.17) = 47.4 kPa입니다. (101.325 − 47.4) × 1000/(983 × 9.807) − 2 − 1을 계산합니다.",7.511,"saturation vapor pressure를 빼지 않은 값입니다. 뜨거운 물일수록 이 항이 커집니다."],
    extra:[[90,-2,0.5],0,"pump가 수면보다 2 m 아래에 있으므로 z = −2입니다. (101.325 − 70.2) × 1000/(983 × 9.807) + 2 − 0.5입니다.",0.7294,"pump가 수면 아래에 있으면 물기둥이 pressure를 더해 줍니다. z의 부호를 확인하세요."]
  },
  cop:{
    compare:[["T_C = 5 °C",5,35,50],["T_C = −30 °C",-30,35,50]],
    insight:"evaporator를 5 °C에서 −30 °C로 낮추면 실제 COP는 4.64에서 1.87로 떨어지고, 10 kW를 빼는 데 드는 power는 2.2 kW에서 5.3 kW로 늘어납니다.",
    basic:["T_C = −20 + 273.15 = 253.15 K, 차이는 35 − (−20) = 55 K입니다. COP_Carnot = 253.15/55입니다.",5.603,"T_H를 분자에 넣은 heat pump의 COP입니다. refrigerator는 차가운 쪽에서 빼낸 heat을 셉니다."],
    extra:[[0,45,60],2,"COP_Carnot = 273.15/45 = 6.07이고 실제 COP는 그 60%인 3.64입니다. W = 10/3.64 kW입니다.",1.647,"Carnot COP를 그대로 쓴 값입니다. 실제 cycle에는 60%를 곱한 COP를 쓰세요."]
  },
  vapor:{
    compare:[["외압 65 kPa",55,65],["외압 64 kPa",55,64]],
    insight:"55 °C의 saturation vapor pressure는 약 64.52 kPa입니다. 외부 pressure를 65에서 64 kPa로 낮추면 saturation vapor pressure가 외부 pressure보다 커져 끓을 수 있습니다.",
    basic:["ln(Pˢᵃᵗ/kPa) = 13.8193 − 2696.04/(60 + 224.317)입니다. 양변에 자연지수 함수를 적용합니다.",4.337,"지금 값은 pressure의 자연로그입니다. 지수 함수를 적용해 pressure를 구하세요."],
    extra:[[35,80],2,"saturation vapor pressure를 외부 pressure 80 kPa와 같게 둡니다. t = 2696.04/(13.8193 − ln 80) − 224.317입니다.",35,"현재 liquid temperature와 주어진 pressure에서 끓기 시작하는 boiling point는 다릅니다."]
  },
  equilibrium:{
    compare:[["Endothermic +40",500,40,1],["Exothermic −40",500,-40,1]],
    insight:"같은 500 K에서 endothermic reaction은 K가 11.1로 커져 conversion이 85.7%가 되고, exothermic reaction은 K가 0.090으로 작아져 14.9%에 그칩니다. 400 K에서는 두 reaction의 K가 같습니다.",
    basic:["K = exp[−(40,000/8.314)(1/450 − 1/400)] = 3.805입니다. P = 1 bar이므로 ε = √(3.805/(3.805 + 4))를 %로 바꿉니다.",79.19,"K/(1 + K)는 A ⇌ B처럼 몰수가 변하지 않는 reaction의 식입니다. A ⇌ 2B는 전체 몰수가 1 + ε로 늘어납니다."],
    extra:[[400,40,4],0,"400 K에서 K = 1입니다. ε = √(1/(1 + 4 × 4))를 %로 바꿉니다.",44.72,"1 bar일 때의 conversion입니다. 몰수가 늘어나는 reaction은 pressure가 높을수록 덜 진행합니다."]
  },
  osmosis:{
    compare:[["ΔP 1 bar",50,300,1],["Equilibrium",50,300,1.2471]],
    insight:"50 mmol/L는 50 mol/m³입니다. pressure 차이를 osmotic pressure 차 1.2471 bar에 맞추면 두 효과가 서로 상쇄됩니다. pressure 차이를 더 높여 이동 방향을 확인하세요.",
    basic:["Δπ = 8.314 × 300 × 60 Pa입니다. 1 bar = 100,000 Pa이므로 10⁵으로 나눕니다.",1,"1 bar는 가한 pressure 차이입니다. osmotic pressure 차는 concentration difference와 absolute temperature로 구하세요."],
    extra:[[40,300,1.5],2,"Δπ = 8.314 × 300 × 40/10⁵ bar입니다. net driving pressure는 1.5 − Δπ입니다.",.99768,"osmotic pressure 차까지 구했습니다. 가한 pressure 차이에서 빼면 net driving pressure입니다."]
  },
  rate:{
    compare:[["0.20 mol/L",.2,.4],["0.40 mol/L",.4,.4]],
    insight:"nucleophile concentration만 두 배로 하면 SN2 rate는 두 배가 되고 SN1 rate는 그대로입니다. 두 반응의 rate equation에서 nucleophile이 등장하는 곳을 찾으세요.",
    basic:["SN2 rate는 4 × 0.4 × 0.30입니다. 계수 4에는 mol에서 mmol로의 변환이 반영돼 있습니다.",.4,"SN1 rate와 구분하세요. SN2는 nucleophile concentration에도 비례합니다."],
    extra:[[.75,.2],2,"SN1은 0.2, SN2는 4 × 0.2 × 0.75입니다. 병렬 경로의 두 rate를 합합니다.",.6,"SN2 경로만 계산했습니다. SN1 경로도 substrate를 소모합니다."]
  },
  enzyme:{
    compare:[["Inhibition 없음",2,2,0],["Competitive inhibition",2,2,1]],
    insight:"최대 reaction rate는 12 µM/min으로 같습니다. 그 절반에 도달하는 substrate concentration은 inhibitor가 있을 때 2에서 4 mM로 커집니다.",
    basic:["apparent Kₘ은 2 × (1 + 1) = 4 mM입니다. v = 12 × 4/(4 + 4)입니다.",8,"uninhibited일 때의 rate입니다. 분모에서 apparent Kₘ을 쓰세요."],
    extra:[[6,3,2],2,"apparent Kₘ = 3 × (1 + 2)입니다. substrate concentration은 이 식에 들어가지 않습니다.",6,"저해 비율을 그대로 곱하지 말고 1을 더한 뒤 곱하세요."]
  },
  damping:{
    compare:[["ζ 0.3",0.3,1,4],["ζ 1.2",1.2,1,4]],
    insight:"ζ 0.3은 3.3 min에 최종값의 137%까지 올라 overshoot가 37%이고, 4 min에는 129%로 내려옵니다. ζ 1.2는 지나치지 않지만 4 min에도 84%에 머뭅니다. 빠른 상승과 overshoot는 서로 맞바꾸는 관계입니다.",
    basic:["OS = exp(−π × 0.4/√(1 − 0.4²))를 계산해 %로 바꿉니다.",6.44,"6.44%는 decay ratio, 즉 overshoot의 제곱입니다."],
    extra:[[0.5,1,3],2,"ω = √(1 − 0.25)/1 rad/min입니다. y = 1 − e^(−0.5 × 3)[cos(3ω) + (0.5/√0.75)sin(3ω)]를 %로 바꿉니다.",95.02,"95.02%는 first-order response 1 − e^(−t/τ)입니다. underdamped response는 최종값을 넘을 수 있습니다."]
  },
  flash:{
    compare:[["Bubble point",76,60],["Dew point",62.5,60]],
    insight:"감압하면 76 kPa에서 첫 기포가 생기고 62.5 kPa에서 마지막 액적이 사라집니다. V/F는 feed 중 기화한 vapor fraction이고, vapor 속 A의 mole fraction은 y입니다.",
    basic:["liquid phase x = (64 − 40)/60 = 0.40, vapor phase y = 100 × 0.40/64 = 0.625입니다. (0.60 − x)/(y − x)를 %로 바꿉니다.",62.5,"계산한 값은 vapor phase 속 A의 mole fraction입니다. V/F는 두 phase의 composition으로 lever rule을 써서 구합니다."],
    extra:[[80,50],1,"dew point에서 feed composition이 vapor phase composition과 같습니다. P = 1/(0.50/100 + 0.50/40)입니다.",70,"saturation vapor pressure를 mole fraction으로 가중해 더한 값은 bubble point pressure입니다."]
  },
  azeotrope:{
    compare:[["Ideal A₁₂ = 0",40,0,60],["Margules A₁₂ = 1.5",40,1.5,60]],
    insight:"x₁ = 0.40에서 ideal solution의 bubble point pressure는 76 kPa이지만 A₁₂ = 1.5이면 114 kPa로 높아집니다. 두 순성분의 saturation pressure보다 높은 pressure가 maximum-pressure azeotrope의 신호입니다.",
    basic:["γ₁ = e^(1.5 × 0.49) = 2.085, γ₂ = e^(1.5 × 0.09) = 1.145입니다. P = 0.30 × 2.085 × 100 + 0.70 × 1.145 × 60을 계산합니다.",72,"72 kPa는 activity coefficient를 1로 둔 Raoult's law 값입니다."],
    extra:[[67,1.5,60],1,"γ₁ = e^(1.5 × 0.33²), γ₂ = e^(1.5 × 0.67²)입니다. y₁ = 0.67γ₁ × 100/P를 %로 바꿉니다.",77.19,"Raoult's law로 계산한 값입니다. azeotrope 근처에서는 vapor와 liquid의 composition이 거의 같습니다."]
  },
  column:{
    compare:[["R = 1.2R_min",2.5,1.2,50],["R = 3R_min",2.5,3,50]],
    insight:"R을 R_min의 1.2배에서 3배로 늘리면 stage 수는 14.7에서 8.6으로 줄어듭니다. 그래도 N_min 6.4보다 작아지지는 않습니다. reflux를 늘리면 column은 짧아지지만 condenser와 reboiler가 처리할 heat이 커집니다.",
    basic:["x_D(1 − x_B)/(x_B(1 − x_D)) = (0.95 × 0.95)/(0.05 × 0.05) = 361입니다. N_min = ln 361/ln 3.5입니다.",2.35,"distillate 쪽 비 0.95/0.05 = 19만 넣은 값입니다. bottoms 쪽 비 0.95/0.05도 곱해야 합니다."],
    extra:[[3,1.5,40],2,"y_q = 3 × 0.40/(1 + 2 × 0.40) = 0.6667입니다. R_min = (0.95 − 0.6667)/(0.6667 − 0.40)입니다.",1.594,"R = 1.5R_min으로 구한 실제 reflux ratio입니다. 배수를 곱하기 전의 값을 구하세요."]
  },
  absorber:{
    compare:[["A = 1.2",90,1.2,0.6],["A = 4",90,4,0.6]],
    insight:"solvent를 늘려 A를 1.2에서 4로 올리면 N_OG는 5.50에서 2.73으로 줄고 packed height는 3.3 m에서 1.6 m가 됩니다. A를 더 키워도 ln 10 = 2.30 아래로는 내려가지 않습니다.",
    basic:["y₁/y₂ = 20, 1 − 1/A = 0.3333입니다. N_OG = ln(0.3333 × 20 + 0.6667)/0.3333입니다.",2.996,"ln 20은 A가 아주 클 때의 값입니다. A = 1.5에서는 driving force가 작아 transfer unit이 더 필요합니다."],
    extra:[[90,2,0.5],2,"N_OG = ln(0.5 × 10 + 0.5)/0.5 = 3.409입니다. 여기에 H_OG 0.5 m를 곱합니다.",3.409,"N_OG까지 구했습니다. 높이는 H_OG를 곱해야 합니다."]
  },
  friction:{
    compare:[["0.05 m/s",.05,10],["0.10 m/s",.1,10]],
    insight:"laminar flow에서는 velocity가 두 배면 friction factor는 절반, pressure drop은 두 배입니다. Darcy friction factor는 Fanning friction factor의 네 배입니다.",
    basic:["ΔP = 32 × 0.001 × 10 × 0.15/0.010²입니다. friction factor로 풀 때는 Darcy 식과 Fanning 식의 앞 계수를 구분하세요.",120,"Fanning friction factor를 Darcy 식에 그대로 넣으면 pressure drop이 4분의 1이 됩니다."],
    extra:[[.08,15],2,"Re = 1,000 × 0.08 × 0.010/0.001 = 800입니다. Fanning friction factor는 16/Re입니다.",.08,"64/Re는 Darcy friction factor입니다. Fanning friction factor는 이 값의 4분의 1입니다."]
  },
  volume:{
    compare:[["Conversion 30%",30,4,.5],["Conversion 90%",90,4,.5]],
    insight:"conversion이 높아지면 출구 concentration이 낮아집니다. 출구와 같은 concentration으로 반응하는 CSTR은 PFR보다 필요한 volume이 더 빠르게 증가합니다.",
    basic:["CSTR에서는 출구 concentration으로 reaction rate를 평가합니다. V = (4/0.5) × 0.80/(1 − 0.80)입니다.",12.88,"PFR의 volume입니다. CSTR에는 X/(1 − X)를 사용하세요."],
    extra:[[75,6,.3],1,"PFR에서는 concentration이 위치에 따라 달라집니다. V = −(6/0.3) ln(1 − 0.75)입니다.",60,"CSTR의 식을 썼습니다. PFR에서는 concentration 변화를 적분합니다."]
  },
  series:{
    compare:[["k₂ 0.2",2,1,0.2],["k₂ 2",2,1,2]],
    insight:"k₂가 작으면 B가 쌓여 2 min에 66.9%가 남지만, k₂가 크면 B가 곧바로 C로 바뀌어 11.7%만 남습니다. B를 원하면 t_max에서 반응을 멈춰야 합니다.",
    basic:["C_B/C_A0 = 1/(0.5 − 1) × (e^(−1) − e^(−0.5)) = 2(e^(−0.5) − e^(−1))입니다. %로 바꿉니다.",63.21,"63.21%는 반응한 A의 비율입니다. 그중 일부는 이미 C가 되었습니다."],
    extra:[[2,0.8,0.2],2,"t_max = ln(0.2/0.8)/(0.2 − 0.8) min입니다.",1.25,"1/k₁은 k₁ = k₂일 때만 맞습니다."]
  },
  adiabatic:{
    compare:[["ΔT_ad 0 K",60,300,0],["ΔT_ad 60 K",60,300,60]],
    insight:"열이 나지 않으면 300 K에서 15 min이 필요합니다. ΔT_ad가 60 K이면 reactor가 336 K까지 올라 1.1 min이면 충분합니다. 대신 이렇게 뜨거워지는 reactor는 폭주하지 않는지 따로 살펴야 합니다.",
    basic:["T = 300 + 0.80 × 40 = 332 K입니다. k = 0.10 × exp[−7216 × (1/332 − 1/300)] = 1.016 min⁻¹이므로 τ = 4/1.016입니다.",40,"feed temperature 300 K의 k를 쓴 isothermal 값입니다. adiabatic reactor 안은 332 K입니다."],
    extra:[[50,310,60],2,"T = T₀ + XΔT_ad = 310 + 0.50 × 60입니다.",370,"conversion이 100%일 때의 temperature입니다. 여기서는 절반만 반응했습니다."]
  },
  diffusion:{
    compare:[["왼쪽이 진함",80,20,2],["오른쪽이 진함",20,80,2]],
    insight:"concentration을 맞바꾸면 flux의 크기는 같고 부호만 바뀝니다. 오른쪽이 양의 방향입니다. 단위 area당 flux에 area를 곱하면 membrane 전체 이동률입니다.",
    basic:["concentration gradient는 (20 − 10)/0.002 = 5,000 mol/m⁴입니다. −10⁻⁹을 곱하고 mol을 µmol로 바꿉니다.",5,"concentration이 오른쪽에서 더 높습니다. 왼쪽으로 향하는 이동은 음수입니다."],
    extra:[[70,30,4],2,"J = −10⁻⁹ × (30 − 70)/0.004 mol/(m²·s)입니다. µmol로 바꾸고 2 m²를 곱합니다.",10,"flux까지 구했습니다. membrane 전체 이동률에는 area가 필요합니다."]
  },
  lumped:{
    compare:[["h 10 free convection",10,10,120],["h 150 forced convection",150,10,120]],
    insight:"같은 120 s 동안 h 10에서는 86 °C에 머물지만 h 150에서는 25 °C 가까이 식습니다. time constant가 h에 반비례하기 때문입니다.",
    basic:["Lc = 10/6 mm = 1.667 × 10⁻³ m, τ = 7,900 × 477 × 1.667 × 10⁻³/50 = 125.6 s입니다. T = 20 + 80e^(−120/125.6)을 계산합니다.",78.18,"Lc에 radius 5 mm를 넣은 값입니다. sphere의 V/A는 D/6입니다."],
    extra:[[25,20,300],2,"Lc = 20/6 mm입니다. τ = ρc_pLc/h를 계산합니다.",1507.32,"Lc에 radius를 넣으면 τ가 세 배가 됩니다."]
  },
  catalyst:{
    compare:[["φ = 0.5",.5,5],["φ = 5",5,5]],
    insight:"particle 내부의 concentration 저하가 심하면 mean reaction rate가 낮아집니다. η는 mean reaction rate를 particle 전체가 표면 concentration일 때의 rate로 나눈 값입니다. sphere의 반지름 기준 φ는 volume/외부 area 기준 M의 세 배입니다.",
    basic:["sphere effectiveness factor에 φ = 2를 대입합니다. 3 × (2/tanh 2 − 1)/2²에 100을 곱합니다.",48.2,"tanh φ/φ는 slab 식입니다. sphere particle의 식을 확인하세요."],
    extra:[[4,8],2,"sphere η = 3 × (4/tanh 4 − 1)/4²입니다. 백분율로 바꾸기 전의 η에 표면 기준 reaction rate 8을 곱합니다.",8,"표면 기준 reaction rate를 그대로 쓰면 내부의 concentration 저하를 무시합니다."]
  },
  polymer:{
    compare:[["r = 1",99,1],["r = 0.98",99,.98]],
    insight:"같은 99% conversion이라도 두 functional group의 수가 다르면 많은 쪽이 사슬 양 끝을 차지해, 적은 쪽이 다 반응한 뒤에는 더 자라지 못합니다. conversion이 높을수록 작은 불균형의 영향이 큽니다.",
    basic:["p = 0.95, r = 0.99를 대입합니다. Xₙ = 1.99/(1.99 − 2 × 0.99 × 0.95)입니다.",20,"1/(1 − p)는 functional group 수가 같은 경우에만 쓸 수 있습니다."],
    extra:[[98,.97],2,"실제 degree of polymerization 1.97/(1.97 − 2 × 0.97 × 0.98)을 균형일 때의 degree of polymerization 1/0.02로 나눠 %로 바꿉니다.",28.63,"실제 degree of polymerization까지 구했습니다. 균형일 때의 degree of polymerization에 대한 비율을 구하세요."]
  },
  residence:{
    compare:[["t = τ",5,5],["t = 3τ",15,5]],
    insight:"mean residence time이 지나도 처음 넣은 tracer의 약 36.8%가 남습니다. cumulative outflow fraction F(t)는 1에 가까워지고, exit age density E(t)는 0에 가까워집니다.",
    basic:["t/τ = 10/5 = 2입니다. cumulative outflow fraction은 100 × (1 − exp(−2))입니다.",13.53,"아직 tank에 남은 remaining fraction입니다. 100%에서 빼세요."],
    extra:[[4,4],2,"E(t) = exp(−t/τ)/τ이므로 exp(−1)/4입니다. density에는 시간의 역수 단위가 붙습니다.",.3679,"remaining fraction을 구했습니다. exit age density를 구하려면 mean residence time으로 나누세요."]
  },
  tanks:{
    compare:[["N 1",1,5,0.4],["N 10",10,5,0.4]],
    insight:"kτ = 2에서 CSTR 하나는 66.7%에 그치지만 10개로 나누면 83.8%가 되어 PFR의 86.5%에 가까워집니다.",
    basic:["tank 하나의 remaining fraction은 1/(1 + 0.4 × 5/2) = 0.5입니다. 두 tank를 지나면 0.5²이 남습니다.",66.67,"66.67%는 같은 τ의 CSTR 하나의 conversion입니다."],
    extra:[[5,5,0.6],0,"tank 하나의 remaining fraction은 1/(1 + 0.6)입니다. 5번 곱한 값을 1에서 뺍니다.",95.02,"95.02%는 PFR의 값입니다. tank가 5개면 PFR에는 조금 못 미칩니다."]
  },
  delay:{
    compare:[["Response 시작",10,10,20],["1 τ 뒤",30,10,20]],
    insight:"입력을 준 뒤 10초까지는 변화가 없습니다. 그때부터 time constant 20초가 지나면 최종 변화량의 약 63.2%에 도달합니다.",
    basic:["실제로 response가 진행된 시간은 50 − 10 = 40초입니다. 진행률은 100 × (1 − exp(−40/20))입니다.",91.79,"dead time 10초까지 변화가 없습니다. 지수 안의 시간에서 먼저 빼세요."],
    extra:[[45,15,25],2,"입력에서 response 시작까지 15초, 시작에서 63.2%까지 25초입니다. 두 시간을 더합니다.",25,"time constant는 response가 시작된 뒤부터 잰 시간입니다."]
  },
  stability:{
    compare:[["Kc 2",2,5,1],["Kc 9",9,5,1]],
    insight:"τI = 5 min, θ = 1 min이면 Kcu = 7.85입니다. Kc 2는 gain margin 3.9로 response가 가라앉고, Kc 9는 gain margin 0.87로 oscillation이 점점 커집니다.",
    basic:["τI = 5 min이면 phase 조건이 ωθ = π/2가 되어 ω = π/2 rad/min입니다. 이때 Kcu = 5ω = 7.854이고, 이를 Kc 4로 나눕니다.",7.854,"7.854는 ultimate gain입니다. gain margin은 Kcu를 현재 Kc로 나눈 값입니다."],
    extra:[[1,5,0.5],1,"θ = 0.5 min이면 ω = π/(2 × 0.5) rad/min입니다. Kcu = 5ω입니다.",7.854,"θ = 1 min일 때의 값입니다. dead time이 절반이면 crossover frequency는 두 배가 됩니다."]
  },
  fit:{
    compare:[["마지막 8 cm",8,2],["마지막 12 cm",12,2]],
    insight:"원점을 지나는 직선에서 마지막 점의 높이가 4 cm 늘면 slope는 4 × 4/30만큼 커집니다. 같은 slope 2로 계산한 sum of squared residuals와 최솟값을 비교하세요.",
    basic:["분자는 1 × 2 + 2 × 4 + 3 × 6 + 4 × 11 = 72입니다. 원점을 지나는 직선이므로 72를 (1² + 2² + 3² + 4²)으로 나눕니다.",2.75,"마지막 점만 사용한 slope입니다. 네 점의 residual을 모두 반영하세요."],
    extra:[[10,1.5],2,"각 측정값에서 1.5x를 빼면 residual은 0.5, 1, 1.5, 4 cm입니다. 네 값을 각각 제곱해 더합니다.",7,"residual을 더하기 전에 각각 제곱하세요."]
  },
  maxwell:{
    compare:[["Strain 직후",0,10,200],["1 τ 뒤",20,10,200]],
    insight:"strain을 고정하면 dashpot이 늘어나는 만큼 spring의 strain이 줄어듭니다. 한 relaxation time 뒤 남은 stress는 초기의 1/e, 약 36.8%입니다.",
    basic:["초기 stress는 15 MPa × 0.01 = 150 kPa입니다. relaxation time 200/15초를 사용해 150 × exp(−40 × 15/200)을 계산합니다.",4.979,"remaining fraction을 %로 구했습니다. 초기 stress 150 kPa에 remaining fraction을 곱하세요."],
    extra:[[25,12,300],1,"τ = η/E입니다. (300 MPa·s)/(12 MPa)에서 MPa가 약분됩니다.",.04,"E/η는 relaxation time의 역수입니다."]
  },
  mixing:{
    compare:[["χ 0.4",30,0.4,100],["χ 0.8",30,0.8,100]],
    insight:"N = 100이면 χ_c = 0.605입니다. χ 0.4는 χ_c보다 작아 균일하게 섞입니다. χ 0.8은 χ_c보다 크고 φ = 0.3에서 curvature가 음수라 solution이 저절로 두 phase로 갈라집니다.",
    basic:["ΔG/RT = (0.5/100)ln 0.5 + 0.5 ln 0.5 + 0.8 × 0.25입니다.",-0.4931,"polymer 항에 1/N을 빠뜨리면 small molecule끼리의 mixing으로 계산됩니다."],
    extra:[[30,0.8,1000],1,"χ_c = ½(1 + 1/√1000)²입니다.",0.5,"0.5는 N이 무한히 클 때의 극한입니다."]
  },
  wlf:{
    compare:[["T_g + 10 K",10,17.4,51.6],["T_g + 60 K",60,17.4,51.6]],
    insight:"T_g보다 10 K 높으면 relaxation time이 0.15 s이지만 60 K 높으면 4.4 × 10⁻⁸ s로 약 340만 배 짧아집니다. T_g 근처에서는 몇 K만 달라도 거동이 크게 바뀝니다.",
    basic:["log₁₀ a_T = −17.4 × 50/(51.6 + 50) = −870/101.6입니다.",8.563,"부호가 빠졌습니다. T_g보다 뜨거우면 relaxation time이 짧아지므로 a_T는 1보다 작습니다."],
    extra:[[20,17.4,51.6],2,"log₁₀ a_T = −17.4 × 20/71.6 = −4.860입니다. T_g의 log₁₀ η = 12에 더합니다.",16.86,"shift factor를 뺐습니다. temperature가 오르면 viscosity는 작아집니다."]
  },
  potential:{
    compare:[["Q = 1",0,2,298],["Q = 10",1,2,298]],
    insight:"298 K에서 전자 두 개가 이동할 때 Q가 열 배가 되면 cell potential이 약 29.6 mV 내려갑니다. 가로축의 값이 1 늘 때마다 Q는 열 배가 됩니다.",
    basic:["ln Q = 3 ln 10입니다. E = 0.500 − (8.314 × 298)/(2 × 96,485) × 3 ln 10입니다.",.4615,"입력값 3은 log₁₀ Q입니다. 자연로그로 바꾸려면 ln 10을 곱하세요."],
    extra:[[-2,1,300],2,"ΔE = −(8.314 × 300/96,485) × (−2 ln 10) V입니다. potential 변화만 mV로 바꿉니다.",-119.1,"Q가 1보다 작으면 ln Q는 음수입니다. 식 앞의 음수와 곱하면 양수입니다."]
  },
  charge:{
    compare:[["Efficiency 100%",1000,2,100],["Efficiency 60%",1000,2,60]],
    insight:"같은 charge라도 생성물로 이어지는 charge만큼만 물질이 생깁니다. current efficiency를 낮춰도 charge와 전자 수가 같으면 theoretical yield는 유지됩니다.",
    basic:["전자 몰수 1,930/96,485를 전자 수 2로 나누고 current efficiency 0.80과 1,000 mmol/mol을 곱합니다.",10,"theoretical yield입니다. 실제 생성물로 이어진 비율을 반영하세요."],
    extra:[[2400,3,75],2,"current efficiency가 75%이면 손실 비율은 25%입니다. 손실 charge는 2,400 × 0.25 C입니다.",1800,"생성물로 이어진 charge입니다. 전체 charge에서 빼야 합니다."]
  },
  sweep:{
    compare:[["ν 25 mV/s",25,1,7],["ν 400 mV/s",400,1,7]],
    insight:"scan rate를 16배로 올려도 peak current는 √16 = 4배만 커집니다. i_p가 √ν에 대해 직선이면 diffusion이 current를 정한다는 근거가 됩니다.",
    basic:["100 mV/s에서 i_p = 15.73 µA입니다. 250 mV/s는 √2.5 = 1.581배이므로 2.687 × 10⁵ × 0.07 × 1 × 10⁻⁶ × √(7 × 10⁻⁶ × 0.25) A를 µA로 바꿉니다.",39.34,"scan rate에 정비례한다고 보면 2.5배가 됩니다. Randles–Sevcik 식에서 ν는 제곱근으로 들어갑니다."],
    extra:[[100,2,7],1,"i = 96,485 × 0.07 × 2 × 10⁻⁶ × √(7 × 10⁻⁶/π) A를 µA로 바꿉니다.",14.26,"Cottrell current는 concentration에 정비례합니다. √C로 키우면 안 됩니다."]
  },
  yield:{
    compare:[["각 90%",90,90,90],["둘째만 100%",90,100,90]],
    insight:"단계마다 90%씩 남으면 최종 recovery는 72.9%입니다. 두 번째 단계의 손실을 없애도 첫 단계와 마지막 단계에서 각각 10%가 빠집니다.",
    basic:["처음 질량을 기준으로 remaining fraction은 0.80 × 0.90 × 0.90입니다. 곱한 뒤 %로 바꿉니다.",60,"손실률의 분모가 단계마다 바뀝니다. 손실률을 합산하지 말고 remaining fraction을 차례로 곱하세요."],
    extra:[[75,80,90],2,"회수한 질량은 200 × 0.75 × 0.80 × 0.90 g입니다. 처음 200 g에서 이 질량을 뺍니다.",108,"회수한 질량입니다. 손실한 질량을 구하려면 처음 질량에서 빼세요."]
  },
  npv:{
    compare:[["운전 5년",10,30,5],["운전 15년",10,30,15]],
    insight:"payback은 둘 다 4년입니다. 5년만 돌리면 NPV가 −6.3억원으로 손해지만 15년을 돌리면 108.2억원이 됩니다. payback만으로 투자를 고르면 이 차이를 놓칩니다.",
    basic:["현가 계수는 (1 − 1.08^(−10))/0.08 = 6.710입니다. 30 × 6.710 − 120억원입니다.",180,"할인하지 않고 30 × 10 − 120으로 더한 값입니다. 뒤에 들어오는 돈은 (1 + i)로 나눠야 합니다."],
    extra:[[15,25,8],0,"현가 계수는 (1 − 1.15^(−8))/0.15 = 4.487입니다. 25 × 4.487 − 120억원이라 음수입니다.",80,"할인하지 않은 합계입니다. discount rate 15%에서는 투자금을 되찾지 못합니다."]
  },
  capacity:{
    compare:[["첫 공정 80",80,65,100],["첫 공정 160",160,65,100]],
    insight:"첫 공정의 capacity만 두 배로 키워도 두 번째 공정에서 시간당 65개만 통과합니다. 첫 공정의 utilization이 어떻게 달라지는지 확인하세요.",
    basic:["같은 제품이 세 공정을 모두 통과해야 합니다. 시간당 capacity 50, 65, 100 중 최솟값을 찾습니다.",65,"첫 공정의 capacity가 시간당 50개로 줄면 bottleneck이 어느 공정으로 옮겨갈까요?"],
    extra:[[100,80,90],2,"전체 throughput은 시간당 80개입니다. 첫 공정 utilization은 80/100 × 100%입니다.",100,"첫 공정에 여유가 있습니다. 실제 통과량을 첫 공정의 capacity로 나누세요."]
  },
  carburize:{
    compare:[["925 °C",8,925,1],["975 °C",8,975,1]],
    insight:"50 °C 올리면 D가 0.81에서 1.47×10⁻¹¹ m²/s로 1.8배가 됩니다. 같은 8 h에 case depth는 0.58 mm에서 0.78 mm로 깊어지고, 975 °C에서는 4 h 만에 0.55 mm에 이릅니다.",
    basic:["D = 2.3×10⁻⁵ × e^(−148000/(8.314 × 1198.15)) = 8.12×10⁻¹² m²/s입니다. 2√(Dt) = 2√(8.12×10⁻¹² × 14400) = 0.684 mm, erf(1/0.684) = 0.961이므로 1.2 − 0.961을 구합니다.",0.2,"시간을 s로 바꾸지 않으면 √(Dt)가 60배 작아져 carbon이 1 mm까지 닿지 않은 것처럼 나옵니다."],
    extra:[[8,1000,1],1,"1000 °C에서 D를 다시 구한 뒤 case depth = 2 × 0.5951 × √(Dt)를 mm로 바꿉니다.",0.5756,"0.5756 mm는 925 °C의 값입니다. D부터 1000 °C로 바꿔야 합니다."]
  },
  lever:{
    compare:[["300 °C",40,300],["184 °C",40,184]],
    insight:"Sn 40 wt%는 300 °C에서 liquidus 위라 모두 liquid입니다. 184 °C까지 식으면 Sn이 적은 α가 먼저 굳고, 남은 liquid는 Sn 61.5 wt%로 진해지며 50.4%만 남습니다. 이 liquid가 eutectic microstructure가 됩니다.",
    basic:["220 °C에서 C_L = 107 × 61.9/144 = 46.0, C_α = 107 × 18.3/144 = 13.6 wt% Sn입니다. W_L = (35 − 13.6)/(46.0 − 13.6)을 %로 바꿉니다.",33.94,"33.94%는 α의 fraction입니다. 지렛대에서는 반대쪽 팔의 길이가 그 phase의 양입니다."],
    extra:[[30,200],0,"200 °C에서 C_L = 127 × 61.9/144, C_α = 127 × 18.3/144를 구해 W_L = (30 − C_α)/(C_L − C_α)를 계산합니다.",54.95,"54.95%는 C_α를 0으로 둔 값입니다. α에도 Sn이 16 wt% 넘게 녹아 있습니다."]
  },
  settling:{
    compare:[["d_p 10 µm",10,1650,1],["d_p 40 µm",40,1650,1]],
    insight:"diameter를 네 배로 키우면 terminal velocity는 0.090에서 1.44 mm/s로 열여섯 배가 됩니다. 1 m를 가라앉는 데 185분 걸리던 것이 12분으로 줄어듭니다.",
    basic:["u_t = 1650 × 9.807 × (5 × 10⁻⁵)²/(18 × 10⁻³) m/s를 mm/s로 바꿉니다.",0.5618,"diameter 대신 radius를 넣은 값입니다. 이 식의 분모 18은 diameter를 쓸 때의 값입니다."],
    extra:[[20,1000,1.5],2,"u_t = 1000 × 9.807 × (2 × 10⁻⁵)²/(18 × 1.5 × 10⁻³) = 1.453 × 10⁻⁴ m/s입니다. 1 m를 이 값으로 나누고 60으로 나눕니다.",6883,"초 단위로 구한 값입니다. 분으로 바꾸려면 60으로 나누세요."]
  },
  ergun:{
    compare:[["d_p 1 mm",2,1,0.4],["d_p 2 mm",2,2,0.4]],
    insight:"particle diameter를 두 배로 하면 같은 2 mm/s에서 pressure drop이 1.75에서 0.45 kPa로 약 1/4이 됩니다. viscous term이 d_p²에 반비례하기 때문입니다. bed를 띄우는 u_mf는 8.9에서 22.4 mm/s로 커집니다.",
    basic:["u = 0.001 m/s입니다. viscous term 150 × 10⁻³ × 0.001 × 0.6²/(0.4³ × 10⁻⁶) = 843.8 Pa/m, inertial term 1.75 × 998 × 10⁻⁶ × 0.6/(0.4³ × 10⁻³) = 16.4 Pa/m를 더하고 1 m를 곱합니다.",0.8438,"0.8438 kPa는 inertial term을 뺀 Blake–Kozeny 값입니다. 이 조건에서도 inertial term이 2%를 차지합니다."],
    extra:[[2,1.5,0.4],2,"d_p = 1.5 mm입니다. (1 − ε)(ρ_p − ρ)g = 8841 Pa/m를 Ergun 식의 ΔP/L과 같게 놓고 u에 대한 이차방정식을 풉니다.",23.58,"23.58 mm/s는 inertial term을 무시한 값입니다. particle이 커질수록 inertial term의 몫이 커져, 이를 무시한 값은 실제 u_mf보다 더 크게 어긋납니다."]
  },
  radical:{
    compare:[["[I] 0.01 M",0.01,5,0.7],["[I] 0.04 M",0.04,5,0.7]],
    insight:"initiator를 4배로 늘리면 R_p는 20.0에서 40.0 mmol/(L·min)으로 2배가 되지만 x̄_n은 5600에서 2800으로 절반이 됩니다. 빠른 polymerization과 긴 chain을 initiator만으로 함께 얻을 수는 없습니다.",
    basic:["[I]가 2배이므로 R_p는 기본값의 √2배입니다. 기본값 R_p = 833 × 5 × √(0.7 × 8.5×10⁻⁶ × 0.01/9.3×10⁶) mol/(L·s)를 mmol/(L·min)으로 바꾼 뒤 √2를 곱합니다.",39.98,"R_p는 [I]에 비례하지 않고 √[I]에 비례합니다."],
    extra:[[0.01,8,0.7],1,"ν = 833 × 8/(2√(0.7 × 8.5×10⁻⁶ × 9.3×10⁶ × 0.01))를 구하고 combination이므로 x̄_n = 2ν입니다.",4479,"4479는 kinetic chain length ν입니다. combination에서는 두 chain이 합쳐져 x̄_n = 2ν입니다."]
  },
  mayo:{
    compare:[["r₁ = r₂ = 1",20,1,1],["r₁ = r₂ = 0.05",20,0.05,0.05]],
    insight:"f₁ = 20%에서 ideal(r₁ = r₂ = 1)은 F₁ = 20%로 feed와 같습니다. r₁ = r₂ = 0.05이면 F₁ = 45.8%로, feed와 거의 상관없이 두 monomer가 번갈아 붙어 50%에 가까워집니다.",
    basic:["f₁ = 0.2, f₂ = 0.8을 넣습니다. F₁ = (0.5 × 0.04 + 0.16)/(0.5 × 0.04 + 2 × 0.16 + 0.45 × 0.64) = 0.18/0.628입니다.",20,"20%는 feed composition입니다. r₁, r₂가 1이 아니면 copolymer composition은 feed와 다릅니다."],
    extra:[[80,0.5,0.45],0,"f₁ = 0.8, f₂ = 0.2를 넣습니다. azeotrope (1 − 0.45)/(2 − 0.95) = 52.4%보다 monomer 1이 많으므로 F₁ < f₁입니다.",80,"80%는 feed composition입니다. azeotrope 밖에서는 F₁ ≠ f₁입니다."]
  },
  chemostat:{
    compare:[["D 0.3 h⁻¹",0.3,20,0.5],["D 0.46 h⁻¹",0.46,20,0.5]],
    insight:"D를 0.3에서 0.46 h⁻¹로 올리면 X는 9.25에서 4.25 g/L로 줄고 DX도 2.78에서 1.96 g/(L·h)로 떨어집니다. 0.476 h⁻¹를 넘으면 washout입니다. DX가 가장 큰 D는 약 0.39 h⁻¹로 washout보다 앞에 있습니다.",
    basic:["μ = D = 0.4 h⁻¹입니다. S = 1 × 0.4/(0.5 − 0.4) = 4 g/L이므로 X = 0.5 × (20 − 4)입니다.",10,"10 g/L는 남는 substrate S를 빼지 않은 값입니다. μ = D를 유지하려면 S가 0이 될 수 없습니다."],
    extra:[[0.42,20,0.5],1,"S = 1 × 0.42/(0.5 − 0.42) = 5.25 g/L, X = 0.5 × (20 − 5.25) = 7.375 g/L입니다. 여기에 D를 곱합니다.",7.375,"7.375 g/L는 cell concentration X입니다. productivity는 DX입니다."]
  },
  monod:{
    compare:[["S₀ 10 g/L",8,0.5,10],["S₀ 40 g/L",8,0.5,40]],
    insight:"S₀를 4배로 늘려도 99% 소진 시각은 9.5 h에서 11.1 h로 1.6 h만 늦어집니다. cell이 exponential growth로 늘어나 많아진 substrate를 빠르게 소비하기 때문입니다.",
    basic:["S ≫ K_s 구간이라 X ≈ 0.1e^(0.5 × 6) = 2.0 g/L로 어림됩니다. μ = μ_max S/(K_s + S)가 μ_max보다 조금 작으므로 정확한 값은 식을 X에 대해 풀어 얻습니다.",2.009,"2.009 g/L는 μ_max로 exponential growth를 가정한 근사입니다. S/(K_s + S)가 1보다 작은 만큼 실제 growth가 느립니다."],
    extra:[[8,0.5,30],2,"X_e = X₀ + 0.99YS₀ = 14.95 g/L를 시간 식의 X에 넣어 t를 구합니다.",15.18,"S₀ 20 g/L의 소진 시각을 1.5배 한 값입니다. cell이 exponential growth로 늘어나므로 1.5배가 걸리지 않습니다."]
  },
  oxygen:{
    compare:[["k_La 100 h⁻¹",100,10,5],["k_La 400 h⁻¹",400,10,5]],
    insight:"k_La 100 h⁻¹에서는 maximum OTR 25 mmol/(L·h)가 OUR 요구량 50의 절반이라 DO가 0이 됩니다. 400 h⁻¹로 올리면 요구량을 채우고 DO가 50%로 유지됩니다. DO 20%를 지키는 최소 k_La는 250 h⁻¹입니다.",
    basic:["OUR = 5 × 10 = 50 mmol/(L·h)입니다. C = 0.25 − 50/300 = 0.0833 mmol/L를 C* = 0.25로 나눠 %로 바꿉니다.",66.67,"66.67%는 q_O₂X/k_La를 C*로 나눈 값입니다. DO는 C*에서 이 값을 뺀 나머지입니다."],
    extra:[[120,20,5],1,"요구량 q_O₂X = 100 mmol/(L·h)가 k_LaC* = 120 × 0.25보다 큽니다. DO가 0이 되고 cell은 전달되는 만큼만 씁니다.",100,"100은 cell이 원하는 요구량입니다. DO가 0이면 k_LaC*보다 많이 녹아들 수 없습니다."]
  },
  blend:{
    compare:[["같은 시료",50,200,200],["400과 20 kg/mol",50,400,20]],
    insight:"같은 시료를 섞으면 Đ = 2 그대로입니다. 400과 20 kg/mol을 반씩 섞으면 Mn은 38.1로 짧은 쪽에, Mw는 420으로 긴 쪽에 끌려 Đ가 11.0으로 넓어집니다.",
    basic:["mass fraction은 w_A = 0.2, w_B = 0.8입니다. 1/Mn = 0.2/200 + 0.8/50 = 0.017 mol/kg입니다.",80,"80은 mass fraction으로 arithmetic mean을 구한 값입니다. Mn은 chain 수로 평균하므로 harmonic 평균입니다."],
    extra:[[50,300,30],2,"Mn = 1/(0.5/300 + 0.5/30), Mw = 0.5 × 600 + 0.5 × 60을 구해 나눕니다.",2,"2는 각 시료의 Đ입니다. molar mass가 다른 시료를 섞으면 distribution이 넓어집니다."]
  },
  glass:{
    compare:[["Mn 10, plasticizer 0%",10,0],["Mn 200, plasticizer 20%",200,20]],
    insight:"chain을 10 kg/mol로 짧게 해도 Tg는 90 °C로 10 K만 내려갑니다. plasticizer 20%를 넣으면 긴 chain이어도 38 °C까지 떨어집니다. PVC를 상온에서 유연하게 만들 때 plasticizer를 쓰는 이유입니다.",
    basic:["Mn = 5000 g/mol입니다. Tg = 100 − 1.0×10⁵/5000을 구합니다.",-19900,"Mn을 kg/mol 그대로 넣은 값입니다. K의 단위가 K·g/mol이므로 Mn도 g/mol로 넣습니다."],
    extra:[[100,30],1,"Mn 100 kg/mol에서 Tg = 99 °C = 372.15 K입니다. 1/Tg = 0.7/372.15 + 0.3/188.15를 K로 계산한 뒤 °C로 바꿉니다.",43.8,"43.8 °C는 mass fraction으로 arithmetic mean을 구한 값입니다. Fox 식은 역수를 평균하므로 더 낮습니다."]
  },
  tafel:{
    compare:[["η 50 mV",50,1,0.5],["η 200 mV",200,1,0.5]],
    insight:"η를 50에서 200 mV로 4배 올리면 current는 2.27에서 49.0 mA/cm²로 약 22배 커집니다. 선형 근사는 50 mV에서도 14% 작고, 200 mV에서는 크게 벗어납니다.",
    basic:["f = F/RT = 38.92 V⁻¹, αfη = 0.5 × 38.92 × 0.1 = 1.946입니다. i = 1 × (e^1.946 − e^(−1.946)) = 7.001 − 0.143입니다.",3.892,"3.892는 선형 근사 i₀fη입니다. |η| ≪ 25.7 mV에서만 맞습니다."],
    extra:[[150,1,0.3],2,"Tafel slope = 2.303/(αf) = 2.303 × 25.69 mV/0.3입니다.",59.16,"59.16은 α = 1일 때의 값입니다. anodic transfer coefficient α로 나눠야 합니다."]
  },
  limiting:{
    compare:[["δ 20 µm (약한 agitation)",20,5,50],["δ 5 µm (센 agitation)",5,5,50]],
    insight:"δ를 20에서 5 µm로 얇게 하면 limiting current가 2.41에서 9.65 mA/cm²로 4배가 됩니다. 같은 i/i_l에서는 concentration overpotential이 −17.8 mV로 같습니다.",
    basic:["i_l = FDC*/δ = 96485 × 10⁻⁹ × 5/10⁻⁵ = 48.24 A/m²입니다. 1 A/m² = 0.1 mA/cm²로 바꿉니다.",48.24,"48.24는 A/m² 단위입니다. mA/cm²로 바꾸려면 10으로 나눕니다."],
    extra:[[20,5,90],1,"η_conc = (RT/F)ln(1 − 0.9) = 25.69 mV × ln 0.1입니다.",59.16,"reduction 방향 concentration overpotential은 음수입니다."]
  },
  vdw:{
    compare:[["4 mol을 20 L에",20,320,4],["4 mol을 1 L에",1,320,4]],
    insight:"20 L에서는 Z가 0.98이라 ideal gas 식과 2%만 다릅니다. 1 L로 압축하면 Z가 0.66까지 내려가 ideal gas 식이 pressure를 1.5배로 크게 계산합니다.",
    basic:["v = 0.5 L/mol, RT = 26.606 L·bar/mol입니다. 26.606/(0.5 − 0.04267) = 58.177에서 3.640/0.5² = 14.560을 뺍니다.",53.2126,"ideal gas 식의 값입니다. molecule의 부피와 당기는 힘을 넣지 않았습니다."],
    extra:[[6,400,6],2,"v = 1 L/mol, RT = 33.258입니다. P = 33.258/0.95733 − 3.640 = 31.100 bar를 ideal gas의 33.258 bar로 나눕니다.",1.0446,"b만 넣고 당기는 힘 a/v²을 빼지 않았습니다. 이러면 Z가 1보다 커집니다."]
  },
  calor:{
    compare:[["Copper 50 g",50,90,150],["Copper 200 g",200,90,150]],
    insight:"copper를 네 배로 늘려도 temperature rise는 1.80 K에서 6.63 K로 3.7배만 커집니다. final temperature가 높아져 copper 1 g이 내놓는 heat가 줄어들기 때문입니다.",
    basic:["heat capacity는 copper 57.75, water 627.6, calorimeter 50 J/K입니다. 57.75 × 65를 셋의 합 735.35로 나눕니다.",5.4771,"calorimeter가 얻은 heat를 빠뜨렸습니다. 분모에 50 J/K를 더하세요."],
    extra:[[80,60,200],1,"heat capacity는 copper 30.8, water 836.8, calorimeter 50 J/K입니다. rise = 30.8 × 35/917.6 = 1.175 K이므로 copper는 35 − 1.175 K만큼 식습니다.",1.078,"copper가 25 °C까지 식는다고 두었습니다. final temperature는 25 °C보다 높습니다."]
  },
  couette:{
    compare:[["dP/dx = 0",0.5,2,0],["dP/dx = 45 kPa/m",0.5,2,45]],
    insight:"거스르는 pressure gradient가 생기면 flow rate는 0.50에서 0.20 L/(s·m)로 줄고, plate의 shear stress는 25에서 70 Pa로 커집니다. plate 가까이의 velocity가 더 가파르게 바뀌기 때문입니다.",
    basic:["plate가 끄는 몫은 0.8 × 0.002/2 = 8.000 × 10⁻⁴ m²/s, 되밀리는 몫은 20,000 × 0.002³/(12 × 0.1) = 1.333 × 10⁻⁴ m²/s입니다. 1 m²/s는 1,000 L/(s·m)입니다.",0.8,"plate가 끄는 몫만 셌습니다. 양의 dP/dx가 되미는 몫을 빼야 합니다."],
    extra:[[0.4,1,30],1,"μU/h = 0.1 × 0.4/0.001 = 40 Pa이고 (h/2)(dP/dx) = 0.0005 × 30,000 = 15 Pa입니다. 두 값을 더합니다.",25,"pressure 항의 부호가 반대입니다. 거스르는 pressure는 plate 근처의 velocity gradient를 키웁니다."]
  },
  steam:{
    compare:[["끓는점 120 °C",95,120,120],["끓는점 210 °C",95,210,120]],
    insight:"organic의 끓는점이 120 °C에서 210 °C로 오르면 vapor pressure가 작아져 distillate 속 organic이 80 wt%에서 23 wt%로 줄고, organic 1 kg에 드는 steam은 0.26 kg에서 3.42 kg으로 늘어납니다.",
    basic:["water는 exp(16.3872 − 3885.7/320.17) = 70.16 kPa입니다. organic은 T_b/T = 433.15/363.15 = 1.1928이므로 101.325 × e^(−2.040) = 13.17 kPa입니다.",70.16,"water의 vapor pressure만 셌습니다. 섞이지 않는 organic의 vapor pressure도 그대로 더해집니다."],
    extra:[[95,200,150],1,"water 84.56 kPa, organic 4.951 kPa입니다. 질량 비는 4.951 × 150 : 84.56 × 18.015 = 742.7 : 1523.3입니다.",5.531,"vapor pressure 비로 구한 mole %입니다. 각각의 molar mass를 곱해 무게 비로 바꾸세요."]
  },
  rubber:{
    compare:[["270 K",2,5,270],["400 K",2,5,400]],
    insight:"같은 길이로 늘려 둔 고무를 270 K에서 400 K로 데우면 stress가 746 kPa에서 1106 kPa로 커집니다. absolute temperature의 비 400/270과 같습니다. 금속은 데우면 오히려 물러집니다.",
    basic:["G = 950 × 8.314 × 300/5 = 473.9 kPa입니다. 여기에 3 − 1/3² = 2.8889를 곱합니다.",2843.5,"작은 변형에서만 맞는 3G(λ − 1)을 썼습니다. 큰 변형에서는 λ − 1/λ²을 씁니다."],
    extra:[[2,10,350],1,"G = 950 × 8.314 × 350/10 = 276.5 kPa, engineering stress = 276.5 × 1.75 = 483.8 kPa입니다. 단면이 1/λ로 줄었으므로 λ = 2를 곱합니다.",483.80,"engineering stress입니다. true stress는 늘어나서 가늘어진 단면으로 나눕니다."]
  },
  eis:{
    compare:[["0.1 Hz",-1,100,20],["100,000 Hz",5,100,20]],
    insight:"0.1 Hz에서는 real impedance가 R_s + R_ct인 110 Ω이고, 100,000 Hz에서는 R_s인 10 Ω만 남습니다. 두 값의 차가 semicircle의 지름이자 R_ct입니다.",
    basic:["x = 2π × 31.62 × 100 × 20 × 10⁻⁶ = 0.3974입니다. Z′ = 10 + 100/(1 + 0.1579)입니다.",86.362,"solution resistance 10 Ω을 더하지 않았습니다. semicircle은 원점이 아니라 R_s에서 시작합니다."],
    extra:[[3,50,20],1,"x = 2π × 1000 × 50 × 20 × 10⁻⁶ = 6.283입니다. −Z″ = 50 × 6.283/(1 + 39.48)입니다.",11.235,"real impedance입니다. imaginary part는 R_ct에 x를 한 번 더 곱합니다."]
  },
  speed:{
    compare:[["H₂",300,2,4],["CO₂",300,44,4]],
    insight:"300 K에서 H₂는 1934 m/s, CO₂는 412 m/s로 움직입니다. molar mass가 22배여도 속도는 √22 = 4.7배만 차이 납니다.",
    basic:["3RT/M = 3 × 8.314 × 400/0.028 = 356,314 m²/s²의 제곱근입니다.",18.877,"M을 g/mol 그대로 넣었습니다. kg/mol로 바꾸면 √1000 = 31.6배가 됩니다."],
    extra:[[300,32,2],2,"effusion rate 비 = √(2/32)입니다. O₂는 H₂의 4분의 1 속도로 빠져나갑니다.",0.0625,"제곱근을 빼먹었습니다. molar mass 비가 아니라 속도의 비입니다."]
  },
  haldane:{
    compare:[["S = 14 mM",14,5,40],["S = 100 mM",100,5,40]],
    insight:"14 mM은 optimum concentration 14.1 mM과 거의 같아 rate가 5.86 mM/min입니다. 100 mM으로 늘리면 substrate가 enzyme을 막아 2.82 mM/min으로 절반 아래로 떨어집니다.",
    basic:["S²/K_i = 1600/40 = 40이므로 v = 10 × 40/(5 + 40 + 40)입니다.",8.8889,"S²/K_i 항을 뺐습니다. inhibition이 없는 Michaelis–Menten 식의 값입니다."],
    extra:[[20,2,50],2,"S_opt = √(2 × 50)입니다.",100,"제곱근을 하지 않은 K_mK_i입니다. 단위도 mM²이 됩니다."]
  },
  mixheat:{
    compare:[["B = −10 kJ/mol",50,-10,100],["B = +4 kJ/mol",50,4,100]],
    insight:"B가 −10이면 섞이면서 heat가 나와 25 K 뜨거워지고, +4이면 heat를 빨아들여 10 K 차가워집니다. B의 부호가 molecule끼리 더 끌리는지 덜 끌리는지를 알려 줍니다.",
    basic:["ΔH_mix = −6 × 0.20 × 0.80입니다.",-1.2,"x₂ = 0.80을 곱하지 않았습니다. 두 mole fraction을 모두 곱합니다."],
    extra:[[30,-8,80],1,"ΔH_mix = −8 × 0.30 × 0.70 = −1.68 kJ/mol = −1680 J/mol입니다. ΔT = 1680/80입니다.",-21,"부호가 반대입니다. ΔH_mix가 음수면 heat가 나와 temperature가 오릅니다."]
  },
  virial:{
    compare:[["5 bar",5,40,-60],["50 bar",50,40,-60]],
    insight:"5 bar에서는 φ₁이 0.992로 거의 ideal gas지만 50 bar에서는 0.919입니다. 더 강하게 끌리는 CH₄의 φ₂는 0.736까지 내려갑니다.",
    basic:["B₁₁ + y₂²δ₁₂ = −35.2 + 0.36 × 20.2 = −27.93 cm³/mol입니다. ln φ₁ = 20 × (−27.93)/16,629 = −0.03359입니다.",1.03416,"지수의 부호가 반대입니다. 당기는 힘이 우세하면 φ가 1보다 작습니다."],
    extra:[[40,60,-60],2,"ln φ₁ = 40 × (−35.2 + 0.16 × 20.2)/16,629 = −0.07690, φ₁ = 0.9260입니다. f₁ = 0.60 × 0.9260 × 40입니다.",24,"ideal gas의 partial pressure y₁P입니다. φ₁을 곱하세요."]
  },
  nucleus:{
    compare:[["ΔT = 120 K",120,0.13,90],["ΔT = 300 K",300,0.13,90]],
    insight:"undercooling을 120 K에서 300 K로 2.5배 키우면 r*는 2.50 nm에서 1.00 nm로 줄고, barrier는 2.5² = 6.25배 낮아집니다. 그래서 충분히 식기 전에는 거의 굳지 않다가 갑자기 굳습니다.",
    basic:["ΔG_v = 1.16 × 10⁹ × 100/1337 = 8.676 × 10⁷ J/m³입니다. r* = 2 × 0.13/(8.676 × 10⁷) = 2.997 × 10⁻⁹ m입니다.",1.49836,"식의 2를 빼먹었습니다. r* = 2γ/ΔG_v입니다."],
    extra:[[250,0.1,60],2,"homogeneous barrier는 3.561 × 10⁻¹⁹ J입니다. S(60°) = (2 + 0.5)(1 − 0.5)²/4 = 0.15625를 곱합니다.",3.56136,"homogeneous barrier입니다. 벽 위에서는 S(θ)를 곱합니다."]
  },
  msmpr:{
    compare:[["τ = 30 min",30,1,200],["τ = 120 min",120,1,200]],
    insight:"residence time을 30분에서 120분으로 늘리면 dominant size가 90 µm에서 360 µm가 되고, 200 µm sieve 위에 남는 mass가 10%에서 91%로 늘어납니다. growth rate가 그대로라고 둔 결과입니다.",
    basic:["Gτ = 1 × 90 = 90 µm이고 dominant size는 그 세 배입니다.",90,"개수로 센 평균 크기 Gτ입니다. mass가 가장 많이 모인 크기는 세 배입니다."],
    extra:[[100,1.5,300],2,"z = 300/150 = 2입니다. W = e^(−2)(1 + 2 + 2 + 1.3333)입니다.",13.534,"개수 기준의 비율 e^(−z)입니다. mass 기준에는 괄호 항을 곱합니다."]
  },
  zone:{
    compare:[["처음 굳은 자리",0,0.1,100],["zone 길이의 10배",10,0.1,100]],
    insight:"처음 굳은 자리는 10 ppm까지 깨끗해지지만 zone 길이의 10배를 지나면 67 ppm입니다. molten zone에 impurity가 쌓여 뒤로 갈수록 정제 효과가 줄어듭니다.",
    basic:["C_s = 100 × (1 − 0.9 × e^(−0.5)) = 100 × (1 − 0.5459)입니다.",54.588,"없앤 비율입니다. 남은 농도는 100에서 이 값을 뺀 값입니다."],
    extra:[[3,0.3,200],1,"C_s = 200 × (1 − 0.7e^(−0.9)) = 143.1 ppm입니다. 이를 k = 0.3으로 나누면 molten zone의 농도입니다.",143.08,"굳은 solid의 농도입니다. molten zone은 이 값을 k로 나눕니다."]
  },
  immob:{
    compare:[["k_L = 5 µm/s",5,10,0.5],["k_L = 100 µm/s",100,10,0.5]],
    insight:"flow를 빠르게 해 k_L을 5에서 100 µm/s로 키우면 같은 enzyme으로도 effectiveness factor가 12%에서 91%로 오릅니다. 느릴 때는 enzyme 대부분이 substrate를 기다립니다.",
    basic:["0.05S_s² + 0.1S_s − 1 = 0이므로 S_s = (−0.1 + √(0.01 + 0.2))/0.1입니다.",10,"bulk concentration입니다. liquid film을 건너는 동안 농도가 떨어집니다."],
    extra:[[10,20,1],1,"0.01S_s² + 0.82S_s − 0.4 = 0에서 S_s = 0.4849 mM입니다. rate = 0.01 × (20 − 0.4849)입니다.",0.90909,"diffusion 제한이 없을 때의 rate입니다. S₀ 대신 S_s를 넣어야 합니다."]
  },
  sterile:{
    compare:[["20 m³",121,20,5],["200 m³",121,200,5]],
    insight:"volume이 20 m³에서 200 m³로 열 배가 되어도 holding time은 13.9분에서 14.8분으로 0.9분만 늘어납니다. 처음 spore 수가 ln 안에 들어가기 때문입니다.",
    basic:["∇ = ln(5 × 10¹²/10⁻³) = 36.15, k = 2.54 × e^(0.8676) = 6.048 min⁻¹입니다. t = 36.15/6.048입니다.",14.2316,"121 °C의 k = 2.54 min⁻¹을 그대로 썼습니다. 125 °C에서는 k가 2.4배로 커집니다."],
    extra:[[121,100,6],1,"N₀ = 100 × 10⁶ × 10⁶ = 10¹⁴개입니다. ∇ = ln(10¹⁴/10⁻³) = 17 × 2.3026입니다.",17,"상용로그 값입니다. Del factor는 자연로그라 2.303을 곱합니다."]
  },
  scaleup:{
    compare:[["D₂/D₁ = 3",3,400,5],["D₂/D₁ = 15",15,400,5]],
    insight:"tank를 3배에서 15배로 키우면 P/V를 맞춘 회전수는 192에서 66 rpm으로 줄지만, tip speed는 1.51에서 2.58 m/s로 오히려 빨라집니다. shear에 약한 cell이라면 이 값도 따로 확인해야 합니다.",
    basic:["N₂ = 400/5^(2/3) = 400/2.924입니다.",80,"tip speed를 맞춘 회전수입니다. P/V를 맞출 때는 지수가 2/3입니다."],
    extra:[[8,500,6],2,"N₂ = 500/8^(2/3) = 125 rpm, D₂ = 0.48 m입니다. tip speed = π × 125/60 × 0.48입니다.",0.3927,"작은 impeller의 지름을 썼습니다. 큰 tank의 D₂ = 8 × 6 cm를 넣으세요."]
  }
};
if(typeof module!=="undefined")module.exports=practice;
