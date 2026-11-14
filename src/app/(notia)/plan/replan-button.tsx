"use client";

import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { regeneratePlanAction } from "@/app/actions";
import { NxGhost } from "@/notia/page-header";

/** Re-plan today: reorders the planner's tasks; pinned tasks and your own stay put. */
export function ReplanButton() {
  const [pending, start] = useTransition();
  return (
    <NxGhost
      disabled={pending}
      title="Pinned tasks and tasks you added stay put"
      onClick={() =>
        start(async () => {
          const r = await regeneratePlanAction();
          if (r.ok) toast.success("Re-planned today. Pinned tasks and your own were kept.");
          else toast.error(r.error);
        })
      }
    >
      <RefreshCw className="h-4 w-4" /> {pending ? "Re-planning…" : "Re-plan today"}
    </NxGhost>
  );
}
