"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { plantDiscoveryAction } from "@/app/actions";

/** Plant a discovered species for a course. It becomes that course's growing plant; the old one keeps its growth. */
export function PlantButton({ slug, zones }: { slug: string; zones: { id: string; label: string }[] }) {
  const [zone, setZone] = useState(zones[0]?.id ?? "");
  const [pending, start] = useTransition();
  if (!zones.length) return null;
  return (
    <div className="flex gap-2">
      <label className="sr-only" htmlFor={`zone-${slug}`}>
        Course
      </label>
      <select id={`zone-${slug}`} value={zone} onChange={(e) => setZone(e.target.value)} className="h-9 min-w-0 flex-1 rounded-[10px] border border-border bg-background px-2 text-[13px]">
        {zones.map((z) => (
          <option key={z.id} value={z.id}>
            {z.label}
          </option>
        ))}
      </select>
      <button
        disabled={pending || !zone}
        onClick={() =>
          start(async () => {
            const r = await plantDiscoveryAction(slug, zone);
            if (r.ok) toast.success("Planted. It grows from this course's progress now.");
            else toast.error(r.error);
          })
        }
        className="h-9 rounded-[10px] bg-primary px-3 text-[13px] text-primary-foreground disabled:opacity-60"
      >
        Plant
      </button>
    </div>
  );
}
