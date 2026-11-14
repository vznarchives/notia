import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { ping } from "@/db/create";

export const dynamic = "force-dynamic";

export async function GET() {
  const t0 = Date.now();
  try {
    const db = await getDb();
    await ping(db);
    return NextResponse.json({ ok: true, db: process.env.DATABASE_URL ? "postgres" : "pglite", ms: Date.now() - t0 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
