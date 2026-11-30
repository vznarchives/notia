import type { Metadata, Viewport } from "next";
import { DM_Sans, Cormorant_Garamond, Geist_Mono, Inter } from "next/font/google";
import { cookies } from "next/headers";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { normalizePrefs, PREFS_COOKIE, prefsToAttrs, prefsToVars } from "@/domain/prefs";
import "./globals.css";

// Inter for text and display (tight tracking), Geist Mono for labels and numbers.
const body = Inter({ variable: "--font-sans", subsets: ["latin"], weight: ["300", "400", "500", "600"] });
const readable = DM_Sans({ variable: "--font-readable", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
// Engraved serif used only by Immersive mode headings.
const display = Cormorant_Garamond({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  title: { default: "Notia", template: "%s · Notia" },
  description: "A calm academic planner and learning companion, with a greenhouse that grows as you learn.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const theme = (store.get("notia_theme")?.value ?? "system") as "system" | "light" | "dark";
  let raw: unknown = {};
  try {
    raw = JSON.parse(store.get(PREFS_COOKIE)?.value ?? "{}");
  } catch {
    /* malformed cookie → defaults */
  }
  const prefs = normalizePrefs(raw);
  const attrs = prefsToAttrs(prefs, theme);
  return (
    <html
      lang="en"
      {...attrs}
      style={prefsToVars(prefs) as React.CSSProperties}
      className={`${body.variable} ${readable.variable} ${mono.variable} ${display.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
