import { notFound } from "next/navigation";
import { Shell } from "@/template/shell";
import { Hero } from "@/template/hero";
import { Statement } from "@/template/statement";
import { Works } from "@/template/works";
import { Experiences } from "@/template/experiences";
import { About } from "@/template/about";
import { Process } from "@/template/process";
import { Pricing } from "@/template/pricing";
import { Faq } from "@/template/faq";

export const metadata = { title: "Template check" };

/**
 * Development-only parity check: the whole ported template with its original content, measured
 * pixel-for-pixel against the remake. No user data; 404 in production.
 */
export default function TemplateCheck() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Shell>
      <Hero />
      <Statement />
      <Works />
      <Experiences />
      <About />
      <Process />
      <Pricing />
      <Faq />
    </Shell>
  );
}
