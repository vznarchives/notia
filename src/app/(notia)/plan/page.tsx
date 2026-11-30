import { assessmentCompletionMarks } from "@/server/assessment-completion";
import Link from "next/link";
import { and, asc, eq, gte, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { todayTasks } from "@/server/plan-view";
import { upcomingTasks } from "@/server/planner";
import { studyStats } from "@/server/stats";
import { formatDay, isoDayInTz } from "@/domain/dates";
import { NxButton, NxPage, PageHeader } from "@/notia/page-header";
import { DueDate } from "@/components/due-date";
import { ReplanButton } from "./replan-button";
import { PlanWorkspace } from "./plan-workspace";
export const metadata={title:"Today's plan"};
export default async function PlanPage(){
 const user=await requireUser(),db=await getDb(),now=new Date(),today=isoDayInTz(now,user.timezone);
 const {items,courses,codeOf}=await todayTasks(db,user.id,now);
 const [upcoming,stats,assessments,marks,results]=await Promise.all([
   upcomingTasks(db,user.id,today,7),studyStats(db,user.id,now),
   db.select({a:t.assessments,code:t.courses.code}).from(t.assessments).innerJoin(t.courses,eq(t.courses.id,t.assessments.courseId)).where(and(eq(t.assessments.userId,user.id),eq(t.courses.userId,user.id),isNull(t.courses.archivedAt),gte(t.assessments.dueAt,now))).orderBy(asc(t.assessments.dueAt)),
   assessmentCompletionMarks(db,user.id),db.select().from(t.assessmentResults).where(eq(t.assessmentResults.userId,user.id)),
 ]);
 const logged=new Set([...marks.map(m=>m.assessmentId),...results.map(r=>r.assessmentId)]),deadlines=assessments.filter(x=>!logged.has(x.a.id)).slice(0,6);
 const open=items.filter(x=>x.status==="planned"),done=items.filter(x=>x.status==="done"),planned=open.reduce((sum,x)=>sum+x.durationMin,0);
 const byDay=new Map<string,typeof upcoming>();for(const task of upcoming)byDay.set(task.plannedFor,[...(byDay.get(task.plannedFor)??[]),task]);
 return <NxPage header={<PageHeader eyebrow={formatDay(today,{weekday:"long",month:"long",day:"numeric"})} title="Today's plan" context="One clear next step, with room to adjust your day." actions={<><NxButton href={open[0] ? `/focus?task=${open[0].id}` : "/ai-study"}>{open[0] ? "Start next task" : "Choose topic practice"}</NxButton><ReplanButton/></>}/>}>
   <div className="notia-plan-overview"><div><span>Tasks left</span><strong>{open.length}</strong><small>{done.length} completed today</small></div><div><span>Time planned</span><strong>{planned} <small>min</small></strong><small>Daily budget {user.dailyStudyMinutes} min · <Link href="/settings#profile">Adjust</Link></small></div><div><span>Focused today</span><strong>{stats.today.minutes} <small>min</small></strong><progress value={Math.min(stats.today.minutes,user.dailyStudyMinutes)} max={Math.max(1,user.dailyStudyMinutes)} aria-label="Today's focus time against daily goal"/></div></div>
   <div className="notia-plan-layout"><section aria-labelledby="today-tasks"><div className="notia-section-heading"><h2 id="today-tasks">Your tasks</h2><span>Start, move, edit, or mark complete</span></div><PlanWorkspace tasks={items} today={today} courses={courses.map(c=>({id:c.id,code:c.code}))}/><p className="notia-plan-note">Re-planning keeps pinned tasks. Moving a task has no penalty.</p></section>
   <aside className="notia-plan-sidebar"><section className="nx-card"><h2>Coming up</h2>{deadlines.length ? <ul className="notia-plan-deadlines">{deadlines.map(({a,code})=><li key={a.id}><Link href={`/courses/${a.courseId}?tab=assessments`}><span>{code}</span><strong>{a.title}</strong></Link><DueDate today={today} deadline={{day:a.dueAt ? isoDayInTz(a.dueAt,user.timezone) : null,confirmed:a.dateStatus==="confirmed",pastTime:false,time:a.dueAt && !a.sourceRef?.includes("date-only import") ? a.dueAt.toLocaleTimeString("en-CA",{hour:"numeric",minute:"2-digit",timeZone:user.timezone}) : null}}/></li>)}</ul> : <p>No upcoming deadlines.</p>}</section>
   <section className="nx-card"><h2>Next 7 days</h2>{byDay.size ? [...byDay.entries()].map(([day,tasks])=><details key={day} className="notia-plan-day"><summary><span>{formatDay(day,{weekday:"short",month:"short",day:"numeric"})}</span><span>{tasks.length} tasks · {tasks.reduce((s,t)=>s+t.durationMin,0)} min</span></summary><ul>{tasks.map(t=><li key={t.id}><Link href={`/focus?task=${t.id}`}>{t.title}</Link><span>{codeOf(t.courseId)}</span></li>)}</ul></details>) : <p>Nothing planned ahead yet.</p>}</section></aside></div>
 </NxPage>;
}
