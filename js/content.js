/*
 * content.js — every piece of text and data on the site lives here.
 *
 * A field is either a plain string (same in both languages) or { en, it }.
 * Missing information is marked with TODO("..."):
 *   - on the normal site it is simply left out (or shown as "…" inside a title);
 *   - open the site with ?draft in the URL to see every TODO highlighted.
 * Search this file for "TODO(" to find them all.
 */
const TODO = (what) => ({ todo: what });

window.SITE = {
  person: {
    name: "Mariano Forte",
    handle: "SUDORM0X",
    title: { en: "Security Research Engineer", it: "Security Research Engineer" },
    focus: { en: "Cyber Security Lead & Offensive Security Researcher", it: "Cyber Security Lead & Offensive Security Researcher" },
    location: { en: "Rome, Italy", it: "Roma, Italia" },
    emailParts: ["mariano.forte.cyber01", "gmail.com"], // split so scrapers don't read it from the source
    github: "https://github.com/SUDORM0X",
    linkedin: TODO("linkedin URL"), // e.g. "https://www.linkedin.com/in/your-profile"
    scholar: TODO("Google Scholar URL"),
    orcid: TODO("ORCID iD"),
    cvPdf: null, // put a phone-free PDF in assets/ and set e.g. "assets/Mariano_Forte_CV.pdf"
    // PGP: once you have a key, paste the 40-char fingerprint and export the public key to assets/pgp.asc
    pgp: { fingerprint: TODO("PGP fingerprint"), file: "assets/pgp.asc" },
  },

  ui: {
    nav: {
      research: { en: "Research", it: "Ricerca" },
      disclosures: { en: "Disclosures", it: "Disclosure" },
      projects: { en: "Projects", it: "Progetti" },
      publications: { en: "Papers & talks", it: "Paper & talk" },
      writing: { en: "Writing", it: "Blog" },
      background: { en: "Background", it: "Percorso" },
      contact: { en: "Contact", it: "Contatti" },
    },
    ctaContact: { en: "Get in touch", it: "Contattami" },
    ctaResearch: { en: "Explore research", it: "Esplora la ricerca" },
    copied: { en: "Copied", it: "Copiato" },
    downloadCv: { en: "Download CV", it: "Scarica CV" },
    paletteHint: { en: "Jump to a section or run an action…", it: "Vai a una sezione o esegui un'azione…" },
    footer: { en: "Research & authorised testing only.", it: "Solo ricerca e test autorizzati." },
    present: { en: "present", it: "oggi" },
    onRequest: { en: "Full CV available on request.", it: "CV completo disponibile su richiesta." },
    pgpTitle: { en: "Encrypted contact", it: "Contatto cifrato" },
    pgpText: { en: "Sensitive reports welcome — encrypt with my public key.", it: "Segnalazioni sensibili benvenute — cifrale con la mia chiave pubblica." },
    copyFp: { en: "Copy fingerprint", it: "Copia fingerprint" },
    getKey: { en: "Download key", it: "Scarica chiave" },
    ghRepos: { en: "public repos", it: "repo pubblici" },
    ghOpen: { en: "Open GitHub", it: "Apri GitHub" },
    ghText: { en: "Tools, proofs of concept and emulations — everything public lives here.", it: "Tool, proof of concept ed emulazioni — tutto ciò che è pubblico vive qui." },
    privateRepo: { en: "private · research", it: "privato · ricerca" },
    updated: { en: "updated", it: "aggiornato" },
    cite: { en: "cite", it: "cita" },
    copyBib: { en: "BibTeX copied", it: "BibTeX copiato" },
    readOn: { en: "Read on Medium", it: "Leggi su Medium" },
    follow: { en: "Follow on Medium", it: "Segui su Medium" },
    minRead: { en: "min read", it: "min di lettura" },
    soonTitle: { en: "First posts are on the way.", it: "I primi articoli sono in arrivo." },
    soonText: { en: "I'm writing about what I learn while breaking and defending systems. What to expect:", it: "Scrivo di ciò che imparo rompendo e difendendo sistemi. Cosa aspettarsi:" },
    upcoming: { en: "upcoming", it: "in arrivo" },
    past: { en: "past", it: "concluso" },
    inDays: { en: "in", it: "tra" },
    days: { en: "days", it: "giorni" },
    today: { en: "today", it: "oggi" },
    withSp: { en: "with", it: "con" },
    slides: { en: "Slides", it: "Slide" },
    video: { en: "Video", it: "Video" },
    inviteTitle: { en: "Invite me to speak", it: "Invitami a parlare" },
    inviteText: { en: "Available for conferences, panels, university lectures and workshops. Topics I can cover:", it: "Disponibile per conferenze, panel, lezioni universitarie e workshop. Temi che posso trattare:" },
    inviteCta: { en: "Send an invitation", it: "Invia un invito" },
    papersTitle: { en: "Papers", it: "Paper" },
    talksTitle: { en: "Conferences · where I spoke", it: "Conferenze · dove ho parlato" },
  },

  hero: {
    lead: {
      en: "I lead security research where it matters most: how AI systems, next-generation networks and critical infrastructure can be attacked — and how to make them hold. From hands-on offensive security to research strategy, with 16 zero-day CVEs found in team research along the way.",
      it: "Guido la ricerca in sicurezza dove conta di più: come si attaccano i sistemi di AI, le reti di nuova generazione e le infrastrutture critiche — e come renderli solidi. Dalla sicurezza offensiva sul campo alla strategia di ricerca, con 16 CVE zero-day trovate in ricerche di team lungo la strada.",
    },
    taglines: {
      en: ["AI security & adversarial ML", "offensive security research", "5G / 6G & critical infrastructure", "post-quantum readiness", "research leadership"],
      it: ["AI security e adversarial ML", "ricerca in sicurezza offensiva", "5G / 6G e infrastrutture critiche", "transizione post-quantum", "guida della ricerca"],
    },
  },

  sections: {
    research: { eyebrow: { en: "Research", it: "Ricerca" }, title: { en: "Where I focus", it: "Dove mi concentro" }, intro: { en: "Five macro-areas, one common thread: understanding attacks well enough to build systems that withstand them.", it: "Cinque macro-aree, un filo comune: capire gli attacchi abbastanza a fondo da costruire sistemi che li reggano." } },
    method: { eyebrow: { en: "Method", it: "Metodo" }, title: { en: "How I lead research", it: "Come guido la ricerca" }, intro: { en: "From the first hypothesis to the published result: a way of working built on evidence, responsibility and people.", it: "Dalla prima ipotesi al risultato pubblicato: un modo di lavorare costruito su evidenze, responsabilità e persone." } },
    disclosures: { eyebrow: { en: "Disclosures", it: "Disclosure" }, title: { en: "Zero-days, disclosed responsibly", it: "Zero-day, gestite responsabilmente" }, intro: { en: "Sixteen vulnerabilities found with my research teams in enterprise, telecom and open-source 5G software — every one reported to the vendor first.", it: "Sedici vulnerabilità trovate con i miei team di ricerca in software enterprise, telecom e core 5G open source — ognuna segnalata prima al vendor." } },
    publications: { eyebrow: { en: "Papers & talks", it: "Paper & talk" }, title: { en: "Presented work", it: "Ricerca presentata" }, intro: { en: "Peer-reviewed papers, and the conferences where I presented them.", it: "Paper peer-reviewed e le conferenze in cui li ho presentati." } },
    background: { eyebrow: { en: "Background", it: "Percorso" }, title: { en: "Experience & education", it: "Esperienza & formazione" }, intro: { en: "The roles that shaped the way I lead research today.", it: "I ruoli che hanno formato il modo in cui guido la ricerca oggi." } },
    credentials: { eyebrow: { en: "Credentials", it: "Credenziali" }, title: { en: "Certifications", it: "Certificazioni" }, intro: { en: "Hands-on offensive credentials first, backed by threat intelligence, defence and governance.", it: "Prima le certificazioni offensive sul campo, poi threat intelligence, difesa e governance." } },
    projects: { eyebrow: { en: "Projects", it: "Progetti" }, title: { en: "Things I build", it: "Cosa costruisco" }, intro: { en: "Research prototypes, proprietary software and open-source tooling — for research and authorised testing only.", it: "Prototipi di ricerca, software proprietari e tool open source — solo per ricerca e test autorizzati." } },
    writing: { eyebrow: { en: "Writing", it: "Blog" }, title: { en: "Notes from the field", it: "Appunti dal campo" }, intro: { en: "Long-form posts on Medium about AI security, vulnerability research and the craft behind them.", it: "Articoli su Medium su AI security, ricerca di vulnerabilità e il mestiere che c'è dietro." } },
    contact: { eyebrow: { en: "Contact", it: "Contatti" }, title: { en: "Let's connect.", it: "Facciamo rete." } },
  },

  about: {
    en: "Security research leader with a background in offensive security: red teaming, penetration testing and zero-day research on enterprise and telecom products. I lead research teams and programmes end to end — from scoping and technical investigation to coordinated disclosure, peer-reviewed publications and recommendations for leadership.",
    it: "Responsabile di ricerca in sicurezza con un background in sicurezza offensiva: red teaming, penetration testing e ricerca di zero-day su prodotti enterprise e telecom. Guido team e programmi di ricerca dall'inizio alla fine — dalla definizione del perimetro all'indagine tecnica, fino alla disclosure coordinata, alle pubblicazioni peer-reviewed e alle raccomandazioni per il management.",
  },

  areas: [
    {
      icon: "ai",
      wide: true,
      title: "AI Security",
      text: {
        en: "Attacks on AI systems as a whole — not just language models. Adversarial machine learning, data and model poisoning, evasion, model extraction and privacy attacks, up to the manipulation of LLMs and autonomous agents: how they are measured, and how to make models and pipelines robust before deployment.",
        it: "Attacchi ai sistemi di AI nel loro insieme — non solo ai modelli linguistici. Adversarial machine learning, poisoning di dati e modelli, evasion, estrazione di modelli e attacchi alla privacy, fino alla manipolazione di LLM e agenti autonomi: come si misurano e come rendere robusti modelli e pipeline prima del rilascio.",
      },
      topics: ["Adversarial ML", "Model backdoors & data poisoning", "Evasion & extraction", "Prompt injection & jailbreaks", "Agentic tool misuse", "AI red teaming", "MITRE ATLAS", "OWASP LLM Top 10"],
    },
    {
      icon: "bug",
      title: { en: "Vulnerability research", it: "Vulnerability research" },
      text: {
        en: "Reading code and binaries the way an attacker does: from the first crash to a working proof of concept and a fix the vendor can ship.",
        it: "Leggere codice e binari come fa un attaccante: dal primo crash a un proof of concept funzionante e a una correzione che il vendor può rilasciare.",
      },
      topics: ["Zero-day discovery", "Exploit development", "Source code auditing"],
    },
    {
      icon: "net",
      title: { en: "Next-generation networks", it: "Reti di nuova generazione" },
      text: {
        en: "Security of 5G / 6G architectures, spectrum sharing and satellite communications.",
        it: "Sicurezza delle architetture 5G / 6G, dello spectrum sharing e delle comunicazioni satellitari.",
      },
      topics: ["5G core", "6G", "Satellite comms"],
    },
    {
      icon: "ot",
      title: { en: "Critical infrastructure", it: "Infrastrutture critiche" },
      text: {
        en: "Risk analysis and security testing of industrial control systems and OT environments.",
        it: "Analisi del rischio e security testing di sistemi di controllo industriale e ambienti OT.",
      },
      topics: ["IACS / OT", "ICS protocols", "Risk analysis"],
    },
    {
      icon: "pqc",
      title: { en: "Post-quantum cryptography", it: "Crittografia post-quantum" },
      text: {
        en: "Quantum threats to today's cryptography and the migration to post-quantum schemes.",
        it: "Le minacce quantistiche alla crittografia attuale e la migrazione verso schemi post-quantum.",
      },
      topics: ["PQC migration", "Crypto-agility", "Quantum risk"],
    },
  ],


  method: [
    { k: "01", title: { en: "Frame", it: "Inquadrare" }, text: { en: "Pick the problems that matter. Define hypotheses, scope and rules of engagement before anyone touches a system.", it: "Scegliere i problemi che contano. Definire ipotesi, perimetro e regole d'ingaggio prima che qualcuno tocchi un sistema." } },
    { k: "02", title: { en: "Investigate", it: "Indagare" }, text: { en: "Model the threats, read the code, combine analysis and experiment — with the rigour of research and the instinct of an attacker.", it: "Modellare le minacce, leggere il codice, unire analisi ed esperimento — con il rigore della ricerca e l'istinto di un attaccante." } },
    { k: "03", title: { en: "Prove", it: "Dimostrare" }, text: { en: "Prove impact with controlled, reproducible proofs of concept. Evidence first, claims second.", it: "Dimostrare l'impatto con proof of concept controllati e riproducibili. Prima le evidenze, poi le affermazioni." } },
    { k: "04", title: { en: "Disclose", it: "Comunicare" }, text: { en: "Coordinated disclosure with vendors, CVE assignment, and clear communication to the people who have to decide.", it: "Disclosure coordinata con i vendor, assegnazione delle CVE e comunicazione chiara a chi deve decidere." } },
    { k: "05", title: { en: "Lead", it: "Guidare" }, text: { en: "Turn findings into defences, guidance and people: build the team, the method and the publications that make the work last.", it: "Trasformare i risultati in difese, linee guida e persone: costruire il team, il metodo e le pubblicazioni che fanno durare il lavoro." } },
  ],

  cves: {
    intro: {
      en: "Every ID links to its record on NVD.",
      it: "Ogni ID rimanda alla sua scheda su NVD.",
    },
    groups: [
      { vendor: "OpenText", year: 2025, ids: ["CVE-2025-12453", "CVE-2025-12454", "CVE-2025-12455"] },
      { vendor: "Nokia", year: 2025, ids: ["CVE-2025-0983", "CVE-2025-27757", "CVE-2025-27758"] },
      {
        vendor: "free5GC",
        year: 2026,
        ids: [
          "CVE-2026-40245", "CVE-2026-40246", "CVE-2026-40247", "CVE-2026-40248", "CVE-2026-40249",
          "CVE-2026-40343", "CVE-2026-41135", "CVE-2026-41136", "CVE-2026-42459", "CVE-2026-47780",
        ],
      },
    ],
  },

  /* Papers — shown as title + year. Where each one was presented lives in `talks`.
     Optional `link`: proceedings / DOI once it is online. */
  publications: {
    collaborators: TODO("universities"),
    items: [
      {
        kind: "paper",
        year: "2027",
        title: ["Anchoring LLM Attention with Static Analysis: Multi-SAST-Guided Agents for Vulnerability Assessment in 5G Cores"],
        link: null,
      },
      {
        kind: "paper",
        year: "2026",
        title: ["Static-Analysis-Guided Agentic LLMs for Vulnerability Discovery in Free5GC"],
        link: null, // IEEE Xplore / DOI link once it is online
      },
    ],
  },

  career: [
    { from: "2026", to: null, role: "Security Research Engineer", org: null },
    { from: "2025", to: "2026", role: "Head of Red Team", org: "Telsy · TIM Group" },
    { from: "2023", to: "2025", role: "Ethical Hacker & Penetration Tester", org: "TS-WAY" },
    { from: "2023", to: "2024", role: "CERT Cyber Security Analyst", org: "Poste Italiane" },
    { from: "2023", to: "2023", role: "Cyber Security Architect", org: "Leonardo" },
    { from: "2022", to: "2023", role: "Software & Security Engineer", org: "Effe Digital" },
  ],

  education: [
    { degree: { en: "MBA in Cybersecurity Management (CISO)", it: "MBA in Cybersecurity Management (CISO)" } },
    { degree: { en: "MSc, Cyber Risk & Data Science", it: "Laurea magistrale, Cyber Risk & Data Science" } },
    { degree: { en: "BSc, Cyber Security & Global Security", it: "Laurea triennale, Cyber Security & Global Security" } },
  ],

  certs: [
    { code: "OSCP", name: "Offensive Security Certified Professional", group: "offensive", feat: true },
    { code: "OSAI", name: "Offensive Security AI Professional", group: "offensive", feat: true },
    { code: "CEH", name: "Certified Ethical Hacker", group: "offensive" },
    { code: "CRTOM", name: "Certified Red Team Operations Management", group: "offensive" },
    { code: "PWAS", name: "Practical Web Application Security", group: "offensive" },
    { code: "ATT&CK", name: "MITRE ATT&CK — Adversary Emulation, CTI", group: "defence" },
    { code: "CTIA", name: "Threat Intelligence Analyst", group: "defence" },
    { code: "S1", name: "SentinelOne Threat Hunting", group: "defence" },
    { code: "VECTRA", name: "Vectra AI Blue Team", group: "defence" },
    { code: "NSE", name: "Fortinet Network Security Expert", group: "defence" },
    { code: "ISO 27001", name: "ISO/IEC 27001:2022 Lead Auditor", group: "governance" },
    { code: "ICS-300", name: "CISA ICS / OT Security", group: "governance" },
    { code: "CCEP", name: "Certified Cyber Security Educator Professional", group: "governance" },
  ],
  certGroups: [
    { key: "offensive", title: { en: "Offensive security", it: "Offensive security" }, text: { en: "Red teaming, exploitation, AI systems", it: "Red teaming, exploitation, sistemi di AI" } },
    { key: "defence", title: { en: "Threat intelligence & defence", it: "Threat intelligence & difesa" }, text: { en: "Adversary emulation, hunting, detection", it: "Adversary emulation, hunting, detection" } },
    { key: "governance", title: { en: "Governance, OT & education", it: "Governance, OT & formazione" }, text: { en: "Audit, industrial systems, teaching", it: "Audit, sistemi industriali, didattica" } },
  ],

  projects: {
    research: [
      {
        name: { en: "Agentic vulnerability discovery", it: "Vulnerability discovery agentica" },
        text: {
          en: "The research line behind both papers: an agentic pipeline that reads static-analysis findings, checks them against the code and writes reports a maintainer can verify. Built and tested on the free5GC 5G core.",
          it: "La linea di ricerca dietro entrambi i paper: una pipeline agentica che legge i risultati dell'analisi statica, li verifica sul codice e scrive report che un maintainer può controllare. Costruita e testata sul core 5G free5GC.",
        },
        flow: ["SAST hints", "LLM agent", "evidence check", "CVSS v4.0"],
        tags: ["LLM agents", "static analysis", "vulnerability discovery"],
      },
      {
        name: { en: "Adversary emulation lab", it: "Laboratorio di adversary emulation" },
        text: {
          en: "A research environment to emulate real adversaries end to end — command & control, malware simulators, exfiltration and evasion modules — to study detection.",
          it: "Un ambiente di ricerca per emulare avversari reali end to end — command & control, simulatori di malware, moduli di esfiltrazione ed evasione — per studiare la detection.",
        },
        flow: ["C2", "implant", "exfiltration", "detection"],
        tags: ["adversary emulation", "C2", "detection engineering"],
      },
    ],
    proprietary: {
      title: { en: "Proprietary software", it: "Software proprietari" },
      text: {
        en: "Several proprietary tools designed and developed as an independent researcher. They are closed source and not publicly released; details are available on request.",
        it: "Diversi software proprietari progettati e sviluppati come ricercatore indipendente. Sono closed source e non pubblicati; dettagli disponibili su richiesta.",
      },
      tags: [{ en: "independent research", it: "ricerca indipendente" }, "closed source", { en: "details on request", it: "dettagli su richiesta" }],
    },
    /* Open-source projects I contribute to as a researcher (shown first in the "Open source" tab).
       `contribution`: link to your PR / advisory / acknowledgement — the card shows it when set. */
    contributions: [
      {
        name: "free5GC",
        repo: "free5gc/free5gc",
        kind: { en: "5G core · security research", it: "core 5G · ricerca di sicurezza" },
        text: {
          en: "The open-source 5G core network. Security research on its network functions: vulnerabilities reported to the maintainers through GitHub security advisories, and the testbed for both papers.",
          it: "Il core di rete 5G open source. Ricerca di sicurezza sulle sue network function: vulnerabilità segnalate ai maintainer tramite le GitHub security advisory e il banco di prova di entrambi i paper.",
        },
        contribution: "https://github.com/free5gc/free5gc/security/advisories",
        contributionLabel: { en: "Advisories", it: "Advisory" },
      },
    ],
    tools: [
      { repo: "Chinese-APT-Mustang-Panda-Emulation", name: "Mustang Panda Emulation", lang: null, kind: { en: "adversary emulation", it: "adversary emulation" }, text: { en: "Emulation of a Mustang Panda campaign against government targets: VS Code reverse-shell abuse leading to code execution and payload deployment.", it: "Emulazione di una campagna Mustang Panda contro obiettivi governativi: abuso della reverse shell di VS Code fino a code execution e rilascio di payload." } },
      { repo: "OracleBuster", name: "OracleBuster", lang: "Shell", kind: { en: "database security", it: "database security" }, text: { en: "Highly configurable script to test Oracle databases across IPs, ports, SIDs and credentials.", it: "Script altamente configurabile per testare database Oracle su IP, porte, SID e credenziali." } },
      { repo: "W3B_Expl0it_TOOL", name: "W3B Expl0it Tool", lang: "Python", kind: { en: "web security", it: "web security" }, text: { en: "A set of web exploitation tools for testing and learning.", it: "Una raccolta di tool di web exploitation per test e studio." } },
      { repo: "PoC-CVE-2018-15473", name: "PoC CVE-2018-15473", lang: "Python", kind: { en: "proof of concept", it: "proof of concept" }, text: { en: "Proof of concept for OpenSSH username enumeration.", it: "Proof of concept di username enumeration su OpenSSH." } },
    ],
  },

  /* Talks — conferences where I spoke. `date` is ISO (YYYY-MM-DD or YYYY-MM); with only `year`, a future year reads as upcoming. */
  talks: {
    items: [
      {
        series: { en: "Paper presentation", it: "Presentazione paper" },
        badge: "ITASEC",
        title: "ITASEC 2027 — Italian Conference on Cybersecurity",
        date: null, // ISO date (YYYY-MM-DD) once the programme is out: it adds the countdown
        year: "2027",
        speakers: [],
        city: null,
        language: null,
        tags: ["LLM agents", "multi-SAST", "5G core", "free5GC"],
        slides: null,
        video: null,
      },
      {
        series: { en: "Paper presentation", it: "Presentazione paper" },
        badge: "IEEE",
        title: "IEEE ICAI-TEMS 2026",
        date: "2026-11",
        speakers: [],
        city: "Pisa",
        language: "EN",
        tags: ["LLM agents", "SAST", "5G core", "CVSS v4.0"],
        slides: null,
        video: null,
      },
    ],
    speakingTopics: ["AI red teaming", "LLM & agent security", "5G / 6G security", "zero-day research & disclosure", "OT security", "post-quantum readiness"],
  },

  /* Blog on Medium.
     - set `handle` (without @) once the Medium profile exists;
     - posts are read from data/posts.json, which the GitHub Action in .github/workflows/medium.yml
       refreshes every day from the Medium RSS feed. You can also add posts by hand in `posts`. */
  blog: {
    platform: "Medium",
    handle: TODO("medium handle"),
    posts: [],
    topics: ["breaking LLM agents", "prompt injection in the wild", "zero-day write-ups", "5G core security", "post-quantum migration", "research methodology"],
  },

  contact: {
    lead: {
      en: "Collaborations, talks, or a vulnerability to report: pick a channel and write to me.",
      it: "Collaborazioni, talk o una vulnerabilità da segnalare: scegli un canale e scrivimi.",
    },
    channels: [
      { icon: "ai", subject: "Research collaboration", title: { en: "Collaboration", it: "Collaborazione" }, text: { en: "Research partnerships, joint projects and programmes.", it: "Partnership di ricerca, progetti e programmi congiunti." } },
      { icon: "net", subject: "Speaking invitation", title: { en: "Speaking & panels", it: "Talk & panel" }, text: { en: "Keynotes, technical talks and guest lectures.", it: "Keynote, talk tecnici e lezioni come ospite." } },
      { icon: "pqc", subject: "Vulnerability report", title: { en: "Vulnerabilities", it: "Vulnerabilità" }, text: { en: "Responsible reports and coordinated disclosure.", it: "Segnalazioni responsabili e disclosure coordinata." } },
    ],
    closing: { en: "If your problem is hard, interesting and matters to someone, I want to hear about it.", it: "Se il tuo problema è difficile, interessante e conta per qualcuno, voglio sentirne parlare." },
    replies: { en: "usually replies within a few days", it: "di solito risponde entro pochi giorni" },
  },

  /* Attack surface panel — the animated diagram under the research areas */
  surface: {
    title: { en: "Attack surface", it: "Superficie d'attacco" },
    text: { en: "Where my research probes, and what it tends to find.", it: "Dove sonda la mia ricerca, e cosa tende a trovare." },
    hint: { en: "Point at a node to see what I look for there.", it: "Punta un nodo per vedere cosa cerco lì." },
    nodes: [
      { id: "ai", label: { en: "AI systems", it: "Sistemi di AI" }, desc: { en: "adversarial inputs, poisoning, agentic tool misuse", it: "input avversari, poisoning, abuso di tool da parte degli agenti" }, href: "#research" },
      { id: "net", label: { en: "5G / 6G core", it: "Core 5G / 6G" }, desc: { en: "network functions, signalling, open-source cores", it: "network function, signalling, core open source" }, href: "#research" },
      { id: "ot", label: { en: "Critical infrastructure", it: "Infrastrutture critiche" }, desc: { en: "industrial protocols, OT networks, safety boundaries", it: "protocolli industriali, reti OT, confini di safety" }, href: "#research" },
      { id: "vendor", label: { en: "Vendor products", it: "Prodotti vendor" }, desc: { en: "enterprise and telecom software, zero-days, proofs of concept", it: "software enterprise e telecom, zero-day, proof of concept" }, href: "#disclosures" },
      { id: "crypto", label: { en: "Cryptography", it: "Crittografia" }, desc: { en: "quantum risk, migration paths, crypto-agility", it: "rischio quantistico, percorsi di migrazione, crypto-agility" }, href: "#research" },
      { id: "people", label: { en: "People & process", it: "Persone & processi" }, desc: { en: "adversary emulation, detection, how teams respond", it: "adversary emulation, detection, come rispondono i team" }, href: "#projects" },
    ],
  },
};
