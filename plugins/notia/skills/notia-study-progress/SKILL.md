---
name: notia-study-progress
description: Save a student's graded practice quizzes, mock tests, question answers, mistakes, and lesson progress from this chat directly to their Notia website. Use when the student asks to save or sync learning to Notia, or explicitly enables saving completed practice in the current chat.
---

# Save learning to Notia

Use the connected Notia MCP tools. The website is https://notia-vzn.vercel.app and its authenticated server is https://notia-vzn.vercel.app/api/mcp. Keep authentication in the host's OAuth connection; never request database credentials or place passcodes, cookies, or access tokens in a skill, record, URL, or message.

## Establish the connection and course

1. Check that `notia_course_context` and `notia_save_learning` are available. If they are missing, explain that the plugin package is installed but its tools are not connected in this chat; use the host's connection flow. Do not claim that a website update succeeded.
2. Call `notia_course_context` with no arguments to list this student's courses. Match the student's actual course, such as PHYS204, MATH203, or MATH204. Ask only if multiple courses remain plausible. Never invent course IDs.
3. Call `notia_course_context` with the selected `courseId` to retrieve exact topic IDs. Map answers only to existing relevant topics. If the course is absent, explain that it must first be created/imported on Notia. This plugin cannot create courses or import syllabuses.
4. For an authentication challenge, let the student finish the host's OAuth sign-in and consent flow, then retry the read-only context call. A connection is verified only when an authenticated tool call succeeds.

## Grade and save a quiz or test

Save when the student requests it. An explicit instruction to save completed practice throughout this chat covers later completed practice in this same chat; otherwise ask before the first save. Do not poll other chats, claim background access, or save unfinished work silently.

- Grade the student's actual submitted answers against a defensible solution or supplied rubric. Explain disputed or incomplete marking before saving. Do not invent attempts, scores, time spent, confidence, completion, or an answer that the student did not submit.
- For a graded practice quiz, test, or mock exam with an overall score, use `kind: "mock_exam"` and include `exam.marks` and `exam.totalMarks`. The website stores these as practice exams. A lesson or individual exercise set without an overall exam score uses `kind: "lesson"`.
- Include per-question evidence in `attempts`: the exact topic ID, question, submitted answer, correct answer, correctness, difficulty (1 easy, 2 medium, 3 hard), actual hint level (`none`, `hint`, or `solution`), and an explanation when useful. Do not record a correct independent attempt if the student used a hint or saw the solution.
- If only an overall mark is known, save that practice score without inventing question-level attempts. Such a record cannot establish topic mastery on its own.
- Reading or being taught a lesson may advance coverage but does not demonstrate mastery. Use only supported coverage states: `introduced`, `learning`, or `practised`. The website computes mastery from real answer evidence.
- Use one freshly generated UUID `eventId` per logical result and retain the identical ID and payload across retries. Never use a new ID to retry an uncertain response. Never reuse an ID for changed marks or another result. Split different courses into separate events.
- Use the actual completion timestamp with a timezone offset. Use the student's stated time when supplied; otherwise use the current completion time. Do not estimate minutes; omit `minutes` when unknown.
- Label `source` truthfully, such as `ChatGPT practice session; graded from submitted answers`. Include a verified chat URL only if available; never invent one.

Call `notia_save_learning` with the reviewed evidence. The live tool schema is authoritative; see [the payload notes](references/payload.md) for field meanings.

## Confirm what happened

Inspect the tool response for an error before announcing success. A successful result reports the event ID, saved attempt count, touched topic count, and computed mastery. If `duplicate` is true, explain that the same result was already saved and was not duplicated.

Report the course, result (when supplied), actual saved answer count, and any mistakes recorded. Link practice results to https://notia-vzn.vercel.app/practice and topic progress to https://notia-vzn.vercel.app/progress. The open website checks for updates while visible, usually within 30 seconds or when it regains focus.

Do not say official grades changed. This integration cannot modify official coursework grades, register courses, read private course documents, or browse chat history. It also does not award XP/tokens or automatically rewrite the study plan. If the user needs official grade entry, direct them to the website's Grades page and keep practice separate.

If a save fails or its outcome is uncertain, say so clearly. Retry only with the original event ID and identical content. Do not fabricate a website link to a saved record, call a write solely to test the connection, or report a successful save based on a prepared payload alone.
