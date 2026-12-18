"""Independent McCabe–Thiele stage count with SciPy root finding for the pinch.

Writes JSON cases for distill-test.cjs. Same assumptions: constant alpha,
constant molar overflow, total condenser, reboiler as last stage.
"""
import json
import sys
import numpy as np
from scipy.optimize import brentq


def solve(alpha, z, q, xD, xB, R):
    eq = lambda x: alpha * x / (1 + (alpha - 1) * x)
    inv = lambda y: y / (alpha - (alpha - 1) * y)
    if abs(q - 1) < 1e-12:
        xp = z
    else:
        qline = lambda x: q / (q - 1) * x - z / (q - 1)
        xp = brentq(lambda x: eq(x) - qline(x), 1e-12, 1 - 1e-12, xtol=1e-15)
    yp = eq(xp)
    Rmin = (xD - yp) / (yp - xp)
    # Operating lines meet on the q-line.
    if abs(q - 1) < 1e-12:
        xq = z
    else:
        xq = np.linalg.solve([[R / (R + 1), -1], [q / (q - 1), -1]], [-xD / (R + 1), z / (q - 1)])[0]
    yq = R / (R + 1) * xq + xD / (R + 1)
    y, xprev, feed = xD, xD, None
    for n in range(1, 61):
        x = inv(y)
        if feed is None and x <= xq:
            feed = n
        if x <= xB:
            return dict(N=n - 1 + (xprev - xB) / (xprev - x), feed=feed, Rmin=Rmin)
        xprev = x
        y = R / (R + 1) * x + xD / (R + 1) if x > xq else xB + (yq - xB) / (xq - xB) * (x - xB)
    raise RuntimeError("pinched")


cases = []
for alpha in (1.8, 2.5, 4.0):
    for q in (0.0, 0.5, 1.0, 1.3):
        for f in (1.3, 2.0, 4.0):
            base = dict(alpha=alpha, z=0.45, q=q, xD=0.96, xB=0.04, F=100)
            Rmin = solve(**{k: base[k] for k in ("alpha", "z", "q", "xD", "xB")}, R=50)["Rmin"]
            inp = dict(base, R=f * Rmin)
            out = solve(**{k: inp[k] for k in ("alpha", "z", "q", "xD", "xB", "R")})
            cases.append(dict(input=inp, **out))
json.dump(cases, open(sys.argv[1], "w"))
print("cases", len(cases))
