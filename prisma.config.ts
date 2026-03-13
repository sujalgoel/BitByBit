import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

const { combinedEnv } = loadEnvConfig(process.cwd());

const sessionUrl = combinedEnv["DATABASE_URL"]!
  .replace(":6543/", ":5432/")
  .replace("?pgbouncer=true", "");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: sessionUrl,
  },
});
