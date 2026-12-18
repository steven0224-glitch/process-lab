"use strict";
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// 1 m² tank, 10 L per centimetre. Bias balances the starting level.
function tank([goal, kp, ki, kd], dt = 0.2) {
  const rows = [];
  let h = 40, integral = 0, q = 4, velocity = 0, spilled = 0;
  for (let i = 0; i <= Math.round(180 / dt); i++) {
    const out = 4 * Math.sqrt(h / 40);
    const error = goal - h;
    const demand = 4 + kp * error + integral - kd * velocity;
    const spillRate = h === 100 ? Math.max(0, q - out) : 0;
    rows.push([i * dt, h, goal, q, out, spillRate, spilled]);
    if ((demand < 24 || error < 0) && (demand > 0 || error > 0)) integral += ki * error * dt;
    // Count just the excess in the first step that crosses the rim.
    const free = h + (q - out) * dt / 10;
    spilled += Math.max(0, free - 100) * 10;
    const next = clamp(free, 0, 100);
    velocity = (next - h) / dt;
    h = next;
    q += (clamp(demand, 0, 24) - q) * (1 - Math.exp(-dt / 3));
  }
  return rows;
}
function reactor([tau, temp, ref]) {
  const k = ref * Math.exp(42000 / 8.314 * (1 / 298.15 - 1 / (temp + 273.15)));
  return Array.from({length: 201}, (_, i) => {
    const time = i / 20, d = k * time;
    return [time, 100 * d / (1 + d), -100 * Math.expm1(-d), k];
  });
}
function membrane([pressure, area, feed, resistance]) {
  return Array.from({length: 181}, (_, i) => {
    const p = i / 100;
    const flux = p * 1e5 / (0.001 * resistance * 1e13) * 3.6e6;
    const permeate = flux * area;
    return [p, permeate, feed - permeate, flux, feed / (feed - permeate)];
  });
}
if (typeof module !== "undefined") module.exports = {tank, reactor, membrane};
