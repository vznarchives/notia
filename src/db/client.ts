import "server-only";
import { createDb, type Db } from "./create";

/**
 * One database handle per server process.
 *  - DATABASE_URL set  → Supabase Postgres (run migrations with `supabase db push`).
 *  - otherwise         → embedded Postgres (PGlite) persisted in ./.data/pglite,
 *                        migrated automatically on first use.
 */
const g = globalThis as unknown as { __notiaDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!g.__notiaDb) {
    g.__notiaDb = createDb({
      databaseUrl: process.env.DATABASE_URL,
      pgliteDir: process.env.NOTIA_PGLITE_DIR ?? ".data/pglite",
    }).catch((e) => {
      g.__notiaDb = undefined;
      throw e;
    });
  }
  return g.__notiaDb;
}

export type { Db };
