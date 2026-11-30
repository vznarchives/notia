"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function TopicStart({ topics }: { topics: { id: string; label: string }[] }) {
  const courseOf = (label: string) => label.split(" · ")[0];
  const subjects = [...new Set(topics.map(t => courseOf(t.label)))];
  const [course, setCourse] = useState(subjects[0] ?? "");
  const [id, setId] = useState(topics[0]?.id ?? "");
  const router = useRouter();
  if (!topics.length) return <p className="text-base text-stone-600">Add topics to a course first.</p>;
  const visible = topics.filter(t => courseOf(t.label) === course);
  return <div className="notia-topic-picker">
    <label><span>Subject</span><select value={course} onChange={e => { const next=e.target.value; setCourse(next); setId(topics.find(t => courseOf(t.label) === next)?.id ?? ""); }}>{subjects.map(code => <option key={code}>{code}</option>)}</select></label>
    <label><span>Topic</span><select value={id} onChange={e => setId(e.target.value)}>{visible.map(t => <option key={t.id} value={t.id}>{t.label.split(" · ").slice(1).join(" · ") || t.label}</option>)}</select></label>
    <Button type="button" disabled={!id} onClick={() => router.push(`/focus?topic=${id}`)} className="h-11 px-5">Start practice</Button>
  </div>;
}
