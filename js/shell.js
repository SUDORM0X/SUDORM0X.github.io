/* shell.js — a small hidden shell. Open with ` (backtick) or the footer button. */
(() => {
  const MF = window.MF, S = MF.S;
  const term = document.getElementById("term");
  const body = document.getElementById("term-body");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-in");
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const it = () => MF.lang === "it";
  const pad = (s, n) => String(s).padEnd(n, " ");

  const FILES = {
    research: "research/", method: "method.md", projects: "projects/", publications: "papers/",
    writing: "blog/", disclosures: "cve.db", background: "career.log", credentials: "certs.pem", contact: "contact.sh",
  };
  const fileToSec = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [f.replace(/\/$/, ""), k]));
  // friendly names for `cd`
  const ALIAS = { cves: "disclosures", cve: "disclosures", talks: "talks", certs: "credentials", career: "background", blog: "writing" };

  const hist = [];
  let hIdx = 0, greeted = false, lastFocus = null;
  const print = (html, cls = "") => { body.insertAdjacentHTML("beforeend", `<div class="${cls}">${html}</div>`); body.scrollTop = body.scrollHeight; };

  const eye = [
    "      │  │  │  │      ",
    "   ┌──┴──┴──┴──┴──┐   ",
    " ──┤  ┌────────┐  ├── ",
    " ──┤  │ ██████ │  ├── ",
    " ──┤  │ ██████ │  ├── ",
    " ──┤  └────────┘  ├── ",
    "   └──┬──┬──┬──┬──┘   ",
    "      │  │  │  │      ",
  ];

  const cmds = {
    help() {
      const rows = [
        ["whoami", it() ? "chi sono" : "who I am"],
        ["neofetch", it() ? "scheda sintetica" : "quick profile card"],
        ["ls", it() ? "elenca le sezioni" : "list sections"],
        ["cd <section>", it() ? "vai a una sezione (es. cd cves)" : "jump to a section (e.g. cd cves)"],
        ["cat <file>", it() ? "leggi un file (es. cat career.log)" : "read a file (e.g. cat career.log)"],
        ["research", it() ? "aree di ricerca" : "research areas"],
        ["cves", it() ? "elenco CVE" : "list the CVEs"],
        ["projects", it() ? "progetti" : "projects"],
        ["papers", it() ? "vai a paper & talk" : "jump to papers & talks"],
        ["talks", it() ? "paper e conferenze dove ho parlato" : "papers & conferences where I spoke"],
        ["blog", it() ? "articoli su Medium" : "posts on Medium"],
        ["certs", it() ? "certificazioni" : "certifications"],
        ["contact", it() ? "contatti" : "how to reach me"],
        ["lang it|en", it() ? "cambia lingua" : "switch language"],
        ["gpg", it() ? "chiave pubblica PGP" : "PGP public key"],
        ["clear · history · exit", ""],
      ];
      print(rows.map(([c, d]) => `  <span class="g">${esc(pad(c, 24))}</span><span class="d">${esc(d)}</span>`).join("\n"));
    },
    whoami() {
      print(`<span class="w">${esc(S.person.name)}</span> <span class="d">· ${esc(S.person.handle)}</span>\n${esc(MF.pt(S.person.title))}\n\n${esc(MF.pt(S.about))}`);
    },
    neofetch() {
      const info = [
        `<span class="g">${esc(S.person.name)}</span>`,
        `<span class="d">──────────────────────────</span>`,
        `<span class="g">role</span>      ${esc(MF.pt(S.person.title))}`,
        `<span class="g">focus</span>     ${esc(MF.pt(S.person.focus))}`,
        `<span class="g">research</span>  AI security · 5G/6G · OT · PQC`,
        `<span class="g">cves</span>      16 zero-day`,
        `<span class="g">certs</span>     OSCP · OSAI · CEH · +10`,
        `<span class="g">loc</span>       ${esc(MF.pt(S.person.location))}`,
      ];
      const out = [];
      for (let i = 0; i < Math.max(eye.length, info.length); i++) out.push(`<span class="g">${esc(eye[i] || " ".repeat(22))}</span>   ${info[i] || ""}`);
      print(out.join("\n"));
    },
    ls() {
      print(MF.ALL.map((k) => FILES[k]).filter(Boolean).map((f) => (f.endsWith("/") ? `<span class="b">${esc(f)}</span>` : `<span class="w">${esc(f)}</span>`)).join("   "));
    },
    cd(arg) {
      if (!arg || arg === "~" || arg === "/") { MF.go("top"); return; }
      const a = arg.replace(/\/$/, "");
      const key = MF.ALL.find((k) => k === a) || fileToSec[a] || ALIAS[a];
      if (!key) return print(`<span class="r">cd: ${esc(arg)}: No such file or directory</span>`);
      MF.go(key); close(false);
    },
    cat(arg) {
      if (!arg) return print(`<span class="r">cat: missing operand</span>`);
      if (/^\/etc\/(shadow|passwd)$/.test(arg)) return print(`<span class="r">cat: ${esc(arg)}: Permission denied</span>\n<span class="d">${it() ? "bel tentativo." : "nice try."}</span>`);
      if (arg === "cv" || arg === "cv.pdf") {
        if (S.person.cvPdf) { open(S.person.cvPdf, "_blank"); return print(`<span class="g">opening cv…</span>`); }
        return print(`<span class="d">${it() ? "cv disponibile su richiesta — scrivi `contact`" : "cv available on request — type `contact`"}</span>`);
      }
      const key = fileToSec[arg.replace(/\/$/, "")];
      if (key === "background") return print(S.career.map((j) => `<span class="a">${pad(j.from === j.to ? j.from : j.from + "–" + (j.to || (it() ? "oggi" : "now")), 11)}</span><span class="w">${esc(j.role)}</span> ${j.org ? `<span class="d">· ${esc(j.org)}</span>` : ""}`).join("\n"));
      if (key === "disclosures") return cmds.cves();
      if (key === "credentials") return cmds.certs();
      if (key === "research") return cmds.research();
      if (key === "contact") return cmds.contact();
      if (key) { MF.go(key); return close(false); }
      print(`<span class="r">cat: ${esc(arg)}: No such file or directory</span>`);
    },
    research() {
      print(S.areas.map((a) => `  <span class="g">●</span> <span class="w">${pad(MF.pt(a.title), 28)}</span><span class="d">${a.topics.slice(0, 3).join(" · ")}</span>`).join("\n"));
    },
    cves() {
      const out = S.cves.groups.map((g) => `<span class="g">${esc(MF.pt(g.vendor) || (it() ? "altri vendor" : "other vendors"))}</span> <span class="d">(${g.year})</span>\n` + g.ids.map((id) => `  <a href="https://nvd.nist.gov/vuln/detail/${id}" target="_blank" rel="noopener">${id}</a>`).join("\n"));
      print(out.join("\n") + `\n<span class="d">— ${S.cves.groups.reduce((n, g) => n + g.ids.length, 0)} total</span>`);
    },
    projects() {
      const P = S.projects;
      print(P.research.map((r) => `  <span class="g">◆</span> <span class="w">${esc(MF.pt(r.name))}</span> <span class="d">(private)</span>`).join("\n") + "\n" +
        (P.contributions || []).map((c) => `  <span class="g">+</span> <a href="https://github.com/${c.repo}" target="_blank" rel="noopener">${esc(c.name)}</a> <span class="d">(contributor)</span>`).join("\n") + "\n" +
        P.tools.map((t) => `  <span class="b">▸</span> <a href="${S.person.github}/${t.repo}" target="_blank" rel="noopener">${esc(t.name)}</a>`).join("\n") +
        (P.proprietary ? `\n  <span class="a">■</span> <span class="w">${esc(MF.pt(P.proprietary.title))}</span> <span class="d">(closed source · ${it() ? "su richiesta" : "on request"})</span>` : ""));
    },
    talks() {
      const row = (when, title, where) => `  <span class="a">${String(when || "—").padEnd(10, " ")}</span>  <span class="w">${esc(title)}</span> <span class="d">· ${esc(where)}</span>`;
      print(`<span class="g">${it() ? "paper" : "papers"}</span>\n` +
        S.publications.items.map((p) => `  <span class="a">${MF.pt(p.year).padEnd(10, " ")}</span>  <span class="w">${esc(MF.pt(p.title))}</span>`).join("\n") +
        `\n<span class="g">${it() ? "conferenze · dove ho parlato" : "conferences · where I spoke"}</span>\n` +
        S.talks.items.map((t) => row(t.date || t.year, t.title, [MF.pt(t.series), t.city].filter(Boolean).join(" · "))).join("\n") +
        `\n<span class="d">${it() ? "vuoi invitarmi? scrivi `contact`" : "want to invite me? type `contact`"}</span>`);
    },
    papers() { MF.go("publications"); close(false); },
    blog() {
      const h = S.blog.handle;
      if (!h || h.todo) return print(`<span class="a">${it() ? "blog su Medium in arrivo" : "Medium blog coming soon"}</span>`);
      open(`https://medium.com/@${h.replace(/^@/, "")}`, "_blank", "noopener"); print(`<span class="g">↗</span> medium.com/@${esc(h)}`);
    },
    certs() { print(S.certs.map((c) => `  <span class="g">${pad(c.code, 11)}</span>${esc(c.name)}`).join("\n")); },
    contact() {
      const li = S.person.linkedin && !S.person.linkedin.todo ? `\n  <span class="g">linkedin</span>  <a href="${esc(S.person.linkedin)}" target="_blank" rel="noopener">${esc(S.person.linkedin)}</a>` : "";
      print(`  <span class="g">email</span>     <a href="mailto:${MF.email()}">${it() ? "scrivimi ↗" : "write to me ↗"}</a>\n  <span class="g">github</span>    <a href="${S.person.github}" target="_blank" rel="noopener">${S.person.github}</a>${li}\n<span class="d">${it() ? "oppure `email` per copiare l'indirizzo" : "or `email` to copy the address"}</span>`);
    },
    gpg(...a) {
      const k = S.person.pgp;
      if (!k || !k.fingerprint || k.fingerprint.todo) return print(`<span class="a">gpg: ${it() ? "chiave pubblica in arrivo" : "public key coming soon"}</span>\n<span class="d">${it() ? "nel frattempo: `contact`" : "meanwhile: `contact`"}</span>`);
      const fp = k.fingerprint.replace(/\s+/g, "").toUpperCase().match(/.{1,4}/g).join(" ");
      print(`pub   ed25519  ${esc(S.person.name)}\n      <span class="g">${fp}</span>${k.file ? `\n<a href="${k.file}" download>${k.file}</a>` : ""}`);
    },
    email() { MF.copyEmail(); print(`<span class="g">✓</span> ${it() ? "copiata" : "copied"}`); },
    github() { open(S.person.github, "_blank", "noopener"); print(`<span class="g">↗</span> ${S.person.github}`); },
    lang(arg) {
      if (arg !== "it" && arg !== "en") return print(`<span class="d">usage: lang it|en</span>`);
      MF.setLang(arg); print(`<span class="g">✓</span> lang=${arg}`);
    },
    pwd() { print("/home/guest"); },
    id() { print("uid=1000(guest) gid=1000(guest) groups=1000(guest),27(curious)"); },
    date() { print(new Date().toString()); },
    uname(arg) { print(arg === "-a" ? "mf-os 6.6.6 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux" : "mf-os"); },
    echo(...a) { print(esc(a.join(" "))); },
    history() { print(hist.map((h, i) => `  ${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n")); },
    clear() { body.innerHTML = ""; },
    exit() { if (document.documentElement.classList.contains("ghost")) { MF.ghost(false); return print(`<span class="d">${it() ? "modalità ghost disattivata." : "ghost mode off."}</span>`); } close(); },
    ghost() { if (document.documentElement.classList.contains("ghost")) return print(`<span class="d">${it() ? "sei già dentro. `exit` per uscire." : "you're already in. `exit` to leave."}</span>`); MF.ghost(true); print(`<span class="g">…</span>`); },
    sudo(...a) {
      if (/^rm\s+-rf\s+(--no-preserve-root\s+)?\/\*?$/.test(a.join(" "))) return nuke();
      print(`[sudo] password for guest: \n<span class="r">guest is not in the sudoers file. This incident will be reported.</span>`);
    },
    rm(...a) {
      if (a.join(" ").startsWith("-rf /")) return print(`<span class="r">rm: it is dangerous to operate recursively on '/'</span>\n<span class="d">${it() ? "serve sudo. ovviamente." : "you need sudo. obviously."}</span>`);
      print(`<span class="r">rm: permission denied</span>`);
    },
  };
  cmds.man = cmds.help; cmds["?"] = cmds.help; cmds.ll = cmds.ls; cmds.pgp = cmds.gpg;

  function nuke() {
    input.disabled = true;
    const paths = ["/bin", "/boot", "/etc", "/home/guest", "/research", "/srv/cve.db", "/usr", "/"];
    let i = 0;
    const step = () => {
      if (i < paths.length) { print(`<span class="r">removed '${paths[i++]}'</span>`); setTimeout(step, 110); return; }
      term.classList.add("shake");
      setTimeout(() => {
        term.classList.remove("shake");
        print(`\n<span class="g">…just kidding.</span> <span class="d">${it() ? "l'handle è un omaggio, non un consiglio." : "the handle is a tribute, not a recommendation."}</span>`);
        input.disabled = false; input.focus();
      }, 450);
    };
    step();
  }

  function run(line) {
    const raw = line.trim();
    print(esc(raw), "in");
    if (!raw) return;
    hist.push(raw); hIdx = hist.length;
    const [c, ...args] = raw.split(/\s+/);
    const fn = cmds[c.toLowerCase()];
    if (fn) fn(...args);
    else print(`<span class="r">${esc(c)}: command not found</span>  <span class="d">${it() ? "prova `help`" : "try `help`"}</span>`);
  }

  function greet() {
    if (greeted) return;
    greeted = true;
    print(`<span class="d">${it() ? "benvenuto. scrivi `help` per i comandi, oppure `neofetch`." : "welcome. type `help` for commands, or try `neofetch`."}</span>\n `);
  }
  function openTerm() { lastFocus = document.activeElement; term.hidden = false; greet(); input.focus(); }
  function close(restore = true) { term.hidden = true; if (restore && lastFocus && lastFocus.focus) lastFocus.focus(); }

  form.addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; run(v); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { if (hIdx > 0) input.value = hist[--hIdx]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hIdx = Math.min(hist.length, hIdx + 1); input.value = hist[hIdx] || ""; e.preventDefault(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.value.split(/\s+/), last = parts[parts.length - 1];
      const pool = parts.length === 1 ? Object.keys(cmds) : [...MF.ALL, ...Object.keys(fileToSec), ...Object.keys(ALIAS), "cv"];
      const hits = [...new Set(pool)].filter((p) => p.startsWith(last));
      if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(" ") + (parts.length === 1 ? " " : ""); }
      else if (hits.length > 1) print(hits.join("   "), "d");
    }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); cmds.clear(); }
    else if (e.key === "Escape") close();
  });
  body.addEventListener("click", () => { if (!getSelection().toString()) input.focus(); });

  document.getElementById("term-btn").addEventListener("click", () => (term.hidden ? openTerm() : close()));
  document.getElementById("term-close").addEventListener("click", () => close());
  addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === "`" && !typing) { e.preventDefault(); term.hidden ? openTerm() : close(); }
    else if (e.key === "Escape" && !term.hidden) close();
  });

  window.MF_SHELL = { open: openTerm, close, run };
})();
