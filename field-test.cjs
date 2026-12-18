"use strict";
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const vm=require("node:vm");
const {tank,reactor,membrane}=require("./models.js");
const load=name=>readFileSync(join(__dirname,name),"utf8");
const {solve,advance}=vm.runInNewContext(load("fields.js")+"\n"+load("advection.js")+"\ntransportField",{atob});
const near=(x,y,limit)=>assert.ok(Math.abs(x-y)<=limit,x+" vs "+y+" ± "+limit);
const line=(N,f)=>Array.from({length:N+1},(_,i)=>f(i/N)*(i===0||i===N?1:i%2?4:2)).reduce((a,b)=>a+b)/(3*N);
function faces(m){
  return [line(40,y=>m.sample(0,y)[0]),line(40,y=>m.sample(1,y)[0]),
    line(80,x=>m.sample(x,0)[1]),line(80,x=>m.sample(x,1)[1])];
}
let count=0;
for(const params of [[68,.9,.035,1.8],[80,0,.005,0],[25,2,0,0],[80,2,.15,12]]){
  for(const r of tank(params)){
    const [,h,,q,out,spill]=r;
    const m=solve("tank",r);
    const [left,right,top,base]=faces(m);
    const tol=.0004*(q+out+spill);
    near(-left*10*h,spill,tol);
    near(right,0,1e-13);
    near(top*10*h,q,tol);
    near(base*10*h,out,tol);
    near(m.rise*10*h,q-out-spill,1e-10);
    count++;
  }
}
for(const time of [.05,1,5,10]){
  const r=reactor([time,25,.5])[Math.round(time*20)];
  const m=solve("reactor",r);
  const [l,rgt,t,b]=faces(m);
  for(const x of [l,rgt])near(x*60*time,1,.0004);
  near(t,0,1e-15);near(b,0,1e-15);
}
for(const [area,feed,res] of [[.5,600,4],[2,360,1],[4,300,1]]){
  for(const r of membrane([1,area,feed,res])){
    const m=solve("membrane",r,area);
    const [l,rgt,t,b]=faces(m);
    near(l*3600*area,feed,.0004*feed);
    near(rgt*3600*area,r[2],.0004*feed);
    near(t,0,1e-12);near(b*3600*area,r[1],1e-10);
    // A channel without suction must recover plane Poiseuille flow.
    if(!r[0]){
      for(let j=0;j<=40;j++){
        const y=j/40;
        const [u,v]=m.sample(.5,y);
        near(u*3600*area/feed,6*y*(1-y),.00025);
        near(v,0,1e-13);
      }
      const point=[.1,.5];
      advance(point,.5,m);
      near(point[0],.1+.5*1.5*feed/(3600*area),1e-10);
      near(point[1],.5,1e-12);
    }
  }
}
console.log("PASS: "+count+" tank states, CSTR flow, 543 membrane states, parabolic reference and particle displacement");
