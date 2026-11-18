import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { ping } from "@/db/create";

export const dynamic = "force-dynamic";

export async function GET() {
  const t0 = Date.now();
  try {
    const db = await getDb();
    await ping(db);
    return NextResponse.json({ ok: true, db: (process.env.DATABASE_URL || process.env.POSTGRES_URL) ? "postgres" : "pglite", ms: Date.now() - t0 });
  } catch {
    return NextResponse.json({ ok: false, error: "Database unavailable. Check configuration and migrations." }, { status: 500 });
  }
}
