# Local setup on this MacBook

Run commands from `/Users/nadiamorhakim/Documents/ChatGPT/notia` (macOS currently resolves its physical name as `Notia`). Node 24.12.0 and npm 11.6.2 were used; `.node-version` records the tested Node version.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3217
```

Open http://localhost:3217/login and use the existing passcode. The `.claude/launch.json` configuration also uses port 3217. `npm run dev` without arguments uses port 3000.

## Environment and data

The transferred, Git-ignored `.env.local` already contains `NOTIA_PASSCODE_HASH` and `AUTH_SECRET`. Keep both intact. The current app uses passcode-only sign-in; the original README's email/signup instructions are historical. No model API key is needed.

No `DATABASE_URL`, `POSTGRES_URL`, or Supabase storage credentials are configured locally. The app therefore uses embedded Postgres in `.data/pglite`, applies local migrations automatically, and saves uploaded materials under `.data/materials`. This does not contact the hosted database. `/api/health` reports the database mode and availability.

**The transfer did not include `.data`.** The first local run creates a fresh database. To restore old local academic records, obtain the original `.data` folder from the previous MacBook, stop both apps, and back up both copies before restoring. Do not merge or overwrite database files while either app is running. Hosted records are not downloaded automatically. No cloud migration or deployment is needed for local setup.

## Machine-specific paths

- Core app assets, database migrations and material storage resolve relative to the project; no old home-directory path is needed.
- The historical Fall 2026 source folder defaults to `/Volumes/kitty bunny/Kitty/Study/01 Fall 2026`. It is not mounted here. The transcribed syllabus import still works, but original source files are unavailable. Set `NOTIA_COURSE_ROOT` in `.env.local` to the copied course folder if available, then restart. Original provenance in `fall2026-data.ts` is preserved; this setting does not rewrite document paths already saved in a database.
- `scripts/template/extract.mjs` and `parity.mjs` are optional development tools. They require the separate Remake installation, which was not transferred. Export `NOTIA_REMAKE_ROOT` (defaults to `~/.remake`) and, for parity, `NOTIA_TEMPLATE_PROJECT` pointing to the Spartan reference project. These standalone scripts read shell environment variables, not `.env.local`. They now report missing resources without relying on the previous MacBook's home directory. These resources are unnecessary to run Notia.
- `NOTIA_PUBLIC_URL` is intentionally unset locally. Regular study features work; OAuth discovery requires a canonical origin. Use a separate local/test configuration if testing OAuth later. The live ChatGPT plugin configuration is unchanged.

## Checks

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Initial checks passed: 126 tests, TypeScript, lint (four pre-existing warnings), and production build. Dependencies were installed from the existing lockfile without upgrades. No hosted migrations, deployments, or live plugin changes were performed.

## AI study room

Open `/ai-study` for diagnostic questions, individual topic reviews, or multi-part final-exam-style practice. Only confirmed syllabus topics are offered; exam mode also requires an examinable topic. These are original AI questions, not official exams. Questions use KaTeX for readable maths, with worked solutions separated into numbered steps. A visual MathLive equation editor supports fractions, roots, powers, and matrices, with optional working notes. Subject tabs switch between courses. Searchable topic tabs within each subject show full titles and assessment status, as compact wrapping tabs with keyboard navigation. Search covers every topic, and Show all topics expands the full list without horizontal clipping. Answers also accept one JPG/PNG/WebP/PDF attachment up to 3 MB. Uploaded working is sent to the configured provider for feedback, with an answer readback for review; the raw file is not retained by Notia. After feedback, choose **Save to my progress** to record the attempt. Hinted practice is distinguished from independent work, partial answers need review, and uncertain grades cannot update mastery. This does not edit official assessment grades.

Configure one server-only credential in the ignored `.env.local` file:

- `OPENAI_API_KEY` for a direct OpenAI connection; optional `NOTIA_OPENAI_MODEL` selects the model.
- Alternatively, `AI_GATEWAY_API_KEY` for Vercel AI Gateway; optional `AI_GATEWAY_MODEL` selects a `provider/model` ID. Configured Gateway credentials take precedence.

Restart the local server after editing environment settings. Keep `AUTH_SECRET` configured: it encrypts owner-bound question and feedback tickets, which expire after 24 hours. The app sends the selected syllabus topic, generated problem, and submitted answer to the configured AI provider. An hourly per-account request limit applies. Saved attempts use the existing learning-event pipeline with duplicate protection. Conversations are kept in the current page; scored first attempts save automatically; unclear results and practice retries do not add scores. A new question replaces the current unsaved question.

AI quality depends on the provider; feedback should be reviewed before saving. Website deployment and production environment configuration remain separate steps.

### Assessment history and multiple choice

AI Study shows assessed/unassessed topics for the selected subject and the accumulated marks from saved, scored AI answers. This score is separate from mastery and official results. A diagnostic defaults to unassessed topics and avoids revisiting a topic during that run. Question counters and topic history make the distinction visible; the run itself is held in the current page.

Choose mixed questions, written answers, or multiple choice. MCQs provide four choices and show correct/incorrect feedback immediately after the first selection; choices lock after feedback. Save the result to keep it in assessment history, then use Next question. Saved learning records now retain optional practice marks and total marks; older records without marks remain intact and do not enter the accumulated-score denominator.

PHYS 204's course and progress views group the 40 existing topics into physics categories derived from the Fall 2026 outline. This is a display grouping: original topic IDs, source references, and saved academic records are preserved. Settings and plant categories use dedicated sections, and official midterm/final score cards use the same grade-saving actions as the assessment table.

MCQs receive a second independent solve-and-review pass before display. This improves consistency but does not make AI grading infallible. Answers use larger text, coloured choice circles, and an explanation under the correct choice. **Retry this question** keeps the first result for saving; a retry is practice and does not replace the original score. Fresh questions on the same topic can be saved repeatedly and each contributes its own marks. The Assess/Reassess controls in the topic overview now start a question directly and move focus to it.

Production builds run `npm run vercel-build`: it checks the hosted persistence pipeline inside a transaction and rolls back verification answers. Production uses its existing Postgres connection and server AI credential; local preview data is not uploaded.
