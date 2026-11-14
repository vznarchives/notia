"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePrefs } from "@/components/prefs-provider";
import { NotiaFooter } from "@/template/notia-footer";
import { NotiaShell } from "./shell";

const NAV = [
  { label: "Dashboard", href: "/" },
  { label: "My Courses", href: "/courses" },
  { label: "Study Plan", href: "/plan" },
  { label: "Learning Progress", href: "/progress" },
  { label: "Grades", href: "/grades" },
  { label: "Conservatory", href: "/greenhouse" },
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
      cta={{ label: "Start Study", href: "/focus" }}
      menuOpen={menuOpen}
      onMenu={() => setMenu({ open: !menuOpen, path })}
      footer={<NotiaFooter quiet={prefs.reducedMotion || prefs.focusOverride} />}
    >
      {children}
    </NotiaShell>
  );
}
