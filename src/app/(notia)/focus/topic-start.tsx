"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Pick any topic and start a focus session on it. */
export function TopicStart({ topics }: { topics: { id: string; label: string }[] }) {
  const [id, setId] = useState(topics[0]?.id ?? "");
  const router = useRouter();
  if (!topics.length) return <p className="text-[14px] text-white/70">Add a course with a syllabus first.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      <label className="sr-only" htmlFor="focus-topic">
        Topic
      </label>
      <select id="focus-topic" value={id} onChange={(e) => setId(e.target.value)} className="h-10 min-w-0 flex-1 rounded-[10px] border border-input bg-background px-3 text-[14px] text-foreground">
        {topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
      <button type="button" disabled={!id} onClick={() => router.push(`/focus?topic=${id}`)} className="rounded-[10px] bg-primary px-4 py-2 text-[14px] text-primary-foreground disabled:opacity-60">
        Start
      </button>
    </div>
  );
}
