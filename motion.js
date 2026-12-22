"use strict";

// One visible experiment at a time. Only the presentation is interpolated.
const motion=(()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let frame,shown,from,target,paint,start,duration,last;
  function finish(){
    cancelAnimationFrame(frame);
    frame=0;
    shown=target;
    paint(shown,true);
  }
  function step(){
    const now=performance.now();
    const t=Math.min(1,(now-start)/duration);
    if(t===1)return finish();
    last=now;
    const ease=1-(1-t)**3;
    shown=from.map((v,i)=>v+(target[i]-v)*ease);
    paint(shown,false);
    frame=requestAnimationFrame(step);
  }
  function move(values,render,instant=false){
    target=values.slice();
    paint=render;
    if(instant || document.hidden || reduced.matches || !shown ||
       target.every((v,i)=>v===shown[i]))return finish();
    // Retarget from the last painted frame. Repeated events in one frame
    // must not keep restarting the clock while the pointer is moving.
    const now=performance.now();
    from=shown;
    start=frame?Math.max(last,now-16):now;
    duration=frame?108:185;
    if(!frame){
      last=now;
      frame=requestAnimationFrame(step);
    }
  }
  const settle=()=>{if(frame)finish()};
  reduced.addEventListener("change",settle);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)settle()});
  return {move,settle};
})();

// Interface motion from transitions.dev, adapted to the catalogue look (DESIGN.md Motion).
const ui=(()=>{
  // Restart a one-shot CSS animation: remove the class, force a reflow, add it back.
  const replay=(el,name)=>{
    if(!el)return;
    el.classList.remove(name);void el.offsetWidth;el.classList.add(name);
    // Ends of animations inside el bubble up here; only its own end clears the class.
    const done=e=>{if(e.target!==el)return;el.classList.remove(name);el.removeEventListener("animationend",done)};
    el.addEventListener("animationend",done);
  };
  // Tabs sliding, drawn as one underline that travels to the current tab. The first
  // placement and every resize write the position without a transition.
  let watching=false;
  const slide=(box,current,animate=true)=>{
    if(!box)return;
    // Bound on first use, so motion.js still loads where there is no window (lab/test.cjs).
    if(!watching){watching=true;addEventListener("resize",resettle)}
    let bar=box.querySelector(":scope>.slidebar");
    if(!bar){
      bar=document.createElement("span");bar.className="slidebar";bar.setAttribute("aria-hidden","true");
      box.append(bar);box.classList.add("sliding");
    }
    if(!current||!current.offsetWidth){bar.style.opacity="0";return}
    const jump=!animate||bar.style.opacity!=="1";
    if(jump)bar.style.transition="none";
    bar.style.opacity="1";
    bar.style.transform=`translate(${current.offsetLeft}px,${current.offsetTop+current.offsetHeight-2}px) scaleX(${current.offsetWidth})`;
    if(jump){void bar.offsetWidth;bar.style.transition=""}
  };
  const resettle=()=>document.querySelectorAll(".sliding").forEach(box=>
    slide(box,box.querySelector(":scope>[aria-current],:scope>[aria-pressed=true]"),false));
  // Learn-more chevron: the arms spread into an arrow when the link is hovered.
  const chevron='<span class="t-learn-chevron" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path class="t-learn-arm t-learn-arm-top" d="M6 4L10 8"/><path class="t-learn-arm t-learn-arm-bot" d="M10 8L6 12"/></svg></span>';
  return {replay,slide,resettle,chevron};
})();
