import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { ArrowUpRight } from "lucide-react";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { PageTitle } from "@/components/page-title";
import { BentoKpis } from "@/components/stats/bento-kpis";
import { pct } from "@/lib/format";

export const metadata = { title: "Grades" };

export default async function GradesPage() {
  const user = await requireUser();
  const db = await getDb();
  const courses = await db.select().from(t.courses).where(eq(t.courses.userId, user.id)).orderBy(asc(t.courses.code));
  const rows = await Promise.all(courses.map(async (c) => ({ c, g: await courseGrades(db, user.id, c.id) })));
  return (
    <div className="space-y-10">
      <PageTitle eyebrow="Grades" lead="Only what's recorded counts as fact." title="Projections are labelled as forecasts." />
      {rows.map(({ c, g }) => (
        <section key={c.id} className="space-y-3" aria-label={`${c.code} grades`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-2xl">
              {c.code} <span className="text-foreground/40">{c.title}</span>
            </h2>
            <Link href={`/grades/${c.id}`} className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              Details <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <BentoKpis
            tiles={[
              { label: "Graded so far", value: pct(g.analysis.gradedToDate), sub: g.letters.gradedToDate ? `≈ ${g.letters.gradedToDate}` : "Nothing graded yet", variant: "graph", span: 3 },
              { label: "Secured", value: pct(g.analysis.secured), sub: `of a ${g.target}% target`, fill: g.analysis.secured / Math.max(1, g.target), variant: "solid", span: 3 },
              {
                label: "Projected",
                chip: "FORECAST",
                value: g.analysis.projected == null ? "—" : pct(g.analysis.projected),
                sub: g.analysis.projected == null ? "Not enough data" : g.letters.projected ? `≈ ${g.letters.projected}` : undefined,
                variant: "sand",
                span: 3,
              },
              {
                label: `Needed for ${g.target}%`,
                value: g.needed.kind === "secured" ? "Secured" : g.needed.kind === "needed" ? `${g.needed.pct}%` : "Out of reach",
                sub: g.needed.kind === "needed" ? "average on everything remaining" : g.needed.kind === "out_of_reach" ? `best possible ${pct(g.needed.best)}` : "even 0% on the rest keeps it",
                variant: "glass",
                span: 3,
              },
            ]}
          />
        </section>
      ))}
      {!rows.length && <p className="text-sm text-muted-foreground">No courses yet.</p>}
    </div>
  );
}
