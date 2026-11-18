import { beforeAll, describe, expect, it, vi } from "vitest";
import { eq, sql } from "drizzle-orm";
import { createMemoryDb, type Db } from "@/db/create";
import * as t from "@/db/schema";
import { createCourse, addTopic } from "@/server/syllabus";
import { courseContext, saveLearningEvent } from "@/server/connect/events";
import { authorizeParams, exchange, hash, issueCode, pkce, resource, bearerUser, validRedirect, rateBudget } from "@/server/connect/oauth";
import { expandUploads, unzip, extract } from "@/server/materials/extract";
import { confirmImport, previewImport, readMaterial } from "@/server/materials/import";
vi.mock("@/server/auth", () => ({ supabaseStorageConfigured: () => false, supabaseStorageClient: () => { throw new Error("Not used in tests"); } }));
let db: Db, userId: string, other: string, courseId: string, topicId: string, otherTopic: string;
beforeAll(async () => {
    process.env.NOTIA_PUBLIC_URL = "https://notia.example.test";
    db = await createMemoryDb();
    const a = await db.execute(sql `insert into auth.users(email) values ('student@test.invalid') returning id`);
    userId = (a as unknown as {
        rows: {
            id: string;
        }[];
    }).rows[0].id;
    const b = await db.execute(sql `insert into auth.users(email) values ('other@test.invalid') returning id`);
    other = (b as unknown as {
        rows: {
            id: string;
        }[];
    }).rows[0].id;
    courseId = (await createCourse(db, userId, { code: "PHYS204", title: "Mechanics" })).id;
    topicId = (await addTopic(db, userId, { courseId, parentId: null, level: "topic", title: "Newton's laws" })).id;
    const otherCourse = (await createCourse(db, other, { code: "MATH203", title: "Calculus" })).id;
    otherTopic = (await addTopic(db, other, { courseId: otherCourse, parentId: null, level: "topic", title: "Derivatives" })).id;
});
const event = () => ({ eventId: crypto.randomUUID(), courseId, kind: "lesson", title: "Forces lesson", occurredAt: new Date().toISOString(), source: "PHYS204 study chat", coverage: [{ topicId, state: "learning" }], attempts: [] });
describe("Learning sync boundaries", () => {
    it("lists only the authenticated student's courses", async () => { expect((await courseContext(db, userId)).courses.every(c => c.id === courseId)).toBe(true); await expect(courseContext(db, other, courseId)).rejects.toThrow(); });
    it("records a lesson without inventing mastery evidence", async () => { await saveLearningEvent(db, userId, event()); expect(await db.select().from(t.questionAttempts).where(eq(t.questionAttempts.userId, userId))).toHaveLength(0); const [coverage] = await db.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId, topicId)); expect(coverage.state).toBe("learning"); });
    it("rejects a topic owned by another student and rolls back", async () => { const e = event(); e.coverage = [{ topicId: otherTopic, state: "learning" }]; await expect(saveLearningEvent(db, userId, e)).rejects.toThrow(); expect(await db.select().from(t.learningEvents).where(eq(t.learningEvents.eventKey, e.eventId))).toHaveLength(0); });
    it("saves a mock once, keeps evidence, and leaves official grades untouched", async () => {
        const e = { ...event(), kind: "mock_exam", exam: { marks: 8, totalMarks: 10, difficulty: 2 }, attempts: [{ topicId, question: "Find net force for a 2kg mass accelerating at 3m/s²", studentAnswer: "6 N", correctAnswer: "6 N", correct: true, difficulty: 2, hintLevel: "none" }] };
        const a = await saveLearningEvent(db, userId, e), b = await saveLearningEvent(db, userId, e);
        expect(a.duplicate).toBe(false);
        expect(b.duplicate).toBe(true);
        expect(await db.select().from(t.practiceExams).where(eq(t.practiceExams.userId, userId))).toHaveLength(1);
        expect(await db.select().from(t.questionAttempts).where(eq(t.questionAttempts.userId, userId))).toHaveLength(1);
        expect(await db.select().from(t.assessmentResults).where(eq(t.assessmentResults.userId, userId))).toHaveLength(0);
        await expect(saveLearningEvent(db, userId, { ...e, title: "Changed" })).rejects.toThrow("different results");
    });
    it("rejects inflated marks and future timestamps", async () => { await expect(saveLearningEvent(db, userId, { ...event(), kind: "mock_exam", exam: { marks: 11, totalMarks: 10 } })).rejects.toThrow(); await expect(saveLearningEvent(db, userId, { ...event(), occurredAt: "2099-01-01T00:00:00Z" })).rejects.toThrow(); });
});
describe("OAuth authorization", () => {
    const clientId = "test-chatgpt", redirectUri = "https://chatgpt.com/connector_platform/oauth_redirect";
    const verifier = "a".repeat(48);
    const params = () => new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", code_challenge_method: "S256", code_challenge: pkce(verifier), state: "browser-state", resource: resource(), scope: "learning" });
    beforeAll(async () => { await db.insert(t.connectionClients).values({ id: clientId, name: "ChatGPT", redirectUris: [redirectUri] }); });
    it("rejects callbacks outside ChatGPT and wrong resource audiences", async () => { expect(() => validRedirect("https://attacker.test/callback")).toThrow(); const p = params(); p.set("resource", "https://attacker.test"); await expect(authorizeParams(db, p)).rejects.toThrow(); });
    it("binds codes to PKCE, issues only hashed tokens, and prevents code replay", async () => {
        const dest = new URL(await issueCode(db, userId, params())), code = dest.searchParams.get("code")!;
        const f = new URLSearchParams({ grant_type: "authorization_code", client_id: clientId, resource: resource(), redirect_uri: redirectUri, code, code_verifier: verifier });
        const wrong = new URLSearchParams(f);
        wrong.set("code_verifier", "b".repeat(48));
        await expect(exchange(db, wrong)).rejects.toThrow();
        const tokens = await exchange(db, f);
        expect(await bearerUser(db, `Bearer ${tokens.access_token}`)).toBe(userId);
        await expect(exchange(db, f)).rejects.toThrow();
        const [stored] = await db.select().from(t.connectionTokens).where(eq(t.connectionTokens.accessHash, hash(tokens.access_token)));
        expect(stored.accessHash).not.toBe(tokens.access_token);
        const refreshed = await exchange(db, new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, resource: resource(), refresh_token: tokens.refresh_token }));
        expect(await bearerUser(db, `Bearer ${tokens.access_token}`)).toBeNull();
        expect(await bearerUser(db, `Bearer ${refreshed.access_token}`)).toBe(userId);
        await db.update(t.connectionTokens).set({ revokedAt: new Date() }).where(eq(t.connectionTokens.userId, userId));
        expect(await bearerUser(db, `Bearer ${refreshed.access_token}`)).toBeNull();
    });
    it("enforces a database-backed rate budget", async () => { await rateBudget(db, "test", 1); await expect(rateBudget(db, "test", 1)).rejects.toThrow("limit"); });
});
describe("Course imports", () => {
    it("rejects corrupt ZIPs, unsafe filenames and oversize uploads", () => { expect(() => unzip(Buffer.from("broken"))).toThrow(); expect(() => expandUploads([{ name: "../syllabus.txt", data: Buffer.from("x") }])).toThrow(); expect(() => expandUploads([{ name: "large.txt", data: Buffer.alloc(3500001) }])).toThrow(); });
    it("keeps unsupported source files and flags incomplete PDF previews", () => { const d = extract("scanned.pdf", Buffer.from("%PDF-1.7\n/Encrypt")); expect(d.warning).toContain("partial"); expect(d.text).toBe(""); expect(d.data.length).toBeGreaterThan(0); });
    it("creates only reviewed topics and assessments, once, with source references", async () => {
        const id = crypto.randomUUID(), docId = crypto.randomUUID();
        const proposal = { code: "MATH205", title: "Integral calculus", topics: [{ title: "Integration by parts", source: "outline.md" }], assessments: [{ title: "Final", date: "2027-04-20", weight: 60, source: "outline.md" }] };
        await db.insert(t.courseImports).values({ id, userId, draft: { proposal, documents: [{ id: docId, name: "outline.md", storagePath: `${id}/0`, text: "## Integration by parts" }] } });
        await expect(confirmImport(db, other, id, proposal)).rejects.toThrow();
        const a = await confirmImport(db, userId, id, proposal), b = await confirmImport(db, userId, id, proposal);
        expect(a).toEqual(b);
        const topics = await db.select().from(t.syllabusTopics).where(eq(t.syllabusTopics.courseId, a.courseId));
        expect(topics).toHaveLength(1);
        expect(topics[0].sourceDocumentId).toBe(docId);
        const [assessment] = await db.select().from(t.assessments).where(eq(t.assessments.courseId, a.courseId));
        expect(assessment.dateStatus).toBe("confirmed");
        expect(await db.select().from(t.topicMastery).where(eq(t.topicMastery.topicId, topics[0].id))).toHaveLength(0);
    });
    it("rejects grading weights over 100 and unknown sources", async () => { await expect(confirmImport(db, userId, crypto.randomUUID(), { code: "ENGR213", title: "ODE", topics: [], assessments: [{ title: "A", date: "", weight: 60, source: "x" }, { title: "B", date: "", weight: 60, source: "x" }] })).rejects.toThrow("100"); });
});
/** A real stored-entry archive exercises central-directory parsing and CRC checking. */
function storedZip(name: string, content: string) {
    const data = Buffer.from(content), filename = Buffer.from(name);
    let crc = 0xffffffff;
    for (const b of data) {
        crc ^= b;
        for (let i = 0; i < 8; i++)
            crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    crc = (crc ^ 0xffffffff) >>> 0;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(filename.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(filename.length, 28);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(1, 8);
    end.writeUInt16LE(1, 10);
    end.writeUInt32LE(central.length + filename.length, 12);
    end.writeUInt32LE(local.length + filename.length + data.length, 16);
    return Buffer.concat([local, filename, data, central, filename, end]);
}
it("extracts a valid ZIP and a Word document; rejects a modified payload", () => {
    const zip = storedZip("outline.md", "# Mechanics\n1. Forces");
    const files = expandUploads([{ name: "course.zip", data: zip }]);
    expect(files[0].text).toContain("Forces");
    const broken = Buffer.from(zip);
    broken[30 + Buffer.byteLength("outline.md")] = 65;
    expect(() => unzip(broken)).toThrow("Corrupt");
    const docx = storedZip("word/document.xml", "<w:p><w:r><w:t>Newton &amp; forces</w:t></w:r></w:p>");
    expect(extract("notes.docx", docx).text).toContain("Newton & forces");
    expect(() => expandUploads([{ name: ".env", data: Buffer.from("secret") }])).toThrow("credentials");
});
it("database policies hide OAuth tokens and other students' import batches", async () => {
    const batchId = crypto.randomUUID();
    await db.insert(t.courseImports).values({ id: batchId, userId: other, draft: { proposal: {}, documents: [] } });
    await db.transaction(async (tx) => {
        await tx.execute(sql `set local role authenticated`);
        await tx.execute(sql `select set_config('request.jwt.claim.sub',${userId},true)`);
        expect(await tx.select().from(t.connectionTokens)).toHaveLength(0);
        expect(await tx.select().from(t.courseImports).where(eq(t.courseImports.id, batchId))).toHaveLength(0);
    });
});


it("previews a course pack and keeps its original private file intact", async () => {
    const fs = await import("node:fs/promises");
    const os = await import("node:os");
    const path = await import("node:path");
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "notia-import-test-"));
    const previous = process.env.NOTIA_ROOT;
    process.env.NOTIA_ROOT = root;
    try {
        const data = Buffer.from("PHYS204 Mechanics\n1. Forces\n2. Momentum");
        const draft = await previewImport(db, userId, [{ name: "outline.md", data }]);
        expect(draft.proposal.code).toBe("PHYS204");
        expect(draft.proposal.topics.map(t => t.title)).toEqual(["Forces", "Momentum"]);
        expect(await readMaterial(userId, draft.documents[0].storagePath)).toEqual(data);
        await expect(readMaterial(other, draft.documents[0].storagePath)).rejects.toThrow();
        expect((await db.select().from(t.courseImports).where(eq(t.courseImports.id, draft.id)))[0].confirmedAt).toBeNull();
    } finally {
        if (previous === undefined) delete process.env.NOTIA_ROOT; else process.env.NOTIA_ROOT = previous;
        await fs.rm(root, { recursive: true, force: true });
    }
});
