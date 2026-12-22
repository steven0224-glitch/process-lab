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
    if(hint.textContent!==caption)hint.textContent=caption;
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
        speeds={air:20+.2*a,bubble:16+.16*a};caption=u>0?"kLa가 클수록 빠르게 오르는 bubble":"Oxygen이 바닥나 cell이 굶는 상태";break;
      case "ergun":
        speeds={bed:14+8*a,grain:a>w?30+4*a:0};caption=a>w?"Fluidized bed · particle이 떠서 움직임":"Fixed bed · particle은 멈춰 있고 물만 지남";break;
      case "limiting":
        speeds={ions:26};caption="Bulk에서 섞이는 reactant와 정지한 diffusion layer";break;
      case "column":
        speeds={feed:60,vapor:18*(1+b*w),bottom:40};caption="Reflux가 클수록 vapor flow가 빨라지는 예시";break;
      case "gravity":
        speeds={pipe:u};caption="Pipe 속 velocity";break;
      case "yield":case "line":
        speeds={first:type==="line"?u:1.5*a,second:type==="line"?u:1.5*a*b/100};
        caption=type==="line"?"Bottleneck이 정하는 throughput":"단계 사이에 남은 물질의 양";break;
    }
    show(host,type,speeds,caption,field,pipeProfile);
  }
  const api={show,line,drift,lesson};
  return api;
})();
