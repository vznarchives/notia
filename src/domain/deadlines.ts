import { daysBetween } from "./dates";

export function deadlineStatus(today: string, dueDay: string | null, confirmed: boolean, pastTime = false) {
  if (!confirmed || !dueDay) return { tone: "unknown", label: "Date TBA", days: null } as const;
  const days = daysBetween(today, dueDay);
  if (!Number.isFinite(days)) return { tone: "unknown", label: "Date TBA", days: null } as const;
  if (days < 0 || (days === 0 && pastTime)) return { tone: "urgent", label: days < 0 ? `${Math.abs(days)} day${days === -1 ? "" : "s"} overdue` : "Overdue today", days } as const;
  if (days === 0) return { tone: "urgent", label: "Due today", days } as const;
  if (days === 1) return { tone: "urgent", label: "Due tomorrow", days } as const;
  if (days <= 2) return { tone: "urgent", label: `Due in ${days} days`, days } as const;
  if (days <= 7) return { tone: "soon", label: `Due in ${days} days`, days } as const;
  return { tone: "normal", label: `Due in ${days} days`, days } as const;
}
