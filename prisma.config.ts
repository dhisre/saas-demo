import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma CLI needs a URL for migrate. `generate` works without a real one.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "postgresql://user:pass@localhost:5432/db",
  },
});
