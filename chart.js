"use strict";
// Shared chart behaviour: round tick values and a pointer readout. The readout only repeats what the
// slider, the cards and the comparison table already say; clicking the chart still sets the condition.
const chartkit=(()=>{
  // Multiples of 1, 2, 2.5 or 5 × 10ⁿ inside the domain. The domain itself keeps following the data,
  // so ticks glide during a drag instead of the curve jumping between rounded scales.
  const ticks=(lo,hi,want=4)=>{
    const raw=(hi-lo)/want,power=10**Math.floor(Math.log10(raw)),lead=raw/power;
    const step=power*(lead<=1?1:lead<=2?2:lead<=2.5?2.5:lead<=5?5:10),values=[];
    for(let k=Math.ceil(lo/step-1e-9);k*step<=hi+step*1e-9;k++)values.push(k*step);
    const places=Math.max(0,-Math.floor(Math.log10(step)+1e-9)+(Math.abs(step/10**Math.floor(Math.log10(step)+1e-9)-2.5)<1e-9?1:0));
    return {values,places:Math.min(8,places)};
  };
  const probes=new WeakMap();
  // read(px) → {x: pixel to snap to, bottom: axis height, low: put the card under the curve, title,
  // rows:[[text, colour, dash]]}, or null outside the plot.
  const probe=(svg,read)=>{
    const known=probes.get(svg);
    if(known){known.read=read;return}
    const box=document.createElement("div");
    box.className="probe";box.hidden=true;box.setAttribute("aria-hidden","true");
    box.innerHTML='<i></i><div><b></b><ul></ul></div>';
    svg.after(box);svg.parentElement.classList.add("probed");
    const state={read},hide=()=>{box.hidden=true};
    probes.set(svg,state);
    svg.addEventListener("pointermove",e=>{
      // A finger sets the value directly; hover belongs to mouse and pen.
      if(e.pointerType==="touch"||e.buttons)return hide();
      const area=svg.getBoundingClientRect(),outer=svg.parentElement.getBoundingClientRect(),hit=state.read(e.clientX-area.left);
      if(!hit)return hide();
      const [line,card]=box.children;
      card.firstElementChild.textContent=hit.title;
      card.lastElementChild.replaceChildren(...hit.rows.map(([text,color,dash])=>{
        const row=document.createElement("li"),key=document.createElement("span");
        key.style.borderTop=`3px ${dash} ${color}`;row.append(key,text);return row;
      }));
      box.hidden=false;
      box.style.transform=`translate(${area.left-outer.left+hit.x}px,${area.top-outer.top}px)`;
      line.style.height=area.height-hit.bottom+"px";
      card.style.top=(hit.low?area.height-hit.bottom-card.offsetHeight-6:22)+"px";
      // Flip to the left of the hairline before the card would leave the plot.
      card.classList.toggle("flip",hit.x+card.offsetWidth+16>area.width);
    });
    svg.addEventListener("pointerleave",hide);svg.addEventListener("pointerdown",hide);
  };
  return {ticks,probe};
})();
if(typeof module!=="undefined")module.exports=chartkit;
