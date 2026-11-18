import { z } from "zod";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { secret, validRedirect, rateBudget } from "@/server/connect/oauth";
export async function POST(req: Request) {
    try {
        const body = await req.text();
        if (body.length > 8192)
            return Response.json({ error: "invalid_client_metadata" }, { status: 413 });
        const data = z.object({ client_name: z.string().max(100).default("ChatGPT"), redirect_uris: z.array(z.string().max(1000)).min(1).max(5), token_endpoint_auth_method: z.literal("none").optional(), grant_types: z.array(z.enum(["authorization_code", "refresh_token"])).optional(), response_types: z.array(z.literal("code")).optional() }).parse(JSON.parse(body));
        const uris = data.redirect_uris.map(validRedirect), db = await getDb();
        await rateBudget(db, "registrations", 100);
        const id = secret();
        await db.insert(t.connectionClients).values({ id, name: data.client_name, redirectUris: uris });
        return Response.json({ client_id: id, client_name: data.client_name, redirect_uris: uris, token_endpoint_auth_method: "none", grant_types: ["authorization_code", "refresh_token"], response_types: ["code"] }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
    catch {
        return Response.json({ error: "invalid_client_metadata" }, { status: 400 });
    }
}
