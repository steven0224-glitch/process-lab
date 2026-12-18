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
  vectorLabel.innerHTML='<input type="checkbox">속도 벡터';
  vectorLabel.className="vectors";
  vectorLabel.firstChild.onchange=()=>transportField.vectors(vectorLabel.firstChild.checked);
  bar.insertBefore(vectorLabel,button);
  const modeSelect=document.createElement("select");
  modeSelect.setAttribute("aria-label","열교환기 흐름 방식");
  modeSelect.innerHTML='<option value="counter">역류</option><option value="parallel">병류</option>';
  modeSelect.hidden=true;
  bar.insertBefore(modeSelect,button);
  // Reactor lab only: lab.js sets api.tube to redraw the tube as plug or laminar flow.
  const tubeSelect=document.createElement("select");
  tubeSelect.setAttribute("aria-label","관형 반응기 흐름 모형");
  tubeSelect.innerHTML='<option value="plug">플러그 흐름</option><option value="laminar">층류 분포</option>';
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
    button.textContent=paused?"흐름 재생":"흐름 멈춤";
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
        speeds={feed:b*.8,top:u*.8,bottom:v*.8};caption="유량에 따른 두 출구의 흐름";break;
      case "flash":
        speeds={feed:90,top:u*1.25,bottom:(100-u)*1.25};caption="위로 증기 · 아래로 액체";break;
      case "paths":
        speeds={feed:54*w,top:54*u,bottom:54*v};caption="경로별 반응 속도";break;
      case "loop":
        speeds={feed:66,combined:.66*v,product:.66*u,recycle:.66*(v-100),purge:.66*w};
        caption="위쪽 공급 · 아래쪽 재순환과 퍼지";break;
      case "gas":case "vapor":
        speeds={gas:3*Math.sqrt(type==="gas"?b:a+273.15)};caption="온도에 따른 입자 운동 예시";break;
      case "piston":
        speeds={inside:31};caption="닫힌계 내부의 입자 운동 예시";break;
      case "counter":{
        lastCounter={host,values:[a,b,c,d],outputs:[u,v,w]};
        const ex=transferField.exchanger(a,b,c,d??2);
        if(ex.valid){
          const scale=Math.min(28,220/Math.max(ex.ch,ex.cc,1));
          speeds={hot:ex.ch*scale,cold:ex.cc*scale};
          caption=ex.parallel
            ? `병류 · 고온 →　저온 → · 저온측 ${+ex.cc.toPrecision(3)} kW/K`
            : `역류 · 고온 →　← 저온 · 저온측 ${+ex.cc.toPrecision(3)} kW/K`;
        }else{
          speeds={hot:0,cold:0};
          caption=`${ex.parallel?"병류":"역류"} · 성립 불가`;
        }
        break;
      }
      case "drain":
        field=transportField.solve("drain",[u,.6*(b/1000)**2*Math.sqrt(2*9.81*u)]);
        speeds={out:80*(b/40)**2*Math.sqrt(u)};caption=u?"수위 하강률을 적용한 단면 예시 · 60배속":"배수 완료";break;
      case "mixer":
        field=transportField.solve("mixer",[b]);
        speeds={feed:240/b};caption="평균 체류시간에 따른 교반 단면 · 24배속";break;
      case "pump":
        speeds={feed:b*7,rotor:36*Math.sqrt(b)};caption="유량에 따른 입구와 출구의 흐름";break;
      case "osmosis":case "diffusion":{
        const net=type==="osmosis"?w:u;
        const transfer=Math.abs(net)<1e-10?0:net*(type==="osmosis"?47:2.3);
        speeds={transfer};caption=transfer?(transfer>0?"오른쪽으로 순이동":"왼쪽으로 순이동"):"평형 · 순이동 없음";break;
      }
      case "pipe":{
        pipeProfile=transferField.solvePipe(a,b);
        speeds={pipe:a*640};
        caption=`층류 · 중심 ${+pipeProfile.uMax.toPrecision(4)} · 평균 ${+a.toPrecision(4)} m/s`;
        break;
      }
      case "pellet":
        speeds={inward:a?14*w:0};caption=a?"표면에서 입자 안쪽으로 확산":"균일 농도 극한";break;
      case "spring":
        speeds={oil:u/c<1e-5?0:92*u/c};caption="대시폿 내부의 점성 흐름";break;
      case "cell":case "charge":
        speeds={ions:type==="cell"?2*Math.sqrt(c):34};caption="용액 속 이온의 열운동 예시";break;
      case "yield":case "line":
        speeds={first:type==="line"?u:1.5*a,second:type==="line"?u:1.5*a*b/100};
        caption=type==="line"?"병목이 정하는 처리량":"단계 사이에 남은 물질의 양";break;
    }
    show(host,type,speeds,caption,field,pipeProfile);
  }
  const api={show,line,drift,lesson};
  return api;
})();
