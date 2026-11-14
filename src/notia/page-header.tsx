import Link from "next/link";
import { cn } from "@/lib/utils";

/** The template's dark pill button with the white pixel-arrow square (as in "Start Study"). */
export function NxButton({ href, children, className, ...rest }: { href?: string; children: React.ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const inner = (
    <>
      <span className="grid h-9 w-11 place-items-center rounded-[11px] bg-white">
        <svg viewBox="0 0 30 15" width="22" height="11" className="nx-icon" aria-hidden>
          <use href="#svg751288301_9575" width="30" height="15" />
        </svg>
      </span>
      <span className="pr-4">{children}</span>
    </>
  );
  const cls = cn("inline-flex h-12 items-center gap-3 rounded-[14px] bg-[#1a1a1a] p-1.5 text-[15px] text-white transition-opacity hover:opacity-90 disabled:opacity-60", className);
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" className={cls} {...rest}>
      {inner}
    </button>
  );
}

/** Quiet secondary action next to an NxButton. */
export function NxGhost({ href, children, className, ...rest }: { href?: string; children: React.ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cn("inline-flex h-12 items-center gap-2 rounded-[14px] border border-[rgba(26,26,26,0.14)] bg-white px-4 text-[15px] text-[#1a1a1a] hover:bg-[rgb(248,248,248)] disabled:opacity-60", className);
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}

/**
 * Page header for task pages: eyebrow, title, one line of context, and the page's main action.
 * Sits on the template's grey panel, below the fixed navigation.
 */
export function PageHeader({ eyebrow, title, context, actions, children }: { eyebrow: string; title: string; context?: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="pb-8 pt-32 md:pt-36">
      <p className="nx-mono text-[rgba(26,26,26,0.55)]">{eyebrow}</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 max-w-3xl">
          <h1 className="nx-display text-[clamp(2.4rem,5vw,4rem)]">{title}</h1>
          {context && <div className="mt-3 text-[16px] leading-relaxed text-[rgba(26,26,26,0.62)]">{context}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
