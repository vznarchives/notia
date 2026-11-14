import { defineConfig } from "drizzle-kit";

// Generates SQL into supabase/migrations so the same files run on Supabase
// (`supabase db push`) and on the local embedded Postgres (PGlite).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./supabase/migrations",
  migrations: { prefix: "index" },
});
