import { CalendarDays } from "lucide-react";
import { deadlineStatus } from "@/domain/deadlines";
import { formatDay } from "@/domain/dates";

export interface DeadlineInfo {
  day: string | null;
  time: string | null;
  confirmed: boolean;
  pastTime: boolean;
}
export function DueDate({ deadline, today }: { deadline: DeadlineInfo; today: string }) {
  const status = deadlineStatus(today, deadline.day, deadline.confirmed, deadline.pastTime);
  return <div className={`notia-due-date notia-due-${status.tone}`} aria-label={status.label}>
    <span className="notia-due-label"><CalendarDays size={16} aria-hidden />{status.label}</span>
    {status.tone !== "unknown" && deadline.day ? <><time dateTime={deadline.day}>{formatDay(deadline.day, { month: "short", day: "numeric" })}</time><span>{formatDay(deadline.day, { weekday: "long" })}{deadline.time ? ` · ${deadline.time}` : ""}</span></> : <span>Check the official schedule</span>}
  </div>;
}
