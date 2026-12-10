import "server-only";
import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { issuedCertificates, users } from "@/db/schema";
import { generateCode } from "./rules";

/** Emite (ou devolve o já emitido). Tenta outro código no caso raro de colisão. */
export async function issueCertificate(certificateId: string, userId: string, manual: boolean) {
  const db = getDb();
  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) throw new Error("Usuária não encontrada.");
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .insert(issuedCertificates)
        .values({
          certificateId,
          userId,
          holderName: user.name,
          code: generateCode(randomInt),
          manual,
        })
        .onConflictDoNothing({
          target: [issuedCertificates.certificateId, issuedCertificates.userId],
        })
        .returning({ id: issuedCertificates.id });
      if (row) return row.id;
      const [existing] = await db
        .select({ id: issuedCertificates.id })
        .from(issuedCertificates)
        .where(
          and(
            eq(issuedCertificates.certificateId, certificateId),
            eq(issuedCertificates.userId, userId),
          ),
        )
        .limit(1);
      return existing!.id;
    } catch (error) {
      // 23505 = violação de unicidade (código repetido): tenta de novo
      if ((error as { code?: string }).code !== "23505" || attempt === 4) throw error;
    }
  }
  throw new Error("Não foi possível gerar o código.");
}
