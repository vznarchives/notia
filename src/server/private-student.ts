import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Db } from "@/db/create";

function rows<T>(result: unknown): T[] {
  return Array.isArray(result) ? result : (result as { rows: T[] }).rows;
}
/** Reuse the sole existing profile; never guess between multiple students or erase their records. */
export async function privateStudentId(db: Db): Promise<string> {
  return db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('notia-private-student'))`);
    const existing = rows<{ profile_id: string }>(await tx.execute(sql`select profile_id from private_student where singleton = true`));
    if (existing[0]) return existing[0].profile_id;
    const profiles = rows<{ id: string }>(await tx.execute(sql`select id from profiles order by created_at limit 2`));
    if (profiles.length > 1) throw new Error("Select the private study profile in the database before signing in. Existing records have been preserved.");
    const id = profiles[0]?.id ?? randomUUID();
    if (!profiles.length) await tx.execute(sql`insert into profiles(id,display_name,email) values (${id},'Student','')`);
    await tx.execute(sql`insert into private_student(singleton,profile_id) values(true,${id})`);
    return id;
  });
}
