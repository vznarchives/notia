# Notia learning-event fields

Use the current `notia_save_learning` input schema whenever available. This reference was checked against the existing Notia source on 2026-11-22; authenticated live discovery still needs verification in the host.

Required fields:

- `eventId`: a UUID for one logical result, reused unchanged on retries.
- `courseId`: the UUID returned by `notia_course_context` for this student.
- `kind`: `lesson` or `mock_exam`; graded practice quizzes/tests use `mock_exam`.
- `title`: a meaningful title, 1-200 characters.
- `occurredAt`: the real completion time, ISO 8601 with a timezone offset.
- `source`: a truthful provenance description, 1-500 characters.

Optional fields:

- `minutes`: 0-600, only if known.
- `coverage`: up to 100 objects containing `topicId` and `state` (`introduced`, `learning`, `practised`).
- `attempts`: up to 100 objects containing `topicId`, `question`, `studentAnswer`, `correctAnswer`, `correct` (boolean), `difficulty` (1, 2, 3), and `hintLevel` (`none`, `hint`, `solution`). `explanation` is optional. Question and answer strings have a 4000-character maximum; explanation has a 2000-character maximum.
- `exam`: required for `mock_exam`, forbidden for `lesson`. Contains nonnegative `marks`, positive `totalMarks`, and optional `difficulty` (1, 2, 3). Marks cannot exceed the total.

Unknown time spent, unsupported personal attributes, official grade fields, and fabricated question evidence must not be added. The API uses strict validation and rejects unsupported fields.

The server atomically records the learning event, practice exam (when supplied), attempts, incorrect-answer mistake records, coverage changes, evidence-based mastery, and known study minutes. It scopes course and topic IDs to the authenticated student. Identical retries return the previous result; a different payload under an existing event ID is rejected.

The result contains `duplicate` and `result`, including `eventId`, optional `examId`, `topicsUpdated`, `attemptsSaved`, `mastery`, and `officialGradesChanged: false`. An MCP response may instead carry `isError: true`; do not treat that as success.
