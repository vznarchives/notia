"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Archive, BookOpen, CalendarDays, ChartNoAxesColumn, Leaf, LogOut, Settings, Sprout, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/app/actions";
import { ROOMS, roomForPath, type RoomKey } from "@/domain/prefs";
import { usePrefs } from "@/components/prefs-provider";
import { FocusOverrideButton, ModeSwitch } from "@/components/mode-switch";
import { LiquidNavbar } from "@/components/ui/liquid-glass-navbar";

const NAV: { href: string; room: RoomKey; icon: typeof Sun; fx: "glow" | "pop" | "wave" | "spin" | "drop" | "plane" }[] = [
  { href: "/", room: "hall", icon: Sun, fx: "glow" },
  { href: "/plan", room: "desk", icon: CalendarDays, fx: "pop" },
  { href: "/courses", room: "library", icon: BookOpen, fx: "wave" },
  { href: "/grades", room: "observatory", icon: ChartNoAxesColumn, fx: "spin" },
  { href: "/greenhouse", room: "conservatory", icon: Leaf, fx: "drop" },
  { href: "/archive", room: "archive", icon: Archive, fx: "pop" },
  { href: "/progress", room: "record", icon: Sprout, fx: "glow" },
  { href: "/settings", room: "study", icon: Settings, fx: "spin" },
];

function active(path: string, href: string) {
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

/** Phones get the five main sections in the dock; the rest move to the header. */
function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const read = () => setNarrow(mq.matches);
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);
  return narrow;
}

export function AppShell({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { prefs } = usePrefs();
  const dark = useDarkSurface();
  const immersive = prefs.mode === "immersive";
  const focus = path.startsWith("/focus");
  const room = roomForPath(path);
  const narrow = useNarrow();
  const dock = narrow ? NAV.slice(0, 5) : NAV;
  const extra = NAV.slice(5);
  const activeIdx = dock.findIndex((n) => active(path, n.href));
  const section = immersive ? ROOMS[room].name : ROOMS[room].calm;

  return (
    <div className={cn("app-layer min-h-dvh p-0 sm:p-2.5")}>
      {/* Calm background photo (optional): fixed behind the framed canvas */}
      <div className="calm-backdrop" aria-hidden />
      {/* Framed canvas, as on the reference: white page, grey rounded panel */}
      <div className={cn("app-canvas relative min-h-dvh sm:min-h-[calc(100dvh-1.25rem)] sm:rounded-[20px]", immersive ? "bg-transparent" : "bg-canvas")}>
        {!focus && (
          <header className="app-header sticky top-0 z-30 flex items-center justify-between gap-2 px-3 pb-6 pt-3 sm:rounded-t-[20px] sm:px-5 sm:pt-4">
            <div className="glass flex h-11 shrink-0 items-center gap-3 rounded-full bg-card pl-1.5 pr-4 shadow-[0_1px_0_rgb(0_0_0/0.02)]">
              <Link href="/" aria-label="Notia home" className="flex items-center gap-2 pl-1">
                <span className="grid h-8 w-12 place-items-center rounded-full border-[2.5px] border-foreground" aria-hidden>
                  <Leaf className="h-3.5 w-3.5" />
                </span>
                <span className="text-[15px] font-medium tracking-tight max-[380px]:sr-only">Notia</span>
              </Link>
              <span className="mono-label hidden text-muted-foreground sm:inline">{`// ${section}`}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {extra.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-label={immersive ? ROOMS[n.room].name : ROOMS[n.room].calm}
                  aria-current={active(path, n.href) ? "page" : undefined}
                  className={cn("glass grid h-11 w-11 place-items-center rounded-full bg-card sm:hidden", active(path, n.href) && "bg-primary text-primary-foreground")}
                >
                  <n.icon className="h-4 w-4" />
                </Link>
              ))}
              <ModeSwitch compact className="glass bg-card sm:hidden" />
              <ModeSwitch className="glass hidden w-56 bg-card sm:flex" />
              <FocusOverrideButton className="h-11 border-transparent bg-card max-sm:hidden" />
              <form action={signOutAction} className="hidden sm:block">
                <button className="group flex h-11 items-center gap-2.5 rounded-2xl bg-primary py-1.5 pl-1.5 pr-4 text-sm text-primary-foreground" title="Sign out">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-foreground text-primary">
                    <LogOut className="h-3.5 w-3.5" />
                  </span>
                  <span className="max-w-24 truncate">{name}</span>
                </button>
              </form>
            </div>
          </header>
        )}

        <main className={cn("mx-auto w-full max-w-[1240px] px-4 pb-36 pt-8 sm:px-8 md:pt-12", focus && "max-w-3xl pt-6")}>{children}</main>

        {!focus && (
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="pointer-events-auto">
              <LiquidNavbar
                key={dock.length}
                tone={dark || immersive ? "dark" : "light"}
                compact
                sound={prefs.soundEffects && !prefs.focusOverride}
                active={activeIdx < 0 ? 0 : activeIdx}
                onChange={(i) => router.push(dock[i].href)}
                items={dock.map((n) => ({
                  label: immersive ? ROOMS[n.room].name : ROOMS[n.room].calm,
                  icon: <n.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />,
                  fx: n.fx,
                }))}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
