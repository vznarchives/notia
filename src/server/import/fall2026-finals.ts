/** Confirmed in the user's Fall 2026 exam-schedule screenshot, supplied Nov 22, 2026.
 * Times are campus local time (America/Montreal), UTC−05:00 in December.
 * PHIL235 is retained here even though its syllabus has not been imported.
 */
export const FALL_2026_FINALS: Record<string, { startsAt: string; endsAt: string; room: string }> = {
  PHYS204: { startsAt: "2026-12-09T19:00:00-05:00", endsAt: "2026-12-09T22:00:00-05:00", room: "H435" },
  MATH203: { startsAt: "2026-12-11T19:00:00-05:00", endsAt: "2026-12-11T22:00:00-05:00", room: "H429" },
  PHIL235: { startsAt: "2026-12-17T14:00:00-05:00", endsAt: "2026-12-17T16:00:00-05:00", room: "MB2.270" },
  MATH204: { startsAt: "2026-12-18T19:00:00-05:00", endsAt: "2026-12-18T22:00:00-05:00", room: "H535" },
};
export function finalScheduleSource(exam: { startsAt: string; endsAt: string; room: string }) {
  return `User-provided Fall 2026 final exam schedule (Nov 22, 2026) · ${exam.startsAt.slice(11, 16)}–${exam.endsAt.slice(11, 16)} America/Montreal · Room ${exam.room}`;
}
