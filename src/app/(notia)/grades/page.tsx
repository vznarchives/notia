import Link from "next/link";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { NxPage, PageHeader } from "@/notia/page-header";
import { neededShort, pathToAText, pct } from "@/notia/grade-text";

export const metadata = { title: "Grades" };

/** Grades overview: one row per course with the four numbers kept apart. Purpose: pick a course and record a grade. */
export default async function GradesPage() {
  const user = await requireUser();
  const db = await getDb();
  const courses = await db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  const rows = await Promise.all(courses.map(async (c) => ({ c, g: await courseGrades(db, user.id, c.id) })));
  const toConfirm = rows.reduce((s, { g }) => s + [...g.model.resultBy.values()].filter((r) => !r.verified).length, 0);

  return (
    <NxPage
      big="Grades"
      header={
        <PageHeader
          big="Grades"
          eyebrow="Grades"
          title="Grades"
          context={
            <>
              Open a course to enter a grade; its standing updates straight away.
              {toConfirm ? ` ${toConfirm} imported score${toConfirm === 1 ? " is" : "s are"} waiting for your confirmation.` : ""}
            </>
          }
        />
      }
    >
      <div className="nx-card overflow-hidden">
        <div className="hidden grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_0.9fr_2fr_auto] gap-4 border-b border-[var(--border)] px-6 py-2.5 lg:grid">
          {["Course", "Graded so far", "Secured", "Forecast", "Needed", "Path to an A", ""].map((h) => (
            <span key={h} className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">
              {h}
            </span>
          ))}
        </div>
        <ul>
          {rows.map(({ c, g }) => (
            <li key={c.id} className="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-[var(--border)] px-5 py-4 last:border-b-0 md:px-6 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_0.9fr_2fr_auto] lg:items-center">
              <div className="col-span-2 lg:col-span-1">
                <Link href={`/grades/${c.id}`} className="text-[17px] font-medium tracking-[-0.02em] hover:underline">
                  {c.code}
                </Link>
                <p className="text-[13px] text-[rgba(26,26,26,0.6)]">Target {g.target}%</p>
              </div>
              <Num label="Graded so far" value={pct(g.analysis.gradedToDate)} />
              <Num label="Secured" value={pct(g.analysis.secured)} />
              <Num label="Forecast" value={g.analysis.projected == null ? "Not yet" : pct(g.analysis.projected)} />
              <Num label="Needed" value={neededShort(g.needed)} />
              <p className="col-span-2 text-[13px] text-[rgba(26,26,26,0.7)] lg:col-span-1">{pathToAText(g.pathToA, g.aMin)}</p>
              <Link href={`/grades/${c.id}#assessments`} className="col-span-2 inline-flex h-9 w-max items-center rounded-[10px] bg-[#1a1a1a] px-3.5 text-[13px] text-white hover:opacity-90 lg:col-span-1">
                Enter grades
              </Link>
            </li>
          ))}
          {!rows.length && <li className="px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">No courses yet.</li>}
        </ul>
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-1 px-1 text-[13px] text-[rgba(26,26,26,0.6)] md:grid-cols-2">
        <div><dt className="inline font-medium text-[rgba(26,26,26,0.8)]">Graded so far:</dt> <dd className="inline">the average of what has been marked.</dd></div>
        <div><dt className="inline font-medium text-[rgba(26,26,26,0.8)]">Secured:</dt> <dd className="inline">locked in even if everything left scored 0.</dd></div>
        <div><dt className="inline font-medium text-[rgba(26,26,26,0.8)]">Forecast:</dt> <dd className="inline">a labelled projection, never a promise.</dd></div>
        <div><dt className="inline font-medium text-[rgba(26,26,26,0.8)]">Needed:</dt> <dd className="inline">the average required on what&apos;s left to reach your target.</dd></div>
      </dl>
    </NxPage>
  );
}

function Num({ label, value }: { label: string; value: string }) {
  return (
    <p className="text-[15px]">
      <span className="block text-[12px] text-[rgba(26,26,26,0.55)] lg:hidden">{label}</span>
      {value}
    </p>
  );
}
