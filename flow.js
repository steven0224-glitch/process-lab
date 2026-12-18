"use strict";

// Distances are in drawing units. Phase follows the channel, even when its
// geometry is replaced during a slider drag or a change of viewing angle.
const flow=(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const bar=document.createElement("div");
  bar.id="flowBar";
  bar.innerHTML='<span></span><button class="textbtn" type="button"></button>';
  const hint=bar.firstChild,button=bar.lastChild;
  let root,scene,items=[],rates={},phase={},last,frame,inView=false,paused=reduced.matches;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.target===root)inView=entry.isIntersecting;
    schedule();
  });
  function draw(dt){
    for(const key in rates)phase[key]=(phase[key]||0)+rates[key]*dt;
    for(const {node,key,kind,seed} of items){
      const d=phase[key]||0;
      if(kind==="rotor")node.setAttribute("transform",`rotate(${d%360})`);
      else if(kind==="solute"){
        // Solute travels along the feed channel, never through the membrane.
        node.setAttribute("transform",`translate(${171+(d+seed)%334} ${2.3*Math.sin(d/29+seed)})`);
      }else if(kind==="ripple"){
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
  function show(host,id,speeds,caption){
    if(scene!==id || root!==host){
      observer.disconnect();
      inView=false;phase={};items=[];root=host;scene=id;
      root.after(bar);
      observer.observe(root);
      button.setAttribute("aria-controls",root.id);
    }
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
    if(changed)draw(0);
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
  function lesson(host,type,[a,b,c],[u,v,w]){
    let speeds={},caption="";
    switch(type){
      case "separator":
        speeds={feed:b*.8,top:u*.8,bottom:v*.8};caption="유량에 따른 두 출구의 흐름";break;
      case "flash":
        speeds={feed:90,top:u*1.25,bottom:(100-u)*1.25};caption="위로 증기 · 아래로 액체";break;
      case "paths":
        speeds={feed:54*Math.sqrt(w),top:54*Math.sqrt(u),bottom:54*Math.sqrt(v)};caption="경로별 반응 속도";break;
      case "loop":
        speeds={feed:66,combined:6.6*Math.sqrt(v),product:6.6*Math.sqrt(u),recycle:6.6*Math.sqrt(v-100),purge:6.6*Math.sqrt(w)};
        caption="위쪽 공급 · 아래쪽 재순환과 퍼지";break;
      case "gas":case "vapor":
        speeds={gas:3*Math.sqrt(type==="gas"?b:a+273.15)};caption="온도에 따른 입자 운동";break;
      case "piston":
        speeds={inside:31};caption="닫힌계 내부의 입자 운동";break;
      case "counter":
        speeds={hot:84,cold:84};caption="고온 유체 →　← 저온 유체";break;
      case "drain":
        speeds={out:80*(b/40)**2*Math.sqrt(u)};caption=u?"물높이와 구멍 크기에 따른 배수":"배수 완료";break;
      case "mixer":
        speeds={feed:140/Math.sqrt(b)};caption="추적자의 혼합과 유출";break;
      case "pump":
        speeds={feed:b*7,rotor:36*Math.sqrt(b)};caption="유량에 따른 입구와 출구의 흐름";break;
      case "osmosis":case "diffusion":{
        const net=type==="osmosis"?w:u;
        const transfer=Math.abs(net)<1e-10?0:Math.sign(net)*Math.sqrt(Math.abs(net))*(type==="osmosis"?72:11);
        speeds={transfer};caption=transfer?(transfer>0?"오른쪽으로 순이동":"왼쪽으로 순이동"):"평형 · 순이동 없음";break;
      }
      case "pipe":
        for(let i=0;i<7;i++)speeds["lane"+i]=(1-((i-3)/3.5)**2)*a*940;
        caption="관 중심에서 가장 빠른 층류";break;
      case "pellet":
        speeds={inward:48*Math.min(1,a)};caption=a?"표면에서 입자 안쪽으로 확산":"균일 농도 극한";break;
      case "spring":
        speeds={oil:u/c<1e-5?0:92*Math.sqrt(u/c)};caption="대시폿 내부의 점성 흐름";break;
      case "cell":case "charge":
        speeds={ions:type==="cell"?2*Math.sqrt(c):34};caption="용액 속 이온의 열운동";break;
      case "yield":case "line":
        speeds={first:type==="line"?u:1.5*a,second:type==="line"?u:1.5*a*b/100};
        caption=type==="line"?"병목이 정하는 처리량":"단계 사이에 남은 물질의 양";break;
    }
    show(host,type,speeds,caption);
  }
  return {show,line,drift,lesson};
})();
