import { notFound } from "next/navigation";
import { Shell } from "@/template/shell";
import { Hero } from "@/template/hero";

export const metadata = { title: "Template check" };

/**
 * Development-only parity check: the ported template with its original content, measured
 * pixel-for-pixel against the remake. No user data; 404 in production.
 */
export default function TemplateCheck() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Shell>
      <Hero />
    </Shell>
  );
}
