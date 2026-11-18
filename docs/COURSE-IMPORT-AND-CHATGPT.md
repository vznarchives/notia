# Course imports and ChatGPT learning updates

This change extends the existing Next.js app. It keeps the existing layout and stores all new records under the signed-in student's user ID.

## Release prerequisites

1. Run `npm run db:migrate` to inspect pending hosted migrations, then `npm run db:migrate -- --apply` to apply atomically. This reads credentials from `.env.local` without printing them and refuses to bootstrap an existing untracked schema. Apply all existing migrations followed by `supabase/migrations/0006_imports_and_connections.sql` to a personally owned Supabase project. Hosted Notia does not run migrations automatically. Back up an existing hosted database before schema changes. Migration 0006 is one-time, and creates six application tables, a private materials bucket when Supabase Storage is present, and its ownership policies. Local PGlite applies migrations automatically, without a Supabase bucket.
2. Configure `DATABASE_URL` (or integration-provided `POSTGRES_URL`), `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Keep database credentials sensitive. The postgres-js driver uses `prepare: false`, compatible with transaction pooling.
3. Configure `NOTIA_PUBLIC_URL` as the canonical origin for the environment, e.g. `https://notia-flame.vercel.app`. Use a separate stable preview origin and database when testing OAuth on a preview. OAuth discovery and audience checks do not trust incoming Host headers.
4. Verify Supabase Auth sign-up, confirmation-email behavior and sign-in on the deployed site. Each student must sign into her own account. Existing local scrypt password hashes are NOT Supabase Auth users and must not be copied into auth.users.
5. Run tests, typecheck, lint, and production build. Verify the import and OAuth flows on a preview before promoting. DNS restrictions in the coding environment may prevent Google Fonts from downloading during `next build`; this is not a successful production-build check.
6. Connect the student's own ChatGPT account using a custom MCP app, URL `<NOTIA_PUBLIC_URL>/api/mcp`, OAuth. ChatGPT feature availability and account permissions determine whether custom apps can be used in each course project. No background access to ChatGPT project histories is provided.

## Student workflows

- My Courses → Import materials accepts a ZIP, selected folder, or files. Preview and edit course code/title, topics and their sources, assessment dates and grading weights, then confirm. The same import batch cannot create a second course on retry. Original files remain private, downloadable from the course's source-documents section.
- Open Notia pages check for saved learning every 30 seconds while visible and when focus returns. New saves refresh server data without discarding client state.
- Settings → ChatGPT connection lists connections, revokes access, shows recent saves, and provides personalized project instructions. After teaching/grading in ChatGPT, explicitly ask it to save the result. The consent grants learning tools, not official-grade or document-reading tools.
- If a custom app isn't supported by the student's account, ChatGPT can export a Notia study-record JSON file, which is uploaded, reviewed and confirmed from the same connection page. The project instructions download includes the record schema and actual course IDs.
- Lessons only update coverage. Mastery changes only with submitted question evidence, including hint use. The existing mastery engine still requires enough attempts and spaced retention for Secure. An overall mock percentage alone does not invent topic-level mastery. Wrong answers create mistake-review records. Official coursework grades are never changed through these tools. External records currently do not award gamification XP/tokens or automatically rewrite the study plan; their evidence is available to existing readiness/planning calculations.

## Import constraints and review

- Total uploaded bytes: 3.5 MB (to fit Vercel request limits); maximum 50 retained files and 16 MB expanded. Split larger course packs before upload. These are deliberate limits, not unlimited ZIP processing.
- Text, Markdown and CSV preserve text; Word .docx reads document.xml. ZIP accepts stored/deflated entries and rejects traversal, symlinks, duplicate paths, encrypted files, corrupt CRCs, unsupported volumes and expansion bombs. No archive executes code or extracts into filesystem paths from filenames.
- PDF text extraction is a **limited preview**, not a complete PDF parser or OCR system. Scans, equations, embedded fonts, and complex layouts need transcription/verification. Warnings are displayed even when some text is found. Original PDFs remain available.
- Heading detection is deterministic and may miss topics. It does not claim a full AI syllabus interpretation. Dates and weights are not guessed. Enter them in the review form or supply the optional `notia-course.json` manifest shown below. Course dates are stored at 12:00 UTC with a source note to verify the actual assessment time.
- A future AI/OCR extractor can replace preview extraction without changing the review/confirmation contract. No paid model API or provider key is required by this implementation.
- Draft imports retain text and original materials so an interrupted review does not destroy sources. Unconfirmed drafts and orphan files from interrupted uploads are not automatically garbage-collected yet; an administrative retention/cleanup process should be added before large-scale use.

Example manifest (include it alongside `outline.md` in the ZIP):

```json
{
  "code": "ENGR213",
  "title": "Applied Ordinary Differential Equations",
  "topics": [{"title": "First-order equations", "source": "outline.md"}],
  "assessments": [{"title": "Final exam", "date": "", "weight": 50, "source": "outline.md"}]
}
```

## Authentication and reliability

The stateless Streamable HTTP endpoint supports JSON responses, initialize, ping, tools/list, tools/call and notifications. It does not offer SSE subscriptions, project-history polling, resources or prompts. OAuth includes authorization-server/protected-resource discovery, public-client dynamic registration, registered exact HTTPS ChatGPT callbacks, PKCE S256, a signed-in consent form with a same-site double-submit CSRF cookie, five-minute single-use codes, one-hour hashed access tokens, rotating thirty-day hashed refresh tokens, and revocation per client/user. A database budget bounds registration, token exchange and authenticated tool calls. Use platform-level abuse protection as well at scale.

A repeated eventId with identical content returns the previous result; a different payload under the same ID is rejected. All topic IDs must belong to the student's selected course. Writes occur in a transaction, including mastery recomputation and mock/mistake records. Full answer evidence remains in the user-scoped learning-event audit record. No direct Supabase browser API access to OAuth credential tables is granted.

## Existing local academic data

This feature does **not** transfer `.data/pglite` or existing local sign-in credentials. Establish the student's Supabase Auth account first, export an inventory/backup of her local rows, map its old profile ID to the new auth user ID, migrate owned academic tables transactionally, and compare row counts and sample records before switching usage. Never migrate the bundled development/test account or local password hashes. The original local database must remain intact until migration is verified.


## Passcode-only sign-in

The sign-in form contains only a passcode and an unchecked “Remember on this device” box. It uses the selected student's existing account password as the passcode, with the account email resolved server-side from `NOTIA_STUDENT_EMAIL`. No email address, service key, or shared passcode is bundled into the frontend. Set `NOTIA_STUDENT_EMAIL` to an **existing** local/Supabase account; this change does not create an account or change its password. Public signup is disabled when that account is configured. Never use a service-role key as a passcode.

With Remember off, auth cookies are browser-session cookies (and local signed tokens expire after 12 hours). With Remember on, auth cookies persist for 30 days and the preference is honored during Supabase token refresh. Browser session-restore behavior can retain session cookies; signing out always clears authentication. The passcode itself is never stored in a cookie. Failed attempts are subject to the database-backed 30-attempt hourly login budget, in addition to Supabase's own protection. Hosted sign-in requires migration 0006 for that budget table.
