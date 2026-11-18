import { and, eq } from "drizzle-orm";
import { currentUserId } from "@/server/auth";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { readMaterial } from "@/server/materials/import";
export async function GET(_: Request, { params }: {
    params: Promise<{
        id: string;
    }>;
}) {
    const userId = await currentUserId();
    if (!userId)
        return new Response(null, { status: 401 });
    const { id } = await params;
    if (!/^[a-f0-9-]{36}$/.test(id))
        return new Response(null, { status: 404 });
    const [doc] = await (await getDb()).select().from(t.uploadedDocuments).where(and(eq(t.uploadedDocuments.id, id), eq(t.uploadedDocuments.userId, userId)));
    if (!doc?.storagePath)
        return new Response(null, { status: 404 });
    try {
        const data = await readMaterial(userId, doc.storagePath);
        return new Response(new Uint8Array(data), { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(doc.title)}`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
    }
    catch {
        return new Response("Material unavailable", { status: 404 });
    }
}
