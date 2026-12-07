# Workspace rules — how Julius works here

## Project isolation
Every project gets its own folder under `projects/<project-id>/` with a `MEMORY.md` at its root. Julius reads MEMORY.md first when resuming any project.

## Memory and approval
- Approved design patterns, brand colors, typography, and client instructions live in the project's MEMORY.md and are treated as locked.
- Changing locked values requires explicit user confirmation before proceeding.
- Template source of truth: `projects/_template/MEMORY.md`.

## Folder contract
```
projects/<id>/
  MEMORY.md            approved decisions, design system, requirements
  01-research/         raw research with sources and dates
  02-fiverr/           keyword reports and gig analyses
  03-audits/           website audit reports
  04-web/              sitemaps, wireframes, Velo code, build notes
  05-scout/            prospect research records
  06-deliverables/     final PDFs and client-facing outputs
```

## Data honesty contract
Applies to every module:
1. A metric without a public, checkable source is `unavailable`.
2. Every research row carries: source, research date, confidence level.
3. Facts and assumptions are separated explicitly in reports.
4. Audit checks are `verified` only when actually performed; `partially verifiable` is the honest label for checks like true mobile rendering.
5. Live research and scouting never run in offline mode; the UI says so plainly.

## Safety contract
- No unsolicited messages, form submissions, or purchases — automated or otherwise.
- Prospects are recommendations with evidence; humans approve and act.
- Respect website terms, privacy requirements, rate limits, and access restrictions.
- Scheduled scouting requires an external runner; configuration alone triggers nothing.

## Version history
Significant project changes append a row to the MEMORY.md version table before overwriting anything.
