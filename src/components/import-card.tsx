"use client";

import Link from "next/link";
import { useTransition } from "react";
import { FolderOpen } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { importFall2026Action } from "@/app/actions";

export function ImportCard({ driveNote, driveReadable }: { driveNote: string; driveReadable: boolean }) {
  const [pending, start] = useTransition();
  return (
    <section className="rounded-[24px] bg-card p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage-soft text-forest">
          <FolderOpen className="h-5 w-5" />
        </span>
        <div className="space-y-3">
          <h2 className="text-xl">Set up your Fall 2026 courses</h2>
          <p className="text-sm text-muted-foreground">
            NOTIA read your course folder (PHYS 204, MATH 203, MATH 204) and transcribed the outlines: grading schemes, dates, topics, recommended
            problems and your recorded WebAssign scores. Every item keeps a link to its source file. Anything not in the files is left blank or marked
            unverified. Imported scores are marked “please confirm”.
          </p>
          <p className={driveReadable ? "text-sm text-forest" : "rounded-md bg-gold-soft px-3 py-2 text-sm"}>{driveNote}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              className="h-10 px-4"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await importFall2026Action();
                  if (r.ok) toast.success(`Imported ${r.data?.coursesCreated.length ?? 0} courses, ${r.data?.topics ?? 0} topics, ${r.data?.assessments ?? 0} assessments`);
                  else toast.error(r.error);
                })
              }
            >
              {pending ? "Importing…" : "Import Fall 2026"}
            </Button>
            <Link href="/courses/new" className={buttonVariants({ variant: "outline", size: "lg", className: "h-10 px-4" })}>
              Add a course by hand
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
