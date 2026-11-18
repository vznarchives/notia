import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { createCourse } from "@/server/syllabus";
import { supabaseStorageConfigured, supabaseStorageClient } from "@/server/auth";
import { expandUploads } from "./extract";
const source = z.string().min(1).max(240);
export const courseDraftSchema = z.object({
    code: z.string().trim().min(1).max(30), title: z.string().trim().min(1).max(200),
    topics: z.array(z.object({ title: z.string().trim().min(1).max(300), source })).max(150),
    assessments: z.array(z.object({ title: z.string().trim().min(1).max(200), date: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/), weight: z.number().min(0).max(100).nullable(), source })).max(50),
}).strict();
export type CourseDraft = z.infer<typeof courseDraftSchema>;
export interface StoredDraft {
    proposal: CourseDraft;
    documents: {
        id: string;
        name: string;
        storagePath: string;
        text: string;
        warning?: string;
    }[];
}
const localRoot = () => path.resolve(process.env.NOTIA_ROOT ?? process.cwd(), ".data", "materials");
export async function storeMaterial(userId: string, key: string, data: Buffer) {
    if (supabaseStorageConfigured()) {
        const sb = await supabaseStorageClient();
        const { error } = await sb.storage.from("course-materials").upload(`${userId}/${key}`, data, { contentType: "application/octet-stream", upsert: false });
        if (error)
            throw new Error("Could not save course material. Check the private course-materials bucket and migration 0006.");
    }
    else {
        const file = path.join(localRoot(), userId, key);
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, data, { mode: 0o600 });
    }
}
export async function readMaterial(userId: string, key: string) {
    if (!/^[a-f0-9-]{36}\/\d+$/.test(key))
        throw new Error("Invalid material path");
    if (supabaseStorageConfigured()) {
        const sb = await supabaseStorageClient();
        const { data, error } = await sb.storage.from("course-materials").download(`${userId}/${key}`);
        if (error || !data)
            throw new Error("Material unavailable");
        return Buffer.from(await data.arrayBuffer());
    }
    return fs.readFile(path.join(localRoot(), userId, key));
}
export async function previewImport(db: Db, userId: string, files: {
    name: string;
    data: Buffer;
}[]) {
    const materials = expandUploads(files), id = randomUUID();
    if (!materials.length)
        throw new Error("No course files found in this upload.");
    let remainingText = 600000;
    for (const m of materials) {
        if (m.text.length > remainingText) {
            m.text = m.text.slice(0, remainingText);
            m.warning = [m.warning, "Text preview shortened to fit the review limit. Consult the original for full coverage."].filter(Boolean).join(" ");
        }
        remainingText -= m.text.length;
    }
    const documents: StoredDraft["documents"] = [];
    for (const [i, m] of materials.entries()) {
        const key = `${id}/${i}`;
        await storeMaterial(userId, key, m.data);
        documents.push({ id: randomUUID(), name: m.name, storagePath: key, text: m.text, warning: m.warning });
    }
    const text = materials.map(x => x.text).join("\n");
    const code = text.match(/\b([A-Z]{3,5})\s?(\d{3,4})\b/)?.slice(1).join("") ?? "";
    const topics: CourseDraft["topics"] = [];
    for (const m of materials) {
        for (const line of m.text.split(/\r?\n/)) {
            const match = line.trim().match(/^(?:#{1,4}\s+|(?:chapter|week|lecture|topic|unit)\s+\d+[\s:.-]+|\d+(?:\.\d+)*[.)]\s+)(.{4,180})$/i);
            if (match && !topics.some(t => t.title.toLowerCase() === match[1].toLowerCase()))
                topics.push({ title: match[1], source: m.name });
            if (topics.length >= 150)
                break;
        }
    }
    let proposal: CourseDraft = { code, title: "", topics, assessments: [] };
    const manifest = materials.find(m => m.name.split("/").pop() === "notia-course.json");
    if (manifest) {
        proposal = courseDraftSchema.parse(JSON.parse(manifest.text));
    }
    const draft: StoredDraft = { proposal, documents };
    await db.insert(t.courseImports).values({ id, userId, draft });
    return { id, ...draft };
}
export async function confirmImport(db: Db, userId: string, id: string, raw: unknown) {
    const proposal = courseDraftSchema.parse(raw);
    if (new Set(proposal.topics.map(t => t.title.toLowerCase())).size !== proposal.topics.length)
        throw new Error("Remove duplicate topic titles before saving.");
    for (const a of proposal.assessments)
        if (a.date && new Date(`${a.date}T12:00:00Z`).toISOString().slice(0, 10) !== a.date)
            throw new Error("Invalid assessment date.");
    if (proposal.assessments.reduce((s, a) => s + (a.weight ?? 0), 0) > 100)
        throw new Error("Assessment weights exceed 100%.");
    return db.transaction(async (tx) => {
        // Lock before applying to make a double click/retry idempotent.
        await tx.execute(sql `select id from course_imports where id=${id} and user_id=${userId} for update`);
        const [batch] = await tx.select().from(t.courseImports).where(and(eq(t.courseImports.id, id), eq(t.courseImports.userId, userId)));
        if (!batch)
            throw new Error("Import not found");
        if (batch.courseId)
            return { courseId: batch.courseId };
        const docs = (batch.draft as StoredDraft).documents;
        for (const item of [...proposal.topics, ...proposal.assessments])
            if (!docs.some(d => d.name === item.source))
                throw new Error("Every item needs a source document from this import.");
        const c = await createCourse(tx as unknown as Db, userId, { code: proposal.code, title: proposal.title });
        for (const d of docs)
            await tx.insert(t.uploadedDocuments).values({ id: d.id, userId, courseId: c.id, title: d.name, sourcePath: d.name, storagePath: d.storagePath, kind: /syllabus|outline/i.test(d.name) ? "outline" : "other" });
        for (const [i, topic] of proposal.topics.entries()) {
            const [row] = await tx.insert(t.syllabusTopics).values({ userId, courseId: c.id, title: topic.title, level: "topic", position: i, status: "confirmed", sourceRef: `${topic.source} · reviewed import`, sourceDocumentId: docs.find(d => d.name === topic.source)!.id }).returning();
            await tx.insert(t.topicCoverage).values({ userId, topicId: row.id, state: "not_started", setBy: "user" });
        }
        const [scheme] = await tx.select().from(t.gradingSchemes).where(eq(t.gradingSchemes.courseId, c.id));
        for (const [i, a] of proposal.assessments.entries()) {
            const key = `imported_${i}`;
            if (a.weight !== null)
                await tx.insert(t.gradeComponents).values({ userId, schemeId: scheme.id, categoryKey: key, name: a.title, weight: a.weight, expectedCount: 1, sourceRef: a.source });
            await tx.insert(t.assessments).values({ userId, courseId: c.id, title: a.title, categoryKey: key, kind: /final/i.test(a.title) ? "final" : /midterm/i.test(a.title) ? "midterm" : "other", dueAt: a.date ? new Date(`${a.date}T12:00:00Z`) : null, dateStatus: a.date ? "confirmed" : "tba", sourceRef: `${a.source} · date-only import; verify exact time` });
        }
        await tx.update(t.courseImports).set({ courseId: c.id, confirmedAt: new Date(), draft: { proposal, documents: docs.map(d => ({ ...d, text: "" })) } }).where(eq(t.courseImports.id, id));
        return { courseId: c.id };
    });
}
