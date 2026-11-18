"use server";
import { requireUser } from "@/server/auth";
import { getDb } from "@/db/client";
import { previewImport, confirmImport } from "@/server/materials/import";
import { MAX_UPLOAD } from "@/server/materials/extract";
import { revalidatePath } from "next/cache";
export async function previewMaterials(form: FormData) {
    const user = await requireUser();
    try {
        const files = form.getAll("files").filter((v): v is File => v instanceof File);
        if (files.length > 50 || files.reduce((s, f) => s + f.size, 0) > MAX_UPLOAD)
            throw new Error("Choose at most 50 files totalling 3.5 MB.");
        const result = await previewImport(await getDb(), user.id, await Promise.all(files.map(async (f) => ({ name: f.name, data: Buffer.from(await f.arrayBuffer()) }))));
        return { ok: true as const, result };
    }
    catch (e) {
        return { ok: false as const, error: e instanceof Error ? e.message : "Import failed" };
    }
}
export async function saveMaterials(id: string, proposal: unknown) {
    const user = await requireUser();
    try {
        const result = await confirmImport(await getDb(), user.id, id, proposal);
        revalidatePath("/", "layout");
        return { ok: true as const, result };
    }
    catch (e) {
        return { ok: false as const, error: e instanceof Error ? e.message : "Could not save course" };
    }
}
