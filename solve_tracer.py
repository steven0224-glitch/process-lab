"""Tracer pulse in the stirred-tank cross-section used by the residence lesson.
Reads the velocity atlas in fields.js and writes tracer.js. Needs NumPy, SciPy.

Time is theta = t/tau. The Stokes field scales with 1/tau, so with a fixed
Peclet number one solution serves every mean residence time.
"""
import base64
import json
import re
from pathlib import Path

import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve

ROOT = Path(__file__).parent
ASPECT = .55        # depth/width of the mixer section in solve_fields.py
PECLET = 100.       # W^2/(D tau): effective dispersion from stirring, assumed
PULSE = .01         # injection lasts 1% of tau, flux-weighted at the inlet
THETA_END = 12.
SAMPLE = .02        # stored F(theta) spacing
FRAME = .1          # stored concentration frames up to FRAME_END
FRAME_END = 4.
CREF = 4.           # colour scale: four times the well-mixed initial value


def atlas_grid(atlas, index):
    nx, ny = atlas["nx"], atlas["ny"]
    raw = np.frombuffer(base64.b64decode(atlas["data"][index]), "<i2")
    return raw.astype(float).reshape(ny + 1, nx + 1, 2) / atlas["scale"]


def mixer_fluxes(atlas):
    """Face fluxes per turnover, as fractions of the section volume.

    Node velocities averaged onto faces are only approximately solenoidal,
    so the boundary flow is set to exactly one volume per turnover and the
    interior fluxes are projected with a cell Poisson solve."""
    nx, ny = atlas["nx"], atlas["ny"]
    n = 2 * len(atlas["depths"])
    # Same superposition as transportField.solve("mixer"): ports + impeller.
    g = atlas_grid(atlas, n + 5) + atlas_grid(atlas, n + 2)
    u, v = g[..., 0], g[..., 1]
    fx = .5 * (u[:-1, :] + u[1:, :]) / ny
    fy = .5 * (v[:, :-1] + v[:, 1:]) / nx
    fx[:, 0] = np.maximum(fx[:, 0], 0)
    fx[:, -1] = np.maximum(fx[:, -1], 0)
    fx[:, 0] /= fx[:, 0].sum()
    fx[:, -1] /= fx[:, -1].sum()
    fy[0, :] = fy[-1, :] = 0
    cells = np.arange(nx * ny).reshape(ny, nx)
    a = np.r_[cells[:, :-1].ravel(), cells[:-1, :].ravel()]
    b = np.r_[cells[:, 1:].ravel(), cells[1:, :].ravel()]
    # Face weight = face length / centre spacing in physical units, so the
    # correction is the smallest change in kinetic energy (L2 projection).
    w = np.r_[np.full(ny * (nx - 1), ASPECT * nx / ny), np.full((ny - 1) * nx, ny / (ASPECT * nx))]
    lap = sp.coo_matrix((np.r_[w, w, -w, -w], (np.r_[a, b, a, b], np.r_[a, b, b, a])),
                        shape=(nx * ny,) * 2).tolil()
    lap[0, :] = 0
    lap[0, 0] = 1
    div = ((fx[:, 1:] - fx[:, :-1]) + (fy[1:, :] - fy[:-1, :])).ravel()
    div[0] = 0
    phi = spsolve(lap.tocsc(), div).reshape(ny, nx)
    fx[:, 1:-1] += ASPECT * nx / ny * (phi[:, 1:] - phi[:, :-1])
    fy[1:-1, :] += ny / (ASPECT * nx) * (phi[1:, :] - phi[:-1, :])
    residual = np.abs((fx[:, 1:] - fx[:, :-1]) + (fy[1:, :] - fy[:-1, :])).max() * nx * ny
    assert residual < 1e-9, residual
    return fx, fy


def limited(c, axis):
    """Van Leer face values for flow in +axis and -axis directions."""
    move = lambda k: np.take(c, np.clip(np.arange(c.shape[axis]) + k, 0, c.shape[axis] - 1), axis)
    lo = np.take(c, np.arange(c.shape[axis] - 1), axis)
    hi = np.take(c, np.arange(1, c.shape[axis]), axis)
    far_lo = np.take(move(-1), np.arange(c.shape[axis] - 1), axis)
    far_hi = np.take(move(1), np.arange(1, c.shape[axis]), axis)

    def face(up, down, far):
        jump = down - up
        safe = np.where(np.abs(jump) > 1e-300, jump, 1e-300)
        r = (up - far) / safe
        return up + .5 * (r + np.abs(r)) / (1 + np.abs(r)) * jump
    return face(lo, hi, far_lo), face(hi, lo, far_hi)


def solve(fx, fy, peclet=PECLET, end=THETA_END):
    ny, nx = fx.shape[0], fy.shape[1]
    volume = 1 / (nx * ny)
    gx = nx / ny / peclet
    gy = ny / nx / peclet / ASPECT**2

    def rate(c, inflow):
        plus, minus = limited(c, 1)
        f = fx[:, 1:-1]
        across = np.where(f > 0, f * plus, f * minus) - gx * (c[:, 1:] - c[:, :-1])
        out = fx[:, -1] * c[:, -1]
        flux_x = np.column_stack([fx[:, 0] * inflow, across, out])
        plus, minus = limited(c, 0)
        f = fy[1:-1, :]
        down = np.where(f > 0, f * plus, f * minus) - gy * (c[1:, :] - c[:-1, :])
        flux_y = np.vstack([np.zeros(nx), down, np.zeros(nx)])
        return -(np.diff(flux_x, axis=1) + np.diff(flux_y, axis=0)) / volume, out.sum()

    turnover = (np.abs(fx[:, 1:]) + np.abs(fx[:, :-1]) + np.abs(fy[1:, :]) + np.abs(fy[:-1, :])).max() / volume
    step = min(.4 / turnover, .2 / (2 * (gx + gy) / volume))
    step = PULSE / np.ceil(PULSE / step)
    per_sample = round(SAMPLE / step)
    step = SAMPLE / per_sample
    assert abs(PULSE / step - round(PULSE / step)) < 1e-9
    c = np.zeros((ny, nx))
    left = 0.
    history, frames = [0.], [c.copy()]
    for k in range(round(end / step)):
        inflow = 1 / PULSE if k < round(PULSE / step) else 0.
        r1, o1 = rate(c, inflow)
        mid = c + step * r1
        r2, o2 = rate(mid, inflow)
        c = .5 * (c + mid + step * r2)       # SSP-RK2 keeps the limiter bounded
        left += .5 * step * (o1 + o2)
        if (k + 1) % per_sample == 0:
            history.append(left)
            theta = (k + 1) * step
            if theta <= FRAME_END + 1e-9 and abs(theta / FRAME - round(theta / FRAME)) < 1e-6:
                frames.append(c.copy())
        assert c.min() > -1e-12, c.min()
    inside = c.sum() * volume
    injected = round(PULSE / step) * step / PULSE
    assert abs(injected - 1) < 1e-12 and abs(left + inside - 1) < 1e-10, (left, inside)
    return np.array(history), frames, inside


def build():
    source = (ROOT / "fields.js").read_text()
    atlas = json.loads(re.search(r"const atlas=(\{.*\});", source).group(1))
    fx, fy = mixer_fluxes(atlas)
    out, frames, inside = solve(fx, fy)
    theta = np.arange(out.size) * SAMPLE
    # Late tracer leaves at one dominant rate; fit it over the last two turnovers.
    tail = theta >= THETA_END - 2
    decay = -np.polyfit(theta[tail], np.log1p(-out[tail]), 1)[0]
    # A closed vessel with flux-weighted injection has mean time V/Q = 1.
    mean = np.trapezoid(1 - out, dx=SAMPLE) + (1 - out[-1]) / decay - PULSE / 2
    assert abs(mean - 1) < .01, mean
    coarse = [f.reshape(f.shape[0] // 2, 2, f.shape[1] // 2, 2).mean((1, 3)) for f in frames]
    pixels = [np.rint(255 * np.sqrt(np.clip(f / CREF, 0, 1))).astype(np.uint8) for f in coarse]
    data = dict(peclet=PECLET, pulse=PULSE, step=SAMPLE, frame=FRAME, cref=CREF, decay=round(decay, 6),
                mean=round(mean, 6), width=coarse[0].shape[1], height=coarse[0].shape[0],
                out=[round(x, 7) for x in out],
                frames=[base64.b64encode(p.tobytes()).decode() for p in pixels])
    (ROOT / "tracer.js").write_text("// Generated by solve_tracer.py: Van Leer finite volumes on the mixer Stokes field.\n"
                                    "const tracer=" + json.dumps(data, separators=(",", ":")) + ";\n"
                                    'if(typeof module!=="undefined")module.exports=tracer;\n')
    print(f"Pe={PECLET:g}  F(0.5)={out[25]:.4f}  F(1)={out[50]:.4f}  F(2)={out[100]:.4f}  "
          f"left at {THETA_END:g}={1-out[-1]:.2e}  decay={decay:.4f}  mean={mean:.4f}  frames={len(frames)}")


if __name__ == "__main__":
    build()
