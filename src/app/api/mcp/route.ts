import { z } from "zod";
import { getDb } from "@/db/client";
import { baseUrl, bearerUser, rateBudget } from "@/server/connect/oauth";
import { courseContext, learningEventSchema, saveLearningEvent } from "@/server/connect/events";
const contextSchema = z.object({ courseId: z.string().uuid().optional() }).strict();
const tools = [
    { name: "notia_course_context", description: "Use before teaching or saving progress: list the student's courses, then get a course's topic IDs. Choose existing IDs, never invent them. Does not read private documents.", inputSchema: z.toJSONSchema(contextSchema), annotations: { readOnlyHint: true, openWorldHint: false } },
    { name: "notia_save_learning", description: "Use only after the student asks to save this lesson or graded mock exam to Notia. Submit one stable eventId UUID per result; reuse it on retries. Include actual submitted answers, correctness and hints for mastery evidence. Reading a lesson alone is coverage, never mastery. Never submit official grades or invent evidence. Save separate events for different courses.", inputSchema: z.toJSONSchema(learningEventSchema), annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
];
const headers = { "Cache-Control": "no-store" };
export async function POST(req: Request) {
    const origin = req.headers.get("origin");
    if (origin && ![baseUrl(), "https://chatgpt.com", "https://chat.openai.com"].includes(origin))
        return new Response("Forbidden origin", { status: 403 });
    const db = await getDb(), userId = await bearerUser(db, req.headers.get("authorization"));
    if (!userId)
        return Response.json({ error: "unauthorized" }, { status: 401, headers: { ...headers, "WWW-Authenticate": `Bearer resource_metadata="${baseUrl()}/.well-known/oauth-protected-resource/api/mcp"` } });
    let id: unknown = null;
    try {
        await rateBudget(db, `mcp:${userId}`, 300);
        const raw = await req.text();
        if (raw.length > 256000)
            return new Response("Request too large", { status: 413 });
        const msg = z.object({ jsonrpc: z.literal("2.0"), id: z.union([z.string(), z.number()]).optional(), method: z.string(), params: z.record(z.string(), z.unknown()).optional() }).parse(JSON.parse(raw));
        id = msg.id;
        if (msg.id === undefined)
            return new Response(null, { status: 202 });
        let result: unknown;
        switch (msg.method) {
            case "initialize": {
                const supported = ["2025-03-26", "2025-06-18", "2025-11-25"];
                const requested = String(msg.params?.protocolVersion ?? "");
                result = { protocolVersion: supported.includes(requested) ? requested : "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "Notia", version: "1.0.0" }, instructions: "Only save learning when the student requests it. Coverage and mastery are separate. Use notia_course_context for exact course/topic IDs. Never infer a correct attempt from reading a lesson." };
                break;
            }
            case "ping":
                result = {};
                break;
            case "tools/list":
                result = { tools };
                break;
            case "tools/call": {
                const name = msg.params?.name, args = msg.params?.arguments ?? {};
                try {
                    const value = name === "notia_course_context" ? await courseContext(db, userId, contextSchema.parse(args).courseId) : name === "notia_save_learning" ? await saveLearningEvent(db, userId, args) : null;
                    if (value === null)
                        throw new Error("Unknown tool");
                    result = { content: [{ type: "text", text: JSON.stringify(value) }] };
                }
                catch (e) {
                    result = { isError: true, content: [{ type: "text", text: e instanceof z.ZodError ? "Invalid input. Check required fields, IDs, dates and marks." : e instanceof Error ? e.message : "Could not save learning." }] };
                }
                break;
            }
            default: return Response.json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } }, { headers });
        }
        return Response.json({ jsonrpc: "2.0", id, result }, { headers });
    }
    catch {
        return Response.json({ jsonrpc: "2.0", id, error: { code: -32600, message: "Invalid request or connection limit reached" } }, { status: 400, headers });
    }
}
export async function GET() { return new Response(null, { status: 405, headers: { Allow: "POST" } }); }
