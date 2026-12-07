const JULIUS = {
  version: "0.1.0",

  modules: [
    { id: "overview", icon: "◈", name: "AI Assistant", section: "Workspace", desc: "Ask, plan, and route work across modules." },
    { id: "projects", icon: "🗂", name: "Project Manager", section: "Workspace", desc: "Per-project workspaces with locked memory." },
    { id: "fiverr", icon: "🔍", name: "Fiverr Research", section: "Intelligence", desc: "Keyword and competition research with honest sourcing." },
    { id: "builder", icon: "🧩", name: "Website Builder", section: "Build", desc: "Sitemaps, wireframes, and Wix + Velo planning." },
    { id: "auditor", icon: "🛡", name: "Website Auditor", section: "Intelligence", desc: "Structured audits, severity-ranked findings." },
    { id: "pdf", icon: "📄", name: "PDF Studio", section: "Deliver", desc: "Branded reports, proposals, and keyword documents." },
    { id: "scout", icon: "🎯", name: "Business Scout", section: "Intelligence", desc: "Prospect discovery with evidence and approval flow." },
    { id: "files", icon: "📁", name: "File Manager", section: "Workspace", desc: "Browse the local project workspace tree." },
    { id: "library", icon: "📚", name: "Research Library", section: "Deliver", desc: "Saved research with sources and dates." },
    { id: "settings", icon: "⚙️", name: "Settings", section: "Workspace", desc: "Mode, schedule, palette, and data policy." }
  ],

  seedProjects: [
    {
      id: "example-site-refresh",
      name: "Example — Local Business Site Refresh",
      client: "Sample Client",
      status: "active",
      created: "2026-01-12",
      modules: ["auditor", "builder"],
      memory: "projects/example-site-refresh/MEMORY.md"
    }
  ],

  seedKeywords: [
    {
      keyword: "custom product photos for ecommerce",
      volume: "unavailable",
      competition: "High",
      competitionDetail: "1,800+ public gigs returned by search",
      aov: "unavailable",
      conv: "unavailable",
      opportunity: "Medium",
      source: "fiverr.com search results",
      date: "2026-01-12",
      confidence: "Low"
    },
    {
      keyword: "wix landing page for local business",
      volume: "unavailable",
      competition: "Low",
      competitionDetail: "~90 public gigs returned by search",
      aov: "unavailable",
      conv: "unavailable",
      opportunity: "High",
      source: "fiverr.com search results",
      date: "2026-01-12",
      confidence: "Medium"
    },
    {
      keyword: "shopify speed optimization",
      volume: "unavailable",
      competition: "High",
      competitionDetail: "1,200+ public gigs; top sellers with 1k+ reviews",
      aov: "unavailable",
      conv: "unavailable",
      opportunity: "Low",
      source: "fiverr.com search results",
      date: "2026-01-12",
      confidence: "Medium"
    },
    {
      keyword: "ai chatbot setup for small business",
      volume: "unavailable",
      competition: "Low",
      competitionDetail: "~140 public gigs; few with structured packages",
      aov: "unavailable",
      conv: "unavailable",
      opportunity: "High",
      source: "fiverr.com search results",
      date: "2026-01-12",
      confidence: "Low"
    }
  ],

  auditAreas: [
    { id: "homepage", label: "Homepage clarity", check: "Value proposition visible within first screen", verifiable: true },
    { id: "nav", label: "Navigation", check: "Menu labels match page content; depth ≤ 3", verifiable: true },
    { id: "ux", label: "UX / information architecture", check: "Primary task reachable in ≤ 3 clicks", verifiable: true },
    { id: "visual", label: "Visual design", check: "Consistent spacing, typography, and color system", verifiable: true },
    { id: "mobile", label: "Mobile responsiveness", check: "Viewport meta, fluid layout, tap targets", verifiable: "partial" },
    { id: "speed", label: "Speed (measured signals only)", check: "Asset sizes, render-blocking resources in HTML", verifiable: "partial" },
    { id: "seo", label: "SEO structure", check: "Title, meta description, heading order, sitemap.xml", verifiable: true },
    { id: "presentation", label: "Product / service presentation", check: "Offer, proof, and price signals present", verifiable: true },
    { id: "conversion", label: "Conversion journey", check: "Clear next step on every key page", verifiable: true },
    { id: "contact", label: "Contact / enquiry", check: "Working form or booking path, response expectation stated", verifiable: "partial" },
    { id: "trust", label: "Trust signals", check: "Reviews, guarantees, privacy policy, real contact details", verifiable: true },
    { id: "missing", label: "Missing functionality", check: "Features competitors offer that this site lacks", verifiable: true }
  ],

  builderTemplates: {
    sitemap: { "Home": ["Hero + offer", "Services", "Proof", "CTA"], "Services": ["Service detail × n"], "About": ["Story", "Team"], "Contact": ["Form", "Booking", "Map"] },
    veloSnippets: [
      {
        name: "Contact form validation",
        code: "$w.onReady(() => {\n  $w('#contactForm').onBeforeSave(() => {\n    const email = $w('#emailInput').value;\n    if (!email.includes('@')) {\n      $w('#emailError').show();\n      return false;\n    }\n    $w('#emailError').hide();\n    return true;\n  });\n});"
      },
      {
        name: "Dynamic page title from collection",
        code: "import wixWindow from 'wix-window';\n\n$w.onReady(() => {\n  const item = wixWindow.lightbox.getContext();\n  $w('#dynamicTitle').text = item.title;\n});"
      }
    ]
  },

  pdfCatalog: [
    { name: "Website audit report", sections: "Cover · Executive summary · Findings matrix · Priority plan", palette: "Electric blue + navy" },
    { name: "Fiverr keyword report", sections: "Cover · Keyword table · Gaps · Placement strategy", palette: "Violet + cyan" },
    { name: "Business proposal", sections: "Cover · Problem · Approach · Pricing · Next steps", palette: "Navy + electric" },
    { name: "Brand guidelines", sections: "Cover · Logo · Color · Type · Voice", palette: "Client-defined" },
    { name: "Prospect briefing", sections: "Cover · Prospect profile · Service fit · Evidence", palette: "Amber + navy" }
  ],

  librarySeed: [
    {
      id: "lib-001",
      title: "Fiverr category structure — observed 2026-01-12",
      tags: ["fiverr", "marketplace"],
      summary: "Category counts and subcategory naming observed on public category pages. Volumes unavailable.",
      source: "https://www.fiverr.com/categories",
      date: "2026-01-12",
      confidence: "Medium"
    }
  ],

  workspaceTree: [
    { depth: 0, name: "julius-ai/", type: "dir" },
    { depth: 1, name: "index.html · css/ · js/", type: "dir" },
    { depth: 1, name: "projects/", type: "dir" },
    { depth: 2, name: "_template/", type: "dir" },
    { depth: 3, name: "MEMORY.md", type: "file" },
    { depth: 3, name: "01-research/ 02-fiverr/ 03-audits/ 04-web/ 05-scout/ 06-deliverables/", type: "dir" },
    { depth: 2, name: "example-site-refresh/", type: "dir" },
    { depth: 1, name: "templates/", type: "dir" },
    { depth: 2, name: "fiverr-keyword-report.md · website-audit.md · prospect-record.md · project-brief.md", type: "dir" },
    { depth: 1, name: "data/", type: "dir" },
    { depth: 2, name: "prospects.json", type: "file" },
    { depth: 1, name: "docs/ · julius.config.json", type: "dir" }
  ],

  assistantRoutes: [
    { match: /fiverr|keyword|gig/i, reply: "For Fiverr research, tell me the niche or service. I will produce a keyword report with observable competition signals only — search volume and conversion rate stay marked unavailable unless a verifiable public source exists." },
    { match: /audit|review my (site|website)/i, reply: "Send the URL. I will audit the public pages and label every check as verified or not verified — I never claim tests I could not run." },
    { match: /scout|prospect|lead/i, reply: "Business Scout compiles prospects from public sources with evidence and dates. Every prospect waits for your approval; nothing is contacted automatically." },
    { match: /pdf|report|proposal/i, reply: "PDF Studio produces branded documents from your project data: audits, keyword reports, proposals, and briefings. Each PDF is verified before delivery." },
    { match: /offline|schedule/i, reply: "Offline mode uses only local files and cached research — I will tell you plainly when live research is not running. Scheduled scouting needs an external runner configured in Settings." },
    { match: /.*/, reply: "I can route this across modules. Give me a niche (Fiverr research), a URL (website audit), a design reference (website builder), or a project name (project manager), and I will take it from there." }
  ]
};
