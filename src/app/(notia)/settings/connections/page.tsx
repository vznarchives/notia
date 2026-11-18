import { and, desc, eq, isNull } from "drizzle-orm";
import { requireUser } from "@/server/auth";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { NxPage, PageHeader } from "@/notia/page-header";
import { revokeConnection } from "./actions";
import { RecordImport } from "./record-import";
export const metadata = { title: "ChatGPT connection" };
export default async function Page() {
    const u = await requireUser(), db = await getDb();
    const tokens = await db.select({ id: t.connectionTokens.id, clientId: t.connectionTokens.clientId, createdAt: t.connectionTokens.createdAt }).from(t.connectionTokens).where(and(eq(t.connectionTokens.userId, u.id), isNull(t.connectionTokens.revokedAt))).orderBy(desc(t.connectionTokens.createdAt));
    const events = await db.select({ id: t.learningEvents.id, payload: t.learningEvents.payload, createdAt: t.learningEvents.createdAt }).from(t.learningEvents).where(eq(t.learningEvents.userId, u.id)).orderBy(desc(t.learningEvents.createdAt)).limit(20);
    return <NxPage header={<PageHeader eyebrow="Settings" title="ChatGPT connection" context="Keep studying in your course chats. Save learning to your own Notia account when you choose."/>}><div className="mx-auto max-w-3xl space-y-5"><section className="nx-card space-y-3 p-5"><h2 className="text-lg">Connect your study chats</h2><ol className="list-decimal space-y-2 pl-5"><li>Create a custom MCP app in your ChatGPT account, if that option is available.</li><li>Use <code>{process.env.NOTIA_PUBLIC_URL ? `${process.env.NOTIA_PUBLIC_URL.replace(/\/$/, "")}/api/mcp` : "Your Notia URL followed by /api/mcp"}</code> with OAuth authentication.</li><li>Sign in to Notia and approve learning updates. Connect using the student’s own account.</li><li>Enable Notia in each course chat and ask “Save this lesson to Notia” or “Save this graded mock exam to Notia”.</li></ol><p className="text-sm text-muted-foreground">ChatGPT projects do not sync automatically. Only requested updates are saved. Lesson coverage is separate from evidence-based mastery; mock exams never change official grades.</p><a href="/api/connect/instructions" className="underline">Download instructions for your course projects</a></section><section className="nx-card space-y-3 p-5"><h2 className="text-lg">Authorized connections</h2>{tokens.length ? tokens.filter((x, i, a) => a.findIndex(y => y.clientId === x.clientId) === i).map(x => <form key={x.id} action={revokeConnection.bind(null, x.id)} className="flex items-center justify-between gap-3"><span>ChatGPT · {x.createdAt.toLocaleDateString("en-CA")}</span><button className="rounded-lg border border-border px-3 py-2">Disconnect</button></form>) : <p>No active connections.</p>}</section><RecordImport /><section className="nx-card space-y-3 p-5"><h2 className="text-lg">Recent saved learning</h2>{events.length ? events.map(e => <p key={e.id}>{String((e.payload as {
        title?: string;
    }).title ?? "Learning record")} · {e.createdAt.toLocaleDateString("en-CA")}</p>) : <p>No learning records imported yet.</p>}</section></div></NxPage>;
}
