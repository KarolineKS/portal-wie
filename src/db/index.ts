import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

type Db = ReturnType<typeof createDb>;

function createDb() {
  // prepare: false é exigido pelo pooler do Supabase em modo transaction (porta 6543).
  const client = postgres(env().DATABASE_URL, { max: 10, prepare: false });
  return drizzle(client, { schema });
}

// Reaproveita a conexão entre recargas do `next dev`.
const globalForDb = globalThis as unknown as { db?: Db };

export function getDb(): Db {
  if (!globalForDb.db) globalForDb.db = createDb();
  return globalForDb.db;
}
