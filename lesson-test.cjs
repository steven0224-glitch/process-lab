"use strict";
const assert=require("node:assert/strict");
const list=require("./lessons.js");
const byId=Object.fromEntries(list.map(l=>[l.id,l]));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6*Math.max(1,Math.abs(y)),x+" != "+y);
// Reference results use each exercise's given conditions, independently of UI grading.
const checks={split:62.5,recycle:100*40/46,gas:81.0615,work:-20,wall:100,exchanger:60,
  drain:(Math.SQRT2-.6*.03**2*Math.sqrt(19.62)*150)**2,heat:.4,pump:1.5,
  vapor:Math.exp(13.8193-2696.04/284.317),osmosis:1.49652,rate:.48,enzyme:6,flash:800/9,friction:480,volume:32,
  diffusion:-5,catalyst:80.597208,polymer:1.99/.109,residence:86.4664717,delay:86.4664717,
  fit:2.4,maxwell:150*Math.exp(-3),potential:.41131,charge:772000/96485,yield:64.8,capacity:50,
  equilibrium:69.82388248163997,azeotrope:110.63500471790604,stability:5*Math.PI/8,
  damping:100*Math.exp(-Math.PI*.4/Math.sqrt(.84)),lumped:20+80*Math.exp(-120/125.61),sweep:15.73407556913*Math.sqrt(2.5),
  buffer:4.160188967263221,gravity:4.178486842335724,fourier:400/Math.PI*Math.exp(-(Math.PI**2)*.02),
  series:200*(Math.exp(-.5)-Math.exp(-1)),tanks:75,mixing:-0.15003932618277238,
  carburize:0.23866867202909725,lever:100*(35-107*18.3/144)/(107*(61.9-18.3)/144),
  column:Math.log(361)/Math.log(3.5),stoich:72,henry:132*Math.exp(2400*(1/278.15-1/298.15)),precip:500/180,affinity:1.4**3*998*9.80665*20/36/.75/1000,
  settling:1000*1650*9.80665*25e-10/.018,wlf:-870/101.6,vdw:.08314462618*320/.45733-14.56,calor:57.75*65/735.35,couette:.8-2/15,
  steam:Math.exp(16.3872-3885.7/320.17)+101.325*Math.exp(-88/8.314462618*(433.15/363.15-1)),rubber:.95*8.314462618*60*26/9,eis:10+100/(1+(2*Math.PI*10**1.5*.002)**2),
  speed:Math.sqrt(1200*8.314462618/.028),haldane:80/17,mixheat:-.96,virial:Math.exp(-20*27.928/16628.925236),nucleus:.26*1337/116,msmpr:270,zone:100-90*Math.exp(-.5),
  immob:10*(Math.sqrt(.21)-.1),sterile:(Math.log(5)+15*Math.log(10))/(2.54*Math.exp(283000/8.314462618*(1/394.15-1/398.15))),scaleup:400/5**(2/3),npsh:(101325-1000*Math.exp(16.3872-3885.7/310.17))/(983*9.80665)-3,cop:253.15/55,absorber:3*Math.log(22/3),
  adiabatic:4/(.1*Math.exp(60000/8.314462618*(1/300-1/332))),npv:30*(1-1.08**-10)/.08-120,ergun:(150e-3*1e-3*.36/(.064e-6)+1.75*998e-6*.6/.064e-3)/1000,radical:833*5*Math.sqrt(.7*8.5e-6*.02/9.3e6)*60000,
  mayo:100*.18/.628,chemostat:8,monod:1.7289570557014762,oxygen:100/3,blend:1000/17,glass:80,
  tafel:2*Math.sinh(.05*96485.332/(8.314462618*298.15)),limiting:96485.332*1e-9*5/1e-5/10};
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
for(let h=-80;h<=80;h+=5){
  near(byId.equilibrium.calc(400,h,1)[1],1);
  for(const t of [300,500,700]){const [x,K,y]=byId.equilibrium.calc(t,h,2),e=x/100;near(4*e*e*2/(1-e*e),K);near(y,200*e/(1+e))}
}
for(let th=.5;th<=4;th+=.5){
  const [,ku,pu]=byId.stability.calc(1,5,th);near(ku,5*Math.PI/(2*th));near(pu,4*th);
}
for(let x=0;x<=100;x+=5){
  const [p,y]=byId.azeotrope.calc(x,0,60);near(p,100*x/100+60*(1-x/100));near(y,100*x/p);
}
near(byId.azeotrope.calc(100*(1+Math.log(100/60)/1.5)/2,1.5,60)[2],1);
for(let z=.1;z<=2;z+=.05){
  const [os,dr]=byId.damping.calc(z,1,20);near(dr,os*os/100);
  if(z>1)assert.equal(os,0);
}
near(byId.damping.calc(1,2,2)[2],100*(1-2/Math.E));
// The underdamped, critical and overdamped branches meet at ζ = 1.
for(const t of [.5,2,6])for(const z of [1-1e-9,1+1e-9])assert(Math.abs(byId.damping.calc(z-1e-10,1,t)[2]-byId.damping.calc(z+1e-10,1,t)[2])<1e-6);
for(let v=10;v<=125;v+=5)near(byId.sweep.calc(4*v,1,7)[0],2*byId.sweep.calc(v,1,7)[0]);
assert(Math.abs(byId.sweep.calc(1000,1,1)[0]/(.07*1e-6*1e-3*1e6)-2.69e5)<2e5*.003);
for(let h=5;h<=200;h+=5)for(let d=2;d<=40;d++){
  const [T,bi,tau]=byId.lumped.calc(h,d,0);near(T,100);assert(bi<.1);near(byId.lumped.calc(h,d,tau)[0],20+80/Math.E);
}
for(let pka=4;pka<=9;pka+=.5)assert(Math.abs(byId.buffer.calc(25,pka,.1)[0]-pka)<.01,"half-equivalence pH ≈ pKa");
for(let v=0;v<=100;v++){const [p1]=byId.buffer.calc(v,4.76,.1),[p2]=byId.buffer.calc(Math.min(100,v+1),4.76,.1);assert(p2>=p1-1e-9,"pH rises with base")}
for(let z=1;z<=20;z+=.5){const [u,,hf]=byId.gravity.calc(z,20,2);near(z,3*u*u/(2*9.80665)+hf)}
for(let fo=.001;fo<=.5;fo+=.007){const [,,ex]=byId.fourier.calc(10,fo,.25);assert(ex<=100+1e-9&&ex>=0)}
assert(Math.abs(byId.fourier.calc(10,.5,.6)[1])>1e3,"FTCS r > 0.5 blows up");
for(const t of [0,.5,3,15]){const [b,c]=byId.series.calc(t,1,.5);assert(b>=0&&c>=0&&b+c<=100+1e-9)}
near(byId.series.calc(2,1,1)[0],100*2*Math.exp(-2));
for(let n=1;n<10;n++)assert(byId.tanks.calc(n+1,5,.4)[0]>byId.tanks.calc(n,5,.4)[0]);
near(byId.tanks.calc(1,5,.4)[0],100*2/3);
near(byId.mixing.calc(50,0,1)[0],Math.log(.5));
// Second curriculum pass: balances, limits and scalings of the twelve added lessons.
{const L=byId.carburize;near(L.calc(8,925,L.calc(8,925,1)[1])[0],.6);near(L.calc(16,925,1)[1]/L.calc(4,925,1)[1],2);
  for(let T=850;T<1050;T+=10)assert(L.calc(8,T+10,1)[2]>L.calc(8,T,1)[2]);}
{const L=byId.stoich;near(L.calc(300,100,100)[2],0);near(L.calc(450,100,100)[1],L.calc(300,100,100)[1]);}
{const L=byId.precip;for(const c of [20,60,200])for(const v of [50,200]){const [q,ag,pct]=L.calc(c,80,v),A=8000/(100+v),C=c*v/(100+v);if(q>1)near(ag*(C-(A-ag)),180);else assert.equal(pct,0)}}
{const L=byId.settling;for(const d of [5,60])for(const r of [50,2000])for(const m of [.5,5])assert(L.calc(d,r,m)[1]<1,"Stokes range");near(L.calc(40,1650,1)[0]/L.calc(10,1650,1)[0],16);}
{const L=byId.vdw;near(L.calc(8,400,8)[0],L.calc(1,400,1)[0]);assert(Math.abs(L.calc(20,500,1)[2]-1)<.005,"ideal limit");}
{const L=byId.calor;for(const m of [20,200])for(const w of [50,300]){const [rise,q]=L.calc(m,90,w);near(1000*q,(4.184*w+50)*rise)}}
{const L=byId.couette;for(const U of [.1,.5,1])for(const h of [1,2,4]){const stop=L.calc(U,h,0)[2];near(L.calc(U,h,stop)[0],0);near(L.calc(U,h,0)[1],100*U/h)}}
{const L=byId.steam;for(const b of [110,160,220]){for(let T=60;T<100;T++)assert(L.calc(T+1,b,120)[0]>L.calc(T,b,120)[0]);const [,w,s]=L.calc(95,b,120);near(s,(100-w)/w);assert(L.calc(100,b,120)[0]>101.325)}}
{const L=byId.rubber;near(L.calc(1,5,300)[0],0);near((L.calc(1+1e-7,5,300)[0]/1e-7)/1e3,3*L.calc(1,5,300)[2]/1e3);near(L.calc(2,5,400)[0]/L.calc(2,5,300)[0],4/3);}
{const L=byId.eis;for(const r of [20,100,500])for(const c of [5,100])for(let p=-1;p<=5;p+=.5){const [x,y]=L.calc(p,r,c);near((x-10-r/2)**2+y*y,r*r/4)}}
{const L=byId.speed;near(L.calc(1200,28,4)[0],2*L.calc(300,28,4)[0]);near(L.calc(300,40,40)[2],1);near(L.calc(300,40,10)[2],L.calc(300,40,10)[0]/L.calc(300,10,10)[0]);}
{const L=byId.haldane;for(const m of [1,5,10])for(const i of [10,40,200]){const [,top,at]=L.calc(1,m,i);near(L.calc(at,m,i)[0],top);assert(L.calc(at*1.1,m,i)[0]<top&&L.calc(at*.9,m,i)[0]<top)}}
{const L=byId.mixheat;for(const x of [10,50,90]){const [h,,a]=L.calc(x,-6,100),b=L.calc(100-x,-6,100)[2];near(x/100*a+(1-x/100)*b,h)}}
{const L=byId.virial;near(L.calc(1,40,-60)[0]**30,L.calc(30,40,-60)[0]);near(L.calc(30,100,-60)[0],L.calc(30,100,-20)[0]);}
{const L=byId.nucleus;const [r,G,H]=L.calc(230,.132,180);near(H,G);assert(Math.abs(r-1.32)<.01&&Math.abs(G-9.64)<.06,"Callister gold example");near(L.calc(230,.132,90)[2],G/2);}
{const L=byId.msmpr;for(let l=50;l<500;l+=10)assert(L.calc(60,1,l+10)[2]<L.calc(60,1,l)[2]);near(L.calc(60,2,100)[0],2*L.calc(60,1,100)[0]);}
{const L=byId.zone;for(const k of [.05,.3,.9]){near(L.calc(0,k,100)[0],100*k);near(L.calc(4,k,100)[1]*k,L.calc(4,k,100)[0])}}
{const L=byId.immob;for(const k of [5,40,100])for(const s of [1,10,50])for(const v of [.05,.5,2]){const [y,r,e]=L.calc(k,s,v);near(r,k/1000*(s-y));assert(y>0&&y<s&&e<=100&&e>0)}}
{const L=byId.sterile;near(L.calc(121,100,5)[1]-L.calc(121,10,5)[1],Math.log(10));near(L.calc(121,50,5)[2],2.54);}
{const L=byId.scaleup;for(const r of [2,8,20]){const [n,t,v]=L.calc(r,400,5);near(n**3*r*r,400**3);near(t*r,400);near(v,Math.PI*400/60*.05*Math.cbrt(r))}}
{const L=byId.affinity;near(L.calc(3500,100,100)[0]/L.calc(1750,100,100)[0],8);}
{const L=byId.absorber;for(const r of [50,90,99]){let last=Infinity;for(const A of [1.1,1.5,2,3,5]){const [n,far]=L.calc(r,A,.6);assert(n<last&&n>far);last=n}}}
{const L=byId.adiabatic;for(const x of [5,50,95]){const [t,iso]=L.calc(x,300,0);near(t,iso);assert(L.calc(x,300,50)[0]<iso)}}
{const L=byId.npv;for(const c of [15,30,60])for(const n of [5,12,20]){const irr=L.calc(10,c,n)[2];if(Math.abs(irr)>1e-6)near(L.calc(irr,c,n)[0]+120,120)}near(L.calc(0,30,10)[0],180);}
{const L=byId.cop;near(L.calc(-10,35,100)[0],L.calc(-10,35,100)[1]);assert(L.calc(-30,35,50)[2]>L.calc(5,35,50)[2]);}
{const L=byId.column;for(const a of [1.5,2.5,5])for(const z of [30,50,70]){let last=Infinity;
  for(const k of [1.05,1.2,1.5,2,3,4]){const [least,n]=L.calc(a,k,z);assert(n<last&&n>least,"more reflux, fewer stages, never below Fenske");last=n}}}
{const L=byId.lever;near(L.calc(107*18.3/144,220)[0],0);near(L.calc(107*61.9/144,220)[0],100);
  for(let c=5;c<60;c++)assert(L.calc(c+1,220)[0]>=L.calc(c,220)[0]);}
{const L=byId.ergun;for(const d of [.5,1,2,3]){const [,w,u]=L.calc(1,d,.4);near(L.calc(u,d,.4)[0],w)}}
{const L=byId.radical;near(L.calc(.04,5,.7)[0]/L.calc(.01,5,.7)[0],2);near(L.calc(.01,5,.7)[1]/L.calc(.04,5,.7)[1],2);}
{const L=byId.mayo;for(const [r1,r2] of [[.5,.45],[.05,.05],[.2,.9]]){const f=100*(1-r2)/(2-r1-r2);near(L.calc(f,r1,r2)[1],0)}
  for(let f=0;f<=100;f+=10)near(L.calc(f,1,1)[0],f);}
{const L=byId.chemostat;assert.equal(L.calc(.48,20,.5)[0],0);const opt=.5*(1-Math.sqrt(1/21));
  assert(L.calc(opt,20,.5)[1]>=L.calc(opt-.01,20,.5)[1]&&L.calc(opt,20,.5)[1]>=L.calc(opt+.01,20,.5)[1]);}
{const L=byId.monod;near(L.calc(0,.5,20)[0],.1);for(const t of [2,6,12,24]){const [X,S]=L.calc(t,.5,20);near(X+.5*S,.1+.5*20)}}
{const L=byId.oxygen;for(const k of [250,300,400]){const DO=L.calc(k,10,5)[0];near(k*.25*(1-DO/100),50)}}
{const L=byId.blend;near(L.calc(30,120,120)[2],2);for(let p=0;p<=100;p+=10){const [n,w]=L.calc(p,400,20);assert(n<=w)}}
{const L=byId.glass;const [a,b]=L.calc(40,0);near(a,b);assert(L.calc(200,0)[0]<100&&L.calc(200,0)[0]>99);}
{const L=byId.tafel;near(L.calc(-80,1,.5)[0],-L.calc(80,1,.5)[0]);assert(Math.abs(L.calc(1,1,.5)[0]/L.calc(1,1,.5)[1]-1)<1e-3);}
{const L=byId.limiting;near(L.calc(5,5,50)[0]/L.calc(20,5,50)[0],4);near(L.calc(20,5,50)[1],1000*8.314462618*298.15/96485.332*Math.log(.5));}
console.log("PASS",list.length,"exercises,",visited,"slider samples, all input corners, balances, inverses and physical limits");

const practice=require("./practice.js");
const extraExpected={split:120,recycle:100/6,gas:74.826,work:30,wall:50,exchanger:180/Math.log(4),
  drain:295.625396673,heat:3,pump:.5,vapor:61.36297,osmosis:.50232,rate:.8,enzyme:9,flash:400/7,
  friction:.02,volume:20*Math.log(4),diffusion:20,catalyst:1.5*(4/Math.tanh(4)-1),polymer:2*1.97/(1.97-2*.97*.98),
  residence:Math.exp(-1)/4,delay:40,fit:19.5,maxwell:25,potential:1000*2*Math.log(10)*8.314*300/96485,
  charge:600,yield:92,capacity:80,
  equilibrium:100/Math.sqrt(17),azeotrope:67.01825197865381,stability:5*Math.PI,
  damping:100*(1-Math.exp(-1.5)*(Math.cos(3*Math.sqrt(.75))+Math.sin(3*Math.sqrt(.75))/Math.sqrt(3))),lumped:502.44,sweep:20.163314331976082,
  buffer:8.7295371775732,gravity:4.396515513526111,fourier:46.51967335975545,
  series:Math.log(4)/.6,tanks:100*(1-1.6**-5),mixing:.5321227766016839,
  carburize:0.89163748,lever:100*(30-127*18.3/144)/(127*(61.9-18.3)/144),column:(.95-2/3)/(2/3-.4),stoich:45,henry:.066*44.01,precip:30-(40-Math.sqrt(280)),affinity:12.8,settling:.027/(9806.65*4e-10)/60,wlf:12-348/71.6,vdw:1/.95733-3.64/(.08314462618*400),calor:.0308*35*(886.8/917.6),couette:55,
  steam:100*150*101.325*Math.exp(-88/8.314462618*(105/368.15))/(150*101.325*Math.exp(-88/8.314462618*(105/368.15))+18.015*Math.exp(16.3872-3885.7/325.17)),rubber:.95*8.314462618*35*3.5,eis:50*2*Math.PI/(1+4*Math.PI**2),
  speed:.25,haldane:10,mixheat:21,virial:24*Math.exp(-40*31.968/16628.925236),nucleus:.15625*16*Math.PI/3*1e-3*(1337/2.9e11)**2*1e19,msmpr:100*Math.exp(-2)*19/3,zone:2000/3*(1-.7*Math.exp(-.9)),
  immob:.01*(20-50*(Math.sqrt(.6884)-.82)),sterile:17*Math.log(10),scaleup:Math.PI,npsh:(101325-1000*Math.exp(16.3872-3885.7/320.17))/(983*9.80665)+1.5,cop:10/(.6*273.15/45),absorber:Math.log(5.5),
  adiabatic:340,npv:25*(1-1.15**-8)/.15-120,ergun:16.06396154,
  radical:833*8/Math.sqrt(.7*8.5e-6*9.3e6*.01),mayo:100*.48/.658,chemostat:.42*.5*(20-.42/.08),monod:10.65117998,
  oxygen:30,blend:330*(.5/300+.5/30),glass:1/(.7/372.15+.3/188.15)-273.15,
  tafel:1000*Math.LN10*8.314462618*298.15/(.3*96485.332),limiting:1000*8.314462618*298.15/96485.332*Math.log(.1)};
for(const {id,fields,calc} of list){
  const {basic,extra,compare}=practice[id];
  assert.notDeepEqual(compare[0].slice(1),compare[1].slice(1));
  for(const a of [extra[0],...compare.map(v=>v.slice(1))]){
    assert.equal(a.length,fields.length,id);
    a.forEach((x,i)=>assert(x>=fields[i][2] && x<=fields[i][3],id));
    assert(calc(...a).every(Number.isFinite),id);
  }
  near(calc(...extra[0])[extra[1]],extraExpected[id]);
  for(const [answer,wrong] of [[checks[id],basic[1]],[extraExpected[id],extra[3]]]){
    assert(Math.abs(answer-wrong)>.005*Math.abs(answer),id);
  }
}
// Axis ticks are round, inside the domain, evenly spaced and never sparse.
const {ticks}=require("./chart.js");
for(const [lo,hi] of [[0,24.79],[0,95],[0.02,.8],[-6.3,108],[280,340],[0,3e-4],[-1.2e11,1]])for(const want of [4,5,6]){
  const {values,places}=ticks(lo,hi,want),step=values[1]-values[0];
  assert(values.length>=2&&values.length<=want*2.6,lo+" "+hi+" "+values.length);
  values.forEach((v,i)=>{assert(v>=lo-step*1e-6&&v<=hi+step*1e-6);near(v,values[0]+i*step);
    if(Math.abs(v)<1e6)assert(Math.abs(+v.toFixed(places)-v)<=step*1e-6,v+" needs more places than "+places)});
}
// No question may reuse the opening screen or a comparison preset: its answer would already be on the page.
// Learner-facing text must not leak code names, and every question with a negative answer needs the ± key.
const signed=require("node:fs").readFileSync(__dirname+"/study.js","utf8").match(/hidden=!\[([^\]]+)\]/)[1];
for(const l of list){
  const {basic,extra,compare}=practice[l.id],start=l.fields.map(f=>f[5]),first=[l.check,...start.slice(1)];
  for(const task of [first,extra[0]])for(const seen of [start,...compare.map(v=>v.slice(1))])assert.notDeepEqual(task,seen,l.id);
  for(const text of [l.title,l.ask,l.rule,l.why,l.limit,l.hint,basic[0],basic[2],extra[2],extra[4],...compare.map(v=>v[0])])
    assert(!/lessonMath|Math\.|undefined|NaN/.test(text),l.id+": "+text);
  if(l.calc(...first)[0]<0||l.calc(...extra[0])[extra[1]]<0)assert(signed.includes('"'+l.id+'"'),l.id+" needs the sign key");
}
// Predictions agree with the model; drills stay on the slider grid, solvable, unseen, and signed where needed.
const exercise=require("./exercise.js");
const worked=require("./worked.js");
// Last number of a worked line, units removed; reads 1.2 × 10⁻³ as well.
const lastNumber=s=>{
  const superscript="⁰¹²³⁴⁵⁶⁷⁸⁹",clean=s.replace(/cm²|m²|m³|m⁴|min⁻¹|K⁻¹|100%/g,"");
  const m=[...clean.matchAll(/(−?\d+(?:\.\d+)?)(?: × 10(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?(?=[^\d.]*$)/g)].pop();
  return +m[1].replace("−","-")*(m[2]?10**+[...m[2]].map(c=>c==="⁻"?"-":superscript.indexOf(c)).join(""):1);
};
for(const l of list){
  const g=exercise.guess(l,practice[l.id]);assert(g.options[g.answer],l.id);
  if(l.id!=="diffusion")assert.equal(g.answer,Math.abs(g.to-g.from)<=.003*Math.max(Math.abs(g.from),Math.abs(g.to))?2:g.to>g.from?0:1,l.id);
  let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<200;i++){
    const {conditions,output}=exercise.drill(l,practice[l.id],random),value=l.calc(...conditions)[output];
    assert(Number.isFinite(value)&&Math.abs(value)>=.01,l.id);
    conditions.forEach((x,j)=>{const [,,lo,hi,step]=l.fields[j],k=(x-lo)/step;assert(x>=lo&&x<=hi&&Math.abs(k-Math.round(k))<1e-6,l.id+" grid")});
    if(value<0)assert(signed.includes('"'+l.id+'"'),l.id+" drill needs the sign key");
    const steps=worked(l,conditions,output);
    assert(!/NaN|undefined|Infinity/.test(steps.join(" ")),l.id+" worked");
    assert(Math.abs(lastNumber(steps.at(-1))-value)<=6e-4*Math.abs(value),l.id+" worked "+steps.at(-1)+" vs "+value);
  }
}
near(byId.osmosis.calc(...practice.osmosis.compare[1].slice(1))[2],0);
near(byId.drain.calc(...practice.drain.compare[1].slice(1))[0],0);
// Glossary terms are unique, every one is used, and common Korean searches reach the right lesson first.
const {glossary,terms}=require("./glossary.js");
assert.equal(new Set(glossary.map(g=>g[0].toLowerCase())).size,glossary.length);
const used=new Set(list.flatMap(l=>terms.inLesson(l).map(t=>t[0])));
for(const [en,ko,meaning] of glossary){assert(ko&&meaning.endsWith("."),en);assert(used.has(en),en+" is in no lesson")}
for(const l of list)assert(terms.inLesson(l).length,l.id+" has no glossary term");
for(const [q,id] of [["증류","column"],["흡수","absorber"],["열교환기","exchanger"],["열 교환기","exchanger"],["효소","enzyme"],["공동현상","npsh"],["npv","npv"],["고분자","polymer"],["침탄","carburize"],["적정","buffer"]])
  assert(terms.search(list,q).some(l=>l.id===id),q);
assert.deepEqual(terms.search(list,"  "),[]);assert(!terms.search(list,"막").some(l=>l.id==="fit"));assert.deepEqual(terms.search(list,"없는낱말"),[]);
console.log("PASS",2*list.length,"questions, incorrect-answer cases and",2*list.length,"comparison presets");

const transfer=require("./transfer.js");
for(const u of [.01,.05,.1,.15,.2]){
  const p=transfer.solvePipe(u,10);
  near(p.uMax,2*u);
  near(p.u[p.n],0);
  assert(Math.abs(p.uMean-u)<2e-3*u);
  for(let i=0;i<=p.n;i++){
    const rf=i/p.n;
    near(p.u[i],2*u*(1-rf*rf));
  }
}
const exCounter=transfer.exchanger(50,20,3,2,"counter");
assert(exCounter.valid&&exCounter.cc>0);
near(exCounter.th[0]-exCounter.tc[0],50);
near(exCounter.th.at(-1)-exCounter.tc.at(-1),20);
near(exCounter.tc.at(-1),20);
near(exCounter.ch*(exCounter.th[0]-exCounter.th.at(-1)),exCounter.q);
near(exCounter.cc*(exCounter.tc[0]-exCounter.tc.at(-1)),exCounter.q);

const exBalanced=transfer.exchanger(35,35,3,2,"counter");
assert(exBalanced.valid);
near(exBalanced.cc,2);
near(exBalanced.th[0]-exBalanced.tc[0],35);
near(exBalanced.th.at(-1)-exBalanced.tc.at(-1),35);

const exParallel=transfer.exchanger(50,20,3,5,"parallel");
assert(exParallel.valid&&exParallel.cc>0);
near(exParallel.th[0]-exParallel.tc[0],50);
near(exParallel.th.at(-1)-exParallel.tc.at(-1),20);
near(exParallel.tc[0],20);
near(exParallel.ch*(exParallel.th[0]-exParallel.th.at(-1)),exParallel.q);
near(exParallel.cc*(exParallel.tc.at(-1)-exParallel.tc[0]),exParallel.q);

assert(!transfer.exchanger(20,50,3,5,"parallel").valid);
assert(!transfer.exchanger(35,35,3,5,"parallel").valid);
assert(!transfer.exchanger(50,20,3,2,"parallel").valid);
assert(!transfer.exchanger(50,20,3,5,"counter").valid);
console.log("PASS transfer.js pipe velocity profile and exchanger counter/parallel balances");
