import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

const { combinedEnv } = loadEnvConfig(process.cwd());

// Supabase's direct host (db.*.supabase.co:5432) may be blocked in some network environments.
// Fall back to the session-mode pooler (port 5432, no pgbouncer=true) which supports DDL/migrations.
const rawUrl = combinedEnv["DATABASE_URL"]!;
const migrationUrl = rawUrl
  .replace(":6543/", ":5432/")
  .replace("?pgbouncer=true", "");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: migrationUrl,
  },
});
