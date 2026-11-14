"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Learning Progress sub-pages, so practice exams and the journal don't crowd the main navigation. */
const TABS = [
  { href: "/progress", label: "Overview" },
  { href: "/practice", label: "Practice exams" },
  { href: "/archive", label: "Mistake journal" },
];

export function LearnTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Learning Progress" className="mb-8 flex w-fit flex-wrap gap-1 rounded-full bg-card p-1">
      {TABS.map((t) => {
        const on = path === t.href;
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={cn("rounded-full px-4 py-2 text-sm transition-colors", on ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
