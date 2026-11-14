"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, CalendarDays, ChartNoAxesColumn, ChevronsRight, Leaf, LogOut, Settings, Sprout, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/app/actions";
import { ROOMS, roomForPath, type RoomKey } from "@/domain/prefs";
import { usePrefs } from "@/components/prefs-provider";
import { FocusOverrideButton, ModeSwitch } from "@/components/mode-switch";
import { LiquidNavbar } from "@/components/ui/liquid-glass-navbar";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";

type Fx = "glow" | "pop" | "wave" | "spin" | "drop" | "plane";
/** The seven main areas, in the order of the brief. Practice exams and the mistake journal live under Learning Progress. */
const NAV: { href: string; room: RoomKey; icon: typeof Sun; fx: Fx }[] = [
  { href: "/", room: "hall", icon: Sun, fx: "glow" },
  { href: "/courses", room: "library", icon: BookOpen, fx: "wave" },
  { href: "/plan", room: "desk", icon: CalendarDays, fx: "pop" },
  { href: "/progress", room: "record", icon: Sprout, fx: "glow" },
  { href: "/grades", room: "observatory", icon: ChartNoAxesColumn, fx: "spin" },
  { href: "/greenhouse", room: "conservatory", icon: Leaf, fx: "drop" },
  { href: "/settings", room: "study", icon: Settings, fx: "spin" },
];

function active(path: string, href: string) {
  if (href === "/progress") return ["/progress", "/archive", "/practice"].some((p) => path === p || path.startsWith(`${p}/`));
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}

/** Navbar tone follows the actual surface: light glass on the light canvas, dark glass otherwise. */
function useDarkSurface() {
  const { prefs, theme } = usePrefs();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, [prefs.mode, theme]);
  return dark;
}

/** Desktop shows the template's top navigation pill with labels; smaller screens get the bottom dock. */
function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1180px)");
    const read = () => setWide(mq.matches);
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);
  return wide;
}

/** The template's logo mark: a bold rounded oval. */
function Mark() {
  return <span className="block h-[22px] w-[40px] rounded-full border-[3px] border-current" aria-hidden />;
}

export function AppShell({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { prefs } = usePrefs();
  const dark = useDarkSurface();
  const wide = useWide();
  const immersive = prefs.mode === "immersive";
  const focus = path.startsWith("/focus");
  const label = (n: (typeof NAV)[number]) => (immersive ? ROOMS[n.room].name : ROOMS[n.room].calm);
  // Phones and tablets: five main areas in the dock, Conservatory and Settings as header icons.
  const dock = wide ? NAV : NAV.slice(0, 5);
  const extra = wide ? [] : NAV.slice(5);
  const activeIdx = dock.findIndex((n) => active(path, n.href));
  const quiet = prefs.reducedMotion || prefs.focusOverride;
  // Canvas text can't read CSS variables, so resolve the page's real (next/font) family names once on the client.
  const [fonts] = useState(() => {
    const fallback = { sans: "Inter, Helvetica Neue, Arial, sans-serif", mono: "ui-monospace, Menlo, monospace" };
    if (typeof window === "undefined") return fallback;
    const cs = getComputedStyle(document.documentElement);
    const sans = cs.getPropertyValue("--font-sans").trim();
    const mono = cs.getPropertyValue("--font-mono").trim();
    return sans ? { sans: `${sans}, Helvetica Neue, Arial, sans-serif`, mono: `${mono || "ui-monospace"}, Menlo, monospace` } : fallback;
  });

  const nav = (
    <LiquidNavbar
      key={`${dock.length}-${wide}`}
      tone={dark || immersive ? "dark" : "light"}
      compact={!wide}
      sound={prefs.soundEffects && !prefs.focusOverride}
      active={activeIdx < 0 ? 0 : activeIdx}
      onChange={(i) => router.push(dock[i].href)}
      items={dock.map((n) => ({ label: label(n), icon: <n.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />, fx: n.fx }))}
    />
  );

  return (
    <div className="app-layer min-h-dvh p-0 sm:p-2.5">
      {/* Optional calm background photo (off by default: the template is a plain white page) */}
      <div className="calm-backdrop" aria-hidden />
      {/* Framed canvas, as on the template: white page, light grey rounded panel */}
      <div className={cn("app-canvas relative flex min-h-dvh flex-col sm:min-h-[calc(100dvh-1.25rem)] sm:rounded-[20px]", immersive ? "bg-transparent" : "bg-canvas")}>
        {!focus && (
          <header className="app-header sticky top-0 z-30 flex items-center justify-between gap-2 px-3 pb-4 pt-3 sm:rounded-t-[20px] sm:px-5 sm:pt-[30px] lg:px-[30px]">
            <div className="flex min-w-0 items-center gap-2">
              <Link href="/" aria-label="Notia, dashboard" className="glass flex h-11 shrink-0 items-center gap-2.5 rounded-full bg-card px-3.5 text-foreground">
                <Mark />
                <span className="text-[15px] font-medium tracking-tight max-[380px]:sr-only">Notia</span>
              </Link>
              {wide && nav}
            </div>
            <div className="flex items-center gap-1.5">
              {extra.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-label={label(n)}
                  aria-current={active(path, n.href) ? "page" : undefined}
                  className={cn("glass grid h-11 w-11 place-items-center rounded-full bg-card", active(path, n.href) && "bg-primary text-primary-foreground")}
                >
                  <n.icon className="h-4 w-4" />
                </Link>
              ))}
              {/* Calm/Immersive lives in Settings (and Alt+M) on wide screens, where the nav pill needs the room */}
              {!wide && <ModeSwitch compact className="glass bg-card max-sm:hidden" />}
              <FocusOverrideButton className="h-11 border-transparent bg-card" />
              {/* The template's dark "Hire Team" button, repurposed as the one primary action: start studying */}
              <Link href="/focus" className="flex h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[10px] bg-primary py-1.5 pl-1.5 pr-4 text-sm text-primary-foreground transition-opacity hover:opacity-90 max-sm:hidden">
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-primary-foreground text-primary">
                  <ChevronsRight className="h-4 w-4" />
                </span>
                Start Study
              </Link>
              <form action={signOutAction}>
                <button className="glass grid h-11 w-11 place-items-center rounded-full bg-card text-muted-foreground hover:text-foreground" title={`Sign out (${name})`} aria-label={`Sign out ${name}`}>
                  <LogOut className="h-4 w-4" />
                </button>
              </form>
            </div>
          </header>
        )}

        <main className={cn("mx-auto w-full max-w-[1240px] flex-1 px-4 pb-16 pt-6 sm:px-8 md:pt-10", focus && "max-w-3xl pt-6")}>{children}</main>

        {!focus && (
          <footer className={cn("w-full overflow-hidden sm:rounded-b-[20px]", !wide && "pb-24")}>
            <HalftoneWordmarkFooter
              wordmark="notia"
              label="Notia"
              meta="A calm study companion for Nadia · Concordia Engineering"
              height="540px"
              crop={0.22}
              grain={0.25}
              interactive={!quiet}
              fontFamily={fonts.sans}
              monoFamily="var(--font-mono), ui-monospace, Menlo, monospace"
              palette={dark || immersive ? { background: "#161616", ink: "#ededed", warm: "#a9c3a3" } : { background: "#f0f0f0", ink: "#1a1a1a", warm: "#3f5a45" }}
              columns={[
                { title: "Study", links: [{ label: "Dashboard", href: "/" }, { label: "Study Plan", href: "/plan" }, { label: "Focus session", href: "/focus" }] },
                { title: "Learn", links: [{ label: "My Courses", href: "/courses" }, { label: "Learning Progress", href: "/progress" }, { label: "Practice exams", href: "/practice" }, { label: "Mistake journal", href: "/archive" }] },
                { title: "Notia", links: [{ label: "Grades", href: "/grades" }, { label: "Conservatory", href: "/greenhouse" }, { label: "Settings", href: "/settings" }] },
              ]}
            />
          </footer>
        )}

        {!focus && !wide && (
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="pointer-events-auto">{nav}</div>
          </div>
        )}
      </div>
    </div>
  );
}
