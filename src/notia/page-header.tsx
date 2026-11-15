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
 * The template's giant heading, aligned with the page's content column, followed by its pixel asterisk
 * (same classes as the template's "Pricing" heading, so it scales with the template's breakpoints).
 */
export function BigTitle({ word, as: Tag = "h1" }: { word: string; as?: "h1" | "h2" }) {
  return (
    <div className="nx-big framer-fbqnj5" style={{ alignItems: "flex-start", ["--nx-big-max" as string]: `calc((100vw - 48px) / ${(word.length * 0.6).toFixed(2)})` }}>
      <div className="framer-1kcu8ck" style={{ display: "flex", position: "relative" }}>
        <ul style={{ display: "flex", position: "relative", listStyleType: "none", padding: 0, margin: 0, justifyContent: "flex-start", flexDirection: "row", gap: "clamp(20px, 4vw, 60px)", alignItems: "center", width: "100%" }}>
          <li style={{ flexShrink: 0, position: "relative" }}>
            <div className="framer-fnd05a" data-framer-component-type="RichTextContainer">
              {/* -0.025em pulls the first letter's side bearing back so its ink lines up with the text below */}
              <Tag className="framer-text framer-styles-preset-1e3vt5c" dir="auto" style={{ ["--framer-text-color" as string]: "rgb(26, 26, 26)", marginLeft: "-0.025em" }}>
                {word}
              </Tag>
            </div>
          </li>
          <li className="max-sm:hidden" style={{ flexShrink: 0, position: "relative" }} aria-hidden>
            <div className="framer-1arqki7">
              <div className="framer-svo312" style={{ imageRendering: "pixelated", flexShrink: 0 }}>
                <svg style={{ width: "100%", height: "100%", overflow: "visible" }}>
                  <use href="#svg872347806_1307" />
                </svg>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}

/**
 * Page header for task pages: eyebrow, title, one line of context, and the page's main action.
 * Sits on the template's grey panel, below the fixed navigation.
 */
export function PageHeader({ eyebrow, title, big, context, actions, children }: { eyebrow: string; title: string; big?: string; context?: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode }) {
  if (big)
    return (
      <header className="pb-10">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-6 md:pt-8">
          <div className="min-w-0 max-w-2xl">
            <p className="nx-mono text-[rgba(26,26,26,0.55)]">{eyebrow}</p>
            <p className="sr-only">{title}</p>
            {context && <div className="mt-2 text-[17px] leading-relaxed text-[rgba(26,26,26,0.7)]">{context}</div>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {children}
      </header>
    );
  return (
    <header className="pb-10 pt-32 md:pt-36">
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

/** Page frame (pass the same `big` word to PageHeader): header on white (as the template's headings are), content on the template's grey panel. */
export function NxPage({ big, header, children }: { big?: string; header: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="nx">
      {big && (
        <div className="nx-wrap">
          <div className="pt-28 md:pt-32">
            <BigTitle word={big} />
          </div>
        </div>
      )}
      <div className="nx-wrap">{header}</div>
      <div className="nx-panel">
        <div className="nx-wrap">
          <div className="py-8 md:py-10">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Tabs as links (each tab is its own URL, so back/forward and reloads keep the place). */
export function NxTabs({ tabs, active, label }: { tabs: { key: string; label: string; href: string; count?: number }[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="mb-5 overflow-x-auto">
      <ul className="flex w-max gap-1 rounded-[14px] bg-white p-1">
        {tabs.map((t) => {
          const on = t.key === active;
          return (
            <li key={t.key}>
              <Link
                href={t.href}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={cn("block rounded-[10px] px-4 py-2 text-[14px] whitespace-nowrap", on ? "bg-[#1a1a1a] text-white" : "text-[rgba(26,26,26,0.7)] hover:bg-[rgb(244,244,244)] hover:text-[#1a1a1a]")}
              >
                {t.label}
                {t.count != null && <span className={cn("ml-1.5 text-[12px]", on ? "text-white/60" : "text-[rgba(26,26,26,0.45)]")}>{t.count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
