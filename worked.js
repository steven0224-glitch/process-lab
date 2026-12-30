"use strict";
// Worked substitutions for the fresh-number drills: one function per lesson, given the
// conditions x, the lesson's outputs y and the index of the output asked for.
// The last number of the last line is the answer; lesson-test.cjs checks that.
const worked=(()=>{
  const digits="⁰¹²³⁴⁵⁶⁷⁸⁹";
  const n=(v,figures=4)=>{
    if(Math.abs(v)<1e-15)return "0";
    const [m,e]=v.toExponential(figures-1).split("e");
    if(+e>=-4&&+e<6)return String(+v.toPrecision(figures)).replace("-","−");
    return String(+m).replace("-","−")+" × 10"+[...String(+e)].map(c=>digits[c]??"⁻").join("");
  };
  // Subtracting a negative number needs brackets.
  const b=v=>v<0?"("+n(v)+")":n(v);
  const R=8.314462618,F=96485.332,f=F/(R*298.15);
  const lines={
    split:([z,q],y,o)=>[`B = F − D를 넣으면 D = F(z − 0.10)/0.80 = ${n(q)} × (${n(z/100)} − 0.10)/0.80 = ${n(y[0])} kg/h`,...(o===1?[`B = ${n(q)} − ${n(y[0])} = ${n(y[1])} kg/h`]:[])],
    recycle:([r,x],y,o)=>[`I = 100/(1 − ${n(r/100)} × ${n(1-x/100)}) = ${n(y[1])} mol/h`,o===2?`purge = ${n(y[1])} × ${n(1-x/100)} × ${n(1-r/100)} = ${n(y[2])} mol/h`:`X_overall = ${n(x/100)} × ${n(y[1])}/100 × 100% = ${n(y[0])}%`],
    stoich:([h,m,x],y,o)=>[`H₂/3 = ${n(h/3)} mol, N₂ = ${n(m)} mol이므로 ${Math.abs(h/3-m)<1e-9?"stoichiometric 비라서 둘이 함께 다 쓰입니다.":(h/3<m?"H₂":"N₂")+" 쪽이 limiting입니다."}`,`theoretical yield = 2 × ${n(Math.min(m,h/3))} = ${n(y[1])} mol`,`NH₃ = ${n(y[1])} × ${n(x/100)} = ${n(y[0])} mol`,...(o===2?[`남은 N₂ = ${n(m)} − ${n(y[0])}/2 = ${n(y[2])} mol`]:[])],
    henry:([p,t,v],y,o)=>{const k=33*Math.exp(2400*(1/(t+273.15)-1/298.15));return [`k_H = 33 × exp[2400 × (1/${n(t+273.15,5)} − 1/298.15)] = ${n(k)} mmol/(L·bar)`,`c = ${n(k)} × ${n(p)} = ${n(y[0])} mmol/L`,...(o===1?[`질량 = ${n(y[0]/1000)} mol/L × ${n(v)} L × 44.01 g/mol = ${n(y[1])} g`]:[])]},
    precip:([c,a,v],y,o)=>{const A=a*100/(100+v),C=c*v/(100+v);return [`섞은 뒤 [Ag⁺] = ${n(a)} × 100/${n(100+v)} = ${n(A)} µM, [Cl⁻] = ${n(c)} × ${n(v)}/${n(100+v)} = ${n(C)} µM`,`Q/K_sp = ${n(A)} × ${n(C)}/180 = ${n(y[0])}`,...(o===1?(y[2]>0?[`(${n(A)} − s)(${n(C)} − s) = 180을 풀면 s = ${n(A-y[1])} µM`,`남은 Ag⁺ = ${n(A)} − ${n(A-y[1])} = ${n(y[1])} µM`]:[`Q가 K_sp보다 작아 precipitate가 없으므로 ${n(y[1])} µM`]):[])]},
    affinity:([N,d,q],y,o)=>{const s=N/1750*d/100;return [`속도 비 = ${n(N)}/1750 × ${n(d/100)} = ${n(s)}`,o===2?`H = 20 × ${n(s)}² = ${n(y[2])} m`:`1750 rpm의 power = 998 × 9.807 × (${n(q)}/3600) × 20/0.75/1000 = ${n(y[0]/s**3)} kW`,...(o===0?[`P = ${n(y[0]/s**3)} × ${n(s)}³ = ${n(y[0])} kW`]:[])]},
    settling:([d,r,m],y,o)=>[`u_t = ${n(r)} × 9.807 × (${n(d*1e-6)})²/(18 × ${n(m*1e-3)}) = ${n(y[0]/1000)} m/s`,o===2?`시간 = 1/(${n(y[0]/1000)} × 60) = ${n(y[2])} min`:`mm/s로 바꾸면 ${n(y[0])} mm/s`],
    wlf:([d,a,c],y,o)=>[`log₁₀ a_T = −${n(a)} × ${n(d)}/(${n(c)} + ${n(d)}) = ${n(y[0])}`,...(o===2?[`log₁₀ η = 12 + ${b(y[0])} = ${n(y[2])}`]:[])],
    gas:([x,T,V],y,o)=>[`P = 1 × 8.314 × ${n(T)}/${n(V)} = ${n(y[2])} kPa`,o?`p_B = ${n(1-x/100)} × ${n(y[2])} = ${n(y[1])} kPa`:`p_A = ${n(x/100)} × ${n(y[2])} = ${n(y[0])} kPa`],
    buffer:([v,pk,c],y)=>{const acid=50*c,base=.1*v,h=10**-y[0];
      // Neglecting OH⁻ the charge balance is a quadratic in [H⁺]; show it whenever it gives the same pH.
      const K=10**-pk,Na=base/(50+v),HA=Math.max(0,acid-base)/(50+v),q=HA?(-(K+Na)+Math.sqrt((K+Na)**2+4*K*HA))/2:0,same=q>0&&Math.abs(-Math.log10(q)-y[0])<.001*y[0];
      return [`acid ${n(acid)} mmol에 NaOH ${n(base)} mmol을 넣어 전체 ${n(50+v)} mL가 됩니다.`,
        base<acid*.999&&base>0?`Henderson–Hasselbalch 어림값은 ${n(pk)} + log(${n(base)}/${n(acid-base)}) = ${n(pk+Math.log10(base/(acid-base)))}입니다.`:base>acid*1.001?`남은 OH⁻는 ${n(base-acid)} mmol이라 약 ${n((base-acid)/(50+v))} M입니다.`:base===0?`NaOH가 없으므로 [H⁺] ≈ √(K_a × ${n(c)})로 어림합니다.`:`equivalence라서 A⁻의 hydrolysis가 pH를 정합니다.`,
        same?`OH⁻를 무시하면 [H⁺]² + ${n(K+Na)}[H⁺] − ${n(K*HA)} = 0입니다. 풀면 [H⁺] = ${n(h)} M, pH = ${n(y[0])}`:`charge balance를 정확히 풀면 [H⁺] = ${n(h)} M, pH = ${n(y[0])}`]},
    work:([w,q],y)=>[`ΔU = Q − W_by = ${n(q)} − ${b(w)} = ${n(y[0])} kJ`],
    wall:([L,k],y,o)=>[`R″ = 0.10 + ${n(L/1000)}/${n(k)} = ${n(y[2])} m²·K/W`,`q″ = 60/${n(y[2])} = ${n(y[0])} W/m²`,...(o===1?[`interface temperature = 80 − 0.10 × ${n(y[0])} = ${n(y[1])} °C`]:[])],
    exchanger:([a,c,u],y)=>[a===c?`두 끝의 차가 같으므로 ΔT_lm = ${n(a)} K`:`ΔT_lm = (${n(a)} − ${n(c)})/ln(${n(a)}/${n(c)}) = ${n(y[1])} K`,`Q̇ = ${n(u)} × ${n(y[1])} = ${n(y[0])} kW`],
    gravity:([z,L,K],y,o)=>{const u=y[0],fd=y[2]*2*9.80665*.05/(L*u*u);
      return [`Re = 998.2 × ${n(u)} × 0.05/(1.002 × 10⁻³) = ${n(998.2*u*.05/1.002e-3)}에서 f_D = ${n(fd)}로 수렴합니다.`,o===2?`h_f = ${n(fd)} × (${n(L)}/0.05) × ${n(u)}²/(2 × 9.807) = ${n(y[2])} m`:`u = √(2 × 9.807 × ${n(z)}/(1 + ${n(K)} + ${n(fd)} × ${n(L)}/0.05)) = ${n(u)} m/s`]},
    drain:([t,d,h],y,o)=>[`t_e = 2√${n(h)}/(0.60 × ${n(d/1000)}² × √19.62) = ${n(y[1])} s`,...(o===0?[`h = ${n(h)} × (1 − ${n(t)}/${n(y[1])})² = ${n(y[0])} m`]:[])],
    heat:([t,d,a],y,o)=>[o===1?`Δt = ${n(d)}²/(2 × ${n(a)}) = ${n(y[1])} s`:`r = ${n(a)} × ${n(t)}/${n(d)}² = ${n(y[0])}`],
    fourier:([k,fo],y)=>{const term=i=>4/((2*i+1)*Math.PI)*(i%2?-1:1)*Math.exp(-(((2*i+1)*Math.PI)**2)*fo),all=Array.from({length:k},(_,i)=>100*term(i));
      return [...all.map((v,i)=>`${i+1}번째 항: ${i%2?"−":""}4/${i?`(${2*i+1}π)`:"π"} × e^(−${i?(2*i+1)**2:""}π² × ${n(fo)}) → ${n(v)}%`),`합 = ${n(y[0])}%`]},
    npsh:([t,z,h],y)=>[`P_sat = exp(16.3872 − 3885.70/(${n(t)} + 230.170)) = ${n(y[2])} kPa`,`(101.325 − ${n(y[2])}) × 1000/(983 × 9.807) = ${n(y[0]+z+h)} m`,`NPSH_A = ${n(y[0]+z+h)} − ${b(z)} − ${n(h)} = ${n(y[0])} m`],
    cop:([c,h,e],y,o)=>[`COP_Carnot = ${n(c+273.15,5)}/(${n(h)} − ${b(c)}) = ${n(y[0])}`,...(o===2?[`실제 COP = ${n(e/100)} × ${n(y[0])} = ${n(y[1])}`,`W = 10/${n(y[1])} = ${n(y[2])} kW`]:[])],
    pump:([p,q,e],y,o)=>[`P_hyd = ${n(p)} × ${n(q)}/36 = ${n(y[1])} kW`,`P_shaft = ${n(y[1])}/${n(e/100)} = ${n(y[0])} kW`,...(o===2?[`loss = ${n(y[0])} − ${n(y[1])} = ${n(y[2])} kW`]:[])],
    vapor:([t,p],y,o)=>o===2?[`ln ${n(p)} = ${n(Math.log(p))}`,`t = 2696.04/(13.8193 − ${n(Math.log(p),6)}) − 224.317 = ${n(y[2])} °C`]:[`13.8193 − 2696.04/(${b(t)} + 224.317) = ${n(Math.log(y[0]),6)}`,`P_sat = e^(${n(Math.log(y[0]),6)}) = ${n(y[0])} kPa`],
    equilibrium:([T,h,p],y)=>[`K = exp[−(${n(h*1000)}/8.314)(1/${n(T)} − 1/400)] = ${n(y[1])}`,`ε = √(${n(y[1])}/(${n(y[1])} + 4 × ${n(p)})) = ${n(y[0]/100)}`,`conversion = ${n(y[0])}%`],
    osmosis:([c,T,p],y,o)=>[`Δπ = 8.314 × ${n(T)} × ${n(c)}/10⁵ = ${n(y[0])} bar`,...(o===2?[`ΔP_net = ${n(p)} − ${n(y[0])} = ${n(y[2])} bar`]:[])],
    rate:([c,s],y,o)=>[`SN2 rate = 4 × ${n(s)} × ${n(c)} = ${n(y[0])} mmol/(L·s)`,...(o===2?[`SN1 rate = ${n(s)}, 합계 = ${n(s)} + ${n(y[0])} = ${n(y[2])} mmol/(L·s)`]:[])],
    enzyme:([s,k,i],y,o)=>[`K_m′ = ${n(k)} × (1 + ${n(i)}) = ${n(y[2])} mM`,...(o===0?[`v = 12 × ${n(s)}/(${n(y[2])} + ${n(s)}) = ${n(y[0])} µM/min`]:[])],
    damping:([z,tau,t],y,o)=>{if(o===0)return [`√(1 − ${n(z)}²) = ${n(Math.sqrt(1-z*z))}`,`OS = exp(−π × ${n(z)}/${n(Math.sqrt(1-z*z))}) = ${n(y[0])}%`];
      const s=t/tau;if(Math.abs(z-1)<1e-9)return [`critically damped이고 t/τ = ${n(s)}`,`y = 1 − (1 + ${n(s)})e^(−${n(s)}) = ${n(y[2])}%`];
      if(z<1){const q=Math.sqrt(1-z*z);return [`q = √(1 − ${n(z)}²) = ${n(q)}, t/τ = ${n(s)}`,`y = 1 − e^(−${n(z*s)})[cos ${n(q*s)} + (${n(z)}/${n(q)}) sin ${n(q*s)}] = ${n(y[2])}%`]}
      const r=Math.sqrt(z*z-1),a=tau/(z-r),c=tau/(z+r);return [`overdamped라서 time constant가 ${n(a)} min, ${n(c)} min 두 개입니다.`,`y = 1 − (${n(a)}e^(−${n(t/a)}) − ${n(c)}e^(−${n(t/c)}))/(${n(a)} − ${n(c)}) = ${n(y[2])}%`]},
    flash:([p,z],y,o)=>{if(o===1)return [`1/P_dew = ${n(z/100)}/100 + ${n(1-z/100)}/40`,`P_dew = ${n(y[1])} kPa`];const x=(p-40)/60;
      return [`x = (${n(p)} − 40)/60 = ${n(x)}, y = 100 × ${n(x)}/${n(p)} = ${n(100*x/p)}`,`V/F = (${n(z/100)} − ${n(x)})/(${n(100*x/p)} − ${n(x)}) = ${n(y[0])}%`]},
    azeotrope:([x,a,p],y,o)=>{x/=100;const g1=Math.exp(a*(1-x)**2),g2=Math.exp(a*x*x);return [`γ₁ = e^(${n(a)} × ${n(1-x)}²) = ${n(g1)}, γ₂ = e^(${n(a)} × ${n(x)}²) = ${n(g2)}`,`P = ${n(x)} × ${n(g1)} × 100 + ${n(1-x)} × ${n(g2)} × ${n(p)} = ${n(y[0])} kPa`,...(o===1?[`y₁ = ${n(x)} × ${n(g1)} × 100/${n(y[0])} = ${n(y[1])}%`]:[])]},
    column:([a,k,z],y,o)=>{if(o===0)return [`N_min = ln 361/ln ${n(a)} = ${n(Math.log(361))}/${n(Math.log(a))} = ${n(y[0])}`];z/=100;const q=a*z/(1+(a-1)*z);return [`y_q = ${n(a)} × ${n(z)}/(1 + ${n(a-1)} × ${n(z)}) = ${n(q)}`,`R_min = (0.95 − ${n(q)})/(${n(q)} − ${n(z)}) = ${n(y[2])}`]},
    absorber:([r,A,h],y,o)=>[`y₁/y₂ = 1/${n(1-r/100)} = ${n(100/(100-r))}, 1 − 1/A = ${n(1-1/A)}`,`N_OG = ln(${n(1-1/A)} × ${n(100/(100-r))} + ${n(1/A)})/${n(1-1/A)} = ${n(y[0])}`,...(o===2?[`Z = ${n(h)} × ${n(y[0])} = ${n(y[2])} m`]:[])],
    friction:([u,L],y,o)=>[`Re = 1000 × ${n(u)} × 0.010/0.001 = ${n(1e4*u)}`,o===2?`f_F = 16/${n(1e4*u)} = ${n(y[2])}`:`ΔP = 32 × 0.001 × ${n(L)} × ${n(u)}/0.010² = ${n(y[0])} Pa`],
    ergun:([u,d,e],y,o)=>{const D=d/1000,a=150e-3*(1-e)**2/(e**3*D*D),c=1.75*998*(1-e)/(e**3*D),U=u/1000,w=1000*y[1];
      return o===0?[`viscous term = ${n(a)} × ${n(U)} = ${n(a*U)} Pa/m`,`inertial term = ${n(c)} × ${n(U)}² = ${n(c*U*U)} Pa/m`,`1 m에 걸리는 합 = ${n(y[0])} kPa`]
        :[`(1 − ε)(ρ_p − ρ)g = ${n(w)} Pa/m`,`${n(c)}u² + ${n(a)}u = ${n(w)}을 풉니다.`,`u_mf = ${n(y[2])} mm/s`]},
    volume:([x,q,k],y,o)=>[`Q/k = ${n(q)}/${n(k)} = ${n(q/k)} L`,o?`V_PFR = −${n(q/k)} × ln(1 − ${n(x/100)}) = ${n(y[1])} L`:`V_CSTR = ${n(q/k)} × ${n(x/100)}/${n(1-x/100)} = ${n(y[0])} L`],
    series:([t,j,k],y,o)=>{const same=Math.abs(j-k)<1e-9;if(o===2)return [same?`k₁ = k₂이므로 t_max = 1/${n(j)} = ${n(y[2])} min`:`t_max = ln(${n(k)}/${n(j)})/(${n(k)} − ${n(j)}) = ${n(y[2])} min`];
      return same?[`k₁ = k₂이므로 C_B/C_A0 = ${n(j)} × ${n(t)} × e^(−${n(j*t)}) = ${n(y[0])}%`]:[`e^(−${n(j*t)}) = ${n(Math.exp(-j*t))}, e^(−${n(k*t)}) = ${n(Math.exp(-k*t))}`,`C_B/C_A0 = ${n(j)}/(${n(k)} − ${n(j)}) × (${n(Math.exp(-j*t))} − ${n(Math.exp(-k*t))}) = ${n(y[0])}%`]},
    adiabatic:([x,T,d],y,o)=>[`T = ${n(T)} + ${n(x/100)} × ${n(d)} = ${n(y[2])} K`,...(o===0?[`k = 0.10 × exp[−${n(60000/R)} × (1/${n(y[2])} − 1/300)] = ${n(x/(100-x)/y[0])} min⁻¹`,`τ = ${n(x/100)}/(${n(x/(100-x)/y[0])} × ${n(1-x/100)}) = ${n(y[0])} min`]:[])],
    diffusion:([l,r,d],y,o)=>[`gradient = (${n(r)} − ${n(l)})/${n(d/1000)} = ${n(y[1])} mol/m⁴`,`J = −10⁻⁹ × ${b(y[1])} × 10⁶ = ${n(y[0])} µmol/(m²·s)`,...(o===2?[`area 2 m²를 곱하면 ${n(y[2])} µmol/s`]:[])],
    carburize:([t,T,x],y,o)=>{const D=y[2]*1e-11,L=2000*Math.sqrt(D*t*3600);return [`D = 2.3 × 10⁻⁵ × exp(−148000/(8.314 × ${n(T+273.15,6)})) = ${n(D)} m²/s`,`2√(Dt) = 2√(${n(D)} × ${n(t*3600,6)}) = ${n(L)} mm`,o?`case depth = 0.5951 × ${n(L)} = ${n(y[1])} mm`:`C = 1.2 − erf(${n(x)}/${n(L)}) = ${n(y[0])} wt%`]},
    lever:([c,T],y)=>{const [w,l,s]=y;return [`C_L = (327 − ${n(T)}) × 61.9/144 = ${n(l)}, C_α = (327 − ${n(T)}) × 18.3/144 = ${n(s)} wt% Sn`,`W_L = (${n(c)} − ${n(s)})/(${n(l)} − ${n(s)}) = ${n(w)}%`]},
    lumped:([h,d,t],y,o)=>[`L_c = ${n(d)}/6 mm = ${n(d/6000)} m`,`τ = 7900 × 477 × ${n(d/6000)}/${n(h)} = ${n(y[2])} s`,...(o===0?[`T = 20 + 80e^(−${n(t)}/${n(y[2])}) = ${n(y[0])} °C`]:[])],
    catalyst:([v,r],y,o)=>[`tanh ${n(v)} = ${n(Math.tanh(v))}`,`η = 3 × (${n(v)}/${n(Math.tanh(v))} − 1)/${n(v)}² = ${n(y[0])}%`,...(o===2?[`평균 rate = ${n(y[0]/100)} × ${n(r)} = ${n(y[2])} mol/(m³·s)`]:[])],
    polymer:([p,r],y,o)=>[`X_n = ${n(1+r)}/(${n(1+r)} − 2 × ${n(r)} × ${n(p/100)}) = ${n(y[0])}`,...(o===2?[`균형일 때는 1/${n(1-p/100)} = ${n(y[1])}`,`비율 = ${n(y[0])}/${n(y[1])} = ${n(y[2])}%`]:[])],
    radical:([I,M,e],y,o)=>o?[`f k_d k_t[I] = ${n(e)} × 8.5 × 10⁻⁶ × 9.3 × 10⁶ × ${n(I)} = ${n(e*8.5e-6*9.3e6*I)}`,`ν = 833 × ${n(M)}/(2√${n(e*8.5e-6*9.3e6*I)}) = ${n(y[1]/2)}`,`x̄_n = 2ν = ${n(y[1])}`]:[`√(f k_d[I]/k_t) = √(${n(e)} × 8.5 × 10⁻⁶ × ${n(I)}/(9.3 × 10⁶)) = ${n(Math.sqrt(e*8.5e-6*I/9.3e6))}`,`R_p = 833 × ${n(M)} × ${n(Math.sqrt(e*8.5e-6*I/9.3e6))} × 60000 = ${n(y[0])} mmol/(L·min)`],
    mayo:([p,r,s],y)=>{const a=p/100,c=1-a;return [`분자 = ${n(r)} × ${n(a)}² + ${n(a)} × ${n(c)} = ${n(r*a*a+a*c)}`,`분모 = ${n(r)} × ${n(a)}² + 2 × ${n(a)} × ${n(c)} + ${n(s)} × ${n(c)}² = ${n(r*a*a+2*a*c+s*c*c)}`,`F₁ = ${n(r*a*a+a*c)}/${n(r*a*a+2*a*c+s*c*c)} = ${n(y[0])}%`]},
    residence:([t,k],y,o)=>[`e^(−${n(t)}/${n(k)}) = ${n(Math.exp(-t/k))}`,o===2?`E = ${n(Math.exp(-t/k))}/${n(k)} = ${n(y[2])} min⁻¹`:`F = 1 − ${n(Math.exp(-t/k))} = ${n(y[0])}%`],
    tanks:([N,t,k],y)=>[`tank 하나의 remaining fraction = 1/(1 + ${n(k)} × ${n(t)}/${n(N)}) = ${n(1/(1+k*t/N))}`,`X = 1 − ${n(1/(1+k*t/N))}^(${n(N)}) = ${n(y[0])}%`],
    delay:([t,d,k],y,o)=>o===2?[`θ + τ = ${n(d)} + ${n(k)} = ${n(y[2])} s`]:[`t − θ = ${n(t)} − ${n(d)} = ${n(t-d)} s`,`진행률 = 1 − e^(−${n(t-d)}/${n(k)}) = ${n(y[0])}%`],
    stability:([k,,d],y,o)=>[`ω = π/(2 × ${n(d)}) = ${n(Math.PI/2/d)} rad/min`,`K_cu = 5 × ${n(Math.PI/2/d)} = ${n(y[1])}`,...(o===0?[`gain margin = ${n(y[1])}/${n(k)} = ${n(y[0])}`]:[])],
    fit:([v,m],y,o)=>o===2?[`residual은 ${[2-m,4-2*m,6-3*m,v-4*m].map(q=>n(q)).join(", ")} cm`,`제곱해 더하면 ${n(y[2])} cm²`]:[`Σxy = 2 + 8 + 18 + 4 × ${n(v)} = ${n(28+4*v)}`,`b = ${n(28+4*v)}/30 = ${n(y[0])} cm/V`],
    maxwell:([t,e,v],y,o)=>[`τ = ${n(v)}/${n(e)} = ${n(y[1])} s`,...(o===0?[`σ₀ = ${n(e)} MPa × 0.01 = ${n(10*e)} kPa`,`σ = ${n(10*e)} × e^(−${n(t)}/${n(y[1])}) = ${n(y[0])} kPa`]:[])],
    mixing:([p,x,N],y,o)=>{if(o===1)return [`1/√${n(N)} = ${n(1/Math.sqrt(N))}`,`χ_c = 0.5 × (1 + ${n(1/Math.sqrt(N))})² = ${n(y[1])}`];const a=p/100,c=1-a;return [`polymer 항 = (${n(a)}/${n(N)}) ln ${n(a)} = ${n(a/N*Math.log(a))}`,`solvent 항 = ${n(c)} ln ${n(c)} = ${n(c*Math.log(c))}`,`χ 항 = ${n(x)} × ${n(a)} × ${n(c)} = ${n(x*a*c)}`,`ΔG_mix/RT = ${n(y[0])}`]},
    blend:([p,a,c],y,o)=>[`1/M_n = ${n(p/100)}/${n(a)} + ${n(1-p/100)}/${n(c)} = ${n(1/y[0])}, M_n = ${n(y[0])} kg/mol`,...(o===2?[`M_w = ${n(p/100)} × ${n(2*a)} + ${n(1-p/100)} × ${n(2*c)} = ${n(y[1])} kg/mol`,`Đ = ${n(y[1])}/${n(y[0])} = ${n(y[2])}`]:[])],
    glass:([M,p],y,o)=>[`Tg = 100 − 10⁵/${n(M*1000,6)} = ${n(y[0])} °C`,...(o===1?[`1/Tg = ${n(1-p/100)}/${n(y[0]+273.15,5)} + ${n(p/100)}/188.15 = ${n(1/(y[1]+273.15))} K⁻¹`,`Tg = ${n(y[1]+273.15,5)} − 273.15 = ${n(y[1])} °C`]:[])],
    potential:([q,k,T],y,o)=>[`ΔE = −(8.314 × ${n(T)})/(${n(k)} × 96485) × ${b(q)} × ln 10 = ${n(y[2])} mV`,...(o===0?[`E = 0.500 + ${b(y[2]/1000)} = ${n(y[0])} V`]:[])],
    charge:([q,k,e],y,o)=>o===2?[`손실 = ${n(q)} × (1 − ${n(e/100)}) = ${n(y[2])} C`]:[`전자 = ${n(q)}/96485 = ${n(q/96.485)} mmol`,`N = ${n(e/100)} × ${n(q/96.485)}/${n(k)} = ${n(y[0])} mmol`],
    sweep:([v,c,d],y,o)=>o?[`√(D/π) = √(${n(d)} × 10⁻⁶/π) = ${n(Math.sqrt(d*1e-6/Math.PI))}`,`i = 96485 × 0.07 × ${n(c)} × 10⁻⁶ × ${n(Math.sqrt(d*1e-6/Math.PI))} × 10⁶ = ${n(y[1])} µA`]:[`√(Dν) = √(${n(d)} × 10⁻⁶ × ${n(v/1000)}) = ${n(Math.sqrt(d*1e-9*v))}`,`i_p = 2.687 × 10⁵ × 0.07 × ${n(c)} × 10⁻⁶ × ${n(Math.sqrt(d*1e-9*v))} × 10⁶ = ${n(y[0])} µA`],
    vdw:([V,T,m],y,o)=>{const v=V/m,q=.08314462618*T;return [`v = ${n(V)}/${n(m)} = ${n(v)} L/mol, RT = ${n(q)} L·bar/mol`,`P = ${n(q)}/(${n(v)} − 0.04267) − 3.640/${n(v)}² = ${n(q/(v-.04267))} − ${n(3.64/v**2)} = ${n(y[0])} bar`,...(o===2?[`Z = ${n(y[0])}/${n(y[1])} = ${n(y[2],5)}`]:[])]},
    calor:([m,T,w],y,o)=>{const C=.385*m,D=4.184*w;return [`C_copper = 0.385 × ${n(m)} = ${n(C)} J/K, C_water = 4.184 × ${n(w)} = ${n(D)} J/K`,`ΔT = ${n(C)} × (${n(T)} − 25)/(${n(C)} + ${n(D)} + 50) = ${n(y[0])} K`,...(o===1?[`q = ${n(C/1000)} kJ/K × (${n(T-25)} − ${n(y[0])}) K = ${n(y[1])} kJ`]:[])]},
    couette:([U,h,G],y,o)=>o===1?[`μU/h = 0.1 × ${n(U)}/${n(h/1000)} = ${n(100*U/h)} Pa`,`(h/2)(dP/dx) = ${n(h/2000)} × ${b(1000*G)} = ${n(G*h/2)} Pa`,`τ = ${n(100*U/h)} + ${b(G*h/2)} = ${n(y[1])} Pa`]:[`plate가 끄는 몫 = 1000 × ${n(U)} × ${n(h/1000)}/2 = ${n(U*h/2)} L/(s·m)`,`pressure 몫 = 1000 × ${b(1000*G)} × ${n(h/1000)}³/(12 × 0.1) = ${n(G*h**3/1200)} L/(s·m)`,`q = ${n(U*h/2)} − ${b(G*h**3/1200)} = ${n(y[0])} L/(s·m)`],
    steam:([T,c,M],y,o)=>{const w=Math.exp(16.3872-3885.7/(T+230.17)),q=y[0]-w;return [`P_water = exp(16.3872 − 3885.7/${n(T+230.17,5)}) = ${n(w)} kPa`,`P_organic = 101.325 × exp[−10.584 × (${n(c+273.15,5)}/${n(T+273.15,5)} − 1)] = ${n(q)} kPa`,o===1?`wt% = ${n(q)} × ${n(M)}/(${n(q)} × ${n(M)} + ${n(w)} × 18.015) = ${n(y[1])}%`:`합 = ${n(w)} + ${n(q)} = ${n(y[0])} kPa`]},
    rubber:([s,M,T],y,o)=>[`G = 950 × 8.314 × ${n(T)}/${n(M)} = ${n(1000*y[2])} Pa = ${n(y[2])} kPa`,`σ_eng = ${n(y[2])} × (${n(s)} − 1/${n(s)}²) = ${n(y[0])} kPa`,...(o===1?[`σ_true = ${n(s)} × ${n(y[0])} = ${n(y[1])} kPa`]:[])],
    eis:([p,r,c],y,o)=>{const x=2*Math.PI*10**p*r*c*1e-6;return [`f = 10^${b(p)} = ${n(10**p)} Hz, x = 2π × ${n(10**p)} × ${n(r)} × ${n(c)} × 10⁻⁶ = ${n(x)}`,o===1?`−Z″ = ${n(r)} × ${n(x)}/(1 + ${n(x*x)}) = ${n(y[1])} Ω`:`Z′ = 10 + ${n(r)}/(1 + ${n(x*x)}) = ${n(y[0],5)} Ω`]},
    speed:([T,M,N],y,o)=>o===2?[`√(${n(N)}/${n(M)}) = ${n(y[2])}`]:[`3RT/M = 3 × 8.314 × ${n(T)}/${n(M/1000)} = ${n(y[0]**2)} m²/s²`,`v_rms = √(${n(y[0]**2)}) = ${n(y[0])} m/s`],
    haldane:([s,m,i],y,o)=>o===2?[`S_opt = √(${n(m)} × ${n(i)}) = ${n(y[2])} mM`]:[`S²/K_i = ${n(s)}²/${n(i)} = ${n(s*s/i)} mM`,`v = 10 × ${n(s)}/(${n(m)} + ${n(s)} + ${n(s*s/i)}) = ${n(y[0])} mM/min`],
    mixheat:([x,B,c],y,o)=>[`ΔH_mix = ${b(B)} × ${n(x/100)} × ${n(1-x/100)} = ${n(y[0])} kJ/mol`,...(o===1?[`ΔT = −(${n(1000*y[0])})/${n(c)} = ${n(y[1])} K`]:[])],
    virial:([P,z,B],y,o)=>{const d=2*B+140.2,s=-35.2+(1-z/100)**2*d,e=P*s/(83.14462618*200);return [`δ₁₂ = 2 × ${b(B)} + 35.2 + 105 = ${n(d)}, B₁₁ + y₂²δ₁₂ = −35.2 + ${n((1-z/100)**2)} × ${b(d)} = ${n(s)} cm³/mol`,`φ₁ = exp[${n(P)} × ${b(s)}/16629] = e^(${n(e)}) = ${n(y[0],5)}`,...(o===2?[`f₁ = ${n(z/100)} × ${n(y[0],5)} × ${n(P)} = ${n(y[2])} bar`]:[])]},
    nucleus:([d,g,a],y,o)=>{const v=1.16e9*d/1337,c=Math.cos(a*Math.PI/180);return [`ΔG_v = 1.16 × 10⁹ × ${n(d)}/1337 = ${n(v)} J/m³`,...(o===2?[`10⁻¹⁹ J 단위로 ΔG* = 16π × ${n(g)}³/(3ΔG_v²) = ${n(y[1])}`,`S(θ) = (2 + ${b(c)})(1 − ${b(c)})²/4 = ${n(y[2]/y[1])}`,`10⁻¹⁹ J 단위로 ${n(y[1])} × ${n(y[2]/y[1])} = ${n(y[2])}`]:[`r* = 2 × ${n(g)}/(${n(v)}) = ${n(y[0]*1e-9)} m`,`1 m는 10⁹ nm이므로 ${n(y[0])} nm`])]},
    msmpr:([t,G,L],y,o)=>{const z=L/y[1];return [`Gτ = ${n(G)} × ${n(t)} = ${n(y[1])} µm`,...(o===2?[`z = ${n(L)}/${n(y[1])} = ${n(z)}`,`W = e^(−${n(z)}) × (1 + ${n(z)} + ${n(z*z/2)} + ${n(z**3/6)}) = ${n(y[2])}%`]:[`L_D = 3 × ${n(y[1])} = ${n(y[0])} µm`])]},
    zone:([x,k,c],y,o)=>[`C_s = ${n(c)} × (1 − ${n(1-k)} × e^(−${n(k*x)})) = ${n(y[0])} ppm`,...(o===1?[`C_L = ${n(y[0])}/${n(k)} = ${n(y[1])} ppm`]:[])],
    immob:([k,s,v],y,o)=>{const q=k/1000,B=v+2*q-q*s;return [`${n(q)}S_s² + ${b(B)}S_s − ${n(2*q*s)} = 0`,B>0?`S_s = 2 × ${n(2*q*s)}/[${n(B)} + √(${n(B*B)} + ${n(8*q*q*s)})] = ${n(y[0])} mM`:`S_s = [−${b(B)} + √(${n(B*B)} + ${n(8*q*q*s)})]/${n(2*q)} = ${n(y[0])} mM`,...(o===1?[`rate = ${n(v)} × ${n(y[0])}/(2 + ${n(y[0])}) = ${n(y[1])} mmol/(m²·s)`]:[])]},
    sterile:([T,V,s],y,o)=>[`N₀ = ${n(V)} × 10⁶ × 10^${n(s)} = ${n(V*1e6*10**s)}개, ∇ = ln(N₀/10⁻³) = ${n(y[1])}`,...(o===0?[`k = 2.54 × exp[−34037 × (1/${n(T+273.15,5)} − 1/394.15)] = ${n(y[2])} min⁻¹`,`t = ${n(y[1])}/${n(y[2])} = ${n(y[0])} min`]:[])],
    scaleup:([r,N,d],y,o)=>[`N₂ = ${n(N)}/${n(r)}^(2/3) = ${n(N)}/${n(r**(2/3))} = ${n(y[0])} rpm`,...(o===2?[`tip speed = π × ${n(y[0])}/60 × ${n(r*d/100)} = ${n(y[2])} m/s`]:[])],
    tafel:([e,i,a],y,o)=>o===2?[`2.303 RT/F = ${n(1000*Math.LN10/f)} mV`,`slope = ${n(1000*Math.LN10/f)}/${n(a)} = ${n(y[2])} mV/decade`]:[`αfη = ${n(a)} × 38.92 × ${b(e/1000)} = ${n(a*f*e/1000)}, (1 − α)fη = ${n((1-a)*f*e/1000)}`,`i = ${n(i)} × [e^(${n(a*f*e/1000)}) − e^(${n(-(1-a)*f*e/1000)})] = ${n(y[0])} mA/cm²`],
    limiting:([d,c,p],y,o)=>o?[`RT/F = 25.69 mV, ln(1 − ${n(p/100)}) = ${n(Math.log(1-p/100))}`,`η_conc = 25.69 × ${b(Math.log(1-p/100))} = ${n(y[1])} mV`]:[`i_l = 96485 × 10⁻⁹ × ${n(c)}/(${n(d)} × 10⁻⁶) = ${n(10*y[0])} A/m²`,`10으로 나누면 ${n(y[0])} mA/cm²`],
    chemostat:([D,s,m],y,o)=>{const S=D/(m-D);return [`S = 1 × ${n(D)}/(${n(m)} − ${n(D)}) = ${n(S)} g/L`,`X = 0.5 × (${n(s)} − ${n(S)}) = ${n(y[0])} g/L`,...(o===1?[`DX = ${n(D)} × ${n(y[0])} = ${n(y[1])} g/(L·h)`]:[])]},
    monod:([,m,s],y)=>{const A=.5*s+.1,k=.5/A,X=.1+.495*s;return [`A = 0.5 × ${n(s)} + 0.1 = ${n(A)}, K_sY/A = ${n(k)}, X = 0.1 + 0.99 × 0.5 × ${n(s)} = ${n(X)} g/L`,`μ_max t = ${n(1+k)} × ln(${n(X)}/0.1) + ${n(k)} × ln(${n(A-.1)}/${n(A-X)}) = ${n(m*y[2])}`,`t = ${n(m*y[2])}/${n(m)} = ${n(y[2])} h`]},
    oxygen:([k,x,q],y,o)=>[`요구량 = ${n(q)} × ${n(x)} = ${n(q*x)}, 최대 OTR = ${n(k)} × 0.25 = ${n(k*.25)} mmol/(L·h)`,o?`둘 중 작은 값이 실제 rate이므로 ${n(y[1])} mmol/(L·h)`:`DO = (1 − ${n(q*x)}/${n(k*.25)}) × 100% = ${n(y[0])}%`],
    yield:([a,c,d],y,o)=>[`Y = ${n(a/100)} × ${n(c/100)} × ${n(d/100)} = ${n(y[0])}%`,...(o===2?[`손실 = 200 − 200 × ${n(y[0]/100)} = ${n(y[2])} g`]:[])],
    npv:([i,c,k],y)=>{const a=(y[0]+120)/c;return [i?`현가 계수 = (1 − ${n(1+i/100)}^(−${n(k)}))/${n(i/100)} = ${n(a)}`:`할인이 없으므로 계수는 ${n(k)}`,`NPV = ${n(c)} × ${n(a)} − 120 = ${n(y[0])} 억원`]},
    capacity:([a,c,d],y,o)=>[`q = min(${n(a)}, ${n(c)}, ${n(d)}) = ${n(y[0])} 개/h`,...(o===2?[`U₁ = ${n(y[0])}/${n(a)} = ${n(y[2])}%`]:[])]
  };
  return (l,conditions,output)=>lines[l.id](conditions,l.calc(...conditions),output);
})();
if(typeof module!=="undefined")module.exports=worked;
