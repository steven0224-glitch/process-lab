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
