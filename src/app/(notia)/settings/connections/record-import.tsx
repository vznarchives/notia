"use client";
import { useState, useTransition } from "react";
import type { z } from "zod";
import type { learningEventSchema } from "@/server/connect/events";
import { reviewLearningFile, confirmLearningFile } from "./actions";
export function RecordImport() { const [event, setEvent] = useState<z.infer<typeof learningEventSchema> | null>(null), [course, setCourse] = useState(""), [message, setMessage] = useState(""), [pending, start] = useTransition(); return <section className="nx-card space-y-3 p-5"><h2 className="text-lg">Import a study record</h2><p className="text-sm text-muted-foreground">If your ChatGPT account cannot use the connection, upload a Notia study-record file from your chat. Review it before saving.</p>{!event ? <form action={f => start(async () => { setMessage(""); const r = await reviewLearningFile(f); if (r.ok) {
    setEvent(r.event);
    setCourse(r.course);
}
else
    setMessage(r.error); })}><input aria-label="Study record" type="file" name="record" accept=".json" required/><button disabled={pending} className="px-3 py-2">Review record</button></form> : <div className="space-y-3"><h3>{course} · {event.title}</h3><p>{event.kind === "mock_exam" ? `Mock exam: ${event.exam?.marks}/${event.exam?.totalMarks}` : "Lesson"} · {event.occurredAt.slice(0, 10)}</p><p>{event.coverage.length} coverage updates · {event.attempts.length} submitted answers</p><p className="text-sm">Source: {event.source}</p><details><summary>Review submitted answers</summary>{event.attempts.map((a, i) => <div key={i} className="my-2 rounded-lg border border-border p-3"><p>{a.question}</p><p>Your answer: {a.studentAnswer}</p><p>Graded: {a.correct ? "Correct" : "Incorrect"} · {a.hintLevel === "none" ? "No hints" : a.hintLevel}</p></div>)}</details><button disabled={pending} className="rounded-[10px] bg-primary px-3 py-2 text-primary-foreground" onClick={() => start(async () => { const r = await confirmLearningFile(event); if (r.ok) {
    setMessage(r.result.duplicate ? "This record was already saved." : "Saved to Notia.");
    setEvent(null);
}
else
    setMessage(r.error); })}>Confirm and save</button><button className="ml-3" onClick={() => setEvent(null)}>Cancel</button></div>}{message && <p role="status">{message}</p>}</section>; }
