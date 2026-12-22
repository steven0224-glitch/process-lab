"""Independent numerical comparisons for the lessons and main experiments.
Requires Node, Python, scipy, numpy, FiPy and fluids. No network calls.
"""
import json
import sys
import subprocess
from pathlib import Path

import fipy as fp
import fluids
import numpy as np
import skfem
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq, linprog
from scipy.linalg import solve, lstsq

root = Path(__file__).parent
fixtures = json.loads(subprocess.check_output(["node", "-e", """
const lessons=require('./lessons.js'), practice=require('./practice.js');
const transfer=require('./transfer.js');
const {tank,membrane,reactor}=require('./models.js');
const study=lessons.map(l=>{
  const guide=practice[l.id], basic=l.fields.map(f=>f[5]); basic[0]=l.check;
  const conditions=[basic, guide.extra[0], ...guide.compare.map(row=>row.slice(1))];
  return [l.id, conditions.map(x=>[x,l.calc(...x)])];
});
const pipeProfiles=[[.05,10],[.1,10],[.15,10],[.2,20]].map(([u,l])=>{
  const p=transfer.solvePipe(u,l);
  return {u,l,r:Array.from(p.r),vel:Array.from(p.u),uMax:p.uMax,uMean:p.uMean,re:p.re,dp:p.dp};
});
const exchangerProfiles=[
  [50,20,3,2,"counter"],[35,35,3,2,"counter"],[60,15,4,2,"counter"],
  [50,20,3,5,"parallel"],[60,15,4,5,"parallel"]
].map(args=>transfer.exchanger(...args));
const level=[[40,1,0,0],[68,.9,.035,1.8],[80,0,.005,0]].map(p=>tank(p));
const reaction=[10,25,60].map(T=>[T,reactor([1,T,.5])]);
const filter=[[2,360,1],[4,300,1],[.5,600,4]].map(x=>[x,membrane([1,...x])]);
console.log(JSON.stringify({study,level,reaction,filter,pipeProfiles,exchangerProfiles}));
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


def independent(key, a, b, c=None, d=None):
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
        q = mean*c
        if d is not None:
            inv_cc = 1/d - (a-b)/q
            if inv_cc > 1e-12:
                cc = 1/inv_cc
                tc0 = 20.0 + q/cc
                sol = solve_ivp(lambda x, y: [-c/d*(y[0]-y[1]), -c/cc*(y[0]-y[1])],
                                (0, 1), [tc0 + a, tc0], rtol=1e-10, atol=1e-12)
                assert sol.success
                np.testing.assert_allclose(sol.y[1, -1], 20.0, rtol=1e-8, atol=1e-8)
                np.testing.assert_allclose(sol.y[0, -1] - sol.y[1, -1], b, rtol=1e-8, atol=1e-8)
                np.testing.assert_allclose(d*(sol.y[0, 0] - sol.y[0, -1]), q, rtol=1e-8, atol=1e-8)
        return q, mean, (a+b)/2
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
        dp = fluids.dP_from_K(K=fd*b/.01,rho=1000,V=a)
        R = 0.005
        mesh = skfem.MeshLine(np.linspace(0., R, 41))
        basis = skfem.Basis(mesh, skfem.ElementLineP2())
        @skfem.BilinearForm
        def visc(u, v, w):
            return w.x[0] * u.grad[0] * v.grad[0]
        @skfem.LinearForm
        def drive(v, w):
            return (dp / (b * 0.001)) * w.x[0] * v
        A = visc.assemble(basis)
        rhs = drive.assemble(basis)
        wall = basis.get_dofs(lambda x: np.isclose(x[0], R))
        u_fem = skfem.solve(*skfem.condense(A, rhs, D=wall))
        r_dof = basis.doflocs[0]
        np.testing.assert_allclose(u_fem, 2*a*(1 - (r_dof/R)**2), rtol=1e-10, atol=1e-12)
        return dp, fd, fluids.friction_factor(Re=re,Darcy=False)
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
    if key == "equilibrium":
        K = np.exp(-b*1000/8.314*(1/a-1/400))
        e = brentq(lambda e: 4*e*e*c/(1-e*e)-K, 0, 1-1e-15)
        return 100*e, K, 100*2*e/(1+e)
    if key == "azeotrope":
        x = np.array([a/100, 1-a/100])
        gamma = np.exp(b*x[::-1]**2)
        psat = np.array([100., c])
        p = brentq(lambda p: (x*gamma*psat/p).sum()-1, 1e-6, 1e4)
        y = x*gamma*psat/p
        return p, 100*y[0], (y[0]/x[0])/(y[1]/x[1]) if 0<a<100 else gamma[0]*psat[0]/(gamma[1]*psat[1])
    if key == "stoich":
        # Largest extent that keeps every amount non-negative.
        top = linprog([-1], A_ub=[[3], [1]], b_ub=[a, b]).x[0]
        extent = top*c/100
        return 2*extent, 2*top, b-extent
    if key == "henry":
        # Integrate d ln k/dT = -2400/T^2 from 25 C.
        lnk = quad(lambda T: -2400/T**2, 298.15, b+273.15, epsabs=1e-13)[0]
        conc = 33*np.exp(lnk)*a
        return conc, conc*c*44.01/1000, conc*c/1000*8.314462618*298.15/100
    if key == "precip":
        ag, cl = b*100/(100+c), a*c/(100+c)
        s = brentq(lambda s: (ag-s)*(cl-s)-180, 0, min(ag, cl), xtol=1e-13) if ag*cl > 180 else 0.
        return ag*cl/180, ag-s, 100*s/ag
    if key == "affinity":
        ratio = (a*b/100)/1750
        head = 20*ratio**2
        flow = c*ratio
        return flow/3600*998*9.80665*head/.75/1000, flow, head
    if key == "settling":
        d, mu = a*1e-6, c*1e-3
        # Force balance on the sphere: buoyant weight against 3 pi mu d u.
        u = brentq(lambda u: b*9.80665*np.pi*d**3/6-3*np.pi*mu*d*u, 0, 1, xtol=1e-18, rtol=1e-14)
        return 1000*u, fluids.Reynolds(V=u, D=d, rho=1000., mu=mu), 1/u/60
    if key == "speed":
        m, beta = b/1000, b/1000/(2*8.314462618*a)
        # Moments of the Maxwell-Boltzmann distribution, in units of the most probable speed.
        weight = lambda p: quad(lambda x: x**p*np.exp(-x*x), 0, np.inf, epsabs=1e-13)[0]
        mean = weight(3)/weight(2)/np.sqrt(beta)
        flux = lambda M: np.sqrt(8*8.314462618*a/(np.pi*M/1000))/4
        return np.sqrt(weight(4)/weight(2)/beta), mean, flux(b)/flux(c)
    if key == "haldane":
        rate = lambda s: 10*s/(b+s+s*s/c)
        slope = lambda s: (b+s+s*s/c)-s*(1+2*s/c)
        best = brentq(slope, 1e-9, 1e3, xtol=1e-12, rtol=1e-14)
        return rate(a), rate(best), best
    if key == "mixheat":
        x = a/100
        # Partial molar property from the total enthalpy n B x1 x2 by complex-step differentiation.
        total = lambda n1, n2: b*n1*n2/(n1+n2)
        return total(x, 1-x), -1000*total(x, 1-x)/c, (total(x+1e-20j, 1-x)).imag/1e-20
    if key == "virial":
        RT, y, Bij = 83.14462618*200, np.array([a_/100 for a_ in (b, 100-b)]), np.array([[-35.2, c], [c, -105.]])
        # ln phi_i = P/RT (2 sum_j y_j B_ij - B_mix)
        ln = a/RT*(2*Bij@y-y@Bij@y)
        phi = np.exp(ln)
        return phi[0], phi[1], y[0]*phi[0]*a
    if key == "nucleus":
        gv = 1.16e9*a/1337
        energy = lambda r: 4*np.pi*r*r*b-4/3*np.pi*r**3*gv
        r = brentq(lambda r: 2*b/r-gv, 1e-11, 1e-6, xtol=1e-22, rtol=1e-14)
        # Spherical cap volume relative to the full sphere.
        t = np.radians(c)
        cap = quad(lambda z: np.pi*(1-z*z), np.cos(t), 1, epsabs=1e-14)[0]/(4/3*np.pi)
        return r*1e9, energy(r)*1e19, energy(r)*cap*1e19
    if key == "msmpr":
        size = a*b
        mass = lambda lo: quad(lambda z: z**3*np.exp(-z), lo, np.inf, epsabs=1e-14)[0]
        peak = brentq(lambda z: 3*z*z-z**3, 1, 10, xtol=1e-13)
        number = quad(lambda z: z*np.exp(-z), 0, np.inf, epsabs=1e-13)[0]
        return peak*size, number*size, 100*mass(c/size)/mass(0)
    if key == "zone":
        # Solute balance on the moving zone: dC_L/dz = C0 - k C_L, starting from C0.
        liquid = solve_ivp(lambda z, y: c-b*y, [0, max(a, 1e-9)], [c], method="DOP853", rtol=1e-12, atol=1e-11).y[0, -1]
        return b*liquid, liquid, 100*(1-b*liquid/c)
    if key == "immob":
        transfer = lambda s: a*1e-3*(b-s)
        surface = brentq(lambda s: transfer(s)-c*s/(2+s), 0, b, xtol=1e-14, rtol=1e-14)
        return surface, transfer(surface), 100*transfer(surface)/(c*b/(2+b))
    if key == "sterile":
        lnk = np.log(2.54)+quad(lambda t: 283000/8.314462618/t**2, 394.15, a+273.15, epsabs=1e-13)[0]
        logs = np.log(b)+6*np.log(10)+c*np.log(10)+3*np.log(10)
        return logs/np.exp(lnk), logs, np.exp(lnk)
    if key == "scaleup":
        d1, d2 = c/100, a*c/100
        # Power number 5; volume scales with the cube of the diameter.
        pv = lambda N, D: 5*1000*(N/60)**3*D**5/D**3
        same = brentq(lambda N: pv(N, d2)-pv(b, d1), 1e-3, 1e4, xtol=1e-11, rtol=1e-14)
        return same, b*d1/d2, np.pi*same/60*d2
    if key == "vdw":
        # Scan for the pressure whose molar-volume cubic has the given volume as a root.
        v, RT = a/c, 8.314462618e-2*b
        cubic = lambda p: np.polyval([p, -(p*.04267+RT), 3.64, -3.64*.04267], v)
        p = brentq(cubic, 0, 1e4, xtol=1e-12, rtol=1e-14)
        return p, RT/v, p*v/RT
    if key == "calor":
        final = brentq(lambda t: .385*a*(t-b)+(4.184*c+50)*(t-25), 25, b, xtol=1e-13, rtol=1e-14)
        return final-25, .385*a*(b-final)/1000, final
    if key == "couette":
        mu, h, grad = .1, b/1000, 1000*c
        # Integrate mu u'' = dP/dx from the fixed plate; the wall slope follows from u(h) = U.
        slope = (a-grad*h*h/(2*mu))/h
        flow = quad(lambda y: slope*y+grad*y*y/(2*mu), 0, h, epsabs=1e-16)[0]
        stop = brentq(lambda g: quad(lambda y: (a-g*h*h/(2*mu))/h*y+g*y*y/(2*mu), 0, h, epsabs=1e-16)[0], 0, 1e7, xtol=1e-6)
        return 1000*flow, mu*slope+grad*h, stop/1000
    if key == "steam":
        water = np.exp(16.3872-3885.7/(a+230.17))
        # Clausius-Clapeyron from the normal boiling point with a Trouton entropy.
        boil = b+273.15
        oil = 101.325*np.exp(quad(lambda t: 88*boil/8.314462618/t**2, boil, a+273.15, epsabs=1e-13)[0])
        grams = np.array([water*18.015, oil*c])
        return water+oil, 100*grams[1]/grams.sum(), grams[0]/grams[1]
    if key == "rubber":
        G = 950/b*8.314462618*c/1000
        # Slope of the affine free energy G/2 (s^2 + 2/s - 3).
        energy = lambda s: G/2*(s*s+2/s-3)
        stress = (energy(a+1e-20j)).imag/1e-20
        return stress, stress*a, G
    if key == "eis":
        omega = 2*np.pi*10**a
        z = 10+1/(1/b+1j*omega*c*1e-6)
        return z.real, -z.imag, 1/(2*np.pi*b*c*1e-6)
    if key == "wlf":
        # Free volume form: shift from the ratio of free volumes, integrated over temperature.
        shift = quad(lambda x: -b*c/(c+x)**2, 0, a, epsabs=1e-13)[0]
        return shift, 100*10**shift, 12+shift
    if key == "npsh":
        # Height of the liquid column whose top just boils, minus the lift and the losses.
        psat = brentq(lambda p: 3885.70/(16.3872-np.log(p))-230.170-a, 1e-3, 200, xtol=1e-13)
        head = brentq(lambda h: psat*1e3+983*9.80665*h-101325, -50, 50, xtol=1e-13)
        return head-b-c, 3., psat
    if key == "cop":
        # Entropy and energy balances: Qc/Tc = Qh/Th, Qh = Qc + W.
        tc, th = a+273.15, b+273.15
        _, w = solve([[1/th, 0], [1, -1]], [10/tc, 10])
        return 10/w, 10/(w*100/c), w*100/c
    if key == "absorber":
        # Integrate dy/(y - y*) up the tower with the operating line; y scaled by the inlet.
        out = 1-a/100
        ntu = quad(lambda y: 1/(y-(y-out)/b), out, 1, epsabs=1e-12, epsrel=1e-12, limit=200)[0]
        far = quad(lambda y: 1/y, out, 1, epsabs=1e-12, epsrel=1e-12, limit=200)[0]
        return ntu, far, ntu*c
    if key == "adiabatic":
        from scipy.constants import R as gas
        x = a/100
        rate = lambda T: .1*np.exp(-60000/gas*(1/T-1/300))
        # Solve the coupled steady balances for the space time that leaves 1 - x behind.
        temp = brentq(lambda T: (T-b)-c*x, b-1, b+101, xtol=1e-13)
        tau = lambda T: brentq(lambda t: 1/(1+rate(T)*t)-(1-x), 0, 1e6, xtol=1e-13, rtol=1e-14)
        return tau(temp), tau(b), temp
    if key == "npv":
        years = np.arange(1, int(c)+1)
        value = lambda r: (b*(1+r)**-years).sum()-120
        return value(a/100), 120/b, 100*brentq(value, -.9, 1, xtol=1e-14)
    if key == "column":
        # Stage count with the pinch from brentq and operating lines from a linear solve.
        z, xd, xb = c/100, .95, .05
        vapor = lambda x: a*x/(1+(a-1)*x)
        rmin = brentq(lambda r: r/(r+1)*z+xd/(r+1)-vapor(z), 1e-9, 1e3, xtol=1e-14)
        r = b*rmin
        (rm, rc) = np.linalg.solve([[xd, 1], [0, 1]], [xd, xd/(r+1)])
        (sm, sc) = np.linalg.solve([[z, 1], [xb, 1]], [rm*z+rc, xb])
        y, last, n = xd, xd, 0
        while True:
            x = brentq(lambda s: vapor(s)-y, 0, 1, xtol=1e-15)
            if x <= xb:
                break
            last, n = x, n+1
            y = rm*x+rc if x > z else sm*x+sc
        nmin = quad(lambda t: 1/np.log(a), np.log(xb/(1-xb)), np.log(xd/(1-xd)))[0]
        return nmin, n+(last-xb)/(last-x), rmin
    if key == "stability":
        loop = lambda w: (1+1/(1j*w*b))/(5j*w+1)*np.exp(-1j*w*c)
        ws = np.geomspace(1e-4, 1e3, 20000)
        phase = np.unwrap(np.angle(loop(ws)))
        i = int(np.argmax(phase <= -np.pi))
        # Phase near ws[i-1] without wrapping: add the small angle step from that grid point.
        w = brentq(lambda w: phase[i-1]+np.angle(loop(w)/loop(ws[i-1]))+np.pi, ws[i-1], ws[i])
        ku = 1/abs(loop(w))
        return ku/a, ku, 2*np.pi/w
    if key == "damping":
        rhs = lambda t, y: [y[1], (1-y[0]-2*a*b*y[1])/b**2]
        peak = lambda t, y: y[1]
        peak.direction = -1
        sol = solve_ivp(rhs, [0, max(c, 80*b)], [0., 0.], events=peak, dense_output=True, rtol=1e-12, atol=1e-14)
        first = sol.y_events[0][0][0] if len(sol.t_events[0]) else 1.
        os = max(0., first-1.)
        return 100*os, 100*os*os, 100*sol.sol(c)[0]
    if key == "lumped":
        lc = b/1000/6
        sol = solve_ivp(lambda t, T: -a/(7900*477*lc)*(T-20), [0, max(c, 1e-9)], [100.], rtol=1e-12, atol=1e-12)
        return sol.y[0][-1], a*lc/14.9, 7900*477*lc/a
    if key == "sweep":
        F, R, T, A = 96485., 8.314, 298.15, .07
        C, D, nu = b*1e-6, c*1e-6, a/1000
        return 1e6*.4463*F*A*C*np.sqrt(F*nu*D/(R*T)), 1e6*F*A*C*np.sqrt(D/np.pi), 1e4*np.sqrt(np.pi*D)
    if key == "buffer":
        Ka, Na, CT = 10**-b, .1*a/(50+a), c*50/(50+a)
        h = brentq(lambda h: h+Na-1e-14/h-CT*Ka/(Ka+h), 1e-16, 10, xtol=1e-30, rtol=1e-15)
        return -np.log10(h), 2303*(h+1e-14/h+CT*Ka*h/(Ka+h)**2), 100*Ka/(Ka+h)
    if key == "gravity":
        D, rho, mu, g = .05, 998.2, 1.002e-3, 9.80665
        f = lambda u: fluids.friction_factor(Re=rho*u*D/mu, eD=4.5e-5/D)
        u = brentq(lambda u: 2*g*a-(1+c+f(u)*b/D)*u*u, 1e-3, 50, xtol=1e-15)
        return u, 1000*u*np.pi*D*D/4, f(u)*b/D*u*u/(2*g)
    if key == "fourier":
        k = np.arange(400)
        terms = 4/((2*k+1)*np.pi)*np.sin((2*k+1)*np.pi/2)*np.exp(-((2*k+1)*np.pi)**2*b)
        # FTCS on the 11 nodes; FiPy's cell grid is not the same stencil, so use NumPy here.
        T = np.ones(11); T[0] = T[-1] = 0
        for _ in range(round(b/(c*.01))):
            T[1:-1] = T[1:-1]+c*np.diff(T, 2)
        return 100*terms[:int(a)].sum(), 100*T[5], 100*terms.sum()
    if key == "series":
        rhs = lambda t, y: [-b*y[0], b*y[0]-c*y[1], c*y[1]]
        sol = solve_ivp(rhs, [0, max(a, 1e-12)], [1., 0., 0.], rtol=1e-12, atol=1e-14)
        peak = lambda t, y: b*y[0]-c*y[1]
        top = solve_ivp(rhs, [0, 200], [1., 0., 0.], events=peak, rtol=1e-12, atol=1e-14).t_events[0][0]
        return 100*sol.y[1][-1], 100*sol.y[2][-1], top
    if key == "tanks":
        n = int(a)
        left = np.prod([1/(1+c*b/n)]*n)
        from scipy.stats import gamma
        return 100*(1-left), 100*(1-np.exp(-c*b)), gamma(n, scale=1/n).var()
    if key == "mixing":
        import sympy as sp
        p, chi, N = sp.symbols("p chi N", positive=True)
        G = p/N*sp.log(p)+(1-p)*sp.log(1-p)+chi*p*(1-p)
        sub = {p: a/100, chi: b, N: c}
        return float(G.subs(sub)), .5*(1+1/np.sqrt(c))**2, float(sp.diff(G, p, 2).subs(sub))
    if key == "carburize":
        from scipy.special import erf
        D = 2.3e-5*np.exp(-148000/(8.31446261815324*(b+273.15)))
        L = 2*np.sqrt(D*a*3600)
        z = brentq(lambda z: erf(z)-.6, 0, 2, xtol=1e-15)
        return 1.2-erf(c/1000/L), 1000*z*L, D*1e11
    if key == "lever":
        cl = np.interp(b, [183, 327], [61.9, 0]); ca = np.interp(b, [183, 327], [18.3, 0])
        wa, wl = solve([[1, 1], [ca, cl]], [1, a])
        return 100*min(1, max(0, wl)), cl, ca
    if key == "ergun":
        from fluids.packed_bed import Ergun
        dp, rho, mu, rp = b/1000, 998., 1e-3, 2500.
        weight = (1-c)*(rp-rho)*9.81
        umf = brentq(lambda v: Ergun(dp, c, v, rho, mu)-weight, 1e-9, 1, xtol=1e-16, rtol=1e-15)
        return Ergun(dp, c, a/1000, rho, mu)/1000, weight/1000, 1000*umf
    if key == "radical":
        kd, kp, kt = 8.5e-6, 833., 9.3e6
        R = brentq(lambda r: 2*c*kd*a-2*kt*r*r, 0, 1e-3, xtol=1e-25, rtol=1e-15)
        rp = kp*b*R
        sol = solve_ivp(lambda t, m: -kp*R*m, [0, 3600], [b], rtol=1e-12, atol=1e-14)
        return rp*60000, 2*rp/(2*c*kd*a), 100*(1-sol.y[0][-1]/b)
    if key == "mayo":
        f = a/100
        if f in (0, 1):
            return 100*f, 0., b*c
        # Chain-end fractions from the cross-propagation balance with k11 = k22 = 1.
        k12, k21 = 1/b, 1/c
        p1, p2 = solve([[k12*(1-f), -k21*f], [1, 1]], [0, 1])
        m1 = p1*f+p2*k21*f
        m2 = p1*k12*(1-f)+p2*(1-f)
        F = m1/(m1+m2)
        return 100*F, 100*(F-f), b*c
    if key == "chemostat":
        mu = lambda S: c*S/(1+S)
        if mu(b) <= a:
            return 0., 0., mu(b)
        S = brentq(lambda S: mu(S)-a, 0, b, xtol=1e-15, rtol=1e-15)
        return .5*(b-S), a*.5*(b-S), mu(b)
    if key == "monod":
        rhs = lambda t, y: [b*y[1]/(1+y[1])*y[0], -b*y[1]/(1+y[1])*y[0]/.5]
        sol = solve_ivp(rhs, [0, max(a, 1e-12)], [.1, c], rtol=1e-12, atol=1e-14)
        hit = lambda t, y: y[1]-.01*c
        hit.terminal = True
        t99 = solve_ivp(rhs, [0, 500], [.1, c], events=hit, rtol=1e-12, atol=1e-14).t_events[0][0]
        return sol.y[0][-1], max(0, sol.y[1][-1]), t99
    if key == "oxygen":
        need, cs = b*c, .25
        f = lambda C: a*(cs-C)-need
        C = brentq(f, 0, cs, xtol=1e-16) if f(0) > 0 else 0.
        return 100*C/cs, min(need, a*cs), need/(cs-.2*cs)
    if key == "blend":
        # Most probable weight distributions (Đ = 2), mixed and integrated numerically.
        w = lambda M, n: M/n**2*np.exp(-M/n)
        mix = lambda M: a/100*w(M, b)+(1-a/100)*w(M, c)
        top = 60*max(b, c)
        inv = sum(quad(lambda M: mix(M)/M, lo, hi, epsabs=0, epsrel=1e-13, limit=200)[0] for lo, hi in [(0, min(b, c)), (min(b, c), top)])
        mw = sum(quad(lambda M: mix(M)*M, lo, hi, epsabs=0, epsrel=1e-13, limit=200)[0] for lo, hi in [(0, min(b, c)), (min(b, c), top)])
        return 1/inv, mw, mw*inv
    if key == "glass":
        tg = 100-1e5/(a*1000)
        w = b/100
        tk = 1/np.dot([1-w, w], 1/np.array([tg+273.15, 188.15]))
        return tg, tk-273.15, 100-(tk-273.15)
    if key == "tafel":
        import scipy.constants as k
        f = k.physical_constants["Faraday constant"][0]/(k.R*298.15)
        h = a/1000
        return b*(np.exp(c*f*h)-np.exp(-(1-c)*f*h)), b*f*h, 1000/(c*f/np.log(10))
    if key == "limiting":
        import scipy.constants as k
        F = k.physical_constants["Faraday constant"][0]
        il = F*1e-9*b/(a*1e-6)
        return il/10, 1000*k.R*298.15/F*np.log(1-c/100), b*(1-c/100)
    if key == "capacity":
        result = linprog([-1],A_ub=np.ones((3,1)),b_ub=[a,b,c])
        assert result.success
        q = result.x[0]
        return q, q*8, q*100/a
    raise KeyError(key)


tools = {
    **dict.fromkeys(["wall","diffusion","catalyst","heat"], "FiPy · Finite volume method"),
    **dict.fromkeys(["pump","friction"], "fluids · Fluid mechanics"),
    **dict.fromkeys(["potential","rate","charge","yield"],"NumPy · Balance and unit conversion"),
    **dict.fromkeys(["split","gas","work","recycle"], "SciPy · Linear equations"),
    **dict.fromkeys(["drain","exchanger","volume"], "SciPy · Numerical integration"),
    **dict.fromkeys(["residence","delay","maxwell"], "SciPy · Differential equations"),
    "vapor":"SciPy · Vapor pressure equation", "osmosis":"SciPy · Pressure equilibrium",
    "enzyme":"SciPy · Rate equation", "flash":"SciPy · Vapor-liquid equilibrium",
    "polymer":"NumPy · Functional group balance",
    "equilibrium":"SciPy · Reaction equilibrium", "damping":"SciPy · Differential equations", "lumped":"SciPy · Differential equations", "sweep":"NumPy · SI unit recomputation", "buffer":"SciPy · Charge balance", "gravity":"fluids · Mechanical energy balance", "fourier":"NumPy · Series and FTCS", "series":"SciPy · Differential equations", "tanks":"SciPy · Gamma RTD", "mixing":"SymPy · Free energy derivative", "azeotrope":"SciPy · Activity coefficient VLE", "column":"SciPy · McCabe–Thiele stages", "npsh":"SciPy · Pressure balance", "stoich":"SciPy · Linear programming", "henry":"SciPy · van 't Hoff integral", "precip":"SciPy · Solubility root", "affinity":"NumPy · Hydraulic power", "settling":"SciPy · Force balance", "wlf":"SciPy · Free-volume integral", "vdw":"SciPy · Cubic equation of state", "speed":"SciPy · Maxwell–Boltzmann moments", "haldane":"SciPy · Rate maximum", "mixheat":"NumPy · Partial molar derivative", "virial":"NumPy · Virial mixture sum", "nucleus":"SciPy · Free energy maximum", "msmpr":"SciPy · Population integral", "zone":"SciPy · Differential equation", "immob":"SciPy · Surface balance root", "sterile":"SciPy · Arrhenius integral", "scaleup":"SciPy · Power per volume root", "calor":"SciPy · Energy balance", "couette":"SciPy · Velocity profile integral", "steam":"SciPy · Clausius–Clapeyron integral", "rubber":"NumPy · Free energy derivative", "eis":"NumPy · Complex impedance", "cop":"SciPy · Entropy balance", "absorber":"SciPy · Transfer-unit integral", "adiabatic":"SciPy · Coupled balances", "npv":"SciPy · Cash-flow sum", "stability":"NumPy · Frequency response", "capacity":"SciPy · Linear programming", "fit":"SciPy · Least squares",
    "carburize":"SciPy · Error function", "lever":"SciPy · Linear equations", "ergun":"fluids · Packed bed", "radical":"SciPy · Quasi-steady radicals", "mayo":"NumPy · Chain-end balance", "chemostat":"SciPy · Steady-state root", "monod":"SciPy · Differential equations", "oxygen":"SciPy · Steady-state root", "blend":"SciPy · Distribution moments", "glass":"NumPy · Fox equation", "tafel":"SciPy · Physical constants", "limiting":"SciPy · Physical constants"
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
# Cross-check JS transfer.js pipe profiles against analytical Poiseuille & fluids
max_pipe_err = 0.0
for prof in fixtures["pipeProfiles"]:
    r = np.array(prof["r"])
    u_js = np.array(prof["vel"])
    u_exact = 2 * prof["u"] * (1 - (r / 0.005) ** 2)
    max_pipe_err = max(max_pipe_err, float(np.max(np.abs(u_js - u_exact))))
    np.testing.assert_allclose(u_js, u_exact, rtol=1e-12, atol=1e-14)
    np.testing.assert_allclose(prof["uMax"], 2 * prof["u"], rtol=1e-12)
    np.testing.assert_allclose(prof["uMean"], prof["u"], rtol=2e-3)
# Cross-check JS transfer.js exchanger profiles against scipy.integrate.solve_ivp
max_ex_err = 0.0
max_bal_err = 0.0
for ex in fixtures["exchangerProfiles"]:
    assert ex["valid"]
    xs = np.array(ex["xs"])
    sign = 1.0 if ex["parallel"] else -1.0
    ua, ch, cc = ex["ua"], ex["ch"], ex["cc"]
    y0 = [ex["th"][0], ex["tc"][0]]
    sol = solve_ivp(lambda x, y: [-ua/ch*(y[0]-y[1]), sign*ua/cc*(y[0]-y[1])],
                    (0, 1), y0, t_eval=xs, rtol=1e-10, atol=1e-12)
    assert sol.success
    err = float(max(np.max(np.abs(sol.y[0] - ex["th"])), np.max(np.abs(sol.y[1] - ex["tc"]))))
    max_ex_err = max(max_ex_err, err)
    np.testing.assert_allclose(ex["th"], sol.y[0], rtol=1e-8, atol=1e-8)
    np.testing.assert_allclose(ex["tc"], sol.y[1], rtol=1e-8, atol=1e-8)
    qh = ch * (ex["th"][0] - ex["th"][-1])
    qc = cc * abs(ex["tc"][-1] - ex["tc"][0])
    max_bal_err = max(max_bal_err, abs(qh - ex["q"]), abs(qc - ex["q"]))
    np.testing.assert_allclose([qh, qc], [ex["q"], ex["q"]], rtol=1e-10, atol=1e-10)
print(f"PASS: transfer profiles (max pipe err={max_pipe_err:.2e} m/s, max exchanger ODE err={max_ex_err:.2e} K, max Q residual={max_bal_err:.2e} kW)")
print(f"PASS: {len(fixtures['study'])} x 4 conditions x 3 outputs and three main experiments")


def tracer_check():
    """Re-solve the residence-lesson tracer pulse with FiPy (implicit Euler,
    FiPy's Van Leer term, ports as cell sources) and compare F(theta) with
    the explicit SSP-RK2 solution stored in tracer.js. Same face fluxes."""
    import re
    sys.path.insert(0, str(root))
    import solve_tracer as st
    atlas = json.loads(re.search(r"const atlas=(\{.*\});", (root/"fields.js").read_text()).group(1))
    stored = json.loads((root/"tracer.js").read_text().split("const tracer=")[1].split(";\n")[0])
    fx, fy = st.mixer_fluxes(atlas)
    ny, nx, a = fx.shape[0], fy.shape[1], st.ASPECT
    mesh = fp.Grid2D(nx=nx, ny=ny, dx=1/nx, dy=a/ny)
    vx, vy = np.zeros(mesh.numberOfFaces), np.zeros(mesh.numberOfFaces)
    rows = (ny+1)*nx                                  # horizontal faces come first
    vy[nx:rows-nx] = fy[1:-1].ravel()*nx*a            # interior faces only;
    vx[rows:] = (fx*ny).ravel()                       # ports enter as sources
    vx[rows:][np.tile(np.r_[True, np.zeros(nx-1, bool), True], ny)] = 0
    velocity = fp.FaceVariable(mesh=mesh, rank=1, value=np.array([vx, vy]))
    cell = a/(nx*ny)
    inlet, outlet = np.zeros(nx*ny), np.zeros(nx*ny)
    inlet[::nx], outlet[nx-1::nx] = fx[:, 0]*a/cell, fx[:, -1]*a/cell
    c = fp.CellVariable(mesh=mesh, value=0., hasOld=True)
    source = fp.CellVariable(mesh=mesh, value=0.)
    equation = (fp.TransientTerm() + fp.VanLeerConvectionTerm(coeff=velocity)
                == fp.DiffusionTerm(coeff=1/st.PECLET) + source - fp.ImplicitSourceTerm(coeff=fp.CellVariable(mesh=mesh, value=outlet)))
    dt, left = .005, 0.
    for k in range(400):                              # theta = 0 ... 2
        source.value = inlet/st.PULSE if (k+.5)*dt < st.PULSE else 0*inlet
        c.updateOld()
        for sweep in range(3):
            equation.sweep(var=c, dt=dt)
        left += dt*float(outlet @ c.value)*cell/a
        if k+1 in (100, 200, 400):
            theta = (k+1)*dt
            ref = stored["out"][round(theta/stored["step"])]
            # Implicit Euler smears the steep first breakthrough; later values agree closely.
            assert abs(left-ref) < (.015 if theta < 1 else .005), (theta, left, ref)
            print(f"tracer theta={theta:g}: FiPy {left:.4f}, stored {ref:.4f}", flush=True)
    assert abs(left + float(c.value.sum())*cell/a - 1) < 1e-6


tracer_check()
print("PASS: residence tracer pulse agrees with an independent FiPy solution")


def laminar_check():
    """Laminar-flow reactor column of the reactor experiment against SciPy:
    segregated first order with E(t) = tau^2/(2t^3), t >= tau/2."""
    from scipy.special import exp1
    cases = [[tau, T, k] for tau in (.05, .5, 2, 10) for T in (10, 25, 60) for k in (.05, .5, 1)]
    values = json.loads(subprocess.check_output(["node", "-e", f"""
const {{reactor,laminar}}=require('./models.js');
console.log(JSON.stringify({json.dumps(cases)}.map(([tau,T,k])=>{{const r=reactor([tau,T,k])[Math.round(tau*20)];return [r[3],laminar(tau,r[3])]}})));
"""], cwd=root))
    for (tau, T, k25), (k, lfr) in zip(cases, values):
        a = k*tau/2
        tail = quad(lambda t: np.exp(-k*t)*tau**2/(2*t**3), tau/2, np.inf, epsabs=1e-13, limit=200)[0]
        np.testing.assert_allclose(lfr, 100*(1-tail), atol=1e-7)
        np.testing.assert_allclose(lfr, 100*(1-((1-a)*np.exp(-a)+a*a*exp1(a))), atol=1e-9)


laminar_check()
print("PASS: laminar-flow reactor matches SciPy quadrature and E1 closed form")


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
