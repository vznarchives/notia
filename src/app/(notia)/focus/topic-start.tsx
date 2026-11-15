"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Pick any topic and start a focus session on it. */
export function TopicStart({ topics }: { topics: { id: string; label: string }[] }) {
  const [id, setId] = useState(topics[0]?.id ?? "");
  const router = useRouter();
  if (!topics.length) return <p className="text-[14px] text-[rgba(26,26,26,0.7)]">Add a course with a syllabus first.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      <label className="sr-only" htmlFor="focus-topic">
        Topic
      </label>
      <select id="focus-topic" value={id} onChange={(e) => setId(e.target.value)} className="h-10 min-w-0 flex-1 rounded-[10px] border border-[rgba(26,26,26,0.18)] bg-white px-3 text-[14px] text-[#1a1a1a]">
        {topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
      <button type="button" disabled={!id} onClick={() => router.push(`/focus?topic=${id}`)} className="rounded-[10px] bg-[#1a1a1a] px-4 py-2 text-[14px] text-white disabled:opacity-60">
        Start
      </button>
    </div>
  );
}
