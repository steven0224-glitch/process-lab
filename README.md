# Process Lab

화학공학을 공부하는 학생을 위한 한국어 가상 실험실입니다. Level control, reactor, membrane filtration 실험과 학년별 계산 실습 79개를 브라우저에서 실행합니다. 외부 서버와 계정은 필요 없습니다. 화면의 공학 용어는 영어로 씁니다.

## 시작하기

GitHub에서 **Code → Download ZIP**으로 받아 압축을 풀고, 폴더의 `index.html`을 브라우저로 엽니다. 한 파일로 옮길 때는 `python3 build.py ProcessLab.html`을 실행합니다. 계산 검사는 `node test.cjs`와 `node lesson-test.cjs`로 실행합니다.

슬라이더를 움직이면 수치와 장치 그림, 그래프가 함께 바뀝니다. 화면이 바뀌는 도중에 기준을 고정하거나 CSV를 저장하면 마지막으로 선택한 조건을 사용합니다. 운영체제에서 동작 줄이기를 켜면 중간 과정 없이 결과를 바로 표시합니다.

장치 아래 **Flow 멈춤**을 누르면 particle 움직임만 멈춥니다. **Flow 재생**을 누르면 다시 움직입니다. Level control 실험에서는 시간 재생과 별도로, 선택한 시점의 inflow·drain flow·overflow를 보여 줍니다. Reactor에서 파란 바탕의 concentration은 남은 reactant A의 비율을, particle의 색은 temperature를 나타냅니다. Membrane filtration에서는 solute가 위쪽에 남고 물만 아래쪽으로 빠집니다.

Tank, CSTR과 membrane 위 flow channel에서 **Vectors**를 켜면 particle 궤적 대신 방향과 상대 velocity를 볼 수 있습니다. 화살표 길이는 각 화면에서 가장 빠른 표본에 대한 velocity 비율의 제곱근에 비례합니다. 다른 조건끼리 비교할 때는 **계산식과 가정 → Cross-section의 flow 계산 → Velocity field CSV 저장**으로 수치를 확인하세요. PFR 그림은 이상 plug flow가 기본이고 **Laminar**를 고르면 LFR로 바뀝니다. Reactor의 velocity field CSV에는 CSTR만 담깁니다.

그림은 2차원 steady Stokes equation으로 viscous-dominated flow를 계산한 교육용 cross-section입니다. Tank level은 별도의 시간 모델로 구합니다. Turbulence, free-surface wave, 실제 장치의 3차원 형상은 생략했습니다. 외부 배관 표시는 상대 flow rate를 나타냅니다.

아래 네 화면의 움직임은 numerical analysis로 계산한 결과입니다.

- 3학년 **Residence time이 퍼지는 이유**: 교반 cross-section velocity field에서 tracer pulse의 advection과 diffusion을 풀었습니다. Concentration은 보라색으로, cumulative outflow는 점선 곡선으로 보여 줍니다. Ideal CSTR 곡선과 겹쳐 보면 inflow 일부가 outlet으로 곧장 빠지는 short-circuiting과 구석에 늦게 남는 dead zone을 확인할 수 있습니다. Mean residence time은 두 경우 모두 τ입니다.
- Reactor 실험의 **LFR**: 그림 아래 선택 상자에서 **Laminar**를 고르면 PFR을 parabolic velocity profile의 laminar-flow reactor(LFR)로 계산합니다. 이 conversion은 그래프에 회색 점선으로 더해집니다. 그림에서는 pipe를 세 층으로 나눠 중심은 빠르고 벽 근처는 느리게 흐르는 모습을 보여 줍니다.
- 3학년 **Friction factor의 두 정의**: circular pipe laminar flow의 radial momentum balance를 수치로 풉니다. Particle은 반경별 velocity로 움직이고, centerline velocity가 mean velocity의 두 배인 parabolic profile도 함께 그립니다.
- 1학년 **Heat exchanger의 temperature difference**: hot side heat capacity rate를 입력하고 counter-current와 co-current를 바꿔 볼 수 있습니다. Energy balance로 cold side heat capacity rate를 구하고, cold inlet 20 °C 가정에서 길이 방향 두 fluid의 temperature를 그립니다. 조합이 성립하지 않으면 그림에 이유가 나옵니다.

주소 없이 열면 **첫 화면**이 나옵니다. **Plate I**의 **Reflux ratio R** 슬라이더를 움직이면 binary distillation column 단면과 McCabe–Thiele 선도가 함께 다시 그려지고 Rmin, theoretical stage, feed stage가 바뀝니다(α = 2.5, z = 0.50, xD = 0.95, xB = 0.05, q = 1, constant molar overflow). Tray나 McCabe–Thiele 계단을 누르면 같은 단의 액체·증기 조성이 나옵니다. 아래 장치 카탈로그의 세 그림은 실험실과 같은 Stokes 해로 장치 안 액체를 움직입니다. **실험실 열기**는 `#tank`, **학년별 실습 79주제**는 `#study`, 머리글 왼쪽 **Process Lab** 로고는 `#home`으로 갑니다. 첫 화면으로 가면 실험 재생이 멈추지만 입력값과 재생 위치는 남아 있습니다.

**학년별 실습**에는 79개 주제와 기본·응용 문제 158개가 있습니다. 학년은 추천 순서입니다. 먼저 질문을 읽고 **예상**에서 값이 커질지 작아질지 고르면, 그림이 두 조건 사이를 움직이며 결과를 보여 줍니다. 주제가 많으면 **주제 검색**에 한글이나 영어로 입력하세요. 예를 들어 "증류"를 치면 distillation 실습이 나옵니다. 영어 용어의 뜻은 각 주제 아래 **이 주제의 용어**에서 볼 수 있습니다. 그림 위 버튼으로 두 조건을 다시 번갈아 볼 수 있습니다. 그래프 아래 **두 조건의 계산 결과와 해설**을 열면 두 기준 조건의 수치와 계산 도구를 확인할 수 있습니다. 슬라이더는 자유롭게 바꿀 수 있고, 비교표와 문제 조건은 고정됩니다.

**직접 계산하기**에서 기본 또는 응용을 골라 단위 없이 숫자를 입력하고 **채점**을 누르세요. 숫자로 한 번 답하면 **계산 과정 보기**와 **문제 조건을 그림에 적용**을 이용할 수 있습니다. 틀린 문제는 해당 학년의 **다시 풀기**에 모이고, 맞히면 목록에서 빠집니다. 그래프에 마우스를 올리면 그 지점의 값이 나오고, 누르면 그 조건으로 바뀝니다. 다른 조건을 움직이면 처음 곡선이 회색 점선으로 남습니다. **새 숫자**를 고르면 같은 주제의 조건이 매번 바뀌고, **다른 숫자로**를 누르면 다음 문제가 나옵니다. 맞힌 문제, 고른 예상, 새 숫자로 맞힌 개수는 이 브라우저에만 저장되어 새로고침해도 남고 **기록 지우기**로 지울 수 있습니다. 슬라이더 값은 새로고침하면 초기화됩니다.

| 권장 순서 | 실습 | 학습 내용 |
| --- | ---: | --- |
| 1학년 | 14 | mass balance, recycle, limiting reactant, partial pressure, van der Waals gas, molecular speed, calorimeter, Henry's law, precipitation, titration curve, work의 부호, thermal resistance, heat exchanger, pipe flow |
| 2학년 | 16 | tank 배수, 수치 안정성, Fourier series, shaft power, affinity laws, Couette flow, NPSH와 cavitation, refrigerator COP, saturation vapor pressure, steam distillation, reaction equilibrium, osmotic pressure, reaction pathway, competitive inhibition, substrate inhibition, second-order response |
| 3학년 | 25 | vapor-liquid equilibrium, azeotrope, heat of mixing, fugacity coefficient, distillation, gas absorption, crystallization, pipe friction, Stokes settling, packed bed, reactor 설계, series reaction, adiabatic reactor, diffusion, carburizing, lever rule, nucleation, zone refining, lumped cooling, catalyst, degree of polymerization, radical polymerization, copolymer composition, residence time distribution, tanks-in-series |
| 4학년 | 24 | process response, closed-loop stability, least squares, viscoelasticity, free energy of mixing, molar mass 평균, Tg, WLF, rubber elasticity, cell potential, charge balance, peak current, Butler–Volmer, limiting current, impedance, chemostat, batch culture, immobilized enzyme, oxygen transfer, sterilization, scale-up, 다단 recovery, NPV와 payback, bottleneck |

각 주제 아래에서 **식을 세우는 법**, **적용 조건과 한계**, 참고 문헌을 확인할 수 있습니다. 실습의 수치와 도해는 학습용 예시입니다.

## 장치 실험 사용법

- 실험 탭을 바꿔도 이전 조건과 재생 위치, exploded view 각도, 계산식을 펼쳤는지 여부가 유지됩니다. 재생은 탭을 떠날 때 멈춥니다. 초기화는 현재 실험에만 적용되며, 브라우저를 새로 고치면 모든 조건이 기본값으로 돌아갑니다.
- 키보드를 쓸 때는 ‘실험 조건으로 이동’에서 Enter를 눌러 조건 제목으로 건너뜁니다. Tab과 Shift+Tab으로 앞뒤로 이동하고, 슬라이더에서는 방향키로 한 단계씩 바꿉니다.
- 밑줄이 있는 숫자를 누르면 실험 조건과 level 재생 시각을 직접 입력할 수 있습니다. 범위와 간격은 슬라이더와 같고, tank의 시각은 0.2초 단위입니다. 입력 창을 열면 재생이 멈춥니다. 적용 또는 Enter로 확정하고, 취소 또는 Esc로 변경을 버립니다.
- ‘기준 고정’을 누르면 실험마다 조건 한 벌을 기억합니다. 결과 아래에 기준값과 변화량이 나오고, 숫자 입력 창에서도 바꾸려는 조건의 기준값과 단위를 볼 수 있습니다. 재생 시각은 두 조건이 공유합니다. Tank는 같은 재생 시각에서 비교하고, reactor와 membrane filtration은 기준과 현재 각각 선택한 설계점에서 비교합니다. Conversion 차이의 단위는 %p입니다. 반올림 전 값으로 빼기 때문에 화면에 표시된 값끼리 뺀 결과와 마지막 자리가 다를 수 있습니다.
- 두 표시값은 다른데 변화량이 0으로 반올림되면 소수 셋째 자리까지 필요한 만큼 늘려 표시합니다. 그래도 0이면 ‘소폭 증가’나 ‘소폭 감소’로 방향을 알려 줍니다. Membrane filtration의 flow rate와 flux는 CSV와 같은 유효 숫자 10자리를 기준으로 표시 단위에서 반올림합니다.
- 그래프를 한 손가락으로 좌우로 쓸면 실험값이 바뀝니다. 두 손가락을 벌려 화면을 확대할 때는 그래프에서 새 지점이 선택되지 않습니다.
- Tank 그래프에서 파란 실선은 현재 level, 주황색 파선은 현재 setpoint입니다. 기준을 고정한 뒤 level 곡선이 바뀌면 기준 level도 회색 점선으로 함께 보여 줍니다. 두 level이 901개 시점에서 모두 같으면 실선만 그리고 기준 표시는 생략합니다.
- ‘직접 해보기’의 고정 조건이 달라지면 바꿀 값과 ‘조건 적용’이 나타납니다. Tank에서는 setpoint만, reactor에서는 temperature와 기준 rate constant만, membrane filtration에서는 feed flow rate만 과제에 맞춥니다. 비교 기준과 다른 조절값, 재생 시각, exploded view 각도는 그대로 둡니다.
- 과제는 반올림 전 값으로 판정합니다. Level의 최댓값과 오차, membrane filtration의 concentration이 허용 범위 밖인데 반올림하면 경계값과 같아지는 경우에는 숫자 앞에 부등호를 붙입니다.
- Setpoint가 68 cm이면 ‘직접 해보기’에서 최고 level과 60초 이후 최대 절대 오차의 시각을 누를 수 있습니다. 누르면 재생이 멈추고 그래프와 계기판이 해당 시각으로 이동합니다. 두 값이 한 시점에서 나오면 시각을 하나로 묶습니다. 최댓값이 여러 번 나타나면 0.2초 간격의 계산점 중 첫 시각을 사용합니다.
- Tank에서는 inlet valve와 PID gain을 바꾸고, level 변화를 재생하거나 그래프를 짚어 읽습니다. 처음에는 31초의 상태가 나옵니다. 재생은 선택한 시점부터 8배속으로 진행되고, 끝에서 다시 누르면 0초부터 시작합니다. 동작 줄이기 설정에서는 버튼 전환과 exploded view 애니메이션 없이 작동합니다.
- Tank가 가득 차면 drain flow와 overflow rate를 나누어 표시합니다. Overflow가 생기면 위로 넘친 cumulative overflow volume과 첫 기록으로 이동하는 버튼이 나타납니다. CSV의 `outlet_L_s`는 drain flow, `overflow_L_s`는 순간 overflow rate입니다. `overflow_total_L`는 0.2초마다 tank 용량을 초과한 volume만 더합니다. 첫 구간은 일부만 넘칠 수 있으므로 순간 overflow rate를 단순 합산하면 누적량과 다를 수 있습니다.
- Reactor와 membrane filtration의 가로축은 steady-state 설계 조건입니다. 그래프를 누르거나 좌우로 쓸면 가장 가까운 설정값으로 이동하고, 세로로 스크롤할 때는 실험 조건이 바뀌지 않습니다. 가로축 원점도 선택할 수 있습니다. 0분에서는 두 reactor의 conversion이 모두 0%이고, 0 bar에서는 membrane을 통과하는 물이 없습니다.
- CSTR과 PFR에서 파란색이 진할수록 reactant A의 concentration이 높습니다. 그림에 표시한 outlet의 잔존 비율과 아래에 표시한 conversion의 합은 100%입니다. 반올림하면 100%가 되는 conversion은 99.9% 초과로 표시합니다.
- Reactor 그림 아래 선택 상자에서 **Laminar**를 고르면 PFR 그림이 세 층으로 바뀌고 세 번째 계기판에 LFR conversion(`LFR X`)이 나옵니다. 중심층은 mean velocity의 약 두 배로, 벽 근처 층은 느리게 흐릅니다. 각 층의 색은 그 층이 pipe에 머문 시간만큼 반응한 concentration입니다. 그래프에 더해지는 회색 점선은 segregated-flow model로 구한 LFR conversion이며, 선택과 관계없이 CSV의 `LFR_pct` 열에 같은 값이 들어갑니다. kτ가 약 0.17보다 크면 LFR의 conversion은 CSTR보다 높고 PFR보다 낮습니다.
- Membrane filtration의 **Exploded view**는 feed channel과 membrane, support layer를 분리해 보여 줍니다. 슬라이더나 방향키로 12°부터 65°까지 1°씩 돌릴 수 있고, ‘회전’ 옆 숫자로도 같은 각도를 맞출 수 있습니다. 층 사이로 물이 흐르는 모습이 보이도록 시점도 함께 조정합니다. 아래쪽 화살표는 방향을 나타내며, permeate flow가 0이면 사라집니다. Flow rate는 그래프와 같은 계산값을 사용합니다.
- 장치 그림에는 feed, retentate, permeate의 flow rate가 나옵니다. Permeate flow가 0보다 크고 0.1 L/h보다 작으면 두 outlet flow rate를 소수 셋째 자리까지 표시합니다. 두 값이 모두 올림되는 경계에서는 두 outlet에 한 자리씩 더 표시해 feed flow rate와 합이 맞도록 합니다. 이때 계기판에서 짧게 반올림한 값에는 ‘약’이 붙습니다.
- 0.01 bar, 0.5 m², feed flow rate 360 L/h, total resistance 4 × 10¹³ m⁻¹일 때 permeate와 retentate의 flow rate는 각각 0.045 L/h와 359.955 L/h입니다. 이때 feed 중 permeate의 비율은 0.0125%이므로 화면에 `<0.1%`로 표시합니다.
- 단위와 근거는 ‘계산식과 가정’에서 읽을 수 있습니다. CSV에는 모든 계산점과 선택 조건이 들어갑니다. 파일명에는 현재 조건을 적고, 기준이 있으면 `-vs-` 뒤에 기준 조건도 적습니다. 기준 곡선과 기준 조건은 `baseline_` 열에 들어갑니다.
- CSV를 저장하면 tank 재생이 멈춥니다. 현재 level과 기준 level은 `time_s`가 `selected_time_s`와 같은 행에서 함께 읽습니다. Reactor와 membrane filtration에서는 각각 `tau_min`과 `selected_tau_min`, `pressure_bar`와 `selected_bar`가 같은 행을 찾습니다. 기준값은 `baseline_selected_tau_min`과 `baseline_selected_bar`가 가리키는 행에서 읽습니다.

교육용 예시이므로 실측값이나 장치 운전 지침으로 사용할 수 없습니다. Level 모델은 실험 데이터에 맞춰 보정하지 않았습니다. Reactor는 isothermal first-order reaction을, membrane은 이상 filtration의 완전 rejection을 가정합니다.

## 계산을 재현하는 방법

브라우저는 저장소에 포함된 `fields.js`, `tracer.js`, `benchmarks.js`를 사용합니다. Python은 해석을 다시 실행할 때만 설치하면 됩니다. 검산에 쓴 환경은 Python 3.13, NumPy 2.5.3, SciPy 1.18.1, scikit-fem 12.0.2, FiPy 4.0.3, fluids 1.3.1입니다. Node.js로 브라우저 계산 함수와 numerical analysis 결과를 대조합니다.

```sh
python3 solve_fields.py
python3 solve_tracer.py
python3 validate_models.py
node test.cjs
node lesson-test.cjs
node field-test.cjs
python3 build.py ProcessLab.html
```

- `solve_fields.py`는 80 × 40 직사각형을 각각 삼각형 두 개로 나눕니다. Velocity는 2차, pressure는 1차인 Taylor–Hood 요소를 씁니다. 벽에서는 no-slip이고, 포트에서는 flow rate 적분이 맞도록 velocity를 지정합니다. 해마다 약한 형태의 continuity equation 잔차와 경계 flow rate 합을 검사합니다. 23개 기준 해를 가로 81점, 세로 41점으로 표본화합니다.
- `advection.js`는 선형성에 따라 기준 해를 현재 flow rate에 맞춰 조합합니다. 격자 안에서 쌍선형 보간을 하고, 중점법으로 tracer particle의 위치를 갱신합니다. Particle을 재배치해 cross-section을 고르게 보여 주므로 점 개수는 concentration이나 flow rate의 척도가 아닙니다.
- Level tank는 cross-sectional area 1 m², liquid depth 0.10~1.00 m의 여덟 기준 해를 씁니다. 범위를 벗어나면 가장 가까운 형상을 씁니다. Overflow는 별도 outlet으로 처리합니다. 교반은 분포된 힘으로 근사하고, 혼합 정도에 따른 conversion 보정은 하지 않습니다. Membrane 위 flow channel은 길이와 간격의 비가 6인 대표 cross-section으로, volume 환산에 1 mm 간격을 가정합니다. 배수와 residence time 실습은 각각 고정된 대표 cross-section에 level 하강률과 mean residence time을 적용합니다.
- Velocity field 좌표는 왼쪽 위에서 오른쪽과 아래로 증가합니다. CSV의 `vx_widths_s`와 `vy_depths_s`는 가로 폭과 현재 깊이로 각각 나눈 초당 velocity입니다. `vy_relative_depths_s`는 움직이는 격자에 대한 velocity입니다. 배속은 화면에만 적용합니다. Membrane filtration exploded view에서도 CSV는 조립된 feed channel의 cross-section입니다.
- `validate_models.py`는 주제마다 문제 2개와 비교 조건 2개의 세 가지 출력값을 확인합니다. FiPy로 heat conduction·diffusion·catalyst, fluids로 pump·pipe friction, SciPy와 NumPy로 balance·equilibrium·time response 등을 계산합니다. 주 실험에서는 tank의 시간 단계별 balance, reactor의 concentration 해와 membrane의 outlet balance를 대조합니다. 비교 조건을 바꿨다면 `python3 validate_models.py --write`로 검사를 통과한 표를 다시 생성합니다.
- `field-test.cjs`는 브라우저가 읽는 velocity field를 적분해 경계 flow rate와 대조합니다. Membrane permeation이 없을 때의 평행판 사이 parabolic profile과 tracer particle 변위도 검사합니다.
- `solve_tracer.py`는 먼저 교반 cross-section의 면 flow rate를 셀 Poisson 투영으로 보정해 이산적으로 발산이 없게 만듭니다. 그다음 Van Leer 제한자를 쓴 finite volume method와 SSP-RK2로 tracer pulse를 θ = t/τ = 12까지 풀어 `tracer.js`에 저장합니다. Péclet number는 τ와 관계없이 100으로 고정했습니다. 닫힌 용기의 mean residence time이 τ인지 확인하고, `validate_models.py`가 같은 문제를 FiPy로 다시 풀어 cumulative outflow를 대조합니다.
- `exercise.js`는 각 주제의 계산식으로 예상 문항의 답과 새 숫자 문제를 만듭니다. 포화·washout처럼 답이 뻔한 조건과 화면에 이미 나온 값은 뺍니다.
- `hardware.js`(금속 부품), `rigs-lab.js`(유리기구·전기화학 셀·배양기), `rigs-plant.js`(노·탑·열교환·송풍 장치)가 도해 부품입니다. `plates.js`가 이 부품으로 주제마다 장치를 그리고, 계산값으로 액면·색·개수·위치를 바꿉니다.
- `worked.js`는 새 숫자 문제의 풀이를 조건에 맞춰 한 줄씩 만듭니다. `lesson-test.cjs`가 주제마다 200문제를 뽑아 풀이의 마지막 값이 정답과 같은지 확인합니다.
- `glossary.js`에는 영어 용어의 한글 이름과 뜻이 있습니다. 주제 문장에 나온 용어를 찾아 보여 줄 때와 한글로 검색할 때 씁니다.
- `distill.js`는 첫 화면과 3학년 distillation 실습의 증류탑을 McCabe–Thiele 계단으로 설계합니다. `node distill-test.cjs`가 물질 수지, Fenske 식의 Nmin, 최소 reflux ratio 닫힌식, 계단마다의 평형 관계를 확인합니다. `python3 distill_check.py cases.json` 후 `node distill-test.cjs cases.json`으로 SciPy로 따로 구현한 결과와 36개 경우를 대조합니다.
- `models.js`의 `laminar`는 LFR conversion을 exponential integral E₁의 닫힌식으로 계산합니다. `test.cjs`는 수치 적분과, `validate_models.py`는 SciPy 적분·`exp1`과 대조합니다.
- `transfer.js`는 circular pipe laminar velocity profile을 finite volume·삼중대각 해법으로 풀고, heat exchanger의 counter-current·co-current energy balance와 길이 방향 temperature를 계산합니다. `validate_models.py`가 scikit-fem 1차원 해, fluids, `solve_ivp`로 대조합니다.
