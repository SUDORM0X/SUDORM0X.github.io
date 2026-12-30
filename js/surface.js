/* surface.js — "attack surface" panel: a research hub in the middle, six domains around it,
   PCB-style traces between them. Every few seconds a domain is probed (green packets out),
   lights up, and sends findings back (blue packets); the caption decodes the domain's one-liner
   and a small log scrolls underneath. Hover a node to probe it now; click to jump to the section.
   Pauses off-screen / tab hidden; static frame with reduced motion. */
let MF_SURFACE_CUR = null;
function mountSurface() {
  if (MF_SURFACE_CUR) { MF_SURFACE_CUR.stop(); MF_SURFACE_CUR = null; }
  const cv = document.getElementById("surface-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = window.SITE, D = S.surface;
  const cap = document.getElementById("surface-cap"), log = document.getElementById("surface-log");
  const lang = () => (window.MF && window.MF.lang) || "en";
  const T = (v) => (typeof v === "object" ? v[lang()] || v.en : v);

  let W = 0, H = 0, dpr = 1, nodes = [], hub = { x: 0, y: 0 }, packets = [], raf = 0, running = false, last = 0;
  let active = -1, nextProbe = 1200, hover = -1, capRaf = 0, logLines = [];
  const rnd = (s) => s[(Math.random() * s.length) | 0];

  function layout() {
    const r = cv.getBoundingClientRect();
    W = Math.max(280, r.width); H = Math.max(280, r.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    hub = { x: W / 2, y: H / 2 };
    const R = Math.min(W, H) * 0.36, n = D.nodes.length;
    nodes = D.nodes.map((d, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const x = hub.x + Math.cos(a) * R * (W > H ? 1.1 : 1), y = hub.y + Math.sin(a) * R;
      // PCB path: horizontal then 45° then vertical
      const dx = x - hub.x, dy = y - hub.y, s = Math.min(Math.abs(dx), Math.abs(dy)) * 0.55;
      const mid = [hub.x + Math.sign(dx) * (Math.abs(dx) - s), hub.y + Math.sign(dy) * (Math.abs(dy) - s)];
      const path = Math.abs(dx) > Math.abs(dy) ? [[hub.x, hub.y], [mid[0], hub.y], [x, y]] : [[hub.x, hub.y], [hub.x, mid[1]], [x, y]];
      const seg = []; let L = 0;
      for (let k = 1; k < path.length; k++) { const l = Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]); seg.push(l); L += l; }
      return { ...d, x, y, path, seg, L, glow: 0, pulse: 0, a };
    });
    if (reduce) { for (const nd of nodes) nd.glow = 0.6; draw(0); }
  }
  const at = (nd, s) => {
    let i = 0; while (i < nd.seg.length - 1 && s > nd.seg[i]) { s -= nd.seg[i]; i++; }
    const a = nd.path[i], b = nd.path[i + 1], k = Math.max(0, Math.min(1, s / nd.seg[i]));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };

  function decode(el, text) {
    cancelAnimationFrame(capRaf);
    if (reduce) { el.textContent = text; return; }
    const glyphs = "!<>-_/[]{}=+*^?#", t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 520), n = Math.floor(p * text.length);
      el.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === " " ? " " : rnd(glyphs))).join("");
      if (p < 1) capRaf = requestAnimationFrame(step);
    };
    capRaf = requestAnimationFrame(step);
  }
  function addLog(line) {
    logLines.push(line); if (logLines.length > 4) logLines.shift();
    if (log) log.innerHTML = logLines.map((l, i) => `<span style="opacity:${(0.35 + (i / 4) * 0.65).toFixed(2)}">${l}</span>`).join("\n");
  }

  function probe(i, now) {
    active = i; const nd = nodes[i];
    for (let k = 0; k < 3; k++) packets.push({ n: i, s: -k * 26, v: 0.22, out: true });
    if (cap) decode(cap, `${T(nd.label)} — ${T(nd.desc)}`);
    addLog(`<i>probe</i> → ${nd.id}.${lang() === "it" ? "sonda" : "systems"}`);
    const findings = 1 + ((Math.random() * 3) | 0);
    setTimeout(() => { if (active === i) { for (let k = 0; k < findings; k++) packets.push({ n: i, s: nd.L + k * 24, v: 0.2, out: false }); addLog(`<b>${findings} ${lang() === "it" ? (findings === 1 ? "finding" : "finding") : (findings === 1 ? "finding" : "findings")}</b> ← ${nd.id}`); } }, 1500);
    nd.pulse = 1;
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(50, now - (last || now)); last = now;
    if (now > nextProbe) { nextProbe = now + 2800 + Math.random() * 900; probe(hover >= 0 ? hover : (active + 1 + ((Math.random() * (nodes.length - 1)) | 0)) % nodes.length, now); }
    for (const nd of nodes) { nd.glow += ((nodes.indexOf(nd) === active ? 1 : 0) - nd.glow) * 0.06; nd.pulse = Math.max(0, nd.pulse - dt / 900); }
    for (let i = packets.length - 1; i >= 0; i--) { const p = packets[i]; p.s += (p.out ? 1 : -1) * p.v * dt; if (p.s > nodes[p.n].L + 10 || p.s < -40) packets.splice(i, 1); }
    draw(now);
    raf = requestAnimationFrame(frame);
  }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const small = W < 520;
    // traces
    for (const nd of nodes) {
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,255,255,${(0.09 + nd.glow * 0.25).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(nd.path[0][0], nd.path[0][1]); for (let k = 1; k < nd.path.length; k++) ctx.lineTo(nd.path[k][0], nd.path[k][1]); ctx.stroke();
      if (nd.glow > 0.02) { ctx.strokeStyle = `rgba(67,217,160,${(nd.glow * 0.35).toFixed(3)})`; ctx.lineWidth = 2; ctx.stroke(); }
    }
    // packets
    for (const p of packets) {
      const nd = nodes[p.n], q = at(nd, Math.max(0, Math.min(nd.L, p.s))), col = p.out ? "67,217,160" : "90,169,255";
      const tailEnd = at(nd, Math.max(0, Math.min(nd.L, p.s + (p.out ? -22 : 22))));
      const g = ctx.createLinearGradient(tailEnd[0], tailEnd[1], q[0], q[1]); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},.9)`);
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tailEnd[0], tailEnd[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      ctx.fillStyle = `rgba(${col},1)`; ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(q[0], q[1], 2, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    }
    // hub
    const t = now / 1000;
    ctx.strokeStyle = "rgba(67,217,160,.5)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 14; ctx.strokeStyle = "rgba(90,169,255,.45)";
    ctx.beginPath(); ctx.arc(hub.x, hub.y, 40, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(6,7,8,.9)"; ctx.beginPath(); ctx.arc(hub.x, hub.y, 29, 0, Math.PI * 2); ctx.fill();
    // chip glyph in the hub
    ctx.strokeStyle = "#43D9A0"; ctx.lineWidth = 1.4;
    ctx.strokeRect(hub.x - 9, hub.y - 9, 18, 18); ctx.fillStyle = `rgba(67,217,160,${(0.35 + Math.sin(t * 2.4) * 0.25).toFixed(2)})`; ctx.fillRect(hub.x - 4, hub.y - 4, 8, 8);
    for (const o of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(hub.x + o, hub.y - 9); ctx.lineTo(hub.x + o, hub.y - 14); ctx.moveTo(hub.x + o, hub.y + 9); ctx.lineTo(hub.x + o, hub.y + 14); ctx.moveTo(hub.x - 9, hub.y + o); ctx.lineTo(hub.x - 14, hub.y + o); ctx.moveTo(hub.x + 9, hub.y + o); ctx.lineTo(hub.x + 14, hub.y + o); ctx.stroke(); }
    ctx.font = `500 ${small ? 9 : 10}px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillStyle = "rgba(163,172,181,.9)";
    ctx.fillText("RESEARCH", hub.x, hub.y + 48);
    // nodes
    for (const nd of nodes) {
      const g = nd.glow, r = 7 + g * 3;
      if (nd.pulse > 0) { ctx.strokeStyle = `rgba(67,217,160,${(nd.pulse * 0.6).toFixed(2)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(nd.x, nd.y, 10 + (1 - nd.pulse) * 26, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = "rgba(6,7,8,1)"; ctx.beginPath(); ctx.arc(nd.x, nd.y, r + 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(${g > 0.5 ? "67,217,160" : "255,255,255"},${(0.35 + g * 0.6).toFixed(2)})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.rect(nd.x - r, nd.y - r, r * 2, r * 2); ctx.stroke();
      ctx.fillStyle = `rgba(67,217,160,${(0.15 + g * 0.8).toFixed(2)})`; ctx.fillRect(nd.x - r + 3, nd.y - r + 3, r * 2 - 6, r * 2 - 6);
      // label
      const label = T(nd.label), right = nd.x > hub.x + 10, below = Math.abs(nd.x - hub.x) <= 10;
      ctx.font = `500 ${small ? 10 : 11.5}px "JetBrains Mono", monospace`; ctx.textBaseline = "middle";
      ctx.textAlign = below ? "center" : right ? "left" : "right";
      ctx.fillStyle = g > 0.5 ? "#EDF0F2" : "rgba(163,172,181,.95)";
      const tw = ctx.measureText(label.toUpperCase()).width;
      // if the label would run off the canvas, put it under the node instead
      const off = !below && (right ? nd.x + 18 + tw > W - 6 : nd.x - 18 - tw < 6);
      if (off) { ctx.textAlign = "center"; ctx.fillText(label.toUpperCase(), Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, nd.x)), nd.y + 24); }
      else ctx.fillText(label.toUpperCase(), below ? nd.x : nd.x + (right ? 18 : -18), below ? nd.y + (nd.y < hub.y ? -22 : 22) : nd.y);
    }
  }

  const start = () => { if (running || reduce) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const hit = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left), y = (e.clientY - r.top); return nodes.findIndex((n) => Math.hypot(n.x - x, n.y - y) < 22); };
  cv.addEventListener("pointermove", (e) => { const h = hit(e); if (h !== hover) { hover = h; cv.style.cursor = h >= 0 ? "pointer" : ""; if (h >= 0 && h !== active) { probe(h, performance.now()); nextProbe = performance.now() + 3200; } } }, { passive: true });
  cv.addEventListener("pointerleave", () => { hover = -1; cv.style.cursor = ""; });
  cv.addEventListener("click", (e) => { const h = hit(e); if (h >= 0 && nodes[h].href && window.MF) window.MF.go(nodes[h].href.slice(1)); });

  layout();
  if (reduce && cap) cap.textContent = T(D.hint || D.text);
  let rt; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const r = cv.getBoundingClientRect(); if (Math.abs(r.width - W) > 4) layout(); }, 150); }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop())); io.observe(cv);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  MF_SURFACE_CUR = { stop: () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); cancelAnimationFrame(capRaf); } };
}
mountSurface();
document.addEventListener("mf:render", mountSurface);
