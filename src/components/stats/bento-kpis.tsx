"use client";

import Link from "next/link";
import { BENTO_CSS } from "./study-bento";

/**
 * KPI tiles in the Study Bento style (same cards, gradients, tick bars),
 * for pages that show a handful of numbers rather than the full dashboard.
 */
export interface BentoTile {
  label: string;
  value: string;
  sub?: string;
  /** 0..1 — draws the tick bar */
  fill?: number | null;
  variant?: "solid" | "glass" | "sage" | "graph" | "sand" | "mauve" | "moss";
  chip?: string;
  span?: 3 | 4 | 6 | 12;
  href?: string;
}

const KT_CSS = `.fpb .kt{grid-column:span var(--span)}
@media (max-width:1023px){.fpb .kt{grid-column:span 6}.fpb .kt.w12{grid-column:span 12}}
@media (max-width:560px){.fpb .kt{grid-column:span 12}}`;

const GR: Record<string, [string, string, string, string]> = {
  sage: ["#c9d3c0", "#435243", "#677866", "#0a110a"],
  graph: ["#9a9aa0", "#36363a", "#505055", "#060608"],
  sand: ["#efdcb4", "#9a7a44", "#b8955e", "#1a1105"],
  mauve: ["#e2c9cf", "#7d5663", "#a17d88", "#1b0c11"],
  moss: ["#b8d6be", "#3d6b4d", "#5c8a69", "#06150c"],
  solid: ["#f3fbd2", "#a9c25a", "#c7da86", "#141a04"],
};

function Card({ href, children, ...rest }: { href?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  if (href)
    return (
      <Link href={href} {...(rest as React.HTMLAttributes<HTMLAnchorElement>)} style={{ ...(rest.style ?? {}), display: "block", color: "inherit", textDecoration: "none" }}>
        {children}
      </Link>
    );
  return <section {...rest}>{children}</section>;
}

function Ticks({ fill, dark }: { fill: number; dark: boolean }) {
  const n = 36;
  return (
    <svg viewBox="0 0 360 22" preserveAspectRatio="none" className="block h-[22px] w-full" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const x = 1 + (i * 358) / (n - 1);
        const on = fill > 0 && i / (n - 1) <= fill;
        return (
          <line
            key={i}
            x1={x}
            x2={x}
            y1={i % 6 === 0 ? 2 : 8}
            y2={20}
            style={{ stroke: on ? (dark ? "#121405" : "var(--tick-on)") : dark ? "rgba(0,0,0,.25)" : "var(--tick-off)" }}
            strokeWidth={1.6}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

export function BentoKpis({ tiles, title }: { tiles: BentoTile[]; title?: string }) {
  return (
    <>
      <style>{BENTO_CSS + KT_CSS}</style>
      <div className="fpb">
        <div className="orbs" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="fpb-c">
          {title && (
            <div className="top">
              <h2>{title}</h2>
            </div>
          )}
          <div className="grid in">
            {tiles.map((t, i) => {
              const v = t.variant ?? "glass";
              const solid = v === "solid";
              const g = GR[v];
              return (
                <Card
                  key={i}
                  href={t.href}
                  className={`card kt ${t.span === 12 ? "w12" : ""} ${v === "glass" ? "glass" : ""}`}
                  style={{ ["--span" as string]: t.span ?? 3, opacity: 1, transform: "none", minHeight: 176, height: "auto" } as React.CSSProperties}
                  aria-label={t.label}
                >
                  {g && (
                    <>
                      <div className="g" style={{ background: `linear-gradient(180deg,${g[0]} 0%,${g[1]} 36%,${g[1]} 74%,${g[2]} 100%)` }} />
                      <div className="core" style={{ background: g[3] }} />
                    </>
                  )}
                  <div className="in-c" style={{ position: "relative", color: solid ? "#121405" : undefined, display: "flex", flexDirection: "column", minHeight: 176 }}>
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <div className="cap" style={solid ? { color: "rgba(0,0,0,.55)" } : undefined}>
                        {t.label}
                      </div>
                      {t.chip && <span className="chip">{t.chip}</span>}
                    </div>
                    <div className="big" style={{ marginTop: 18, fontSize: 40 }}>
                      {t.value}
                    </div>
                    {t.sub && (
                      <div className="muted" style={{ marginTop: 8, color: solid ? "rgba(0,0,0,.6)" : undefined }}>
                        {t.sub}
                      </div>
                    )}
                    {t.fill != null && (
                      <div style={{ marginTop: "auto", paddingTop: 14 }}>
                        <Ticks fill={Math.max(0, Math.min(1, t.fill))} dark={solid} />
                      </div>
                    )}
                  </div>
                  {v !== "glass" && <div className="rim" />}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
