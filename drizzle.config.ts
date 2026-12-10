import { defineConfig } from "drizzle-kit";

try {
  process.loadEnvFile(".env");
} catch {
  // Sem .env (ex.: CI): usa as variáveis do ambiente.
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Migrations precisam de conexão direta ou session pooler; o transaction pooler não serve.
  dbCredentials: { url: (process.env.DIRECT_URL || process.env.DATABASE_URL)! },
  strict: true,
  verbose: true,
});
