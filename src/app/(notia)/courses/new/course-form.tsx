"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { createCourseAction } from "@/app/actions";
import { courseColor } from "@/lib/format";

const COLOURS = ["sage", "mauve", "gold", "forest"] as const;
const field = "h-10 w-full rounded-[10px] border border-input bg-background px-3 text-[14px] text-foreground";

/** Add a course: code, title, section, instructor and the plant pot colour. Opens the new course afterwards. */
export function CourseForm() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          const r = await createCourseAction({
            code: String(f.get("code")),
            title: String(f.get("title")),
            section: String(f.get("section") ?? ""),
            instructor: String(f.get("instructor") ?? ""),
            color: String(f.get("color") ?? "sage"),
          });
          if (!r.ok) return void toast.error(r.error);
          toast.success("Course added");
          router.push(`/courses/${r.data!.id}`);
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
        <label className="block space-y-1.5">
          <span className="block text-[13px] text-muted-foreground">Course code</span>
          <input name="code" placeholder="e.g. ENGR 213" required className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className="block text-[13px] text-muted-foreground">Section (optional)</span>
          <input name="section" className={field} />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="block text-[13px] text-muted-foreground">Title</span>
        <input name="title" placeholder="e.g. Applied Ordinary Differential Equations" required className={field} />
      </label>
      <label className="block space-y-1.5">
        <span className="block text-[13px] text-muted-foreground">Instructor (optional)</span>
        <input name="instructor" className={field} />
      </label>
      <fieldset className="space-y-1.5">
        <legend className="text-[13px] text-muted-foreground">Pot colour for this course&apos;s plant</legend>
        <div className="flex flex-wrap gap-4">
          {COLOURS.map((v, i) => (
            <label key={v} className="flex items-center gap-2 text-[14px] capitalize">
              <input type="radio" name="color" value={v} defaultChecked={i === 0} />
              <span className="h-4 w-4 rounded-full" style={{ background: courseColor(v).pot }} aria-hidden /> {v}
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={pending} className="rounded-[10px] bg-primary px-4 py-2.5 text-[14px] text-primary-foreground disabled:opacity-60">
        {pending ? "Adding…" : "Add course"}
      </button>
    </form>
  );
}
