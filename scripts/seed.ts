/**
 * Cria ou promove uma administradora direto no banco. Serve para a primeira admin;
 * as próximas podem ser criadas no painel (Admin → Participantes → Equipe).
 *
 *   pnpm db:seed                                    usa SEED_ADMIN_* do .env
 *   pnpm db:seed --email ana@exemplo.com --nome Ana
 *   pnpm db:seed --email ana@exemplo.com --participante
 *   pnpm db:seed --email ana@exemplo.com --somente-admin
 *
 * Conta que já existe: vira admin e é desbloqueada. A senha não muda.
 * Sem --participante ou --somente-admin, quem já participava continua participando.
 * Conta nova: usa SEED_ADMIN_PASSWORD (só sem --email) ou gera uma senha provisória.
 */
import { parseArgs } from "node:util";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "../src/db/schema";
import { temporaryPassword } from "../src/features/members/temp-password";

type Args = {
  email?: string;
  nome?: string;
  participante?: boolean;
  "somente-admin"?: boolean;
};

function readArgs(): Args {
  return parseArgs({
    // O pnpm pode repassar o "--" que separa as opções do script.
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    options: {
      email: { type: "string" },
      nome: { type: "string" },
      participante: { type: "boolean" },
      "somente-admin": { type: "boolean" },
    },
  }).values;
}

/** true/false quando alguém escolheu; undefined para manter o que a conta já tem. */
function participantChoice(args: Args) {
  if (args.participante && args["somente-admin"]) {
    throw new Error("Use --participante ou --somente-admin, não os dois.");
  }
  if (args.participante) return true;
  if (args["somente-admin"]) return false;
  const env = process.env.SEED_ADMIN_PARTICIPANT?.trim().toLowerCase();
  if (!env) return undefined;
  if (["true", "1", "sim"].includes(env)) return true;
  if (["false", "0", "nao", "não"].includes(env)) return false;
  throw new Error("SEED_ADMIN_PARTICIPANT aceita true ou false.");
}

const ROLE_NAMES = { member: "participante", speaker: "palestrante", admin: "admin" } as const;

function accessLabel(participant: boolean) {
  return participant ? "admin e participante" : "somente admin";
}

async function main() {
  const args = readArgs();
  const { DATABASE_URL, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_NAME } = process.env;
  if (!DATABASE_URL) throw new Error("Defina DATABASE_URL no .env.");

  const email = (args.email ?? SEED_ADMIN_EMAIL)?.trim().toLowerCase();
  if (!email) {
    throw new Error(
      "Informe o e-mail: pnpm db:seed --email ana@exemplo.com (ou SEED_ADMIN_EMAIL no .env).",
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(`E-mail inválido: ${email}`);
  const participant = participantChoice(args);

  const client = postgres(DATABASE_URL, { max: 1, prepare: false });
  const db = drizzle(client);
  try {
    const [existing] = await db
      .select({
        id: users.id,
        role: users.role,
        adminParticipant: users.adminParticipant,
        blockedAt: users.blockedAt,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      const wasParticipant =
        existing.role === "member" || (existing.role === "admin" && existing.adminParticipant);
      const adminParticipant = participant ?? wasParticipant;
      await db
        .update(users)
        .set({ role: "admin", adminParticipant, blockedAt: null })
        .where(eq(users.id, existing.id));

      const before =
        existing.role === "admin"
          ? accessLabel(existing.adminParticipant)
          : ROLE_NAMES[existing.role];
      console.log(`Pronto: ${email} agora é ${accessLabel(adminParticipant)}.`);
      console.log(
        `Antes: ${before}${existing.blockedAt ? ", bloqueada (desbloqueada agora)" : ""}.`,
      );
      console.log("A senha não mudou.");
      return;
    }

    const envPassword = args.email ? undefined : SEED_ADMIN_PASSWORD;
    if (envPassword !== undefined && envPassword.length < 8) {
      throw new Error("SEED_ADMIN_PASSWORD precisa de 8+ caracteres.");
    }
    const name = args.email ? args.nome?.trim() : SEED_ADMIN_NAME?.trim() || "Admin WIE";
    if (!name) throw new Error(`${email} ainda não tem conta. Informe o nome: --nome "Ana Souza".`);
    const password = envPassword ?? temporaryPassword();
    const adminParticipant = participant ?? false;

    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "admin",
        adminParticipant,
      })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id });
    if (!created) throw new Error("A conta acabou de ser criada por outra pessoa. Rode de novo.");

    console.log(`Conta criada: ${name} <${email}>, ${accessLabel(adminParticipant)}.`);
    if (envPassword) {
      console.log("Senha: a de SEED_ADMIN_PASSWORD no .env.");
    } else {
      console.log(`Senha provisória: ${password}`);
      console.log("Ela aparece só agora. Depois de entrar, troque a senha em Meu perfil.");
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
