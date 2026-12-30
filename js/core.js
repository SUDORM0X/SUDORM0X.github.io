/* core.js — the "core": a 3D cloud of code glyphs shaped like a microchip, turning very slowly.
   Click it and it bursts and reassembles into something else (lock → globe → shield → neural net → lattice);
   left alone for a while, it returns to the chip.
   - particles are springs: they fly in, burst apart and snap back into the next shape
   - the whole cloud tilts toward the pointer; glyphs near the pointer get pushed away
   - glyphs come from a pre-rendered sprite atlas, coloured by depth (green front → blue back)
   - click / tap the core to morph right away
   Pauses when off-screen / tab hidden; draws one static frame with reduced motion. */
(() => {
  const cv = document.getElementById("core");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hud = document.getElementById("hud-state");
  const label = document.getElementById("core-label");

  const GLYPHS = "01{}<>/;#$@·×+=";
  // depth tiers, front → back
  const TIERS = ["#6BF0BE", "#43D9A0", "#4ACBC3", "#54B9E4", "#5AA9FF", "#3E7ED8"];
  const HOT = "#FFFFFF";
  const SHAPES = ["chip", "lock", "globe", "shield", "neural", "lattice", "skull"];
  const BURST = 520, CYCLE = 10000, FLAT = new Set(["chip", "lock", "shield", "skull"]);
  let lastMorph = 0, ghost = document.documentElement.classList.contains("ghost");
  const home = () => (ghost ? 6 : 0);
  const nextShape = () => { const order = ghost ? [6, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]; const i = order.indexOf(shape); return order[(i + 1) % order.length]; };
  let flat = 1;

  let L = 0, R = 0, dpr = 1, cell = 7, gs = 0, N = 0;
  let parts = [], targets = [], built = false, atlas = null, atlasMap = new Map();
  let running = false, raf = 0, t0 = 0, lastNow = 0, lastFlip = 0;
  let shape = 0, phase = "intro", phaseAt = 0;
  let boost = 0, perfN = 0, perfSum = 0;
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
  const ptr = { x: -1e4, y: -1e4 };
  const rnd = (s) => s[(Math.random() * s.length) | 0];
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- shape generators: each returns N points in [-1, 1]^3 ---------- */
  // sample points along weighted segments [x1,y1,z1,x2,y2,z2]
  function fromSegments(segs, n, jitter = 0.012) {
    const w = segs.map((s) => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) || 1e-3);
    const total = w.reduce((a, b) => a + b, 0);
    const out = [];
    for (let i = 0; i < n; i++) {
      let r = Math.random() * total, k = 0;
      while (k < w.length - 1 && r > w[k]) { r -= w[k]; k++; }
      const s = segs[k], t = Math.random();
      out.push([s[0] + (s[3] - s[0]) * t + rand(-jitter, jitter), s[1] + (s[4] - s[1]) * t + rand(-jitter, jitter), s[2] + (s[5] - s[2]) * t + rand(-jitter, jitter)]);
    }
    return out;
  }
  const ring = (r, n, tilt = [0, 0], z = 0, cx = 0, cy = 0) => {
    const segs = [];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      segs.push([cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z, cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z]);
    }
    return tilt[0] || tilt[1] ? segs.map((s) => [...rot(s.slice(0, 3), tilt), ...rot(s.slice(3), tilt)]) : segs;
  };
  function rot([x, y, z], [ax, ay]) {
    let cy = Math.cos(ax), sy = Math.sin(ax);
    [y, z] = [y * cy - z * sy, y * sy + z * cy];
    cy = Math.cos(ay); sy = Math.sin(ay);
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    return [x, y, z];
  }
  const cluster = (c, n, r) => Array.from({ length: n }, () => {
    const u = Math.random(), v = Math.random(), th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), rr = r * Math.cbrt(Math.random());
    return [c[0] + rr * Math.sin(ph) * Math.cos(th), c[1] + rr * Math.sin(ph) * Math.sin(th), c[2] + rr * Math.cos(ph)];
  });

  const gen = {
    // layered neural network: nodes on 4 planes, points along the connections
    neural(n) {
      const layers = [[-0.78, 4], [-0.26, 6], [0.26, 6], [0.78, 3]];
      const nodes = layers.map(([x, k]) => Array.from({ length: k }, (_, i) => {
        const a = (i / k) * Math.PI * 2 + x, r = k > 4 ? 0.62 : 0.4;
        return [x, Math.sin(a) * r, Math.cos(a) * r * 0.9];
      }));
      const segs = [];
      for (let l = 0; l < nodes.length - 1; l++) for (const a of nodes[l]) for (const b of nodes[l + 1]) if (Math.random() < 0.7) segs.push([...a, ...b]);
      const out = fromSegments(segs, Math.round(n * 0.62), 0.006);
      const all = nodes.flat(), per = Math.ceil((n - out.length) / all.length);
      for (const c of all) out.push(...cluster(c, per, 0.075));
      return out.slice(0, n);
    },
    // microchip: die with a double edge, inner traces, 8 pins per side, dense core — a thin slab in z
    chip(n) {
      const segs = [], D = 0.56, z = 0.045;
      const sq = (h, zz) => [[-h, -h, zz, h, -h, zz], [h, -h, zz, h, h, zz], [h, h, zz, -h, h, zz], [-h, h, zz, -h, -h, zz]];
      segs.push(...sq(D, z), ...sq(D, -z), ...sq(D - 0.07, z));
      for (const c of [[-D, -D], [D, -D], [D, D], [-D, D]]) segs.push([c[0], c[1], z, c[0], c[1], -z]); // vertical edges
      // pins
      for (let i = 0; i < 8; i++) {
        const o = -D + 0.07 + (i * (2 * D - 0.14)) / 7;
        segs.push([o, -D, 0, o, -0.9, 0], [o, D, 0, o, 0.9, 0], [-D, o, 0, -0.9, o, 0], [D, o, 0, 0.9, o, 0]);
      }
      // inner traces: a grid with 45° stubs toward the core
      for (const k of [-0.3, 0, 0.3]) { segs.push([-D + 0.1, k, z, -0.2, k, z], [0.2, k, z, D - 0.1, k, z], [k, -D + 0.1, z, k, -0.2, z], [k, 0.2, z, k, D - 0.1, z]); }
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) segs.push([sx * 0.42, sy * 0.42, z, sx * 0.2, sy * 0.2, z]);
      segs.push(...sq(0.19, z + 0.02));
      const out = fromSegments(segs, Math.round(n * 0.84), 0.006);
      while (out.length < n) { out.push([rand(-0.16, 0.16), rand(-0.16, 0.16), z + 0.02 + rand(-0.02, 0.05)]); }
      return out;
    },
    // padlock: shackle + body + keyhole
    lock(n) {
      const segs = [], z = 0.04;
      const arc = (r, cx, cy, a0, a1, zz, m = 26) => { for (let i = 0; i < m; i++) { const t0 = a0 + ((a1 - a0) * i) / m, t1 = a0 + ((a1 - a0) * (i + 1)) / m; segs.push([cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, zz, cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, zz]); } };
      for (const zz of [z, -z]) {
        arc(0.42, 0, -0.3, Math.PI, Math.PI * 2, zz); arc(0.3, 0, -0.3, Math.PI, Math.PI * 2, zz);
        segs.push([-0.42, -0.3, zz, -0.42, 0.02, zz], [0.42, -0.3, zz, 0.42, 0.02, zz], [-0.3, -0.3, zz, -0.3, 0.02, zz], [0.3, -0.3, zz, 0.3, 0.02, zz]);
        // body (rounded rectangle)
        const L = -0.62, Rr = 0.62, T = 0.02, B = 0.82, c = 0.1;
        segs.push([L + c, T, zz, Rr - c, T, zz], [Rr, T + c, zz, Rr, B - c, zz], [Rr - c, B, zz, L + c, B, zz], [L, B - c, zz, L, T + c, zz]);
        arc(c, Rr - c, T + c, -Math.PI / 2, 0, zz, 6); arc(c, Rr - c, B - c, 0, Math.PI / 2, zz, 6); arc(c, L + c, B - c, Math.PI / 2, Math.PI, zz, 6); arc(c, L + c, T + c, Math.PI, Math.PI * 1.5, zz, 6);
      }
      for (const [x, y] of [[-0.62, 0.02], [0.62, 0.02], [-0.62, 0.82], [0.62, 0.82]]) segs.push([x, y, z, x, y, -z]);
      arc(0.1, 0, 0.36, 0, Math.PI * 2, z + 0.01, 20); segs.push([-0.04, 0.44, z + 0.01, -0.05, 0.64, z + 0.01], [0.04, 0.44, z + 0.01, 0.05, 0.64, z + 0.01], [-0.05, 0.64, z + 0.01, 0.05, 0.64, z + 0.01]);
      const out = fromSegments(segs, Math.round(n * 0.78), 0.006);
      while (out.length < n) out.push([rand(-0.58, 0.58), rand(0.06, 0.78), rand(-z, z) * 0.6]); // sparse body fill
      return out;
    },
    // skull (ghost mode only): cranium, eye sockets, nasal cavity, jaw with teeth
    skull(n) {
      const segs = [], z = 0.04;
      const arc = (r, cx, cy, a0, a1, zz, m = 28, ry = r) => { for (let i = 0; i < m; i++) { const t0 = a0 + ((a1 - a0) * i) / m, t1 = a0 + ((a1 - a0) * (i + 1)) / m; segs.push([cx + Math.cos(t0) * r, cy + Math.sin(t0) * ry, zz, cx + Math.cos(t1) * r, cy + Math.sin(t1) * ry, zz]); } };
      for (const zz of [z, -z]) {
        arc(0.62, 0, -0.18, Math.PI * 0.92, Math.PI * 2.08, zz, 40, 0.6);          // cranium
        segs.push([-0.6, -0.1, zz, -0.5, 0.3, zz], [0.6, -0.1, zz, 0.5, 0.3, zz]);  // temples → cheeks
        segs.push([-0.5, 0.3, zz, -0.3, 0.42, zz], [0.5, 0.3, zz, 0.3, 0.42, zz]);
        segs.push([-0.3, 0.42, zz, -0.3, 0.78, zz], [0.3, 0.42, zz, 0.3, 0.78, zz], [-0.3, 0.78, zz, 0.3, 0.78, zz]); // jaw
        for (const x of [-0.18, -0.06, 0.06, 0.18]) segs.push([x, 0.5, zz, x, 0.78, zz]); // teeth
        segs.push([-0.3, 0.5, zz, 0.3, 0.5, zz]);
      }
      for (const [x, y] of [[-0.62, -0.1], [0.62, -0.1], [-0.3, 0.78], [0.3, 0.78]]) segs.push([x, y, z, x, y, -z]);
      const out = fromSegments(segs, Math.round(n * 0.62), 0.006);
      // eye sockets + nose as dense fills
      while (out.length < n) {
        const k = Math.random();
        if (k < 0.42) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()); out.push([-0.24 + Math.cos(a) * 0.14 * r, -0.02 + Math.sin(a) * 0.12 * r, z + rand(0, 0.03)]); }
        else if (k < 0.84) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()); out.push([0.24 + Math.cos(a) * 0.14 * r, -0.02 + Math.sin(a) * 0.12 * r, z + rand(0, 0.03)]); }
        else { const u = Math.random(); out.push([rand(-0.07, 0.07) * u, 0.18 + u * 0.18, z + rand(0, 0.03)]); }
      }
      return out;
    },
    // globe: fibonacci sphere + three tilted orbits
    globe(n) {
      const out = [], m = Math.round(n * 0.64), ga = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < m; i++) {
        const y = 1 - (i / (m - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
        out.push([Math.cos(th) * r * 0.82, y * 0.82, Math.sin(th) * r * 0.82]);
      }
      const segs = [...ring(1.05, 80, [1.1, 0.3]), ...ring(1.05, 80, [1.1, 2.4]), ...ring(0.98, 80, [0.25, 1.2])];
      out.push(...fromSegments(segs, n - out.length, 0.008));
      return out;
    },
    // hexagonal shield: double outline + honeycomb inside
    shield(n) {
      const hex = (r, z = 0) => { const s = []; for (let i = 0; i < 6; i++) { const a0 = (i / 6) * Math.PI * 2 + Math.PI / 6, a1 = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6; s.push([Math.cos(a0) * r, Math.sin(a0) * r, z, Math.cos(a1) * r, Math.sin(a1) * r, z]); } return s; };
      const segs = [...hex(1.02), ...hex(1.02, 0.05), ...hex(0.92, -0.02)];
      // honeycomb cells
      const cr = 0.2, dx = cr * Math.sqrt(3), dy = cr * 1.5;
      for (let row = -3; row <= 3; row++) for (let col = -3; col <= 3; col++) {
        const cx = col * dx + (row % 2 ? dx / 2 : 0), cy = row * dy;
        if (Math.hypot(cx, cy) > 0.72) continue;
        segs.push(...hex(cr).map((s) => [s[0] + cx, s[1] + cy, s[2], s[3] + cx, s[4] + cy, s[5]]));
      }
      const out = fromSegments(segs, Math.round(n * 0.92), 0.008);
      while (out.length < n) out.push(...cluster([0, 0, 0], 1, 0.12));
      return out.slice(0, n);
    },
    // post-quantum lattice: 5×5×5 grid with edges
    lattice(n) {
      const k = 5, st = 1.5 / (k - 1), pts = [];
      for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) pts.push([-0.75 + x * st, -0.75 + y * st, -0.75 + z * st]);
      const segs = [];
      for (const p of pts) for (const d of [[st, 0, 0], [0, st, 0], [0, 0, st]]) {
        const q = [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
        if (q[0] <= 0.76 && q[1] <= 0.76 && q[2] <= 0.76) segs.push([...p, ...q]);
      }
      const out = fromSegments(segs, Math.round(n * 0.55), 0.004);
      const per = Math.ceil((n - out.length) / pts.length);
      for (const p of pts) out.push(...cluster(p, per, 0.04));
      return out.slice(0, n);
    },
  };

  /* ---------- glyph atlas ---------- */
  const SIZES = [0.72, 0.88, 1.04, 1.2]; // perspective buckets, small → large
  function buildAtlas() {
    gs = Math.ceil(cell * 1.9 * dpr);
    const cols = GLYPHS.length, rows = (TIERS.length + 1) * SIZES.length;
    atlas = document.createElement("canvas");
    atlas.width = cols * gs; atlas.height = rows * gs;
    const a = atlas.getContext("2d");
    a.textAlign = "center"; a.textBaseline = "middle";
    atlasMap = new Map();
    SIZES.forEach((sz, si) => {
      a.font = `500 ${(cell * 1.2 * sz * dpr).toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      [...TIERS, HOT].forEach((col, ti) => {
        const r = si * (TIERS.length + 1) + ti;
        a.fillStyle = col;
        [...GLYPHS].forEach((ch, c) => { a.fillText(ch, c * gs + gs / 2, r * gs + gs / 2 + dpr * 0.5); atlasMap.set(si * 100 + ti + ch, [c * gs, r * gs]); });
      });
    });
  }

  /* ---------- build ---------- */
  function build(skipIntro) {
    const rect = cv.getBoundingClientRect();
    ghost = document.documentElement.classList.contains("ghost");
    L = Math.max(160, Math.min(rect.width, rect.height));
    R = L * 0.33;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(L * dpr); cv.height = Math.round(L * dpr);
    cell = Math.max(5.5, Math.min(7.5, L / 56));
    buildAtlas();
    N = Math.round(Math.min(1450, Math.max(650, L * 3.8)) * Math.pow(0.68, boost));
    shape = home();
    targets = SHAPES.map((s) => gen[s](N));
    parts = [];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), d = R * rand(2.2, 4.5);
      const far = [Math.sin(b) * Math.cos(a) * d, Math.sin(b) * Math.sin(a) * d, Math.cos(b) * d];
      const t = targets[shape][i];
      parts.push({ x: skipIntro ? t[0] * R : far[0], y: skipIntro ? t[1] * R : far[1], z: skipIntro ? t[2] * R : far[2], vx: 0, vy: 0, vz: 0, ox: 0, oy: 0, ch: rnd(GLYPHS), a: rand(0.55, 1), sx: 0, sy: 0, sz: 0, sc: 1 });
    }
    t0 = performance.now(); lastNow = 0; perfN = 0; perfSum = 0;
    phase = skipIntro ? "stable" : "intro"; phaseAt = 0;
    built = true;
    setLabel();
    if (reduce) { for (let i = 0; i < N; i++) { const t = targets[shape][i]; parts[i].x = t[0] * R; parts[i].y = t[1] * R; parts[i].z = t[2] * R; } draw(0, true); if (hud) hud.textContent = `${SHAPES[shape]} ${String(shape + 1).padStart(2, "0")}/${String(SHAPES.length).padStart(2, "0")}`; }
  }

  /* ---------- label + hud ---------- */
  let scrRaf = 0;
  function setLabel() {
    if (!label) return;
    const lang = (window.MF && window.MF.lang) || "en";
    const NAMES = { chip: ["chip", "chip"], lock: ["lock", "lucchetto"], globe: ["globe", "globo"], shield: ["shield", "scudo"], neural: ["neural net", "rete neurale"], lattice: ["lattice", "reticolo"], skull: ["ghost", "ghost"] };
    const text = NAMES[SHAPES[shape]][lang === "it" ? 1 : 0];
    if (reduce) { label.textContent = text; return; }
    cancelAnimationFrame(scrRaf);
    const glyphs = "!<>-_/[]{}=+*^?#", start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 600), n = Math.floor(p * text.length);
      label.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === " " ? " " : rnd(glyphs))).join("");
      if (p < 1) scrRaf = requestAnimationFrame(step);
    };
    scrRaf = requestAnimationFrame(step);
  }
  const morphTo = (k) => {
    if (!built || reduce || phase === "burst" || k === shape) return;
    shape = k;
    phase = "burst"; phaseAt = performance.now() - t0;
    const dir = Math.random() < 0.5 ? 1 : -1;
    for (const p of parts) {
      const m = Math.hypot(p.x, p.y, p.z) || 1, kr = R * rand(0.06, 0.14), kt = R * 0.05 * dir;
      // radial push + a tangential swirl (around Y), so the cloud unwinds and winds back in
      p.vx += (p.x / m) * kr + (-p.z / m) * kt + rand(-R, R) * 0.02;
      p.vy += (p.y / m) * kr + rand(-R, R) * 0.02;
      p.vz += (p.z / m) * kr + (p.x / m) * kt + rand(-R, R) * 0.02;
    }
    setLabel();
  };
  const morph = () => { lastMorph = performance.now(); morphTo(nextShape()); };

  /* ---------- per-frame ---------- */
  function frame(now) {
    const t = now - t0;
    if (phase === "intro" && t > 2600) { phase = "stable"; lastMorph = now; }
    else if (phase === "burst" && t - phaseAt > BURST) phase = "stable";
    else if (phase === "stable" && now - lastMorph > CYCLE) morph();

    gaze.x += (gaze.tx - gaze.x) * 0.06; gaze.y += (gaze.ty - gaze.y) * 0.06;
    // flat shapes (crosshair, shield) wobble instead of spinning, so they are never seen edge-on; blend smoothly
    const dtMs = lastNow ? now - lastNow : 16.7;
    flat = Math.min(1, Math.max(0, flat + ((FLAT.has(SHAPES[shape]) ? 1 : -1) * dtMs) / 1400));
    const e = flat * flat * (3 - 2 * flat);
    const ry = (t * 0.00016) * (1 - e) + (Math.sin(t * 0.00028) * 0.55) * e + gaze.x * 0.5, rx = (0.3 + Math.sin(t * 0.00019) * 0.16) * e + Math.sin(t * 0.00021) * 0.22 * (1 - e) - gaze.y * 0.4;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sxn = Math.sin(rx);
    const tg = targets[shape], spring = phase === "burst" ? 0 : phase === "intro" ? 0.02 : 0.05, damp = phase === "burst" ? 0.95 : 0.84;
    const f = R * 2.6, C = L / 2;
    const prx = (ptr.x - C), pry = (ptr.y - C), pr = L * 0.19;

    // frame-rate independent: integrate in 16.7 ms sub-steps (max 4) so slow devices don't slow the morph
    const steps = Math.min(4, Math.max(1, Math.round((now - (lastNow || now - 16.7)) / 16.7)));
    for (let i = 0; i < N; i++) {
      const p = parts[i], g = tg[i];
      for (let s = 0; s < steps; s++) {
        p.vx = (p.vx + (g[0] * R - p.x) * spring) * damp;
        p.vy = (p.vy + (g[1] * R - p.y) * spring) * damp;
        p.vz = (p.vz + (g[2] * R - p.z) * spring) * damp;
        p.x += p.vx; p.y += p.vy; p.z += p.vz;
      }
      // rotate (Y then X) and project
      let x = p.x * cy + p.z * sy, z = -p.x * sy + p.z * cy, y = p.y;
      const y2 = y * cx - z * sxn; z = y * sxn + z * cx; y = y2;
      const sc = f / (f + z);
      let sx = x * sc, syy = y * sc;
      // pointer repulsion in screen space
      const dx = sx - prx, dy = syy - pry, dd = Math.hypot(dx, dy);
      if (dd < pr && dd > 0.01) { const k = (1 - dd / pr) * 14; p.ox += (dx / dd) * k; p.oy += (dy / dd) * k; }
      p.ox *= 0.86; p.oy *= 0.86;
      p.sx = C + sx + p.ox; p.sy = C + syy + p.oy; p.sz = z; p.sc = sc;
    }
    if (now - lastFlip > 90) {
      lastFlip = now;
      for (let i = 0, n = Math.max(6, N * 0.012); i < n; i++) parts[(Math.random() * N) | 0].ch = rnd(GLYPHS);
    }
    draw(t, false);
    if (hud && ((now / 120) | 0) % 2 === 0) hud.textContent = `${SHAPES[shape]} ${String(shape + 1).padStart(2, "0")}/${String(SHAPES.length).padStart(2, "0")}  θ ${String(Math.round(((ry * 180) / Math.PI) % 360 + 360) % 360).padStart(3, "0")}°`;
  }

  const order = [];
  function draw(t, still) {
    if (!built) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (still) ctx.clearRect(0, 0, cv.width, cv.height);
    else { ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.7)"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = "source-over"; }
    const scanY = still ? -1e4 : ((t / 3800) % 1.6 - 0.3) * L, band = L * 0.045;
    // back to front
    order.length = N; for (let i = 0; i < N; i++) order[i] = i;
    order.sort((a, b) => parts[b].sz - parts[a].sz);
    const tiers = TIERS.length, half = gs / 2;
    for (let k = 0; k < N; k++) {
      const p = parts[order[k]];
      const depth = Math.min(0.999, Math.max(0, (p.sz + R) / (2 * R)));
      const near = Math.max(0, 1 - Math.abs(p.sy - scanY) / band);
      const tier = near > 0.6 ? tiers : (depth * tiers) | 0;
      const si = p.sc < 0.84 ? 0 : p.sc < 0.98 ? 1 : p.sc < 1.12 ? 2 : 3;
      const pos = atlasMap.get(si * 100 + tier + p.ch);
      if (!pos) continue;
      ctx.globalAlpha = Math.min(1, (p.a * (1.05 - depth * 0.7)) + near * 0.5);
      ctx.drawImage(atlas, pos[0], pos[1], gs, gs, (p.sx * dpr - half) | 0, (p.sy * dpr - half) | 0, gs, gs);
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!running) return;
    if (built) {
      frame(now);
      if (lastNow && now - t0 > 3000 && perfN < 90 && boost < 3) {
        perfSum += now - lastNow; perfN++;
        if (perfN === 90 && perfSum / perfN > 24) { boost += 1; build(true); }
      }
      lastNow = now;
    }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (running || reduce || !built) return; running = true; lastNow = 0; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  /* pointer: tilt follows the pointer anywhere, repulsion only over the canvas */
  addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = (e.clientX - cx) / (innerWidth * 0.5), dy = (e.clientY - cy) / (innerHeight * 0.5);
    const m = Math.hypot(dx, dy), k = m > 1 ? 1 / m : 1;
    gaze.tx = dx * k; gaze.ty = dy * k;
    ptr.x = (e.clientX - r.left) * (L / (r.width || 1)); ptr.y = (e.clientY - r.top) * (L / (r.height || 1));
  }, { passive: true });
  document.addEventListener("pointerleave", () => { gaze.tx = 0; gaze.ty = 0; ptr.x = ptr.y = -1e4; });
  cv.addEventListener("click", () => { if (phase !== "burst") morph(); });
  document.addEventListener("mf:lang", setLabel);

  const init = () => { build(); start(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(init);

  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { const w = cv.getBoundingClientRect().width; if (built && Math.abs(w - L) > 4) { stop(); build(true); start(); } }, 140); }).observe(cv);
  new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop())).observe(cv);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  document.addEventListener("mf:ghost", (e) => { ghost = !!e.detail; lastMorph = performance.now(); if (built && !reduce) morphTo(home()); else if (built) { shape = home(); build(true); } });
  window.MF_CORE = { morph, morphTo: (k) => { lastMorph = performance.now(); morphTo(typeof k === "number" ? k : Math.max(0, SHAPES.indexOf(k))); }, get shape() { return SHAPES[shape]; }, shapes: SHAPES };
})();
