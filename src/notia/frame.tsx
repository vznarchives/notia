"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePrefs } from "@/components/prefs-provider";
import { NotiaFooter } from "@/template/notia-footer";
import { NotiaShell } from "./shell";

/** Labels with a short form for tablet widths, where seven full labels would run under "Start Study". */
const label = (long: string, short?: string) =>
  short ? (
    <>
      <span className="nl-long">{long}</span>
      <span className="nl-short" aria-hidden>
        {short}
      </span>
    </>
  ) : (
    long
  );
const NAV = [
  { label: label("Dashboard", "Home"), href: "/" },
  { label: label("My Courses", "Courses"), href: "/courses" },
  { label: label("Study Plan", "Plan"), href: "/plan" },
  { label: label("Learning Progress", "Progress"), href: "/progress" },
  { label: "Grades", href: "/grades" },
  { label: label("Conservatory", "Plants"), href: "/greenhouse" },
  { label: "Settings", href: "/settings" },
];

const isActive = (path: string, href: string) =>
  href === "/" ? path === "/" : href === "/progress" ? ["/progress", "/practice", "/archive"].some((p) => path.startsWith(p)) : path.startsWith(href);

/** The template's page frame with Notia's navigation and the halftone Notia footer. */
export function NotiaFrame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { prefs } = usePrefs();
  const [menu, setMenu] = useState<{ open: boolean; path: string }>({ open: false, path });
  const menuOpen = menu.open && menu.path === path; // navigating closes the phone menu
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu({ open: false, path });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, path]);
  return (
    <NotiaShell
      nav={NAV.map((n) => ({ ...n, active: isActive(path, n.href) }))}
      cta={{ label: <span className="nl-cta">Start Study</span>, href: "/focus" }}
      menuOpen={menuOpen}
      onMenu={() => setMenu({ open: !menuOpen, path })}
      footer={<NotiaFooter quiet={prefs.reducedMotion || prefs.focusOverride} />}
    >
      {children}
    </NotiaShell>
  );
}
