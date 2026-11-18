import { getDb } from "@/db/client";
import { exchange, rateBudget } from "@/server/connect/oauth";
export async function POST(req: Request) {
    try {
        const body = await req.text();
        if (body.length > 8192)
            throw new Error();
        const db = await getDb();
        await rateBudget(db, "token-exchanges", 500);
        return Response.json(await exchange(db, new URLSearchParams(body)), { headers: { "Cache-Control": "no-store", "Pragma": "no-cache" } });
    }
    catch {
        return Response.json({ error: "invalid_grant" }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
}
