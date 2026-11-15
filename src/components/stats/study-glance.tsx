"use client";

import Link from "next/link";
import * as React from "react";
import { usePrefs } from "@/components/prefs-provider";
import { BentoFrame, CardSurface, cx, EASE, Gauge, Pills, smooth, Tile, useCountUp, useGlare, useMounted, useReducedMotion, type BentoSurface } from "@/components/ui/web3-bento";
import type { Glance, GlanceActivity, GlanceCourse } from "@/server/glance";

/**
 * The Dashboard's study bento: the web3 bento's tiles, fed with Notia's own records (focus time,
 * courses, the next exam, grade ranges, attempts, activity). Nothing is simulated: empty data shows
 * an empty state, never a placeholder number. The background (liquid glass or a solid colour) is
 * saved per account.
 */

const ACCENT = "oklch(0.86 0.19 128)";
const ACCENT2 = "oklch(0.74 0.12 300)";
const INK = "oklch(0.24 0.06 135)";
const SURFACES: Record<string, BentoSurface> = { Glass: "glass", Light: "light", Dark: "dark" };
const LABEL: Record<BentoSurface, "Glass" | "Light" | "Dark"> = { glass: "Glass", light: "Light", dark: "Dark" };
const BACKDROP = "/_ext/framerusercontent.com/images/i8M81i0PeB8FDxgPt1GPDik2kA__fe646304.jpg";

const COURSE_FACE: Record<string, { color: string; color2: string; ink: string }> = {
  sage: { color: "oklch(0.88 0.1 140)", color2: "oklch(0.72 0.12 165)", ink: "oklch(0.22 0.05 150)" },
  mauve: { color: "oklch(0.84 0.08 330)", color2: "oklch(0.66 0.12 305)", ink: "oklch(0.2 0.05 310)" },
  gold: { color: "oklch(0.88 0.11 80)", color2: "oklch(0.72 0.14 50)", ink: "oklch(0.24 0.05 50)" },
  forest: { color: "oklch(0.66 0.09 155)", color2: "oklch(0.46 0.08 170)", ink: "oklch(0.97 0.01 150)" },
};

const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m` : `${Math.round(m)} min`);
const dayLabel = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-CA", { month: "short", day: "numeric" });
const pct = (v: number | null, d = 1) => (v == null ? "—" : `${v.toFixed(d)}%`);

export function StudyGlance({ g }: { g: Glance }) {
  const { prefs, set } = usePrefs();
  const surface = prefs.dashBento;
  const reduced = useReducedMotion();

  return (
    <BentoFrame surface={surface} backdrop={BACKDROP}>
      <style>{`@keyframes orbit-pop { 0% { transform: scaleY(0) } 100% { transform: scaleY(1) } }`}</style>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <p className={cx("text-[13px] font-medium", surface === "glass" && "rounded-full bg-white/55 px-3 py-1 backdrop-blur-md")}>Your study at a glance<span className="max-sm:hidden"> · from logged work only</span></p>
        <div className={cx("flex items-center gap-2 text-[12px]", surface === "glass" && "rounded-full bg-white/55 py-0.5 pl-3 pr-0.5 backdrop-blur-md")}>
          <span className="text-muted-foreground">Background</span>
          <Pills label="Background" value={LABEL[surface]} options={["Glass", "Light", "Dark"]} onChange={(v) => set({ dashBento: SURFACES[v] })} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MonthTile g={g} reduced={reduced} />
        <CoursesTile courses={g.courses} reduced={reduced} />
        <TodayTile g={g} />
        <WeeksTile g={g} reduced={reduced} />
        <ByCourseTile g={g} />
        <ExamTile g={g} />
        <GradeRangeTile courses={g.courses} />
        <AttemptsTile g={g} reduced={reduced} />
        <ActivityTile activity={g.activity} />
      </div>
    </BentoFrame>
  );
}

/* Focus time this month, with a bar per day */
function MonthTile({ g, reduced }: { g: Glance; reduced: boolean }) {
  const mounted = useMounted();
  const total = g.daily.reduce((s, d) => s + d.minutes, 0);
  const shown = useCountUp(total, !reduced);
  const max = Math.max(...g.daily.map((d) => d.minutes), 1);
  const [hover, setHover] = React.useState<number | null>(null);
  const studied = g.daily.filter((d) => d.minutes > 0).length;
  return (
    <Tile className="sm:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-start-1">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">Hi, {g.name}</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{g.proof[0] ?? "Here's your study month at a glance."}</p>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-muted-foreground">Focused, last 30 days</p>
          <p className="font-mono text-[34px] font-semibold leading-none tracking-[-0.04em] tabular-nums sm:text-[40px]">{hm(shown)}</p>
          <p className="mt-1.5 font-mono text-[12px] tabular-nums text-muted-foreground">
            {studied} day{studied === 1 ? "" : "s"} studied · {hm(g.week.minutes)} this week
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-1 flex-col">
        <div className="flex flex-1 items-end gap-[3px]" style={{ minHeight: 64 }} onPointerLeave={() => setHover(null)}>
          {g.daily.map((d, i) => {
            const h = d.minutes ? 18 + (d.minutes / max) * 82 : 6;
            return (
              <button
                key={d.day}
                type="button"
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${dayLabel(d.day)}: ${d.minutes} focused minutes`}
                className="relative flex-1 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{
                  height: mounted ? `${h}%` : "6%",
                  background: d.minutes ? ACCENT : "var(--color-muted-foreground)",
                  opacity: d.minutes ? (hover === null ? 0.45 + (d.minutes / max) * 0.55 : hover === i ? 1 : 0.3) : 0.18,
                  transition: `height 900ms ${EASE} ${i * 18}ms, opacity 200ms ease`,
                }}
              />
            );
          })}
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
          <span>{dayLabel(g.daily[0].day)}</span>
          <span className="text-foreground" aria-live="polite">
            {hover !== null ? `${dayLabel(g.daily[hover].day)} · ${g.daily[hover].minutes} min` : total ? "Focused minutes per day" : "No focus sessions logged yet"}
          </span>
          <span>Today</span>
        </div>
      </div>
    </Tile>
  );
}

/* Courses as a fanned card stack */
function CoursesTile({ courses, reduced }: { courses: GlanceCourse[]; reduced: boolean }) {
  const [order, setOrder] = React.useState(() => courses.map((c) => c.id));
  const mounted = useMounted();
  const { glare, handlers } = useGlare(reduced);
  const PEEK = 46;
  const depth = order.length - 1;
  const front = courses.find((c) => c.id === order[order.length - 1]);
  if (!front) return <Tile title="Courses" className="lg:col-start-3 lg:row-start-1"><p className="text-[13px] text-muted-foreground">No courses yet.</p></Tile>;
  return (
    <Tile title={<span>Courses <sup className="font-mono text-[10px]">{courses.length}</sup></span>} className="lg:col-start-3 lg:row-start-1">
      <div className="relative -mx-5 -mb-5 flex flex-1 flex-col justify-end overflow-hidden pt-1" {...handlers}>
        <div className="relative">
          {order.map((id, pos) => {
            const c = courses.find((x) => x.id === id)!;
            const face = COURSE_FACE[c.color] ?? COURSE_FACE.sage;
            const fromFront = order.length - 1 - pos;
            const isFront = fromFront === 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => !isFront && setOrder((o) => [...o.filter((x) => x !== id), id])}
                aria-label={`${c.code}${isFront ? ", shown" : ", bring to front"}`}
                aria-pressed={isFront}
                className="absolute left-1/2 block w-[calc(100%-32px)] max-w-[300px] rounded-[12px] p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{
                  top: (depth - fromFront) * PEEK,
                  zIndex: pos + 1,
                  transform: `translateX(-50%) scale(${1 - fromFront * 0.055}) translateY(${mounted ? 0 : 20}px)`,
                  transformOrigin: "top center",
                  opacity: mounted ? 1 : 0,
                  color: face.ink,
                  boxShadow: "0 -10px 28px -14px oklch(0 0 0 / 0.6)",
                  transition: reduced ? "none" : `top 650ms cubic-bezier(0.34, 1.35, 0.64, 1), transform 650ms cubic-bezier(0.34, 1.35, 0.64, 1), opacity 500ms ease ${pos * 90}ms`,
                  cursor: isFront ? "default" : "pointer",
                }}
              >
                <span className="relative block w-full" style={{ paddingTop: "63.08%" }}>
                  <span className="absolute inset-0 block">
                    <CardSurface color={face.color} color2={face.color2} glare={glare + fromFront * 18} />
                    <span className="relative flex items-center justify-between gap-3 px-4 pt-4">
                      <span className="truncate text-[14px] font-bold tracking-tight">{c.code}</span>
                      <span className="shrink-0 font-mono text-[12px] font-semibold tabular-nums">{c.graded == null ? "no grades yet" : pct(c.graded)}</span>
                    </span>
                    <span className="absolute bottom-3.5 left-4 right-4 truncate text-[12px] font-medium opacity-80">{c.title}</span>
                  </span>
                </span>
              </button>
            );
          })}
          <div aria-hidden className="invisible mx-auto w-[calc(100%-32px)] max-w-[300px] shrink-0" style={{ marginTop: depth * PEEK }}>
            <div style={{ paddingTop: "30%" }} />
          </div>
        </div>
        <div
          className="relative z-10 flex shrink-0 items-end justify-between gap-3 px-5 pb-4"
          style={{ height: 88, background: "color-mix(in oklch, var(--color-card) 80%, transparent)", backdropFilter: "blur(18px) saturate(1.3)", WebkitBackdropFilter: "blur(18px) saturate(1.3)", borderTop: "1px solid color-mix(in oklch, var(--color-foreground) 10%, transparent)" }}
          aria-live="polite"
        >
          <div className="min-w-0">
            <Link href={`/courses/${front.id}`} className="block truncate text-[15px] font-semibold hover:underline">
              {front.code}
            </Link>
            <p className="mt-1 truncate text-[11px] text-muted-foreground">{front.exam ? `${front.exam.title} · ${front.exam.days == null ? "date TBA" : `in ${front.exam.days} days`}` : "No exam scheduled"}</p>
          </div>
          <p className="shrink-0 text-right font-mono text-[12px] tabular-nums">
            <span className="block text-[15px] font-semibold">{pct(front.graded)}</span>
            <span className="text-muted-foreground">graded so far</span>
          </p>
        </div>
      </div>
    </Tile>
  );
}

/* Today's (or this week's) focus time against the daily goal */
function TodayTile({ g }: { g: Glance }) {
  const [span, setSpan] = React.useState<"Today" | "Week">("Today");
  const minutes = span === "Today" ? g.today.minutes : g.week.minutes;
  const goal = span === "Today" ? g.goal : g.goal * 7;
  return (
    <Tile title="Focus time" className="lg:col-start-4 lg:row-start-1" action={<span className="font-mono text-[11px] text-muted-foreground">goal {hm(goal)}</span>}>
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative" style={{ width: 150, height: 86 }}>
          <Gauge t={minutes / Math.max(1, goal)} accent={ACCENT} />
        </div>
        <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums">{hm(minutes)}</p>
        <p className="mt-1 font-mono text-[11px] tabular-nums text-muted-foreground">
          {span === "Today" ? `${g.today.sessions} session${g.today.sessions === 1 ? "" : "s"} today` : "last 7 days"} · {Math.round((minutes / Math.max(1, goal)) * 100)}% of goal
        </p>
      </div>
      <div className="mt-4 flex justify-center">
        <Pills label="Span" value={span} options={["Today", "Week"]} onChange={setSpan} />
      </div>
    </Tile>
  );
}

/* Weekly focus time against the goal pace */
function WeeksTile({ g, reduced }: { g: Glance; reduced: boolean }) {
  const uid = React.useId().replace(/:/g, "");
  const [range, setRange] = React.useState<"4W" | "12W" | "26W">("12W");
  const [hover, setHover] = React.useState<number | null>(null);
  const mounted = useMounted();
  const a = g.weeks.slice(-{ "4W": 4, "12W": 12, "26W": 26 }[range]).map((w) => w.minutes);
  const weeks = g.weeks.slice(-a.length);
  const pace = g.goal * 7;
  const W = 640;
  const H = 220;
  const hi = Math.max(...a, pace) * 1.1;
  const y = (v: number) => H - 16 - (v / (hi || 1)) * (H - 40);
  const pa = a.map((v, i) => [(i / Math.max(1, a.length - 1)) * W, y(v)] as const);
  const la = smooth(pa);
  const idx = hover ?? a.length - 1;
  const avg = a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
  const left = `${(pa[idx][0] / W) * 100}%`;
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(Math.max(0, Math.min(a.length - 1, Math.round(((e.clientX - r.left) / r.width) * (a.length - 1)))));
  };
  return (
    <Tile title="Weekly focus time" className="sm:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-2" action={<Pills label="Chart range" value={range} options={["4W", "12W", "26W"]} onChange={setRange} />}>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
        <div>
          <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <span className="h-[3px] w-4 rounded-full" style={{ background: ACCENT }} aria-hidden />
            Week of {dayLabel(weeks[idx].start)}
          </p>
          <p className="mt-1 font-mono text-[22px] font-semibold tabular-nums">{hm(a[idx])}</p>
        </div>
        <div>
          <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <span className="h-0 w-4 border-t-2 border-dashed border-muted-foreground" aria-hidden />
            Your goal pace
          </p>
          <p className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-muted-foreground">{hm(pace)}</p>
        </div>
        <span className="ml-auto rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums" style={{ background: `color-mix(in oklch, ${ACCENT} 30%, transparent)` }}>
          average {hm(avg)} a week
        </span>
      </div>
      <div className="relative mt-4 flex-1 touch-pan-y" style={{ minHeight: 220 }} onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`Weekly focus time over ${range}: average ${hm(avg)} against a goal pace of ${hm(pace)}`}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id={`${uid}-f`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: ACCENT, stopOpacity: 0.32 }} />
              <stop offset="1" style={{ stopColor: ACCENT, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} vectorEffect="non-scaling-stroke" strokeDasharray="1 5" style={{ stroke: "var(--color-border)" }} />
          ))}
          <path d={`${la} L ${W} ${H} L 0 ${H} Z`} fill={`url(#${uid}-f)`} style={{ opacity: mounted ? 1 : 0, transition: "opacity 900ms ease 400ms" }} />
          <line x1={0} x2={W} y1={y(pace)} y2={y(pace)} strokeWidth={1.5} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--color-muted-foreground)" }} />
          <path key={range} d={la} fill="none" strokeWidth={2.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} style={{ stroke: "oklch(0.62 0.17 135)", strokeDasharray: 1, strokeDashoffset: mounted || reduced ? 0 : 1, transition: reduced ? "none" : `stroke-dashoffset 1300ms ${EASE}` }} />
        </svg>
        <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-border" style={{ left, opacity: hover !== null ? 1 : 0 }} />
        <span aria-hidden className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card" style={{ left, top: `${(pa[idx][1] / H) * 100}%`, background: "oklch(0.62 0.17 135)" }} />
        {!a.some((v) => v > 0) && <p className="absolute inset-x-0 top-1/3 text-center text-[13px] text-muted-foreground">Weekly focus time appears here once you log focus sessions.</p>}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-muted-foreground" aria-hidden>
        <span>{dayLabel(weeks[0].start)}</span>
        <span>{dayLabel(weeks[Math.floor(weeks.length / 2)].start)}</span>
        <span>This week</span>
      </div>
    </Tile>
  );
}

/* Study time per course, last 4 weeks */
function ByCourseTile({ g }: { g: Glance }) {
  const mounted = useMounted();
  const total = g.byCourse.reduce((s, a) => s + a.minutes, 0);
  const colors = [ACCENT, ACCENT2, "oklch(0.78 0.04 280)", "oklch(0.6 0.03 280)", "oklch(0.42 0.02 280)"];
  const [hover, setHover] = React.useState<number | null>(null);
  return (
    <Tile title="By course · last 4 weeks" className="lg:col-start-3 lg:row-start-2">
      <p className="font-mono text-[22px] font-semibold tabular-nums">{hm(total)}</p>
      <div className="mt-4 flex h-9 gap-1" onPointerLeave={() => setHover(null)}>
        {total ? (
          g.byCourse.map((a, i) => (
            <span
              key={a.code}
              onPointerEnter={() => setHover(i)}
              className="rounded-[8px]"
              style={{ flexBasis: mounted ? `${(a.minutes / total) * 100}%` : `${100 / g.byCourse.length}%`, background: colors[i % colors.length], opacity: hover === null || hover === i ? 1 : 0.3, transition: `flex-basis 1000ms ${EASE} ${200 + i * 60}ms, opacity 200ms ease` }}
              aria-hidden
            />
          ))
        ) : (
          <span className="flex-1 rounded-[8px] bg-muted" aria-hidden />
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {g.byCourse.map((a, i) => (
          <li key={a.code} className="flex items-center justify-between gap-2 text-[12px]" onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: colors[i % colors.length] }} aria-hidden />
              {a.code}
            </span>
            <span className="whitespace-nowrap font-mono tabular-nums text-muted-foreground">{total ? `${((a.minutes / total) * 100).toFixed(0)}%` : "—"}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

/* The next exam, on the solid accent tile */
function ExamTile({ g }: { g: Glance }) {
  const e = g.nextExam;
  const last10 = g.daily.slice(-10);
  const max10 = Math.max(...last10.map((d) => d.minutes), 1);
  return (
    <section className="relative flex min-w-0 flex-col overflow-hidden rounded-[26px] p-5 lg:col-start-4 lg:row-span-2 lg:row-start-2" style={{ background: ACCENT, color: INK }}>
      <header className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold opacity-75">Next exam</h3>
        {e && (
          <span className="rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold" style={{ background: "oklch(0.24 0.06 135 / 0.12)" }}>
            {e.course}
          </span>
        )}
      </header>
      {e ? (
        <>
          <p className="mt-5 font-mono text-[52px] font-semibold leading-none tracking-[-0.05em] tabular-nums">
            {e.days ?? "TBA"}
            {e.days != null && <span className="text-[22px]"> days</span>}
          </p>
          <p className="mt-1 text-[12px] font-medium opacity-70">
            {e.title}
            {e.date ? ` · ${e.date}` : " · date to be announced"}
          </p>
          <div className="mt-5 rounded-2xl p-3" style={{ background: "oklch(0.24 0.06 135 / 0.1)" }}>
            <div className="flex items-baseline justify-between text-[12px] font-semibold">
              <span className="opacity-70">Readiness</span>
              <span>{e.readiness}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: "oklch(0.24 0.06 135 / 0.14)" }} role="img" aria-label={`${e.tested} of ${e.topics} topics tested on your own`}>
              <div className="h-full rounded-full" style={{ width: `${(e.tested / Math.max(1, e.topics)) * 100}%`, background: INK }} />
            </div>
          </div>
          <dl className="mt-3 space-y-1.5 text-[12px]">
            {[
              ["Tested on your own", `${e.tested} / ${e.topics}`],
              ["Mastered", `${e.mastered} / ${e.topics}`],
              ["Reviews due", String(e.reviewsDue)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="opacity-70">{k}</dt>
                <dd className="font-mono font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="mt-5 text-[15px] font-medium">No midterm or final scheduled.</p>
      )}
      <div className="mt-auto pt-6">
        <div className="flex h-12 items-end gap-1" aria-hidden>
          {last10.map((d) => (
            <span key={d.day} className="flex-1 rounded-[4px]" style={{ height: d.minutes ? `${18 + (d.minutes / max10) * 82}%` : "8%", background: INK, opacity: d.minutes ? 0.6 : 0.15 }} />
          ))}
        </div>
        <p className="mt-1.5 font-mono text-[10px] opacity-60">Focus time, last 10 days</p>
        {e?.next ? (
          <Link href={e.next.href} className="mt-4 block w-full truncate rounded-2xl px-3 py-3 text-center text-sm font-semibold transition-transform active:scale-[0.98]" style={{ background: INK, color: ACCENT }}>
            {e.next.label}
          </Link>
        ) : (
          <Link href="/focus" className="mt-4 block w-full rounded-2xl py-3 text-center text-sm font-semibold" style={{ background: INK, color: ACCENT }}>
            Start studying
          </Link>
        )}
      </div>
    </section>
  );
}

/* Grade range per course: secured → maximum possible, with the target and the graded-so-far marker */
function GradeRangeTile({ courses }: { courses: GlanceCourse[] }) {
  const withGrades = courses.find((c) => c.graded != null) ?? courses[0];
  const [code, setCode] = React.useState(withGrades?.code ?? "");
  const c = courses.find((x) => x.code === code) ?? withGrades;
  if (!c) return <Tile title="Grade range" className="lg:col-start-3 lg:row-start-3"><p className="text-[13px] text-muted-foreground">No courses yet.</p></Tile>;
  const reach = c.target <= c.max;
  const mark = c.graded ?? c.secured;
  return (
    <Tile
      title="Grade range"
      className="lg:col-start-3 lg:row-start-3"
      action={
        <span className="whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold" style={{ background: `color-mix(in oklch, ${reach ? ACCENT : ACCENT2} 30%, transparent)` }}>
          {c.target}% {reach ? "in reach" : "out of reach"}
        </span>
      }
    >
      <p className="font-mono text-[22px] font-semibold tabular-nums">{c.graded == null ? "Nothing graded" : pct(c.graded)}</p>
      <p className="font-mono text-[11px] text-muted-foreground">{c.graded == null ? "yet" : "graded so far"}{c.projected != null ? ` · forecast ${pct(c.projected)}` : ""}</p>
      <div className="relative mt-6 h-10" role="img" aria-label={`${c.code}: secured ${pct(c.secured)}, maximum possible ${pct(c.max)}, target ${c.target}%`}>
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-muted" />
        <div
          className="absolute top-1/2 h-10 -translate-y-1/2 rounded-[10px]"
          style={{ left: `${c.secured}%`, width: `${Math.max(1, c.max - c.secured)}%`, background: `repeating-linear-gradient(135deg, color-mix(in oklch, ${ACCENT} 40%, transparent) 0 6px, color-mix(in oklch, ${ACCENT} 18%, transparent) 6px 12px)`, boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${ACCENT} 70%, transparent)` }}
        />
        <div className="absolute top-1/2 h-12 w-0 -translate-y-1/2 border-l-2 border-dashed" style={{ left: `${c.target}%`, borderColor: "var(--color-muted-foreground)" }} title={`Target ${c.target}%`} />
        <div className="absolute top-1/2 h-14 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={{ left: `${Math.max(1, Math.min(99, mark))}%`, background: "var(--foreground)" }} />
      </div>
      <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-muted-foreground">
        <span>secured {pct(c.secured, 0)}</span>
        <span>max {pct(c.max, 0)}</span>
      </div>
      <div className="mt-auto flex justify-center pt-4">
        <Pills label="Course" value={c.code} options={courses.map((x) => x.code)} onChange={setCode} />
      </div>
    </Tile>
  );
}

/* The last problems logged */
function AttemptsTile({ g, reduced }: { g: Glance; reduced: boolean }) {
  const n = g.attempts.length;
  const own = g.attempts.filter((a) => a.correct && a.hint === "none").length;
  const helped = g.attempts.filter((a) => a.correct && a.hint !== "none").length;
  const notYet = n - own - helped;
  const last = g.attempts[n - 1];
  return (
    <Tile title="Problems you've tried" className="sm:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-start-4" action={<span className="font-mono text-[11px] text-muted-foreground">last {n}</span>}>
      {n ? (
        <>
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-mono text-[18px] font-semibold">{last.topic}</p>
              <p className="font-mono text-[11px] text-muted-foreground">latest · {last.correct ? (last.hint === "none" ? "on your own" : "with help") : "not yet"}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-1 items-end gap-[3px]" style={{ minHeight: 64 }} aria-hidden>
            {g.attempts.map((a, i) => {
              const isLast = i === n - 1;
              return (
                <span
                  key={a.id}
                  className="flex-1 rounded-[3px]"
                  style={{
                    height: `${[0, 45, 70, 100][a.difficulty] ?? 70}%`,
                    background: a.correct ? ACCENT : ACCENT2,
                    opacity: a.correct && a.hint !== "none" ? 0.45 : 0.9,
                    animation: isLast && !reduced ? "orbit-pop 500ms cubic-bezier(.3,1.5,.6,1)" : undefined,
                    transformOrigin: "bottom",
                  }}
                />
              );
            })}
          </div>
        </>
      ) : (
        <p className="flex flex-1 items-center text-[13px] text-muted-foreground">No problems logged yet. Each one you log in a focus session shows up here, with how you got it.</p>
      )}
      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-3">
        {[
          ["On your own", own],
          ["With help", helped],
          ["Not yet", notYet],
        ].map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[11px] text-muted-foreground">{k}</dt>
            <dd className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  );
}

function KindIcon({ kind }: { kind: GlanceActivity["kind"] }) {
  const p = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (kind === "session") return <svg {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M10 2h4" /></svg>;
  if (kind === "grade") return <svg {...p}><path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6" /></svg>;
  if (kind === "mistake") return <svg {...p}><path d="M12 8v5M12 16h.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>;
  if (kind === "resolved") return <svg {...p}><path d="M20 6 9 17l-5-5" /></svg>;
  if (kind === "growth") return <svg {...p}><path d="M12 20v-8M12 12c0-4 3-7 7-7 0 4-3 7-7 7ZM12 14c0-3-2.5-5-5.5-5 0 3 2.5 5 5.5 5Z" /></svg>;
  return <svg {...p}><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" /></svg>;
}

/* Recent study activity */
function ActivityTile({ activity }: { activity: GlanceActivity[] }) {
  const mounted = useMounted();
  return (
    <Tile title="Recent activity" className="sm:col-span-2 lg:col-span-2 lg:col-start-3 lg:row-start-4">
      {activity.length ? (
        <ul className="-mx-2 -my-1">
          {activity.slice(0, 4).map((a, i) => (
            <li
              key={a.id}
              className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-muted/50"
              style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(6px)", transition: `opacity 500ms ease ${300 + i * 70}ms, transform 500ms ${EASE} ${300 + i * 70}ms` }}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground">
                <KindIcon kind={a.kind} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{a.title}</p>
                <p className="truncate text-[11px] text-muted-foreground">{a.detail}</p>
              </div>
              <p className="shrink-0 font-mono text-[11px] text-muted-foreground">{a.ago}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted-foreground">Nothing yet. Focus sessions, grades, mistakes and plant growth show up here as they happen.</p>
      )}
    </Tile>
  );
}
