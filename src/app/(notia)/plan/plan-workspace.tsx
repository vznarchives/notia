"use client";
import { useState } from "react";
import { TodayList, type PlanTask } from "./today-list";
export function PlanWorkspace({tasks,today,courses}:{tasks:PlanTask[];today:string;courses:{id:string;code:string}[]}){
 const [subject,setSubject]=useState("all"),[kind,setKind]=useState("all");
 const filtered=tasks.filter(t=>(subject==="all" || t.course===subject) && (kind==="all" || (kind==="deadlines" ? t.kind==="deadline" : t.kind!=="deadline")));
 return <div className="notia-plan-workspace"><div className="notia-plan-filters"><div role="group" aria-label="Filter plan by subject">{["all",...courses.map(c=>c.code)].map(code=><button key={code} aria-pressed={subject===code} onClick={()=>setSubject(code)}>{code==="all" ? "All subjects" : code}</button>)}</div><div role="group" aria-label="Filter task type">{[{id:"all",label:"All tasks"},{id:"deadlines",label:"Deadlines"},{id:"topics",label:"Topic practice"}].map(k=><button key={k.id} aria-pressed={kind===k.id} onClick={()=>setKind(k.id)}>{k.label}</button>)}</div></div>{!filtered.length && tasks.length>0 ? <div className="nx-card p-6"><p>No tasks match these filters.</p><button className="notia-secondary-action mt-4 px-4 py-2" onClick={()=>{setSubject("all");setKind("all");}}>Show all tasks</button></div> : <TodayList tasks={filtered} today={today} courses={courses} prominentDates enhancedControls/>}</div>;
}
