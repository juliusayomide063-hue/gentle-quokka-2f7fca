# Julius AI — Personal Business Intelligence & Creative Workspace

A local-first dashboard and project workspace covering market research, website building and auditing, PDF production, and business prospect discovery.

## What is here

| Path | Purpose |
|------|---------|
| `index.html`, `css/`, `js/` | The Julius AI dashboard (10 modules, no build step, no dependencies) |
| `projects/` | One sealed workspace per project, each with `MEMORY.md` and output folders |
| `projects/_template/` | Copied as the base for every new project |
| `templates/` | Reusable document templates (keyword report, website audit, prospect record, project brief) |
| `data/` | Seed data (e.g. `prospects.json`) |
| `julius.config.json` | Workspace configuration: mode, module policies, palette, schedule |
| `docs/WORKSPACE.md` | How the workspace, memory, and approval rules work |

## Modules

- **AI Assistant** — routes requests across modules; states facts vs. assumptions.
- **Project Manager** — per-project memory; approved designs and instructions are locked until confirmed.
- **Fiverr Research** — keyword table with source, date, and confidence per row; non-public metrics (search volume, average order price, conversion rate) are labeled *unavailable*, never estimated. No ranking guarantees.
- **Website Builder** — sitemap and wireframe planning before any build; Wix + Velo snippet library.
- **Website Auditor** — 12-area checklist; each check is verified, partially verifiable, or pending — never silently assumed.
- **PDF Studio** — document catalog with palette and section specs; PDFs ship only after verification.
- **Business Scout** — prospect cards with evidence, missing features, service fit, priority, status tracking, notes, and CSV export. No automated outreach, form submissions, or purchases, ever.
- **File Manager / Research Library / Settings** — workspace tree, sourced research entries, mode and schedule configuration.

## Honest-operations guarantees (built into the product)

1. Unavailable metrics are labeled **unavailable** with source and research date — never invented.
2. Fiverr ranking positions are never promised.
3. Offline mode explicitly announces that no live research or scouting is running.
4. Prospects are presented for human approval; outreach is always manual.
5. Scheduling configuration is recorded, but marked as requiring an external runner — no fake runs.
6. Nothing is reported as published or delivered unless the action actually succeeded.

## Running

Open `index.html` in any modern browser, or serve statically:

```bash
python3 -m http.server 8080
```

Data entered in the dashboard persists to browser `localStorage` and can be exported (JSON/CSV) from Settings and module toolbars.

## Verification

- `node --check js/app.js js/data.js` — syntax clean
- jsdom smoke suite: 21/21 checks pass, zero runtime errors
