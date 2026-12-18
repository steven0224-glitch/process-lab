const assert = require('node:assert/strict');
const {tank, reactor, membrane} = require('./models.js');
const near = (a,b,tol=1e-9) => assert.ok(Math.abs(a-b)<tol, a+" vs "+b);
for(const [,height,,q,o] of tank([40,1,.12,2])) {near(height,40);near(q,o)}
for(const target of [25,68,80]){
  const p=[target,.9,.035,1.8], a=tank(p), b=tank(p,.05);
  near(a.at(-1)[1],target,.15);
  for(const [i,[t,h,g,q,out]] of a.entries()){
    near(h,b[4*i][1],.6);assert(q>=0 && q<=24);near(g,target);
    if (i) near(h-a[i-1][1],.02*(a[i-1][3]-a[i-1][4]));
  }
}
for(const dt of [.2,.05]){
  for(const p of [[80,0,.005,0],[80,0,.005,1.8],[68,.9,.035,1.8]]){
    const rows=tank(p,dt);
    let net=0;
    for(const [i,[,h,,q,out,rate,total]] of rows.entries()){
      assert(h>=0 && h<=100 && total>=0);
      near(rate,h===100?Math.max(0,q-out):0);
      near(10*(h-40)+total,net,1e-8);
      if(i)assert(total>=rows[i-1][6]);
      net+=(q-out)*dt;
    }
    if(p[0]===68)near(rows.at(-1)[6],0);
    if(dt===.2 && p[3]===0){
      near(rows[515][6],0);
      assert(rows[516][6]>0 && rows[516][6]<(rows[515][3]-rows[515][4])*dt);
      near(rows.at(-1)[6],210.33785268,1e-7);
      near(rows.at(-1)[5],0);
    }
  }
}
const c=reactor([2,25,.5])[40];
assert.deepEqual(reactor([0,25,.5])[0],[0,0,0,.5]);
near(c[1],50);near(c[2],100*(1-Math.exp(-1)));
for(const row of reactor([1,60,1]))assert(row[2]>=row[1]&&row[2]<=100);
const m=membrane([1,2,300,1])[100];
assert.deepEqual(membrane([0,2,360,1])[0],[0,0,360,0,1]);
near(m[3],36);near(m[1],72);near(m[4],300/228);
for(const area of [.5,4])for(const r of [1,4])for(const feed of [300,600]){
  for(const [,q,w,j,f] of membrane([1.8,area,feed,r])){
    near(q+w,feed);near(w*f,feed);near(q,area*j);assert(w>0);
  }
}
console.log("PASS · level equilibrium, mass balances, convergence, analytical reactor and membrane limits");
