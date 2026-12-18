"use strict";
// Mounts the Plate I distillation demo, live apparatus previews, scroll reveals, and
// word-by-word tagline lighting inside #landing without colliding with #experiment/#study IDs.
const landingPage = (() => {
  const host = document.getElementById("landing");
  if (!host) return {};

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // Prefix local SVG IDs so landing SVGs never collide with #experiment or #study.
  function scopeSvg(markup, tag) {
    const ids = new Set();
    markup.replace(/\bid="([^"]+)"/g, (_, id) => {
      if (!id.startsWith("m-")) ids.add(id);
    });
    let out = markup;
    for (const id of ids) {
      const next = `ld-${tag}-${id}`;
      out = out
        .replaceAll(`id="${id}"`, `id="${next}"`)
        .replaceAll(`href="#${id}"`, `href="#${next}"`)
        .replaceAll(`url(#${id})`, `url(#${next})`);
    }
    return out;
  }

  // Collect [data-stream] nodes inside a mounted SVG.
  function collectStreams(svg, rates) {
    const streams = Array.from(svg.querySelectorAll("[data-stream]"), node => ({
      node,
      key: node.dataset.stream,
      kind: node.dataset.kind,
      seed: +node.dataset.seed || 0
    }));
    return { svg, streams, rates, phase: {}, inView: false, particles: null };
  }

  // Mount a real lab apparatus SVG from labPreviews().
  function renderLabCell(container, markup, tag, rates) {
    if (!container || !markup) return null;
    container.innerHTML = scopeSvg(markup, tag);
    const svg = container.querySelector("svg");
    if (!svg) return null;
    svg.setAttribute("aria-hidden", "true");
    return collectStreams(svg, rates);
  }

  // Plate I: McCabe–Thiele design of a binary column (distill.js), redrawn on every slider step.
  function distillPlate() {
    const plate = document.getElementById("ld-plate");
    if (!plate || typeof Distill === "undefined") return null;
    const NS = "http://www.w3.org/2000/svg";
    const BASE = { alpha: 2.5, z: 0.5, q: 1, xD: 0.95, xB: 0.05, F: 100 };
    const $ = id => document.getElementById(id);
    const slider = $("ld-reflux"), column = $("ld-column"), mt = $("ld-mt"), inspect = $("ld-inspect");
    const css = getComputedStyle(document.documentElement);
    const tok = name => css.getPropertyValue(name).trim();
    const C = {
      ink: tok("--ink"), quiet: tok("--quiet"), grid: tok("--grid"), stage: tok("--stage"),
      sheet: tok("--sheet"), blue: tok("--blue"), orange: tok("--orange"), glass: tok("--glass")
    };
    const idle = inspect.textContent;
    const rmin = Distill.design({ ...BASE, R: 2 }).Rmin;
    const lo = +(1.05 * rmin).toFixed(2), hi = +(4 * rmin).toFixed(2);
    slider.min = lo.toFixed(2);
    slider.max = hi.toFixed(2);
    slider.value = "2.00";
    $("ld-scale-min").textContent = `1.05 Rmin (${lo.toFixed(2)})`;
    $("ld-scale-max").textContent = `4.0 Rmin (${hi.toFixed(2)})`;

    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const heavy = hex(C.glass), light = hex(C.blue);
    // Tray liquid colour: --glass at xB, --blue at xD (light component mole fraction).
    const comp = x => {
      const t = Math.max(0, Math.min(1, (x - BASE.xB) / (BASE.xD - BASE.xB)));
      return `rgb(${heavy.map((v, i) => Math.round(v + (light[i] - v) * t)).join(",")})`;
    };
    function el(tag, attrs, parent, text) {
      const node = document.createElementNS(NS, tag);
      for (const k in attrs) node.setAttribute(k, attrs[k]);
      if (text !== undefined) node.textContent = text;
      if (parent) parent.appendChild(node);
      return node;
    }

    let design = null, active = null, liquid = [], vapor = [], timer = null;

    function highlight(n) {
      active = n;
      for (const g of column.querySelectorAll("[data-stage]")) {
        const hit = n !== null && +g.dataset.stage === n;
        g.style.opacity = n === null || hit ? "1" : "0.45";
        const accent = g.querySelector(".ld-accent");
        if (accent) accent.setAttribute("stroke", hit ? C.ink : "none");
      }
      for (const g of mt.querySelectorAll("[data-stage]")) {
        const hit = n !== null && +g.dataset.stage === n;
        g.style.opacity = n === null || hit ? "1" : "0.35";
        const seg = g.querySelector(".ld-seg");
        seg.setAttribute("stroke", hit ? C.orange : C.ink);
        seg.setAttribute("stroke-width", hit ? "2.6" : "1.4");
      }
      const st = n !== null && design ? design.stages[n - 1] : null;
      if (st) {
        const role = n === design.stagesNeeded ? "partial reboiler" : `${st.section} section`;
        inspect.innerHTML = `<strong>Stage ${st.n}</strong> (${role}) · liquid x = ${st.x.toFixed(3)} · vapor y = ${st.y.toFixed(3)}`;
      } else inspect.textContent = idle;
    }

    // Column trays and the reboiler take focus; McCabe–Thiele steps answer the pointer only.
    function bind(g, n, focusable) {
      g.classList.add("ld-hit");
      if (focusable) {
        g.setAttribute("tabindex", "0");
        g.setAttribute("role", "button");
        g.setAttribute("aria-label", `Stage ${n} 조성 보기`);
        g.addEventListener("focus", () => highlight(n));
        g.addEventListener("blur", () => highlight(null));
        g.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            highlight(active === n ? null : n);
          }
        });
      }
      g.addEventListener("pointerenter", () => highlight(n));
      g.addEventListener("pointerleave", () => highlight(null));
      g.addEventListener("click", e => {
        e.stopPropagation();
        highlight(active === n ? null : n);
      });
    }

    function drawColumn(d) {
      column.textContent = "";
      liquid = [];
      vapor = [];
      const trays = Math.max(1, d.stagesNeeded - 1);
      const colX = 148, colW = 112, colTop = 92, colBot = 382;
      const line = (dpath, stroke, w, extra = {}) => el("path", { d: dpath, fill: "none", stroke, "stroke-width": w, ...extra }, column);

      // Overhead vapour to the total condenser, reflux back to tray 1, distillate out.
      const cx = 330, cy = 46, cr = 22;
      line(`M${colX + colW / 2} ${colTop}V26H${cx}V${cy - cr}`, C.ink, 1.6);
      el("circle", { cx, cy, r: cr, fill: C.stage, stroke: C.ink, "stroke-width": 1.6 }, column);
      line(`M${cx - 12} ${cy - 6}L${cx - 4} ${cy + 6}L${cx + 4} ${cy - 6}L${cx + 12} ${cy + 6}`, C.quiet, 1.3);
      el("text", { x: cx, y: 14, "text-anchor": "middle", "font-size": 11, "font-weight": 600, fill: C.ink }, column, "Total condenser");
      line(`M${cx} ${cy + cr}V82H${colX + colW - 14}V${colTop + 12}`, C.ink, 1.5);
      line(`M${cx} 82H404`, C.blue, 1.8);
      el("polygon", { points: "406,82 398,78 398,86", fill: C.blue }, column);
      el("text", { x: 404, y: 100, "text-anchor": "end", class: "mono", "font-size": 11, "font-weight": 600, fill: C.ink }, column, `Distillate D=${d.D.toFixed(1)}`);
      el("text", { x: 404, y: 114, "text-anchor": "end", class: "mono", "font-size": 10.5, fill: C.quiet }, column, `xD = ${d.xD.toFixed(2)}`);

      // Shell.
      el("rect", { x: colX - 5, y: colTop, width: colW + 10, height: colBot - colTop, fill: C.sheet, stroke: C.ink, "stroke-width": 1.5 }, column);
      el("rect", { x: colX, y: colTop + 4, width: colW, height: colBot - colTop - 8, fill: C.stage, stroke: C.ink, "stroke-width": 1.2 }, column);

      const top = colTop + 26, bot = colBot - 22;
      const dy = trays > 1 ? (bot - top) / (trays - 1) : 0;
      const trayY = i => (trays === 1 ? (top + bot) / 2 : top + i * dy);
      const liqH = Math.max(4, Math.min(11, dy * 0.36 || 8));
      const vaporLayer = el("g", { "aria-hidden": "true" }, column);
      const trayLayer = el("g", {}, column);
      const flowLayer = el("g", { "aria-hidden": "true" }, column);

      for (let i = 0; i < trays; i++) {
        const n = i + 1, st = d.stages[i], y = trayY(i);
        const left = i % 2 === 1, dc = 14;
        const x0 = left ? colX + dc : colX + 2, x1 = left ? colX + colW - 2 : colX + colW - dc;
        const g = el("g", { class: "ld-tray", "data-stage": n }, trayLayer);
        el("rect", { x: colX - 24, y: y - Math.max(8, dy / 2), width: colW + 48, height: Math.max(16, dy || 24), fill: "transparent" }, g);
        el("rect", { x: x0, y: y - liqH, width: x1 - x0, height: liqH, fill: comp(st.x) }, g);
        el("rect", { class: "ld-accent", x: colX + 1, y: y - liqH - 1, width: colW - 2, height: liqH + 3, fill: "none", stroke: "none", "stroke-width": 1.6 }, g);
        el("line", { x1: x0, y1: y, x2: x1, y2: y, stroke: C.ink, "stroke-width": 1.5 }, g);
        const dcX = left ? colX + dc : colX + colW - dc, drop = Math.min(dy * 0.72 || 18, 22);
        el("line", { x1: dcX, y1: y - liqH * 0.6, x2: dcX, y2: y + drop, stroke: C.ink, "stroke-width": 1.2 }, g);
        if (trays <= 16 || n === 1 || n === d.feedStage || n === trays || n % 2 === 1) {
          const feed = n === d.feedStage;
          el("text", { x: colX + colW + 12, y: y + 3, class: "mono", "font-size": 10, fill: feed ? C.orange : C.quiet, "font-weight": feed ? 700 : 400 }, g, String(n));
        }
        bind(g, n, true);
        // Liquid crosses the tray, then falls through the downcomer.
        const flow = d.feedStage !== null && n >= d.feedStage ? d.Ls : d.L;
        liquid.push({
          node: el("circle", { r: Math.max(1.8, Math.min(2.8, liqH * 0.34)), fill: C.ink, opacity: 0.72 }, flowLayer),
          phase: (i * 0.37) % 1, speed: Math.max(0.18, flow / 260),
          from: left ? x1 - 4 : x0 + 4, to: left ? colX + dc * 0.5 : colX + colW - dc * 0.5,
          top: y - liqH * 0.5, drop: y + drop
        });
      }

      // Vapour rises faster below the feed when Vs > V.
      const feedY = trayY(Math.max(0, Math.min(trays - 1, d.feedStage - 1)));
      for (let b = 0; b < 14; b++) {
        vapor.push({
          node: el("circle", { cx: [colX + 32, colX + 56, colX + 80][b % 3] + (b % 2) * 5 - 2.5, cy: bot, r: 2.1, fill: "none", stroke: C.quiet, "stroke-width": 1.1, opacity: 0.75 }, vaporLayer),
          phase: b / 14, bot: colBot - 10, top: colTop + 16, feedY,
          vRect: Math.max(0.15, d.V / 420), vStrip: Math.max(0.15, d.Vs / 420)
        });
      }

      // Feed nozzle.
      line(`M18 ${feedY}H${colX - 6}`, C.orange, 2);
      el("polygon", { points: `${colX - 4},${feedY} ${colX - 13},${feedY - 4.5} ${colX - 13},${feedY + 4.5}`, fill: C.orange }, column);
      el("text", { x: 18, y: feedY - 10, "font-size": 11.5, "font-weight": 600, fill: C.ink }, column, `Feed (Stage ${d.feedStage})`);
      el("text", { x: 18, y: feedY + 15, class: "mono", "font-size": 10.5, fill: C.quiet }, column, `F=${d.F}, z=${d.z.toFixed(2)}`);

      // Partial reboiler = last stage.
      const rx = 326, ry = 444, rr = 23, rn = d.stagesNeeded;
      const reb = el("g", { class: "ld-tray", "data-stage": rn }, column);
      el("path", { d: `M${colX + colW / 2} ${colBot}V${ry}H${rx - rr}`, fill: "none", stroke: C.ink, "stroke-width": 1.6 }, reb);
      el("path", { d: `M${rx} ${ry - rr}V${colBot - 16}H${colX + colW + 5}`, fill: "none", stroke: C.ink, "stroke-width": 1.4, "stroke-dasharray": "4 2" }, reb);
      el("circle", { cx: rx, cy: ry, r: rr, fill: comp(d.stages[d.stages.length - 1].x), stroke: C.ink, "stroke-width": 1.6 }, reb);
      el("circle", { class: "ld-accent", cx: rx, cy: ry, r: rr + 3, fill: "none", stroke: "none", "stroke-width": 1.8 }, reb);
      el("path", { d: `M${rx - 11} ${ry + 4}Q${rx - 5} ${ry - 8} ${rx} ${ry + 4}T${rx + 11} ${ry + 4}`, fill: "none", stroke: C.ink, "stroke-width": 1.3 }, reb);
      el("text", { x: rx, y: ry + rr + 16, "text-anchor": "middle", "font-size": 11, "font-weight": 600, fill: C.ink }, reb, `Partial reboiler (Stage ${rn})`);
      bind(reb, rn, true);
      line(`M${colX + colW / 2} ${ry}V478H40`, C.ink, 1.8);
      el("polygon", { points: "34,478 42,474 42,482", fill: C.ink }, column);
      el("text", { x: 42, y: 468, class: "mono", "font-size": 11, "font-weight": 600, fill: C.ink }, column, `Bottoms B=${d.B.toFixed(1)} · xB=${d.xB.toFixed(2)}`);

      column.setAttribute("aria-label", `Distillation column cross-section: reflux ratio ${d.R.toFixed(2)}, ${rn} theoretical stages including partial reboiler, feed stage ${d.feedStage}, distillate ${d.D.toFixed(1)} at xD ${d.xD}, bottoms ${d.B.toFixed(1)} at xB ${d.xB}`);
      move(0);
    }

    function drawMcCabe(d) {
      mt.textContent = "";
      const L = 48, T = 20, S = 368;
      const px = x => L + x * S, py = y => T + (1 - y) * S;
      el("rect", { x: L, y: T, width: S, height: S, fill: C.stage, stroke: C.quiet, "stroke-width": 1.1 }, mt);
      for (let i = 0; i <= 5; i++) {
        const v = i * 0.2;
        if (i > 0 && i < 5) {
          el("line", { x1: px(v), y1: T, x2: px(v), y2: T + S, stroke: C.grid, "stroke-width": 1 }, mt);
          el("line", { x1: L, y1: py(v), x2: L + S, y2: py(v), stroke: C.grid, "stroke-width": 1 }, mt);
        }
        el("text", { x: px(v), y: T + S + 16, "text-anchor": "middle", class: "mono", "font-size": 10.5, fill: C.quiet }, mt, v.toFixed(1));
        el("text", { x: L - 8, y: py(v) + 3.5, "text-anchor": "end", class: "mono", "font-size": 10.5, fill: C.quiet }, mt, v.toFixed(1));
      }
      el("text", { x: L + S / 2, y: T + S + 38, "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: C.ink }, mt, "Liquid mole fraction x");
      el("text", { x: 15, y: T + S / 2, "text-anchor": "middle", transform: `rotate(-90 15 ${T + S / 2})`, "font-size": 12, "font-weight": 600, fill: C.ink }, mt, "Vapor mole fraction y");
      el("line", { x1: px(0), y1: py(0), x2: px(1), y2: py(1), stroke: C.quiet, "stroke-width": 1.1, "stroke-dasharray": "4 4" }, mt);
      for (const [v, label] of [[d.xB, "xB"], [d.z, "z"], [d.xD, "xD"]]) {
        el("line", { x1: px(v), y1: py(0), x2: px(v), y2: py(v), stroke: C.quiet, "stroke-width": 1, "stroke-dasharray": "2 3", opacity: 0.6 }, mt);
        el("text", { x: px(v), y: py(0) - 5, "text-anchor": "middle", class: "mono", "font-size": 10, "font-weight": 600, fill: C.quiet }, mt, label);
      }
      let eq = "";
      for (let i = 0; i <= 80; i++) eq += `${i ? "L" : "M"}${px(i / 80).toFixed(2)} ${py(d.eq(i / 80)).toFixed(2)}`;
      el("path", { d: eq, fill: "none", stroke: C.ink, "stroke-width": 2 }, mt);
      el("line", { x1: px(d.z), y1: py(d.z), x2: px(d.z), y2: py(d.eq(d.z)), stroke: C.quiet, "stroke-width": 1.5, "stroke-dasharray": "5 3" }, mt);
      el("line", { x1: px(d.xD), y1: py(d.xD), x2: px(d.xq), y2: py(d.yq), stroke: C.blue, "stroke-width": 2 }, mt);
      el("line", { x1: px(d.xq), y1: py(d.yq), x2: px(d.xB), y2: py(d.xB), stroke: C.orange, "stroke-width": 2 }, mt);
      el("circle", { cx: px(d.xq), cy: py(d.yq), r: 3.5, fill: C.stage, stroke: C.quiet, "stroke-width": 1.6 }, mt);
      const stairs = el("g", {}, mt);
      d.stages.forEach((s, i) => {
        const prevX = i === 0 ? d.xD : d.stages[i - 1].x;
        const nextY = i < d.stages.length - 1 ? d.stages[i + 1].y : s.x;
        const g = el("g", { class: "ld-stair", "data-stage": s.n }, stairs);
        const path = `M${px(prevX).toFixed(2)} ${py(s.y).toFixed(2)}H${px(s.x).toFixed(2)}V${py(nextY).toFixed(2)}`;
        el("path", { d: path, fill: "none", stroke: "transparent", "stroke-width": 12 }, g);
        el("path", { class: "ld-seg", d: path, fill: "none", stroke: C.ink, "stroke-width": 1.4 }, g);
        el("circle", { cx: px(s.x), cy: py(s.y), r: 2.3, fill: comp(s.x), stroke: C.ink, "stroke-width": 0.9 }, g);
        if (d.stages.length <= 16 || s.n === 1 || s.n === d.feedStage || s.n === d.stages.length || s.n % 2 === 1) {
          const nearLeft = px(s.x) - 20 < L, feed = s.n === d.feedStage;
          el("text", { x: nearLeft ? px(s.x) + 6 : px(s.x) - 5, y: py(s.y) - 5, "text-anchor": nearLeft ? "start" : "end", class: "mono", "font-size": 9.5, fill: feed ? C.orange : C.quiet, "font-weight": feed ? 700 : 500 }, g, String(s.n));
        }
        bind(g, s.n, false);
      });
    }

    function move(dt) {
      for (const p of liquid) {
        p.phase = (p.phase + dt * p.speed) % 1;
        const across = p.phase < 0.72, t = across ? p.phase / 0.72 : (p.phase - 0.72) / 0.28;
        p.node.setAttribute("cx", (across ? p.from + (p.to - p.from) * t : p.to).toFixed(1));
        p.node.setAttribute("cy", (across ? p.top : p.top + (p.drop - p.top) * t).toFixed(1));
      }
      for (const b of vapor) {
        const y = b.bot - b.phase * (b.bot - b.top);
        b.phase = (b.phase + dt * (y > b.feedY ? b.vStrip : b.vRect)) % 1;
        b.node.setAttribute("cy", (b.bot - b.phase * (b.bot - b.top)).toFixed(1));
      }
    }

    function update(R, announce) {
      const d = design = Distill.design({ ...BASE, R });
      $("ld-R").textContent = d.R.toFixed(2);
      $("ld-R-ratio").textContent = `(${(d.R / d.Rmin).toFixed(2)} × Rmin)`;
      $("ld-g-rmin").textContent = d.Rmin.toFixed(2);
      $("ld-g-nmin").textContent = `Nmin ${d.Nmin.toFixed(2)}`;
      $("ld-g-n").textContent = d.N.toFixed(1);
      $("ld-g-stages").textContent = `${d.stagesNeeded} stages`;
      $("ld-g-feed").textContent = String(d.feedStage);
      $("ld-g-d").textContent = d.D.toFixed(1);
      $("ld-g-b").textContent = d.B.toFixed(1);
      $("ld-flows").textContent = `L ${d.L.toFixed(0)}, V ${d.V.toFixed(0)}, Ls ${d.Ls.toFixed(0)}, Vs ${d.Vs.toFixed(0)}`;
      $("ld-qpoint").textContent = `xq = ${d.xq.toFixed(2)}, yq = ${d.yq.toFixed(2)}`;
      drawColumn(d);
      drawMcCabe(d);
      highlight(null);
      if (announce) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          $("ld-live").textContent = `Reflux ratio ${d.R.toFixed(2)}, theoretical stage ${d.N.toFixed(1)}, ${d.stagesNeeded}단, feed stage ${d.feedStage}`;
        }, 260);
      }
    }

    // The slider floor is 1.05 Rmin, so the column never pinches and N stays finite.
    slider.addEventListener("input", () => update(+slider.value, true));
    plate.addEventListener("click", () => { if (active !== null) highlight(null); });
    update(2, false);
    return { svg: plate, particles: move };
  }

  const cells = [];
  let mounted = false, frame = null, last = null;

  function step(cell, dt) {
    for (const k in cell.rates) cell.phase[k] = (cell.phase[k] || 0) + cell.rates[k] * dt;
    for (const s of cell.streams) {
      if (s.kind === "pipe") continue;
      const d = cell.phase[s.key] || 0;
      if (s.kind === "ripple") {
        const t = ((d + s.seed) % 104) / 104;
        s.node.setAttribute("rx", (3 + 24 * t).toFixed(2));
        s.node.setAttribute("ry", (1 + 4 * t).toFixed(2));
        s.node.setAttribute("opacity", (0.85 * (1 - t)).toFixed(2));
      } else {
        s.node.setAttribute("stroke-dashoffset", (-(d + s.seed) % 64).toFixed(2));
      }
    }
    if (cell.particles) cell.particles(dt);
  }

  function tick(now) {
    const dt = last === null ? 0 : Math.min(0.034, (now - last) / 1000);
    last = now;
    let active = false;
    if (!host.hidden && !document.hidden && !reduced.matches) {
      for (const cell of cells) {
        if (cell.inView) {
          step(cell, dt);
          active = true;
        }
      }
    }
    frame = active ? requestAnimationFrame(tick) : null;
    if (!active) last = null;
  }

  function schedule() {
    const shouldRun = !host.hidden && !document.hidden && !reduced.matches && cells.some(c => c.inView);
    if (shouldRun && !frame) frame = requestAnimationFrame(tick);
    if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = last = null;
    }
  }

  // Word-by-word tagline reveal: light once and stay lit.
  let tagRaf = null, tagDone = false;
  const tagWords = Array.from(host.querySelectorAll(".ld-word"));
  const tagBand = host.querySelector(".ld-tagline-band");

  function updateTagline() {
    tagRaf = null;
    if (host.hidden || tagDone || !tagBand || !tagWords.length) return;
    if (reduced.matches) {
      tagWords.forEach(w => w.classList.add("lit"));
      tagDone = true;
      return;
    }
    const r = tagBand.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const progress = Math.min(1, Math.max(0, (vh * 0.84 - r.top) / (vh * 0.42 + r.height * 0.45)));
    const count = Math.round(progress * tagWords.length);
    for (let i = 0; i < count; i++) tagWords[i].classList.add("lit");
    if (count >= tagWords.length) tagDone = true;
  }

  function onScroll() {
    if (!host.hidden && !tagRaf) tagRaf = requestAnimationFrame(updateTagline);
  }

  function mount() {
    if (mounted) {
      schedule();
      updateTagline();
      return;
    }
    mounted = true;

    const plate = distillPlate();
    if (plate) {
      plate.streams = [];
      plate.rates = {};
      plate.phase = {};
      plate.inView = true;
      cells.push(plate);
    }

    if (typeof labPreviews === "function") {
      const previews = labPreviews();
      const labSpecs = [
        ["ld-cat-tank", previews.tank, "tank", { feed: 62, jet: 88, drain: 54 }],
        ["ld-cat-reactor", previews.reactor, "reactor", { channel: 72 }],
        ["ld-cat-membrane", previews.membrane, "membrane", { feed: 60, retained: 48, water: 40, flux: 32 }]
      ];
      for (const [id, preview, tag, rates] of labSpecs) {
        const cell = renderLabCell(document.getElementById(id), preview.markup, tag, rates);
        if (!cell) continue;
        // Liquid inside each vessel moves with the lab's Stokes field, not only the pipes.
        const particles = transportField.swarm();
        particles.bind(cell.svg, preview.model);
        cell.particles = dt => particles.step(dt);
        step(cell, 0);
        cells.push(cell);
      }
    }

    const cellObserver = new IntersectionObserver(entries => {
      for (const e of entries) {
        const cell = cells.find(c => c.svg === e.target);
        if (cell) cell.inView = e.isIntersecting;
      }
      schedule();
    }, { threshold: 0.05 });
    cells.forEach(c => cellObserver.observe(c.svg));

    const reveals = Array.from(host.querySelectorAll(".ld-reveal"));
    const vh = window.innerHeight || 800;
    if (reduced.matches) {
      reveals.forEach(el => el.classList.add("shown"));
    } else {
      for (const el of reveals) {
        if (el.getBoundingClientRect().top < vh * 0.96) el.classList.add("shown");
      }
      document.documentElement.classList.add("js");
      const revealObserver = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("shown");
            revealObserver.unobserve(e.target);
          }
        }
      }, { threshold: 0.08 });
      reveals.filter(el => !el.classList.contains("shown")).forEach(el => revealObserver.observe(el));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    host.querySelectorAll(".ld-years a[data-lesson]").forEach(a => {
      a.addEventListener("click", e => {
        e.preventDefault();
        location.hash = "study/" + a.dataset.lesson;
      });
    });
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", () => {
      schedule();
      updateTagline();
    });
    updateTagline();
    schedule();
  }

  // Sync automatically whenever lab.js toggles #landing.hidden.
  const visObserver = new MutationObserver(() => {
    if (!host.hidden) mount();
    else schedule();
  });
  visObserver.observe(host, { attributes: true, attributeFilter: ["hidden"] });

  if (!host.hidden) mount();
  return { mount };
})();
