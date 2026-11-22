/** Lists hosted migrations by default; applies them only with --apply. Never prints credentials. */
import { loadEnvConfig } from "@next/env";
import fs from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../../src/db/schema";
import { seedCatalogue } from "../../src/db/catalogue";
import type { Db } from "../../src/db/create";
async function migrate() {
loadEnvConfig(process.cwd());
const connection = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connection) {
  console.error("Set DATABASE_URL or POSTGRES_URL securely in .env.local before running hosted migrations.");
  process.exit(1);
}
let client: ReturnType<typeof postgres> | undefined;
try {
  client = postgres(connection, { prepare: false, max: 1, max_pipeline: 1, connect_timeout: 10 });
  const dir = path.join(process.cwd(), "supabase", "migrations");
  const files = (await fs.readdir(dir)).filter(f => /^\d+_.*\.sql$/.test(f)).sort();
  const [state] = await client`select to_regclass('public._notia_migrations') as tracker, to_regclass('public.profiles') as profiles`;
  const done = state.tracker ? new Set((await client`select name from public._notia_migrations`).map(row => row.name)) : new Set();
  const pending = files.filter(f => !done.has(f));
  console.info(pending.length ? `Pending: ${pending.join(", ")}` : "All migrations are applied.");
  if (process.argv.includes("--apply")) {
    if (!state.tracker && state.profiles) throw new Error("Existing untracked schema");
    await client.begin(async tx => {
      await tx`select pg_advisory_xact_lock(hashtext('notia-migrations'))`;
      await tx`create table if not exists public._notia_migrations(name text primary key, applied_at timestamptz not null default now())`;
      await tx`alter table public._notia_migrations enable row level security`;
      // Re-read under lock so two deploy operators cannot apply a migration twice.
      const applied = new Set((await tx`select name from public._notia_migrations`).map(row => row.name));
      for (const file of files) {
        if (applied.has(file)) continue;
        const migration = await fs.readFile(path.join(dir, file), "utf8");
        for (const statement of migration.split("--> statement-breakpoint").map(s => s.trim()).filter(Boolean)) await tx.unsafe(statement);
        await tx`insert into public._notia_migrations(name) values (${file})`;
      }
    });
    await seedCatalogue(drizzle(client, { schema }) as unknown as Db);
    console.info("Migrations and catalogue setup completed successfully.");
  } else console.info("Review the pending list. To apply to this database, run npm run db:migrate -- --apply.");
} catch {
  console.error("Migration not completed. Check database access and schema state. If tables were created without this tracker, review and baseline them before applying; do not rerun initial migrations over an existing schema.");
  process.exitCode = 1;
} finally { await client?.end(); }

}
void migrate();
