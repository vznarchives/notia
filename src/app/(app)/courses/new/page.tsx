"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCourseAction } from "@/app/actions";

export default function NewCoursePage() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-3xl">Add a course</h1>
      <p className="text-sm text-muted-foreground">
        You&apos;ll be able to build the syllabus (chapters → lessons → topics → subtopics → objectives) and the grading scheme next. Nothing is filled in
        for you, so nothing is invented.
      </p>
      <form
        className="space-y-4 rounded-[24px] bg-card p-6"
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
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="code">Course code</Label>
            <Input id="code" name="code" placeholder="e.g. ENGR 213" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="section">Section</Label>
            <Input id="section" name="section" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="instructor">Instructor</Label>
          <Input id="instructor" name="instructor" />
        </div>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium">Colour</legend>
          <div className="flex gap-3">
            {[
              ["sage", "bg-sage"],
              ["mauve", "bg-mauve"],
              ["gold", "bg-gold"],
              ["forest", "bg-forest"],
            ].map(([v, cls], i) => (
              <label key={v} className="flex items-center gap-1.5 text-sm capitalize">
                <input type="radio" name="color" value={v} defaultChecked={i === 0} />
                <span className={`h-4 w-4 rounded-full ${cls}`} /> {v}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add course"}
        </Button>
      </form>
    </div>
  );
}
