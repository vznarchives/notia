"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { archiveCourseAction, deleteCourseAction, updateCourseAction } from "@/app/actions";

/** `bare`: render the form only (inside a template accordion row, which already says "Course details"). */
export function CourseSettings({ course, bare = false }: { course: { id: string; title: string; section: string | null; instructor: string | null; color: string; semester: string | null; archived: boolean }; bare?: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Wrap bare={bare}>
      <form
        className={bare ? "grid gap-3 sm:grid-cols-2" : "mt-4 grid gap-3 sm:grid-cols-2"}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          start(async () => {
            const r = await updateCourseAction(course.id, {
              title: String(f.get("title")),
              section: String(f.get("section")) || null,
              instructor: String(f.get("instructor")) || null,
              color: String(f.get("color")),
              semester: String(f.get("semester")) || null,
            });
            if (r.ok) toast.success("Saved");
            else toast.error(r.error);
          });
        }}
      >
        <div className="space-y-1">
          <Label htmlFor="c-title">Title</Label>
          <Input id="c-title" name="title" defaultValue={course.title} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="c-section">Section</Label>
          <Input id="c-section" name="section" defaultValue={course.section ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="c-sem">Semester</Label>
          <Input id="c-sem" name="semester" placeholder="e.g. Fall 2026" defaultValue={course.semester ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="c-inst">Instructor</Label>
          <Input id="c-inst" name="instructor" defaultValue={course.instructor ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="c-color">Colour</Label>
          <select id="c-color" name="color" defaultValue={course.color} className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm">
            {["sage", "mauve", "gold", "forest"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" disabled={pending}>
            Save
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await archiveCourseAction(course.id, !course.archived);
                if (r.ok) {
                  toast.success(course.archived ? "Restored to your courses" : "Archived. Everything is kept, and you can restore it any time.");
                  router.push("/courses");
                } else toast.error(r.error);
              })
            }
          >
            {course.archived ? "Restore course" : "Archive course"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() => {
              if (!confirm("Delete this course, its syllabus, grades and greenhouse zone? This can't be undone.")) return;
              start(async () => {
                const r = await deleteCourseAction(course.id);
                if (r.ok) router.push("/courses");
                else toast.error(r.error);
              });
            }}
          >
            Delete course
          </Button>
        </div>
      </form>
    </Wrap>
  );
}

function Wrap({ bare, children }: { bare: boolean; children: React.ReactNode }) {
  if (bare) return <>{children}</>;
  return (
    <details className="rounded-[20px] bg-card p-6">
      <summary className="cursor-pointer text-sm font-medium">Course details</summary>
      {children}
    </details>
  );
}
