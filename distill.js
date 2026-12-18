// McCabe–Thiele design of a binary distillation column.
// Assumptions: constant relative volatility alpha, constant molar overflow,
// total condenser, partial reboiler counted as the last equilibrium stage.
// All compositions are mole fractions of the light component.
const Distill = (() => {
  const eq = (x, a) => a * x / (1 + (a - 1) * x);
  const eqInv = (y, a) => y / (a - (a - 1) * y);

  // Where the q-line meets a line y = m x + c (q = 1 is the vertical line x = z).
  function qMeet(q, z, m, c) {
    if (Math.abs(q - 1) < 1e-12) return [z, m * z + c];
    const s = q / (q - 1), k = -z / (q - 1);
    const x = (c - k) / (s - m);
    return [x, m * x + c];
  }

  // Pinch point: the q-line meets the equilibrium curve.
  function pinch(q, z, a) {
    if (Math.abs(q - 1) < 1e-12) return [z, eq(z, a)];
    if (Math.abs(q) < 1e-12) return [eqInv(z, a), z];
    const s = q / (q - 1), k = -z / (q - 1);
    let lo = 1e-12, hi = 1 - 1e-12;
    const f = x => eq(x, a) - (s * x + k);
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid;
    }
    const x = (lo + hi) / 2;
    return [x, eq(x, a)];
  }

  function design({ alpha = 2.5, z = 0.5, q = 1, xD = 0.95, xB = 0.05, R = 2, F = 100, maxStages = 60 } = {}) {
    if (!(xB < z && z < xD)) throw new Error("need xB < z < xD");
    const D = F * (z - xB) / (xD - xB), B = F - D;
    const L = R * D, V = (R + 1) * D, Ls = L + q * F, Vs = V - (1 - q) * F;
    const [xp, yp] = pinch(q, z, alpha);
    const Rmin = (xD - yp) / (yp - xp);
    const Nmin = Math.log((xD / (1 - xD)) * ((1 - xB) / xB)) / Math.log(alpha);
    const m = R / (R + 1), c = xD / (R + 1);
    const [xq, yq] = qMeet(q, z, m, c);
    const slope = (yq - xB) / (xq - xB);
    const rect = x => m * x + c;
    const strip = x => xB + slope * (x - xB);
    const opLine = x => (x > xq ? rect(x) : strip(x));

    const stages = [];
    let y = xD, xPrev = xD, feedStage = null, N = null;
    const pinched = R <= Rmin * (1 + 1e-9);
    for (let n = 1; n <= maxStages; n++) {
      const x = eqInv(y, alpha);
      const section = feedStage === null ? "rectifying" : "stripping";
      stages.push({ n, x, y, section });
      if (feedStage === null && x <= xq) {
        feedStage = n;
        stages[n - 1].section = "feed";
      }
      if (x <= xB) {
        N = n - 1 + (xPrev - xB) / (xPrev - x);
        break;
      }
      xPrev = x;
      y = opLine(x);
    }
    // Staircase vertices for plotting: (xD,xD) → (x1,y1) → (x1,y2) → …
    const stairs = [[xD, xD]];
    stages.forEach((s, i) => {
      stairs.push([s.x, s.y]);
      if (i < stages.length - 1) stairs.push([s.x, stages[i + 1].y]);
    });
    return {
      alpha, z, q, xD, xB, R, F, D, B, L, V, Ls, Vs, Rmin, Nmin, xq, yq,
      pinched: pinched || N === null, N, stagesNeeded: N === null ? null : Math.ceil(N - 1e-9),
      feedStage, stages, stairs, rect, strip, eq: x => eq(x, alpha)
    };
  }

  return { eq, eqInv, pinch, design };
})();
if (typeof module !== "undefined") module.exports = Distill;
