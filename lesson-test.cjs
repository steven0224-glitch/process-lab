"use strict";
const assert=require("node:assert/strict");
const list=require("./lessons.js");
const byId=Object.fromEntries(list.map(l=>[l.id,l]));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6*Math.max(1,Math.abs(y)),x+" != "+y);
// Reference results use each exercise's given conditions, independently of UI grading.
const checks={split:62.5,recycle:100*40/46,gas:64.8492,work:-20,wall:100,exchanger:60,
  drain:(Math.SQRT2-.6*.03**2*Math.sqrt(19.62)*150)**2,heat:.5,pump:1.5,
  vapor:64.5242,osmosis:.99768,rate:.4,enzyme:6,flash:800/9,friction:480,volume:32,
  diffusion:-5,catalyst:80.597208,polymer:1.99/.109,residence:86.4664717,delay:86.4664717,
  fit:2.4,maxwell:13.5335283,potential:.41131,charge:772000/96485,yield:64.8,capacity:65};
assert.equal(list.length,Object.keys(checks).length);
assert.equal(list.length,Object.keys(byId).length);
let visited=0;
for(const l of list){
  const {fields,calc}=l;
  assert.equal(l.outputs.length,3);
  if(l.pair)assert.equal(l.outputs[0][1],l.outputs[1][1]);
  const initial=fields.map(f=>f[5]);
  near(calc(l.check,...initial.slice(1))[0],checks[l.id]);
  for(const [i,[,,lo,hi,step,def]] of fields.entries()){
    assert(def>=lo&&def<=hi);
    const a=initial.slice();
    for(let k=0;k<=Math.round((hi-lo)/step);k++){
      a[i]=lo+step*k;const r=calc(...a);
      assert(r.length===3&&r.every(Number.isFinite),l.id);visited++;
    }
  }
  for(let mask=0;mask<2**fields.length;mask++){
    const a=fields.map((f,i)=>f[2+(mask>>i&1)]);
    assert(calc(...a).every(Number.isFinite),l.id);
  }
}
for(let z=10;z<=90;z++){
  const [d,b,x]=byId.split.calc(z,125);
  near(d+b,125);near(.9*d+.1*b,x);
  const [,dew,bub]=byId.flash.calc(70,z);
  near(byId.flash.calc(dew,z)[0],100);near(byId.flash.calc(bub,z)[0],0);
  for(let p=30;p<=110;p++){
    const beta=byId.flash.calc(p,z)[0]/100;
    assert(beta>=0&&beta<=1);
    if(beta>0&&beta<1){const x=(p-40)/60;near((1-beta)*x+beta*100*x/p,z/100)}
  }
}
for(let u=.01;u<=.2;u+=.01){
  const [loss,d,f]=byId.friction.calc(u,10);
  near(d,4*f);near(loss,2*f*1000*u*u*10/.01);
}
for(let x=0;x<=95;x++){
  const [c,p]=byId.volume.calc(x,4,.5);
  near(.5*c/(4+.5*c),x/100);near(1-Math.exp(-.5*p/4),x/100);
}
for(let r=0;r<=95;r++){
  const [x,i,p]=byId.recycle.calc(r,40);
  near(x+p,100);near(i,100+i*.6*r/100);
}
near(byId.drain.calc(1800,60,2)[0],0);
near(byId.diffusion.calc(50,50,2)[0],0);
near(byId.catalyst.calc(0,5)[0],100);
near(byId.catalyst.calc(0,5)[1],100);
near(byId.polymer.calc(99,1)[0],100);
near(byId.maxwell.calc(20,10,200)[2],100/Math.E);
near(byId.potential.calc(0,2,298)[0],.5);
near(byId.delay.calc(10,10,5)[0],0);
near(byId.capacity.calc(90,90,105)[0],90);
console.log("PASS",list.length,"exercises,",visited,"slider samples, all input corners, balances, inverses and physical limits");
