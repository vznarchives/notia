"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/auth";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { courseContext, learningEventSchema, saveLearningEvent } from "@/server/connect/events";
export async function revokeConnection(id: string) {
    const user = await requireUser(), db = await getDb();
    const [token] = await db.select().from(t.connectionTokens).where(and(eq(t.connectionTokens.id, id), eq(t.connectionTokens.userId, user.id)));
    if (token)
        await db.update(t.connectionTokens).set({ revokedAt: new Date() }).where(and(eq(t.connectionTokens.userId, user.id), eq(t.connectionTokens.clientId, token.clientId)));
    revalidatePath("/settings/connections");
}
export async function reviewLearningFile(f: FormData) {
    await requireUser();
    try {
        const file = f.get("record");
        if (!(file instanceof File) || file.size > 250000)
            throw new Error("Choose a Notia study-record file under 250 KB.");
        const event = learningEventSchema.parse(JSON.parse(await file.text()));
        const context = await courseContext(await getDb(), (await requireUser()).id, event.courseId);
        const ids = new Set(context.topics.map(t => t.id));
        if ([...event.coverage, ...event.attempts].some(x => !ids.has(x.topicId)))
            throw new Error("The record contains a topic outside this course.");
        return { ok: true as const, event, course: context.courses[0].code };
    }
    catch (e) {
        return { ok: false as const, error: e instanceof Error ? e.message : "Invalid study record" };
    }
}
export async function confirmLearningFile(raw: unknown) { const u = await requireUser(); try {
    const result = await saveLearningEvent(await getDb(), u.id, raw);
    revalidatePath("/", "layout");
    return { ok: true as const, result };
}
catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Could not save record" };
} }
