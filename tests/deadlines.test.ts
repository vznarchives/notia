import { expect, it } from "vitest";
import { deadlineStatus } from "@/domain/deadlines";
it("never presents an assumed exam date as a confirmed deadline", () => {
  expect(deadlineStatus("2026-11-22", "2026-11-20", false).tone).toBe("unknown");
  expect(deadlineStatus("2026-11-22", null, true).label).toBe("Date TBA");
});
it("uses calendar days across time changes and highlights only nearby deadlines", () => {
  expect(deadlineStatus("2026-10-31", "2026-11-01", true).label).toBe("Due tomorrow");
  expect(deadlineStatus("2026-11-22", "2026-11-22", true).label).toBe("Due today");
  expect(deadlineStatus("2026-11-22", "2026-11-24", true).tone).toBe("urgent");
  expect(deadlineStatus("2026-11-22", "2026-11-29", true).tone).toBe("soon");
  expect(deadlineStatus("2026-11-22", "2026-11-30", true).tone).toBe("normal");
});
it("distinguishes overdue work from due-today work", () => {
  expect(deadlineStatus("2026-11-22", "2026-11-21", true).label).toBe("1 day overdue");
  expect(deadlineStatus("2026-11-22", "2026-11-22", true, true).label).toBe("Overdue today");
});
