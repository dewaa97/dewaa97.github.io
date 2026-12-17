# Requirements log

Newest first.

## 2026-12-17 — Dewa
- "Company: Freelance" was confusing. Detail label is now "Engagement": "Freelance, directly with the client" or "Full-time at <company>". Freelance role is just "Project manager".
- Owner login: typed password was invisible (white on light grey). Field is now white with dark text; the dialog renders on <body> so the Spatial top bar no longer traps it.
- Dock buttons looked plain: now raised app icons with symbols, hover label, magnify on hover, and an open-window dot.

## 2026-12-16 (11) — Dewa
- Long projects must show their whole span (e.g. Jari Collection 2018–2022), not only the start year. All rows and ribbon cards now show the year range ("2024–now" for ongoing).
- Jari Collection: clients shown by segment (multi-finance, fintech, private and state-owned banks, BPR). Named clients: waiting for Dewa.

## 2026-12-16 (10) — Dewa
- Portfolio font looked AI-made (Bricolage + Instrument Sans). Switched the whole site to the device's system font (SF Pro on Apple, Segoe UI on Windows) so it reads like a real OS; headings semibold instead of extra-bold. Google font downloads for these removed.

## 2026-12-16 (9) — Dewa
- All three concepts rejected ("jelek semua"). Asked for a direction that feels 2026–2027.
- Build directions 1 and 2 as complete, working versions with real data (not mockups):
  1. "Ask": desktop centred on a question bar; answers come with project cards.
  2. "Spatial": glass windows over a real photo, depth/parallax, ask bar in a glass dock.
- AI answers through OpenRouter (free models). The API key and model are set in an admin-only (password) settings app.
- Storage: no database. Cloudflare Pages cannot write files, so settings live in one Cloudflare KV entry (closest to a single text file). Decided by Claude, Dewa may veto.
- When AI is not configured or fails, answers come from a local search over the portfolio data.
- Built: Ask (light canvas, big question bar, colour project ribbon) and Spatial (Marina Bay photo, parallax, glass windows, glass dock + identity widget). A switch in the top bar flips between them; Spatial is the default. Resume no longer auto-opens. AI Settings app (admin only). Answer cards open the project in Portfolio.

## 2026-12-16 (8) — Dewa
- Does not like the round-1 design at all (too flat, fonts, list format, desk and windows). Wants something fresher; asked to see mockups first.
- Three static concepts in `design-concepts/`: a-mac (macOS-style, photo wallpaper, Finder-style portfolio), b-retro (Mac OS 9 style, pixel font, folders + Get Info), c-desk (green felt desk, draggable project notes, slide-in detail sheet). Waiting for Dewa's pick.

## 2026-12-16 (7) — Dewa
- Kiddo School Ops is live. IPAS and AiSP are live and in post-launch maintenance.

## 2026-12-16 (6) — Dewa
- Zonasea is Dewa's own freelance project, not PT Jari Solusi International.
- No cut-off text anywhere in the portfolio: rows wrap instead of truncating.
- Asked why the desk is so blue: no brand reason; desk colour still open.

## 2026-12-16 (5) — Dewa
- The black-and-cream look reads like a negative: make it colourful. Now: solid ultramarine desk (green and terracotta as presets in Settings), white windows with soft shadow, a colour tag per project, coloured status dots, white file icons with coloured corners. Theme key bumped to theme-storage-v3.

## 2026-12-16 (4) — Dewa
- Full company names: PT Jari Solusi International, PT Xylo Solusi Indonesia (from CV), Flying Cape Technologies (everywhere "Flying Cape" was used).
- Zonasea belongs to PT Global Solusi Maritim.
- Survey App and Custody App were Dewa's own freelance projects outside office work: company shown as "Freelance".
- "Membership CRM on TAConnect" replaced with "Association management system (CRM)".

## 2026-12-16 (3) — Dewa
- Source: CV Jan 2026 (`docs/sources/Dewa Fakha Shiva CV Jan 2026.pdf`).
- Added: SFC (Flying Cape, PM), Krowdz (Xylo: Hyundai Motor, Hyundai factory, Djarum Superlive), KKBSK (Jari, BCA Finance), Jari Collection (Jari). AiSP, IPAS, SCAL rewritten from the CV with real periods.
- Kiddo was acquired by Flying Cape; School Ops is Kiddo's internal tool.
- OneCollect is Dewa's own product. Disk Clean, Pengingat and the rest are personal-use tools: not listed.
- Open: Jari Survey projects and Jarvis (handled before it became its own company) need details.

## 2026-12-16 (2) — Dewa
- Status: SAAA Website and SAAA Permit are live. IPPE is live. Wiki is live. HRIS is pending go-live.
- Do not list: FC Project Alerts, Mailer Engine, Pentest Orchestrator, S3 Viewer (personal internal tool).
- PM-only projects (SCAL, AiSP TAConnect, IPAS): included as "Project Manager" entries (Claude's recommendation, Dewa may veto).
- No screenshots: these systems (TAConnect, AMS, client internal tools) hold real client data. The redesign must work without project screenshots.
- Keep the desktop concept. Apply antislop during the redesign.
- Built (round 1, not pushed): portfolio as one index list with company filter and a "built with AI" toggle; new entries IPPE, Wiki, HRIS, Kiddo School Ops, AiSP, IPAS, SCAL; paper-and-ink desk theme (dark grid desk, paper windows, file icons, one vermilion accent, name on the desk). Theme storage key bumped to theme-storage-v2 so returning visitors get the new default.

## 2026-12-16 — Dewa
- Remove the Landing Page app and everything behind it (Kage, Shelf, Bestsellers pages and their build scripts). Done, not yet pushed.
- Portfolio: decide how to show projects done under a company (Jari, Xylo, Flying Cape). All AI-assisted projects were done under Flying Cape. Open.
- Portfolio, AI-assisted: add new projects. Named so far: IPPE (Intelligent Prospect & Partner Engagement), Wiki (internal Confluence replacement), HRIS (in progress). Find other built projects that are missing. Open.
- Redesign the site so it no longer looks AI-made (gradients, generic icons, glassy cards, purple/blue wallpaper). Spend tokens carefully. Open.
