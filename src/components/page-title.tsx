import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Spartan-style page header: mono eyebrow, two-tone display title, light lede. */
export function PageTitle({ eyebrow, lead, title, children, actions }: { eyebrow?: string; lead?: string; title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
      <div className="max-w-3xl space-y-4">
        {eyebrow && <p className="mono-label text-muted-foreground">{`// ${eyebrow}`}</p>}
        <h1 className="display-title">
          {lead && <span className="lead">{lead} </span>}
          {title}
        </h1>
        {children && <div className="max-w-xl text-[15px] font-light leading-relaxed text-foreground/80">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** The reference's primary CTA: dark pill with a white icon tile. */
export function CtaLink({ href, children, icon: Icon = ArrowUpRight, className }: { href: string; children: React.ReactNode; icon?: typeof ArrowUpRight; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex h-12 items-center gap-3 rounded-2xl bg-primary py-1.5 pl-1.5 pr-5 text-[15px] text-primary-foreground transition-opacity hover:opacity-90", className)}>
      <span className="grid h-9 w-11 place-items-center rounded-xl bg-primary-foreground text-primary">
        <Icon className="h-4 w-4" />
      </span>
      {children}
    </Link>
  );
}
