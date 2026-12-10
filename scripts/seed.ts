/**
 * Cria (ou promove) a primeira administradora.
 * Uso: pnpm db:seed  (lê SEED_ADMIN_* do .env)
 */
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "../src/db/schema";

async function main() {
  const { DATABASE_URL, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_NAME } = process.env;
  if (!DATABASE_URL || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
    throw new Error("Defina DATABASE_URL, SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD no .env");
  }
  if (SEED_ADMIN_PASSWORD.length < 8)
    throw new Error("SEED_ADMIN_PASSWORD precisa de 8+ caracteres");

  const client = postgres(DATABASE_URL, { max: 1, prepare: false });
  const db = drizzle(client);
  const email = SEED_ADMIN_EMAIL.trim().toLowerCase();

  await db
    .insert(users)
    .values({
      name: SEED_ADMIN_NAME ?? "Admin WIE",
      email,
      passwordHash: await bcrypt.hash(SEED_ADMIN_PASSWORD, 12),
      role: "admin",
    })
    .onConflictDoUpdate({ target: users.email, set: { role: "admin" } });

  console.log(`Administradora pronta: ${email}`);
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
