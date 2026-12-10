"use server";

import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { raffles, raffleWinners } from "@/db/schema";
import { type ActionState, formToObject, fromZodError } from "@/lib/action-state";
import { requireAdmin } from "@/lib/dal";
import { drawWinners } from "./draw";
import { listEligibleUserIds } from "./queries";
import { raffleSchema } from "./schemas";

export async function createRaffle(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const values = formToObject(formData);
  const parsed = raffleSchema.safeParse(values);
  if (!parsed.success) return fromZodError(parsed.error, values);

  await getDb()
    .insert(raffles)
    .values({ ...parsed.data, eventId: parsed.data.eventId ?? null });
  revalidatePath("/", "layout");
  return { success: "Sorteio criado." };
}

export async function drawRaffle(
  raffleId: string,
  _prev: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = z.uuid().parse(raffleId);

  const result = await getDb().transaction(async (tx) => {
    // Trava a linha para dois cliques simultâneos não sortearem duas vezes.
    const [raffle] = await tx.select().from(raffles).where(eq(raffles.id, id)).for("update");
    if (!raffle) return { error: "Sorteio não encontrado." };
    if (raffle.drawnAt) return { error: "Este sorteio já foi realizado." };

    const eligible = await listEligibleUserIds(raffle, tx);
    if (eligible.length === 0) return { error: "Nenhuma participante cumpre os critérios ainda." };

    const winners = drawWinners(eligible, raffle.winnersCount, randomInt);
    await tx
      .insert(raffleWinners)
      .values(winners.map((userId, i) => ({ raffleId: id, userId, position: i + 1 })));
    await tx
      .update(raffles)
      .set({ drawnAt: new Date(), drawnById: admin.id })
      .where(eq(raffles.id, id));
    return {
      success: `Sorteio feito entre ${eligible.length} participante(s). ${winners.length} ganhadora(s).`,
    };
  });

  revalidatePath("/", "layout");
  return result;
}

export async function deleteRaffle(raffleId: string) {
  await requireAdmin();
  await getDb()
    .delete(raffles)
    .where(eq(raffles.id, z.uuid().parse(raffleId)));
  revalidatePath("/", "layout");
}
