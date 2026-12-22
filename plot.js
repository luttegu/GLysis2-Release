// The spectrum of the first page: every channel of a real measurement with the fit of GLysis2 (spectrum.js).
// Overview in log scale; zoomed in, the scale becomes linear and the fit, the continuum and the residuals appear.
(() => {
  const S = window.SPECTRUM;
  const canvas = document.getElementById("plot");
  const readout = document.getElementById("readout");
  const buttons = document.getElementById("lines");
  const hint = readout.innerHTML;
  const FULL = [0, Math.floor(S.cal[0] + S.cal[1] * S.counts.length)];
  const COLOR = { sample: "#1e40af", area: "#dbeafe", bkg: "#d9952b", fit: "#0f172a", cont: "#64748b", grid: "#e8ecf1", text: "#5b6a80" };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let view = [...FULL], selected = null, hover = null, drag = null, frame = 0, box = null;

  const energy = (cal, i) => cal[0] + cal[1] * (i + 1);          // channel 1 is the first value
  const index = (cal, e) => (e - cal[0]) / cal[1] - 1;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const bkg = S.bkg.map(c => c * S.bkgScale);

  function range(values, cal, e0, e1) {
    return [clamp(Math.floor(index(cal, e0)), 0, values.length - 1), clamp(Math.ceil(index(cal, e1)), 0, values.length - 1)];
  }

  function draw() {
    const W = canvas.clientWidth, H = canvas.clientHeight, ratio = devicePixelRatio || 1;
    if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
      canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    }
    const g = canvas.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, W, H);
    g.font = '400 13px "Barlow Semi Condensed", "Segoe UI", sans-serif';
    const gutter = Math.max(24, (W - 1280) / 2);
    const [e0, e1] = view, span = e1 - e0;
    let zoom = clamp((240 - span) / 180, 0, 1);                  // 0: overview, log; 1: one region, linear
    zoom = zoom * zoom * (3 - 2 * zoom);
    const left = gutter + 44, right = W - gutter, top = 12, strip = 72 * zoom, bottom = H - 28 - strip - 12 * zoom;
    box = { left, right };
    const x = e => left + (e - e0) / span * (right - left);

    const [i0, i1] = range(S.counts, S.cal, e0, e1);
    let max = 10;
    for (let i = i0; i <= i1; i++) max = Math.max(max, S.counts[i]);
    const low = 5, high = max * 1.6, linear = max * 1.12;
    const y = v => bottom - (bottom - top) * ((1 - zoom) * Math.log(Math.max(v, low) / low) / Math.log(high / low) + zoom * v / linear);

    // grid and axes
    g.lineWidth = 1; g.strokeStyle = COLOR.grid; g.fillStyle = COLOR.text; g.textBaseline = "middle"; g.textAlign = "right";
    const ticks = [];
    if (zoom < 0.5) for (let v = 10; v < high; v *= 10) ticks.push(v);
    else { const step = nice(linear / 4); for (let v = 0; v < linear; v += step) ticks.push(v); }
    for (const v of ticks) {
      const py = Math.round(y(v)) + 0.5;
      g.beginPath(); g.moveTo(left, py); g.lineTo(right, py); g.stroke();
      g.fillText(v.toLocaleString("en").replace(/,/g, "\u2009"), left - 8, py);
    }
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    const step = nice(span / Math.max(3, (right - left) / 130));
    for (let e = Math.ceil(e0 / step) * step; e <= e1; e += step) {
      if (x(e) > right - 48) break;
      g.fillText(+e.toFixed(1), x(e), H - 8);
    }
    g.textAlign = "right"; g.fillText("keV", right, H - 8);

    g.save(); g.beginPath(); g.rect(left, 0, right - left, H - 24); g.clip();
    // the fit under the counts: peak area on its continuum
    const fits = zoom > 0 ? S.fits.filter(f => f.e[f.e.length - 1] > e0 && f.e[0] < e1) : [];
    g.globalAlpha = zoom;
    for (const f of fits) {
      g.fillStyle = COLOR.area; g.beginPath();
      f.e.forEach((e, i) => g.lineTo(x(e), y(f.fit[i])));
      for (let i = f.e.length - 1; i >= 0; i--) g.lineTo(x(f.e[i]), y(f.cont[i]));
      g.fill();
    }
    g.globalAlpha = 1;
    trace(g, bkg, S.bkgCal, COLOR.bkg, x, y, e0, e1, left, right);
    trace(g, S.counts, S.cal, COLOR.sample, x, y, e0, e1, left, right);
    g.globalAlpha = zoom;
    for (const f of fits) {
      path(g, f.e, f.cont, x, y, COLOR.cont, 1, [4, 4]);
      path(g, f.e, f.fit, x, y, COLOR.fit, 1.5, []);
    }
    if (zoom > 0) {                                              // residuals, in standard deviations
      const mid = H - 28 - strip / 2, unit = strip / 2 / 4;
      g.lineWidth = 1; g.strokeStyle = COLOR.grid;
      for (const s of [-2, 0, 2]) { const py = Math.round(mid - s * unit) + 0.5; g.beginPath(); g.moveTo(left, py); g.lineTo(right, py); g.stroke(); }
      g.fillStyle = COLOR.sample;
      for (const f of fits) f.re.forEach((e, i) => { g.beginPath(); g.arc(x(e), mid - clamp(f.r[i], -4, 4) * unit, 2, 0, 7); g.fill(); });
    }
    g.globalAlpha = 1;
    g.restore();
    if (zoom > 0) {
      const mid = H - 28 - strip / 2, unit = strip / 8;
      g.globalAlpha = zoom; g.fillStyle = COLOR.text; g.textAlign = "right"; g.textBaseline = "middle";
      g.fillText("+2 σ", left - 8, mid - 2 * unit); g.fillText("−2 σ", left - 8, mid + 2 * unit);
      g.globalAlpha = 1; g.textBaseline = "alphabetic";
    }

    // names of the main lines
    g.font = '500 14px "Barlow Semi Condensed", "Segoe UI", sans-serif';
    for (const line of S.lines) {
      const px = x(line.energy);
      if (px < left || px > right || (span > 1000 && (W < 700 || line.energy < 100))) continue;   // no room for the name
      const c = Math.round(index(S.cal, line.energy));
      const height = Math.max(...S.counts.slice(Math.max(0, c - 3), c + 4));
      const flip = px + 56 > right;
      g.fillStyle = "#0f172a"; g.textAlign = flip ? "right" : "left";
      const at = [line.nuclide, px + (flip ? -7 : 7), Math.max(top + 12, y(height) + 8)];
      g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.strokeText(...at); g.fillText(...at);
    }

    if (drag && Math.abs(drag.to - drag.from) > 3) {
      g.fillStyle = "rgba(30, 64, 175, 0.12)";             // the accent #1e40af
      g.fillRect(Math.min(drag.from, drag.to), top, Math.abs(drag.to - drag.from), H - 28 - top);
    } else if (hover !== null && hover >= left && hover <= right) {
      const e = e0 + (hover - left) / (right - left) * span;
      const c = clamp(Math.round(index(S.cal, e)), 0, S.counts.length - 1);
      g.strokeStyle = "#94a3b8"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(Math.round(hover) + 0.5, top); g.lineTo(Math.round(hover) + 0.5, H - 28); g.stroke();
      g.font = '400 14px "Barlow Semi Condensed", "Segoe UI", sans-serif'; g.fillStyle = "#0f172a"; g.textAlign = "right";
      const text = `${energy(S.cal, c).toFixed(1)} keV, ${S.counts[c].toLocaleString("en").replace(/,/g, "\u2009")} counts`;
      const w = g.measureText(text).width;
      g.fillStyle = "#ffffff"; g.fillRect(right - w - 8, top, w + 8, 20);
      g.fillStyle = "#0f172a"; g.fillText(text, right - 4, top + 14);
    }
  }

  function trace(g, values, cal, color, x, y, e0, e1, left, right) {
    const [i0, i1] = range(values, cal, e0, e1);
    const perPixel = (i1 - i0) / (right - left);
    g.strokeStyle = color; g.lineWidth = 1.25; g.lineJoin = "round"; g.beginPath();
    if (perPixel > 1) {                                          // smallest and largest count of each pixel: no peak is lost
      for (let px = 0; px < right - left; px++) {
        const at = p => Math.round(index(cal, e0 + p / (right - left) * (e1 - e0)));
        const a = Math.max(0, at(px)), b = Math.min(values.length - 1, at(px + 1));
        if (a > b) continue;
        let lo = Infinity, hi = -Infinity;
        for (let i = a; i <= b; i++) { lo = Math.min(lo, values[i]); hi = Math.max(hi, values[i]); }
        g.lineTo(left + px, y(lo)); g.lineTo(left + px, y(hi));
      }
    } else {
      const half = cal[1] / 2;
      for (let i = i0; i <= i1; i++) { const e = energy(cal, i); g.lineTo(x(e - half), y(values[i])); g.lineTo(x(e + half), y(values[i])); }
    }
    g.stroke();
  }

  function path(g, e, v, x, y, color, width, dash) {
    g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.beginPath();
    e.forEach((value, i) => g.lineTo(x(value), y(v[i])));
    g.stroke(); g.setLineDash([]);
  }

  function nice(raw) {
    const p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  // A hover or a resize paints once; while the view moves, the spring loop paints every frame.
  function redraw() { if (moving) return; cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); }

  // The view moves as a spring on two values, the centre (keV) and the log of the width, so the width changes by
  // equal factors.  Critically damped (no overshoot), response 0.35 s.  A new target keeps the current position
  // and velocity: a held arrow key or a second chip glides on instead of starting the motion again.
  const OMEGA = 2 * Math.PI / 0.35;
  const pos = { c: FULL[1] / 2, L: Math.log(FULL[1]) }, vel = { c: 0, L: 0 }, aim = { ...pos };
  let moving = false, loop = 0, last = 0;

  function viewOf(p) {
    const width = Math.min(Math.exp(p.L), FULL[1]);
    const start = clamp(p.c - width / 2, FULL[0], FULL[1] - width);
    return [start, start + width];
  }

  function settle(v) { pos.c = aim.c = (v[0] + v[1]) / 2; pos.L = aim.L = Math.log(v[1] - v[0]); vel.c = vel.L = 0; }

  function step(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    for (const k of ["c", "L"]) {                                // exact critically damped step: x = (A + Bt) e^-wt
      const A = pos[k] - aim[k], B = vel[k] + OMEGA * A, e = Math.exp(-OMEGA * dt);
      pos[k] = aim[k] + (A + B * dt) * e;
      vel[k] = (B - OMEGA * (A + B * dt)) * e;
    }
    const width = Math.exp(aim.L);
    const done = Math.abs(pos.c - aim.c) < 1e-3 * width && Math.abs(vel.c) < 1e-2 * width
      && Math.abs(pos.L - aim.L) < 1e-4 && Math.abs(vel.L) < 1e-3;
    if (done) { pos.c = aim.c; pos.L = aim.L; vel.c = vel.L = 0; }
    view = viewOf(pos);
    draw();
    moving = !done;
    if (moving) loop = requestAnimationFrame(step);
  }

  function go(target) {
    const width = clamp(target[1] - target[0], 6, FULL[1]);
    const start = clamp((target[0] + target[1] - width) / 2, FULL[0], FULL[1] - width);
    aim.c = start + width / 2; aim.L = Math.log(width);
    if (still.matches) { cancelAnimationFrame(loop); moving = false; settle([start, start + width]); view = viewOf(pos); return redraw(); }
    if (!moving) { moving = true; last = performance.now(); cancelAnimationFrame(frame); loop = requestAnimationFrame(step); }
  }

  const number = (v, u) => {                                     // the uncertainty with two significant digits
    const digits = Math.max(0, 1 - Math.floor(Math.log10(u)));
    return `${v.toFixed(digits)} ± ${u.toFixed(digits)}`;
  };
  const thousands = v => v.toLocaleString("en").replace(/,/g, "\u2009");

  function choose(line) {
    selected = line;
    for (const b of buttons.children) b.setAttribute("aria-pressed", String(b.line === line));
    readout.innerHTML = line === null ? hint
      : `<span><b>${line.nuclide}</b> at ${line.energy.toFixed(2)} keV</span>
         <span>Net area <b>${thousands(line.area)} ± ${thousands(line.u_area)}</b></span>
         <span>Activity <b>${number(line.a, line.u)} Bq/kg</b></span>
         <span>Decision threshold <b>${line.ys.toPrecision(2)} Bq/kg</b></span>
         <span>Detection limit <b>${line.yh.toPrecision(2)} Bq/kg</b></span>`;
  }

  function show(line) {
    choose(line);
    go(line === null ? FULL : [line.energy - 14, line.energy + 14]);
  }

  for (const line of [null, ...S.lines]) {
    const b = document.createElement("button");
    b.type = "button"; b.line = line;
    b.innerHTML = line === null ? "<b>Whole spectrum</b>" : `<b>${line.nuclide}</b> ${line.energy.toFixed(1)}`;
    b.addEventListener("click", () => show(line));
    buttons.append(b);
  }
  choose(null);

  const at = event => event.clientX - canvas.getBoundingClientRect().left;
  const inPlot = px => clamp(px, box.left, box.right);           // the zoom box stops at the edges of the plot
  const toEnergy = px => view[0] + (px - box.left) / (box.right - box.left) * (view[1] - view[0]);
  canvas.addEventListener("pointerdown", event => { if (event.button) return; drag = { from: inPlot(at(event)), to: inPlot(at(event)) }; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener("pointermove", event => { hover = at(event); if (drag) drag.to = inPlot(hover); redraw(); });
  canvas.addEventListener("pointerleave", () => { hover = null; redraw(); });
  canvas.addEventListener("pointercancel", () => { drag = null; redraw(); });
  canvas.addEventListener("pointerup", event => {
    if (!drag) return;
    const { from } = drag, to = inPlot(at(event));
    drag = null;
    if (Math.abs(to - from) > 8) {
      choose(null);
      for (const b of buttons.children) b.setAttribute("aria-pressed", "false");
      return go([toEnergy(Math.min(from, to)), toEnergy(Math.max(from, to))]);
    }
    const near = S.lines.find(l => Math.abs(toEnergy(to) - l.energy) / (view[1] - view[0]) * (box.right - box.left) < 12);
    if (near && near !== selected) show(near);
  });
  canvas.addEventListener("dblclick", () => show(null));
  canvas.addEventListener("keydown", event => {
    const move = { ArrowLeft: [-0.2, -0.2], ArrowRight: [0.2, 0.2], "+": [0.25, -0.25], "-": [-0.5, 0.5] }[event.key];
    if (event.key === "Escape") return show(null);
    if (!move) return;
    event.preventDefault();
    const goal = viewOf(aim), w = goal[1] - goal[0];             // from the target: a held key keeps gliding
    go([goal[0] + move[0] * w, goal[1] + move[1] * w]);
  });
  // Trackpad pinch (and Ctrl + wheel): the energy under the pointer stays under it, 1:1 with the fingers.
  // A plain wheel still scrolls the page.
  canvas.addEventListener("wheel", event => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    const p = toEnergy(inPlot(at(event))), w = view[1] - view[0];
    const width = clamp(w * Math.exp(clamp(delta, -50, 50) * 0.01), 6, FULL[1]);
    const start = clamp(p - (p - view[0]) * width / w, FULL[0], FULL[1] - width);
    cancelAnimationFrame(loop); moving = false;
    view = [start, start + width]; settle(view); redraw();
    if (selected === null) buttons.children[0].setAttribute("aria-pressed", String(width >= FULL[1]));
  }, { passive: false });
  new ResizeObserver(redraw).observe(canvas);
  document.fonts.ready.then(redraw);
  // Touch screens show :active (the press state of buttons and links) only when a touchstart listener exists.
  document.addEventListener("touchstart", () => {}, { passive: true });
  const asked = S.lines.find(l => "#" + l.nuclide === location.hash);   // index.html#Cs-137 opens on that line
  if (asked) { choose(asked); view = [asked.energy - 14, asked.energy + 14]; settle(view); }

  const decodeContact = el => (el.dataset.c || "").split(",").filter(Boolean).map(n => String.fromCharCode(Number(n) ^ 42)).join("");
  for (const link of document.querySelectorAll(".contact-link[data-c]")) {
    link.addEventListener("click", event => {
      event.preventDefault();
      const addr = decodeContact(link);
      if (addr) window.location.href = `mailto:${addr}?subject=${encodeURIComponent("GLysis2 licence request")}`;
    });
  }
  for (const btn of document.querySelectorAll(".copy-email[data-c]")) {
    btn.addEventListener("click", async () => {
      const addr = decodeContact(btn);
      if (!addr) return;
      try {
        await navigator.clipboard.writeText(addr);
        const orig = btn.textContent;
        btn.textContent = "address copied";
        setTimeout(() => { btn.textContent = orig; }, 2500);
      } catch {
        window.location.href = `mailto:${addr}?subject=${encodeURIComponent("GLysis2 licence request")}`;
      }
    });
  }
})();
