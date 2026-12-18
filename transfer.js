"use strict";
// Numerical transport models for F3 (circular pipe laminar velocity profile)
// and F4 (counterflow/parallel-flow heat exchanger temperature profiles).
const transferField = (() => {
  const RHO = 1000, MU = 0.001, D = 0.01, R = D / 2, TC_IN = 20;
  let exchangerMode = "counter";

  // Solve (1/r) d/dr (r du/dr) = (1/mu) dP/dx on r in [0, R]
  // with du/dr(0) = 0 (L'Hopital: 2 u''(0) = rhs) and u(R) = 0.
  function solvePipe(uAvg, length, n = 40) {
    const dp = 32 * MU * length * uAvg / (D * D);
    const rhs = -(dp / length) / MU; // (1/mu) * dP/dx < 0
    const dr = R / n;
    const dr2 = dr * dr;
    const a = new Float64Array(n + 1);
    const b = new Float64Array(n + 1);
    const c = new Float64Array(n + 1);
    const d = new Float64Array(n + 1);

    // Centerline r = 0: 4*(u[1] - u[0]) / dr^2 = rhs
    b[0] = -4 / dr2;
    c[0] = 4 / dr2;
    d[0] = rhs;

    // Interior nodes i = 1..n-1: conservative finite-volume discretization
    for (let i = 1; i < n; i++) {
      const ri = i * dr;
      const rMinus = (i - 0.5) * dr;
      const rPlus = (i + 0.5) * dr;
      const denom = ri * dr2;
      a[i] = rMinus / denom;
      b[i] = -(rMinus + rPlus) / denom;
      c[i] = rPlus / denom;
      d[i] = rhs;
    }

    // Wall r = R: no-slip u[n] = 0
    b[n] = 1;
    d[n] = 0;

    // Thomas tridiagonal elimination
    const cp = new Float64Array(n + 1);
    const dpVec = new Float64Array(n + 1);
    cp[0] = c[0] / b[0];
    dpVec[0] = d[0] / b[0];
    for (let i = 1; i <= n; i++) {
      const m = b[i] - a[i] * cp[i - 1];
      cp[i] = c[i] / m;
      dpVec[i] = (d[i] - a[i] * dpVec[i - 1]) / m;
    }
    const u = new Float64Array(n + 1);
    u[n] = dpVec[n];
    for (let i = n - 1; i >= 0; i--) {
      u[i] = dpVec[i] - cp[i] * u[i + 1];
    }

    const r = new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) r[i] = i * dr;

    // Cross-sectional area-averaged velocity: (2/R^2) * integral_0^R u(r) r dr
    let areaInt = 0;
    for (let i = 0; i < n; i++) {
      areaInt += 0.5 * (u[i] * r[i] + u[i + 1] * r[i + 1]) * dr;
    }
    const uMean = (2 / (R * R)) * areaInt;
    const re = RHO * uAvg * D / MU;
    const uMax = u[0];

    function sample(rFrac) {
      const s = Math.min(1, Math.max(0, Math.abs(rFrac))) * n;
      const i = Math.min(n - 1, Math.floor(s));
      const t = s - i;
      return (1 - t) * u[i] + t * u[i + 1];
    }

    return { r, u, n, R, dp, re, uAvg, uMax, uMean, sample };
  }

  // Pipe particle advection state (deterministic PRNG, paused when flowBar pauses)
  let pipeModel = null, pipePath = null, pipeParticles = [], pipeSeed = 41;
  const PIPE_BOX = [76, 62, 428, 66]; // [x, y, width, height] inside pipe cross-section

  function rand() {
    pipeSeed = (1664525 * pipeSeed + 1013904223) >>> 0;
    return pipeSeed / 4294967296;
  }

  function bindPipe(host, profile) {
    if (!profile) {
      pipeModel = null;
      pipePath = null;
      return;
    }
    if (!pipeParticles.length) {
      pipeSeed = 41;
      pipeParticles = Array.from({ length: 68 }, (_, i) => {
        // Spread radially across [-0.92, 0.92] so centerline-to-wall shear is clear
        const rSigned = -0.92 + 1.84 * ((i + 0.5) / 68);
        return [rand(), rSigned];
      });
    }
    pipeModel = profile;
    pipePath = host ? host.querySelector("#pipeTracks") : null;
  }

  function drawPipe(dt) {
    if (!pipeModel || !pipePath) return;
    const [X, Y, W, H] = PIPE_BOX;
    const halfH = H / 2;
    const cy = Y + halfH;
    // Visual speed scale: normalized widths per second proportional to physical u(r) (m/s)
    const speedScale = 1.65;
    let d = "";
    const f = x => x.toFixed(2);
    for (const p of pipeParticles) {
      const uLocal = pipeModel.sample(p[1]);
      if (dt > 0) {
        p[0] = (p[0] + uLocal * speedScale * dt) % 1;
      }
      const xHead = X + W * p[0];
      const streak = Math.max(2.5, Math.min(26, uLocal * 62));
      const xTail = Math.max(X, xHead - streak);
      const y = cy + halfH * p[1];
      d += `M${f(xTail)} ${f(y)}L${f(xHead)} ${f(y)}`;
    }
    pipePath.setAttribute("d", d);
  }

  // Heat exchanger energy balance & axial temperature profiles along x in [0, 1].
  // Reference assumption: cold fluid inlet temperature TC_IN = 20 C.
  function exchanger(a, b, ua, ch = 2, mode = exchangerMode, steps = 24) {
    const equal = Math.abs(a - b) < 1e-12;
    const dTlm = equal ? a : (a - b) / Math.log(a / b);
    const q = ua * dTlm;
    const parallel = mode === "parallel";
    const cCrit = a > b ? ua / Math.log(a / b) : Infinity;

    let valid = true, reason = "", cc = null;
    if (parallel) {
      if (a <= b) {
        valid = false;
        reason = "co-current는 a > b 필요";
      } else {
        const invCc = (a - b) / q - 1 / ch;
        if (invCc <= 1e-12) {
          valid = false;
          reason = `co-current는 Cₕ > ${Number(cCrit.toPrecision(3))} kW/K 필요`;
        } else {
          cc = 1 / invCc;
        }
      }
    } else {
      const invCc = 1 / ch - (a - b) / q;
      if (invCc <= 1e-12) {
        valid = false;
        reason = `counter-current는 Cₕ < ${Number(cCrit.toPrecision(3))} kW/K 필요`;
      } else {
        cc = 1 / invCc;
      }
    }

    const xs = [], th = [], tc = [];
    let tMin = Infinity, tMax = -Infinity;
    if (valid) {
      for (let i = 0; i <= steps; i++) {
        const x = i / steps;
        const dt = equal ? a : a * (b / a) ** x;
        let tCold;
        if (parallel) {
          tCold = TC_IN + (q / cc) * (a - dt) / (a - b);
        } else if (equal) {
          tCold = TC_IN + (q / cc) * (1 - x);
        } else {
          tCold = TC_IN + (q / cc) * (dt - b) / (a - b);
        }
        const tHot = tCold + dt;
        xs.push(x);
        th.push(tHot);
        tc.push(tCold);
        if (tCold < tMin) tMin = tCold;
        if (tHot > tMax) tMax = tHot;
      }
    }
    return {
      mode, parallel, valid, reason, a, b, ua, ch, cc, q, dTlm, cCrit,
      tcIn: TC_IN, xs, th, tc, tMin, tMax
    };
  }

  return {
    solvePipe, bindPipe, drawPipe, exchanger,
    get mode() { return exchangerMode; },
    set mode(v) { exchangerMode = v === "parallel" ? "parallel" : "counter"; }
  };
})();
if (typeof module !== "undefined") module.exports = transferField;
