# Roadmap

## Current status
_Last updated: 2026-12-01_
- **Done:** M1–M3 (design, installer, 33-page guide); v1.0 tagged, repo public.
- **Done (v1.1, content):** read-first lead on 00; "What you need" on 17; "spec-driven" on the
  cover, in the README and named on 01. Tag `v1.1` after pushing.
- **Done (M5, L1–L6):** the website, built from the guide's own source: `project.json` holds the
  facts, `tokens.css` the look; `site/build.sh` → `site/dist/` (hero, 24 sections, navigation,
  animations, copy buttons, link preview). 47 site + 54 guide + 24 script checks pass; a stale PDF or site fails a test.
- **Done (L7):** live at https://think-prove-checkpoint.vercel.app (Vercel project
  `think-prove-checkpoint`, root `site/dist`, no build; redeploys on every push to `main`). The link
  is in `project.json`, the README and the PDF's end page (v1.1.1).
- **Done (v1.2, content):** "Habits, not a product" on Before you go (where the habits came from;
  build yours with your agent); 00 says it isn't a magic install.
- **Done (website):** entrance animations: the rail slides in on large screens; each piece of a
  section appears as it comes into view; step arrows draw in.
- **Done (pre-launch review, v1.2.1):** repo, PDF (all 33 pages), live site, links, privacy and
  framework sync checked; page 01 says "With structure"; README fixes.
- **Done (M4, 2026-12-01):** v1.2.1 tagged; the repo has its GitHub description and topics; the
  LinkedIn post is live, with the site and repo links and the poster "Same Agent · Different Habits".
  **All milestones are complete.**
- **Done (analytics, 2026-12-01):** Vercel Web Analytics on; the site loads its script. Counting
  starts with the first deploy after this commit; no earlier visitor data exists.
- **Next:** after the push, check the script loads live and a visit shows in the dashboard. Then,
  if wanted, a download counter on **Get the PDF** (brainstorm first).
- **Next (optional):** a review of the website against the PDF; a LinkedIn carousel teaser
  (`docs/features.md`).

## Milestones
### M1 — Foundation
- [x] Design agreed
- [x] Project set up from templates
- [x] Specs reviewed
- [x] Plan written

### M2 — Installable framework
- [x] `framework/` synced from the author's live files
- [x] `install.sh` / `uninstall.sh`, tested in a throwaway HOME
- [x] README (what, setup, revert)

### M3 — The guide
- [x] Style system + build pipeline (one sample page approved)
- [x] All pages written and laid out
- [x] Verified: build self-check passes, every page read, commands checked, paths exist

### M4 — Publish (user)
- [x] User creates the GitHub repo and pushes
- [x] Repo link added to the PDF; final build
- [x] User makes the repo public (v1.0 tagged)
- [x] LinkedIn post (after M5, with the website link). Include: "It's a short read on how I work
  with Claude Code. If you like it, your agent can set it up for you." Name the method:
  spec-driven development (with the memory layer and checkpoints on top).

### M5 — Website (`docs/plans/landing-page.md`)
- [x] L1 Facts in one place (`project.json`)
- [x] L2 Shared tokens (`tokens.css`)
- [x] L3 Site build: structure
- [x] L4 Screen layout and look
- [x] L5 Behaviour: reveal, navigation, progress, menu, copy
- [x] L6 Link preview, committed `site/dist`, freshness test
- [x] L7 Deploy on Vercel and add the link
