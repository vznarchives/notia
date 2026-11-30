"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePrefs } from "@/components/prefs-provider";
import { NotiaFooter } from "@/template/notia-footer";
import { NotiaShell } from "./shell";

const NAV = [
  { label:"Home",href:"/" },
  { label:"Courses",href:"/courses" },
  { label:"Study",href:"/ai-study" },
  { label:"Plan",href:"/plan" },
  { label:"Progress",href:"/progress" },
];
const SECONDARY=[{label:"Grades",href:"/grades"},{label:"Plants",href:"/greenhouse"},{label:"Settings",href:"/settings"}];

const isActive = (path: string, href: string) =>
  href === "/" ? path === "/" : href === "/progress" ? ["/progress", "/practice", "/archive"].some((p) => path.startsWith(p)) : href === "/courses" ? path.startsWith("/courses") || path.startsWith("/grades") : href === "/ai-study" ? path.startsWith("/ai-study") || path.startsWith("/focus") : path.startsWith(href);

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
      secondary={SECONDARY.map(n=>({...n,active:path.startsWith(n.href)}))}
      cta={{ label: "Start focus", href: "/focus" }}
      menuOpen={menuOpen}
      onMenu={() => setMenu({ open: !menuOpen, path })}
      footer={<NotiaFooter quiet={prefs.reducedMotion || prefs.focusOverride} />}
    >
      {children}
    </NotiaShell>
  );
}
