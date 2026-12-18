"""Independent numerical comparisons for the 27 lessons and main experiments.
Requires Node, Python, scipy, numpy, FiPy and fluids. No network calls.
"""
import json
import sys
import subprocess
from pathlib import Path

import fipy as fp
import fluids
import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq, linprog
from scipy.linalg import solve, lstsq

root = Path(__file__).parent
fixtures = json.loads(subprocess.check_output(["node", "-e", """
const lessons=require('./lessons.js'), practice=require('./practice.js');
const {tank,membrane,reactor}=require('./models.js');
const study=lessons.map(l=>{
  const guide=practice[l.id], basic=l.fields.map(f=>f[5]); basic[0]=l.check;
  const conditions=[basic, guide.extra[0], ...guide.compare.map(row=>row.slice(1))];
  return [l.id, conditions.map(x=>[x,l.calc(...x)])];
});
const level=[[40,1,0,0],[68,.9,.035,1.8],[80,0,.005,0]].map(p=>tank(p));
const reaction=[10,25,60].map(T=>[T,reactor([1,T,.5])]);
const filter=[[2,360,1],[4,300,1],[.5,600,4]].map(x=>[x,membrane([1,...x])]);
console.log(JSON.stringify({study,level,reaction,filter}));
"""], cwd=root))


def heat_flux(d, k):
    dx = .001
    mesh = fp.Grid1D(nx=100+round(d), dx=dx)
    temp = fp.CellVariable(mesh=mesh, value=0.)
    cond = fp.CellVariable(mesh=mesh, value=np.where(mesh.cellCenters[0].value < .1, 1., k))
    temp.constrain(80, mesh.facesLeft)
    temp.constrain(20, mesh.facesRight)
    fp.DiffusionTerm(coeff=cond.harmonicFaceValue).solve(var=temp)
    flux = -float(temp.faceGrad[0, 0])
    return flux, 80-.1*flux, 60/flux


def diffuse(a, b, mm):
    mesh = fp.Grid1D(nx=80, dx=mm/80000)
    c = fp.CellVariable(mesh=mesh, value=0.)
    c.constrain(a, mesh.facesLeft)
    c.constrain(b, mesh.facesRight)
    fp.DiffusionTerm().solve(var=c)
    grad = float(c.faceGrad[0, 40])
    return -grad/1000, grad, -grad/500


def efficiency(phi, spherical):
    mesh = fp.Grid1D(nx=600, dx=1/600)
    c = fp.CellVariable(mesh=mesh, value=1.)
    c.constrain(1, mesh.facesRight)
    power = 2 if spherical else 0
    eq = fp.DiffusionTerm(coeff=mesh.faceCenters[0]**power) == fp.ImplicitSourceTerm(
        coeff=phi**2 * mesh.cellCenters[0]**power)
    eq.solve(var=c,solver=fp.LinearLUSolver(tolerance=1.e-13))
    weight = mesh.cellCenters[0].value**power
    return np.average(c.value, weights=weight)


def decay(time, tau):
    sol = solve_ivp(lambda t, c: -c/tau, (0, time), [1.], rtol=1e-10, atol=1e-12)
    assert sol.success
    return sol.y[0, -1]


def independent(key, a, b, c=None):
    if key == "split":
        d, bottom = solve([[1, 1], [.9, .1]], [b, a*b/100])
        return d, bottom, .9*d+.1*bottom
    if key == "recycle":
        feed, purge, recycle = solve([[1,0,-1],[b/100,1,0],[-(1-b/100)*a/100,0,1]], [100,100,0])
        return 100-purge, feed, purge
    if key == "gas":
        pa, pb = solve(c*np.eye(2), np.array([a/100, 1-a/100])*8.314*b)
        return pa, pb, pa+pb
    if key == "work":
        internal, received = solve([[1,-1],[0,1]], [b,-a])
        return internal, received, -received
    if key == "wall":
        return heat_flux(a, b)
    if key == "exchanger":
        mean = quad(lambda x: a*(b/a)**x, 0, 1)[0]
        return mean*c, mean, (a+b)/2
    if key == "drain":
        # Integrate dt/dsqrt(h); nonsingular all the way to an empty tank.
        time = lambda h: quad(lambda z: 2/(.6*(b/1000)**2*np.sqrt(19.62)), np.sqrt(h), np.sqrt(c))[0]
        end = time(0)
        h = 0 if a>=end else brentq(lambda h: time(h)-a, 0, c)
        return h, end, h*100/c
    if key == "heat":
        mesh = fp.Grid1D(nx=5, dx=b)
        t = fp.CellVariable(mesh=mesh, value=[0.,0.,1.,0.,0.])
        (fp.TransientTerm()==fp.ExplicitDiffusionTerm(coeff=c)).solve(var=t, dt=a)
        return t.value[1], a/(2*t.value[1]), t.value[2]
    if key == "pump":
        head = fluids.head_from_P(P=a*1e5, rho=1000.)
        water = head*9.80665*b/3600
        return 100*water/c, water, water*(100/c-1)
    if key == "vapor":
        residual = lambda t, p: np.log(p)+2696.04/(t+224.317)-13.8193
        return brentq(lambda p: residual(a,p), .001, 400), b, brentq(lambda t: residual(t,b), -19, 92)
    if key == "osmosis":
        pi = brentq(lambda p: p*1e5-a*8.314*b, 0, 5)
        return pi, c, c-pi
    if key == "rate":
        rates = np.array([4*a, 1])*b
        return *rates, rates.sum()
    if key == "enzyme":
        def rate(k):
            return brentq(lambda v: v*k-(12-v)*a,0,12)
        return rate(b+b*c), rate(b), b+b*c
    if key == "flash":
        z = np.array([b/100,1-b/100])
        def balance(f,p):
            k = np.array([100.,40.])/p
            return z@((k-1)/(1+f*(k-1)))
        dew, bubble = [brentq(lambda p: balance(f,p),40,100) for f in [1,0]]
        beta = 1 if a<=dew+1e-10 else 0 if a>=bubble-1e-10 else brentq(lambda f: balance(f,a),0,1)
        return 100*beta, dew, bubble
    if key == "friction":
        re = fluids.Reynolds(V=a,D=.01,rho=1000,mu=.001)
        fd = fluids.friction_factor(Re=re)
        return fluids.dP_from_K(K=fd*b/.01,rho=1000,V=a), fd, fluids.friction_factor(Re=re,Darcy=False)
    if key == "volume":
        pfr = quad(lambda x: b/(c*(1-x)),0,a/100)[0]
        stirred = brentq(lambda v: v*c*(1-a/100)-b*a/100,0,2500)
        return stirred, pfr, stirred-pfr
    if key == "diffusion":
        return diffuse(a,b,c)
    if key == "catalyst":
        sphere, slab = efficiency(a,True), efficiency(a,False)
        return 100*sphere,100*slab,sphere*b
    if key == "polymer":
        chains = 1+b-2*b*a/100
        return (1+b)/chains,2/(2-2*a/100),100*(1+b)*(1-a/100)/chains
    if key == "residence":
        r = decay(a,b)
        return 100*(1-r),100*r,r/b
    if key == "delay":
        return 100*(1-decay(max(a-b,0),c)),100*(1-decay(a,c)),b+c
    if key == "fit":
        x,y = np.arange(1.,5.), np.array([2.,4.,6.,a])
        k = lstsq(x[:,None],y)[0][0]
        return k,np.linalg.norm(x*k-y)**2,np.linalg.norm(x*b-y)**2
    if key == "maxwell":
        r = decay(a,c/b)
        return 10*b*r,c/b,r*100
    if key == "potential":
        free = -b*96485*.5+8.314*c*np.log(10.**a)
        e = -free/(b*96485)
        return e,.5,(e-.5)*1e3
    if key == "charge":
        q = np.array([a*c/100,a])
        return *(q*1e3/(b*96485)),a-q[0]
    if key == "yield":
        mass = 200*np.cumprod(np.array([a,b,c])/100)
        return mass[-1]/2, mass[-1], -np.diff(np.r_[200,mass]).sum()
    if key == "capacity":
        result = linprog([-1],A_ub=np.ones((3,1)),b_ub=[a,b,c])
        assert result.success
        q = result.x[0]
        return q, q*8, q*100/a
    raise KeyError(key)


tools = {
    **dict.fromkeys(["wall","diffusion","catalyst","heat"], "FiPy · 유한체적법"),
    **dict.fromkeys(["pump","friction"], "fluids · 유체역학"),
    **dict.fromkeys(["potential","rate","charge","yield"],"NumPy · 수지와 단위 환산"),
    **dict.fromkeys(["split","gas","work","recycle"], "SciPy · 연립방정식"),
    **dict.fromkeys(["drain","exchanger","volume"], "SciPy · 수치적분"),
    **dict.fromkeys(["residence","delay","maxwell"], "SciPy · 미분방정식"),
    "vapor":"SciPy · 증기압 방정식", "osmosis":"SciPy · 압력 평형",
    "enzyme":"SciPy · 속도식", "flash":"SciPy · 기액평형 방정식",
    "polymer":"NumPy · 작용기 수지", "capacity":"SciPy · 선형계획법", "fit":"SciPy · 최소제곱법"
}
benchmarks = {}
for key, cases in fixtures["study"]:
    examples = []
    for inputs, expected in cases:
        reference = independent(key, *np.asarray(inputs, dtype=float))
        examples.append([inputs, [float(f"{v:.10g}") for v in reference]])
        np.testing.assert_allclose(expected, reference, rtol=2e-5 if key=="catalyst" else 2e-8, atol=1e-8,err_msg=key)
    benchmarks[key] = [tools[key], *examples[-2:]]
    print(key,"OK",flush=True)

for data in fixtures["level"]:
    t,h,_,q,out,spill,volume = np.array(data).T
    np.testing.assert_allclose(np.diff(10*h+volume), (q-out)[:-1]*np.diff(t),atol=1e-9)
    np.testing.assert_allclose(out,4*np.sqrt(h/40))
for temp, data in fixtures["reaction"]:
    t,x,y,k = np.array(data).T
    rate = .5*np.exp(-42000/8.314*(1/(273.15+temp)-1/298.15))
    sol = solve_ivp(lambda t,a:-rate*a,[0,t[-1]],[1.],t_eval=t,rtol=1e-10,atol=1e-12)
    np.testing.assert_allclose(100*(1-sol.y[0]),y,atol=1e-8)
    np.testing.assert_allclose(x,(100-x)*rate*t,atol=1e-8)
for (area,feed,resistance), data in fixtures["filter"]:
    for p,qp,qr,j,conc in data:
        q = solve([[1,1],[.001*1e13*resistance/area/3.6e6,0]],[feed,p*1e5])
        np.testing.assert_allclose(q,[qp,qr],atol=1e-8)
        np.testing.assert_allclose([qp,feed],[j*area,conc*qr])
print("PASS: 27 x 4 conditions x 3 outputs and three main experiments")


target = root/"benchmarks.js"
if "--write" in sys.argv:
    target.write_text("// Generated by validate_models.py --write\nconst benchmarks="
                      + json.dumps(benchmarks, ensure_ascii=False, allow_nan=False, indent=1) + ";\n")
else:
    saved = json.loads(target.read_text().split("const benchmarks=")[1].strip().removesuffix(";"))
    assert set(saved) == set(benchmarks)
    for key, (name, *examples) in benchmarks.items():
        assert name == saved[key][0]
        for (x, result), (old_x, old_result) in zip(examples, saved[key][1:], strict=True):
            assert x == old_x
            np.testing.assert_allclose(result, old_result, rtol=1.e-7, atol=1.e-8)
    print("PASS: embedded reference tables match solver outputs")
