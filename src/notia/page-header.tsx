import Link from "next/link";
import { cn } from "@/lib/utils";

/** The template's dark pill button with the white pixel-arrow square (as in "Start Study"). */
export function NxButton({ href, children, className, ...rest }: { href?: string; children: React.ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const inner = children;
  const cls = cn("notia-primary-action inline-flex items-center justify-center text-sm font-medium transition-colors disabled:opacity-60", className);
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
  const cls = cn("notia-secondary-action inline-flex items-center justify-center text-sm font-medium transition-colors disabled:opacity-60", className);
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
export function PageHeader({ eyebrow, title, context, actions, children }: { eyebrow: string; title: string; big?: string; context?: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="notia-page-header">
      {eyebrow.trim().toLowerCase() !== title.trim().toLowerCase() && <p className="notia-page-eyebrow">{eyebrow}</p>}
      <div className="notia-heading-row">
        <div className="notia-heading-copy">
          <h1>{title}</h1>
          {context && <div className="notia-page-description">{context}</div>}
        </div>
        {actions && <div className="notia-page-actions">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

/** One set of page gutters and header spacing for every application route. */
export function NxPage({ header, children }: { big?: string; header: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="nx notia-page">
      <div className="nx-wrap">{header}</div>
      <div className="nx-panel">
        <div className="nx-wrap notia-page-content">{children}</div>
      </div>
    </div>
  );
}

/** Tabs as links (each tab is its own URL, so back/forward and reloads keep the place). */
export function NxTabs({ tabs, active, label }: { tabs: { key: string; label: string; href: string; count?: number }[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="notia-page-tabs">
      <ul className="flex w-max gap-1 rounded-lg border border-stone-200 bg-white p-1">
        {tabs.map((t) => {
          const on = t.key === active;
          return (
            <li key={t.key}>
              <Link
                href={t.href}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={cn("block rounded-md px-4 py-2 text-sm whitespace-nowrap", on ? "bg-[#1a1a1a] text-white" : "text-[rgba(26,26,26,0.7)] hover:bg-[rgb(244,244,244)] hover:text-[#1a1a1a]")}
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
