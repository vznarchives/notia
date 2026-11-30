# NOTIA

A calm, rigorous academic planner and learning web app for Nadia (Concordia engineering, Fall 2026).
Study missions, evidence-based mastery, honest grade maths, and a greenhouse of rare aroids that grows
only from real academic work.

## Run it

For the transferred MacBook setup, current passcode sign-in, and data restoration notes, see [Local setup](docs/LOCAL-SETUP.md). The email/signup instructions below describe the earlier authentication implementation.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 82 tests: grade maths, mastery, rewards, planner, end-to-end over Postgres
npm run build        # production build
```

With no configuration, NOTIA runs fully on this computer:

- **Database:** embedded Postgres ([PGlite](https://pglite.dev)) in `./.data/pglite`, migrated automatically on first use.
- **Auth:** local email/password accounts (scrypt-hashed password, signed HTTP-only cookie).

Create an account at `/signup`, then click **Import Fall 2026** on the Today page.

### Supabase (optional)

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
`DATABASE_URL`, then apply the migrations with `supabase db push` (files are in `supabase/migrations`).
The same SQL runs in both modes. It includes row-level security on every user table (`user_id = auth.uid()`),
an `auth.users → profiles` trigger, and the integrity triggers listed below. **The Supabase path has not
been run against a live project yet**; the local mode and the RLS policies themselves are tested.

## Architecture

| Layer | Where | Notes |
|---|---|---|
| Domain rules (pure, tested) | `src/domain/` | `grades.ts`, `mastery.ts`, `rewards.ts`, `greenhouse.ts`, `planner.ts`, `dates.ts` |
| Schema (30 entities) | `src/db/schema.ts` → `supabase/migrations/0000_init.sql` (drizzle-kit) | `0001_integrity_and_rls.sql` is hand-written |
| Services | `src/server/` | `study.ts` (session → XP → mastery → growth), `grades.ts`, `planner.ts`, `syllabus.ts`, `greenhouse.ts`, `ledger.ts`, `auth.ts` |
| Fall 2026 import | `src/server/import/` | Transcribed from `/Volumes/kitty bunny/Kitty/Study/01 Fall 2026`; every row has a source |
| UI | `src/app/` | Next.js 16 App Router, Tailwind v4, shadcn/ui (Base UI), Recharts. Server actions in `src/app/actions.ts` |

All AI and database work happens on the server. No API keys reach the browser.

## Ground rules the code enforces

- **Never fabricate records.** Imported scores are `provenance=imported, verified=false` until confirmed. Past items with no score
  stay "no score recorded" and are not counted as 0. MATH final dates stay **TBA** (the planner uses the exam-period start as a
  labelled *planning assumption*). MATH letter cut-offs aren't in the outlines, so they are marked unverified.
- **Topic provenance:** every syllabus row has `source_ref` and a status: `confirmed` / `suggested_prerequisite` / `ai_proposed` / `unverified`.
  All prerequisite links were proposed by NOTIA and are labelled that way until Nadia confirms them.
- **Two separate progress systems:** coverage (Not started → Completed) and evidence-based mastery (attempts only, recency-weighted,
  difficulty-weighted, hint-aware, "Not enough evidence" under 3 attempts, "Secure" requires spaced-retention evidence).
  Confidence (1–5) is stored and shown separately.
- **Grades:** graded-to-date, secured, remaining weight, maximum and projected (labelled FORECAST) are shown separately.
  Best-of schemes, eligibility rules (PHYS Option B needs ≥ 30% on the midterm), dropped lowest, bonus and minimum-to-pass all apply.
  The path to an A shows mathematical feasibility and evidence-based readiness side by side and never promises a grade.
- **Rewards:** XP, tokens and growth are append-only ledgers (DB triggers block UPDATE/DELETE) with rule ids and idempotency keys.
  Anti-farming: no XP for re-solving within 72 h, caps on easy questions for strong topics and on effort/session XP. No streaks.
- **Greenhouse:** plants never lose stages or points (DB trigger). The 10 DOPA species are blocked by a DB trigger and in code.
  Rarity tiers are fictional.

## Spartan template conversion (2026-11-14)

The Spartan template (spartanai.framer.website, remade locally with the Remake engine) is the visual source of truth.
Its compiled Framer output can't carry app logic, so Notia keeps its own Next.js code and reuses the template's
tokens and section compositions instead: white page, `#F0F0F0` framed canvas, `#1A1A1A` / `#1F1F1F` cards,
20 / 14 / 10 px and pill radii, Inter Display at −0.04em, Geist Mono `//` labels. The building blocks live in
`src/components/template.tsx`.

| Template section | Notia feature |
|---|---|
| Top navigation pill + dark "Hire Team" button | Liquid-glass nav with labels (Dashboard, My Courses, Study Plan, Learning Progress, Grades, Conservatory, Settings) + "Start Study"; bottom icon dock under 1180 px |
| Hero image card, outlined "Digital Brain" card, logo row | Dashboard greeting, Today's Focus card, upcoming course deadlines |
| "Automate the manual…" statement + stats bento | Progress summary: topics covered, reviews due, mastered, study progress ring, next exam |
| "Our Works" ticker + case cards with 2×2 figures | Deadlines on the Dashboard; course cards on My Courses |
| FAQ accordion (dark rows) | Mistake journal |
| Team portrait cards on colour fields | Conservatory: the plant growing for each course |
| Big wordmark footer | Halftone "notia" footer (supplied `halftone-wordmark-footer`, sleeps when idle, static under reduced motion) |

**New in this pass**
- **Learning Progress** (`/progress`) with tabs for **Practice exams** (`/practice`) and the **Mistake journal** (`/archive`).
  Coverage, self-rated confidence (1 Unfamiliar … 5 Confident with unfamiliar problems) and demonstrated mastery are separate columns;
  mastery reads "Not assessed" without enough evidence.
- **Practice exams** live in their own table and are never read by the grade calculator (tested).
- **Mistake journal**: question, both answers, explanation, error category, 1/3/7/14/30-day reviews. Reviewing never resolves a mistake;
  resolving requires a new independent correct answer, which is saved as a real attempt and grows a new leaf (tested).
  The old "Set aside" button that marked mistakes resolved without evidence was removed.
- **Conservatory without currency**: the shop and the water/light/nutrient tending UI are gone. Eight Anthuriums unlock at learning
  milestones (`src/domain/discoveries.ts`), are saved permanently once reached, and can be planted for any course for free.
  The token and care ledgers still exist in the database but are no longer shown.
- **Courses** can be archived and restored (kept with every record, removed from planning) and have a semester field.
- Migration `0003_journal_and_practice.sql`. 89 tests.

**Still to do**
- Hero photo: `public/backgrounds/misty-hills.jpg` is a 736 px placeholder from the reference folder. Drop a wide photo at
  `public/backgrounds/hero.jpg` and the dashboard uses it automatically (image credits for generation were exhausted).
- AI study assistant (still an honest "not connected" panel), PDF syllabus import, a full screen-reader pass.
- Immersive mode has not been restyled for the template.

## Calm mode design (2026-11-13, second pass)

Calm is now the default look, modelled on the Spartan reference (spartanai.framer.website): white page with a
framed `#F0F0F0` canvas, white and near-black cards, Inter with tight tracking for two-tone display titles,
Geist Mono `//` labels and outlined tag pills, and dark pill CTAs with a white icon tile (`src/components/page-title.tsx`).

- **Navigation:** the supplied liquid-glass navbar, icon-only, docked at the bottom on every screen size
  (`src/components/app-shell.tsx`). Phones show the five main sections; Archive, Progress and Settings move to header icons.
- **Stats:** all numbers render through the supplied Finance Bento, ported to study data:
  `src/components/stats/study-bento.tsx` (full dashboard: focus time, coverage gauge, XP, today, deadlines,
  targets, problem solving, mastery, this week) and `bento-kpis.tsx` (tile rows for Grades and Courses).
  Data comes from `src/server/stats.ts`. Recharts was removed.
- **Bento container:** academia-green liquid glass (forest tint, frosted, specular edge) in both themes.
- **Calm background:** `public/backgrounds/misty-hills.jpg` (from Kai's reference folder) sits fixed behind the canvas
  with a pale wash for legibility; Settings → Look → Calm background switches it off, and Focus Override hides it.
  The photo isn't Notia's own artwork, so replace it before publishing the app anywhere public.
- Immersive mode still exists behind the switch, but hasn't been redesigned yet.

## Immersive Academia & Calm mode (added 2026-11-13)

One app, two presentations of the same data. The mode and every sensory setting live in `profiles.ui_prefs`
(`src/domain/prefs.ts`) and are applied as attributes on `<html>`, so switching never re-mounts the app:
timers, the calculator and unsaved forms survive. Shortcuts: Alt+M (mode), Alt+F (Focus Override).

- **Immersive:** room per section (Great Study Hall, Academic Desk, Library, Observatory, Conservatory, Research
  Archive), dark-academia tokens, Liquid Glass panels, optional rain/dust/candle effects and synthesized rain audio.
  Room art is original SVG (`src/components/immersive/room-scenes.tsx`); drop a painted `public/rooms/<room>.jpg`
  (hall, library, observatory, desk, conservatory, archive, chamber) and it replaces the vector scene automatically.
- **Calm:** the ivory/sage design, no scenery, no decorative motion.
- **Living Conservatory:** study evidence earns water / light / nutrients (`careForSession`); tending a plant spends
  one unit and saves a growth event. Balances can't go negative (DB trigger), so care can't be clicked for free.
  Correcting an earlier mistake grows a "new leaf" automatically. 17 species, 5 stages (Propagation, Juvenile,
  Established, Mature, Specimen), movable plants, pots, lighting, per-course wings.
- **Floating tools (bottom-right):** scientific calculator (own parser in `src/domain/calc.ts`, no eval), quick
  notes (saved to the database), focus timer. The AI assistant entry is an honest "not connected yet" panel.
- Third-party UI: `liquid-glass-navbar.tsx` (Guglielmo Giannattasio, Nimbus UI — licence not stated; check before
  any commercial use) is the mobile navigation in Immersive mode. The Library shelf is inspired by the supplied
  3D book carousel but rebuilt, because the original captures the whole window's scroll.

### Still to do for the redesign
- Painted room backdrops and painterly plant art (image generation was out of credits; current art is vector).
- AI study assistant, timed Examination Chamber with marking, richer Research Archive (solutions, classifications).
- Scholar levels and skill trees; shelves, flooring, furniture and moss-pole customisation in the scene.
- Screen-reader pass and low-data mode; Calm-specific page layouts beyond tokens and the collection view.

## Status

### Done (Phase 1 MVP)
1. Schema for all 30 entities, with migrations, RLS policies and integrity triggers.
2. Auth: local accounts work; Supabase Auth is wired but untested.
3. Navigation and design system: sidebar on desktop, bottom nav on mobile, botanical palette, light/dark/system theme, reduced motion,
   Atkinson Hyperlegible body font.
4. Dashboard: greeting, 3 missions (reason, duration, mastery, XP estimate, plant, Start/Reschedule/Done/Pin), academic snapshot,
   greenhouse preview, today's real progress.
5. Courses: Fall 2026 import (3 courses, 90 topics, 325 outline-recommended problems, 44 assessments, best-of schemes, 11 WebAssign
   scores) and manual course entry. The syllabus tree (Chapter → Lesson → Topic → Subtopic → Objective) is fully editable: add, edit,
   reorder, delete, confirm status, examinable flag, prerequisites, practice problems.
6. Coverage states, evidence-based mastery and confidence, kept separate.
7. Daily planner: exam dates, deadlines, prerequisites, mastery gaps, uncovered exam topics, due reviews. Missed tasks roll forward,
   and tasks can be pinned, added, moved, skipped or re-planned.
8. Grade tracker with editable schemes and components, result entry (graded / missed (0) / excused / clear), confirm imported scores,
   targets, and a path to an A.
9. Exam-readiness roadmap per exam, which says plainly when a schedule is unrealistic.
10. Greenhouse: zone per course, 6 starter species, 5 stages, growth history, swapping or naming plants, token shop (cuttings and
    decorations), inventory placement, field guide, reserved-species list.
11. Auditable XP and token ledgers and non-punitive achievements (Progress page).
12. Focus Mode: one task at a time, 15/25/45/custom/untimed, pause, per-problem logging (on my own / hint / solution / not yet,
    difficulty, optional mistake note), confidence, coverage, then a summary of XP, mastery change and plant growth.

### Not done yet (Phases 2–3)
- AI tutor (Claude, server-side): explanations, hints and generated practice. Generated items would be stored as `ai_generated` / `ai_proposed`.
- PDF/syllabus import from uploaded files (Supabase Storage upload UI). Documents are currently registered by path only.
- Full spaced-repetition engine (the MVP uses a simple 1/3/7/14/30-day ladder per topic).
- Mistake journal UI (mistakes are already captured from Focus Mode into `mistake_records`).
- Practice exams / timed mock-exam mode.
- Larger plant catalogue, greenhouse layout editor (the `greenhouse_layouts` table exists but is unused), deeper customisation.
- Running against a live Supabase project, and deployment.
- Calendar export and notifications.
