"use strict";

// Distances are in drawing units. Phase follows the channel, even when its
// geometry is replaced during a slider drag or a change of viewing angle.
const flow=(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const bar=document.createElement("div");
  bar.id="flowBar";
  bar.innerHTML='<span></span><button class="textbtn" type="button"></button>';
  const hint=bar.firstChild,button=bar.lastChild;
  const vectorLabel=document.createElement("label");
  vectorLabel.innerHTML='<input type="checkbox">Vectors';
  vectorLabel.className="vectors";
  vectorLabel.firstChild.onchange=()=>transportField.vectors(vectorLabel.firstChild.checked);
  bar.insertBefore(vectorLabel,button);
  const modeSelect=document.createElement("select");
  modeSelect.setAttribute("aria-label","Heat exchanger flow 방식");
  modeSelect.innerHTML='<option value="counter">Counter-current</option><option value="parallel">Co-current</option>';
  modeSelect.hidden=true;
  bar.insertBefore(modeSelect,button);
  // Reactor lab only: lab.js sets api.tube to redraw the tube as plug or laminar flow.
  const tubeSelect=document.createElement("select");
  tubeSelect.setAttribute("aria-label","Tubular reactor flow model");
  tubeSelect.innerHTML='<option value="plug">Plug</option><option value="laminar">Laminar</option>';
  tubeSelect.hidden=true;
  tubeSelect.onchange=()=>api.tube?.(tubeSelect.value==="laminar");
  bar.insertBefore(tubeSelect,button);
  const fmtNum=x=>String(Math.abs(x)<1e-12?0:Number(x.toPrecision(4)));
  let root,scene,items=[],rates={},phase={},last,frame,inView=false,paused=reduced.matches,lastCounter=null;
  modeSelect.onchange=()=>{
    transferField.mode=modeSelect.value;
    if(lastCounter&&scene==="counter"){
      lastCounter.host.innerHTML=plate("counter",lastCounter.values,lastCounter.outputs,fmtNum);
      lesson(lastCounter.host,"counter",lastCounter.values,lastCounter.outputs);
    }
  };
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.target===root)inView=entry.isIntersecting;
    schedule();
  });
  function draw(dt){
    transportField.draw(dt);
    transferField.drawPipe(dt);
    for(const key in rates)phase[key]=(phase[key]||0)+rates[key]*dt;
    for(const {node,key,kind,seed} of items){
      const d=phase[key]||0;
      if(kind==="rotor")node.setAttribute("transform",`rotate(${d%360})`);
      else if(kind==="ripple"){
        const t=((d+seed)%104)/104;
        node.setAttribute("rx",3+24*t);
        node.setAttribute("ry",1+4*t);
        node.setAttribute("opacity",.85*(1-t));
      }else if(kind==="drift"){
        const t=d/15+seed;
        node.setAttribute("transform",`translate(${3*Math.sin(t)} ${3.4*Math.cos(1.37*t+seed)})`);
      }else node.setAttribute("stroke-dashoffset",(-(d+seed)%64).toFixed(2));
    }
  }
  function tick(now){
    draw(last===undefined?0:Math.min(.034,(now-last)/1000));
    last=now;
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    const run=!paused && inView && !document.hidden && items.some(item=>rates[item.key]);
    if(run && !frame)frame=requestAnimationFrame(tick);
    if(!run && frame){
      cancelAnimationFrame(frame);
      frame=last=undefined;
    }
  }
  function toggle(value){
    paused=value;
    button.textContent=paused?"Flow 재생":"Flow 멈춤";
    button.classList.toggle("stopped",paused);
    schedule();
  }
  button.onclick=()=>toggle(!paused);
  reduced.addEventListener("change",()=>toggle(reduced.matches));
  document.addEventListener("visibilitychange",schedule);
  toggle(paused);
  function show(host,id,speeds,caption,field,pipeProfile){
    transportField.bind(host,field);
    transferField.bindPipe(host,pipeProfile);
    vectorLabel.hidden=!field||host.id!=="diagram"||!host.querySelector("#tracks");
    if(scene!==id || root!==host){
      if(scene==="counter"&&id!=="counter"){transferField.mode="counter";modeSelect.value="counter"}
      observer.disconnect();
      inView=false;phase={};items=[];root=host;scene=id;
      root.after(bar);
      observer.observe(root);
      button.setAttribute("aria-controls",root.id);
    }
    modeSelect.hidden=id!=="counter";
    tubeSelect.hidden=id!=="reactor";
    if(id==="counter")modeSelect.value=transferField.mode;
    bar.style.flexWrap=id==="counter"?"wrap":"";
    if(hint.textContent!==caption)hint.innerHTML=subscript.html(caption.replace(/&/g,"&amp;").replace(/</g,"&lt;"));
    const changed=!items.length || !items[0].node.isConnected || !!rates.spill!==!!speeds.spill;
    if(changed){
      items=Array.from(root.querySelectorAll("[data-stream]"),node=>({
        node,key:node.dataset.stream,kind:node.dataset.kind,seed:+node.dataset.seed||0
      }));
      bar.hidden=!items.length;
    }
    for(const {node,key,kind} of items){
      if((!kind||kind==="ripple") && (changed||!!speeds[key]!==!!rates[key])){
        node.style.visibility=speeds[key]?"visible":"hidden";
      }
    }
    rates=speeds;
    button.disabled=!items.some(item=>rates[item.key]);
    if(changed||field||pipeProfile)draw(0);
    schedule();
  }
  // Rounded highlights run inside a translucent fluid core. Keep the two
  // dash patterns on the same 64-unit repeat so the short glint never slips.
  function line(key,d,width=5,color="#1487ce",seed=0,body=.64){
    return `<g aria-hidden="true" pointer-events="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${d}" stroke="${color}" stroke-width="${width}" opacity="${body}"/>
      <g data-stream="${key}" data-seed="${seed}">
        <path d="${d}" stroke="${color}" stroke-width="${width*.84}" stroke-dasharray="14 21 3 26"/>
        <path d="${d}" stroke="white" stroke-opacity=".94" stroke-width="${Math.max(1.35,width*.39)}" stroke-dasharray="7 27 1 29"/>
      </g></g>`;
  }
  const drift=(key,i,svg)=>`<g data-stream="${key}" data-kind="drift" data-seed="${i*2.4}">${svg}</g>`;
  // Quantities with different units each have a visual scale. No speed is
  // inferred from a temperature difference when the model has no flow rate.
  function lesson(host,type,[a,b,c,d],[u,v,w]){
    let speeds={},caption="",field,pipeProfile;
    switch(type){
      case "separator":
        speeds={feed:b*.8,top:u*.8,bottom:v*.8};caption="Flow rate에 따른 두 outlet의 flow";break;
      case "flash":
        speeds={feed:90,top:u*1.25,bottom:(100-u)*1.25};caption="위로 vapor · 아래로 liquid";break;
      case "paths":
        speeds={feed:54*w,top:54*u,bottom:54*v};caption="경로별 reaction rate";break;
      case "loop":
        speeds={feed:66,combined:.66*v,product:.66*u,recycle:.66*(v-100),purge:.66*w};
        caption="위쪽 feed · 아래쪽 recycle과 purge";break;
      case "gas":case "vapor":
        speeds={gas:3*Math.sqrt(type==="gas"?b:a+273.15)};caption="Temperature에 따른 particle 운동 예시";break;
      case "piston":
        speeds={inside:31};caption="Closed system 내부의 particle 운동 예시";break;
      case "counter":{
        lastCounter={host,values:[a,b,c,d],outputs:[u,v,w]};
        const ex=transferField.exchanger(a,b,c,d??2);
        if(ex.valid){
          const scale=Math.min(28,220/Math.max(ex.ch,ex.cc,1));
          speeds={hot:ex.ch*scale,cold:ex.cc*scale};
          caption=ex.parallel
            ? `Co-current · hot →　cold → · cold side ${+ex.cc.toPrecision(3)} kW/K`
            : `Counter-current · hot →　← cold · cold side ${+ex.cc.toPrecision(3)} kW/K`;
        }else{
          speeds={hot:0,cold:0};
          caption=`${ex.parallel?"Co-current":"Counter-current"} · 성립 불가`;
        }
        break;
      }
      case "drain":
        field=transportField.solve("drain",[u,.6*(b/1000)**2*Math.sqrt(2*9.81*u)]);
        speeds={out:80*(b/40)**2*Math.sqrt(u)};caption=u?"Level 하강률을 적용한 cross-section 예시 · 60배속":"Drain 완료";break;
      case "mixer":
        field=transportField.solve("mixer",[b]);
        speeds={feed:240/b};caption="τ에 따른 CSTR cross-section · 24배속";break;
      case "pump":
        speeds={feed:b*7,rotor:36*Math.sqrt(b)};caption="Flow rate에 따른 inlet과 outlet의 flow";break;
      case "osmosis":case "diffusion":{
        const net=type==="osmosis"?w:u;
        const transfer=Math.abs(net)<1e-10?0:net*(type==="osmosis"?47:2.3);
        speeds={transfer};caption=transfer?(transfer>0?"오른쪽으로 net transfer":"왼쪽으로 net transfer"):"Equilibrium · net transfer 없음";break;
      }
      case "pipe":{
        pipeProfile=transferField.solvePipe(a,b);
        speeds={pipe:a*640};
        caption=`Laminar · center ${+pipeProfile.uMax.toPrecision(4)} · mean ${+a.toPrecision(4)} m/s`;
        break;
      }
      case "pellet":
        speeds={inward:a?14*w:0};caption=a?"표면에서 particle 안쪽으로 diffusion":"균일 concentration 극한";break;
      case "spring":
        speeds={oil:u/c<1e-5?0:92*u/c};caption="Dashpot 내부의 viscous flow";break;
      case "cell":case "charge":
        speeds={ions:type==="cell"?2*Math.sqrt(c):34};caption="Solution 속 ion의 thermal motion 예시";break;
      case "npsh":
        speeds={feed:46,rotor:260};caption=u<v?"Pump 입구에서 물이 끓어 bubble이 생기는 예시":"Suction pipe를 지나는 물의 flow";break;
      case "cop":
        speeds={cycle:30};caption="Refrigerant가 cycle을 도는 방향";break;
      case "absorber":
        speeds={gas:46,liquid:14+16*b};caption="Gas는 위로, solvent는 아래로 흐르는 counter-current";break;
      case "adiabatic":
        speeds={feed:u?Math.min(110,120/u**.5):0};caption="Space time이 짧을수록 빠른 feed";break;
      case "chemostat":
        speeds={feed:18+130*a};caption="Dilution rate에 비례하는 feed와 outlet의 flow";break;
      case "oxygen":
        speeds={air:20+.2*a,bubble:16+.16*a};caption=u>0?"k_La가 클수록 빠르게 오르는 bubble":"Oxygen이 바닥나 cell이 굶는 상태";break;
      case "ergun":
        speeds={bed:14+8*a,grain:a>w?30+4*a:0};caption=a>w?"Fluidized bed · particle이 떠서 움직임":"Fixed bed · particle은 멈춰 있고 물만 지남";break;
      case "limiting":
        speeds={ions:14+300/a};caption="RDE 회전이 빠를수록 얇아지는 diffusion layer";break;
      case "titration":
        speeds={drip:a>0?46:0};caption=a>0?"Buret에서 떨어지는 NaOH와 교반":"NaOH를 넣기 전의 acid solution";break;
      case "vle":
        speeds={vapor:22+u*.24};caption="끓는 액체에서 올라가 응축하는 vapor";break;
      case "series":
        speeds={mix:28,jacket:22};caption="Jacket이 달린 stirred reactor";break;
      case "radical":
        speeds={n2:26,init:14+a*700};caption="N₂ purge와 initiator feed";break;
      case "mayo":
        speeds={m1:a*.6,m2:(100-a)*.6};caption="두 monomer 공급 비율에 따른 reactor feed";break;
      case "blend":
        speeds={extrude:36};caption="Extruder 안에서 섞이는 polymer melt";break;
      case "sweep":
        speeds={ions:16+Math.sqrt(a)*1.4};caption="Scan rate에 따른 전극 앞 diffusion";break;
      case "tafel":
        speeds={current:Math.abs(u)<.02?0:Math.sign(u)*(18+20*Math.log10(1+Math.abs(u)))};
        caption=u>.02?"Anodic current 방향의 charge 이동":u<-.02?"Cathodic current 방향의 charge 이동":"Equilibrium · net current 없음";break;
      case "monod":
        speeds={mix:26};caption="Fermenter에서 섞이는 cell과 substrate";break;
      case "column":
        speeds={feed:60,vapor:18*(1+b*w),bottom:40};caption="Reflux가 클수록 vapor flow가 빨라지는 예시";break;
      case "gravity":
        speeds={pipe:u};caption="Pipe 속 velocity";break;
      case "yield":case "line":
        speeds={first:type==="line"?u:1.5*a,second:type==="line"?u:1.5*a*b/100};
        caption=type==="line"?"Bottleneck이 정하는 throughput":"단계 사이에 남은 물질의 양";break;
      case "wall":
        speeds={heat:Math.max(12,u*.12)};caption="Heat flux에 비례하는 heat flow";break;
      case "fourier":
        speeds={cool:54};caption="양쪽 cooling plate를 지나는 cooling water";break;
      case "area":
        speeds={feed:b*10,pfr:b*10};caption="Volumetric flow rate에 비례하는 CSTR과 PFR의 flow";break;
      case "carburize":
        speeds={gas:26};caption="Furnace로 들어가는 carburizing gas";break;
      case "lumped":
        speeds={air:18+a*.7,rotor:60+a*2.2};caption="Convection coefficient에 비례하는 바람 세기";break;
      case "tanks":
        speeds={feed:Math.min(130,220/b)};caption="Total residence time이 짧을수록 빠른 flow";break;
      case "delay":
        speeds={pipe:b?Math.min(120,600/b):120};caption="Dead time이 짧을수록 뜨거운 물이 빨리 도달";break;
      case "control":
        speeds={heat:48};caption="Control valve와 heated tank를 지나는 flow";break;
      case "npv":
        speeds={plant:16+b*1.2};caption="공정 운전과 연간 cash flow 예시";break;
      case "stoich":
        speeds={h2:18+a*.18,n2:18+b*.45,out:18+u*.28,gas:24+c*.2};
        caption=a<3*b?"H₂ limiting · catalyst bed를 지나 NH₃ 합성":a>3*b?"N₂ limiting · catalyst bed를 지나 NH₃ 합성":"Stoichiometric ratio · catalyst bed를 지나 NH₃ 합성";break;
      case "henry":
        speeds={bubbles:u>0?12+u*.12:0};
        caption=a>0?"CO₂ partial pressure와 temperature에 따른 solubility":"CO₂ partial pressure 0 bar · 녹은 gas 없음";break;
      case "precip":
        speeds={nacl:a>0?32+c*.15:0,agno3:36,precip:w>0?18+w*.2:0};
        caption=w>0?"Q > K_sp · 흰 AgCl precipitate 생성":"Q ≤ K_sp · precipitate 없이 맑은 solution";break;
      case "settling":
        speeds={fall:Math.min(140,6+38*Math.sqrt(u))};
        caption="d_p²에 비례해 빨라지는 terminal velocity";break;
      case "affinity":
        speeds={feed:18+v*.4,rotor:a*.18};
        caption="회전수에 비례하는 impeller 회전과 flow rate";break;
      case "wlf":
        speeds={relax:10+110*Math.min(1,-u/10)};
        caption="T − T_g가 커질수록 빨라지는 polymer chain relaxation";break;
      case "vdw":
        speeds={gas:3*Math.sqrt(b)};
        caption="Temperature에 따른 CO₂ molecule 운동 예시";break;
      case "calor":
        speeds={mix:22,heat:12+v*8};
        caption="Calorimeter 안 stirring과 copper에서 water로의 heat 이동";break;
      case "couette":{
        const uTop=a*.78-5e-3*c*b*b*.78*.22,uBot=a*.26-5e-3*c*b*b*.26*.74;
        speeds={oilTop:uTop*90,oilBot:uBot*90};
        caption=uBot<0?"아래쪽 oil이 pressure gradient에 밀려 역류하는 상태":"위 plate가 oil을 앞으로 끄는 laminar shear flow";break;
      }
      case "steam":
        speeds={steam:20+u*.22,vapor:14+u*.32};
        caption=u>=101.325?"Total vapor pressure ≥ 101.3 kPa · 함께 끓어 증류":"끓는점 아래 · vapor pressure 합이 101.3 kPa 미만";break;
      case "rubber":
        speeds={chain:14+(c-270)*.28};
        caption="Temperature가 높을수록 활발해지는 polymer chain 열운동";break;
      case "eis":
        speeds={ac:12+16*(a+1)};
        caption="Frequency가 높을수록 double layer를 통해 흐르는 ac current";break;
      // ---- lab bench set ----
      case "speed":{
        const v2=u/w;
        speeds={gas1:Math.max(8,Math.min(115,u*.042)),gas2:Math.max(8,Math.min(115,v2*.042)),
          eff1:Math.max(10,Math.min(110,u*.05)),eff2:Math.max(10,Math.min(110,v2*.05))};
        caption="Molar mass가 작고 temperature가 높을수록 빠른 molecule 속도와 effusion";break;
      }
      case "haldane":
        speeds={mix:20+u*3.5,beam:36};
        caption="Stirred cuvette의 substrate 결합과 spectrophotometer 측정";break;
      case "mixheat":
        speeds={feed1:a>0?14+a*.45:0,feed2:a<100?14+(100-a)*.45:0,mix:28};
        caption=v>.05?"Exothermic mixing (ΔH_mix < 0) · adiabatic temperature 상승":v<-.05?"Endothermic mixing (ΔH_mix > 0) · adiabatic temperature 하강":"Pure component 상태 · mixing 열변화 없음";break;
      case "nucleus":
        speeds={melt:Math.max(10,36-(a-100)*.1)};
        caption="Undercooling된 molten gold 속 homogeneous 구와 벽 위 heterogeneous nucleus";break;
      case "immob":
        speeds={rotor:24+a*2.4,feed:16+a*.9,diff:12+a*.7,sub:14+a*.4};
        caption="k_L이 클수록 빨라지는 peristaltic pump 흐름과 얇아지는 liquid film";break;
      // ---- plant set ----
      case "virial":
        speeds={gas:18+a*.7,n2:b>0?14+b*.35:0,ch4:b<100?14+(100-b)*.35:0};
        caption="200 K 고압 cell 안 N₂·CH₄ 조성과 molecule 운동";break;
      case "msmpr":
        speeds={feed:14+3000/a,circ:40,out:14+3000/a,crys:20};
        caption="Draft tube 순환과 residence time τ에 따른 crystallizer 흐름";break;
      case "zone":
        speeds={melt:28};
        caption="RF coil이 녹인 molten zone 내부 대류";break;
      case "sterile":
        speeds={steam:22+(a-112)*2.6,spore:14+(a-112)*1.2};
        caption="Temperature가 높을수록 빨라지는 steam 가열과 spore 사멸";break;
      case "scaleup":
        speeds={lab:b*.85,plant:u*.85};
        caption="P/V를 맞출 때 lab과 plant impeller의 회전수 차이";break;
    }
    show(host,type,speeds,caption,field,pipeProfile);
  }
  const api={show,line,drift,lesson};
  return api;
})();
