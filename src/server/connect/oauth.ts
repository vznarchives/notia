import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
export const secret = () => randomBytes(32).toString("base64url");
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const pkce = (s: string) => createHash("sha256").update(s).digest("base64url");
export function baseUrl() {
    const base = process.env.NOTIA_PUBLIC_URL;
    if (!base)
        throw new Error("Set NOTIA_PUBLIC_URL to the canonical HTTPS Notia URL before connecting ChatGPT.");
    const u = new URL(base);
    if (u.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && u.hostname === "localhost"))
        throw new Error("NOTIA_PUBLIC_URL must use HTTPS");
    return u.origin;
}
export const resource = () => `${baseUrl()}/api/mcp`;
export function validRedirect(value: string) {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.hash || u.username || u.password)
        throw new Error("An HTTPS redirect URI without credentials or fragment is required");
    // This connector is deliberately private to ChatGPT rather than an open OAuth provider.
    if (!["chatgpt.com", "chat.openai.com"].includes(u.hostname))
        throw new Error("Only ChatGPT OAuth callbacks are supported");
    return u.toString();
}
export async function authorizeParams(db: Db, params: URLSearchParams) {
    const clientId = params.get("client_id"), uri = params.get("redirect_uri"), challenge = params.get("code_challenge"), state = params.get("state"), audience = params.get("resource");
    if (params.get("response_type") !== "code" || params.get("code_challenge_method") !== "S256" || !challenge || !/^[A-Za-z0-9_-]{43}$/.test(challenge) || !clientId || !uri || !state || state.length > 2000 || audience !== resource())
        throw new Error("Invalid OAuth request");
    const [client] = await db.select().from(t.connectionClients).where(eq(t.connectionClients.id, clientId));
    if (!client || !client.redirectUris.includes(validRedirect(uri)))
        throw new Error("Unknown client or callback");
    const scope = params.get("scope");
    if (scope && scope !== "learning")
        throw new Error("Unsupported scope");
    return { clientId, uri, challenge, state, resource: audience, name: client.name };
}
export async function issueCode(db: Db, userId: string, params: URLSearchParams) {
    const a = await authorizeParams(db, params), code = secret();
    await db.insert(t.connectionGrants).values({ hash: hash(code), userId, clientId: a.clientId, redirectUri: a.uri, challenge: a.challenge, resource: a.resource, expiresAt: new Date(Date.now() + 5 * 60000) });
    const dest = new URL(a.uri);
    dest.searchParams.set("code", code);
    dest.searchParams.set("state", a.state);
    return dest.toString();
}
export async function exchange(db: Db, f: URLSearchParams) {
    const clientId = f.get("client_id"), aud = f.get("resource");
    if (!clientId || aud !== resource())
        throw new Error("Invalid client or resource");
    return db.transaction(async (tx) => {
        let userId: string;
        if (f.get("grant_type") === "authorization_code") {
            const code = f.get("code") ?? "", verifier = f.get("code_verifier") ?? "";
            if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier))
                throw new Error("Invalid PKCE verifier");
            const [g] = await tx.delete(t.connectionGrants).where(and(eq(t.connectionGrants.hash, hash(code)), eq(t.connectionGrants.clientId, clientId), gt(t.connectionGrants.expiresAt, new Date()))).returning();
            if (!g || g.resource !== aud || g.redirectUri !== f.get("redirect_uri") || g.challenge !== pkce(verifier))
                throw new Error("Invalid or expired authorization code");
            userId = g.userId;
        }
        else if (f.get("grant_type") === "refresh_token") {
            const [old] = await tx.update(t.connectionTokens).set({ revokedAt: new Date() }).where(and(eq(t.connectionTokens.refreshHash, hash(f.get("refresh_token") ?? "")), eq(t.connectionTokens.clientId, clientId), eq(t.connectionTokens.resource, aud), isNull(t.connectionTokens.revokedAt), gt(t.connectionTokens.refreshExpiresAt, new Date()))).returning();
            if (!old)
                throw new Error("Invalid refresh token");
            userId = old.userId;
        }
        else
            throw new Error("Unsupported grant type");
        const access = secret(), refresh = secret();
        await tx.insert(t.connectionTokens).values({ userId, clientId, resource: aud, accessHash: hash(access), refreshHash: hash(refresh), expiresAt: new Date(Date.now() + 3600000), refreshExpiresAt: new Date(Date.now() + 30 * 86400000) });
        return { access_token: access, refresh_token: refresh, token_type: "Bearer", expires_in: 3600, scope: "learning" };
    });
}
export async function bearerUser(db: Db, header: string | null) {
    if (!header?.startsWith("Bearer ") || header.length > 200)
        return null;
    const [token] = await db.select().from(t.connectionTokens).where(and(eq(t.connectionTokens.accessHash, hash(header.slice(7))), eq(t.connectionTokens.resource, resource()), isNull(t.connectionTokens.revokedAt), gt(t.connectionTokens.expiresAt, new Date())));
    return token?.userId ?? null;
}
/** DB-backed hourly budget survives serverless restarts. */
export async function rateBudget(db: Db, key: string, limit: number) {
    const result = await db.execute(sql `insert into connection_rate_limits(key,window_start,hits) values (${key},date_trunc('hour',now()),1) on conflict(key) do update set window_start=date_trunc('hour',now()),hits=case when connection_rate_limits.window_start=date_trunc('hour',now()) then connection_rate_limits.hits+1 else 1 end returning hits`);
    const rows = Array.isArray(result) ? result : (result as unknown as {
        rows: {
            hits: number;
        }[];
    }).rows;
    if (Number((rows[0] as {
        hits: number;
    }).hits) > limit)
        throw new Error("Hourly connection limit reached. Try again later.");
}
