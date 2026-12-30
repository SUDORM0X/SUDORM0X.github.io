/* main.js — renders the page from content.js and wires the interactions */
(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const draft = document.documentElement.classList.contains("draft");
  // reading order: I. who & proof — II. the work — III. how I lead, credentials, how to reach me
  const ALL = ["research", "background", "disclosures", "projects", "publications", "method", "credentials", "writing", "contact"];
  // Writing joins the nav only once the Medium profile exists
  const NAV = ["research", "background", "disclosures", "projects", "publications", "writing", "contact"]
    .filter((k) => k !== "writing" || (S.blog && S.blog.handle && !S.blog.handle.todo));

  /* ---------------- i18n helpers ---------------- */
  // saved choice first, otherwise follow the browser (Italian browsers get Italian)
  let lang = /^it\b/i.test(navigator.language || "") ? "it" : "en";
  try { lang = localStorage.getItem("mf-lang") || lang; } catch (e) {}
  if (lang !== "en" && lang !== "it") lang = "en";

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isTodo = (v) => v && typeof v === "object" && "todo" in v;
  /** is there something to show? (TODOs only count in draft mode) */
  const has = (v) => v != null && v !== "" && (!isTodo(v) || draft);
  /** text → escaped HTML; TODO() becomes a tag that is only visible in draft mode */
  const tx = (v) => {
    if (v == null) return "";
    if (Array.isArray(v)) return v.map((p) => (isTodo(p) ? `<span class="todo">${esc(p.todo)}</span><span class="ellip">…</span>` : tx(p))).join("");
    if (isTodo(v)) return `<span class="todo">${esc(v.todo)}</span>`;
    if (typeof v === "object") return tx(v[lang] ?? v.en);
    return esc(v);
  };
  const pt = (v) => {
    if (v == null) return "";
    if (Array.isArray(v)) return v.map((p) => (isTodo(p) ? "…" : pt(p))).join("");
    if (isTodo(v)) return "";
    if (typeof v === "object") return pt(v[lang] ?? v.en);
    return String(v);
  };
  const ui = (k) => tx(S.ui[k]);
  const L = (en, it) => (lang === "it" ? it : en);
  const d = (i, step = 0.06) => `style="--d:${(i * step).toFixed(2)}s"`;

  const icon = {
    ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9.5 10h5M9.5 14h3"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>',
    bug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 7a4 4 0 0 1 4 4v3a4 4 0 0 1-8 0v-3a4 4 0 0 1 4-4z"/><path d="M9 7.5 7.5 5.5M15 7.5l1.5-2M4 12h4M16 12h4M5 18l3-1.5M19 18l-3-1.5M12 11v7"/></svg>',
    net: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 20v-7"/><circle cx="12" cy="11" r="2"/><path d="M8.5 7.5a5 5 0 0 0 0 7M15.5 7.5a5 5 0 0 1 0 7M5.6 4.6a9 9 0 0 0 0 12.8M18.4 4.6a9 9 0 0 1 0 12.8"/></svg>',
    ot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20V10l5 3V10l5 3V6h3l1 14z"/><path d="M3 20h18"/></svg>',
    pqc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.5" r="1.4"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 11 11 5M6 5h5v5"/></svg>',
  };

  const head = (key) => {
    const s = S.sections[key];
    const n = String(ALL.indexOf(key) + 1).padStart(2, "0");
    return `<header class="sec-head reveal">
      <span class="eyebrow"><span class="n">${n}</span>${tx(s.eyebrow)}</span>
      <h2>${tx(s.title)}</h2>
      ${s.intro ? `<p>${tx(s.intro)}</p>` : ""}
    </header>`;
  };

  /* ---------------- hero ---------------- */
  function renderHero() {
    const P = S.person;
    $("#hero-badge").innerHTML = `<b>${tx(P.title)}</b>`;
    $("#hero-role").innerHTML = `<span>${tx(P.focus)}</span>`;
    $("#hero-lead").innerHTML = tx(S.hero.lead);
  }

  function scramble(el, text, dur = 1100) {
    if (reduce) { el.textContent = text; return; }
    const glyphs = "!<>-_\\/[]{}=+*^?#01x$";
    const t0 = performance.now();
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      let html = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === " " || i / text.length < p * 1.15 - 0.1) html += esc(c);
        else html += `<span class="scr">${esc(glyphs[(Math.random() * glyphs.length) | 0])}</span>`;
      }
      el.innerHTML = html;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = text;
    };
    requestAnimationFrame(frame);
  }

  let typeTimer, typeToken = 0;
  function startTyping() {
    const el = $("#typed"), list = isGhost() ? [L("you found it. welcome, operator.", "l'hai trovata. benvenuto, operatore."), "nothing here is what it seems.", `ghost mode · operator #${operatorId()}`] : S.hero.taglines[lang], token = ++typeToken;
    clearTimeout(typeTimer);
    if (reduce) { el.textContent = list[0]; return; }
    let i = 0, j = 0, del = false;
    const tick = () => {
      if (token !== typeToken) return;
      const w = list[i];
      el.textContent = w.slice(0, j);
      if (!del && j < w.length) { j++; typeTimer = setTimeout(tick, 34 + Math.random() * 36); }
      else if (!del) { del = true; typeTimer = setTimeout(tick, 2200); }
      else if (j > 0) { j--; typeTimer = setTimeout(tick, 16); }
      else { del = false; i = (i + 1) % list.length; typeTimer = setTimeout(tick, 320); }
    };
    tick();
  }

  /* ---------------- research ---------------- */
  function renderResearch() {
    const about = tx(S.about)
      .replace(/(zero-day research|ricerca di zero-day)/, '<a class="em-link" href="#disclosures"><em>$1</em></a>');
    const matrix = () => {
      let h = "";
      for (let i = 0; i < 60; i++) h += Math.random() < 0.32 ? `<i class="on" style="animation-delay:${(Math.random() * 3.6).toFixed(2)}s"></i>` : "<i></i>";
      return `<div class="matrix" aria-hidden="true">${h}</div>`;
    };
    $("#research").innerHTML = `<div class="wrap">
      <div class="about">
        <span class="eyebrow reveal">${L("Profile", "Profilo")}</span>
        <p class="about-text reveal" ${d(1)}>${about}</p>
      </div>
      ${head("research")}
      <div class="areas">
        ${S.areas.map((a, i) => {
          const body = `<div class="area-icon">${icon[a.icon]}</div>
            <h3>${tx(a.title)}</h3><p>${tx(a.text)}</p>
            <div class="area-labs">${a.topics.map((t, pi) => `<span class="pill" style="--i:${pi}"><i></i>${esc(t)}</span>`).join("")}</div>`;
          return `<article class="card area tilt ${a.wide ? "wide" : ""} reveal" ${d(i)}>
            ${a.wide ? `<div class="area-main">${body}</div>${matrix()}` : body}
          </article>`;
        }).join("")}
      </div>
      <div class="card surface reveal">
        <div class="surface-head">
          <span class="eyebrow"><span class="live"></span>${tx(S.surface.title)}</span>
          <p>${tx(S.surface.text)}</p>
        </div>
        <div class="surface-body">
          <canvas id="surface-canvas" aria-label="${esc(pt(S.surface.title))}" role="img"></canvas>
          <div class="surface-side">
            <p class="surface-cap mono" id="surface-cap">${tx(S.surface.hint)}</p>
            <pre class="surface-log mono" id="surface-log" aria-hidden="true"></pre>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderMethod() {
    $("#method").innerHTML = `<div class="wrap">
      ${head("method")}
      <div class="method">
        ${S.method.map((m, i) => `<div class="step reveal" ${d(i, 0.08)}>
          <div class="step-dot">${esc(m.k)}</div>
          <h3>${tx(m.title)}</h3>
          <p>${tx(m.text)}</p>
        </div>`).join("")}
      </div>
      <a class="bridge mono reveal" href="#credentials">${L("the credentials behind it", "le certificazioni che lo sostengono")} <span>→</span></a>
    </div>`;
  }

  function renderDisclosures() {
    const C = S.cves;
    const total = C.groups.reduce((n, g) => n + g.ids.length, 0);
    const vname = (g) => (isTodo(g.vendor) ? (draft ? tx(g.vendor) : L("Other vendors", "Altri vendor")) : esc(g.vendor));
    $("#disclosures").innerHTML = `<div class="wrap">
      ${head("disclosures")}
      <div class="cve-grid">
        <div class="cve-side reveal">
          <div class="cve-big" data-count-to="${total}">${total}</div>
          <p>${tx(C.intro)}</p>
          <ul class="vendors">${C.groups.map((g) => `<li><span>${vname(g)}</span><span>${g.ids.length} · ${g.year}</span></li>`).join("")}</ul>
        </div>
        <div class="cve-groups">
          ${C.groups.map((g, gi) => `<div class="cve-group reveal" ${d(gi, 0.08)}>
            <h3>${vname(g)} <small>${g.year}</small></h3>
            <div class="cve-list">${g.ids.map((id, ci) => {
              const [, y, n] = id.split("-");
              return `<a class="cve" style="--i:${ci}" href="https://nvd.nist.gov/vuln/detail/${id}" target="_blank" rel="noopener" title="${id} · NVD"><span class="id"><span>CVE-${y}-</span><span class="num" data-scr>${n}</span></span></a>`;
            }).join("")}</div>
          </div>`).join("")}
        </div>
      </div>
    </div>`;
  }

  /* partial titles (with TODO parts) read as complete on the normal site */
  function cleanTitle(parts) {
    return parts.filter((t) => !isTodo(t)).map((t) => pt(t)).join(" ").replace(/\s+/g, " ").trim()
      .replace(/\s+(for|of|in|on|and|with|to)$/i, "").trim();
  }

  function publications() {
    const items = S.publications.items.filter((p) => draft || p.title.some((t) => !isTodo(t)));
    return items.sort((x, y) => (+pt(y.year) || 0) - (+pt(x.year) || 0));
  }
  function bibtex(p) {
    if (!has(p.authors) || isTodo(p.authors) || isTodo(p.venue) || isTodo(p.year) || p.title.some(isTodo)) return null;
    const y = pt(p.year), title = pt(p.title).trim();
    const first = pt(p.authors).split(",")[0].trim().split(/\s+/).pop() || "forte";
    const key = `${first.toLowerCase().replace(/[^a-z]/g, "")}${y}${(title.match(/[A-Za-z]{4,}/) || ["work"])[0].toLowerCase()}`;
    return `@inproceedings{${key},\n  author    = {${pt(p.authors).replace(/,\s*/g, " and ")}},\n  title     = {${title}},\n  booktitle = {${pt(p.venue)}},\n  year      = {${y}}\n}`;
  }

  /* talks: date block, status and row */
  const today0 = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
  const fmtDate = (iso, o) => new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", o).format(new Date(iso.length === 7 ? iso + "-15T12:00:00" : iso + "T12:00:00"));
  const badgeCls = (b) => `t-badge b-${esc((b || "").toLowerCase())}`;
  function dateBlock(t) {
    if (!t.date) return `<div class="t-date t-nodate mono"><b class="${badgeCls(t.badge)}">${esc(t.badge || "")}</b>${t.language ? `<i class="t-lang">${esc(t.language)}</i>` : ""}</div>`;
    const day = t.date.length === 10;
    return `<div class="t-date mono" aria-label="${esc(fmtDate(t.date, day ? { dateStyle: "long" } : { month: "long", year: "numeric" }))}">
      ${day ? `<b>${fmtDate(t.date, { day: "2-digit" })}</b>` : `<b class="${badgeCls(t.badge)}">${esc(t.badge || "")}</b>`}
      <span>${fmtDate(t.date, { month: "short" }).replace(".", "")}</span>
      <small>${fmtDate(t.date, { year: "numeric" })}</small>
      ${t.language ? `<i class="t-lang">${esc(t.language)}</i>` : ""}
    </div>`;
  }
  // year: fallback for events without a precise date (a future year reads as upcoming)
  function statusOf(date, year) {
    const up = (txt) => `<span class="t-status up"><span class="live"></span>${txt}</span>`;
    if (date && date.length === 10) {
      const days = Math.round((new Date(date + "T00:00:00") - today0()) / 864e5);
      return days > 0 ? up(`${ui("upcoming")} · ${ui("inDays")} ${days} ${ui("days")}`) : days === 0 ? up(ui("today")) : `<span class="t-status">${ui("past")}</span>`;
    }
    const y = +((date || "").slice(0, 4) || pt(year || "")) || 0, now = new Date().getFullYear();
    if (!y) return "";
    if (y > now) return up(ui("upcoming"));
    if (date && date.length === 7) {
      const end = new Date(+date.slice(0, 4), +date.slice(5, 7), 0);
      return end < today0() ? `<span class="t-status">${ui("past")}</span>` : "";
    }
    return y < now ? `<span class="t-status">${ui("past")}</span>` : "";
  }
  function talkRow(t, i) {
    const others = (t.speakers || []).filter((n) => n !== S.person.name);
    const meta = [tx(t.series), t.city ? esc(t.city) : "", others.length ? `${ui("withSp")} ${others.map(esc).join(", ")}` : ""].filter(Boolean).join(" · ");
    return `<article class="card talk reveal" ${d(i, 0.08)}>
      ${dateBlock(t)}
      <div class="t-body">
        <div class="t-top"><span class="t-series mono">${meta}</span>${statusOf(t.date, t.year)}</div>
        <h3>${esc(t.title)}</h3>
        <div class="t-foot">
          <div class="area-labs">${t.tags.slice(0, 4).map((g, pi) => `<span class="pill" style="--i:${pi}"><i></i>${esc(g)}</span>`).join("")}</div>
          ${t.slides || t.video ? `<div class="t-links">
            ${t.slides ? `<a class="mini-btn" href="${esc(t.slides)}" target="_blank" rel="noopener">${ui("slides")} ↗</a>` : ""}
            ${t.video ? `<a class="mini-btn" href="${esc(t.video)}" target="_blank" rel="noopener">${ui("video")} ↗</a>` : ""}
          </div>` : ""}
        </div>
      </div>
    </article>`;
  }
  function renderPublications() {
    const P = S.publications, all = publications(), T = S.talks;
    const scholar = [
      has(S.person.scholar) ? (isTodo(S.person.scholar) ? `<span>Google Scholar ${tx(S.person.scholar)}</span>` : `<a href="${esc(S.person.scholar)}" target="_blank" rel="noopener">Google Scholar ↗</a>`) : "",
      has(S.person.orcid) ? (isTodo(S.person.orcid) ? `<span>ORCID ${tx(S.person.orcid)}</span>` : `<a href="https://orcid.org/${esc(S.person.orcid)}" target="_blank" rel="noopener">ORCID ↗</a>`) : "",
    ].filter(Boolean).join("");
    $("#publications").innerHTML = `<div class="wrap">
      ${head("publications")}
      <div class="pt-block" id="papers">
        <div class="pub-bar reveal">
          <h3 class="col-title">${ui("papersTitle")} <small>${all.length}</small></h3>
          ${scholar ? `<div class="pub-ids">${scholar}</div>` : ""}
        </div>
        <div class="pubs">
          ${all.map((p, i) => {
            const meta = [p.authors].filter(has).map(tx).join(" · ").replace(/(M\. Forte|Mariano Forte)/, "<strong>$1</strong>");
            const bib = bibtex(p);
            return `<article class="pub reveal" data-kind="${p.kind}" ${d(i, 0.06)}>
              <div class="pub-kind"><span class="kind-dot k-${p.kind}"></span>${has(p.year) ? tx(p.year) : ""}</div>
              <div>
                <h3>${draft ? tx(p.title) : esc(cleanTitle(p.title))}</h3>
                ${meta ? `<p class="meta">${meta}</p>` : ""}
                ${bib ? `<pre class="bib" hidden>${esc(bib)}</pre>` : ""}
              </div>
              <div class="pub-actions">
                ${bib ? `<button class="mini-btn" type="button" data-cite>${ui("cite")}</button>` : ""}
                ${p.link ? `<a class="pub-link" href="${esc(p.link)}" target="_blank" rel="noopener" aria-label="${esc(L("Open the paper", "Apri il paper"))}">${icon.arrow}</a>` : ""}
              </div>
            </article>`;
          }).join("")}
        </div>
        ${draft ? `<p class="pub-note">${L("with", "con")}: ${tx(P.collaborators)}</p>` : ""}
      </div>
      <div class="pt-block" id="talks">
        <h3 class="col-title reveal">${ui("talksTitle")} <small>${T.items.length}</small></h3>
        <div class="talks">${T.items.map(talkRow).join("")}</div>
        <div class="card invite reveal">
          <div>
            <h3>${ui("inviteTitle")}</h3>
            <p>${ui("inviteText")}</p>
            <div class="area-labs">${T.speakingTopics.map((g) => `<span class="pill"><i></i>${esc(g)}</span>`).join("")}</div>
          </div>
          <a class="btn primary magnetic" href="mailto:${email()}?subject=${encodeURIComponent("Speaking invitation")}">${ui("inviteCta")}</a>
        </div>
      </div>
    </div>`;
  }

  function renderBackground() {
    $("#background").innerHTML = `<div class="wrap">
      ${head("background")}
      <div class="bg-grid2">
        <div>
          <h3 class="col-title reveal">${L("Experience", "Esperienza")}</h3>
          <ol class="timeline">
            ${S.career.map((j, i) => `<li class="tl-item reveal ${j.to ? "" : "now"}" ${d(i, 0.05)}>
              <div><h3>${esc(j.role)}</h3>${j.org ? `<p class="org">${esc(j.org)}</p>` : ""}</div>
              <span class="tl-when">${j.from === j.to ? j.from : `${j.from} — ${j.to || pt(S.ui.present)}`}</span>
            </li>`).join("")}
          </ol>
          <p class="tl-sum mono reveal">${S.career.length} ${L("roles", "ruoli")} · ${L("red team lead", "red team lead")} · CERT · ${L("architecture", "architettura")} · ${L("research", "ricerca")}</p>
          <p class="note reveal">${ui("onRequest")}</p>
        </div>
        <div>
          <h3 class="col-title reveal">${L("Education", "Formazione")}</h3>
          <ul class="edu">
            ${S.education.map((e, i) => `<li class="reveal" ${d(i, 0.06)}><div><b>${tx(e.degree)}</b>${has(e.school) ? `<span>${tx(e.school)}</span>` : ""}</div>${e.years ? `<small class="mono">${esc(e.years)}</small>` : ""}</li>`).join("")}
          </ul>
        </div>
      </div>
    </div>`;
  }

  function renderCredentials() {
    const feat = S.certs.filter((c) => c.feat);
    const seal = `<svg class="seal" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="29" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="2 4"/><circle cx="32" cy="32" r="22" stroke="currentColor" stroke-opacity=".6"/><path d="M23 32.5l6 6 12-13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    $("#credentials").innerHTML = `<div class="wrap">
      ${head("credentials")}
      <div class="cert-feat">
        ${feat.map((c, i) => `<article class="card cert-hero tilt reveal" ${d(i, 0.08)}>
          ${seal}
          <div><b>${esc(c.code)}</b><span>${esc(c.name)}</span></div>
          <small class="mono">OffSec</small>
        </article>`).join("")}
      </div>
      <div class="cert-groups">
        ${S.certGroups.map((g, gi) => {
          const list = S.certs.filter((c) => c.group === g.key && !c.feat);
          return `<article class="card cert-group reveal" ${d(gi, 0.08)}>
            <header><span class="mono">${String(gi + 1).padStart(2, "0")}</span><h3>${tx(g.title)}</h3><p>${tx(g.text)}</p></header>
            <ul>${list.map((c) => `<li><b class="mono">${esc(c.code)}</b><span>${esc(c.name)}</span></li>`).join("")}</ul>
          </article>`;
        }).join("")}
      </div>
    </div>`;
  }

  const LANG_COL = { Python: "#5AA9FF", Shell: "#43D9A0", Bash: "#43D9A0", Go: "#39D353", HTML: "#E8A33D", JavaScript: "#F1E05A" };
  let ghRepos = null, ghUser = null;
  function repoMeta(name, fallbackLang) {
    const r = ghRepos && ghRepos[name];
    const rl = (r && r.language) || fallbackLang;
    const bits = [];
    if (rl) bits.push(`<span class="lang-dot"><i style="background:${LANG_COL[rl] || "#A3ACB5"}"></i>${esc(rl)}</span>`);
    if (r && r.stargazers_count) bits.push(`<span>★ ${r.stargazers_count}</span>`);
    if (r && r.pushed_at) bits.push(`<span>${ui("updated")} ${new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", { month: "short", year: "numeric" }).format(new Date(r.pushed_at))}</span>`);
    return bits.join("");
  }
  let projTab = "research";
  const PROJ_TABS = [
    ["research", { en: "Research prototypes", it: "Prototipi di ricerca" }, { en: "Research", it: "Ricerca" }],
    ["proprietary", { en: "Proprietary software", it: "Software proprietari" }, { en: "Proprietary", it: "Proprietari" }],
    ["opensource", { en: "Open source", it: "Open source" }, { en: "Open source", it: "Open source" }],
    ["github", { en: "GitHub", it: "GitHub" }, { en: "GitHub", it: "GitHub" }],
  ];
  function renderProjects() {
    const P = S.projects, gh = (r) => `${S.person.github}/${r}`;
    const panel = (k) => `class="proj-panel ${projTab === k ? "on" : ""}" data-panel="${k}"`;
    $("#projects").innerHTML = `<div class="wrap">
      ${head("projects")}
      <div class="proj-tabs reveal" role="tablist">${PROJ_TABS.filter(([k]) => k !== "proprietary" || P.proprietary).map(([k, l, sl]) => {
        const n = { research: P.research.length, opensource: P.tools.length + (P.contributions || []).length }[k];
        return `<button type="button" role="tab" data-pt="${k}" aria-selected="${projTab === k}" aria-label="${esc(pt(l))}"><span class="lg">${tx(l)}</span><span class="sm">${tx(sl)}</span>${n ? `<small>${n}</small>` : ""}</button>`;
      }).join("")}<span class="pt-ind" aria-hidden="true"></span></div>
      <div ${panel("research")}>
      <div class="rprojects">
        ${P.research.map((r, i) => `<article class="card rproj tilt reveal" ${d(i, 0.08)}>
          <div class="rproj-top"><span class="badge-private mono">${ui("privateRepo")}</span><span class="mono rproj-n">${String(i + 1).padStart(2, "0")}</span></div>
          <h3>${tx(r.name)}</h3>
          <p>${tx(r.text)}</p>
          <div class="area-labs">${r.tags.map((t) => `<span class="pill"><i></i>${esc(t)}</span>`).join("")}</div>
        </article>`).join("")}
      </div>
      </div>
      <div ${panel("proprietary")}>
      ${P.proprietary ? `<article class="card proprietary reveal">
        <div class="prop-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.5" r="1.4"/></svg></div>
        <div class="prop-body">
          <h3>${tx(P.proprietary.title)}</h3>
          <p>${tx(P.proprietary.text)}</p>
          <div class="area-labs">${P.proprietary.tags.map((t) => `<span class="pill"><i></i>${tx(t)}</span>`).join("")}</div>
        </div>
        <a class="btn magnetic prop-cta" href="mailto:${email()}?subject=${encodeURIComponent("Proprietary software")}">${L("Ask about them", "Chiedi informazioni")}</a>
      </article>` : ""}
      </div>
      <div ${panel("opensource")}>
          ${(P.contributions || []).length ? `<h3 class="col-title os-label reveal">${L("Contributor to", "Contributor di")}</h3>
          <div class="repos contribs">
            ${P.contributions.map((c, i) => `<article class="card repo contrib tilt reveal" ${d(i, 0.06)}>
              <span class="repo-kind mono">${tx(c.kind)}</span>
              <h3><a class="contrib-main" href="https://github.com/${esc(c.repo)}" target="_blank" rel="noopener">${esc(c.name)}</a></h3>
              <p>${tx(c.text)}</p>
              <span class="repo-meta mono"><span>github.com/${esc(c.repo)}</span><span class="contrib-role">${L("scientific contributor", "contributor scientifico")}</span></span>
              ${c.contribution ? `<a class="mini-btn contrib-link" href="${esc(c.contribution)}" target="_blank" rel="noopener">${tx(c.contributionLabel)} ↗</a>` : ""}
              <span class="go" aria-hidden="true">${icon.arrow}</span>
            </article>`).join("")}
          </div>
          <h3 class="col-title os-label reveal">${L("My tools", "I miei tool")}</h3>` : ""}
          <div class="repos repos-4">
            ${P.tools.map((p, i) => `<a class="card repo tilt reveal" data-repo="${esc(p.repo)}" ${d(i, 0.06)} href="${gh(p.repo)}" target="_blank" rel="noopener">
              <span class="repo-kind mono">${tx(p.kind)}</span>
              <h3>${esc(p.name)}</h3>
              <p>${tx(p.text)}</p>
              <span class="repo-meta mono" data-lang="${esc(p.lang || "")}">${repoMeta(p.repo, p.lang)}</span>
              <span class="go">${icon.arrow}</span>
            </a>`).join("")}
          </div>
      </div>
      <div ${panel("github")}>
          <a class="card ghcard reveal" href="${esc(S.person.github)}" target="_blank" rel="noopener">
            <div class="gh-left">
            <div class="gh-top"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg><span class="mono">@${esc(S.person.handle)}</span><span class="gh-live mono"><i class="live"></i>live</span></div>
            <div class="gh-stats gh-stats-2">
              <div><b id="gh-repos">${ghUser ? ghUser.public_repos : `${P.tools.length}+`}</b><small>${ui("ghRepos")}</small></div>
              <div><b>${P.tools.length + P.research.length + (P.contributions || []).length}</b><small>${L("projects on this site", "progetti in questa pagina")}</small></div>
            </div>
            <p>${ui("ghText")}</p>
            <span class="btn no-arrow gh-cta">${ui("ghOpen")} ↗</span>
            </div>
            <ul class="gh-recent" id="gh-recent">${ghRecent()}</ul>
          </a>
      </div>
    </div>`;
  }
  /* sliding indicator under the active project tab (works for the 1-row desktop bar and the 2×2 mobile grid) */
  function placeTabInd() {
    const bar = $(".proj-tabs"), ind = bar && bar.querySelector(".pt-ind"), b = bar && bar.querySelector('[aria-selected="true"]');
    if (!ind || !b) return;
    ind.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    ind.style.width = `${b.offsetWidth}px`; ind.style.height = `${b.offsetHeight}px`;
    ind.classList.add("on");
  }
  document.addEventListener("mf:render", () => requestAnimationFrame(placeTabInd));
  addEventListener("resize", () => requestAnimationFrame(placeTabInd));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeTabInd);
  /* live repo stats from the GitHub API (cached per session, silent on failure) */
  async function loadGitHub() {
    // one request, cached in the browser for 6 hours; if GitHub is unreachable or rate-limited, the last good copy is used
    const KEY = "mf-gh2", TTL = 6 * 3600e3;
    let cache = null;
    try { cache = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    const apply = (repos) => {
      ghRepos = repos;
      ghUser = { public_repos: Object.keys(repos).length };
      $$(".repo[data-repo]").forEach((el) => { const m = el.querySelector(".repo-meta"); m.innerHTML = repoMeta(el.dataset.repo, m.dataset.lang || null); });
      fillGhCard();
    };
    if (cache && cache.repos) apply(cache.repos);
    if (cache && Date.now() - cache.t < TTL) return;
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
      const r = await fetch("https://api.github.com/users/SUDORM0X/repos?per_page=100&type=owner", { signal: ctl.signal, headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) return;
      const repos = Object.fromEntries((await r.json()).map((x) => [x.name, { language: x.language, stargazers_count: x.stargazers_count, pushed_at: x.pushed_at }]));
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), repos })); } catch (e) {}
      apply(repos);
    } catch (e) { /* offline or rate-limited: keep cached or static info */ }
  }
  /* the three most recently pushed public repos (live), or the listed tools until the API answers */
  function ghRecent() {
    const fmt = (d) => new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", { month: "short", year: "numeric" }).format(new Date(d));
    const dot = (l) => l ? `<i style="background:${LANG_COL[l] || "#A3ACB5"}"></i>${esc(l)}` : "";
    const rows = ghRepos
      ? Object.entries(ghRepos).filter(([n]) => !/^SUDORM0X$/i.test(n)).sort((x, y) => new Date(y[1].pushed_at) - new Date(x[1].pushed_at)).slice(0, 3)
          .map(([n, r]) => ({ name: n, lang: r.language, stars: r.stargazers_count, when: r.pushed_at ? fmt(r.pushed_at) : "" }))
      : S.projects.tools.slice(0, 3).map((t) => ({ name: t.repo, lang: t.lang, stars: 0, when: "" }));
    return `<li class="gh-recent-head mono"><span>${L("recent", "recenti")}</span><span>${L("updated", "aggiornato")}</span></li>` + rows.map((r) => `<li><span class="gh-name">${esc(r.name)}</span><span class="gh-meta mono">${dot(r.lang)}${r.stars ? `<em>★ ${r.stars}</em>` : ""}<small>${esc(r.when)}</small></span></li>`).join("");
  }
  function fillGhCard() {
    const rc = $("#gh-recent"); if (rc && ghRepos) rc.innerHTML = ghRecent();
    if (!ghUser) return;
    [["#gh-repos", ghUser.public_repos]].forEach(([sel, v]) => { const el = $(sel); if (el && el.textContent !== String(v)) el.textContent = v; });
  }

  /* ---------------- writing (Medium) ---------------- */
  let remotePosts = [];
  function blogPosts() {
    return [...S.blog.posts, ...remotePosts]
      .filter((p, i, a) => p && p.url && a.findIndex((q) => q.url === p.url) === i)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  function renderWriting() {
    const B = S.blog, posts = blogPosts().slice(0, 6);
    const handle = isTodo(B.handle) ? null : B.handle.replace(/^@/, "");
    const profile = handle ? `https://medium.com/@${handle}` : null;
    const fmt = (dt) => new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(dt));
    const follow = profile ? `<a class="btn magnetic" href="${profile}" target="_blank" rel="noopener">${ui("follow")}</a>` : (draft ? `<span>${tx(B.handle)}</span>` : "");
    let body;
    if (posts.length) {
      body = `<div class="posts">${posts.map((p, i) => `<a class="card post tilt reveal ${i === 0 ? "feat" : ""}" href="${esc(p.url)}" target="_blank" rel="noopener" ${d(i, 0.06)}>
        ${i === 0 ? `<span class="post-img" ${p.image ? `style="background-image:url('${esc(p.image)}'), linear-gradient(135deg, rgba(67,217,160,.18), rgba(90,169,255,.12))"` : ""}></span>` : ""}
        <span class="post-meta mono">${fmt(p.date)}${p.minutes ? ` · ${p.minutes} ${ui("minRead")}` : ""}</span>
        <h3>${esc(p.title)}</h3>
        ${p.excerpt ? `<p>${esc(p.excerpt)}</p>` : ""}
        <span class="post-foot">${(p.tags || []).slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}<span class="post-read">${ui("readOn")} ↗</span></span>
      </a>`).join("")}</div>
      ${follow ? `<div class="writing-cta reveal">${follow}</div>` : ""}`;
    } else {
      body = `<div class="card soon reveal">
        <div class="soon-copy">
          <span class="medium-mark mono">M · Medium</span>
          <h3>${ui("soonTitle")}</h3>
          <p>${ui("soonText")}</p>
          <div class="area-labs">${B.topics.map((t) => `<span class="pill"><i></i>${esc(t)}</span>`).join("")}</div>
          ${follow ? `<div class="soon-cta">${follow}</div>` : ""}
        </div>
        <div class="soon-mark" aria-hidden="true"><span class="mono">M</span></div>
      </div>`;
    }
    $("#writing").innerHTML = `<div class="wrap">${head("writing")}${body}</div>`;
  }
  async function loadPosts() {
    try {
      const r = await fetch("data/posts.json", { cache: "no-cache" });
      if (!r.ok) return;
      const j = await r.json();
      if (Array.isArray(j.posts) && j.posts.length) { remotePosts = j.posts; renderWriting(); observeReveals(); }
    } catch (e) { /* opened from file:// or no feed yet */ }
  }

  const email = () => S.person.emailParts.join("@");
  function renderContact() {
    const P = S.person, C = S.contact;
    const mh = S.blog && !isTodo(S.blog.handle) ? S.blog.handle.replace(/^@/, "") : null;
    const links = [
      has(P.linkedin) ? (isTodo(P.linkedin) ? `<span>LinkedIn ${tx(P.linkedin)}</span>` : `<a href="${esc(P.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`) : "",
      mh ? `<a href="https://medium.com/@${esc(mh)}" target="_blank" rel="noopener">Medium ↗</a>` : "",
      P.cvPdf ? `<a href="${esc(P.cvPdf)}" download>${ui("downloadCv")}</a>` : "",
      `<span>${tx(P.location)} · <b class="mono" id="rome-clock">--:--</b> <span id="rome-tz">CET</span></span>`,
      `<span class="muted">${tx(C.replies)}</span>`,
    ].filter(Boolean);
    $("#contact").innerHTML = `<div class="wrap">
      <div class="contact-head reveal">
        <span class="eyebrow"><span class="n">${String(ALL.length).padStart(2, "0")}</span>${tx(S.sections.contact.eyebrow)}</span>
        <h2>${tx(S.sections.contact.title)}</h2>
        <p>${tx(C.lead)}</p>
      </div>
      <p class="closing reveal">${tx(C.closing)}</p>
      <div class="channels">
        ${C.channels.map((c, i) => `<a class="card channel tilt reveal" ${d(i, 0.07)} href="mailto:${email()}?subject=${encodeURIComponent(c.subject)}">
          <div class="area-icon">${icon[c.icon]}</div>
          <h3>${tx(c.title)}</h3>
          <p>${tx(c.text)}</p>
          <span class="ch-go mono">${L("Write to me", "Scrivimi")} <span>→</span></span>
        </a>`).join("")}
      </div>
      <div class="card contact-card reveal" ${d(4, 0.07)}>
        <div class="glow" aria-hidden="true"></div>
        <div class="contact-actions">
          <a class="btn primary magnetic" href="mailto:${email()}">${L("Email me", "Scrivimi")}</a>
          <a class="btn magnetic" href="${esc(P.github)}" target="_blank" rel="noopener">GitHub</a>
        </div>
        <div class="contact-links">${links.join("")}</div>
        ${has(P.pgp && P.pgp.fingerprint) ? pgpBlock(P.pgp) : ""}
      </div>
    </div>`;
    romeClock();
  }
  function romeClock() {
    const el = $("#rome-clock"); if (!el) return;
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit", hour12: false, timeZoneName: "short" }).formatToParts(new Date());
    const get = (t) => (parts.find((x) => x.type === t) || {}).value;
    el.textContent = `${get("hour")}:${get("minute")}`;
    const tz = $("#rome-tz"), name = get("timeZoneName"); if (tz && /^CES?T$/.test(name)) tz.textContent = name; // CET in winter, CEST in summer
  }
  function pgpBlock(k) {
    const fp = isTodo(k.fingerprint) ? null : k.fingerprint.replace(/\s+/g, "").toUpperCase();
    const pretty = fp ? fp.match(/.{1,4}/g).join(" ") : "";
    return `<div class="pgp">
      <div class="pgp-head"><span class="pgp-tag mono">PGP</span><div><b>${ui("pgpTitle")}</b><small>${ui("pgpText")}</small></div></div>
      <code class="pgp-fp">${fp ? esc(pretty) : tx(k.fingerprint)}</code>
      ${fp ? `<div class="pgp-actions"><button class="mini-btn" type="button" data-copy="fp" data-fp="${esc(pretty)}">${ui("copyFp")}</button>${k.file ? `<a class="mini-btn" href="${esc(k.file)}" download>${ui("getKey")} ↓</a>` : ""}</div>` : ""}
    </div>`;
  }

  /* ---------------- chrome ---------------- */
  function renderChrome() {
    $("#nav").innerHTML = NAV.map((k) => `<a href="#${k}" data-sec="${k}" data-scr>${isGhost() ? GHOST_NAV[k] : tx(S.ui.nav[k])}</a>`).join("") + '<span class="nav-pill" aria-hidden="true"></span>';
    $$("[data-ui]").forEach((el) => (el.innerHTML = ui(el.dataset.ui)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    $("#palette-in").placeholder = pt(S.ui.paletteHint);
    document.documentElement.lang = lang;
    $("#year").textContent = new Date().getFullYear();
    const mh = S.blog && !isTodo(S.blog.handle) ? S.blog.handle.replace(/^@/, "") : null;
    $("#footer-links").innerHTML = [
      `<a href="${esc(S.person.github)}" target="_blank" rel="noopener">GitHub</a>`,
      mh ? `<a href="https://medium.com/@${esc(mh)}" target="_blank" rel="noopener">Medium</a>` : "",
      `<a href="mailto:${S.person.emailParts.join("@")}">Email</a>`,
      `<a href=".well-known/security.txt">security.txt</a>`,
    ].filter(Boolean).join("");
  }

  /* word-by-word reveal of the profile paragraph */
  function wrapWords(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
        else { const sp = document.createElement("span"); sp.className = "w"; sp.textContent = t; frag.appendChild(sp); }
      });
      n.parentNode.replaceChild(frag, n);
    }
  }
  function litWords() {
    const el = $(".about-text"); if (!el) return;
    const words = el.querySelectorAll(".w"); if (!words.length) return;
    if (reduce) { words.forEach((w) => w.classList.add("lit")); return; }
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("lit", i < n));
  }

  function renderAll() {
    // each block renders on its own: one failure never leaves the rest of the page invisible
    [renderChrome, renderHero, renderResearch, renderMethod, renderProjects, renderPublications, renderWriting,
     renderDisclosures, renderBackground, renderCredentials, renderContact, renderDividers]
      .forEach((fn) => { try { fn(); } catch (e) { console.error(fn.name, e); } });
    observeReveals();
    revealPassed();
    markActive(currentSec);
    wrapWords($(".about-text"));
    litWords();
    fillGhCard();
    document.dispatchEvent(new CustomEvent("mf:render"));
  }

  /* thin animated divider before every section: "// 02 — method" */
  function renderDividers() {
    ALL.forEach((k, i) => {
      if (i === 0) return;
      const sec = document.getElementById(k);
      let dv = sec.previousElementSibling;
      if (!dv || !dv.classList.contains("divider")) { dv = document.createElement("div"); dv.className = "divider reveal"; dv.setAttribute("aria-hidden", "true"); sec.before(dv); }
      dv.innerHTML = `<div class="wrap"><span class="mono">// ${String(i + 1).padStart(2, "0")} — ${esc(pt(S.sections[k].eyebrow))}</span><i></i></div>`;
    });
  }

  function setLang(l) {
    if ((l !== "en" && l !== "it") || l === lang) return;
    lang = l;
    try { localStorage.setItem("mf-lang", l); } catch (e) {}
    renderAll();
    document.dispatchEvent(new CustomEvent("mf:lang", { detail: l }));
    $$(".reveal").forEach((el) => el.classList.add("in"));
    startTyping();
  }

  /* ---------------- reveal / active section ---------------- */
  const revealIO = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      e.target.classList.add("in"); revealIO.unobserve(e.target);
      const big = e.target.querySelector && e.target.querySelector("[data-count-to]");
      if (big && !big.dataset.done && !reduce) {
        big.dataset.done = "1"; const end = +big.dataset.countTo, t0 = performance.now();
        const st = (now) => { const p = Math.min(1, (now - t0) / 1400); big.textContent = Math.round(end * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(st); };
        requestAnimationFrame(st);
      }
      const h = e.target.matches(".sec-head") && e.target.querySelector("h2");
      if (h && !h.dataset.dec) { h.dataset.dec = "1"; scramble(h, h.textContent, 700); }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }) : null;
  // safety net: anything already scrolled into or past the viewport is shown, even if the observer missed it
  function revealPassed() {
    for (const el of document.querySelectorAll(".reveal:not(.in)")) {
      if (el.offsetParent !== null && el.getBoundingClientRect().top < innerHeight * 0.96) el.classList.add("in");
    }
  }
  addEventListener("error", () => $$(".reveal").forEach((el) => el.classList.add("in")));
  function observeReveals() { $$(".reveal:not(.in)").forEach((el) => (revealIO ? revealIO.observe(el) : el.classList.add("in"))); }

  let currentSec = null;
  // sections without a nav entry light up the nearest nav item above them
  const navOf = (id) => { for (let i = ALL.indexOf(id); i >= 0; i--) if (NAV.includes(ALL[i])) return ALL[i]; return null; };
  let tmuxDraw = () => {};
  function markActive(id) {
    currentSec = id;
    tmuxDraw();
    const target = navOf(id);
    let act = null;
    $$("[data-sec]").forEach((a) => { const on = a.dataset.sec === target; a.classList.toggle("active", on); if (on && a.closest("#nav")) act = a; });
    const pill = $("#nav .nav-pill");
    if (pill) {
      if (act && matchMedia("(min-width: 1021px)").matches) { pill.style.setProperty("--x", `${act.offsetLeft}px`); pill.style.setProperty("--w", `${act.offsetWidth}px`); pill.classList.add("on"); }
      else pill.classList.remove("on");
    }
  }
  const secIO = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) markActive(e.target.id); }, { rootMargin: "-45% 0px -50% 0px" });

  const bar = $("#progress span"), navWrap = $("#nav-wrap");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      navWrap.classList.toggle("scrolled", scrollY > 24);
      if (scrollY < innerHeight * 0.4) markActive(null);
      litWords();
      revealPassed();
      if (!reduce && scrollY < innerHeight * 1.2) { const av = $(".avatar"); if (av) av.style.translate = `0 ${(scrollY * 0.12).toFixed(1)}px`; }
      ticking = false;
    });
  }

  /* ---------------- spotlight on cards ---------------- */
  if (matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest && e.target.closest(".card");
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------------- pointer effects (delegated, survive re-renders) ---------------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce) {
    const glow = document.createElement("div"); glow.className = "cursor-glow"; glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, gRaf = 0;
    const follow = () => { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; glow.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`; gRaf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(follow) : 0; };
    document.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; glow.classList.add("on"); if (!gRaf) gRaf = requestAnimationFrame(follow); }, { passive: true });
    document.addEventListener("pointerleave", () => glow.classList.remove("on"));
    let tiltEl = null, magEl = null;
    document.addEventListener("pointermove", (e) => {
      const t = e.target.closest && e.target.closest(".card.tilt");
      if (tiltEl && tiltEl !== t) { tiltEl.style.removeProperty("--rx"); tiltEl.style.removeProperty("--ry"); }
      tiltEl = t;
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        t.style.setProperty("--ry", `${(px * 5).toFixed(2)}deg`); t.style.setProperty("--rx", `${(-py * 5).toFixed(2)}deg`);
      }
      const m = e.target.closest && e.target.closest(".magnetic");
      if (magEl && magEl !== m) magEl.style.transform = "";
      magEl = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { if (magEl) magEl.style.transform = ""; });
    // crosshair ring that grows over links and buttons
    const ring = document.createElement("div"); ring.className = "cursor-ring"; ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
    let rx = innerWidth / 2, ry = innerHeight / 2, rRaf = 0;
    const ringFollow = () => { rx += (tx - rx) * 0.3; ry += (ty - ry) * 0.3; ring.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`; rRaf = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.3 ? requestAnimationFrame(ringFollow) : 0; };
    document.addEventListener("pointermove", (e) => {
      ring.classList.add("on");
      const hot = e.target.closest && e.target.closest("a, button, [role=button], input, #core, .cve, summary");
      ring.classList.toggle("link", !!hot);
      if (!rRaf) rRaf = requestAnimationFrame(ringFollow);
    }, { passive: true });
    document.addEventListener("pointerleave", () => ring.classList.remove("on"));
    document.addEventListener("pointerdown", () => ring.classList.add("down"));
    document.addEventListener("pointerup", () => ring.classList.remove("down"));
    document.addEventListener("mouseover", (e) => {
      const el = e.target.closest && e.target.closest("[data-scr]");
      if (!el || el.dataset.busy) return;
      const orig = el.dataset.orig || el.textContent;
      el.dataset.orig = orig; el.dataset.busy = "1";
      const glyphs = "!<>-_/[]{}=+*^?#0123456789abcdef";
      let f = 0; const total = 12;
      const iv = setInterval(() => {
        f++;
        el.textContent = orig.split("").map((c, i) => (c === " " || i < (f / total) * orig.length ? c : glyphs[(Math.random() * glyphs.length) | 0])).join("");
        if (f >= total) { clearInterval(iv); el.textContent = orig; delete el.dataset.busy; }
      }, 28);
    });
  }

  /* ---------------- toast / copy ---------------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1800);
  }
  async function copyEmail() {
    try { await navigator.clipboard.writeText(email()); toast(L("Email address copied", "Indirizzo email copiato")); }
    catch (e) { location.href = `mailto:${email()}`; }
  }

  /* ---------------- command palette ---------------- */
  const pal = $("#palette"), palIn = $("#palette-in"), palList = $("#palette-list");
  let palItems = [], palSel = 0, lastFocus = null;
  function paletteActions() {
    return [
      ...ALL.map((k) => ({ label: pt(S.sections[k].title), hint: pt(S.sections[k].eyebrow).toLowerCase(), run: () => go(k) })),
      { label: L("Back to top", "Torna in cima"), hint: "↑", run: () => go("top") },
      { label: L("Switch to Italian", "Passa all'inglese"), hint: "lang", run: () => setLang(lang === "it" ? "en" : "it") },
      { label: L("Open terminal", "Apri terminale"), hint: "`", run: () => window.MF_SHELL && window.MF_SHELL.open() },
      { label: L("Copy email", "Copia email"), hint: "mail", run: copyEmail },
      { label: "GitHub", hint: "↗", run: () => open(S.person.github, "_blank", "noopener") },
    ];
  }
  function drawPalette() {
    const q = palIn.value.trim().toLowerCase();
    palItems = paletteActions().filter((a) => !q || (a.label + " " + a.hint).toLowerCase().includes(q));
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    palList.innerHTML = palItems.map((a, i) => `<li role="option" data-i="${i}" aria-selected="${i === palSel}"><span>${esc(a.label)}</span><small>${esc(a.hint)}</small></li>`).join("") || `<li><span class="muted">${L("No results", "Nessun risultato")}</span></li>`;
  }
  function openPalette() { if (!pal.hidden) return closePalette(); lastFocus = document.activeElement; pal.hidden = false; palIn.value = ""; palSel = 0; drawPalette(); palIn.focus(); }
  function closePalette() { pal.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); }
  function runPalette(i) { const a = palItems[i]; if (!a) return; closePalette(); a.run(); }
  palIn.addEventListener("input", () => { palSel = 0; drawPalette(); });
  palIn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { palSel = (palSel + 1) % palItems.length; drawPalette(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { palSel = (palSel - 1 + palItems.length) % palItems.length; drawPalette(); e.preventDefault(); }
    else if (e.key === "Enter") { runPalette(palSel); e.preventDefault(); }
    else if (e.key === "Escape") closePalette();
  });
  palList.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) runPalette(+li.dataset.i); });
  palList.addEventListener("mousemove", (e) => { const li = e.target.closest("li[data-i]"); if (li && +li.dataset.i !== palSel) { palSel = +li.dataset.i; drawPalette(); } });
  pal.addEventListener("click", (e) => { if (e.target === pal) closePalette(); });

  function go(id) {
    if (id === "top") { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); closeMenu(); return true; }
    const el = document.getElementById(id);
    if (!el) return false;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    closeMenu();
    return true;
  }

  /* ---------------- menu ---------------- */
  const burger = $("#burger"), nav = $("#nav");
  function closeMenu() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", () => { const o = !nav.classList.contains("open"); nav.classList.toggle("open", o); burger.setAttribute("aria-expanded", String(o)); });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });

  document.addEventListener("click", (e) => {
    const lb = e.target.closest(".lang button");
    if (lb) return setLang(lb.dataset.lang);
    if (e.target.closest("[data-copy=email]")) return copyEmail();
    const ptb = e.target.closest("[data-pt]");
    if (ptb) {
      projTab = ptb.dataset.pt;
      $$("[data-pt]").forEach((b) => { b.setAttribute("aria-selected", String(b === ptb)); });
      $$(".proj-panel").forEach((pn) => pn.classList.toggle("on", pn.dataset.panel === projTab));
      $$(".proj-panel.on .reveal").forEach((el) => el.classList.add("in"));
      placeTabInd();
      // on small screens keep the tab bar in view after switching
      const bar = $(".proj-tabs");
      if (bar && bar.getBoundingClientRect().top < 70) bar.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      return;
    }
    const cb = e.target.closest("[data-cite]");
    if (cb) {
      const pre = cb.closest(".pub").querySelector(".bib");
      pre.hidden = !pre.hidden;
      if (!pre.hidden) {
        const shown = () => toast(L("BibTeX shown below", "BibTeX qui sotto"));
        if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(() => toast(pt(S.ui.copyBib)), shown); else shown();
      }
      return;
    }
    const fpb = e.target.closest("[data-copy=fp]");
    if (fpb) { navigator.clipboard && navigator.clipboard.writeText(fpb.dataset.fp).then(() => toast(`${pt(S.ui.copied)} — PGP`), () => toast(fpb.dataset.fp)); return; }
    if (nav.classList.contains("open") && !e.target.closest(".nav-bar")) closeMenu();
  });
  $("#palette-btn").addEventListener("click", openPalette);
  $("#mod-key").textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl ";
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
    else if (e.key === "Escape") { if (!pal.hidden) closePalette(); closeMenu(); }
  });

  // hack mode was removed; clear any stale preference
  try { localStorage.removeItem("mf-hack"); } catch (e) {}

  /* ---------------- tmux status bar ---------------- */
  function tmux() {
    const wins = $("#tm-wins"), clock = $("#tm-clock"), load = $("#tm-load");
    const draw = () => {
      const active = navOf(currentSec) || "research";
      wins.innerHTML = NAV.map((k, i) => `<a href="#${k}" class="${k === active ? "on" : ""}">${i}:${isGhost() ? GHOST_NAV[k] : k}${k === active ? "*" : ""}</a>`).join("") + `<button type="button" class="tm-ghost" data-ghost aria-label="window 9">9:<span class="dot">·</span><span class="name">.ghost</span></button>`;
    };
    const t = () => {
      const now = new Date();
      clock.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now) + " ROME";
      load.textContent = isGhost() ? `operator #${operatorId()}` : `load ${(0.2 + Math.random() * 0.25).toFixed(2)}`;
      romeClock();
    };
    tmuxDraw = draw;
    draw(); t();
    setInterval(t, 1000);
  }

  /* ---------------- for whoever opens the console ---------------- */
  function consoleEgg() {
    const g = "color:#43D9A0;font-family:monospace;font-size:12px";
    console.log("%c\n  ┌─┐┬ ┬┌┬┐┌─┐┬─┐┌┬┐┌┬┐┌─┐─┐ ┬\n  └─┐│ │ │││ │├┬┘│││ │││ │┌┴┬┘\n  └─┘└─┘─┴┘└─┘┴└─┴ ┴─┴┘└─┘┴ └─\n", g);
    console.log("%cYou opened the console. Good instinct.\nFound a bug on this site? Report it from the Contact section.\nTry the shell: press `  ·  ⌘K for the command palette", "color:#A3ACB5;font-family:monospace");
  }

  /* ---------------- ghost mode: the last window is never listed ---------------- */
  const GHOST_NAV = { research: "recon", disclosures: "exploits", projects: "payloads", publications: "papers", writing: "log", background: "history", contact: "comms" };
  const isGhost = () => document.documentElement.classList.contains("ghost");
  function operatorId() {
    // a stable 4-digit number for this browser, derived locally — nothing is sent anywhere
    const src = navigator.userAgent + navigator.language + screen.width + "x" + screen.height + (navigator.hardwareConcurrency || "");
    let h = 2166136261; for (let i = 0; i < src.length; i++) { h ^= src.charCodeAt(i); h = Math.imul(h, 16777619); }
    return String((h >>> 0) % 9000 + 1000);
  }
  function ghost(on, silent) {
    if (on === isGhost()) return;
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("ghost", on);
      try { on ? localStorage.setItem("mf-ghost", "1") : localStorage.removeItem("mf-ghost"); } catch (e) {}
      const ht = $(".hud-top"); if (ht && ht.childNodes[1]) ht.childNodes[1].textContent = on ? "ghost · operator" : "core · sudorm0x";
      renderAll(); $$(".reveal").forEach((el) => el.classList.add("in")); startTyping();
      document.dispatchEvent(new CustomEvent("mf:ghost", { detail: on }));
      if (on && !silent) toast(L("ghost mode · welcome, operator #", "modalità ghost · benvenuto, operatore #") + operatorId());
    };
    if (silent || reduce) return apply();
    root.classList.add("glitching");
    setTimeout(apply, 320);
    setTimeout(() => root.classList.remove("glitching"), 900);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-ghost]"); if (b) { e.preventDefault(); ghost(!isGhost()); } });
  try { if (localStorage.getItem("mf-ghost")) document.documentElement.classList.add("ghost"); } catch (e) {}

  /* ---------------- boot sequence (once per session) ---------------- */
  function boot() {
    const el = $("#boot");
    if (!el) return;
    let seen = false;
    try { seen = !!sessionStorage.getItem("mf-booted"); sessionStorage.setItem("mf-booted", "1"); } catch (e) {}
    if (seen || reduce) { el.remove(); document.documentElement.classList.add("booted"); return; }
    const log = $("#boot-log"), name = $("#boot-name");
    const hex = () => "0x" + ((Math.random() * 0xffff) | 0).toString(16).toUpperCase().padStart(4, "0");
    const lines = [["mount", "/research"], ["load", "sudorm0x.core"], ["verify", "signature"], ["init", "mariano-forte"]];
    let i = 0;
    const next = () => {
      if (i < lines.length) {
        const [a, b] = lines[i++], pct = Math.round((i / lines.length) * 100);
        log.innerHTML += `<span class="d">${hex()}</span>  ${a} <span class="w">${b}</span> <span class="dots-fill"></span> <span class="ok">${pct}%</span>\n`;
        setTimeout(next, 150 + Math.random() * 80);
      } else {
        el.classList.add("named");
        scramble(name, "MARIANO FORTE", 520);
        setTimeout(() => { el.classList.add("done"); document.documentElement.classList.add("booted"); setTimeout(() => el.remove(), 950); }, 650);
      }
    };
    setTimeout(next, 380);
  }

  /* ---------------- start ---------------- */
  boot();
  renderAll();
  [".hero-badge", ".hero-name", ".hero-role", ".hero-lead", ".hero-typing", ".hero-ctas", ".avatar", ".scroll-cue"].forEach((s, i) => {
    const el = $(s); if (el) { el.classList.add("rise"); el.style.setProperty("--d", `${0.08 + i * 0.08}s`); }
  });
  scramble($("#hero-name"), S.person.name);
  tmux();
  loadGitHub();
  loadPosts();
  consoleEgg();
  setTimeout(startTyping, 700);
  ALL.forEach((k) => secIO.observe(document.getElementById(k)));
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  window.MF = { get lang() { return lang; }, setLang, go, copyEmail, toast, email, pt, ALL, S, draft, ghost, isGhost };
})();
