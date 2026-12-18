"use strict";
// Unit solutions of the linear Stokes equations superpose. Keep the
// time multiplier separate from the physical, downloadable velocity.
const transportField=(()=>{
  const {nx,ny,depths,scale}=atlas, cache=[],stride=(nx+1)*2;
  const n=depths.length*2;
  function grid(index){
    if(!cache[index]){
      const bytes=Uint8Array.from(atob(atlas.data[index]),c=>c.charCodeAt(0));
      const data=new DataView(bytes.buffer);
      cache[index]=Float32Array.from({length:bytes.length/2},(_,i)=>data.getInt16(2*i,true)/scale);
    }
    return cache[index];
  }
  // x,y are fractions of width and *current* depth. For the level model,
  // subtract the moving grid velocity from the vertical component.
  function solve(id,r,area){
    const field=new Float64Array(stride*(ny+1));
    const add=(index,q)=>{
      if(!q)return;
      const g=grid(index);
      for(let j=0;j<field.length;j++)field[j]+=q*g[j];
    };
    let rise=0,fast=1,box,inlet;
    if(id==="tank"){
      const depth=r[1]/100,volume=1000*depth;
      const h=Math.min(1,Math.max(depths[0],depth));
      let i=1;
      while(i<depths.length-1&&depths[i]<h)i++;
      const t=(h-depths[i-1])/(depths[i]-depths[i-1]);
      for(const [k,q] of [r[3],r[4]].entries()){
        add(2*i-2+k,(1-t)*q/volume);
        add(2*i+k,t*q/volume);
      }
      add(n,r[5]/volume);
      rise=(r[3]-r[4]-r[5])/volume;
      box=[233,228-180*depth,201,180*depth];
      fast=10;
      inlet=t=>[.1+.15*t,.004];
    }else if(id==="reactor"||id==="mixer"){
      // Below the first selectable residence time there is only the zero-time limit.
      const time=60*r[0],freq=time>=3?1/time:0;
      add(id==="reactor"?n+1:n+5,freq);
      add(n+2,freq);
      box=id==="reactor"?[105,102.2,160,89.8]:[231,55,114,86];
      fast=id==="mixer"?24:Math.min(24,Math.max(1,2.5*Math.sqrt(time)));
      inlet=t=>[.004,id==="reactor"?.2*t:.2+.25*t];
    }else if(id==="membrane"){
      // 1 mm reference gap -> volume in L numerically equals area in m².
      add(n+3,(r[1]+r[2])/(3600*area));
      add(n+4,r[1]/(3600*area));
      box=[180,71,316,48];
      fast=5;
      inlet=t=>[.002,t];
    }else if(id==="drain"){
      const [height,fall]=r;
      rise=height>0?-fall/height:0;
      add(n+6,-rise);
      box=[231,141-86*height/3,114,86*height/3];
      fast=60;
    }
    function sample(x,y){
      const X=nx*Math.min(1,Math.max(0,x)),Y=ny*Math.min(1,Math.max(0,y));
      const i=Math.min(nx-1,Math.floor(X)),j=Math.min(ny-1,Math.floor(Y));
      const k=j*stride+2*i,a=X-i,b=Y-j;
      const read=m=>(1-b)*((1-a)*field[m]+a*field[m+2])+b*((1-a)*field[m+stride]+a*field[m+stride+2]);
      return [read(k),read(k+1)+(1-Y/ny)*rise];
    }
    return {id,field,rise,box,inlet,sample,fast,params:[...r,area]};
  }
  function markup(color="#ecfcff",id="tracks"){
    return `<g aria-hidden="true" pointer-events="none" fill="none" stroke-linecap="round">
      <g stroke="#004677" stroke-opacity=".52" stroke-width="3.7"><path id="${id}" data-tracks=""/></g>
      <use href="#${id}" stroke="${color}" stroke-width="2.25" stroke-opacity=".97"/>
      </g>`;
  }
  // A swarm is one drawing's tracer particles. The lab diagram owns one; other
  // drawings (the landing catalog) make their own so each keeps moving.
  function swarm(){
    let points=[],model=null,path=null,beads=[],seed=71;
    const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    function bind(host,next){
      if(!next){model=null;return}
      if(!model||next.id!==model.id){
        seed=71;
        points=Array.from({length:next.id==="tank"?114:72},()=>[.035+.93*random(),.055+.89*random(),random()*7]);
      }
      model=next;
      path=host.querySelector("[data-tracks]");
      beads=host.querySelectorAll("[data-solute]");
    }
    function step(dt,vectorsOn=false){
      if(!model||!path)return;
      const {id,box:[X,Y,W,H],inlet,sample,fast}=model;
      if(H<2){path.setAttribute("d","");return}
      const step=dt*fast, count=Math.max(1,Math.ceil(step/.08));
      let d="";
      const bound=x=>Math.min(1,Math.max(0,x)),f=x=>x.toFixed(2);
      if(!vectorsOn)for(const p of points){
        for(let i=0;dt&&i<count;i++){
          advance(p,step/count,model);
          if(p[0]>1||p[0]<0||p[1]>1||p[1]<0){
            [p[0],p[1]]=inlet?inlet((random()+random())/2):[random(),random()];
          }
        }
        // Refresh seeds throughout quiescent regions as well as at inflows.
        p[2]+=dt;
        if(p[2]>=8){p[0]=.03+.94*random();p[1]=.04+.92*random();p[2]=0}
        const [u,v]=sample(p[0],p[1]);
        const tail=Math.min(fast*.14,13/(Math.hypot(u*W,v*H)||1));
        d+=`M${f(X+W*bound(p[0]-tail*u))} ${f(Y+H*bound(p[1]-tail*v))}L${f(X+W*p[0])} ${f(Y+H*p[1])}`;
      }
      if(!vectorsOn)path.setAttribute("d",d);
      if(id==="membrane")beads.forEach((el,i)=>{
        const y=(+el.getAttribute("cy")-Y)/H;
        // Fully rejected solute: use axial speed only; no wall passage.
        const x=(el.xPos??(i+.35)/beads.length);
        el.xPos=(x+step*sample(x,y)[0]+1)%1;
        el.setAttribute("transform",`translate(${f(X+W*el.xPos)} 0)`);
      });
    }
    return {bind,step,get model(){return model},get path(){return path}};
  }
  const lab=swarm();
  let arrows=false;
  function vectors(visible){
    arrows=visible;
    if(lab.model&&lab.path)draw(0);
  }
  function vectorPlot(){
    const {box:[X,Y,W,H],sample}=lab.model, cols=Math.round(W/19), rows=Math.max(2,Math.round(H/19));
    const arrows=[];
    let max=0;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=(i+.5)/cols,y=(j+.5)/rows,[u,v]=sample(x,y);
      const speed=Math.hypot(u*W,v*H);
      max=Math.max(max,speed);
      arrows.push([X+W*x,Y+H*y,Math.atan2(v*H,u*W),speed]);
    }
    const f=x=>x.toFixed(2);
    return arrows.map(([x,y,a,s])=>{
      if(!max||s<1e-5*max)return "";
      const c=Math.cos(a),b=Math.sin(a),l=Math.min(8,H/rows*.42)*Math.sqrt(s/max);
      const tip=(i,j)=>f(x+i*c-j*b)+" "+f(y+i*b+j*c);
      const cap=Math.min(3.8,l);
      return `M${tip(-l,0)}L${tip(l,0)}M${tip(l-cap,cap*.72)}L${tip(l,0)}L${tip(l-cap,-cap*.72)}`;
    }).join("");
  }
  const bind=(host,next)=>lab.bind(host,next);
  // Midpoint integration, subdivided independently of screen refresh rate.
  function advance(p,dt,m){
    const [u,v]=m.sample(p[0],p[1]);
    const [a,b]=m.sample(p[0]+u*dt/2,p[1]+v*dt/2);
    p[0]+=dt*a;
    p[1]+=dt*b;
  }
  function draw(dt){
    const model=lab.model,path=lab.path;
    if(!model||!path)return;
    const vectorsOn=arrows&&model.id!=="drain"&&model.id!=="mixer"&&model.box[3]>=2;
    if(vectorsOn&&!dt)path.setAttribute("d",vectorPlot());
    lab.step(dt,vectorsOn);
  }
  function download(){
    const model=lab.model;
    if(!model)return;
    const {id,field,rise,params}=model;
    const rows=["x_fraction,depth_fraction,vx_widths_s,vy_depths_s,vy_relative_depths_s"];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const k=j*stride+2*i;
      rows.push([i/nx,j/ny,field[k],field[k+1],field[k+1]+(1-j/ny)*rise].map(x=>+x.toPrecision(10)).join(","));
    }
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([rows.join("\r\n")],{type:"text/csv"}));
    link.download="velocity-"+id+"-"+params.filter(Number.isFinite).map(v=>+v.toPrecision(5)).join("-")+".csv";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  // Tracer pulse from solve_tracer.py, theta = t/tau. Past the computed range
  // the remaining tracer decays at the fitted slowest rate.
  function pulse(theta){
    const {out,step,decay}=tracer,last=out.length-1,x=theta/step;
    if(!(theta>0))return 0;
    if(x>=last)return 1-(1-out[last])*Math.exp(-decay*(theta-last*step));
    const i=Math.floor(x);
    return out[i]+(x-i)*(out[i+1]-out[i]);
  }
  const frames=[],dyes=new Map();
  function frame(i){
    if(!frames[i])frames[i]=Uint8Array.from(atob(tracer.frames[i]),c=>c.charCodeAt(0));
    return frames[i];
  }
  // Frames hold sqrt(c/cref). Interpolate concentration, not the encoded value.
  function dye(theta){
    const key=Math.round(Math.max(0,theta)*200)/200;
    if(dyes.has(key))return dyes.get(key);
    const {width,height,frame:gap}=tracer,last=tracer.frames.length-1;
    const x=Math.min(key/gap,last),i=Math.min(last-1,Math.floor(x)),a=x-i;
    // Beyond the stored frames the pattern keeps its shape and fades with the tracer left inside.
    const fade=key>last*gap?(1-pulse(key))/(1-pulse(last*gap)):1;
    const p=frame(i),q=frame(i+1),canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext("2d"),img=ctx.createImageData(width,height);
    for(let k=0;k<p.length;k++){
      const c=((1-a)*(p[k]/255)**2+a*(q[k]/255)**2)*fade;
      // Gamma below 1/2 keeps the late corner tail visible; the dye is qualitative.
      img.data.set([214,51,108,Math.round(255*Math.min(1,c)**.35)],4*k);
    }
    ctx.putImageData(img,0,0);
    const url=canvas.toDataURL();
    if(dyes.size>400)dyes.clear();
    dyes.set(key,url);
    return url;
  }
  return {solve,bind,markup,draw,download,advance,vectors,pulse,dye,swarm};
})();
