"use strict";
// Prediction prompts and fresh-number drills, both built from each lesson's own model.
const exercise=(()=>{
  // Output each prediction asks about; the first one unless listed.
  const asked={gas:2,buffer:1,wall:1,exchanger:1,drain:2,heat:2,vapor:2,osmosis:2,rate:1,friction:1,ergun:2,volume:2,column:1,npsh:0,cop:2,stoich:1,carburize:1,
    catalyst:2,radical:1,residence:1,mixing:2,blend:2,glass:1,chemostat:1,monod:2,vdw:2,couette:1,steam:1,mixheat:1,msmpr:2,immob:2};
  const directions=["커진다","작아진다","거의 그대로다"];
  // Signed fluxes have no useful "larger" or "smaller".
  const special={diffusion:{options:["방향이 바뀐다","0이 된다","그대로다"],answer:0}};
  function guess(l,guide){
    const output=asked[l.id]??0,[from,to]=guide.compare.map(row=>l.calc(...row.slice(1))[output]);
    const same=Math.abs(to-from)<=.003*Math.max(Math.abs(from),Math.abs(to));
    return {output,from,to,options:directions,answer:same?2:to>from?0:1,...special[l.id]};
  }
  // Limits that keep a drill solvable by hand: which outputs to ask, which inputs to hold or restrict.
  const limits={
    fourier:{outputs:[0],values:{0:[1,2,3]}},   // FTCS needs dozens of updates
    stability:{values:{1:[5]}},                 // otherwise the phase condition has no closed form
    monod:{outputs:[2]}                         // X(t) is implicit, t(X) is not
  };
  const pick=(list,random)=>list[Math.min(list.length-1,Math.floor(random()*list.length))];
  function drill(l,guide,random=Math.random){
    const limit=limits[l.id]||{},outputs=limit.outputs||[...new Set([0,guide.extra[1]])];
    const start=l.fields.map(f=>f[5]),shown=[start,...guide.compare.map(row=>row.slice(1))].map(row=>l.calc(...row));
    const near=(a,b)=>Math.abs(a-b)<=.01*Math.abs(b);
    for(let tries=0;tries<2000;tries++){
      const output=pick(outputs,random),unit=l.outputs[output][1];
      const conditions=l.fields.map(([,,lo,hi,step],i)=>limit.values?.[i]?pick(limit.values[i],random):
        +(lo+step*Math.floor(random()*(Math.round((hi-lo)/step)+1))).toFixed(4));
      const value=l.calc(...conditions)[output];
      // Skip washed-out, saturated or runaway cases and anything already on the page.
      if(!Number.isFinite(value)||Math.abs(value)<.01||Math.abs(value)>1e6)continue;
      if(unit==="%"&&Math.abs(value-100)<.5)continue;
      if(shown.some(row=>near(value,row[output])))continue;
      return {conditions,output};
    }
    return {conditions:guide.extra[0].slice(),output:guide.extra[1]};
  }
  return {guess,drill};
})();
if(typeof module!=="undefined")module.exports=exercise;
