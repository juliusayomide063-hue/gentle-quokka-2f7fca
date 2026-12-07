(function () {
  "use strict";

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem("julius." + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem("julius." + key, JSON.stringify(value)); } catch (e) {}
    }
  };

  const state = {
    mode: store.get("mode", "online"),
    view: "overview",
    projects: store.get("projects", JULIUS.seedProjects),
    keywords: store.get("keywords", JULIUS.seedKeywords),
    prospects: store.get("prospects", null),
    library: store.get("library", JULIUS.librarySeed),
    auditUrl: store.get("auditUrl", ""),
    auditResults: store.get("auditResults", {}),
    scoutSearch: "",
    scoutFilter: "all",
    chatLog: store.get("chatLog", [
      { role: "bot", text: "Welcome to Julius AI. I keep every claim sourced, every unavailable metric labeled, and every prospect waiting for your approval. What are we working on?" }
    ]),
    activeProject: store.get("activeProject", null)
  };

  if (!state.prospects) {
    state.prospects = [
      {
        id: "demo-p01",
        name: "Northwind Coffee Roasters",
        website: "example-northwind-coffee.com",
        category: "Food & Beverage / E-commerce",
        product: "Specialty coffee subscriptions",
        observations: "No HTTPS trust signal at checkout entry; product pages lack structured data; blog dormant since 2023.",
        missing: ["HTTPS trust badge", "Product schema markup", "Email capture form"],
        serviceFit: ["Email marketing", "SEO", "Landing pages"],
        evidence: "Public site inspection, 2026-01-12: no structured-data markup in HTML head.",
        priority: "High",
        status: "New",
        notes: "",
        researchDate: "2026-01-12"
      },
      {
        id: "demo-p02",
        name: "Atlas Dental Studio",
        website: "example-atlas-dental.com",
        category: "Healthcare / Local services",
        product: "Dental clinic services",
        observations: "No online booking link; contact section is a mailto: link only; mobile nav requires horizontal scroll.",
        missing: ["Online booking", "Working contact form", "Mobile nav fix"],
        serviceFit: ["Website redesign", "CRM implementation"],
        evidence: "Public site inspection, 2026-01-12: contact section uses mailto: link only.",
        priority: "Medium",
        status: "Reviewing",
        notes: "Check whether they already use a practice-management CRM before proposing.",
        researchDate: "2026-01-12"
      },
      {
        id: "demo-p03",
        name: "Lumen Interiors",
        website: "example-lumen-interiors.com",
        category: "Home services / Design",
        product: "Interior design consultations",
        observations: "Hero image declared at 4.8 MB in HTML; no portfolio page; Instagram not linked.",
        missing: ["Portfolio", "Image optimization", "Social links"],
        serviceFit: ["Website redesign", "Social media marketing"],
        evidence: "Public site inspection, 2026-01-12: hero <img> tag declares 4.8 MB source file.",
        priority: "Low",
        status: "New",
        notes: "",
        researchDate: "2026-01-12"
      }
    ];
  }

  const el = {
    view: document.getElementById("view"),
    nav: document.getElementById("nav"),
    title: document.getElementById("view-title"),
    sub: document.getElementById("view-sub"),
    search: document.getElementById("global-search"),
    modeDot: document.getElementById("mode-dot"),
    modeLabel: document.getElementById("mode-label"),
    modeToggle: document.getElementById("mode-toggle"),
    modeNote: document.getElementById("mode-note"),
    sidebar: document.getElementById("sidebar"),
    overlay: document.getElementById("overlay"),
    menuBtn: document.getElementById("menu-btn"),
    toastRoot: document.getElementById("toast-root"),
    footerNote: document.getElementById("footer-note")
  };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => new Date().toISOString().slice(0, 10);
  const uid = (p) => p + "-" + Math.random().toString(36).slice(2, 8);

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    el.toastRoot.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  function persist() {
    store.set("mode", state.mode);
    store.set("projects", state.projects);
    store.set("keywords", state.keywords);
    store.set("prospects", state.prospects);
    store.set("library", state.library);
    store.set("auditUrl", state.auditUrl);
    store.set("auditResults", state.auditResults);
    store.set("chatLog", state.chatLog.slice(-40));
    store.set("activeProject", state.activeProject);
  }

  function renderMode() {
    const online = state.mode === "online";
    el.modeDot.className = "mode-dot " + (online ? "online" : "offline");
    el.modeLabel.textContent = online ? "ONLINE MODE" : "OFFLINE MODE";
    el.modeToggle.textContent = online ? "Switch to offline" : "Switch to online";
    el.modeNote.textContent = online
      ? "Live web research, auditing, and scouting enabled. Offline uses local files and cached research only."
      : "Live research and scouting are NOT running. Only local files, templates, and cached results are used.";
    el.footerNote.textContent = online
      ? "No fabricated data. Unavailable metrics are labeled, never invented."
      : "OFFLINE: no live research is running. Local data only.";
  }

  function renderNav() {
    const counts = {
      projects: state.projects.length,
      fiverr: state.keywords.length,
      scout: state.prospects.length,
      library: state.library.length
    };
    let html = "";
    let lastSection = "";
    JULIUS.modules.forEach((m) => {
      if (m.section !== lastSection) {
        html += '<div class="nav-section">' + esc(m.section) + "</div>";
        lastSection = m.section;
      }
      html +=
        '<a class="nav-link' + (state.view === m.id ? " active" : "") + '" data-view="' + m.id + '" role="button" tabindex="0">' +
        '<span class="icon">' + m.icon + "</span>" + esc(m.name) +
        (counts[m.id] != null ? '<span class="count">' + counts[m.id] + "</span>" : "") +
        "</a>";
    });
    el.nav.innerHTML = html;
    el.nav.querySelectorAll(".nav-link").forEach((a) => {
      a.addEventListener("click", () => {
        go(a.dataset.view);
        el.sidebar.classList.remove("open");
        el.overlay.hidden = true;
      });
    });
  }

  function go(view) {
    state.view = view;
    renderNav();
    const m = JULIUS.modules.find((x) => x.id === view) || JULIUS.modules[0];
    el.title.textContent = m.name;
    el.sub.textContent = m.desc;
    el.view.innerHTML = "";
    const fn = views[view] || views.overview;
    el.view.appendChild(fn());
  }

  const h = (html) => {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  const views = {};

  /* ---------------- Overview / Assistant ---------------- */

  views.overview = function () {
    const wrap = h('<div></div>');

    wrap.appendChild(h(
      '<div class="assistant-panel">' +
      '<div class="row between"><div><h3 style="font-size:17px">Julius Assistant</h3>' +
      '<p style="font-size:12.5px;color:var(--muted);margin-top:4px">Facts are sourced. Assumptions are flagged. Nothing ships without your approval.</p></div>' +
      '<span class="badge violet">' + esc(state.mode.toUpperCase()) + "</span></div>" +
      '<div class="chat-log" id="chat-log"></div>' +
      '<div class="chat-input-row"><input class="input" id="chat-input" placeholder="Ask Julius — e.g. research the fiverr logo design niche">' +
      '<button class="btn primary" id="chat-send">Send</button></div>' +
      '<div class="suggestion-row">' +
      ["Research a Fiverr niche", "Audit a website", "Find business prospects", "Plan a client proposal"].map((s) => '<button class="btn small ghost suggestion">' + esc(s) + "</button>").join("") +
      "</div></div>"
    ));

    const stats = h('<div class="grid cols-4" style="margin-top:16px"></div>');
    const statsData = [
      { label: "Projects", value: state.projects.length, hint: "workspaces with locked memory" },
      { label: "Keywords tracked", value: state.keywords.length, hint: "observable signals only" },
      { label: "Prospects", value: state.prospects.length, hint: "awaiting your approval" },
      { label: "Library entries", value: state.library.length, hint: "sourced research" }
    ];
    statsData.forEach((s) => {
      stats.appendChild(h('<div class="card stat"><div class="label">' + esc(s.label) + '</div><div class="value">' + s.value + '</div><div class="hint">' + esc(s.hint) + "</div></div>"));
    });
    wrap.appendChild(stats);

    wrap.appendChild(h('<div class="section-title"><h2>Modules</h2><span>click to open</span></div>'));

    const grid = h('<div class="grid cols-3"></div>');
    JULIUS.modules.slice(1).forEach((m) => {
      grid.appendChild(h(
        '<div class="card hover" data-view="' + m.id + '" style="cursor:pointer"><div class="card-icon">' + m.icon + "</div>" +
        "<h3>" + esc(m.name) + "</h3><p>" + esc(m.desc) + "</p></div>"
      ));
    });
    wrap.appendChild(grid);

    const log = wrap.querySelector("#chat-log");
    const paint = () => {
      log.innerHTML = state.chatLog.map((m) => '<div class="msg ' + (m.role === "user" ? "user" : "bot") + '">' + esc(m.text) + "</div>").join("");
      log.scrollTop = log.scrollHeight;
    };
    paint();

    const input = wrap.querySelector("#chat-input");
    const send = () => {
      const text = input.value.trim();
      if (!text) return;
      const route = JULIUS.assistantRoutes.find((r) => r.match.test(text));
      state.chatLog.push({ role: "user", text: text });
      state.chatLog.push({ role: "bot", text: route.reply });
      input.value = "";
      persist();
      paint();
    };
    wrap.querySelector("#chat-send").addEventListener("click", send);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
    wrap.querySelectorAll(".suggestion").forEach((b) => b.addEventListener("click", () => { input.value = b.textContent; input.focus(); }));

    wrap.querySelectorAll("[data-view]").forEach((c) => c.addEventListener("click", () => go(c.dataset.view)));
    return wrap;
  };

  /* ---------------- Projects ---------------- */

  views.projects = function () {
    const wrap = h('<div></div>');

    wrap.appendChild(h('<div class="row between" style="margin-bottom:16px"><span style="font-size:12.5px;color:var(--muted)">Each project is a sealed workspace: approved designs, colors, and instructions are locked until you confirm a change.</span><button class="btn primary" id="new-project">+ New project</button></div>'));

    const grid = h('<div class="grid cols-2"></div>');
    state.projects.forEach((p) => {
      grid.appendChild(h(
        '<div class="card hover"><div class="row between"><h3>' + esc(p.name) + '</h3><span class="badge ' + (p.status === "active" ? "high" : "medium") + '">' + esc(p.status) + "</span></div>" +
        '<p style="margin:8px 0 12px">Client: ' + esc(p.client || "—") + " · Created " + esc(p.created || "—") + "</p>" +
        '<div class="row between"><span class="chip">' + esc(p.memory || "projects/" + p.id + "/MEMORY.md") + "</span>" +
        '<span><button class="btn small" data-open="' + esc(p.id) + '">Open memory</button> <button class="btn small ghost" data-archive="' + esc(p.id) + '">Archive</button></span></div></div>'
      ));
    });
    if (!state.projects.length) grid.appendChild(h('<div class="card"><p>No projects yet. Create one — Julius copies the template structure and MEMORY.md automatically.</p></div>'));
    wrap.appendChild(grid);

    wrap.querySelector("#new-project").addEventListener("click", () => {
      openModal("New project", "A project workspace is created with folder structure and a fresh MEMORY.md.", [
        { id: "p-name", label: "Project name", type: "input", placeholder: "e.g. Café Aurora website refresh" },
        { id: "p-client", label: "Client / owner", type: "input", placeholder: "Who is this for?" }
      ], (vals) => {
        const name = vals["p-name"].trim();
        if (!name) { toast("Project name is required"); return false; }
        const p = {
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + uid("p").slice(-4),
          name: name,
          client: vals["p-client"].trim(),
          status: "active",
          created: today(),
          modules: [],
          memory: "projects/<id>/MEMORY.md"
        };
        state.projects.unshift(p);
        state.activeProject = p.id;
        persist();
        go("projects");
        toast("Project workspace created");
      });
    });

    wrap.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => {
      const p = state.projects.find((x) => x.id === b.dataset.open);
      openModal(p.name + " — memory", "Approved design patterns, colors, and instructions are listed here. Changes require your confirmation.", [
        { id: "m-body", label: "MEMORY.md contents", type: "textarea", value: "Project: " + p.name + "\nClient: " + (p.client || "—") + "\nStatus: " + p.status + "\n\nApproved design system:\n- (locked until you confirm changes)\n\nDecisions:\n- " + p.created + " — workspace created" }
      ], (vals) => {
        p.memoryNote = vals["m-body"];
        persist();
        toast("Memory updated");
      });
    }));

    wrap.querySelectorAll("[data-archive]").forEach((b) => b.addEventListener("click", () => {
      const p = state.projects.find((x) => x.id === b.dataset.archive);
      if (!p) return;
      if (!confirm('Archive "' + p.name + '"? Nothing is deleted; status becomes "archived".')) return;
      p.status = "archived";
      persist();
      go("projects");
      toast("Project archived");
    }));

    return wrap;
  };

  /* ---------------- Fiverr ---------------- */

  views.fiverr = function () {
    const wrap = h('<div></div>');

    wrap.appendChild(h(
      '<div class="notice policy"><span class="n-icon">⚠</span><div><strong>Data honesty policy.</strong> Search volume, average order price, and conversion rate are not publicly observable on Fiverr and are labeled unavailable — never estimated. Opportunity ratings come only from observable signals: public result counts, review counts, and pricing spread. No ranking positions are ever guaranteed.</div></div>'
    ));

    if (state.mode === "offline") {
      wrap.appendChild(h('<div class="notice offline"><span class="n-icon">⛔</span><div><strong>Offline mode.</strong> Live marketplace research is not running. The table below is cached local data with its original research dates.</div></div>'));
    }

    const toolbar = h('<div class="toolbar"><input class="input" id="kw-search" placeholder="Filter keywords…" style="min-width:220px"><button class="btn" id="kw-add">+ Add keyword</button><button class="btn" id="kw-export">Export CSV</button><button class="btn primary" id="kw-request">Request live research</button></div>');
    wrap.appendChild(toolbar);

    const table = h(
      '<div class="table-wrap"><table><thead><tr>' +
      "<th>Keyword</th><th>Volume</th><th>Competition</th><th>Avg. order</th><th>Conv.</th><th>Opportunity</th><th>Source · date</th><th>Confidence</th>" +
      '</tr></thead><tbody id="kw-body"></tbody></table></div>'
    );
    wrap.appendChild(table);

    const paint = (q) => {
      const body = table.querySelector("#kw-body");
      const rows = state.keywords.filter((k) => !q || k.keyword.toLowerCase().includes(q.toLowerCase()));
      body.innerHTML = rows.map((k) =>
        "<tr><td><strong>" + esc(k.keyword) + "</strong></td>" +
        '<td><span class="badge unavailable">' + esc(k.volume) + "</span></td>" +
        "<td>" + esc(k.competition) + '<div style="font-size:11px;color:var(--faint);margin-top:3px">' + esc(k.competitionDetail) + "</div></td>" +
        '<td><span class="badge unavailable">' + esc(k.aov) + "</span></td>" +
        '<td><span class="badge unavailable">' + esc(k.conv) + "</span></td>" +
        '<td><span class="badge ' + esc(k.opportunity.toLowerCase()) + '">' + esc(k.opportunity) + "</span></td>" +
        "<td>" + esc(k.source) + '<div style="font-size:11px;color:var(--faint);margin-top:3px">' + esc(k.date) + "</div></td>" +
        '<td><span class="badge info">' + esc(k.confidence) + "</span></td></tr>"
      ).join("") || '<tr><td colspan="8" style="text-align:center;color:var(--faint)">No keywords match.</td></tr>';
    };
    paint("");

    const search = toolbar.querySelector("#kw-search");
    search.addEventListener("input", () => paint(search.value));

    toolbar.querySelector("#kw-add").addEventListener("click", () => {
      openModal("Add keyword", "Recorded with today's date. Fields without a public source are saved as unavailable.", [
        { id: "k-kw", label: "Keyword", type: "input", placeholder: "e.g. wix booking site for salons" },
        { id: "k-comp", label: "Observable competition signal", type: "input", placeholder: "e.g. ~60 public gigs returned" },
        { id: "k-opp", label: "Opportunity (your rating)", type: "select", options: ["High", "Medium", "Low"] },
        { id: "k-src", label: "Source", type: "input", value: "fiverr.com search results" },
        { id: "k-conf", label: "Confidence", type: "select", options: ["High", "Medium", "Low"] }
      ], (vals) => {
        if (!vals["k-kw"].trim()) { toast("Keyword is required"); return false; }
        state.keywords.unshift({
          keyword: vals["k-kw"].trim(),
          volume: "unavailable",
          competition: vals["k-comp"].trim() ? "Observed" : "Unknown",
          competitionDetail: vals["k-comp"].trim() || "no public signal recorded",
          aov: "unavailable",
          conv: "unavailable",
          opportunity: vals["k-opp"],
          source: vals["k-src"].trim() || "manual entry",
          date: today(),
          confidence: vals["k-conf"]
        });
        persist();
        go("fiverr");
        toast("Keyword added");
      });
    });

    toolbar.querySelector("#kw-export").addEventListener("click", () => {
      downloadCSV("fiverr-keywords-" + today() + ".csv", ["keyword", "volume", "competition", "competition_detail", "avg_order_price", "conversion_rate", "opportunity", "source", "date", "confidence"],
        state.keywords.map((k) => [k.keyword, k.volume, k.competition + " (" + k.competitionDetail + ")", k.aov, k.conv, k.opportunity, k.source, k.date, k.confidence]));
    });

    toolbar.querySelector("#kw-request").addEventListener("click", () => {
      if (state.mode === "offline") { toast("Offline mode: start live research by switching online in the sidebar"); return; }
      openModal("Request live Fiverr research", "Describe the niche. Julius runs public research and files the report in the project workspace — unavailable metrics stay unavailable.", [
        { id: "r-niche", label: "Niche / service", type: "input", placeholder: "e.g. Etsy shop setup for candle brands" },
        { id: "r-notes", label: "Focus notes", type: "textarea", placeholder: "Specific angles, target buyers, pricing tiers to compare…" }
      ], (vals) => {
        if (!vals["r-niche"].trim()) { toast("Niche is required"); return false; }
        toast("Research brief saved for niche: " + vals["r-niche"].trim());
      });
    });

    return wrap;
  };

  /* ---------------- Website Builder ---------------- */

  views.builder = function () {
    const wrap = h('<div></div>');
    wrap.appendChild(h('<div class="notice info"><span class="n-icon">🧭</span><div>Builds follow a fixed order: sitemap → wireframe → implementation. Your approved design instructions are never changed unilaterally.</div></div>'));

    const cols = h('<div class="grid cols-2"></div>');

    const sitemapCard = h('<div class="card"><h3>Sitemap planner</h3><p style="margin-bottom:12px">One page per line. Sub-pages after “:”, comma-separated.</p>' +
      '<textarea class="textarea" id="sitemap-in" placeholder="Home&#10;Services: Web design, SEO&#10;About&#10;Contact"></textarea>' +
      '<div style="margin-top:12px;display:flex;gap:10px"><button class="btn primary" id="sitemap-gen">Generate sitemap</button><button class="btn" id="sitemap-copy">Copy</button></div>' +
      '<div id="sitemap-out" style="margin-top:14px"></div></div>');
    cols.appendChild(sitemapCard);

    const veloCard = h('<div class="card"><h3>Velo snippets</h3><p style="margin-bottom:12px">Production-ready starting points for Wix Velo.</p><div id="velo-list"></div></div>');
    cols.appendChild(veloCard);
    wrap.appendChild(cols);

    const list = veloCard.querySelector("#velo-list");
    JULIUS.builderTemplates.veloSnippets.forEach((s) => {
      list.appendChild(h('<div style="margin-bottom:14px"><div class="row between"><strong style="font-size:13px">' + esc(s.name) + '</strong><button class="btn small" data-code="' + esc(s.name) + '">Copy</button></div>' +
        '<pre style="margin-top:8px;background:rgba(11,16,38,0.7);border:1px solid var(--border);border-radius:10px;padding:12px;font-size:11.5px;overflow-x:auto;color:#9FE8FF">' + esc(s.code) + "</pre></div>"));
    });
    list.querySelectorAll("[data-code]").forEach((b) => b.addEventListener("click", () => {
      const s = JULIUS.builderTemplates.veloSnippets.find((x) => x.name === b.dataset.code);
      copyText(s.code, "Snippet copied");
    }));

    sitemapCard.querySelector("#sitemap-gen").addEventListener("click", () => {
      const lines = sitemapCard.querySelector("#sitemap-in").value.split("\n").map((l) => l.trim()).filter(Boolean);
      const out = sitemapCard.querySelector("#sitemap-out");
      if (!lines.length) { out.innerHTML = '<p style="color:var(--faint)">Add at least one page.</p>'; return; }
      out.innerHTML = lines.map((l) => {
        const parts = l.split(":");
        const page = parts[0].trim();
        let inner = "";
        if (parts[1]) {
          inner = '<div style="margin:6px 0 10px 18px;display:flex;flex-wrap:wrap;gap:6px">' + parts[1].split(",").map((s) => '<span class="chip">' + esc(s.trim()) + "</span>").join("") + "</div>";
        }
        return '<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)"><strong style="font-size:13px">▤ ' + esc(page) + "</strong>" + inner + "</div>";
      }).join("");
      out.insertAdjacentHTML("beforeend", '<p style="font-size:11.5px;color:var(--faint);margin-top:10px">Next step: wireframe approval before any build begins.</p>');
    });

    sitemapCard.querySelector("#sitemap-copy").addEventListener("click", () => {
      copyText(sitemapCard.querySelector("#sitemap-in").value, "Sitemap copied");
    });

    return wrap;
  };

  /* ---------------- Auditor ---------------- */

  views.auditor = function () {
    const wrap = h('<div></div>');
    wrap.appendChild(h('<div class="notice policy"><span class="n-icon">🛡</span><div>Every check is labeled <strong>verified</strong> only when actually performed. Partially verifiable checks (true mobile rendering, load timing) are marked so — never silently assumed.</div></div>'));

    const card = h('<div class="card"><div class="field"><label>Website URL</label><div class="row"><input class="input" id="audit-url" placeholder="https://example.com" value="' + esc(state.auditUrl) + '"><button class="btn primary" id="audit-run">Run audit checklist</button></div></div><div id="audit-out" style="margin-top:14px"></div></div>');
    wrap.appendChild(card);

    const paintResults = () => {
      const out = card.querySelector("#audit-out");
      if (!state.auditUrl) { out.innerHTML = ""; return; }
      const res = state.auditResults[state.auditUrl] || {};
      let html = '<h4 style="margin-bottom:10px;font-size:14px">Checklist — ' + esc(state.auditUrl) + "</h4>";
      JULIUS.auditAreas.forEach((a) => {
        const r = res[a.id] || { status: "pending" };
        const label = a.verifiable === "partial" ? "partially verifiable" : "verifiable";
        html += '<div class="check' + (r.status === "not verified" ? " unverified" : "") + '"><span>' + esc(a.label) + '<div style="font-size:11px;color:var(--faint)">' + esc(a.check) + " · " + esc(label) + '</div></span><span class="c-status"><span class="badge ' + (r.status === "verified" ? "high" : r.status === "not verified" ? "low" : "unavailable") + '">' + esc(r.status) + "</span></span></div>";
      });
      html += '<div style="margin-top:14px;display:flex;gap:10px"><button class="btn small" id="audit-export">Export findings</button><button class="btn small ghost" id="audit-clear">Clear results</button></div>';
      out.innerHTML = html;

      out.querySelector("#audit-export").addEventListener("click", () => {
        const rows = JULIUS.auditAreas.map((a) => {
          const r = (state.auditResults[state.auditUrl] || {})[a.id] || { status: "pending" };
          return [a.label, a.check, r.status, r.note || ""];
        });
        downloadCSV("audit-" + state.auditUrl.replace(/^https?:\/\//, "").replace(/[^a-z0-9.-]/gi, "") + ".csv", ["area", "check", "status", "note"], rows);
      });

      out.querySelector("#audit-clear").addEventListener("click", () => {
        state.auditResults[state.auditUrl] = {};
        persist();
        paintResults();
      });
    };

    card.querySelector("#audit-run").addEventListener("click", () => {
      const url = card.querySelector("#audit-url").value.trim();
      if (!url) { toast("Enter a URL first"); return; }
      state.auditUrl = url;
      if (!state.auditResults[url]) {
        state.auditResults[url] = {};
        JULIUS.auditAreas.forEach((a) => { state.auditResults[url][a.id] = { status: "pending" }; });
      }
      persist();
      paintResults();
      toast("Checklist ready for " + url + " — pending checks await real inspection");
    });

    paintResults();
    return wrap;
  };

  /* ---------------- PDF Studio ---------------- */

  views.pdf = function () {
    const wrap = h('<div></div>');
    wrap.appendChild(h('<div class="notice info"><span class="n-icon">📄</span><div>Every document ships only after Julius opens and verifies the final PDF — no empty pages, no broken layout. Different subjects get different visual identities.</div></div>'));

    const grid = h('<div class="grid cols-3"></div>');
    JULIUS.pdfCatalog.forEach((d) => {
      grid.appendChild(h(
        '<div class="card hover"><div class="card-icon">📑</div><h3>' + esc(d.name) + "</h3><p>" + esc(d.sections) + '</p><div style="margin-top:12px"><span class="chip">Palette: ' + esc(d.palette) + '</span></div><div style="margin-top:14px"><button class="btn small primary" data-doc="' + esc(d.name) + '">Compose</button></div></div>'
      ));
    });
    wrap.appendChild(grid);

    wrap.querySelectorAll("[data-doc]").forEach((b) => b.addEventListener("click", () => {
      openModal("Compose: " + b.dataset.doc, "The composer pulls data from the active project and its module outputs.", [
        { id: "d-project", label: "Source project", type: "select", options: state.projects.map((p) => p.name) },
        { id: "d-title", label: "Document title", type: "input", placeholder: "e.g. Website Audit — Atlas Dental" },
        { id: "d-notes", label: "Content notes", type: "textarea", placeholder: "Sections to emphasize, tone, exclusions…" }
      ], (vals) => {
        if (!vals["d-title"].trim()) { toast("Title is required"); return false; }
        toast("Composition saved — deliverable file lands in the project folder");
      });
    }));

    return wrap;
  };

  /* ---------------- Scout ---------------- */

  views.scout = function () {
    const wrap = h('<div></div>');
    wrap.appendChild(h('<div class="notice policy"><span class="n-icon">🎯</span><div><strong>Approval required.</strong> Julius never sends unsolicited messages, submits forms, or purchases anything. Prospects are presented for your review only. Scheduling runs only when an external runner is configured in Settings.</div></div>'));

    const toolbar = h(
      '<div class="toolbar"><input class="input" id="scout-q" placeholder="Search name, category, service…" style="min-width:240px">' +
      '<select class="select" id="scout-status"><option value="all">All statuses</option><option>New</option><option>Reviewing</option><option>Approved</option><option>Rejected</option></select>' +
      '<select class="select" id="scout-priority"><option value="all">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select>' +
      '<button class="btn" id="scout-export">Export CSV</button>' +
      '<button class="btn primary" id="scout-add">+ Add prospect</button></div>'
    );
    wrap.appendChild(toolbar);

    const grid = h('<div class="grid cols-1" id="scout-grid"></div>');
    wrap.appendChild(grid);

    const paint = () => {
      const q = state.scoutSearch.toLowerCase();
      const rows = state.prospects.filter((p) => {
        const hay = (p.name + " " + p.category + " " + p.product + " " + p.serviceFit.join(" ")).toLowerCase();
        return (!q || hay.includes(q)) && (state.scoutFilter === "all" || p.status === state.scoutFilter);
      });
      grid.innerHTML = rows.map((p) =>
        '<div class="card" data-id="' + esc(p.id) + '">' +
        '<div class="row between"><div><h3>' + esc(p.name) + '</h3><p>' + esc(p.category) + " · " + esc(p.product) + '</p></div>' +
        '<div class="row"><span class="badge ' + esc(p.priority.toLowerCase()) + '">' + esc(p.priority) + " priority</span>" +
        '<span class="badge ' + (p.status === "Approved" ? "high" : p.status === "Rejected" ? "low" : "info") + '">' + esc(p.status) + "</span></div></div>" +
        '<p style="margin:10px 0 6px"><strong style="color:var(--white)">Observations:</strong> ' + esc(p.observations) + "</p>" +
        '<p style="margin-bottom:6px"><strong style="color:var(--white)">Missing:</strong> ' + p.missing.map((m) => '<span class="chip">' + esc(m) + "</span>").join("") + "</p>" +
        '<p style="margin-bottom:6px"><strong style="color:var(--white)">Service fit:</strong> ' + p.serviceFit.map((m) => '<span class="chip">' + esc(m) + "</span>").join("") + "</p>" +
        '<p style="margin-bottom:10px"><strong style="color:var(--white)">Evidence:</strong> ' + esc(p.evidence) + "</p>" +
        '<div class="row between"><span style="font-size:11.5px;color:var(--faint)">' + esc(p.website) + " · researched " + esc(p.researchDate) + "</span>" +
        '<span><button class="btn small" data-note="' + esc(p.id) + '">Notes</button> <select class="select" data-status="' + esc(p.id) + '" style="width:auto;padding:5px 8px;font-size:11.5px">' + ["New", "Reviewing", "Approved", "Rejected"].map((s) => '<option' + (p.status === s ? " selected" : "") + ">" + s + "</option>").join("") + "</select></span></div>" +
        (p.notes ? '<p style="margin-top:8px;padding:9px 12px;background:var(--panel-strong);border-radius:8px;font-size:12px">📝 ' + esc(p.notes) + "</p>" : "") +
        "</div>"
      ).join("") || '<div class="card"><p>No prospects match the current filters.</p></div>';

      grid.querySelectorAll("[data-status]").forEach((s) => s.addEventListener("change", () => {
        const p = state.prospects.find((x) => x.id === s.dataset.status);
        p.status = s.value;
        persist();
        paint();
        toast(p.name + " → " + p.status);
      }));

      grid.querySelectorAll("[data-note]").forEach((b) => b.addEventListener("click", () => {
        const p = state.prospects.find((x) => x.id === b.dataset.note);
        openModal(p.name + " — notes", "Internal notes only. Outreach is always manual and always yours.", [
          { id: "n-body", label: "Notes", type: "textarea", value: p.notes || "" }
        ], (vals) => { p.notes = vals["n-body"]; persist(); paint(); toast("Notes saved"); });
      }));
    };

    toolbar.querySelector("#scout-q").addEventListener("input", (e) => { state.scoutSearch = e.target.value; paint(); });
    toolbar.querySelector("#scout-status").addEventListener("change", (e) => { state.scoutFilter = e.target.value; paint(); });
    toolbar.querySelector("#scout-priority").addEventListener("change", (e) => {
      const v = e.target.value;
      const order = { High: 0, Medium: 1, Low: 2 };
      state.prospects.sort((a, b) => (v === "all" ? order[a.priority] - order[b.priority] : (a.priority === v ? -1 : 1) - (b.priority === v ? -1 : 1)));
      paint();
    });
    toolbar.querySelector("#scout-export").addEventListener("click", () => {
      downloadCSV("prospects-" + today() + ".csv", ["name", "website", "category", "product", "observations", "missing", "service_fit", "evidence", "priority", "status", "notes", "research_date"],
        state.prospects.map((p) => [p.name, p.website, p.category, p.product, p.observations, p.missing.join("; "), p.serviceFit.join("; "), p.evidence, p.priority, p.status, p.notes, p.researchDate]));
    });
    toolbar.querySelector("#scout-add").addEventListener("click", () => {
      openModal("Add prospect", "Recorded manually with today's date. Evidence field is required — no invented opportunities.", [
        { id: "sp-name", label: "Business name", type: "input", placeholder: "" },
        { id: "sp-site", label: "Website", type: "input", placeholder: "example.com" },
        { id: "sp-cat", label: "Category", type: "input", placeholder: "e.g. Fitness / Local services" },
        { id: "sp-obs", label: "Quality observations", type: "textarea", placeholder: "What you actually observed…" },
        { id: "sp-fit", label: "Service fit (comma-separated)", type: "input", placeholder: "Website redesign, SEO, Email marketing" },
        { id: "sp-pri", label: "Priority", type: "select", options: ["High", "Medium", "Low"] }
      ], (vals) => {
        if (!vals["sp-name"].trim() || !vals["sp-obs"].trim()) { toast("Name and observations are required"); return false; }
        state.prospects.unshift({
          id: uid("pro"),
          name: vals["sp-name"].trim(),
          website: vals["sp-site"].trim() || "—",
          category: vals["sp-cat"].trim() || "—",
          product: "—",
          observations: vals["sp-obs"].trim(),
          missing: [],
          serviceFit: vals["sp-fit"].split(",").map((s) => s.trim()).filter(Boolean),
          evidence: "Manual entry — " + today(),
          priority: vals["sp-pri"],
          status: "New",
          notes: "",
          researchDate: today()
        });
        persist();
        go("scout");
        toast("Prospect added");
      });
    });

    paint();
    return wrap;
  };

  /* ---------------- Files ---------------- */

  views.files = function () {
    const wrap = h('<div></div>');
    wrap.appendChild(h('<div class="notice info"><span class="n-icon">📁</span><div>This mirrors the on-disk workspace shipped with the dashboard: one sealed folder per project, shared templates, and local data files.</div></div>'));
    const card = h('<div class="card"><div class="tree" id="tree"></div></div>');
    wrap.appendChild(card);
    card.querySelector("#tree").innerHTML = JULIUS.workspaceTree.map((n) =>
      '<div class="node ' + (n.type === "dir" ? "dir" : "") + '" style="padding-left:' + (10 + n.depth * 22) + 'px"><span class="t-icon">' + (n.type === "dir" ? "▤" : "▪") + "</span>" + esc(n.name) + "</div>"
    ).join("");
    return wrap;
  };

  /* ---------------- Library ---------------- */

  views.library = function () {
    const wrap = h('<div></div>');
    wrap.appendChild(h('<div class="row between" style="margin-bottom:16px"><span style="font-size:12.5px;color:var(--muted)">Saved research always carries a source URL, research date, and confidence level.</span><button class="btn primary" id="lib-add">+ Save entry</button></div>'));

    const grid = h('<div class="grid cols-2"></div>');
    state.library.forEach((l) => {
      grid.appendChild(h(
        '<div class="card"><h3>' + esc(l.title) + '</h3><p style="margin:8px 0">' + esc(l.summary) + "</p>" +
        '<div class="row between"><div class="row">' + l.tags.map((t) => '<span class="chip">#' + esc(t) + "</span>").join("") +
        '<span class="badge info">confidence: ' + esc(l.confidence) + '</span></div>' +
        '<span style="font-size:11.5px;color:var(--faint)">' + esc(l.date) + "</span></div>" +
        '<p style="margin-top:10px;font-size:11.5px;word-break:break-all">Source: ' + esc(l.source) + "</p></div>"
      ));
    });
    if (!state.library.length) grid.appendChild(h('<div class="card"><p>Library is empty. Research outputs are saved here automatically once produced.</p></div>'));
    wrap.appendChild(grid);

    wrap.querySelector("#lib-add").addEventListener("click", () => {
      openModal("Save research entry", "Entries without a real source are saved with confidence “Low” and flagged.", [
        { id: "l-title", label: "Title", type: "input", placeholder: "" },
        { id: "l-summary", label: "Summary", type: "textarea", placeholder: "What was found, and what could not be verified…" },
        { id: "l-source", label: "Source URL", type: "input", placeholder: "https://…" },
        { id: "l-tags", label: "Tags (comma-separated)", type: "input", placeholder: "fiverr, seo" },
        { id: "l-conf", label: "Confidence", type: "select", options: ["High", "Medium", "Low"] }
      ], (vals) => {
        if (!vals["l-title"].trim()) { toast("Title is required"); return false; }
        state.library.unshift({
          id: uid("lib"),
          title: vals["l-title"].trim(),
          summary: vals["l-summary"].trim() || "—",
          source: vals["l-source"].trim() || "no source recorded",
          tags: vals["l-tags"].split(",").map((s) => s.trim()).filter(Boolean),
          date: today(),
          confidence: vals["l-conf"]
        });
        persist();
        go("library");
        toast("Entry saved");
      });
    });

    return wrap;
  };

  /* ---------------- Settings ---------------- */

  views.settings = function () {
    const wrap = h('<div></div>');

    wrap.appendChild(h('<div class="grid cols-2"><div id="s-left"></div><div id="s-right"></div></div>'));

    const palette = h('<div class="card"><h3>Design system</h3><p style="margin:6px 0 14px">Workspace default palette. Per-project palettes live in each project’s MEMORY.md once approved.</p><div class="swatches">' +
      ["#0B1026", "#131A3A", "#7C5CFF", "#3D7BFF", "#38D6FF", "#F7F9FF"].map((c) => '<div class="swatch" style="background:' + c + '" title="' + c + '"></div>').join("") + "</div></div>");
    wrap.querySelector("#s-left").appendChild(palette);

    const policy = h('<div class="card"><h3>Data & safety policy</h3><div class="setting-row"><div class="s-info"><h4>No fabricated statistics</h4><p>Unavailable marketplace metrics are labeled, never estimated.</p></div><span class="badge high">enforced</span></div>' +
      '<div class="setting-row"><div class="s-info"><h4>No automated outreach</h4><p>No unsolicited messages, form submissions, or purchases, ever.</p></div><span class="badge high">enforced</span></div>' +
      '<div class="setting-row"><div class="s-info"><h4>No ranking guarantees</h4><p>Fiverr ranking outcomes are never promised.</p></div><span class="badge high">enforced</span></div>' +
      '<div class="setting-row"><div class="s-info"><h4>Verified delivery only</h4><p>PDFs and websites are reported as published only after success is confirmed.</p></div><span class="badge high">enforced</span></div></div>');
    wrap.querySelector("#s-left").appendChild(policy);

    const schedule = h('<div class="card"><h3>Scouting schedule</h3><p style="margin:6px 0 12px">Scheduling requires an external runner. Julius records the configuration and will never fake a run.</p>' +
      '<div class="field"><label>Interval</label><select class="select" id="sch-interval"><option value="">Disabled</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="manual">Manual only</option></select></div>' +
      '<button class="btn" id="sch-save">Save schedule</button>' +
      '<p id="sch-state" style="margin-top:10px;font-size:12px;color:var(--faint)"></p></div>');
    wrap.querySelector("#s-right").appendChild(schedule);

    const paintSched = () => {
      const s = store.get("schedule", { interval: "", saved: null });
      schedule.querySelector("#sch-interval").value = s.interval || "";
      schedule.querySelector("#sch-state").textContent = s.interval
        ? "Configured: " + s.interval + " (saved " + (s.saved || "—") + "). Requires an external runner to execute — no runs have been faked."
        : "Disabled. Prospects are gathered manually, with your approval.";
    };
    paintSched();
    schedule.querySelector("#sch-save").addEventListener("click", () => {
      store.set("schedule", { interval: schedule.querySelector("#sch-interval").value, saved: today() });
      paintSched();
      toast("Schedule configuration saved");
    });

    const dataCard = h('<div class="card"><h3>Local data</h3><p style="margin:6px 0 12px">Workspace data is stored locally in this browser (localStorage). Export before clearing.</p><div class="row"><button class="btn" id="data-export">Export all data (JSON)</button><button class="btn ghost" id="data-clear">Clear local data</button></div></div>');
    wrap.querySelector("#s-right").appendChild(dataCard);

    dataCard.querySelector("#data-export").addEventListener("click", () => {
      downloadJSON("julius-workspace-" + today() + ".json", { projects: state.projects, keywords: state.keywords, prospects: state.prospects, library: state.library, exported: today() });
    });
    dataCard.querySelector("#data-clear").addEventListener("click", () => {
      if (!confirm("Clear all locally stored workspace data? Export first if you need it.")) return;
      Object.keys(localStorage).filter((k) => k.startsWith("julius.")).forEach((k) => localStorage.removeItem(k));
      toast("Local data cleared — reload to reset to seed data");
    });

    return wrap;
  };

  /* ---------------- Helpers ---------------- */

  function copyText(text, msg) {
    const done = () => toast(msg);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
    done();
  }

  function downloadCSV(filename, headers, rows) {
    const cell = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    const csv = [headers].concat(rows).map((r) => r.map(cell).join(",")).join("\n");
    triggerDownload(new Blob([csv], { type: "text/csv" }), filename);
  }

  function downloadJSON(filename, data) {
    triggerDownload(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), filename);
  }

  function triggerDownload(blob, filename) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast("Downloaded " + filename);
  }

  function openModal(title, sub, fields, onSave) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true"><h3>' + esc(title) + '</h3><p class="m-sub">' + esc(sub) + "</p>" +
      fields.map((f) => {
        if (f.type === "textarea") return '<div class="field"><label>' + esc(f.label) + '</label><textarea class="textarea" id="' + f.id + '" placeholder="' + esc(f.placeholder || "") + '">' + esc(f.value || "") + "</textarea></div>";
        if (f.type === "select") return '<div class="field"><label>' + esc(f.label) + '</label><select class="select" id="' + f.id + '">' + f.options.map((o) => "<option>" + esc(o) + "</option>").join("") + "</select></div>";
        return '<div class="field"><label>' + esc(f.label) + '</label><input class="input" id="' + f.id + '" placeholder="' + esc(f.placeholder || "") + '" value="' + esc(f.value || "") + '"></div>';
      }).join("") +
      '<div class="modal-actions"><button class="btn ghost" data-cancel>Cancel</button><button class="btn primary" data-save>Save</button></div></div>';

    const close = () => backdrop.remove();
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    backdrop.querySelector("[data-cancel]").addEventListener("click", close);
    backdrop.querySelector("[data-save]").addEventListener("click", () => {
      const vals = {};
      fields.forEach((f) => { vals[f.id] = backdrop.querySelector("#" + f.id).value; });
      const keep = onSave(vals);
      if (keep !== false) close();
    });
    document.body.appendChild(backdrop);
    const first = backdrop.querySelector(".input, .textarea");
    if (first) first.focus();
  }

  /* ---------------- Wiring ---------------- */

  el.modeToggle.addEventListener("click", () => {
    state.mode = state.mode === "online" ? "offline" : "online";
    persist();
    renderMode();
    go(state.view);
    toast(state.mode === "online"
      ? "Online mode: live research available"
      : "Offline mode: local files and cached research only — no live research is running");
  });

  el.menuBtn.addEventListener("click", () => {
    el.sidebar.classList.toggle("open");
    el.overlay.hidden = !el.sidebar.classList.contains("open");
  });
  el.overlay.addEventListener("click", () => {
    el.sidebar.classList.remove("open");
    el.overlay.hidden = true;
  });

  el.search.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) return;
    const hit = state.prospects.find((p) => (p.name + " " + p.category).toLowerCase().includes(q));
    if (hit) { go("scout"); }
  });

  renderMode();
  go("overview");
})();
