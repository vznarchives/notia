import fs from "node:fs";
import path from "node:path";
import { AppShell } from "@/components/app-shell";
import { FloatingTools } from "@/components/floating-tools";
import { RoomBackdrop } from "@/components/immersive/room-backdrop";
import { ModeChooser } from "@/components/mode-chooser";
import { PrefsProvider } from "@/components/prefs-provider";
import { normalizePrefs } from "@/domain/prefs";
import { requireUser } from "@/server/auth";

export const dynamic = "force-dynamic";

/** Rooms that have a painted backdrop in /public/rooms (otherwise the vector scene is used). */
function paintedRooms() {
  try {
    return fs
      .readdirSync(path.join(process.cwd(), "public", "rooms"))
      .filter((f) => f.endsWith(".jpg"))
      .map((f) => f.replace(/\.jpg$/, ""));
  } catch {
    return [];
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const prefs = normalizePrefs({ ...user.uiPrefs, reducedMotion: (user.uiPrefs as { reducedMotion?: boolean }).reducedMotion ?? user.reducedMotion });
  return (
    <PrefsProvider initial={prefs} initialTheme={user.theme as "system" | "light" | "dark"}>
      <RoomBackdrop paintings={paintedRooms()} />
      <AppShell name={user.displayName}>{children}</AppShell>
      <FloatingTools />
      <ModeChooser />
    </PrefsProvider>
  );
}
