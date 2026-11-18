import { beforeAll, expect, it, vi } from "vitest";
import { sql } from "drizzle-orm";
import { createMemoryDb, type Db } from "@/db/create";
import * as t from "@/db/schema";
import { hash, resource } from "@/server/connect/oauth";
let db: Db;
vi.mock("@/db/client", () => ({ getDb: async () => db }));
import { POST } from "@/app/api/mcp/route";
const token = "test-access-token";
beforeAll(async () => {
    process.env.NOTIA_PUBLIC_URL = "https://notia.example.test";
    db = await createMemoryDb();
    const r = await db.execute(sql `insert into auth.users(email) values ('transport@test.invalid') returning id`);
    const userId = (r as unknown as {
        rows: {
            id: string;
        }[];
    }).rows[0].id;
    await db.insert(t.connectionClients).values({ id: "client", name: "ChatGPT", redirectUris: ["https://chatgpt.com/callback"] });
    await db.insert(t.connectionTokens).values({ userId, clientId: "client", resource: resource(), accessHash: hash(token), refreshHash: hash("refresh"), expiresAt: new Date(Date.now() + 100000), refreshExpiresAt: new Date(Date.now() + 100000) });
});
const request = (method: string, params?: unknown, headers: Record<string, string> = {}, id: number | undefined = 1) => new Request("https://notia.example.test/api/mcp", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}`, ...headers }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }) });
it("requires OAuth and advertises protected-resource discovery", async () => { const r = await POST(request("tools/list", {}, { authorization: "Bearer wrong" })); expect(r.status).toBe(401); expect(r.headers.get("www-authenticate")).toContain("oauth-protected-resource/api/mcp"); });
it("negotiates a supported protocol and declares learning-only tools", async () => { const init = await (await POST(request("initialize", { protocolVersion: "2025-11-25" }))).json(); expect(init.result.protocolVersion).toBe("2025-11-25"); const list = await (await POST(request("tools/list"))).json(); expect(list.result.tools.map((t: {
    name: string;
}) => t.name)).toEqual(["notia_course_context", "notia_save_learning"]); expect(list.result.tools[1].annotations.readOnlyHint).toBe(false); });
it("rejects hostile origins and never exposes an official-grade tool", async () => { expect((await POST(request("tools/list", {}, { origin: "https://attacker.test" }))).status).toBe(403); const result = await (await POST(request("tools/call", { name: "set_official_grade", arguments: { score: 100 } }))).json(); expect(result.result.isError).toBe(true); });
it("accepts notifications without manufacturing an RPC result", async () => { const req = new Request("https://notia.example.test/api/mcp", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) }); expect((await POST(req)).status).toBe(202); });
