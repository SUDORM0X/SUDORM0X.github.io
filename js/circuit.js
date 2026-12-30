/* circuit.js — printed-circuit background for the hero.
   Traces are generated once on a grid (Manhattan paths with 45° corners, pads at the ends, vias on long runs)
   and drawn to an offscreen layer; each frame only adds the light pulses travelling along them
   and a soft highlight around the pointer. Pauses off-screen / tab hidden; static frame with reduced motion. */
(() => {
  const cv = document.getElementById("circuit");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const hero = cv.parentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, dpr = 1, layer = null, traces = [], pulses = [], raf = 0, running = false, last = 0, nextPulse = 0;
  const ptr = { x: -1e4, y: -1e4 };
  const CELL = 30;

  function gen() {
    const cols = Math.ceil(W / CELL) + 2, rows = Math.ceil(H / CELL) + 2, used = new Set();
    const key = (c, r) => c * 10000 + r;
    traces = [];
    const want = Math.round((cols * rows) / 34);
    let tries = 0;
    while (traces.length < want && tries++ < want * 12) {
      let c = (Math.random() * cols) | 0, r = (Math.random() * rows) | 0;
      if (used.has(key(c, r))) continue;
      const pts = [[c, r]]; used.add(key(c, r));
      let dir = [[1, 0], [-1, 0], [0, 1], [0, -1]][(Math.random() * 4) | 0];
      const len = 4 + ((Math.random() * 11) | 0);
      for (let i = 0; i < len; i++) {
        // sometimes bend 45°: step diagonally then continue on the new axis
        if (Math.random() < 0.22) {
          const turn = Math.random() < 0.5 ? 1 : -1;
          const nd = dir[0] ? [0, turn] : [turn, 0];
          const dc = c + dir[0] + nd[0], dr = r + dir[1] + nd[1];
          if (dc < 0 || dr < 0 || dc >= cols || dr >= rows || used.has(key(dc, dr))) break;
          c = dc; r = dr; dir = nd; used.add(key(c, r)); pts.push([c, r]);
          continue;
        }
        const nc = c + dir[0], nr = r + dir[1];
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || used.has(key(nc, nr))) break;
        c = nc; r = nr; used.add(key(c, r));
        const lastP = pts[pts.length - 1], prev = pts[pts.length - 2];
        // extend straight runs instead of adding points
        if (prev && prev[0] - lastP[0] === lastP[0] - c && prev[1] - lastP[1] === lastP[1] - r) { lastP[0] = c; lastP[1] = r; }
        else pts.push([c, r]);
      }
      if (pts.length < 2) continue;
      const P = pts.map(([x, y]) => [x * CELL - CELL / 2, y * CELL - CELL / 2]);
      const seg = []; let L = 0;
      for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); L += l; }
      if (L < CELL * 3) continue;
      traces.push({ P, seg, L, via: L > CELL * 7 ? P[(P.length / 2) | 0] : null });
    }
  }

  function drawLayer() {
    layer = document.createElement("canvas");
    layer.width = cv.width; layer.height = cv.height;
    const g = layer.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 1;
    for (const t of traces) {
      g.strokeStyle = "rgba(255,255,255,.075)";
      g.beginPath(); g.moveTo(t.P[0][0], t.P[0][1]); for (let i = 1; i < t.P.length; i++) g.lineTo(t.P[i][0], t.P[i][1]); g.stroke();
      g.fillStyle = "rgba(255,255,255,.12)";
      for (const e of [t.P[0], t.P[t.P.length - 1]]) g.fillRect(e[0] - 2.5, e[1] - 2.5, 5, 5);
      if (t.via) { g.strokeStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.arc(t.via[0], t.via[1], 2.6, 0, Math.PI * 2); g.stroke(); }
    }
  }

  function size() {
    const r = hero.getBoundingClientRect();
    W = Math.max(320, r.width); H = Math.max(320, r.height);
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    gen(); drawLayer(); pulses = [];
    if (reduce) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0); }
  }

  const pointAt = (t, s) => {
    let i = 0; while (i < t.seg.length - 1 && s > t.seg[i]) { s -= t.seg[i]; i++; }
    const a = t.P[i], b = t.P[i + 1], k = Math.max(0, Math.min(1, s / t.seg[i]));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };

  function frame(now) {
    if (!running) return;
    const dt = Math.min(50, now - (last || now)); last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // pointer highlight: the traces close to the cursor get a little brighter
    if (ptr.x > -1000) {
      ctx.save(); ctx.beginPath(); ctx.arc(ptr.x, ptr.y, 170, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = 0.9; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (now > nextPulse && pulses.length < 9 && traces.length) {
      nextPulse = now + 900 + Math.random() * 1200;
      const t = traces[(Math.random() * traces.length) | 0];
      pulses.push({ t, s: 0, v: 0.05 + Math.random() * 0.05, g: Math.random() < 0.72 });
    }
    ctx.lineCap = "round"; ctx.lineWidth = 1.6;
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.s += p.v * dt;
      if (p.s > p.t.L + 60) { pulses.splice(i, 1); continue; }
      const col = p.g ? "67,217,160" : "90,169,255", tail = 54, n = 9;
      let prev = pointAt(p.t, Math.min(p.t.L, Math.max(0, p.s - tail)));
      for (let k = 1; k <= n; k++) {
        const s = Math.min(p.t.L, Math.max(0, p.s - tail + (tail * k) / n));
        const q = pointAt(p.t, s);
        ctx.strokeStyle = `rgba(${col},${(0.08 + (k / n) * 0.75).toFixed(2)})`;
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        prev = q;
      }
      const head = pointAt(p.t, Math.min(p.t.L, p.s));
      ctx.fillStyle = `rgba(${col},.95)`; ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(head[0], head[1], 1.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      // light up the end pad when the pulse arrives
      if (p.s > p.t.L - 2) { const e = p.t.P[p.t.P.length - 1]; ctx.fillStyle = `rgba(${col},.8)`; ctx.fillRect(e[0] - 3, e[1] - 3, 6, 6); }
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (running || reduce) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  size();
  start();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const r = hero.getBoundingClientRect(); if (Math.abs(r.width - W) > 4 || Math.abs(r.height - H) > 40) size(); }, 160); });
  hero.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; }, { passive: true });
  hero.addEventListener("pointerleave", () => { ptr.x = ptr.y = -1e4; });
  new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop())).observe(cv);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
})();
