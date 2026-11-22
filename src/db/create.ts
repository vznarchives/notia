import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { seedCatalogue } from "./catalogue";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const root = () => process.env.NOTIA_ROOT ?? process.cwd();

function migrationFiles(): { name: string; sql: string }[] {
  const dir = path.join(root(), "supabase", "migrations");
  return fs
    .readdirSync(dir)
    .filter((f) => /^\d+_.*\.sql$/.test(f))
    .sort()
    .map((f) => ({ name: f, sql: fs.readFileSync(path.join(dir, f), "utf8") }));
}

/** Apply the shim + migrations to an embedded Postgres, tracking what has run. */
async function migratePglite(exec: (q: string) => Promise<unknown>, query: (q: string, p?: unknown[]) => Promise<{ rows: unknown[] }>) {
  await exec(fs.readFileSync(path.join(root(), "src", "db", "local", "auth-shim.sql"), "utf8"));
  await exec(`create table if not exists public._notia_migrations (name text primary key, applied_at timestamptz not null default now())`);
  const done = new Set(((await query(`select name from public._notia_migrations`)).rows as { name: string }[]).map((r) => r.name));
  for (const m of migrationFiles()) {
    if (done.has(m.name)) continue;
    const statements = m.sql.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean);
    await exec("begin");
    try {
      for (const s of statements) await exec(s);
      await query(`insert into public._notia_migrations (name) values ($1)`, [m.name]);
      await exec("commit");
    } catch (e) {
      await exec("rollback");
      throw new Error(`Migration ${m.name} failed: ${(e as Error).message}`);
    }
  }
}

export async function createDb(opts: { databaseUrl?: string; pgliteDir?: string; memory?: boolean }): Promise<Db> {
  if (opts.databaseUrl) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    // Supavisor transaction pooling can stall when multiple queries are pipelined
    // on one connection. The dashboard issues concurrent queries, so serialize
    // each connection while retaining parallelism across the small pool.
    const client = postgres(opts.databaseUrl, { prepare: false, max: 2, max_pipeline: 1, idle_timeout: 10, connect_timeout: 10, query_timeout: 15, queue_timeout: 15 });
    const db = drizzle(client, { schema }) as unknown as Db;
    // Hosted catalogues are initialized during database setup, not on each
    // serverless cold start: concurrent requests must not contend on seed writes.
    return db;
  }
  const log = (m: string) => process.env.NOTIA_DEBUG_DB && console.log(`[notia-db] ${m}`);
  log("importing pglite");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  let dataDir: string | undefined;
  if (!opts.memory) {
    dataDir = path.resolve(root(), opts.pgliteDir ?? ".data/pglite");
    fs.mkdirSync(dataDir, { recursive: true });
  }
  log(`opening ${dataDir ?? "memory"}`);
  const client = new PGlite(dataDir);
  await client.waitReady;
  log("ready; migrating");
  await migratePglite((q) => client.exec(q), (q, p) => client.query(q, p));
  log("migrated");
  const db = drizzle(client, { schema }) as unknown as Db;
  await seedCatalogue(db);
  return db;
}

/** For tests. */
export async function createMemoryDb(): Promise<Db> {
  return createDb({ memory: true });
}

export async function ping(db: Db) {
  await db.execute(sql`select 1`);
}
