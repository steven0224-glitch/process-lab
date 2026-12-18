"use strict";
// Mounts live apparatus drawings, scroll reveals, and word-by-word tagline lighting
// inside #landing without colliding with #experiment/#study SVG IDs or #flowBar.
const landingPage = (() => {
  const host = document.getElementById("landing");
  if (!host) return {};

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fmt = x => String(Math.abs(x) < 1e-12 ? 0 : Number(x.toPrecision(4)));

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

  // Render an existing lesson diagram from plates.js + lessons.js.
  function renderLessonCell(svg, lessonId, overrideValues, tag) {
    const item = lessons.find(l => l.id === lessonId);
    if (!item || !svg) return null;
    const values = overrideValues || item.fields.map(f => f[5]);
    const outputs = item.calc(...values);
    svg.innerHTML = scopeSvg(plate(item.art, values, outputs, fmt), tag);
    const rates = {};
    if (item.art === "mixer") rates.feed = 48;
    else if (item.art === "pipe") rates.pipe = 64;
    const cell = collectStreams(svg, rates);
    cell.art = item.art;
    cell.values = values;
    return cell;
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

  // Lightweight self-contained pipe particle animation for the carbon vitrine.
  function initPipeParticles(cell) {
    const path = cell.svg.querySelector(`[id$="-pipeTracks"]`);
    if (!path || typeof transferField === "undefined") return;
    const prof = transferField.solvePipe(cell.values[0], cell.values[1]);
    let seed = 41;
    const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    const pts = Array.from({ length: 56 }, (_, i) => [rand(), -0.92 + 1.84 * ((i + 0.5) / 56)]);
    cell.particles = dt => {
      let d = "";
      for (const p of pts) {
        const u = prof.sample(p[1]);
        if (dt > 0) p[0] = (p[0] + u * 1.5 * dt) % 1;
        const x1 = 76 + 428 * p[0];
        const x0 = Math.max(76, x1 - Math.max(2.5, Math.min(24, u * 60)));
        const y = 95 + 33 * p[1];
        d += `M${x0.toFixed(1)} ${y.toFixed(1)}L${x1.toFixed(1)} ${y.toFixed(1)}`;
      }
      path.setAttribute("d", d);
    };
    cell.particles(0);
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

  // Word-by-word tagline reveal (B11): light once and stay lit.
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

    const heroSvg = document.getElementById("ld-hero-svg");
    const heroCond = document.getElementById("ld-hero-cond");
    const heroRead = document.getElementById("ld-hero-read");
    const heroBtns = Array.from(host.querySelectorAll("[data-hero-preset]"));
    const resItem = lessons.find(l => l.id === "residence");
    const presets = (typeof practice !== "undefined" && practice.residence && practice.residence.compare)
      ? practice.residence.compare
      : [["평균 시간", 5, 5], ["평균의 3배", 15, 5]];

    let heroCell = null;
    function applyHeroPreset(idx) {
      const row = presets[idx] || presets[0];
      const vals = row.slice(1);
      const next = renderLessonCell(heroSvg, "residence", vals, "hero");
      if (!next) return;
      next.inView = heroCell ? heroCell.inView : true;
      step(next, 0);
      if (heroCell) {
        const pos = cells.indexOf(heroCell);
        if (pos >= 0) cells[pos] = next;
      } else {
        cells.push(next);
      }
      heroCell = next;
      if (heroCond) heroCond.textContent = `누적 유출 비율 (t = ${vals[0]} min, τ = ${vals[1]} min)`;
      if (heroRead && resItem) {
        const ideal = resItem.calc(...vals)[0];
        const sec = 100 * transportField.pulse(vals[0] / vals[1]);
        heroRead.innerHTML = `<span class="ld-read-ideal">이상 혼합 ${fmt(ideal)}%</span><span class="ld-read-sec">단면 계산 ${fmt(sec)}%</span>`;
      }
      heroBtns.forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === idx)));
      schedule();
    }
    applyHeroPreset(0);
    heroBtns.forEach((btn, i) => btn.addEventListener("click", () => applyHeroPreset(i)));

    if (typeof labPreviews === "function") {
      const previews = labPreviews();
      const labSpecs = [
        ["ld-cat-tank", previews.tank, "tank", { feed: 62, jet: 88, drain: 54 }],
        ["ld-cat-reactor", previews.reactor, "reactor", { channel: 72 }],
        ["ld-cat-membrane", previews.membrane, "membrane", { feed: 60, retained: 48, water: 40, flux: 32 }]
      ];
      for (const [id, markup, tag, rates] of labSpecs) {
        const cell = renderLabCell(document.getElementById(id), markup, tag, rates);
        if (cell) { step(cell, 0); cells.push(cell); }
      }
    }

    const pipeVals = [0.1, 10];
    const pipeCell = renderLessonCell(document.getElementById("ld-vitrine-pipe"), "friction", pipeVals, "pipe");
    if (pipeCell) {
      initPipeParticles(pipeCell);
      step(pipeCell, 0);
      cells.push(pipeCell);
      const vitRead = document.getElementById("ld-vitrine-read");
      const fricItem = lessons.find(l => l.id === "friction");
      if (vitRead && fricItem && typeof transferField !== "undefined") {
        const prof = transferField.solvePipe(...pipeVals);
        const dp = fricItem.calc(...pipeVals)[0];
        vitRead.innerHTML = `<span>중심 ${fmt(prof.uMax)} m/s</span><span>평균 ${fmt(pipeVals[0])} m/s</span><span>압력 손실 ${fmt(dp)} Pa</span>`;
      }
    }

    const cellObserver = new IntersectionObserver(entries => {
      for (const e of entries) {
        const cell = cells.find(c => c.svg === e.target);
        if (cell) cell.inView = e.isIntersecting;
      }
      schedule();
    }, { threshold: 0.1 });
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
