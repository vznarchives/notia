/**
 * Building blocks lifted from the Spartan template's own sections, so new Notia screens
 * reuse its composition instead of inventing a dashboard look:
 *  - SectionTicker: the giant "Our Works ✳ Our…" heading (static: Notia stays calm)
 *  - TwoTone: the dark-then-grey running paragraph ("Automate the manual, accelerate…")
 *  - Eyebrow: the Geist Mono "//LABEL" line
 *  - StatGrid: the 2×2 figure grid at the bottom of each case card ("$45M+ / Funds raised")
 *  - DarkCta: the dark button with a white icon tile ("Start Build")
 */
import Link from "next/link";
import { ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("mono-label text-muted-foreground", className)}>
      {"// "}
      {children}
    </p>
  );
}

/** The sunburst asterisk used between ticker words. */
export function Burst({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={cn("inline-block shrink-0", className)} aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="46" y="4" width="8" height="40" rx="4" fill="currentColor" transform={`rotate(${i * 30} 50 50)`} />
      ))}
    </svg>
  );
}

export function SectionTicker({ word, id }: { word: string; id?: string }) {
  return (
    <div className="-mx-4 overflow-hidden sm:-mx-8" aria-hidden={!id}>
      <h2 id={id} className="flex items-center gap-[0.35em] whitespace-nowrap text-[clamp(3.4rem,10vw,9rem)] font-medium leading-[0.95] tracking-[-0.05em]">
        <span>{word}</span>
        <Burst className="h-[0.55em] w-[0.55em] text-foreground/10" />
        <span aria-hidden>{word}</span>
        <Burst className="h-[0.55em] w-[0.55em] text-foreground/10" />
        <span aria-hidden>{word}</span>
      </h2>
    </div>
  );
}

/** Dark lead sentence followed by greyed continuation, as in the template's statement block. */
export function TwoTone({ strong, soft, className }: { strong: string; soft?: string; className?: string }) {
  return (
    <p className={cn("max-w-4xl text-[clamp(1.6rem,3vw,2.7rem)] font-medium leading-[1.12] tracking-[-0.04em]", className)}>
      {strong} {soft && <span className="text-foreground/30">{soft}</span>}
    </p>
  );
}

export function StatGrid({ items, dark = false }: { items: { value: React.ReactNode; label: string }[]; dark?: boolean }) {
  return (
    <dl className={cn("grid grid-cols-2", dark ? "divide-white/10" : "divide-border")}>
      {items.map((it, i) => (
        <div key={i} className={cn("border-t px-4 py-3", i % 2 === 1 && "border-l", dark ? "border-white/10" : "border-border")}>
          <dt className="sr-only">{it.label}</dt>
          <dd className="font-mono text-[15px] tracking-tight">{it.value}</dd>
          <p className={cn("mt-0.5 text-[11px]", dark ? "text-white/55" : "text-muted-foreground")}>{it.label}</p>
        </div>
      ))}
    </dl>
  );
}

export function DarkCta({ href, children, className, light = false }: { href: string; children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-12 w-fit items-center gap-3 rounded-[14px] border-2 py-1 pl-1 pr-5 text-[15px] transition-opacity hover:opacity-90",
        light ? "border-white bg-white text-[#1a1a1a]" : "border-[#1a1a1a] bg-[#1a1a1a] text-white dark:border-[#ededed] dark:bg-[#ededed] dark:text-[#111]",
        className,
      )}
    >
      <span className={cn("grid h-9 w-11 place-items-center rounded-[10px]", light ? "bg-[#1a1a1a] text-white" : "bg-white text-[#1a1a1a] dark:bg-[#111] dark:text-white")}>
        <ChevronsRight className="h-4 w-4" />
      </span>
      {children}
    </Link>
  );
}
