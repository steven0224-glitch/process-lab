// Checks for distill.js: closed forms, mass balance, total-reflux limit, and an
// independent Python stage count passed in as JSON (see distill_check.py).
const assert = require("assert");
const D = require("./distill.js");

const base = { alpha: 2.5, z: 0.5, q: 1, xD: 0.95, xB: 0.05, F: 100 };
const r = D.design({ ...base, R: 2 });
// Rmin for q = 1: pinch at x = z, y = eq(z) = 1.25/1.75.
const yp = 2.5 * 0.5 / (1 + 1.5 * 0.5);
assert(Math.abs(r.Rmin - (0.95 - yp) / (yp - 0.5)) < 1e-12, "Rmin");
assert(Math.abs(r.Nmin - Math.log(19 * 19) / Math.log(2.5)) < 1e-12, "Nmin");
assert(Math.abs(r.D + r.B - 100) < 1e-9 && Math.abs(r.D * 0.95 + r.B * 0.05 - 50) < 1e-9, "mass balance");
assert(Math.abs(r.Ls - r.Vs - r.B) < 1e-9 && Math.abs(r.V - r.L - r.D) < 1e-9, "section balances");
// Staircase: x decreases stage by stage, every point lies on the equilibrium curve.
r.stages.forEach((s, i) => {
  assert(Math.abs(D.eq(s.x, 2.5) - s.y) < 1e-12, "on equilibrium curve " + i);
  if (i) assert(s.x < r.stages[i - 1].x, "monotone " + i);
});
assert(r.feedStage > 1 && r.feedStage < r.stages.length, "feed stage inside column");
// Total reflux: each stage divides x/(1−x) by alpha (the Fenske relation), so the
// whole-stage count matches Fenske; the fractional part uses linear x interpolation.
const tot = D.design({ ...base, R: 1e9 });
const ratio = x => x / (1 - x);
tot.stages.slice(1).forEach((s, i) =>
  assert(Math.abs(ratio(tot.stages[i].x) / ratio(s.x) - 2.5) < 1e-6, "alpha per stage " + i));
assert(Math.floor(tot.N) === Math.floor(tot.Nmin), "total reflux whole stages " + tot.N + " " + tot.Nmin);
// Stage count falls as R rises and blows up near Rmin.
let last = Infinity;
for (const k of [1.05, 1.2, 1.5, 2, 3, 5]) {
  const d = D.design({ ...base, R: k * r.Rmin });
  assert(d.N < last, "N decreases with R"); last = d.N;
}
assert(D.design({ ...base, R: r.Rmin * 0.99 }).pinched, "below Rmin pinches");
// Non-saturated feeds still give a valid design.
for (const q of [0, 0.5, 1.3]) {
  const d = D.design({ ...base, q, R: 3 });
  assert(d.N > d.Nmin && d.feedStage, "q = " + q);
  const [xp, yp2] = D.pinch(q, 0.5, 2.5);
  assert(Math.abs(D.eq(xp, 2.5) - yp2) < 1e-9, "pinch on curve q = " + q);
}
// Independent implementation (Python) for a grid of cases.
if (process.argv[2]) {
  const ref = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8"));
  for (const c of ref) {
    const d = D.design(c.input);
    assert(Math.abs(d.N - c.N) < 1e-9, "N vs python " + JSON.stringify(c));
    assert(d.feedStage === c.feed, "feed vs python " + JSON.stringify(c));
    assert(Math.abs(d.Rmin - c.Rmin) < 1e-9, "Rmin vs python " + JSON.stringify(c));
  }
  console.log("python cases", ref.length);
}
console.log("distill PASS  Rmin %s  Nmin %s  N(R=2) %s  feed %d",
  r.Rmin.toFixed(4), r.Nmin.toFixed(4), r.N.toFixed(4), r.feedStage);
